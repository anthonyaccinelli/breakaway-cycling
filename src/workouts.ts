/** Structured workouts: the model, the saved library and the ride clock.
 *  Pure logic (no DOM, trainer or network). The builder screen is src/workout-builder.ts;
 *  Pedalborn's Workout mode rides the same list (questWorkouts below).
 */
export type Segment={name:string;minutes:number;low:number;high:number;free?:boolean}; // low/high: share of FTP. free: no target, ride at any power
/** Power is % of FTP, unless the rider typed watts (a fixed number that ignores FTP changes) or chose free. */
export type SteadyBlock={kind:'steady';name:string;minutes:number;pct:number;watts?:number;free?:boolean};
export type RepeatBlock={kind:'repeat';name:string;count:number;minutes:number;pct:number;restMinutes:number;restPct:number;
 watts?:number;free?:boolean;restWatts?:number;restFree?:boolean;
 /** Rest only between intervals: none after the last one. */
 between?:boolean};
export type Block=SteadyBlock|RepeatBlock;
export type Workout={id:string;name:string;description:string;category:string;blocks:Block[]};
export type RideWorkout={id:string;name:string;description:string;category:string;segments:Segment[]};
export type Control='structured'|'guided';

export const SAVED_WORKOUTS_KEY='breakaway.workouts.saved.v1';
/** Kept from Breakaway Coach so past ramp tests still count; the Pedalborn leaderboard reads it. */
export const FTP_TESTS_KEY='breakaway.coach.ftp-tests.v1';
export const RAMP_ID='ramp-test';
/** Pedalborn refuses workouts with more segments than this (cycle-quest/quest-workout.js). */
export const LIMITS=Object.freeze({segments:40,minMinutes:.25,maxMinutes:240,minPct:25,maxPct:200,minWatts:30,maxWatts:1000,maxCount:20,totalMinutes:300,saved:40});

const steady=(name:string,minutes:number,pct:number):SteadyBlock=>({kind:'steady',name,minutes,pct});
const repeat=(name:string,count:number,minutes:number,pct:number,restMinutes:number,restPct:number):RepeatBlock=>
 ({kind:'repeat',name,count,minutes,pct,restMinutes,restPct});

import {LIBRARY} from './workout-library';

/** The original five, still first in the list; the library follows. */
const STARTERS:readonly Workout[]=[
 {id:'recovery',name:'Recovery Spin',category:'Recovery',description:'Easy spinning and relaxed cadence.',
  blocks:[steady('Ease in',5,45),steady('Easy spin',20,52),steady('Cool down',5,40)]},
 {id:'endurance',name:'Aerobic Builder',category:'Endurance',description:'One steady effort you could hold a conversation through.',
  blocks:[steady('Warm up',8,53),steady('Zone 2 cruise',45,66),steady('Cool down',7,45)]},
 {id:'tempo',name:'Tempo Builder',category:'Tempo',description:'Sustained, controlled work with short recoveries.',
  blocks:[steady('Warm up',10,55),repeat('Tempo',2,10,82,4,53),steady('Cool down',6,45)]},
 {id:'sweetspot',name:'Sweet Spot Builder',category:'Sweet Spot',description:'Builds sustainable power without going all out.',
  blocks:[steady('Warm up',10,58),repeat('Sweet Spot',3,10,91,5,52),steady('Cool down',5,45)]},
 {id:'vo2',name:'VO2 Intervals',category:'VO2 Max',description:'Short, hard efforts with easy recoveries.',
  blocks:[steady('Warm up',10,58),repeat('Work',4,3,110,4,49),steady('Cool down',8,45)]}
];
export const READY_MADE:readonly Workout[]=[...STARTERS,...LIBRARY];
/** True for a ready-made workout the rider has not changed (only these earn the finish bonus). */
export const isReadyMade=(w:Workout)=>READY_MADE.some(x=>x.id===w.id&&JSON.stringify(x.blocks)===JSON.stringify(w.blocks));
export const newWorkout=():Workout=>({id:'',name:'My workout',category:'Custom',description:'',
 blocks:[steady('Warm up',10,55),repeat('Work',4,4,100,3,50),steady('Cool down',5,45)]});

