import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';

async function module(){
 const result=await build({entryPoints:[new URL('../src/spindlkin-save-slots.ts',import.meta.url).pathname],
  bundle:true,write:false,platform:'node',format:'esm',target:'es2022'});
 return import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
}
class MemoryStorage{
 entries=new Map();
 failKey=null;
 getItem(key){return this.entries.get(key)??null;}
 setItem(key,value){
  if(this.failKey===key){this.failKey=null;throw Error('Injected storage write failure');}
  this.entries.set(key,String(value));
 }
 removeItem(key){
  if(this.failKey===key){this.failKey=null;throw Error('Injected storage remove failure');}
  this.entries.delete(key);
 }
}
const dear={id:'dear',name:'Dear',count:1,xp:16000,capturedAt:'2026-11-01T00:00:00Z'};
const fernie={id:'fernie',name:'Fernie',count:1,xp:120000,capturedAt:'2026-11-02T00:00:00Z'};
const egg={id:'egg-forest',speciesId:'spriglet',name:'Woodland Egg',xp:899,requiredXp:900};
const captured=(storage)=>JSON.parse(storage.getItem('spokemon-caught-v1')||'[]');

test('Migrates existing legacy progress once into slot 1 without replacing live bytes',async()=>{
 const m=await module();const storage=new MemoryStorage();
 const raw=JSON.stringify([dear]);
 storage.setItem('spokemon-caught-v1',raw);
 storage.setItem('spokemon-buddy-v1','dear');
 storage.setItem('pedalkin-eggs-v1',JSON.stringify([egg]));
 storage.setItem('pedalkin-active-egg-v1','egg-forest');
 storage.setItem('pedalkin-buddy-variant-v1','standard');
 storage.setItem('spokemon-rides-v1','[{"distanceMeters":1000}]');
 const game=new m.LocalSaveSlots(storage);game.initialize();
 assert.equal(game.currentSlot(),1);
 assert.equal(storage.getItem('spokemon-caught-v1'),raw);
 assert.equal(game.listSlots()[0].discoveredSpecies,1);
 assert.equal(game.listSlots()[0].ownedEggs,1);
 assert.equal(game.listSlots()[0].buddyId,'dear');
 assert.equal(game.listSlots()[1].occupied,false);
 assert.equal(game.listSlots()[2].occupied,false);
 const backup=storage.getItem(m.LEGACY_SAVE_BACKUP_KEY);
 assert.match(backup,/"spokemon-portable-save"/);
 assert.equal(JSON.parse(backup).data['spokemon-caught-v1'],raw);
 assert.equal(storage.getItem('spokemon-rides-v1'),'[{"distanceMeters":1000}]');
 const after=new m.LocalSaveSlots(storage);after.initialize();
 assert.equal(after.listSlots()[0].discoveredSpecies,1);
 assert.equal(storage.getItem(m.LEGACY_SAVE_BACKUP_KEY),backup);
});

test('Three slots isolate collections, earned XP, buddy, egg species and incubation across switch and restart',async()=>{
 const m=await module(),store=new MemoryStorage();
 store.setItem('spokemon-caught-v1',JSON.stringify([dear]));
 store.setItem('spokemon-buddy-v1','dear');
 store.setItem('pedalkin-eggs-v1',JSON.stringify([egg]));
 store.setItem('pedalkin-active-egg-v1','egg-forest');
 store.setItem('spokemon-rides-v1','[{"id":"global-history"}]');
 store.setItem('pedalkin-seeded-routes-v1','[{"seed":1234}]');
 const game=new m.LocalSaveSlots(store);game.initialize();
 assert.equal(game.newGame(2),2);
 assert.equal(captured(store).length,0);
 assert.equal(store.getItem('spokemon-buddy-v1'),null);
 assert.equal(store.getItem('pedalkin-eggs-v1'),null);
 assert.equal(store.getItem('spokemon-rides-v1'),'[{"id":"global-history"}]');
 assert.equal(store.getItem('pedalkin-seeded-routes-v1'),'[{"seed":1234}]');
 store.setItem('spokemon-caught-v1',JSON.stringify([fernie]));
 store.setItem('spokemon-buddy-v1','fernie');
 store.setItem('pedalkin-eggs-v1','[]');
 assert.equal(game.syncActive(),true);
 assert.equal(game.listSlots()[1].discoveredSpecies,1);
 assert.equal(game.loadGame(1),true);
 assert.equal(captured(store)[0].id,'dear');
 assert.equal(captured(store)[0].xp,16000);
 assert.equal(store.getItem('spokemon-buddy-v1'),'dear');
 assert.equal(JSON.parse(store.getItem('pedalkin-eggs-v1'))[0].speciesId,'spriglet');
 assert.equal(JSON.parse(store.getItem('pedalkin-eggs-v1'))[0].xp,899);
 assert.equal(game.newGame(3),3);
 assert.equal(game.listSlots().filter(s=>s.occupied).length,3);
 assert.throws(()=>game.newGame(),/All three/);
 assert.equal(game.loadGame(2),true);
 assert.equal(captured(store)[0].id,'fernie');
 const recovered=new m.LocalSaveSlots(store);recovered.initialize();
 assert.equal(recovered.currentSlot(),2);
 assert.equal(recovered.continueGame(),false);
 assert.equal(recovered.listSlots()[1].buddyId,'fernie');
 assert.equal(recovered.loadGame(1),true);
 assert.equal(captured(store)[0].xp,16000);
});

