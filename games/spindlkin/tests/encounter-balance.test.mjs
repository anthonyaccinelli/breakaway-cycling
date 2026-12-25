import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {readFile} from 'node:fs/promises';
async function balance(){
 const result=await build({entryPoints:[new URL('../src/encounter-balance.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'));
}
test('Experiment C schedules natural encounters with 40% reduced per-distance frequency',async()=>{
 const c=await balance();
 assert.equal(c.ENCOUNTER_DISTANCE_MULTIPLIER,5/3);
 assert.ok(Math.abs(c.FIRST_ENCOUNTER_METERS-350*5/3)<1e-5);
 for(const [random,meters] of [[0,650],[0.5,1125],[1,1600]]){
  assert.ok(Math.abs(c.nextEncounterDistance(1200,()=>random)-1200-meters*5/3)<1e-5);
 }
});
test('encounters are blocked at -3.0% grade and steeper, including unknown gradients',async()=>{
 const c=await balance();
 assert.equal(c.MIN_SAFE_ENCOUNTER_GRADE_PERCENT,-3);
 assert.equal(c.isEncounterGradeSafe(-3.01),false);
 assert.equal(c.isEncounterGradeSafe(-3),false);
 assert.equal(c.isEncounterGradeSafe(-2.99),true);
 assert.equal(c.isEncounterGradeSafe(0),true);
 assert.equal(c.isEncounterGradeSafe(Number.NaN),false);
});
test('Experiment C extends target capture time and patience without relaxing 100% trust capture',async()=>{
 const c=await balance();
 assert.equal(c.TRUST_GAIN_MULTIPLIER,0.5);
 assert.equal(c.ENCOUNTER_PATIENCE_SECONDS,90);
 assert.equal(c.adjustTrustGain(4.7),2.35);
 const src=await readFile(new URL('../src/spokemon-playable.ts',import.meta.url),'utf8');
 assert.match(src,/nextTimedEncounterSecond\(exploreSeconds\)/);
 assert.match(src,/exploreSeconds>=encounterCooldown\)encounter\(\)/);
 assert.match(src,/adjustTrustGain\(challenge\.trustGain\)/);
 assert.match(src,/patience\/ENCOUNTER_PATIENCE_SECONDS/);
 assert.match(src,/if\(trust>=100\)[\s\S]*?resolve\(true\)/);
});

test('Nov 25: natural encounters follow time ridden at 1.5x, one every 5 minutes on average',async()=>{
 const c=await balance();
 assert.equal(c.ENCOUNTER_FREQUENCY_MULTIPLIER,1.5);
 assert.equal(c.ENCOUNTER_SPACING_SECONDS,300);
 assert.equal(c.FIRST_ENCOUNTER_SECONDS,75);
 assert.equal(c.nextTimedEncounterSecond(600,()=>0),600+240);
 assert.equal(c.nextTimedEncounterSecond(600,()=>.5),600+300);
 assert.equal(c.nextTimedEncounterSecond(600,()=>1),600+360);
 // An hour of riding at any speed: about 12 encounters (was ~2 on a slow climb).
 let t=c.FIRST_ENCOUNTER_SECONDS,n=0;while(t<=3600){n++;t=c.nextTimedEncounterSecond(t,()=>.5);}
 assert.equal(n,12);
});
