import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { loadQuestModule } from './quest-loader.mjs';

const wk = await loadQuestModule('quest-workout.js');
const { readCharacter } = await loadQuestModule('save-state.js');
const { dueTip } = await loadQuestModule('tips.js');
const { TIPS, MANUAL } = await loadQuestModule('guide-text.js');

const sweet = {
  id: 'sweetspot',
  name: 'Sweet Spot Builder',
  category: 'Threshold',
  description: 'Develop sustainable power.',
  segments: [
    { name: 'Warm up', minutes: 10, low: 0.45, high: 0.7 },
    { name: 'Sweet Spot 1', minutes: 8, low: 0.88, high: 0.94 },
    { name: 'Recovery', minutes: 5, low: 0.45, high: 0.58 }
  ]
};

test('workouts from the app are checked: bad ones are dropped, never half-loaded', () => {
  assert.deepEqual(wk.cleanWorkout(sweet).segments.length, 3);
  assert.equal(wk.cleanWorkout({ ...sweet, segments: [] }), null);
  assert.equal(wk.cleanWorkout({ ...sweet, segments: [{ name: 'x', minutes: 5, low: 0.9, high: 0.5 }] }), null);
  assert.equal(wk.cleanWorkout({ ...sweet, id: '' }), null);
  const list = wk.cleanLibrary([sweet, sweet, { bogus: true }, { ...sweet, id: 'vo2', name: 'VO2' }]);
  assert.deepEqual(
    list.map(w => w.id),
    ['sweetspot', 'vo2']
  );
  assert.equal(wk.cleanToday({ status: 'rest', workout: null, reason: 'Rest up.' }).workout, null);
  assert.equal(wk.cleanToday({ status: 'weird', workout: sweet }).status, 'planned');
});

test('the clock walks the intervals; targets match Coach (the middle of the range)', () => {
  assert.equal(wk.workoutSeconds(sweet), 23 * 60);
  const a = wk.workoutAt(sweet, 0);
  assert.equal(a.index, 0);
  assert.equal(a.next.name, 'Sweet Spot 1');
  const b = wk.workoutAt(sweet, 10 * 60 + 30);
  assert.equal(b.index, 1);
  assert.equal(b.remaining, 7.5 * 60);
  assert.equal(b.left, 12.5 * 60);
  assert.equal(wk.targetWatts(250, sweet.segments[1]), Math.round(250 * ((0.88 + 0.94) / 2)));
  assert.deepEqual(wk.targetRange(250, sweet.segments[1]), [220, 235]);
  assert.equal(wk.targetState(228, 250, sweet.segments[1]), 'in');
  assert.equal(wk.targetState(150, 250, sweet.segments[1]), 'low');
  assert.equal(wk.targetState(300, 250, sweet.segments[1]), 'high');
  assert.equal(wk.targetWatts(2000, { low: 1, high: 1 }), 1000, 'clamped to what a trainer can hold');
});

test('a run advances, counts time in range, and finishes once', () => {
  const run = wk.startWorkout(sweet, { control: 'guided', from: 'coach' });
  assert.equal(run.control, 'guided');
  assert.equal(run.from, 'coach');
  let out = wk.advanceWorkout(run, 599, 140, 250);
  assert.equal(out.segmentChanged, false);
  out = wk.advanceWorkout(run, 2, 228, 250);
  assert.equal(out.segmentChanged, true);
  assert.equal(run.inRange, 599, 'the warm-up was in range; the step into sweet spot is judged on the warm-up');
  out = wk.advanceWorkout(run, 5000, 228, 250);
  assert.equal(out.finished, true);
  assert.equal(run.elapsed, wk.workoutSeconds(run));
  assert.deepEqual(wk.advanceWorkout(run, 10, 200, 250), { segmentChanged: false, finished: false });
  assert(wk.validWorkoutRun(run));
  assert(!wk.validWorkoutRun({ ...run, control: 'erg' }));
  assert(!wk.validWorkoutRun({ ...run, elapsed: 1e9 }));
  assert.throws(() => wk.startWorkout({}), /could not be loaded/);
});

test('saves keep a workout run, and a broken one falls back to Freeroam', () => {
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
    workoutRun: wk.startWorkout(sweet)
  };
  const ok = readCharacter(JSON.stringify(base));
  assert.equal(ok.mode, 'workout');
  assert.equal(ok.workoutRun.name, 'Sweet Spot Builder');
  const broken = readCharacter(JSON.stringify({ ...base, workoutRun: { ...base.workoutRun, segments: [] } }));
  assert.equal(broken.mode, 'training');
  assert.equal(broken.workoutRun, undefined);
  assert.equal(readCharacter(JSON.stringify({ ...base, workoutRun: undefined })).mode, 'training');
});

