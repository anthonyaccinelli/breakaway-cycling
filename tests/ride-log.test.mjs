import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const main = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');

test('every ride is written to the shared ride log', () => {
  assert.match(main, /const RIDE_LOG_KEY='breakaway\.ride-log\.v1'/);
});

test('the log is written while riding and at every save point, so unfinished rides count', () => {
  assert.match(main, /workoutRuntime\?\.tick\(dt,power,true\);\n  if\(typeof logRideProgress==='function'&&Date\.now\(\)-rideLogWrittenAt>60000\)logRideProgress\(\);/, 'once a minute from the ride tick');
  assert.match(main, /function saveRideRecovery\(\)\{if\(typeof logRideProgress==='function'\)logRideProgress\(\);/, 'pagehide, hidden tab, finish and disconnect');
  assert.match(main, /function openModeLanding\(\)\{\n if\(surviveOn\)[^\n]*\n(?: [^\n]*\n)? if\(typeof logRideProgress==='function'\)logRideProgress\(\);/, 'leaving a mode, e.g. Pedalborn HOME');
});

test('only rides with real trainer power and at least a minute are logged', () => {
  assert.match(main, /if\(!rideStart\|\|avgPowerDuration<60\|\|activeRideMs<60000\)return;/);
  assert.match(main, /if\(running&&points\.length&&connected&&controlGranted&&realTelemetry\)\{/, 'a ride only advances, and avgPowerDuration only grows, with real telemetry');
});

test('a ready-made workout ridden to the end earns the x1.25 XP bonus; changed, skipped or self-built ones earn normal XP', () => {
  assert.match(main, /workoutBonus:!!\(endingWorkout\?\.bonus\|\|workoutDone\?\.bonus\)/);
  const ui = readFileSync(new URL('../src/workout-builder.ts', import.meta.url), 'utf8');
  assert.match(ui, /host\.dataset\.bonus=readyMade&&r\.complete&&!s\.skipped\?'1':'0'/);
  const sc = readFileSync(new URL('../src/shared-character.ts', import.meta.url), 'utf8');
  assert.match(sc, /const coach=o\.workoutBonus;/);
});
