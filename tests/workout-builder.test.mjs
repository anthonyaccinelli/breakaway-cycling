import {buildSync} from 'esbuild';
import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import ts from 'typescript';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const compile=path=>ts.transpileModule(read(path),{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022}}).outputText;
const load=path=>import('data:text/javascript;base64,'+Buffer.from(compile(path)).toString('base64'));
// workouts.ts imports the library, so bundle it rather than transpiling the one file.
const bundled=path=>import('data:text/javascript;base64,'+Buffer.from(buildSync({entryPoints:[path],bundle:true,format:'esm',write:false,platform:'node',logLevel:'silent'}).outputFiles[0].text).toString('base64'));
const w=await bundled('src/workouts.ts'),{readWorkout}=await load('src/workout-text.ts');
const store=(data={})=>({data,getItem:k=>data[k]??null,setItem(k,v){data[k]=v;}});
const plan=(segments,id='x')=>({id,name:'Test',description:'',category:'Custom',segments});
const seg=(name,minutes,pct)=>({name,minutes,low:(pct-3)/100,high:(pct+3)/100});

test('blocks expand into intervals: each repeat is work then recovery',()=>{
 const parts=w.toSegments([{kind:'steady',name:'Warm up',minutes:10,pct:55},{kind:'repeat',name:'Work',count:2,minutes:4,pct:100,restMinutes:3,restPct:50}],280);
 assert.deepEqual(parts.map(p=>[p.name,p.minutes]),[['Warm up',10],['Work 1 of 2',4],['Recovery',3],['Work 2 of 2',4],['Recovery',3]]);
 assert.equal(w.targetWatts(280,parts[1]),280);
});
test('ready-made workouts are all valid',()=>{
 for(const x of w.READY_MADE)assert.equal(w.workoutProblem(x),'',x.name);
 assert.equal(w.workoutProblem(w.newWorkout()),'');
});
test('problems are caught before saving or riding',()=>{
 const base=w.newWorkout(),steady={kind:'steady',name:'A',minutes:10,pct:60};
 assert.match(w.workoutProblem({...base,name:'  '}),/name/);
 assert.match(w.workoutProblem({...base,blocks:[]}),/at least one/);
 for(const bad of [{minutes:NaN},{minutes:0},{pct:500},{pct:NaN}])assert.match(w.workoutProblem({...base,blocks:[{...steady,...bad}]}),/highlighted boxes/);
 assert.match(w.workoutProblem({...base,blocks:[{kind:'repeat',name:'x',count:2.5,minutes:1,pct:100,restMinutes:1,restPct:50}]}),/highlighted boxes/);
 assert.match(w.workoutProblem({...base,blocks:Array(3).fill({kind:'repeat',name:'x',count:20,minutes:1,pct:100,restMinutes:1,restPct:50})}),/most a workout can have/);
 assert.match(w.workoutProblem({...base,blocks:[{...steady,minutes:200},{...steady,minutes:200}]}),/under 5 hours/);
});
test('workouts save, update in place, delete, and survive damaged storage',()=>{
 const s=store();
 const a=w.saveWorkout(s,{...w.newWorkout(),name:'One'},()=>'a');
 w.saveWorkout(s,{...w.newWorkout(),name:'Two'},()=>'b');
 w.saveWorkout(s,{...a,name:'One again'});
 assert.deepEqual(w.savedWorkouts(s).map(x=>x.name),['Two','One again']);
 w.deleteWorkout(s,'b');
 assert.deepEqual(w.savedWorkouts(s).map(x=>x.id),['a']);
 assert.throws(()=>w.saveWorkout(s,{...a,name:''}),/name/);
 assert.deepEqual(w.savedWorkouts(store({[w.SAVED_WORKOUTS_KEY]:'{oops'})),[]);
 assert.deepEqual(w.savedWorkouts(store({[w.SAVED_WORKOUTS_KEY]:JSON.stringify([null,{id:'z'},{...a,blocks:[{kind:'steady',minutes:'9'}]}])})),[]);
});
test('typed watts stay exact at any FTP, percent follows it, and free has no target',()=>{
 const blocks=[{kind:'steady',name:'A',minutes:5,pct:50,watts:145},{kind:'steady',name:'B',minutes:5,pct:50},{kind:'steady',name:'C',minutes:5,pct:50,free:true}];
 for(const ftp of [90,200,280,333,700]){
  const parts=w.toSegments(blocks,ftp);
  assert.equal(w.targetWatts(ftp,parts[0]),145,'at FTP '+ftp);assert.equal(w.targetWatts(ftp,parts[1]),Math.round(ftp/2));assert.equal(parts[2].free,true);
 }
 assert.equal(w.workoutProblem({...w.newWorkout(),blocks}),'');
 for(const watts of [NaN,5,5000])assert.match(w.workoutProblem({...w.newWorkout(),blocks:[{...blocks[0],watts}]}),/highlighted boxes/);
 const s=store(),saved=w.saveWorkout(s,{...w.newWorkout(),blocks},()=>'a');
 assert.deepEqual(w.savedWorkouts(s)[0].blocks,saved.blocks);assert.equal(saved.blocks[0].watts,145);assert.equal(saved.blocks[2].free,true);
});
test('rest between intervals only: none after the last one',()=>{
 const b={kind:'repeat',name:'Work',count:3,minutes:8,pct:90,restMinutes:5,restPct:50,restFree:true};
 assert.equal(w.toSegments([b],200).length,6);
 const parts=w.toSegments([{...b,between:true}],200);
 assert.equal(parts.length,5);assert.equal(parts.at(-1).name,'Work 3 of 3');assert.equal(parts[1].free,true);
});
test('a free interval has no target and does not count against time on target',()=>{
 const s=new w.WorkoutSession(plan([{...seg('Free',1,50),free:true},seg('B',1,100)]),'structured',200);
 assert.equal(s.at().target,null);
 for(let i=0;i<60;i++)s.tick(1,20,true);
 assert.equal(s.at().target,200);
 for(let i=0;i<60;i++)s.tick(1,200,true);
 assert.equal(s.review().inRangePercent,100);
});
const say=t=>{const r=readWorkout(t),p=(pct,watts,free)=>free?'free':watts?watts+'W':pct+'%';
 return r.blocks.map(b=>(b.count?b.count+'x ':'')+b.minutes+' '+p(b.pct,b.watts,b.free)+(b.count?' / '+b.restMinutes+' '+p(b.restPct,b.restWatts,b.restFree):'')).join(' | ');};