const text=(value:unknown,max:number)=>typeof value==='string'?value.replace(/\s+/g,' ').trim().slice(0,max):'';
const within=(value:unknown,min:number,max:number)=>typeof value==='number'&&Number.isFinite(value)&&value>=min&&value<=max;

type Power={pct:number;watts?:number;free?:boolean};
function cleanPower(pct:unknown,watts:unknown,free:unknown):Power|null{
 const kept=within(pct,LIMITS.minPct,LIMITS.maxPct)?pct as number:50;
 if(free===true)return {pct:kept,free:true};
 if(watts!==undefined)return within(watts,LIMITS.minWatts,LIMITS.maxWatts)?{pct:kept,watts:Math.round(watts as number)}:null;
 return within(pct,LIMITS.minPct,LIMITS.maxPct)?{pct:pct as number}:null;
}
/** A block exactly as entered, or null if any number is missing or out of range. */
export function cleanBlock(raw:unknown):Block|null{
 if(!raw||typeof raw!=='object')return null;
 const b=raw as Partial<Omit<RepeatBlock,'kind'>>&{kind?:string};
 const work=cleanPower(b.pct,b.watts,b.free);
 if(!work||!within(b.minutes,LIMITS.minMinutes,LIMITS.maxMinutes))return null;
 const name=text(b.name,40)||'Interval';
 if(b.kind==='steady')return {...steady(name,b.minutes!,work.pct),...work};
 const rest=cleanPower(b.restPct,b.restWatts,b.restFree);
 if(b.kind!=='repeat'||!rest||!Number.isInteger(b.count)||!within(b.count,1,LIMITS.maxCount)||!within(b.restMinutes,LIMITS.minMinutes,LIMITS.maxMinutes))return null;
 return {...repeat(name,b.count!,b.minutes!,work.pct,b.restMinutes!,rest.pct),...work,
  ...(rest.watts!==undefined?{restWatts:rest.watts}:{}),...(rest.free?{restFree:true}:{}),...(b.between===true?{between:true}:{})};
}
const segment=(name:string,minutes:number,pct:number):Segment=>({name,minutes,low:(pct-3)/100,high:(pct+3)/100});
function powered(name:string,minutes:number,p:Power,ftp:number):Segment{
 if(p.free)return {name,minutes,low:.45,high:.55,free:true};
 if(p.watts===undefined)return segment(name,minutes,p.pct);
 const share=p.watts/ftp,band=Math.min(.03,share*.2);
 return {name,minutes,low:share-band,high:share+band};
}
export function toSegments(blocks:readonly Block[],ftp:number):Segment[]{
 return blocks.flatMap(b=>b.kind==='steady'?[powered(b.name,b.minutes,b,ftp)]
  :Array.from({length:b.count},(_,i)=>[
   powered(b.count>1?b.name+' '+(i+1)+' of '+b.count:b.name,b.minutes,b,ftp),
   ...(b.between&&i===b.count-1?[]:[powered('Recovery',b.restMinutes,{pct:b.restPct,watts:b.restWatts,free:b.restFree},ftp)])
  ]).flat());
}
/** What stops this workout being saved or ridden, in words for the rider. Empty when it is fine. */
export function workoutProblem(w:Workout):string{
 if(!text(w.name,60))return 'Give your workout a name.';
 if(!w.blocks.length)return 'Add at least one block.';
 if(w.blocks.some(b=>!cleanBlock(b)))
  return 'Fill in the highlighted boxes: '+LIMITS.minMinutes+'–'+LIMITS.maxMinutes+' minutes, '+LIMITS.minPct+'–'+LIMITS.maxPct+'% of FTP or '+LIMITS.minWatts+'–'+LIMITS.maxWatts+' watts, and 1–'+LIMITS.maxCount+' repeats.';
 const segments=toSegments(w.blocks,250); // only counts and minutes matter here
 if(segments.length>LIMITS.segments)return 'That is '+segments.length+' intervals. The most a workout can have is '+LIMITS.segments+'.';
 if(segments.reduce((sum,s)=>sum+s.minutes,0)>LIMITS.totalMinutes)return 'Keep the workout under '+LIMITS.totalMinutes/60+' hours.';
 return '';
}
export function cleanWorkout(raw:unknown):Workout|null{
 if(!raw||typeof raw!=='object')return null;
 const w=raw as Partial<Workout>;
 const id=text(w.id,60),blocks=Array.isArray(w.blocks)?w.blocks.map(cleanBlock):[];
 if(!id||blocks.some(b=>!b))return null;
 const clean:Workout={id,name:text(w.name,60),description:text(w.description,200),category:'Custom',blocks:blocks as Block[]};
 return workoutProblem(clean)?null:clean;
}

