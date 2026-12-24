// Rider weight is shared by every Ride Breakaway game (owner, Dec 24). It lives on the shared
// character in kg; Spindlkin's field is rider + bike, so the bike weight set in Ride Breakaway is
// added on the way in and taken off on the way out.
const LB_PER_KG=2.2046226218,SETTINGS_KEY='breakaway-rider-trainer-settings-v1',DEFAULT_BIKE_LB=22;
type Store={load():{weightKg:number|null};save(c:unknown):unknown};
const store=()=>(globalThis as unknown as {RideCharacter?:Store}).RideCharacter||null;
export function bikePounds():number{
 try{const n=Number(JSON.parse(localStorage.getItem(SETTINGS_KEY)||'{}').bikeWeight);return n>=2&&n<=110?n:DEFAULT_BIKE_LB;}catch{return DEFAULT_BIKE_LB;}
}
/** Rider + bike in whole pounds, or null until the rider has entered a weight anywhere. */
export function sharedTotalPounds():number|null{
 const kg=Number(store()?.load().weightKg);if(!(kg>0))return null;
 return Math.max(90,Math.min(550,Math.round(kg*LB_PER_KG+bikePounds())));
}
export function shareTotalPounds(total:number){
 const s=store();if(!s)return;const rider=total-bikePounds();if(!(rider>=66))return;
 const c=s.load();c.weightKg=Math.round(rider/LB_PER_KG*100)/100;s.save(c);
}
