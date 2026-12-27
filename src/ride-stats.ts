// Ride totals and personal records for Time Played (owner, Dec 26): weekly, monthly and yearly totals
// like Strava's, power PRs, and heart rate PRs. Everything is worked out on this device from rides
// already in the ride history, second by second, so old rides count too.
//
// Each ride is read once and boiled down to a small StatRide; those are kept in localStorage.

/** One ride, boiled down. w and h: best average watts / highest average bpm, keyed by seconds held. */
export type StatRide={id:string;src:'history'|'log';start:number;end:number;sec:number;meters:number;ascent:number;mode:string;
  w?:Record<string,number>;h?:Record<string,number>;e?:{r:number;w:number;h:number}};
export type Best={w?:StatRide['w'];h?:StatRide['h'];e?:StatRide['e']};
type SourceRide={id:string;start:string;end:string;mode?:string;meters:number;elapsed:number;gain:number;tcx:string};
type LogRide={id?:string;start?:number;end?:number;elapsed?:number;mode?:string;meters?:number;ascent?:number}&Best;

import {advanceRoadSpeed} from './virtual-drivetrain';

export const STATS_KEY='spokebound.ride-stats.v1';
const VERSION=2,FT=0.3048,DAY=86400000;
export const POWER_TIMES=[5,15,30,60,120,300,480,600,1200,1800,3600,7200];
export const HEART_TIMES=[5,60,300,600,1200,1800,3600];
const MAX_WATTS=2500,HOLD=10,EFF_WARMUP=600,EFF_WINDOW=1200;
const num=(v:unknown)=>{const n=Number(v);return Number.isFinite(n)&&n>0?n:0;};

