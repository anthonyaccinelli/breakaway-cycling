import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {readFile} from 'node:fs/promises';
async function load(file){
 const built=await build({entryPoints:[new URL('../src/'+file+'.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(built.outputFiles[0].contents).toString('base64'));
}
test('adaptive Power Mode learns trailing 30 second mean, freezes a 30 watt band',async()=>{
 const {RecentPowerBaseline,lockAdaptivePowerTarget}=await load('pedalkin-adaptive-power');
 const samples=new RecentPowerBaseline();
 for(let t=0;t<30;t++)samples.add(t<15?150:200,t*1000+200,1,true);
 assert.equal(samples.getAverage(),175);
 assert.deepEqual(lockAdaptivePowerTarget(samples.getAverage()),{center:175,min:160,max:190});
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
// Owner, Dec 31: "Let's start implementing the personalities also. Curious, shy, etc."
test('each personality is its own challenge in power, always 30 W wide, near the rider’s pace and tamable',async()=>{
 const {evaluateAdaptivePowerTemperament:go,initialTemperamentAttempt,PERSONALITY_HINT}=await load('spokemon-temperament');
 const centres={};
 for(const who of ['gentle','shy','stubborn','curious','playful']){
  let state=initialTemperamentAttempt(),trust=0,t=0,shown=go(who,160,190,0,false,0,state);centres[who]=new Set();
  while(trust<100&&t<90){
   const watts=(shown.targetMin+shown.targetMax)/2; // a rider following the window
   shown=go(who,160,190,watts,true,.25,state);state=shown.next;t+=.25;trust+=shown.trustGain*.5;
   assert.equal(shown.targetMax-shown.targetMin,30,who);
   centres[who].add(shown.targetMin);
   assert.ok(shown.targetMin>=148&&shown.targetMax<=205,who+' stays near 175 W');
  }
  assert.ok(t>25&&t<65,who+' tamed in '+t+' s');assert.ok(PERSONALITY_HINT[who]);
  const high=go(who,160,190,shown.targetMax+8,true,.25,{...state,lastWatts:shown.targetMax+8});assert.equal(high.trustGain,0);assert.equal(high.matched,false);
 }
 for(const still of ['gentle','shy','stubborn'])assert.equal(centres[still].size,1,still+' holds still');
 for(const mover of ['curious','playful'])assert.ok(centres[mover].size>10,mover+' glides');
 assert.ok([...centres.gentle][0]<160&&[...centres.stubborn][0]>160);
});
test('Shy is startled by a surge inside the window; the others are not',async()=>{
 const {evaluateAdaptivePowerTemperament:go,initialTemperamentAttempt}=await load('spokemon-temperament');
 for(const who of ['shy','gentle']){
  let state=initialTemperamentAttempt(),r;
  for(let i=0;i<8;i++){r=go(who,160,190,162,true,.25,state);state=r.next;}
  r=go(who,160,190,179,true,.25,state);assert.equal(!!r.startled,who==='shy');state=r.next;
  if(who!=='shy')continue;
  assert.equal(r.trustGain,0);
  let waited=0;while(!r.matched&&waited<10){r=go(who,160,190,179,true,.25,state);state=r.next;waited+=.25;}
  assert.ok(waited>=2.5&&waited<=5,'calms down after '+waited+' s');
 }
});
test('moving windows wait for a rider who stops',async()=>{
 const {evaluateAdaptivePowerTemperament:go,initialTemperamentAttempt}=await load('spokemon-temperament');
 let state=initialTemperamentAttempt(),r;for(let i=0;i<24;i++){r=go('playful',160,190,175,true,.25,state);state=r.next;}
 const at=r.targetMin;for(let i=0;i<40;i++){r=go('playful',160,190,0,false,.25,state);state=r.next;}assert.equal(r.targetMin,at);
});
test('taming starts with locked target based on exploration average, not FTP multiplier',async()=>{
 const s=await readFile(new URL('../src/spokemon-playable.ts',import.meta.url),'utf8');
 assert.match(s,/encounterPowerTarget=\(inputMode\(\)==='power'\|\|simulator\)/);
 assert.match(s,/lockAdaptivePowerTarget\(recentPower\.getAverage\(\)/);
 assert.match(s,/evaluateAdaptivePowerTemperament\(species\.personality,encounterPowerTarget\.min,encounterPowerTarget\.max,filteredEffort/);
 assert.match(s,/getScene\(\)==='explore'&&mode==='power'/);
});
