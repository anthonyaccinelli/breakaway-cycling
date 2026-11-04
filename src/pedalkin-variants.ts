/** Optional alternate-color collectible. Defaults to a conservative 5% rate.
 * A seeded RNG can be provided for deterministic tests. Never grant variants
 * while simulating; the caller owns persistence and real-vs-demo checks.
 */
export const SPECIAL_COLOR_CHANCE=0.05;
export const SPECIAL_COLOR='golden' as const;
export function rollSpecialColor(random:()=>number=Math.random,chance=SPECIAL_COLOR_CHANCE):boolean{
 const value=random();
 return Number.isFinite(value)&&value>=0&&value<Math.max(0,Math.min(1,chance));
}
export function awardSpecialColor<T extends {variantCount?:number}>(record:T,awarded:boolean):T{
 if(awarded)record.variantCount=Math.max(0,Math.floor(record.variantCount||0))+1;
 return record;
}
