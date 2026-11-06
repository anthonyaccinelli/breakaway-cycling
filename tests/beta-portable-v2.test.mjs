import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
async function load(){
 const result=await build({entryPoints:[new URL('../src/portable-save.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'));
}
const legacy={'spokemon-caught-v1':JSON.stringify([{id:'dear',count:1,xp:200}]),
 'spokemon-buddy-v1':'dear','spokemon-input-choice-v1':'heart-rate'};
const extras={'pedalkin-eggs-v1':JSON.stringify([{id:'egg-a',speciesId:'spriglet',name:'Woodland Egg',xp:60,requiredXp:900}]),
 'pedalkin-active-egg-v1':'egg-a','pedalkin-buddy-variant-v1':'golden',
 'pedalkin-heart-rate-zone-v1':JSON.stringify({min:120,max:142}),
 'spindlkin-left-readout-order-v1':JSON.stringify(['power','heartrate','cadence','speed','grade','calories'])};
test('V2 exports full creature, Buddy, egg and device preference progress',async()=>{
 const {SAVE_KEYS,PORTABLE_SAVE_KEYS,exportPortableSave,parsePortableSave}=await load();
 assert.equal(SAVE_KEYS.length,3);
 assert.equal(PORTABLE_SAVE_KEYS.length,10);
 const input={...legacy,...extras};
 const file=exportPortableSave(input,'2026-11-06T19:00:00Z');
 assert.equal(JSON.parse(file).version,2);
 assert.deepEqual(parsePortableSave(file),input);
});
test('legacy V1 remains compatible and does not synthesize missing V2 keys',async()=>{
 const {exportPortableSave,parsePortableSave}=await load();
 assert.equal(JSON.parse(exportPortableSave(legacy)).version,1);
 assert.deepEqual(parsePortableSave(exportPortableSave(legacy)),legacy);
});
test('invalid V2 eggs, variant, HR and layout cannot overwrite collections',async()=>{
 const {parsePortableSave,exportPortableSave}=await load();
 const bad=[
  {'pedalkin-eggs-v1':'broken'},
  {'pedalkin-active-egg-v1':'missing-egg'},
  {'pedalkin-buddy-variant-v1':'counterfeit'},
  {'pedalkin-heart-rate-zone-v1':JSON.stringify({min:140,max:120})},
  {'spindlkin-left-readout-order-v1':JSON.stringify(['power','power','cadence','speed','grade','calories'])},
  {'pedalkin-eggs-v1':JSON.stringify([{id:'bad',speciesId:'spriglet',name:'Woodland Egg',xp:1000,requiredXp:900}])}
 ];
 for(const patch of bad)assert.throws(()=>parsePortableSave(exportPortableSave({...legacy,...extras,...patch})));
});
