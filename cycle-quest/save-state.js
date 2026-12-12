import { validWorkoutRun } from '/api/cycle-quest?asset=quest-workout.js';
import { COMBAT_VERSION, MAX_ENEMY_LEVEL } from '/api/cycle-quest?asset=combat.js';
import { migrateCombatSave } from '/api/cycle-quest?asset=combat-save.js';
import { validLedger } from '/api/cycle-quest?asset=workouts.js';
import { validPendingReward, normalizePendingReward } from '/api/cycle-quest?asset=rewards.js';
import { validRider } from '/api/cycle-quest?asset=rider-profile.js';
import { validStamina } from '/api/cycle-quest?asset=stamina.js';

import { MAX_XP } from '/api/cycle-quest?asset=progression.js';
export { MAX_XP };

const nonnegative = value => Number.isFinite(value) && value >= 0;
const label = value => typeof value === 'string' && value.length > 0 && value.length <= 160;
const optional = (value, check) => value === undefined || check(value);

export function validRoute(route) {
  if (!route) return true;
  if (typeof route !== 'object') return false;
  const points = route.points;
  return (
    typeof route.name === 'string' &&
    route.name.length <= 80 &&
    nonnegative(route.distance) &&
    route.distance > 0 &&
    nonnegative(route.gain) &&
    typeof route.hasElevation === 'boolean' &&
    Array.isArray(points) &&
    points.length >= 2 &&
    points.length <= 1000 &&
    points[0]?.d === 0 &&
    points.every(
      (point, index) =>
        point && nonnegative(point.d) && Number.isFinite(point.e) && (!index || point.d > points[index - 1].d)
    ) &&
    points.at(-1).d === route.distance &&
    (route.endless !== true ||
      (Number.isInteger(route.seed) &&
        ['flat', 'rolling', 'mountain', 'punchy'].includes(route.terrain) &&
        nonnegative(route.windowStart ?? 0)))
  );
}

function validBattle(battle, active = false) {
  if (!battle) return true;
  if (
    typeof battle !== 'object' ||
    !label(battle.name) ||
    !nonnegative(battle.hp) ||
    !nonnegative(battle.dps)
  )
    return false;
  if (!optional(battle.combatVersion, n => Number.isInteger(n) && n >= 1 && n <= COMBAT_VERSION))
    return false;
  if (!active && battle.combatVersion !== COMBAT_VERSION) return battle.hp > 0;
  if (!active && (battle.kind !== 'boss' || battle.hp <= 0)) return false;
  if (!optional(battle.level, n => Number.isInteger(n) && n >= 1)) return false;
  if (
    !['enemy', 'summit', 'boss'].includes(battle.kind) ||
    !nonnegative(battle.reward) ||
    !nonnegative(battle.max) ||
    battle.max <= 0 ||
    battle.hp > battle.max
  )
    return false;
  if (
    battle.combatVersion === COMBAT_VERSION &&
    (!Number.isInteger(battle.level) || battle.level < 1 || battle.level > MAX_ENEMY_LEVEL)
  )
    return false;
  if (!battle.enemies) return true;
  // Random encounters bring one to three enemies; a summit horde up to eight.
  const horde = battle.kind === 'summit' && battle.form === 'horde';
  return (
    (battle.kind === 'enemy' || horde) &&
    Array.isArray(battle.enemies) &&
    battle.enemies.length >= 1 &&
    battle.enemies.length <= (horde ? 8 : 3) &&
    battle.enemies.every(
      enemy =>
        enemy &&
        label(enemy.name) &&
        label(enemy.id) &&
        optional(enemy.level, n => Number.isInteger(n) && n >= 1) &&
        optional(enemy.dps, nonnegative) &&
        optional(enemy.reward, nonnegative) &&
        optional(enemy.coins, nonnegative) &&
        nonnegative(enemy.hp) &&
        nonnegative(enemy.max) &&
        enemy.max > 0 &&
        enemy.hp <= enemy.max
    ) &&
    (battle.combatVersion !== COMBAT_VERSION ||
      battle.enemies.every(
        enemy =>
          Number.isInteger(enemy.level) &&
          enemy.level >= 1 &&
          enemy.level <= MAX_ENEMY_LEVEL &&
          nonnegative(enemy.dps) &&
          nonnegative(enemy.reward)
      )) &&
    Math.abs(battle.enemies.reduce((sum, enemy) => sum + enemy.hp, 0) - battle.hp) < 1
  );
}

// The Bestiary (bestiary.js): { [id]: { n, peak, first } }.
function validBook(book) {
  return (
    !!book &&
    typeof book === 'object' &&
    !Array.isArray(book) &&
    Object.keys(book).length <= 500 &&
    Object.values(book).every(
      e =>
        e &&
        typeof e === 'object' &&
        Number.isInteger(e.n) &&
        e.n >= 1 &&
        nonnegative(e.peak) &&
        Number.isFinite(e.first)
    )
  );
}

const plainCounts = v =>
  !!v &&
  typeof v === 'object' &&
  !Array.isArray(v) &&
  Object.values(v).every(n => Number.isInteger(n) && n >= 0);

