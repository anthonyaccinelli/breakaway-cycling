// Fights in the overlays (owner, Dec 24): no rider, enemies side by side on the bar, cascading
// cards on the handheld, Silver inlay border on both.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as lu from '../cycle-quest/enemy-lineup.js';

const foe = (label, hp, extra = {}) => ({ label, hp, max: 100, level: 1, url: 'x.png', width: 32, height: 32, ...extra });
const count = (html, re) => (html.match(re) || []).length;

test('the bar keeps every enemy in place: own health bar, gold outline on the target, beaten ones greyed', () => {
  for (let dead = 0; dead < 3; dead++) {
    const html = lu.lineupMarkup(['CRAB', 'SHARK', 'OCTOPUS'].map((n, i) => foe(n, i < dead ? 0 : 75)));
    assert.equal(count(html, /class="pb-lu-cell"/g), 3);
    assert.equal(count(html, /class="pb-lu-bar"/g), 3);
    assert.equal(count(html, /data-dead/g), dead);
    assert.equal(count(html, /DEFEATED/g), dead);
    assert.equal(count(html, /data-on/g), 1);
    assert.ok(html.split('class="pb-lu-cell"')[dead + 1].startsWith(' data-on'));
  }
});

test('a lone enemy has its health on the left and its art on the right', () => {
  const html = lu.lineupMarkup([foe('SHARK', 60)]);
  assert.match(html, /pb-lu-one/);
  assert.ok(html.indexOf('pb-lu-info') < html.indexOf('pb-lu-art'));
  assert.match(html, /60 \/ 100 HP/);
  assert.equal(lu.lineupMarkup([]), '');
});

test('boss signs show once, for a lone boss, a group and a big pack', () => {
  const phase = { text: 'BRACE NOW', tone: 'brace' };
  for (const n of [1, 3, 8]) {
    const html = lu.lineupMarkup(Array.from({ length: n }, (_, i) => foe('F' + i, 50)), { phase });
    assert.equal(count(html, /BRACE NOW/g), 1);
    assert.match(html, /data-tone="brace"/);
  }
});

test('packs of four or more stand on the bottom edge under a vertical health column (owner, Dec 24)', () => {
  const html = lu.lineupMarkup([0, 25, 100, 100].map((hp, i) => foe('CRAB ' + 'ABCD'[i], hp)));
  assert.match(html, /pb-lu-pack/);
  assert.equal(count(html, /pb-lu-col/g), 4);
  assert.match(html, /height:25\.0%/);
  assert.ok(html.indexOf('pb-lu-col') < html.indexOf('<img'));
  assert.doesNotMatch(lu.lineupMarkup([1, 2, 3].map(i => foe('F' + i, 50))), /pb-lu-col/);
});

test('handheld cards: first up front, two waiting, the rest hidden; the beaten one goes and the next steps up', () => {
  const places = html => [...html.matchAll(/data-at="(\w+)"/g)].map(m => m[1]);
  assert.deepEqual(places(lu.cardsMarkup([1, 2, 3, 4, 5].map(i => foe('F' + i, 50)))), ['0', '1', '2', '3', '3']);
  assert.deepEqual(places(lu.cardsMarkup([foe('A', 0), foe('B', 50), foe('C', 50)])), ['gone', '0', '1']);
  assert.deepEqual(places(lu.cardsMarkup([foe('A', 0)])), ['gone']);
});

test('art is zoomed by whole numbers so pixels stay square', () => {
  assert.equal(lu.artZoom(32, 32, 240, 97), 3);
  assert.equal(lu.artZoom(48, 48, 240, 97), 2);
  assert.equal(lu.artZoom(131, 99, 324, 130), 1);
  assert.ok(lu.artZoom(64, 64, 40, 97) < 1);
});

test('both windows use the lineup and the Silver inlay border, and the module is served', async () => {
  const game = await readFile(new URL('../cycle-quest/game.js', import.meta.url), 'utf8');
  const assets = await readFile(new URL('../cycle-quest/assets.js', import.meta.url), 'utf8');
  assert.match(assets, /'enemy-lineup'/);
  assert.match(game, /HANDHELD_CSS \+ CARDS_CSS/);
  assert.match(game, /' \+ LINEUP_CSS \+ LEVEL_CSS;/);
  for (const css of [lu.LINEUP_CSS, lu.CARDS_CSS]) assert.ok(css.includes(lu.SILVER_FRAME));
  assert.doesNotMatch(game, /enemyCards\(/);
});
