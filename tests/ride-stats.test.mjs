// Time Played (owner, Dec 26): totals by week, month and year, power PRs and heart rate PRs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildSync } from 'esbuild';

const mem = new Map();
globalThis.localStorage = { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) };
const load = async f => {
  const out = buildSync({ entryPoints: [new URL('../src/' + f, import.meta.url).pathname], bundle: true, format: 'esm', write: false, platform: 'neutral', logLevel: 'silent' });
  return import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'));
};
const S = await load('ride-stats.ts'),
  UI = await load('time-played-ui.ts');
const D = (y, m, d, h = 8) => new Date(y, m - 1, d, h).getTime();
const ride = (start, sec = 3600, extra = {}) => ({ id: 'r' + start, src: 'history', start, end: start + sec * 1000, sec, meters: 30000, ascent: 300, mode: 'classic', ...extra });
const pts = (n, w, h) => Array.from({ length: n }, (_, i) => ({ t: i, w: typeof w === 'function' ? w(i) : w, h: typeof h === 'function' ? h(i) : h }));
const tcx = (start, p) => '<TrainingCenterDatabase><Track>' + p.map(x => '<Trackpoint><Time>' + new Date(start + x.t * 1000).toISOString() + '</Time>' + (x.h === null ? '' : '<HeartRateBpm><Value>' + x.h + '</Value></HeartRateBpm>') + (x.w === null ? '' : '<Extensions><ns3:TPX><ns3:Watts>' + x.w + '</ns3:Watts></ns3:TPX></Extensions>') + '</Trackpoint>').join('') + '</Track></TrainingCenterDatabase>';

