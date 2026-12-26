// Time Played's Totals, Power PRs and Heart rate PRs (owner, Dec 26). home-character.ts shows these
// inside the character screen; the numbers come from ride-stats.ts.
import {bars,before,efficiencyRecord,HEART_TIMES,POWER_TIMES,RANGES,record,span,sumRides,type Range,type StatRide,type Sum} from './ride-stats';

export type Metric='sec'|'meters'|'ascent';
export type TotalsView={range:Range;back:number;metric:Metric};
const esc=(t:unknown)=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c] as string));
const MI=1609.344,FT=0.3048,DAY=86400000;
const GAME:Record<string,string>={classic:'Classic',survival:'Classic',cyclequest:'Pedalborn',pedalkin:'Spindlkin',spindlkin:'Spindlkin',wattbound:'The Chainrings',outdoor:'Outdoor'};
export const clock=(s:number)=>{const m=Math.round((s||0)/60),h=Math.floor(m/60);return h?h.toLocaleString()+'h '+String(m%60).padStart(2,'0')+'m':m+'m';};
const show:Record<Metric,(v:number)=>string>={sec:clock,meters:v=>(v/MI).toLocaleString(undefined,{minimumFractionDigits:1,maximumFractionDigits:1})+' mi',ascent:v=>Math.round(v/FT).toLocaleString()+' ft'};
const NAME:Record<Metric,string>={sec:'Time',meters:'Distance',ascent:'Climbing'};
const PER:Record<Metric,number>={sec:3600,meters:MI,ascent:FT};
export const held=(s:number)=>s<60?s+' sec':s<3600?s/60+' min':s/3600+(s===3600?' hour':' hours');
const short=(s:number)=>s<60?s+'s':s<3600?s/60+'m':s/3600+'h';
const when=(t:number)=>new Date(t).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});

