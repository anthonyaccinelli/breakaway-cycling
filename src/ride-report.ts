/**
 * The end-of-ride report: one 1920 × 1080 screen, scaled to fit, no scrolling.
 * Left: one stats box per part of the ride (the workout, then any free ride after it).
 * Right: power, heart rate, cadence and elevation stacked on one time axis, then power zones.
 *
 * Also used, with one part and a countdown, for the "Workout complete" screen that comes up
 * the moment a workout ends.
 */
import {copyText} from './route-code';
export type ReportSample={seconds:number;odometer:number;elevation:number;power:number;hasPower?:boolean;cadence:number;heartRate:number|null};
export type WorkoutResult={name:string;elapsed:number;total:number;avg:number|null;onTarget:number|null;complete:boolean};
export type ReportPart={
 kind:'workout'|'free'|'ride';
 title:string;
 samples:ReportSample[];
 seconds:number;meters:number;gainFeet:number;kcal:number;
 workout?:WorkoutResult;
};
export type ReportOptions={
 kicker:string;heading:string;
 parts:ReportPart[];
 /** Every sample of the ride, for the charts. */
 all:ReportSample[];
 /** Seconds into the ride where the workout ended, or null. */
 split:number|null;
 ftp:number;
 /** Buttons along the bottom of the left side. */
 actions:HTMLElement[];
 /** Something to show in place of the reward box (the countdown). */
 banner?:HTMLElement;
};

const MI=1609.344,FT=3.280839895,MPH=2.2369362921;
const esc=(v:string)=>v.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
export const clock=(seconds:number)=>{const s=Math.max(0,Math.round(seconds)),h=Math.floor(s/3600),m=Math.floor(s/60)%60,r=s%60;return (h?h+':'+String(m).padStart(2,'0'):String(m))+':'+String(r).padStart(2,'0');};
const avg=(a:number[])=>a.length?a.reduce((s,n)=>s+n,0)/a.length:0;

