import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const main = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
const coach = readFileSync(new URL('../src/vendor/breakaway-coach/breakaway-coach.js', import.meta.url), 'utf8');

test('every ride is written to the shared ride log Coach reads', () => {
  assert.match(main, /const RIDE_LOG_KEY='breakaway\.ride-log\.v1'/);
  assert.ok(coach.includes('breakaway.ride-log.v1'), 'Coach reads the same key');
});

test('the log is written while riding and at every save point, so unfinished rides count', () => {
  assert.match(main, /coachRuntime\?\.tick\(dt,power,cadence,realTelemetry\);\n  if\(typeof logRideProgress==='function'&&Date\.now\(\)-rideLogWrittenAt>60000\)logRideProgress\(\);/, 'once a minute from the ride tick');
  assert.match(main, /function saveRideRecovery\(\)\{if\(typeof logRideProgress==='function'\)logRideProgress\(\);/, 'pagehide, hidden tab, finish and disconnect');
  assert.match(main, /function openModeLanding\(\)\{\n if\(surviveOn\)[^\n]*\n(?: [^\n]*\n)? if\(typeof logRideProgress==='function'\)logRideProgress\(\);/, 'leaving a mode, e.g. Pedalborn HOME');
});

test('only rides with real trainer power and at least a minute are logged', () => {
  assert.match(main, /if\(!rideStart\|\|avgPowerDuration<60\|\|activeRideMs<60000\)return;/);
  assert.match(main, /if\(!cscOnly&&realTelemetry\)\{avgPowerEnergy\+=/, 'avgPowerDuration only grows with real telemetry');
});

test('a Coach workout ridden to the end in Classic earns the x1.25 XP bonus; a self-built one earns normal XP', () => {
  assert.match(main, /coachComplete:coachReview\?\.dataset\.complete==='1'&&coachReview\.dataset\.custom!=='1'/);
  assert.ok(coach.includes('dataset.complete') && coach.includes('dataset.custom'), 'Coach marks its ride review');
  const sc = readFileSync(new URL('../src/shared-character.ts', import.meta.url), 'utf8');
  assert.match(sc, /const coach=o\.coachFinished&&\(o\.coachComplete===true\|\|coachCompleted\(\)\)/);
});

test('Coach\'s "Ride in Spindlkin" opens the standalone Spindlkin, not the old built-in handheld', () => {
  assert.match(main, /if\(mode==='pedalkin'\)\{window\.location\.assign\('\/spindlkin\/'\);return;\}/);
  assert.doesNotMatch(main, /if\(mode==='pedalkin'\)\{chooseRideExperience\('pedalkin'\)/);
});
