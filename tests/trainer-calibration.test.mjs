import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';
const source=(await readFile(new URL('../src/trainer-calibration.ts',import.meta.url),'utf8')).replace("import './trainer-calibration.css';",'');
const js=ts.transpile(source,{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext});
const {supportsSpinDown,parseSpinDownResponse,parseSpinDownStatus,SpinDownSession}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
const view=(...b)=>new DataView(Uint8Array.from(b).buffer);
const stop={kind:'stop',seconds:null},success={kind:'success',seconds:12.5},error={kind:'error',seconds:null};

test('spin-down support is target-setting bit 15; a short packet is unknown, not unsupported',()=>{
 assert.equal(supportsSpinDown(view(0,0,0,0,0,0x80,0,0)),true);
 assert.equal(supportsSpinDown(view(0,0x80,0,0,0,0x7f,0,0)),false);
 assert.equal(supportsSpinDown(view(0,0x80)),null);
});
test('start reply carries the target speed; rejections, junk targets and silence are told apart',()=>{
 assert.deepEqual(parseSpinDownResponse(view(0x80,0x13,1,0x10,0x0e,0x74,0x0e)),{ok:true,result:1,targetKmh:37});
 assert.deepEqual(parseSpinDownResponse(view(0x80,0x13,1)),{ok:true,result:1,targetKmh:null});
 assert.equal(parseSpinDownResponse(view(0x80,0x13,1,0,0,0xff,0xff)).targetKmh,null);
 assert.deepEqual(parseSpinDownResponse(view(0x80,0x13,2)),{ok:false,result:2,targetKmh:null});
 assert.equal(parseSpinDownResponse(view(0x80,0x11,1)).ok,false);
 assert.equal(parseSpinDownResponse(null).result,null);
});
test('status decodes stop, success and error, with Kinetic’s optional milliseconds',()=>{
 assert.deepEqual(parseSpinDownStatus(view(0x14,4)),stop);
 assert.deepEqual(parseSpinDownStatus(view(0x14,2,0xd4,0x30)),success);
 assert.deepEqual(parseSpinDownStatus(view(0x14,3)),error);
 assert.equal(parseSpinDownStatus(view(0x12,4)),null);
 assert.equal(parseSpinDownStatus(view(0x14,9)),null);
});
test('a normal run: speed up, stop on the trainer’s cue, coast, success',()=>{
 const s=new SpinDownSession(37,0);
 s.speed(30,1000);assert.equal(s.phase,'speedup');
 s.status(stop,2000);assert.equal(s.phase,'coast');
 for(let i=0;i<30;i++)s.speed(37-i,3000+i*500);
 s.status(success,18000);
 assert.equal(s.phase,'done');assert.equal(s.seconds,12.5);assert.equal(s.pedaledWhileCoasting,false);
});
test('trainers that never say stop: holding the target speed is enough, a blip is not',()=>{
 const s=new SpinDownSession(37,0);
 s.speed(38,1000);s.speed(35,1500);s.speed(38,2000);s.speed(38,2900);assert.equal(s.phase,'speedup');
 s.speed(38,3000);assert.equal(s.phase,'coast');
});
test('pedaling during the coast is noticed; the last push over the target is not',()=>{
 const s=new SpinDownSession(37,0);s.speed(36,0);s.status(stop,100);
 s.speed(39,200);s.speed(41,300);assert.equal(s.pedaledWhileCoasting,false);
 s.speed(30,2000);s.speed(34,3000);assert.equal(s.pedaledWhileCoasting,true);
});
test('a stop with no report is a failure, never a success',()=>{
 const s=new SpinDownSession(37,0);s.speed(37,0);s.status(stop,0);
 s.speed(0,10000);s.tick(10000);s.tick(24000);assert.equal(s.phase,'coast');
 s.tick(25500);assert.equal(s.failure,'no-result');
 s.status(success,26000);assert.equal(s.phase,'failed');
});
test('errors, never reaching speed and lost connections end the run',()=>{
 const a=new SpinDownSession(37,0);a.status(error,1);assert.equal(a.failure,'trainer-error');
 const b=new SpinDownSession(37,0);b.tick(180001);assert.equal(b.failure,'too-slow');
 const c=new SpinDownSession(null,0);assert.equal(c.goalKmh,37);c.fail('disconnected');assert.equal(c.failure,'disconnected');
});
