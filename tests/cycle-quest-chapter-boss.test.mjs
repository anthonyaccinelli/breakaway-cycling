import test from 'node:test';
import assert from 'node:assert/strict';
import { loadQuestModule } from './quest-loader.mjs';

const combat = await loadQuestModule('combat.js');

test('chapter bosses have a fixed level: the rider level never changes the boss', () => {
  const fixed = combat.chapterLevels(1).boss;
  assert.equal(combat.chapterBossLevel(1), fixed);
  assert.equal(combat.chapterBossLevel(1, 40), fixed, 'out-leveling makes the boss easier to survive');
  const written = combat.makeBattle('boss', { chapter: 1 });
  assert.equal(written.level, fixed);
  assert.equal(combat.BALANCE.bossRetryLevels, undefined, 'losing does not lower the boss either');
});

test('grinding levels pays off: the boss hits the same, the rider has more HP', async () => {
  const { baseMaxHP } = await loadQuestModule('progression.js');
  const boss = combat.makeBattle('boss', { chapter: 3 });
  const L = boss.level;
  assert(baseMaxHP(L + 5) / baseMaxHP(L) > 1.3, 'five extra levels: over 30% more HP');
  assert.equal(combat.makeBattle('boss', { chapter: 3 }).dps, boss.dps);
});
