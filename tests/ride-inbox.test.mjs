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
 const box=outboxApi(),r=box.rideFromSamples(samples(600),{mode:'wattbound',name:'The Chainrings · 3T & "boss"'});
 assert.equal(r.id,'wattbound:2025-12-19T08:00:00.000Z');
 assert.equal(r.elapsed,599);assert.equal(r.avgPower,200);assert.equal(r.kcal,120);
 assert.match(r.tcx,/^<\?xml[^>]*><TrainingCenterDatabase /);
 assert.equal((r.tcx.match(/<Trackpoint>/g)||[]).length,600);
 assert.match(r.tcx,/<ns3:Watts>200<\/ns3:Watts>/);assert.match(r.tcx,/<Cadence>90<\/Cadence>/);
 assert.match(r.tcx,/<Value>140<\/Value>/);
 assert.match(r.tcx,/3T &amp; &quot;boss&quot;/);
 assert.throws(()=>box.tcxFromSamples([]));
});

test('each waiting ride is kept, then empties it from the outbox and uploads it',async()=>{
 const {drainRideInbox,inboxMessage}=await load();
 globalThis.localStorage={getItem:()=>null,setItem(){}};
 const a=outboxApi().rideFromSamples(samples(600),{mode:'wattbound',name:'W'});
 const b={...outboxApi().rideFromSamples(samples(300).map(s=>({...s,t:s.t+5000})),{mode:'spindlkin',name:'S'})};
 const box=memBox([a,b,{id:'junk',mode:'wattbound',tcx:'<html/>'}]);
 const saved=[];
 const r=await drainRideInbox({outbox:box,save:async x=>{saved.push(x.id);}});
 assert.deepEqual(saved,[a.id,b.id]);
 assert.equal(box.size(),0);
 assert.equal(inboxMessage(r),'2 rides from The Chainrings and Spindlkin added to your ride history.');
});

test('a ride that cannot be saved stays in the outbox',async()=>{
 const {drainRideInbox,inboxMessage}=await load();
 globalThis.localStorage={getItem:()=>null,setItem(){}};
 const a=outboxApi().rideFromSamples(samples(600),{mode:'wattbound'}),b=outboxApi().rideFromSamples(samples(600).map(s=>({...s,t:s.t+9000})),{mode:'wattbound'});
 const box=memBox([a,b]);
 const r=await drainRideInbox({outbox:box,save:async x=>{if(x.id===a.id)throw Error('disk full');}});
 assert.equal(r.failed,1);assert.equal(r.added.length,1);
 assert.deepEqual((await box.list()).map(x=>x.id),[a.id]);
 assert.equal(inboxMessage(r),'1 ride from The Chainrings added to your ride history.');
});

test('rides that are not from a known game, too big, or carry XML entities are refused',async()=>{
 const {cleanInboxRide}=await load();
 const good=outboxApi().rideFromSamples(samples(60),{mode:'wattbound'});
 assert.ok(cleanInboxRide(good));
 assert.equal(cleanInboxRide({...good,mode:'classic'}),null);
 assert.equal(cleanInboxRide({...good,tcx:'<?xml version="1.0"?><!DOCTYPE x [<!ENTITY a "b">]><TrainingCenterDatabase/>'+' '.repeat(60)}),null);
 assert.equal(cleanInboxRide({...good,tcx:good.tcx+' '.repeat(24*1024*1024)}),null);
 const pro=outboxApi().rideFromSamples(Array.from({length:7*3600},(_,i)=>({t:1767225600+i,w:210,c:88,hr:135,d:i*9})),{mode:'spindlkin'});
 assert.ok(cleanInboxRide(pro),'a seven-hour ride reaches the history');
 assert.equal(cleanInboxRide({...good,end:'2000-01-01T00:00:00Z'}),null);
});

test('Strava is gone: no upload code, no API route, no settings (owner, Dec 24)',async()=>{
 const fs=await import('node:fs');
 assert.equal(fs.existsSync(new URL('../api/strava.js',import.meta.url)),false);
 assert.equal(fs.existsSync(new URL('../src/strava-upload.ts',import.meta.url)),false);
 for(const f of ['../src/main.ts','../src/ride-inbox.ts','../src/ride-outbox.js','../src/style.css','../index.html'])
  assert.doesNotMatch(fs.readFileSync(new URL(f,import.meta.url),'utf8'),/strava/i,f);
});
