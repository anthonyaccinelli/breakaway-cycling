import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
const mem=new Map();
globalThis.localStorage={getItem:k=>mem.has(k)?mem.get(k):null,setItem:(k,v)=>mem.set(k,String(v)),removeItem:k=>mem.delete(k)};
async function load(){
 const result=await build({entryPoints:[new URL('../src/spindlkin-shared-character.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'));
}
test('Spindlkin trackpoints become one watt value per second',async()=>{
 const m=await load();
 assert.deepEqual(m.rideWattsPerSecond([{t:1000,power:100},{t:2000,power:120},{t:4000,power:90}]),[100,120,120,90]);
 // A real stop is still 0 W.
 assert.deepEqual(m.rideWattsPerSecond([{t:0,power:100},{t:6000,power:90}]),[100,0,0,0,0,0,90]);
 assert.deepEqual(m.rideWattsPerSecond([]),[]);
});
test('a finished Spindlkin ride with power pays XP and shop coins (0.5 a second) into the shared character',async()=>{
 mem.clear();
 const m=await load();
 globalThis.RideCharacter.setFtpFromTest(250);
 assert.equal(m.sharedFtp(),250);
 const pts=[];for(let i=0;i<3600;i++)pts.push({t:i*1000,power:150});
 const r=m.awardSpindlkinRide(pts);
 // one hour at 60% FTP = 36 TSS = 360 XP
 assert.ok(r.xp>=355&&r.xp<=365,'xp '+r.xp);
 const c=JSON.parse(mem.get('ride-breakaway.character.v1'));
 assert.equal(c.coins,0); // Pedalborn's wallet is untouched
 assert.equal(c.coinsBank,r.coins); // the coins wait for the shop
 assert.equal(r.coins,1800,'an hour ridden pays 1,800 coins');
 assert.equal(c.ftp.w,250);
});
test('regression (Dec 27): a ride recorded every 1.1 seconds is paid for every second ridden',async()=>{
 mem.clear();
 const m=await load();
 globalThis.RideCharacter.setFtpFromTest(250);
 const pts=[];for(let t=0;t<3600;t+=1.1)pts.push({t:Math.round(t*1000),power:150});
 const watts=m.rideWattsPerSecond(pts);
 assert.equal(watts.filter(w=>w!==150).length,0,'no made-up zeros');
 const r=m.awardSpindlkinRide(pts);
 assert.ok(r.coins>=1798&&r.coins<=1800,'coins '+r.coins);
 assert.ok(r.xp>=355&&r.xp<=365,'xp '+r.xp);
 const tcx='<TrainingCenterDatabase>';
 assert.equal(Math.round(m.coachRide({tcx,points:pts,seconds:3600,meters:1000,climbingFeet:0}).avgPower),150);
});
test('a ride without power still earns easy-endurance XP and coins for the time ridden',async()=>{
 mem.clear();
 const m=await load();
 const pts=[];for(let i=0;i<1800;i++)pts.push({t:i*1000});
 const r=m.awardSpindlkinRide(pts);
 assert.equal(m.sharedFtp(),null);
 assert.equal(r.xp,180);
 assert.equal(r.coins,900);
});
test('regression (Dec 20): a powered ride before any FTP is set pays coins and full XP, and sets the FTP',async()=>{
 mem.clear();
 const m=await load();
 assert.equal(m.sharedFtp(),null);
 const pts=[];for(let i=0;i<4040;i++)pts.push({t:i*1000,power:200});
 const r=m.awardSpindlkinRide(pts);
 assert.equal(r.coins,2020,'67 minutes ridden');
 assert.ok(r.xp>404,'judged on power, not the time-only estimate: '+r.xp);
 assert.equal(m.sharedFtp(),190,'FTP estimated from the ride');
});

test('a finished ride becomes the record Coach stores, with its TCX',async()=>{
 const m=await load();
 const pts=[];for(let i=0;i<600;i++)pts.push({t:Date.UTC(2026,11,19,8,0,i),power:200});
 const r=m.coachRide({tcx:'<?xml version="1.0"?><TrainingCenterDatabase/>',points:pts,seconds:600,meters:5000,climbingFeet:120});
 assert.equal(r.id,'spindlkin:2026-12-19T08:00:00.000Z');
 assert.equal(r.mode,'spindlkin');
 assert.equal(r.elapsed,600);
 assert.equal(r.meters,5000);
 assert.equal(r.gain,120);
 assert.equal(Math.round(r.avgPower),200);
 assert.equal(r.kcal,120);
 assert.equal(m.coachRide({tcx:'',points:pts,seconds:1,meters:0,climbingFeet:0}),null);
});

test('a Spindlkin ride adds its time, distance and climbing to Time Played',async()=>{
 const m=await load();mem.clear();
 const pts=[];for(let i=0;i<600;i++)pts.push({t:Date.UTC(2026,11,22,8,0,i),power:180});
 m.awardSpindlkinRide(pts,{seconds:600,meters:5000,climbingFeet:100});
 const c=JSON.parse(mem.get('ride-breakaway.character.v1'));
 assert.equal(c.stats.seconds,600);assert.equal(c.stats.meters,5000);assert.equal(Math.round(c.stats.ascent),30);
});
