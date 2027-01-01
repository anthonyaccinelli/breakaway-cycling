// Combat rules: enemy stats, chapter difficulty, rider damage and battle resolution.
// Random encounters are "ride until they die"; summit and chapter bosses fight in phases
// (see BOSS_FIGHT). Damage is your watts; riding above FTP lands critical hits. Enemy HP is
// set for your FTP when a fight starts, so every rider's fights last the same at the same
// effort. Every tuning number lives in BALANCE (see scripts/simulate-balance.mjs).
import { MONSTERS, maxGroup, monsterArt, monsterSize } from '/api/cycle-quest?asset=monsters.js';
import {
  CHAPTER_COUNT,
  chapterInfo,
  chapterMiniBoss,
  chapterRoster,
  chapterMiles,
  milesBeforeChapter
} from '/api/cycle-quest?asset=chapters.js';
import { withBossMechanic } from '/api/cycle-quest?asset=boss-mechanics.js';

export { MONSTERS };
export const COMBAT_VERSION = 3;
export const MAX_ENEMY_LEVEL = 1000;

export const BALANCE = Object.freeze({
  // Enemy HP is written for a 250 W FTP rider and scaled to the rider's FTP (see enemyHPScale).
  referenceWatts: 250,
  // Enemy HP does not grow with level: your damage is your watts, which never grow either.
  // Enemy attack grows at the same rate as rider HP, so levels decide survival: being over-
  // leveled (grinding) means you take the same hits with more HP.
  enemyHPBase: 8400,
  enemyAttackBase: 0.4,
  enemyAttackGrowth: 1.06,
  // Fixed difficulty per chapter: a chapter's base enemy level follows the Adventure miles
  // ridden before it (about 1 level per 10 miles, the pace a typical rider levels up at
  // ~17 mph with 1.5 XP a second), and enemies climb more levels through the chapter.
  levelsPerMile: 0.105,
  levelSpread: 2,
  // Random encounters: twice as many fights at half the HP each, so riding feels busier
  // without more time spent in battle. Bosses below keep their full HP.
  enemy: { hp: 0.5, attack: 1, xp: 1 },
  boss: { hp: 22, attack: 0.26, xp: 3 },
  // Chapter bosses have a fixed level: the chapter's top enemy level plus this. A rider who
  // plays straight through arrives at about the boss's level (a real fight); grinding pays off.
  bossAboveChapter: 0,
  summit: { hp: 10.5, attack: 0.35, xp: 2 },
  xp: { base: 98, perLevel: 15 },
  // Packs: each enemy in a pair has 80% HP, in a pack of three 70%, so a 3-pack lasts about
  // twice a single fight rather than three times.
  packHP: [1, 0.8, 0.7],
  // Every win heals this share of max HP.
  winHealPercent: 20,
  // Random encounters: the gap between fights, and how soon the first one comes in a ride
  // (seconds of riding, min and max).
  encounterGap: [75, 120],
  firstEncounter: [60, 90],
  // Scaled Freeroam: enemies come in at the rider's level minus 0 to this many levels.
  scaledLevelsBelow: 2,
  // Summit bosses can be escaped by not pedaling for this long.
  summitEscapeSeconds: 15,
  // Random encounters wait while the road descends more steeply than this (percent grade).
  steepestEncounterDescent: -3
});

// Riders coasting down a steep descent cannot fight, so random encounters wait for the road
// to level out. Summit and chapter bosses keep their fixed places on the route.
export function encounterAllowedOnGrade(gradePercent) {
  const grade = Number(gradePercent);
  return !Number.isFinite(grade) || grade >= BALANCE.steepestEncounterDescent;
}

const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const roll = random => clamp(Number(random()) || 0, 0, 1 - Number.EPSILON);
const pick = (list, random) => list[Math.floor(roll(random) * list.length)];
const ownLevel = value => clamp(Math.floor(Number(value) || 1), 1, MAX_ENEMY_LEVEL);
const cents = value => Math.round(value * 100) / 100;
const species = new Map(MONSTERS.map(m => [m.id, m]));
const clampChapter = chapter => clamp(Math.floor(Number(chapter) || 1), 1, CHAPTER_COUNT);

// ---- Rider damage ---------------------------------------------------------------

// Effort is watts as a share of FTP (crits come from riding above FTP).
export function effortShare(watts, ftp) {
  const w = Math.max(0, Number(watts) || 0);
  const f = Math.max(1, Number(ftp) || 0);
  return w / f;
}

