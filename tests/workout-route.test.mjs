import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildSync} from 'esbuild';

const bundle=entry=>import('data:text/javascript;base64,'+Buffer.from(buildSync({entryPoints:[entry],bundle:true,format:'esm',write:false,platform:'node',logLevel:'silent',loader:{'.css':'empty'}}).outputFiles[0].text).toString('base64'));
const R=await bundle('src/workout-route.ts'),W=await bundle('src/workouts.ts'),V=await bundle('src/virtual-drivetrain.ts');
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const seg=(name,minutes,pct)=>({name,minutes,low:pct-.02,high:pct+.02});
const rider={ftp:280,massKg:90,crr:.004};
// The owner's example (Dec 28): 15 min warm-up, 3 × 8 min at 255 W with 4 min rest, 15 min cool-down.
const example=[seg('Warm up',15,.55),seg('Interval 1',8,255/280),seg('Rest',4,.5),seg('Interval 2',8,255/280),seg('Rest',4,.5),seg('Interval 3',8,255/280),seg('Cool down',15,.5)];

test('intervals are climbs, the rest after one is a descent, warm-up and cool-down are flat',()=>{
 const road=R.workoutRoad(example,rider),kinds=road.sections.map(s=>s.kind);
 assert.deepEqual(kinds,['flat','climb','descent','climb','descent','climb','flat','flat']);
 assert.equal(road.sections.at(-1).name,'Spin out','extra road past the end');
 for(const s of road.sections.filter(s=>s.kind==='climb'))assert.equal(s.grade,5,'255 W on a 280 W FTP is a 5% climb');
 for(const s of road.sections.filter(s=>s.kind==='descent'))assert.ok(s.grade<=-2&&s.grade>=-8,'descent '+s.grade);
});
test('each section lasts its interval at its target power, using the ride\'s own physics',()=>{
 const road=R.workoutRoad(example,rider);
 for(const s of road.sections){
  const v=(s.end-s.start)/s.seconds;
  const watts=V.roadForce(v,{massKg:90,gradePercent:s.grade,crr:.004})*v/V.DRIVETRAIN_EFFICIENCY;
  if(s.kind!=='descent')assert.ok(Math.abs(watts-s.watts)<s.watts*.02,s.name+': '+Math.round(watts)+' W vs '+s.watts+' W');
 }
});
test('the descents give back about what the climbs gained, and the road is smooth',()=>{
 const road=R.workoutRoad(example,rider),p=road.points;
 const at=d=>p.find(x=>x.distance>=d).elevation,[c1,d1]=road.sections.slice(1,3);
 assert.ok(Math.abs(at(d1.end-1)-at(c1.start))<25,'back near the valley floor after the first descent');
 for(let i=1;i<p.length;i++){
  assert.ok(p[i].distance>p[i-1].distance,'distances increase');
  assert.ok(Math.abs(p[i].grade-p[i-1].grade)<1.5,'no wall at '+p[i].distance);
 }
 assert.ok(p.length<=R.WORKOUT_ROAD.maxPoints);
});
test('climbs get steeper with the interval: threshold, VO2, sprint',()=>{
 assert.equal(R.climbGrade(.76),2.5);
 assert.ok(R.climbGrade(1)>R.climbGrade(.9));
 assert.equal(R.climbGrade(2),9);
});
test('every ready-made workout and the ramp test make a road',()=>{
 for(const w of [...W.READY_MADE.map(x=>W.toRide(x,250)),W.rampTest()]){
  const road=R.workoutRoad(w.segments,{ftp:250,massKg:85,crr:.004});
  assert.ok(road.points.length>10&&road.points.every(p=>Number.isFinite(p.elevation)&&Number.isFinite(p.grade)),w.name);
 }
});
test('starting a Classic workout loads its road',()=>{
 assert.match(read('src/workout-builder.ts'),/bridge\.makeRoute\(workoutSeconds\(workout\),control==='structured',workout\);/);
 const main=read('src/main.ts');
 assert.match(main,/if\(workout&&loadWorkoutRoad\(workout\)\)return;/);
 assert.match(main,/const road=workoutRoad\(workout\.segments,\{ftp:riderFtp\(\),massKg:Math\.max\(35,weightKg\('weight'\)\+weightKg\('bikeWeight'\)\),crr:Math\.max\(0,num\('crr'\)\)\}\);/);
});

test('Classic offers BARS or ROAD; the choice is the rider\'s and stays on this device',()=>{
 const road=read('src/classic-road.ts');
 assert.match(road,/read<ClassicView>\(CLASSIC_VIEW_KEY,\['bars','road'\],'bars'\)/,'BARS unless chosen');
 assert.match(road,/<button type="button" data-view="bars">Bars<\/button><button type="button" data-view="road">Road<\/button>/);
 assert.match(road,/asset\('road-view\.js'\)/);assert.match(road,/asset\('road-fpv\.js'\)/);
 const ui=read('src/workout-builder.ts');
 assert.match(ui,/data-act="view"/,'the workout panel has its own BARS / ROAD button');
 assert.match(ui,/show\('viewbtn',road\?'Bars':'Road view'\);/);
 assert.match(ui,/spokebound:workout-cue/,'prompts go to the road');
 assert.match(read('src/main.ts'),/mountClassicRoad\(\{route:\(\)=>points\.length>1\?\{points,name:routeName\}:null,/);
});
test('the road shape samples the route every 10 m',async()=>{
 const C=await bundle('src/classic-road.ts');
 const shape=C.roadShape([{distance:0,elevation:100},{distance:1000,elevation:150}],'forest');
 assert.equal(shape.samples.length,101);assert.equal(shape.samples[50],125);assert.equal(shape.totalMeters,1000);
 assert.deepEqual([...C.BIOMES],['forest','coast','desert','mountain']);
 assert.equal(C.pickScenery('random',()=>0),'forest');assert.equal(C.pickScenery('random',()=>.999),'mountain');
 assert.equal(C.pickScenery('desert',()=>0),'desert','the rider\'s pick wins');
 assert.equal(C.RENDER_BIOME.desert,'redrock','the road draws desert art under its redrock biome');
 const road=read('src/classic-road.ts');
 assert.match(road,/read<Scenery>\(SCENERY_KEY,\['random',\.\.\.BIOMES\],'random'\)/,'Random unless chosen');
 for(const name of ['Random','Forest','Coast','Desert','Mountain'])assert.ok(road.includes('>'+name+'</option>'),name);
});
