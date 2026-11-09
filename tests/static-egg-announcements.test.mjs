import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {build} from 'esbuild';

test('egg celebrations have static artwork without keyframes, sparkles or scaling animation',async()=>{
 const src=await readFile(new URL('../src/pedalkin-egg-announcement.ts',import.meta.url),'utf8');
 assert.doesNotMatch(src,/@keyframes|\.style\.animation|SVGPolygonElement|SVGStyleElement|pkEggSparkle|pkEggPop/);
 assert.match(src,/transform:'translate\(75 0\)'/);
 assert.match(src,/EGG DISCOVERED!/);
 assert.match(src,/A PEDALKIN HATCHED!/);
 assert.match(src,/addWorkingCreatureSilhouette\(art,event\.species\)/);
});
test('static announcement module builds and ride renders popup after elevation',async()=>{
 const out=await build({entryPoints:[new URL('../src/pedalkin-egg-announcement.ts',import.meta.url).pathname],bundle:true,platform:'browser',format:'esm',write:false});
 assert.ok(out.outputFiles[0].contents.length>0);
 const src=await readFile(new URL('../src/spokemon-playable.ts',import.meta.url),'utf8');
 const profile=src.indexOf('drawProfile(view,f,transitioningGradePalette(svg));');
 const overlay=src.lastIndexOf('renderEggAnnouncement(eggOverlayView,eggAnnouncement);');
 // The earlier matching call belongs to the separate exact-artboard preview;
 // the legacy elevation renderer still paints eggs above its profile.
 assert.ok(profile>=0&&overlay>profile,'the egg should be painted above the elevation profile');
});
