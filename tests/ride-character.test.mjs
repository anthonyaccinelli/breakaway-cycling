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

test('Pedalborn sync stores coins and gear; dungeon clears record titles once', () => {
  mem.clear();
  RC.syncPedalborne(1234, { frame: 10, saddle: 5, wheels: 16, tires: 8 });
  const s = RC.summary();
  assert.equal(s.coins, 1234);
  assert.ok(Math.abs(s.atk - 1.16) < 1e-9);
  assert.equal(RC.clearDungeon(3, 'Initiate').newTitle, 'Initiate');
  assert.equal(RC.clearDungeon(4, 'Initiate').newTitle, null);
  assert.deepEqual(RC.summary().dungeon, { cleared: [3, 4], best: 4 });
});

test('coins: every game but Pedalborn pays 0.5 a second ridden, Coach workouts x1.5, no FTP or power needed', () => {
  mem.clear();
  RC.adoptLegacyFtp(200);
  const hour = w => Array.from({ length: 3600 }, () => w);
  const a = RC.awardRide({ game: 'wattbound', samples: hour(150) });
  assert.equal(a.coins, 1800);
  const b = RC.awardRide({ game: 'classic', samples: hour(150), coach: true }); // 2 h ridden today: still full rate
  assert.equal(b.coins, 2700);
  assert.equal(RC.awardRide({ game: 'pedalborne', samples: hour(150) }).coins, 0); // Pedalborn pays in-game
  assert.equal(RC.awardRide({ game: 'wattbound', samples: null, tss: 40 }).coins, 0); // simulated test ride
  const s = RC.summary();
  assert.equal(s.coinsBank, a.coins + b.coins);
  assert.equal(s.coins, a.coins + b.coins);
});

test('a ride with no power meter pays coins for the time ridden', () => {
  mem.clear();
  const r = RC.awardRide({ game: 'spindlkin', tss: 40.4, seconds: 4040 }); // the Dec 20 Spindlkin ride
  assert.equal(r.xp, 404);
  assert.equal(r.coins, 2020);
});

test('a powered ride on a character with no FTP yet still earns full XP and coins, and sets the FTP', () => {
  mem.clear();
  assert.equal(RC.summary().ftp, null);
  const r = RC.awardRide({ game: 'wattbound', samples: Array.from({ length: 2700 }, () => 210) });
  assert.ok(r.xp > 0, 'XP from the ride');
  assert.equal(r.coins, 1350);
  assert.equal(RC.summary().ftp, 200, 'FTP estimated from the ride');
});

test('coins after 2.5 hours of riding in a day pay half', () => {
  mem.clear();
  const r1 = RC.awardRide({ game: 'spindlkin', tss: 100, seconds: 3 * 3600 });
  assert.equal(r1.coins, Math.round((2.5 * 3600 + 0.5 * 3600 * 0.5) * 0.5));
  const r2 = RC.awardRide({ game: 'classic', tss: 30, seconds: 1800 });
  assert.equal(r2.coins, Math.round(1800 * 0.5 * 0.5));
});

test('one wallet: the bank deposits into Pedalborn, home purchases before Pedalborn are handed over', () => {
  mem.clear();
  RC.adoptLegacyFtp(200);
  RC.awardRide({ game: 'wattbound', samples: Array.from({ length: 3600 }, () => 200) }); // an hour ridden -> 1800
  assert.equal(RC.buyFromBank('saddle', 0, 2000, 3).ok, false);
  const ok = RC.buyFromBank('saddle', 0, 500, 3);
  assert.ok(ok.ok);
  assert.equal(RC.summary().coinsBank, 1300);
  assert.equal(RC.summary().gear.saddle, 3);
  assert.equal(RC.buyFromBank('saddle', 0, 500, 3).ok, false);
  assert.deepEqual(RC.takeHubGear(), { saddle: 0 });
  assert.equal(RC.takeHubGear(), null);
  RC.syncPedalborne(400, null);
  assert.equal(RC.summary().coins, 1700);
  assert.equal(RC.takeBank(), 1300);
  assert.equal(RC.takeBank(), 0);
  assert.equal(RC.summary().coins, 1700);
});

test('addXp and raiseXpTo move the shared level; a Pedalborn ride adds no second XP', () => {
  RC.reset?.();
  localStorage.clear?.();
  const start = Number(RC.load().xp) || 0;
  assert.equal(Math.round(RC.addXp(630)), Math.round(start + 630));
  assert.equal(Math.round(RC.raiseXpTo(10)), Math.round(start + 630), 'raiseXpTo never lowers');
  assert.equal(Math.round(RC.raiseXpTo(start + 5000)), Math.round(start + 5000));
  const res = RC.awardRide({ game: 'pedalborne', samples: Array(1800).fill(200), ftp: 250 });
  assert.equal(res.xp, 0);
});

test('Time Played: rides add time, distance, ascent and coins; Pedalborn coin gains and Chainring Dungeons runs add theirs', () => {
  mem.clear();
  RC.adoptLegacyFtp(200);
  const r = RC.awardRide({ game: 'classic', samples: Array.from({ length: 1800 }, () => 180), meters: 15000, ascent: 220 });
  let t = RC.stats().stats;
  assert.equal(t.seconds, 1800);
  assert.equal(t.meters, 15000);
  assert.equal(t.ascent, 220);
  assert.equal(t.coins, r.coins);
  RC.syncPedalborne(500, null); // Pedalborn earned 500
  RC.syncPedalborne(200, null); // spent 300: not earnings
  RC.syncPedalborne(260, null); // earned 60
  assert.equal(RC.stats().stats.coins, r.coins + 560);
  RC.recordWattbound('tank', { seconds: 1500, blocked: 4200 });
  RC.recordWattbound('healer', { seconds: 900, healed: 3000 });
  RC.recordWattbound('dps', { seconds: 600, dmg: 9000 });
  RC.clearDungeon(12, 'Squire');
  RC.clearDungeon(12, 'Squire');
  t = RC.stats();
  assert.deepEqual(t.stats.wb, { tank: { blocked: 4200, seconds: 1500 }, healer: { healed: 3000, seconds: 900 }, dps: { dmg: 9000, seconds: 600 }, clears: 2 });
  assert.equal(t.dungeon.best, 12);
  assert.equal(t.dungeon.cleared, 1);
  assert.equal(RC.recordWattbound('wizard', { seconds: 5 }), null);
});

test('Time Played: older saves get zeroed totals; junk numbers are cleaned', () => {
  assert.deepEqual(RC.fixStats({ seconds: -5, meters: 'x', wb: { tank: { blocked: 7 } } }).wb.tank, { blocked: 7, seconds: 0 });
  assert.equal(RC.fixStats(null).seconds, 0);
});
