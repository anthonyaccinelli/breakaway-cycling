// Outdoor rides (owner, Dec 25). Reads a ride recorded outside from the file a bike computer or
// watch makes (.fit, .tcx, .gpx, or the .zip Garmin Connect exports) and works out what the shared
// character needs: moving time, distance, climbing and, with a power meter, one watt value a second.
// Everything happens on this device; the file is never uploaded.
// Rides need a GPS track, so trainer rides, which already pay as you ride, can't count again.
// @ts-ignore plain module shared with Pedalborn's Add workout
import {fromFIT,fromTCX,fingerprint,movingFromRecords} from '../cycle-quest/workouts.js';

export type OutdoorPoint={t:number;lat:number|null;lon:number|null;ele:number|null;dist:number|null;speed:number|null;w:number|null;hr:number|null;cad:number|null};
export type OutdoorRide={name:string;start:number;end:number;moving:number;meters:number;ascent:number;kcal:number;avgPower:number|null;avgHr:number|null;
  watts:number[]|null;ftpWatts:number[]|null;hash:string;points:OutdoorPoint[]};
type Decode=(bytes:ArrayBuffer)=>Promise<unknown>;

const MAX_FILE=30*1024*1024,MAX_WATTS=2500,MAX_GAP=30;
const num=(v:unknown):number|null=>{if(v===null||v===undefined||v==='')return null;const n=Number(v);return Number.isFinite(n)?n:null;};
const mean=(a:number[])=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;

async function inflate(bytes:Uint8Array,format:'deflate-raw'|'gzip'):Promise<Uint8Array>{
  const reader=new Blob([bytes as BlobPart]).stream().pipeThrough(new DecompressionStream(format as CompressionFormat)).getReader();
  const parts:Uint8Array[]=[];let size=0;
  for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>MAX_FILE){await reader.cancel();throw Error('That file is too large to read.');}parts.push(value);}
  const out=new Uint8Array(size);let at=0;for(const p of parts){out.set(p,at);at+=p.length;}
  return out;
}
/** The ride file inside a .zip (Garmin's Export Original) or .gz; any other file as it is. */
export async function unwrap(name:string,bytes:Uint8Array):Promise<{name:string;bytes:Uint8Array}>{
  if(bytes[0]===0x1f&&bytes[1]===0x8b)return {name:name.replace(/\.gz$/i,''),bytes:await inflate(bytes,'gzip')};
  if(!(bytes[0]===0x50&&bytes[1]===0x4b))return {name,bytes};
  const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  let end=bytes.length-22;while(end>=0&&v.getUint32(end,true)!==0x06054b50)end--;
  if(end<0)throw Error('That zip file could not be read.');
  let at=v.getUint32(end+16,true);
  for(let i=0,n=v.getUint16(end+10,true);i<n&&at+46<=bytes.length&&v.getUint32(at,true)===0x02014b50;i++){
    const method=v.getUint16(at+10,true),packed=v.getUint32(at+20,true),nameLen=v.getUint16(at+28,true),local=v.getUint32(at+42,true);
    const inner=new TextDecoder().decode(bytes.subarray(at+46,at+46+nameLen));
    if(/\.(fit|tcx|gpx)$/i.test(inner)){
      const from=local+30+v.getUint16(local+26,true)+v.getUint16(local+28,true),data=bytes.subarray(from,from+packed);
      if(method!==0&&method!==8)throw Error('That zip file could not be read.');
      return {name:inner.split('/').pop()!,bytes:method?await inflate(data,'deflate-raw'):data};
    }
    at+=46+nameLen+v.getUint16(at+30,true)+v.getUint16(at+32,true);
  }
  throw Error('No ride file inside that zip. It should hold a .fit, .tcx or .gpx file.');
}

function metersBetween(a:OutdoorPoint,b:OutdoorPoint):number{
  if(a.lat===null||a.lon===null||b.lat===null||b.lon===null)return 0;
  const R=6371000,d=Math.PI/180,x=(b.lon-a.lon)*d*Math.cos((a.lat+b.lat)/2*d),y=(b.lat-a.lat)*d;
  return Math.hypot(x,y)*R;
}
/** Climbing from the altitude trace, ignoring wobble under 3 m. */
export function climbed(points:OutdoorPoint[]):number{
  let ref:number|null=null,total=0;
  for(const p of points){if(p.ele===null)continue;if(ref===null)ref=p.ele;else if(Math.abs(p.ele-ref)>=3){total+=Math.max(0,p.ele-ref);ref=p.ele;}}
  return total;
}
/** One watt value a second. A stop adds at most `gap` seconds of zeros. */
export function perSecond(points:OutdoorPoint[],gap:number):number[]{
  const out:number[]=[];let last:OutdoorPoint|null=null;
  for(const p of points){
    const w=p.w===null||p.w<0||p.w>MAX_WATTS?0:p.w;
    if(last){
      const dt=Math.round((p.t-last.t)/1000);if(dt<=0)continue;
      // Smart recording skips seconds while nothing changes: hold the value across short gaps.
      const hold=dt<=10,fill=Math.min(dt-1,gap);
      for(let i=0;i<fill;i++)out.push(hold?w:0);
    }
    out.push(w);last=p;
    if(out.length>172800)break;
  }
  return out;
}

