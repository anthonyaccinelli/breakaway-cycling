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
test('curious and playful targets glide smoothly: rest, 5s slide, rest, slide back',async()=>{
 const {initialTemperamentAttempt,evaluateTemperament,GLIDE_SECONDS}=await load('../src/spokemon-temperament.ts');
 assert.equal(GLIDE_SECONDS,5);
 for(const [kind,rest] of [['curious',10],['playful',7]]){
  let state=initialTemperamentAttempt(),prev=null;
  const samples=[];
  // Follow the band exactly (ride its midpoint) for two full cycles at 4 Hz.
  for(let i=0;i<4*2*2*(rest+GLIDE_SECONDS);i++){
   const peek=evaluateTemperament(kind,250,0,true,0,state);
   const r=evaluateTemperament(kind,250,(peek.targetMin+peek.targetMax)/2,true,.25,state);
   assert.ok(r.envelopeMin<=r.targetMin&&r.targetMax<=r.envelopeMax,kind+' stays inside its travel range');
   if(prev)assert.ok(Math.abs(r.targetMin-prev.targetMin)<=4,kind+' never jumps: '+prev.targetMin+' -> '+r.targetMin);
   assert.equal(r.matched,true,kind+' a rider who follows the bar always matches');
   assert.ok(r.trustGain>0);
   samples.push(r);prev=r;state=r.next;
  }
  const easy=samples[0].targetMin,brisk=Math.max(...samples.map(r=>r.targetMin));
  assert.ok(brisk>easy+20,kind+' travels to a brisker band');
  // Rests at easy for its rest period before any motion.
  for(let i=0;i<rest*4-1;i++)assert.equal(samples[i].targetMin,easy,kind+' rests first');
  assert.equal(samples[rest*4+1].motion,'rising');
  // Reaches the top after GLIDE_SECONDS and rests there.
  const top=(rest+GLIDE_SECONDS)*4+1;
  assert.equal(samples[top].targetMin,brisk);
  assert.equal(samples[top].motion,'resting');
  assert.ok(samples.some(r=>r.motion==='falling'),kind+' slides back down');
 }
});
test('a gliding target freezes while the rider is not pedaling',async()=>{
 const {initialTemperamentAttempt,evaluateTemperament}=await load('../src/spokemon-temperament.ts');
 let state={...initialTemperamentAttempt(),glideSeconds:12};
 const before=evaluateTemperament('curious',250,0,false,0,state);
 for(let i=0;i<40;i++)state=evaluateTemperament('curious',250,0,false,.25,state).next;
 const after=evaluateTemperament('curious',250,0,false,0,state);
 assert.equal(after.targetMin,before.targetMin);
 assert.equal(state.glideSeconds,12);
});
test('steady temperaments report a non-moving target',async()=>{
 const {initialTemperamentAttempt,evaluateTemperament}=await load('../src/spokemon-temperament.ts');
 for(const kind of ['gentle','shy','stubborn']){
  const r=evaluateTemperament(kind,250,170,true,.25,initialTemperamentAttempt());
  assert.equal(r.envelopeMin??r.targetMin,r.targetMin);
  assert.equal(r.envelopeMax??r.targetMax,r.targetMax);
 }
});
test('all temperaments always produce ordered finite ranges',async()=>{
 const {initialTemperamentAttempt,evaluateTemperament}=await load('../src/spokemon-temperament.ts');
 for(const kind of ['gentle','shy','stubborn','curious','playful']){
  const result=evaluateTemperament(kind,250,170,true,.25,initialTemperamentAttempt());
  assert.ok(Number.isFinite(result.targetMin)&&result.targetMin<result.targetMax);
 }
});
