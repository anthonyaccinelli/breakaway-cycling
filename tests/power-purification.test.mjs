import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {transformSync} from 'esbuild';
const src=readFileSync(new URL('../src/pedalkin-power-purification.ts',import.meta.url),'utf8');
const js=transformSync(src,{loader:'ts',format:'esm',target:'es2022'}).code;
const {newPowerPurification,advancePowerPurification,pausePowerPurification,resumePowerPurification,purificationTargetWatts,requiredPurificationSeconds}=await import('data:text/javascript;base64,'+Buffer.from(js,'utf8').toString('base64'));
const sample={running:true,connected:true,powerWatts:350,ftpWatts:280};
test('power target is 115% of FTP, not an extra 115%',()=>assert.equal(purificationTargetWatts(280),322));
test('requires 10 active minutes before starting challenge',()=>{
 let s=newPowerPurification();
 for(let i=0;i<599;i++)s=advancePowerPurification(s,1,sample);
 assert.equal(s.phase,'warmup');
 s=advancePowerPurification(s,1,sample);
 assert.equal(s.phase,'battle');
 assert.equal(s.remainingSeconds,180);
});
test('full three-minute power challenge awards purification',()=>{
 let s={...newPowerPurification(),phase:'battle'};
 for(let i=0;i<180;i++)s=advancePowerPurification(s,1,sample);
 assert.equal(s.outcome,'purified');
});
test('ignoring challenge expires into normal restoration',()=>{
 let s={...newPowerPurification(),phase:'battle'};
 for(let i=0;i<180;i++)s=advancePowerPurification(s,1,{...sample,powerWatts:80});
 assert.equal(s.outcome,'restored');
});
test('disconnect pauses challenge and resuming requires 5-minute warmup',()=>{
 let s={...newPowerPurification(),phase:'battle'};
 s=advancePowerPurification(s,30,sample);
 const remaining=s.remainingSeconds;
 s=advancePowerPurification(s,1,{...sample,connected:false});
 assert.equal(s.phase,'paused');
 s=resumePowerPurification(s);
 assert.equal(s.warmupRemaining,300);
 assert.equal(s.remainingSeconds,remaining);
 s=advancePowerPurification(s,1,sample);
 assert.equal(s.phase,'warmup');
});
test('invalid FTP pauses instead of silently deciding success or failure',()=>{
 const s=advancePowerPurification({...newPowerPurification(),phase:'battle'},1,{...sample,ftpWatts:0});
 assert.equal(s.phase,'paused');
});

test('stationary time does not count toward active warmup',()=>{
 let s=newPowerPurification();
 for(let i=0;i<600;i++)s=advancePowerPurification(s,1,{...sample,powerWatts:0});
 assert.equal(s.warmupRemaining,600);
 assert.equal(s.phase,'warmup');
});
