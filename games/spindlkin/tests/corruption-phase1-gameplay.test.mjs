import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {transformSync} from 'esbuild';

async function loadTS(name){
 const src=readFileSync(new URL('../src/'+name+'.ts',import.meta.url),'utf8');
 const js=transformSync(src,{loader:'ts',format:'esm',target:'es2022'}).code;
 return import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
}
const {newCorruptionDistanceCursor,corruptionDistanceDelta}=await loadTS('pedalkin-corruption-distance');
const {advanceCorruption,clearCorruption,corruptionEligibleIds,freshCorruptionState,METERS_IN_MILE,sanitizeCorruptionState}=await loadTS('pedalkin-corruption');
const {newPowerPurification,advancePowerPurification,pausePowerPurification,resumePowerPurification,PURIFICATION_DURATION_SECONDS}=await loadTS('pedalkin-power-purification');
const seeded=(seed)=>()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
const live=(watts=350)=>({running:true,connected:true,powerWatts:watts,ftpWatts:280});
function battleAt(watts){
 let state={...newPowerPurification(),phase:'battle',warmupRemaining:0};
 for(let s=0;s<PURIFICATION_DURATION_SECONDS;s++)state=advancePowerPurification(state,1,live(watts));
 assert.equal(state.phase,'completed');
 return state.outcome;
}
function simulate500(seed,report=false){
 const rng=seeded(seed);
 const collection=Array.from({length:24},(_,i)=>({id:'species-'+i,purified:false}));
 let corruption=freshCorruptionState(),cursor=newCorruptionDistanceCursor(),events=0,purified=0,restored=0;
 const eventLog=[];
 for(let ride=0;ride<10;ride++){
  // Each 50-mile ride resets its own telemetry counter.
  cursor=newCorruptionDistanceCursor();
  cursor=corruptionDistanceDelta(cursor,0,false).cursor;
  let activeSeconds=0;
  for(let mile=1;mile<=50;mile++){
   activeSeconds+=240; // Simulated 15 virtual MPH, sufficient warmup.
   const result=corruptionDistanceDelta(cursor,mile*METERS_IN_MILE,true);
   cursor=result.cursor;
   corruption=advanceCorruption(corruption,result.deltaMeters,corruptionEligibleIds(collection),rng);
   if(corruption.pendingSpeciesId&&activeSeconds>=600){
    const creature=collection.find(c=>c.id===corruption.pendingSpeciesId);
    assert.ok(creature&&!creature.purified,'purified species cannot be corrupted');
    // Randomly choose measured telemetry; outcome is computed by battle engine.
    const watts=rng()<0.65?350:180;
    const outcome=battleAt(watts);
    events++;
    eventLog.push({ride:ride+1,mile,creature:creature.id,watts,outcome});
    if(outcome==='purified'){creature.purified=true;purified++;}else restored++;
    corruption=clearCorruption(corruption);
   }
  }
  // Save and restore between rides as the browser would.
  corruption=sanitizeCorruptionState(JSON.parse(JSON.stringify(corruption)));
 }
 assert.equal(corruption.rolledMiles,500);
 assert.ok(Math.abs(corruption.cumulativeMeters/METERS_IN_MILE-500)<1e-7);
 assert.equal(events,purified+restored);
 assert.equal(corruption.totalCorruptions,events);
 assert.equal(collection.filter(c=>c.purified).length,purified);
 if(report)console.log('PHASE1_500_MILE_REPORT',JSON.stringify({seed,miles:500,rides:10,events,purified,restored,remaining:24-purified,eventLog}));
 return {events,purified,restored};
}
test('Phase 1: ten ride sessions total exactly 500 real virtual miles, using actual scoring engine',()=>{
 const result=simulate500(5002026,true);
 assert.deepEqual(result,{events:13,purified:9,restored:4});
});
test('Phase 1: distance cursor never counts first/unchanged/stopped or replayed samples',()=>{
 let cursor=newCorruptionDistanceCursor(),total=0;
 const feed=(meters,running)=>{const result=corruptionDistanceDelta(cursor,meters,running);cursor=result.cursor;total+=result.deltaMeters;};
 feed(2000,true);feed(2000,true);feed(3000,false);feed(3000,true);feed(3500,true);
 assert.equal(total,500);
 feed(0,false);feed(100,true);
 assert.equal(total,600);
 // Browser refresh: first live sample establishes baseline, not a new 5-mile award.
 cursor=newCorruptionDistanceCursor();feed(8000,true);assert.equal(total,600);
 feed(8100,true);assert.equal(total,700);
});
test('Phase 1: fractional miles persist, and refresh cannot reroll the same mile',()=>{
 let state=freshCorruptionState(),cursor=newCorruptionDistanceCursor();
 cursor=corruptionDistanceDelta(cursor,0,false).cursor;
 for(const d of [0.25,0.5,0.75]){
  const res=corruptionDistanceDelta(cursor,d*METERS_IN_MILE,true);cursor=res.cursor;
  state=advanceCorruption(state,res.deltaMeters,['a'],()=>0.99);
 }
 assert.equal(state.rolledMiles,0);
 state=sanitizeCorruptionState(JSON.parse(JSON.stringify(state)));
 cursor=newCorruptionDistanceCursor();
 cursor=corruptionDistanceDelta(cursor,0.75*METERS_IN_MILE,false).cursor;
 const res=corruptionDistanceDelta(cursor,METERS_IN_MILE,true);
 state=advanceCorruption(state,res.deltaMeters,['a'],()=>0.99);
 assert.equal(state.rolledMiles,1);
 const saved=JSON.stringify(state);
 const replay=sanitizeCorruptionState(JSON.parse(saved));
 assert.deepEqual(advanceCorruption(replay,0,['a'],()=>0),replay);
});
test('Phase 1: paused battle keeps progress, resumes with five-minute warmup, then completes',()=>{
 let s={...newPowerPurification(),phase:'battle',warmupRemaining:0};
 for(let i=0;i<60;i++)s=advancePowerPurification(s,1,live());
 const qualified=s.qualifyingSeconds,remaining=s.remainingSeconds;
 s=advancePowerPurification(s,1,{...live(),connected:false});
 assert.equal(s.phase,'paused');
 s=resumePowerPurification(s);
 assert.equal(s.warmupRemaining,300);
 for(let i=0;i<300;i++)s=advancePowerPurification(s,1,live(100));
 assert.equal(s.phase,'battle');
 assert.equal(s.remainingSeconds,remaining);
 assert.equal(s.qualifyingSeconds,qualified);
 for(let i=0;i<remaining;i++)s=advancePowerPurification(s,1,live());
 assert.equal(s.outcome,'purified');
});
test('Phase 1: 1000 seeded 500-mile trials never select immune species or duplicate mile rolls',()=>{
 let sum=0,min=Infinity,max=-Infinity;
 for(let seed=1;seed<=1000;seed++){
  const run=simulate500(seed);
  sum+=run.events;min=Math.min(min,run.events);max=Math.max(max,run.events);
 }
 const avg=sum/1000;
 // Empirical mean for a 2% roll across 500 miles should be close to 10.
 assert.ok(avg>8.7&&avg<11.3,'unusual corruption rate: '+avg);
 console.log('PHASE1_1000_TRIALS',JSON.stringify({trials:1000,milesPerTrial:500,meanEvents:avg,min,max}));
});
