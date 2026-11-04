import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';

async function load(name){
 const output=await build({entryPoints:[new URL('../src/'+name+'.ts',import.meta.url).pathname],
   bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(output.outputFiles[0].contents).toString('base64'));
}

test('Pine Forest has exactly 40 unique species, split 30 wild and 10 egg-exclusive by the approved rarity matrix',async()=>{
 const {PINE_FOREST_SPOKEMON:species,PINE_FOREST_WILD,normalizedRarity,RARITY_WEIGHTS}=await load('pedalkin-creatures');
 const {EGG_TIERS,EGG_EXCLUSIVE_IDS}=await load('pedalkin-eggs');
 const expected={common:[15,4],uncommon:[10,3],rare:[4,2],mystic:[1,1]};
 assert.equal(species.length,40);
 assert.equal(new Set(species.map(s=>s.id)).size,40,'every creature has a unique stable ID');
 assert.equal(PINE_FOREST_WILD.length,30);
 assert.equal(EGG_EXCLUSIVE_IDS.size,10);
 const wild=species.filter(s=>s.weight>0);
 const eggs=species.filter(s=>EGG_EXCLUSIVE_IDS.has(s.id));
 assert.equal(eggs.length,10);
 assert.equal(species.filter(s=>s.weight===0).length,10);
 for(const [rarity,[wildCount,eggCount]] of Object.entries(expected)){
  assert.equal(wild.filter(s=>normalizedRarity(s.rarity)===rarity).length,wildCount,rarity+' wild count');
  assert.equal(eggs.filter(s=>normalizedRarity(s.rarity)===rarity).length,eggCount,rarity+' egg count');
  for(const c of wild.filter(s=>normalizedRarity(s.rarity)===rarity))
   assert.equal(c.weight,RARITY_WEIGHTS[rarity],c.name+' encounter weight');
 }
 for(const c of eggs)assert.equal(c.weight,0,c.name+' egg-exclusive weight');
 for(const tier of Object.values(EGG_TIERS))
  for(const id of tier.species)assert.ok(eggs.find(c=>c.id===id),id+' has hatchable creature');
 const eggTierRarities=[['woodland','common'],['mossy','uncommon'],['ancient','rare'],['mystic','mystic']];
 for(const [tier,rarity] of eggTierRarities)
  for(const id of EGG_TIERS[tier].species)
   assert.equal(normalizedRarity(species.find(s=>s.id===id).rarity),rarity,id+' egg tier rarity');
});

test('Existing live creature IDs and custom art paths stay intact',async()=>{
 const {PINE_FOREST_SPOKEMON:species}=await load('pedalkin-creatures');
 const oldWild=['pipcone','mossprout','dear','peary','fernie','fernbit','hedgie',
  'hootwig','bumblebark','glimmoth','pebblit','mossgob','shroomble','elderoot'];
 const oldEggs=['spriglet','acornel','pinelet','twiglet','bramblekin','lichenling','dewfern','rootwarden','stonebloom','lumireign'];
 for(const id of [...oldWild,...oldEggs])assert.ok(species.some(c=>c.id===id),id+' still exists');
 for(const id of ['dear','peary','fernie','hedgie','mossgob'])
  assert.ok(species.find(c=>c.id===id).artSrc?.startsWith('/pedalkin/creatures/'),id+' approved image retained');
});

test('The weighted encounter selector never selects egg-only species and exposes all 30 wild species',async()=>{
 const {choosePineForestSpokemon,PINE_FOREST_WILD,normalizedRarity}=await load('pedalkin-creatures');
 const {EGG_EXCLUSIVE_IDS}=await load('pedalkin-eggs');
 const counts={common:0,uncommon:0,rare:0,mystic:0};
 const visited=new Set();
 for(let i=0;i<100000;i++){
  const c=choosePineForestSpokemon(()=>((i+.5)/100000));
  assert.ok(!EGG_EXCLUSIVE_IDS.has(c.id),'wild selector never yields '+c.id);
  visited.add(c.id);counts[normalizedRarity(c.rarity)]++;
 }
 assert.equal(visited.size,PINE_FOREST_WILD.length);
 assert.ok(counts.common>65000&&counts.common<73000,JSON.stringify(counts));
 assert.ok(counts.uncommon>24000&&counts.uncommon<29000,JSON.stringify(counts));
 assert.ok(counts.rare>3000&&counts.rare<5500,JSON.stringify(counts));
 assert.ok(counts.mystic>100&&counts.mystic<400,JSON.stringify(counts));
 for(const value of [0,1,NaN,-5,3])assert.ok(PINE_FOREST_WILD.some(x=>x.id===choosePineForestSpokemon(()=>value).id));
});

test('Mystic retains the prior top-tier duplicate Friendship XP reward',async()=>{
 const {DUPLICATE_FRIENDSHIP_XP}=await load('pedalkin-friendship');
 assert.equal(DUPLICATE_FRIENDSHIP_XP.mystic,350);
 assert.equal(DUPLICATE_FRIENDSHIP_XP['extremely rare'],350);
});
