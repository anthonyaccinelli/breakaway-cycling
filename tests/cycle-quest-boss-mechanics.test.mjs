import test from 'node:test';
import assert from 'node:assert/strict';
import { loadQuestModule } from './quest-loader.mjs';

const m = await loadQuestModule('boss-mechanics.js');
const combat = await loadQuestModule('combat.js');
const R = m.BOSS_RULES;

const boss = (chapter, extra = {}) => ({
  kind: 'boss',
  name: 'BOSS',
  hp: 1e9,
  max: 1e9,
  dps: 1,
  mech: { ...m.initBossMechanic(chapter), ...extra }
});
// Ride `seconds` at a fixed effort (and cadence); returns the last result and total damage.
function ride(b, seconds, effort, { cadence = 90, hp = 1e9, damage = 100, dive = 0 } = {}) {
  let out,
    dealt = 0,
    events = [];
  for (let i = 0; i < seconds; i++) {
    const before = b.hp;
    out = m.advanceChapterBoss(b, hp, { damage, dive, effort, watts: effort * 250, cadence }, 1);
    dealt += before - out.battle.hp;
    events.push(...out.events);
    b = out.battle;
    hp = out.hp;
  }
  return { b, hp, dealt, events, out };
}

test('chapter bosses get a mechanic; summit bosses keep the brace fight', () => {
  const b = combat.makeBattle('boss', { chapter: 4, level: 10 });
  assert.equal(b.mech.rule, 4);
  assert.equal(combat.makeBattle('summit', { chapter: 4 }).mech, undefined);
  assert.equal(
    combat.makeBattle('boss', { chapter: 9, level: 25, records: { 2: { losses: 3 } } }).mech.rule,
    2
  );
});

test('Murrow copies the boss you lost to most, then the one you beat with least HP', () => {
  assert.equal(m.worstBoss({}), 4);
  assert.equal(m.worstBoss({ 1: { losses: 1, hpLeft: 50 }, 6: { losses: 2, hpLeft: 80 } }), 6);
  assert.equal(m.worstBoss({ 1: { losses: 0, hpLeft: 40 }, 3: { losses: 0, hpLeft: 5 } }), 3);
});

test('Rook: no damage off his wheel; bridging over 105% FTP closes the gap', () => {
  let r = ride(boss(1), R.chase.first + 1, 0.75);
  assert.ok(r.b.mech.gap > 0);
  const gapped = ride(r.b, 5, 0.4);
  assert.equal(gapped.dealt, 0);
  r = ride(r.b, 12, 1.1);
  assert.equal(r.b.mech.gap, 0);
  assert.ok(ride(r.b, 5, 0.75).dealt > 0);
});

test('Ironhoof: a sprint over 150% dodges and strikes; a missed charge costs HP', () => {
  const warm = ride(boss(2), R.charge.first, 0.75).b;
  const miss = ride(warm, R.charge.warn + R.charge.window, 0.75, { hp: 1e6 });
  assert.ok(miss.hp < 1e6 - R.charge.missSeconds + 1);
  const dodge = ride(warm, R.charge.warn + R.charge.window, 1.6, { hp: 1e6 });
  assert.ok(dodge.events.some(e => /Dodged/.test(e.text)));
  assert.ok(dodge.dealt > miss.dealt + 100 * R.charge.strikeSeconds - 1);
});

test('Old Mother heals every second, twice as fast when you stop', () => {
  const b = { ...boss(3), hp: 5e8 };
  const steady = m.advanceChapterBoss(b, 100, { damage: 0, effort: 0.75 }, 1).battle.hp - b.hp;
  const stopped = m.advanceChapterBoss(b, 100, { damage: 0, effort: 0 }, 1).battle.hp - b.hp;
  assert.ok(steady > 0);
  assert.ok(Math.abs(stopped - 2 * steady) < 1e-6);
});

test('Sir Callum shields watts over 110% FTP until 10 s at 150% cracks him for 20 s', () => {
  const at = (b, effort) =>
    m.advanceChapterBoss(
      b,
      100,
      { damage: 100 * effort * (1 + Math.max(0, effort - 1)), effort, dive: 50 },
      1
    );
  const capped = 100 * 1.1 * 1.1 + 0;
  const b = boss(4);
  assert.ok(Math.abs(b.hp - at(b, 1.3).battle.hp - capped) < 1e-6, 'capped at 110% and dive blocked');
  assert.ok(Math.abs(b.hp - at(b, 0.8).battle.hp - 80) < 1e-6, 'easing off never blocks');
  const cracked = ride(b, R.shield.crackSeconds, 1.6).b;
  assert.ok(cracked.mech.cracked > 0);
  const hit = cracked.hp - at(cracked, 1.3).battle.hp;
  assert.ok(hit > capped + 50, 'no cap, dive lands');
});

