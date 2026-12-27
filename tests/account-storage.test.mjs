import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const source=ts.transpileModule(readFileSync(new URL('../src/account-storage.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
function fixture(initial={},rows=[]){
 class Storage{values=new Map(Object.entries(initial));get length(){return this.values.size;}key(i){return [...this.values.keys()][i]??null;}getItem(k){return this.values.get(k)??null;}setItem(k,v){this.values.set(k,String(v));}removeItem(k){this.values.delete(k);}}
 const localStorage=new Storage(),writes=[],deletes=[],timers=new Map();let id=0,loadError=null;
 const window={setTimeout(fn){timers.set(++id,fn);return id;},setInterval(){},addEventListener(){}};
 const context={require:()=>({RIDE_ROWS:'ride:%'}),exports:{},Storage,localStorage,window,document:{hidden:false},Blob,console,Date,clearTimeout:i=>timers.delete(i)};
 vm.runInNewContext(source,context);
 const client={from(name){assert.equal(name,'account_settings');return {
 select(){return {eq(){return {not(k,op,pattern){assert.deepEqual([k,op,pattern],['setting_key','like','ride:%']);return {limit:async()=>({data:rows,error:loadError})};}};}};},
 async upsert(batch){writes.push(...batch);return {error:null};},
 delete(){return {eq(k,user){return {async in(k,keys){deletes.push({user,keys});return {error:null};}};}};}
 };}};
 return {api:context.exports,client,localStorage,writes,deletes,rows,setLoadError(e){loadError=e;}};
}
test('first login adopts guest settings while cloud keys win; tokens and Bluetooth IDs stay local',async()=>{
 const f=fixture({'breakaway-ftp':'280','cycle-quest-character-v1':'guest','sb-token':'private','breakaway-remembered-ble-v1':'device'},[{setting_key:'cycle-quest-character-v1',setting_value:'cloud'}]);
 assert.equal((await f.api.prepareAccountSettings(f.client,'alice')).adoptLegacy,true);
 assert.equal(f.localStorage.getItem('cycle-quest-character-v1'),'cloud');assert.equal(f.localStorage.getItem('breakaway-ftp'),'280');
 assert.equal(f.writes.length,1);assert.equal(f.writes[0].user_id,'alice');assert.equal(f.writes[0].setting_key,'breakaway-ftp');
 assert.equal(f.localStorage.getItem('sb-token'),'private');
});
test('switching accounts never adopts the previous rider settings',async()=>{
 const f=fixture({'breakaway.account.owner.v1':'alice','cycle-quest-character-v1':'alice-save','breakaway-ftp':'280'},[{setting_key:'breakaway-ftp',setting_value:'220'}]);
 assert.equal((await f.api.prepareAccountSettings(f.client,'bob')).adoptLegacy,false);
 assert.equal(f.localStorage.getItem('cycle-quest-character-v1'),null);assert.equal(f.localStorage.getItem('breakaway-ftp'),'220');assert.equal(f.writes.length,0);
});
test('failed cloud load preserves the browser save and prevents app activation',async()=>{
 const f=fixture({'cycle-quest-character-v1':'irreplaceable'});f.setLoadError({message:'offline'});
 await assert.rejects(f.api.prepareAccountSettings(f.client,'alice'),/Could not load your cloud settings/);
 assert.equal(f.localStorage.getItem('cycle-quest-character-v1'),'irreplaceable');assert.equal(f.localStorage.getItem('breakaway.account.owner.v1'),null);
});
test('changes and removals sync only for the active account; sign out clears rider data',async()=>{
 const f=fixture({},[{setting_key:'breakaway-ftp',setting_value:'280'},{setting_key:'cycle-quest-character-v1',setting_value:'save'}]);
 await f.api.prepareAccountSettings(f.client,'alice');f.localStorage.setItem('breakaway-ftp','300');f.localStorage.removeItem('cycle-quest-character-v1');await f.api.syncAccountSettings();
 assert.equal(f.writes.length,1);assert.equal(f.writes[0].user_id,'alice');assert.equal(f.writes[0].setting_value,'300');assert.equal(f.deletes[0].user,'alice');assert.deepEqual([...f.deletes[0].keys],['cycle-quest-character-v1']);
 f.api.eraseLocalAccountSettings();assert.equal(f.localStorage.getItem('breakaway-ftp'),null);assert.equal(f.localStorage.getItem('breakaway.account.owner.v1'),'alice');assert.equal(f.api.getAccountUserId(),'');
});

test('login-free history reuses the existing local rider namespace or legacy guest database',()=>{
 const guest=fixture();assert.equal(guest.api.localHistoryDatabase('rides'),'rides');
 const previous=fixture({'breakaway.account.owner.v1':'alice'});assert.equal(previous.api.localHistoryDatabase('rides'),'rides-alice');
});

test('the shared character syncs with the account, and XP earned in Spindlkin while away is kept',async()=>{
 const cloudChar={xp:1000,rides:4,coins:50,updatedAt:100};
 const localChar={xp:1404,rides:5,coins:80,updatedAt:200}; // Spindlkin added 404 XP after the last sync
 const f=fixture({'breakaway.account.owner.v1':'alice','ride-breakaway.character.v1':JSON.stringify(localChar),
   'ride-breakaway.character-log.v1':JSON.stringify([{at:200,game:'spindlkin',xp:404},{at:100,game:'classic',xp:300}])},
  [{setting_key:'ride-breakaway.character.v1',setting_value:JSON.stringify(cloudChar)},
   {setting_key:'ride-breakaway.character-log.v1',setting_value:JSON.stringify([{at:100,game:'classic',xp:300}])}]);
 await f.api.prepareAccountSettings(f.client,'alice');
 const kept=JSON.parse(f.localStorage.getItem('ride-breakaway.character.v1'));
 assert.equal(kept.xp,1404);assert.equal(kept.coins,80);
 assert.equal(JSON.parse(f.localStorage.getItem('ride-breakaway.character-log.v1')).length,2);
 const up=Object.fromEntries(f.writes.map(w=>[w.setting_key,JSON.parse(w.setting_value)]));
 assert.equal(up['ride-breakaway.character.v1'].xp,1404,'the merged character is saved to the account');
 assert.equal(up['ride-breakaway.character-log.v1'].length,2);
});
test('a newer character from another device wins, but XP never goes down',async()=>{
 const f=fixture({'breakaway.account.owner.v1':'alice','ride-breakaway.character.v1':JSON.stringify({xp:900,rides:3,coins:10,updatedAt:50})},
  [{setting_key:'ride-breakaway.character.v1',setting_value:JSON.stringify({xp:1200,rides:4,coins:5,updatedAt:300})}]);
 await f.api.prepareAccountSettings(f.client,'alice');
 const c=JSON.parse(f.localStorage.getItem('ride-breakaway.character.v1'));
 assert.equal(c.xp,1200);assert.equal(c.coins,5);assert.equal(f.writes.length,0,'nothing new to upload');
});
test('the ride log merges by ride, keeping the longest version of each',async()=>{
 const now=Date.now();
 const f=fixture({'breakaway.account.owner.v1':'alice','breakaway.ride-log.v1':JSON.stringify([{id:'wattbound:1',start:now-3600e3,elapsed:2700},{id:'breakaway:2',start:now-7200e3,elapsed:600}])},
  [{setting_key:'breakaway.ride-log.v1',setting_value:JSON.stringify([{id:'breakaway:2',start:now-7200e3,elapsed:1800}])}]);
 await f.api.prepareAccountSettings(f.client,'alice');
 const log=JSON.parse(f.localStorage.getItem('breakaway.ride-log.v1'));
 assert.deepEqual(log.map(e=>[e.id,e.elapsed]),[['breakaway:2',1800],['wattbound:1',2700]]);
});
test('a first sign-in on a new browser adopts its guest character when the account has none',async()=>{
 const f=fixture({'ride-breakaway.character.v1':JSON.stringify({xp:404,updatedAt:1})});
 await f.api.prepareAccountSettings(f.client,'alice');
 assert.equal(f.writes.find(w=>w.setting_key==='ride-breakaway.character.v1')?.user_id,'alice');
});

// The rules that keep a ride from being lost (owner, Dec 26: sign-in required).
const cloudRow=(k,v,at='2026-12-26T10:00:00Z')=>({setting_key:k,setting_value:v,updated_at:at});
async function rode(){ // signed in once with a save, then closed
 const f=fixture({},[cloudRow('raid-me','old'),cloudRow('spokemon-caught-v1','[1]')]);await f.api.prepareAccountSettings(f.client,'alice');f.writes.length=0;f.deletes.length=0;return f;
}
test('a save that never reached the account is uploaded at the next visit, not replaced by the older copy',async()=>{
 const f=await rode();f.localStorage.setItem('raid-me','new');
 const {changed}=await f.api.prepareAccountSettings(f.client,'alice');
 assert.equal(f.localStorage.getItem('raid-me'),'new');assert.equal(changed,false);assert.deepEqual(f.writes.map(w=>[w.setting_key,w.setting_value]),[['raid-me','new']]);
});
test('a save made on another computer replaces an untouched one here',async()=>{
 const f=await rode();f.rows[0].setting_value='other computer';
 assert.equal((await f.api.prepareAccountSettings(f.client,'alice')).changed,true);assert.equal(f.localStorage.getItem('raid-me'),'other computer');assert.equal(f.writes.length,0);
});
test('something removed on one computer is removed on the other, and does not come back',async()=>{
 const f=await rode();f.rows.pop();await f.api.prepareAccountSettings(f.client,'alice');assert.equal(f.localStorage.getItem('spokemon-caught-v1'),null);
 const g=await rode();g.localStorage.removeItem('spokemon-caught-v1');await g.api.prepareAccountSettings(g.client,'alice');assert.equal(g.localStorage.getItem('spokemon-caught-v1'),null);assert.deepEqual([...g.deletes[0].keys],['spokemon-caught-v1']);
});
test('an account that has suddenly lost everything is filled from here, never used to wipe this computer',async()=>{
 const f=await rode();f.rows.length=0;await f.api.prepareAccountSettings(f.client,'alice');
 assert.equal(f.localStorage.getItem('raid-me'),'old');assert.equal(f.writes.length,2);
});
test('signing out in one tab never makes another tab delete the account\'s saves',async()=>{
 const f=await rode();f.localStorage.removeItem('spokebound.sync.v1');f.localStorage.removeItem('raid-me');f.localStorage.removeItem('spokemon-caught-v1');
 await f.api.syncAccountSettings();assert.equal(f.deletes.length,0);
});
test('with the service down, only the rider whose saves these are gets in, and nothing is sent',async()=>{
 const f=await rode();assert.equal(f.api.resumeOffline(f.client,'bob'),false);assert.equal(f.api.resumeOffline(f.client,'alice'),true);
 f.localStorage.setItem('raid-me','offline ride');await assert.rejects(f.api.syncAccountSettings());assert.equal(f.writes.length,0);
 await f.api.prepareAccountSettings(f.client,'alice');assert.equal(f.writes[0].setting_value,'offline ride');
});
test('two different riders: the choice is asked for and followed',async()=>{
 const char=(xp)=>JSON.stringify({xp,updatedAt:1}),start=()=>fixture({'ride-breakaway.character.v1':char(900),'raid-me':'here'},[cloudRow('ride-breakaway.character.v1',char(18400)),cloudRow('pedalkin-eggs-v1','[]')]);
 const a=start();await a.api.prepareAccountSettings(a.client,'alice',async(b,c)=>{assert.deepEqual([b.xp,c.xp],[900,18400]);return 'account';});
 assert.equal(JSON.parse(a.localStorage.getItem('ride-breakaway.character.v1')).xp,18400);assert.equal(a.localStorage.getItem('raid-me'),null);
 const b=start();await b.api.prepareAccountSettings(b.client,'alice',async()=>'browser');
 assert.equal(JSON.parse(b.localStorage.getItem('ride-breakaway.character.v1')).xp,900);assert.deepEqual([...b.deletes[0].keys],['pedalkin-eggs-v1']);
});
test('every game\'s saves sync; tokens, device ids and a ride in progress never do',()=>{
 const {trackedKey}=fixture().api;
 for(const k of ['raid-me','wb-gear','wattbound-job-log-v1','spokemon-caught-v1','pedalkin-eggs-v1','spindlkin-save-slots-v1','cycle-quest-character-v1','ride-breakaway.character.v1','breakaway.ride-log.v1'])assert.ok(trackedKey(k),k);
 for(const k of ['sb-x-auth-token','wb-uid','spokebound-lights-device','breakaway-remembered-ble-v1','breakaway-ride-recovery-v409','spokebound.sync.v1','breakaway.account.owner.v1','pedalkin-live-recorder-v1'])assert.ok(!trackedKey(k),k);
});
test('nothing starts before sign-in, and a game opened by its own link goes through it',()=>{
 const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
 assert.match(read('src/main.ts'),/startBreakawayApplication\(\)\{\nawait bootAccount\(\);/);
 for(const f of ['games/spindlkin/index.html','games/chainring-dungeons/index.html'])assert.match(read(f),/window\.top===window&&.*location\.replace\('\/\?play=/);
});
test('an open page picks up what another device saved, keeps its own unsent changes, and is left alone otherwise',async()=>{
 const at=s=>new Date(Date.UTC(2026,11,27,20,0,s)).toISOString();
 const rows=[{setting_key:'spokemon-caught-v1',setting_value:'1 creature',updated_at:at(0)},{setting_key:'breakaway-ftp',setting_value:'280',updated_at:at(0)}];
 const f=fixture({},rows);
 await f.api.prepareAccountSettings(f.client,'alice');
 assert.equal(await f.api.pullAccountSettings(),false,'nothing new');
 f.localStorage.setItem('breakaway-ftp','290'); // changed here, not sent yet
 assert.equal(await f.api.pullAccountSettings(),false);
 rows[0]={setting_key:'spokemon-caught-v1',setting_value:'2 creatures',updated_at:at(9)}; // caught on the computer
 assert.equal(await f.api.pullAccountSettings(),true);
 assert.equal(f.localStorage.getItem('spokemon-caught-v1'),'2 creatures');
 assert.equal(f.localStorage.getItem('breakaway-ftp'),'290');
 assert.ok(f.writes.some(w=>w.setting_key==='breakaway-ftp'&&w.setting_value==='290'));
});
