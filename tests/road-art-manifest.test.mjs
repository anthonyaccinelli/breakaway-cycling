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

test('Nov 24: forest backdrop has trees on near.png and foreground trees are set up',async()=>{
 const {inflateSync}=await import('node:zlib');
 // near.png must not be the old fully transparent placeholder (the game skips that).
 const png=readFileSync(new URL('forest/near.png',root));
 assert.equal(png.toString('ascii',12,16),'IHDR');
 assert.equal(png.readUInt32BE(16),2320);assert.equal(png.readUInt32BE(20),430);
 let off=8,idat=[];while(off<png.length){const len=png.readUInt32BE(off),type=png.toString('ascii',off+4,off+8);
  if(type==='IDAT')idat.push(png.subarray(off+8,off+8+len));off+=12+len;}
 const raw=inflateSync(Buffer.concat(idat));
 let opaque=0;for(let i=0;i<raw.length;i+=97)if(raw[i]>=128)opaque++;
 assert.ok(opaque>100,'near.png has painted pixels');
 for(const biome of ['forest','mountain','coast']){
  const fg=manifest.biomes[biome].foreground;
  assert.ok(fg&&fg.files.length&&fg.scale>=8&&fg.chance>0&&fg.chance<.6,biome+' foreground trees');
  for(const f of fg.files)assert.ok(existsSync(new URL(biome+'/'+f,root)),biome+'/'+f);
 }
});
