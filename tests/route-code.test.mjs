// Owner, Jan 1: "at the end of a ride, give a route seed that can be shared".
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { routeCode, readRouteCode, looksLikeRouteCode } from '../src/route-code.js';
import { SHARED } from '../scripts/copy-shared.mjs';
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const pick = (list, i) => list[i % list.length];

test('everything a route is made from comes back out of its seed', () => {
  let n = 0;
  for (let i = 0; i < 4000; i++) {
    const r = {
      game: pick(['classic', 'spindlkin', 'pedalborn'], i), terrain: pick(['flat', 'rolling', 'mountain', 'punchy'], i >> 1),
      effort: pick([0.55, 1, 1.35], i >> 2), mode: pick(['stay', 'journey', 'epic'], i >> 3),
      place: pick(['coast', 'forest', 'desert', 'mountain', 'lair'], i >> 1), endless: i % 7 === 0,
      seed: (i * 249989) % 1000000001, miles: i % 7 === 0 ? null : 0.5 + (i % 1000) * 0.97, gainFeet: i % 5 ? null : (i * 37) % 200001
    };
    if (r.miles !== null) r.miles = Math.round(r.miles * 100) / 100;
    const code = routeCode(r);
    assert.match(code, /^[0-9A-HJKMNP-TV-Z]{4}(-[0-9A-HJKMNP-TV-Z]{1,4})+$/);
    assert.ok(code.replaceAll('-', '').length <= 18 && looksLikeRouteCode(code));
    assert.deepEqual(readRouteCode(code, r.game), r);
    n++;
  }
  assert.equal(n, 4000);
});

const R = { game: 'pedalborn', terrain: 'rolling', seed: 123456789, miles: 15, gainFeet: null, mode: 'journey', place: 'coast' };
test('pasted any way: lower case, spaces, O for 0, I or L for 1, other dashes', () => {
  const code = routeCode(R), want = readRouteCode(code);
  for (const s of [code.toLowerCase(), ' ' + code.replaceAll('-', ' ') + '\n', code.replaceAll('-', '\u2013'), code.replaceAll('0', 'o').replaceAll('1', 'l')]) assert.deepEqual(readRouteCode(s), want, s);
});

test('a mistyped seed is caught, and a seed from another game says which', () => {
  const code = routeCode(R), plain = code.replaceAll('-', '');
  let missed = 0, tries = 0;
  for (let i = 0; i < plain.length; i++) for (const c of '0123456789ABCDEFGHJKMNPQRSTVWXYZ') {
    if (c === plain[i]) continue;
    tries++;
    if (!readRouteCode(plain.slice(0, i) + c + plain.slice(i + 1)).error) missed++;
  }
  assert.ok(missed / tries < 0.01, missed + ' of ' + tries + ' slipped through');
  for (const s of ['', 'hello there friend', '12345678901', plain.slice(1), plain + '0', null]) assert.ok(readRouteCode(s).error, String(s));
  assert.match(readRouteCode(code, 'spindlkin').error, /is a Pedalborn route. Paste it in Pedalborn\./);
});

test("Classic's numbers are not mistaken for one, and a route without a seed has none", () => {
  for (const s of ['3001', '937093007', '1000000000', '', 'Auto']) assert.equal(looksLikeRouteCode(s), false);
  for (const r of [null, { ...R, terrain: 'GPX' }, { ...R, seed: undefined }, { ...R, seed: 1.5 }, { ...R, miles: 0 }, { ...R, miles: NaN }, { ...R, effort: 0.8 }]) assert.equal(routeCode(r), null);
});

test('every game gives it at the end of a ride and takes it back', () => {
  assert.deepEqual(SHARED['route-code.js'], ['cycle-quest/', 'games/spindlkin/src/']);
  assert.match(read('cycle-quest/assets.js'), /'route-code'/);
  assert.match(read('src/main.ts'), /if\(sharedSeed&&!editOriginal\)summaryExtras\(\)\.append\(seedCard\(/);
  assert.match(read('games/spindlkin/src/pedalkin-finish-card.ts'), /ride\.routeSeed/);
  assert.match(read('cycle-quest/game.js'), /sharedRoute\(shared\)/);
  for (const f of ['index.html', 'games/spindlkin/src/standalone.ts']) assert.match(read(f), /id="generatedSeed"[^>]*type="text"/, f);
});
