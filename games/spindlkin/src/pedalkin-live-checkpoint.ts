/** Crash-recoverable local checkpoint for *real* ride samples.
 * Browser-local IndexedDB; no cloud sync or guarantee that a download completed.
 */
export type RecordedPoint={t:number;distance:number;cadence:number;power?:number;hr?:number};
import type {BiomeTimeline} from './spindlkin-biome-journey';
import {tcxAltitudeElement} from './spindlkin-tcx-elevation';
export type LiveRideCheckpoint={
 version:1;savedAt:number;elapsed:number;distance:number;
 route:{terrain:string;seed:number;totalMeters:number;samples:number[];biomeTimeline?:BiomeTimeline};
 endless:boolean;points:RecordedPoint[];
 /** A route from the catalogue, and where this ride started on it. Older checkpoints have none. */
 catalogue?:{id:string;kind:'climb'|'rolling';name:string;origin:number;resumed:boolean}|null;
 /** What a generated route was made from, for the seed it can be shared by. Older checkpoints have none. */
 recipe?:{miles:number;terrain:string;seed:number;gain?:number;endless:boolean}|null;
};
const DB_NAME='pedalkin-live-recorder-v1',STORE='checkpoint';
function db():Promise<IDBDatabase>{
 return new Promise((resolve,reject)=>{
  if(typeof indexedDB==='undefined')return reject(Error('IndexedDB unavailable'));
  const request=indexedDB.open(DB_NAME,1);
  request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains(STORE))request.result.createObjectStore(STORE);};
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error||Error('IndexedDB unavailable'));
 });
}
async function transact<T>(mode:IDBTransactionMode,run:(store:IDBObjectStore,resolve:(value:T)=>void,reject:(error:unknown)=>void)=>void):Promise<T>{
 const conn=await db();
 return new Promise<T>((resolve,reject)=>{
  const tx=conn.transaction(STORE,mode);
  let value:T;
  let hasResult=false;
  // IDBRequest success can precede a transaction abort. A checkpoint is
  // durable only after the transaction itself successfully completes.
  const stage=(next:T)=>{value=next;hasResult=true;};
  tx.oncomplete=()=>{
   conn.close();
   if(hasResult)resolve(value);
   else reject(Error('Checkpoint transaction finished without a result'));
  };
  tx.onabort=()=>{conn.close();reject(tx.error||Error('Checkpoint transaction aborted'));};
  tx.onerror=()=>{reject(tx.error||Error('Checkpoint transaction failed'));};
  try{run(tx.objectStore(STORE),stage,reject);}
  catch(error){try{tx.abort();}catch{}reject(error);}
 });
}
export function saveLiveCheckpoint(snapshot:LiveRideCheckpoint):Promise<void>{
 return transact<void>('readwrite',(store,resolve,reject)=>{
  const request=store.put(snapshot,'latest');
  request.onsuccess=()=>resolve();
  request.onerror=()=>reject(request.error);
 });
}
export function readLiveCheckpoint():Promise<LiveRideCheckpoint|null>{
 return transact<LiveRideCheckpoint|null>('readonly',(store,resolve,reject)=>{
  const request=store.get('latest');
  request.onsuccess=()=>{
   const raw=request.result;
   if(!raw||raw.version!==1||!Array.isArray(raw.points)||!Array.isArray(raw.route?.samples)||!Number.isFinite(raw.distance))return resolve(null);
   const points=raw.points.filter((p:RecordedPoint)=>Number.isFinite(p.t)&&Number.isFinite(p.distance)&&Number.isFinite(p.cadence));
   resolve(points.length?{...raw,points}:null);
  };
  request.onerror=()=>reject(request.error);
 });
}
export function clearLiveCheckpoint():Promise<void>{
 return transact<void>('readwrite',(store,resolve,reject)=>{
  const request=store.delete('latest');request.onsuccess=()=>resolve();request.onerror=()=>reject(request.error);
 });
}
/** Portable TCX from persisted samples. Does not alter any FTMS/session state. */
export function recoveredTcx(checkpoint:LiveRideCheckpoint):string{
 const esc=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const points=checkpoint.points.filter(p=>Number.isFinite(p.t)&&Number.isFinite(p.distance)&&p.t>0);
 if(!points.length)throw Error('No valid recorded trackpoints to export');
 const started=new Date(points[0].t).toISOString();
 const duration=Math.max(0,Number.isFinite(checkpoint.elapsed)?checkpoint.elapsed:(points.at(-1)!.t-points[0].t)/1000);
 const samples=points.map(p=>'<Trackpoint><Time>'+new Date(p.t).toISOString()+'</Time>'+
  tcxAltitudeElement(checkpoint.route.samples,checkpoint.route.totalMeters,p.distance)+
  '<DistanceMeters>'+Math.max(0,p.distance).toFixed(2)+'</DistanceMeters>'+
  (p.hr&&p.hr>0?'<HeartRateBpm><Value>'+Math.round(p.hr)+'</Value></HeartRateBpm>':'')+
  (p.cadence>0?'<Cadence>'+Math.round(p.cadence)+'</Cadence>':'')+
  (p.power!==undefined&&Number.isFinite(p.power)?'<Extensions><TPX xmlns="http://www.garmin.com/xmlschemas/ActivityExtension/v2"><Watts>'+Math.round(p.power)+'</Watts></TPX></Extensions>':'')+'</Trackpoint>').join('');
 return '<?xml version="1.0" encoding="utf-8"?><TrainingCenterDatabase xmlns="http://www.garmin.com/xmlschemas/TrainingCenterDatabase/v2"><Activities><Activity Sport="Biking"><Id>'+esc(started)+'</Id><Lap StartTime="'+esc(started)+'"><TotalTimeSeconds>'+duration.toFixed(0)+'</TotalTimeSeconds><DistanceMeters>'+Math.max(0,checkpoint.distance).toFixed(2)+'</DistanceMeters><Track>'+samples+'</Track></Lap></Activity></Activities></TrainingCenterDatabase>';
}
