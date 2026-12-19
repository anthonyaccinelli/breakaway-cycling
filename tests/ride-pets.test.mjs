import test from 'node:test';
import assert from 'node:assert/strict';
const mem = new Map();
globalThis.localStorage = { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) };
await import(new URL('../src/ride-pets.js', import.meta.url));
const P = globalThis.RidePets;

test('every temperament has all four rarities and the roster covers 29 creatures', () => {
  assert.equal(Object.keys(P.PETS).length, 29);
  for (const t of P.ORDER) for (const r of ['common', 'uncommon', 'rare', 'mystic'])
    assert.ok(Object.values(P.PETS).some(p => p[2] === t && p[1] === r), t + ' ' + r);
});

test('rarity adds 10/20/30% and buddy level up to 50% to the passive boon; moves stay the same', () => {
  assert.equal(P.info('dear', 0).boon, 4);
  assert.equal(P.info('barkbud', 0).boon, 4.4);
  assert.equal(P.info('fernbro', 0).boon, 4.8);
  assert.equal(P.info('mooncap', 0).boon, 5.2);
  assert.equal(P.info('mooncap', 120 * 81).level, 10);
  assert.equal(P.info('mooncap', 120 * 81).boon, 7.8);
  assert.equal(P.info('mooncap', 120 * 400).boon, 7.8); // capped at level 10
  assert.equal(P.info('dear', 0).move, P.info('mooncap', 0).move);
  assert.equal(P.info('lanternmoth', 0).boonLabel, '2.6s earlier boss warnings');
  assert.equal(P.info('bob-moss', 0).id, 'mossgob');
});

test('only caught creatures can be chosen; Spindlkin saves are read, never written', () => {
  mem.clear();
  mem.set('spokemon-caught-v1', JSON.stringify([{ id: 'lanternmoth', count: 2, xp: 500 }, { id: 'bob-moss', count: 1, xp: 0 }, { id: 'unknown', count: 1 }]));
  const before = mem.get('spokemon-caught-v1');
  assert.deepEqual(P.caught().map(c => c.id).sort(), ['lanternmoth', 'mossgob']);
  assert.equal(P.choose('sketi'), false);
  assert.equal(P.current(), null);
  assert.equal(P.choose('lanternmoth'), true);
  assert.equal(P.current().name, 'Lanternmoth');
  assert.equal(P.current().level, 3);
  const r = P.roster();
  assert.equal(r.length, 29);
  assert.equal(r.filter(x => x.caught).length, 2);
  assert.equal(mem.get('spokemon-caught-v1'), before);
  P.choose(null);
  assert.equal(P.current(), null);
});