/** A round step so the axis has at most four lines. */
export function axis(max:number,time=false):{top:number;step:number}{
  if(!(max>0))return {top:1,step:1};
  const steps=time?[1/12,1/6,.25,.5,1,2,5,10,20,50,100,200,500,1000]:[.1,.2,.5,1,2,5,10,20,50,100,200,500,1000,2000,5000,10000,20000,50000,100000,200000,500000];
  const step=steps.find(s=>max/s<=4)??max/4;
  return {top:Math.ceil(max/step-1e-9)*step,step};
}
function change(cur:number,old:number,metric:Metric,label:string):string{
  if(!old&&!cur)return '<i>–</i>';
  const d=cur-old,s=show[metric](Math.abs(d));
  return d===0?'<i>Same as '+label+'</i>':'<i class="'+(d>0?'up':'down')+'">'+(d>0?'▲ ':'▼ ')+esc(s)+' '+(d>0?'more':'less')+'</i>';
}
export function totalsHtml(rides:StatRide[],view:TotalsView,now:number):string{
  const first=rides[0]?.start??now,{range,back,metric}=view,s=span(range,now,back,first),cur=sumRides(rides,s.from,s.to),b4=before(range,now,back),old=b4&&b4.to>first?sumRides(rides,b4.from,b4.to):null;
  const live=now<s.to&&range!=='all',one=range==='week'||range==='month'||range==='year',prevName=one?range:RANGES.find(r=>r[0]===range)![1].toLowerCase();
  const chip=([id,label]:[Range,string,string])=>'<button type="button" class="rb-chip'+(id===range?' on':'')+'" data-rb="range" data-f="'+id+'" aria-pressed="'+(id===range)+'">'+label+'</button>';
  const card=(m:Metric)=>'<button type="button" class="tp-card'+(m===metric?' on':'')+'" data-rb="metric" data-f="'+m+'" aria-pressed="'+(m===metric)+'"><small>'+NAME[m]+'</small><b>'+esc(show[m](cur[m]))+'</b>'+(old?change(cur[m],old[m],m,'before'):'')+'</button>';
  const list=bars(rides,range,now,back,first),vals=list.map(b=>b[metric]/PER[metric]),{top,step}=axis(Math.max(...vals,0),metric==='sec');
  const ticks:number[]=[];for(let v=0;v<=top+1e-9;v+=step)ticks.push(v);
  const tick=(v:number)=>metric==='sec'?(v===0?'0':v<1||v%1?clock(v*3600):v+'h'):v.toLocaleString();
  const chart='<div class="tp-chart" role="img" aria-label="'+esc(NAME[metric]+', '+s.title+': '+show[metric](cur[metric]))+'"><span class="tp-axis">'+ticks.map(v=>'<i style="bottom:'+(v/top*100).toFixed(2)+'%">'+tick(v)+'</i>').join('')+'</span><span class="tp-plot">'+
    ticks.map(v=>'<u style="bottom:'+(v/top*100).toFixed(2)+'%"></u>').join('')+
    list.map((b,i)=>'<span class="tp-col'+(b.from>now?' later':'')+(now>=b.from&&now<b.to?' now':'')+(i>=list.length/2?' right':'')+'"><s style="height:'+(vals[i]/top*100).toFixed(2)+'%"></s><em>'+esc(b.label)+'</em><span class="tp-tip"><b>'+esc(b.title)+'</b>'+esc(show[metric](b[metric]))+'<br>'+b.rides+(b.rides===1?' ride':' rides')+'</span></span>').join('')+'</span></div>';
  const row=([id,,name]:[Range,string,string])=>{const r=span(id,now,0,first),t:Sum=sumRides(rides,r.from,r.to);
    return '<tr'+(id===range&&!back?' class="on"':'')+'><th scope="row">'+name+'</th><td>'+t.rides.toLocaleString()+'</td><td>'+clock(t.sec)+'</td><td>'+show.meters(t.meters)+'</td><td>'+show.ascent(t.ascent)+'</td></tr>';};
  return '<span class="rb-chips tp-ranges">'+RANGES.map(chip).join('')+'</span>'+
    '<span class="tp-head">'+(range==='all'?'':'<button type="button" data-rb="back" data-f="1" aria-label="Earlier"'+(s.from<=first?' disabled':'')+'>‹</button>')+'<b>'+esc(s.title)+'</b>'+(range==='all'?'':'<button type="button" data-rb="back" data-f="-1" aria-label="Later"'+(back?'':' disabled')+'>›</button>')+
      '<small>'+cur.rides+(cur.rides===1?' ride':' rides')+(old?' · compared with '+(live?'the same point '+(one?'last '+prevName:'in the '+prevName+' before'):'the '+prevName+' before'):'')+'</small></span>'+
    '<span class="tp-cards">'+(['sec','meters','ascent'] as Metric[]).map(card).join('')+'</span>'+chart+
    '<table class="tp-table"><thead><tr><th scope="col"></th><th scope="col">Rides</th><th scope="col">Time</th><th scope="col">Distance</th><th scope="col">Climbing</th></tr></thead><tbody>'+RANGES.map(row).join('')+'</tbody></table>'+
    '<small class="rb-pnote">From every ride saved on this computer, with outdoor rides you added. Weeks start on Monday. Distance in The Chainrings is worked out from your watts on a flat road, so it has no climbing.</small>';
}

