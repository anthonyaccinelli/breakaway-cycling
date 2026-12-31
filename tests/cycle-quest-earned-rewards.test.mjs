import { chapterRoute as storyRoute } from '../cycle-quest/chapters.js';
import { generateRoute } from '../cycle-quest/routes.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';
import {
  battleRewards,
  validPendingReward,
  normalizePendingReward,
  sessionMetrics,
  roadsideFind,
  HEALING,
  WIN_HEAL_PERCENT,
  ROADSIDE_HEAL_PERCENT
} from '../cycle-quest/rewards.js';
import { loadQuestModule } from './quest-loader.mjs';
const inns = await loadQuestModule('inns.js');
const market = await loadQuestModule('market.js');
const endgame = await loadQuestModule('endgame.js');
const progression = await loadQuestModule('progression.js');
const redZone = await loadQuestModule('red-zone.js');
const game = await readFile(new URL('../cycle-quest/game.js', import.meta.url), 'utf8');
function fn(name) {
  const start = game.indexOf('function ' + name + '('),
    end = game.indexOf('\nfunction ', start + 1);
  assert(start >= 0 && end > start);
  return game.slice(start, end);
}
function fixture(state = {}) {
  const c = {
    encounterDelay: () => 200,
    fightSeconds: () => 75,
    CHAPTER_COUNT: 5,
    MINI_REMATCH_MILES: 2,
    queueStory() {},
    chapterScene: (chapter, at) => ({ id: chapter + '-' + at }),
    storyRoute,
    chapterRoute: storyRoute,
    generateRoute,
    HEALING,
    lastLiveDistance: 0,
    music: { endBattle() {} },
    externalSaveChanged: false,
    s: { xp: 0, hp: 50, chapter: 1, miles: 50, rideSeconds: 9000, rideMiles: 100, ...state },
    levelUps: { enqueue() {} },
    message: '',
    rewardChoice: null,
    parentSend() {},
    shareCard() {},
    noteDefeats: () => [],
    fell: null,
    fellStats: new Function(fn('fellStats').split('\nconst ')[0] + '\nreturn fellStats;')(),
    render() {},
    saved: null,
    save() {
      c.saved = JSON.parse(JSON.stringify(c.s));
    },
    fmt: Math.round,
    battleRewards,
    redZoneBonus: redZone.redZoneBonus,
    wakeMile: inns.wakeMile,
    innName: inns.innName,
    routeSeek: null,
    METERS_PER_MILE: 1609.344,
    performance: { now: () => 0 },
    sent: [],
    coinsForWin: market.coinsForWin,
    partBonus: market.partBonus,
    takeItem: market.takeItem,
    marketFor: market.marketFor,
    PARTY_HP_SHARE: { healer: 0.6, knight: 0.9 },
    currentParty: () => ({ healer: false, knight: false }),
    hud: { pop() {} },
    notice() {}
  };
  c.parentSend = m => c.sent.push(m);
  Object.assign(c, progression, endgame);
  // The party preview is off in these fights.
  Object.assign(c, {
    PARTY_PREVIEW: false,
    MATES: [],
    aliveMates: () => [],
    partyOn: () => false,
    partyMates: () => [],
    inParty: () => false,
    partyGuest: () => false,
    net: { role: null },
    partyBus() {}
  });
  // Battle effects are looks only; the extracted functions call them, so stub them out.
  Object.assign(c, { fxOn() {}, fxOnFoe() {}, fxEvery: () => false, festive: () => false });
  vm.createContext(c);
  vm.runInContext(
    [
      'level',
      'cost',
      'threshold',
      'maxHP',
      'partyMaxHP',
      'partyHP',
      'aliveParty',
      'healParty',
      'award',
      'sharedXp',
      'restoreRewardState',
      'liveSpire',
      'coinBoost',
      'lootDrop',
      'finish',
      'choose',
      'seekRoute'
    ]
      .map(fn)
      .join('\n'),
    c
  );
  return c;
}
test('a win pays XP, then heal or coins: one choice, paid once', () => {
  for (const count of [1, 2, 3]) {
    const c = fixture({
      hp: 40,
      battle: { kind: 'enemy', enemies: Array(count).fill({}), reward: 150 * count }
    });
    vm.runInContext('finish(true)', c);
    assert.equal(c.s.xp, 150 * count);
    assert.equal(c.s.reward, true);
    assert.equal(c.s.hp, 40, 'nothing is healed until the choice');
    assert.equal(c.saved.xp, 150 * count);
    const { stats, ...reward } = c.s.pendingReward;
    assert.deepEqual(reward, {
      count,
      xp: 150 * count,
      healPercent: 20,
      coins: market.coinsForWin(150 * count)
    });
    assert.deepEqual(
      { seconds: stats.seconds, enemies: stats.enemies, levelUp: stats.levelUp },
      { seconds: 75, enemies: count, levelUp: false }
    );
    assert(stats.xpTo > stats.xpFrom, 'the XP bar fills');
    vm.runInContext("choose('coins');choose('heal');finish(true)", c);
    assert.equal(c.s.reward, false);
    assert.equal(c.s.xp, 150 * count);
    assert.equal(c.s.coins, market.coinsForWin(150 * count));
    assert.equal(c.s.hp, 40, 'coins chosen: no heal, and no second pick');
  }
  const healer = fixture({ hp: 40, battle: { kind: 'enemy', enemies: [{}], reward: 150 } });
  vm.runInContext("finish(true);choose('heal')", healer);
  assert.equal(healer.s.hp, 40 + Math.round((healer.maxHP() * WIN_HEAL_PERCENT) / 100));
  assert.equal(healer.s.coins || 0, 0);
});
test('the win heal never overfills', () => {
  const c = fixture({ hp: 95, battle: { kind: 'enemy', enemies: [{}], reward: 150 } });
  vm.runInContext("finish(true);choose('heal')", c);
  assert.equal(c.s.hp, c.maxHP());
});
test('a loss gives no XP and leaves half HP', () => {
  const lost = fixture({ hp: 1, battle: { kind: 'enemy', enemies: [{}, {}, {}], reward: 450 } });
  vm.runInContext('finish(false);choose()', lost);
  assert.equal(lost.s.xp, 0);
  assert.equal(lost.s.hp, Math.round((lost.maxHP() * HEALING.lossHPPercent) / 100));
  assert.equal(lost.s.reward, false);
  assert.equal(JSON.stringify(lost.fell.rows), JSON.stringify([['YOU LIMP ON AT', HEALING.lossHPPercent + '% HP']]));
  const boss = fixture({ hp: 1, battle: { kind: 'boss', reward: 1000 }, boss: { name: 'guardian' } });
  vm.runInContext('finish(false)', boss);
  assert.equal(boss.s.bossLosses, 1);
  assert.match(boss.message, /Grind a few levels/);
});
test('boss and summit wins grant XP once and advance the chapter once', () => {
  for (const kind of ['boss', 'summit']) {
    const c = fixture({ battle: { kind, reward: 1000 }, boss: { name: 'guardian' } });
    vm.runInContext('finish(true);finish(true)', c);
    assert.equal(c.s.xp, 1000);
    assert.equal(c.s.chapter, kind === 'boss' ? 2 : 1);
    assert.equal(c.s.reward, true);
    vm.runInContext('choose()', c);
    assert.equal(c.s.reward, false);
    assert.equal(c.s.chapter, kind === 'boss' ? 2 : 1);
  }
});
test('a victory screen survives reload without a duplicate XP grant, coins and all', () => {
  const c = fixture({ battle: { kind: 'boss', reward: 450 }, boss: { name: 'guardian' } });
  vm.runInContext('finish(true)', c);
  const restored = fixture({ ...c.saved, pendingReward: normalizePendingReward(c.saved.pendingReward) });
  assert.deepEqual(restored.s.pendingReward.afterScenes, c.saved.pendingReward.afterScenes);
  assert.equal(restored.s.pendingReward.stats.seconds, 75);
  vm.runInContext('restoreRewardState();choose()', restored);
  assert.equal(restored.s.xp, 450);
  assert.equal(restored.s.reward, false);
  assert.deepEqual(
    normalizePendingReward({ count: 2, xp: 300, coins: 50, bonusCoins: 25, coinsPaid: true }),
    {
      count: 2,
      xp: 300,
      coins: 50,
      healPercent: 20
    }
  );
  const legacy = fixture({ reward: true });
  vm.runInContext('restoreRewardState();restoreRewardState()', legacy);
  assert.equal(legacy.s.reward, true);
  vm.runInContext('choose()', legacy);
  assert.equal(legacy.s.reward, false);
});
test('level gains fully heal including multiple levels; ordinary XP does not heal', () => {
  const c = fixture({ xp: 4990, hp: 5 });
  vm.runInContext('award(5)', c);
  assert.equal(c.s.hp, 5);
  vm.runInContext('award(12000)', c);
  assert.equal(c.s.hp, c.maxHP());
  assert(c.s.hp > 110);
});
test('session readouts use host session values instead of character lifetime totals', () => {
  const state = { rideSeconds: 99999, rideMiles: 1234, session: { startSeconds: 99000, startMiles: 1230 } };
  assert.deepEqual(sessionMetrics(state, { sessionSeconds: 120, sessionDistanceM: 1609.344 }), {
    seconds: 120,
    miles: 1
  });
  assert.deepEqual(sessionMetrics(state, {}), { seconds: 999, miles: 4 });
  assert.deepEqual(sessionMetrics({ rideSeconds: 99999, rideMiles: 1234 }, {}), { seconds: 0, miles: 0 });
  assert.equal(validPendingReward({ count: 3, xp: 450 }), true);
  assert.equal(validPendingReward({ count: 4, xp: 450 }), false);
  assert.equal(battleRewards({ kind: 'enemy', reward: 800 }).xp, 800);
});

