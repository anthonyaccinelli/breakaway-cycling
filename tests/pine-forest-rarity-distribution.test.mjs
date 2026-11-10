import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {readFile} from 'node:fs/promises';

async function load(name){
 const built=await build({entryPoints:[new URL('../src/'+name+'.ts',import.meta.url).pathname],
  bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(built.outputFiles[0].contents).toString('base64'));
}

test('only 16 artist-illustrated Pine Forest species are playable while the 40-species plan stays future scope',async()=>{
 const {PINE_FOREST_SPOKEMON:species,PINE_FOREST_WILD,normalizedRarity,RARITY_WEIGHTS,choosePineForestSpokemon}=await load('pedalkin-creatures');
 const {EGG_EXCLUSIVE_IDS,EGG_TIERS,previewHatchSpeciesId}=await load('pedalkin-eggs');
 const {PREVIEW_UPLOADED_PIXEL_ART}=await load('pedalkin-preview-uploaded-art');
 assert.equal(species.length,16);
 assert.equal(PINE_FOREST_WILD.length,16);
 assert.equal(new Set(species.map(s=>s.id)).size,16);
 assert.equal(EGG_EXCLUSIVE_IDS.size,10,'all future egg-exclusive ids remain reserved');
 for(const [rarity,expected] of Object.entries({common:10,uncommon:2,rare:3,mystic:1}))
  assert.equal(species.filter(s=>normalizedRarity(s.rarity)===rarity).length,expected,rarity+' count');
 for(const item of species){
  assert.ok(item.artSrc?.startsWith('pedalkin/creatures/'),item.name+' has uploaded art');
  assert.ok(!EGG_EXCLUSIVE_IDS.has(item.id),item.name+' is not an unillustrated egg-exclusive');
  assert.equal(item.weight,RARITY_WEIGHTS[normalizedRarity(item.rarity)],item.name+' weighted by rarity');
  const embedded=PREVIEW_UPLOADED_PIXEL_ART[item.artSrc];
  const bytes=embedded?Buffer.from(embedded,'base64'):
   await readFile(new URL('../public/'+item.artSrc,import.meta.url));
  assert.deepEqual([...bytes.subarray(0,8)],[137,80,78,71,13,10,26,10],item.name+' original PNG');
  assert.ok(bytes.length>200,item.name+' PNG contains pixels');
 }
 for(const id of EGG_EXCLUSIVE_IDS)assert.ok(species.some(s=>s.id===id)===false,id+' remains hidden');
 for(const tier of Object.values(EGG_TIERS))
  for(const id of tier.species)assert.ok(species.some(s=>s.id===previewHatchSpeciesId(id)),id+' has an illustrated temporary hatch');
 const observed=new Set();
 const total=PINE_FOREST_WILD.reduce((n,s)=>n+s.weight,0);
 for(let i=0;i<PINE_FOREST_WILD.length;i++){
  const before=PINE_FOREST_WILD.slice(0,i).reduce((n,s)=>n+s.weight,0);
  observed.add(choosePineForestSpokemon(()=>(before+PINE_FOREST_WILD[i].weight/2)/total).id);
 }
 assert.equal(observed.size,16,'every playable species can spawn and every spawn has art');
});

test('mystic duplicate XP is unchanged',async()=>{
 const {DUPLICATE_FRIENDSHIP_XP}=await load('pedalkin-friendship');
 assert.equal(DUPLICATE_FRIENDSHIP_XP.mystic,350);
 assert.equal(DUPLICATE_FRIENDSHIP_XP['extremely rare'],350);
});
