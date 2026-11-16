/** Real-ride-only Corruption controller. Absolutely no trainer control or
 * fabricated telemetry. Pure source mechanics are shared with the lab.
 *
 * State is local and durable across real ride sessions. No account sync.
 */
import {
 advanceCorruption,clearCorruption,corruptionEligibleIds,freshCorruptionState,
 sanitizeCorruptionState
} from './pedalkin-corruption';
import type {CorruptionState} from './pedalkin-corruption';
import {
 corruptionDistanceDelta,newCorruptionDistanceCursor
} from './pedalkin-corruption-distance';
import type {CorruptionDistanceCursor} from './pedalkin-corruption-distance';
import {
 advancePowerPurification,newPowerPurification,pausePowerPurification,
 resumePowerPurification,purificationTargetWatts,PURIFICATION_RESTART_WARMUP_SECONDS
} from './pedalkin-power-purification';
import type {PowerPurificationState} from './pedalkin-power-purification';
import {isEncounterGradeSafe} from './encounter-balance';
import {
 PURIFICATION_RECOVERY_STORAGE,encodePurificationRecovery,readPurificationRecovery
} from './pedalkin-purification-recovery';

export const CORRUPTION_STORAGE='pedalkin-corruption-v1';
const FIRST_WARMUP_SECONDS=600;
export type CorruptionEvent='ambush'|'paused'|'resumed'|'purified'|'restored'|null;
export type CorruptionTick={
 distanceMeters:number;seconds:number;gradePercent:number;running:boolean;connected:boolean;
 powerWatts:number|null|undefined;powerAvailable:boolean;
 ftpWatts:number|null|undefined;moving:boolean;
};
export type EligibleCreature={id:string;purified?:boolean};
const readState=():CorruptionState=>{
 try{return sanitizeCorruptionState(JSON.parse(localStorage.getItem(CORRUPTION_STORAGE)||'null'));}
 catch{return freshCorruptionState();}
};
const persistState=(state:CorruptionState)=>{
 try{localStorage.setItem(CORRUPTION_STORAGE,JSON.stringify(state));return true;}
 catch{return false;}
};
const persistRecovery=(id:string,battle:PowerPurificationState|null)=>{
 try{
  if(battle&&battle.phase!=='completed')localStorage.setItem(PURIFICATION_RECOVERY_STORAGE,encodePurificationRecovery(id,battle));
  else localStorage.removeItem(PURIFICATION_RECOVERY_STORAGE);
  return true;
 }catch{return false;}
};
export class RealRideCorruption {
 state:CorruptionState;
 battle:PowerPurificationState|null=null;
 cursor:CorruptionDistanceCursor=newCorruptionDistanceCursor();
 warmupSeconds=0;
 ambushVisible=false;
 gradeBlocked=false;
 private recoveryLoaded=false;
 private hadActivity=false;
 private lastBattleSavedAt=0;
 private lastPersistedMeters=0;
 constructor(owned:readonly EligibleCreature[],private rng:()=>number=Math.random){
  this.state=readState();
  this.lastPersistedMeters=this.state.cumulativeMeters;
  const eligible=corruptionEligibleIds(owned);
  if(this.state.pendingSpeciesId&&!eligible.includes(this.state.pendingSpeciesId)){
   this.state=clearCorruption(this.state);persistState(this.state);
  }
  const id=this.state.pendingSpeciesId;
  if(id){
   const recovered=readPurificationRecovery(
    typeof localStorage==='undefined'?null:localStorage.getItem(PURIFICATION_RECOVERY_STORAGE),id,eligible
   );
   this.battle=recovered?.battle||null;
   this.recoveryLoaded=!!recovered;
   // Existing unaccepted encounters also require a renewed five-minute ride.
   this.warmupSeconds=id?FIRST_WARMUP_SECONDS-PURIFICATION_RESTART_WARMUP_SECONDS:0;
  }else persistRecovery('',null);
 }
 /** Explicitly flush at ride finish or tab hide. Never creates a fake ride. */
 checkpoint():void{
  if(persistState(this.state))this.lastPersistedMeters=this.state.cumulativeMeters;
  if(this.battle&&this.state.pendingSpeciesId)this.saveBattle();
 }
 startRide():void{
  this.cursor=newCorruptionDistanceCursor();
  this.ambushVisible=false;
  this.hadActivity=false;
  // A full ten-minute active warmup is required for a new encounter.
  // Pending events that survived a previous ride must get five minutes more.
  this.warmupSeconds=this.state.pendingSpeciesId
   ?FIRST_WARMUP_SECONDS-PURIFICATION_RESTART_WARMUP_SECONDS:0;
  if(this.battle){
   this.battle=pausePowerPurification(this.battle);
   this.battle=resumePowerPurification(this.battle);
   this.saveBattle();
  }
 }
 get pendingId():string|null{return this.state.pendingSpeciesId;}
 get resumed():boolean{return this.recoveryLoaded;}
 get targetWatts():number|null{
  return this.lastFtpWatts>0?purificationTargetWatts(this.lastFtpWatts):null;
 }
 private lastFtpWatts=0;
 /** Only real, fresh, pedaling power input may drive the lottery or scoring. */
 tick(input:CorruptionTick,owned:readonly EligibleCreature[]):CorruptionEvent{
  const dt=Math.max(0,Math.min(1.5,Number.isFinite(input.seconds)?input.seconds:0));
  const watts=Number.isFinite(input.powerWatts)?Math.max(0,input.powerWatts||0):0;
  this.gradeBlocked=!isEncounterGradeSafe(input.gradePercent);
  const powered=input.connected&&input.powerAvailable&&input.running&&input.moving&&watts>=20&&!this.gradeBlocked;
  const ftp=Number.isFinite(input.ftpWatts)?Math.round(input.ftpWatts||0):0;
  if(ftp>=50&&ftp<=1000)this.lastFtpWatts=ftp;
  const distance=corruptionDistanceDelta(this.cursor,input.distanceMeters,powered);
  this.cursor=distance.cursor;
  if(powered){this.hadActivity=true;}
  const eligible=corruptionEligibleIds(owned);
  if(this.state.pendingSpeciesId&&!eligible.includes(this.state.pendingSpeciesId)){
   this.state=clearCorruption(this.state);persistState(this.state);
   this.battle=null;persistRecovery('',null);this.ambushVisible=false;
   return 'restored';
  }
  if(!this.battle){
   if(this.gradeBlocked&&this.state.pendingSpeciesId){
    this.warmupSeconds=Math.min(this.warmupSeconds,FIRST_WARMUP_SECONDS-PURIFICATION_RESTART_WARMUP_SECONDS);
    if(this.ambushVisible){
     this.ambushVisible=false;
     return 'paused';
    }
   }
   // A disconnection/stop never advances the warmup, nor the distance lottery.
   if(powered)this.warmupSeconds=Math.min(FIRST_WARMUP_SECONDS,this.warmupSeconds+dt);
   const original=this.state;
   this.state=advanceCorruption(
    this.state,distance.deltaMeters,
    this.warmupSeconds>=FIRST_WARMUP_SECONDS&&powered?eligible:[],this.rng
   );
   // Persist partial miles too. Many shorter cycling sessions should add up
   // to the same 2%-per-mile lottery as one long session. Keep writes modest:
   // at most once per 50 new virtual meters, plus boundaries/transitions.
   if(this.state.rolledMiles!==original.rolledMiles||
      this.state.pendingSpeciesId!==original.pendingSpeciesId||
      this.state.cumulativeMeters-this.lastPersistedMeters>=50){
    if(persistState(this.state))this.lastPersistedMeters=this.state.cumulativeMeters;
   }
   if(this.state.pendingSpeciesId&&!this.ambushVisible&&powered&&
      this.warmupSeconds>=FIRST_WARMUP_SECONDS){
    this.ambushVisible=true;
    return 'ambush';
   }
   return null;
  }
  if(!powered){
   if(this.battle.phase!=='paused'&&this.battle.phase!=='completed'){
    this.battle=pausePowerPurification(this.battle);
    this.ambushVisible=false;
    this.saveBattle();
    return 'paused';
   }
   return null;
  }
  if(this.battle.phase==='paused'){
   this.battle=resumePowerPurification(this.battle);
   this.ambushVisible=false;
   this.saveBattle();
   return 'resumed';
  }
  const oldPhase=this.battle.phase;
  this.battle=advancePowerPurification(this.battle,dt,{
   running:powered,connected:input.connected,powerWatts:watts,ftpWatts:this.lastFtpWatts
  });
  if(this.battle.phase==='completed'){
   const event=this.battle.outcome==='purified'?'purified':'restored';
   // Caller must apply species purification before confirming a successful
   // commit. Keep the pending species ID available until finalize() is called.
   this.saveBattle();
   return event;
  }
  if(oldPhase==='warmup'&&this.battle.phase==='battle'){
   this.ambushVisible=true;
   this.saveBattle();
   return 'ambush';
  }
  if(this.battle.phase==='battle'&& !this.ambushVisible){
   this.ambushVisible=true;return 'ambush';
  }
  const now=Date.now();
  if(now-this.lastBattleSavedAt>1000){
   this.saveBattle();this.lastBattleSavedAt=now;
  }
  return null;
 }
 accept():boolean{
  if(!this.state.pendingSpeciesId||this.battle||this.gradeBlocked||!this.ambushVisible)return false;
  // The ten-minute gate has already completed before displaying the ambush.
  if(this.warmupSeconds<FIRST_WARMUP_SECONDS||this.lastFtpWatts<50)return false;
  this.battle={...newPowerPurification(),phase:'battle',warmupRemaining:0};
  this.ambushVisible=true;
  return this.saveBattle();
 }
 decline():boolean{
  if(!this.state.pendingSpeciesId)return false;
  this.finalize();
  return true;
 }
 finalize():void{
  this.state=clearCorruption(this.state);
  this.battle=null;this.ambushVisible=false;this.recoveryLoaded=false;
  persistState(this.state);persistRecovery('',null);
 }
 get phase(): 'idle'|'prompt'|'warmup'|'battle'|'paused'|'completed'{
  if(!this.state.pendingSpeciesId)return 'idle';
  return this.battle?.phase||'prompt';
 }
 private saveBattle():boolean{
  const id=this.state.pendingSpeciesId;
  return id?persistRecovery(id,this.battle):false;
 }
}