/** Second-by-second values. Watts missing from a gap are zeros; missing heart rate stays unknown (NaN). */
export type Series={w:Float64Array|null;h:Float64Array|null};
export function toSeries(points:{t:number;w:number|null;h:number|null}[]):Series{
  const pts=points.filter(p=>Number.isFinite(p.t)).sort((a,b)=>a.t-b.t);
  if(pts.length<2)return {w:null,h:null};
  const t0=pts[0].t,n=Math.min(172800,Math.round(pts[pts.length-1].t-t0)+1);
  const w=new Float64Array(n),h=new Float64Array(n).fill(NaN);let powered=0,beats=0;
  const put=(arr:Float64Array,at:number,v:number,last:number)=>{
    // Recorders skip seconds while nothing changes: hold the last value across short gaps.
    if(last>=0&&at-last<=HOLD)for(let i=last+1;i<at;i++)arr[i]=arr[last];
    arr[at]=v;
  };
  let lw=-1,lh=-1;
  for(const p of pts){
    const at=Math.round(p.t-t0);if(at<0||at>=n)continue;
    if(p.w!==null){const v=p.w>=0&&p.w<=MAX_WATTS?p.w:0;put(w,at,v,lw);lw=at;if(v>0)powered++;}
    if(p.h!==null&&p.h>=30&&p.h<=230){put(h,at,p.h,lh);lh=at;beats++;}
  }
  return {w:powered>=5?w:null,h:beats>=5?h:null};
}
/** Highest average held for exactly `win` seconds. Windows with unknown seconds don't count. */
function held(v:Float64Array,win:number):number|null{
  if(v.length<win)return null;
  let sum=0,bad=0,best=-1;
  for(let i=0;i<v.length;i++){
    if(Number.isNaN(v[i]))bad++;else sum+=v[i];
    if(i>=win){const o=v[i-win];if(Number.isNaN(o))bad--;else sum-=o;}
    if(i>=win-1&&!bad&&sum/win>best)best=sum/win;
  }
  return best>0?best:null;
}
export function bestsOf(s:Series):Best{
  const all=(v:Float64Array|null,times:number[])=>{
    if(!v)return undefined;
    const out:Record<string,number>={};
    for(const t of times){const b=held(v,t);if(b!==null)out[t]=Math.round(b);}
    return Object.keys(out).length?out:undefined;
  };
  const out:Best={};const w=all(s.w,POWER_TIMES),h=all(s.h,HEART_TIMES);
  if(w)out.w=w;if(h)out.h=h;
  // Watts per heartbeat over 20 minutes. The first 10 minutes are left out: the heart is still catching up.
  if(s.w&&s.h){
    let sw=0,sh=0,bad=0;
    for(let i=EFF_WARMUP;i<s.w.length;i++){
      const o=i-EFF_WINDOW;
      if(Number.isNaN(s.h[i]))bad++;else sh+=s.h[i];
      sw+=s.w[i];
      if(o>=EFF_WARMUP){if(Number.isNaN(s.h[o]))bad--;else sh-=s.h[o];sw-=s.w[o];}
      if(o>=EFF_WARMUP-1&&!bad){const W=sw/EFF_WINDOW,H=sh/EFF_WINDOW;if(H>=90&&W>0&&W/H>(out.e?.r??0))out.e={r:W/H,w:W,h:H};}
    }
    if(out.e)out.e={r:Math.round(out.e.r*1000)/1000,w:Math.round(out.e.w),h:Math.round(out.e.h)};
  }
  return out;
}
/** Time, watts and heart rate from a saved ride's TCX. */
export function readTcxPoints(tcx:string):{t:number;w:number|null;h:number|null}[]{
  const out:{t:number;w:number|null;h:number|null}[]=[];
  for(const part of tcx.split('<Trackpoint').slice(1)){
    const t=/<Time>([^<]+)</.exec(part),w=/<(?:\w+:)?Watts>\s*([\d.]+)/.exec(part),h=/<HeartRateBpm[^>]*>\s*<Value>\s*([\d.]+)/.exec(part);
    if(t)out.push({t:Date.parse(t[1])/1000,w:w?Number(w[1]):null,h:h?Number(h[1]):null});
  }
  return out;
}
/** Flat-road distance from watts, as The Chainrings works it out (ride-outbox.js roadStep). */
export function flatMeters(w:Float64Array,massKg:number,crr=.004):number{
  let v=0,d=0;const road={massKg,gradePercent:0,crr};
  for(const watts of w){const next=advanceRoadSpeed(v,watts,1,road);d+=(v+next)/2;v=next;}
  return d;
}
/** Rider and bike, for Chainrings rides saved before the game kept distance (Dec 26). */
function massNow():number{
  try{const kg=Number(JSON.parse(localStorage.getItem('ride-breakaway.character.v1')||'{}').weightKg);return (kg>=30&&kg<=250?kg:75)+10;}catch{return 85;}
}
export function statFromHistory(r:SourceRide):StatRide|null{
  const start=Date.parse(r.start),end=Date.parse(r.end);
  if(!Number.isFinite(start))return null;
  const series=toSeries(readTcxPoints(r.tcx||''));
  const meters=num(r.meters)||(r.mode==='wattbound'&&series.w?flatMeters(series.w,massNow()):0);
  return {id:r.id,src:'history',start,end:Number.isFinite(end)?Math.max(start,end):start+num(r.elapsed)*1000,sec:Math.round(num(r.elapsed)),
    meters:Math.round(meters),ascent:Math.round(num(r.gain)*FT),mode:r.mode||'classic',...bestsOf(series)};
}
function statFromLog(r:LogRide):StatRide|null{
  const start=Number(r.start),sec=Math.round(num(r.elapsed));
  if(!r.id||!Number.isFinite(start)||sec<60)return null;
  const o:StatRide={id:String(r.id),src:'log',start,end:Math.max(start,Number(r.end)||start+sec*1000),sec,meters:Math.round(num(r.meters)),ascent:Math.round(num(r.ascent)),mode:r.mode||'classic'};
  if(r.w)o.w=r.w;if(r.h)o.h=r.h;if(r.e)o.e=r.e;
  return o;
}
/** A finished ride is in both places: the history has more, so its log entry steps aside. */
export function mergeRides(history:StatRide[],log:StatRide[]):StatRide[]{
  const extra=log.filter(l=>!history.some(h=>{
    const over=Math.min(l.end,h.end)-Math.max(l.start,h.start),short=Math.max(1,Math.min(l.end-l.start,h.end-h.start));
    return Math.abs(l.start-h.start)<=120000||over/short>=0.5;
  }));
  return [...history,...extra].sort((a,b)=>a.start-b.start);
}

const RIDE_LOG='breakaway.ride-log.v1',LOG_DAYS=60*DAY;
/**
 * The ride history (with its full recordings) stays on the computer that was ridden on; the ride log is small
 * and goes with the account. Classic and Pedalborn log their own rides as they go. Rides from Spindlkin, The
 * Chainrings and GPS files only joined the history, so Time Played on another device never showed them
 * (owner, Dec 27). This adds each one the log is missing. Returns how many.
 */
