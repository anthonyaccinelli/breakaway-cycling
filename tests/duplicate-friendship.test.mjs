import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {readFile} from 'node:fs/promises';

async function load(){
 const result=await build({entryPoints:[new URL('../src/pedalkin-friendship.ts',import.meta.url).pathname],
  bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'));
}
test('first capture adds a single species without bonus XP',async()=>{
 const {applyFriendshipCapture}=await load();
 const collection=[];
 const result=applyFriendshipCapture(collection,{id:'dear',name:'Dear',rarity:'common'},'2026-11-03T00:00:00Z');
 assert.deepEqual({duplicate:result.duplicate,bonusXp:result.bonusXp,totalCaptures:result.totalCaptures},
  {duplicate:false,bonusXp:0,totalCaptures:1});
 assert.equal(collection.length,1);
 assert.equal(collection[0].xp,0);
});
test('all duplicate rarities award correct XP to captured species only',async()=>{
 const {applyFriendshipCapture,DUPLICATE_FRIENDSHIP_XP}=await load();
 const expectations=[['common',75],['uncommon',125],['rare',200],['extremely rare',350]];
 const collection=[{id:'buddy',name:'Buddy',capturedAt:'2026',count:1,xp:81}];
 for(let i=0;i<expectations.length;i++){
  const [rarity,bonus]=expectations[i];
  const id='species'+i;
  collection.push({id,name:id,capturedAt:'2026',count:1,xp:40});
  const result=applyFriendshipCapture(collection,{id,name:id,rarity});
  assert.equal(result.bonusXp,bonus);
  assert.equal(DUPLICATE_FRIENDSHIP_XP[rarity],bonus);
  assert.equal(result.totalCaptures,2);
  assert.equal(collection.find(c=>c.id===id).xp,40+bonus);
  assert.equal(collection.filter(c=>c.id===id).length,1);
 }
 assert.equal(collection[0].xp,81,'active buddy must not receive a different species bonus');
});
test('repeated captures persist count and level-ups from previously earned pedaling XP',async()=>{
 const {applyFriendshipCapture,friendshipProgress}=await load();
 const collection=[{id:'hedgie',name:'Hedgie',capturedAt:'legacy',count:3,xp:100}];
 const first=applyFriendshipCapture(collection,{id:'hedgie',name:'Hedgie',rarity:'common'});
 assert.equal(first.levelBefore,1);
 assert.equal(first.levelAfter,2);
 assert.equal(first.creature.xp,175);
 assert.equal(first.totalCaptures,4);
 const second=applyFriendshipCapture(collection,{id:'hedgie',name:'Hedgie',rarity:'common'});
 assert.equal(second.totalCaptures,5);
 assert.equal(collection.length,1);
 const saved=JSON.parse(JSON.stringify(collection));
 assert.equal(saved[0].count,5);
 assert.equal(saved[0].xp,250);
 assert.equal(friendshipProgress(saved[0].xp).level,2);
});
test('legacy records missing xp retain counts and gain duplicate rewards',async()=>{
 const {applyFriendshipCapture}=await load();
 const collection=[{id:'dear',name:'Dear',capturedAt:'legacy',count:7}];
 const result=applyFriendshipCapture(collection,{id:'dear',name:'Dear',rarity:'common'});
 assert.equal(result.totalCaptures,8);
 assert.equal(result.creature.xp,75);
});
test('real captures persist rewards while simulated captures only affect temporary preview state',async()=>{
 const code=await readFile(new URL('../src/spokemon-playable.ts',import.meta.url),'utf8');
 const preview=code.split('function saveCreature():CaptureResult|undefined{')[1]
  .split('const result=applyFriendshipCapture(collection,species);')[0];
 assert.match(preview,/if\(isPreviewSession\(\)\)/);
 assert.match(preview,/previewCollection\.push\(captured\)/);
 assert.match(preview,/previewBuddyId=species\.id/);
 assert.match(preview,/return \{duplicate,bonusXp:0/);
 assert.doesNotMatch(preview,/localStorage\.setItem/);
 assert.match(code,/applyFriendshipCapture\(collection,species\)/);
 assert.match(code,/captureResult=saveCreature\(\)\?\?null;/);
 assert.match(code,/if\(outcome\)return;/,'repeated success cannot award a reward twice');
});
