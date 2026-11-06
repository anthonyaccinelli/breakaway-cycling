import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {transformSync} from 'esbuild';
const source=readFileSync(new URL('../src/pedalkin-corruption.ts',import.meta.url),'utf8');
const esm=transformSync(source,{loader:'ts',format:'esm',target:'es2022'}).code;
const {advanceCorruption,clearCorruption,corruptionEligibleIds,freshCorruptionState,METERS_IN_MILE,sanitizeCorruptionState}=await import('data:text/javascript;base64,'+Buffer.from(esm).toString('base64'));
const battleSource=readFileSync(new URL('../src/pedalkin-power-purification.ts',import.meta.url),'utf8');
const battleJs=transformSync(battleSource,{loader:'ts',format:'esm',target:'es2022'}).code;
const {newPowerPurification,advancePowerPurification}=await import('data:text/javascript;base64,'+Buffer.from(battleJs).toString('base64'));
const seeded=(seed)=>()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
test('500 virtual miles with 24 owned species: corrupted species drawn only from unpurified pool',()=>{
 const rng=seeded(5002026);
 const collection=Array.from({length:24},(_,i)=>({id:'species-'+i,purified:false}));
 let state=freshCorruptionState(),events=0,purified=0,restored=0;
 const selected=[];
 // Ten 50-mile rides at 15 virtual mph, including ten-minute active warmup.
 // Every actual event is run through the same 180-second power battle engine.
 for(let ride=0;ride<10;ride++){
  let activeSeconds=0;
  for(let mile=0;mile<50;mile++){
   activeSeconds+=240;
   const eligible=corruptionEligibleIds(collection);
   state=advanceCorruption(state,METERS_IN_MILE,eligible,rng);
   if(state.pendingSpeciesId&&activeSeconds>=600){
    const creature=collection.find(c=>c.id===state.pendingSpeciesId);
    assert.ok(creature&&!creature.purified,'only currently eligible species can be corrupted');
    selected.push(creature.id);
    events++;
    // Seed chooses a plausible measured power trace, not the battle result.
    // 350 W (125% FTP) passes; 180 W fails a 322 W (115% FTP) target.
    const measuredWatts=rng()<0.65?350:180;
    let battle={...newPowerPurification(),phase:'battle',warmupRemaining:0};
    for(let second=0;second<180;second++)battle=advancePowerPurification(battle,1,{
     running:true,connected:true,powerWatts:measuredWatts,ftpWatts:280
    });
    assert.equal(battle.phase,'completed');
    if(battle.outcome==='purified'){creature.purified=true;purified++;}else restored++;
    state=clearCorruption(state);
   }
  }
 }
 assert.equal(state.rolledMiles,500);
 assert.equal(Math.round(state.cumulativeMeters/METERS_IN_MILE),500);
 assert.equal(events,purified+restored);
 assert.equal(state.totalCorruptions,events);
 assert.equal(collection.filter(c=>c.purified).length,purified);
 assert.equal(events,13,'the seeded 500-mile run is reproducible');
 assert.equal(purified,9);
 assert.equal(restored,4);
 assert.ok(events<=24+restored);
 console.log('500-MILE CORRUPTION REPORT',JSON.stringify({miles:500,rides:10,startingSpecies:24,corruptions:events,purified,restored,stillEligible:24-purified,selected}));
});
test('partial virtual miles persist across rides; no reroll on refresh',()=>{
 const rng=()=>0;
 let state=freshCorruptionState();
 state=advanceCorruption(state,METERS_IN_MILE*0.4,['a'],rng);
 assert.equal(state.rolledMiles,0);
 state=sanitizeCorruptionState(JSON.parse(JSON.stringify(state)));
 state=advanceCorruption(state,METERS_IN_MILE*0.6,['a'],rng);
 assert.equal(state.rolledMiles,1);
 assert.equal(state.pendingSpeciesId,'a');
 const rolls=state.totalCorruptions;
 state=advanceCorruption(state,0,['a'],rng);
 assert.equal(state.totalCorruptions,rolls);
});
test('permanently purified species are removed from RNG',()=>{
 const pool=corruptionEligibleIds([{id:'a',purified:true},{id:'b',purified:false}]);
 let state=advanceCorruption(freshCorruptionState(),METERS_IN_MILE,pool,()=>0);
 assert.equal(state.pendingSpeciesId,'b');
 assert.deepEqual(pool,['b']);
});
test('pending corruption blocks new natural corruption and preserves species',()=>{
 let state=advanceCorruption(freshCorruptionState(),METERS_IN_MILE,['a'],()=>0);
 state=advanceCorruption(state,METERS_IN_MILE*100,['a','b'],()=>0);
 assert.equal(state.totalCorruptions,1);
 assert.equal(state.pendingSpeciesId,'a');
 assert.equal(state.rolledMiles,101);
});
test('full immunity stops corruption rolls permanently',()=>{
 const rng=()=>0;
 const state=advanceCorruption(freshCorruptionState(),METERS_IN_MILE*500,[],rng);
 assert.equal(state.totalCorruptions,0);
 assert.equal(state.pendingSpeciesId,null);
});
