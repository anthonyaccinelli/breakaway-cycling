import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
async function moduleFor(name){
 const built=await build({entryPoints:[new URL('../src/'+name+'.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(built.outputFiles[0].contents).toString('base64'));
}
test('Explore prompts are short words that count down to the next encounter in riding time',async()=>{
 const p=await moduleFor('spindlkin-prompts');
 const idle=p.DEFAULT_GAME_MESSAGE;
 assert.equal(p.shortPrompt(idle,null),'CRUISING');
 assert.equal(p.shortPrompt(idle,61),'CRUISING');
 assert.equal(p.shortPrompt(idle,60),'RUSTLING...');
 assert.equal(p.shortPrompt(idle,30),'MOVEMENT!');
 assert.equal(p.shortPrompt(idle,10),'INCOMING!');
 assert.equal(p.shortPrompt('Hushowl is now your Buddy!',null),'NEW BUDDY!');
 assert.equal(p.shortPrompt('Hushowl wandered away. Another chance awaits on the trail.',null),'GOT AWAY');
 assert.equal(p.shortPrompt('ENCOUNTER PAUSED — STEEP DOWNHILL. IT WILL RESUME WHEN THE GRADE IS ABOVE −3.0%.',null),'PAUSED: DOWNHILL');
 assert.equal(p.shortPrompt('Trainer connected. Explore before your first real encounter.',null),'CONNECTED');
 assert.equal(p.shortPrompt('EGG DISCOVERED! Choose to incubate now or save to your egg collection.',null),'EGG FOUND!');
 // Anything new is cut to a few words, never a sentence.
 assert.ok(p.shortPrompt('Something brand new happened on the trail today',null).length<=14);
 assert.equal(p.isAlertPrompt('RUSTLING...'),true);
 assert.equal(p.isAlertPrompt('CRUISING'),false);
});
test('Readouts: six distinct tiles (Dec 24), swaps instead of duplicates, saved under a new key, play metric always shown',async()=>{
 const r=await moduleFor('spindlkin-readouts');
 assert.equal(r.READOUT_STORAGE,'spindlkin-explore-readouts-v1');
 assert.deepEqual(r.READOUT_TITLES,{time:'TIME',distance:'DISTANCE',ascent:'ASCENT',gear:'GEAR',heart:'HR',power:'POWER',cadence:'CADENCE',speed:'SPEED'});
 assert.deepEqual(r.normalizeReadouts(null),['power','heart','cadence','gear','time','distance']);
 assert.deepEqual(r.normalizeReadouts(['speed','speed','bogus']),['speed','power','heart','cadence','gear','time']);
 // A five-tile choice (before Dec 24) keeps its order and gains the next readout it lacks.
 assert.deepEqual(r.normalizeReadouts(['time','distance','gear','heart','power']),['time','distance','gear','heart','power','cadence']);
 // A choice with seven tiles drops ASCENT (now in the grade box) first.
 assert.deepEqual(r.normalizeReadouts(['time','distance','ascent','gear','heart','power','speed']),['time','distance','gear','heart','power','speed']);
 assert.deepEqual(r.normalizeReadouts(['cadence','power','speed','gear','heart','distance','time']),['cadence','power','speed','gear','heart','distance']);
 assert.deepEqual(r.assignReadout(r.DEFAULT_READOUTS,2,'speed'),['power','heart','speed','gear','time','distance']);
 assert.deepEqual(r.assignReadout(r.DEFAULT_READOUTS,0,'time'),['time','heart','cadence','gear','power','distance']);
 const store=new Map();const storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
 r.saveReadouts(storage,['cadence','power','speed','heart','distance','time']);
 assert.deepEqual(r.loadReadouts(storage),['cadence','power','speed','heart','distance','time']);
 assert.deepEqual(r.loadReadouts({getItem:()=>'{not json'}),r.DEFAULT_READOUTS);
 assert.deepEqual(r.displayedReadouts(['time','distance','gear','heart','speed','cadence'],'power'),['time','distance','power','heart','speed','cadence']);
 assert.deepEqual(r.displayedReadouts(['time','distance','cadence','heart','speed','ascent'],'power'),['time','distance','cadence','heart','speed','power']);
 assert.deepEqual(r.displayedReadouts(r.DEFAULT_READOUTS,'power'),r.DEFAULT_READOUTS);
});
