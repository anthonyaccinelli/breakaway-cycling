import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {build} from 'esbuild';

const artwork=[
 ['SETUP_EXPLORE_ENCOUNTER_RouteDevices.svg',6],
 ['SETUP_EXPLORE_ENCOUNTER_Explore.svg',1],
 ['SETUP_EXPLORE_ENCOUNTER_Encounter.svg',1]
];
test('all three submitted Illustrator artboards stay original and full HD',async()=>{
 for(const [name,imageCount] of artwork){
  const source=await readFile(new URL('../public/pedalkin/'+name,import.meta.url),'utf8');
  assert.match(source,/viewBox="0 0 1920 1080"/);
  assert.match(source,/SPINDLKIN/);
  assert.equal((source.match(/<image\s/g)||[]).length,imageCount,name);
  assert.ok(!source.includes('pk-recreated'));
 }
});
test('new artboards have externally linked Illustrator PNG resources',async()=>{
 for(const [name] of artwork){
  const source=await readFile(new URL('../public/pedalkin/'+name,import.meta.url),'utf8');
  assert.match(source,/SETUP_EXPLORE_ENCOUNTER_(Explore|Encounter|RouteDevices)-[1-6]\.png/);
 }
});
test('approved artboards are the default with the legacy layout still available explicitly',async()=>{
 const setup=await readFile(new URL('../src/pedalkin-combined.ts',import.meta.url),'utf8');
 const ride=await readFile(new URL('../src/pedalkin-ride.ts',import.meta.url),'utf8');
 const engine=await readFile(new URL('../src/spokemon-playable.ts',import.meta.url),'utf8');
 assert.match(setup,/get\('artboard'\)!=='legacy'/);
 assert.match(setup,/SETUP_EXPLORE_ENCOUNTER_RouteDevices\.svg/);
 assert.match(ride,/exactSubmittedTriple\?submittedArtworkPaths/);
 assert.match(engine,/!\['legacy','encounter-03'\]\.includes/);
 assert.match(engine,/paintSubmittedSvg/);
});
test('SVG input-binding renderer preserves author artboards and clips only the forest preview',async()=>{
 const source=await readFile(new URL('../src/spindlkin-submitted-artboards.ts',import.meta.url),'utf8');
 // The live renderer now imports the pure biome-name table. Bundle imports
 // for the test's in-memory ESM URL rather than leaving a relative specifier.
 const result=await build({entryPoints:[new URL('../src/spindlkin-submitted-artboards.ts',import.meta.url).pathname],
  bundle:true,write:false,format:'esm',platform:'neutral',target:'es2022'});
 const mod=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(mod.submittedArtworkPaths.explore,'pedalkin/SETUP_EXPLORE_ENCOUNTER_Explore.svg');
 assert.equal(mod.submittedArtworkPaths.encounter,'pedalkin/SETUP_EXPLORE_ENCOUNTER_Encounter.svg');
 // Dynamic text values and one landscape clip mask are intentional DOM
 // updates to the rendered preview, not modifications to Illustrator exports.
 assert.ok(!source.includes('replaceChildren'));
 assert.ok(!source.includes('innerHTML'));
 assert.match(source,/width:1160,height:700/);
 assert.match(source,/createElementNS\(ns,'clipPath'\)/);
 assert.match(source,/sizeEncounterLeftReadouts/);
});

