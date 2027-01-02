import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { cornerReadouts, cornerDistance, CORNER_HUD_CSS } from '../src/corner-hud.js';
import { SHARED } from '../scripts/copy-shared.mjs';
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('one HUD: Classic, Spindlkin and Pedalborn all use the same file and the same level ring', () => {
  assert.deepEqual(SHARED['corner-hud.js'], ['cycle-quest/', 'games/spindlkin/src/']);
  for (const p of ['src/classic-first-person.ts', 'games/spindlkin/src/spindlkin-fullwidth.ts', 'cycle-quest/game.js']) {
    assert.match(read(p), /createCornerHud/, p);
    assert.match(read(p), /theme: ?'hud'/, p);
  }
  assert.match(read('cycle-quest/assets.js'), /'corner-hud'/, 'Pedalborn is allowed to load it');
});

test('readouts: watts, heart rate, grade, then gear, or cadence without virtual gears', () => {
  const ride = { watts: 211.6, heartRate: 148, grade: 4.52, gear: 12, cadence: 88 };
  const show = r => cornerReadouts(r).map(x => x.value + ' ' + x.label);
  assert.deepEqual(show(ride), ['212 watts', '148 bpm', '4.5% grade', '12 gear']);
  assert.deepEqual(show({ ...ride, gear: null, heartRate: null, grade: -0.02 }), ['212 watts', '— bpm', '0.0% grade', '88 rpm']);
});

test('distance is ridden / left; an endless road shows only what was ridden', () => {
  assert.equal(cornerDistance(1609.344, 28968.192), '1.0 / 18.0<em>mi</em>');
  assert.equal(cornerDistance(1609.344, null), '1.0<em>mi</em>');
  assert.equal(cornerDistance(5000, -20), '3.1 / 0.0<em>mi</em>');
});

test('the ascent keeps no space for digits it does not have', () => {
  const rule = CORNER_HUD_CSS.match(/\.ch-hud \.ch-up\{[^}]*\}/)[0];
  assert.doesNotMatch(rule, /min-width/);
});

test("Classic's first person: an option, its scenery stays with the route, and a workout's target colours the watts", async () => {
  const src = read('src/classic-first-person.ts').replace("import {createCornerHud,drawCornerRoute,drawCornerWorkout} from './corner-hud.js';", '');
  const C = await import('data:text/javascript;base64,' + Buffer.from(ts.transpile(src, { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext })).toString('base64'));
  const shape = C.roadShape([{ distance: 0, elevation: 100 }, { distance: 1000, elevation: 150 }], 'forest');
  assert.equal(shape.samples.length, 101);
  assert.equal(shape.samples[50], 125);
  assert.equal(C.sceneryFor('', 'Loop', 12), C.sceneryFor('', 'Loop', 12));
  assert.ok(C.SCENERY.includes(C.sceneryFor('', 'Loop', 12)));
  assert.equal(C.sceneryFor('desert', 'Loop', 12), 'desert');
  assert.deepEqual([C.wattsState(200, 205), C.wattsState(150, 205), C.wattsState(260, 205), C.wattsState(200, null)], ['good', 'low', 'high', '']);
  assert.match(src, /let on=read\(CLASSIC_VIEW_KEY\)==='first-person';/, 'the elevation profile unless chosen');
  assert.match(src, /if\(plan\)\{.*drawCornerWorkout/, 'a workout replaces the route');
});

test('the numbers in the route box are plain: no outline (owner, Jan 1)', async () => {
  const fs = await import('node:fs');
  const t = fs.readFileSync(new URL('../src/corner-hud.js', import.meta.url), 'utf8');
  assert.match(t, /\.ch-box\.ch-box\{[^}]*text-shadow:none\}/);
});
