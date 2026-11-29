import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadQuestModule } from './quest-loader.mjs';
const slots = await loadQuestModule('save-slots.js');
const memory = (init = {}) => {
  const m = new Map(Object.entries(init));
  return {
    getItem: k => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: k => m.delete(k),
    dump: () => Object.fromEntries(m)
  };
};
const char = (name, chapter = 2, miles = 10) =>
  JSON.stringify({ hero: { name, look: 'female' }, chapter, miles, xp: 1000 });
const summarize = c => ({ name: c.hero?.name, chapter: c.chapter });

test('the existing character becomes Slot 1 on first run, with a backup', () => {
  const st = memory({ [slots.CHARACTER_KEY]: char('ASHA') });
  assert.equal(slots.migrateToSlots(st, 5), 1);
  const list = slots.listSlots(st, summarize);
  assert.deepEqual(
    list.map(s => [s.id, s.occupied, s.active, s.name]),
    [
      [1, true, true, 'ASHA'],
      [2, false, false, undefined],
      [3, false, false, undefined]
    ]
  );
  assert.equal(st.getItem('cycle-quest-slot-1-backup-v1'), char('ASHA'));
  assert.equal(st.getItem(slots.CHARACTER_KEY), char('ASHA'), 'the live save is not touched');
});

test('a new game in an empty slot starts fresh; the old game stays in its slot', () => {
  const st = memory({ [slots.CHARACTER_KEY]: char('ASHA'), [slots.CLOUD_KEY]: '{"code":"a"}' });
  slots.migrateToSlots(st);
  slots.newGame(st, 2, { rider: { name: 'Anthony', look: 'male' } });
  assert.equal(st.getItem(slots.CHARACTER_KEY), null);
  assert.equal(st.getItem(slots.CLOUD_KEY), null, 'each slot has its own cloud code');
  assert.equal(slots.activeSlot(st), 2);
  assert.deepEqual(slots.takeNewRider(st), { name: 'Anthony', look: 'male' });
  assert.equal(slots.takeNewRider(st), null, 'used once');
  assert.equal(JSON.parse(st.getItem(slots.slotKey(1))).character, char('ASHA'));
});

test('a full slot is never overwritten without confirming, and is backed up when it is', () => {
  const st = memory({ [slots.CHARACTER_KEY]: char('ASHA') });
  slots.migrateToSlots(st);
  assert.throws(() => slots.newGame(st, 1), /already has a game/);
  assert.equal(st.getItem(slots.CHARACTER_KEY), char('ASHA'));
  slots.newGame(st, 1, { overwrite: true });
  assert.equal(st.getItem('cycle-quest-slot-1-backup-v1'), char('ASHA'));
  assert.equal(slots.listSlots(st, summarize)[0].occupied, false);
});

test('loading swaps the live save and cloud code; empty slots cannot load; rides block changes', () => {
  const st = memory({ [slots.CHARACTER_KEY]: char('ASHA'), [slots.CLOUD_KEY]: 'cloud-a' });
  slots.migrateToSlots(st);
  slots.newGame(st, 2);
  st.setItem(slots.CHARACTER_KEY, char('ANTHONY', 4, 31));
  st.setItem(slots.CLOUD_KEY, 'cloud-b');
  slots.loadGame(st, 1);
  assert.equal(st.getItem(slots.CHARACTER_KEY), char('ASHA'));
  assert.equal(st.getItem(slots.CLOUD_KEY), 'cloud-a');
  assert.equal(
    JSON.parse(st.getItem(slots.slotKey(2))).character,
    char('ANTHONY', 4, 31),
    'slot 2 was saved first'
  );
  assert.throws(() => slots.loadGame(st, 3), /empty/);
  assert.throws(() => slots.loadGame(st, 2, { riding: true }), /Finish or pause your ride/);
  assert.throws(() => slots.newGame(st, 3, { riding: true }), /Finish or pause your ride/);
});

test('rider names are cleaned up and looks are male or female', () => {
  const st = memory({
    [slots.NEW_RIDER_KEY]: JSON.stringify({ name: '  <b>Asha</b> the Bold!!  ', look: 'x' })
  });
  assert.deepEqual(slots.takeNewRider(st), { name: 'bAshab the Bol', look: 'male' });
});

test('the game uses the slots, the title screen, and keeps the demo away from real saves', () => {
  const game = fs.readFileSync(new URL('../cycle-quest/game.js', import.meta.url), 'utf8');
  const demo = fs.readFileSync(new URL('../scripts/build-quest-demo.mjs', import.meta.url), 'utf8');
  assert.match(game, /migrateToSlots\(localStorage\);\n\} catch \{\}\nload\(\);/);
  assert.match(game, /mountTitleScreen\(\{/);
  assert(demo.includes("['  skip: false,','  skip: true,']"));
});
