import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildSync} from 'esbuild';
const bundle=entry=>import('data:text/javascript;base64,'+Buffer.from(buildSync({entryPoints:[entry],bundle:true,format:'esm',write:false,platform:'node',logLevel:'silent'}).outputFiles[0].text).toString('base64'));
const P=await bundle('src/route-progress.ts');
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const memory=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
const MI=1609.344;

test('a part-way ride is kept and offered next time (Big Sur: 18 of 25.7 mi)', ()=>{
 const s=memory(),total=25.7*MI;
 P.saveRouteProgress('big-sur',18*MI,total,s,1000);
 const p=P.routeProgress('big-sur',s);
 assert.equal(p.meters,18*MI);assert.equal(p.total,total);
 assert.equal(P.resumableMeters(p),18*MI);
 assert.ok(Math.abs((total-P.resumableMeters(p))/MI-7.7)<1e-9);
});

test('the next ride carries on and moves the saved position forward', ()=>{
 const s=memory(),total=25.7*MI;
 P.saveRouteProgress('big-sur',18*MI,total,s);
 P.saveRouteProgress('big-sur',22*MI,total,s);
 assert.equal(P.resumableMeters(P.routeProgress('big-sur',s)),22*MI);
});

test('reaching the end marks the route finished and nothing is offered to continue', ()=>{
 const s=memory(),total=25.7*MI;
 P.saveRouteProgress('big-sur',total-10,total,s,5000);
 const p=P.routeProgress('big-sur',s);
 assert.equal(p.finishedAt,5000);assert.equal(P.resumableMeters(p),0);
 // Riding it again part-way keeps the finish and offers the new position.
 P.saveRouteProgress('big-sur',5*MI,total,s,6000);
 assert.equal(P.routeProgress('big-sur',s).finishedAt,5000);
 assert.equal(P.resumableMeters(P.routeProgress('big-sur',s)),5*MI);
});

test('a tiny start is not worth keeping, start over forgets the position, and routes are kept apart', ()=>{
 const s=memory(),total=40*MI;
 P.saveRouteProgress('a',50,total,s);assert.equal(P.routeProgress('a',s),null);
 P.saveRouteProgress('a',10*MI,total,s);P.saveRouteProgress('b',3*MI,total,s);
 P.clearRouteProgress('a',s);
 assert.equal(P.routeProgress('a',s),null);
 assert.equal(P.resumableMeters(P.routeProgress('b',s)),3*MI);
 assert.equal(P.routeProgress('x',{getItem:()=>'not json',setItem(){}}),null);
});

test('nothing is saved during a ride; the end of the ride asks, and a ride to the end earns the badge', ()=>{
 const main=read('src/main.ts');
 assert.doesNotMatch(main,/function saveRideRecovery\(\)\{[^\n]*\n saveCatalogueProgress/);
 assert.match(main,/const card=catalogueRideEndCard\(\);if\(card\)\$\('rideSummary'\)\.append\(card\)/);
 const end=main.slice(main.indexOf('function catalogueRideEndCard'),main.indexOf('const escapeText'));
 assert.match(end,/if\(at>=end-50\)\{[\s\S]*?const finish=finishRoute\(id,end,\{seconds,resumed\}\);/);
 assert.match(end,/save\.onclick=\(\)=>\{saveRouteProgress\(id,at,end,undefined,undefined,\{seconds,resumed\}\)/);
 assert.doesNotMatch(end.slice(end.indexOf('skip.onclick')),/saveRouteProgress/);
 assert.match(end,/Save progress/);assert.match(end,/Don’t save/);
 // A crash mid-ride keeps which catalogue route it was, so the question still comes at the end.
 assert.match(main,/catalogueRouteId:catalogueRoute&&catalogueRoute\.points===points\?catalogueRoute\.id:null/);
 assert.match(main,/catalogueRoute=c\.catalogueRouteId\?\{id:c\.catalogueRouteId/);
 assert.match(main,/distance=startMeters;resetRideMetrics\(\)/);
 const ui=read('src/route-catalogue.ts');
 assert.match(ui,/Continue from mile/);assert.match(ui,/Start over/);assert.match(ui,/mi left · saved /);
});
