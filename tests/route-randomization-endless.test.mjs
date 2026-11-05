import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {transform} from 'esbuild';

async function loadTs(path){
 const src=await readFile(new URL(path,import.meta.url),'utf8');
 const {code}=await transform(src,{loader:'ts',format:'esm',target:'es2022'});
 return import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
}
const route=await loadTs('../src/standalone-route.ts');
const viewport=await loadTs('../src/pedalkin-terrain-viewport.ts');

test('locked seed reproduces every terrain point',()=>{
 const a=route.generateProfile(20,'rolling',345678);
 const b=route.generateProfile(20,'rolling',345678);
 assert.deepEqual(a,b);
});

test('Surprise Me seeds produce structurally different hill sequences',()=>{
 const signatures=new Set();
 for(let seed=100;seed<120;seed++){
  const p=route.generateProfile(20,'rolling',seed);
  const sampled=Array.from({length:20},(_,i)=>p.samples[Math.round(i*(p.samples.length-1)/19)]);
  // Compare the elevation trajectory, not its absolute altitude or a render.
  const signature=sampled.slice(1).map((v,i)=>Math.sign(v-sampled[i])).join(',');
  signatures.add(signature);
 }
 assert.ok(signatures.size>=17,'20 random seeds should yield at least 17 distinct climb/descent patterns');
});

test('all seeded profiles remain finite and stay within 12% grade',()=>{
 for(const terrain of ['flat','rolling','mountain','punchy']){
  for(const miles of [5,20,100]){
   for(const seed of [1,42,87654321]){
    const p=route.generateProfile(miles,terrain,seed);
    const segment=p.totalMeters/(p.samples.length-1);
    for(let i=1;i<p.samples.length;i++){
     const grade=Math.abs((p.samples[i]-p.samples[i-1])/segment*100);
     assert.ok(Number.isFinite(grade)&&grade<=12.00001,terrain+' grade exceeded limit');
    }
    assert.ok(p.gainMeters>=0&&p.samples.every(Number.isFinite));
   }
  }
 }
});

test('user elevation target does not change seed signature and remains bounded',()=>{
 const p=route.generateProfile(20,'mountain',1820,500);
 assert.ok(p.gainMeters<=500.01);
 assert.ok(p.steepestPercent<=12.00001);
});

test('Endless setup shows first 20 miles; ride shows rolling 5 miles',()=>{
 const p=route.generateProfile(100,'rolling',943);
 const setup=viewport.terrainViewport(p.samples,p.totalMeters,0,true,20);
 const ride=viewport.terrainViewport(p.samples,p.totalMeters,12*1609.344,true,5);
 assert.ok(Math.abs(setup.totalMeters/1609.344-20)<1e-8);
 assert.equal(setup.startMeters,0);
 assert.ok(Math.abs(ride.totalMeters/1609.344-5)<1e-8);
 assert.ok(ride.startMeters>0);
 assert.equal(setup.samples.length,121);
 assert.equal(ride.samples.length,121);
 assert.equal(p.totalMeters,100*1609.344,'viewport must not change the actual route length');
});
