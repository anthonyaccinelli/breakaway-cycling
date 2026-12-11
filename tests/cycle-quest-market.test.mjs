import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { loadQuestModule } from './quest-loader.mjs';
import { QUEST_ASSETS } from '../cycle-quest/assets.js';

const market = await loadQuestModule('market.js');
const { simulate, RIDERS } = await import('../scripts/simulate-balance.mjs');

test('the market module is served', () => {
  assert.equal(QUEST_ASSETS['market.js'], 'text/javascript; charset=utf-8');
});

test('five tiers, one per chapter, and four parts (frames and tires fit the party)', () => {
  assert.deepEqual(
    market.TIERS.map(t => [t.name, t.chapter]),
    [
      ['BRONZE', 1],
      ['SILVER', 2],
      ['GOLD', 3],
      ['MITHRAL', 4],
      ['CARBON DRAGONBONE', 5]
    ]
  );
  assert.deepEqual(market.PART_ORDER, ['frame', 'saddle', 'wheels', 'tires']);
  for (const part of market.PART_ORDER) {
    const values = market.PARTS[part].values;
    assert.equal(values.length, 5);
    for (let i = 1; i < 5; i++) assert(values[i] > values[i - 1], part + ' grows with each tier');
  }
  assert.deepEqual(market.WHO.healer.parts, ['frame', 'tires']);
  assert.deepEqual(market.WHO.knight.parts, ['frame', 'tires']);
  assert.equal(market.partPrice('knight', 1), market.PART_PRICES[1] * market.PARTY_PRICE_SHARE);
});

test('buying parts: any tier from the start, never twice, never below what you own', () => {
  const s = { coins: 100000 };
  assert.deepEqual(market.buyPart(s, 'you', 'frame', 2), { ok: true, price: market.PART_PRICES[2] });
  assert.equal(market.partBonus(s, 'you', 'frame'), market.PARTS.frame.values[2]);
  assert.equal(market.buyPart(s, 'you', 'frame', 1).reason, 'Already owned.');
  assert.equal(market.buyPart(s, 'you', 'frame', 2).reason, 'Already owned.');
  assert.equal(market.buyPart(s, 'healer', 'wheels', 0).reason, 'Not for sale.');
  assert(market.buyPart(s, 'knight', 'tires', 0).ok);
  const poor = { coins: 10 };
  assert.equal(market.buyPart(poor, 'you', 'wheels', 0).reason, 'Not enough coins.');
  assert.equal(poor.coins, 10);
});

test('items stack without limit and the party picks the smallest potion that will do', () => {
  const s = { coins: 1e6 };
  assert(market.buyItem(s, 'potion-s', 500).ok);
  assert.equal(s.items['potion-s'], 500);
  assert.equal(market.affordable({ coins: 130 }, 'potion-s'), 2);
  assert.equal(
    market.pickRestore({ 'potion-s': 1, 'potion-m': 1, 'potion-l': 1 }, 'heal', 0.25).id,
    'potion-m'
  );
  assert.equal(market.pickRestore({ 'potion-s': 1, 'potion-l': 1 }, 'heal', 0.4).id, 'potion-s');
  assert.equal(market.pickRestore({ 'potion-s': 3 }, 'heal', 0.05).id, 'potion-s', 'the biggest owned');
  assert.equal(market.pickRestore({}, 'heal', 0.1), null);
  assert.equal(market.pickRestore({ 'tonic-m': 1 }, 'stamina', 0.2).id, 'tonic-m');
  assert(market.takeItem(s, 'potion-s'));
  assert.equal(s.items['potion-s'], 499);
  assert(!market.takeItem(s, 'elixir'));
});

test('what the bag can use depends on where you are', () => {
  assert.equal(market.usable('smoke-bomb', { battle: 'enemy' }), '');
  assert.match(market.usable('smoke-bomb', { battle: 'boss' }), /random fight/);
  assert.match(market.usable('whetstone', {}), /fight/);
  assert.match(market.usable('tent', { battle: null, adventure: false }), /story road/);
  assert.equal(market.usable('tent', { battle: null, adventure: true }), '');
  assert.match(market.usable('revive', { down: 0 }), /fallen/);
  assert.match(market.usable('auto-revive', {}), /by itself/);
});

