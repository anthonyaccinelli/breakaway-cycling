// All four games build from this repository (owner, Dec 25), with one original of each shared file.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { SHARED } from '../scripts/copy-shared.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('no game is served from another project', () => {
  const v = JSON.parse(read('vercel.json'));
  for (const r of v.rewrites) assert.match(r.destination, /^\//, r.source);
  assert(v.rewrites.some(r => r.source === '/wattbound/:path*' && r.destination === '/chainring-dungeons/:path*'));
});

test('each shared file has one original; the copies match and are not in git', () => {
  const tracked = new Set(execFileSync('git', ['ls-files'], { cwd: new URL('..', import.meta.url), encoding: 'utf8' }).split('\n'));
  for (const [file, places] of Object.entries(SHARED)) {
    assert(tracked.has('src/' + file), file);
    for (const place of places) {
      assert.equal(read(place + file), read('src/' + file), place + file);
      assert(!tracked.has(place + file), place + file + ' is a copy and should not be in git');
    }
  }
});

test('both games are here', () => {
  for (const f of ['games/spindlkin/index.html', 'games/chainring-dungeons/index.html']) assert(existsSync(new URL('../' + f, import.meta.url)));
});
