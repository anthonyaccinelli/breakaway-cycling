import { readFileSync } from 'node:fs';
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
  assert(hud.includes('data-h="min-prompt"'));
  // Owner, Jan 1: one HUD for every game, the same in fights; watts have one place.
  assert.match(hud, /makeCorner\?\.\(el\.querySelector\('\.cq-min'\)\)/);
  assert.match(game, /makeCorner: createCornerHud,/);
  assert.doesNotMatch(game, /cq-fld-power/, 'no second power number under the rider');
  const ring = game.slice(game.indexOf('globalThis.LevelRing.mount('), game.indexOf('coins: () => s.coins'));
  assert.doesNotMatch(ring, /!s\.battle/, 'the level ring stays up in fights');
  assert.match(game, /if \(!b \|\| b\.kind === 'enemy'\) return '';/, 'only bosses and hordes take the top');
});

test("every battlefield is the owner's 320 × 180 art, the same file in Spindlkin, and leaves room for the bosses", () => {
  const rd = f => readFileSync(new URL('../' + f, import.meta.url)),
    js = rd('cycle-quest/game.js').toString();
  for (const [ch, set] of [[1, 'coast'], [2, 'forest'], [3, 'desert'], [4, 'mountain']]) {
    const png = rd(`cycle-quest/battle-bg-ch${ch}.png`);
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [320, 180], set);
    assert.ok(png.equals(rd(`games/spindlkin/public/pedalkin/biomes/${set}-field.png`)), set);
    assert.match(js, new RegExp(`battle-bg-ch${ch}\\.png', width: 320, rows: 180,`));
  }
  const clear = Number(js.match(/battle-bg-ch4\.png'.*?clear: (\d+)/)[1]);
  assert.ok(clear - 144 >= 134, 'Brannoc (144 wide) fits between Dame Tamsin and the trees');
});

test('health colours: your HP is green like the party, enemies are red, stamina is light blue, prompts stand out per battlefield', () => {
  const rd = f => readFileSync(new URL('../cycle-quest/' + f, import.meta.url), 'utf8'),
    css = rd('ride-hud.css'),
    js = rd('game.js');
  const has = (sel, color) => assert.ok(css.includes(`${sel} {\n  background: ${color};`), sel);
  has('#cq-preview .cq-min-hp i', '#32e05a');
  assert.match(css, /\.cq-fld-allyhp \{[^}]*#32e05a/);
  has('#cq-preview .cq-min-stamina i', '#4fb8d8');
  has('#cq-preview .cq-min-bosshp i', '#ff3b3b');
  has('#cq-preview .cq-hud-min .cq-fld-hp i', '#ff3b3b');
  assert.match(js, /const healthColor = \(\) => ENEMY_HEALTH;/);
  assert.match(css, /\.cq-min-prompt \{[^}]*color: var\(--prompt/);
  assert.equal(js.match(/battle-bg-ch\d\.png'.*prompt: '#/g).length, 4, 'every battlefield names its prompt colour');
  assert.match(js, /battle-bg-ch4\.png'.*prompt: '#ffd91a'/, 'yellow on snow');
});

test("handlebars follow the rider's gear tier in both games: bronze, silver and gold are the owner's art", async () => {
  const rd = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
  const { TIER_BARS, RIDER_ART } = await import('../cycle-quest/rider-fpv-art.js');
  assert.equal(TIER_BARS.length, 3);
  assert.equal(new Set([RIDER_ART.bars, ...TIER_BARS].map(b => b.src)).size, 4);
  for (const b of TIER_BARS) {
    assert.deepEqual(b.pivot, RIDER_ART.bars.pivot);
    assert.ok(rd('games/spindlkin/src/spindlkin-rider-art.ts').includes(b.src), 'the same art in Spindlkin');
  }
  assert.match(rd('cycle-quest/game.js'), /roadFpv\.fitBars\(s\.gear\?\.you\?\.handlebars \?\? -1, TIER_BARS\)/);
  assert.match(rd('games/spindlkin/src/spindlkin-fullwidth.ts'), /gearTier\?\.\('handlebars'\)\?\?-1,TIER_BARS/);
});
