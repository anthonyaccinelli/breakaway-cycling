// Ride inbox. Every game hands its finished ride over through the shared outbox
// (ride-outbox.js, same ridebreakaway.com origin). When Spokebound opens or regains focus,
// each waiting ride joins the ride history here.
// A ride leaves the outbox only after it is safely in the ride history.
import './ride-outbox.js';

export type InboxRide={id:string;start:string;end:string;name:string;mode:'wattbound'|'spindlkin';meters:number;elapsed:number;kcal:number;gain:number;avgPower:number|null;tcx:string};
type Outbox={list():Promise<Record<string,unknown>[]>;remove(id:string):Promise<void>};
export type InboxDeps={
  save(ride:InboxRide):Promise<void>;
  outbox?:Outbox;
};
export type InboxResult={added:InboxRide[];failed:number};

const MODES=new Set(['wattbound','spindlkin']);
// An hour is about 0.9 MB. At 4 MB a ride of five hours or so was thrown away as unreadable.
const MAX_TCX=24*1024*1024;
const num=(v:unknown,d=0)=>typeof v==='number'&&isFinite(v)&&v>=0?v:d;

/** Checks a ride from another game before it is kept. Returns null if it is not a usable ride. */
export function cleanInboxRide(r:Record<string,unknown>):InboxRide|null{
  const id=String(r.id||''),mode=String(r.mode||''),tcx=r.tcx;
  if(!id||id.length>120||!MODES.has(mode)||typeof tcx!=='string'||tcx.length<50||tcx.length>MAX_TCX)return null;
  if(!/^\s*<\?xml[^>]*>\s*<TrainingCenterDatabase[\s>]/.test(tcx)||/<!DOCTYPE|<!ENTITY/i.test(tcx))return null;
  const start=Date.parse(String(r.start||'')),end=Date.parse(String(r.end||''));
  if(!isFinite(start)||!isFinite(end)||end<start||start>Date.now()+864e5)return null;
  const avg=r.avgPower;
  return {id,mode:mode as InboxRide['mode'],start:new Date(start).toISOString(),end:new Date(end).toISOString(),
    name:String(r.name||'Spokebound ride').slice(0,120),meters:num(r.meters),elapsed:num(r.elapsed,(end-start)/1000),
    kcal:num(r.kcal),gain:num(r.gain),avgPower:typeof avg==='number'&&isFinite(avg)&&avg>=0?avg:null,tcx};
}

let running:Promise<InboxResult>|null=null;
/** Moves every waiting ride into the ride history. Safe to call often; runs one at a time. */
export function drainRideInbox(deps:InboxDeps):Promise<InboxResult>{
  if(running)return running;
  running=(async()=>{
    const result:InboxResult={added:[],failed:0};
    const box=deps.outbox||(globalThis as unknown as {RideOutbox?:Outbox}).RideOutbox;
    if(!box)return result;
    let waiting:Record<string,unknown>[]=[];
    try{waiting=await box.list();}catch(error){console.warn('Ride outbox unavailable',error);return result;}
    for(const raw of waiting){
      const ride=cleanInboxRide(raw);
      if(!ride){console.warn('Dropping an unreadable ride from the outbox',raw?.id);await box.remove(String(raw?.id||'')).catch(()=>{});continue;}
      try{await deps.save(ride);}catch(error){console.warn('Could not add a ride to the ride history; it stays in the outbox',error);result.failed++;continue;}
      await box.remove(ride.id).catch(()=>{});
      result.added.push(ride);
    }
    return result;
  })().finally(()=>{running=null;});
  return running;
}

const GAME_NAME={wattbound:'The Chainrings',spindlkin:'Spindlkin'};
/** One line for the home screen about what just arrived. */
export function inboxMessage(r:InboxResult):string{
  if(!r.added.length)return '';
  const games=[...new Set(r.added.map(x=>GAME_NAME[x.mode]))].join(' and ');
  const n=r.added.length,rides=n===1?'1 ride':n+' rides';
  return rides+' from '+games+' added to your ride history.';
}
