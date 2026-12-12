import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadQuestModule } from './quest-loader.mjs';
const chapters = await loadQuestModule('chapters.js'),
  routes = await loadQuestModule('routes.js'),
  workouts = await loadQuestModule('workouts.js');

test('five chapters grow from 30 to 55 miles, 220 in all, and each route is that long', () => {
  assert.deepEqual([...chapters.CHAPTER_MILES], [30, 40, 45, 50, 55]);
  assert.equal(chapters.CHAPTER_MILES.reduce((a, b) => a + b, 0), 220);
  for (let k = 1; k <= chapters.CHAPTER_COUNT; k++) {
    const route = chapters.chapterRoute(k, routes.generateRoute);
    assert(Math.abs(route.distance / routes.METERS_PER_MILE - chapters.chapterMiles(k)) < 0.05, 'chapter ' + k);
  }
  assert.equal(chapters.milesBeforeChapter(1), 0);
  assert.equal(chapters.milesBeforeChapter(5), 165);
});

test('outdoor workouts credit chapter miles only up to the chapter length', () => {
  const now = Date.parse('2026-11-29T12:00:00Z');
  const w = { kind: 'outdoor', start: now - 7200e3, end: now - 3600e3, movingSeconds: 3600, distanceM: 40 * 1609.344 };
  const r = workouts.reviewWorkout(w, [], 10, true, now, 30);
  assert.equal(Math.round(r.miles), 20);
  assert.equal(r.bossReady, true);
});

test('Pedalborne never runs ERG: SIM while it is open, the rider\'s own mode afterwards', () => {
  const main = fs.readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
  assert.match(main, /function syncQuestTrainerMode\(\)/);
  assert.match(main, /if\(quest&&questSavedTrainerMode===null\)\{questSavedTrainerMode=trainerMode;if\(trainerMode!=='sim'\)next='sim';\}/);
  // Entering Pedalborne and going back to another mode both re-sync the trainer mode.
  assert.match(main, /rideExperience='cyclequest';document\.body\.dataset\.rideExperience='cyclequest';syncQuestTrainerMode\(\);/);
  assert.match(main, /document\.body\.dataset\.rideExperience=mode;syncQuestTrainerMode\(\);/);
  // Choosing ERG while in Pedalborne is refused, and the saved setting keeps the rider's choice.
  assert.match(main, /Pedalborne always rides in SIM/);
  assert.match(main, /if\(questSavedTrainerMode\)values\.trainerMode=questSavedTrainerMode;/);
});

test('a random battle pauses on a -3% descent and old 100-mile saves keep their share of the chapter', () => {
  const game = fs.readFileSync(new URL('../cycle-quest/game.js', import.meta.url), 'utf8');
  assert.match(game, /const descentPause = s\.battle\?\.kind === 'enemy' && !encounterAllowedOnGrade\(live\.grade\);/);
  assert.match(game, /if \(s\.battle && !descentPause\)/);
  assert.match(game, /Math\.min\(100, s\.miles \|\| 0\) \/ 100\) \* chapterLength\(\)/);
  assert.doesNotMatch(game, /\/ 100 MI/);
});

test('ten-chapter saves move to the five-chapter chapter their old one became', () => {
  assert.deepEqual(
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(k => chapters.OLD_CHAPTER_MAP[k]),
    [1, 2, 2, 3, 3, 3, 4, 4, 5, 5, 6]
  );
  const game = fs.readFileSync(new URL('../cycle-quest/game.js', import.meta.url), 'utf8');
  assert.match(game, /if \(!invalidStoredSave && !s\.fiveChapters\) \{/);
  assert.match(game, /s\.fiveChapters = true;/);
  // Mini-bosses: halfway through Chapters 3 and 4 only.
  assert.deepEqual(
    chapters.CHAPTERS.map(c => c.miniBoss?.name || null),
    [null, null, 'GORRATH', 'SKARR', null]
  );
  assert.match(game, /if \(miniBossDue\(\) && !storyScene( && !partyGuest\(\))?\)/);
});
