/** Workouts as roads (Dec 28): any structured workout becomes a rideable route.
 *  Hard intervals are climbs, the recovery after one is the descent, warm-up, cool-down and
 *  easy riding are flat roads, endurance is gently rolling. Each section is as long as the
 *  rider covers in its time at its target power on its grade, worked out with the same
 *  physics the ride uses (virtual-drivetrain.ts), so the climbs arrive with the intervals.
 *  Pure logic: no DOM.
 */
import {DRIVETRAIN_EFFICIENCY,roadForce} from './virtual-drivetrain';
import type {Segment} from './workouts';

export type RoadKind='flat'|'rolling'|'climb'|'descent';
export type RoadSection={name:string;kind:RoadKind;grade:number;seconds:number;watts:number;start:number;end:number};
export type WorkoutRoad={points:{distance:number;elevation:number;grade:number}[];sections:RoadSection[];gainMeters:number;meters:number};
export type RoadRider={ftp:number;massKg:number;crr:number};

export const WORKOUT_ROAD=Object.freeze({
 /** Intervals at or above this share of FTP are climbs. */
 climbFrom:.76,
 /** Endurance (this share up to climbFrom) rolls; anything easier is flat. */
 rollFrom:.56,
 minClimb:2.5,maxClimb:9,minDescent:2,maxDescent:8,
 /** Gentle wobble on flat road, and the rolling road's swing (percent). */
 flatSwing:.6,rollSwing:1.6,
 /** Grade changes ease in over this many metres. */
 ease:120,
 /** Easy riding past the end, so a rider who is ahead of the clock still has road. */
 tailSeconds:20*60,
 step:20,
 maxPoints:4000,
 startElevation:600,
 /** Faster than this on a descent is unrealistic for the road picture: hold it here. */
 maxSpeed:17
});
const clamp=(n:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,n));
const share=(s:Segment)=>s.free?.6:(s.low+s.high)/2;
const easyName=(name:string)=>/warm|cool|spin|easy|free/i.test(name);

/** The grade of a climb for an interval at this share of FTP: threshold about 4%, VO2 7%, sprints 9%. */
export function climbGrade(pct:number):number{
 const W=WORKOUT_ROAD;return Math.round(clamp(2+(pct-W.climbFrom)*20,W.minClimb,W.maxClimb)*10)/10;
}
/** Steady speed (m/s) at this power and grade, by bisection on the ride's own road force. */
export function steadySpeed(watts:number,grade:number,rider:Pick<RoadRider,'massKg'|'crr'>):number{
 const road={massKg:Math.max(35,rider.massKg),gradePercent:grade,crr:Math.max(0,rider.crr)},p=Math.max(0,watts)*DRIVETRAIN_EFFICIENCY;
 let lo=0,hi=30;
 // Steep descent: gravity alone may hold the bike above any speed in range.
 if(roadForce(hi,road)*hi<p||roadForce(hi,road)<0)return WORKOUT_ROAD.maxSpeed;
 for(let i=0;i<60;i++){const v=(lo+hi)/2;if(roadForce(v,road)*v<p)lo=v;else hi=v;}
 return clamp((lo+hi)/2,1,WORKOUT_ROAD.maxSpeed);
}
/** What each interval becomes: its kind and grade. The descent's grade is settled with its length. */
export function plan(segments:Segment[]):{kind:RoadKind;grade:number}[]{
 const W=WORKOUT_ROAD,out:{kind:RoadKind;grade:number}[]=[];
 segments.forEach((s,i)=>{
  const pct=share(s),prev=out[i-1];
  // Warm-ups and cool-downs are flat even right after a climb.
  if(!s.free&&pct>=W.climbFrom)out.push({kind:'climb',grade:climbGrade(pct)});
  else if(/warm|cool/i.test(s.name))out.push({kind:'flat',grade:0});
  else if(prev?.kind==='climb')out.push({kind:'descent',grade:-W.minDescent});
  else if(s.free||easyName(s.name)||pct<W.rollFrom)out.push({kind:'flat',grade:0});
  else out.push({kind:'rolling',grade:0});
 });
 return out;
}
/** Builds the road. Distances in metres from 0; elevation in metres. */
export function workoutRoad(segments:Segment[],rider:RoadRider):WorkoutRoad{
 const W=WORKOUT_ROAD,kinds=plan(segments),ftp=clamp(rider.ftp||250,50,1000);
 const sections:RoadSection[]=[];let at=0,climbed=0;
 segments.forEach((s,i)=>{
  const k=kinds[i],seconds=Math.max(1,s.minutes*60),watts=Math.max(40,share(s)*ftp);
  let grade=k.grade;
  if(k.kind==='descent'){
   // Give back what the climb gained: the steeper of the minimum and what it takes, up to the maximum.
   const guess=steadySpeed(watts,-4,rider)*seconds,need=guess>0?climbed/guess*100:W.minDescent;
   grade=-Math.round(clamp(need,W.minDescent,W.maxDescent)*10)/10;
  }
  const length=steadySpeed(watts,grade,rider)*seconds;
  sections.push({name:s.name,kind:k.kind,grade,seconds,watts:Math.round(watts),start:at,end:at+length});
  at+=length;
  if(k.kind==='climb')climbed+=length*grade/100;else if(k.kind==='descent')climbed=Math.max(0,climbed+length*grade/100);
 });
 const tailWatts=.55*ftp,tail=steadySpeed(tailWatts,0,rider)*W.tailSeconds;
 sections.push({name:'Spin out',kind:'flat',grade:0,seconds:W.tailSeconds,watts:Math.round(tailWatts),start:at,end:at+tail});
 at+=tail;
 const step=Math.max(W.step,at/(W.maxPoints-1)),n=Math.max(2,Math.ceil(at/step)+1);
 // The grade at a distance, easing from one section into the next.
 const sectionAt=(d:number)=>{let i=0;while(i<sections.length-1&&d>=sections[i].end)i++;return i;};
 const raw=(d:number)=>{
  const sec=sections[sectionAt(d)],x=d-sec.start;
  if(sec.kind==='rolling')return W.rollSwing*Math.sin(x/700*Math.PI*2);
  if(sec.kind==='flat')return W.flatSwing*Math.sin(x/900*Math.PI*2)*Math.min(1,x/300);
  return sec.grade;
 };
 const points:WorkoutRoad['points']=[];let elevation=W.startElevation,gain=0,prevGrade=0;
 for(let i=0;i<n;i++){
  const d=Math.min(at,i*step);
  // Average the raw grade over the easing window so a climb does not start like a wall.
  let sum=0,count=0;for(let e=-W.ease/2;e<=W.ease/2;e+=W.ease/6){sum+=raw(clamp(d+e,0,at));count++;}
  const grade=Math.round(sum/count*100)/100;
  if(i){const rise=(d-points[i-1].distance)*(prevGrade+grade)/200;elevation+=rise;if(rise>0)gain+=rise;}
  points.push({distance:Math.round(d*10)/10,elevation:Math.round(elevation*100)/100,grade});prevGrade=grade;
 }
 return {points,sections,gainMeters:Math.round(gain),meters:Math.round(at)};
}
/** Short words for a section, for the road view's interval card. */
export const ROAD_WORDS:Record<RoadKind,string>={flat:'Flat road',rolling:'Rolling road',climb:'Climb',descent:'Descent'};
