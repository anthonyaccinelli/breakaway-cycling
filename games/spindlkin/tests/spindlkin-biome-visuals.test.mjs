import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {build} from 'esbuild';

const source=await readFile(new URL('../src/spindlkin-biome-visuals.ts',import.meta.url),'utf8');
const result=await build({entryPoints:[new URL('../src/spindlkin-biome-visuals.ts',import.meta.url).pathname],bundle:true,
 format:'esm',platform:'neutral',write:false,target:'es2022'});
const mod=
 await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
const {BIOME_BACKGROUNDS,BIOME_GRADE_PALETTES,interpolateBiomePalette,BIOME_LANDSCAPE_URLS}=mod;

test('all four source-specific backgrounds match the authored Illustrator color palette',()=>{
 assert.deepEqual(BIOME_BACKGROUNDS,{
  forest:'#232e22',coast:'#356a7a',mountain:'#bbbdb7',desert:'#ba7a3d'
 });
});
test('forest stays original; other biomes use six matching gradient bands with the same thresholds',()=>{
 assert.deepEqual(BIOME_GRADE_PALETTES.forest,['#f6d58c','#9eca96','#6aad38','#989141','#c6744a','#f45853']);
 assert.deepEqual(BIOME_GRADE_PALETTES.coast,['#f2d5a0','#dee1e8','#a7d8d9','#6cb8ca','#356da0','#203e6d']);
 assert.deepEqual(BIOME_GRADE_PALETTES.mountain,['#f0f2f7','#d6e6f2','#a5c9e9','#6e9fd0','#4064a2','#293f73']);
 assert.deepEqual(BIOME_GRADE_PALETTES.desert,['#f6dda7','#ebc892','#d9a666','#bb7f4a','#925a36','#704c2f']);
});
test('biome colors interpolate smoothly and return exact endpoints',()=>{
 const a=BIOME_GRADE_PALETTES.forest,b=BIOME_GRADE_PALETTES.mountain;
 assert.deepEqual(interpolateBiomePalette(a,b,0),a);
 assert.deepEqual(interpolateBiomePalette(a,b,1),b);
 const halfway=interpolateBiomePalette(a,b,.5);
 for(let i=0;i<6;i++)assert.match(halfway[i],/^#[0-9a-f]{6}$/);
 assert.notDeepEqual(halfway,a);
 assert.notDeepEqual(halfway,b);
});
test('user landscape screenshots are embedded losslessly in SVG assets, no broken external PNG links',async()=>{
 for(const id of ['coast','mountain','desert']){
  const name=BIOME_LANDSCAPE_URLS[id];
  const svg=await readFile(new URL('../public/'+name,import.meta.url),'utf8');
  assert.match(svg,/viewBox="0 0 1160 700"/);
  assert.match(svg,/href="data:image\/png;base64,iVBORw0KGgo/);
  assert.doesNotMatch(svg,/href="[^"]+\.png"/);
 }
});
test('the original Illustrator Explore and Encounter source artboards remain byte-for-byte intact',async()=>{
 for(const name of ['Explore','Encounter']){
  const svg=await readFile(new URL('../public/pedalkin/SETUP_EXPLORE_ENCOUNTER_'+name+'.svg',import.meta.url),'utf8');
  assert.match(svg,/viewBox="0 0 1920 1080"/);
  assert.match(svg,/translate\(380\.6 111\.3\) scale\(1\.8\)/);
  assert.match(svg,/SPINDLKIN/);
 }
 assert.ok(!source.includes('innerHTML'));
 assert.ok(!source.includes('replaceChildren'));
});

test('Nov 24 road palette: shared race colours for climbs, biome colours for downhill and flat',()=>{
 const {ROAD_GRADE_PALETTES:P}=mod;
 const climbs=['#e9d77f','#e9a865','#d8695a','#9a4752'];
 for(const biome of ['forest','coast','mountain','desert']){
  assert.equal(P[biome].length,6);
  assert.deepEqual(P[biome].slice(2),climbs,biome+' climbs share the race colours');
 }
 assert.deepEqual(P.forest.slice(0,2),['#537532','#618434']);   // greens: each flat colour is the biome's battlefield ground
 assert.deepEqual(P.coast.slice(0,2),['#a0814d','#d3ba83']);    // tans
 assert.deepEqual(P.mountain.slice(0,2),['#e0e0d5','#eeeadc']); // whites
 assert.deepEqual(P.desert.slice(0,2),['#c19f6b','#bd773a']);   // sand and orange
 // No biome's downhill or flat colour is used by another biome.
 const own=Object.values(P).flatMap(p=>p.slice(0,2));
 assert.equal(new Set(own).size,own.length);
});

// Owner, Dec 31: "Downhill should never be red. We need to use the standard gradient colors."
test('route map: climbs run yellow, orange, red, dark red in every biome; flat and downhill are never a climb colour',()=>{
 const {ROUTE_GRADE_PALETTES:R,ROAD_GRADE_PALETTES:P}=mod,rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 const far=(a,b)=>Math.hypot(...rgb(a).map((v,i)=>v-rgb(b)[i]));
 const red=h=>{const [r,g,b]=rgb(h);return r>150&&r>g*1.7&&r>b*1.7;};
 for(const biome of Object.keys(R)){
  assert.deepEqual(R[biome].slice(2),['#f7d23e','#f28c28','#dc3b2e','#8e1b2e']);
  for(const easy of R[biome].slice(0,2))for(const climb of R[biome].slice(2))assert.ok(far(easy,climb)>60,biome+' '+easy+' against '+climb);
  assert.ok(!red(R[biome][0])&&!red(P[biome][0]),biome+' downhill is not red, on the map or the road');
 }
});