/** Splits the ride's samples at the second the workout ended. The free ride starts with the last workout sample, so its distance and time run on without a gap. */
export function splitSamples<T extends {seconds:number}>(samples:T[],split:number|null):[T[],T[]]{
 if(split===null)return [samples,[]];
 const before=samples.filter(s=>s.seconds<=split),after=samples.filter(s=>s.seconds>split);
 return [before,after.length&&before.length?[before[before.length-1],...after]:after];
}
/** Climbing in feet across samples. */
export function gainFeet(samples:{elevation:number}[]){let g=0;for(let i=1;i<samples.length;i++)g+=Math.max(0,samples[i].elevation-samples[i-1].elevation);return g*FT;}
/** Shares the ride's calories between its parts by work done, or by time without a power meter. */
export function shareCalories(total:number,parts:ReportSample[][]):number[]{
 const work=parts.map(p=>p.slice(1).reduce((s,x,i)=>s+Math.max(0,x.power)*(x.seconds-p[i].seconds),0));
 const time=parts.map(p=>p.length>1?p[p.length-1].seconds-p[0].seconds:0);
 const by=work.some(w=>w>0)?work:time,sum=by.reduce((a,b)=>a+b,0);
 return by.map(v=>sum>0?total*v/sum:total/parts.length);
}
/** Same reading as the ride analysis: 30-second rolling average, fourth power. */
export function normalizedPower(samples:ReportSample[]){
 if(samples.length<30)return null;
 const v=samples.map(s=>Math.max(0,s.power)),roll:number[]=[];let sum=0;
 for(let i=0;i<v.length;i++){sum+=v[i];if(i>=30)sum-=v[i-30];if(i>=29)roll.push((sum/30)**4);}
 return avg(roll)**.25;
}
export function bestPower(samples:ReportSample[],window:number){
 if(samples.length<2)return null;
 let best=0,found=false,left=0,sum=0;
 for(let right=0;right<samples.length;right++){
  sum+=Math.max(0,samples[right].power);
  while(samples[right].seconds-samples[left].seconds>=window&&left<right){sum-=Math.max(0,samples[left].power);left++;}
  if(samples[right].seconds-samples[left].seconds>=window-1){best=Math.max(best,sum/(right-left+1));found=true;}
 }
 return found?best:null;
}
/** The numbers for one stats box, as [label, value, unit]. */
export function partRows(p:ReportPart):[string,string,string][]{
 const s=p.samples,pw=s.filter(x=>x.hasPower!==false),hr=s.map(x=>x.heartRate).filter((n):n is number=>n!==null&&n>0),cad=s.map(x=>x.cadence).filter(n=>n>0);
 const avgP=pw.length?avg(pw.map(x=>Math.max(0,x.power))):null,np=pw.length?normalizedPower(pw):null;
 const b20=bestPower(pw,1200),b5=bestPower(pw,300),best=b20!==null?['Best 20 min',b20]:b5!==null?['Best 5 min',b5]:null;
 const r=(n:number|null)=>n===null?'—':String(Math.round(n));
 return [
  ['Ride time',clock(p.seconds),''],
  ['Distance',(p.meters/MI).toFixed(2),'mi'],
  ['Avg power',r(avgP),avgP===null?'':'W'],
  ['Normalized',r(np),np===null?'':'W'],
  ['Max power',pw.length?String(Math.max(...pw.map(x=>x.power))):'—',pw.length?'W':''],
  ['Elevation',Math.round(p.gainFeet).toLocaleString('en-US'),'ft'],
  ['Heart rate',hr.length?String(Math.round(avg(hr))):'—',hr.length?'/ '+Math.max(...hr):''],
  ['Cadence',cad.length?String(Math.round(avg(cad))):'—',cad.length?'/ '+Math.max(...cad):''],
  ['Avg speed',p.seconds>0?(p.meters/p.seconds*MPH).toFixed(1):'—','mph'],
  ['Calories',String(Math.round(p.kcal)),'kcal'],
  [best?String(best[0]):'Best 20 min',best?String(Math.round(Number(best[1]))):'—',best?'W':''],
  ['Variability',np!==null&&avgP?(np/avgP).toFixed(2):'—','']
 ];
}

/** A TCX file for one stretch of the ride. Distances and time count from the stretch's own start. */
export function buildTcx(samples:ReportSample[],o:{startMs:number;name:string;kcal:number;gainFeet:number}){
 if(samples.length<2)throw Error('Not enough recorded ride data to upload.');
 const t0=samples[0].seconds,d0=samples[0].odometer,start=new Date(o.startMs+t0*1000).toISOString();
 const points=samples.map((s,i)=>{
  const prev=samples[i-1],dt=prev?s.seconds-prev.seconds:0,v=dt>0?Math.max(0,s.odometer-prev.odometer)/dt:0;
  return '<Trackpoint><Time>'+new Date(o.startMs+s.seconds*1000).toISOString()+'</Time><AltitudeMeters>'+s.elevation.toFixed(2)+'</AltitudeMeters><DistanceMeters>'+Math.max(0,s.odometer-d0).toFixed(2)+'</DistanceMeters>'+
   (s.heartRate!==null?'<HeartRateBpm><Value>'+s.heartRate+'</Value></HeartRateBpm>':'')+'<Cadence>'+s.cadence+'</Cadence><Extensions><TPX xmlns="http://www.garmin.com/xmlschemas/ActivityExtension/v2">'+(s.hasPower===false?'':'<Watts>'+s.power+'</Watts>')+'<Speed>'+v.toFixed(2)+'</Speed></TPX></Extensions></Trackpoint>';
 }).join('');
 const last=samples[samples.length-1],xml=(v:string)=>v.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]!));
 return '<?xml version="1.0" encoding="UTF-8"?><TrainingCenterDatabase xmlns="http://www.garmin.com/xmlschemas/TrainingCenterDatabase/v2" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.garmin.com/xmlschemas/TrainingCenterDatabase/v2 http://www.garmin.com/xmlschemas/TrainingCenterDatabasev2.xsd"><Activities><Activity Sport="Biking"><Id>'+start+'</Id><Lap StartTime="'+start+'"><TotalTimeSeconds>'+(last.seconds-t0).toFixed(1)+'</TotalTimeSeconds><DistanceMeters>'+Math.max(0,last.odometer-d0).toFixed(2)+'</DistanceMeters><Calories>'+Math.round(o.kcal)+'</Calories><Intensity>Active</Intensity><TriggerMethod>Manual</TriggerMethod><Track>'+points+'</Track></Lap><Notes>'+xml(o.name)+'\nElevation gain: '+Math.round(o.gainFeet)+' ft ('+Math.round(o.gainFeet/FT)+' m)</Notes></Activity></Activities></TrainingCenterDatabase>';
}

