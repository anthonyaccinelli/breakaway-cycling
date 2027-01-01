import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const read=(p)=>readFile(new URL('../'+p,import.meta.url),'utf8');

test('all four Illustrator artboards are Pedalkin-branded and retain editable text',async()=>{
 for(const file of ['route-v2.svg','route-v3.svg','explore.svg','encounter.svg']){
  const svg=await read('public/pedalkin/'+file);
  assert.match(svg,/<svg\b/);
  assert.match(svg,/>PEDALKIN<\/tspan>/);
  assert.doesNotMatch(svg,/spokemon/i);
  assert.match(svg,/<text\b/);
  if(file==='explore.svg'||file==='encounter.svg'){
   assert.match(svg,/>PEDALKIN TRUST<\/tspan>/);
   assert.match(svg,/>CALORIES \(EST\.\)<\/tspan>/);
  }
 }
});
test('visible Buddy, collection, portable save and font branding use Pedalkin',async()=>{
 for(const path of ['src/pedalkin-ride.ts','src/standalone.ts','src/pedalkin-universal-font.css']){
  const source=await read(path);
  assert.doesNotMatch(source,/(?:No|caught|your|from|old site|game screen) Spokemon\b/i);
 }
 const ride=await read('src/pedalkin-ride.ts');
 assert.match(ride,/openPedaldex/);
 const dex=await read('src/pedaldex.ts');
 assert.match(dex,/SPINDLKIN COLLECTED/);
 assert.match(dex,/TOTAL_PINE_FOREST=40/);
 assert.match(dex,/getCollection/);
 assert.match(ride,/Choose a caught Spindlkin below/);
 const font=await read('src/pedalkin-universal-font.css');
 assert.match(font,/font-family:"Pedalkin Minecraft"/);
 assert.doesNotMatch(font,/Spokemon Minecraft/);
});
test('backwards-compatible collection and companion storage keys remain unchanged',async()=>{
 const save=await read('src/portable-save.ts');
 for(const value of ['spokemon-portable-save','spokemon-caught-v1','spokemon-buddy-v1','spokemon-input-choice-v1']){
  assert.ok(save.includes(value),value+' compatibility missing');
 }
});