test('power bests are true averages over the exact time held', () => {
  const b = S.bestsOf(S.toSeries(pts(1300, i => (i >= 100 && i < 105 ? 800 : i >= 600 && i < 900 ? 300 : 200), null)));
  assert.equal(b.w[5], 800);
  assert.equal(b.w[300], 300);
  assert.equal(b.w[1200], Math.round((200 * 1200 + 100 * 300 + 600 * 5) / 1200));
  assert.equal(b.w[1800], undefined, 'a 21-minute ride has no 30-minute best');
  assert.equal(b.h, undefined);
});
test('gaps: short ones hold the value, long stops are zero watts, lost heart rate never counts', () => {
  const p = pts(1200, 200, 150).filter(x => x.t < 300 || x.t >= 600 || x.t === 0);
  const b = S.bestsOf(S.toSeries(p));
  assert.equal(b.w[300], 200);
  assert.equal(b.w[600], 200);
  assert.ok(b.w[600] === 200 && !b.h[1200], 'a heart rate hole breaks the window');
  const thin = pts(600, 210, 140).filter(x => x.t % 3 === 0);
  assert.equal(S.bestsOf(S.toSeries(thin)).w[300], 210);
  const spike = S.bestsOf(S.toSeries(pts(100, i => (i === 50 ? 60000 : 100), i => (i === 50 ? 255 : 120))));
  assert.ok(spike.w[5] <= 100);
  assert.equal(spike.h[5], 120);
});
test('watts per heartbeat skips the first 10 minutes', () => {
  const s = S.toSeries(pts(2400, 200, i => (i < 600 ? 95 : 140)));
  assert.deepEqual(S.bestsOf(s).e, { r: 1.429, w: 200, h: 140 });
  assert.equal(S.bestsOf(S.toSeries(pts(1500, 200, 140))).e, undefined);
});
test('weeks run Monday to Sunday; months, 3/6/9 months and years line up', () => {
  const now = D(2026, 12, 26, 9), day = t => new Date(t).toDateString();
  const w = S.span('week', now);
  assert.deepEqual([day(w.from), day(w.to), w.title], ['Mon Dec 21 2026', 'Mon Dec 28 2026', 'Dec 21 – Dec 27, 2026']);
  assert.equal(S.span('week', D(2026, 12, 27, 23)).from, w.from);
  assert.equal(day(S.span('week', D(2026, 11, 4), 1).from), 'Mon Oct 26 2026', 'across the clock change');
  assert.equal(day(S.span('m3', now).from), 'Thu Oct 01 2026');
  assert.equal(day(S.span('m6', now).from), 'Wed Jul 01 2026');
  assert.equal(day(S.span('m9', now).from), 'Wed Apr 01 2026');
  assert.equal(S.span('m9', now, 1).title, 'Jul 2025 – Mar 2026');
  assert.equal(day(S.span('year', now).from), 'Thu Jan 01 2026');
});
test('bars always add up to the total, at any period and offset', () => {
  const rides = Array.from({ length: 300 }, (_, i) => ride(D(2024, 11, 3 + i * 2.6, i % 24), 1800 + i));
  const now = D(2026, 12, 26, 9);
  for (const [range] of S.RANGES)
    for (let back = 0; back < 4; back++) {
      const s = S.span(range, now, back, rides[0].start), sum = S.sumRides(rides, s.from, s.to), b = S.bars(rides, range, now, back, rides[0].start);
      assert.equal(b.reduce((a, x) => a + x.sec, 0), sum.sec, range + back);
      // More than two years are drawn as whole calendar years.
      assert.equal(b[0].from, range === 'all' ? D(2024, 1, 1, 0) : s.from);
      assert.equal(b[b.length - 1].to, s.to);
    }
  assert.equal(S.bars(rides, 'week', now).length, 7);
  assert.equal(S.bars(rides, 'month', now).length, 31);
  assert.equal(S.bars(rides, 'year', now).length, 12);
  assert.equal(S.sumRides(rides, ...Object.values(S.span('all', now, 0, rides[0].start)).slice(0, 2)).rides, 300);
});
test('an unfinished period is compared with the same point in the one before', () => {
  const now = D(2026, 12, 23, 12), b = S.before('week', now);
  assert.equal(new Date(b.to).toDateString(), 'Wed Dec 16 2026');
  assert.equal(S.before('week', now, 1).to, S.span('week', now, 1).from);
});
test('reads each saved ride once, adds unfinished rides, and never counts one ride twice', async () => {
  mem.clear();
  const a = D(2026, 12, 20), c = D(2026, 12, 22), iso = t => new Date(t).toISOString();
  const db = new Map([[iso(a), { id: iso(a), start: iso(a), end: iso(a + 1.5e6), mode: 'cyclequest', meters: 9000, elapsed: 1500, gain: 1000, tcx: tcx(a, pts(1500, 220, 150)) }]]);
  let reads = 0;
  const src = { keys: async () => [...db.keys()], get: async id => (reads++, db.get(id)) };
  mem.set('breakaway.ride-log.v1', JSON.stringify([
    { id: 'breakaway:' + iso(a), start: a, end: a + 1.5e6, elapsed: 1500, mode: 'cyclequest' },
    { id: 'breakaway:' + iso(c), start: c, end: c + 9e5, elapsed: 900, mode: 'cyclequest', meters: 5000, ascent: 50, w: { 60: 400 } }
  ]));
  let r = await S.loadStatRides(src);
  assert.deepEqual(r.map(x => [x.src, x.sec, x.ascent]), [['history', 1500, 305], ['log', 900, 50]]);
  assert.equal(r[0].w[1200], 220);
  assert.equal(r[0].h[1200], 150);
  assert.equal(S.record(r, 'w', 60).v, 400);
  mem.delete('breakaway.ride-log.v1');
  r = await S.loadStatRides(src);
  assert.equal(reads, 1, 'cached');
  assert.equal(r.length, 2, 'an unfinished ride outlives the 60-day log');
  db.clear();
  assert.equal((await S.loadStatRides(src)).length, 1, 'a deleted ride drops out');
});
test('records: first to set it keeps a tie, and names are escaped', () => {
  const now = D(2026, 12, 26), r = [ride(D(2026, 1, 2), 3600, { w: { 5: 900, 60: 400 }, h: { 5: 180, 60: 175 }, mode: '<b>' }), ride(D(2026, 12, 20), 3600, { w: { 5: 900, 60: 420 }, h: { 5: 178, 60: 176 } })];
  assert.equal(S.record(r, 'w', 5).ride, r[0]);
  assert.equal(S.record(r, 'w', 5, now - 42 * 864e5).ride, r[1]);
  const power = UI.recordsHtml(r, 'w', now, 78);
  assert.match(power, /5\.38/);
  assert.equal((power.match(/tp-new/g) || []).length, 1);
  for (const html of [power, UI.recordsHtml(r, 'h', now, null), UI.totalsHtml(r, { range: 'week', back: 0, metric: 'sec' }, now), UI.totalsHtml([], { range: 'all', back: 0, metric: 'ascent' }, now), UI.recordsHtml([], 'h', now, null)]) assert.doesNotMatch(html, /NaN|undefined|Infinity|<b><\/b>/);
  assert.match(UI.recordsHtml([], 'w', now, null), /No power PRs yet/);
});

