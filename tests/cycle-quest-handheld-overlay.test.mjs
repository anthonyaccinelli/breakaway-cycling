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

// Owner, Dec 25: the yellow line follows the rider instead of staying at the left edge.
test('the rider line crosses the profile, always with road ahead until the finish', () => {
  const mile = 1609.344, five = 5 * mile, total = 23 * mile;
  let last = -1, moved = 0;
  for (let m = 0; m <= 23; m += 0.1) {
    const at = m * mile, from = hh.profileWindow(at, 0, total, five), x = (at - from) / five;
    assert.ok(x >= -1e-9 && x <= 1 + 1e-9, m + ' ' + x);
    if (m < 18.9) assert.ok(x <= 0.81, 'road ahead at ' + m);
    if (x > last) moved++;
    last = x;
  }
  assert.ok(moved > 220);
  // An endless route drops old road: the line keeps its place when that happens.
  const at = 12.3 * mile, drop = 6 * mile;
  const a = (at - hh.profileWindow(at, 0, 40 * mile, five)) / five, b = (at - drop - hh.profileWindow(at - drop, drop, 34 * mile, five)) / five;
  assert.ok(Math.abs(a - b) < 1e-6);
  assert.equal(hh.profileWindow(0, 0, 2 * mile, five), 0);
});
