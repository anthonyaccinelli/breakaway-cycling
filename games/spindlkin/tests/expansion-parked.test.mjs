import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {build} from 'esbuild';

test('base-game corruption switch cannot be unlocked via URL or saved preferences',async()=>{
 const result=await build({
  entryPoints:[new URL('../src/spindlkin-expansion-flags.ts',import.meta.url).pathname],
  bundle:true,platform:'node',format:'esm',write:false
 });
 const flag=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'));
 assert.equal(flag.CORRUPTION_EXPANSION_ENABLED,false);
 const dormant=new flag.DormantCorruption();
 assert.equal(dormant.pendingId,null);
 assert.equal(dormant.battle,null);
 assert.equal(dormant.phase,'idle');
 assert.equal(dormant.tick(),null);
 assert.equal(dormant.accept(),false);
 assert.equal(dormant.decline(),false);
 dormant.startRide();dormant.checkpoint();dormant.finalize();
 assert.equal(dormant.pendingId,null);
});
test('game never instantiates corruption controller nor ticks the lottery when expansion is dormant',async()=>{
 const s=await readFile(new URL('../src/spokemon-playable.ts',import.meta.url),'utf8');
 assert.match(s,/CORRUPTION_EXPANSION_ENABLED\s*\?new RealRideCorruption/);
 assert.match(s,/:new DormantCorruption\(\)/);
 assert.match(s,/if\(CORRUPTION_EXPANSION_ENABLED&&!simulator/);
 assert.match(s,/if\(CORRUPTION_EXPANSION_ENABLED\)host\.append\(corruptionPanel\)/);
 assert.match(s,/if\(!CORRUPTION_EXPANSION_ENABLED\)return;/);
 assert.match(s,/if\(CORRUPTION_EXPANSION_ENABLED\)paintCorruptionTint/);
 assert.match(s,/if\(CORRUPTION_EXPANSION_ENABLED\)paintCorruptedCreature/);
});
test('base UI conceals purified metadata without removing persisted fields',async()=>{
 const pedaldex=await readFile(new URL('../src/pedaldex.ts',import.meta.url),'utf8');
 const ride=await readFile(new URL('../src/pedalkin-ride.ts',import.meta.url),'utf8');
 assert.match(pedaldex,/const showPurified=CORRUPTION_EXPANSION_ENABLED&&!!caught\.purified/);
 assert.match(pedaldex,/purifiedTitle\?:string/);
 assert.match(ride,/CORRUPTION_EXPANSION_ENABLED&&caught\.purified/);
});
