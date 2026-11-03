import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {build} from 'esbuild';

async function load(path){
 const r=await build({entryPoints:[new URL(path,import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].contents).toString('base64'));
}

test('Explore and Encounter default artwork displays calories with no forced virtual shifting',async()=>{
 for(const scene of ['explore','encounter']){
  const svg=await readFile(new URL('../public/pedalkin/'+scene+'.svg',import.meta.url),'utf8');
  assert.match(svg,/translate\(52 738\.5\)[^>]*><tspan[^>]*>CALORIES \(EST\.\)<\/tspan>/);
  assert.match(svg,/translate\(48 778\.5\)[^>]*><tspan[^>]*>0 KCAL<\/tspan>/);
  assert.doesNotMatch(svg,/984 KCAL/);
 }
});
test('Shared gameplay dynamically toggles panel title and readout with virtual drivetrain setting',async()=>{
 const playable=await readFile(new URL('../src/spokemon-playable.ts',import.meta.url),'utf8');
 const standalone=await readFile(new URL('../src/standalone.ts',import.meta.url),'utf8');
 assert.match(playable,/virtualShifting\?'VIRTUAL GEAR':'CALORIES \(EST\.\)'/);
 assert.match(playable,/translate\(48 778\.5\)/);
 assert.match(playable,/padStart\(2,'0'\)\+' \/ 24'/);
 assert.match(playable,/Math\.round\(f\.caloriesKcal\|\|0\)/);
 assert.match(standalone,/gear:get<HTMLSelectElement>\('drivetrainMode'\)\.value==='virtual'\?gear:null/);
 assert.match(standalone,/caloriesKcal\+=estimatedCaloriesDelta/);
});
test('Power-derived estimated calories have nonzero and plausible intensity-linked values',async()=>{
 const {estimatedCaloriesDelta}=await load('../src/estimated-calories.ts');
 const powered={seconds:1,moving:true,powerWatts:200,riderMassKg:85};
 const one=estimatedCaloriesDelta(powered);
 assert.ok(one>.18&&one<.22);
 assert.ok(estimatedCaloriesDelta({...powered,powerWatts:400})>one);
 assert.equal(estimatedCaloriesDelta({...powered,moving:false}),0);
 assert.equal(estimatedCaloriesDelta({...powered,powerWatts:0}),0);
 assert.equal(estimatedCaloriesDelta({...powered,seconds:-1}),0);
});
test('Without power, cadence and speed estimates are nonzero only for movement',async()=>{
 const {estimatedCaloriesDelta}=await load('../src/estimated-calories.ts');
 assert.ok(estimatedCaloriesDelta({seconds:1,moving:true,cadenceRpm:80,riderMassKg:80})>0);
 assert.ok(estimatedCaloriesDelta({seconds:1,moving:true,speedMph:12,riderMassKg:80})>0);
 assert.equal(estimatedCaloriesDelta({seconds:1,moving:true,speedMph:0,riderMassKg:80}),0);
 assert.equal(estimatedCaloriesDelta({seconds:1,moving:false,speedMph:12}),0);
});
