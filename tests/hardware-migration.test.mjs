import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';

async function load(path){
 const result=await build({entryPoints:[new URL(path,import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'));
}
test('SIM packet clamps extreme grades, uses signed hundredths and preserves rolling resistance',async()=>{
 const {simulationPacket,targetPowerPacket,slewGradient}=await load('../src/ftms-control.ts');
 assert.deepEqual(Array.from(simulationPacket(25)),[17,0,0,176,4,40,51]);
 assert.equal(new DataView(simulationPacket(-4).buffer).getInt16(3,true),-400);
 assert.deepEqual(Array.from(targetPowerPacket(250)),[5,250,0]);
 assert.deepEqual(Array.from(targetPowerPacket(9999)),[5,232,3]);
 assert.equal(slewGradient(0,10,.5),1);
});
test('FTMS waits for trainer opcode acknowledgements, not just successful GATT writes',async()=>{
 const {FtmsController}=await load('../src/ftms-control.ts');
 const writes=[];
 let ctrl;
 const writer={writeValueWithResponse:async data=>{
  writes.push(Array.from(data));
  queueMicrotask(()=>ctrl.receive(new DataView(new Uint8Array([0x80,data[0],0x01]).buffer)));
 }};
 ctrl=new FtmsController(writer,300);
 assert.equal(await ctrl.requestControl(),true);
 assert.equal(await ctrl.setSimulation(4),true);
 assert.equal(await ctrl.setPower(200),true);
 assert.deepEqual(writes.map(x=>x[0]),[0,17,5]);
 ctrl.disconnect();
 assert.equal(await ctrl.setPower(250),false);
 assert.equal(writes.length,3);
});
test('FTMS denial and timeout disable unsafe writes until new pairing',async()=>{
 const {FtmsController}=await load('../src/ftms-control.ts');
 let denied,called=0;
 denied=new FtmsController({writeValueWithResponse:async data=>{
  called++;queueMicrotask(()=>denied.receive(new DataView(new Uint8Array([0x80,data[0],0x05]).buffer)));
 }},100);
 assert.equal(await denied.requestControl(),false);
 assert.equal(await denied.setPower(200),false);
 assert.equal(called,1);
 const timeout=new FtmsController({writeValueWithResponse:async()=>{}},12);
 assert.equal(await timeout.requestControl(),false);
 assert.match(timeout.lastError,/timeout/);
});
test('Zwift Click V1 decoder only shifts on press edges',async()=>{
 const {decodeClickState,pressedGearChanges}=await load('../src/zwift-click.ts');
 const idle={plus:false,minus:false};
 const down=decodeClickState(new Uint8Array([0x37,0x08,1,0x10,0]));
 const up=decodeClickState(new Uint8Array([0x37,0x08,0,0x10,1]));
 assert.deepEqual(down,{plus:false,minus:true});
 assert.deepEqual(up,{plus:true,minus:false});
 assert.deepEqual(pressedGearChanges(idle,up),{up:true,down:false});
 assert.deepEqual(pressedGearChanges(up,up),{up:false,down:false});
 assert.deepEqual(pressedGearChanges(idle,down),{up:false,down:true});
 assert.equal(decodeClickState(new Uint8Array([0x20,0x08,0,0x10,1])),null);
});
test('legacy Spokemon portable saves retain creature XP, buddy and input mode',async()=>{
 const {SAVE_KEYS,exportPortableSave,parsePortableSave}=await load('../src/portable-save.ts');
 const values={
  'spokemon-caught-v1':JSON.stringify([{id:'dear',name:'Dear',count:2,xp:450,capturedAt:'2026-11-01'}]),
  'spokemon-buddy-v1':'dear','spokemon-input-choice-v1':'cadence'
 };
 assert.equal(SAVE_KEYS.length,3);
 assert.deepEqual(parsePortableSave(exportPortableSave(values)),values);
 assert.deepEqual(parsePortableSave(JSON.stringify({format:'spokemon-portable-save',version:1,data:values})),values);
 for(const malformed of [
  {format:'spokemon-portable-save',version:2,data:values},
  {format:'spokemon-portable-save',version:1,data:{...values,'spokemon-caught-v1':'not JSON'}},
  {format:'spokemon-portable-save',version:1,data:{...values,'spokemon-input-choice-v1':'unsafe'}},
  {format:'spokemon-portable-save',version:1,data:{'spokemon-caught-v1':'[]'}}
 ])assert.throws(()=>parsePortableSave(JSON.stringify(malformed)));
});
test('virtual shifting uses actual cadence and changes target with gear and gradient',async()=>{
 const {virtualGearTarget}=await load('../src/virtual-drivetrain.ts');
 const args={massKg:105,gradePercent:2,crr:.004};
 assert.ok(virtualGearTarget(15,85,args).watts>virtualGearTarget(6,85,args).watts);
 assert.ok(virtualGearTarget(6,85,args).watts>virtualGearTarget(6,85,{...args,gradePercent:0}).watts);
});
