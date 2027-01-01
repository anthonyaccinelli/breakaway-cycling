import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
async function load(path){
 const r=await build({entryPoints:[new URL(path,import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].contents).toString('base64'));
}
test('Endless profile always displays five miles, without changing input terrain',async()=>{
 const {terrainViewport}=await load('../src/pedalkin-terrain-viewport.ts');
 const route=Array.from({length:101},(_,i)=>100+i*2);
 const original=route.slice(),total=100*1609.344;
 const a=terrainViewport(route,total,0,true);
 assert.equal(a.windowed,true);
 assert.equal(a.totalMeters,5*1609.344);
 assert.equal(a.distanceMeters,0);
 assert.equal(a.samples.length,121);
 const b=terrainViewport(route,total,50*1609.344,true);
 assert.equal(b.totalMeters,a.totalMeters);
 assert.ok(Math.abs(b.distanceMeters-1609.344)<.0001,'rider follows one mile behind the window start');
 assert.ok(Math.abs(b.startMeters-49*1609.344)<.0001);
 assert.deepEqual(route,original,'source route remains unchanged');
 const c=terrainViewport(route,total,0,false);
 assert.equal(c.windowed,false);assert.equal(c.totalMeters,total);
});
test('Endless viewport scrolls and clamps at the route boundary',async()=>{
 const {terrainViewport}=await load('../src/pedalkin-terrain-viewport.ts');
 const samples=[0,100,25,60],meters=10*1609.344;
 const a=terrainViewport(samples,meters,9.8*1609.344,true);
 assert.ok(a.startMeters<=5*1609.344+.001);
 assert.equal(a.endMeters,meters);
 assert.ok(a.distanceMeters<=a.totalMeters);
});
test('TCX filename includes local date, biome, Endless mode, and miles safely',async()=>{
 const {pedalkinTcxFilename}=await load('../src/pedalkin-tcx-name.ts');
 const d=new Date(2026,10,4,15);
 assert.equal(pedalkinTcxFilename({date:d,biome:'Pine Forest',mode:'Endless',distanceMeters:16093.44}),
  'Spindlkin_Pine-Forest_Endless_10.0mi_2026-11-04.tcx');
 assert.doesNotMatch(pedalkinTcxFilename({date:d,biome:'Pine/Forest',mode:'<RIDE>',distanceMeters:0}),/[<>/]/);
});
test('Historical stats computed from valid recorded samples only',async()=>{
 const {summarizeSamples}=await load('../src/pedalkin-history.ts');
 const r=summarizeSamples([
  {t:1,distance:1,cadence:70,power:150,hr:110},
  {t:2,distance:2,cadence:80,power:250,hr:130},
  {t:3,distance:3,cadence:0,power:0,hr:0}
 ]);
 assert.deepEqual(r,{avgPower:200,maxPower:250,avgHeartRate:120,avgCadence:75});
});