test('New Game requires confirmation to overwrite; previous slot gets a separate local backup',async()=>{
 const m=await module(),store=new MemoryStorage();
 store.setItem('spokemon-caught-v1',JSON.stringify([dear]));
 const game=new m.LocalSaveSlots(store);game.initialize();
 assert.throws(()=>game.newGame(1),/confirm overwrite/);
 assert.equal(captured(store)[0].id,'dear');
 assert.equal(game.newGame(1,true),1);
 assert.deepEqual(captured(store),[]);
 assert.equal(game.currentSlot(),1);
 const backup=JSON.parse(store.getItem(m.SAVE_OVERWRITE_BACKUP_KEY));
 assert.equal(backup.slot.id,1);
 assert.equal(JSON.parse(backup.slot.values['spokemon-caught-v1'])[0].id,'dear');
 assert.equal(store.getItem(m.SAVE_SWITCH_BACKUP_KEY),null);
});

test('Unsafe active recording or pending recovery prevents slot changes, without altering any save',async()=>{
 const m=await module(),store=new MemoryStorage();let unsafe=false;
 store.setItem('spokemon-caught-v1',JSON.stringify([dear]));
 const game=new m.LocalSaveSlots(store,()=>unsafe);game.initialize();
 unsafe=true;
 assert.throws(()=>game.newGame(2),/Finish or recover/);
 assert.throws(()=>game.loadGame(1),/Finish or recover/);
 assert.throws(()=>game.continueGame(),/Finish or recover/);
 assert.equal(game.listSlots()[1].occupied,false);
 assert.equal(captured(store)[0].id,'dear');
 unsafe=false;assert.equal(game.newGame(2),2);
});

test('Interrupted switch rollback is recovered before the game loads, and bad manifests fail closed',async()=>{
 const m=await module(),store=new MemoryStorage();
 store.setItem('spokemon-caught-v1',JSON.stringify([dear]));
 const game=new m.LocalSaveSlots(store);game.initialize();
 const oldManifest=store.getItem(m.SAVE_SLOTS_KEY);
 const original=JSON.parse(oldManifest).slots[0].values;
 store.setItem(m.SAVE_SWITCH_BACKUP_KEY,JSON.stringify({
  version:1,previousManifest:oldManifest,previousValues:original
 }));
 store.setItem('spokemon-caught-v1','[]');
 const fresh=new m.LocalSaveSlots(store);fresh.initialize();
 assert.equal(captured(store)[0].id,'dear');
 assert.equal(store.getItem(m.SAVE_SWITCH_BACKUP_KEY),null);
 assert.equal(fresh.currentSlot(),1);
 store.setItem(m.SAVE_SLOTS_KEY,'{"format":"spindlkin-local-save-slots","version":9}');
 assert.throws(()=>new m.LocalSaveSlots(store).initialize(),/Unsupported or damaged/);
 assert.equal(captured(store)[0].id,'dear');
});

test('Failed local writes restore old live progress and leave no half-selected slot',async()=>{
 const m=await module(),store=new MemoryStorage();
 store.setItem('spokemon-caught-v1',JSON.stringify([dear]));
 const game=new m.LocalSaveSlots(store);game.initialize();
 store.failKey='spokemon-buddy-v1';
 assert.throws(()=>game.newGame(2),/Injected storage/);
 assert.equal(game.currentSlot(),1);
 assert.equal(game.listSlots()[1].occupied,false);
 assert.equal(captured(store)[0].id,'dear');
 assert.equal(store.getItem(m.SAVE_SWITCH_BACKUP_KEY),null);
});

test('Per-slot portable backups support V1 V3 with isolated import and validation',async()=>{
 const m=await module(),store=new MemoryStorage();
 store.setItem('spokemon-caught-v1',JSON.stringify([dear]));
 const game=new m.LocalSaveSlots(store);game.initialize();
 const portable=game.exportSlot(1);
 assert.equal(JSON.parse(portable).version,3);
 assert.equal(game.importSlot(2,portable),2);
 assert.equal(captured(store)[0].id,'dear');
 assert.throws(()=>game.importSlot(2,portable),/confirm overwrite/);
 const before=store.getItem(m.SAVE_SLOTS_KEY);
 assert.throws(()=>game.importSlot(3,'{"format":"invalid"}'),/compatible/);
 assert.equal(store.getItem(m.SAVE_SLOTS_KEY),before);
 assert.throws(()=>game.loadGame(4),/1, 2 or 3/);
 assert.throws(()=>game.exportSlot(4),/Invalid save slot/);
 const corrupt=JSON.parse(portable);
 corrupt.data['pedalkin-eggs-v1']='not-json';
 assert.throws(()=>game.importSlot(3,JSON.stringify(corrupt)),/Invalid egg collection JSON/);
});
