import test from 'node:test';
import assert from 'node:assert/strict';

const mem = new Map();
globalThis.localStorage = {
  getItem: k => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(k, String(v)),
  removeItem: k => mem.delete(k)
};
await import(new URL('../src/ride-character.js', import.meta.url));
const RC = globalThis.RideCharacter;

test('level curve: next level costs 600 + 30 x level, level 100 needs ~208k XP', () => {
  assert.equal(RC.levelCost(1), 630);
  assert.equal(RC.xpToReach(1), 0);
  assert.equal(RC.xpToReach(2), 630);
  assert.equal(RC.xpToReach(100), 207900);
  assert.equal(RC.levelInfo(0).level, 1);
  assert.equal(RC.levelInfo(629).level, 1);
  assert.equal(RC.levelInfo(630).level, 2);
  assert.equal(RC.levelInfo(207899).level, 99);
  assert.equal(RC.levelInfo(207900).level, 100);
});

test('paragon has no cap and adds diminishing power', () => {
  const p = RC.levelInfo(RC.xpToReach(250));
  assert.equal(p.level, 100);
  assert.equal(p.paragon, 150);
  assert.ok(RC.paragonLevels(30) > 20 && RC.paragonLevels(30) < 22);
  assert.ok(RC.paragonLevels(3000) < 150);
  const a = RC.powerFor(RC.xpToReach(100)).atk;
  assert.ok(Math.abs(a - Math.pow(1.04, 99)) < 1e-6);
});

test('TSS and XP: one hour at FTP is 100 TSS = 1000 XP, Coach x1.25, soft cap halves past 150', () => {
  mem.clear();
  RC.setFtpFromTest(250);
  const hour = new Array(3600).fill(250);
  assert.ok(Math.abs(RC.tssFor(hour, 250) - 100) < 0.5);
  const r1 = RC.awardRide({ game: 'classic', tss: 100 });
  assert.equal(r1.xp, 1000);
  const r2 = RC.awardRide({ game: 'classic', tss: 100, coach: true });
  // 50 full + 50 half = 75 TSS -> 750 XP x1.25
  assert.equal(r2.xp, Math.round(750 * 1.25));
  assert.equal(r2.softCapped, true);
});

test('auto FTP only rises and pays a breakthrough bonus', () => {
  mem.clear();
  RC.setFtpFromTest(200);
  const easy = new Array(1500).fill(150);
  RC.awardRide({ game: 'spindlkin', samples: easy });
  assert.equal(RC.summary().ftp, 200);
  const hard = new Array(1300).fill(231); // best 20 min x .95 = 219.45 -> 219
  const r = RC.awardRide({ game: 'wattbound', samples: hard });
  assert.equal(RC.summary().ftp, 219);
  assert.equal(r.ftpUp, 19);
  assert.equal(r.breakthroughXp, Math.round(9.5 * 500));
});

test('starting estimate from weight and rider type', () => {
  mem.clear();
  RC.setStartingEstimate(80, 'fit');
  assert.equal(RC.summary().ftp, 255);
  assert.equal(RC.summary().ftpSource, 'estimate');
  RC.adoptLegacyFtp(300);
  assert.equal(RC.summary().ftp, 255);
});

test('Pedalborne sync stores coins and gear; dungeon clears record titles once', () => {
  mem.clear();
  RC.syncPedalborne(1234, { frame: 10, saddle: 5, wheels: 16, tires: 8 });
  const s = RC.summary();
  assert.equal(s.coins, 1234);
  assert.ok(Math.abs(s.atk - 1.16) < 1e-9);
  assert.equal(RC.clearDungeon(3, 'Initiate').newTitle, 'Initiate');
  assert.equal(RC.clearDungeon(4, 'Initiate').newTitle, null);
  assert.deepEqual(RC.summary().dungeon, { cleared: [3, 4], best: 4 });
});