const list=(node:Document|Element,tag:string)=>Array.from(node.getElementsByTagNameNS('*',tag));
const text=(node:Element,tag:string)=>list(node,tag)[0]?.textContent??'';
function readTcx(doc:Document):OutdoorPoint[]{
  return list(doc,'Trackpoint').map(p=>({t:Date.parse(text(p,'Time')),lat:num(text(p,'LatitudeDegrees')),lon:num(text(p,'LongitudeDegrees')),ele:num(text(p,'AltitudeMeters')),
    dist:num(text(p,'DistanceMeters')),speed:num(text(p,'Speed')),w:num(text(p,'Watts')),hr:num(list(p,'HeartRateBpm')[0]?.textContent?.trim()),cad:num(text(p,'Cadence'))}));
}
function readGpx(doc:Document):OutdoorPoint[]{
  const kind=(list(doc,'trk')[0]?Array.from(list(doc,'trk')[0].children).find(c=>c.localName==='type')?.textContent:'')||'';
  if(/run|walk|hik|swim|row|ski|virtual|indoor/i.test(kind))throw Error('That file is not an outdoor bike ride.');
  return list(doc,'trkpt').map(p=>({t:Date.parse(text(p,'time')),lat:num(p.getAttribute('lat')),lon:num(p.getAttribute('lon')),ele:num(text(p,'ele')),dist:null,speed:null,
    w:num(text(p,'power')||text(p,'PowerInWatts')),hr:num(text(p,'hr')),cad:num(text(p,'cad'))}));
}
/* eslint-disable @typescript-eslint/no-explicit-any */
function readFit(data:any):OutdoorPoint[]{
  return (data.records||data.recordMesgs||[]).map((r:any)=>({t:r.timestamp instanceof Date?r.timestamp.getTime():Date.parse(r.timestamp),lat:num(r.position_lat),lon:num(r.position_long),
    ele:num(r.enhanced_altitude??r.altitude),dist:num(r.distance),speed:num(r.enhanced_speed??r.speed),w:num(r.power),hr:num(r.heart_rate),cad:num(r.cadence)}));
}

