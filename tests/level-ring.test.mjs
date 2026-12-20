import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const src=f=>readFile(new URL('../src/'+f,import.meta.url),'utf8');

test('the level ring is the shared Ride Breakaway file, unchanged', async()=>{
 const ring=await src('level-ring.js');
 assert.match(ring,/root\.LevelRing = \{ mount: mount/);
 assert.match(ring,/spindlkin: \{/);
});

test('Spindlkin mounts the level ring on the ride screen, top-left, while exploring only', async()=>{
 const fw=await src('spindlkin-fullwidth.ts');
 assert.match(fw,/import '\.\/level-ring\.js';/);
 assert.match(fw,/theme:'spindlkin',left:24,top:24/);
 assert.match(fw,/root\.dataset\.scene==='explore'/);
 assert.match(fw,/\.pk-fw-pause'\)\.hidden/);
});

test('shared XP can be added directly and a Pedalborn ride adds no second XP', async()=>{
 const store=new Map();
 globalThis.localStorage={getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)};
 globalThis.window=globalThis;
 await import('../src/ride-character.js?level-ring');
 const RC=globalThis.RideCharacter;
 assert.equal(Math.round(RC.addXp(630)),630);
 assert.equal(RC.levelInfo(RC.load().xp).rawLevel,2);
 assert.equal(Math.round(RC.raiseXpTo(100)),630);
 assert.equal(RC.awardRide({game:'pedalborne',samples:Array(600).fill(200),ftp:250}).xp,0);
});
