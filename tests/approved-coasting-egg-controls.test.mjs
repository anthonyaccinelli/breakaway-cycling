import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {readFile} from 'node:fs/promises';
async function load(name){
 const output=await build({entryPoints:[new URL('../src/'+name+'.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(output.outputFiles[0].contents).toString('base64'));
}
test('virtual downhill coasting advances without pedaling, flat decelerates',async()=>{
 const {coastStep}=await load('pedalkin-coasting');
 const descent=coastStep({speedMps:5,gradePercent:-6,seconds:1,totalMassKg:100});
 assert.ok(descent.speedMps>5&&descent.meters>5);
 const flat=coastStep({speedMps:5,gradePercent:0,seconds:1,totalMassKg:100});
 assert.ok(flat.speedMps>0&&flat.speedMps<5);
});
test('preview widened 60 W total power band',async()=>{
 const {lockAdaptivePowerTarget,POWER_TARGET_HALF_WIDTH_W}=await load('pedalkin-adaptive-power');
 assert.equal(POWER_TARGET_HALF_WIDTH_W,30);
 assert.deepEqual(lockAdaptivePowerTarget(175),{center:175,min:145,max:205});
});
test('egg decisions coexist with approved compact, static announcement',async()=>{
 const s=await readFile(new URL('../src/spokemon-playable.ts',import.meta.url),'utf8');
 assert.match(s,/pendingEgg=found/);
 assert.match(s,/if\(eggPedalSeconds>=5\)decideDiscoveredEgg\(true\)/);
 assert.match(s,/if\(eggStillSeconds>=1\)decideDiscoveredEgg\(false\)/);
 assert.match(s,/window\.addEventListener\('pedalkin:click-choice',onClickEggChoice\)/);
 assert.match(s,/renderEggAnnouncement\(eggOverlayView,eggAnnouncement\)/);
 const native=await readFile(new URL('../src/standalone.ts',import.meta.url),'utf8');
 assert.match(native,/const sessionLive=live\|\|allowCoast/);
 assert.match(native,/if\(!choice\.defaultPrevented\)shift\(button==='plus'\?1:-1\)/);
 assert.match(native,/buddyClick\.handle\(state\)/);
});
