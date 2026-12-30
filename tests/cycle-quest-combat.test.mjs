import test from 'node:test';
import assert from 'node:assert/strict';
import { loadQuestModule } from './quest-loader.mjs';
const combat = await loadQuestModule('combat.js');
const {
  BALANCE,
  MONSTERS,
  makeBattle,
  enemyGroup,
  enemyXP,
  enemyHPScale,
  chapterBossLevel,
  chapterLevels,
  chapterBaseLevel,
  chapterMonsters,
  nextChapterEncounter,
  advanceBattle,
  advanceBossBattle,
  riderDamagePerSecond,
  effortShare,
  critBonus,
  SUMMIT_BOSSES
} = combat;
const { CHAPTERS, chapterRoster } = await loadQuestModule('chapters.js');
const { readCharacter } = await loadQuestModule('save-state.js');
const { BOSS_RULES } = await loadQuestModule('boss-mechanics.js');
const species = id => MONSTERS.find(m => m.id === id);
const close = (a, b, eps = 1e-9) => assert(Math.abs(a - b) <= eps, `${a} ≉ ${b}`);

test('damage is your watts, plus a critical-hit bonus of 1% per 1% above FTP', () => {
  close(riderDamagePerSecond(250, 250), 250);
  close(riderDamagePerSecond(0, 250), 0);
  close(riderDamagePerSecond(125, 250), 125);
  close(riderDamagePerSecond(275, 250), 275 * 1.1);
  close(riderDamagePerSecond(500, 250), 500 * 2);
  close(critBonus(1.0), 0);
  close(critBonus(1.01), 0.01, 1e-12);
  close(critBonus(2), 1);
});
test('riders with different FTPs win fights in the same time at the same effort', () => {
  for (const effort of [0.5, 0.75, 1, 1.1, 1.5]) {
    const times = [180, 250, 320].map(ftp => {
      const e = makeBattle('enemy', { monsterId: 'bat', level: 5, ftp });
      return e.hp / riderDamagePerSecond(ftp * effort, ftp);
    });
    for (const t of times) close(t, times[0], 0.02);
  }
  assert.equal(effortShare(300, 0), 300);
  close(enemyHPScale(250), 1);
  close(enemyHPScale(125), 0.5);
  close(enemyHPScale(undefined), 1);
});
test('enemy stats follow BALANCE: HP is flat across levels, attack and XP grow', () => {
  const m = species('bat'),
    one = makeBattle('enemy', { monsterId: 'bat', level: 1 }),
    ten = makeBattle('enemy', { monsterId: 'bat', level: 10 });
  assert.equal(one.hp, Math.round(((BALANCE.enemyHPBase * m.baseHP) / 9000) * BALANCE.enemy.hp));
  assert.equal(one.dps, Math.round(((BALANCE.enemyAttackBase * m.baseAttack) / 0.2) * 100) / 100);
  assert.equal(ten.hp, one.hp);
  assert.equal(one.reward, enemyXP(1));
  assert.equal(ten.reward, enemyXP(10));
  assert.equal(one.coins, undefined, 'there are no coins');
  assert(ten.dps > one.dps && ten.reward > one.reward);
});
test('a fight between equal levels takes the same time in every chapter', () => {
  const times = [1, 20, 45].map(L => {
    const e = makeBattle('enemy', { monsterId: 'bat', level: L, ftp: 250 });
    return e.hp / riderDamagePerSecond(187.5, 250);
  });
  for (const t of times) close(t, times[0], 1e-9);
});
test('chapter levels are fixed per chapter and rise through the chapter', () => {
  assert.deepEqual(chapterLevels(1, 0), { min: 1, max: 3, boss: 6 });
  assert.deepEqual(chapterLevels(1, 29.9), { min: 4, max: 6, boss: 6 });
  assert.deepEqual(chapterLevels(1, null), { min: 1, max: 6, boss: 6 });
  for (let c = 2; c <= 5; c++) {
    assert(chapterBaseLevel(c) > chapterBaseLevel(c - 1));
    assert.equal(chapterLevels(c, 0).min, chapterBaseLevel(c));
  }
  // Chapter 5 starts after 165 Adventure miles.
  assert.equal(chapterBaseLevel(5), 1 + Math.round(BALANCE.levelsPerMile * 165));
  // Chapter bosses never move: grinding levels is how a stuck rider gets through.
  assert.deepEqual(
    CHAPTERS.map(c => chapterBossLevel(c.chapter)),
    [6, 10, 15, 20, 26]
  );
});
test('rosters: 8 of its own per chapter (new or returning), 9 in chapter 3; 4 carry over from the last chapter for 12', () => {
  assert.equal(CHAPTERS.length, 5);
  const seenNew = new Set();
  for (const c of CHAPTERS) {
    const returning = c.returning || [];
    // Chapter 3 has a ninth since the snake moved there (owner, Dec 29).
    assert.equal(c.newMonsters.length + returning.length, c.chapter === 3 ? 9 : 8);
    for (const id of returning) assert(seenNew.has(id), id + ' must be introduced before it returns');
    for (const id of c.newMonsters) {
      assert(!seenNew.has(id), 'repeated new monster ' + id);
      seenNew.add(id);
      assert(species(id), id);
    }
    assert(species(c.boss), c.boss);
    assert.equal(chapterRoster(c.chapter).length, c.chapter === 1 ? 8 : c.chapter === 3 ? 13 : 12);
    if (c.chapter > 1) {
      assert.equal(c.carriedOver.length, 4);
      const before = CHAPTERS[c.chapter - 2],
        prev = [...before.newMonsters, ...(before.returning || [])];
      for (const id of c.carriedOver)
        assert(prev.includes(id), id + ' must come from chapter ' + (c.chapter - 1));
    }
    assert.deepEqual(
      chapterMonsters(c.chapter).map(m => m.id),
      chapterRoster(c.chapter)
    );
  }
});
test('encounters draw every roster monster once before repeating, never twice in a row', () => {
  let seed = 3;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const chapter of [1, 4]) {
    let state = null,
      last = null;
    const roster = chapterRoster(chapter);
    for (let round = 0; round < 5; round++) {
      const drawn = [];
      for (let i = 0; i < roster.length; i++) {
        const pick = nextChapterEncounter(chapter, state, random);
        state = pick.state;
        assert.notEqual(pick.monsterId, last);
        last = pick.monsterId;
        drawn.push(pick.monsterId);
      }
      assert.deepEqual([...drawn].sort(), [...roster].sort());
    }
  }
});
test('packs fight one enemy at a time, with less HP each, and pay the summed XP', () => {
  const parts = [1, 3, 5].map(level => makeBattle('enemy', { monsterId: 'bat', level }));
  const g = enemyGroup(parts);
  close(
    g.hp,
    parts.reduce((n, p) => n + p.hp * BALANCE.packHP[2], 0),
    1e-6
  );
  assert.deepEqual(BALANCE.packHP, [1, 0.8, 0.7]);
  close(enemyGroup(parts.slice(0, 2)).enemies[0].max, parts[0].max * 0.8, 1e-9);
  assert.equal(
    g.reward,
    parts.reduce((n, p) => n + p.reward, 0)
  );
  close(g.dps, parts[0].dps, 1e-9, 'only the enemy being fought attacks');
  const b = {
    kind: 'enemy',
    enemies: [0, 1, 2].map(i => ({ id: 'x' + i, name: 'X', level: 1, hp: 7500, max: 7500, dps: 0.2 })),
    hp: 22500,
    max: 22500,
    dps: 0.2
  };
  const result = advanceBattle(b, 100, 150, 150);
  assert.equal(result.outcome, 'win');
  assert.equal(result.killed, 3);
  close(result.hp, 70, 1e-8);
  let small = { battle: b, hp: 100 };
  for (let i = 0; i < 150; i++) small = advanceBattle(small.battle, small.hp, 150, 1);
  assert.equal(small.outcome, 'win');
  close(small.hp, result.hp, 1e-8);
});
test('chapter bosses are the chapter roster boss, fixed in level, and tougher than its enemies', () => {
  for (const c of CHAPTERS) {
    const boss = makeBattle('boss', { chapter: c.chapter }),
      same = makeBattle('enemy', { monsterId: c.boss, level: boss.level });
    assert.equal(boss.monsterId, c.boss);
    assert.equal(boss.level, chapterLevels(c.chapter).boss);
    // Each boss's HP is scaled for its win mechanic (boss-mechanics.js).
    const ratio = (BALANCE.boss.hp / BALANCE.enemy.hp) * BOSS_RULES.hp[c.bossRule];
    close(boss.hp / same.hp / ratio, 1, 0.001);
    assert.equal(boss.mech.chapter, c.chapter);
    assert.equal(boss.mech.rule, c.bossRule);
    assert.equal(boss.name, c.bossName, 'bosses go by their story names');
    assert.equal(boss.reward, Math.round(enemyXP(boss.level) * BALANCE.boss.xp));
  }
});
test('summit bosses: twelve identities at the chapter boss level with summit scaling', () => {
  assert.equal(SUMMIT_BOSSES.length, 12);
  for (const id of SUMMIT_BOSSES) {
    const s = makeBattle('summit', { chapter: 3, monsterId: id });
    assert.equal(s.monsterId, id);
    assert.equal(s.level, chapterLevels(3).boss);
    assert.equal(s.reward, enemyXP(s.level) * BALANCE.summit.xp);
  }
});
test('summit bosses can be escaped by not pedaling; chapter bosses cannot', () => {
  const summit = makeBattle('summit', { chapter: 1, monsterId: 'oni' });
  let out = { battle: summit, hp: 100 };
  for (let i = 0; i < 14; i++) out = advanceBossBattle(out.battle, out.hp, 0, 1, { watts: 0, cadence: 0 });
  assert.equal(out.outcome, null);
  out = advanceBossBattle(out.battle, out.hp, 100, 1, { watts: 200, cadence: 80 });
  assert.equal(out.battle.stopped, 0);
  for (let i = 0; i < 15; i++) out = advanceBossBattle(out.battle, out.hp, 0, 1, { watts: 0, cadence: 0 });
  assert.equal(out.outcome, 'flee');
  let boss = { battle: makeBattle('boss', { chapter: 1 }), hp: 100 };
  for (let i = 0; i < 30; i++) {
    boss = advanceBossBattle(boss.battle, boss.hp, 0, 1, { watts: 0, cadence: 0 });
    assert.notEqual(boss.outcome, 'flee');
    if (boss.outcome) break;
  }
});
test('older saves migrate battles, bosses and pending rewards into the current rules', () => {
  const fresh = {
    version: 1,
    xp: 24000,
    hp: 100,
    miles: 50,
    chapter: 1,
    mode: 'adventure',
    rideSeconds: 100,
    rideMiles: 2,
    nextEncounter: 0,
    reward: false,
    boss: null
  };
  const old = {
    ...fresh,
    battleCapPct: 125,
    chapterEncounter: { chapter: 1, bag: ['giant-rat', 'bat'], last: 'giant-rat' },
    battle: {
      combatVersion: 2,
      kind: 'enemy',
      name: 'GIANT RAT',
      monsterId: 'giant-rat',
      level: 6,
      hp: 500,
      max: 1000,
      dps: 0.25,
      reward: 150,
      enemies: [{ id: 'giant-rat', name: 'GIANT RAT', level: 6, hp: 500, max: 1000, dps: 0.25, reward: 150 }]
    }
  };
  const next = readCharacter(JSON.stringify(old));
  assert.equal(next.xp, old.xp);
  assert.equal(next.battle.monsterId, 'rat');
  assert.equal(next.battle.combatVersion, combat.COMBAT_VERSION);
  assert.equal(next.battle.hp, next.battle.max / 2);
  assert(next.battle.level >= 1 && next.battle.level <= chapterLevels(1, null).max);
  assert.equal(next.battleCapPct, undefined);
  assert.deepEqual(readCharacter(JSON.stringify(next)), next);
  const paid = readCharacter(
    JSON.stringify({ ...fresh, reward: true, pendingReward: { count: 2, xp: 300, hp: 50, coins: 50 } })
  );
  assert.deepEqual(paid.pendingReward, { count: 2, xp: 300, coins: 50, healPercent: 20 });
  const boss = readCharacter(
    JSON.stringify({
      ...fresh,
      boss: {
        combatVersion: 2,
        kind: 'boss',
        monsterId: 'tarrasque',
        name: 'TARRASQUE',
        level: 18,
        hp: 9999,
        max: 9999,
        dps: 1,
        reward: 1
      }
    })
  );
  assert.equal(boss.boss.monsterId, CHAPTERS[0].boss);
  assert.equal(boss.boss.level, chapterLevels(1).boss);
});
test('random encounters wait on descents steeper than -3% and resume when the road levels out', async () => {
  const { encounterAllowedOnGrade } = combat;
  for (const g of [8, 0, -1, -2.9, -3]) assert(encounterAllowedOnGrade(g), String(g));
  for (const g of [-3.1, -6, -12]) assert(!encounterAllowedOnGrade(g), String(g));
  assert(encounterAllowedOnGrade(undefined), 'unknown grade never blocks encounters');
  const { readFile } = await import('node:fs/promises');
  const game = await readFile(new URL('../cycle-quest/game.js', import.meta.url), 'utf8');
  assert.match(
    game,
    /s\.nextEncounter <= 0 &&\s*encounterAllowedOnGrade\(m\.grade\) &&\s*!storyScene &&[^)]*\)?[\s\S]{0,160}encounter\((?:'enemy'|nextEncounterKind\(\))\)/
  );
});

