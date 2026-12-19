import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {build} from 'esbuild';
async function load(){
 const r=await build({entryPoints:[new URL('../src/ride-inbox.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].contents).toString('base64'));
}
function outboxApi(){
 const ctx={};vm.createContext(ctx);vm.runInContext(readFileSync(new URL('../src/ride-outbox.js',import.meta.url),'utf8'),ctx);return ctx.RideOutbox;
}
const samples=n=>Array.from({length:n},(_,i)=>({t:1766131200+i,w:200,c:90,hr:i%2?140:null}));
function memBox(rides){const m=new Map(rides.map(r=>[r.id,r]));return {list:async()=>[...m.values()],remove:async id=>{m.delete(id);},size:()=>m.size};}

test('a game ride becomes a valid TCX ride with power, cadence and heart rate',()=>{
 const box=outboxApi(),r=box.rideFromSamples(samples(600),{mode:'wattbound',name:'Wattbound · dungeon level 3 & "boss"'});
 assert.equal(r.id,'wattbound:2025-12-19T08:00:00.000Z');
 assert.equal(r.elapsed,599);assert.equal(r.avgPower,200);assert.equal(r.kcal,120);
 assert.match(r.tcx,/^<\?xml[^>]*><TrainingCenterDatabase /);
 assert.equal((r.tcx.match(/<Trackpoint>/g)||[]).length,600);
 assert.match(r.tcx,/<ns3:Watts>200<\/ns3:Watts>/);assert.match(r.tcx,/<Cadence>90<\/Cadence>/);
 assert.match(r.tcx,/<Value>140<\/Value>/);
 assert.match(r.tcx,/level 3 &amp; &quot;boss&quot;/);
 assert.throws(()=>box.tcxFromSamples([]));
});

test('Coach keeps each waiting ride, then empties it from the outbox and uploads it',async()=>{
 const {drainRideInbox,inboxMessage}=await load();
 globalThis.localStorage={getItem:()=>null,setItem(){}};
 const a=outboxApi().rideFromSamples(samples(600),{mode:'wattbound',name:'W'});
 const b={...outboxApi().rideFromSamples(samples(300).map(s=>({...s,t:s.t+5000})),{mode:'spindlkin',name:'S'})};
 const box=memBox([a,b,{id:'junk',mode:'wattbound',tcx:'<html/>'}]);
 const saved=[],coach=[],uploaded=[];
 const r=await drainRideInbox({outbox:box,save:async x=>{saved.push(x.id);},addToCoachHistory:async x=>{coach.push(x.id);},
  status:async()=>({configured:true,connected:true,canUpload:true}),upload:async x=>{uploaded.push(x.id);return '123';}});
 assert.deepEqual(saved,[a.id,b.id]);assert.deepEqual(coach,[a.id,b.id]);assert.deepEqual(uploaded,[a.id,b.id]);
 assert.equal(box.size(),0);
 assert.equal(inboxMessage(r),'2 rides from Wattbound and Spindlkin added to Coach and uploaded to Strava.');
});

test('a ride that cannot be saved stays in the outbox; nothing uploads when Strava is off',async()=>{
 const {drainRideInbox,inboxMessage}=await load();
 globalThis.localStorage={getItem:()=>null,setItem(){}};
 const a=outboxApi().rideFromSamples(samples(600),{mode:'wattbound'}),b=outboxApi().rideFromSamples(samples(600).map(s=>({...s,t:s.t+9000})),{mode:'wattbound'});
 const box=memBox([a,b]);let uploads=0;
 const r=await drainRideInbox({outbox:box,save:async x=>{if(x.id===a.id)throw Error('disk full');},
  status:async()=>({configured:true,connected:false}),upload:async()=>{uploads++;return '1';}});
 assert.equal(r.failed,1);assert.equal(r.added.length,1);assert.equal(uploads,0);
 assert.deepEqual((await box.list()).map(x=>x.id),[a.id]);
 assert.equal(inboxMessage(r),'1 ride from Wattbound added to Coach.');
});

test('automatic uploads switched off: rides join Coach but stay off Strava',async()=>{
 const {drainRideInbox}=await load();
 globalThis.localStorage={getItem:k=>k==='breakaway-strava-autoupload'?'0':null,setItem(){}};
 const box=memBox([outboxApi().rideFromSamples(samples(120),{mode:'spindlkin'})]);let uploads=0;
 const r=await drainRideInbox({outbox:box,save:async()=>{},status:async()=>({configured:true,connected:true,canUpload:true}),upload:async()=>{uploads++;return '1';}});
 assert.equal(r.added.length,1);assert.equal(uploads,0);
});

test('rides that are not from a known game, too big, or carry XML entities are refused',async()=>{
 const {cleanInboxRide}=await load();
 const good=outboxApi().rideFromSamples(samples(60),{mode:'wattbound'});
 assert.ok(cleanInboxRide(good));
 assert.equal(cleanInboxRide({...good,mode:'classic'}),null);
 assert.equal(cleanInboxRide({...good,tcx:'<?xml version="1.0"?><!DOCTYPE x [<!ENTITY a "b">]><TrainingCenterDatabase/>'+' '.repeat(60)}),null);
 assert.equal(cleanInboxRide({...good,tcx:good.tcx+' '.repeat(4*1024*1024)}),null);
 assert.equal(cleanInboxRide({...good,end:'2000-01-01T00:00:00Z'}),null);
});