export function validCharacter(state) {
  return (
    !!state &&
    typeof state === 'object' &&
    state.version === 1 &&
    nonnegative(state.xp) &&
    state.xp <= MAX_XP &&
    nonnegative(state.hp) &&
    nonnegative(state.miles) &&
    state.miles <= 100 &&
    Number.isInteger(state.chapter) &&
    state.chapter >= 1 &&
    // Older saves carry a bike (parts and coins are gone now); it is kept but no longer used.
    optional(state.bike, v => typeof v === 'object') &&
    ['adventure', 'training', 'workout'].includes(state.mode) &&
    validWorkoutRun(state.workoutRun) &&
    nonnegative(state.rideSeconds) &&
    nonnegative(state.rideMiles) &&
    nonnegative(state.nextEncounter) &&
    typeof state.reward === 'boolean' &&
    optional(state.coins, n => Number.isSafeInteger(n) && n >= 0) &&
    optional(state.rider, validRider) &&
    optional(state.bestiary, validBook) &&
    optional(state.gear, v => !!v && typeof v === 'object' && !Array.isArray(v)) &&
    optional(
      state.items,
      v =>
        !!v &&
        typeof v === 'object' &&
        !Array.isArray(v) &&
        Object.values(v).every(n => Number.isSafeInteger(n) && n >= 0)
    ) &&
    optional(state.partyHP, v => !!v && typeof v === 'object' && Object.values(v).every(nonnegative)) &&
    optional(state.repelUntil, nonnegative) &&
    optional(state.rumors, v => !!v && typeof v === 'object' && !Array.isArray(v)) &&
    optional(
      state.inn,
      v => !!v && Number.isInteger(v.chapter) && v.chapter >= 1 && nonnegative(v.mile) && v.mile <= 100
    ) &&
    optional(state.stamina, validStamina) &&
    optional(
      state.summitsDone,
      v =>
        typeof v === 'object' &&
        typeof v.route === 'string' &&
        Array.isArray(v.ends) &&
        v.ends.length <= 12 &&
        v.ends.every(Number.isFinite)
    ) &&
    optional(state.tips, v => typeof v === 'object' && !Array.isArray(v)) &&
    // The explore screen's readout boxes (readouts.js); unknown names fall back to the defaults.
    optional(
      state.readouts,
      v => Array.isArray(v) && v.length <= 12 && v.every(id => typeof id === 'string')
    ) &&
    optional(state.bossLosses, n => Number.isInteger(n) && n >= 0 && n <= 1000) &&
    optional(state.freeroamChapter, n => Number.isInteger(n) && n >= 0 && n <= 10) &&
    // After the campaign (endgame.js, market.js).
    optional(state.freeroamTier, n => Number.isInteger(n) && n >= 0) &&
    optional(state.boardName, v => typeof v === 'string' && v.length <= 20) &&
    optional(state.shards, n => Number.isSafeInteger(n) && n >= 0) &&
    optional(state.endgame, v => !!v && typeof v === 'object' && Number.isInteger(v.tier) && v.tier >= 1) &&
    optional(state.spire, v => !!v && typeof v === 'object' && Number.isInteger(v.open) && v.open >= 1) &&
    optional(state.renown, plainCounts) &&
    optional(
      state.masterwork,
      v => !!v && typeof v === 'object' && !Array.isArray(v) && Object.values(v).every(plainCounts)
    ) &&
    optional(
      state.spireRun,
      v =>
        !!v &&
        typeof v === 'object' &&
        Number.isInteger(v.floor) &&
        v.floor >= 1 &&
        nonnegative(v.left) &&
        Number.isInteger(v.cleared) &&
        v.cleared >= 0
    ) &&
    (!state.pendingReward || (state.reward && validPendingReward(state.pendingReward))) &&
    optional(state.routeMiles, nonnegative) &&
    validRoute(state.route) &&
    validLedger(state.workouts) &&
    validBattle(state.boss) &&
    validBattle(state.battle, true) &&
    (!state.session ||
      (typeof state.session.id === 'string' &&
        ['startXP', 'startLevel', 'startMiles', 'monsters', 'bosses'].every(key =>
          nonnegative(state.session[key])
        ) &&
        // Rides before the attack stat was removed (Dec 2026) also stored startAttack.
        optional(state.session.startAttack, nonnegative) &&
        optional(state.session.startSeconds, nonnegative) &&
        optional(state.session.fresh, nonnegative) &&
        optional(state.session.startCoins, nonnegative) &&
        optional(state.session.best20, nonnegative))) &&
    !(state.battle && state.reward)
  );
}

// Retired features. Old saves drop these fields instead of failing validation.
const RETIRED_FIELDS = ['narrative', 'bossModeComplete', 'bossWarmupRemaining'];

// Older versions saved a slightly negative countdown on the frame an encounter
// started or was blocked. Repair that known case without accepting unrelated invalid fields.
export function readCharacter(text) {
  const state = JSON.parse(text);
  if (state && typeof state === 'object') {
    for (const field of RETIRED_FIELDS) delete state[field];
    if (state.mode === 'boss') state.mode = 'training'; // Boss Mode was removed.
    // A workout that no longer loads falls back to Freeroam rather than losing the character.
    if (state.workoutRun && !validWorkoutRun(state.workoutRun)) {
      delete state.workoutRun;
      if (state.mode === 'workout') state.mode = 'training';
    }
    if (state.mode === 'workout' && !state.workoutRun) state.mode = 'training';
    if (state.pendingReward) state.pendingReward = normalizePendingReward(state.pendingReward);
  }
  if (state && Number.isFinite(state.xp) && state.xp > MAX_XP) state.xp = MAX_XP;
  if (state && Number.isFinite(state.nextEncounter) && state.nextEncounter < 0) state.nextEncounter = 0;
  if (!validCharacter(state)) throw Error('Invalid Pedalborne save');
  return migrateCombatSave(state);
}
