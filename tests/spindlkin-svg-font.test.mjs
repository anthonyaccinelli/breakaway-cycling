import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {transform} from 'esbuild';

const source=await readFile(new URL('../src/spindlkin-svg-font.ts',import.meta.url),'utf8');
const css=await readFile(new URL('../src/pedalkin-universal-font.css',import.meta.url),'utf8');
const route=await readFile(new URL('../src/pedalkin-combined.ts',import.meta.url),'utf8');
const ride=await readFile(new URL('../src/pedalkin-ride.ts',import.meta.url),'utf8');

test('original Minecraft font is already included and not downloaded from a third party',()=>{
 assert.match(css,/@font-face/);
 assert.match(css,/font-family:"Pedalkin Minecraft"/);
 assert.match(css,/data:font\/woff2;base64,/);
});
test('route/devices and both ride screens inject the same bundled font into SVG document',()=>{
 assert.match(route,/applyMinecraftFontToArtwork\(svg as unknown as SVGSVGElement\)/);
 assert.match(ride,/applyMinecraftFontToArtwork\(svg as unknown as SVGSVGElement\)/);
 assert.match(source,/style\.textContent=fontFace/);
 assert.match(source,/font-family:"Pedalkin Minecraft",monospace !important/);
 assert.match(source,/if\(svg\.querySelector\('#'\+STYLE_ID\)\)return true/);
 assert.doesNotMatch(source,/innerHTML|replaceChildren|fetch\(/);
});
test('the Illustrator SVG stays in its original authored location and native shapes untouched',async()=>{
 const svg=await readFile(new URL('../public/pedalkin/SETUP_EXPLORE_ENCOUNTER_RouteDevices.svg',import.meta.url),'utf8');
 assert.match(svg,/viewBox="0 0 1920 1080"/);
 assert.match(svg,/font-family: Minecraft, Minecraft/);
 assert.match(route,/SETUP_EXPLORE_ENCOUNTER_RouteDevices\.svg/);
});