test('the chart draws one bar per interval and a progress marker', () => {
  const svg = wk.intervalChart(sweet, { at: 0.5, current: 1 });
  assert.equal((svg.match(/<rect/g) || []).length, 4);
  assert.match(svg, /opacity="0.45"/, 'finished intervals dim');
  assert.equal(wk.clockText(65), '1:05');
  assert.equal(wk.clockText(3725), '1:02:05');
});

test('workout mode has no monsters, finds or story, and asks the app for ERG only when structured', () => {
  const game = readFileSync(new URL('../cycle-quest/game.js', import.meta.url), 'utf8');
  assert.match(game, /introView \|\| s\.mode === 'workout'\) return;/, 'encounter() refuses in workout mode');
  assert.match(game, /if \(s\.mode === 'workout'\) \{\s+workoutTick\(dt\);\s+return;/);
  assert.match(game, /!s\.battle && s\.mode !== 'workout'/);
  assert.match(game, /run\.control === 'structured'/);
  assert.match(game, /type: 'workout-target', watts: want/);
  assert.match(game, /type: 'coach-request'/);
  const ui = readFileSync(new URL('../cycle-quest/shared-ui.js', import.meta.url), 'utf8');
  assert.match(ui, /data-mode="workout">WORKOUT</);
  const main = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
  assert.match(main, /data\.type==='workout-target'\)\{applyQuestWorkoutTarget\(data\.watts\);\}/);
  assert.match(main, /data\.type==='coach-request'/);
  const assets = readFileSync(new URL('../cycle-quest/assets.js', import.meta.url), 'utf8');
  assert.match(assets, /'quest-workout'/);
});

test('a workout tip and a manual page explain the mode', () => {
  assert.equal(dueTip({ workout: true, sinceLast: 999 }, {}), 'workout');
  assert.equal(dueTip({ workout: true, sinceLast: 999 }, { workout: true }), null);
  assert(TIPS.workout.lines.length >= 2);
  assert(MANUAL.some(p => p.title === 'WORKOUTS'));
});

// The app reads today's pick from the Coach panel so it always agrees with Coach.
const bridgeSource = readFileSync(new URL('../src/quest-coach-bridge.ts', import.meta.url), 'utf8');
const engineSource = readFileSync(new URL('../src/coach-engine.ts', import.meta.url), 'utf8');
const js = src => ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 } }).outputText;
const engineURL = 'data:text/javascript;base64,' + Buffer.from(js(engineSource)).toString('base64');
const readinessSource = readFileSync(new URL('../src/coach-readiness.ts', import.meta.url), 'utf8');
const readinessURL = 'data:text/javascript;base64,' + Buffer.from(js(readinessSource)).toString('base64');
const bridge = await import(
  'data:text/javascript;base64,' +
    Buffer.from(
      js(bridgeSource)
        .replace("from './coach-engine'", "from '" + engineURL + "'")
        .replace("from './coach-readiness'", "from '" + readinessURL + "'")
    ).toString('base64')
);
const panel = values => id => (id in values ? { text: values[id], hidden: false, ...(values[id + ':hidden'] !== undefined ? { hidden: values[id + ':hidden'] } : {}) } : null);

test("Coach's pick is read from the Coach panel, shortened when Coach shortens it", () => {
  const library = bridge.coachLibraryFromStorage({ getItem: () => null });
  const planned = bridge.coachTodayFromPanel(
    panel({
      coachRecommendedName: 'Sweet Spot Builder',
      coachRecommendationLabel: 'FROM YOUR PLAN',
      coachWhy: 'Why Coach chose this: building sustainable power.',
      coachRestState: '',
      'coachRestState:hidden': true,
      coachWorkoutInfo: 'THRESHOLD39 MINUTES · 5 SEGMENTS'
    }),
    library
  );
  assert.equal(planned.workout.id, 'sweetspot');
  assert.equal(planned.status, 'planned');
  assert.equal(planned.reason, 'building sustainable power.');
  const short = bridge.coachTodayFromPanel(
    panel({
      coachRecommendedName: 'Sweet Spot Builder · Short',
      coachRecommendationLabel: 'RECOVERY ADJUSTMENT',
      coachRestState: '',
      'coachRestState:hidden': true,
      coachWorkoutInfo: 'THRESHOLD30 MINUTES · 5 SEGMENTS'
    }),
    library
  );
  assert.equal(short.status, 'recovery');
  assert.equal(Math.round(short.workout.segments.reduce((n, s) => n + s.minutes, 0)), 30);
  const rest = bridge.coachTodayFromPanel(
    panel({
      coachRecommendedName: 'Rest day',
      coachRecommendationLabel: 'REST RECOMMENDED',
      coachRestState: '',
      'coachRestState:hidden': false,
      coachRestReason: 'Recovery matters.'
    }),
    library
  );
  assert.deepEqual(rest, { status: 'rest', workout: null, label: 'REST DAY', reason: 'Recovery matters.' });
  assert.equal(bridge.coachTodayFromPanel(() => null, library), null, 'no Coach panel, no pick');
});

