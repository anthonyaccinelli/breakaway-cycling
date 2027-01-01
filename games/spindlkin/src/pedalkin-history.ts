/** Local-first full-fidelity historical ride archive.
 * IndexedDB keeps detailed recorded samples (not only 100 recent summaries).
 * No cloud account sync is implied; users can export their history to JSON.
 */
export type RecordedSample={t:number;distance:number;cadence:number;power?:number;hr?:number};
export type HistoricalRide={
 id:string;date:string;distanceMeters:number;seconds:number;climbingFeet:number;
 terrain:string;seed:number;endless:boolean;points:RecordedSample[];
 captures:{id:string;name:string;count:number;newDiscovery:boolean}[];
 avgPower:number|null;maxPower:number|null;avgHeartRate:number|null;avgCadence:number|null;
};
const DB_NAME='pedalkin-activity-history-v1';
const STORE='rides';
function openDatabase():Promise<IDBDatabase>{
 return new Promise((resolve,reject)=>{
  if(typeof indexedDB==='undefined')return reject(Error('Browser activity storage unavailable'));
  const req=indexedDB.open(DB_NAME,1);
  req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains(STORE))db.createObjectStore(STORE,{keyPath:'id'});};
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error||Error('Unable to open history'));
 });
}
export function summarizeSamples(points:readonly RecordedSample[]){
 const average=(field:'power'|'hr'|'cadence')=>{
  const values=points.map(p=>p[field]).filter((v):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>0);
  return values.length?Math.round(values.reduce((a,b)=>a+b,0)/values.length):null;
 };
 const powers=points.map(p=>p.power).filter((v):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>=0);
 return {avgPower:average('power'),maxPower:powers.length?Math.round(Math.max(...powers)):null,
  avgHeartRate:average('hr'),avgCadence:average('cadence')};
}
export async function saveHistoricalRide(record:HistoricalRide):Promise<void>{
 const db=await openDatabase();
 try{await new Promise<void>((resolve,reject)=>{
  const tx=db.transaction(STORE,'readwrite');
  tx.objectStore(STORE).put(record);
  tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error||Error('Ride history write failed'));
  tx.onabort=()=>reject(tx.error||Error('Ride history write aborted'));
 });}finally{db.close();}
}
export async function loadHistoricalRides():Promise<HistoricalRide[]>{
 const db=await openDatabase();
 try{return await new Promise<HistoricalRide[]>((resolve,reject)=>{
  const tx=db.transaction(STORE,'readonly');
  const req=tx.objectStore(STORE).getAll();
  req.onsuccess=()=>resolve((req.result as HistoricalRide[]).sort((a,b)=>b.date.localeCompare(a.date)));
  req.onerror=()=>reject(req.error||Error('Ride history read failed'));
 });}finally{db.close();}
}
function downloadArchive(filename:string,blob:Blob){
 const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=filename;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
export async function exportHistoricalRides(){
 const records=await loadHistoricalRides();
 const archive={format:'pedalkin-history',version:1,exportedAt:new Date().toISOString(),rides:records};
 downloadArchive('Spindlkin-Ride-History-'+new Date().toISOString().slice(0,10)+'.json',
  new Blob([JSON.stringify(archive,null,2)],{type:'application/json'}));
}
export async function openHistoricalRideList(){
 document.querySelector('.pk-history-overlay')?.remove();
 const overlay=document.createElement('section');
 overlay.className='pk-history-overlay';
 overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','Spindlkin ride history');
 overlay.style.cssText='position:fixed;inset:0;z-index:2147483004;overflow:auto;background:#214f55;color:#fcf0d6;font:18px "Pedalkin Minecraft",monospace;padding:24px;text-align:center';
 const h=document.createElement('h1');h.textContent='RIDE HISTORY';
 const intro=document.createElement('p');intro.textContent='Saved on this browser. Export a backup to keep your full recorded history.';
 const controls=document.createElement('div');controls.style.cssText='display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin:16px';
 const btn=(s:string)=>{const b=document.createElement('button');b.textContent=s;b.style.cssText='border:3px solid #102f36;background:#fcf0d6;color:#102f36;padding:12px;font:inherit;cursor:pointer';controls.append(b);return b;};
 const backup=btn('DOWNLOAD HISTORY JSON');
 const close=btn('CLOSE');
 const content=document.createElement('div');content.style.cssText='max-width:920px;margin:auto;text-align:left;display:grid;gap:14px';
 overlay.append(h,intro,controls,content);document.body.append(overlay);
 close.onclick=()=>overlay.remove();backup.onclick=()=>void exportHistoricalRides().catch(e=>{intro.textContent='Export failed: '+String(e);});
 try{
  const rides=await loadHistoricalRides();
  if(!rides.length){content.textContent='No finished rides have been archived yet.';return;}
  const totalMiles=rides.reduce((n,r)=>n+r.distanceMeters,0)/1609.344;
  const seconds=rides.reduce((n,r)=>n+r.seconds,0);
  const stats=document.createElement('p');stats.textContent=rides.length+' RIDES  ·  '+totalMiles.toFixed(1)+' MILES  ·  '+(seconds/3600).toFixed(1)+' HOURS';content.append(stats);
  for(const r of rides){
   const row=document.createElement('article');row.style.cssText='background:#fcf0d6;color:#102f36;border:4px solid #102f36;padding:16px;border-radius:10px';
   const title=document.createElement('strong');title.textContent=new Date(r.date).toLocaleDateString()+'  ·  '+(r.endless?'ENDLESS':r.terrain.toUpperCase())+'  ·  '+(r.distanceMeters/1609.344).toFixed(1)+' MI';
   const detail=document.createElement('p');detail.textContent=(r.seconds/60).toFixed(0)+' MIN  ·  '+r.climbingFeet+' FT CLIMBED  ·  '+(r.avgPower??'—')+' AVG W  ·  '+r.points.length+' SAMPLES  ·  '+r.captures.reduce((n,c)=>n+c.count,0)+' TAMED';
   row.append(title,detail);content.append(row);
  }
 }catch(e){content.textContent='History unavailable: '+String(e);}
}
