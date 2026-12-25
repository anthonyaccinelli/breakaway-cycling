import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';
const src = await readFile(new URL('../src/shared-weight.ts', import.meta.url), 'utf8');
const w = await import('data:text/javascript;base64,' + Buffer.from(ts.transpileModule(src, { compilerOptions: { module: 'ESNext', target: 'ES2022' } }).outputText).toString('base64'));
test('the shared rider weight and Spindlkin total convert both ways', () => {
  let c = { weightKg: null };
  globalThis.RideCharacter = { load: () => ({ ...c }), save: n => (c = n) };
  assert.equal(w.sharedTotalPounds(), null);
  c.weightKg = 78.24; // 172.5 lb
  assert.equal(w.sharedTotalPounds(), 194); // + the 22 lb default bike
  w.shareTotalPounds(200);
  assert.equal(Math.round(c.weightKg * 2.2046226218), 178);
  assert.equal(w.sharedTotalPounds(), 200);
});