test('Captain Rook heals when a wave is missed, not when it is answered', () => {
  const warm = ride(boss(5), R.crew.first, 0.75, { damage: 0 }).b;
  const missed = ride({ ...warm, hp: 5e8 }, 10, 0.75, { damage: 0 });
  assert.ok(missed.b.hp > 5e8);
  const answered = ride({ ...warm, hp: 5e8 }, 10, 1.2, { damage: 0 });
  assert.equal(answered.b.hp, 5e8);
});

test('Gorrath: damage only on the walls, which raise the trainer grade', () => {
  const b = boss(6);
  assert.equal(m.bossGrade(b), 0);
  assert.equal(ride(b, 10, 1).dealt, 0);
  const wall = ride(b, R.walls.flat + 1, 0.6).b;
  assert.equal(m.bossGrade(wall), R.walls.grade);
  assert.ok(ride(wall, 5, 1).dealt > 0);
});

test('Skarr: cadence sets damage, fireballs are ducked under 50% FTP, power-only fallback', () => {
  const b = boss(7);
  assert.equal(ride(b, 3, 1, { cadence: 70 }).dealt, 0);
  assert.equal(ride(b, 3, 1, { cadence: 100 }).dealt, 300);
  assert.equal(ride(b, 15, 1, { cadence: 0 }).b.mech.noCadence >= R.fireballs.noCadenceAfter, true);
  const called = ride(b, R.fireballs.first + 1, 1, { cadence: 100 }).b;
  assert.ok(called.mech.call != null);
  assert.ok(ride(called, R.fireballs.warn, 0.3, { hp: 1e6 }).events.some(e => /Ducked/.test(e.text)));
  assert.ok(
    ride(called, R.fireballs.warn, 1, { hp: 1e6, cadence: 100 }).hp < 1e6 - R.fireballs.hitSeconds + 1
  );
});

test('Brannoc halves crits and dives, and steps damage up every 5 min of pedaling', () => {
  const b = boss(8);
  assert.equal(m.bossGrade(b), R.boulder.grade);
  const f = e => 100 * e * (1 + Math.max(0, e - 1));
  const one = e => b.hp - m.advanceChapterBoss(b, 100, { damage: f(e), effort: e, dive: 40 }, 1).battle.hp;
  assert.ok(Math.abs(one(1.4) - (100 * 1.4 * 1.2 + 20)) < 1e-6);
  const later = ride(b, R.boulder.step, 0.9).b;
  const step = later.hp - m.advanceChapterBoss(later, 100, { damage: 100, effort: 0.9 }, 1).battle.hp;
  assert.ok(Math.abs(step - 100 * (1 + R.boulder.stepBonus)) < 1e-6);
  assert.equal(ride(later, R.boulder.stopSeconds + 1, 0).b.mech.streak, 0);
});

test('Vharrok moves through Rising, Lightning and Exhausted, and two surges stagger him', () => {
  let b = { ...boss(10), hp: 100, max: 100 };
  assert.equal(m.bossGrade(b), R.storm.risingGrade);
  b = m.advanceChapterBoss(b, 100, { damage: 40, effort: 1 }, 1).battle;
  b = m.advanceChapterBoss(b, 100, { damage: 1, effort: 1 }, 1).battle;
  assert.equal(b.mech.phase, 'lightning');
  assert.equal(m.bossGrade(b), 0);
  let s = { ...boss(10) };
  s = ride(s, 4, 1.3).b;
  s = ride(s, 5, 0.8).b;
  s = ride(s, 4, 1.3).b;
  assert.ok(s.mech.staggered > 0);
});

test('every chapter boss enrages after 20 minutes and has screen text', () => {
  for (let ch = 1; ch <= 10; ch++) {
    const b = boss(ch);
    const v = m.chapterBossView(b, 250);
    assert.ok(v.big && v.label, 'chapter ' + ch);
    const late = { ...b, mech: { ...b.mech, t: R.enrageAfter + 1 } };
    assert.match(m.chapterBossView(late, 250).label, /^ENRAGED/);
  }
});
