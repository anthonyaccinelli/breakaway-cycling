import test from 'node:test';
import assert from 'node:assert/strict';
import { dueTip, tipText, TIP_TIMING } from '../cycle-quest/tips.js';
import { TIPS, MANUAL } from '../cycle-quest/guide-text.js';

const fight = (over = {}) => ({
  battle: 'enemy',
  tone: '',
  effort: 0.8,
  stamina: 100,
  hpShare: 1,
  reward: false,
  sinceLast: Infinity,
  ...over
});

test('the first fight teaches watts, then crits, stamina and HP as they happen', () => {
  assert.equal(dueTip(fight()), 'watts');
  const seen = { watts: true };
  assert.equal(dueTip(fight(), seen), null);
  assert.equal(dueTip(fight({ effort: 1.1 }), seen), 'crit');
  assert.equal(dueTip(fight({ stamina: 40 }), seen), 'stamina');
  assert.equal(dueTip(fight({ hpShare: 0.8 }), seen), 'hp');
});

test('whenever-tips wait for the gap after the last tip; urgent ones do not', () => {
  assert.equal(dueTip(fight({ effort: 1.2, sinceLast: 3 }), { watts: true }), null);
  assert.equal(dueTip(fight({ effort: 1.2, sinceLast: TIP_TIMING.gap }), { watts: true }), 'crit');
  assert.equal(
    dueTip({ ...fight(), battle: 'summit', tone: 'brace', sinceLast: 1 }, { phases: true }),
    'brace'
  );
});

test('summit bosses explain phases first, then each phase as it arrives', () => {
  const summit = over => fight({ battle: 'summit', ...over });
  assert.equal(dueTip(summit({ tone: 'attack' })), 'phases');
  const seen = { phases: true };
  for (const tone of ['windup', 'brace', 'counter']) assert.equal(dueTip(summit({ tone }), seen), tone);
  assert.equal(dueTip(fight({ battle: 'enemy', tone: 'brace' }), { watts: true }), null);
});

test('chapter bosses explain their trick, then enrage; their counter cues are not summit counters', () => {
  const boss = over => fight({ battle: 'boss', ...over });
  assert.equal(dueTip(boss({ tone: 'attack' })), 'chapterboss');
  const seen = { chapterboss: true, watts: true };
  assert.equal(dueTip(boss({ tone: 'counter' }), seen), null);
  assert.equal(dueTip(boss({ tone: 'enrage' }), seen), 'enrage');
});

test('the reward tip shows on the first reward screen only', () => {
  assert.equal(dueTip({ reward: true, battle: '' }), 'reward');
  assert.equal(dueTip({ reward: true, battle: '' }, { reward: true }), null);
  assert.equal(dueTip({ reward: false, battle: '' }), null);
});

test('every tip id dueTip can return has words, and tip markup is escaped first', () => {
  for (const id of [
    'watts',
    'crit',
    'stamina',
    'hp',
    'reward',
    'phases',
    'chapterboss',
    'windup',
    'brace',
    'counter',
    'enrage'
  ]) {
    assert.ok(TIPS[id]?.title && TIPS[id].lines.length, id);
  }
  const esc = t => t.replace(/</g, '&lt;');
  assert.equal(
    tipText('<x> *hi* _yo_', esc),
    '&lt;x> <b class="cq-tip-cyan">hi</b> <b class="cq-tip-yellow">yo</b>'
  );
});

test('the manual has a title, lede and cards on every page', () => {
  assert.ok(MANUAL.length >= 8);
  for (const page of MANUAL) {
    assert.ok(page.title && page.lede && page.cards.length, page.title);
    for (const card of page.cards) assert.ok(card.title && card.text, page.title + ' / ' + card.title);
  }
});
