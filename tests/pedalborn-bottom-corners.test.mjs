import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL('../cycle-quest/' + path, import.meta.url), 'utf8');
const [game, hud, css] = await Promise.all(['game.js', 'ride-hud.js', 'ride-hud.css'].map(read));
const { fieldView } = await import(
  'data:text/javascript;base64,' + Buffer.from(hud).toString('base64')
);

test('the battlefield fills the screen and the rider is always on it', () => {
  for (const [w, h] of [[1920, 1080], [1440, 900], [1440, 780], [1024, 768], [2560, 1080], [3440, 1440]])
    for (const rows of [120, 180]) {
      const v = fieldView(w, h, rows);
      assert(v.x0 <= 42, w + 'x' + h + ': the rider (x 47) is on screen');
      assert(v.right <= v.x0 + v.cols, 'enemies end on screen');
      assert(v.right - 134 >= 90, 'room for enemies');
      if (w / h > 1.57) assert.equal(v.fp, h / rows, 'top to bottom');
    }
  const wide = fieldView(1920, 1080, 180);
  assert.deepEqual([wide.fp, wide.cols, wide.x0], [6, 320, 0], '180-row art shows whole at 16:9');
});

test('enemies past the edge close ranks toward the front one', () => {
  const src = game.slice(game.indexOf('function closeRanks('), game.indexOf('function battleView('));
  const closeRanks = new Function(src + 'return closeRanks')();
  const out = closeRanks([{ x: 170, w: 48 }, { x: 268, w: 48 }], 251);
  assert.equal(out[0].x, 170);
  assert(out.every(p => p.x + p.w / 2 <= 251));
  const one = [{ x: 150, w: 40 }];
  assert.equal(closeRanks(one, 251), one, 'nothing moves when everyone fits');
  assert.equal(closeRanks([{ x: 225, w: 106 }], 251)[0].x, 198, 'a lone boss steps forward');
});

test('bottom corners: what each screen shows', () => {
  for (const key of ['min-hr', 'min-time', 'min-distance', 'min-ascent', 'min-prompt'])
    assert(hud.includes('data-h="' + key + '"'), key);
  assert.match(css, /\[data-mode='cockpit'\] \.cq-min-right \{\n\s+display: none;/, 'no time or distance in fights');
  assert.match(css, /width: 33\.33%;/, 'the route is a third of the screen');
  assert.match(game, /class="cq-fld-power"/, 'power under the rider');
  assert.match(game, /if \(!b \|\| b\.kind === 'enemy'\) return '';/, 'only bosses and hordes take the top');
});
