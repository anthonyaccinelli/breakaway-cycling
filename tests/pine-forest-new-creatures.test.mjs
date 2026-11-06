import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {readFile, stat} from 'node:fs/promises';

async function catalogue(){
 const result=await build({entryPoints:[new URL('../src/pedalkin-creatures.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'));
}

test('Peary, Fernie and Bob Moss are distinct common Pine Forest species with approved sprites',async()=>{
 const {PINE_FOREST_SPOKEMON}=await catalogue();
 const ids=new Set(PINE_FOREST_SPOKEMON.map(s=>s.id));
 assert.equal(ids.size,PINE_FOREST_SPOKEMON.length);
 for(const [id,name] of [['peary','Peary'],['fernie','Fernie'],['mossgob','Bob Moss']]){
  const species=PINE_FOREST_SPOKEMON.find(s=>s.id===id);
  assert.equal(species?.name,name);
  assert.equal(species.rarity,'common');
  assert.ok(species.weight>0,'species must be encounterable');
  assert.ok(species.artSrc?.startsWith('pedalkin/creatures/'));
  const sprite=new URL('../public/'+species.artSrc,import.meta.url);
  const data=await readFile(sprite);
  assert.deepEqual([...data.subarray(0,8)],[137,80,78,71,13,10,26,10]);
  assert.ok((await stat(sprite)).size>200);
 }
 assert.equal(PINE_FOREST_SPOKEMON.filter(s=>s.name==='Bob Moss').length,1);
});

test('weighted encounters can select all three additions',async()=>{
 const {PINE_FOREST_SPOKEMON,choosePineForestSpokemon}=await catalogue();
 const total=PINE_FOREST_SPOKEMON.reduce((sum,s)=>sum+s.weight,0);
 for(const id of ['peary','fernie','mossgob']){
  const before=PINE_FOREST_SPOKEMON.slice(0,PINE_FOREST_SPOKEMON.findIndex(s=>s.id===id)).reduce((sum,s)=>sum+s.weight,0);
  const target=PINE_FOREST_SPOKEMON.find(s=>s.id===id);
  assert.equal(choosePineForestSpokemon(()=> (before+target.weight/2)/total).id,id);
 }
});

