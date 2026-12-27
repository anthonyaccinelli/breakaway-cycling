// Full ride recordings, kept with the rider's account (owner, Dec 27: "An account needs to keep all data
// synced across devices when signed in"). The ride history lives in this browser's IndexedDB; this keeps it
// and the account's copy the same, so every signed-in device ends up with every ride.
//
// Each ride is one row in the private account_settings table, compressed (an hour is about 100 KB):
//   ride:+<id>  the ride        ride:-<id>  "deleted", so other devices drop it instead of sending it back
import type {SupabaseClient} from '@supabase/supabase-js';

export const RIDE_ROWS='ride:%';
const HAVE='ride:+',GONE='ride:-',QUEUE='spokebound.ride-queue.v1',MAX_BYTES=1024*1024,PAGE=1000;
type Ride={id:string};
export type RideStore={keys():Promise<string[]>;get(id:string):Promise<Ride|undefined>;put(ride:Ride):Promise<void>;remove(id:string):Promise<void>};
export type RideSync={client:SupabaseClient;userId:string;store:RideStore;
  /** False once the rider signed out, switched account or started riding: stop between rides. */
  carryOn():boolean};
export type RideSyncResult={sent:number;received:number;removed:number;failed:number};

/* Rides saved again or deleted since the last sync, remembered across page loads and lost connections. */
type Queue={u:string;save:string[];gone:string[]};
function readQueue(userId:string):Queue{
  try{const q=JSON.parse(localStorage.getItem(QUEUE)||'null') as Queue|null;if(q?.u===userId&&Array.isArray(q.save)&&Array.isArray(q.gone))return q;}catch{/* none */}
  return {u:userId,save:[],gone:[]};
}
function editQueue(userId:string,change:(q:Queue)=>void):void{
  const q=readQueue(userId);change(q);
  try{if(q.save.length||q.gone.length)localStorage.setItem(QUEUE,JSON.stringify(q));else localStorage.removeItem(QUEUE);}catch{/* storage full */}
}
const without=(a:string[],id:string)=>a.filter(x=>x!==id);
export function rideSaved(userId:string,id:string):void{if(userId)editQueue(userId,q=>{q.gone=without(q.gone,id);q.save=[...without(q.save,id),id];});}
export function rideDeleted(userId:string,id:string):void{if(userId)editQueue(userId,q=>{q.save=without(q.save,id);q.gone=[...without(q.gone,id),id];});}

const through=async(data:BlobPart,stream:CompressionStream|DecompressionStream)=>new Response(new Blob([data]).stream().pipeThrough(stream as unknown as ReadableWritablePair<Uint8Array<ArrayBuffer>,Uint8Array<ArrayBuffer>>));
export async function packRide(ride:Ride):Promise<string>{
  const bytes=new Uint8Array(await (await through(JSON.stringify(ride),new CompressionStream('gzip'))).arrayBuffer());
  let text='';for(let i=0;i<bytes.length;i+=0x8000)text+=String.fromCharCode(...bytes.subarray(i,i+0x8000));
  return btoa(text);
}
export async function unpackRide(text:string,id:string):Promise<Ride>{
  const ride=JSON.parse(await (await through(Uint8Array.from(atob(text),c=>c.charCodeAt(0)),new DecompressionStream('gzip'))).text()) as Ride&{start?:unknown;tcx?:unknown};
  if(ride?.id!==id||typeof ride.start!=='string'||typeof ride.tcx!=='string')throw Error('Not a ride');
  return ride;
}

let running:Promise<RideSyncResult>|null=null;
/** Makes this device's ride history and the account's the same. Safe to call often; one at a time. */
export function syncRides(o:RideSync):Promise<RideSyncResult>{
  return running??=sync(o).finally(()=>{running=null;});
}
async function sync({client,userId,store,carryOn}:RideSync):Promise<RideSyncResult>{
  const result:RideSyncResult={sent:0,received:0,removed:0,failed:0};
  const table=()=>client.from('account_settings');
  const ok=<T extends {error:unknown}>(r:T):T=>{if(r.error)throw r.error;return r;};
  const write=async(setting_key:string,setting_value:string)=>{ok(await table().upsert([{user_id:userId,setting_key,setting_value,updated_at:new Date().toISOString()}],{onConflict:'user_id,setting_key'}));};
  const drop=async(key:string)=>{ok(await table().delete().eq('user_id',userId).in('setting_key',[key]));};

  // Deletes made here go first, marker before ride: a lost connection in between never brings the ride back.
  for(const id of readQueue(userId).gone){
    if(!carryOn())return result;
    await write(GONE+id,'1');await drop(HAVE+id);editQueue(userId,q=>{q.gone=without(q.gone,id);});
  }
  const cloud=new Set<string>(),gone=new Set<string>();
  for(let from=0;;from+=PAGE){
    const {data}=ok(await table().select('setting_key').eq('user_id',userId).like('setting_key',RIDE_ROWS).order('setting_key').range(from,from+PAGE-1));
    for(const {setting_key:key} of (data||[]) as {setting_key:string}[]){if(key.startsWith(HAVE))cloud.add(key.slice(HAVE.length));else if(key.startsWith(GONE))gone.add(key.slice(GONE.length));}
    if(!data||data.length<PAGE)break;
  }
  const local=new Set(await store.keys()),again=new Set(readQueue(userId).save);
  // One ride at a time: a year of them is too much to hold at once. One that fails doesn't hold up the rest.
  for(const id of local){
    if(!carryOn())return result;
    if(gone.has(id)&&!again.has(id)){await store.remove(id);result.removed++;continue;}
    if(cloud.has(id)&&!again.has(id))continue;
    const ride=await store.get(id);if(!ride)continue;
    let packed='';
    try{packed=await packRide(ride);}catch(error){console.warn('[Account] Could not pack a ride',error);}
    if(!packed||packed.length>MAX_BYTES){console.warn('[Account] A ride is too large for the account and stays on this device',id);result.failed++;editQueue(userId,q=>{q.save=without(q.save,id);});continue;}
    await write(HAVE+id,packed);if(gone.has(id))await drop(GONE+id);
    editQueue(userId,q=>{q.save=without(q.save,id);});result.sent++;
  }
  for(const id of cloud){
    if(!carryOn())return result;
    if(local.has(id)||gone.has(id)||readQueue(userId).gone.includes(id))continue;
    const {data}=ok(await table().select('setting_value').eq('user_id',userId).eq('setting_key',HAVE+id).limit(1));
    if(!data?.[0]||!carryOn())continue;
    try{const ride=await unpackRide(String(data[0].setting_value),id);await store.put(ride);result.received++;}
    catch(error){console.warn('[Account] Could not read a ride from the account',id,error);result.failed++;}
  }
  return result;
}
