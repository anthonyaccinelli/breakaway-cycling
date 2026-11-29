import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadQuestModule } from './quest-loader.mjs';
const chapters = await loadQuestModule('chapters.js'),
  routes = await loadQuestModule('routes.js'),
  workouts = await loadQuestModule('workouts.js');

test('chapters grow from 30 to 60 miles, 450 in all, and each route is that long', () => {
  assert.deepEqual([...chapters.CHAPTER_MILES], [30, 33, 37, 40, 43, 47, 50, 53, 57, 60]);
  assert.equal(chapters.CHAPTER_MILES.reduce((a, b) => a + b, 0), 450);
  for (let k = 1; k <= chapters.CHAPTER_COUNT; k++) {
    const route = chapters.chapterRoute(k, routes.generateRoute);
    assert(Math.abs(route.distance / routes.METERS_PER_MILE - chapters.chapterMiles(k)) < 0.05, 'chapter ' + k);
  }
  assert.equal(chapters.milesBeforeChapter(1), 0);
  assert.equal(chapters.milesBeforeChapter(10), 390);
});

test('outdoor workouts credit chapter miles only up to the chapter length', () => {
  const now = Date.parse('2026-11-29T12:00:00Z');
  const w = { kind: 'outdoor', start: now - 7200e3, end: now - 3600e3, movingSeconds: 3600, distanceM: 40 * 1609.344 };
  const r = workouts.reviewWorkout(w, [], 10, true, now, 30);
  assert.equal(Math.round(r.miles), 20);
  assert.equal(r.bossReady, true);
});

test('Cycle Quest never runs ERG: the trainer stays in SIM while Cycle Quest is open', () => {
  const main = fs.readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
  assert.match(main, /function controlMode\(\)[^{]*\{return document\.body\.dataset\.rideExperience==='cyclequest'\?'sim':trainerMode;\}/);
  // Every trainer-control decision goes through controlMode(), never the raw setting.
  assert.equal(/(?<![\w.])trainerMode(===|!==)'/.test(main), false);
});

test('a random battle pauses on a -3% descent and old 100-mile saves keep their share of the chapter', () => {
  const game = fs.readFileSync(new URL('../cycle-quest/game.js', import.meta.url), 'utf8');
  assert.match(game, /const descentPause = s\.battle\?\.kind === 'enemy' && !encounterAllowedOnGrade\(live\.grade\);/);
  assert.match(game, /if \(s\.battle && !descentPause\)/);
  assert.match(game, /Math\.min\(100, s\.miles \|\| 0\) \/ 100\) \* chapterLength\(\)/);
  assert.doesNotMatch(game, /\/ 100 MI/);
});
