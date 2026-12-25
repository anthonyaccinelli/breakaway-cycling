// Outdoor rides (owner, Dec 25): a Garmin/GPS file pays into the shared character, once.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { deflateRawSync } from 'node:zlib';
import { Encoder, Profile } from '@garmin/fitsdk';
import { buildSync } from 'esbuild';
import { decodeFIT } from '../scripts/quest-fit-entry.js';

const store = new Map();
globalThis.localStorage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
await import('../src/ride-character.js?outdoor');
const RC = globalThis.RideCharacter;
const code = buildSync({ entryPoints: [new URL('../src/outdoor-ride.ts', import.meta.url).pathname], bundle: true, format: 'esm', write: false }).outputFiles[0].text;
const { readOutdoorRide, unwrap, climbed, perSecond, outdoorTcx } = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));

const DAY = 86400000, SC = 2 ** 31 / 180;
function fit(start, secs, { power = 200, sub = 'road', gps = true, rest = 0 } = {}) {
  const e = new Encoder(), d = t => new Date(start + t * 1000);
  e.onMesg(Profile.MesgNum.FILE_ID, { type: 'activity', manufacturer: 'garmin', product: 1, timeCreated: d(0) });
  let dist = 0;
  for (let t = 0; t <= secs + rest; t++) {
    if (t > secs / 2 && t < secs / 2 + rest) continue;
    dist += 8;
    e.onMesg(Profile.MesgNum.RECORD, { timestamp: d(t), enhancedSpeed: 8, distance: dist, ...(power ? { power } : {}), ...(gps ? { positionLat: Math.round((44 + t * 1e-5) * SC), positionLong: Math.round(-121 * SC) } : {}) });
  }
  e.onMesg(Profile.MesgNum.SESSION, { startTime: d(0), timestamp: d(secs + rest), sport: 'cycling', subSport: sub, totalElapsedTime: secs + rest, totalTimerTime: secs, totalMovingTime: secs, totalDistance: dist, totalAscent: 300 });
  return e.close();
}
const read = (bytes, name = 'ride.fit') => readOutdoorRide(name, bytes.slice().buffer, decodeFIT);
const pay = (r, dry = false) => RC.awardOutdoor({ s: r.start, e: r.end, h: r.hash, samples: r.watts, ftpSamples: r.ftpWatts, seconds: r.moving, meters: r.meters, ascent: r.ascent, dry });
const fresh = () => { store.clear(); RC.setFtpFromTest(250); };

test('an hour at 200 W on a 250 W FTP pays its training stress and coins, once', async () => {
  fresh();
  const r = await read(fit(Date.now() - 2 * DAY, 3600));
  assert.equal(r.moving, 3600);
  assert(Math.abs(r.points[10].lat - 44) < 0.01, 'positions are in degrees');
  const look = pay(r, true);
  assert.equal(RC.load().xp, 0, 'a preview changes nothing');
  const got = pay(r);
  assert.deepEqual([got.xp, got.coins], [look.xp, look.coins]);
  assert(Math.abs(got.xp - 640) <= 2, 'TSS 64 x 10, got ' + got.xp);
  assert.equal(got.coins, 1800);
  const c = RC.load();
  assert.deepEqual([c.rides, c.stats.seconds, Math.round(c.stats.ascent)], [1, 3600, 300]);
  assert.equal(pay(r).error, 'counted');
  assert.equal(RC.load().xp, c.xp);
});

test('a cafe stop neither adds stress nor flatters the FTP estimate', async () => {
  fresh();
  const plain = pay(await read(fit(Date.now() - 3 * DAY, 3600)), true), r = await read(fit(Date.now() - 5 * DAY, 3600, { rest: 1800 }));
  assert.equal(r.watts.length, 3600 + 32);
  assert(r.ftpWatts.length >= 5400);
  assert(Math.abs(pay(r, true).xp - plain.xp) <= 10);
  assert.equal(RC.estimateFtp(r.ftpWatts), 190);
});

