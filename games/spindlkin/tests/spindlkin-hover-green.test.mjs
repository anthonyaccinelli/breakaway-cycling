import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {transform} from 'esbuild';

const source=await readFile(new URL('../src/spindlkin-svg-hover.ts',import.meta.url),'utf8');
const css=await readFile(new URL('../src/pedalkin-combined.css',import.meta.url),'utf8');
const svg=await readFile(new URL('../public/pedalkin/SETUP_EXPLORE_ENCOUNTER_RouteDevices.svg',import.meta.url),'utf8');
const {code}=await transform(source,{loader:'ts',format:'esm',target:'es2022'});
const {HOVER_GREEN,getAuthoredHoverRects}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));

test('button hover color matches specified green exactly',()=>{
 assert.equal(HOVER_GREEN,'#9eca96');
});
test('every route/device button targets a real authored Illustrator rectangle',()=>{
 for(const [kind,names] of [
  ['action',['generate','surprise','endless','gpx','devices','start']],
  ['device',['trainer','hr','cadence','power','shifting']]
 ]){
  for(const name of names){
   const rects=getAuthoredHoverRects(kind,name);
   assert.ok(rects.length>0,kind+' '+name+' has no target');
   for(const {x,y} of rects){
    assert.match(svg,new RegExp('<rect[^>]*x="'+x.replace('.','\\.')+'"[^>]*y="'+y.replace('.','\\.')+'"'),
     'no native Illustrator rect for '+name+' at '+x+','+y);
   }
  }
 }
});
test('the control overlays have no protruding yellow shadows or outlines on hover',()=>{
 assert.match(css,/pk-combined-hit:is\(:hover,:focus-visible\)/);
 assert.match(css,/pk-combined-device:is\(:hover,:focus-visible\)/);
 assert.match(css,/box-shadow:none!important/);
 assert.match(css,/outline:none!important/);
 assert.match(css,/background:#9eca96!important/);
});
test('source SVG stays untouched: recoloring is runtime-only',()=>{
 assert.match(source,/node\.style\.setProperty\('fill',HOVER_GREEN\)/);
 assert.match(source,/node\.style\.removeProperty\('fill'\)/);
 assert.ok(!source.includes('outerHTML'));
 assert.ok(!source.includes('innerHTML'));
 assert.ok(!source.includes('setAttribute(\'stroke\''));
});