test('earned XP cannot cross the save validator limit and make the next load fail', () => {
  const c = fixture({ xp: 999999990 });
  vm.runInContext('award(150)', c);
  assert.equal(c.s.xp, 1000000000);
  vm.runInContext('award(1)', c);
  assert.equal(c.s.xp, 1000000000);
});

test('mixed-level victory grants the summed 800 XP once and never scales by rider level', () => {
  for (const xp of [0, 24000, 100000]) {
    const c = fixture({
      xp,
      battle: { kind: 'enemy', enemies: [{ level: 1 }, { level: 6 }, { level: 10 }], reward: 800 }
    });
    vm.runInContext('finish(true);finish(true)', c);
    assert.equal(c.s.xp, xp + 800);
    const restored = fixture(c.saved);
    vm.runInContext('restoreRewardState();choose()', restored);
    assert.equal(restored.s.xp, xp + 800);
  }
});
test('the fifth chapter boss ends the chapters without dropping the route', () => {
  const route = storyRoute(5, generateRoute),
    c = fixture({
      mode: 'adventure',
      chapter: 5,
      miles: 100,
      route,
      routeMiles: 100,
      battle: { kind: 'boss', reward: 9825 }
    });
  vm.runInContext('finish(true)', c);
  assert.equal(c.s.chapter, 6);
  assert.equal(c.s.mode, 'training');
  assert.equal(c.s.route, route);
  assert.equal(c.s.routeMiles, 100);
  assert.equal(c.s.reward, true);
  assert.match(c.message, /ALL FIVE CHAPTERS CLEARED/);
  vm.runInContext('choose()', c);
  assert.equal(c.s.reward, false);
  assert.equal(c.s.chapter, 6);
});
test('roadside rests come every 4–8 miles and heal 25%', () => {
  const rider = {};
  let rolls = [0.5, 0.5, 0];
  const r = () => rolls.shift() ?? 0.5;
  assert.equal(roadsideFind(rider, 5.9, r), null);
  assert.equal(roadsideFind(rider, 0, r), null);
  const find = roadsideFind(rider, 0.2, r);
  assert.equal(find.healPercent, ROADSIDE_HEAL_PERCENT);
  assert.equal(ROADSIDE_HEAL_PERCENT, 25);
  assert(rider.roadsideRemaining >= 4 && rider.roadsideRemaining <= 8);
  const saved = JSON.parse(JSON.stringify(rider));
  assert.equal(roadsideFind(saved, 0.1), null);
});
test('roadside rolls only occur in the active pedaling exploration branch; the shop is gone', () => {
  const block = game.slice(
    game.indexOf('if (!s.battle && !s.reward && !fell && !levelUp && running) {'),
    game.indexOf('let remaining = dt;')
  );
  assert(block.includes('roadsideFind('));
  assert.equal(fn('finish').includes('roadsideFind'), false);
  assert.equal(game.includes('renderShop'), false);
  assert.equal(game.includes('bike-parts'), false);
});