test('scaled Freeroam puts enemies at the rider level minus 0 to 2, never below 1', async () => {
  const { scaledEncounterLevel, makeBattle, BALANCE } = await loadQuestModule('combat.js');
  const seen = new Set();
  for (let i = 0; i < 200; i++) seen.add(scaledEncounterLevel(30, () => i / 200));
  assert.deepEqual(
    [...seen].sort((a, b) => a - b),
    [28, 29, 30]
  );
  assert.equal(BALANCE.scaledLevelsBelow, 2);
  for (let i = 0; i < 20; i++) assert(scaledEncounterLevel(1, () => i / 20) === 1);
  assert.equal(makeBattle('summit', { chapter: 1, level: 30 }).level, 30, 'scaled summit boss');
  assert.equal(
    makeBattle('summit', { chapter: 1 }).level,
    6,
    'chapter summit boss (top of the 30-mile Chapter 1 band)'
  );
});

test('saves accept the scaled Freeroam setting (0) and chapters 1–10', async () => {
  const { validCharacter } = await loadQuestModule('save-state.js');
  const fresh = {
    version: 1,
    xp: 0,
    hp: 100,
    miles: 2,
    chapter: 1,
    mode: 'training',
    rideSeconds: 0,
    rideMiles: 0,
    nextEncounter: 260,
    reward: false,
    boss: null,
    battle: null,
    workouts: []
  };
  for (const n of [0, 1, 10]) assert(validCharacter({ ...fresh, freeroamChapter: n }), String(n));
  for (const n of [-1, 11, 2.5]) assert(!validCharacter({ ...fresh, freeroamChapter: n }), String(n));
});