export function logMissingRides(history:StatRide[],now=Date.now()):number{
  let log:(LogRide&{name?:string})[]=[];
  try{const a=JSON.parse(localStorage.getItem(RIDE_LOG)||'[]');if(Array.isArray(a))log=a.filter(e=>e&&Number.isFinite(e.start));}catch{/* start again */}
  const logged=log.map(statFromLog).filter((r):r is StatRide=>!!r);
  // mergeRides keeps only the first list plus what it doesn't cover: the same ride is never logged twice.
  const missing=mergeRides(logged,history.filter(r=>r.src==='history'&&r.sec>=60&&now-r.start<LOG_DAYS&&!log.some(l=>l.id===r.id))).filter(r=>r.src==='history');
  if(!missing.length)return 0;
  const add=missing.map(r=>({id:r.id,mode:r.mode,start:r.start,end:r.end,elapsed:r.sec,meters:r.meters,ascent:r.ascent,...(r.w?{w:r.w}:{}),...(r.h?{h:r.h}:{}),...(r.e?{e:r.e}:{})}));
  try{localStorage.setItem(RIDE_LOG,JSON.stringify([...log.filter(e=>now-Number(e.start)<LOG_DAYS),...add].sort((a,b)=>Number(a.start)-Number(b.start)).slice(-500)));return add.length;}catch{return 0;/* storage full: tried again next time */}
}
/** A ride deleted from the history leaves the log too. */
export function forgetLoggedRide(id:string):void{
  try{const a=JSON.parse(localStorage.getItem(RIDE_LOG)||'[]');if(Array.isArray(a)&&a.some(e=>e?.id===id))localStorage.setItem(RIDE_LOG,JSON.stringify(a.filter(e=>e?.id!==id)));}catch{/* nothing logged */}
}
export type RideSource={keys():Promise<string[]>;get(id:string):Promise<SourceRide|undefined>};
type Cache={v:number;rides:StatRide[]};
function readCache():StatRide[]{
  try{const c=JSON.parse(localStorage.getItem(STATS_KEY)||'null') as Cache|null;return c?.v===VERSION&&Array.isArray(c.rides)?c.rides.filter(r=>r&&r.id&&Number.isFinite(r.start)):[];}catch{return [];}
}
/** Every ride, boiled down. Reads only rides it hasn't seen; a ride deleted from the history drops out. */
export async function loadStatRides(src:RideSource):Promise<StatRide[]>{
  const cached=readCache(),known=new Map(cached.filter(r=>r.src==='history').map(r=>[r.id,r]));
  const history:StatRide[]=[];let failed=false;
  try{
    for(const id of await src.keys()){
      let r=known.get(id)||null;
      if(!r){try{const full=await src.get(id);r=full?statFromHistory(full):null;}catch(error){console.warn('Could not read a ride for Time Played',error);}}
      if(r)history.push(r);
    }
  }catch(error){console.warn('Ride history unavailable',error);failed=true;history.push(...known.values());}
  let live:LogRide[]=[];
  try{const a=JSON.parse(localStorage.getItem('breakaway.ride-log.v1')||'[]');if(Array.isArray(a))live=a;}catch{/* none */}
  // The log forgets rides after 60 days; the ones already here stay.
  const log=new Map(cached.filter(r=>r.src==='log').map(r=>[r.id,r]));
  for(const l of live){const r=statFromLog(l||{});if(r)log.set(r.id,r);}
  const rides=mergeRides(history,[...log.values()]);
  if(!failed)try{localStorage.setItem(STATS_KEY,JSON.stringify({v:VERSION,rides}));}catch{/* storage full: worked out again next time */}
  return rides;
}

