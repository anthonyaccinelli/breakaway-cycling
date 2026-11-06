import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
const load=async name=>{
 const bundle=await build({entryPoints:[new URL('../src/'+name+'.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
};
const {encodePurificationRecovery,readPurificationRecovery}=await load('pedalkin-purification-recovery');
const {newPowerPurification,advancePowerPurification}=await load('pedalkin-power-purification');
const live={running:true,connected:true,powerWatts:350,ftpWatts:280};
test('Refresh restores 60 seconds of battle score and enforces 300-second rewarmup',()=>{
 let s={...newPowerPurification(),phase:'battle',warmupRemaining:0};
 for(let i=0;i<60;i++)s=advancePowerPurification(s,1,live);
 const snapshot=encodePurificationRecovery('dear',s);
 const restored=readPurificationRecovery(snapshot,'dear',['dear','hedgie']);
 assert.equal(restored?.speciesId,'dear');
 assert.equal(restored?.battle.phase,'warmup');
 assert.equal(restored?.battle.warmupRemaining,300);
 assert.equal(restored?.battle.remainingSeconds,120);
 assert.equal(restored?.battle.qualifyingSeconds,60);
});
test('Refreshing mid re-warmup restarts a safe five-minute warmup',()=>{
 const s={...newPowerPurification(),phase:'warmup',warmupRemaining:150,remainingSeconds:110,qualifyingSeconds:60};
 const v=readPurificationRecovery(encodePurificationRecovery('hedgie',s),'hedgie',['hedgie']);
 assert.equal(v?.battle.warmupRemaining,300);
 assert.equal(v?.battle.remainingSeconds,110);
});
test('Complete, corrupted and mismatched snapshots cannot resurrect a battle',()=>{
 const s={...newPowerPurification(),phase:'completed',outcome:'purified',remainingSeconds:0};
 assert.equal(readPurificationRecovery(encodePurificationRecovery('dear',s),'dear',['dear']),null);
 assert.equal(readPurificationRecovery(encodePurificationRecovery('dear',newPowerPurification()),'hedgie',['dear','hedgie']),null);
 assert.equal(readPurificationRecovery(encodePurificationRecovery('dear',newPowerPurification()),'dear',[]),null);
 assert.equal(readPurificationRecovery('{not json','dear',['dear']),null);
});
test('Invalid negative or nonfinite scores are rejected',()=>{
 for(const malformed of [-10,181,Infinity]){
  const snapshot=JSON.stringify({version:1,speciesId:'dear',battle:{...newPowerPurification(),phase:'battle',qualifyingSeconds:malformed}});
  assert.equal(readPurificationRecovery(snapshot,'dear',['dear']),null);
 }
});
