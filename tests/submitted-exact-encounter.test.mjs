import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {transform} from 'esbuild';

test('the uploaded Encounter SVG remains the untouched Illustrator export',async()=>{
 const raw=await readFile(new URL('../public/pedalkin/encounter-submitted-20261105.svg',import.meta.url),'utf8');
 assert.ok(raw.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
 assert.match(raw,/viewBox="0 0 1920 1080"/);
 assert.match(raw,/SPINDLKIN/);
 assert.match(raw,/SETUP_EXPLORE_ENCOUNTER_Encounter-03-1.png/);
 assert.ok(raw.includes('SPEEEEEEEED'));
 assert.ok(!raw.includes('pk-recreated'),'never replace artwork with approximations');
});
test('the uploaded artwork keeps its authored panel positions for telemetry bindings',async()=>{
 const raw=await readFile(new URL('../public/pedalkin/encounter-submitted-20261105.svg',import.meta.url),'utf8');
 for(const p of ['translate(48 184.8)','translate(48 308.2)','translate(48 431.6)','translate(48 555)','translate(48 678.4)','translate(48 801.8)','translate(1590.6 310.6)'])
  assert.ok(raw.includes(p),'missing Illustrator field '+p);
});
test('the supplied artboard is opt-in and not the production encounter',async()=>{
 const raw=await readFile(new URL('../src/pedalkin-ride.ts',import.meta.url),'utf8');
 assert.match(raw,/get\('artboard'\)==='encounter-03'/);
 assert.match(raw,/exactSubmittedEncounter&&s==='encounter'/);
 assert.match(raw,/if\(stageName==='encounter'&&!exactSubmittedEncounter&&!exactSubmittedTriple\)/);
});
test('each dynamic metric uses the original native SVG text, not a replacement panel',async()=>{
 const raw=await readFile(new URL('../src/spindlkin-submitted-encounter.ts',import.meta.url),'utf8');
 const {code}=await transform(raw,{loader:'ts',format:'esm',target:'es2022'});
 const module=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
 assert.equal(module.submittedEncounterSvg,'/pedalkin/encounter-submitted-20261105.svg');
 assert.match(raw,/querySelectorAll<SVGTextElement>\('text'\)/);
 assert.ok(!raw.includes('createElementNS'),'do not synthesize new SVG artwork');
});
