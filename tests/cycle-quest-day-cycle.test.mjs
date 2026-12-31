import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DAY_MINUTES, dayLight, dayStops, gradeFilter } from '../cycle-quest/day-cycle.js';

const at = (minute, o = {}) => dayLight({ rideSeconds: minute * 60, ...o });
const held = hold => dayLight({ hold });
const near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 0.01);

test('a day is 40 minutes of riding and follows the saved ride time', () => {
  assert.equal(DAY_MINUTES, 40);
  assert.ok(near(at(5), held('day')));
  assert.ok(near(at(19), held('dusk')));
  assert.ok(near(at(28), held('night')));
  assert.ok(near(at(36.5), held('dawn')));
  assert.ok(near(at(45), at(5)), 'the next day starts over');
  assert.ok(near(at(0), at(39.9999)), 'no jump at midnight of the clock');
});
test('the light never jumps from one second to the next', () => {
  for (const o of [{ chapter: 1 }, { chapter: 4 }, { chapter: 5, lair: true }])
    for (let t = 0; t < 2400; t++) {
      const a = dayLight({ rideSeconds: t, ...o }),
        b = dayLight({ rideSeconds: t + 1, ...o });
      assert.ok(Math.max(...a.map((v, i) => Math.abs(v - b[i]))) < 3, JSON.stringify(o) + ' at ' + t);
    }
});
test('nights grow longer each chapter, and the lair never sees daylight', () => {
  const nights = [1, 2, 3, 4, 5].map(c => {
    const st = dayStops(c).filter(x => x[1] === 'night');
    assert.ok(dayStops(c).every((x, i, all) => !i || x[0] > all[i - 1][0]));
    return st.at(-1)[0] - st[0][0];
  });
  assert.ok(nights.every((n, i) => !i || n > nights[i - 1]));
  assert.ok(dayStops(5, true).every(x => x[1] !== 'day' && x[1] !== 'dawn'));
});
test('blood dusk gathers near a chapter boss, whatever the hour', () => {
  assert.ok(near(at(5, { bossMiles: 2 }), held('day')));
  assert.ok(near(at(5, { bossMiles: 0.4 }), held('dusk')));
  assert.ok(near(at(28, { bossMiles: 0 }), held('dusk')));
  assert.ok(near(at(5, { bossMiles: null }), held('day')));
});
// Owner, Dec 31: rides and battles share one palette, so full day leaves the art exactly as it is.
test('full day shows the art in its own colours, with no dark edges', () => {
  const day = held('day');
  assert.equal(gradeFilter(day), 'saturate(1) brightness(1) contrast(1)');
  assert.ok(day.slice(3, 18).every(v => v === 255), 'no wash');
  assert.equal(day[21], 0, 'no dark edge');
});
test('battles are lit too, and the readouts are not', () => {
  const read = f => readFileSync(new URL('../cycle-quest/' + f, import.meta.url), 'utf8');
  assert.equal(read('game.js').match(/FIELD_LIGHT \+/g).length, 4, 'fight, victory, both fell screens');
  assert.match(
    read('ride-hud.css'),
    /\.cq-fld:not\(\.cq-fld-art\)::before \{[^}]*#2e8649/,
    'plain grass is lit, not white'
  );
  assert.match(read('assets.js'), /'day-cycle',/);
  assert.match(read('highlights.js'), /flattenLight\(c\)/);
});

test('the lair is barren, glows red and orange, and keeps its road clear', async () => {
  const road = await import('../cycle-quest/road-view.js'),
    lair = road.ROAD_MANIFEST.biomes.lair;
  assert.equal(road.artSet('dragonlair'), 'lair');
  assert.ok(road.BIOMES.dragonlair.clear);
  assert.ok(lair.back.reduce((n, p) => n + p.weight, 0) < 0.2, 'long empty stretches');
  for (const c of road.GLOW_COLORS.lair) {
    const [r, , b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
    assert.ok(r > b + 60, c + ' is warm');
  }
  assert.doesNotMatch(JSON.stringify(lair), /bones|ribs|glow-/);
});
