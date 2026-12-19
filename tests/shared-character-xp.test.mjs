import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
const mem=new Map();
globalThis.localStorage={getItem:k=>mem.has(k)?mem.get(k):null,setItem:(k,v)=>mem.set(k,String(v)),removeItem:k=>mem.delete(k)};
async function load(){
 const result=await build({entryPoints:[new URL('../src/spindlkin-shared-character.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'));
}
test('Spindlkin trackpoints become one watt value per second',async()=>{
 const m=await load();
 assert.deepEqual(m.rideWattsPerSecond([{t:1000,power:100},{t:2000,power:120},{t:4000,power:90}]),[100,120,0,90]);
 assert.deepEqual(m.rideWattsPerSecond([]),[]);
});
test('a finished Spindlkin ride pays XP into the shared character and never coins',async()=>{
 mem.clear();
 const m=await load();
 globalThis.RideCharacter.setFtpFromTest(250);
 assert.equal(m.sharedFtp(),250);
 const pts=[];for(let i=0;i<3600;i++)pts.push({t:i*1000,power:150});
 const r=m.awardSpindlkinRide(pts);
 // one hour at 60% FTP = 36 TSS = 360 XP
 assert.ok(r.xp>=355&&r.xp<=365,'xp '+r.xp);
 const c=JSON.parse(mem.get('ride-breakaway.character.v1'));
 assert.equal(c.coins,0);
 assert.equal(c.ftp.w,250);
});
test('a ride without power still earns easy-endurance XP',async()=>{
 mem.clear();
 const m=await load();
 const pts=[];for(let i=0;i<1800;i++)pts.push({t:i*1000});
 const r=m.awardSpindlkinRide(pts);
 assert.equal(m.sharedFtp(),null);
 assert.equal(r.xp,180);
});