type Store=Pick<Storage,'getItem'|'setItem'>;
function readList(store:Pick<Storage,'getItem'>|null,key:string):unknown[]{
 try{const value=JSON.parse(store?.getItem(key)||'[]');return Array.isArray(value)?value:[];}catch{return [];}
}
export function savedWorkouts(store:Pick<Storage,'getItem'>|null):Workout[]{
 const seen=new Set<string>();
 return readList(store,SAVED_WORKOUTS_KEY).map(cleanWorkout)
  .filter((w):w is Workout=>!!w&&!seen.has(w.id)&&!!seen.add(w.id)).slice(0,LIMITS.saved);
}
/** Saves a new workout, or replaces the one with the same id. Throws with a message for the rider. */
export function saveWorkout(store:Store,w:Workout,makeId=()=>'custom-'+Date.now().toString(36)):Workout{
 const problem=workoutProblem(w);
 if(problem)throw Error(problem);
 const list=savedWorkouts(store),clean=cleanWorkout({...w,id:w.id||makeId()})!;
 const at=list.findIndex(x=>x.id===clean.id);
 if(at>=0)list[at]=clean;
 else if(list.length>=LIMITS.saved)throw Error('You have '+LIMITS.saved+' saved workouts. Delete one first.');
 else list.unshift(clean);
 store.setItem(SAVED_WORKOUTS_KEY,JSON.stringify(list));
 return clean;
}
export function deleteWorkout(store:Store,id:string):void{
 store.setItem(SAVED_WORKOUTS_KEY,JSON.stringify(savedWorkouts(store).filter(w=>w.id!==id)));
}
export function toRide(w:Workout,ftp:number):RideWorkout{
 return {id:w.id||'unsaved',name:text(w.name,60),description:w.description,category:w.category,segments:toSegments(w.blocks,ftp)};
}
/** Pedalborn's Workout mode list: the rider's own workouts first. The ramp test stays in Classic. */
export function questWorkouts(store:Pick<Storage,'getItem'>|null,ftp:number):RideWorkout[]{
 return [...savedWorkouts(store),...READY_MADE].map(w=>toRide(w,ftp));
}

// ---- Ramp FTP test ----------------------------------------------------------------------
// 5 minutes easy, then 1-minute steps from 50% FTP up 6% a minute until you can't hold it.
// FTP = 75% of the best minute. It counts once the rider is past the warm-up and five steps.
export const RAMP=Object.freeze({warmup:5,start:50,step:6,steps:25,cooldown:5,ftpShare:.75,minSteps:5});
export function rampTest():RideWorkout{
 const steps=Array.from({length:RAMP.steps},(_,i)=>segment('Step '+(i+1),1,RAMP.start+RAMP.step*i));
 return {id:RAMP_ID,name:'Ramp FTP Test',category:'Test',
  description:'One-minute steps that keep climbing. End the workout when you can’t hold the target: your FTP is 75% of your best minute.',
  segments:[segment('Warm up',RAMP.warmup,50),...steps,segment('Cool down',RAMP.cooldown,40)]};
}
export type FtpTest={date:string;ftp:number;bestMinute:number;protocol:'ramp'};
export function rampResult(bestMinute:number,elapsedSeconds:number,date=new Date()):FtpTest|null{
 if(!(bestMinute>=100)||elapsedSeconds<(RAMP.warmup+RAMP.minSteps)*60)return null;
 return {date:date.toISOString(),ftp:Math.round(bestMinute*RAMP.ftpShare),bestMinute:Math.round(bestMinute),protocol:'ramp'};
}
export function recordFtpTest(store:Store,test:FtpTest):void{
 store.setItem(FTP_TESTS_KEY,JSON.stringify([...readList(store,FTP_TESTS_KEY),test].slice(-24)));
}

