import test from 'node:test';
import assert from 'node:assert/strict';
import {build,transform} from 'esbuild';
import {readFile} from 'node:fs/promises';
const f=await readFile(new URL('../src/spindlkin-tcx-elevation.ts',import.meta.url),'utf8');
const t=await transform(f,{loader:'ts',format:'esm',target:'es2022'});
const module=await import('data:text/javascript;base64,'+Buffer.from(t.code).toString('base64'));
const {tcxAltitudeMeters,tcxAltitudeElement}=module;

test('TCX altitude interpolates route meters with clamping and finite validation',()=>{
 const samples=[100,150,90];
 assert.equal(tcxAltitudeMeters(samples,1000,0),100);
 assert.equal(tcxAltitudeMeters(samples,1000,250),125);
 assert.equal(tcxAltitudeMeters(samples,1000,500),150);
 assert.equal(tcxAltitudeMeters(samples,1000,750),120);
 assert.equal(tcxAltitudeMeters(samples,1000,1000),90);
 assert.equal(tcxAltitudeMeters(samples,1000,-4),100);
 assert.equal(tcxAltitudeMeters(samples,1000,100000),90);
 assert.equal(tcxAltitudeMeters([10],1000,200),null);
 assert.equal(tcxAltitudeMeters([10,20],0,100),null);
 assert.equal(tcxAltitudeMeters([10,NaN],1000,100),null);
 assert.equal(tcxAltitudeMeters([10,20],1000,Infinity),null);
 assert.equal(tcxAltitudeElement([100,150,90],1000,250),'<AltitudeMeters>125.00</AltitudeMeters>');
 assert.equal(tcxAltitudeElement([],1000,250),'');
});

test('Recovery and normal TCX exports use the exact same altitude projection',async()=>{
 const result=await build({entryPoints:[new URL('../src/pedalkin-live-checkpoint.ts',import.meta.url).pathname],
  platform:'node',format:'esm',bundle:true,write:false,target:'es2022'});
 const {recoveredTcx}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 const now=Date.now();
 const checkpoint={
  version:1,savedAt:now,elapsed:12,distance:1000,endless:false,
  route:{terrain:'rolling',seed:1,totalMeters:1000,samples:[100,150,90]},
  points:[
   {t:now-12000,distance:0,cadence:80,power:180,hr:135},
   {t:now-6000,distance:500,cadence:82,power:210,hr:140},
   {t:now,distance:1000,cadence:81,power:190,hr:139},
  ]
 };
 const xml=recoveredTcx(checkpoint);
 assert.match(xml,/<AltitudeMeters>100\.00<\/AltitudeMeters>/);
 assert.match(xml,/<AltitudeMeters>150\.00<\/AltitudeMeters>/);
 assert.match(xml,/<AltitudeMeters>90\.00<\/AltitudeMeters>/);
 assert.equal((xml.match(/<Trackpoint>/g)||[]).length,3);
 const firstTrackpoint=xml.split('<Trackpoint>')[1].split('</Trackpoint>')[0];
 assert.ok(firstTrackpoint.indexOf('<AltitudeMeters>')<firstTrackpoint.indexOf('<DistanceMeters>'),'TCX trackpoint element order');
 assert.ok(firstTrackpoint.indexOf('<HeartRateBpm>')<firstTrackpoint.indexOf('<Cadence>'),'TCX sensor element order');
 const live=await readFile(new URL('../src/standalone.ts',import.meta.url),'utf8');
 assert.match(live,/tcxAltitudeElement\(profile\.samples,profile\.totalMeters,p\.distance\)/);
});
