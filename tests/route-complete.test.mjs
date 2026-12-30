import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildSync} from 'esbuild';
const bundle=entry=>import('data:text/javascript;base64,'+Buffer.from(buildSync({entryPoints:[entry],bundle:true,format:'esm',write:false,platform:'node',logLevel:'silent',loader:{'.css':'empty'}}).outputFiles[0].text).toString('base64'));
const P=await bundle('src/route-progress.ts'),RC=await bundle('src/route-complete.ts');
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const memory=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
const MI=1609.344,total=10.9*MI;

test('finished in one ride: gold, with its time as the record', ()=>{
 const s=memory(),f=P.finishRoute('mount-diablo',total,{seconds:6420,resumed:false},s);
 assert.deepEqual([f.oneGo,f.rides,f.seconds,f.finishedHow,f.newBest,f.best],[true,1,6420,'one',true,6420]);
 assert.equal(P.routeProgress('mount-diablo',s).finishedHow,'one');
});

test('finished over two rides: blue, total time across both, no record set', ()=>{
 const s=memory();
 P.saveRouteProgress('mount-diablo',6*MI,total,s,1,{seconds:3600,resumed:false});
 const f=P.finishRoute('mount-diablo',total,{seconds:3120,resumed:true},s);
 assert.deepEqual([f.oneGo,f.rides,f.seconds,f.finishedHow,f.newBest,f.best],[false,2,6720,'several',false,null]);
});

test('a later one-ride finish turns the badge gold, and a blue finish never takes gold away', ()=>{
 const s=memory();
 P.saveRouteProgress('d',6*MI,total,s,1,{seconds:3600});P.finishRoute('d',total,{seconds:3000,resumed:true},s);
 assert.equal(P.routeProgress('d',s).finishedHow,'several');
 P.finishRoute('d',total,{seconds:6000,resumed:false},s);
 assert.equal(P.routeProgress('d',s).finishedHow,'one');
 P.saveRouteProgress('d',4*MI,total,s,2,{seconds:2000});P.finishRoute('d',total,{seconds:4000,resumed:true},s);
 assert.equal(P.routeProgress('d',s).finishedHow,'one');
 assert.equal(P.routeProgress('d',s).best,6000);
 // Faster one-ride finish beats the record.
 assert.equal(P.finishRoute('d',total,{seconds:5800,resumed:false},s).newBest,true);
});

test('continuing a save point carries its time and rides forward; starting over does not', ()=>{
 const s=memory();
 P.saveRouteProgress('r',3*MI,total,s,1,{seconds:1000});
 P.saveRouteProgress('r',6*MI,total,s,2,{seconds:900,resumed:true});
 assert.deepEqual([P.routeProgress('r',s).seconds,P.routeProgress('r',s).rides],[1900,2]);
 P.saveRouteProgress('r',2*MI,total,s,3,{seconds:700,resumed:false});
 assert.deepEqual([P.routeProgress('r',s).seconds,P.routeProgress('r',s).rides],[700,1]);
});

test('time in words and best 20 minutes', ()=>{
 assert.equal(RC.durationWords(6420),'1 hour 47 minutes');
 assert.equal(RC.durationWords(2820),'47 minutes');
 assert.equal(RC.durationWords(7200),'2 hours');
 const ride=Array.from({length:3600},(_,i)=>({seconds:i,power:i>=1000&&i<2200?260:200,hasPower:true}));
 assert.equal(RC.bestTwentyMinutes(ride),260);
 assert.equal(RC.bestTwentyMinutes(ride.slice(0,900)),null);
});

test('climbs say "Climb complete!", rolling routes say "Route complete!"; gold spins, blue stamps', ()=>{
 const src=read('src/route-complete.ts');
 assert.match(src,/stats\.kind==='rolling'\?'Route complete!':'Climb complete!'/);
 assert.match(src,/\(gold\?spin:stamp\)/);
 assert.match(src,/Routes completed/);assert.match(src,/Climbs completed/);
 const main=read('src/main.ts');
 assert.match(main,/const finish=finishRoute\(id,end,\{seconds,resumed\}\)/);
 assert.match(main,/void showCatalogueFinish\(id,kind,finish,end\)/);
 assert.match(main,/resumed:startMeters>0/);
});
