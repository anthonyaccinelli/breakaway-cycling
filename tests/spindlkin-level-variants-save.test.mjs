import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {readFile} from 'node:fs/promises';
async function load(path){
 const built=await build({entryPoints:[new URL(path,import.meta.url).pathname],
  bundle:true,platform:'node',format:'esm',target:'es2022',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(built.outputFiles[0].text).toString('base64'));
}
test('Level variants activate at exact 20 / 50 / 100 milestones and nowhere else',async()=>{
 const {colorMilestone,getSpindlkinPalette}=await load('../src/spindlkin-level-palettes.ts');
 for(const [level,expected] of [[1,0],[19,0],[20,20],[49,20],[50,50],[99,50],[100,100],[500,100]])
  assert.equal(colorMilestone(level),expected);
 for(const species of ['dear','fernie','mossgob']){
  assert.equal(getSpindlkinPalette(species,1),null);
  for(const lvl of [20,50,100])assert.ok(getSpindlkinPalette(species,lvl)?.size>0);
 }
 for(const id of ['pipcone','mooncap','lumiwing'])assert.equal(getSpindlkinPalette(id,100),null);
});
test('Approved recoloring preserves alpha, unmatched pixels and black outlines',async()=>{
 const {getSpindlkinPalette,recolorSpindlkinPixels}=await load('../src/spindlkin-level-palettes.ts');
 for(const [id,initial] of [['dear',[217,154,97]],['fernie',[113,200,112]],['mossgob',[80,203,78]]]){
  for(const level of [20,50,100]){
   const original=Uint8ClampedArray.from([...initial,255,0,0,0,255,...initial,0,43,55,67,128]);
   recolorSpindlkinPixels(original,getSpindlkinPalette(id,level));
   assert.notDeepEqual([...original.slice(0,3)],initial);
   assert.deepEqual([...original.slice(4,8)],[0,0,0,255]);
   assert.deepEqual([...original.slice(8,12)],[...initial,0]);
   assert.deepEqual([...original.slice(12,16)],[43,55,67,128]);
  }
 }
});
test('Real buddy art uses milestone tier without modifying gold or species collection keys',async()=>{
 const game=await readFile(new URL('../src/spokemon-playable.ts',import.meta.url),'utf8');
 const creature=await readFile(new URL('../src/pedalkin-creature-art.ts',import.meta.url),'utf8');
 assert.match(game,/getBuddyVariantForSession=\(\)=>isPreviewSession\(\)\?previewBuddyVariant:selectedBuddyVariant/);
 assert.match(game,/buddyColorTier=getBuddyVariantForSession\(\)==='golden'\?0:colorMilestone\(buddyLevel\)/);
 assert.match(game,/addWorkingCreatureSilhouette\(sprite,getBuddyVariantForSession\(\)==='golden'\?/);
 assert.match(creature,/species.variant==='golden'\?undefined:species.id,friendshipLevel/);
});