test('the library follows the Coach profile and leaves out the test ride', () => {
  const doc = { getElementById: () => null };
  const { library, today } = bridge.questCoachWorkouts(doc, {
    getItem: () => JSON.stringify({ ftp: 280, hours: 8, days: 4, experience: 'advanced' })
  });
  assert(library.length >= 5);
  assert(!library.some(w => w.id === 'preview'));
  assert.equal(today, null);
  const cq = wk.cleanLibrary(library);
  assert.equal(cq.length, library.length, 'every Coach workout passes the game check');
});

test('Click + / − nudge every target 5% in a structured workout, between 50% and 150%', () => {
  const run = wk.startWorkout(sweet, { ftp: 280 });
  assert.equal(run.ftp, 280);
  assert.equal(run.adjust, 1);
  assert.equal(wk.nudgeWorkout(run, 1), 1.05);
  assert.equal(wk.nudgeText(run.adjust), '+5%');
  assert.equal(wk.targetWatts(280, sweet.segments[1], run.adjust), Math.round(280 * 0.91 * 1.05));
  for (let i = 0; i < 30; i++) wk.nudgeWorkout(run, -1);
  assert.equal(run.adjust, 0.5);
  assert.equal(wk.nudgeText(0.9), '\u221210%');
  assert(wk.validWorkoutRun(run));
  assert(!wk.validWorkoutRun({ ...run, adjust: 3 }));
  assert(!wk.validWorkoutRun({ ...run, ftp: 5 }));
  const game = readFileSync(new URL('../cycle-quest/game.js', import.meta.url), 'utf8');
  assert.match(game, /canNudgeWorkout\(\) && clickArmed/);
  assert.match(game, /run\.control === 'structured'/);
  const main = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
  assert.match(main, /if\(questReward\|\|questWorkoutTarget!==null\)\{questButtonLatch=plus\|\|minus;return true;\}/, 'ERG presses never shift gears');
});

test('one FTP everywhere: Coach and Cycle Quest share it, and it can be changed from either', () => {
  const store = values => ({ getItem: k => values[k] ?? null });
  assert.deepEqual(bridge.coachFTPFromStorage(store({})), { watts: 200, known: false });
  assert.deepEqual(
    bridge.coachFTPFromStorage(
      store({ 'breakaway.coach.profile.v1': JSON.stringify({ ftp: 280 }), 'breakaway.coach.ftp-known.v1': 'true' })
    ),
    { watts: 280, known: true }
  );
  // Saving drives Coach's own My Setup form, so Coach stays the one source of truth.
  const els = {
    coachFtpKnown: { value: 'no', dispatchEvent() {} },
    coachFtp: { value: '200', disabled: true },
    coachSettingsFeedback: { textContent: '' },
    coachSaveProfile: { click: () => (els.coachSettingsFeedback.textContent = '\u2713 Saved! Your plan is updated.') }
  };
  const doc = { getElementById: id => els[id] || null };
  assert.deepEqual(bridge.saveCoachFTP(doc, 285), { ok: true, message: 'Saved: Coach FTP is now 285 W.' });
  assert.equal(els.coachFtp.value, '285');
  assert.equal(els.coachFtpKnown.value, 'yes');
  assert.equal(bridge.saveCoachFTP(doc, 20).ok, false);
  assert.equal(bridge.saveCoachFTP({ getElementById: () => null }, 285).ok, false);
  const game = readFileSync(new URL('../cycle-quest/game.js', import.meta.url), 'utf8');
  // One FTP everywhere: workouts use the game's FTP, which follows Coach's and is shared back.
  assert.match(game, /function workoutFTP\(\) \{\s+return riderFTP\(s\);/);
  assert.match(game, /if \(coachFTP && coachFTP !== coachFTPHeld\) adoptCoachFTP\(coachFTP\);/);
  assert.match(game, /parentSend\(\{ type: 'coach-ftp', ftp: Math\.round\(watts\) \}\)/);
  for (const where of ['shareFTP(rider.ftp);', 'shareFTP(offer);', 'shareFTP(watts);'])
    assert(game.includes(where), 'shared from ' + where);
  assert.match(game, /if \(m\.active\) parentSend\(\{ type: 'coach-request' \}\);/, 'refreshed on returning from Coach');
});
