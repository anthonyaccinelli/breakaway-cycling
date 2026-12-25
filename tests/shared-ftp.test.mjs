import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {build} from 'esbuild';
async function load(){
 const r=await build({entryPoints:[new URL('../src/shared-ftp.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].contents).toString('base64'));
}
const store=values=>({getItem:k=>values[k]??null});
test('a character with no FTP starts from the one set in the retired Coach, and only a real one',async()=>{
 const {retiredCoachFtp:f}=await load();
 const profile=ftp=>JSON.stringify({ftp});
 assert.equal(f(store({'breakaway.coach.ftp-known.v1':'true','breakaway.coach.profile.v1':profile(280)})),280);
 assert.equal(f(store({'breakaway.coach.profile.v1':profile(200)})),null); // Coach's unset default
 assert.equal(f(store({'breakaway.coach.ftp-known.v1':'true','breakaway.coach.profile.v1':'{oops'})),null);
 assert.equal(f(store({})),null);
});
function page(value,character){
 const input=new EventTarget();Object.assign(input,{value:String(value),after(){}});
 globalThis.localStorage=store({});globalThis.window={setInterval(fn){page.poll=fn;}};
 globalThis.RideCharacter={summary:()=>({ftp:character.ftp}),setFtpFromTest(w){character.ftp=w;},adoptLegacyFtp(w){character.ftp??=w;}};
 return {input,doc:{activeElement:null,createElement:()=>({})}};
}
test('Classic sets the shared FTP up or down, and shows changes made elsewhere',async()=>{
 const {mountSharedFtp}=await load(),character={ftp:280},messages=[];
 const {input,doc}=page(250,character);
 mountSharedFtp(doc,input,m=>messages.push(m));
 assert.equal(input.value,'280','the shared FTP wins over an old Classic value');
 const type=v=>{input.value=String(v);input.dispatchEvent(new Event('change'));};
 type(265);assert.equal(character.ftp,265);
 type(300);assert.equal(character.ftp,300);
 type(20);assert.equal(character.ftp,300);assert.equal(input.value,'300');assert.match(messages.at(-1),/60–700/);
 character.ftp=305;page.poll();assert.equal(input.value,'305');
});

test('the stand-in 250 never becomes a new rider\'s FTP; a chosen or estimated one does',async()=>{
 const {mountSharedFtp,knownFtp,setKnownFtp,estimateRiderFtp}=await load();
 let c={weightKg:null,ftp:null};
 const input=new EventTarget();Object.assign(input,{value:'250',after(){}});
 globalThis.localStorage=store({});globalThis.window={setInterval(){}};
 globalThis.RideCharacter={load:()=>({...c}),save:n=>(c=n),summary:()=>({ftp:c.ftp?.w??null,ftpSource:c.ftp?.src??null}),
  setFtpFromTest:w=>(c={...c,ftp:{w,src:'test'}}),adoptLegacyFtp:w=>(c={...c,ftp:{w,src:'legacy'}}),setStartingEstimate:(kg)=>(c={...c,ftp:{w:Math.round(kg*2.6),src:'estimate'}})};
 mountSharedFtp({activeElement:null,createElement:()=>({})},input,()=>{});
 assert.equal(c.ftp,null);assert.equal(knownFtp(),null);
 c.ftp={w:250,src:'legacy'};assert.equal(knownFtp(),null,'a 250 handed out before this check is confirmed once');
 for(const bad of ['','20','900','abc'])assert.equal(setKnownFtp(bad),false);
 assert.equal(setKnownFtp('250'),true);assert.equal(knownFtp(),250);
 assert.equal(estimateRiderFtp('casual'),false,'an estimate needs a weight');assert.equal(knownFtp(),250);
 c.weightKg=80;assert.equal(estimateRiderFtp('casual'),true);assert.equal(knownFtp(),208);
});

// Owner's benchmark chart, Dec 25: a 172.5 lb rider (78.24 kg).
test('estimates sit inside the benchmark band for each rider type',async()=>{
 const items={};globalThis.localStorage={getItem:k=>items[k]??null,setItem:(k,v)=>{items[k]=String(v);},removeItem:k=>{delete items[k];}};
 delete globalThis.RideCharacter;await import('../src/ride-character.js?estimate');const R=globalThis.RideCharacter;
 const bands={new:[1.5,2],casual:[2,2.5],fit:[2.5,3],'new-w':[1.2,1.6],'casual-w':[1.6,2.2],'fit-w':[2,2.5]},got={};
 for(const type of Object.keys(R.RIDER_TYPES)){
  R.save({...R.load(),ftp:null});R.setStartingEstimate(78.24,type);const w=got[type]=R.summary().ftp;
  if(bands[type])assert.ok(w/78.24>=bands[type][0]&&w/78.24<=bands[type][1],type+' '+w);
 }
 assert.equal(got.casual,175);
 const own=[...readFileSync(new URL('../cycle-quest/rider-profile.js',import.meta.url),'utf8').matchAll(/wattsPerKg: ([\d.]+)/g)].map(m=>Number(m[1]));
 assert.deepEqual(own,Object.values(R.RIDER_TYPES).map(t=>t.wkg),'Pedalborn estimates with the same numbers');
});