// Above FTP every 1% extra effort adds 1% damage: 110% FTP is a +10% crit, 200% is +100%.
export function critBonus(effort) {
  return Math.max(0, effort - 1);
}

// Your damage is your watts, plus the crit bonus above FTP (once crits are unlocked:
// techs.js, level 3).
export function riderDamagePerSecond(watts, ftp, { crit = true } = {}) {
  const w = Math.max(0, Number(watts) || 0);
  return w * (1 + (crit ? critBonus(effortShare(w, ftp)) : 0));
}

// Enemy HP is written for a 250 W FTP; this scales it to the rider's FTP.
export function enemyHPScale(ftp) {
  const f = Number(ftp);
  return Number.isFinite(f) && f > 0 ? Math.max(0.2, f / BALANCE.referenceWatts) : 1;
}

// ---- Chapter difficulty -----------------------------------------------------------

export function chapterBaseLevel(chapter) {
  return 1 + Math.round(BALANCE.levelsPerMile * milesBeforeChapter(clampChapter(chapter)));
}

// Content levels only. Rider level, FTP and watts are never inputs (FTP only scales enemy HP).
// Pass miles = null for Freeroam, which uses the chapter's whole range.
export function chapterLevels(chapter = 1, miles = 0) {
  const k = clampChapter(chapter);
  const base = chapterBaseLevel(k);
  // Levels a typical rider gains across this chapter (3 in the 30-mile Chapter 1, 6 by Chapter 5).
  const rise = Math.max(1, Math.round(BALANCE.levelsPerMile * chapterMiles(k)));
  const top = base + rise + BALANCE.levelSpread;
  if (miles === null) return { min: base, max: top, boss: top };
  const quarter = clamp(Math.floor(((Number(miles) || 0) / chapterMiles(k)) * 4), 0, 3);
  const min = base + Math.round((rise * quarter) / 3);
  return { min, max: min + BALANCE.levelSpread, boss: top };
}

// The chapter boss's level: fixed per chapter, like every classic RPG boss. Riders who are
// stuck can grind levels in Freeroam (more HP and stamina) and come back.
export function chapterBossLevel(chapter) {
  return chapterLevels(chapter).boss + BALANCE.bossAboveChapter;
}

// A mid-chapter mini-boss meets the rider at the level they should have reached by then.
export function miniBossLevel(chapter) {
  const levels = chapterLevels(chapter, chapterMiles(clampChapter(chapter)) / 2);
  return levels.max;
}

// A summit boss meets the rider where the climb is: mid-range for that part of the chapter. (At the
// chapter boss's level, Chapter 1's first summit beat every Level 2 rider, even on a perfect brace.)
export function summitLevel(chapter, miles) {
  const { min, max, boss } = chapterLevels(chapter, miles);
  return miles === null ? boss : Math.round((min + max) / 2); // Freeroam in a chosen chapter keeps its fixed level
}

// Seconds of riding until the next random encounter: ~every 3 minutes, sooner at ride start.
export function encounterDelay(first = false, random = Math.random) {
  const [low, high] = first ? BALANCE.firstEncounter : BALANCE.encounterGap;
  return low + roll(random) * (high - low);
}

// Scaled Freeroam: an enemy level near the rider's own, so quick rides always fit.
export function scaledEncounterLevel(riderLevel, random = Math.random) {
  const top = ownLevel(riderLevel);
  return Math.max(1, top - Math.floor(roll(random) * (BALANCE.scaledLevelsBelow + 1)));
}

export function encounterLevel(chapter, miles, random = Math.random) {
  const { min, max } = chapterLevels(chapter, miles);
  return min + Math.floor(roll(random) * (max - min + 1));
}

export const enemyXP = level => BALANCE.xp.base + BALANCE.xp.perLevel * (ownLevel(level) - 1);

export function chapterMonsters(chapter) {
  return chapterRoster(chapter).map(id => species.get(id));
}

