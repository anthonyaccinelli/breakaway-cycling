import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';

const fromRoot=(path)=>new URL('../'+path,import.meta.url);
const [svg,css,combined]=await Promise.all([
 'public/pedalkin/SETUP_EXPLORE_ENCOUNTER_RouteDevices.svg',
 'src/pedalkin-combined.css',
 'src/pedalkin-combined.ts'
].map(path=>readFile(fromRoot(path),'utf8')));

test('the Illustrator export links six PNGs which do not exist in the source tree',async()=>{
 const names=Array.from(svg.matchAll(/xlink:href="(SETUP_EXPLORE_ENCOUNTER_RouteDevices-\d+\.png)"/g),m=>m[1]);
 assert.deepEqual(names,Array.from({length:6},(_,i)=>'SETUP_EXPLORE_ENCOUNTER_RouteDevices-'+(i+1)+'.png'));
 for(const name of names)await assert.rejects(
  stat(fromRoot('public/pedalkin/'+name)),
  error=>error.code==='ENOENT',
  'An Illustrator image file was added; re-evaluate the missing-image hiding behavior'
 );
});
test('hide the entire exact artboard until its load handler removes broken image glyphs',()=>{
 assert.match(css,/\.pk-combined--exact:not\(\.pk-artwork-ready\) \.pk-combined-stage\s*\{\s*visibility:hidden;/);
 const remove=combined.indexOf("svg.querySelectorAll('image').forEach(icon=>icon.setAttribute('visibility','hidden'))");
 const font=combined.indexOf('applyMinecraftFontToArtwork(svg as unknown as SVGSVGElement)');
 const hover=combined.indexOf('bindAuthoredPanelHover(shell,svg as unknown as SVGSVGElement)');
 const reveal=combined.indexOf("shell.classList.add('pk-artwork-ready')");
 assert.ok(remove>=0&&font>remove&&hover>font&&reveal>hover,
  'Author SVG must be sanitized and styled before being revealed');
});
test('never modify, replace, or regenerate the original Illustrator SVG source',()=>{
 assert.ok(combined.includes('SETUP_EXPLORE_ENCOUNTER_RouteDevices.svg'));
 assert.ok(!combined.includes("svg.outerHTML="));
 assert.ok(!combined.includes('object.srcdoc'));
});
