import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {readFile} from 'node:fs/promises';
async function load(file){
 const result=await build({entryPoints:[new URL('../src/'+file+'.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'));
}
test('15 qualifying minutes builds 100% Harmony, five qualifying minutes ends rainbow',async()=>{
 const h=await load('pedalkin-harmony');
 let state=h.freshHarmony();
 for(let i=0;i<900;i++)state=h.advanceHarmony(state,1,true);
 assert.equal(state.phase,'bonus');
 assert.equal(h.harmonyPercent(state),100);
 state=h.advanceHarmony(state,300,false);
 assert.equal(state.phase,'bonus','pause/out-of-zone must not burn reward');
 for(let i=0;i<299;i++)state=h.advanceHarmony(state,1,true);
 assert.equal(state.phase,'bonus');
 state=h.advanceHarmony(state,1,true);
 assert.deepEqual(state,h.freshHarmony());
});
test('mixed qualifying time pauses progress, does not reward idle, and ignores large steps',async()=>{
 const h=await load('pedalkin-harmony');
 let s=h.freshHarmony();
 s=h.advanceHarmony(s,45,true);assert.equal(s.buildSeconds,1.5);
 s=h.advanceHarmony(s,100,false);assert.equal(s.buildSeconds,1.5);
 s=h.advanceHarmony(s,NaN,true);assert.equal(s.buildSeconds,1.5);
});
test('heart rate takes priority; power/cadence/speed are fallback proxies',async()=>{
 const h=await load('pedalkin-harmony');
 const s={moving:true,heartRateBpm:132,heartRateAvailable:true,zoneMin:120,zoneMax:140,powerWatts:200,powerAvailable:true,ftpWatts:300,cadenceRpm:82,cadenceAvailable:true};
 assert.equal(h.isAerobicHarmonyEffort(s),true);
 assert.equal(h.isAerobicHarmonyEffort({...s,heartRateBpm:165}),false);
 assert.equal(h.isAerobicHarmonyEffort({...s,moving:false}),false);
 assert.equal(h.isAerobicHarmonyEffort({...s,heartRateAvailable:false,powerWatts:180}),true);
 assert.equal(h.isAerobicHarmonyEffort({...s,heartRateAvailable:false,powerWatts:270}),false);
 assert.equal(h.isAerobicHarmonyEffort({...s,heartRateAvailable:false,powerAvailable:false}),true);
 assert.equal(h.isAerobicHarmonyEffort({...s,heartRateAvailable:false,powerAvailable:false,cadenceAvailable:false,speedAvailable:false}),false);
});
test('100% Harmony rarity chances are exactly 49/35/15/1 across 100000 deterministic rolls',async()=>{
 const h=await load('pedalkin-harmony');
 const {PINE_FOREST_WILD}=await load('pedalkin-creatures');
 const got={common:0,uncommon:0,rare:0,mystic:0};
 for(let i=0;i<100000;i++){
  let calls=0;
  const c=h.chooseFullHarmonyCreature(PINE_FOREST_WILD,()=>++calls===1?(i+.5)/100000:.5);
  got[c.rarity]++;
  assert.ok(c.weight>0);
 }
 assert.deepEqual(got,{common:49000,uncommon:35000,rare:15000,mystic:1000});
});
test('real gameplay chooses boosted rarity only during bonus, while demo cannot accumulate Harmony',async()=>{
 const s=await readFile(new URL('../src/spokemon-playable.ts',import.meta.url),'utf8');
 assert.match(s,/harmony\.phase==='bonus'[\s\S]*chooseFullHarmonyCreature\(biomeWild\(encounterBiome\)\)/);
 assert.match(s,/advanceHarmony\(harmony,dt,ready\(\)&&isAerobicHarmonyEffort/);
 assert.match(s,/const resetRideCaptures=\(\)=>\{rideCaptures\.clear\(\);harmony=freshHarmony\(\)/);
 const ui=await readFile(new URL('../src/pedalkin-ride.ts',import.meta.url),'utf8');
 assert.match(ui,/window\.addEventListener\('pedalkin:harmony'/);
});
