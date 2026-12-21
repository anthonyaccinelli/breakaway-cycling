import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import ts from 'typescript';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const js=ts.transpileModule(read('src/workouts.ts'),{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022}}).outputText;
const w=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
const store=(data={})=>({data,getItem:k=>data[k]??null,setItem(k,v){data[k]=v;}});
const plan=(segments,id='x')=>({id,name:'Test',description:'',category:'Custom',segments});
const seg=(name,minutes,pct)=>({name,minutes,low:(pct-3)/100,high:(pct+3)/100});

test('blocks expand into intervals: each repeat is work then recovery',()=>{
 const parts=w.toSegments([{kind:'steady',name:'Warm up',minutes:10,pct:55},{kind:'repeat',name:'Work',count:2,minutes:4,pct:100,restMinutes:3,restPct:50}]);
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
 for(const bad of [{minutes:NaN},{minutes:0},{pct:500},{pct:NaN}])assert.match(w.workoutProblem({...base,blocks:[{...steady,...bad}]}),/Check your numbers/);
 assert.match(w.workoutProblem({...base,blocks:[{kind:'repeat',name:'x',count:2.5,minutes:1,pct:100,restMinutes:1,restPct:50}]}),/Check your numbers/);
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
 assert.match(bridge,/makeRoute:\(seconds,structured\)=>\{[\s\S]*?seedLock\.checked=false;[\s\S]*?userEnteredRouteSeed=false;[\s\S]*?workoutRouteMiles\(seconds\)/);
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
