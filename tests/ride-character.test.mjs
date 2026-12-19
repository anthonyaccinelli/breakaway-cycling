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

test('coins: every game but Pedalborne pays 15 per measured TSS, Coach workouts x1.5, no coins without power', () => {
  mem.clear();
  RC.adoptLegacyFtp(200);
  const hour = w => Array.from({ length: 3600 }, () => w);
  const a = RC.awardRide({ game: 'wattbound', samples: hour(150) }); // IF .75 -> 56.25 TSS
  assert.equal(a.coins, Math.round(56.25 * 15));
  const b = RC.awardRide({ game: 'classic', samples: hour(150), coach: true });
  assert.equal(b.coins, Math.round(56.25 * 15 * 1.5));
  assert.equal(RC.awardRide({ game: 'pedalborne', samples: hour(150) }).coins, 0); // Pedalborne pays in-game
  assert.equal(RC.awardRide({ game: 'spindlkin', tss: 36 }).coins, 0); // time-based ride, no power
  const s = RC.summary();
  assert.equal(s.coinsBank, a.coins + b.coins);
  assert.equal(s.coins, a.coins + b.coins);
});

test('coins past 150 TSS in a day count half, like XP', () => {
  mem.clear();
  RC.adoptLegacyFtp(200);
  const r1 = RC.awardRide({ game: 'wattbound', samples: Array.from({ length: 7200 }, () => 200) }); // 200 TSS
  assert.equal(r1.coins, Math.round((150 + 25) * 15));
});

test('one wallet: the bank deposits into Pedalborne, home purchases before Pedalborne are handed over', () => {
  mem.clear();
  RC.adoptLegacyFtp(200);
  RC.awardRide({ game: 'wattbound', samples: Array.from({ length: 3600 }, () => 200) }); // 100 TSS -> 1500
  assert.equal(RC.buyFromBank('saddle', 0, 2000, 3).ok, false);
  const ok = RC.buyFromBank('saddle', 0, 500, 3);
  assert.ok(ok.ok);
  assert.equal(RC.summary().coinsBank, 1000);
  assert.equal(RC.summary().gear.saddle, 3);
  assert.equal(RC.buyFromBank('saddle', 0, 500, 3).ok, false);
  assert.deepEqual(RC.takeHubGear(), { saddle: 0 });
  assert.equal(RC.takeHubGear(), null);
  RC.syncPedalborne(400, null);
  assert.equal(RC.summary().coins, 1400);
  assert.equal(RC.takeBank(), 1000);
  assert.equal(RC.takeBank(), 0);
  assert.equal(RC.summary().coins, 1400);
});
