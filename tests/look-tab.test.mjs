// Owner, Jan 1: the rider's look has its own tab on the character screen, and is no longer under Rider Settings.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('CUSTOMIZATION is a tab beside Buddy, and Rider Settings keeps only the numbers', () => {
  const t = read('src/home-character.ts');
  assert.match(t, /t\('buddy','BUDDY'\)\+t\('look','CUSTOMIZATION'\)\+t\('played','TIME PLAYED'\)/);
  assert.match(t, /mountRiderLook\(lookRoot\)/);
  assert.doesNotMatch(read('src/device-start.ts'), /mountRiderLook|ds-look/);
  assert.doesNotMatch(read('src/style.css'), /#deviceStart \.rl2|ds-look/);
});
test('taking the coins instead sits under the cards', () => {
  const t = read('src/home-loot.ts');
  assert.ok(t.indexOf("button('sell','Take '") > t.indexOf("button('pick',"));
});
