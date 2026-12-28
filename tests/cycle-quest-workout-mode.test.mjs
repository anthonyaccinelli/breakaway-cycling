// Structured workouts are Classic-only (Dec 2026). Pedalborn has no Workout mode any more;
// these tests keep it gone and keep the one shared FTP working.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { loadQuestModule } from './quest-loader.mjs';

const { readCharacter } = await loadQuestModule('save-state.js');
const { dueTip } = await loadQuestModule('tips.js');
const { TIPS, MANUAL } = await loadQuestModule('guide-text.js');
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('a save left in Workout mode opens in Freeroam, and its old workout is dropped', () => {
  const base = {
    version: 1,
    xp: 0,
    hp: 100,
    miles: 0,
    chapter: 1,
    mode: 'workout',
    rideSeconds: 0,
    rideMiles: 0,
    nextEncounter: 0,
    reward: false,
    boss: null,
    workoutRun: { id: 'sweetspot', name: 'Sweet Spot Builder', segments: [], elapsed: 120 }
  };
  const save = readCharacter(JSON.stringify(base));
  assert.equal(save.mode, 'training');
  assert.equal(save.workoutRun, undefined);
  assert.equal(readCharacter(JSON.stringify({ ...base, workoutRun: undefined })).mode, 'training');
});

test('Pedalborn setup offers Adventure and Freeroam only', () => {
  const ui = read('cycle-quest/shared-ui.js');
  assert.match(ui, /data-mode="adventure"/);
  assert.match(ui, /data-mode="training"/);
  assert.doesNotMatch(ui, /data-mode="workout"|CHOOSE WORKOUT|quest-workout/);
  const game = read('cycle-quest/game.js');
  assert.doesNotMatch(game, /s\.mode === 'workout'|workoutTick|workout-target|workouts-request|quest-workout/);
  assert.equal(existsSync(new URL('../cycle-quest/quest-workout.js', import.meta.url)), false);
  assert.doesNotMatch(read('cycle-quest/assets.js'), /'quest-workout'/);
});

test('no workout tip or manual page is left', () => {
  assert.equal(TIPS.workout, undefined);
  assert(!MANUAL.some(page => page.title === 'WORKOUTS'));
  assert.equal(dueTip({ workout: true, battle: '' }, {}), null);
});

test('the app no longer sends Pedalborn a workout list or ERG targets', () => {
  const main = read('src/main.ts');
  assert.doesNotMatch(main, /type:'workouts'|workout-target|applyQuestWorkoutTarget|questWorkouts/);
  assert.match(main, /data\.type==='shared-ftp-request'\)\{sendQuestFtp\(\);\}/);
  assert.match(main, /function sendQuestFtp\(\)\{questSend\(\{type:'shared-ftp',ftp:sharedFtp\(\)\}\);\}/);
});

test('one FTP for every game: the shared one arrives, and changes here are sent back', () => {
  const game = read('cycle-quest/game.js');
  assert.match(game, /if \(m\.type === 'shared-ftp'\) \{/);
  assert.match(game, /if \(sharedFTP && sharedFTP !== sharedFTPHeld\) adoptSharedFTP\(sharedFTP\);/);
  assert.match(game, /parentSend\(\{ type: 'rider-ftp', ftp: Math\.round\(watts\) \}\)/);
  for (const where of ['shareFTP(rider.ftp);', 'shareFTP(offer);'])
    assert(game.includes(where), 'shared from ' + where);
  assert.match(game, /if \(m\.active\) parentSend\(\{ type: 'shared-ftp-request' \}\);/, 'refreshed when the game is shown again');
});