test('random encounters come every 75–120 s, and the first within 60–90 s of a ride', async () => {
  const { encounterDelay } = await loadQuestModule('combat.js');
  for (const r of [0, 0.5, 0.999]) {
    const gap = encounterDelay(false, () => r),
      first = encounterDelay(true, () => r);
    assert(gap >= 75 && gap <= 120, 'gap ' + gap);
    assert(first >= 60 && first <= 90, 'first ' + first);
  }
  const game = await (
    await import('node:fs/promises')
  ).readFile(new URL('../cycle-quest/game.js', import.meta.url), 'utf8');
  assert.match(game, /s\.nextEncounter = (?:liveSpire\(\) \? SPIRE\.gap : )?encounterDelay\(true\)/);
});

test('big monsters cap their encounter group: trios up to 64×48, pairs up to 96×64, else alone', async () => {
  const { maxGroup, MONSTERS } = await loadQuestModule('monsters.js');
  const { chapterEncounterGroup } = await loadQuestModule('combat.js');
  assert.equal(maxGroup('bat'), 3);
  assert.equal(maxGroup('brown-bear'), 2);
  assert.equal(maxGroup('hill-giant'), 2); // large monsters are 64 × 64 (Dec 2026 sizes)
  assert.equal(maxGroup('giant-shark'), 3); // trimmed to 64 × 32
  assert.equal(maxGroup('wolf'), 3); // medium: 48 × 48
  assert.equal(maxGroup('no-size-yet'), 3);
  const roster = new Set(Array.from({ length: 10 }, (_, i) => chapterRoster(i + 1)).flat());
  for (const m of MONSTERS.filter(m => m.size)) {
    const [w, h] = m.size,
      [maxW, maxH] = roster.has(m.id) ? [128, 96] : [160, 112];
    assert(w >= 24 && h >= 24 && w <= maxW && h <= maxH, m.id + ' size ' + m.size);
  }
  for (let chapter = 1; chapter <= 10; chapter++) {
    let state = null,
      seed = chapter * 97;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const seen = new Set();
    for (let i = 0; i < 200; i++) {
      const group = chapterEncounterGroup(chapter, state, 3, random);
      state = group.state;
      assert(group.monsterIds.length >= 1 && group.monsterIds.length <= 3);
      for (const id of group.monsterIds) {
        assert(maxGroup(id) >= group.monsterIds.length, id + ' in a group of ' + group.monsterIds.length);
        seen.add(id);
      }
    }
    const { chapterMonsters } = await loadQuestModule('combat.js');
    assert.equal(seen.size, chapterMonsters(chapter).length, 'every roster monster still appears');
  }
});

