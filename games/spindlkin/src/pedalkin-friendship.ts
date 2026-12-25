import type {SpokemonRarity} from './pedalkin-creatures';

/** One saved record per species; backwards-compatible with spokemon-caught-v1. */
export type FriendshipCreature={
 id:string;name:string;capturedAt:string;count:number;xp?:number;variantCount?:number;
};
export const DUPLICATE_FRIENDSHIP_XP:Readonly<Record<SpokemonRarity,number>>={
 common:75,uncommon:125,rare:200,mystic:350,'extremely rare':350
};
export const friendshipLevel=(xp:number)=>Math.floor(Math.sqrt(Math.max(0,Number.isFinite(xp)?xp:0)/120))+1;
export const friendshipThreshold=(level:number)=>120*Math.max(0,level)**2;
export const friendshipProgress=(xp:number)=>{
 const safe=Math.max(0,Number.isFinite(xp)?xp:0),level=friendshipLevel(safe);
 const lower=friendshipThreshold(level-1),upper=friendshipThreshold(level);
 return {level,earned:Math.floor(safe-lower),required:upper-lower,ratio:Math.min(1,(safe-lower)/(upper-lower))};
};
export type CaptureResult={
 duplicate:boolean;bonusXp:number;totalCaptures:number;levelBefore:number;levelAfter:number;creature:FriendshipCreature
};
/** Mutates a validated existing collection for one successful REAL capture only.
 * Simulation must never call this function. Capture itself must be resolved first.
 */
export function applyFriendshipCapture(
 collection:FriendshipCreature[],species:{id:string;name:string;rarity:SpokemonRarity},
 capturedAt=new Date().toISOString()
):CaptureResult{
 const old=collection.find(c=>c.id===species.id);
 if(!old){
  const creature={id:species.id,name:species.name,capturedAt,count:1,xp:0};
  collection.push(creature);
  return {duplicate:false,bonusXp:0,totalCaptures:1,levelBefore:1,levelAfter:1,creature};
 }
 const previousXp=Number.isFinite(old.xp)?Math.max(0,old.xp||0):0;
 const levelBefore=friendshipLevel(previousXp);
 const bonusXp=DUPLICATE_FRIENDSHIP_XP[species.rarity];
 old.count=Math.max(1,Number.isSafeInteger(old.count)?old.count:1)+1;
 old.xp=previousXp+bonusXp;
 return {duplicate:true,bonusXp,totalCaptures:old.count,levelBefore,levelAfter:friendshipLevel(old.xp),creature:old};
}
