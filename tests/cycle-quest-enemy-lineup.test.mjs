// Fights in the overlays (owner, Dec 24): no rider, enemies side by side on the bar, cascading
// cards on the handheld, Silver inlay border on both.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as lu from '../cycle-quest/enemy-lineup.js';
import { fightPrompt, promptMarkup, summitPrompt, heavyPrompt } from '../cycle-quest/fight-prompt.js';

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
  assert.match(html, /60<small> \/ 100<\/small>/);
  assert.equal(lu.lineupMarkup([]), '');
});

test('boss signs show once, for a lone boss, a group and a big pack', () => {
  const prompt = promptMarkup(fightPrompt('ease', 'BRACE', 'UNDER 210 W', { left: 24, fill: 0.64 }));
  for (const n of [1, 3, 8]) {
    const html = lu.lineupMarkup(Array.from({ length: n }, (_, i) => foe('F' + i, 50)), { prompt });
    assert.equal(count(html, /BRACE 24/g), 1);
    assert.match(html, /data-tone="ease"/);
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
  assert.match(assets, /'fight-prompt'/);
  assert.match(game, /PROMPT_CSS \+ HANDHELD_CSS \+ CARDS_CSS/);
  assert.match(game, /' \+ PROMPT_CSS \+ LINEUP_CSS \+ LEVEL_CSS;/);
  for (const css of [lu.LINEUP_CSS, lu.CARDS_CSS]) assert.ok(css.includes(lu.SILVER_FRAME));
  assert.doesNotMatch(game, /enemyCards\(/);
});

// Owner, Dec 25: enemy health in three solid stages, the number on the bar.
// Owner, Dec 31: enemies are red in every view, your side is green.
test('enemy health is red all the way down', () => {
  const color = hp => lu.healthNumber(foe('A', hp)).match(/background:(#\w+)/)[1];
  assert.deepEqual([100, 67, 66, 34, 33, 1].map(color), Array(6).fill('#d11f2d'));
  for (const n of [1, 3, 5]) {
    const html = lu.lineupMarkup(Array.from({ length: n }, () => foe('A', 20)));
    assert.equal(count(html, /background:#d11f2d/g), n);
  }
});

// Owner, Dec 25: the big prompt. Only Brace moves, and it fills; the rest is a number that counts down.
test('summit prompts: red ATTACK, blue BRACE that fills, yellow 2X DAMAGE, no other fills', () => {
  const at = (phase, extra = {}, opts = {}) =>
    summitPrompt({ phase, secondsLeft: 24, windup: false, grace: false, braceShare: 0.64, counterLanded: true, ...extra }, { brace: 210, ...opts });
  const attack = at('attack', { secondsLeft: 102 });
  assert.deepEqual([attack.tone, attack.text, attack.hint, attack.fill], ['push', 'ATTACK 1:42', 'HIT HARD', null]);
  const brace = at('brace');
  assert.deepEqual([brace.tone, brace.text, brace.hint, brace.fill, brace.notch], ['ease', 'BRACE 24', 'UNDER 210 W \xB7 64%', 0.64, true]);
  assert.deepEqual([at('attack', { windup: true, secondsLeft: 8 }).text, at('attack', { windup: true }).fill], ['BRACE IN 8', 0]);
  const counter = at('counter');
  assert.deepEqual([counter.tone, counter.text, counter.hint, counter.fill], ['bonus', '2X DAMAGE 24', 'COUNTER', null]);
  assert.equal(at('counter', { counterLanded: false }).tone, 'plain');
  assert.equal(at('attack', {}, { escape: 9 }).text, 'ESCAPES IN 9');
  assert.equal(at('brace', {}, { escape: 9 }).text, 'BRACE 24');
  // The last 5 seconds pulse, never on the bar that fills.
  assert.deepEqual([6, 5].map(n => at('counter', { secondsLeft: n }).soon), [false, true]);
  assert.equal(at('brace', { secondsLeft: 3 }).soon, false);
  assert.equal(heavyPrompt(2.4, 308, false).text, 'SURGE 3');
  assert.match(promptMarkup(brace), /width:64\.0%/);
  assert.doesNotMatch(promptMarkup(attack), /<i /);
  assert.equal(promptMarkup(null), '');
});