// ---- Riding a workout -------------------------------------------------------------------
export const workoutSeconds=(w:RideWorkout)=>Math.round(w.segments.reduce((sum,s)=>sum+s.minutes*60,0));
export const targetWatts=(ftp:number,s:Segment,adjust=1)=>
 Math.max(30,Math.min(1000,Math.round(ftp*(s.low+s.high)/2*adjust)));
export const targetText=(ftp:number,s:Segment,adjust=1)=>s.free?'free ride':targetWatts(ftp,s,adjust)+' W';
export function clock(seconds:number):string{
 const t=Math.max(0,Math.ceil(seconds)),h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=String(t%60).padStart(2,'0');
 return h?h+':'+String(m).padStart(2,'0')+':'+s:m+':'+s;
}
/** Route distance is a safety buffer, not an estimate: the workout ends on time, and Classic
 *  must not finish the route first. 24 mph protects faster indoor riders. */
export function workoutRouteMiles(seconds:number):number{
 if(!Number.isFinite(seconds)||seconds<=0)return 5;
 return Math.min(150,Math.max(5,Math.ceil(seconds/3600*24)));
}

export class WorkoutSession{
 elapsed=0;adjust=1;ended=false;skipped=false;
 private inRange=0;private targeted=0;private measured=0;private work=0;
 private minute:number[]=[];private binWatts=0;private binTime=0;private best=0;
 constructor(readonly workout:RideWorkout,readonly control:Control,readonly ftp:number){}
 get total(){return workoutSeconds(this.workout);}
 get done(){return this.elapsed>=this.total;}
 get isRamp(){return this.workout.id===RAMP_ID;}
 at(){
  let start=0;const list=this.workout.segments;
  for(let index=0;index<list.length;index++){
   const end=start+list[index].minutes*60;
   if(this.elapsed<end||index===list.length-1)
    return {segment:list[index],index,start,next:list[index+1]||null,remaining:Math.max(0,end-this.elapsed),target:list[index].free?null:targetWatts(this.ftp,list[index],this.adjust)};
   start=end;
  }
  throw Error('A workout needs at least one interval');
 }
 /** Advance the clock while the ride is moving. Returns true when the interval changed or the workout finished. */
 tick(dt:number,watts:number,hasPower:boolean):boolean{
  if(this.ended||this.done||!(dt>0))return false;
  const before=this.at();
  this.elapsed=Math.min(this.total,this.elapsed+dt);
  if(hasPower){
   this.measured+=dt;this.work+=Math.max(0,watts)*dt;
   if(before.segment.free){/* no target to be on */}
   else{this.targeted+=dt;if(watts>=this.ftp*before.segment.low*this.adjust*.95&&watts<=this.ftp*before.segment.high*this.adjust*1.05)this.inRange+=dt;}
   this.track(watts,dt);
  }
  return this.done||this.at().index!==before.index;
 }
 private track(watts:number,dt:number){
  let left=dt;
  while(left>1e-9){
   const take=Math.min(left,1-this.binTime);
   this.binWatts+=Math.max(0,watts)*take;this.binTime+=take;left-=take;
   if(this.binTime<1-1e-9)continue;
   this.minute.push(this.binWatts);this.binWatts=0;this.binTime=0;
   if(this.minute.length>60)this.minute.shift();
   if(this.minute.length===60)this.best=Math.max(this.best,this.minute.reduce((a,b)=>a+b,0)/60);
  }
 }
 skip(){if(this.ended||this.done)return;this.skipped=true;this.elapsed=Math.min(this.total,this.elapsed+this.at().remaining);}
 nudge(direction:number){this.adjust=Math.max(.5,Math.min(1.5,Math.round((this.adjust+Math.sign(direction)*.05)*100)/100));}
 review(){
  return {complete:this.done,
   averageWatts:this.measured?Math.round(this.work/this.measured):null,
   inRangePercent:this.targeted?Math.round(this.inRange/this.targeted*100):null,
   test:this.isRamp?rampResult(this.best,this.elapsed):null};
 }
}