test('summit bosses come from the chapter: hordes of small/medium monsters or doubled alphas', async () => {
  const { makeSummitBattle, makeBattle, advanceBossBattle, SUMMIT } = await loadQuestModule('combat.js');
  const roster = new Set(chapterRoster(1));
  const crabs = makeSummitBattle(1, 6, { form: 'horde', monsterId: 'crab' });
  assert.equal(crabs.form, 'horde');
  assert.equal(crabs.name, 'CRABCAKES SWARM');
  assert.equal(crabs.enemies.length, SUMMIT.hordeSmall);
  assert(Math.abs(crabs.enemies.reduce((n, e) => n + e.hp, 0) - crabs.hp) < 1e-6);
  assert.equal(
    makeSummitBattle(1, 6, { form: 'horde', monsterId: 'wolf' }).enemies.length,
    SUMMIT.hordeMedium
  );
  const alpha = makeSummitBattle(1, 6, { form: 'alpha', monsterId: 'giant-shark' });
  assert.equal(alpha.name, 'ALPHA GIGANTOFIN');
  assert.equal(alpha.alpha.scale, 2);
  // Same strength as the standard summit boss; mixed forms from the chapter's own monsters.
  assert.equal(alpha.max, crabs.max);
  let seed = 3;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const forms = new Set();
  for (let i = 0; i < 200; i++) {
    const b = makeBattle('summit', { chapter: 1, random });
    assert(roster.has(b.monsterId), b.monsterId);
    forms.add(b.form);
  }
  assert.deepEqual([...forms].sort(), ['alpha', 'horde']);
  // A horde fights through the brace phases and loses members one at a time.
  const out = advanceBossBattle(crabs, 100, crabs.enemies[0].hp * 3, 1, {
    watts: 300,
    cadence: 90,
    effort: 1.2,
    maxHP: 100
  });
  assert.equal(out.battle.enemies.filter(e => e.hp > 0).length, SUMMIT.hordeSmall - 3);
  assert.equal(out.killed, 3);
  assert.equal(out.battle.enemies[7].dps, crabs.enemies[7].dps, 'members keep their attack');
});
