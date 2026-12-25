/** Harmony rewards sustained aerobic riding without demanding higher intensity.
 * No wall-clock accumulation: only qualifying, independently measured cycling
 * time advances either phase. Missing/invalid data pauses the cycle safely.
 */
export const HARMONY_BUILD_SECONDS=15*60;
export const HARMONY_BONUS_SECONDS=5*60;
export type HarmonyState={buildSeconds:number;bonusSeconds:number;phase:'building'|'bonus'};
export const freshHarmony=():HarmonyState=>({buildSeconds:0,bonusSeconds:0,phase:'building'});
export function advanceHarmony(state:HarmonyState,dt:number,qualifies:boolean):HarmonyState{
 if(!qualifies||!Number.isFinite(dt)||dt<=0)return state;
 let remaining=Math.min(1.5,dt);
 let next={...state};
 while(remaining>0){
  if(next.phase==='building'){
   const add=Math.min(remaining,HARMONY_BUILD_SECONDS-next.buildSeconds);
   next.buildSeconds+=add;remaining-=add;
   if(next.buildSeconds>=HARMONY_BUILD_SECONDS){next.buildSeconds=HARMONY_BUILD_SECONDS;next.phase='bonus';next.bonusSeconds=0;}
  }else{
   const add=Math.min(remaining,HARMONY_BONUS_SECONDS-next.bonusSeconds);
   next.bonusSeconds+=add;remaining-=add;
   if(next.bonusSeconds>=HARMONY_BONUS_SECONDS)next=freshHarmony();
  }
 }
 return next;
}
export function harmonyPercent(state:HarmonyState):number{
 return state.phase==='bonus'?100:Math.max(0,Math.min(100,state.buildSeconds/HARMONY_BUILD_SECONDS*100));
}
export type AerobicSample={
 moving:boolean;heartRateBpm?:number|null;heartRateAvailable?:boolean;
 zoneMin:number;zoneMax:number;powerWatts?:number;powerAvailable?:boolean;ftpWatts?:number;
 cadenceRpm?:number;cadenceAvailable?:boolean;speedMph?:number;speedAvailable?:boolean;
};
export function isAerobicHarmonyEffort(s:AerobicSample):boolean{
 if(!s.moving)return false;
 // If HR is available, it is the best available estimate; do not give credit
 // for high intensity watts while HR exceeds the personalized aerobic zone.
 if(s.heartRateAvailable){
  return typeof s.heartRateBpm==='number'&&Number.isFinite(s.heartRateBpm)
   &&s.heartRateBpm>=s.zoneMin-3&&s.heartRateBpm<=s.zoneMax+3;
 }
 if(s.powerAvailable&&Number.isFinite(s.powerWatts)&&Number.isFinite(s.ftpWatts)&&s.ftpWatts!>0){
  const ratio=s.powerWatts!/s.ftpWatts!;
  return ratio>=.50&&ratio<=.75;
 }
 // Cadence/speed are accessible consistency proxies, NOT physiological zones.
 if(s.cadenceAvailable&&Number.isFinite(s.cadenceRpm))
  return s.cadenceRpm!>=65&&s.cadenceRpm!<=95;
 if(s.speedAvailable&&Number.isFinite(s.speedMph))
  return s.speedMph!>=6&&s.speedMph!<=16;
 return false;
}
export type Rarity='common'|'uncommon'|'rare'|'mystic';
export const FULL_HARMONY_CHANCES:Record<Rarity,number>={
 common:.49,uncommon:.35,rare:.15,mystic:.01
};
/** Select a wild species only, preserving all IDs and egg-exclusive restrictions.
 * In full Harmony, roll rarity first, then uniformly among its wild species.
 * On normal rides, caller must retain the original weighted selector.
 */
export function chooseFullHarmonyCreature<T extends {rarity:string;weight:number}>(
 wild:readonly T[],random:()=>number=Math.random
):T{
 const valid=wild.filter(c=>c.weight>0);
 if(!valid.length)throw new Error('No wild Pedalkin registered');
 const roll=()=>{const x=random();return Math.max(0,Math.min(1-Number.EPSILON,Number.isFinite(x)?x:0));};
 let rarity:Rarity='mystic';
 let ticket=roll();
 for(const [name,probability] of Object.entries(FULL_HARMONY_CHANCES) as [Rarity,number][]){
  ticket-=probability;if(ticket<0){rarity=name;break;}
 }
 const pool=valid.filter(c=>(c.rarity==='extremely rare'?'mystic':c.rarity)===rarity);
 const chosen=pool.length?pool:valid;
 return chosen[Math.floor(roll()*chosen.length)];
}