test('typed workouts: many ways of saying it',()=>{
 const cases={
  '145w for 68 minutes':'68 145W',
  '10 min warm up, 3x8min @ 250w, 4 min rest, 10 min cool down':'10 55% | 3x 8 250W / 4 50% | 10 45%',
  'warm up 10 minutes at 55%, then 5 x 3 min at 110% / 3 min easy, cool down 5 min':'10 55% | 5x 3 110% / 3 50% | 5 45%',
  'Ten minute warm-up at 130 watts, then four sets of 8 minutes at 95% FTP with 4 minutes rest at 120w, and finish with a 10 minute cooldown at 100w':'10 130W | 4x 8 95% / 4 120W | 10 100W',
  '4 x (5 min at 250w, 3 min at 120w)':'4x 5 250W / 3 120W','10x30s on 30s off at 350w':'10x 0.5 350W / 0.5 50%',
  '1h30 at 160w':'90 160W','1 hour and 15 minutes in zone 2':'75 65%','1:30 at 300w x 6, 1:30 rest':'6x 1.5 300W / 1.5 50%',
  '130w for 10 min and 200w for 20 min':'10 130W | 20 200W','20 minutes at 88-94%':'20 91%','2x20 at ftp with 10 min rest':'2x 20 100% / 10 50%',
  '8 min at 250w x3 with 4 min free rest':'3x 8 250W / 4 free','20 min warm up. 3 x 12 min at 240 watts with 6 minutes of free riding between.':'20 55% | 3x 12 240W / 6 free'
 };
 for(const [t,want] of Object.entries(cases)){assert.equal(say(t),want,t);const r=readWorkout(t);assert.deepEqual([r.questions,r.unread],[[],[]],t);}
});
test('typed workouts: missing details are asked for, never guessed, and leftovers are reported',()=>{
 const t='10 minute warmup at 130w then 3x 250w with 5 minute free rest in between each set finishing with a 10 minute free cooldown',r=readWorkout(t);
 assert.equal(say(t),'10 130W | 3x NaN 250W / 5 free | 10 free');
 assert.deepEqual(r.questions,['How long is each 250 W interval?']);
 assert.equal(r.blocks[1].between,true);
 assert.match(w.workoutProblem({...w.newWorkout(),name:r.name,blocks:r.blocks}),/highlighted/,'cannot start until it is filled in');
 r.blocks[1].minutes=8;assert.equal(w.workoutProblem({...w.newWorkout(),name:r.name,blocks:r.blocks}),'');
 assert.match(readWorkout('3x8 min at 250w').questions[0],/rest/);
 assert.deepEqual(readWorkout('an hour at 65% at 90 rpm').unread,['at 90 rpm']);
 assert.deepEqual(readWorkout('hello there').blocks,[]);
 assert.deepEqual(readWorkout('').blocks,[]);
});
test('the clock changes interval on time, nudges, skips and finishes',()=>{
 const s=new w.WorkoutSession(plan([seg('A',1,50),seg('B',2,100)]),'structured',200);
 let changes=0;for(let i=0;i<59;i++)changes+=s.tick(1,100,true);
 assert.equal(changes,0);assert.equal(s.at().target,100);
 assert.equal(s.tick(1,100,true),true);assert.equal(s.at().segment.name,'B');
 s.nudge(1);assert.equal(s.at().target,210);
 s.nudge(-1);s.skip();assert.equal(s.done,true);
 assert.equal(s.tick(1,100,true),false,'a finished workout stays finished');
 assert.deepEqual(s.review(),{complete:true,averageWatts:100,inRangePercent:100,test:null});
});
test('riding without power never invents an average',()=>{
 const s=new w.WorkoutSession(plan([seg('A',5,60)]),'guided',200);
 for(let i=0;i<30;i++)s.tick(1,0,false);
 assert.equal(s.review().averageWatts,null);assert.equal(s.elapsed,30);
});
test('ramp test: 75% of the best minute, only after five steps, and it keeps earlier tests',()=>{
 const ride=minutes=>{const s=new w.WorkoutSession(w.rampTest(),'structured',280);for(let i=0;i<minutes*60;i++)s.tick(1,s.at().target,true);return s;};
 assert.equal(ride(8).review().test,null);
 const s=ride(16),result=s.review().test;
 assert.equal(result.bestMinute,Math.round(280*1.1),'the 11th step is 110%');
 assert.equal(result.ftp,Math.round(280*1.1*.75));
 const old={date:'2026-12-01T00:00:00Z',ftp:270,bestMinute:360,protocol:'ramp'};
 const data=store({[w.FTP_TESTS_KEY]:JSON.stringify([old])});
 w.recordFtpTest(data,result);
 assert.deepEqual(JSON.parse(data.data[w.FTP_TESTS_KEY]),[old,result]);
});
test('a ramp test from the builder is accepted by the Spire leaderboard',async()=>{
 const {boardFTP,judgeRun}=await import('../api/_quest-board.js');
 const result=w.rampResult(360,16*60);
 const board=boardFTP([result],null);
 assert.equal(board.ftp,270);
 assert.equal(judgeRun({floor:2,seconds:600,ftp:270,watts:240},board,null),null);
});
test('the route is longer than the workout for any indoor rider',()=>{
 assert.equal(w.workoutRouteMiles(5*60),5);assert.equal(w.workoutRouteMiles(60*60),24);
 assert.equal(w.workoutRouteMiles(8*3600),150);assert.equal(w.workoutRouteMiles(NaN),5);
});
test('starting a workout drops a stale locked seed and hands the trainer back afterwards',()=>{
 const main=read('src/main.ts'),bridge=main.split('// Workout Builder (Classic).')[1].split('// Pedalkin preview:')[0];
 assert.match(bridge,/makeRoute:\(seconds,structured,workout\)=>\{[\s\S]*?seedLock\.checked=false;[\s\S]*?userEnteredRouteSeed=false;[\s\S]*?workoutRouteMiles\(seconds\)/);
 const ui=read('src/workout-builder.ts');
 assert.match(ui,/function clear\(\)\{if\(session\)\{session=null;renderHud\(\);\}restoreTrainer\(\);\}/);
 assert.match(main,/workoutRuntime\?\.end\(\)/);
});
test('the finish bonus is only for an unchanged ready-made workout ridden without skipping',()=>{
 const own=structuredClone(w.READY_MADE[0]);assert.equal(w.isReadyMade(own),true);
 own.blocks[1].minutes=1;assert.equal(w.isReadyMade(own),false);
 assert.equal(w.isReadyMade(w.newWorkout()),false);
 const s=new w.WorkoutSession(plan([seg('A',1,50)]),'structured',200);s.skip();
 assert.equal(s.done,true);assert.equal(s.skipped,true);
});
test('Breakaway Coach is gone from the app',()=>{
 for(const file of readdirSync(new URL('../src',import.meta.url)))assert.doesNotMatch(file,/coach/i);
 for(const path of ['src/vendor/breakaway-coach','src/quest-coach-bridge.ts'])assert(!existsSync(new URL('../'+path,import.meta.url)),path);
 for(const path of ['src/classic-route-reference.ts','cycle-quest/guide-text.js'])assert.doesNotMatch(read(path),/coach/i,path);
});
