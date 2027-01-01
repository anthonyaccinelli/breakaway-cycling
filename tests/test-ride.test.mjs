// The test ride (owner, Jan 1: "I can't ride my bike 100 miles a day. Build an automatic preview"):
// /test-ride/ runs the real games with a simulated rider.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const page = read('public/test-ride/index.html'),
  script = read('public/test-ride/test-ride.js'),
  demo = read('public/cq-autoplay/game.js');

test('every control the script uses is on the page', () => {
  const ids = new Set([...page.matchAll(/id="([a-z]+)"/g)].map(m => m[1]));
  for (const [, id] of script.matchAll(/\$\('([a-z]+)'\)/g)) assert.ok(ids.has(id) || ['ahead', 'ridden', 'dot', 'here'].includes(id), id);
});

test('what it saves stays in the page: the rider’s own character is never touched', () => {
  assert.match(read('public/cq-autoplay/ride.html'), /<head><script src="\.\/demo-storage\.js"><\/script>/);
  assert.match(read('public/cq-autoplay/demo-storage.js'), /Object\.defineProperty\(window, name/);
  const spindlkin = read('games/spindlkin/index.html');
  assert.match(spindlkin, /testRide=1\(&\|\$\)\/\.test\(location\.search\)\)for\(const name of \['localStorage','sessionStorage'\]\)/);
  assert.ok(spindlkin.indexOf('testRide=1') < spindlkin.indexOf('standalone.ts'), 'before any of the game runs');
  assert.match(script, /testRide=1/);
});

test('only the preview build can be told what to do; the real game cannot', () => {
  const real = read('cycle-quest/game.js');
  assert.doesNotMatch(real, /demo-action|demoQuiet|handleTestRide/);
  assert.match(demo, /function handleTestRide\(a\)/);
  const playable = read('games/spindlkin/src/spokemon-playable.ts');
  assert.match(playable, /get\('testRide'\)==='1'\)window\.addEventListener\('spindlkin:test-drive'/);
  assert.match(playable, /if\(physicalSensorPaired\|\|ready\(\)\|\|!Number\.isFinite\(drive\?\.distanceMeters\)\)return;/);
});

test('its endless road is the app’s own, on the map, and never stops', async () => {
  const { endlessRoad } = await import('../public/cq-autoplay/endless-road.js'),
    { worldPlan } = await import('../src/ride-world.js'),
    MILE = 1609.344;
  const ride = { mode: 'journey', start: 2 },
    a = endlessRoad(99, 'rolling', ride).reach(120 * MILE),
    b = endlessRoad(99, 'rolling', ride);
  b.reach(10 * MILE);
  assert.deepEqual(b.reach(120 * MILE), a, 'laid in one go or a piece at a time');
  const plan = worldPlan({ seed: 99, start: 'forest', mode: 'journey', story: true });
  let off = 0;
  for (const p of a) {
    assert.ok(Math.abs(p.grade) <= 9 && p.elevation >= 3);
    off = Math.max(off, Math.abs(p.elevation - plan.heightAt(p.distance)));
  }
  assert.ok(off < 180, 'the hills never carry it far from the land: ' + off);
  assert.ok(a.at(-1).distance >= 120 * MILE);
});
