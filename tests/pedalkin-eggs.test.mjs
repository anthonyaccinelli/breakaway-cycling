import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {readFile} from 'node:fs/promises';
async function eggs(){
 const built=await build({entryPoints:[new URL('../src/pedalkin-eggs.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(built.outputFiles[0].contents).toString('base64'));
}
test('Egg incubation advances only by supplied qualifying seconds and hatches once at threshold',async()=>{
 const e=await eggs();
 assert.equal(e.SAMPLE_WOODLAND_EGG.requiredXp,900);
 assert.equal(e.incubate({...e.SAMPLE_WOODLAND_EGG,xp:899},0).hatched,false);
 assert.equal(e.incubate({...e.SAMPLE_WOODLAND_EGG,xp:899},1).hatched,true);
 assert.equal(e.incubate({...e.SAMPLE_WOODLAND_EGG,xp:899},-30).egg.xp,899);
 assert.equal(e.incubate({...e.SAMPLE_WOODLAND_EGG,xp:899},100).egg.xp,900);
});
test('Egg-only hatchling has zero wild selection weight and buddy selector exposes eggs',async()=>{
 const creatures=await readFile(new URL('../src/pedalkin-creatures.ts',import.meta.url),'utf8');
 const ride=await readFile(new URL('../src/pedalkin-ride.ts',import.meta.url),'utf8');
 const playable=await readFile(new URL('../src/spokemon-playable.ts',import.meta.url),'utf8');
 const e=await eggs();
 assert.ok(e.EGG_EXCLUSIVE_IDS.has('spriglet'));
 assert.equal(e.previewHatchSpeciesId('spriglet'),'pipcone');
 assert.doesNotMatch(creatures,/id:'spriglet'[^\n]*weight:0/,'unillustrated egg-only species stay out of live roster');
 assert.match(ride,/playable\.getEggs\(\)/);
 assert.match(ride,/playable\?\.selectEgg\(egg\.id\)/);
 assert.match(playable,/incubate\(selected,activeSeconds\)/);
 assert.match(playable,/simulator&&simulationRunning&&moving&&activeEgg\(\)/);
 assert.match(playable,/localStorage\.setItem\(EGG_STORAGE/);
});

test('Real egg hatches never swap exclusive identity for temporary preview stand-ins',async()=>{
 const playable=await readFile(new URL('../src/spokemon-playable.ts',import.meta.url),'utf8');
 assert.match(playable,/const hatchedSpecies=PINE_FOREST_SPOKEMON\.find\(c=>c\.id===selected\.speciesId\)/);
 assert.doesNotMatch(playable,/const hatchedSpecies=PINE_FOREST_SPOKEMON\.find\(c=>c\.id===previewHatchSpeciesId\(selected\.speciesId\)\)/);
 assert.match(playable,/selected\.xp=progress\.egg\.xp/);
 assert.match(playable,/EGG READY - (?:HATCH )?ART PENDING/);
});
