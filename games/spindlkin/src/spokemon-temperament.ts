/** Zone-2-friendly personality challenges. Pure logic: no trainer commands or DOM.
 * The rider earns Trust only by meeting the current temperament target.
 * Brief shifting/gradient fluctuations never remove earned Trust.
 */
/** Curious and Playful use a "gliding" target (Stardew-fishing style): the
 * band rests at an easy zone, slides smoothly over GLIDE_SECONDS to a brisker
 * zone, rests, then slides back. It never jumps, so the rider can follow it. */
export type SpokemonTemperament='shy'|'curious'|'stubborn'|'gentle'|'playful';
export const GLIDE_SECONDS=5;
export type TemperamentPhase='easy'|'brisk';
export type TemperamentAttempt={
 phase:TemperamentPhase;heldSeconds:number;offTargetSeconds:number;
 lastWatts:number|null;transitionSeconds?:number;
 /** Seconds into the gliding target's rest/slide cycle (advances only while pedaling). */
 glideSeconds?:number;
 /** Seconds until a startled Shy creature calms down. */
 startledSeconds?:number;
};
export type TemperamentFeedback={
 next:TemperamentAttempt;trustGain:number;
 targetMin:number;targetMax:number;
 cue:string;feedback:string;matched:boolean;
 /** Full range the target can travel (equal to the target when it never moves).
  * Gauges scale to this so the band visibly slides instead of the axis. */
 envelopeMin?:number;envelopeMax?:number;
 /** 'rising'/'falling' while a gliding target is sliding, otherwise 'resting'. */
 motion?:'resting'|'rising'|'falling';
 /** A Shy creature was startled by a surge and is not earning trust for a moment. */
 startled?:boolean;
};
const clamp=(value:number,min:number,max:number)=>Math.max(min,Math.min(max,value));
const settings:Record<SpokemonTemperament,{
 easy:[number,number];brisk?:[number,number];holdSeconds?:number;
 /** Seconds the gliding target rests at each end before sliding again. */
 restSeconds?:number;
}>={
 gentle:{easy:[.54,.65]},
 shy:{easy:[.59,.71]},
 stubborn:{easy:[.68,.76],holdSeconds:4},
 curious:{easy:[.55,.63],brisk:[.69,.76],restSeconds:10},
 playful:{easy:[.55,.64],brisk:[.68,.76],restSeconds:7}
};
const cadenceSettings:typeof settings={
 gentle:{easy:[.75,.87]},
 shy:{easy:[.90,1.02]},
 stubborn:{easy:[1.00,1.12],holdSeconds:4},
 curious:{easy:[.82,.94],brisk:[1.02,1.13],restSeconds:10},
 playful:{easy:[.85,.96],brisk:[1.08,1.18],restSeconds:7}
};
export function evaluateCadenceTemperament(
 personality:SpokemonTemperament,baselineRpm:number,cadenceRpm:number,
 moving:boolean,seconds:number,previous:TemperamentAttempt
):TemperamentFeedback{
 return evaluateTemperament(personality,baselineRpm,cadenceRpm,moving,seconds,previous,'cadence');
}
/** Speed-only wheel sensor fallback. Calibrated against the rider's own steady
 * speed so terrain, gearing and wheel setups are not forced to match others.
 * May not distinguish pedaling from freewheeling: no RPM/watts are fabricated.
 */
const speedSettings:typeof settings={
 gentle:{easy:[.78,.92]},
 shy:{easy:[.89,1.03]},
 stubborn:{easy:[.98,1.09],holdSeconds:4},
 curious:{easy:[.83,.96],brisk:[1.03,1.13],restSeconds:10},
 playful:{easy:[.85,.97],brisk:[1.04,1.14],restSeconds:7}
};
export function evaluateSpeedTemperament(
 personality:SpokemonTemperament,baselineMph:number,speedMph:number,
 moving:boolean,seconds:number,previous:TemperamentAttempt
):TemperamentFeedback{
 return evaluateTemperament(personality,baselineMph,speedMph,moving,seconds,previous,'speed');
}
export function initialTemperamentAttempt():TemperamentAttempt{
 return {phase:'easy',heldSeconds:0,offTargetSeconds:0,lastWatts:null,transitionSeconds:0,glideSeconds:0};
}
const smoothstep=(t:number)=>{const x=clamp(t,0,1);return x*x*(3-2*x);};
/** Where a gliding target sits at time t of its cycle:
 * rest at easy -> slide up (GLIDE_SECONDS) -> rest at brisk -> slide down.
 * Returns 0 (easy) .. 1 (brisk), the direction, and the band it is heading to. */