test('a mini-boss win heals fully and keeps the chapter; a loss waits 2 miles on', () => {
  const won = fixture({
    chapter: 3,
    miles: 23,
    hp: 30,
    battle: { kind: 'boss', mini: true, name: 'GORRATH', reward: 900 }
  });
  vm.runInContext('finish(true)', won);
  assert.equal(won.s.chapter, 3, 'the chapter goes on');
  assert.equal(won.s.miles, 23);
  assert.equal(won.s.hp, won.maxHP(), 'a full heal');
  assert.equal(won.s.xp, 900);
  assert.deepEqual(JSON.parse(JSON.stringify(won.s.minis)), { 3: { beaten: true } });
  assert.deepEqual([...won.s.pendingReward.afterScenes], ['3-mini-after']);
  assert.equal(won.s.pendingReward.stats.healed, won.maxHP() - 30);
  const lost = fixture({
    chapter: 4,
    miles: 25,
    hp: 1,
    battle: { kind: 'boss', mini: true, name: 'SKARR', reward: 900 }
  });
  vm.runInContext('finish(false)', lost);
  assert.deepEqual(JSON.parse(JSON.stringify(lost.s.minis)), { 4: { next: 27 } });
  assert.equal(lost.s.bossLosses, undefined, 'a mini-boss loss is not a chapter boss loss');
  assert.match(lost.message, /SKARR waits 2 miles down the road/);
});

