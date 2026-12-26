// Move my progress (owner, Dec 26): nothing the games save may be forgotten by the file.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { DATABASES, LEFT_BEHIND_DATABASES, moves, shapeOf, checkFile, Problem } from '../public/move/progress-file.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const files = ['src', 'cycle-quest', 'games/spindlkin/src', 'games/chainring-dungeons'].flatMap(dir =>
  readdirSync(root + dir).filter(f => /\.(js|ts|html)$/.test(f)).map(f => readFileSync(root + dir + '/' + f, 'utf8')));

test('every database the games open is in the file, or left behind on purpose', () => {
  const found = new Set();
  for (const text of files) {
    if (!/indexedDB\.open\(/.test(text)) continue;
    for (const m of text.matchAll(/(?:\b(?:DB_NAME|DB|RIDE_DB)\s*=\s*(?:localHistoryDatabase\()?|\n\s*\[)['"]([a-z0-9]+-[\w-]+)['"]/g)) found.add(m[1]);
  }
  assert.ok(found.size >= 6, [...found].join());
  for (const name of found) assert.ok(name in DATABASES || LEFT_BEHIND_DATABASES.includes(name), name + ' is not moved');
});
test('saves move; sign-in tokens, paired devices, the party id and unfinished rides stay', () => {
  for (const k of ['ride-breakaway.character.v1', 'cycle-quest-character-v1', 'spokemon-caught-v1', 'raid-me', 'breakaway.ride-log.v1', 'breakaway.account.owner.v1', 'spindlkin-save-slots-v1']) assert.ok(moves(k), k);
  for (const k of ['', null, 'sb-abc-auth-token', 'breakaway-remembered-ble-v1', 'spokemon-remembered-csc-v1', 'spokebound-lights-device', 'wb-uid', 'breakaway-ride-recovery-v409']) assert.ok(!moves(k), String(k));
});
test('only known databases are accepted from a file', () => {
  assert.ok(shapeOf('breakaway-local-rides-v1-0b1c2d3e-0000-4000-8000-0123456789ab'));
  for (const n of ['other', 'breakaway-local-rides-v1-x', 'constructor', undefined]) assert.equal(shapeOf(n), null);
});
const zip = text => new Response(new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'))).blob();
const head = '{"spokebound":"progress","version":1}\n';
test('a wrong, cut short or tampered file is refused', async () => {
  assert.equal((await checkFile(await zip(head + '{"k":"raid-me","v":"{}"}\n{"end":true,"keys":1,"records":0}\n'))).version, 1);
  const whole = await zip(head + '{"k":"raid-me","v":"{}"}\n{"end":true,"keys":1,"records":0}\n');
  for (const bad of [new Blob(['hello']), await zip('{"a":1}\n'), await zip(head), whole.slice(0, whole.size - 12), await zip(head + '{"end":true,"keys":2,"records":0}\n'),
    await zip(head + '{"k":"sb-x","v":"t"}\n{"end":true,"keys":1,"records":0}\n'), await zip(head + '{"db":"other","r":{}}\n{"end":true,"keys":0,"records":1}\n'),
    await zip('{"spokebound":"progress","version":2}\n{"end":true,"keys":0,"records":0}\n')])
    await assert.rejects(checkFile(bad), Problem);
});
