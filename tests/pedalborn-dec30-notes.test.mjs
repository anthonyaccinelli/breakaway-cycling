// The owner's Pedalborn notes of Dec 30: road and scenery, night light, battles, readouts,
// the chapter journey, endless mode and the red zone.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chapterJourney, journeyChapterAt, journeyChapterCount, journeyStretches, JOURNEY } from '../cycle-quest/chapter-journey.js';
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

test('a chapter journey starts at Chapter 1 and visits more chapters on longer routes', () => {
  assert.equal(journeyChapterCount(3), 2);
  assert.equal(journeyChapterCount(12), 3);
  assert.equal(journeyChapterCount(20), 4);
  assert.equal(journeyChapterCount(45), 5);
  const stops = chapterJourney(40 * MILE, 7);
  assert.deepEqual(
    stops.map(s => s.chapter),
    [1, 2, 3, 4, 5]
  );
  for (let i = 1; i < stops.length; i++) assert.ok(stops[i].from > stops[i - 1].from);
  assert.equal(journeyChapterAt(0, { totalMeters: 40 * MILE, seed: 7 }), 1);
  assert.equal(journeyChapterAt(39.9 * MILE, { totalMeters: 40 * MILE, seed: 7 }), 5);
  // The same route changes chapter at the same places every time.
  assert.deepEqual(chapterJourney(40 * MILE, 7), stops);
});

test('an endless journey moves on a chapter every few miles and starts over after the last', () => {
  const at = m => journeyChapterAt(m * MILE, { endless: true });
  assert.equal(at(0), 1);
  assert.equal(at(JOURNEY.endlessMiles + 0.1), 2);
  assert.equal(at(JOURNEY.endlessMiles * 5 + 0.1), 1);
  const parts = journeyStretches(5 * MILE, 8 * MILE, { endless: true });
  assert.deepEqual(
    parts.map(p => p.chapter),
    [1, 2]
  );
  assert.equal(parts[0].to, parts[1].from);
});

