// The owner's Pedalborn notes of Dec 30: road and scenery, night light, battles, readouts,
// the chapter journey, endless mode and the red zone.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { loadQuestModule } from './quest-loader.mjs';
import { RED_ZONE, redZoneChestLeft, redZoneTimer } from '../cycle-quest/red-zone.js';
import { dayLight } from '../cycle-quest/day-cycle.js';

const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const game = read('cycle-quest/game.js'),
  css = read('cycle-quest/ride-hud.css'),
  ui = read('cycle-quest/shared-ui.js'),
  fpv = read('cycle-quest/road-fpv.js'),
  side = read('cycle-quest/road-view.js'),
  hudJs = read('cycle-quest/ride-hud.js'),
  assets = read('cycle-quest/assets.js');
const MILE = 1609.344;
const { journeyChapterAt, journeyStretches, onTheMap } = await loadQuestModule('chapter-journey.js');

// Places now come from the world map (owner, Dec 31; tests/ride-world.test.mjs has the map's own).
test('a journey rides through the chapters in order, each long enough to settle into', () => {
  const ride = { seed: 7, mode: 'journey', start: 1, endless: true },
    parts = journeyStretches(0, 130 * MILE, ride),
    order = parts.map(p => p.chapter);
  assert.deepEqual(order.slice(0, 4), [1, 2, 3, 4]);
  // The Lair is in the middle of the pines, so the road to it and from it goes through them.
  assert.deepEqual(order.slice(4, 7), [2, 5, 2]);
  parts.forEach((p, i) => i && assert.equal(p.from, parts[i - 1].to));
  for (const p of parts.slice(1, 4)) assert.ok(p.to - p.from > 12 * MILE && p.to - p.from < 32 * MILE);
  // The same route changes at the same places every time, whole or a window at a time.
  for (const p of parts.slice(0, 5)) {
    assert.equal(journeyChapterAt((p.from + p.to) / 2, ride), p.chapter);
    assert.equal(journeyStretches(p.from + 100, p.to - 100, ride)[0].chapter, p.chapter);
  }
});

test('a route laid on the map keeps its length and its seed and says where it is', () => {
  const route = {
      distance: 20 * MILE,
      seed: 5,
      terrain: 'rolling',
      points: Array.from({ length: 401 }, (_, i) => ({ d: (i / 400) * 20 * MILE, e: 600 + 10 * Math.sin(i / 9) }))
    },
    laid = onTheMap(route, { mode: 'stay', start: 4 });
  assert.deepEqual(laid.world, { mode: 'stay', start: 4 });
  assert.deepEqual(
    laid.points.map(p => p.d),
    route.points.map(p => p.d)
  );
  assert.ok(laid.points.every(p => p.e / 0.3048 > 4000), 'the mountains are high');
  assert.equal(route.points[0].e, 600, 'the generated route itself is untouched');
});

