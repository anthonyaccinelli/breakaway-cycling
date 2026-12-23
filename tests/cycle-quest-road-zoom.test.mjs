import test from 'node:test';
import assert from 'node:assert/strict';
import { loadQuestModule } from './quest-loader.mjs';

const rv = await loadQuestModule('road-view.js');
// A route from (metres, elevation) corners, sampled every 10 m.
function route(corners) {
  const total = corners[corners.length - 1][0],
    samples = [];
  for (let m = 0; m <= total; m += 10) {
    let i = 1;
    while (corners[i][0] < m) i++;
    const [m0, e0] = corners[i - 1],
      [m1, e1] = corners[i];
    samples.push(e0 + ((e1 - e0) * (m - m0)) / Math.max(1, m1 - m0));
  }
  return { samples, totalMeters: total };
}

test('descents need 300 m at -3% or steeper; short dips do not count', () => {
  const r = route([
    [0, 100],
    [1000, 100],
    [1150, 94], // 150 m dip at -4%: too short
    [2000, 94],
    [2800, 54], // 800 m at -5%
    [4000, 54]
  ]);
  const d = rv.findDescents(r);
  assert.equal(d.length, 1);
  assert.ok(d[0].startMeters >= 1950 && d[0].startMeters <= 2100, 'starts near the top');
  assert.ok(d[0].averageGrade < -3);
  assert.equal(rv.findClimbs(r).length, 0);
});

test('zoom target: 200% flat, full view on categorized climbs (with lead-in), 300% on descents', () => {
  const runs = {
    climbs: [{ startMeters: 5000, endMeters: 8000, lengthMeters: 3000, averageGrade: 5 }],
    descents: [{ startMeters: 9000, endMeters: 10000, lengthMeters: 1000, averageGrade: -5 }]
  };
  assert.equal(rv.roadZoomTarget(runs, 1000), 2);
  assert.equal(rv.roadZoomTarget(runs, 4900), 1, 'zooms out just before the foot');
  assert.equal(rv.roadZoomTarget(runs, 8050), 1);
  assert.equal(rv.roadZoomTarget(runs, 8500), 2);
  assert.equal(rv.roadZoomTarget(runs, 9500), 3);
  const small = { climbs: [{ startMeters: 0, endMeters: 400, lengthMeters: 400, averageGrade: 4 }] };
  assert.equal(rv.roadZoomTarget(small, 200), 2, 'an uncategorized climb stays zoomed in');
});

test('the zoom eases to its target and snaps', () => {
  const z = rv.createRoadZoom(2);
  z.step(1, 0);
  const mid = z.step(1, 2250);
  assert.ok(mid < 2 && mid > 1);
  assert.equal(z.step(1, 10000), 1);
  assert.equal(z.snap(3), 3);
});

test('zoomed layout covers the box and slides the rider left', () => {
  const base = { width: 1920, height: 720, scale: 3, top: -45, floor: 712 };
  const full = rv.roadZoomLayout(base, 1, 170, 180);
  assert.equal(full.left, 0);
  assert.equal(full.top, -45);
  for (const zoom of [1.5, 2, 2.5, 3]) {
    const at = rv.roadZoomLayout(base, zoom, 170, 180);
    assert.ok(at.left <= 0 && at.left + at.width >= base.width, 'covers the width at ' + zoom);
    assert.ok(at.top + at.height >= base.height, 'covers the bottom at ' + zoom);
    assert.ok(at.riderFraction < full.riderFraction, 'rider further left at ' + zoom);
    const wheel = at.top + 180 * at.scale;
    assert.ok(wheel <= base.floor + 0.5, 'wheels stay above the XP strip at ' + zoom);
  }
  assert.ok(Math.abs(rv.roadZoomLayout(base, 3, 170, 180).riderFraction - 0.16) < 0.005);
});