test('without a power meter it pays the easy-endurance rate', async () => {
  fresh();
  const r = await read(fit(Date.now() - DAY, 3600, { power: 0 }));
  assert.equal(r.watts, null);
  const got = pay(r);
  assert.deepEqual([got.xp, got.coins, got.ftp], [360, 1800, 250]);
});

test('trainer rides, rides with no GPS and old rides do not count', async () => {
  fresh();
  await assert.rejects(read(fit(Date.now() - DAY, 3600, { sub: 'indoorCycling' })), /indoor ride/);
  await assert.rejects(read(fit(Date.now() - DAY, 3600, { gps: false })), /no GPS track/);
  await assert.rejects(readOutdoorRide('x.pdf', new ArrayBuffer(8), decodeFIT), /Choose a \.fit/);
  assert.equal(pay(await read(fit(Date.now() - 40 * DAY, 3600))).error, 'old');
  assert.equal(RC.load().xp, 0);
});

test('the daily soft cap uses the day the ride was ridden', async () => {
  fresh();
  const base = new Date(); base.setDate(base.getDate() - 6); base.setHours(6, 0, 0, 0);
  pay(await read(fit(base.getTime(), 2.5 * 3600)));
  assert.equal(pay(await read(fit(base.getTime() + 5 * 3600000, 3600))).coins, 900, 'same day: past 2.5 hours pays half');
  assert.equal(pay(await read(fit(base.getTime() + DAY, 3600))).coins, 1800, 'next day: full rate');
  assert.equal(RC.load().day.coinSec || 0, 0, 'today is untouched');
});

test('opens the zip Garmin exports, and keeps a TCX for the ride history', async () => {
  const data = fit(Date.now() - DAY, 600), name = Buffer.from('123_ACTIVITY.fit'), packed = deflateRawSync(data);
  const local = Buffer.alloc(30), head = Buffer.alloc(46), end = Buffer.alloc(22);
  local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(name.length, 26);
  head.writeUInt32LE(0x02014b50, 0); head.writeUInt16LE(8, 10); head.writeUInt32LE(packed.length, 20); head.writeUInt16LE(name.length, 28);
  const dir = 30 + name.length + packed.length;
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(1, 10); end.writeUInt32LE(dir, 16);
  const zip = new Uint8Array(Buffer.concat([local, name, packed, head, name, end]));
  assert.equal((await unwrap('export.zip', zip)).name, '123_ACTIVITY.fit');
  const tcx = outdoorTcx(await read(zip, 'export.zip'));
  assert.match(tcx, /<Activity Sport="Biking">.*<LatitudeDegrees>44\.0.*<Watts>200<\/Watts>/s);
});

test('climbing ignores altimeter wobble; short recording gaps hold the power', () => {
  assert.equal(climbed([100, 101, 100, 102, 100, 110, 108, 120].map(ele => ({ ele }))), 20);
  assert.deepEqual(perSecond([{ t: 0, w: 100 }, { t: 3000, w: 200 }], 30), [100, 200, 200, 200]);
});

test('a ride counts in one place only, on every device', () => {
  const game = readFileSync(new URL('../cycle-quest/game.js', import.meta.url), 'utf8'), sync = readFileSync(new URL('../src/account-storage.ts', import.meta.url), 'utf8');
  assert.match(game, /if \(outside && RC\(\)\?\.outdoorCounted\?\.\(outside\)\)/);
  assert.match(game, /if \(outside\) RC\(\)\?\.claimOutdoor\?\.\(outside\);/);
  assert.match(sync, /merged\.outdoor=/);
  fresh();
  RC.claimOutdoor({ s: 1e12 + Date.now() - 1e12 - DAY, e: Date.now() - DAY / 2, h: 'q' });
  assert.equal(RC.outdoorCounted({ s: Date.now() - DAY + 1000, e: Date.now() - DAY / 2, h: 'z' }), true);
});

test('the character file is the same in the page and in Pedalborn', () => {
  assert.equal(readFileSync(new URL('../src/ride-character.js', import.meta.url), 'utf8'), readFileSync(new URL('../cycle-quest/ride-character.js', import.meta.url), 'utf8'));
});
