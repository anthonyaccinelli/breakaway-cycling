import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as hh from '../cycle-quest/handheld-overlay.js';

const memory = () => {
  const m = new Map();
  return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) };
};

test('the handheld is 240 × 376 (240 × 293 minimized) and the default overlay', () => {
  assert.deepEqual(hh.handheldWindowSize(false), { width: 240, height: 376 });
  assert.deepEqual(hh.handheldWindowSize(true), { width: 240, height: 293 });
  const store = memory();
  assert.equal(hh.overlayLayout(store), 'handheld');
  hh.setOverlayLayout(store, 'bar');
  assert.equal(hh.overlayLayout(store), 'bar');
  assert.equal(hh.handheldMini(store), false);
  hh.setHandheldMini(store, true);
  assert.equal(hh.handheldMini(store), true);
  // No storage (private mode): the defaults, no errors.
  assert.equal(hh.overlayLayout(null), 'handheld');
});

test('a fight or a victory pops a minimized handheld open', () => {
  assert.equal(hh.handheldShowsMini(true), true);
  assert.equal(hh.handheldShowsMini(true, { battle: true }), false);
  assert.equal(hh.handheldShowsMini(true, { reward: true }), false);
  assert.equal(hh.handheldShowsMini(false), false);
});

test('the game opens the handheld and keeps the bar as an option', async () => {
  const game = await readFile(new URL('../cycle-quest/game.js', import.meta.url), 'utf8');
  const assets = await readFile(new URL('../cycle-quest/assets.js', import.meta.url), 'utf8');
  assert.match(assets, /'handheld-overlay'/);
  assert.match(game, /mountHandheld\(floating, host/);
  assert.match(game, /Overlay style: /);
  // Every Overlay button asks which one first (owner, Dec 25); only a choice opens the window.
  assert.equal((game.match(/openFloating\(\)/g) || []).length, 2);
  assert.doesNotMatch(game, /(onclick = |openOverlay: )openFloating/);
  // The road and cyclist draw on the overlay window's own frames.
  assert.match(game, /floating\.requestAnimationFrame\(handheldFrame\)/);
});

test('heart rate is a readout in every state, and the minimize button stays inside its row (owner, Dec 24)', async () => {
  const { readFileSync } = await import('node:fs');
  const code = readFileSync(new URL('../cycle-quest/handheld-overlay.js', import.meta.url), 'utf8');
  assert.match(code, /tile\('heart', 'HEART'\)/);
  assert.match(code, /key !== 'heart' &&/);
  // The game's buttons have a 36px minimum height; the toggle opts out so it never covers a tile.
  assert.match(code, /#cq-preview \.pb-hh-toggle\{[^}]*height:24px;min-height:0/);
  // A title over the road replaces the chapter and boss labels instead of printing on top of them.
  assert.match(code, /\.pb-hh\[data-banner\] \.pb-hh-tag\{display:none\}/);
  const css = readFileSync(new URL('../cycle-quest/game.css', import.meta.url), 'utf8');
  assert.match(css, /left: auto;\n  bottom: auto;\n  width: calc\(100% - 24px\);/);
});

// Owner, Dec 25: the yellow line stands a third of the way across, with the road ridden darker behind it.
test('the rider line stands a third of the way across the profile', () => {
  const rects = [];
  const g = { clearRect() {}, set fillStyle(c) { this.c = c; }, fillRect(x, y, w, h) { rects.push([this.c, x, y, w, h]); } };
  hh.drawProfile({ width: 252, height: 46, getContext: () => g }, { elevations: Array.from({ length: 63 }, (_, i) => i), climb: [40, 50] }, false);
  assert.deepEqual(rects.at(-1).slice(0, 2), ['#ffe777', 84]);
  assert.equal(rects[0][0], '#36447c');
  assert.equal(rects[30][0], '#5d6fb4');
  assert.equal(rects[45][0], '#d9a441');
});

// Owner, Dec 25: exploring uses the fight's layout, with TIME and DISTANCE for HP and STAMINA.
test('explore and fight readouts share one layout; gear shows only with virtual gears', async () => {
  const code = await readFile(new URL('../cycle-quest/handheld-overlay.js', import.meta.url), 'utf8');
  const game = await readFile(new URL('../cycle-quest/game.js', import.meta.url), 'utf8');
  const main = await readFile(new URL('../src/main.ts', import.meta.url), 'utf8');
  const order = [...code.matchAll(/^  tile\('(\w+)'/gm)].map(m => m[1]);
  assert.deepEqual(order, ['power', 'heart', 'gear', 'cadence', 'time', 'distance', 'hp', 'stamina']);
  assert.match(game, /gear: live\.virtualGears === true \?/);
  assert.match(main, /virtualGears:drivetrainMode==='virtual'/);
});

// Owner, Dec 25: while exploring, HP and stamina bars (no numbers) stand where the wordmark is in a fight.
test('exploring shows HP and stamina bars in the wordmark row', async () => {
  const code = await readFile(new URL('../cycle-quest/handheld-overlay.js', import.meta.url), 'utf8');
  assert.match(code, /\[data-scene='road'\] \.pb-hh-vitals\{display:flex\}/);
  assert.match(code, /\[data-scene='road'\] \.pb-hh-brand>span\{display:none\}/);
  assert.match(code, /bar\('vital-hp', r\.hpPct\);\n    bar\('vital-stamina', r\.staminaPct\);/);
});
