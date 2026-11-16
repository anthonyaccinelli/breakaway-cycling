import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';

const map=new Map();
globalThis.localStorage={
 getItem:key=>map.has(key)?map.get(key):null,
 setItem:(key,value)=>{map.set(key,String(value));},
 removeItem:key=>{map.delete(key);}
};
async function load(){
 const result=await build({entryPoints:[new URL('../src/pedalkin-corruption-runtime.ts',import.meta.url).pathname],
  bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'));
}
const frame=(distanceMeters,options={})=>({
 distanceMeters,seconds:1,gradePercent:0,running:true,connected:true,
 powerWatts:220,powerAvailable:true,ftpWatts:300,moving:true,...options
});
test('real riding triggers only after ten active minutes and a newly crossed mile',async()=>{
 map.clear();
 const {RealRideCorruption}=await load();
 const owned=[{id:'dear',purified:false}];
 const game=new RealRideCorruption(owned,()=>0);
 let distance=0,ambushes=0;
 for(let second=0;second<600;second++){
  distance+=3;
  const event=game.tick(frame(distance),owned);
  assert.notEqual(event,'ambush','must warm up for 600 seconds');
 }
 assert.equal(game.pendingId,null,'earlier miles consumed without corrupting');
 for(let second=0;second<600;second++){
  distance+=3;
  const event=game.tick(frame(distance),owned);
  if(event==='ambush'){ambushes++;break;}
 }
 assert.equal(ambushes,1);
 assert.equal(game.pendingId,'dear');
 assert.equal(game.phase,'prompt');
 assert.equal(game.targetWatts,345);
 assert.equal(game.accept(),true);
 assert.equal(game.phase,'battle');
 let completed=null;
 for(let second=0;second<180;second++){
  distance+=3;
  completed=game.tick(frame(distance,{powerWatts:350}),owned)||completed;
 }
 assert.equal(completed,'purified','144 qualifying seconds at 115% FTP');
 owned[0].purified=true;
 game.finalize();
 assert.equal(game.pendingId,null);
 for(let i=0;i<2400;i++)game.tick(frame(distance+=3),owned);
 assert.equal(game.pendingId,null,'permanently purified species cannot be targeted again');
});
test('a descent of 3% or steeper blocks corruption distance, warmup and ambush rolls',async()=>{
 map.clear();
 const {RealRideCorruption}=await load();
 const owned=[{id:'dear'}];
 const game=new RealRideCorruption(owned,()=>0);
 let distance=0;
 for(let i=0;i<1200;i++){
  distance+=3;
  assert.notEqual(game.tick(frame(distance,{gradePercent:-3}),owned),'ambush');
 }
 assert.equal(game.gradeBlocked,true);
 assert.equal(game.warmupSeconds,0);
 assert.equal(game.state.cumulativeMeters,0);
 assert.equal(game.pendingId,null);
 let event=null;
 // The first post-descent mile can be consumed before the 10-minute warmup ends;
 // the next newly crossed mile is the first eligible corruption roll.
 for(let i=0;i<1200&&event!=='ambush';i++){
  distance+=3;
  event=game.tick(frame(distance,{gradePercent:-2.99}),owned);
 }
 assert.equal(game.warmupSeconds,600);
 assert.equal(event,'ambush','the pending encounter becomes eligible again on a safe grade');
});
test('a pending corruption prompt hides on steep descent and requires five safe minutes to return',async()=>{
 map.clear();
 const {RealRideCorruption}=await load();
 const owned=[{id:'dear'}];
 const game=new RealRideCorruption(owned,()=>0);
 let distance=0,event=null;
 for(let i=0;i<1500&&event!=='ambush';i++){
  distance+=3;event=game.tick(frame(distance),owned);
 }
 assert.equal(event,'ambush');
 assert.equal(game.ambushVisible,true);
 assert.equal(game.tick(frame(distance+=3,{gradePercent:-3.2}),owned),'paused');
 assert.equal(game.gradeBlocked,true);
 assert.equal(game.ambushVisible,false);
 assert.equal(game.warmupSeconds,300);
 for(let i=0;i<299;i++){
  distance+=3;
  assert.notEqual(game.tick(frame(distance,{gradePercent:-2.9}),owned),'ambush');
 }
 assert.equal(game.warmupSeconds,599);
 assert.equal(game.tick(frame(distance+=3,{gradePercent:-2.9}),owned),'ambush');
 assert.equal(game.ambushVisible,true);
});
test('a downhill pauses purification and requires the normal five-minute restart warmup',async()=>{
 map.clear();
 const {RealRideCorruption}=await load();
 const owned=[{id:'dear'}];
 const game=new RealRideCorruption(owned,()=>0);
 let distance=0,event=null;
 for(let i=0;i<1500&&event!=='ambush';i++){
  distance+=3;event=game.tick(frame(distance),owned);
 }
 assert.equal(event,'ambush');
 assert.equal(game.accept(),true);
 for(let i=0;i<45;i++)game.tick(frame(distance+=3,{powerWatts:380}),owned);
 const earned=game.battle.qualifyingSeconds;
 assert.equal(earned,45);
 assert.equal(game.tick(frame(distance+=3,{gradePercent:-3.1,powerWatts:380}),owned),'paused');
 assert.equal(game.battle.phase,'paused');
 assert.equal(game.battle.qualifyingSeconds,earned,'downhill time never advances purification progress');
 assert.equal(game.tick(frame(distance+=3,{gradePercent:-2.9,powerWatts:380}),owned),'resumed');
 assert.equal(game.battle.phase,'warmup');
 assert.equal(game.battle.warmupRemaining,300);
});
test('missing power, paused time, or simulated time does not advance corruption lottery',async()=>{
 map.clear();
 const {RealRideCorruption}=await load();
 const game=new RealRideCorruption([{id:'dear'}],()=>0);
 let distance=0;
 for(let i=0;i<1500;i++)game.tick(frame(distance+=3,{powerAvailable:false,powerWatts:null}),[{id:'dear'}]);
 assert.equal(game.pendingId,null);
 assert.equal(game.warmupSeconds,0);
 for(let i=0;i<1500;i++)game.tick(frame(distance+=3,{running:false}),[{id:'dear'}]);
 assert.equal(game.pendingId,null);
 assert.equal(game.warmupSeconds,0);
});
test('interrupted power battle survives reload and requires five minutes of active rewarmup',async()=>{
 map.clear();
 const {RealRideCorruption}=await load();
 const owned=[{id:'dear'}];
 let game=new RealRideCorruption(owned,()=>0);
 let distance=0;
 for(let i=0;i<1500&&!game.pendingId;i++)game.tick(frame(distance+=3),owned);
 assert.equal(game.pendingId,'dear');
 assert.equal(game.accept(),true);
 for(let i=0;i<45;i++)game.tick(frame(distance+=3,{powerWatts:380}),owned);
 assert.equal(game.battle.qualifyingSeconds,45);
 assert.equal(game.tick(frame(distance,{running:false,powerAvailable:false,powerWatts:null}),owned),'paused');
 game=new RealRideCorruption(owned,()=>0);
 assert.equal(game.battle.phase,'warmup');
 assert.equal(game.battle.warmupRemaining,300);
 assert.equal(game.battle.qualifyingSeconds,45,'progress remains without free points');
 for(let i=0;i<299;i++)game.tick(frame(distance+=3,{powerWatts:200}),owned);
 assert.equal(game.battle.phase,'warmup');
 assert.equal(game.tick(frame(distance+=3,{powerWatts:200}),owned),'ambush');
 assert.equal(game.battle.phase,'battle');
 assert.equal(game.battle.qualifyingSeconds,45);
 const restoredBefore=game.tick(frame(distance,{powerWatts:0,moving:false}),owned);
 assert.equal(restoredBefore,'paused');
});
test('declining a corrupted encounter never grants Purified status',async()=>{
 map.clear();
 const {RealRideCorruption}=await load();
 const owned=[{id:'dear',purified:false}];
 const game=new RealRideCorruption(owned,()=>0);
 let distance=0;
 for(let i=0;i<1500&&!game.pendingId;i++)game.tick(frame(distance+=4),owned);
 assert.equal(game.phase,'prompt');
 assert.equal(game.decline(),true);
 assert.equal(game.pendingId,null);
 assert.equal(owned[0].purified,false);
});

test('partial virtual miles survive many short recorded rides and explicit checkpoint',async()=>{
 map.clear();
 const {RealRideCorruption}=await load();
 const owned=[{id:'dear',purified:false}];
 let game=new RealRideCorruption(owned,()=>1);
 let distance=0;
 for(let i=0;i<70;i++)game.tick(frame(distance+=2),owned);
 const raw=JSON.parse(map.get('pedalkin-corruption-v1'));
 assert.ok(raw.cumulativeMeters>=100,'fractional-mile distance should checkpoint before first mile');
 const savedMeters=raw.cumulativeMeters;
 game=new RealRideCorruption(owned,()=>1);
 assert.ok(game.state.cumulativeMeters>=savedMeters,'reopening preserves partial mileage');
 game.startRide();
 for(let i=0;i<19;i++)game.tick(frame(i*2),owned);
 game.checkpoint();
 const final=JSON.parse(map.get('pedalkin-corruption-v1'));
 assert.ok(final.cumulativeMeters>savedMeters,'short second ride adds to same mileage');
 assert.equal(final.rolledMiles,0,'never invent an extra completed mile');
});
