import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadQuestModule } from './quest-loader.mjs';
const c = await loadQuestModule('companion.js');
const seq = values => {
  let i = 0;
  return () => values[i++ % values.length];
};

test('Spindle joins at Chapter 2, mile 12, or at once for riders already past it', () => {
  assert.equal(c.spindleShouldJoin(1, 29), false);
  assert.equal(c.spindleShouldJoin(2, 11.9), false);
  assert.equal(c.spindleShouldJoin(2, 12), true);
  assert.equal(c.spindleShouldJoin(5, 0), true);
});

test('no finds, dives or potions before Spindle joins', () => {
  const rider = {};
  assert.equal(
    c.advanceSpindleFind(rider, 10000, 1, () => 0.5),
    null
  );
  assert.equal(c.spindleDive(rider, 20, 100), 0);
  assert.equal(rider.spindle?.joined ?? false, false);
});

test('finds come every 8–12 minutes: shiny coins, potions and rare trinkets', () => {
  const rider = { spindle: { joined: true, potions: 0, findIn: 600, diveIn: 10 } };
  assert.equal(
    c.advanceSpindleFind(rider, 599, 3, () => 0.5),
    null
  );
  const shiny = c.advanceSpindleFind(rider, 2, 3, seq([0.9, 0.5, 0.5]));
  assert.equal(shiny.kind, 'shiny');
  assert.equal(shiny.coins, Math.round((25 + 25 * 3) * 1.5));
  assert.equal(shiny.xp, undefined);
  assert(rider.spindle.findIn >= 480 && rider.spindle.findIn <= 720);
  for (let i = 0; i < 5; i++) {
    rider.spindle.findIn = 0;
    c.advanceSpindleFind(rider, 1, 3, seq([0.1, 0.5]));
  }
  assert.equal(rider.spindle.potions, 3, 'never more than 3 potions');
  rider.spindle.findIn = 0;
  const trinket = c.advanceSpindleFind(rider, 1, 5, seq([0.01, 0.5]));
  assert.equal(trinket.kind, 'trinket');
  assert.equal(trinket.xp, 1300);
  assert.equal(trinket.coins, 750);
});

test('Spindle dives every 10 s for one second of the rider damage (about +10%)', () => {
  const rider = { spindle: { joined: true, potions: 0, findIn: 600, diveIn: 10 } };
  let total = 0;
  for (let i = 0; i < 605; i++) total += c.spindleDive(rider, 0.1, 50);
  assert(Math.abs(total - 300) < 1e-6, 'six dives of 50 in a minute: ' + total);
});

test('a potion is drunk automatically below 25% HP in battle and heals 30%', () => {
  const rider = { spindle: { joined: true, potions: 2, findIn: 600, diveIn: 10 } };
  assert.equal(c.spindleAutoDrink(rider, 30, 100), 0);
  assert.equal(c.spindleAutoDrink(rider, 24, 100), 30);
  assert.equal(rider.spindle.potions, 1);
  assert.equal(c.drinkPotion(rider, 90, 100), 10, 'never heals past max HP');
  assert.equal(c.drinkPotion(rider, 50, 100), 0, 'none left');
});

test('the game wires Spindle in and serves its module', () => {
  const game = fs.readFileSync(new URL('../cycle-quest/game.js', import.meta.url), 'utf8');
  const assets = fs.readFileSync(new URL('../cycle-quest/assets.js', import.meta.url), 'utf8');
  assert.match(assets, /'companion',/);
  assert.match(game, /spindleShouldJoin\(s\.chapter/);
  assert.match(game, /const damage = riderDamage \+ \(dive \+ blow\) \/ dt;/);
  // Spindle's potions go into the bag (market.js), where the party uses them.
  assert.match(game, /s\.items\['potion-s'\] = \(s\.items\['potion-s'\] \|\| 0\) \+ spindle\.potions/);
});
