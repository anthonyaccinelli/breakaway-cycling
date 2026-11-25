import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {readFile} from 'node:fs/promises';
async function moduleFor(name){
 const built=await build({entryPoints:[new URL('../src/'+name+'.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(built.outputFiles[0].contents).toString('base64'));
}
test('Adaptive ride-length pacing spaces out longer routes',async()=>{
 const c=await moduleFor('encounter-balance');
 const spacing=(miles)=>c.nextAdaptiveEncounterDistance(0,miles*1609.344,false,()=>.5);
 assert.ok(spacing(5)<spacing(20));
 assert.ok(spacing(20)<spacing(40));
 assert.ok(spacing(20)>2500);
 assert.ok(spacing(40)>3000);
});
test('Special color variants are deterministic and accumulate only with successful award',async()=>{
 const c=await moduleFor('pedalkin-variants');
 // 1% gold odds (owner set Nov 25, 2026; was 5%).
 assert.equal(c.SPECIAL_COLOR_CHANCE,.01);
 assert.equal(c.rollSpecialColor(()=>.0099),true);
 assert.equal(c.rollSpecialColor(()=>.01),false);
 assert.equal(c.rollSpecialColor(()=>.049),false);
 const entry={variantCount:1};
 c.awardSpecialColor(entry,false);assert.equal(entry.variantCount,1);
 c.awardSpecialColor(entry,true);assert.equal(entry.variantCount,2);
});
test('Ten egg-exclusive species across four incubation tiers',async()=>{
 const e=await moduleFor('pedalkin-eggs');
 assert.equal(e.EGG_EXCLUSIVE_IDS.size,10);
 assert.deepEqual(Object.values(e.EGG_TIERS).map(t=>t.species.length),[4,3,2,1]);
 assert.equal(e.discoverEgg(()=>.5),null);
 const sequence=[.01,.01,.01];const egg=e.discoverEgg(()=>sequence.shift()??.01,'test-egg');
 assert.equal(egg.name,'Woodland Egg');assert.equal(egg.requiredXp,900);
 const list=await readFile(new URL('../src/pedalkin-creatures.ts',import.meta.url),'utf8');
 for(const id of e.EGG_EXCLUSIVE_IDS){
  assert.ok(e.previewHatchSpeciesId(id),'future egg-only ID has a temporary illustrated hatch destination');
  assert.doesNotMatch(list,new RegExp("id:'"+id+"'[^\\n]*weight:0"),'no artless hatchling enters playable roster');
 }
});
test('Recovered TCX reproduces saved real trackpoints and riding metrics',async()=>{
 const r=await moduleFor('pedalkin-live-checkpoint');
 const checkpoint={version:1,savedAt:2000,elapsed:60,distance:450,route:{terrain:'rolling',seed:42,totalMeters:1000,samples:[1,2]},endless:false,points:[{t:1000,distance:100,cadence:80,power:170,hr:120},{t:2000,distance:450,cadence:82,power:185,hr:123}]};
 const xml=r.recoveredTcx(checkpoint);
 assert.equal((xml.match(/<Trackpoint>/g)||[]).length,2);
 assert.match(xml,/<Watts>185<\/Watts>/);
 assert.match(xml,/<DistanceMeters>450.00<\/DistanceMeters>/);
 assert.throws(()=>r.recoveredTcx({...checkpoint,points:[]}),/No valid/);
});
