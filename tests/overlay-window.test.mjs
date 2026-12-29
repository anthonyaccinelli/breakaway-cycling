import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildSync} from 'esbuild';

const bundle=entry=>import('data:text/javascript;base64,'+Buffer.from(buildSync({entryPoints:[entry],bundle:true,format:'esm',write:false,platform:'node',logLevel:'silent',loader:{'.css':'empty'}}).outputFiles[0].text).toString('base64'));
const O=await bundle('src/overlay-window.ts');
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const MI=1609.344;
// Shaped like the owner's Mt. Bachelor GPX: 46.2 mi with climbs at 9.8–13.0 and 13.7–16.4 mi.
const climbs=[{start:9.8*MI,end:13*MI,gain:260,grade:5},{start:13.7*MI,end:16.4*MI,gain:176,grade:4.1}];
const END=46.2*MI;

test('between climbs the overlay shows only the rest of the route', ()=>{
 const v=O.overlayTarget(climbs,5*MI,END);
 assert.equal(v.onClimb,false);
 assert.equal(v.start,5*MI);
 assert.equal(v.stop,END);
 assert.equal(v.title,'Rest of the route');
 assert.equal(v.sub,'41.2 mi to the finish');
});

test('on a climb the window is one climb long and the rider stays in the left quarter', ()=>{
 const span=3.2*MI;
 const early=O.overlayTarget(climbs,10.2*MI,END);
 assert.equal(early.onClimb,true);
 assert.equal(early.start,9.8*MI);
 assert.ok(Math.abs(early.stop-early.start-span)<1e-6);
 const late=O.overlayTarget(climbs,12.5*MI,END);
 assert.ok(Math.abs((12.5*MI-late.start)/(late.stop-late.start)-.25)<1e-9);
 assert.equal(late.title,'Climb 1 of 2');
 assert.equal(late.sub,'0.5 mi to the top');
});

test('easing never lets the rider drift past a quarter of the way across', ()=>{
 let view=O.overlayTarget(climbs,0,END),worst=0;
 for(let d=0;d<END;d+=40){
  view=O.easeOverlayView(view,O.overlayTarget(climbs,d,END),d,.35);
  worst=Math.max(worst,(d-view.start)/(view.stop-view.start));
 }
 assert.ok(worst<=.25+1e-9,'rider reached '+(worst*100).toFixed(1)+'%');
});

test('a short last stretch still gets a readable window', ()=>{
 const v=O.overlayTarget([],END-50,END);
 assert.ok(v.stop-v.start>=400);
 assert.ok(v.start<=END-50);
});

test('compact overlays show miles to go over the total, and the ridden part is grey', ()=>{
 const layouts=read('src/classic-overlay-layouts.ts'),main=read('src/main.ts');
 assert.match(layouts,/data-o="toGo"[\s\S]*data-o="bar"[\s\S]*data-o="total"/);
 assert.match(layouts,/data-o="vt1"[\s\S]*data-o="vt2"/);
 assert.match(main,/ridden\?'#465a5e':gradeColor\(grade\)/);
 assert.match(main,/overlayTarget\(riderClimbs,distance,routeEnd\)/);
});