/* ---------- totals ---------- */
export type Range='week'|'month'|'m3'|'m6'|'m9'|'year'|'all';
export const RANGES:[Range,string,string][]=[['week','WEEK','This week'],['month','MONTH','This month'],['m3','3 MONTHS','Last 3 months'],['m6','6 MONTHS','Last 6 months'],['m9','9 MONTHS','Last 9 months'],['year','YEAR','This year'],['all','ALL TIME','All time']];
export type Sum={rides:number;sec:number;meters:number;ascent:number};
export type Bar=Sum&{from:number;to:number;label:string;title:string};
const at=(y:number,m:number,d=1)=>new Date(y,m,d).getTime();
const MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const day=(t:number)=>{const d=new Date(t);return MONTHS[d.getMonth()]+' '+d.getDate();};
/** Weeks run Monday to Sunday, as on Strava. */
export const weekStart=(t:number)=>{const d=new Date(t);return at(d.getFullYear(),d.getMonth(),d.getDate()-(d.getDay()+6)%7);};
export function sumRides(rides:StatRide[],from:number,to:number):Sum{
  const s:Sum={rides:0,sec:0,meters:0,ascent:0};
  for(const r of rides)if(r.start>=from&&r.start<to){s.rides++;s.sec+=r.sec;s.meters+=r.meters;s.ascent+=r.ascent;}
  return s;
}
/** Start and end of a period; back = how many periods ago. 3, 6 and 9 months end with the current month. */
export function span(range:Range,now:number,back=0,first=now):{from:number;to:number;title:string}{
  const d=new Date(now),y=d.getFullYear(),m=d.getMonth();
  if(range==='week'){const w=new Date(weekStart(now)),from=at(w.getFullYear(),w.getMonth(),w.getDate()-7*back),e=new Date(from),to=at(e.getFullYear(),e.getMonth(),e.getDate()+7);
    return {from,to,title:day(from)+' – '+day(to-DAY/2)+', '+new Date(to-DAY/2).getFullYear()};}
  if(range==='year')return {from:at(y-back,0),to:at(y-back+1,0),title:String(y-back)};
  if(range==='all'){const f=new Date(Math.min(first,now));return {from:at(f.getFullYear(),f.getMonth()),to:at(y,m+1),title:'Since '+MONTHS[f.getMonth()]+' '+f.getFullYear()};}
  const n=range==='month'?1:range==='m3'?3:range==='m6'?6:9,from=at(y,m+1-n*(back+1)),to=at(y,m+1-n*back),a=new Date(from),b=new Date(to-DAY);
  return {from,to,title:n===1?MONTHS[a.getMonth()]+' '+a.getFullYear():MONTHS[a.getMonth()]+(a.getFullYear()!==b.getFullYear()?' '+a.getFullYear():'')+' – '+MONTHS[b.getMonth()]+' '+b.getFullYear()};
}
/** The period before, up to the same point in it, so half a week is compared with half a week. */
export function before(range:Range,now:number,back=0):{from:number;to:number}|null{
  if(range==='all')return null;
  const cur=span(range,now,back),prev=span(range,now,back+1);
  return {from:prev.from,to:now<cur.to?Math.min(prev.to,prev.from+(now-cur.from)):prev.to};
}
export function bars(rides:StatRide[],range:Range,now:number,back=0,first=now):Bar[]{
  const {from,to}=span(range,now,back,first),out:Bar[]=[],add=(a:number,b:number,label:string,title:string)=>out.push({from:a,to:b,label,title,...sumRides(rides,a,b)});
  const f=new Date(from);
  if(range==='week')for(let i=0;i<7;i++){const a=at(f.getFullYear(),f.getMonth(),f.getDate()+i);add(a,at(f.getFullYear(),f.getMonth(),f.getDate()+i+1),['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i],day(a));}
  else if(range==='month')for(let i=1,a=from;a<to;i++){const b=at(f.getFullYear(),f.getMonth(),i+1);add(a,b,i===1||i%7===1?String(i):'',day(a));a=b;}
  else if(range==='m3')for(let a=from,mo=-1;a<to;){const w=new Date(weekStart(a)),b=Math.min(to,at(w.getFullYear(),w.getMonth(),w.getDate()+7)),k=new Date(a).getMonth();add(a,b,k!==mo?MONTHS[k]:'',day(a)+' – '+day(b-DAY/2));mo=k;a=b;}
  else{
    const months=(new Date(to).getFullYear()-f.getFullYear())*12+new Date(to).getMonth()-f.getMonth();
    if(months>24)for(let y=f.getFullYear();at(y,0)<to;y++)add(at(y,0),at(y+1,0),String(y),String(y));
    else for(let i=0;i<months;i++){const a=at(f.getFullYear(),f.getMonth()+i),d=new Date(a);add(a,at(f.getFullYear(),f.getMonth()+i+1),months>12&&i%2?'':MONTHS[d.getMonth()],MONTHS[d.getMonth()]+' '+d.getFullYear());}
  }
  return out;
}

/* ---------- records ---------- */
export type Record_={v:number;ride:StatRide};
export function record(rides:StatRide[],kind:'w'|'h',seconds:number,from=0):Record_|null{
  let best:Record_|null=null;
  for(const r of rides){const v=r[kind]?.[seconds];if(r.start>=from&&v&&(!best||v>best.v))best={v,ride:r};} // a tie keeps the first
  return best;
}
export function efficiencyRecord(rides:StatRide[],from=0):StatRide|null{
  let best:StatRide|null=null;
  for(const r of rides)if(r.start>=from&&r.e&&(!best||r.e.r>best.e!.r))best=r;
  return best;
}
