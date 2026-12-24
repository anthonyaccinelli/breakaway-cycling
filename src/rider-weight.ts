// One rider weight for every game (owner, Dec 24). The Classic weight field drives the trainer;
// the shared character (ride-character.js, in kg) carries it to the other games and devices.
export const LB_PER_KG=2.2046226218;
export const DEFAULT_WEIGHT_LB=187.4; // the field's stand-in until the rider enters a weight
export const WEIGHT_LB={min:66,max:551};
type Character={weightKg:number|null};
type Store={load():Character;save(c:Character):unknown};
export const lbFromKg=(kg:number)=>Math.round(kg*LB_PER_KG*10)/10;
export const kgFromLb=(lb:number)=>Math.round(lb/LB_PER_KG*100)/100;
export function cleanWeightLb(value:unknown):number|null{
 const n=Number(value);
 return String(value??'').trim()!==''&&Number.isFinite(n)&&n>=WEIGHT_LB.min&&n<=WEIGHT_LB.max?Math.round(n*10)/10:null;
}
export function mountRiderWeight(field:HTMLInputElement,store:()=>Store|null){
 const characterLb=()=>{const kg=Number(store()?.load().weightKg);return kg>0?cleanWeightLb(lbFromKg(kg)):null;};
 let writing=false,entered:number|null=null; // entered: kept for this visit if the browser blocks storage
 const toField=(lb:number)=>{if(Number(field.value)===lb)return;writing=true;field.value=String(lb);field.dispatchEvent(new Event('input',{bubbles:true}));field.dispatchEvent(new Event('change',{bubbles:true}));writing=false;};
 const toCharacter=(lb:number)=>{const s=store();if(!s)return;const c=s.load(),kg=kgFromLb(lb);if(c.weightKg&&lbFromKg(c.weightKg)===lb)return;c.weightKg=kg;s.save(c);};
 /** The rider's weight in lb, or null while it is still the stand-in. */
 const get=()=>characterLb()??entered;
 const set=(value:unknown)=>{const lb=cleanWeightLb(value);if(lb===null)return false;entered=lb;toField(lb);toCharacter(lb);return true;};
 // A weight set in another game (or synced from another device) reaches the trainer field.
 const pull=()=>{const lb=characterLb();if(lb!==null)toField(lb);};
 field.addEventListener('change',()=>{if(writing)return;const lb=cleanWeightLb(field.value);if(lb!==null){entered=lb;toCharacter(lb);}});
 // First run: a weight already entered in Classic becomes the shared one.
 const own=cleanWeightLb(field.value);
 if(own!==null&&own!==DEFAULT_WEIGHT_LB)toCharacter(own);else pull();
 window.addEventListener('storage',e=>{if(e.key==='ride-breakaway.character.v1')pull();});
 return {get,set,pull};
}