/** Reads one ride. Throws an Error with a plain sentence if it can't count. */
export async function readOutdoorRide(fileName:string,raw:ArrayBuffer,decodeFIT:Decode):Promise<OutdoorRide>{
  if(raw.byteLength>MAX_FILE)throw Error('That file is too large to read.');
  const {name,bytes}=await unwrap(fileName,new Uint8Array(raw));
  let points:OutdoorPoint[],base:{start:number;end:number;movingSeconds:number|null;distanceM:number}|null=null,ascent:number|null=null,kcal:number|null=null;
  if(/\.fit$/i.test(name)){
    let data:any;
    try{data=await decodeFIT(bytes.slice().buffer as ArrayBuffer);}catch{throw Error('That .fit file could not be read.');}
    let w;try{w=fromFIT(data,name);}catch(e){throw Error(/indoor/i.test(String(e))?'That is an indoor ride. Trainer rides already count as you ride them.':/single/.test(String(e))?'That file holds more than one activity. Export the ride by itself.':'That file is not an outdoor bike ride.');}
    if(w.kind!=='outdoor')throw Error('That file is not an outdoor bike ride.');
    base=w;points=readFit(data);
    const s=(data.sessions||data.sessionMesgs)[0];ascent=num(s.total_ascent??s.totalAscent);kcal=num(s.total_calories??s.totalCalories);
  }else if(/\.(tcx|gpx)$/i.test(name)){
    const xml=new TextDecoder().decode(bytes).trimStart();
    if(/<!DOCTYPE|<!ENTITY/i.test(xml))throw Error('That file could not be read.');
    const doc=new DOMParser().parseFromString(xml,'application/xml');
    if(list(doc,'parsererror').length)throw Error('That file could not be read.');
    if(/\.tcx$/i.test(name)){let w;try{w=fromTCX(doc,name);}catch{throw Error('That file is not a single bike ride with recorded times.');}base=w;points=readTcx(doc);}
    else points=readGpx(doc);
  }else throw Error('Choose a .fit, .tcx, .gpx or .zip file.');

  points=points.filter(p=>Number.isFinite(p.t)).sort((a,b)=>a.t-b.t);
  const gps=points.filter(p=>p.lat!==null&&p.lon!==null&&(p.lat!==0||p.lon!==0));
  if(points.length<2)throw Error('That file has no recorded ride in it.');
  if(gps.length<Math.max(2,points.length*0.2))throw Error('That ride has no GPS track, so it looks like a trainer ride. Those already count as you ride them.');
  if(points.every(p=>p.dist===null)){let d=0,prev:OutdoorPoint|null=null;for(const p of points){if(p.lat===null)continue;if(prev)d+=metersBetween(prev,p);p.dist=d;prev=p;}}
  const start=base?.start??points[0].t,end=Math.max(base?.end??0,points[points.length-1].t);
  const est=movingFromRecords(points.map(p=>({t:p.t,distance:p.dist??NaN,speed:p.speed??undefined}))).seconds;
  const moving=Math.min(Math.floor(base?.movingSeconds??est),Math.ceil((end-start)/1000));
  const meters=base?.distanceM||points.reduce((m,p)=>Math.max(m,p.dist??0),0);
  if(!(moving>=60)||!(meters>=300))throw Error('That ride is too short to count.');
  if(end-start>3*86400000)throw Error('That recording runs for more than three days.');
  if(meters/moving>22)throw Error('That average speed is over 49 mph, so it does not look like a bike ride.');
  const powered=points.filter(p=>p.w!==null&&p.w>0&&p.w<=MAX_WATTS).length>=60;
  const watts=powered?perSecond(points,MAX_GAP):null,hr=points.map(p=>p.hr).filter((h):h is number=>h!==null&&h>30&&h<240);
  const avgPower=watts?mean(watts):null;
  return {name:'Outdoor ride',start,end,moving,meters,ascent:ascent??climbed(points),kcal:kcal??(avgPower?avgPower*watts!.length/1000:0),avgPower,avgHr:mean(hr),
    watts,ftpWatts:watts?perSecond(points,Infinity):null,hash:fingerprint(bytes),points};
}

/** The ride as a TCX for the ride history (thinned to 10,000 points at most). */
export function outdoorTcx(r:OutdoorRide):string{
  const step=Math.max(1,Math.ceil(r.points.length/10000)),iso=(t:number)=>new Date(t).toISOString(),start=iso(r.start);
  const track=r.points.filter((_,i)=>i%step===0||i===r.points.length-1).map(p=>'<Trackpoint><Time>'+iso(p.t)+'</Time>'+
    (p.lat!==null&&p.lon!==null?'<Position><LatitudeDegrees>'+p.lat.toFixed(6)+'</LatitudeDegrees><LongitudeDegrees>'+p.lon.toFixed(6)+'</LongitudeDegrees></Position>':'')+
    (p.ele!==null?'<AltitudeMeters>'+p.ele.toFixed(1)+'</AltitudeMeters>':'')+(p.dist!==null?'<DistanceMeters>'+p.dist.toFixed(1)+'</DistanceMeters>':'')+
    (p.hr?'<HeartRateBpm><Value>'+Math.round(p.hr)+'</Value></HeartRateBpm>':'')+(p.cad!==null?'<Cadence>'+Math.max(0,Math.min(254,Math.round(p.cad)))+'</Cadence>':'')+
    (p.w!==null?'<Extensions><TPX xmlns="http://www.garmin.com/xmlschemas/ActivityExtension/v2"><Watts>'+Math.max(0,Math.round(p.w))+'</Watts></TPX></Extensions>':'')+'</Trackpoint>').join('');
  return '<?xml version="1.0" encoding="UTF-8"?><TrainingCenterDatabase xmlns="http://www.garmin.com/xmlschemas/TrainingCenterDatabase/v2"><Activities><Activity Sport="Biking"><Id>'+start+'</Id><Lap StartTime="'+start+'"><TotalTimeSeconds>'+r.moving+
    '</TotalTimeSeconds><DistanceMeters>'+r.meters.toFixed(1)+'</DistanceMeters><Calories>'+Math.round(r.kcal)+'</Calories><Intensity>Active</Intensity><TriggerMethod>Manual</TriggerMethod><Track>'+track+'</Track></Lap></Activity></Activities></TrainingCenterDatabase>';
}
