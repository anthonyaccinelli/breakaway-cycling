import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {readFile} from 'node:fs/promises';
async function load(name){
 const output=await build({entryPoints:[new URL('../src/'+name+'.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(output.outputFiles[0].contents).toString('base64'));
}
test('explicit HR choice works with trainer power present, and Auto still chooses power',async()=>{
 const {resolveSpokemonInput}=await load('spokemon-input-mode');
 assert.equal(resolveSpokemonInput('heart-rate',true,true,true,false,true),'heart-rate');
 assert.equal(resolveSpokemonInput('auto',true,true,true,false,true),'power');
 assert.equal(resolveSpokemonInput('heart-rate',true,true,true,false,false),'none');
 assert.equal(resolveSpokemonInput('heart-rate',false,false,false,false,true),'heart-rate');
 assert.equal(resolveSpokemonInput('heart-rate',false,false,false,true,false),'heart-rate');
});
test('HR targets must be valid, editable personal ranges',async()=>{
 const {validHeartRateZone}=await load('pedalkin-heart-rate-mode');
 assert.equal(validHeartRateZone(122,142),true);
 for(const [a,b] of [[140,140],[165,140],[20,140],[100,260],[100.2,140],[100,104]])
  assert.equal(validHeartRateZone(a,b),false,JSON.stringify([a,b]));
});
test('HR taming needs pedaling, has non-punitive lag handling and no surges',async()=>{
 const {evaluateHeartRateTemperament}=await load('pedalkin-heart-rate-mode');
 const {initialTemperamentAttempt}=await load('spokemon-temperament');
 const attempt=initialTemperamentAttempt(),zone={min:125,max:145};
 const low=evaluateHeartRateTemperament(zone,110,true,1,attempt);
 assert.equal(low.trustGain,0);
 assert.equal(low.feedback,'SETTLE INTO YOUR TARGET HEART RATE');
 const high=evaluateHeartRateTemperament(zone,160,true,1,attempt);
 assert.equal(high.trustGain,0);
 assert.match(high.feedback,/EASE OFF/);
 const stopped=evaluateHeartRateTemperament(zone,135,false,1,attempt);
 assert.equal(stopped.trustGain,0);
 const inZone=evaluateHeartRateTemperament(zone,135,true,1,attempt);
 assert.ok(inZone.trustGain>0);
 for(const bpm of [122,125,145,148])
  assert.equal(evaluateHeartRateTemperament(zone,bpm,true,1,attempt).matched,true);
 assert.equal(inZone.next.phase,'easy');
});
test('heart rate alone never produces pedaling XP or Trust motion',async()=>{
 const {isQualifyingActivity}=await load('pedalkin-active-time');
 const base={mode:'heart-rate',running:true};
 assert.equal(isQualifyingActivity(base),false);
 assert.equal(isQualifyingActivity({...base,heartRateBpm:140}),false);
 assert.equal(isQualifyingActivity({...base,powerWatts:160}),true);
 assert.equal(isQualifyingActivity({...base,cadenceRpm:80}),true);
 assert.equal(isQualifyingActivity({...base,speedMph:9}),true);
 assert.equal(isQualifyingActivity({...base,cadenceRpm:0,powerWatts:160}),false);
 assert.equal(isQualifyingActivity({...base,running:false,cadenceRpm:80}),false);
});
test('live HR packets are timestamped and stale heart-rate data is excluded',async()=>{
 const native=await readFile(new URL('../src/standalone.ts',import.meta.url),'utf8');
 assert.match(native,/heartRateAvailable:lastHeartRateAt>0&&wall-lastHeartRateAt<4500&&heartRate!==null/);
 assert.match(native,/lastHeartRateAt=Date\.now\(\)/);
 const scene=await readFile(new URL('../src/spokemon-playable.ts',import.meta.url),'utf8');
 assert.match(scene,/evaluateHeartRateTemperament\(loadHeartRateZone\(\),filteredEffort,moving/);
 assert.match(scene,/mode!=='heart-rate'&&\(temperamentAttempt\.transitionSeconds/);
});
