// The world map (owner, Dec 31): coast top left, pines bottom left, red rocks bottom right, snowy
// mountains top right, The Lair in the middle of a ring of pines.
import test from 'node:test';
import assert from 'node:assert/strict';
import { landFeet, layOnLand, NEIGHBOURS, PLACES, WORLD, worldPlan } from '../src/ride-world.js';
import { generateRoute } from '../cycle-quest/routes.js';
import { loadQuestModule } from './quest-loader.mjs';

const MILE = 1609.344;
const seeds = Array.from({ length: 25 }, (_, i) => i * 7919 + 3);

test('each place is in its corner and at its height', () => {
  const where = { coast: [9, 9], forest: [11, 32], desert: [31, 31], mountain: [32, 8] },
    band = { coast: [0, 320], forest: [300, 2600], desert: [2400, 4600], mountain: [4300, 8000] };
  for (const [place, [x, y]] of Object.entries(where)) {
    const h = landFeet(x, y);
    assert.ok(h >= band[place][0] && h <= band[place][1], place + ' ' + h);
  }
  assert.equal(WORLD.miles, 40);
});

test('the same seed draws the same road, on the map, without jumps in height', () => {
  for (const seed of seeds)
    for (const mode of ['journey', 'stay', 'epic']) {
      const a = worldPlan({ seed, start: 'coast', mode });
      let before = a.heightAt(0);
      for (let m = 80; m < 120 * MILE; m += 80) {
        const h = a.heightAt(m),
          [x, y] = a.pointAt(m);
        assert.ok(x >= 0 && y >= 0 && x <= 40 && y <= 40);
        assert.ok(Math.abs(h - before) / 80 < 0.11, mode + ' ' + seed + ' at ' + m);
        before = h;
      }
    }
  const again = { seed: 77, start: 'desert', mode: 'journey', miles: 80 };
  const first = worldPlan(again).stops(80 * MILE);
  for (let i = 0; i < 20; i++) worldPlan({ seed: i, start: 'coast' }); // push it out of the cache
  assert.deepEqual(worldPlan(again).stops(80 * MILE), first);
});

test('a journey starts where the rider picks and changes five to seven miles in', () => {
  for (const seed of seeds)
    for (const start of PLACES.slice(0, 4)) {
      const stops = worldPlan({ seed, start, mode: 'journey' }).stops(150 * MILE);
      assert.equal(stops[0].place, start);
      const first = stops[1].from / MILE;
      assert.ok(first > 4.5 && first < 7.5, start + ' ' + first);
      for (let i = 1; i < stops.length; i++) {
        assert.ok(NEIGHBOURS[stops[i - 1].place].includes(stops[i].place));
        assert.notEqual(stops[i].place, 'lair', 'The Lair is Pedalborn’s alone');
      }
    }
  // On a short ride the change still comes before the end.
  assert.ok(worldPlan({ seed: 4, start: 'forest', mode: 'journey', miles: 8 }).stops(8 * MILE)[1].from < 5 * MILE);
});

test('the mountains never lead down to the coast', () => {
  for (const seed of seeds)
    for (const story of [true, false]) {
      const stops = worldPlan({ seed, start: 'mountain', mode: 'journey', story }).stops(400 * MILE);
      for (let i = 1; i < stops.length; i++)
        assert.ok(!(stops[i - 1].place === 'mountain' && stops[i].place === 'coast'));
    }
});

test('staying never leaves the place and never rides the same road twice', () => {
  for (const place of PLACES) {
    const plan = worldPlan({ seed: 12, start: place, mode: 'stay', story: true });
    assert.deepEqual(plan.stops(600 * MILE), [{ from: 0, place }]);
    const seen = new Set();
    for (let i = 0; i < 120; i++) {
      const [x, y] = plan.pointAt(i * 5 * MILE);
      seen.add(x.toFixed(3) + ',' + y.toFixed(3));
    }
    assert.equal(seen.size, 120);
  }
});

test('the epic climb: twelve miles and 4,000 feet, beach to pines to snow', () => {
  const plan = worldPlan({ seed: 3, start: 'coast', mode: 'epic' }),
    feet = m => plan.heightAt(m * MILE) / 0.3048;
  assert.deepEqual(plan.stops(40 * MILE).map(s => s.place), ['coast', 'forest', 'mountain']);
  assert.ok(Math.abs(feet(13.2) - feet(1.2) - 4000) < 5);
  for (let m = 1.2; m < 13; m += 0.2) assert.ok(feet(m + 0.2) > feet(m));
});

test('laid on the land: grades stay in bounds, no descent runs past three miles, ascent is met', async () => {
  const { onTheMap } = await loadQuestModule('chapter-journey.js');
  for (const terrain of ['flat', 'rolling', 'climbing', 'punchy'])
    for (const miles of [5, 20, 60])
      for (const seed of seeds.slice(0, 12))
        for (const mode of ['journey', 'stay']) {
          const raw = generateRoute(miles, terrain, null, seed),
            route = onTheMap(raw, { mode, start: (seed % 5) + 1 }),
            most = { flat: 5, rolling: 9 }[terrain] || 12;
          assert.equal(route.distance, raw.distance);
          // A descent: no rise of 3 m in it, and steep enough to feel (half a percent or more).
          let top = 0,
            high = route.points[0].e,
            low = high;
          route.points.forEach((p, i) => {
            assert.ok(Number.isFinite(p.e) && p.e >= WORLD.seaLevel);
            if (i) {
              const q = route.points[i - 1];
              assert.ok((Math.abs(p.e - q.e) / (p.d - q.d)) * 100 <= most + 0.001, terrain + ' ' + seed);
            }
            low = Math.min(low, p.e);
            if (p.e - low > 3) {
              top = p.d;
              low = high = p.e;
            }
            // The last stretch may run down to the finish.
            if (p.d < route.distance - 1.5 * MILE && (high - low) / (p.d - top || 1) > 0.005)
              assert.ok((p.d - top) / MILE < 3.3, [terrain, miles, mode, seed, (p.d - top) / MILE].join(' '));
          });
        }
  for (const want of [300, 1500, 4000]) {
    const route = onTheMap(generateRoute(25, 'rolling', want, 9), { mode: 'journey', start: 1 }, want);
    assert.ok(Math.abs(route.gain / 0.3048 - want) < want * 0.06 + 30, want + ' ' + route.gain / 0.3048);
  }
  assert.ok(layOnLand);
});
