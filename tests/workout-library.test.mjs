import test from 'node:test';
import assert from 'node:assert/strict';
import {buildSync} from 'esbuild';

// Bundle the TypeScript modules once so the tests use the real code.
const bundle=entry=>import('data:text/javascript;base64,'+Buffer.from(buildSync({entryPoints:[entry],bundle:true,format:'esm',write:false,platform:'node',logLevel:'silent'}).outputFiles[0].text).toString('base64'));
const W=await bundle('src/workouts.ts'),L=await bundle('src/workout-library.ts'),C=await bundle('src/workout-prompts.ts');

test('every library workout is valid, unique, and in a known category',()=>{
 const ids=new Set();
 assert.ok(W.READY_MADE.length>=40);
 for(const w of W.READY_MADE){
  assert.equal(W.workoutProblem(w),'',w.name);
  assert.ok(!ids.has(w.id),'duplicate id '+w.id);ids.add(w.id);
  assert.ok(L.LIBRARY_CATEGORIES.includes(w.category)||w.category==='Recovery','category '+w.category);
  assert.ok(w.description.length>20,w.name+' needs a write-up');
  assert.ok(W.isReadyMade(w),w.name+' earns the ready-made bonus');
 }
 for(const c of L.LIBRARY_CATEGORIES)assert.ok(W.READY_MADE.some(w=>w.category===c),'empty category '+c);
});

test('intensity and stress match the usual definitions',()=>{
 const hour=[{minutes:60,low:.97,high:1.03}];
 assert.ok(Math.abs(L.intensity(hour)-1)<.001);
 assert.equal(L.stress(hour),100);
});

function ride(workoutId,tone,{power=()=>null}={}){
 const w=W.toRide(W.READY_MADE.find(x=>x.id===workoutId),280);let seed=7;
 const coach=new C.WorkoutCoach(w,280,()=>tone,()=>(seed=seed*16807%2147483647)/2147483647);
 const total=W.workoutSeconds(w),cues=[];
 for(let t=0;t<=total+1;t++){const c=coach.update(t,{power:power(t)});if(c)cues.push(c);}
 return {cues,total};
}

test('coach previews, pushes, warns near the end and congratulates on each rep',()=>{
 const {cues}=ride('lib-vo2-5x3','encouraging');
 const kinds=k=>cues.filter(c=>c.kind===k);
 assert.equal(kinds('intro').length,1);
 assert.equal(kinds('preview').length,5);
 assert.match(kinds('preview')[0].text,/^Rep 1 of 5 up next: 3 min at \d+ W\. VO2 max/);
 assert.equal(kinds('final').length,5);
 assert.equal(kinds('done').length,5);
 assert.match(kinds('done').at(-1).text,/All 5 done\.$/);
 assert.equal(kinds('complete').length,1);
 // Previews come 25 s before each effort starts.
 assert.ok(cues.every((c,i)=>i===0||c.at-cues[i-1].at>=5),'prompts never pile up');
});

test('tough love uses the rider’s own lines',()=>{
 const all=Array.from({length:6},()=>ride('lib-ss-2x20','tough').cues.map(c=>c.text)).flat().join(' ');
 assert.match(all,/Oh come on, you’re stronger than this, right\?|Wow, is this your first time on a bike\? Let’s go already!/);
});

test('off means silence, and short-rep sets stay quiet',()=>{
 assert.equal(ride('lib-vo2-30-30','off').cues.length,0);
 const {cues,total}=ride('lib-vo2-30-30','encouraging');
 assert.ok(cues.length<=10,'a 30/30 workout gets a handful of prompts, not one per rep: '+cues.length);
 assert.ok(total>30*60);
});

test('falling short of the target for a while earns one nudge per interval',()=>{
 const {cues}=ride('lib-th-2x20','tough',{power:t=>t>14*60&&t<16*60?150:null});
 const n=cues.filter(c=>c.kind==='nudge');
 assert.equal(n.length,1);
 assert.match(n[0].text,/\d+ W/);
});
