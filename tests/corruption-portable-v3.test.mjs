import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
async function load(){
 const compiled=await build({entryPoints:[new URL('../src/portable-save.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(compiled.outputFiles[0].contents).toString('base64'));
}
const collection=JSON.stringify([{id:'dear',name:'Dear',count:1,purified:false,xp:560}]);
const base={
 'spokemon-caught-v1':collection,'spokemon-buddy-v1':'dear',
 'spokemon-input-choice-v1':'power',
 'pedalkin-eggs-v1':'[]','pedalkin-active-egg-v1':null,
 'pedalkin-buddy-variant-v1':'standard',
 'pedalkin-heart-rate-zone-v1':JSON.stringify({min:120,max:145}),
 'spindlkin-left-readout-order-v1':JSON.stringify(['power','heartrate','cadence','speed','grade','calories'])
};
const corruption=JSON.stringify({cumulativeMeters:8000,rolledMiles:4,pendingSpeciesId:'dear',totalCorruptions:1});
const recovery=JSON.stringify({version:1,speciesId:'dear',battle:{
 phase:'paused',warmupRemaining:0,remainingSeconds:120,qualifyingSeconds:45,outcome:null
}});
test('Corruption-aware portable V3 round-trips lottery and interrupted purification',async()=>{
 const {exportPortableSave,parsePortableSave,PORTABLE_SAVE_KEYS}=await load();
 assert.equal(PORTABLE_SAVE_KEYS.length,10);
 const values={...base,'pedalkin-corruption-v1':corruption,'pedalkin-purification-recovery-v1':recovery};
 const document=exportPortableSave(values);
 assert.equal(JSON.parse(document).version,3);
 assert.deepEqual(parsePortableSave(document),values);
});
test('Legacy V2 import cannot replace or erase V3 corruption state',async()=>{
 const {exportPortableSave,parsePortableSave}=await load();
 const raw=exportPortableSave(base);
 assert.equal(JSON.parse(raw).version,2);
 const parsed=parsePortableSave(raw);
 assert.equal(parsed['pedalkin-corruption-v1'],undefined);
 assert.equal(parsed['pedalkin-purification-recovery-v1'],undefined);
});
test('V3 rejects fake purification and forged recovery of permanently immune species',async()=>{
 const {exportPortableSave,parsePortableSave}=await load();
 const good={...base,'pedalkin-corruption-v1':corruption,'pedalkin-purification-recovery-v1':recovery};
 const malformed=[
  {...good,'pedalkin-corruption-v1':'broken'},
  {...good,'pedalkin-purification-recovery-v1':JSON.stringify({version:1,speciesId:'missing',battle:JSON.parse(recovery).battle})},
  {...good,'pedalkin-corruption-v1':JSON.stringify({cumulativeMeters:8000,rolledMiles:4,pendingSpeciesId:'missing',totalCorruptions:1})},
  {...good,'spokemon-caught-v1':JSON.stringify([{id:'dear',count:1,purified:true}])}
 ];
 for(const value of malformed)assert.throws(()=>parsePortableSave(exportPortableSave(value)));
});
