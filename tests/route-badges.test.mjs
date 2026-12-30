import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildSync} from 'esbuild';
const bundle=entry=>import('data:text/javascript;base64,'+Buffer.from(buildSync({entryPoints:[entry],bundle:true,format:'esm',write:false,platform:'node',logLevel:'silent'}).outputFiles[0].text).toString('base64'));
const B=await bundle('src/route-badges.ts');
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('a finished route is gold and white; an unfinished one is black', ()=>{
 const on=B.badgeSvg('climb',true),off=B.badgeSvg('climb',false);
 assert.match(on,/fill="#f9b00b"/);assert.match(on,/fill="#fff"/);
 assert.match(off,/fill="#000"/);assert.doesNotMatch(off,/#f9b00b/);
});

test('climbs get the mountain and rolling routes get the wave, from the owner\'s art', ()=>{
 const climb=B.badgeSvg('climb',true),rolling=B.badgeSvg('rolling',true);
 assert.notEqual(climb,rolling);
 assert.equal((climb.match(/<path /g)||[]).length,3); // gear, mountain, peak cut-out
 assert.equal((rolling.match(/<path /g)||[]).length,2); // gear, wave
});

test('board names drop the section in brackets', ()=>{
 assert.equal(B.boardName('Danube Cycle Path (Wachau)'),'Danube Cycle Path');
 assert.equal(B.boardName('Mount Diablo'),'Mount Diablo');
});

test('the board is laid out at 1920 by 1080 and scaled to the screen; the route screen opens it', ()=>{
 const src=read('src/route-badges.ts');
 assert.match(src,/width:1920px!important;height:1080px!important/);
 assert.match(src,/Math\.min\(window\.innerWidth\/1920,window\.innerHeight\/1080\)/);
 assert.match(read('src/classic-route-reference.ts'),/class="cr-badges"/);
});
