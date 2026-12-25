import type {Profile} from './standalone-route';

/** A copied numeric seed remembers the exact route settings and elevation shape
 * on this browser, even when the page is reloaded or the default settings change.
 * The profile is saved so a future terrain algorithm release cannot silently
 * alter a previously shared local seed. */
const KEY='pedalkin-seeded-routes-v1';
const LIMIT=10;
export type SeededRoute={seed:number;profile:Profile;endless:boolean;requestedMiles:number;
 terrain:string;requestedGainFeet:string;time:number};
export function validSeed(value:number):boolean{
 return Number.isSafeInteger(value)&&value>=1&&value<=1000000000;
}
function isSeededRoute(value:unknown):value is SeededRoute{
 const v=value as SeededRoute;
 return !!v&&validSeed(v.seed)&&!!v.profile&&v.profile.seed===v.seed
  &&v.profile.totalMeters>0&&Number.isFinite(v.profile.gainMeters)
  &&Array.isArray(v.profile.samples)&&v.profile.samples.length>=2
  &&v.profile.samples.length<=8192&&v.profile.samples.every(n=>Number.isFinite(n))
  &&Number.isFinite(v.requestedMiles)&&v.requestedMiles>0
  &&typeof v.terrain==='string'&&typeof v.requestedGainFeet==='string'
  &&typeof v.endless==='boolean'&&Number.isFinite(v.time);
}
export function readSeededRoute(seed:number):SeededRoute|null{
 if(!validSeed(seed))return null;
 try{
  const stored=JSON.parse(localStorage.getItem(KEY)||'[]');
  if(!Array.isArray(stored))return null;
  const entry=stored.find((item:unknown)=>isSeededRoute(item)&&item.seed===seed);
  return entry&&isSeededRoute(entry)?entry:null;
 }catch{return null;}
}
export function rememberSeededRoute(entry:SeededRoute):void{
 if(!isSeededRoute(entry))return;
 try{
  const stored=JSON.parse(localStorage.getItem(KEY)||'[]');
  const previous=Array.isArray(stored)?stored.filter((item:unknown)=>isSeededRoute(item)&&item.seed!==entry.seed):[];
  localStorage.setItem(KEY,JSON.stringify([entry,...previous].slice(0,LIMIT)));
 }catch{
  // Storage may be disabled or full; generating the current route still works.
 }
}
