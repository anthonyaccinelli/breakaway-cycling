import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

test('pages use the fonts on our own site, so a blocked or slow Google Fonts cannot break a layout', () => {
  for (const page of ['index.html', 'cycle-quest/index.html', 'public/test-ride/index.html', 'src/main.ts']) {
    const text = readFileSync(page, 'utf8');
    assert.doesNotMatch(text, /fonts\.(googleapis|gstatic)\.com/, page);
    assert.match(text, /\/fonts\/fonts\.css/, page);
  }
  const css = readFileSync('public/fonts/fonts.css', 'utf8');
  const files = [...css.matchAll(/url\(['"]?([^)'"]+)/g)].map(m => m[1]);
  assert.ok(files.length > 4);
  for (const file of files) assert.ok(existsSync('public/fonts/' + file), file);
  for (const name of ['VT323', 'Jersey 10', 'Silkscreen', 'Host Grotesk', 'Instrument Sans']) assert.ok(css.includes(name), name);
});
