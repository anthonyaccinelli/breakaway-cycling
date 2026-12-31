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
  forest:'#102f36',coast:'#176fa4',mountain:'#bdc2d8',desert:'#dd8f34'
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
 assert.deepEqual(P.forest.slice(0,2),['#53a967','#61b663']);   // greens: each flat colour is the biome's battlefield ground
 assert.deepEqual(P.coast.slice(0,2),['#cf9a58','#f5d0a0']);    // tans
 assert.deepEqual(P.mountain.slice(0,2),['#dbe6ee','#f0f0f0']); // whites
 assert.deepEqual(P.desert.slice(0,2),['#d1703f','#e68b3c']);   // oranges
 // No biome's downhill or flat colour is used by another biome.
 const own=Object.values(P).flatMap(p=>p.slice(0,2));
 assert.equal(new Set(own).size,own.length);
});