type Point=[number,number];
/** All-time line and the last-6-weeks line over how long it was held. */
function curve(all:Point[],recent:Point[],unit:string,floor:number):string{
  if(all.length<2)return '';
  const W=760,H=200,L=44,R=12,T=12,B=26,x0=Math.log(all[0][0]),x1=Math.log(all[all.length-1][0]),vals=[...all,...recent].map(p=>p[1]);
  const lo=floor?Math.floor((Math.min(...vals)-5)/20)*20:0,{top,step}=axis(Math.max(...vals)-lo),hi=lo+top;
  const x=(s:number)=>L+(Math.log(s)-x0)/(x1-x0)*(W-L-R),y=(v:number)=>T+(hi-v)/(hi-lo)*(H-T-B);
  const line=(p:Point[],c:string)=>p.length?'<polyline class="'+c+'" points="'+p.map(q=>x(q[0]).toFixed(1)+','+y(q[1]).toFixed(1)).join(' ')+'"/>'+p.map(q=>'<circle class="'+c+'" cx="'+x(q[0]).toFixed(1)+'" cy="'+y(q[1]).toFixed(1)+'" r="4"/>').join(''):'';
  let grid='';for(let v=lo;v<=hi+1e-9;v+=step)grid+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(v).toFixed(1)+'" y2="'+y(v).toFixed(1)+'"/><text x="'+(L-7)+'" y="'+(y(v)+4).toFixed(1)+'" text-anchor="end">'+v+'</text>';
  const rec=new Map(recent);
  return '<span class="tp-legend"><span class="all">All time</span><span class="recent">Last 6 weeks</span></span><svg class="tp-curve" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Best '+unit+' by how long it was held; the table below has the numbers">'+grid+
    all.map((q,i)=>'<text x="'+x(q[0]).toFixed(1)+'" y="'+(H-7)+'" text-anchor="'+(i===all.length-1?'end':'middle')+'">'+short(q[0])+'</text>').join('')+line(recent,'recent')+line(all,'all')+
    all.map(q=>'<g class="hit"><rect x="'+(x(q[0])-24).toFixed(1)+'" y="0" width="48" height="'+(H-B)+'"/><title>'+held(q[0])+': '+q[1]+' '+unit+' all time'+(rec.has(q[0])?', '+rec.get(q[0])+' '+unit+' in the last 6 weeks':'')+'</title></g>').join('')+'</svg>';
}
const none=(what:string)=>'<p class="rb-empty">No '+what+' yet. Finish a ride with '+(what==='power PRs'?'a trainer or power meter':'a heart rate strap')+' and your bests show up here.</p>';
export function recordsHtml(rides:StatRide[],kind:'w'|'h',now:number,weightKg:number|null):string{
  const power=kind==='w',unit=power?'W':'bpm',times=power?POWER_TIMES:HEART_TIMES,recent=now-42*DAY,year=new Date(new Date(now).getFullYear(),0,1).getTime();
  const rows=times.map(t=>({t,all:record(rides,kind,t),y:record(rides,kind,t,year),r:record(rides,kind,t,recent)})).filter(r=>r.all);
  if(!rows.length)return none(power?'power PRs':'heart rate PRs');
  const eff=power?null:efficiencyRecord(rides),effR=power?null:efficiencyRecord(rides,recent);
  const cell=(v:{v:number}|null)=>'<td>'+(v?v.v+' <small>'+unit+'</small>':'–')+'</td>';
  const kg=power&&weightKg&&weightKg>0?weightKg:null;
  const top=power?'':'<span class="tp-cards two"><span class="tp-card"><small>Highest heart rate</small><b>'+rows[0].all!.v+' bpm</b><i>'+esc(when(rows[0].all!.ride.start))+' · '+esc(GAME[rows[0].all!.ride.mode]||'Ride')+'</i></span>'+
    '<span class="tp-card"><small>Best watts per heartbeat, 20 min</small><b>'+(eff?eff.e!.r.toFixed(2):'–')+'</b><i>'+(eff?eff.e!.w+' W at '+eff.e!.h+' bpm · '+esc(when(eff.start))+(effR&&effR!==eff?' · last 6 weeks '+effR.e!.r.toFixed(2):''):'Needs 30 minutes with power and heart rate')+'</i></span></span>';
  return top+'<span class="tp-sub"><b>'+(power?'POWER CURVE':'HIGHEST HEART RATE HELD')+'</b></span>'+
    curve(rows.map(r=>[r.t,r.all!.v] as Point),rows.filter(r=>r.r).map(r=>[r.t,r.r!.v] as Point),unit,power?0:1)+
    '<table class="tp-table prs"><thead><tr><th scope="col">Held for</th><th scope="col">All-time PR</th>'+(kg?'<th scope="col">W/kg</th>':'')+'<th scope="col">Set on</th><th scope="col">This year</th><th scope="col">Last 6 weeks</th></tr></thead><tbody>'+
    rows.map(r=>'<tr><th scope="row">'+held(r.t)+'</th><td class="pr">'+r.all!.v+' <small>'+unit+'</small>'+(now-r.all!.ride.start<14*DAY?' <span class="tp-new">NEW</span>':'')+'</td>'+(kg?'<td>'+(r.all!.v/kg).toFixed(2)+'</td>':'')+'<td class="on">'+esc(when(r.all!.ride.start))+'<small>'+esc(GAME[r.all!.ride.mode]||'Ride')+'</small></td>'+cell(r.y)+cell(r.r)+'</tr>').join('')+'</tbody></table>'+
    '<small class="rb-pnote">'+(power?'Each number is the most watts you averaged for that long in one ride.'+(kg?' W/kg uses your weight today.':''):'Each number is the highest average heart rate you held for that long in one ride. Watts per heartbeat is the one to push up: more watts for the same heart rate means you are getting fitter. It skips the first 10 minutes of a ride.')+'</small>';
}