test('falling in Adventure wakes you at the last inn, rested, with the miles to ride again', () => {
  const c = fixture({
    mode: 'adventure',
    chapter: 1,
    miles: 24.6,
    routeMiles: 24.6,
    route: { storyChapter: 1 },
    inn: { chapter: 1, mile: 20 },
    battle: { kind: 'enemy', name: 'WOLF', monsterId: 'wolf', hp: 50, max: 100, dps: 2, reward: 100 }
  });
  const xp = c.s.xp;
  vm.runInContext('finish(false)', c);
  assert.equal(c.s.miles, 20);
  assert.equal(c.s.routeMiles, 20);
  assert.equal(c.s.hp, vm.runInContext('maxHP()', c));
  assert.equal(c.s.xp, xp, 'no XP from the lost fight');
  assert.equal(JSON.stringify(c.sent.at(-1)), JSON.stringify({ type: 'route-seek', miles: 20 }));
  assert.match(c.message, /SALTWIND HOUSE, 4\.6 miles back/);
  // The YOU FELL card says the same.
  assert.equal(JSON.stringify(c.fell.rows), JSON.stringify([['YOU WAKE AT', 'SALTWIND HOUSE'], ['MILES TO RIDE AGAIN', '4.6']]));
  assert.equal(c.fell.left, 50);
  // A chapter boss waits; a loss counts toward its tries.
  const boss = fixture({
    mode: 'adventure',
    chapter: 2,
    miles: 40,
    inn: { chapter: 2, mile: 39 },
    battle: {
      kind: 'boss',
      name: 'IRONHOOF',
      monsterId: 'ironhoof',
      hp: 50,
      max: 100,
      dps: 2,
      reward: 100
    }
  });
  vm.runInContext('finish(false)', boss);
  assert.equal(boss.s.miles, 39);
  assert.equal(boss.s.bossLosses, 1);
});

