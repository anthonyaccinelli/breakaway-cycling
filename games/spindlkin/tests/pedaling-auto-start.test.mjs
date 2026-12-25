import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {readFile} from 'node:fs/promises';

async function load(){
 const output=await build({entryPoints:[new URL('../src/pedalkin-auto-start.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(output.outputFiles[0].contents).toString('base64'));
}
const base={nowMs:10000,lastCadenceAtMs:0,cadenceRpm:0,lastPowerAtMs:0,powerWatts:undefined,lastSpeedAtMs:0,speedMps:0};

test('stationary pairing never starts a real ride',async()=>{
 const {hasPedalingEvidence}=await load();
 assert.equal(hasPedalingEvidence(base),false);
 assert.equal(hasPedalingEvidence({...base,lastPowerAtMs:9999,powerWatts:0}),false);
 assert.equal(hasPedalingEvidence({...base,lastCadenceAtMs:9999,cadenceRpm:0}),false);
 assert.equal(hasPedalingEvidence({...base,lastSpeedAtMs:9999,speedMps:0}),false);
 assert.equal(hasPedalingEvidence({...base,lastPowerAtMs:5000,powerWatts:190}),false,'stale watts are ignored');
 assert.equal(hasPedalingEvidence({...base,lastCadenceAtMs:9999,cadenceRpm:0,lastPowerAtMs:9999,powerWatts:150}),false,'zero cadence overrides power');
});
test('trainer, cadence-only and speed-only sensors start on fresh real motion',async()=>{
 const {hasPedalingEvidence}=await load();
 assert.equal(hasPedalingEvidence({...base,lastPowerAtMs:9999,powerWatts:160}),true);
 assert.equal(hasPedalingEvidence({...base,lastCadenceAtMs:9999,cadenceRpm:80}),true);
 assert.equal(hasPedalingEvidence({...base,lastSpeedAtMs:9999,speedMps:4}),true);
 assert.equal(hasPedalingEvidence({...base,lastPowerAtMs:9999,powerWatts:49}),false);
 assert.equal(hasPedalingEvidence({...base,lastCadenceAtMs:9999,cadenceRpm:19}),false);
 assert.equal(hasPedalingEvidence({...base,lastSpeedAtMs:9999,speedMps:.5}),false);
});
test('autostart needs sustained movement and resets when motion stops',async()=>{
 const {advanceAutoStart}=await load();
 let x=advanceAutoStart(null,1000,true);
 assert.deepEqual(x,{since:1000,ready:false});
 x=advanceAutoStart(x.since,1250,true);
 assert.equal(x.ready,false);
 x=advanceAutoStart(x.since,1450,false);
 assert.deepEqual(x,{since:null,ready:false});
 x=advanceAutoStart(x.since,1500,true);
 assert.equal(x.ready,false);
 x=advanceAutoStart(x.since,2010,true);
 assert.equal(x.ready,true);
});
test('native Ride navigation arms automatic start but cannot automatically resume a paused ride',async()=>{
 const s=await readFile(new URL('../src/standalone.ts',import.meta.url),'utf8');
 assert.match(s,/autoStartArmed=page==='ride'&&!riding&&elapsed===0&&recorder\.length===0/);
 assert.match(s,/if\(autoStartArmed&&!riding&&document\.body\.dataset\.breakawayScreen==='ride'&&!pendingRecovery\)/);
 assert.match(s,/if\(motion\.ready\)get<HTMLButtonElement>\('start'\)\.click\(\)/);
 assert.match(s,/get\('start'\)\.onclick=\(\)=>\{\s*if\(finishing\).*?return;\}\s*autoStartArmed=false/);
});
