/** Corrupted Pedalkin power-only purification challenge.
 * The game never controls trainer resistance; these values are scoring targets.
 * Power is measured from the existing filtered ride telemetry.
 * This module deliberately has no localStorage, DOM, or sensor side effects.
 */
export const PURIFICATION_DURATION_SECONDS=180;
export const PURIFICATION_WARMUP_SECONDS=600;
export const PURIFICATION_RESTART_WARMUP_SECONDS=300;
export const PURIFICATION_TARGET_FTP_RATIO=1.15;
export const PURIFICATION_REQUIRED_SECONDS_RATIO=0.8;
export type PowerPurificationState={
 phase:'warmup'|'battle'|'paused'|'completed';
 warmupRemaining:number;
 remainingSeconds:number;
 qualifyingSeconds:number;
 outcome:'purified'|'restored'|null;
};
const nonnegative=(n:number)=>Number.isFinite(n)?Math.max(0,n):0;
export const purificationTargetWatts=(ftpWatts:number)=>Math.round(nonnegative(ftpWatts)*PURIFICATION_TARGET_FTP_RATIO);
export const requiredPurificationSeconds=()=>PURIFICATION_DURATION_SECONDS*PURIFICATION_REQUIRED_SECONDS_RATIO;
export const newPowerPurification=():PowerPurificationState=>({
 phase:'warmup',warmupRemaining:PURIFICATION_WARMUP_SECONDS,
 remainingSeconds:PURIFICATION_DURATION_SECONDS,qualifyingSeconds:0,outcome:null
});
export const pausePowerPurification=(s:PowerPurificationState):PowerPurificationState=>
 s.phase==='completed'?s:{...s,phase:'paused'};
/** Requiring another active warmup after a pause prevents a surprise maximal effort. */
export const resumePowerPurification=(s:PowerPurificationState):PowerPurificationState=>
 s.phase!=='paused'?s:{...s,phase:'warmup',warmupRemaining:s.remainingSeconds<PURIFICATION_DURATION_SECONDS?PURIFICATION_RESTART_WARMUP_SECONDS:Math.max(s.warmupRemaining,PURIFICATION_RESTART_WARMUP_SECONDS)};
export function advancePowerPurification(
 s:PowerPurificationState,seconds:number,
 telemetry:{running:boolean;connected:boolean;powerWatts:number|null|undefined;ftpWatts:number|null|undefined}
):PowerPurificationState{
 if(s.phase==='completed'||s.phase==='paused')return s;
 const dt=Math.min(1.5,nonnegative(seconds));
 if(!telemetry.running||!telemetry.connected||!Number.isFinite(telemetry.powerWatts)||
    !Number.isFinite(telemetry.ftpWatts)||nonnegative(telemetry.ftpWatts||0)<=0){
  return pausePowerPurification(s);
 }
 if(s.phase==='warmup'){
  // Stationary time must never satisfy the active-riding warmup requirement.
  if(nonnegative(telemetry.powerWatts||0)<20)return s;
  const left=Math.max(0,s.warmupRemaining-dt);
  return {...s,warmupRemaining:left,phase:left===0?'battle':'warmup'};
 }
 const elapsed=Math.min(dt,s.remainingSeconds);
 const qual=s.qualifyingSeconds+(nonnegative(telemetry.powerWatts||0)>=purificationTargetWatts(telemetry.ftpWatts||0)?elapsed:0);
 const left=Math.max(0,s.remainingSeconds-elapsed);
 if(left===0)return {...s,remainingSeconds:0,qualifyingSeconds:qual,phase:'completed',
  outcome:qual>=requiredPurificationSeconds()?'purified':'restored'};
 return {...s,remainingSeconds:left,qualifyingSeconds:qual};
}
