// Owner, Jan 1: a chest's boosts are compared with everything worn, on each card (layout A).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const box = new Map();
globalThis.localStorage = { getItem: k => box.get(k) ?? null, setItem: (k, v) => void box.set(k, String(v)), removeItem: k => void box.delete(k) };
await import('../src/ride-loot-items.js');
await import('../src/ride-loot.js');
const L = globalThis.RideLoot;
const none = () => Object.fromEntries(L.SLOTS.map(s => [s, []]));
const wear = (fitted, ids) => {
  box.set(L.KEY, JSON.stringify({ v: 1, updatedAt: 1, sec: 0, dry: 0, n: 1, chests: [], opened: [], hand: { pieces: ids.map(i => [i, 100]), chest: 'x', better: false }, fitted: { ...none(), ...fitted } }));
};
const rows = c => c.rows.map(r => [r.effect, r.before, r.after]);

test('a boost is an upgrade, no gain or a trade-off over all the gear, not only its own slot', () => {
  // socks +11% coins over gloves +9%; helmet find 5% under the tunic's 9%
  wear({ gloves: [[207, 100]], tunic: [[648, 100]], helmet: [[186, 100]] }, [70, 762, 456]);
  const socks = L.compare(0), helmet = L.compare(2);
  assert.deepEqual([socks.space, socks.out, socks.verdict, rows(socks)], [0, null, 'up', [['coins', 9, 11]]]);
  assert.equal(helmet.verdict, 'same');
  assert.equal(helmet.space, 1);
  assert.equal(helmet.rows[0].rival.slot, 'tunic');
});
test('both spaces taken: the swap that costs least is picked, the other can be asked for', () => {
  wear({ wheels: [[142, 100], [452, 100]] }, [762]); // +1% per 30 s, +7% damage; the new one gives +10% damage and a wound
  const best = L.compare(0), other = L.compare(0, 0);
  assert.deepEqual([best.space, best.out.id, best.verdict], [1, 452, 'up']);
  assert.deepEqual([other.out.id, other.verdict], [142, 'mixed']);
  assert.ok(rows(other).some(r => r[0] === 'combo' && r[1] === 1 && r[2] === 0));
});
test('the numbers shown are what the rider gets after taking it', () => {
  for (const [fit, id] of [[{ wheels: [[142, 100], [452, 100]] }, 762], [{ frame: [[851, 150], [861, 150]] }, 831], [{}, 835]]) {
    wear(fit, [id]);
    const c = L.compare(0);
    L.add(0, c.out ? c.space : undefined);
    const now = L.bonuses();
    for (const r of c.rows) assert.equal(now[r.effect] || 0, r.after, id + ' ' + r.effect);
  }
});
test('every effect has a short name; amounts are short', () => {
  for (const e of Object.keys(L.EFFECTS)) assert.ok(L.EFFECTS[e].n, e);
  assert.deepEqual([L.amount('dmg', 7.5), L.amount('dmg', -15), L.amount('freeze', 5.6), L.amount('critdmg', 397.5)], ['+7.5%', '−15%', '+5.6 s', '+398%']);
});
test('the cards pick in one step: no second screen', () => {
  const t = fs.readFileSync(new URL('../src/home-loot.ts', import.meta.url), 'utf8');
  assert.doesNotMatch(t, /replaceHtml|TAKE AND REPLACE/);
  assert.match(t, /What changes/);
  assert.match(t, /'Sell for '\+coins\(x\)/); // the boost that goes says what it pays; the button only says REPLACE
  assert.match(t, /c\.out\?'REPLACE':'TAKE IT'/);
});
test('taking the coins instead sits under the cards', () => {
  const t = fs.readFileSync(new URL('../src/home-loot.ts', import.meta.url), 'utf8');
  assert.ok(t.indexOf("button('sell','Take '") > t.indexOf("button('pick',"));
});
