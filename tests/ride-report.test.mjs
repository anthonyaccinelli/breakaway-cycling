import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildSync} from 'esbuild';
const bundle=entry=>import('data:text/javascript;base64,'+Buffer.from(buildSync({entryPoints:[entry],bundle:true,format:'esm',write:false,platform:'node',logLevel:'silent',loader:{'.css':'empty'}}).outputFiles[0].text).toString('base64'));
const R=await bundle('src/ride-report.ts');
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
// 10 minutes at 200 W then 5 minutes at 100 W, 8 m/s, climbing 1 m a minute.
const ride=Array.from({length:901},(_,i)=>({seconds:i,odometer:i*8,elevation:100+Math.floor(i/60),power:i<=600?200:100,cadence:88,heartRate:140}));

test('the ride splits where the workout ended, and the free ride carries on from it', ()=>{
 const [w,f]=R.splitSamples(ride,600);
 assert.equal(w.at(-1).seconds,600);
 assert.equal(f[0].seconds,600);
 assert.equal(f.at(-1).seconds,900);
 assert.deepEqual(R.splitSamples(ride,null),[ride,[]]);
});

test('calories are shared by work done', ()=>{
 const [w,f]=R.splitSamples(ride,600);
 const [a,b]=R.shareCalories(500,[w,f]);
 assert.equal(Math.round(a+b),500);
 assert.equal(Math.round(a/b),4); // 600 s × 200 W against 300 s × 100 W
});

test('each part gets its own TCX, counting distance and time from its own start', ()=>{
 const [,f]=R.splitSamples(ride,600);
 const xml=R.buildTcx(f,{startMs:Date.parse('2026-12-29T18:00:00Z'),name:'Free ride after Tempo Builder',kcal:100,gainFeet:16});
 assert.match(xml,/<Id>2026-12-29T18:10:00.000Z<\/Id>/);
 assert.match(xml,/<TotalTimeSeconds>300.0<\/TotalTimeSeconds><DistanceMeters>2400.00<\/DistanceMeters>/);
 assert.match(xml,/<DistanceMeters>0.00<\/DistanceMeters>/);
 assert.match(xml,/Free ride after Tempo Builder/);
});

test('the stats box reads the part it is given', ()=>{
 const [w]=R.splitSamples(ride,600);
 const rows=Object.fromEntries(R.partRows({kind:'workout',title:'Workout',samples:w,seconds:600,meters:4800,gainFeet:33,kcal:400}).map(r=>[r[0],r[1]+(r[2]?' '+r[2]:'')]));
 assert.equal(rows['Ride time'],'10:00');
 assert.equal(rows['Distance'],'2.98 mi');
 assert.equal(rows['Avg power'],'200 W');
 assert.equal(rows['Best 5 min'],'200 W');
 assert.equal(rows['Heart rate'],'140 / 140');
});

test('the app opens the workout complete screen when a workout ends, and keeps a free ride as a second ride', ()=>{
 const main=read('src/main.ts'),builder=read('src/workout-builder.ts');
 assert.match(builder,/onDone\?\(\):void/);
 assert.match(builder,/if\(session\.done\)\{release\(\);record\(\);queueMicrotask\(\(\)=>bridge\.onDone\?\.\(\)\);\}/);
 assert.match(main,/onDone:\(\)=>workoutFinished\(\)/);
 assert.match(main,/const WORKOUT_COUNTDOWN_SECONDS=120;/);
 assert.match(main,/for\(const ride of savedRideParts\(\)\)await saveRide\(ride\);/);
});
