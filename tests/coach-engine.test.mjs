import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
const source=readFileSync(new URL('../src/coach-engine.ts',import.meta.url),'utf8');
const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022}}).outputText;
const coach=await import('data:text/javascript;base64,'+Buffer.from(compiled).toString('base64'));

test('profiles are validated and clamped',()=>{
  const p=coach.validProfile({ftp:9999,hours:0,days:20,experience:'unknown',goal:'ftp'});
  assert.equal(p.ftp,550);assert.equal(p.hours,1);assert.equal(p.days,6);
  assert.equal(p.experience,'beginner');assert.equal(p.goal,'ftp');
});
test('all coach workouts have safe, ordered and finite intervals',()=>{
  const list=coach.workoutLibrary(coach.defaultProfile);
  assert.ok(list.length>=5);
  for(const workout of list){
    assert.ok(coach.workoutDuration(workout)>0);
    for(const s of workout.segments) {
      // The ramp FTP test climbs past 150% on purpose: riders stop when they fail.
      assert.ok(s.minutes>0&&s.low>0&&s.low<s.high&&(s.high<1.5||workout.id==='ramp-test'));
    }
    assert.equal(coach.segmentAt(workout,0).index,0);
    assert.equal(coach.segmentAt(workout,coach.workoutDuration(workout)).done,true);
  }
});
test('workout timer changes intervals at exact boundary',()=>{
  const w=coach.workoutLibrary(coach.defaultProfile).find(x=>x.id==='preview');
  assert.equal(coach.segmentAt(w,119.9).index,0);
  assert.equal(coach.segmentAt(w,120).index,1);
  assert.equal(coach.segmentAt(w,480).done,true);
  assert.equal(coach.segmentAt(w,100000).remaining,0);
});
test('structured power targets respect FTP and adjustment',()=>{
  const s={name:'test',minutes:2,low:.88,high:.94};
  assert.equal(coach.targetWatts(300,s),273);
  assert.equal(coach.targetWatts(300,s,.95),259);
  assert.equal(coach.inTargetRange(270,300,s),true);
  assert.equal(coach.inTargetRange(350,300,s),false);
});
test('Coach only offers structured and guided workouts inside Classic',()=>{
  assert.deepEqual(coach.availableControls('classic'),['structured','guided']);
  assert.doesNotMatch(source,/export type CoachMode\s*=\s*[^;]*(survival|cyclequest)/);
});
test('weekly training contains rider-defined days and a hard-session fatigue safeguard',()=>{
  const p=coach.validProfile({ftp:300,hours:6,days:4,goal:'race',experience:'advanced'});
  const normal=coach.recommendWeek(p,false);
  const fatigued=coach.recommendWeek(p,true);
  assert.equal(normal.filter(s=>s.workoutId).length,4);
  assert.equal(normal[6].workoutId,null); // Saturday is the default rest day.
  assert.ok(normal[5].workoutId);
  assert.equal(normal.find(s=>s.workoutId).workoutId,'vo2');
  assert.equal(fatigued.find(s=>s.workoutId).workoutId,'recovery');
  assert.ok(fatigued.every(s=>['recovery','endurance',null].includes(s.workoutId)));
});

test('every schedule retains the selected rest day, even for very active riders',()=>{
 const p=coach.validProfile({days:7,restDay:2});
 const week=coach.recommendWeek(p,false);
 assert.equal(p.days,6);
 assert.equal(week[2].workoutId,null);
});

test('fatigueSignals uses one rule for demanding rides and very hard feedback',()=>{
 const now=Date.parse('2026-09-10T12:00:00Z');
 const p={...coach.defaultProfile,ftp:200};
 const hard={start:now-3600000*10,elapsed:3600,avgPower:170,source:'classic'};
 const easy={start:now-3600000*10,elapsed:3600,avgPower:120,source:'classic'};
 const old={start:now-3600000*40,elapsed:3600,avgPower:190,source:'classic'};
 assert.equal(coach.fatigueSignals(p,now,[hard]).fatigued,true);
 assert.equal(coach.fatigueSignals(p,now,[easy]).fatigued,false);
 assert.equal(coach.fatigueSignals(p,now,[old]).fatigued,false,'rides older than 36h do not count');
 assert.equal(coach.fatigueSignals(p,now,[],[{date:now-3600000*20,rpe:9}]).veryHardFeedback,true);
 assert.equal(coach.fatigueSignals(p,now,[],[{date:now-3600000*60,rpe:10}]).fatigued,false,'feedback older than 48h does not count');
 assert.equal(coach.fatigueSignals(p,now,[{start:now-1000,elapsed:600,avgPower:250}]).fatigued,false,'short rides do not count');
});
test('recommendToday and fatigueSignals agree on switching to recovery',()=>{
 const day=new Date(2026,8,9,12,0,0);
 const hard=[{start:day.getTime()-3600000*22,elapsed:3600,avgPower:180}];
 const rec=coach.recommendToday(coach.defaultProfile,day,hard);
 assert.equal(coach.fatigueSignals(coach.defaultProfile,day.getTime(),hard).fatigued,true);
 assert.equal(rec.status,'recovery');
});

test('the ramp FTP test climbs 6% a minute and FTP is 75% of the best minute',()=>{
  const ramp=coach.workoutLibrary(coach.defaultProfile).find(w=>w.id==='ramp-test');
  assert.ok(ramp,'the ramp test is in Coach\'s list');
  const steps=ramp.segments.filter(s=>s.name.startsWith('Step'));
  assert.equal(steps.length,coach.RAMP.steps);
  assert.ok(steps.every(s=>s.minutes===1));
  assert.ok(Math.abs((steps[1].low+steps[1].high)/2-(steps[0].low+steps[0].high)/2-.06)<1e-9);
  // 10 minutes at 200 W, then a minute at 400 W: the best minute is 400 W.
  const t=coach.newMinuteTracker();
  for(let i=0;i<600;i++)coach.trackMinute(t,200,1);
  for(let i=0;i<40;i++)coach.trackMinute(t,400,1.5);
  assert.equal(Math.round(t.best),400);
  const result=coach.rampResult(t.best,11*60,new Date('2026-12-08T12:00:00Z'));
  assert.deepEqual(result,{date:'2026-12-08T12:00:00.000Z',ftp:300,bestMinute:400,protocol:'ramp'});
  assert.equal(coach.rampResult(400,5*60),null,'too short to count');
  assert.equal(coach.validFtpTests([result,{ftp:'x'}]).length,1);
});
