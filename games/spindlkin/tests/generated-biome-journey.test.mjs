// Generated rides cross the Spokebound world map (owner, Dec 31). The map itself is tested in the
// repository root, tests/ride-world.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';

async function load(entry){
 const result=await build({entryPoints:[new URL(entry,import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
}
const {layProfile,extendEndless,oneBiome}=await load('../src/spindlkin-world.ts');
const {generateProfile}=await load('../src/standalone-route.ts');
const {biomeAtDistance,describeJourney,normalizedMode,BIOME_LABEL,BIOMES}=await load('../src/spindlkin-biome-journey.ts');
const meters=1609.344;
const lay=(miles,seed,mode,start,endless=false)=>layProfile(generateProfile(miles,'rolling',seed),{mode,start,endless});

test('single biome mode never crosses a boundary, regardless of route length or seed',()=>{
 for(const biome of BIOMES)for(const seed of [3,83251]){
  const plan=lay(100,seed,'single',biome).biomeTimeline;
  assert.equal(plan.stops.length,1);
  assert.equal(biomeAtDistance(plan,50*meters),biome);
 }
});
test('a journey starts where it is told, and its changes are spaced, ordered and repeatable',()=>{
 for(const miles of [8,22,40,100])for(const start of BIOMES){
  const plan=lay(miles,121212,'journey',start).biomeTimeline;
  assert.deepEqual(plan,lay(miles,121212,'journey',start).biomeTimeline,'seed replay changed');
  assert.ok(plan.stops.length>=2,'no journey transition for '+miles+' mi');
  assert.deepEqual(plan.stops[0],{startMeters:0,biome:start});
  for(let i=1;i<plan.stops.length;i++){
   assert.ok(plan.stops[i].startMeters>plan.stops[i-1].startMeters+2*meters);
   assert.notEqual(plan.stops[i].biome,plan.stops[i-1].biome);
   assert.ok(plan.stops[i].startMeters<miles*meters);
  }
 }
});
test('journeys only go next door, never from the mountains to the coast, and never to Pedalborn’s Lair',()=>{
 const neighbors={coast:['forest'],forest:['coast','mountain','desert'],desert:['forest','mountain'],mountain:['forest','desert']};
 for(const seed of [1,42,999,70000023]){
  const plan=lay(200,seed,'journey','coast').biomeTimeline;
  for(let i=1;i<plan.stops.length;i++)assert.ok(neighbors[plan.stops[i-1].biome].includes(plan.stops[i].biome));
 }
});
test('the route climbs to where it goes: the mountains stand thousands of feet above the coast',()=>{
 const raw=generateProfile(100,'rolling',2),before=[...raw.samples],profile=layProfile(raw,{mode:'journey',start:'coast',endless:false});
 assert.deepEqual(raw.samples,before,'the generated hills themselves are untouched');
 assert.equal(profile.totalMeters,raw.totalMeters);assert.equal(profile.samples.length,raw.samples.length);
 const height=b=>{const at=profile.samples.filter((_,i)=>biomeAtDistance(profile.biomeTimeline,i/(raw.samples.length-1)*raw.totalMeters)===b);return at.reduce((a,c)=>a+c,0)/at.length;};
 assert.ok(height('coast')<250&&height('mountain')>1200,height('coast')+' '+height('mountain'));
 assert.equal(profile.biomeTimeline.seaLevel,3);
 const step=profile.totalMeters/(profile.samples.length-1);
 for(let i=1;i<profile.samples.length;i++)assert.ok(Math.abs(profile.samples[i]-profile.samples[i-1])/step<=.0901);
});
test('a wanted ascent is met, by easing the land if it must',()=>{
 for(const gain of [60,400,900]){
  const profile=layProfile(generateProfile(25,'rolling',44,gain),{mode:'journey',start:'forest',endless:false},gain);
  assert.ok(Math.abs(profile.gainMeters-gain)<gain*.06+10,gain+' '+profile.gainMeters);
 }
});
test('endless road goes on from where it was: no step in height, no change to what was already laid',()=>{
 for(const mode of ['journey','single']){
  let profile=lay(100,77,mode,'desert',true);
  const first=profile;
  for(let i=0;i<3;i++)profile=extendEndless(profile,generateProfile(100,'rolling',500+i));
  assert.equal(Math.round(profile.totalMeters/meters),400);
  assert.deepEqual(profile.samples.slice(0,first.samples.length),first.samples);
  assert.deepEqual(profile.biomeTimeline.stops.slice(0,first.biomeTimeline.stops.length),first.biomeTimeline.stops);
  const step=profile.totalMeters/(profile.samples.length-1);
  for(let i=1;i<profile.samples.length;i++)assert.ok(Math.abs(profile.samples[i]-profile.samples[i-1])/step<=.0905);
  assert.equal(profile.biomeTimeline.stops.length>1,mode==='journey');
 }
});
test('the epic climb runs from the coast to the snow',()=>{
 const plan=lay(20,9,'epic','forest').biomeTimeline;
 assert.deepEqual(plan.stops.map(s=>s.biome),['coast','forest','mountain']);
 assert.equal(normalizedMode('epic'),'epic');assert.equal(normalizedMode('anything'),'single');
});
test('lookups do not advance prematurely; descriptions use correct biome labels',()=>{
 const plan=lay(30,777,'journey','forest').biomeTimeline,boundary=plan.stops[1].startMeters;
 assert.equal(biomeAtDistance(plan,0),'forest');
 assert.equal(biomeAtDistance(plan,boundary-.1),'forest');
 assert.equal(biomeAtDistance(plan,boundary),plan.stops[1].biome);
 assert.equal(describeJourney(plan),plan.stops.map(x=>BIOME_LABEL[x.biome]).join(' → '));
 assert.equal(describeJourney(oneBiome('coast')),'COAST');
});
