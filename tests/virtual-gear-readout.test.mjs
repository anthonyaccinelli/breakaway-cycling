import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('Explore and Encounter Illustrator panels display virtual gear instead of calories',async()=>{
 for(const scene of ['explore','encounter']){
  const svg=await readFile(new URL('../public/pedalkin/'+scene+'.svg',import.meta.url),'utf8');
  assert.match(svg,/translate\(52 738\.5\)[^>]*><tspan[^>]*>VIRTUAL GEAR<\/tspan>/);
  assert.match(svg,/translate\(48 778\.5\)[^>]*><tspan[^>]*>06 \/ 24<\/tspan>/);
  assert.doesNotMatch(svg,/CALORIES \(EST\.\)|984 KCAL/);
 }
});
test('Live ride updates only a real virtual gear and hides the value for traditional shifting',async()=>{
 const playable=await readFile(new URL('../src/spokemon-playable.ts',import.meta.url),'utf8');
 const standalone=await readFile(new URL('../src/standalone.ts',import.meta.url),'utf8');
 assert.match(playable,/translate\(48 778\.5\)/);
 assert.match(playable,/padStart\(2,'0'\)\+' \/ 24'/);
 assert.doesNotMatch(playable,/\+\s*' KCAL'/);
 assert.match(standalone,/gear:get<HTMLSelectElement>\('drivetrainMode'\)\.value==='virtual'\?gear:null/);
});
