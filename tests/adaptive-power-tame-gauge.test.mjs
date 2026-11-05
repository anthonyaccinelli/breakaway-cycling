import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {readFile} from 'node:fs/promises';
async function load(file){
 const built=await build({entryPoints:[new URL('../src/'+file+'.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(built.outputFiles[0].contents).toString('base64'));
}
test('adaptive Power Mode learns trailing 30 second mean, freezes a 35 watt band',async()=>{
 const {RecentPowerBaseline,lockAdaptivePowerTarget}=await load('pedalkin-adaptive-power');
 const samples=new RecentPowerBaseline();
 for(let t=0;t<30;t++)samples.add(t<15?150:200,t*1000+200,1,true);
 assert.equal(samples.getAverage(),175);
 assert.deepEqual(lockAdaptivePowerTarget(samples.getAverage()),{center:175,min:157.5,max:192.5});
 for(let t=30;t<45;t++)samples.add(200,t*1000+200,1,true);
 assert.equal(samples.getAverage(),200);
});
test('baseline rejects missing/stale power and zero watts',async()=>{
 const {RecentPowerBaseline}=await load('pedalkin-adaptive-power');
 const w=new RecentPowerBaseline();
 for(let i=0;i<4;i++)w.add(180,i*1000+100,1,true);
 assert.equal(w.getAverage(),null);
 w.add(180,4100,1,true);assert.equal(w.getAverage(),180);
 w.add(0,5100,1,false);assert.equal(w.getAverage(),null);
 for(let i=0;i<6;i++)w.add(200,i*1000+9000,1,true);
 assert.equal(w.getAverage(),200);
 w.add(180,23000,1,true);assert.equal(w.getAverage(),null,'stale gap resets baseline');
});
test('personality challenges preserve same power range without high intensity demands',async()=>{
 const {evaluateAdaptivePowerTemperament,initialTemperamentAttempt}=await load('spokemon-temperament');
 for(const temperament of ['gentle','shy','stubborn','curious','playful']){
  let state=initialTemperamentAttempt();let total=0;
  for(let i=0;i<38;i++){
   const output=evaluateAdaptivePowerTemperament(temperament,150,200,175,true,1,state);
   assert.equal(output.targetMin,150);
   assert.equal(output.targetMax,200);
   assert.equal(output.matched,true);
   total+=output.trustGain;state=output.next;
  }
  assert.ok(total>100,temperament+' is tamable without watt surges');
  // Shy creatures also require smoothness, so approach the boundary gradually.
  const approached=evaluateAdaptivePowerTemperament(temperament,150,200,190,true,1,state);
  const brief=evaluateAdaptivePowerTemperament(temperament,150,200,205,true,1,approached.next);
  assert.equal(brief.matched,true,'5 W tolerance protects shifting');
  const high=evaluateAdaptivePowerTemperament(temperament,150,200,230,true,1,brief.next);
  assert.equal(high.matched,false);
  assert.equal(high.trustGain,0);
 }
});
test('taming starts with locked target based on exploration average, not FTP multiplier',async()=>{
 const s=await readFile(new URL('../src/spokemon-playable.ts',import.meta.url),'utf8');
 assert.match(s,/encounterPowerTarget=\(inputMode\(\)==='power'\|\|simulator\)/);
 assert.match(s,/lockAdaptivePowerTarget\(recentPower\.getAverage\(\)/);
 assert.match(s,/evaluateAdaptivePowerTemperament\(species\.personality,encounterPowerTarget\.min,encounterPowerTarget\.max,filteredEffort/);
 assert.match(s,/getScene\(\)==='explore'&&mode==='power'/);
});
