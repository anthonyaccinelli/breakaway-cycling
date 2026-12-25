// Room lights (owner, Dec 25): the strip's messages, and what color the ride asks for.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSync } from 'esbuild';
const load = async f => import('data:text/javascript;base64,' + Buffer.from(buildSync({ entryPoints: [new URL('../src/' + f, import.meta.url).pathname], bundle: true, format: 'esm', write: false }).outputFiles[0].text).toString('base64'));
const { lightFrame, unlockReply } = await load('ride-lights-strip.ts');
const { createLightMix, zoneRgb } = await load('ride-lights-mix.ts');
const hex = b => [...b].map(x => x.toString(16).padStart(2, '0')).join(' ');
const ride = (now, o = {}) => ({ now, watts: 200, ftp: 200, riding: true, grade: 0, calm: false, level: 1, ...o });

test('messages match the ones the owner\'s P04F strip accepted', () => {
  assert.equal(hex(lightFrame(0x15, [255, 0, 0])), 'a0 15 06 ff 00 00 25 c0');
  const u = unlockReply(0x10, 0x20);
  assert.deepEqual([...u].slice(0, 10), [0xa0, 0x01, 10, 0x43, 0x43, 0x48, 0x49, 0x50, 0x34, 0x6c]);
});
test('power zones have their own colors and climbing is brighter', () => {
  assert.equal(new Set([.4, .7, .85, 1, 1.1, 1.5].map(s => zoneRgb(s).join())).size, 6);
  const sum = g => createLightMix().color(ride(1, { grade: g })).reduce((a, b) => a + b);
  assert.ok(sum(6) > sum(0) * 1.5);
});
// Owner, Dec 25: green, then orange, red and purple; nothing below green changes.
test('green is followed by orange, red, then purple', () => {
  assert.deepEqual([.5, .6, .8, .95, 1.1, 1.3].map(zoneRgb), [[150, 130, 170], [0, 70, 255], [0, 255, 30], [255, 70, 0], [255, 0, 0], [150, 0, 255]]);
});
test('brightness scales everything and values stay in range', () => {
  const full = createLightMix().color(ride(1, { grade: 20, watts: 400 })), half = createLightMix().color(ride(1, { grade: 20, watts: 400, level: .5 }));
  assert.ok(full.every(v => v >= 0 && v <= 255)); assert.ok(Math.abs(full[0] / 2 - half[0]) <= 1);
});
test('a boss attack loops yellow to orange and a fall goes dark red', () => {
  const m = createLightMix(); m.color(ride(1)); m.hear({ kind: 'state', game: 'pedalborn', value: 'warn' }, 1000);
  const seen = []; for (let t = 1000; t < 6000; t += 110) seen.push(m.color(ride(t)));
  const late = seen.slice(12), green = late.map(c => c[1]);
  assert.ok(late.every(c => c[0] > 240 && c[2] < 10)); assert.ok(Math.max(...green) > 160 && Math.min(...green) < 75);
  m.hear({ kind: 'state', game: 'pedalborn', value: 'down' }, 6000);
  let c; for (let t = 6000; t < 12000; t += 110) c = m.color(ride(t));
  assert.ok(c[0] < 90 && c[1] < 5 && c[2] < 5);
});
// The general flash limit is three a second (WCAG 2.3.1); the lights stay well under it whatever a game sends.
test('no more than one flash a second, however many events arrive', () => {
  const m = createLightMix(), names = ['crit', 'hurt', 'kill', 'encounter', 'catch', 'levelup']; let i = 0; const lum = [];
  m.hear({ kind: 'state', value: 'warn' }, 0);
  for (let t = 1; t < 60000; t += 110) { for (let k = 0; k < 3; k++) m.hear({ kind: 'moment', value: names[i++ % 6] }, t); lum.push(m.color(ride(t)).reduce((a, b) => a + b)); }
  let flashes = 0, low = lum[0], up = false, high = lum[0];
  for (const v of lum) { if (up) { high = Math.max(high, v); if (v < high - 100) { up = false; low = v; } } else { low = Math.min(low, v); if (v > low + 100) { up = true; high = v; flashes++; } } }
  assert.ok(flashes <= 60, flashes + ' in 60 s');
});
test('calm lights skip the quick bursts, and unknown messages are ignored', () => {
  const a = createLightMix(), b = createLightMix();
  for (const m of [a, b]) m.color(ride(1));
  a.hear({ kind: 'moment', value: 'crit' }, 100); a.hear({ kind: 'moment', value: 'constructor' }, 100); a.hear({ kind: 'nope' }, 100);
  assert.deepEqual(a.color(ride(200, { calm: true })), b.color(ride(200, { calm: true })));
  a.hear({ kind: 'place', value: '__proto__' }, 200); assert.ok(a.color(ride(300)).every(Number.isFinite));
});
test('every Spindlkin biome has a light color', async () => {
  const { PLACES } = await load('ride-lights-mix.ts');
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../games/spindlkin/src/spindlkin-biome-journey.ts', import.meta.url), 'utf8');
  const ids = [...src.match(/forest:'PINE FOREST'[^\n]*/)[0].matchAll(/(\w+):'/g)].map(m => m[1]);
  assert.equal(ids.length, 4); assert.deepEqual(ids.sort(), Object.keys(PLACES).sort());
});

// Owner, Dec 25: five red-to-off flashes when a Pedalborn fight starts, under the three-a-second limit.
test('a new fight flashes red to off five times, safely slow, and not at all in calm lights', () => {
  const run = calm => { const m = createLightMix(), out = []; m.color(ride(1)); m.hear({ kind: 'moment', value: 'ambush' }, 1000); m.hear({ kind: 'moment', value: 'crit' }, 1300);
    for (let t = 1000; t < 5000; t += 110) out.push([t, m.color(ride(t, { calm }))]); return out; };
  const seen = run(false), ons = []; let on = false;
  for (const [t, c] of seen) { if (t < 4000 && !on && c[0] > 200 && c[1] === 0) { on = true; ons.push(t); } else if (on && c[0] < 30) on = false; }
  assert.equal(ons.length, 5);
  for (const t of ons) assert.ok(ons.filter(x => x >= t && x < t + 1000).length <= 2);
  assert.ok(run(true).every(([, c]) => c[1] > 20));
});
test('taming follows the gauge: yellow under, green in range, red over, then the biome again', () => {
  const m = createLightMix(); m.hear({ kind: 'place', value: 'coast' }, 0); let t = 0;
  const at = v => { m.hear({ kind: 'gauge', value: v }, t); let c; for (let i = 0; i < 60; i++) c = m.color(ride(t += 110)); return c; };
  const [lo, ok, hi, out] = ['below', 'in', 'above', ''].map(at);
  assert.ok(lo[0] > 200 && lo[1] > 100 && ok[1] > 200 && ok[0] < 5 && hi[0] > 200 && hi[1] < 25 && out[2] > 140);
});
