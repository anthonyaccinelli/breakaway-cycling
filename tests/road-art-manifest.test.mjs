import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';

const root=new URL('../public/pedalkin/biomes/side/',import.meta.url);
const manifest=JSON.parse(readFileSync(new URL('manifest.json',root),'utf8'));

test('roadside prop weights stay within one slot and every listed file exists',()=>{
 for(const [biome,spec] of Object.entries(manifest.biomes)){
  const total=spec.back.reduce((s,p)=>s+p.weight,0);
  assert.ok(total<=1.0001,biome+' roadside weights sum to '+total);
  for(const p of [...spec.back,...spec.front])for(const f of p.files)
   assert.ok(existsSync(new URL(biome+'/'+f,root)),biome+'/'+f+' is missing');
 }
});

test('Nov 24: forests are dense — pines fill most roadside slots and grow in clumps',()=>{
 const pine=manifest.biomes.forest.back.find(p=>p.name==='pine');
 assert.ok(pine.weight>=0.6,'forest pine weight '+pine.weight);
 assert.deepEqual(pine.cluster,[0,2]);
 const fir=manifest.biomes.mountain.back.find(p=>p.name==='fir');
 assert.ok(Array.isArray(fir.cluster)&&fir.cluster[1]>=1,'mountain firs clump');
 for(const [biome,spec] of Object.entries(manifest.biomes))
  for(const p of spec.back)if(p.cluster){
   assert.equal(p.cluster.length,2,biome+' '+p.name);
   assert.ok(p.cluster[0]>=0&&p.cluster[1]>=p.cluster[0]&&p.cluster[1]<=3,biome+' '+p.name+' cluster '+p.cluster);
  }
});
