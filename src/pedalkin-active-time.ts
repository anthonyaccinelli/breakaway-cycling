/** Activity evidence required for companion XP and encounter progress.
 * Cadence is direct pedaling evidence. Power is accepted without cadence.
 * Speed-only is an explicitly documented wheel-movement approximation.
 * No wall-clock or session-elapsed delta may award XP.
 */
export type MovementMode='power'|'cadence'|'speed'|'heart-rate'|'none';
export type MovementSample={
 mode:MovementMode;running:boolean;cadenceRpm?:number;
 powerWatts?:number;speedMph?:number;
};
export function isQualifyingActivity(s:MovementSample):boolean{
 if(!s.running)return false;
 if(s.mode==='heart-rate')return (
  (Number.isFinite(s.cadenceRpm)&&s.cadenceRpm!>=20)
  ||(Number.isFinite(s.powerWatts)&&s.powerWatts!>50&&
    (s.cadenceRpm===undefined||s.cadenceRpm>35))
  ||(Number.isFinite(s.speedMph)&&s.speedMph!>=2));
 if(s.mode==='cadence')return Number.isFinite(s.cadenceRpm)&&s.cadenceRpm!>=20;
 if(s.mode==='speed')return Number.isFinite(s.speedMph)&&s.speedMph!>=2;
 if(s.mode==='power')return Number.isFinite(s.powerWatts)&&s.powerWatts!>50&&
  (s.cadenceRpm===undefined||(Number.isFinite(s.cadenceRpm)&&s.cadenceRpm>35));
 return false;
}
export function qualifyingActivitySeconds(dt:number,live:boolean,s:MovementSample):number{
 if(!live||!isQualifyingActivity(s)||!Number.isFinite(dt))return 0;
 return Math.max(0,Math.min(1.5,dt));
}
