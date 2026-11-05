import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {transform} from 'esbuild';

const source=await readFile(new URL('../src/pedalkin-grade-preview.ts',import.meta.url),'utf8');
const {code}=await transform(source,{loader:'ts',format:'esm',target:'es2022'});
const {gradeColor,gradeColoredElevationSvg}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));

test('setup preview reuses the exact six ride grade colors and thresholds',()=>{
 const samples=[[-3,'#f6d58c'],[0,'#9eca96'],[.9,'#9eca96'],[1,'#6aad38'],[3.9,'#6aad38'],[4,'#989141'],[7.9,'#989141'],[8,'#c6744a'],[11.9,'#c6744a'],[12,'#f45853']];
 for(const [grade,color] of samples)assert.equal(gradeColor(grade),color);
});
test('gradient profile visibly distinguishes flat, climbing and descending intervals',()=>{
 // 100m of distance per segment, climb 10m, descend 10m
 const svg=gradeColoredElevationSvg([100,100,110,100,100],400);
 assert.match(svg,/aria-label="Elevation profile colored by gradient/);
 assert.ok(svg.includes('fill="#f6d58c"'),'downhill is yellow');
 assert.ok(svg.includes('fill="#9eca96"'),'flat is light green');
 assert.ok(svg.includes('fill="#c6744a"'),'steep climb is orange');
 assert.match(svg,/stroke="#fcf0d6"/);
});
test('invalid empty preview safely produces no bands',()=>{
 assert.match(gradeColoredElevationSvg([],0),/No elevation profile available/);
});
test('preview makes no terrain mutations',()=>{
 const points=[120,131,140,100,95];
 const copy=points.slice();
 gradeColoredElevationSvg(points,3500);
 assert.deepEqual(points,copy);
});
