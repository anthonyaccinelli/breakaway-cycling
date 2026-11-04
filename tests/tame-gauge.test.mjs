import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
async function load(path){
 const x=await build({entryPoints:[new URL(path,import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(x.outputFiles[0].contents).toString('base64'));
}
test('rolling power average reduces spikes without changing the raw sensor',async()=>{
 const {EffortWindow}=await load('../src/pedalkin-effort-window.ts');
 const w=new EffortWindow();
 for(let i=0;i<10;i++)w.push('power',160,i*250,.25);
 const spike=w.push('power',310,2500,.25);
 assert.ok(spike>160&&spike<190, 'brief spike should not jump the gauge to raw power');
 for(let i=11;i<25;i++)w.push('power',310,i*250,.25);
 assert.ok(w.value()>285,'sustained effort must eventually catch up');
 w.reset();assert.equal(w.value(),0);
 assert.equal(w.push('power',120,8000,.25),120);
 assert.equal(w.push('cadence',82,8250,.25),82,'source changes do not mix watts and RPM');
});
test('cadence feedback responds within a half-second window',async()=>{
 const {EffortWindow}=await load('../src/pedalkin-effort-window.ts');
 const w=new EffortWindow();
 for(let i=0;i<8;i++)w.push('cadence',80,i*250,.25);
 const first=w.push('cadence',100,2000,.25);
 assert.ok(first>=90,'new cadence should dominate rapidly');
 const second=w.push('cadence',100,2250,.25);
 assert.ok(second>=99,'cadence target should settle after about 0.5 s');
});
test('2-second power window does not retain readings older than its horizon',async()=>{
 const {EffortWindow}=await load('../src/pedalkin-effort-window.ts');
 const w=new EffortWindow();
 for(let i=0;i<12;i++)w.push('power',150,i*250,.25);
 for(let i=12;i<24;i++)w.push('power',200,i*250,.25);
 assert.ok(w.value()>190&&w.value()<=200,'older power should fall out of the 2 s average');
});
test('curious changes displayed bounds immediately and grants time to adjust',async()=>{
 const {initialTemperamentAttempt,evaluateTemperament}=await load('../src/spokemon-temperament.ts');
 let state=initialTemperamentAttempt(),result;
 for(let i=0;i<5;i++){result=evaluateTemperament('curious',250,146,true,1,state);state=result.next;}
 assert.equal(state.phase,'brisk');
 assert.ok(result.targetMin>160,'display next phase, not previous easy target');
 assert.ok(state.transitionSeconds>=1.9);
 const grace=evaluateTemperament('curious',250,146,true,.5,state);
 assert.equal(grace.next.heldSeconds,0);
 assert.equal(grace.next.offTargetSeconds,0,'changing targets should not punish immediately');
 assert.match(grace.feedback,/ADJUST/);
 const next=evaluateTemperament('curious',250,182,true,1,grace.next);
 assert.equal(next.matched,true);
 assert.equal(next.next.phase,'brisk');
});
test('all temperaments always produce ordered finite ranges',async()=>{
 const {initialTemperamentAttempt,evaluateTemperament}=await load('../src/spokemon-temperament.ts');
 for(const kind of ['gentle','shy','stubborn','curious','playful']){
  const result=evaluateTemperament(kind,250,170,true,.25,initialTemperamentAttempt());
  assert.ok(Number.isFinite(result.targetMin)&&result.targetMin<result.targetMax);
 }
});