test('Freeroam offers the chapter journey beside each chapter, and the setup screen calls it CHAPTER', () => {
  assert.match(assets, /'chapter-journey',/);
  assert.match(game, /'<option value="j' \+ \(i \+ 1\) \+ '">Biome journey/);
  assert.match(game, /s\.freeroamJourney = v\.startsWith\('j'\);/);
  assert.match(game, /function roadChapter\(\) \{\n\s+if \(journeyOn\(\)\) return journeyChapter\(\);/);
  assert.match(game, /function battleChapter\(\) \{\n\s+if \(journeyOn\(\)\) return journeyChapter\(\);/);
  assert.match(game, /\? journeyOn\(\)\n\s+\? journeyChapter\(\)\n\s+: tierChapter\(\)/);
  assert.match(ui, /<span>CHAPTER<\/span><select data-setup-freeroam>/);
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

test('the headlight: first person lights the trail in front of the bars, never the rider; the side beam stops at the road', () => {
  assert.match(fpv, /this\.litTrail\(f\.headlight \|\| 0\);/);
  assert.match(fpv, /if \(drawn\[j \* bw \+ i\] !== world\) continue;/);
  const day = read('cycle-quest/day-cycle.js');
  assert.match(day, /if \(first\) return 0;/);
  assert.match(day, /if \(py > ground\) return 0;/);
  assert.match(day, /mid = ly0 - ax \* 0\.04, \/\/ aimed a little up/);
  assert.match(game, /road: lit,/);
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
  assert.match(game, /\/\/ nor over the level-up screen \(owner, Dec 30\)\n\s+!levelUp &&/);
  assert.match(css, /#cq-preview \.cq-hud-xpstrip \{\n\s+display: none;/);
});

test('the scene runs on behind see-through readouts to the bottom of the screen', () => {
  assert.match(side, /export const ROAD_DEPTH = 80;/);
  assert.match(side, /const BASE_ROW = Math\.round\(H0 \*/);
  assert.match(game, /roadHost\.style\.setProperty\('--road-below', below \+ 'px'\)/);
  assert.match(game, /roadFpv\.resize\(\{ width: 480, height: roadFpvRows, view: 180 \}\)/);
  assert.match(css, /\.cq-hud-roadart \{\n\s+bottom: calc\(-1 \* var\(--road-below, 0px\)\);/);
  assert.match(css, /background: rgba\(7, 19, 47, 0\.42\);/);
  assert.match(hudJs, /cq-hud-roadart/);
});

test('night is a blue wash with a headlight; dusk has half the vignette and the headlight', () => {
  const night = dayLight({ rideSeconds: 0, chapter: 1, hold: 'night' }),
    dusk = dayLight({ rideSeconds: 0, chapter: 1, hold: 'dusk' }),
    day = dayLight({ rideSeconds: 0, chapter: 1, hold: 'day' });
  assert.equal(night[38], 1);
  assert.equal(dusk[38], 1);
  assert.equal(day[38], 0);
});

test('first person: wider sea-side ground, denser coast trees, brown cliffs, sea at the route low, no ruts or centre line', () => {
  assert.match(fpv, /const SEA_ROOM = 1\.3;/);
  assert.match(fpv, /trees: 2\.5/);
  assert.match(fpv, /'#8f6234', '#694524', '#bc8642', '#432b16', '#ecad5c'/);
  assert.doesNotMatch(fpv, /CENTRE_LINE|centreColor/); // no centre line; the edges carry the grade
  assert.doesNotMatch(fpv, /\brut(s)?\b.*=\s*\[/);
});

test('the road art: nothing goes past its grass edge (props, their shadows, the game grass)', () => {
  for (const set of ['forest', 'coast', 'desert', 'mountain'])
    assert.match(fpv, new RegExp(`  ${set}: \\{ file: '${set}/fpv/road\\.png', edges: true \\}`));
  assert.match(fpv, /const OWN_ROAD = \{ lair: \{ file: 'lair\/fpv\/road\.png', edges: true \} \};/);
  assert.match(fpv, /\} else if \(surf\?\.edges && au < surf\.half\) \{/);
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
  assert.match(fpv, /\} else if \(!surf\?\.edges && au < ROAD_HALF \+ 0\.42 \+ r\.wob \* 0\.6 \+ rag\)/);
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
  for (const [set, ground] of Object.entries({ coast: '#f5d0a0', forest: '#61b663', desert: '#e68b3c', mountain: '#f0f0f0' })) {
    assert.equal(ROAD_GRADE_PALETTES[set][1], ground, set + ' flat road');
    for (const code of [fpv, spin]) assert.match(code, new RegExp(`${set}: \\{\\s+grass: \\['${ground}'`), set + ' first person');
    assert.match(visuals, new RegExp(`${set}:\\['${ROAD_GRADE_PALETTES[set][0]}', ?'${ground}'`), set + ' in Spindlkin');
  }
});

// Owner, Dec 31: "an option of which biome to start in so I'm not always starting on the coast."
test('a journey starts where the rider picks and goes round from there', async () => {
  const j = await import('../cycle-quest/chapter-journey.js'),
    total = 40 * 1609.344;
  for (const endless of [false, true])
    for (let start = 1; start <= 5; start++) {
      const plan = { totalMeters: total, seed: 9, endless, start };
      assert.equal(j.journeyChapterAt(0, plan), start);
      const seen = j.journeyStretches(0, endless ? total * 0.7 : total, plan).map(p => p.chapter);
      assert.deepEqual(seen, [0, 1, 2, 3, 4].map(i => ((start - 1 + i) % 5) + 1));
      for (const part of j.journeyStretches(0, total, plan))
        assert.equal(j.journeyChapterAt((part.from + part.to) / 2, plan), part.chapter);
    }
  assert.equal(j.journeyChapterAt(0, { totalMeters: total, start: 0 }), 1);
  assert.equal(j.journeyChapterAt(0, { totalMeters: total }), 1);
});