test('Freeroam offers a journey from any place, the epic climb and staying put, and the setup screen calls it CHAPTER', () => {
  assert.match(assets, /'chapter-journey',/);
  assert.match(assets, /'ride-world'/);
  assert.match(game, /'<option value="j' \+ \(i \+ 1\) \+ '">Biome journey/);
  assert.match(game, /'<option value="epic">The epic climb/);
  assert.match(game, /'<option value="w' \+ \(i \+ 1\) \+ '">Stay in ' \+ place/);
  assert.match(game, /const battleChapter = \(\) => roadChapter\(\);/);
  assert.match(game, /\? journeyOn\(\)\n\s+\? journeyChapter\(\)\n\s+: s\.freeroamStay >= 1/);
  assert.match(ui, /<span>CHAPTER<\/span><select data-setup-freeroam>/);
  // Endless is a journey unless the rider has picked something else.
  assert.match(game, /if \(!picked\) \{\n\s+s\.freeroamJourney = true;/);
  // Story chapters keep their own hills.
  assert.doesNotMatch(read('cycle-quest/chapters.js'), /onTheMap|ride-world/);
});

test('endless rides show a rolling five-mile route box with the rider a fifth of the way in, as Spindlkin does', () => {
  assert.match(game, /ENDLESS_VIEW_MILES = 5,\n\s+ENDLESS_VIEW_BEHIND = 0\.2;/);
  assert.match(game, /\? ENDLESS_VIEW_BEHIND \* hudWindow/);
  assert.match(game, /step = !battleWindow && s\.route\?\.endless \? METERS_PER_MILE \/ 10 : 0,/);
});

test('30 s in the red zone during one fight earn a chest, once, and a timer counts down to it', () => {
  assert.equal(RED_ZONE.chestSeconds, 30);
  assert.equal(redZoneChestLeft(0), 30);
  assert.equal(redZoneChestLeft(12.2), 18);
  assert.equal(redZoneChestLeft(31), 0);
  const t = redZoneTimer();
  t.step(1.6, 1);
  assert.equal(t.held, 1);
  assert.equal(t.step(1.6, 2), true);
  assert.match(game, /if \(!s\.battle\.redChest && !redZoneChestLeft\(s\.battle\.redSeconds\)\) redZoneChest\(s\.battle\);/);
  assert.match(game, /globalThis\.RideLoot\.addRedZone\(s\.chapter, b\.tier \|\| b\.gate \|\| 0\)/);
  assert.match(read('cycle-quest/ride-loot.js'), /addRedZone: addRedZone,/);
  assert.match(game, /fieldMeter\(b\) \+\n\s+redMeter\(b\) \+/);
  assert.doesNotMatch(game, /redZoneBonus/);
  assert.match(css, /#cq-preview \.cq-fld-red \{/);
});

test('the headlight: first person lights the trail in front of the bars, never the rider', () => {
  assert.match(fpv, /this\.litTrail\(f\.headlight \|\| 0\);/);
  assert.match(fpv, /if \(drawn\[j \* bw \+ i\] !== world\) continue;/);
});

test('level-up rewards are about twice the size in the ride display', () => {
  assert.match(css, /#cq-preview \.cq-hud \.cq-levelup-gains > div > strong \{\n\s+font-size: 108px;/);
});

test('a hit shows once a second, so the number is the watts', () => {
  assert.match(game, /POP_EVERY = 1\b/);
});

test('battles: enemy names under their health bars; the field fills the window (Dec 31)', () => {
  assert.match(game, /'<div class="cq-fld-foename' \+/);
  assert.match(css, /#cq-preview \.cq-fld-foename \{/);
  const fit = read('cycle-quest/ride-hud.js');
  assert.match(fit, /view = fieldView\(r\.width, r\.height, rows\)/);
});

test('the level ring stays off the level-up screen; the thin XP strip is gone', () => {
  assert.match(game, /but not over the level-up screen \(owner, Dec 30\)\n\s+!levelUp &&/);
  assert.match(css, /#cq-preview \.cq-hud-xpstrip \{\n\s+display: none;/);
});

test('the scene runs on behind see-through readouts to the bottom of the screen', () => {
  assert.match(game, /roadHost\.style\.setProperty\('--road-below', below \+ 'px'\)/);
  assert.match(game, /roadFpv\.resize\(\{ width: 480, height: FPV_ROWS, view: 180 \}\)/);
  assert.match(css, /\.cq-hud-roadart \{\n\s+bottom: calc\(-1 \* var\(--road-below, 0px\)\);/);
  assert.match(css, /background: rgba\(7, 19, 47, 0\.42\);/);
  assert.match(hudJs, /cq-hud-roadart/);
});

test('night is a blue wash with a headlight; dusk has half the vignette and the headlight', () => {
  const night = dayLight({ rideSeconds: 0, chapter: 1, hold: 'night' }),
    dusk = dayLight({ rideSeconds: 0, chapter: 1, hold: 'dusk' }),
    day = dayLight({ rideSeconds: 0, chapter: 1, hold: 'day' });
  assert.equal(night[37], 1);
  assert.equal(dusk[37], 1);
  assert.equal(day[37], 0);
});

test('first person: wider sea-side ground, denser coast trees, brown cliffs, sea at the route low, no ruts or centre line', () => {
  assert.match(fpv, /const SEA_ROOM = 1\.3;/);
  assert.match(fpv, /trees: 2\.5/);
  assert.match(fpv, /'#624a29', '#4b3a26', '#89693a', '#33291c', '#b0925b'/);
  assert.doesNotMatch(fpv, /CENTRE_LINE|centreColor/); // no centre line; the edges carry the grade
  assert.doesNotMatch(fpv, /\brut(s)?\b.*=\s*\[/);
});

test('the road art: nothing goes past its grass edge (props, their shadows, the game grass)', () => {
  for (const set of ['forest', 'coast', 'desert', 'mountain'])
    assert.match(fpv, new RegExp(`  ${set}: \\{ file: '${set}/fpv/road\\.png', edges: true \\}`));
  assert.match(fpv, /const OWN_ROAD = \{ lair: \{ file: 'lair\/fpv\/road\.png', edges: true \} \};/);
  assert.match(fpv, /\} else if \(surf && aw > ROAD_HALF - FADE_IN && aw < ROAD_HALF \+ FADE_OUT\) \{/); // scattered dirt (owner, Jan 1)
  assert.match(fpv, /&& !\(keep && Math\.abs\(q - keep\.c\) < keep\.half\)\) buf\[yy \* W \+ q\] = dark;/);
  assert.match(fpv, /!\(guard && Math\.abs\(x0 \+ i - keep\.c\) < keep\.half\)/);
  assert.match(read('cycle-quest/assets.js'), /'road\/forest\/fpv\/road\.png': 'image\/png',/);
});

test('the forest road art is the same file in Pedalborn and Spindlkin, and shrinks strip by strip', async () => {
  const { readFileSync: rf } = await import('node:fs');
  const pb = rf(new URL('../cycle-quest/road/forest/fpv/road.png', import.meta.url)),
    sk = rf(new URL('../games/spindlkin/public/pedalkin/biomes/side/forest/fpv/road.png', import.meta.url));
  assert.ok(pb.equals(sk), 'Spindlkin has the same road art');
  assert.match(fpv, /zones = edges \? \[edgePx, p\.w - 2 \* edgePx, edgePx\] : \[p\.w\]/);
  assert.match(fpv, /\} else if \(!surf\?\.edges && aw < ROAD_HALF \+ 0\.42 \+ r\.wob \* 0\.6 \+ rag\)/);
});

test('one world: every road and scenery picture Pedalborn has (but the lair) is the same in Spindlkin', async () => {
  const { readFileSync: rf, readdirSync, existsSync } = await import('node:fs');
  const { SHARED_ART_SETS } = await import('../scripts/copy-shared.mjs');
  assert.deepEqual(SHARED_ART_SETS, ['coast', 'common', 'desert', 'forest', 'mountain']);
  const root = new URL('../', import.meta.url),
    walk = dir => readdirSync(new URL(dir, root), { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(dir + e.name + '/') : e.name.endsWith('.png') ? [dir + e.name] : []));
  for (const set of SHARED_ART_SETS)
    for (const file of walk('cycle-quest/road/' + set + '/')) {
      const to = 'games/spindlkin/public/pedalkin/biomes/side/' + file.slice('cycle-quest/road/'.length);
      assert.ok(existsSync(new URL(to, root)), to);
      assert.ok(rf(new URL(file, root)).equals(rf(new URL(to, root))), to + ' matches');
    }
  assert.ok(!existsSync(new URL('games/spindlkin/public/pedalkin/biomes/side/lair', root)), 'the lair stays Pedalborn only');
});

test('one palette per biome: ground, grade colours and first person all use the battlefield colours, in both games', async () => {
  const { ROAD_GRADE_PALETTES } = await import('../cycle-quest/road-view.js');
  const spin = read('games/spindlkin/src/spindlkin-road-fpv.ts'),
    visuals = read('games/spindlkin/src/spindlkin-biome-visuals.ts');
  for (const [set, ground] of Object.entries({ coast: '#d3ba83', forest: '#618434', desert: '#bd773a', mountain: '#eeeadc' })) {
    assert.equal(ROAD_GRADE_PALETTES[set][1], ground, set + ' flat road');
    for (const code of [fpv, spin]) assert.match(code, new RegExp(`${set}: \\{\\s+grass: \\['${ground}'`), set + ' first person');
    assert.match(visuals, new RegExp(`${set}:\\['${ROAD_GRADE_PALETTES[set][0]}', ?'${ground}'`), set + ' in Spindlkin');
  }
});

// Owner, Dec 31: "an option of which biome to start in so I'm not always starting on the coast."
test('a journey starts where the rider picks and goes round from there', () => {
  for (let start = 1; start <= 5; start++) {
    const order = journeyStretches(0, 160 * MILE, { seed: 9, start, endless: true })
      .map(p => p.chapter)
      .filter((c, i, all) => !(c === 2 && (all[i - 1] === 4 || all[i - 1] === 5) && all[i + 1] !== 3)); // pines round The Lair
    assert.equal(order[0], start);
    assert.deepEqual(order.slice(0, 4), [0, 1, 2, 3].map(i => ((start - 1 + i) % 5) + 1));
  }
  assert.equal(journeyChapterAt(0, { start: 0 }), 1);
  assert.equal(journeyChapterAt(0, {}), 1);
});

// Owner, Dec 31: "Earth tones across the board."
test('earth tones: every road and battlefield is recoloured, with its vivid original kept and its shapes unchanged', () => {
  const root = new URL('../', import.meta.url),
    vivid = new URL('art-originals/vivid/', root),
    files = readdirSync(vivid, { recursive: true }).filter(f => f.endsWith('.png'));
  for (const set of ['coast', 'forest', 'desert', 'mountain', 'lair'])
    assert.ok(files.some(f => f.startsWith('cycle-quest/road/' + set + '/')), set);
  for (let c = 1; c <= 4; c++) assert.ok(files.includes(`cycle-quest/battle-bg-ch${c}.png`));
  const size = b => [b.readUInt32BE(16), b.readUInt32BE(20)];
  for (const f of files) {
    const was = readFileSync(new URL(f, vivid)),
      now = readFileSync(new URL(f, root));
    assert.deepEqual(size(now), size(was), f + ' keeps its size');
    if (!/(near|lair\/fg)\.png$/.test(f)) assert.ok(!now.equals(was), f + ' is recoloured'); // those layers are empty in some places
  }
  // Flowing lava and the glow in the dark are found by colour, so the code must use the art's own.
  const game = read('cycle-quest/road-view.js');
  assert.match(game, /cycle: \{ far: \['#ff4800', '#ff7f00', '#ffac1e', '#ffd06b'\] \}/);
  assert.match(game, /lair: \['#ff4800', '#ff7f00', '#ffac1e', '#ffd06b', /);
});
