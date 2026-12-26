// The Classic markup in index.html must never show before main.ts picks a screen (owner, Dec 26).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
test('the page stays hidden, from its own head, until a screen is chosen', () => {
  const head = html.slice(0, html.indexOf('<body'));
  assert.match(head, /body:not\(\[data-breakaway-screen\]\)\{visibility:hidden!important/);
  assert.ok(head.indexOf('<style>') < head.indexOf('rel="stylesheet"'), 'before any stylesheet that could be slow');
  assert.doesNotMatch(html, /<body[^>]*data-breakaway-screen/);
});