// Shuffled bag: every roster monster appears once before any repeats, never twice in a row.
export function nextChapterEncounter(chapter, previousState, random = Math.random) {
  const state = previousState?.chapter === chapter ? previousState : null;
  const ids = chapterRoster(chapter);
  const valid = new Set(ids);
  let bag = Array.isArray(state?.bag)
    ? state.bag.filter((id, i, a) => valid.has(id) && a.indexOf(id) === i)
    : [];
  const last = valid.has(state?.last) ? state.last : null;
  if (!bag.length) {
    bag = [...ids];
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(roll(random) * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    if (bag.length > 1 && bag[0] === last) [bag[0], bag[1]] = [bag[1], bag[0]];
  }
  const monsterId = bag.shift();
  return { monsterId, state: { chapter, bag, last: monsterId } };
}

// Draws the monsters for one random encounter from the chapter bag. Big monsters cap the
// group: every member must allow the group's size (maxGroup in monsters.js), so a giant
// comes alone and a bear brings at most one friend. A monster that cannot join goes back to
// the front of the bag and starts the next encounter instead.
export function chapterEncounterGroup(chapter, previousState, count, random = Math.random) {
  let state = previousState;
  const ids = [];
  let limit = Math.max(1, Math.min(3, Math.floor(count) || 1));
  while (ids.length < limit) {
    const pick = nextChapterEncounter(chapter, state, random);
    if (ids.length && maxGroup(pick.monsterId) < ids.length + 1) {
      state = { ...pick.state, bag: [pick.monsterId, ...pick.state.bag], last: ids.at(-1) };
      break;
    }
    state = pick.state;
    ids.push(pick.monsterId);
    limit = Math.min(limit, maxGroup(pick.monsterId));
  }
  return { monsterIds: ids, state };
}

// Summit bosses appear at the top of categorized climbs. Since Dec 2026 they are built from the
// chapter's own monsters (makeSummitBattle) in one of two forms:
//   horde: a swarm of one small or medium monster (8 small, 5 medium) sharing the boss's HP;
//   alpha: one monster drawn at twice its size in boss colours (rarer).
// SUMMIT_BOSSES is the older list of individual summit bosses, kept so saved fights still load.
export const SUMMIT = Object.freeze({ alphaChance: 0.3, hordeSmall: 8, hordeMedium: 5 });
// Boss colours for alphas, picked per monster so the same alpha always looks the same.
export const ALPHA_COLORS = Object.freeze([
  { colorize: { hue: 355, sat: 0.5, light: -0.05 } }, // crimson
  { colorize: { hue: 45, sat: 0.7 } }, // gold
  { shift: { sat: 0.3, light: -0.22 } }, // shadow
  { shift: { sat: 0.15, light: 0.14 } } // pale
]);
export const SUMMIT_BOSSES = Object.freeze([
  'lifted-dually',
  'oni',
  'silver-dragon-wyrmling',
  'kraken',
  'ancient-green-dragon',
  'young-bronze-dragon',
  'doppelganger',
  'behir',
  'remorhaz',
  'roc',
  'storm-giant',
  'wyvern'
]);

// ---- Battles ---------------------------------------------------------------------

// Single definition of HP, attack and XP for every species/level pair. `ftp` sets enemy HP
// for this rider (enemyHPScale), once, when the fight starts.
export function makeBattle(
  kind,
  { chapter = 1, level, monsterId, records, form, ftp, mini = false, random = Math.random } = {}
) {
  if (!['enemy', 'boss', 'summit'].includes(kind)) throw Error('Unknown battle kind');
  const levels = chapterLevels(chapter, null);
  let monster, L, scale;
  const miniBoss = kind === 'boss' && mini ? chapterMiniBoss(chapter) : null;
  if (kind === 'boss') {
    L =
      level === undefined ? (miniBoss ? miniBossLevel(chapter) : chapterBossLevel(chapter)) : ownLevel(level);
    monster =
      species.get(monsterId) || species.get(miniBoss ? miniBoss.id : chapterInfo(clampChapter(chapter)).boss);
    scale = BALANCE.boss;
  } else if (kind === 'summit') {
    // Scaled Freeroam passes the rider's level; everywhere else a summit boss uses the
    // chapter boss level (the Adventure passes summitLevel).
    L = level === undefined ? levels.boss : ownLevel(level);
    if (!SUMMIT_BOSSES.includes(monsterId))
      return makeSummitBattle(chapter, L, { random, form, monsterId, ftp });
    monster = species.get(monsterId);
    scale = BALANCE.summit;
  } else {
    L = ownLevel(level ?? chapterLevels(chapter).min);
    monster = species.get(monsterId) || pick(chapterMonsters(chapter), random);
    scale = BALANCE.enemy;
  }
  monster ||= { id: 'lifted-dually', name: 'Lifted Dually', baseHP: 9000, baseAttack: 0.2 };
  const healthFactor = monster.baseHP / 9000;
  const attackFactor = monster.baseAttack / 0.2;
  const hp = Math.round(BALANCE.enemyHPBase * healthFactor * scale.hp * enemyHPScale(ftp));
  const dps = cents(
    BALANCE.enemyAttackBase * attackFactor * BALANCE.enemyAttackGrowth ** (L - 1) * scale.attack
  );
  const battle = {
    combatVersion: COMBAT_VERSION,
    kind,
    monsterId: monster.id,
    // Chapter bosses are characters in the story: SIR CALLUM, not ANIMATED ARMOR.
    name:
      miniBoss?.name ||
      (kind === 'boss' && chapterInfo(clampChapter(chapter))?.bossName) ||
      monster.name.toUpperCase(),
    level: L,
    hp,
    max: hp,
    dps,
    reward: Math.round(enemyXP(L) * scale.xp)
  };
  // Chapter bosses each fight with their own win mechanic (boss-mechanics.js).
  if (miniBoss) battle.mini = true;
  return kind === 'boss'
    ? withBossMechanic(battle, clampChapter(chapter), { records, rule: miniBoss?.rule, mini: !!miniBoss })
    : battle;
}

// A summit boss from the chapter's monsters: a horde or an alpha (see SUMMIT). Its strength is
// the standard summit boss's at level L, whatever the monster.
export function makeSummitBattle(chapter, L, { random = Math.random, form, monsterId, ftp } = {}) {
  const ids = chapterRoster(clampChapter(chapter)),
    has = id => !!monsterArt(id);
  const prefer = list => (list.some(has) ? list.filter(has) : list);
  // Alphas: doubled, they must fit the boss space (160 × 112).
  const alphas = ids.filter(id => {
    const [w, h] = monsterSize(id);
    return w * 2 <= 160 && h * 2 <= 112;
  });
  const hordes = ids.filter(id => maxGroup(id) >= 3);
  const alpha =
    form === 'alpha' ||
    (form !== 'horde' && alphas.length && (!hordes.length || roll(random) < SUMMIT.alphaChance));
  const pool = prefer(alpha ? alphas : hordes);
  const id = pool.includes(monsterId) ? monsterId : pick(pool.length ? pool : ids, random);
  const monster = species.get(id) || { id, name: id, baseHP: 9000, baseAttack: 0.2 };
  const scale = BALANCE.summit;
  const hp = Math.round(BALANCE.enemyHPBase * scale.hp * enemyHPScale(ftp));
  const dps = cents(BALANCE.enemyAttackBase * BALANCE.enemyAttackGrowth ** (L - 1) * scale.attack);
  const reward = Math.round(enemyXP(L) * scale.xp),
    NAME = monster.name.toUpperCase();
  const base = {
    combatVersion: COMBAT_VERSION,
    kind: 'summit',
    monsterId: id,
    level: L,
    hp,
    max: hp,
    dps,
    reward
  };
  if (alpha) {
    const colors = ALPHA_COLORS[[...id].reduce((n, c) => n + c.charCodeAt(0), 0) % ALPHA_COLORS.length];
    return { ...base, form: 'alpha', name: 'ALPHA ' + NAME, alpha: { scale: 2, ...colors } };
  }
  const [w, h] = monsterSize(id),
    small = w <= 32 && h <= 32,
    n = small ? SUMMIT.hordeSmall : SUMMIT.hordeMedium,
    each = hp / n;
  return {
    ...base,
    form: 'horde',
    name: NAME + (small ? ' SWARM' : ' PACK'),
    // One at a time takes your damage and hits back with the boss's full strength.
    enemies: Array.from({ length: n }, () => ({
      id,
      name: NAME,
      level: L,
      hp: each,
      max: each,
      dps,
      reward: reward / n
    }))
  };
}

export function enemyGroup(battles) {
  if (!Array.isArray(battles) || battles.length < 1 || battles.length > 3)
    throw Error('An encounter needs one to three enemies');
  const packHP = BALANCE.packHP[battles.length - 1];
  const enemies = battles.map(b => ({
    id: b.monsterId,
    name: b.name,
    level: b.level,
    hp: b.hp * packHP,
    max: b.max * packHP,
    dps: b.dps,
    reward: b.reward
  }));
  return {
    ...battles[0],
    name: enemies.length === 1 ? enemies[0].name : enemies.length + ' ENEMIES',
    enemies,
    hp: enemies.reduce((n, e) => n + e.hp, 0),
    max: enemies.reduce((n, e) => n + e.max, 0),
    // Only the enemy you are fighting attacks; the rest wait their turn.
    dps: enemies.find(e => e.hp > 0)?.dps || 0,
    reward: enemies.reduce((n, e) => n + e.reward, 0)
  };
}

// Resolve kills within the tick. Groups fight one enemy at a time: the first living enemy
// takes your damage and is the only one attacking; the rest wait their turn.
// Reaching 1 HP is a loss.
// ---- Stagger ----------------------------------------------------------------------
// Every random enemy and summit boss has a stagger bar (100 = full). It only drops while the
// rider is over FTP, faster the further over: 50 points a second per 100% of FTP above
// threshold, so 120% FTP empties it in 10 s and 150% in 4 s. After 3 s back at or under FTP it
// refills at 5 a second, so it takes a real surge, not scattered spikes. At 0 the enemy is
// STAGGERED for 8 s: it cannot attack and takes double damage. Then the bar refills, and each
// later stagger in the fight needs 50% more. Large monsters have twice the bar, summit bosses
// four times. Chapter bosses keep their own mechanics and never stagger this way.
export const STAGGER = Object.freeze({
  drainPerEffort: 50,
  refillDelay: 3,
  refillPerSecond: 5,
  seconds: 8,
  damage: 2,
  growth: 1.5,
  large: 2,
  summit: 4
});
export function staggerToughness(target, kind = 'enemy') {
  const [w, h] = monsterSize(target.monsterId || target.id);
  const size = kind === 'summit' ? STAGGER.summit : Math.max(w, h) > 48 ? STAGGER.large : 1;
  return size * STAGGER.growth ** (target.stagger?.count || 0);
}
export const isStaggered = target => (target?.stagger?.left || 0) > 0;
// Advance one target's bar by dt at this effort (watts ÷ FTP). Returns 'stagger' when it breaks.
export function tickStagger(target, effort, dt, kind = 'enemy') {
  const st = { bar: 100, left: 0, calm: 0, count: 0, ...target.stagger };
  let event = null;
  if (st.left > 0) st.left = Math.max(0, st.left - dt);
  else if (effort > 1) {
    st.calm = 0;
    st.bar -= (STAGGER.drainPerEffort * (effort - 1) * dt) / staggerToughness(target, kind);
    if (st.bar <= 1e-6) {
      st.bar = 100;
      st.left = STAGGER.seconds;
      st.count++;
      event = 'stagger';
    }
  } else {
    st.calm += dt;
    if (st.calm > STAGGER.refillDelay) st.bar = Math.min(100, st.bar + STAGGER.refillPerSecond * dt);
  }
  target.stagger = st;
  return event;
}

// ---- Heavy hit (large monsters only) ---------------------------------------------------
// Large random enemies (over 48 px) wind up one heavy hit 6–12 s into a fight, then every 20 s.
// The wind-up is telegraphed for 3 s: ride over 110% FTP for 1 s of it and the monster is
// KNOCKED BACK (the hit is cancelled and its stagger bar loses 40). Otherwise the hit lands for
// 20 seconds' worth of its damage at once. A staggered monster cannot wind up. Small and medium
// monsters, summit bosses and chapter bosses never do this.
export const HEAVY = Object.freeze({
  first: [6, 12],
  every: 20,
  warn: 3,
  breakEffort: 1.1,
  breakSeconds: 1,
  hitSeconds: 20,
  staggerChunk: 40
});
export function hasHeavyHit(target, kind = 'enemy') {
  if (kind !== 'enemy') return false;
  const [w, h] = monsterSize(target.monsterId || target.id);
  return Math.max(w, h) > 48;
}
// Advance one large monster's wind-up. Returns 'warn', 'broken' or 'hit' (with the hit's HP).
export function tickHeavy(target, effort, dt) {
  const hv = { next: null, warn: 0, push: 0, ...target.heavy };
  if (hv.next === null) hv.next = (HEAVY.first[0] + HEAVY.first[1]) / 2;
  let event = null;
  if (isStaggered(target)) {
    hv.warn = 0; // staggering cancels a wind-up, and the clock waits
  } else if (hv.warn > 0) {
    if (effort >= HEAVY.breakEffort) hv.push += dt;
    hv.warn = Math.max(0, hv.warn - dt);
    if (hv.push >= HEAVY.breakSeconds) {
      hv.warn = 0;
      hv.next = HEAVY.every;
      const st = { bar: 100, left: 0, calm: 0, count: 0, ...target.stagger };
      st.bar -= HEAVY.staggerChunk;
      target.stagger = st;
      event = { kind: 'broken' };
      if (st.bar <= 1e-6) {
        st.bar = 100;
        st.left = STAGGER.seconds;
        st.count++;
        event.stagger = true;
      }
    } else if (hv.warn <= 0) {
      hv.next = HEAVY.every;
      event = { kind: 'hit', damage: (target.dps || 0) * HEAVY.hitSeconds };
    }
  } else {
    hv.next -= dt;
    if (hv.next <= 0) {
      hv.warn = HEAVY.warn;
      hv.push = 0;
      event = { kind: 'warn' };
    }
  }
  target.heavy = hv;
  return event;
}
export const isWindingUp = target => (target?.heavy?.warn || 0) > 0;

// `effort` (watts ÷ FTP) drives the stagger bar of the enemy being fought; leave it out (as
// chapter bosses do) and nothing staggers. `stagger` and `heavy` switch those mechanics off
// until the rider's level unlocks them (techs.js).
export function advanceBattle(
  battle,
  playerHP,
  damagePerSecond,
  dt,
  { effort = null, stagger = true, heavy = true } = {}
) {
  const b = { ...battle, enemies: battle.enemies?.map(e => ({ ...e })) };
  let hp = Math.max(1, playerHP),
    remaining = Math.max(0, dt),
    killed = 0,
    outcome = null;
  const outgoing = Math.max(0, Number(damagePerSecond) || 0),
    group = Array.isArray(b.enemies),
    targets = group ? b.enemies : [b];
  let staggerEvent = null,
    heavyEvent = null;
  if (Number.isFinite(effort)) {
    const current = targets.find(e => e.hp > 1e-7);
    if (current) {
      const kind = group ? 'enemy' : b.kind;
      if (stagger) staggerEvent = tickStagger(current, effort, remaining, kind);
      if (heavy && hasHeavyHit(current, kind)) {
        heavyEvent = tickHeavy(current, effort, remaining);
        if (heavyEvent?.stagger) staggerEvent = 'stagger';
        // The heavy hit lands before this slice's ordinary trading; it can end the fight.
        if (heavyEvent?.kind === 'hit') {
          heavyEvent.damage = Math.min(heavyEvent.damage, Math.max(0, hp - 1));
          hp -= heavyEvent.damage;
          if (hp <= 1) {
            if (!group) b.dps = current.dps;
            return { battle: b, hp, killed: 0, outcome: 'loss', stagger: staggerEvent, heavy: heavyEvent };
          }
        }
      }
    }
  }
  while (remaining > 1e-9) {
    const target = targets.find(e => e.hp > 1e-7);
    if (!target) {
      outcome = hp <= 1 ? 'loss' : 'win';
      break;
    }
    // A staggered enemy cannot attack and takes double damage.
    const staggered = isStaggered(target);
    const incoming = staggered ? 0 : group ? target.dps : b.dps,
      out = staggered ? outgoing * STAGGER.damage : outgoing;
    const death = incoming > 0 ? (hp - 1) / incoming : Infinity,
      kill = out > 0 ? target.hp / out : Infinity,
      elapsed = Math.min(remaining, death, kill);
    if (out > 0) target.hp = Math.max(0, target.hp - out * elapsed);
    hp = Math.max(1, hp - incoming * elapsed);
    remaining -= elapsed;
    if (kill <= elapsed + 1e-9) {
      target.hp = 0;
      if (group) killed++;
    }
    if (death <= elapsed + 1e-9) {
      outcome = 'loss';
      break;
    }
    if (targets.every(e => e.hp <= 1e-7)) {
      outcome = 'win';
      break;
    }
    if (elapsed <= 1e-9) break;
  }
  if (group) {
    b.hp = targets.reduce((n, e) => n + e.hp, 0);
    b.dps = targets.find(e => e.hp > 1e-7)?.dps || 0;
  }
  return { battle: b, hp, killed, outcome, stagger: staggerEvent, heavy: heavyEvent };
}

// ---- Boss fights -----------------------------------------------------------------
// Summit and chapter bosses fight in minutes-long phases, so riders ease in and out of
// efforts the way a coached workout would, never a snap from 400 W to 140 W:
//   ATTACK (2.5 min)  ride however you like; the last 15 s are a WIND-UP warning.
//   BRACE  (45–75 s)  hold at or under 75% FTP (the stamina refill zone). The first 5 s are
//                     grace for trainer and power-smoothing lag. The boss stops its steady
//                     attack and lands one big hit at the end; bracing blocks up to 75% of it
//                     and heals a little. The rider deals no damage while bracing.
//   COUNTER (40 s)    double damage if the brace was at least half held; the staggered boss
//                     hits at half strength.
// A summit boss repeats the cycle. A chapter boss gets three braces, each shorter and with a
// bigger hit, then ENRAGES: no more braces and a harder steady attack until someone falls.
// Trainer resistance is never changed by any phase.
export const BOSS_FIGHT = Object.freeze({
  windupSeconds: 15,
  braceEffort: 0.75,
  braceGraceSeconds: 5,
  bigHitSeconds: 120,
  braceBlock: 0.75,
  braceHealPercent: 5,
  counterMultiplier: 2,
  counterNeedsBrace: 0.5,
  counterBossAttack: 0.5,
  summit: { attack: 150, brace: [60], counter: 40, rounds: Infinity, bigHitGrowth: 0 },
  boss: { attack: 150, brace: [75, 60, 45], counter: 40, rounds: 3, bigHitGrowth: 0.25, enrageAttack: 1.5 }
});
const BOSS_PHASES = ['attack', 'brace', 'counter', 'enrage'];

function bossPlan(kind) {
  return kind === 'boss' ? BOSS_FIGHT.boss : BOSS_FIGHT.summit;
}
function braceSeconds(kind, round) {
  const list = bossPlan(kind).brace;
  return list[Math.min(round, list.length - 1)];
}
function phaseLength(b) {
  const plan = bossPlan(b.kind);
  if (b.phase === 'attack') return plan.attack;
  if (b.phase === 'brace') return braceSeconds(b.kind, b.round);
  if (b.phase === 'counter') return plan.counter;
  return Infinity; // enrage
}
// The size of the big hit that ends the current (or next) brace.
export function bigHit(b) {
  const plan = bossPlan(b.kind);
  return b.dps * BOSS_FIGHT.bigHitSeconds * (1 + plan.bigHitGrowth * (b.round || 0));
}

// What the screen needs: phase, seconds left, whether this is the wind-up warning, and how
// well the brace is going. Old saves (no phase, or phases from the 40-second loop) start ATTACK.
export function bossPhase(battle) {
  const b = normalizeBoss(battle);
  const left = Math.max(0, phaseLength(b) - b.phaseTime);
  const scoring = Math.max(1, braceSeconds(b.kind, b.round) - BOSS_FIGHT.braceGraceSeconds);
  return {
    phase: b.phase,
    secondsLeft: left,
    windup: b.phase === 'attack' && left <= BOSS_FIGHT.windupSeconds,
    grace: b.phase === 'brace' && b.phaseTime < BOSS_FIGHT.braceGraceSeconds,
    braceShare: Math.min(1, (b.bracedSeconds || 0) / scoring),
    counterLanded: b.phase === 'counter' && (b.lastBrace || 0) >= BOSS_FIGHT.counterNeedsBrace,
    round: b.round,
    braceEffort: BOSS_FIGHT.braceEffort,
    bigHit: bigHit(b)
  };
}

function normalizeBoss(battle) {
  const b = { ...battle };
  if (!BOSS_PHASES.includes(b.phase) || (b.phase === 'enrage' && b.kind !== 'boss')) {
    b.phase = 'attack';
    b.phaseTime = 0;
  }
  b.phaseTime = Math.max(0, Number(b.phaseTime) || 0);
  b.round = Math.max(0, Math.floor(Number(b.round) || 0));
  b.bracedSeconds = Math.max(0, Number(b.bracedSeconds) || 0);
  return b;
}

// Advance a boss fight. `effort` is watts ÷ FTP; `maxHP` lets a good brace heal.
// A summit boss is optional: stop pedaling for BALANCE.summitEscapeSeconds to ride away.
// The escape countdown pauses during a brace, so coasting through a brace never flees.
export function advanceBossBattle(
  battle,
  playerHP,
  damagePerSecond,
  dt,
  { watts = 0, cadence = 0, effort = 0, maxHP = 0, stagger = true } = {}
) {
  let b = normalizeBoss(battle);
  let hp = Math.max(1, playerHP),
    remaining = Math.max(0, Number(dt) || 0),
    killed = 0,
    events = [];
  const stopped = watts < 10 && cadence <= 0;
  const baseDamage = Math.max(0, Number(damagePerSecond) || 0);
  const baseDPS = b.dps;
  while (remaining > 1e-9) {
    const plan = bossPlan(b.kind);
    const slice = Math.min(remaining, phaseLength(b) - b.phaseTime);
    // Summit escape (not while bracing).
    if (b.kind === 'summit' && b.phase !== 'brace') {
      const escapeLeft = Math.max(0, BALANCE.summitEscapeSeconds - (b.stopped || 0));
      if (stopped && slice >= escapeLeft) {
        const r = advanceBattle(phaseStats(b, baseDPS), hp, phaseDamage(b, baseDamage), escapeLeft, {
          effort: b.kind === 'summit' ? effort : null,
          stagger
        });
        b = { ...keepGroup(b, r.battle), stopped: BALANCE.summitEscapeSeconds };
        if (r.outcome) return { battle: b, hp: r.hp, killed: 0, outcome: r.outcome, events };
        return { battle: b, hp: r.hp, killed: 0, outcome: 'flee', events };
      }
      b.stopped = stopped ? (b.stopped || 0) + slice : 0;
    }
    if (
      b.phase === 'brace' &&
      b.phaseTime + slice > BOSS_FIGHT.braceGraceSeconds &&
      effort <= BOSS_FIGHT.braceEffort
    )
      b.bracedSeconds += Math.min(slice, b.phaseTime + slice - BOSS_FIGHT.braceGraceSeconds);
    const r = advanceBattle(phaseStats(b, baseDPS), hp, phaseDamage(b, baseDamage), slice, {
      effort: b.kind === 'summit' ? effort : null,
      stagger
    });
    if (r.stagger) events.push('stagger');
    b = keepGroup(b, r.battle);
    killed += r.killed || 0;
    hp = r.hp;
    if (r.outcome) return { battle: { ...b, dps: baseDPS }, hp, killed, outcome: r.outcome, events };
    b.phaseTime += slice;
    remaining -= slice;
    if (b.phaseTime < phaseLength(b) - 1e-9) continue;
    // Phase change.
    b.phaseTime = 0;
    if (b.phase === 'attack') {
      b.phase = 'brace';
      b.bracedSeconds = 0;
      events.push('brace');
    } else if (b.phase === 'brace') {
      const scoring = Math.max(1, braceSeconds(b.kind, b.round) - BOSS_FIGHT.braceGraceSeconds);
      const share = Math.min(1, b.bracedSeconds / scoring);
      const hit = bigHit({ ...b, dps: baseDPS }) * (1 - BOSS_FIGHT.braceBlock * share);
      hp = Math.max(1, hp - hit);
      if (maxHP > 0) hp = Math.min(maxHP, hp + (maxHP * BOSS_FIGHT.braceHealPercent * share) / 100);
      b.lastBrace = share;
      b.lastHit = Math.round(hit);
      b.phase = 'counter';
      events.push('hit');
      if (hp <= 1) return { battle: { ...b, dps: baseDPS }, hp: 1, killed, outcome: 'loss', events };
    } else if (b.phase === 'counter') {
      b.round++;
      b.phase = b.round >= plan.rounds ? 'enrage' : 'attack';
      events.push(b.phase);
    }
  }
  return { battle: { ...b, dps: baseDPS }, hp, killed, outcome: null, events };
}
// The boss's steady attack in each phase (it winds up instead of attacking while you brace).
function phaseStats(b, dps) {
  const plan = bossPlan(b.kind);
  const factor =
    b.phase === 'brace'
      ? 0
      : b.phase === 'counter'
        ? BOSS_FIGHT.counterBossAttack
        : b.phase === 'enrage'
          ? plan.enrageAttack
          : 1;
  return {
    ...b,
    dps: dps * factor,
    enemies: b.enemies?.map(e => ({ ...e, dps: e.dps * factor }))
  };
}
// After a step: a horde keeps its members' HP but not the phase-scaled attack.
function keepGroup(b, after) {
  if (!Array.isArray(b.enemies)) return { ...b, hp: after.hp, stagger: after.stagger };
  const enemies = after.enemies.map((e, i) => ({ ...e, dps: b.enemies[i].dps }));
  return { ...b, enemies, hp: enemies.reduce((n, e) => n + e.hp, 0) };
}
function phaseDamage(b, damage) {
  if (b.phase === 'brace') return 0;
  if (b.phase === 'counter' && (b.lastBrace || 0) >= BOSS_FIGHT.counterNeedsBrace)
    return damage * BOSS_FIGHT.counterMultiplier;
  return damage;
}
