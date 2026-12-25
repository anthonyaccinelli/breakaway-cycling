import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('each biome ships a 480x290 scene and a valid encounter frame inside it',async()=>{
 const frames=JSON.parse(await readFile(new URL('../public/pedalkin/biomes/scenes.json',import.meta.url),'utf8'));
 for(const biome of ['forest','coast','desert','mountain']){
  const png=await readFile(new URL(`../public/pedalkin/biomes/${biome}-scene.png`,import.meta.url));
  assert.deepEqual([...png.subarray(0,8)],[137,80,78,71,13,10,26,10],biome+' is a PNG');
  const w=png.readUInt32BE(16),h=png.readUInt32BE(20);
  assert.deepEqual([w,h],[480,290],biome+' scene size');
  const f=frames[biome];
  assert.ok(f&&Number.isInteger(f.x)&&Number.isInteger(f.y),biome+' frame set');
  assert.ok(f.x>=0&&f.y>=0&&f.x+240<=w&&f.y+135<=h,biome+' 240x135 frame fits inside the scene');
 }
});
