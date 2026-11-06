/** Recovery snapshot for interrupted power purification battles.
 * Only validated, non-completed battles for the currently pending species
 * are restored. A browser restart always requires fresh active re-warmup.
 */
import {PURIFICATION_DURATION_SECONDS,PURIFICATION_RESTART_WARMUP_SECONDS} from './pedalkin-power-purification';
import type {PowerPurificationState} from './pedalkin-power-purification';
export const PURIFICATION_RECOVERY_STORAGE='pedalkin-purification-recovery-v1';
export type PurificationRecovery={version:1;speciesId:string;battle:PowerPurificationState};
const finite=(n:unknown):n is number=>typeof n==='number'&&Number.isFinite(n);
export function readPurificationRecovery(raw:string|null,pendingSpeciesId:string|null,eligibleSpeciesIds:readonly string[]):PurificationRecovery|null{
 if(!raw||!pendingSpeciesId||!eligibleSpeciesIds.includes(pendingSpeciesId))return null;
 try{
  const v=JSON.parse(raw) as Partial<PurificationRecovery>;
  if(v.version!==1||v.speciesId!==pendingSpeciesId||!v.battle||typeof v.battle!=='object')return null;
  const b=v.battle;
  if(!['warmup','battle','paused'].includes(b.phase)||b.outcome!==null||
   !finite(b.remainingSeconds)||b.remainingSeconds<0||b.remainingSeconds>PURIFICATION_DURATION_SECONDS||
   !finite(b.qualifyingSeconds)||b.qualifyingSeconds<0||b.qualifyingSeconds>PURIFICATION_DURATION_SECONDS||
   !finite(b.warmupRemaining)||b.warmupRemaining<0||b.warmupRemaining>600)return null;
  // Time off-bike or with the page closed must never count as exercise.
  return {version:1,speciesId:pendingSpeciesId,battle:{
   phase:'warmup',remainingSeconds:b.remainingSeconds,qualifyingSeconds:b.qualifyingSeconds,
   warmupRemaining:PURIFICATION_RESTART_WARMUP_SECONDS,outcome:null
  }};
 }catch{return null;}
}
export const encodePurificationRecovery=(speciesId:string,battle:PowerPurificationState):string=>
 JSON.stringify({version:1,speciesId,battle});
