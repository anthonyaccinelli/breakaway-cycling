import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';
async function load(path){
 const x=await build({entryPoints:[new URL(path,import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(x.outputFiles[0].contents).toString('base64'));
}
test('XP equals qualifying pedaling time, not elapsed ride time',async()=>{
 const {qualifyingActivitySeconds}=await load('../src/pedalkin-active-time.ts');
 const base={mode:'cadence',running:true,cadenceRpm:82};
 assert.equal(qualifyingActivitySeconds(1,true,base),1);
 assert.equal(qualifyingActivitySeconds(30,true,base),1.5,'never retroactively credit suspended tab time');
 assert.equal(qualifyingActivitySeconds(1,false,base),0,'demo or no live source never writes XP');
 assert.equal(qualifyingActivitySeconds(1,true,{...base,running:false}),0,'paused');
 assert.equal(qualifyingActivitySeconds(1,true,{...base,cadenceRpm:0}),0,'stopped');
 assert.equal(qualifyingActivitySeconds(1,true,{mode:'power',running:true,powerWatts:160}),1);
 assert.equal(qualifyingActivitySeconds(1,true,{mode:'power',running:true,powerWatts:160,cadenceRpm:0}),0);
 assert.equal(qualifyingActivitySeconds(1,true,{mode:'speed',running:true,speedMph:12}),1,'wheel-only approximation');
 assert.equal(qualifyingActivitySeconds(1,true,{mode:'none',running:true}),0);
});
test('XP implementation never reads ride elapsed-time differences or persists demo captures',async()=>{
 const src=await readFile(new URL('../src/spokemon-playable.ts',import.meta.url),'utf8');
 assert.match(src,/qualifyingActivitySeconds\(dt,ready\(\),activity\)/);
 assert.doesNotMatch(src,/f\.elapsedSeconds\s*-\s*lastXpElapsed/);
 const preview=src.split('function saveCreature():CaptureResult|undefined{')[1]
  .split('const result=applyFriendshipCapture(collection,species);')[0];
 assert.match(preview,/if\(isPreviewSession\(\)\)/);
 assert.doesNotMatch(preview,/localStorage\.setItem/,'temporary preview captures never persist');
 assert.match(src,/if\(ready\(\)&&moving&&buddy\(\)\)/,'real active-time XP remains gated');
});
test('power-only riders move on fresh watts without inventing sensor speed or indefinite travel',async()=>{
 const {advanceCadenceSensorRide}=await load('../src/spokemon-sensor-progress.ts');
 const base={nowMs:10000,lastSpeedAtMs:0,lastCadenceAtMs:0,lastPowerAtMs:9900,
 speedSensorConnected:false,speedMps:0,cadenceRpm:0,powerWatts:150,
 distanceMeters:20,stepSeconds:1,routeLimitMeters:100};
 const a=advanceCadenceSensorRide(base);
 assert.equal(a.source,'power');assert.equal(a.speedMps,5);assert.equal(a.distanceMeters,25);
 assert.equal(advanceCadenceSensorRide({...base,powerWatts:0}).source,'stopped');
 assert.equal(advanceCadenceSensorRide({...base,lastPowerAtMs:5000}).distanceMeters,20);
 assert.equal(advanceCadenceSensorRide({...base,stepSeconds:0}).distanceMeters,20);
 assert.equal(advanceCadenceSensorRide({...base,stepSeconds:100}).distanceMeters,27.5);
 assert.equal(advanceCadenceSensorRide({...base,distanceMeters:99}).distanceMeters,100);
 const wheel=advanceCadenceSensorRide({...base,lastSpeedAtMs:9900,speedSensorConnected:true,speedMps:0});
 assert.equal(wheel.source,'wheel');assert.equal(wheel.distanceMeters,20,'measured wheel 0 never overridden by power');
});
test('late FTMS ack for other opcode is ignored, correct ack completes command',async()=>{
 const {FtmsController}=await load('../src/ftms-control.ts');
 let controller;
 const writer={writeValueWithResponse:async(bytes)=>{
  queueMicrotask(()=>{
   controller.receive(new DataView(new Uint8Array([0x80,0x11,0x01]).buffer));
   controller.receive(new DataView(new Uint8Array([0x80,bytes[0],0x01]).buffer));
  });
 }};
 controller=new FtmsController(writer,150);
 assert.equal(await controller.requestControl(),true);
 assert.equal(await controller.setPower(180),true);
});
test('FTMS mismatched-only ack times out safely instead of accepting stale response',async()=>{
 const {FtmsController}=await load('../src/ftms-control.ts');
 let controller;
 controller=new FtmsController({writeValueWithResponse:async()=>{
  queueMicrotask(()=>controller.receive(new DataView(new Uint8Array([0x80,0x11,0x01]).buffer)));
 }},15);
 assert.equal(await controller.requestControl(),false);
 assert.match(controller.lastError,/timeout/);
 assert.equal(await controller.setPower(150),false);
});
