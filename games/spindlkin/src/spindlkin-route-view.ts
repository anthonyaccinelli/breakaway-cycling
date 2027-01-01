/** View-only route maths for the full-width Explore screen: climb detection,
 * the 5-mile auto climb-zoom window, ascent and the biome at a distance.
 * Nothing here feeds the trainer, TCX, encounter timing or saved progress. */
import {biomeAtDistance,isBiomeId} from './spindlkin-biome-journey';
import type {BiomeId,BiomeTimeline} from './spindlkin-biome-journey';

export const METERS_PER_MILE=1609.344;
export const PROFILE_WINDOW_METERS=5*METERS_PER_MILE;
export const PROFILE_BEHIND_METERS=.5*METERS_PER_MILE;
/** A climb must average at least this grade (%) over at least CLIMB_MIN_METERS. */
export const CLIMB_MIN_GRADE=3;
export const CLIMB_MIN_METERS=300;
/** While inside a climb the grade may relax to this before it ends. */
export const CLIMB_HOLD_GRADE=2;
/** Short dips up to this length do not split one climb into two. */
export const CLIMB_MAX_DIP_METERS=100;
/** The zoom engages when the next climb starts within this distance. */
export const CLIMB_LOOKAHEAD_METERS=1.5*METERS_PER_MILE;

export type Climb={startMeters:number;endMeters:number;lengthMeters:number;averageGrade:number};
export type RouteShape={samples:readonly number[];totalMeters:number;biomeTimeline?:BiomeTimeline;biomeId?:string;seaLevel?:number};

const finite=(n:unknown):n is number=>typeof n==='number'&&Number.isFinite(n);

/** Elevation (m) at a distance along the route, linearly interpolated. */
export function elevationAt(route:RouteShape,meters:number):number{
 const s=route.samples,n=s.length;
 if(n===0)return 0;
 if(n===1||!finite(route.totalMeters)||route.totalMeters<=0)return finite(s[0])?s[0]:0;
 const p=Math.max(0,Math.min(n-1.000001,meters/route.totalMeters*(n-1)));
 const i=Math.floor(p),a=finite(s[i])?s[i]:0,b=finite(s[i+1])?s[i+1]:a;
 return a+(b-a)*(p-i);
}
/** Grade (%) at a distance, over a 40 m span like the explore road. */
export function gradeAt(route:RouteShape,meters:number):number{
 const before=Math.max(0,meters-20),after=Math.min(route.totalMeters,meters+20);
 if(after-before<1)return 0;
 return (elevationAt(route,after)-elevationAt(route,before))/(after-before)*100;
}
export function biomeAt(route:RouteShape,meters:number):BiomeId{
 if(route.biomeTimeline&&Array.isArray(route.biomeTimeline.stops)&&route.biomeTimeline.stops.length)
  return biomeAtDistance(route.biomeTimeline,meters);
 return isBiomeId(route.biomeId)?route.biomeId:'forest';
}
/** From one place to the next (owner, Dec 31): a change takes a mile and a half, each part in its own
 * time. w: 0 = all the old place, 0.5 = the border, 1 = all the new one. Pedalborn's road-view.js has
 * the same numbers. */
const MIX_HALF=1200; // metres each side of the border
const over=(w:number,a:number,b:number)=>{const t=Math.max(0,Math.min(1,(w-a)/(b-a)));return t*t*(3-2*t);};
export const MIX={
 trees:(w:number)=>over(w,.02,.8), // what grows here changes first
 land:(w:number)=>over(w,.05,.5), // the sea draws off
 rise:(w:number)=>over(w,.18,.72), // the new horizon comes up
 sink:(w:number)=>over(w,.3,.85), // the old one goes down
 ground:(w:number)=>over(w,.3,.95) // the ground goes last, in patches
};
export function mixAt(route:RouteShape,m:number):{from:BiomeId;to:BiomeId;w:number}{
 const stops=route.biomeTimeline?.stops||[];
 for(let i=1;i<stops.length;i++){
  const d=m-stops[i].startMeters;
  if(Math.abs(d)<MIX_HALF&&stops[i].biome!==stops[i-1].biome)
   return {from:stops[i-1].biome,to:stops[i].biome,w:.5+d/(2*MIX_HALF)};
 }
 const b=biomeAt(route,m);
 return {from:b,to:b,w:0};
}
/** Total climbing (m) from the start of the route to `meters`. */
export function ascentTo(route:RouteShape,meters:number):number{
 const s=route.samples,n=s.length;
 if(n<2||!finite(route.totalMeters)||route.totalMeters<=0)return 0;
 const step=route.totalMeters/(n-1),end=Math.max(0,Math.min(route.totalMeters,meters));
 let total=0;
 const whole=Math.floor(end/step);
 for(let i=0;i<whole&&i<n-1;i++){const d=(s[i+1]??0)-(s[i]??0);if(d>0)total+=d;}
 if(whole<n-1){const d=elevationAt(route,end)-(s[whole]??0);if(d>0)total+=d;}
 return total;
}
/** Every climb on the route: >= 3% average over >= 300 m, held together
 * while the grade stays >= 2%, with dips up to 100 m allowed. */
