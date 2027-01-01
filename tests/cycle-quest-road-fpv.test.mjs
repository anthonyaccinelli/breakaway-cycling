import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = f => readFileSync(new URL('../cycle-quest/' + f, import.meta.url), 'utf8');

test('Pedalborn serves the first-person road and the rider art', () => {
  const assets = read('assets.js');
  assert.match(assets, /'road-fpv',/);
  assert.match(assets, /'rider-fpv-art',/);
  const fpv = read('road-fpv.js');
  assert.match(fpv, /export class FirstPersonRoad/);
  assert.match(
    fpv,
    /from '\/api\/cycle-quest\?asset=road-view\.js'/,
    'same road-view module instance as the game'
  );
  assert.doesNotMatch(fpv, /fetch\(/, 'uses ROAD_MANIFEST, not a manifest.json fetch');
  assert.match(read('rider-fpv-art.js'), /export const RIDER_ART = \{\s*bars:/);
});

// Owner, Dec 31: "Let's remove the side view from Pedalborn and Spindlkin entirely."
test('the road is always seen over the handlebars, riding and in the overlay windows, in both games', () => {
  const all = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
  for (const f of ['cycle-quest/game.js', 'cycle-quest/ride-hud.js', 'cycle-quest/road-view.js', 'cycle-quest/handheld-overlay.js', 'cycle-quest/ride-hud.css', 'games/spindlkin/src/spindlkin-fullwidth.ts', 'games/spindlkin/src/spindlkin-fullwidth.css', 'games/spindlkin/src/spindlkin-handheld-overlay.ts'])
    assert.doesNotMatch(all(f), /RoadRenderer|roadView|data-hud-view|data-fw-view|roadsprites|hh-sprites|SIDE VIEW/, f);
  assert.equal((all('cycle-quest/game.js').match(/new FirstPersonRoad\(/g) || []).length, 2, 'ride screen and overlay');
  assert.equal((all('games/spindlkin/src/spindlkin-fullwidth.ts') + all('games/spindlkin/src/spindlkin-handheld-overlay.ts')).match(/new FirstPersonRoad\(/g).length, 2);
});

// Owner, Dec 26: no bike computer and no front wheel in first person, in either game.
test('first person draws the bars and arms only', () => {
  for (const f of ['../cycle-quest/road-fpv.js', '../games/spindlkin/src/spindlkin-road-fpv.ts']) {
    const code = readFileSync(new URL(f, import.meta.url), 'utf8');
    assert.doesNotMatch(code, /tireShown|DIGITS|this\.unit\b|toFixed\(1\) \+ '%'/);
    assert.match(code, /this\.drawRider\(own, at, leanIn, tuck\);/);
  }
});

// Owner, Dec 27: now and then the road narrows to singletrack, on any grade, in both games.
const drawing = f => {
  const code = readFileSync(new URL('../' + f, import.meta.url), 'utf8');
  return code.slice(code.indexOf('export const FPV_SCREEN')).replace(/const M = .*\n/, 'const M\n');
};
test('both games draw the same road and trail', () => {
  assert.equal(drawing('games/spindlkin/src/spindlkin-road-fpv.ts'), drawing('cycle-quest/road-fpv.js'));
});
// Owner, Dec 29: chapter 5 is Pedalborn's alone; Spindlkin never borrows it.
test('nothing of the dragon lair is in Spindlkin', () => {
  const code = readFileSync(new URL('../games/spindlkin/src/spindlkin-road-fpv.ts', import.meta.url), 'utf8');
  assert.doesNotMatch(code, /lair|spire|skull|ember|lava/i);
});
async function roadClass() {
  globalThis.Image ??= class {};
  const view = await import('../cycle-quest/road-view.js');
  globalThis.__roadView = view;
  const code = read('road-fpv.js').replace(
    /import \{([^}]*)\} from '[^']*';/,
    'const {$1} = globalThis.__roadView;'
  );
  return (await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64')))
    .FirstPersonRoad;
}
function pretendCanvas(w = 480, h = 180) {
  return {
    ownerDocument: null,
    getContext: () => ({
      createImageData: () => ({ data: { buffer: new ArrayBuffer(w * h * 4) } }),
      putImageData() {},
      fillRect() {}
    })
  };
}
test('singletrack comes and goes at fixed places on the route, whatever the grade', async () => {
  const road = new (await roadClass())(pretendCanvas(), f => f);
  road.scale = 2.5;
  let share = 0;
  for (const seed of [1, 12, 99, 4021]) {
    road.setSeed(seed);
    road.start = 0;
    const on = m => road.trail(m * 2.5);
    let first = null,
      narrow = 0,
      runs = 0,
      was = false;
    for (let m = 0; m < 40000; m += 5) {
      const now = on(m) > 0.99;
      if (now) narrow++;
      if (now && !was) runs++;
      if (now && first === null) first = m;
      was = now;
    }
    assert.ok(first > 100 && first < 1000, 'the first one is within the first kilometre');
    assert.ok(runs >= 15 && runs <= 35, runs + ' stretches in 40 km');
    share += narrow / 8000 / 4;
    // Pedalborn slides its route along as you ride: the trail stays where it was.
    const before = on(first + 50);
    road.start = 3000;
    assert.equal(road.trail((first + 50 - 3000) * 2.5), before);
  }
  assert.ok(share > 0.12 && share < 0.35, 'about a quarter of the ride: ' + share);
  assert.equal(road.half(0), 2.7);
  assert.ok(road.half(1) < 0.7);
});
test('every biome in the story has something to wear in first person', async () => {
  const { CHAPTER_BIOMES } = await import('../cycle-quest/road-view.js');
  const road = new (await roadClass())(pretendCanvas(), f => f);
  for (const biome of new Set(Object.values(CHAPTER_BIOMES).flat())) {
    assert.ok(road.dress(biome).ramp.length, biome);
    assert.equal(road.ramps(biome).length, 5); // the trail's line at each distance
    // Distant sprites fade toward the biome's haze: this stopped the view in the plains and beyond.
    assert.ok(road.haze({ d: new Uint32Array([0xff112233]) }, 2, biome)[0]);
  }
  assert.equal(road.dress('redrock'), road.dress('desert'));
});

// Owner, Dec 31: "before each transition the screen flickers dark blue." The next biome's art
// was only asked for as it came into view, and the road painted a blank screen until it came.
test('a biome still loading never blanks a road that has been drawn', async () => {
  const route = {
    samples: Array(50).fill(10),
    totalMeters: 20000,
    biomeStops: [
      { from: 0, biome: 'coast' },
      { from: 9000, biome: 'forest' }
    ]
  };
  for (const View of [await roadClass()]) {
    const asked = new Set();
    let blanks = 0;
    const road = Object.assign(Object.create(View.prototype), {
      W: 480,
      H: 180,
      art: {},
      loading: {},
      time: 0,
      crank: 0,
      wheel: 0,
      ctx: { fillRect: () => blanks++ },
      load: b => (asked.add(b), Promise.resolve())
    });
    const at = riderMeters => road.render({ route, riderMeters, dt: 0.1, cadenceRpm: 80, speedMps: 8 });
    at(5500);
    assert.equal(blanks, 1, View.name + ': the very first picture may wait on a plain screen');
    assert.ok(asked.has('forest'), View.name + ': the next biome loads miles before it is reached');
    road.drawn = true;
    at(8990);
    at(9010);
    assert.equal(blanks, 1, View.name + ': later the last picture stays up');
  }
});

// Owner, Dec 31: "Pixel fade for Spindlkin and spin for Pedalborn."
test('fights spin in and out in Pedalborn; encounters fade in and out in Spindlkin', () => {
  const all = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
  assert.match(all('cycle-quest/ride-hud.js'), /makeChange\(el\.querySelector\('\.cq-hud-change'\), 'spin'\)/);
  assert.match(all('games/spindlkin/src/spindlkin-fullwidth.ts'), /createPixelChange\(q<HTMLCanvasElement>\('\.pk-change'\),'fade'\)/);
  assert.doesNotMatch(all('cycle-quest/ride-hud.js'), /iris|swirl/);
});

test('each road loads its own copy of a place’s art: the ride and the overlay can both be in the Lair', () => {
  for (const f of ['../cycle-quest/road-fpv.js', '../games/spindlkin/src/spindlkin-road-fpv.ts']) {
    const code = readFileSync(new URL(f, import.meta.url), 'utf8');
    assert.match(code, /if \(!this\.sprites\[name\] && a\.files\[0\]\.startsWith\(set \+ '\/'\)\)/);
    assert.doesNotMatch(code, /\.ready\b/);
  }
});

// Owner, Jan 1: singletrack is the same road and edges, narrowed, with the pale line down it.
test('singletrack is the road art narrowed, not ground of its own', () => {
  for (const f of ['../cycle-quest/road-fpv.js', '../games/spindlkin/src/spindlkin-road-fpv.ts']) {
    const t = readFileSync(new URL(f, import.meta.url), 'utf8');
    assert.match(t, /at = au \+ Math\.max\(0, ROAD_HALF - r\.half - bank\)/);
    assert.match(t, /roadTexel\(surf, w, r, lv, fog\)/);
    assert.match(t, /TRAIL_LINE = \{ forest: '#84653c'/); // the worn line (option A), from the road's own dirt
    assert.doesNotMatch(t, /const FLOOR|const DIRT/);
  }
});
