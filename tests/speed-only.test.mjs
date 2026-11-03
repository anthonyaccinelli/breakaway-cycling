import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
async function load(path){
 const x=await build({entryPoints:[new URL(path,import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(x.outputFiles[0].contents).toString('base64'));
}
test('auto-detect selects power then cadence then wheel speed, never fabricates watts',async()=>{
 const {resolveSpokemonInput}=await load('../src/spokemon-input-mode.ts');
 assert.equal(resolveSpokemonInput('auto',true,true,true),'power');
 assert.equal(resolveSpokemonInput('auto',false,true,true),'cadence');
 assert.equal(resolveSpokemonInput('auto',false,false,true),'speed');
 assert.equal(resolveSpokemonInput('speed',false,true,true),'speed');
 assert.equal(resolveSpokemonInput('speed',true,true,false),'none');
 assert.equal(resolveSpokemonInput('cadence',false,false,true),'none');
 assert.equal(resolveSpokemonInput('auto',false,false,false),'none');
 assert.equal(resolveSpokemonInput('speed',false,false,false,true),'speed');
});
test('speed-only wheel sensor advances at measured distance and stops on zero or stale speed',async()=>{
 const {advanceCadenceSensorRide}=await load('../src/spokemon-sensor-progress.ts');
 const state={nowMs:10000,lastSpeedAtMs:9900,lastCadenceAtMs:0,speedSensorConnected:true,speedMps:4.2,cadenceRpm:0,distanceMeters:120,stepSeconds:1,routeLimitMeters:2000};
 const ride=advanceCadenceSensorRide(state);
 assert.equal(ride.source,'wheel');assert.ok(Math.abs(ride.distanceMeters-124.2)<1e-8);
 const stationary=advanceCadenceSensorRide({...state,speedMps:0});
 assert.equal(stationary.source,'wheel');assert.equal(stationary.distanceMeters,120);
 const stale=advanceCadenceSensorRide({...state,lastSpeedAtMs:4000});
 assert.equal(stale.source,'stopped');assert.equal(stale.distanceMeters,120);
 const mixed=advanceCadenceSensorRide({...state,lastCadenceAtMs:9900,cadenceRpm:90});
 assert.equal(mixed.source,'wheel');assert.equal(mixed.speedMps,4.2);
});
test('actual CSC wheel counter changes derive speed without cadence or power',async()=>{
 const {parseCscMeasurement}=await load('../src/spokemon-csc.ts');
 const packet=(revs,ticks)=>{const bytes=new Uint8Array(7),v=new DataView(bytes.buffer);v.setUint8(0,1);v.setUint32(1,revs,true);v.setUint16(5,ticks,true);return v;};
 const first=parseCscMeasurement(packet(500,1000),{},2105);
 const second=parseCscMeasurement(packet(502,2024),first.state,2105);
 const calibrated=parseCscMeasurement(packet(504,3048),second.state,2200);
 assert.equal(first.wheelPresent,true);assert.equal(first.crankPresent,false);
 assert.equal(first.speedMps,null);
 assert.ok(Math.abs(second.speedMps-4.21)<1e-6);
 assert.ok(Math.abs(calibrated.speedMps-4.4)<1e-6);
 assert.equal(second.cadenceRpm,null);
});
test('speed personalities require different personalized MPH target zones and honor patience',async()=>{
 const {evaluateSpeedTemperament,initialTemperamentAttempt}=await load('../src/spokemon-temperament.ts');
 const a=evaluateSpeedTemperament('gentle',12,10,true,1,initialTemperamentAttempt());
 const b=evaluateSpeedTemperament('stubborn',12,10,true,1,initialTemperamentAttempt());
 assert.notEqual(a.targetMin,b.targetMin);
 assert.equal(a.matched,true);assert.ok(a.trustGain>0);
 assert.equal(b.matched,false);assert.equal(b.trustGain,0);
 const stopped=evaluateSpeedTemperament('gentle',12,0,false,1,a.next);
 assert.equal(stopped.trustGain,0);
 assert.match(stopped.feedback,/KEEP PEDALING/);
});
test('v1 portable save accepts speed preference and still reads legacy cadence choices',async()=>{
 const {parsePortableSave,exportPortableSave}=await load('../src/portable-save.ts');
 const data={'spokemon-caught-v1':'[]','spokemon-buddy-v1':null,'spokemon-input-choice-v1':'speed'};
 assert.deepEqual(parsePortableSave(exportPortableSave(data)),data);
 const legacy={...data,'spokemon-input-choice-v1':'cadence'};
 assert.deepEqual(parsePortableSave(exportPortableSave(legacy)),legacy);
});
