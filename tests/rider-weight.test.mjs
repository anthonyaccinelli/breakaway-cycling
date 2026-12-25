// One rider weight: front page, Classic's trainer field, character screen (owner, Dec 24).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';
const src = await readFile(new URL('../src/rider-weight.ts', import.meta.url), 'utf8');
const w = await import('data:text/javascript;base64,' + Buffer.from(ts.transpileModule(src, { compilerOptions: { module: 'ESNext', target: 'ES2022' } }).outputText).toString('base64'));
globalThis.window = new EventTarget();
function setup(value, weightKg = null) {
  const field = Object.assign(new EventTarget(), { value: String(value) });
  let c = { weightKg };
  const store = { load: () => ({ ...c }), save: n => (c = n) };
  return { field, api: w.mountRiderWeight(field, () => store), char: () => c };
}
test('a new rider has no weight until one is entered; the stand-in is never saved as theirs', () => {
  const s = setup('187.4');
  assert.equal(s.api.get(), null);
  assert.equal(s.char().weightKg, null);
});
test('a weight already set in Classic becomes the shared one, and a shared one reaches Classic', () => {
  const a = setup('165');
  assert.equal(a.api.get(), 165);
  const b = setup('187.4', 80);
  assert.equal(b.field.value, '176.4');
});
test('every pound value survives the trip through kg, and bad values change nothing', () => {
  for (let lb = 66; lb <= 551; lb = Math.round((lb + 0.7) * 10) / 10) assert.equal(w.lbFromKg(w.kgFromLb(lb)), lb);
  const s = setup('165');
  for (const bad of ['', '5', 'abc', '900']) assert.equal(s.api.set(bad), false);
  assert.equal(s.api.set('172.5'), true);
  assert.equal(s.field.value, '172.5');
  assert.equal(s.api.get(), 172.5);
});
test('a weight entered with storage blocked still counts for this visit', () => {
  const field = Object.assign(new EventTarget(), { value: '187.4' });
  const api = w.mountRiderWeight(field, () => ({ load: () => ({ weightKg: null }), save() {} }));
  assert.equal(api.get(), null);
  api.set('150');
  assert.equal(api.get(), 150);
});
test('new riders cannot leave the front page without a weight and an FTP', async () => {
  const main = await readFile(new URL('../src/main.ts', import.meta.url), 'utf8');
  const start = await readFile(new URL('../src/device-start.ts', import.meta.url), 'utf8');
  assert.match(main, /riderWeight\.get\(\)===null\|\|knownFtp\(\)===null\)\)\{deviceStart\.askRider\(\);return false;\}/);
  assert.match(main, /!seen\|\|riderWeight\.get\(\)===null/);
  assert.match(start, /ds-skip'\)!\.addEventListener\('click',leave\)/);
  assert.match(start, /next\.addEventListener\('click',leave\)/);
});
