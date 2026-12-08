import assert from 'node:assert/strict';
import test from 'node:test';
import { loadQuestModule } from './quest-loader.mjs';

const e = await loadQuestModule('endgame.js');
const market = await loadQuestModule('market.js');
const combat = await loadQuestModule('combat.js');
const progression = await loadQuestModule('progression.js');
const save = await loadQuestModule('save-state.js');

test('Tier II opens with the campaign; tiers add three enemy levels and more XP and coins', () => {
  assert.equal(e.endgameFor({ chapter: 5 }).tier, 1);
  assert.equal(e.endgameFor({ chapter: 6 }).tier, 2);
  const top = combat.chapterBossLevel(5);
  assert.deepEqual(e.tierLevels(2), { min: top + 1, max: top + 3, gate: top + 5 });
  assert.equal(e.tierLevels(100).max, top + 297);
  assert.deepEqual(e.tierRewards(1), { xp: 1, coins: 1 });
  const t5 = e.tierRewards(5);
  assert(Math.abs(t5.xp - 1.6) < 1e-9 && Math.abs(t5.coins - 1.8) < 1e-9);
  assert.equal(e.tierName(4), 'TIER IV');
  assert.equal(e.roman(2026), 'MMXXVI');
});

test('Freeroam only uses a tier you have unlocked, and only in Freeroam', () => {
  const s = { chapter: 6, mode: 'training', freeroamTier: 3, endgame: { tier: 2 } };
  assert.equal(e.activeTier(s), 1, 'Tier III is still locked');
  s.endgame.tier = 3;
  assert.equal(e.activeTier(s), 3);
  assert.equal(e.activeTier({ ...s, mode: 'adventure' }), 1);
});

test('the tier guardian comes after 10 miles at your highest tier and opens the next tier', () => {
  const s = { chapter: 6, mode: 'training', freeroamTier: 2 };
  assert.equal(e.gateTick(s, 9.9), false);
  assert.equal(e.gateTick(s, 0.2), true);
  e.loseGate(s);
  assert.equal(s.endgame.gateMiles, e.TIER.gateMiles - e.TIER.gateRetryMiles);
  assert.equal(e.winGate(s, 2), true);
  assert.equal(s.endgame.tier, 3);
  assert.equal(s.endgame.gateMiles, 0);
  // A lower tier never ticks toward a guardian.
  assert.equal(e.gateTick(s, 50), false);
});

test('Spire floors grow enemy HP 7% a floor and climb more floors with time to spare', () => {
  assert.equal(e.spireHP(1), 1);
  assert(Math.abs(e.spireHP(30) - 3.03) < 1e-9);
  assert.equal(e.spireLevel(40, 1), 40);
  assert.equal(e.spireLevel(40, 11), 42);
  assert.equal(e.spireChapter(6), 1);
  const s = { chapter: 6 };
  const run = e.startSpire(s, 1);
  assert.equal(run.left, 1200);
  assert.equal(e.spireNext(run), 'enemy');
  run.cleared = e.SPIRE.fights;
  assert.equal(e.spireNext(run), 'guardian');
  run.left = 9 * 60;
  const out = e.clearFloor(s, run);
  assert.deepEqual(
    { skip: out.skip, next: out.next, best: s.spire.best, shards: s.shards },
    { skip: 3, next: 4, best: 1, shards: e.shardsFor(1) }
  );
  const late = e.startSpire(s, 99);
  assert.equal(late.floor, 4, 'you can only enter floors you have opened');
  late.cleared = 4;
  late.left = 30;
  assert.equal(e.clearFloor(s, late).skip, 1);
});

test('the Spire clock runs out and averages watts for the leaderboard check', () => {
  const run = e.startSpire({ chapter: 6 }, 1);
  assert.equal(e.spireTick(run, 600, 200), false);
  assert.equal(e.spireTick(run, 600, 300), true);
  assert.equal(Math.round(run.watts), 250);
  e.failSpire({ chapter: 6 }, run, 'time');
  assert.equal(e.spireTick(run, 10, 300), false, 'a finished run never ticks');
});

test('Renown: a point a level past 40, never damage, free to reset', () => {
  const s = {};
  assert.equal(e.renownLeft(s, 40), 0);
  assert.equal(e.spendRenown(s, 'vigor', 40).ok, false);
  assert.equal(e.renownLeft(s, 43), 3);
  e.spendRenown(s, 'vigor', 43);
  e.spendRenown(s, 'fortune', 43);
  assert.equal(e.renownBonus(s, 'vigor'), 1);
  assert.equal(e.renownBonus(s, 'fortune'), 2);
  assert.equal(e.renownLeft(s, 43), 1);
  assert(!e.RENOWN.some(p => /damage/i.test(p.does)), 'Renown never adds damage');
  e.resetRenown(s);
  assert.equal(e.renownLeft(s, 43), 3);
});

test('masterworking takes a Carbon Dragonbone part to +12 with bigger steps at 4, 8 and 12', () => {
  const s = { coins: 0, shards: 10_000 };
  market.marketFor(s);
  assert.equal(market.masterworkPart(s, 'you', 'wheels').ok, false, 'needs the top tier');
  s.gear.you.wheels = 4;
  for (let r = 1; r <= 12; r++) assert.equal(market.masterworkPart(s, 'you', 'wheels').rank, r);
  assert.equal(market.masterworkPart(s, 'you', 'wheels').ok, false, 'twelve ranks');
  assert.equal(market.partBonus(s, 'you', 'wheels'), 30 + 2 * 12 + 3 * 3);
  const spent = Array.from({ length: 12 }, (_, i) => market.MASTERWORK.cost(i + 1)).reduce((a, b) => a + b);
  assert.equal(s.shards, 10_000 - spent);
  // Party parts cost less.
  assert(market.masterworkCost('healer', 1) < market.masterworkCost('you', 1));
});

test('endgame saves validate, and levels reach far past the old cap', () => {
  assert(progression.levelFromXP(progression.MAX_XP) > 2000);
  const base = save.readCharacter(
    JSON.stringify({
      version: 1,
      xp: 0,
      hp: 100,
      miles: 0,
      chapter: 6,
      mode: 'training',
      rideSeconds: 0,
      rideMiles: 0,
      nextEncounter: 60,
      reward: false
    })
  );
  const s = {
    ...base,
    freeroamTier: 3,
    shards: 12,
    endgame: { tier: 3, gateMiles: 2 },
    spire: { open: 5, best: 4, runs: 6 },
    spireRun: { floor: 5, left: 600, cleared: 2, guardian: false, watts: 210, seconds: 600 },
    renown: { vigor: 2 },
    masterwork: { you: { wheels: 3 } }
  };
  assert(save.validCharacter(s));
  assert(!save.validCharacter({ ...s, spireRun: { floor: 0, left: 1, cleared: 0 } }));
  assert(!save.validCharacter({ ...s, shards: -1 }));
});
