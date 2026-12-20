import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const main = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');

test('Coach\'s "Ride in Spindlkin" opens the standalone Spindlkin, not the old built-in handheld', () => {
  assert.match(main, /if\(mode==='pedalkin'\)\{window\.location\.assign\('\/spindlkin\/'\);return;\}/);
  assert.doesNotMatch(main, /if\(mode==='pedalkin'\)\{chooseRideExperience\('pedalkin'\)/);
});
