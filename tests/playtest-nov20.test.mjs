import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {build} from 'esbuild';

async function load(path){
 const result=await build({entryPoints:[new URL(path,import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'));
}
const MPH=2.236936,LB=.45359237;
async function steadySpeedMph(power,grade,pounds=220){
 const {advanceCadenceSensorRide}=await load('../src/spokemon-sensor-progress.ts');
 let speed=0,distance=0;
 for(let t=1;t<=240;t++){
  const r=advanceCadenceSensorRide({nowMs:t*1000,lastSpeedAtMs:t*1000-100,lastCadenceAtMs:t*1000-100,lastPowerAtMs:t*1000-100,
   speedSensorConnected:true,speedMps:7.8 /* trainer flywheel: ~17.4 mph */,cadenceRpm:85,powerWatts:power,
   distanceMeters:distance,stepSeconds:1,routeLimitMeters:Infinity,
   roadPhysics:{gradePercent:grade,totalMassKg:pounds*LB,previousSpeedMps:speed}});
  speed=r.speedMps;distance=r.distanceMeters;
 }
 return speed*MPH;
}

test('Nov 20 playtest: climbing speed follows watts, grade and mass, not the trainer flywheel',async()=>{
 // Reported: 185 W at 3.6% showed 17.4 mph; 126 W at 2.4% showed 19 mph.
 const a=await steadySpeedMph(185,3.6),b=await steadySpeedMph(126,2.4);
 assert.ok(a>8.5&&a<10.5,'185 W @ 3.6% ≈ 9.3 mph, got '+a.toFixed(1));
 assert.ok(b>8&&b<10,'126 W @ 2.4% ≈ 8.9 mph, got '+b.toFixed(1));
 // Same watts are faster on the flat and slower when heavier.
 assert.ok(await steadySpeedMph(185,0)>a+5);
 assert.ok(await steadySpeedMph(185,3.6,260)<a);
});

test('road physics keeps momentum and still respects a measured stopped flywheel',async()=>{
 const {advanceCadenceSensorRide}=await load('../src/spokemon-sensor-progress.ts');
 const base={nowMs:10000,lastSpeedAtMs:9900,lastCadenceAtMs:9900,lastPowerAtMs:9900,speedSensorConnected:true,
  speedMps:6,cadenceRpm:85,powerWatts:600,distanceMeters:100,stepSeconds:1,routeLimitMeters:5000,
  roadPhysics:{gradePercent:0,totalMassKg:100,previousSpeedMps:4}};
 const surge=advanceCadenceSensorRide(base);
 assert.equal(surge.source,'power');
 assert.ok(surge.speedMps>4&&surge.speedMps<6,'a 600 W surge accelerates gradually, not instantly');
 const stopped=advanceCadenceSensorRide({...base,speedMps:0});
 assert.equal(stopped.source,'stopped');assert.equal(stopped.distanceMeters,100,'stopped flywheel never moves on watts');
 const coastDown=advanceCadenceSensorRide({...base,powerWatts:0,roadPhysics:{gradePercent:-6,totalMassKg:100,previousSpeedMps:8}});
 assert.ok(coastDown.speedMps>8,'0 W downhill keeps rolling and gains speed');
 const stale=advanceCadenceSensorRide({...base,lastPowerAtMs:1000,lastSpeedAtMs:9900,speedMps:6});
 assert.equal(stale.source,'wheel','without fresh watts the old measured-speed path applies');
});

test('the ride loop uses road physics unless a separate wheel sensor is paired',async()=>{
 const src=await readFile(new URL('../src/standalone.ts',import.meta.url),'utf8');
 assert.match(src,/roadPhysics:hasWheel\?undefined:\{gradePercent:currentGrade/);
});

test('Nov 20 playtest: a newly tamed Spindlkin never silently replaces the chosen Buddy',async()=>{
 const src=await readFile(new URL('../src/spokemon-playable.ts',import.meta.url),'utf8');
 assert.doesNotMatch(src,/if\(\(!result\.duplicate\|\|!selectedBuddyId\)&&!activeEgg\(\)\)setBuddy\(species\.id\)/,
  'old auto-replace removed');
 assert.match(src,/if\(!hasCompanion&&!selectedBuddyId\)setBuddy\(species\.id\)/,'only the first friend auto-equips');
 assert.match(src,/pendingTame=\{id:species\.id/,'new friends wait for Keep or Stow');
 assert.match(src,/function returnExplore\(\)\{\n  if\(pendingTame\)decideTame\(false\)/,'no choice = Stow');
 assert.match(src,/window\.addEventListener\('pedalkin:click-choice',onClickTameChoice\)/,'Zwift Click + / − choose');
});

test('rarity titles cover all four tiers in the Buddy panel and taming card',async()=>{
 const {RARITY_STYLE}=await load('../src/spindlkin-buddy-hud.ts');
 assert.deepEqual(Object.keys(RARITY_STYLE),['common','uncommon','rare','mystic']);
 const cine=await readFile(new URL('../src/spindlkin-cinematic-live.css',import.meta.url),'utf8');
 for(const tier of ['uncommon','rare','mystic'])assert.match(cine,new RegExp('data-rarity="'+tier+'"'));
});
