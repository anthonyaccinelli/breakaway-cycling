import test from 'node:test';
import assert from 'node:assert/strict';
import { loadQuestModule } from './quest-loader.mjs';
import { QUEST_ASSETS } from '../cycle-quest/assets.js';

const { LORE, bestiaryEntries, defeatedFoes, recordDefeats, bestiaryCount, validBestiary, defeatRank } =
  await loadQuestModule('bestiary.js');
const { CHAPTERS } = await loadQuestModule('chapters.js');
const { SUMMIT_BOSSES } = await loadQuestModule('combat.js');
const { spriteScale, CARD } = await loadQuestModule('ride-card.js');

test('the bestiary holds every chapter creature, mini-boss, chapter boss and summit boss, each with lore', () => {
  assert.equal(QUEST_ASSETS['bestiary.js'], 'text/javascript; charset=utf-8');
  assert.equal(QUEST_ASSETS['ride-card.js'], 'text/javascript; charset=utf-8');
  const entries = bestiaryEntries(),
    ids = entries.map(e => e.id);
  assert.equal(new Set(ids).size, ids.length, 'no duplicates');
  for (const c of CHAPTERS) {
    for (const id of c.newMonsters) assert(ids.includes(id), id);
    assert(ids.includes(c.boss), c.boss);
    if (c.miniBoss) assert(ids.includes(c.miniBoss.id), c.miniBoss.id);
  }
  for (const id of SUMMIT_BOSSES) assert(ids.includes(id), id);
  for (const e of entries) {
    assert(e.lore && e.lore.length <= 100, e.id + ' has a short lore line');
    assert(e.name, e.id + ' has a name');
  }
  // Bosses go by their story names.
  assert.equal(entries.find(e => e.id === 'draft-horse').name, 'Ironhoof');
  assert.equal(entries.find(e => e.id === 'ice-devil').kind, 'mini');
  assert.equal(bestiaryCount({}).total, entries.length);
});

test('defeats unlock cards once, count wins and keep the best watts', () => {
  const book = {};
  const wolves = {
    kind: 'enemy',
    enemies: [
      { id: 'wolf', hp: 0 },
      { id: 'wolf', hp: 0 },
      { id: 'raven', hp: 3 }
    ]
  };
  // A lost group fight still counts the ones that went down.
  assert.deepEqual(
    defeatedFoes(wolves, false).map(f => f.id),
    ['wolf', 'wolf']
  );
  assert.deepEqual(recordDefeats(book, defeatedFoes(wolves, false), { peak: 410, when: 5 }), ['wolf']);
  assert.deepEqual(book.wolf, { n: 2, peak: 410, first: 5 });
  assert.deepEqual(recordDefeats(book, defeatedFoes(wolves, true), { peak: 380, when: 9 }), ['raven']);
  assert.deepEqual(book.wolf, { n: 4, peak: 410, first: 5 });
  // A single foe counts only on a win; a mini-boss is tagged as one.
  const skarr = { kind: 'boss', mini: true, monsterId: 'ice-devil' };
  assert.deepEqual(defeatedFoes(skarr, false), []);
  assert.deepEqual(defeatedFoes(skarr, true), [{ id: 'ice-devil', kind: 'mini' }]);
  // Creatures outside the bestiary are ignored.
  assert.deepEqual(recordDefeats(book, [{ id: 'not-a-monster', kind: 'enemy' }]), []);
  assert(validBestiary(book));
  assert(!validBestiary({ wolf: { n: 0, peak: 1, first: 1 } }));
  assert(!validBestiary([]));
  assert.deepEqual(bestiaryCount(book).found, 2);
});

test('the ride card leads with the biggest win', () => {
  const boss = defeatRank({ id: 'draft-horse', kind: 'boss' }),
    mini = defeatRank({ id: 'ice-devil', kind: 'mini' }),
    summit = defeatRank({ id: 'roc', kind: 'summit' }),
    monster = defeatRank({ id: 'mammoth', kind: 'enemy' });
  assert(boss > mini && mini > summit && summit > monster);
  assert(defeatRank({ id: 'mammoth', kind: 'enemy' }) > defeatRank({ id: 'crab', kind: 'enemy' }));
  assert.deepEqual([CARD.width, CARD.height], [1080, 1350]);
  // Sprites scale by whole pixels only.
  assert.equal(spriteScale(64, 64, 580, 430), 6);
  assert.equal(spriteScale(32, 32, 580, 430), 13);
  assert.equal(spriteScale(0, 0, 580, 430), 0);
});