export function findClimbs(route:RouteShape):Climb[]{
 const out:Climb[]=[];
 const total=route.totalMeters;
 if(!finite(total)||total<=0||route.samples.length<2)return out;
 const step=50;
 const smooth=(m:number)=>(elevationAt(route,Math.min(total,m+75))-elevationAt(route,Math.max(0,m-75)))/150*100;
 let start=-1,last=-1,dip=0;
 const close=()=>{
  const length=last-start;
  const averageGrade=(elevationAt(route,last)-elevationAt(route,start))/Math.max(1,length)*100;
  if(length>=CLIMB_MIN_METERS&&averageGrade>=CLIMB_MIN_GRADE)
   out.push({startMeters:start,endMeters:last,lengthMeters:length,averageGrade});
  start=-1;
 };
 for(let m=0;m<=total;m+=step){
  const g=smooth(m);
  if(start<0){if(g>=CLIMB_MIN_GRADE){start=m;last=m;dip=0;}}
  else if(g>=CLIMB_HOLD_GRADE){last=m;dip=0;}
  else if((dip+=step)>CLIMB_MAX_DIP_METERS)close();
 }
 if(start>=0)close();
 return out;
}
/** The climb the rider is on (a little slack either side), else the next one
 * starting within the look-ahead distance. */
export function climbInFocus(climbs:readonly Climb[],riderMeters:number):{climb:Climb|null;onClimb:boolean}{
 const on=climbs.find(c=>riderMeters>=c.startMeters-20&&riderMeters<=c.endMeters+60)||null;
 if(on)return {climb:on,onClimb:true};
 const next=climbs.find(c=>c.startMeters>riderMeters&&c.startMeters-riderMeters<=CLIMB_LOOKAHEAD_METERS)||null;
 return {climb:next,onClimb:false};
}
/** Target window for the 5-mile profile. With auto zoom and a climb in focus
 * it tightens to that climb (18% padding, 1–5 mi wide) and always keeps the
 * rider in view; otherwise 0.5 mi behind to 4.5 mi ahead. */
export function profileWindow(totalMeters:number,riderMeters:number,climb:Climb|null,autoZoom=true):{start:number;end:number;zoomed:boolean}{
 const total=Math.max(1000,totalMeters);
 let start=Math.max(0,riderMeters-PROFILE_BEHIND_METERS);
 if(start+PROFILE_WINDOW_METERS>total)start=Math.max(0,total-PROFILE_WINDOW_METERS);
 let end=Math.min(total,start+PROFILE_WINDOW_METERS);
 if(!autoZoom||!climb)return {start,end,zoomed:false};
 const pad=Math.max(120,climb.lengthMeters*.18);
 start=Math.max(0,Math.min(riderMeters-.1*METERS_PER_MILE,climb.startMeters-pad));
 end=Math.min(total,climb.endMeters+pad);
 if(end-start<METERS_PER_MILE){
  const mid=(start+end)/2;
  start=Math.max(0,mid-METERS_PER_MILE/2);end=Math.min(total,start+METERS_PER_MILE);
 }
 if(end-start>PROFILE_WINDOW_METERS)end=start+PROFILE_WINDOW_METERS;
 return {start,end,zoomed:true};
}
/** Grade bucket used by every biome grade palette (6 colours). */
export const gradeBucket=(grade:number)=>grade<0?0:grade<1?1:grade<4?2:grade<8?3:grade<12?4:5;

/** Climb category from length × average grade (metres × %), the scoring
 * cycling apps use: Cat 4 ≥ 8,000, Cat 3 ≥ 16,000, Cat 2 ≥ 32,000,
 * Cat 1 ≥ 64,000, HC ≥ 80,000. Below 8,000 the climb is uncategorized. */
export type ClimbCategory='HC'|'1'|'2'|'3'|'4';
export function climbCategory(c:Climb):ClimbCategory|null{
 const score=c.lengthMeters*Math.max(0,c.averageGrade);
 return score>=80000?'HC':score>=64000?'1':score>=32000?'2':score>=16000?'3':score>=8000?'4':null;
}
export const climbCategoryLabel=(cat:ClimbCategory)=>cat==='HC'?'HC CLIMB':'CAT '+cat+' CLIMB';
/** The categorized climb the full-route map should zoom into: the one being
 * ridden, or the next one starting within the look-ahead. */
export function categorizedClimbInFocus(climbs:readonly Climb[],riderMeters:number,lookahead=CLIMB_LOOKAHEAD_METERS):{climb:Climb;category:ClimbCategory;onClimb:boolean}|null{
 for(const c of climbs){
  const category=climbCategory(c);
  if(!category)continue;
  if(riderMeters>=c.startMeters-20&&riderMeters<=c.endMeters+60)return {climb:c,category,onClimb:true};
 }
 for(const c of climbs){
  const category=climbCategory(c);
  if(category&&c.startMeters>riderMeters&&c.startMeters-riderMeters<=lookahead)return {climb:c,category,onClimb:false};
 }
 return null;
}
/** Window for the zoomed map: the climb with padding, always including the rider. */
export function climbMapWindow(c:Climb,riderMeters:number,totalMeters:number):{start:number;end:number}{
 const pad=Math.max(150,c.lengthMeters*.15);
 const start=Math.max(0,Math.min(riderMeters-100,c.startMeters-pad));
 const end=Math.min(Math.max(totalMeters,c.endMeters),Math.max(riderMeters+100,c.endMeters+pad));
 return {start,end:Math.max(end,start+400)};
}
