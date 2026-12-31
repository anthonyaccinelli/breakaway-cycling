import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FLASH, flashRate, createFlasher } from '../cycle-quest/enemy-flash.js';

test('enemies flash red from 75% health, exponentially faster as it runs out', () => {
  assert.equal(flashRate(1), 0);
  assert.equal(flashRate(0.76), 0);
  assert.equal(flashRate(0), 0, 'a beaten enemy stops');
  const at = [0.75, 0.6, 0.45, 0.3, 0.15].map(hp => flashRate(hp)),
    grow = at.slice(1).map((r, i) => r / at[i]);
  assert.ok(at[0] > 0.15 && at[0] < 0.3);
  for (const g of grow) assert.ok(Math.abs(g - grow[0]) < 1e-9 && g > 1.5, 'the same step up each time: exponential');
});
test('never more than 2 flashes a second, which with the hit flash makes 3, enraged or not (photosensitive riders)', () => {
  assert.equal(FLASH.fastest, 2);
  for (let hp = 0; hp <= 1; hp += 0.01) for (const rage of [null, 0, 600, 99999]) assert.ok(flashRate(hp, rage) <= 2);
  assert.ok(flashRate(0.9, 0) > 0, 'an enraged boss flashes at any health');
  assert.ok(flashRate(0.9, 240) > flashRate(0.9, 0), 'and faster the longer it rages');
});
test('the flasher counts out the beat, and reduced motion gets a steady tint', () => {
  const el = { dataset: { flash: '0.02' }, tagName: 'I', style: { opacity: '' } },
    root = { querySelectorAll: () => [el] };
  const tick = createFlasher();
  let flashes = 0, last = '';
  for (let i = 0; i < 300; i++) {
    tick(root, 1 / 30);
    if (el.style.opacity && !last) flashes++;
    last = el.style.opacity;
  }
  assert.ok(flashes >= 17 && flashes <= 20, flashes + ' flashes in 10 s near the end');
  const calm = createFlasher({ still: () => true });
  calm(root, 1);
  assert.equal(el.style.opacity, '0.35');
  el.dataset.flash = '0.5';
  calm(root, 1);
  assert.equal(el.style.opacity, '');
});
test('the full screen and both overlays flash, and a brace or heavy hit keeps its own signal', () => {
  const rd = f => readFileSync(new URL('../cycle-quest/' + f, import.meta.url), 'utf8');
  assert.match(rd('assets.js'), /'enemy-flash',/);
  assert.match(rd('game.js'), /if \(tone === 'brace' \|\| tone === 'windup'/);
  assert.match(rd('game.js'), /flashOverlay\(floating\.document, dt\)/);
  assert.match(rd('enemy-lineup.js'), /data-flash=/);
});
