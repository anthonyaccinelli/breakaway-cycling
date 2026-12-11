import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadQuestModule } from './quest-loader.mjs';

const combat = await loadQuestModule('combat.js');
const { STAGGER, tickStagger, isStaggered, staggerToughness, advanceBattle, advanceBossBattle, makeBattle } =
  combat;
const { dueTip } = await loadQuestModule('tips.js');
const { TIPS, MANUAL } = await loadQuestModule('guide-text.js');
const close = (a, b, eps = 1e-6) => assert(Math.abs(a - b) <= eps, a + ' ≉ ' + b);

test('the bar only drains over FTP, faster the further over: 120% empties it in 10 s, 150% in 4 s', () => {
  const small = { monsterId: 'bat' };
  assert.equal(staggerToughness(small), 1);
  const a = { monsterId: 'bat' };
  tickStagger(a, 1.0, 30);
  assert.equal(a.stagger.bar, 100, 'at FTP nothing happens');
  tickStagger(a, 1.2, 5);
  close(a.stagger.bar, 50);
  assert.equal(tickStagger(a, 1.2, 5), 'stagger');
  assert(isStaggered(a));
  const b = { monsterId: 'bat' };
  assert.equal(tickStagger(b, 1.5, 3.9), null);
  assert.equal(tickStagger(b, 1.5, 0.2), 'stagger');
});

test('easing off refills it after 3 s; a stagger lasts 8 s and each one after needs 50% more', () => {
  const e = { monsterId: 'bat' };
  tickStagger(e, 1.2, 5); // 50
  tickStagger(e, 0.8, 3); // still waiting
  close(e.stagger.bar, 50);
  tickStagger(e, 0.8, 2); // 2 s of refill
  close(e.stagger.bar, 60);
  tickStagger(e, 1.2, 6); // staggered
  assert(isStaggered(e));
  tickStagger(e, 2, 7.9);
  assert(isStaggered(e), 'the bar does not drain while staggered');
  tickStagger(e, 2, 0.2);
  assert(!isStaggered(e));
  assert.equal(e.stagger.count, 1);
  close(staggerToughness(e), STAGGER.growth);
});

test('large monsters have twice the bar and summit bosses four times', () => {
  assert.equal(staggerToughness({ monsterId: 'elk' }), STAGGER.large);
  assert.equal(staggerToughness({ monsterId: 'bat' }, 'summit'), STAGGER.summit);
});

test('a staggered enemy cannot attack and takes double damage; no effort, no stagger', () => {
  const foe = { kind: 'enemy', monsterId: 'bat', name: 'BAT', hp: 1000, max: 1000, dps: 5 };
  const plain = advanceBattle(foe, 100, 10, 1);
  assert.equal(plain.battle.stagger, undefined, 'callers that pass no effort (chapter bosses) never stagger');
  assert.equal(plain.hp, 95);
  const staggered = { ...foe, stagger: { bar: 100, left: 5, calm: 0, count: 1 } };
  const r = advanceBattle(staggered, 100, 10, 1, { effort: 0.8 });
  assert.equal(r.hp, 100, 'no attacks');
  assert.equal(r.battle.hp, 1000 - 20, 'double damage');
  const breaking = advanceBattle({ ...foe, stagger: { bar: 1, left: 0, calm: 0, count: 0 } }, 100, 10, 1, {
    effort: 1.2
  });
  assert.equal(breaking.stagger, 'stagger');
  // In a pack, only the enemy being fought staggers.
  const pack = combat.enemyGroup(['bat', 'bat'].map(id => makeBattle('enemy', { monsterId: id, level: 1 })));
  const p = advanceBattle(pack, 100, 1, 5, { effort: 1.2 });
  close(p.battle.enemies[0].stagger.bar, 50);
  assert.equal(p.battle.enemies[1].stagger, undefined);
});

test('summit bosses stagger (with their tougher bar); chapter bosses do not', () => {
  const summit = makeBattle('summit', { chapter: 1, monsterId: 'oni' });
  let out = { battle: summit, hp: 100 };
  for (let i = 0; i < 25; i++)
    out = advanceBossBattle(out.battle, out.hp, 1, 1, { watts: 375, cadence: 90, effort: 1.5, maxHP: 100 });
  assert(out.battle.stagger?.bar < 100 || isStaggered(out.battle), 'the summit boss bar moved');
  const game = readFileSync(new URL('../cycle-quest/game.js', import.meta.url), 'utf8');
  assert.match(
    game,
    /advanceBattle\(s\.battle, s\.hp, damage, dt, \{\s*effort: effortNow,\s*stagger: unlock\.stagger,\s*heavy: unlock\.heavy\s*\}\)/
  );
  assert.match(game, /if \(!b \|\| b\.kind === 'boss'\) return null;/);
});

