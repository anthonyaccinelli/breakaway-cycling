import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadQuestModule } from './quest-loader.mjs';
import { chapterMiles, CHAPTER_COUNT } from '../cycle-quest/chapters.js';
const { summitLevel, chapterLevels, chapterBossLevel } = await loadQuestModule('combat.js');

test('an Adventure summit boss fits its part of the chapter, not the chapter boss at the end', () => {
  assert.equal(summitLevel(1, 6), 2);
  for (let chapter = 1; chapter <= CHAPTER_COUNT; chapter++) {
    let last = 0;
    for (const share of [0, 0.3, 0.6, 0.95]) {
      const miles = chapterMiles(chapter) * share,
        level = summitLevel(chapter, miles),
        { min, max } = chapterLevels(chapter, miles);
      assert.ok(level >= min && level <= max && level >= last && level <= chapterBossLevel(chapter));
      last = level;
    }
    assert.equal(summitLevel(chapter, null), chapterBossLevel(chapter));
  }
  assert.match(readFileSync('cycle-quest/game.js', 'utf8'), /level: summitLevel\(contentChapter, contentMiles\)/);
});
