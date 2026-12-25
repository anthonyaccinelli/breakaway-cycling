import type {TemperamentAttempt,TemperamentFeedback} from './spokemon-temperament';

/** HR zones are personal. These editable defaults are placeholders, not a diagnosis
 * or an assumed Zone 2 estimate. Riders should enter their tested aerobic range.
 */
export const HEART_RATE_ZONE_KEY='pedalkin-heart-rate-zone-v1';
export type HeartRateZone={min:number;max:number};
export const DEFAULT_HEART_RATE_ZONE:HeartRateZone={min:120,max:140};
export function validHeartRateZone(min:number,max:number):boolean{
 return Number.isInteger(min)&&Number.isInteger(max)&&min>=50&&max<=220&&max-min>=5;
}
export function loadHeartRateZone():HeartRateZone{
 try{
  const value=JSON.parse(localStorage.getItem(HEART_RATE_ZONE_KEY)||'null');
  if(validHeartRateZone(value?.min,value?.max))return {min:value.min,max:value.max};
 }catch{}
 return {...DEFAULT_HEART_RATE_ZONE};
}
export function saveHeartRateZone(min:number,max:number):boolean{
 if(!validHeartRateZone(min,max))return false;
 try{localStorage.setItem(HEART_RATE_ZONE_KEY,JSON.stringify({min,max}));}catch{return false;}
 window.dispatchEvent(new Event('pedalkin:hr-zone-change'));
 return true;
}
/** All temperaments in HR mode use one calm aerobic band: no HR surges.
 * HR is a lagging signal, so the displayed zone has a ±3 BPM tolerance;
 * trust only grows when the measured HR is inside that range and motion is
 * independently confirmed. Outside the zone, hold the challenge rather than
 * punishing physiological response time.
 */
export function evaluateHeartRateTemperament(
 zone:HeartRateZone,bpm:number,moving:boolean,seconds:number,previous:TemperamentAttempt
):TemperamentFeedback{
 const dt=Number.isFinite(seconds)?Math.max(0,Math.min(1.5,seconds)):0;
 const valid=Number.isFinite(bpm)&&bpm>=30&&bpm<=240;
 const matched=moving&&valid&&bpm>=zone.min-3&&bpm<=zone.max+3;
 const next:TemperamentAttempt={...previous,phase:'easy',transitionSeconds:0,
  heldSeconds:matched?previous.heldSeconds+dt:previous.heldSeconds,
  offTargetSeconds:matched?0:previous.offTargetSeconds+dt,
  lastWatts:valid?bpm:null};
 const feedback=!moving?'KEEP PEDALING TO EARN TRUST':
  !valid?'WAITING FOR HEART RATE':
  bpm<zone.min-3?'SETTLE INTO YOUR TARGET HEART RATE':
  bpm>zone.max+3?'EASE OFF UNTIL YOUR HEART RATE SETTLES':
  'IN ZONE · TRUST RISING';
 return {next,trustGain:matched?dt*4.7:0,targetMin:zone.min,targetMax:zone.max,
  cue:'HOLD YOUR HEART RATE',feedback,matched};
}
