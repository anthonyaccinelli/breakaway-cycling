// Time Played: a Classic ride (any host ride) adds its time, distance and climbing.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const mem = new Map();
globalThis.localStorage = { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) };
const el = () => ({ append() {}, setAttribute() {}, classList: { add() {} }, style: {}, dataset: {}, set textContent(v) {}, set innerHTML(v) {}, set className(v) {} });
globalThis.document = { createElement: el, getElementById: () => null, querySelector: () => null };
vm.runInThisContext(readFileSync(new URL('../src/ride-character.js', import.meta.url), 'utf8'));
const out = buildSync({ entryPoints: [new URL('../src/shared-character.ts', import.meta.url).pathname], bundle: true, format: 'esm', write: false, platform: 'neutral', external: ['./ride-character.js'], logLevel: 'silent' });
const code = out.outputFiles[0].text.replace(/^import\s+["'][^"']*ride-character\.js["'];?/m, '');
const mod = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));

test('a Classic ride adds time, distance and ascent to Time Played', () => {
  mem.clear();
  const samples = [];
  for (let i = 0; i <= 1200; i++) samples.push({ seconds: i, distance: i * 8, odometer: i * 8, elevation: 600 + Math.min(i, 600) * 0.1, power: 200, hasPower: true });
  mod.awardSharedRide({ mode: 'classic', samples, workoutBonus: false, legacyFtp: 220 });
  const s = JSON.parse(mem.get('ride-breakaway.character.v1')).stats;
  assert.ok(s.seconds >= 1200 && s.seconds <= 1201, 'seconds ' + s.seconds);
  assert.equal(s.meters, 9600);
  assert.equal(Math.round(s.ascent), 60);
  assert.ok(s.coins > 0);
});
