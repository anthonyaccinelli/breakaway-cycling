import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { QUEST_ASSETS } from '../cycle-quest/assets.js';
import { loadQuestModule } from './quest-loader.mjs';

const read = path => readFile(new URL('../cycle-quest/' + path, import.meta.url), 'utf8');

test('the ride HUD module and stylesheet are served and linked', async () => {
  assert.ok(QUEST_ASSETS['ride-hud.js']);
  assert.ok(QUEST_ASSETS['ride-hud.css']);
  assert.match(await read('index.html'), /asset=ride-hud\.css/);
  assert.match(await read('game.js'), /mountRideHud\(root/);
});

test('HUD sizes stay readable from about 6 feet on a 13" laptop', async () => {
  const css = await read('ride-hud.css');
  const size = selector => Number(new RegExp(selector + ' \\{[^}]*?font-size: (\\d+)px').exec(css)?.[1]);
  assert(size('\\.cq-hud-hero') >= 180, 'power and heart rate');
  assert(size('\\.cq-hud-stat strong') >= 72, 'time, distance, ascent, cadence, speed');
  assert(size('\\.cq-hud-barvalue') >= 72, 'HP and stamina numbers');
  assert(size('\\.cq-hud-stat small') >= 34, 'labels');
  assert.match(css, /width: 1440px;\s*height: 900px;/, 'one 1440×900 stage, scaled to fit');
});

test('the road layout shows seven readout boxes the rider can swap, saved with the character', async () => {
  const hud = await read('ride-hud.js');
  const ro = await import('../cycle-quest/readouts.js');
  // Defaults (Dec 11): time, distance, ascent, grade, gear, power, heart rate.
  assert.deepEqual(ro.DEFAULT_READOUTS, ['time', 'distance', 'ascent', 'grade', 'gear', 'power', 'hr']);
  assert.equal(ro.DEFAULT_READOUTS.length, ro.READOUT_SLOTS);
  assert.match(hud, /data-hud-readout="\$\{i\}"/, 'each box is a button');
  assert(hud.indexOf('cq-hud-routebox') < hud.indexOf('data-hud-stats'), 'the route profile sits beside STAMINA');
  assert.match(hud, /cq-hud-roadworld/, 'the road box draws the side-view road');
  assert(!hud.includes('cq-hud-grade'), 'no grade window over the road');
  assert.doesNotMatch(hud, /data-h="coins"/, 'there are no coins');
  // Choosing a readout already shown swaps the two boxes; the choice lives on the save.
  const s = {};
  assert.deepEqual(ro.readoutsFor(s), [...ro.DEFAULT_READOUTS]);
  ro.setReadout(s, 4, 'cadence');
  assert.equal(s.readouts[4], 'cadence');
  ro.setReadout(s, 0, 'hr');
  assert.deepEqual(s.readouts, ['hr', 'distance', 'ascent', 'grade', 'cadence', 'power', 'time']);
  // Damaged or unknown lists fall back to the defaults; reset clears the choice.
  assert.deepEqual(ro.readoutsFor({ readouts: ['time', 'time'] }), [...ro.DEFAULT_READOUTS]);
  ro.resetReadouts(s);
  assert.equal(s.readouts, undefined);
  assert.match(ro.readoutColumns(ro.DEFAULT_READOUTS), /^[\d.]+fr( [\d.]+fr){6}$/);
});

test('the ride page shows the display before the ride, with START RIDE or pedal-to-start', async () => {
  const game = await read('game.js'),
    main = await readFile(new URL('../src/main.ts', import.meta.url), 'utf8');
  assert.match(game, /onStart: \(\) => parentSend\(\{ type: live\.connected \? 'start' : 'toggle' \}\)/);
  assert.match(game, /parentSend\(\{ type: 'arm' \}\)/, 'pedaling alone starts the ride');
  const start = main.slice(main.indexOf("data.type==='start'"), main.indexOf("data.type==='arm'"));
  assert.match(start, /else if\(!running\)beginRide\(\);/, 'START RIDE begins immediately');
  const arm = main.slice(main.indexOf("data.type==='arm'"), main.indexOf("data.type==='toggle'"));
  assert.match(arm, /rideAwaitingPedaling=true;pedalSince=0;/);
});

test('road view: Spindlkin road art is served, chapters map to settings, climbs zoom like Spindlkin', async () => {
  const road = await loadQuestModule('road-view.js');
  for (const f of road.roadArtFiles()) assert.equal(QUEST_ASSETS[f], 'image/png', f);
  assert.equal(road.chapterBiome(1), 'coast');
  assert.deepEqual(
    [1, 2, 3, 4, 5].map(c => [...road.chapterBiomes(c)]),
    [['coast'], ['forest'], ['redrock'], ['mountain'], ['dragonlair']],
    'one place per chapter'
  );
  for (let c = 1; c <= 10; c++) assert(road.ROAD_BIOMES.includes(road.chapterBiome(c)), 'chapter ' + c);
  assert.deepEqual(
    [-1, 0.5, 2, 5, 10, 14].map(g => road.gradeBucket(g)),
    [0, 1, 2, 3, 4, 5]
  );
  // A 2 km climb at 5% (score 10,000) is Cat 4; the zoom starts 1.5 miles before it.
  const samples = Array.from({ length: 1001 }, (_, i) => {
    const d = i * 10;
    return d < 5000 ? 0 : d < 7000 ? (d - 5000) * 0.05 : 100;
  });
  const shape = { samples, totalMeters: 10000, biomeId: 'coast' };
  const climbs = road.findClimbs(shape);
  assert.equal(climbs.length, 1);
  assert.equal(road.climbCategory(climbs[0]), '4');
  assert.equal(road.categorizedClimbInFocus(climbs, 1000), null, 'too far away');
  assert.equal(road.categorizedClimbInFocus(climbs, 3000).onClimb, false, 'coming up');
  assert.equal(road.categorizedClimbInFocus(climbs, 6000).onClimb, true, 'on it');
  const w = road.climbMapWindow(climbs[0], 6000, 10000);
  assert(w.start < climbs[0].startMeters && w.end > climbs[0].endMeters);
});

test('the old classic ride screen is gone: MENU opens 01 SETUP and the ride page is always the HUD', async () => {
  const game = await read('game.js'),
    css = await read('setup-ui.css');
  const menu = game.slice(game.indexOf('onMenu: () => {'), game.indexOf('onStart:'));
  assert.match(menu, /questBaseline\?\.setPage\('route'\)/, 'MENU goes to the setup screen');
  assert(!game.includes('hudDismissed'), 'no way to dismiss the HUD onto the classic screen');
  assert.match(css, /\.cq-game\[data-cq-page='ride'\] > \.cq-layout/, 'the classic screen stays hidden');
  // Its tools moved to setup: music and the Character menu (saves, ride highlights, workouts).
  assert.match(game, /const tools = \$\('#save-tools'\);\s*extras\.append\(musicButton, tools\)/);
});
