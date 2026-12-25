import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {transform} from 'esbuild';

const source=await readFile(new URL('../src/spindlkin-biome-journey.ts',import.meta.url),'utf8');
const {code}=await transform(source,{loader:'ts',format:'esm',target:'es2022'});
const {generateBiomeTimeline,biomeAtDistance,describeJourney,BIOME_LABEL,BIOMES}=
 await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
const meters=1609.344;
const route=(miles,grade=2)=>Array.from({length:Math.ceil(miles*20)+1},(_,i)=>250+i*grade);

test('single biome mode never crosses a boundary, regardless of route length or seed',()=>{
 const samples=route(100);
 for(const biome of BIOMES){
  const plan=generateBiomeTimeline(samples,100*meters,83251,'single',biome);
  assert.equal(plan.stops.length,1);
  assert.equal(biomeAtDistance(plan,50*meters),biome);
 }
});
test('journey under five miles does not force arbitrary transitions',()=>{
 const plan=generateBiomeTimeline(route(4),4*meters,83251,'journey','forest');
 assert.equal(plan.stops.length,1);
});
test('a medium and long journey follows seeded, strictly increasing and spaced boundaries',()=>{
 for(const miles of [8,22,40,100]){
  const first=generateBiomeTimeline(route(miles),miles*meters,121212,'journey','forest');
  const second=generateBiomeTimeline(route(miles),miles*meters,121212,'journey','forest');
  assert.deepEqual(first,second,'seed replay changed');
  assert.ok(first.stops.length>=2,'no journey transition for '+miles+' mi');
  assert.equal(first.stops[0].startMeters,0);
  for(let i=1;i<first.stops.length;i++){
   assert.ok(first.stops[i].startMeters>first.stops[i-1].startMeters);
   assert.notEqual(first.stops[i].biome,first.stops[i-1].biome);
   assert.ok(first.stops[i].startMeters<miles*meters);
  }
 }
});
test('journey transitions follow adjacent ecosystems and reflect the route',()=>{
 const neighbors={
  coast:['forest'],forest:['coast','mountain','desert'],
  desert:['forest','mountain'],mountain:['forest','desert']
 };
 for(const seed of [1,42,999,70000023]){
  const plan=generateBiomeTimeline(route(100,5),100*meters,seed,'journey','coast');
  for(let i=1;i<plan.stops.length;i++)
   assert.ok(neighbors[plan.stops[i-1].biome].includes(plan.stops[i].biome));
 }
});
test('lookups do not advance prematurely; descriptions use correct biome labels',()=>{
 const plan=generateBiomeTimeline(route(30),30*meters,777,'journey','forest');
 assert.equal(biomeAtDistance(plan,0),'forest');
 const boundary=plan.stops[1].startMeters;
 assert.equal(biomeAtDistance(plan,boundary-.1),'forest');
 assert.equal(biomeAtDistance(plan,boundary),plan.stops[1].biome);
 assert.equal(describeJourney(plan),plan.stops.map(x=>BIOME_LABEL[x.biome]).join(' → '));
});
test('generated biome planner does not change recorded route gradients or samples',()=>{
 const samples=route(60,3);
 const snapshot=[...samples];
 generateBiomeTimeline(samples,60*meters,119,'journey','forest');
 assert.deepEqual(samples,snapshot);
});
