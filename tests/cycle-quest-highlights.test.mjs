import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { QUEST_ASSETS } from '../cycle-quest/assets.js';

const read = name => readFile(new URL('../cycle-quest/' + name, import.meta.url), 'utf8');

test('ride highlights: real screenshots at big moments, shown with the ride summary', async () => {
  const game = await read('game.js'),
    shots = await read('highlights.js');
  assert.equal(QUEST_ASSETS['highlights.js'], 'text/javascript; charset=utf-8');
  // Shots come from the ride display itself (html2canvas), at full HD, as PNG.
  assert.match(game, /getElement: \(\) => hud\.element/);
  assert.match(shots, /WIDTH = 1920/);
  assert.match(shots, /toBlob\(resolve, 'image\/png'\)/);
  // Each big moment has a trigger.
  for (const kind of ['summit', 'boss', 'battle', 'brace', 'victory', 'levelup', 'story', 'road'])
    assert.match(game, new RegExp("highlights\\.moment\\(\\s*'" + kind + "'"), kind);
  // The gallery follows the summary image (never part of it) and can download every shot.
  assert.match(game, /clone\?\.querySelector\('\.cq-highlights'\)\?\.remove\(\)/);
  assert.match(game, /showRideHighlights\(body, q\.id\)/);
  assert.match(shots, /DOWNLOAD ALL/);
});
