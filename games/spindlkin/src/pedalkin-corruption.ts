/** Persistent 2% per virtual mile corruption lottery.
 * Only caught, non-purified species enter the draw. A pending corruption
 * blocks further rolls until its encounter has been resolved.
 */
export const CORRUPTION_CHANCE_PER_MILE=0.02;
export const METERS_IN_MILE=1609.344;
export type CorruptionState={
 cumulativeMeters:number;
 rolledMiles:number;
 pendingSpeciesId:string|null;
 totalCorruptions:number;
};
export const freshCorruptionState=():CorruptionState=>({
 cumulativeMeters:0,rolledMiles:0,pendingSpeciesId:null,totalCorruptions:0
});
export function sanitizeCorruptionState(value:unknown):CorruptionState{
 const v=value as Partial<CorruptionState>|null;
 if(!v||typeof v!=='object')return freshCorruptionState();
 const safe=(n:unknown)=>typeof n==='number'&&Number.isFinite(n)&&n>=0?n:0;
 const cumulativeMeters=safe(v.cumulativeMeters);
 const rolledMiles=Math.min(Math.floor(cumulativeMeters/METERS_IN_MILE),Math.floor(safe(v.rolledMiles)));
 return {cumulativeMeters,rolledMiles,pendingSpeciesId:typeof v.pendingSpeciesId==='string'?v.pendingSpeciesId:null,totalCorruptions:Math.floor(safe(v.totalCorruptions))};
}
export function advanceCorruption(
 state:CorruptionState,deltaMeters:number,eligibleSpeciesIds:readonly string[],rng:()=>number=Math.random
):CorruptionState{
 const delta=Number.isFinite(deltaMeters)?Math.max(0,deltaMeters):0;
 const cumulativeMeters=state.cumulativeMeters+delta;
 const crossed=Math.floor((cumulativeMeters+1e-7)/METERS_IN_MILE);
 let pendingSpeciesId=state.pendingSpeciesId;
 let totalCorruptions=state.totalCorruptions;
 // Check each newly completed mile exactly once, including across rides.
 for(let mile=state.rolledMiles+1;mile<=crossed;mile++){
  if(pendingSpeciesId||eligibleSpeciesIds.length===0)continue;
  if(rng()<CORRUPTION_CHANCE_PER_MILE){
   const index=Math.min(eligibleSpeciesIds.length-1,Math.max(0,Math.floor(rng()*eligibleSpeciesIds.length)));
   pendingSpeciesId=eligibleSpeciesIds[index];
   totalCorruptions++;
  }
 }
 return {cumulativeMeters,rolledMiles:Math.max(state.rolledMiles,crossed),pendingSpeciesId,totalCorruptions};
}
export const clearCorruption=(state:CorruptionState):CorruptionState=>({...state,pendingSpeciesId:null});
export const corruptionEligibleIds=<T extends {id:string;purified?:boolean}>(collection:readonly T[]):string[]=>collection.filter(x=>!x.purified).map(x=>x.id);
