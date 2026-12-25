import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {readFile} from 'node:fs/promises';

async function catalogue(){
 const built=await build({entryPoints:[new URL('../src/pedalkin-creatures.ts',import.meta.url).pathname],
  bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(built.outputFiles[0].contents).toString('base64'));
}
// Nov 18 artist roster (names and biomes as labelled on the uploads). Rarities follow the Dec 19
// Spokebound patch spec, which gives every temperament all four rarities for Chainring Dungeons pets.
const ROSTER={
 forest:[['hushowl','Hushowl','rare'],['lanternmoth','Lanternmoth','mystic'],['pebblepup','Pebblepup','common']],
 coast:[['krablegs','Krablegs','uncommon'],['pb-jelly','PB Jelly','common'],['sealine','Sealine','uncommon'],
  ['oktokin','Oktokin','rare'],['seaswole','Seaswole','common'],['germwhale','Germwhale','rare']],
 desert:[['sandsneak','Sandsneak','common'],['scorpiyo','ScorpiYo','common'],['volcamel','Volcamel','uncommon']],
 mountain:[['sketi','Sketi','mystic']]
};

test('every new Spindlkin has its labelled biome, rarity, temperament and original 64px art',async()=>{
 const {BIOME_SPOKEMON,ALL_SPINDLKIN,RARITY_WEIGHTS,findSpindlkin,biomeOfSpindlkin}=await catalogue();
 assert.equal(new Set(ALL_SPINDLKIN.map(s=>s.id)).size,ALL_SPINDLKIN.length,'ids are unique across biomes');
 assert.equal(ALL_SPINDLKIN.length,29);
 for(const [biome,list] of Object.entries(ROSTER)){
  for(const [id,name,rarity] of list){
   const s=findSpindlkin(id);
   assert.ok(s,id+' exists');
   assert.equal(s.name,name);
   assert.equal(s.rarity,rarity,name+' rarity');
   assert.equal(s.weight,RARITY_WEIGHTS[rarity],name+' weight');
   assert.ok(['shy','curious','stubborn','gentle','playful'].includes(s.personality),name+' temperament');
   assert.equal(biomeOfSpindlkin(id),biome,name+' biome');
   assert.ok(BIOME_SPOKEMON[biome].some(x=>x.id===id));
   const bytes=await readFile(new URL('../public/'+s.artSrc,import.meta.url));
   assert.deepEqual([...bytes.subarray(0,8)],[137,80,78,71,13,10,26,10],name+' is a PNG');
   assert.equal(bytes.readUInt32BE(16),64,name+' width');
   assert.equal(bytes.readUInt32BE(20),64,name+' height');
  }
 }
 assert.equal(findSpindlkin('bob-moss')?.id,'mossgob','legacy alias still resolves');
});

test('encounters draw only from the rider\'s current biome, and every species can spawn',async()=>{
 const {biomeWild,chooseBiomeSpokemon,BIOME_SPOKEMON}=await catalogue();
 for(const biome of ['forest','coast','desert','mountain']){
  const pool=biomeWild(biome);
  assert.deepEqual(pool.map(s=>s.id),BIOME_SPOKEMON[biome].map(s=>s.id));
  const total=pool.reduce((n,s)=>n+s.weight,0);
  const seen=new Set();
  for(let i=0;i<pool.length;i++){
   const before=pool.slice(0,i).reduce((n,s)=>n+s.weight,0);
   seen.add(chooseBiomeSpokemon(biome,()=>(before+pool[i].weight/2)/total).id);
  }
  assert.equal(seen.size,pool.length,biome+' can spawn every species');
  for(let r=0;r<1;r+=.05)assert.ok(BIOME_SPOKEMON[biome].some(s=>s.id===chooseBiomeSpokemon(biome,()=>r).id),biome+' never spawns outsiders');
 }
 assert.ok(biomeWild('unknown').length>0,'unknown biome falls back to Pine Forest');
});

test('every temperament has a common, uncommon, rare and mystic Spindlkin (Chainring Dungeons pet boons)',async()=>{
 const {ALL_SPINDLKIN}=await catalogue();
 for(const t of ['gentle','shy','stubborn','curious','playful'])
  for(const r of ['common','uncommon','rare','mystic'])
   assert.ok(ALL_SPINDLKIN.some(s=>s.personality===t&&s.rarity===r),t+' has a '+r);
 const of=id=>ALL_SPINDLKIN.find(s=>s.id===id);
 assert.equal(of('germwhale').personality,'stubborn');
 assert.equal(of('starfern').personality,'stubborn');
 assert.equal(of('starfern').rarity,'mystic');
});
