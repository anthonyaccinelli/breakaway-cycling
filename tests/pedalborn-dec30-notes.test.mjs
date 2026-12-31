// The owner's Pedalborn notes of Dec 30: road and scenery, night light, battles, readouts,
// the chapter journey, endless mode and the red zone.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chapterJourney, journeyChapterAt, journeyChapterCount, journeyStretches, JOURNEY } from '../cycle-quest/chapter-journey.js';
import { RED_ZONE, redZoneBonus, redZoneTimer } from '../cycle-quest/red-zone.js';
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
  assert.match(game, /'<option value="j">Chapter journey \\u00b7 1 \\u2192 '/);
  assert.match(game, /s\.freeroamJourney = v === 'j';/);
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

test('the red zone pays 1% more XP and coins a second, up to 50%, and shows a timer', () => {
  assert.equal(redZoneBonus(0), 0);
  assert.equal(redZoneBonus(22.7), 22);
  assert.equal(redZoneBonus(70), RED_ZONE.bonusCap);
  const t = redZoneTimer();
  t.step(1.6, 1);
  assert.equal(t.held, 1);
  assert.equal(t.step(1.6, 2), true);
  assert.match(game, /const red = redZoneBonus\(b\.redSeconds\);\n\s+if \(red\) rewards\.xp = Math\.round\(rewards\.xp \* \(1 \+ red \/ 100\)\);/);
  assert.match(game, /fieldMeter\(b\) \+\n\s+redMeter\(b\) \+/);
  assert.match(game, /row\('RED ZONE ' \+ phaseClock\(st\.redSeconds\)/);
  assert.match(css, /#cq-preview \.cq-fld-red \{/);
});

test('a hit shows once a second, so the number is the watts', () => {
  assert.match(game, /POP_EVERY = 1\b/);
});

test('battles: enemy names under their health bars; the whole field fits the window', () => {
  assert.match(game, /'<div class="cq-fld-foename' \+/);
  assert.match(css, /#cq-preview \.cq-fld-foename \{/);
  const fit = read('cycle-quest/ride-hud.js');
  assert.match(fit, /Math\.floor\(Math\.min\(r\.width \/ 320, r\.height \/ 120\) \+ 0\.01\)/);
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

test('first person: wider sea-side ground, denser coast trees, brown cliffs, sea at the route low, one centre line by grade', () => {
  assert.match(fpv, /const SEA_ROOM = 1\.3;/);
  assert.match(fpv, /trees: 2\.5/);
  assert.match(fpv, /'#7b5a40','#5d4230','#9a7656','#3b281d','#bd9a76'|'#7b5a40', '#5d4230', '#9a7656', '#3b281d', '#bd9a76'/);
  assert.match(fpv, /CENTRE_LINE = 0\.09/);
  assert.doesNotMatch(fpv, /\brut(s)?\b.*=\s*\[/);
});