test('a tip and a manual card explain stagger', () => {
  assert.equal(dueTip({ battle: 'enemy', staggered: true, sinceLast: 0 }, {}), 'stagger');
  assert(TIPS.stagger);
  assert(MANUAL.find(p => p.title === 'COMBAT').cards.some(c => c.title === 'STAGGER'));
});

const { HEAVY, hasHeavyHit, tickHeavy, isWindingUp } = combat;

test('only large random monsters wind up a heavy hit', () => {
  assert.equal(hasHeavyHit({ monsterId: 'elk' }), true);
  assert.equal(hasHeavyHit({ monsterId: 'bat' }), false);
  assert.equal(hasHeavyHit({ monsterId: 'elk' }, 'summit'), false);
  assert.equal(hasHeavyHit({ monsterId: 'elk' }, 'boss'), false);
});

test('the wind-up is telegraphed for 3 s; ignored, it lands for 20 s of damage', () => {
  const elk = { monsterId: 'elk', dps: 0.5 };
  let warned = null;
  for (let t = 0; t < 12 && !warned; t++) warned = tickHeavy(elk, 0.75, 1);
  assert.equal(warned.kind, 'warn');
  assert(isWindingUp(elk));
  assert.equal(tickHeavy(elk, 0.75, 1), null);
  assert.equal(tickHeavy(elk, 0.75, 1), null);
  const hit = tickHeavy(elk, 0.75, 1);
  assert.deepEqual(hit, { kind: 'hit', damage: 0.5 * HEAVY.hitSeconds });
  assert(!isWindingUp(elk));
  assert.equal(elk.heavy.next, HEAVY.every);
});

test('a 1-second surge over 110% FTP knocks it back and takes 40 off the stagger bar', () => {
  const elk = { monsterId: 'elk', dps: 0.5, heavy: { next: 0, warn: 3, push: 0 } };
  assert.equal(tickHeavy(elk, 1.05, 0.5), null, '105% is not enough');
  assert.equal(tickHeavy(elk, 1.15, 0.5), null);
  assert.deepEqual(tickHeavy(elk, 1.15, 0.5), { kind: 'broken' });
  assert.equal(elk.stagger.bar, 100 - HEAVY.staggerChunk);
  // With the bar already low, the knock-back staggers it outright.
  const low = { monsterId: 'elk', dps: 0.5, heavy: { next: 0, warn: 3, push: 0 }, stagger: { bar: 30 } };
  tickHeavy(low, 1.2, 0.5);
  assert.deepEqual(tickHeavy(low, 1.2, 0.5), { kind: 'broken', stagger: true });
  assert(isStaggered(low));
  // A staggered monster cannot wind up.
  const dazed = { monsterId: 'elk', heavy: { next: 5, warn: 2, push: 0 }, stagger: { bar: 100, left: 4 } };
  tickHeavy(dazed, 0.5, 1);
  assert(!isWindingUp(dazed));
  assert.equal(dazed.heavy.next, 5);
});

test('in battle the heavy hit lands on the rider and can end the fight', () => {
  const elk = {
    kind: 'enemy',
    monsterId: 'elk',
    name: 'ELK',
    hp: 5000,
    max: 5000,
    dps: 1,
    heavy: { next: 0, warn: 0.5, push: 0 }
  };
  const r = advanceBattle(elk, 100, 1, 1, { effort: 0.7 });
  assert.equal(r.heavy.kind, 'hit');
  assert(r.hp < 100 - HEAVY.hitSeconds + 1e-9);
  const lethal = advanceBattle({ ...elk, heavy: { next: 0, warn: 0.5, push: 0 } }, 10, 1, 1, { effort: 0.7 });
  assert.equal(lethal.outcome, 'loss');
  assert.equal(lethal.hp, 1);
  assert(TIPS.heavy);
  assert.equal(dueTip({ battle: 'enemy', heavy: true, sinceLast: 0 }, {}), 'heavy');
});
