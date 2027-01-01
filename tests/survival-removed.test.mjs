import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

test('the hidden Survival mode is gone, but old Survival rides keep their place in ride history', () => {
  assert.deepEqual(readdirSync('src').filter(f => f.startsWith('survival')), []);
  const main = readFileSync('src/main.ts', 'utf8');
  assert.doesNotMatch(main, /\bsurvive[A-Z]|survivalStudio|SURVIVE/);
  assert.match(readFileSync('src/shared-character.ts', 'utf8'), /survival:'classic'/);
  assert.match(readFileSync('src/time-played-ui.ts', 'utf8'), /survival:'Classic'/);
});