// Owner, Dec 26: The Chainrings has no road, so distance comes from watts on a flat one.
test('The Chainrings: distance matches Classic physics, reaches the ride file, and old rides get it too', async () => {
  await import(new URL('../src/ride-outbox.js', import.meta.url));
  const X = globalThis.RideOutbox, road = X.flatRoad(78, '22', '0.004');
  assert.ok(Math.abs(road.massKg - 87.98) < 0.01);
  assert.deepEqual(X.flatRoad(null, undefined, undefined), { massKg: 75 + 22 / 2.2046226218, crr: 0.004 });
  const watts = Array.from({ length: 3600 }, (_, i) => (i > 1000 && i < 1100 ? 0 : 200));
  let v = 0, d = 0;
  const samples = watts.map((w, i) => { const n = X.roadStep(v, w, 1, road); d += (v + n) / 2; v = n; return { t: 1797000000 + i, w, c: 90, hr: 140, d }; });
  const mine = S.flatMeters(Float64Array.from(watts), road.massKg);
  assert.ok(Math.abs(mine - d) < 1, mine + ' vs ' + d);
  assert.ok(d / 1609.344 > 18 && d / 1609.344 < 21, '200 W for an hour: ' + d / 1609.344 + ' mi');
  const r = X.rideFromSamples(samples, { mode: 'wattbound' });
  assert.equal(r.meters, d);
  assert.match(r.tcx, new RegExp('<DistanceMeters>' + d.toFixed(1) + '</DistanceMeters><Calories>'));
  mem.set('ride-breakaway.character.v1', JSON.stringify({ weightKg: 78 }));
  const old = X.rideFromSamples(samples.map(({ d: _, ...x }) => x), { mode: 'wattbound' });
  assert.equal(old.meters, 0);
  assert.ok(Math.abs(S.statFromHistory(old).meters - d) < 30);
  assert.equal(S.statFromHistory({ ...old, mode: 'classic' }).meters, 0, 'only The Chainrings');
});

test('regression (Dec 27): Spindlkin, Chainrings and GPS rides join the ride log that goes with the account', async () => {
  const now = Date.now(), at = h => now - h * 3600e3;
  const full = (id, start, sec, mode) => ({ id, start: new Date(start).toISOString(), end: new Date(start + sec * 1000).toISOString(), mode, meters: 8874, elapsed: sec, gain: 200, tcx: tcx(start, pts(sec, 140, 130)) });
  const rides = [full('spindlkin:a', at(5), 1359, 'spindlkin'), full('wattbound:b', at(30), 1800, 'wattbound'), full('c', at(50), 3600, 'classic'), full('spindlkin:old', at(24 * 70), 1800, 'spindlkin')];
  const src = { keys: async () => rides.map(r => r.id), get: async id => rides.find(r => r.id === id) };
  mem.clear();
  // Classic logged itself under its own id: it must not be added again.
  mem.set('breakaway.ride-log.v1', JSON.stringify([{ id: 'breakaway:c', mode: 'classic', start: at(50), end: at(49), elapsed: 3600, meters: 30000 }]));
  assert.equal(S.logMissingRides(await S.loadStatRides(src)), 2);
  assert.equal(S.logMissingRides(await S.loadStatRides(src)), 0, 'once only');
  const log = JSON.parse(mem.get('breakaway.ride-log.v1'));
  assert.deepEqual(log.map(e => e.id), ['breakaway:c', 'wattbound:b', 'spindlkin:a']);
  // Another device: the log arrives with the account, the ride history does not.
  mem.delete(S.STATS_KEY);
  const phone = await S.loadStatRides({ keys: async () => [], get: async () => undefined });
  assert.deepEqual(phone.map(r => r.id), ['breakaway:c', 'wattbound:b', 'spindlkin:a']);
  const today = phone.at(-1);
  assert.equal(today.meters, 8874);
  assert.equal(today.sec, 1359);
  assert.equal(today.w[300], 140);
  // The computer that has both still counts each ride once.
  mem.delete(S.STATS_KEY);
  assert.equal((await S.loadStatRides(src)).length, 4);
  S.forgetLoggedRide('spindlkin:a');
  assert.ok(!mem.get('breakaway.ride-log.v1').includes('spindlkin:a'));
  mem.clear();
});
test('the home page shares its rides with the account at start and after each game ride', () => {
  const main = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
  assert.match(main, /if\(result\.added\.length\|\|!ridesShared\)\{ridesShared=true;await shareRidesWithAccount\(\);\}/);
});