export function glidePosition(t:number,rest:number):{fraction:number;motion:'resting'|'rising'|'falling';heading:TemperamentPhase}{
 const cycle=2*(rest+GLIDE_SECONDS);
 const at=((t%cycle)+cycle)%cycle;
 if(at<rest)return {fraction:0,motion:'resting',heading:'easy'};
 if(at<rest+GLIDE_SECONDS)return {fraction:smoothstep((at-rest)/GLIDE_SECONDS),motion:'rising',heading:'brisk'};
 if(at<2*rest+GLIDE_SECONDS)return {fraction:1,motion:'resting',heading:'brisk'};
 return {fraction:1-smoothstep((at-2*rest-GLIDE_SECONDS)/GLIDE_SECONDS),motion:'falling',heading:'easy'};
}
export function evaluateTemperament(
 personality:SpokemonTemperament,ftpWatts:number,powerWatts:number,
 moving:boolean,seconds:number,previous:TemperamentAttempt,metric:'power'|'cadence'|'speed'='power'
):TemperamentFeedback{
 const ftp=clamp(Number.isFinite(ftpWatts)?ftpWatts:(metric==='speed'?12:metric==='cadence'?82:250),
  metric==='speed'?4:metric==='cadence'?55:50,metric==='speed'?30:metric==='cadence'?115:1000);
 const effort=Number.isFinite(powerWatts)?Math.max(0,powerWatts):0;
 const dt=clamp(Number.isFinite(seconds)?seconds:0,0,1.5);
 const rule=(metric==='speed'?speedSettings:metric==='cadence'?cadenceSettings:settings)[personality];
 // Tolerance protects virtual shifts and hills (3s-averaged telemetry).
 const tolerance=metric==='speed'?.5:metric==='cadence'?2.5:Math.max(6,ftp*.025);
 if(rule.brisk&&rule.restSeconds){
  // Gliding target: the band moves continuously while the rider pedals, and
  // freezes when they stop, so it can never "run away" from a paused rider.
  const glideSeconds=(previous.glideSeconds||0)+(moving?dt:0);
  const at=glidePosition(glideSeconds,rule.restSeconds);
  const lerp=(a:number,b:number)=>a+(b-a)*at.fraction;
  const lowRatio=lerp(rule.easy[0],rule.brisk[0]),highRatio=lerp(rule.easy[1],rule.brisk[1]);
  const targetMin=Math.round(ftp*lowRatio),targetMax=Math.round(ftp*highRatio);
  const envelopeMin=Math.round(ftp*Math.min(rule.easy[0],rule.brisk[0]));
  const envelopeMax=Math.round(ftp*Math.max(rule.easy[1],rule.brisk[1]));
  const within=effort>=ftp*lowRatio-tolerance&&effort<=ftp*highRatio+tolerance;
  const matched=moving&&within;
  const next:TemperamentAttempt={...previous,phase:at.heading,glideSeconds,transitionSeconds:0,
   lastWatts:moving?effort:previous.lastWatts};
  const cue=at.motion==='rising'?'SPEEDING UP':at.motion==='falling'?'EASING DOWN':at.heading==='brisk'?'BRISK':'EASY';
  const base={targetMin,targetMax,cue,envelopeMin,envelopeMax,motion:at.motion};
  if(!moving){
   next.offTargetSeconds+=dt;
   if(next.offTargetSeconds>2.5){next.heldSeconds=0;next.lastWatts=null;}
   return {...base,next,trustGain:0,feedback:'KEEP PEDALING TO EARN TRUST',matched:false};
  }
  if(!matched){
   next.offTargetSeconds+=dt;
   if(next.offTargetSeconds>2.5)next.heldSeconds=0;
   const feedback=effort<ftp*lowRatio-tolerance?(metric==='speed'?'INCREASE SPEED A LITTLE':metric==='cadence'?'PEDAL A LITTLE FASTER':'A LITTLE MORE POWER'):
    (metric==='speed'?'EASE YOUR SPEED':metric==='cadence'?'PEDAL A LITTLE SLOWER':'EASE OFF A LITTLE');
   return {...base,next,trustGain:0,feedback,matched:false};
  }
  next.offTargetSeconds=0;
  next.heldSeconds+=dt;
  // Following the bar while it slides earns a little extra: that's the skill.
  const trustGain=dt*(at.motion==='resting'?4.7:6.2);
  const feedback=at.motion==='rising'?'FOLLOW IT UP! TRUST RISING':at.motion==='falling'?'FOLLOW IT DOWN! TRUST RISING':'GREAT RHYTHM! TRUST RISING';
  return {...base,next,trustGain,feedback,matched:true};
 }
 const alternating=!!rule.brisk;
 const phase=alternating?previous.phase:'easy';
 const [low,high]=phase==='brisk'&&rule.brisk?rule.brisk:rule.easy;
 const targetMin=Math.round(ftp*low),targetMax=Math.round(ftp*high);
 const within=effort>=ftp*low-tolerance&&effort<=ftp*high+tolerance;
 const smooth=previous.lastWatts===null||Math.abs(effort-previous.lastWatts)<=(metric==='speed'?1.5:metric==='cadence'?7:Math.max(15,ftp*.075));
 const matched=moving&&within&&(personality!=='shy'||smooth);
 const next={...previous,lastWatts:moving?effort:previous.lastWatts,
  transitionSeconds:Math.max(0,(previous.transitionSeconds||0)-dt)};
 const cue=alternating?(phase==='easy'?'EASY':'BRISK'):personality==='stubborn'?'HOLD STRONG':personality==='gentle'?'RIDE GENTLY':'STAY STEADY';
 if(!moving){
  next.offTargetSeconds+=dt;
  if(next.offTargetSeconds>2.5){next.heldSeconds=0;next.lastWatts=null;}
  return {next,trustGain:0,targetMin,targetMax,cue,feedback:'KEEP PEDALING TO EARN TRUST',matched:false};
 }
 if(!matched){
  // When a creature changes phases, the rider has 2 seconds to follow the
  // moving band. No lost hold streak or escalating penalty during the move.
  if(next.transitionSeconds>0){
   return {next,trustGain:0,targetMin,targetMax,cue,
    feedback:'ADJUST TO THE NEW TAME ZONE',matched:false};
  }
  next.offTargetSeconds+=dt;
  if(next.offTargetSeconds>2.5)next.heldSeconds=0;
  const feedback=effort<ftp*low-tolerance?(metric==='speed'?'INCREASE SPEED A LITTLE':metric==='cadence'?'PEDAL A LITTLE FASTER':'A LITTLE MORE POWER'):
   effort>ftp*high+tolerance?(metric==='speed'?'EASE YOUR SPEED':metric==='cadence'?'PEDAL A LITTLE SLOWER':'EASE OFF A LITTLE'):
   'SMOOTH OUT YOUR PEDALING';
  return {next,trustGain:0,targetMin,targetMax,cue,feedback,matched:false};
 }
 next.offTargetSeconds=0;
 next.heldSeconds+=dt;
 let trustGain=dt*(personality==='stubborn'?(next.heldSeconds>=4?5.4:2.1):4.7);
 let feedback='GREAT RHYTHM! TRUST RISING';
 if(alternating){
  const hold=rule.holdSeconds||5;
  if(next.heldSeconds>=hold){
   trustGain+=8;
   next.phase=phase==='easy'?'brisk':'easy';
   next.heldSeconds=0;
   next.transitionSeconds=2;
   feedback='NICE CHANGE! NOW '+next.phase.toUpperCase();
  }else feedback='HOLD '+cue+' FOR '+Math.ceil(hold-next.heldSeconds)+'S';
 }else if(personality==='stubborn'&&next.heldSeconds<4){
  feedback='HOLD STEADY FOR '+Math.ceil(4-next.heldSeconds)+'S';
 }
 // Report NEXT phase boundaries immediately; never show yesterday's
 // range while gameplay is already evaluating the new requirement.
 const selected=next.phase==='brisk'&&rule.brisk?rule.brisk:rule.easy;
 return {next,trustGain,targetMin:Math.round(ftp*selected[0]),
  targetMax:Math.round(ftp*selected[1]),
  cue:next.phase===phase?cue:next.phase.toUpperCase(),feedback,matched:true,motion:'resting'};
}

