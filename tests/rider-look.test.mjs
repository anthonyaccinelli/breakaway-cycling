// Owner, Jan 1: no customization screen. The tunic and gloves take the color of the gear bought, as the
// handlebars do, in every game. (Dec 26 to Jan 1 the rider picked skin, jacket and helmet by hand.)
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const mem = new Map();
globalThis.localStorage = { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) };
const realNow = Date.now;
let skip = 0;
Date.now = () => realNow() + (skip += 2000); // the kit is worked out once a second
await import(new URL('../src/ride-character.js', import.meta.url));
const RC = globalThis.RideCharacter;
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const wear = you => mem.set('cycle-quest-character-v1', JSON.stringify({ gear: { you } }));

test('plain gear looks as drawn; every tier of tunic and gloves has its own colors', () => {
  assert.deepEqual(RC.kit().slice(0, 3), ['#9f7355', '#543a27', '#f4d17d']);
  assert.deepEqual(RC.kit()[4], { light: '#604431', dark: '#3c2e24' });
  const seen = new Set();
  for (let t = -1; t < 5; t++) {
    wear({ tunic: t, gloves: t });
    const k = RC.kit();
    assert.deepEqual([k[0], k[1]], RC.TUNICS[t + 1]);
    assert.deepEqual([k[4].light, k[4].dark], RC.GLOVES[t + 1]);
    seen.add(k[0] + k[4].light);
  }
  assert.equal(seen.size, 6);
  wear({ tunic: 2, gloves: 0 });
  assert.equal(RC.kit()[0], RC.TUNICS[3][0], 'each piece on its own');
  assert.equal(RC.kit()[4].light, RC.GLOVES[1][0]);
});
test('a skin tone picked before stays; an old jacket or helmet does not', () => {
  wear({});
  const c = RC.load();
  c.look = { skin: 'deep', jersey: 'maroon', helmet: 'blue' };
  RC.save(c);
  assert.equal(RC.kit()[3].light, '#694433');
  assert.deepEqual(RC.kit().slice(0, 3), ['#9f7355', '#543a27', '#f4d17d']);
  for (const skin of ['<b>', '__proto__', 5]) {
    c.look = { skin };
    RC.save(c);
    assert.equal(RC.kit()[3].light, '#dcaa78');
  }
});
test('there is no screen for it', () => {
  assert.ok(!existsSync(new URL('../src/rider-look-ui.ts', import.meta.url)));
  assert.doesNotMatch(read('src/home-character.ts') + read('src/device-start.ts'), /CUSTOMIZATION|'LOOK'|mountRiderLook/);
});
test('every game draws the rider in it, in both views', () => {
  const quest = read('cycle-quest/game.js');
  assert.match(quest, /roadFpv\.wear\(partyOn\(\) \? riderKit\('you'\) : myKit\(\)\)/);
  assert.equal((quest.match(/partyOn\(\) \? riderKit\('you'\) : myKit\(\)/g) || []).length, 3, 'road, overlay and battlefield');
  assert.match(read('games/spindlkin/src/spindlkin-fullwidth.ts'), /fpv\.wear\(riderKit\(\)\)/);
  assert.match(read('src/classic-first-person.ts'), /road\.wear\(kit\)/);
  // The colours swapped in first person are the ones the arms are drawn in.
  for (const f of ['cycle-quest/road-fpv.js', 'games/spindlkin/src/spindlkin-road-fpv.ts']) for (const c of ['#bf977c', '#9f7355', '#6b4e39', '#543a27', '#eac468', '#977f43', '#604431', '#3c2e24']) assert.ok(read(f).includes("'" + c + "'"));
});