// ---- Drawing
const ZONES:[string,number,string][]=[['Z1 Recovery',.55,'#2f6f73'],['Z2 Endurance',.75,'#3be0a0'],['Z3 Tempo',.9,'#f6c94a'],['Z4 Threshold',1.05,'#f39a4a'],['Z5 VO₂ max',1.2,'#ef6a5a'],['Z6 Anaerobic',1.5,'#d0558f'],['Z7 Sprint',Infinity,'#9b6cf0']];
export function zoneShares(samples:ReportSample[],ftp:number){
 const f=ftp>0?ftp:250,c=ZONES.map(()=>0),pw=samples.filter(s=>s.hasPower!==false);
 for(const s of pw){const i=ZONES.findIndex(z=>Math.max(0,s.power)/f<z[1]);c[i<0?6:i]++;}
 return c.map(n=>pw.length?n/pw.length*100:0);
}
function charts(all:ReportSample[],split:number|null,W=1100){
 const x0=70,w=W-x0-10,h=128,g=46,end=Math.max(1,all.length?all[all.length-1].seconds:1),X=(t:number)=>x0+t/end*w;
 const rows:[string,(s:ReportSample)=>number|null,string,string][]=[
  ['Power',s=>s.hasPower===false?null:s.power,'W','#3be0a0'],['Heart rate',s=>s.heartRate&&s.heartRate>0?s.heartRate:null,'bpm','#f2879a'],
  ['Cadence',s=>s.cadence,'rpm','#e9b864'],['Elevation',s=>s.elevation*FT,'ft','#7f9fd6']];
 const step=Math.max(1,Math.ceil(all.length/900));let o='';
 if(split!==null&&split<end){
  const xs=X(split);
  o+='<rect x="'+x0+'" y="0" width="'+(xs-x0).toFixed(1)+'" height="'+(4*(h+g)-g+10)+'" fill="#3be0a0" opacity=".055"/>'+
   '<line x1="'+xs.toFixed(1)+'" x2="'+xs.toFixed(1)+'" y1="0" y2="'+(4*(h+g)-g+10)+'" stroke="#3be0a0" stroke-dasharray="5 6" opacity=".7"/>'+
   '<text x="'+(xs-10).toFixed(1)+'" y="16" text-anchor="end" fill="#3be0a0" font-size="14" font-weight="700" letter-spacing="1.5">WORKOUT</text>'+
   '<text x="'+(xs+10).toFixed(1)+'" y="16" fill="#9fc0c0" font-size="14" font-weight="700" letter-spacing="1.5">FREE RIDE</text>';
 }
 rows.forEach(([name,get,unit,color],i)=>{
  const y0=24+i*(h+g),pts=all.filter((_,k)=>k%step===0||k===all.length-1).map(s=>[s.seconds,get(s)] as [number,number|null]).filter((p):p is [number,number]=>p[1]!==null&&Number.isFinite(p[1]));
  o+='<text x="'+x0+'" y="'+(y0-8)+'" fill="#cfe3e2" font-size="16" font-weight="700">'+name+'</text>';
  if(pts.length<2){o+='<text x="'+(x0+w/2)+'" y="'+(y0+h/2)+'" text-anchor="middle" fill="#6f9294" font-size="15">No '+name.toLowerCase()+' recorded</text>';return;}
  let lo=Math.min(...pts.map(p=>p[1])),hi=Math.max(...pts.map(p=>p[1]));const pad=Math.max(2,(hi-lo)*.12);lo=Math.floor(lo-pad);hi=Math.ceil(hi+pad);
  const Y=(v:number)=>y0+h-(v-lo)/(hi-lo)*h;
  for(let k=0;k<=2;k++){const v=lo+(hi-lo)*k/2,y=Y(v);o+='<line x1="'+x0+'" x2="'+(x0+w)+'" y1="'+y.toFixed(1)+'" y2="'+y.toFixed(1)+'" stroke="#1f3d41" stroke-dasharray="4 6"/><text x="'+(x0-10)+'" y="'+(y+5).toFixed(1)+'" fill="#6f9294" font-size="14" text-anchor="end">'+Math.round(v)+(k===2?' '+unit:'')+'</text>';}
  const line=pts.map((p,k)=>(k?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('');
  if(name==='Elevation')o+='<path d="'+line+'L'+X(pts[pts.length-1][0]).toFixed(1)+' '+(y0+h)+'L'+X(pts[0][0]).toFixed(1)+' '+(y0+h)+'Z" fill="'+color+'" opacity=".18"/>';
  o+='<path d="'+line+'" fill="none" stroke="'+color+'" stroke-width="2" stroke-linejoin="round"/>';
 });
 const ty=24+4*(h+g)-g+30,tick=end>5400?1200:end>1800?600:end>600?300:60;
 for(let t=0;t<=end;t+=tick)o+='<text x="'+X(t).toFixed(1)+'" y="'+ty+'" fill="#6f9294" font-size="14" text-anchor="middle">'+clock(t)+'</text>';
 return '<svg class="rr-charts" viewBox="0 0 '+W+' '+(ty+10)+'" role="img" aria-label="Power, heart rate, cadence and elevation over the ride">'+o+'</svg>';
}
function highlight(p:ReportPart){
 if(p.kind==='workout'&&p.workout){
  const w=p.workout,pct=w.onTarget,len=264,ring=pct===null?'<text x="50" y="62" text-anchor="middle" fill="#3be0a0" font-size="38" font-weight="900">✓</text>':
   '<circle cx="50" cy="50" r="42" fill="none" stroke="#3be0a0" stroke-width="10" stroke-linecap="round" stroke-dasharray="'+(len*pct/100).toFixed(1)+' '+len+'" transform="rotate(-90 50 50)"/><text x="50" y="57" text-anchor="middle" fill="#eef6f5" font-size="22" font-weight="800">'+pct+'%</text>';
  const head=!w.complete?'Workout ended early':pct===null?'Workout complete':pct>=90?'On target the whole way':pct>=70?'On target most of the way':'Workout complete';
  return '<div class="rr-hl"><svg viewBox="0 0 100 100" width="96" height="96"><circle cx="50" cy="50" r="42" fill="none" stroke="#1f3d41" stroke-width="10"/>'+ring+'</svg><div><b>'+head+'</b><span>Rode '+clock(w.elapsed)+' of '+clock(w.total)+(w.avg===null?'':' · '+w.avg+' W average')+'</span></div></div>';
 }
 const free=p.kind==='free';
 return '<div class="rr-hl"><svg viewBox="0 0 100 100" width="96" height="96"><circle cx="50" cy="50" r="42" fill="none" stroke="'+(free?'#7f9fd6':'#3be0a0')+'" stroke-width="10"/><path d="M30 62 L44 46 L54 54 L70 34" fill="none" stroke="#eef6f5" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg><div><b>'+(free?'Free ride':'Ride complete')+'</b><span>'+(p.meters/MI).toFixed(2)+' mi in '+clock(p.seconds)+(free?' after the workout':'')+'</span></div></div>';
}
function partBox(p:ReportPart,narrow:boolean){
 const rows=partRows(p),cell=([l,v,u]:[string,string,string])=>'<div class="rr-cell"><span>'+l+'</span><b>'+esc(v)+(u?'<small>'+u+'</small>':'')+'</b></div>';
 return '<section class="rr-part rr-'+p.kind+'"><p class="rr-part-title">'+esc(p.title)+'</p>'+highlight(p)+'<div class="rr-table'+(narrow?' rr-tight':'')+'">'+rows.map(cell).join('')+'</div></section>';
}

/** Draws the report into root. Returns the box where extra cards (reward, route save, FTP test) go. */
export function renderRideReport(root:HTMLElement,o:ReportOptions):HTMLElement{
 injectStyle();
 const two=o.parts.length>1,shares=zoneShares(o.all,o.ftp);
 root.classList.add('rr-root');
 root.innerHTML='<div class="rr-stage'+(two?' rr-two':'')+'"><div class="rr-left"><header><p class="rr-kicker">'+esc(o.kicker)+'</p><p class="rr-heading" role="heading" aria-level="2">'+esc(o.heading)+'</p></header>'+
  '<div class="rr-parts">'+o.parts.map(p=>partBox(p,two)).join('')+'</div><div class="rr-extras"></div><div class="rr-actions"></div></div>'+
  '<section class="rr-right"><div class="rr-right-head"><b>Ride analysis</b><span>'+clock(o.all.length?o.all[o.all.length-1].seconds:0)+(o.split!==null?' · workout then free ride':'')+'</span></div>'+charts(o.all,o.split,two?720:1100)+
  '<div class="rr-zones"><div class="rr-zones-head"><span>Power zones · FTP '+Math.round(o.ftp>0?o.ftp:250)+' W</span><span class="rr-zl">'+ZONES.map((z,i)=>shares[i]>=.5?'<i style="--c:'+z[2]+'"></i>'+z[0]+' <b>'+shares[i].toFixed(1)+'%</b>':'').join('')+'</span></div>'+
  '<div class="rr-zbar">'+ZONES.map((z,i)=>shares[i]>0?'<i style="width:'+shares[i]+'%;background:'+z[2]+'"></i>':'').join('')+'</div></div></section></div>';
 const extras=root.querySelector<HTMLElement>('.rr-extras')!,actions=root.querySelector<HTMLElement>('.rr-actions')!;
 if(o.banner)extras.append(o.banner);
 actions.append(...o.actions);
 // The theme styles buttons from a CSS layer, which outranks these rules: set the colours on the buttons themselves.
 for(const b of o.actions){const go=b.classList.contains('rr-go');
  for(const [k,v] of [['background',go?'#f6b70b':'#12292d'],['border-color',go?'#f6b70b':'#2a4d52'],['color',go?'#111':'#eef6f5']] as const)b.style.setProperty(k,v,'important');}
 fit(root);
 return extras;
}
/** Scales the 1920 × 1080 stage to the window. */
function fit(root:HTMLElement){
 const stage=root.querySelector<HTMLElement>('.rr-stage')!;
 const size=()=>{const k=Math.min(window.innerWidth/1920,window.innerHeight/1080);stage.style.transform='translate(-50%,-50%) scale('+k+')';};
 size();
 const prev=(root as HTMLElement&{_rrFit?:()=>void})._rrFit;if(prev)window.removeEventListener('resize',prev);
 (root as HTMLElement&{_rrFit?:()=>void})._rrFit=size;window.addEventListener('resize',size);
}

const CSS=`
.rr-root{position:fixed!important;inset:0!important;z-index:9000!important;overflow:hidden!important;margin:0!important;padding:0!important;max-width:none!important;border:0!important;border-radius:0!important;background:radial-gradient(1200px 700px at 50% -10%,#123036 0%,#0a1b1e 55%,#081517 100%)!important;color:#eef6f5;font-family:Inter,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}
.rr-root .rr-stage{position:absolute;left:50%;top:50%;width:1920px;height:1080px;transform-origin:50% 50%;display:grid;grid-template-columns:640px 1fr;gap:32px;padding:44px 56px;box-sizing:border-box;text-align:left}
.rr-root .rr-stage.rr-two{grid-template-columns:1000px 1fr}
.rr-root *{box-sizing:border-box}
.rr-root p{margin:0}
.rr-root .rr-left{display:flex;flex-direction:column;gap:14px;min-height:0}
.rr-root .rr-kicker{font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:#86a5a6}
.rr-root .rr-heading{font-size:46px;font-weight:800;line-height:1.1;margin-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rr-root .rr-parts{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:20px}
.rr-root .rr-part{background:#10262a;border:1px solid #1f3d41;border-radius:16px;padding:16px 22px 10px}
.rr-root .rr-part.rr-free{border-color:#2c4566}
.rr-root .rr-part-title{font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:#86a5a6;margin-bottom:8px!important}
.rr-root .rr-free .rr-part-title{color:#9fb6da}
.rr-root .rr-hl{display:flex;align-items:center;gap:18px;padding-bottom:12px;border-bottom:1px solid #1f3d41}
.rr-root .rr-hl b{display:block;font-size:21px}
.rr-root .rr-hl span{display:block;color:#8fb0b0;font-size:16px;margin-top:4px}
.rr-root .rr-table{display:grid;grid-template-columns:1fr 1fr;column-gap:28px}
.rr-root .rr-cell{display:flex;justify-content:space-between;align-items:baseline;padding:10px 0;border-top:1px solid #1a3337}
.rr-root .rr-cell:nth-child(-n+2){border-top:0}
.rr-root .rr-cell span{color:#8fb0b0;font-size:16px}
.rr-root .rr-cell b{font-size:23px;font-variant-numeric:tabular-nums}
.rr-root .rr-cell small{font-size:13px;color:#9fbcbc;font-weight:500;margin-left:4px}
.rr-root .rr-tight{column-gap:22px}
.rr-root .rr-tight .rr-cell{padding:10px 0}
.rr-root .rr-tight .rr-cell span{font-size:15px}
.rr-root .rr-tight .rr-cell b{font-size:20px}
.rr-root .rr-tight .rr-cell small{font-size:12px}
.rr-root .rr-extras{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:14px}
.rr-root .rr-extras>*{margin:0!important;max-width:none!important;width:auto!important}
.rr-root .rr-seed{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;padding:16px 20px;border:1px solid #1f3d41;border-radius:16px;background:#10262a}
.rr-root .rr-seed span{color:#8fb0b0;font-size:15px}
.rr-root .rr-seed b{flex:1;font:700 21px/1.2 ui-monospace,Consolas,Menlo,monospace;letter-spacing:.03em;white-space:nowrap;user-select:all}
#rideSummary.rr-root .rr-seed button{min-height:44px!important;margin:0!important;padding:0 18px!important;border:1px solid #2a4d52!important;border-radius:10px!important;background:#12292d!important;color:#eef6f5!important;font:600 16px/1 Inter,"Segoe UI",Roboto,Helvetica,Arial,sans-serif!important;cursor:pointer}
#rideSummary.rr-root .rr-seed button:focus-visible{outline:3px solid #9be8ff!important;outline-offset:2px}
.rr-root .rr-seed p{flex-basis:100%;margin:0;color:#8fb0b0;font-size:14px}
.rr-root .rr-actions{display:flex;gap:12px;flex-wrap:wrap}
#rideSummary.rr-root .rr-actions button,#workoutCompleteScreen.rr-root .rr-actions button,.rr-root .rr-actions button{height:54px!important;min-height:0!important;padding:0 24px!important;border-radius:12px!important;border:1px solid #2a4d52!important;background:#12292d!important;color:#eef6f5!important;font:600 17px/1 Inter,"Segoe UI",Roboto,Helvetica,Arial,sans-serif!important;cursor:pointer;margin:0!important;box-shadow:none!important;text-transform:none!important;letter-spacing:0!important;width:auto!important}
#rideSummary.rr-root .rr-actions button.rr-go,#workoutCompleteScreen.rr-root .rr-actions button.rr-go,.rr-root .rr-actions button.rr-go{flex:1;background:#f6b70b!important;border-color:#f6b70b!important;color:#111!important;font-weight:700!important}
.rr-root .rr-actions button:hover{filter:brightness(1.12)}
.rr-root .rr-actions button:focus-visible{outline:3px solid #9be8ff!important;outline-offset:2px}
.rr-root .rr-right{background:#10262a;border:1px solid #1f3d41;border-radius:16px;padding:24px 28px;display:flex;flex-direction:column;min-height:0}
.rr-root .rr-right-head{display:flex;justify-content:space-between;align-items:baseline}
.rr-root .rr-right-head b{font-size:20px}
.rr-root .rr-right-head span{color:#8fb0b0;font-size:15px}
.rr-root .rr-charts{flex:1;min-height:0;width:100%;margin-top:14px}
.rr-root .rr-zones-head{display:flex;justify-content:space-between;margin:10px 0 8px;font-size:13px;letter-spacing:.06em;color:#86a5a6;text-transform:uppercase}
.rr-root .rr-zl{text-transform:none;letter-spacing:0;font-size:14px;color:#a9c4c4;display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-end}
.rr-root .rr-zl i{display:inline-block;width:10px;height:10px;border-radius:3px;background:var(--c);margin-left:10px}
.rr-root .rr-zl b{color:#eef6f5}
.rr-root .rr-zbar{display:flex;height:18px;border-radius:9px;overflow:hidden;background:#1b3438}
.rr-root .rr-zbar i{display:block;height:100%}
.rr-root .rr-countdown{background:#10262a;border:1px solid #2a6a5a;border-radius:16px;padding:20px 24px}
.rr-root .rr-countdown b{font-size:22px;display:block}
.rr-root .rr-countdown span{color:#9fc0c0;font-size:17px;display:block;margin-top:6px}
.rr-root .rr-countdown .rr-track{height:10px;border-radius:5px;background:#1b3438;margin-top:14px;overflow:hidden}
.rr-root .rr-countdown .rr-track i{display:block;height:100%;background:#3be0a0;transition:width .9s linear}
.rr-root .shared-character-award,.rr-root .route-save-card,.rr-root .wb-review-host{border-radius:16px}
.rr-root .rr-two .rr-actions button{height:52px}
`;
function injectStyle(){if(document.getElementById('rrStyle'))return;const s=document.createElement('style');s.id='rrStyle';s.textContent=CSS;document.head.append(s);}
/** The ride's route seed, to send to someone who wants to ride the same road (owner, Jan 1). */
export function seedCard(seed:string,where:string):HTMLElement{
 const card=document.createElement('section');card.className='rr-seed';card.setAttribute('aria-label','Route seed');
 card.innerHTML='<span>Route seed</span><b></b><button type="button">Copy</button><p role="status"></p>';
 card.querySelector('b')!.textContent=seed;
 const note=card.querySelector('p')!;note.textContent='Send it to a friend. Pasted as the route seed in '+where+', it gives them this same route.';
 card.querySelector('button')!.onclick=async event=>{const b=event.currentTarget as HTMLElement,ok=await copyText(seed);b.textContent=ok?'Copied':'Copy';if(!ok)note.textContent='Your browser blocked copying. Select the seed and copy it.';else setTimeout(()=>{b.textContent='Copy';},2000);};
 return card;
}