/** One line on how to win each personality over, shown as the encounter starts. */
export const PERSONALITY_HINT:Record<SpokemonTemperament,string>={
 gentle:'Gentle: it likes an easier pace',
 shy:'Shy: ride smoothly, no surges',
 stubborn:'Stubborn: hold on, it takes a while to trust',
 curious:'Curious: follow it up and down',
 playful:'Playful: it moves often, keep up'
};
/** Power personalities (owner, Dec 31). Each has the same 30 W window, set around the watts the
 * rider was already holding. shift: where it sits against that pace, in watts. A pair moves
 * between the two, resting at each end. Small enough to stay in Zone 2. */
const POWER_PERSONALITY:Record<SpokemonTemperament,{shift:number|[number,number];rest?:number}>={
 gentle:{shift:-10},shy:{shift:0},stubborn:{shift:8},curious:{shift:[-8,12],rest:10},playful:{shift:[-12,15],rest:4}
};
const SHY_SURGE_W=15,SHY_SECONDS=3,STUBBORN_SECONDS=8;
/** Adaptive Power Mode: the window is locked to the rider's recent pace and the personality
 * changes where it sits, whether it moves and how trust builds. It never asks for a sprint. */
export function evaluateAdaptivePowerTemperament(
 personality:SpokemonTemperament,targetMin:number,targetMax:number,
 watts:number,moving:boolean,seconds:number,previous:TemperamentAttempt
):TemperamentFeedback{
 const dt=clamp(Number.isFinite(seconds)?seconds:0,0,1.5);
 const rule=POWER_PERSONALITY[personality],moves=Array.isArray(rule.shift)?rule.shift:null;
 // Like the other gliding targets, it moves only while the rider pedals.
 const glideSeconds=(previous.glideSeconds||0)+(moving?dt:0);
 const at=moves?glidePosition(glideSeconds,rule.rest!):null;
 const shift=moves?moves[0]+(moves[1]-moves[0])*at!.fraction:rule.shift as number;
 const place=(by:number):[number,number]=>{const low=Math.max(0,Math.round(targetMin+by));return [low,low+Math.max(0,targetMax-targetMin)];};
 const [low,high]=place(shift);
 const power=Number.isFinite(watts)?Math.max(0,watts):0;
 const within=power>=low-2&&power<=high+2;
 // Shy: a surge against the last few seconds' watts startles it, and trust waits a moment.
 const calm=previous.lastWatts===null?power:previous.lastWatts+(power-previous.lastWatts)*Math.min(1,dt/3);
 const surge=personality==='shy'&&moving&&previous.lastWatts!==null&&Math.abs(power-previous.lastWatts)>SHY_SURGE_W;
 const startled=personality==='shy'?surge?SHY_SECONDS:Math.max(0,(previous.startledSeconds||0)-dt):0;
 const matched=moving&&within&&startled<=0;
 const next:TemperamentAttempt={...previous,phase:at?.heading||'easy',transitionSeconds:0,glideSeconds,startledSeconds:startled,
  lastWatts:moving?calm:previous.lastWatts};
 const cue=at?at.motion==='rising'?'SPEEDING UP':at.motion==='falling'?'EASING DOWN':at.heading==='brisk'?'BRISK':'EASY':
  personality==='stubborn'?'HOLD STRONG':personality==='shy'?'STAY SMOOTH':'RIDE GENTLY';
 const base={targetMin:low,targetMax:high,cue,startled:startled>0,
  ...(moves?{envelopeMin:place(moves[0])[0],envelopeMax:place(moves[1])[1],motion:at!.motion}:{})};
 if(!matched){
  next.offTargetSeconds+=dt;
  if(next.offTargetSeconds>2.5){next.heldSeconds=0;if(!moving)next.lastWatts=null;}
  return {...base,next,trustGain:0,matched:false,
   feedback:!moving?'KEEP PEDALING TO EARN TRUST':startled>0?'TOO SUDDEN. RIDE SMOOTHLY':
    power<low?'A LITTLE MORE POWER':'EASE OFF A LITTLE'};
 }
 next.offTargetSeconds=0;
 next.heldSeconds+=dt;
 // Every personality is tamable in about 45 seconds of steady riding; patience lasts 90.
 const slow=personality==='stubborn'&&next.heldSeconds<STUBBORN_SECONDS;
 return {...base,next,matched:true,
  trustGain:dt*(personality==='stubborn'?(slow?2.1:6):at&&at.motion!=='resting'?6.2:4.7),
  feedback:slow?'HOLD STEADY FOR '+Math.ceil(STUBBORN_SECONDS-next.heldSeconds)+'S':'GREAT RHYTHM! TRUST RISING'};
}
