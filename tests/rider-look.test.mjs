// Rider Settings (owner, Dec 26): six skin tones, jerseys and helmets, in the side and first-person views.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const mem = new Map();
globalThis.localStorage = { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) };
await import(new URL('../src/ride-character.js', import.meta.url));
const RC = globalThis.RideCharacter;
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('six of each, every colour different, and the usual look until the rider chooses', () => {
  for (const kind of ['skin', 'jersey', 'helmet']) {
    assert.equal(RC.LOOKS[kind].length, 6);
    assert.equal(new Set(RC.LOOKS[kind].map(o => o.c.join())).size, 6);
    for (const o of RC.LOOKS[kind]) for (const c of o.c) assert.match(c, /^#[0-9a-f]{6}$/);
  }
  assert.deepEqual(RC.look(), { skin: 'golden', jersey: 'brown', helmet: 'gold' });
  assert.deepEqual(RC.kit().slice(0, 3), ['#9f7355', '#543a27', '#f4d17d']);
});
test('a choice is kept with the character, one kind at a time, and only real choices are taken', () => {
  assert.ok(RC.setLook('skin', 'deep') && RC.setLook('jersey', 'maroon'));
  assert.deepEqual(RC.look(), { skin: 'deep', jersey: 'maroon', helmet: 'gold' });
  assert.equal(RC.kit()[0], '#a0434c', 'shown at once');
  assert.equal(RC.kit()[3].light, '#694433');
  for (const [k, v] of [['skin', 'nope'], ['__proto__', 'x'], ['shoes', 'red'], ['jersey', undefined]]) assert.equal(RC.setLook(k, v), false);
  const c = RC.load();
  c.xp = 900;
  RC.save(c);
  assert.equal(RC.look().skin, 'deep', 'survives other saves');
  c.look = { skin: '<b>', jersey: 5 };
  RC.save(c);
  assert.deepEqual(RC.look(), { skin: 'golden', jersey: 'brown', helmet: 'gold' }, 'damaged choices fall back');
});
test('a jersey picked before the earth tones becomes the nearest one', () => {
  const c = RC.load();
  for (const [was, now] of [['green', 'forest'], ['red', 'maroon'], ['yellow', 'ochre'], ['constructor', 'brown']]) {
    c.look = { jersey: was };
    RC.save(c);
    assert.equal(RC.look().jersey, now);
  }
});
test('both games use it in both views', () => {
  const quest = read('cycle-quest/game.js');
  assert.match(quest, /roadFpv\.wear\(partyOn\(\) \? riderKit\('you'\) : myKit\(\)\)/);
  assert.equal((quest.match(/partyOn\(\) \? riderKit\('you'\) : myKit\(\)/g) || []).length, 3, 'road, first person and battlefield');
  assert.match(read('games/spindlkin/src/spindlkin-fullwidth.ts'), /fpv\.wear\(riderKit\(\)\)/);
  assert.match(read('games/spindlkin/src/spindlkin-road-renderer.ts'), /this\.drawRider\(riderKit\(\)\)/);
  // The colours swapped in first person are the ones the arms are drawn in.
  for (const f of ['cycle-quest/road-fpv.js', 'games/spindlkin/src/spindlkin-road-fpv.ts']) for (const c of ['#bf977c', '#9f7355', '#6b4e39', '#543a27', '#eac468', '#977f43']) assert.ok(read(f).includes("'" + c + "'"));
});
