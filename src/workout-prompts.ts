import {targetWatts,type RideWorkout,type Segment} from './workouts';

/**
 * Coach prompts during a workout: what's coming up and why, a push in the middle
 * of hard intervals, a heads-up near the end, and congratulations when one is done.
 * "Tough love" swaps the encouragement for trash talk.
 */
export type CoachTone='encouraging'|'tough'|'off';
export type CoachKind='intro'|'preview'|'go'|'push'|'final'|'done'|'nudge'|'complete';
export type CoachCue={kind:CoachKind;text:string;at:number};
export const COACH_TONE_KEY='breakaway.workouts.coach.v1';
export const COACH_TONES:[CoachTone,string][]=[['encouraging','Encouraging'],['tough','Tough love'],['off','Off']];
/** How long a prompt stays up, in seconds of workout time: longer ones get time to be read. */
export const showSeconds=(cue:CoachCue)=>Math.min(20,Math.max(10,cue.text.split(' ').length/3));

export function savedCoachTone(store:Pick<Storage,'getItem'>|null):CoachTone{
 try{const v=store?.getItem(COACH_TONE_KEY);if(v==='encouraging'||v==='tough'||v==='off')return v;}catch{/* Storage blocked. */}
 return 'encouraging';
}

type Zone='recovery'|'endurance'|'tempo'|'sweet spot'|'threshold'|'VO2 max'|'anaerobic'|'sprint';
export function zoneOf(s:Segment):Zone|null{
 if(s.free)return null;
 const p=(s.low+s.high)/2*100;
 return p<56?'recovery':p<76?'endurance':p<88?'tempo':p<95?'sweet spot':p<106?'threshold':p<121?'VO2 max':p<150?'anaerobic':'sprint';
}
const HARD=new Set<Zone>(['tempo','sweet spot','threshold','VO2 max','anaerobic','sprint']);
export const isHard=(s:Segment)=>{const z=zoneOf(s);return !!z&&HARD.has(z)&&!/^(warm|cool)/i.test(s.name);};

const WHY:Record<string,string>={
 'tempo':'Tempo trains you to hold a strong, steady pace for hours.',
 'sweet spot':'Sweet spot builds the power you can hold for an hour, with less fatigue than threshold work.',
 'threshold':'Right at FTP: this raises the ceiling on what you can sustain.',
 'VO2 max':'VO2 max work stretches your aerobic engine. It should feel hard by the second minute.',
 'anaerobic':'Well above FTP: this is the punch for short hills, attacks and closing gaps.',
 'sprint':'All out. Spin it up fast, seated or standing.'
};

const LINES:Record<'encouraging'|'tough',Record<'push'|'final'|'done'|'nudge'|'ready'|'last'|'complete',string[]>>={
 encouraging:{
  push:['Smooth and steady. You’ve got this.','Keep the pedals turning. Smooth circles.','Relax your shoulders, breathe deep, hold the power.',
   'This is where fitness gets built. Stay with it.','Strong work. Stay right on target.','Find your rhythm and own it.'],
  final:['30 seconds. Finish it strong.','Last 30 seconds. Empty the tank.','Almost there: 30 seconds to go.'],
  done:['Interval done. Nicely ridden.','That’s one in the bank. Great work.','Done! Spin easy and get your breath back.','Excellent. Recover well.'],
  nudge:['You’re a little under. Lift your cadence and ease back up to {W} W.','A bit more if you have it: the target is {W} W.'],
  ready:['Settle in and get ready.','Take a breath. Here it comes.','Shake out your hands and get set.'],
  last:['Last one! Make it your best.','Final rep. Leave it all out there.'],
  complete:['Workout complete! That’s a session in the bank. Cool down and refuel.']
 },
 tough:{
  push:['Oh come on, you’re stronger than this, right?','Wow, is this your first time on a bike? Let’s go already!','Your legs are lying to you. Keep pushing.',
   'Did you come here to ride or to sightsee?','Comfort is for the cooldown. Dig in.','Quit negotiating with yourself and pedal.','Is that all you’ve got? I doubt it.'],
  final:['30 seconds. Don’t you dare back off now.','Thirty seconds. Even you can survive thirty seconds.','Last 30. Make it count or we do it again.'],
  done:['Done. Not bad… for a warm-up.','You survived. Barely. Recover, we go again.','Okay, that was respectable. Don’t let it go to your head.','Finished. See? The whining was unnecessary.'],
  nudge:['Target is {W} W. That number isn’t a suggestion.','Hello? {W} W. Anytime now.','Oh come on, you’re stronger than this. {W} W, right now.'],
  ready:['Get ready. This one’s going to hurt, and you’ll love it.','Stop checking your phone. Here it comes.','No excuses this time.'],
  last:['Last one. Don’t embarrass yourself now.','Final rep. Prove the first ones weren’t a fluke.'],
  complete:['Workout complete. Fine, you earned it. Now go eat something.']
 }
};

