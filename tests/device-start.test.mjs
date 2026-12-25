// The front page (design A2, owner approved Dec 24).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';
const source = await readFile(new URL('../src/device-start.ts', import.meta.url), 'utf8');
const js = ts.transpileModule(source, { compilerOptions: { module: 'ESNext', target: 'ES2022' } }).outputText;
const { startCard, pairingSettled } = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
const off = detail => ({ connected: false, name: '', value: '', unit: '', detail });

test('a connected device shows its live number and name', () => {
  const c = startCard('trainer', { connected: true, name: 'KICKR', value: '245', unit: 'watts · 88 rpm', detail: 'error' });
  assert.deepEqual([c.state, c.value, c.note, c.action], ['connected', '245', 'KICKR', '✓ CONNECTED']);
});
test('unrelated status lines and a cancelled list are not pairing errors', () => {
  assert.equal(startCard('trainer', off('Route seed error: not configured')).state, 'idle');
  assert.equal(startCard('trainer', off('Trainer connection error: User cancelled the chooser'), { tried: true }).state, 'idle');
  assert.equal(startCard('trainer', off('Trainer connection error: GATT failed'), { tried: true }).action, 'TRY AGAIN');
  assert.ok(pairingSettled('User cancelled') && !pairingSettled('') && !pairingSettled('Connecting to KICKR'));
});
test('pairing and missing Bluetooth say so', () => {
  assert.equal(startCard('hr', off(''), { pending: true }).action, 'PAIRING…');
  assert.match(startCard('click', off(''), { bluetooth: false }).note, /Chrome or Edge/);
});
test('it is the front page, and it uses the devices step’s own pairing buttons', async () => {
  const main = await readFile(new URL('../src/main.ts', import.meta.url), 'utf8');
  const css = await readFile(new URL('../src/style.css', import.meta.url), 'utf8');
  assert.match(main, /if\(!deepLink&&\(!seen\|\|riderWeight\.get\(\)===null\|\|knownFtp\(\)===null\)\)openDeviceStart\(\)/);
  assert.match(main, /role==='trainer'\?'connect':role==='hr'\?'connectHr':'connectClick'/);
  assert.match(css, /body\[data-device-shortcut="true"\]\[data-breakaway-screen="setup"\] #deviceStart\{display:block!important\}/);
});