test('the menus are short lists that always end with BACK or CLOSE', () => {
  const s = { coins: 6000 },
    party = { healer: true, knight: false };
  const paths = [
    [],
    ['bike'],
    ['bike', 'frame'],
    ['bike', 'frame', 'you'],
    ['bike', 'frame', 'you', 'tier-1'],
    ['bike', 'wheels'],
    ['bike', 'wheels', 'tier-0'],
    ['items'],
    ['items', 'potion-l']
  ];
  for (const path of paths) {
    const m = market.marketMenu(s, path, party);
    assert(m.title && m.rows.length >= 2, path.join('/'));
    assert(['back', 'close'].includes(m.rows.at(-1).id), path.join('/') + ' ends with a way out');
  }
  assert.deepEqual(
    market.marketMenu(s, [], party).rows.map(r => r.label),
    ['BIKE UPGRADES', 'ITEMS', 'CLOSE']
  );
  // Frames ask who for; Dame Tamsin hasn't joined yet.
  const who = market.marketMenu(s, ['bike', 'frame'], party).rows;
  assert.equal(who.find(r => r.id === 'knight').disabled, true);
  // Silver (5,000) is affordable with 6,000 coins; gold is not.
  const tiers = market.marketMenu(s, ['bike', 'frame', 'you'], party).rows;
  assert.equal(tiers[1].disabled, false);
  assert.equal(tiers[2].disabled, true);
  // The bag lists only what you carry.
  const bag = market.bagMenu({ coins: 0, items: { tent: 2 } }, [], { battle: null, adventure: true });
  assert.deepEqual(
    bag.rows.map(r => r.id),
    ['tent', 'close']
  );
});

test('prices keep each tier out of reach until about its chapter (balance simulator)', () => {
  const rows = simulate(RIDERS.typical, { gear: false });
  // Coins in hand entering each chapter (no spending).
  const entering = [0, ...rows.map(r => r.coins)];
  for (let tier = 1; tier < market.TIERS.length; tier++) {
    const chapter = market.TIERS[tier].chapter;
    assert(
      entering[chapter - 2] < market.PART_PRICES[tier],
      market.TIERS[tier].name + ' not a chapter early'
    );
    assert(
      entering[chapter - 1] >= market.PART_PRICES[tier] * 0.9,
      market.TIERS[tier].name + ' by its chapter'
    );
  }
});

test('the game wires the market, the bag, party HP and the Click hold', async () => {
  const game = await readFile(new URL('../cycle-quest/game.js', import.meta.url), 'utf8');
  const main = await readFile(new URL('../src/main.ts', import.meta.url), 'utf8');
  assert.match(game, /parentSend\(\{ type: 'click-hold' \}\)/);
  assert.match(game, /HOLD_SECONDS = 3/);
  assert.match(game, /takeItem\(s, 'auto-revive'\)/);
  assert.match(game, /choose\(m\.plus \? 'coins' : 'heal'\)/);
  assert.match(main, /data\.type==='click-hold'/);
});

test('coin purses turn up every 3–7 miles', () => {
  const rider = {},
    seq = values => () => values.shift() ?? 0.5;
  assert.equal(market.coinPurseFind(rider, 1, 10, seq([0])), null, 'the first is 3 miles off');
  const purse = market.coinPurseFind(rider, 2, 10, seq([0.5, 0.5, 0.5]));
  assert.equal(purse.coins, Math.round((20 + 40) * 1.5));
  assert.match(purse.text, /\+90 coins/);
  assert(rider.purseRemaining >= 3 && rider.purseRemaining <= 7);
  assert.equal(market.coinPurseFind(rider, 0, 10), null);
});

test('workout intervals pay for minutes, intensity and time in range', () => {
  const vo2 = { minutes: 4, low: 1.15, high: 1.25 },
    easy = { minutes: 4, low: 0.55, high: 0.65 };
  // 4 min × (20 + 2 × 10) coins × 1.2 × 100% in range.
  assert.equal(market.intervalCoins(vo2, 1, 10), Math.round(4 * 40 * 1.2));
  assert.equal(market.intervalCoins(vo2, 0.5, 10), Math.round(4 * 40 * 1.2 * 0.5));
  assert(market.intervalCoins(vo2, 1, 10) > market.intervalCoins(easy, 1, 10), 'harder pays more');
  assert.equal(market.intervalCoins(vo2, 0, 10), 0);
  assert.equal(market.WORKOUT_COINS.finishBonus, 0.2);
});