const length=(minutes:number)=>{const sec=Math.round(minutes*60);return sec<90?sec+' sec':sec%60?(sec/60).toFixed(1).replace(/\.0$/,'')+' min':sec/60+' min';};
const rep=(name:string)=>{const m=/ (\d+) of (\d+)$/.exec(name);return m?{n:Number(m[1]),of:Number(m[2])}:null;};

export class WorkoutCoach{
 private fired=new Set<string>();private starts:number[]=[];private total=0;private low=0;private lowAt=-1;
 private bags=new Map<string,number[]>();private last:CoachCue|null=null;private seenZones=new Set<string>();
 constructor(private workout:RideWorkout,private ftp:number,private tone:()=>CoachTone,private rand:()=>number=Math.random){
  for(const s of workout.segments){this.starts.push(this.total);this.total+=s.minutes*60;}
 }
 /** Pick a line without repeating one until the whole list has been used. */
 private line(tone:'encouraging'|'tough',kind:keyof typeof LINES.encouraging,watts=0){
  const list=LINES[tone][kind],key=tone+kind;let bag=this.bags.get(key);
  if(!bag?.length){bag=list.map((_,i)=>i);for(let i=bag.length-1;i>0;i--){const j=Math.floor(this.rand()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]];}this.bags.set(key,bag);}
  return list[bag.pop()!].replace(/\{W\}/g,String(watts));
 }
 /** First and last index of the run of back-to-back hard segments around i. */
 private chain(i:number):[number,number]{const l=this.workout.segments;let a=i,b=i;while(a>0&&isHard(l[a-1]))a--;while(b<l.length-1&&isHard(l[b+1]))b++;return [a,b];}
 private index(t:number){let i=0;while(i<this.starts.length-1&&t>=this.starts[i+1])i++;return i;}
 /** The prompt to show now, if one is still fresh. */
 current(elapsed:number):CoachCue|null{return this.last&&elapsed-this.last.at>=0&&elapsed-this.last.at<showSeconds(this.last)&&this.tone()!=='off'?this.last:null;}
 /** Call on every tick with the workout clock. Returns a prompt when a new one fires. */
 update(elapsed:number,{adjust=1,power=null as number|null}={}):CoachCue|null{
  const tone=this.tone();if(tone==='off')return null;
  const cue=this.next(elapsed,tone,adjust,power);
  if(cue)this.last=cue;
  return cue;
 }
 /** Text is built only when the prompt really fires, so no line is used up for nothing. */
 private fire(key:string,kind:CoachKind,text:()=>string,at:number):CoachCue|null{
  if(this.fired.has(key))return null;this.fired.add(key);return {kind,text:text(),at};
 }
 private next(t:number,tone:'encouraging'|'tough',adjust:number,power:number|null):CoachCue|null{
  const list=this.workout.segments,dt=this.lastT===undefined?0:Math.max(0,Math.min(1,t-this.lastT));this.lastT=t;
  if(t>=this.total)return this.fire('complete','complete',()=>this.line(tone,'complete'),t);
  const i=this.index(t),seg=list[i],start=this.starts[i],sec=seg.minutes*60,into=t-start,left=sec-into;
  const watts=(s:Segment)=>targetWatts(this.ftp,s,adjust);
  // Just finished a hard interval.
  const prev=list[i-1];
  if(prev&&isHard(prev)&&!isHard(seg)&&into<5){
   const r=rep(prev.name),short=prev.minutes*60<60;
   if(!short||!r||r.n===r.of){
    const count=r?(r.n===r.of?(r.of===2?' Both done.':' All '+r.of+' done.'):' That’s '+r.n+' of '+r.of+'.'):'';
    const c=this.fire('done:'+(i-1),'done',()=>this.line(tone,'done')+count,t);if(c)return c;
   }
  }
  // The workout's purpose, once the warm-up is under way.
  if(i===0&&t>=3&&t<15)return this.fire('intro','intro',()=>this.workout.description?this.workout.name+': '+this.workout.description:'Today: '+this.workout.name+'.',t);
  // What's coming up next, and why.
  const nxt=list[i+1];
  if(nxt&&isHard(nxt)&&!isHard(seg)){
   const lead=Math.max(6,Math.min(25,sec*.5));
   const r=rep(nxt.name),shortSet=nxt.minutes*60<60&&seg.minutes*60<60;
   if(left<=lead&&(!shortSet||!r||r.n===1)){
    const zone=zoneOf(nxt)!,first=!this.seenZones.has(zone);
    const what=length(nxt.minutes)+' at '+watts(nxt)+' W';
    const [a,b]=this.chain(i+1);
    const c=this.fire('preview:'+(i+1),'preview',()=>{
     if(b>a){
      // A block of alternating efforts, e.g. over-unders: describe the pattern once.
      const block=list.slice(a,b+1),one=block[0],two=block[1],times=Math.round(block.length/2);
      const mins=block.reduce((sum,x)=>sum+x.minutes,0);
      return 'Up next: '+length(mins)+' of '+one.name.toLowerCase()+'s and '+two.name.toLowerCase()+'s. '+length(one.minutes)+' at '+watts(one)+' W, then '+
       length(two.minutes)+' at '+watts(two)+' W'+(times>1?', '+times+' times through.':'.')+(first?' '+WHY[zone]:' '+this.line(tone,'ready'));
     }
     const head=r&&r.of>1?(r.n===r.of?this.line(tone,'last')+' '+what+'.':'Rep '+r.n+' of '+r.of+' up next: '+what+'.')
      :'Up next: '+what+', '+zone+'.';
     const why=nxt.minutes*60<90&&(zone==='VO2 max'||zone==='anaerobic')?'Short and sharp: hit it hard, then settle straight back.':WHY[zone];
     return head+(first?' '+why:r&&r.n===r.of?'':' '+this.line(tone,'ready'));
    },t);
    if(c){this.seenZones.add(zone);return c;}
   }
  }
  if(!isHard(seg)){this.low=0;return null;}
  this.seenZones.add(zoneOf(seg)!);
  // A hard interval with no warning (back-to-back efforts): call the start.
  if(into<4&&sec>=60&&!this.fired.has('preview:'+i)&&!(prev&&isHard(prev))){
   const c=this.fire('go:'+i,'go',()=>'Go! '+length(seg.minutes)+' at '+watts(seg)+' W.'+(tone==='tough'?' No excuses.':''),t);if(c)return c;
  }
  // Over-unders and other back-to-back changes: call the step up.
  if(prev&&isHard(prev)&&into<3&&watts(seg)>=watts(prev)*1.08)
   return this.fire('up:'+i,'go',()=>{
    const [a,b]=this.chain(i),ups=[] as number[];
    for(let j=a+1;j<=b;j++)if(watts(list[j])>=watts(list[j-1])*1.08)ups.push(j);
    const n=ups.indexOf(i)+1,of=ups.length,name=seg.name;
    if(n===of&&of>1)return 'Last '+name.toLowerCase()+'! '+watts(seg)+' W. '+this.line(tone,'push');
    if(n===1)return name+': up to '+watts(seg)+' W for '+length(seg.minutes)+'.'+(tone==='tough'?' Move it!':' Lift it smoothly.');
    return name+' '+n+' of '+of+': '+watts(seg)+' W.'+(n===Math.ceil(of/2)?' '+this.line(tone,'push'):'');
   },t);
  const chained=(prev&&isHard(prev))||(nxt&&isHard(nxt));
  // Short reps: one push at the middle rep of the set.
  const r=rep(seg.name);
  if(sec<60){if(r&&r.of>=4&&r.n===Math.ceil(r.of/2)&&into<4)return this.fire('push:'+i,'push',()=>'Halfway through the set. '+this.line(tone,'push'),t);}
  else{
   // Longer efforts: a push at the middle, or at each third of a long one.
   const marks=sec>=600?[1/3,2/3]:sec>=120&&!chained?[.5]:[];
   for(const m of marks)if(into>=sec*m&&into<sec*m+5){const c=this.fire('push:'+i+':'+m,'push',()=>(marks.length===1&&rep(seg.name)?'Halfway. ':'')+this.line(tone,'push'),t);if(c)return c;}
   if(sec>=90&&left<=30&&left>22&&!(nxt&&isHard(nxt))){const c=this.fire('final:'+i,'final',()=>this.line(tone,'final'),t);if(c)return c;}
  }
  // Falling well short of the target for a while.
  if(power!==null&&into>20&&left>15){
   const target=watts(seg);
   if(this.lowAt!==i){this.lowAt=i;this.low=0;}
   this.low=power<target*.9?this.low+dt:0;
   if(this.low>=12)return this.fire('nudge:'+i,'nudge',()=>this.line(tone,'nudge',target),t);
  }
  return null;
 }
 private lastT:number|undefined;
}
