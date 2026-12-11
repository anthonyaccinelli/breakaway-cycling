import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

// Release contract: these names belong to existing Ride Breakaway browser data.
// Changing them requires an explicit, separately tested migration, not a bundle swap.
const bundle=readFileSync(new URL('../src/vendor/breakaway-coach/breakaway-coach.js',import.meta.url),'utf8');
const host=readFileSync(new URL('../src/main.ts',import.meta.url),'utf8');

// Coach 5 (approved 2026-12-01) is a fresh start: it keeps its plan under one new key and
// reads the rider's FTP from the Coach 4 profile once. Coach 4 data must never be deleted or
// overwritten, so a rollback to the Coach 4 bundle finds everything where it was.
const coach4StorageNames=[
  'breakaway.coach.profile.v1',
  'breakaway.coach.history.v1',
  'breakaway.coach.event-goal.v1',
  'breakaway.coach.skipped-days.v1',
  'breakaway.coach.morning.v1',
  'breakaway.coach.ftp-known.v1',
  'breakaway.coach.strength.settings.v1',
  'breakaway.coach.strength.history.v1',
  'breakaway.coach.imported-workouts.v1',
  'breakaway-coach-training-history-v1',
];

test('Coach 5 uses its own storage key and leaves Coach 4 saved data untouched',()=>{
  assert.ok(bundle.includes('breakaway.coach5.state'));
  assert.ok(bundle.includes('breakaway.coach.profile.v1'),'Coach 5 should carry the FTP over from Coach 4');
  assert.match(bundle,/localStorage\.getItem\(/);
  assert.match(bundle,/localStorage\.setItem\(/);
  assert.doesNotMatch(bundle,/localStorage\.(?:removeItem|clear)\(/);
  assert.doesNotMatch(bundle,/indexedDB\.deleteDatabase\(/);
  for(const name of coach4StorageNames.filter(n=>n!=='breakaway.coach.profile.v1')){
    assert.ok(!bundle.includes(name),`Coach 5 should not write Coach 4 data (${name})`);
  }
});

test('Classic loads bundled Coach on its own origin, rather than the legacy module or a remote iframe',()=>{
  assert.match(host,/import \{mountCoach\} from '\.\/vendor\/breakaway-coach\/breakaway-coach\.js'/);
  assert.match(host,/import '\.\/vendor\/breakaway-coach\/breakaway-coach\.css'/);
  assert.doesNotMatch(host,/from ['"]\.\/coach['"]/);
  assert.match(host,/coachRuntime=mountCoach\(\{/);
  assert.match(host,/launchMode:\(mode\)=>\{/);
  assert.match(host,/if\(mode==='cyclequest'\)\{void enterCycleQuest\(\);return;\}/);
  assert.match(host,/if\(mode==='pedalkin'\)\{chooseRideExperience\('pedalkin'\);return;\}/);
  assert.doesNotMatch(bundle,/(?:fetch|import)\s*\(\s*['"`]https?:\/\/[^'"`]*breakaway\.coach/i);
});

test('Host ride-history bridge still passes all recorded riding modes to Coach',()=>{
  assert.match(host,/getPlatformRides:async\(\)=> \(await savedRides\(\)\)\.map/);
  assert.match(host,/mode:rideExperience,meters:sessionDistanceMeters\(\)/);
  assert.match(host,/coachRuntime\?\.tick\(dt,power,cadence,realTelemetry\)/);
});

// These tests protect the integration contract; they cannot prove Bluetooth
// behavior or retention of a specific user's origin-scoped saved data.