test('with the shared character loaded, Pedalborn levels the shared character at its own pace', async () => {
  const store = new Map();
  const ls = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: k => store.delete(k)
  };
  const box = { localStorage: ls, window: {}, Date, Math, JSON, console };
  box.globalThis = box;
  vm.createContext(box);
  vm.runInContext(await readFile(new URL('../cycle-quest/ride-character.js', import.meta.url), 'utf8'), box);
  const RC = box.RideCharacter || box.window.RideCharacter;
  assert(RC, 'shared character script loads');
  const c = fixture({ xp: 0, hp: 40 });
  c.globalThis = { RideCharacter: RC };
  vm.runInContext('globalThis = this.globalThis', c);
  // Level 1 costs 5,000 Pedalborn XP or 630 shared XP: a full Pedalborn level is a full shared level.
  vm.runInContext('award(5000)', c);
  assert.equal(Math.round(c.s.xp), 630);
  assert.equal(Math.round(RC.load().xp), 630, 'the XP lands on the shared character');
  assert.equal(c.level(), 2);
  assert.equal(c.level(), RC.levelInfo(RC.load().xp).rawLevel, 'one level in both');
  // A fight shows shared XP, but its coins still come from Pedalborn XP.
  c.s.battle = { kind: 'enemy', enemies: [{}], reward: 1500 };
  vm.runInContext('finish(true)', c);
  const { xp, coins } = c.s.pendingReward;
  assert.equal(xp, Math.round((1500 * RC.levelCost(2)) / c.levelCost(2)));
  assert.equal(coins, market.coinsForWin(1500));
  assert.equal(Math.round(RC.load().xp), Math.round(c.s.xp));
});

test('no shifters: under 60 rpm picks the left reward (heal), over 60 the right (coins) (owner, Dec 24)', async () => {
  const { rewardPick, cadencePicks } = await import('../cycle-quest/rewards.js');
  const { rewardButtons } = await loadQuestModule('ui-utils.js');
  const at = (cadence, more) => rewardPick({ shifters: false, cadence, power: 150, suggested: 'coins', ...more });
  assert.equal(at(59), 'heal');
  assert.equal(at(61), 'coins');
  assert.equal(at(59, { suggested: 'heal' }), 'heal');
  assert.equal(at(95, { suggested: 'heal' }), 'coins', 'cadence wins over the suggestion');
  assert.equal(at(60, { current: 'heal' }), 'heal', 'exactly 60 keeps the current pick');
  assert.equal(rewardPick({ shifters: false, cadence: 0, power: 0 }), 'heal', 'stopped is under 60');
  // Shifters connected: the old rules, whatever the cadence.
  assert.equal(rewardPick({ shifters: true, cadence: 50, power: 150, suggested: 'coins' }), 'coins');
  assert.equal(rewardPick({ shifters: true, cadence: 0, suggested: 'coins', stoppedMs: 2000 }), 'heal');
  // Power but no cadence sensor: cadence can't pick, so the suggestion stands.
  assert.equal(cadencePicks({ shifters: false, cadence: 0, power: 200 }), false);
  assert.equal(rewardPick({ shifters: false, cadence: 0, power: 200, suggested: 'coins' }), 'coins');
  const html = rewardButtons({ healPercent: 20, coins: 50 }, true, 'heal', true);
  assert.ok(html.indexOf('UNDER 60 RPM') < html.indexOf('OVER 60 RPM') && html.indexOf('HEAL') < html.indexOf('COINS'));
  assert.doesNotMatch(rewardButtons({ healPercent: 20, coins: 50 }, true, 'heal'), /RPM/);
  const main = await readFile(new URL('../src/main.ts', import.meta.url), 'utf8');
  assert.match(main, /shifters:clickReadyForRide\(\)/);
});
