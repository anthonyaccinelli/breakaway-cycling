import test from 'node:test';
import assert from 'node:assert/strict';

const mem = new Map();
globalThis.localStorage = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) };
await import('../src/ride-character.js?loot');
await import('../src/ride-loot-items.js?loot');
await import('../src/ride-loot.js?loot');
const L = globalThis.RideLoot, R = globalThis.RideCharacter;
const fresh = () => { mem.clear(); L.reset(); };
const watts = (n, w = 200) => Array(n).fill(w);

test('1,000 different items: 100 a slot, each with real bonuses, and none has a name', () => {
  assert.equal(L.ITEMS.length, 1000);
  assert.equal(new Set(L.ITEMS.map(i => JSON.stringify(i))).size, 1000);
  for (const s of L.SLOTS) assert.equal(L.ITEMS.filter(i => i[0] === s).length, 100);
  assert.deepEqual([0, 1, 2].map(r => L.ITEMS.filter(i => i[1] === r).length), [500, 330, 170]);
  for (let id = 1; id <= 1000; id++) {
    const it = L.item(id, 150);
    assert(it.lines.length >= 1 && it.lines.every(l => l.text && !/[#]|undefined/.test(l.text)), 'item ' + id);
    assert(!('name' in it));
  }
  // every effect turns up somewhere
  for (const e in L.EFFECTS) assert(L.ITEMS.some(i => e in i[2]), e);
});

test('20 minutes with power is a chest, the rest carries over, and riding without power pays none', () => {
  fresh();
  R.awardRide({ game: 'classic', samples: watts(900) });
  assert.equal(L.load().chests.length, 0);
  assert.equal(R.awardRide({ game: 'spindlkin', samples: watts(1600) }).chests, 2);
  assert.equal(L.load().sec, 100);
  assert.equal(R.awardRide({ game: 'classic', tss: 36, seconds: 3600 }).chests, 0);
  assert.equal(R.awardRide({ game: 'classic', samples: watts(3600), dry: true }).chests, 0);
  assert.equal(L.load().chests.length, 2);
});

test('chest loot is Rare or better, a Legendary comes by the 20th, and what you do not want pays coins', () => {
  fresh();
  L.addTestChests(20);
  const got = [];
  const all = () => 0.9999;
  for (let i = 0; i < 20; i++) {
    got.push(Math.max(...L.open(undefined, all).items.map(i => i.rank)));
    L.sellHand();
  }
  assert.deepEqual([...new Set(got.slice(0, 19))], [0]);
  assert.equal(got[19], 2);
  assert.equal(R.summary().coins, 19 * 250 + 2500);
  assert.equal(L.open(), null);
});

test('chainring loot gets rarer and stronger from 1T to 150T', () => {
  fresh();
  for (const t of [1, 75, 150]) L.addChainring(t);
  const c = L.load().chests;
  assert.deepEqual([c[0].p, c[0].e, c[0].l, c[2].p, c[2].e, c[2].l], [100, 0.2, 0.05, 150, 0.5, 0.3]);
  assert(c[1].l > c[0].l && c[1].l < c[2].l && c[1].p > 100 && c[1].p < 150);
});

test('Pedalborn: chapter bosses always drop, summit bosses one time in three', () => {
  fresh();
  assert.equal(L.addBoss('boss', 1, 0), 1);
  assert.equal(L.addBoss('summit', 1, 0, () => 0.5), 0);
  assert.equal(L.addBoss('summit', 1, 0, () => 0.2), 1);
  assert.equal(L.stepShare(1), 0);
  assert.equal(L.stepShare(6, 10), 1);
  assert.equal(Math.round(L.stepShare(6, 2) * 13) + 1, 6);
});

test('only the stronger of two same bonuses counts, and every penalty does', () => {
  assert.deepEqual(L.combine([{ bonus: { dmg: 10, hp: -10 } }, { bonus: { dmg: 25, hp: -20 } }, { bonus: { hp: 30 } }]), { dmg: 25, hp: 0 });
});

test('a chest offers three pieces for three different slots, each with its own rarity, and one is kept', () => {
  fresh();
  L.addTestChests(100);
  let mixed = 0;
  for (let n = 0; n < 100; n++) {
    const got = L.open().items;
    assert.equal(got.length, 3);
    assert.equal(new Set(got.map(i => i.slot)).size, 3);
    if (new Set(got.map(i => i.rank)).size > 1) mixed++;
    assert.equal(got[1].rank, Math.max(...got.map(i => i.rank)), 'the best one is in the middle');
    const best = L.RARITIES[Math.max(...got.map(i => i.rank))].coins, coins = R.summary().coins;
    if (n === 0) {
      assert.equal(L.add(2), 0);
      assert.deepEqual(L.wornList().map(x => x[0]), [got[2].id]);
      assert.equal(L.hand(), null, 'the other two are gone');
    } else {
      assert.equal(L.sellHand(), best);
      assert.equal(R.summary().coins - coins, best);
    }
  }
  assert(mixed > 10 && mixed < 95);
  // A piece left in hand by the build before this one is still there to take.
  const g = L.ITEMS.findIndex(i => i[0] === 'gloves') + 1;
  assert.deepEqual(L.merge({ updatedAt: 1, hand: { piece: [g, 100], chest: 'c' } }, {}).hand.pieces, [[g, 100]]);
});

test("a chest's odds are for the best of its three pieces", () => {
  const seen = [0, 0, 0];
  for (let round = 0; round < 20; round++) {
    fresh();
    for (let i = 0; i < 200; i++) L.addChainring(75);
    const c = L.load().chests[0];
    while (L.load().chests.length) {
      L.load().dry = 0; // without the promised Legendary
      seen[Math.max(...L.open().items.map(i => i.rank))]++;
      L.sellHand();
    }
    if (round === 19) {
      assert(Math.abs(seen[2] / 4000 - c.l) < 0.04, 'Legendary ' + seen[2] / 4000 + ' against ' + c.l);
      assert(Math.abs(seen[1] / 4000 - c.e) < 0.04, 'Epic ' + seen[1] / 4000 + ' against ' + c.e);
    }
  }
});

test('loot is an addition: two spaces a slot, the third replaces one, and one chest at a time', () => {
  fresh();
  L.addTestChests(200);
  const seen = {};
  for (let n = 0; n < 200; n++) {
    const got = L.open().items[0], list = L.fitted()[got.slot];
    if (n === 0) assert.equal(L.open(), null, 'the next chest waits for this one');
    if (list.length < 2) assert.equal(L.add(), 0);
    else {
      assert.equal(L.add(), -1);
      assert.equal(L.hand().items[0].id, got.id, 'still in hand');
      const old = list[1], paid = L.add(0, 1);
      assert.equal(paid, L.RARITIES[old.rank].coins);
      assert.equal(L.fitted()[got.slot][1].id, got.id);
      assert.equal(L.fitted()[got.slot][0].id, list[0].id);
    }
    seen[got.slot] = (seen[got.slot] || 0) + 1;
  }
  assert.equal(L.wornList().length, 20);
  assert.equal(L.hand(), null);
  assert.deepEqual(L.bonuses(), L.fromList(L.wornList()));
});

test('two computers: no chest is lost or opened twice, and no slot gets a third piece', () => {
  fresh();
  L.addTestChests(3);
  const before = JSON.parse(mem.get(L.KEY));
  L.open();
  L.add();
  const mine = JSON.parse(mem.get(L.KEY));
  before.chests.push({ id: 'other', at: 1, from: 'ride', p: 100, e: 0.2, l: 0.05 });
  const m = L.merge(mine, before);
  assert.equal(m.chests.length, 3); // two left and the new one; the opened one stays opened
  assert.deepEqual(m.fitted, mine.fitted);
  const id = s => L.ITEMS.findIndex(i => i[0] === s) + 1, g = id('gloves');
  const both = L.merge({ updatedAt: 2, fitted: { gloves: [[g, 100]] } }, { updatedAt: 1, fitted: { gloves: [[g + 10, 100], [g + 20, 100]] } });
  assert.deepEqual(both.fitted.gloves.map(x => x[0]), [g, g + 10]);
  assert.equal(L.merge({ updatedAt: 2, opened: ['c1'] }, { updatedAt: 1, hand: { piece: [g, 100], chest: 'c1' } }).hand, null);
});

test('a party rider can only bring real items, two a slot', () => {
  const id = L.ITEMS.findIndex(i => i[2].dmg > 0) + 1;
  assert.deepEqual(L.fromList([[id, 9999]]), L.combine([L.item(id, 150)]));
  const g = L.ITEMS.map((x, i) => [x, i + 1]).filter(([x]) => x[0] === 'gloves').map(([, i]) => i);
  assert.deepEqual(L.fromList(g.slice(0, 6).map(i => [i, 100])), L.combine(g.slice(0, 2).map(i => L.item(i, 100))));
  assert.deepEqual(L.fromList([[5000, 100], 'x', null]), {});
});

const run = (b, o, secs, random = () => 0.999) => {
  const f = L.fighter(b, random), out = [];
  for (let i = 0; i < secs; i++) out.push(f.step({ dt: 1, effort: 1, hp: 1, foe: 0.5, boss: false, climb: false, ...o }));
  return { f, out };
};
test('fight effects', () => {
  assert.equal(run({ dmg: 20, boss: 30 }, { boss: true }, 1).out[0].mult, 1.5);
  assert.equal(run({ dmg: 20, boss: 30 }, {}, 1).out[0].mult, 1.2);
  assert.equal(run({ burn: 20 }, { effort: 0.8 }, 1).out[0].mult, 1);
  assert.equal(run({ burn: 20 }, { effort: 1.05 }, 1).out[0].mult, 1.2);
  assert.equal(run({ shock: 5 }, { effort: 0.95 }, 60).out.reduce((n, x) => n + x.blow, 0), 15);
  assert(Math.abs(run({ steal: 5 }, { effort: 0.95 }, 60).out.reduce((n, x) => n + x.heal, 0) - 0.3) < 1e-9);
  assert.equal(run({ freeze: 5 }, {}, 60).out.filter(x => x.frozen).length, 5);
  assert(Math.abs(run({ ice: 20 }, { effort: 0.95 }, 1).out[0].soft - 0.2) < 1e-9);
  assert.equal(run({ crit: 100 }, {}, 1, () => 0).out[0].blow, 2);
  const s = L.fighter({ shield: 20, dr: 10 });
  assert.equal(s.hit(0.1), 0);
  assert(Math.abs(s.hit(0.2) - 0.07) < 1e-9);
  const w = L.fighter({ wind: 50 });
  assert.equal(w.wind(), 0.5);
  w.start();
  assert.equal(w.wind(), 0);
  // nothing worn changes nothing
  const n = L.fighter({});
  assert(!n.active);
  assert.equal(n.hit(0.4), 0.4);
  assert.equal(n.step({ dt: 1, effort: 2, hp: 1, foe: 1 }).mult, 1);
});

test('removing test chests brings back everything from before them, and keeps what was earned since', () => {
  fresh();
  mem.delete('spokebound.loot.backup');
  for (let i = 0; i < 3; i++) L.addChainring(50 + i);
  L.open();
  L.add(1);
  const mine = structuredClone(L.load());
  assert.equal(L.removeTests(), false, 'nothing to remove yet');
  L.addTestChests(10);
  L.addTestChests(10);
  for (let i = 0; i < 14; i++) {
    const got = L.open().items[1];
    if (L.add(1) < 0) L.add(1, 0);
    assert(got);
  }
  L.addChainring(120);
  assert.equal(L.removeTests(), true);
  assert.deepEqual(L.load().fitted, mine.fitted);
  assert.equal(L.load().chests.length, 3); // the two unopened ones and the new one
  assert(L.load().chests.every(c => c.from === 'chainring'));
  const again = L.merge(L.load(), { updatedAt: 1, opened: L.load().opened });
  assert.equal(again.chests.length, 3, 'the account does not take them back');
  assert.equal(L.testing(), false);
});
