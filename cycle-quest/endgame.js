// After the campaign (Dec 2026): World Tiers, the Spire and Renown, after Diablo 4's world
// tiers, Pit and Paragon. Pure rules here; game.js wires them in.
//
// The split that keeps it a cycling game:
// - Tiers raise enemy LEVEL (their attack). Rider levels answer that, so grinding alone climbs
//   tiers forever, each tier taking longer than the last (the XP curve is quadratic).
// - Spire floors raise enemy HP. Damage is watts, so floors answer to watts and gear: the
//   Spire is where getting fitter shows.
// - Renown never adds damage, for the same reason.
import { chapterBossLevel } from '/api/cycle-quest?asset=combat.js';

const CHAPTERS = 5;

// ---- World Tiers -------------------------------------------------------------------------
export const TIER = Object.freeze({
  // Enemy levels added per tier above Tier I.
  levelsPerTier: 3,
  // Battle XP and coins added per tier above Tier I.
  xpPerTier: 0.15,
  coinsPerTier: 0.2,
  // Miles of Freeroam at your highest tier before its guardian finds you.
  gateMiles: 10,
  // A gate guardian waits this many more miles after a loss.
  gateRetryMiles: 5
});

const ROMAN = [
  [1000, 'M'],
  [900, 'CM'],
  [500, 'D'],
  [400, 'CD'],
  [100, 'C'],
  [90, 'XC'],
  [50, 'L'],
  [40, 'XL'],
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I']
];
export function roman(n) {
  let left = Math.max(1, Math.floor(n)),
    out = '';
  for (const [v, s] of ROMAN)
    while (left >= v) {
      out += s;
      left -= v;
    }
  return out;
}
export const tierName = t => 'TIER ' + roman(t);

export const campaignDone = state => Number(state?.chapter) > CHAPTERS;

// state.endgame = { tier: highest unlocked tier, gateMiles: miles ridden toward the guardian }.
export function endgameFor(state) {
  const e = state.endgame && typeof state.endgame === 'object' ? state.endgame : {};
  const done = campaignDone(state);
  e.tier = done ? Math.max(2, Math.floor(Number(e.tier) || 0)) : 1;
  e.gateMiles = Math.max(0, Number(e.gateMiles) || 0);
  state.endgame = e;
  return e;
}

// The tier Freeroam is set to: 1 (the chapters, as before) up to the highest unlocked.
export function activeTier(state) {
  const t = Math.floor(Number(state?.freeroamTier) || 0);
  return t >= 2 && t <= endgameFor(state).tier && state.mode === 'training' ? t : 1;
}

// The level band at a tier: Chapter 5's top level, plus three a tier.
export function tierLevels(t) {
  const top = chapterBossLevel(CHAPTERS) + TIER.levelsPerTier * (Math.max(1, t) - 1);
  return { min: Math.max(1, top - 2), max: top, gate: top + 2 };
}
export function tierEncounterLevel(t, random = Math.random) {
  const { min, max } = tierLevels(t);
  return min + Math.floor(random() * (max - min + 1));
}
// Rosters rotate through all five chapters at a tier.
export const tierChapter = (random = Math.random) => 1 + Math.floor(random() * CHAPTERS);

export function tierRewards(t) {
  const n = Math.max(1, t) - 1;
  return { xp: 1 + TIER.xpPerTier * n, coins: 1 + TIER.coinsPerTier * n };
}

// Miles toward the guardian: only at your highest tier. Returns true when it should appear.
export function gateTick(state, miles) {
  const e = endgameFor(state);
  if (activeTier(state) !== e.tier || e.tier < 2 || state.spireRun) return false;
  e.gateMiles += Math.max(0, miles);
  return e.gateMiles >= TIER.gateMiles;
}
export const gateLevel = t => tierLevels(t).gate;
// Beating the guardian of your highest tier opens the next one.
export function winGate(state, t) {
  const e = endgameFor(state);
  e.gateMiles = 0;
  if (t !== e.tier) return false;
  e.tier = t + 1;
  return true;
}
export function loseGate(state) {
  const e = endgameFor(state);
  e.gateMiles = TIER.gateMiles - TIER.gateRetryMiles;
}

// ---- The Spire ---------------------------------------------------------------------------
export const SPIRE = Object.freeze({
  seconds: 20 * 60,
  // Fights before the floor's guardian.
  fights: 4,
  // Seconds of riding between Spire fights.
  gap: 10,
  // Enemy HP over floor 1: +7% a floor, so floor 30 is about 3×, floor 100 about 8×.
  hpPerFloor: 0.07,
  // Enemies are your level, plus one more every five floors.
  floorsPerLevel: 5,
  // Time left when the guardian falls → floors gained (D4's Pit upgrades).
  skips: [
    [8 * 60, 3],
    [5 * 60, 2],
    [0, 1]
  ]
});

export const spireHP = floor => 1 + SPIRE.hpPerFloor * (Math.max(1, floor) - 1);
export const spireLevel = (riderLevel, floor) =>
  Math.max(1, Math.floor(riderLevel)) + Math.floor((Math.max(1, floor) - 1) / SPIRE.floorsPerLevel);
// Each floor's roster: the chapters in turn.
export const spireChapter = floor => ((Math.max(1, floor) - 1) % CHAPTERS) + 1;
export const shardsFor = floor => 2 + Math.floor(Math.max(1, floor) / 5);

// state.spire = { open: highest floor you may enter, best: highest floor cleared, runs }.
export function spireFor(state) {
  const p = state.spire && typeof state.spire === 'object' ? state.spire : {};
  p.open = Math.max(1, Math.floor(Number(p.open) || 1));
  p.best = Math.max(0, Math.floor(Number(p.best) || 0));
  p.runs = Math.max(0, Math.floor(Number(p.runs) || 0));
  state.spire = p;
  return p;
}
export const spireOpen = state => campaignDone(state);

// Entering a floor: any floor from 1 to the highest opened.
export function startSpire(state, floor) {
  const p = spireFor(state);
  const f = Math.max(1, Math.min(p.open, Math.floor(Number(floor) || p.open)));
  state.spireRun = { floor: f, left: SPIRE.seconds, cleared: 0, guardian: false, watts: 0, seconds: 0 };
  return state.spireRun;
}

// The clock: ride time, fights included. Returns true once time is up.
export function spireTick(run, dt, watts = 0) {
  if (!run || run.done) return false;
  const step = Math.max(0, Number(dt) || 0);
  run.left = Math.max(0, run.left - step);
  // Average watts over the run, for the leaderboard's check.
  if (watts > 0) {
    run.watts = (run.watts * run.seconds + watts * step) / (run.seconds + step || 1);
    run.seconds += step;
  }
  return run.left <= 0;
}
export const spireNext = run => (run.cleared >= SPIRE.fights ? 'guardian' : 'enemy');

// The guardian falls: floors gained for the time left, shards, a new best.
export function clearFloor(state, run) {
  const p = spireFor(state);
  const skip = SPIRE.skips.find(([s]) => run.left >= s)?.[1] || 1;
  const shards = shardsFor(run.floor);
  p.best = Math.max(p.best, run.floor);
  p.open = Math.max(p.open, run.floor + skip);
  p.runs++;
  state.shards = (Math.floor(Number(state.shards)) || 0) + shards;
  run.done = 'cleared';
  return { floor: run.floor, skip, shards, next: run.floor + skip, best: p.best };
}
// Out of time, or down: the run ends; the floor stays open to try again.
export function failSpire(state, run, why) {
  spireFor(state).runs++;
  run.done = why;
  return { floor: run.floor, why };
}

// ---- Renown ------------------------------------------------------------------------------
// One point a level past 40. Survival and comfort only, never damage.
export const RENOWN_FROM = 40;
export const RENOWN = Object.freeze([
  { id: 'vigor', name: 'VIGOR', does: '+1% max HP', per: 1, max: Infinity },
  { id: 'wind', name: 'SECOND WIND', does: '−1% stamina drain', per: 1, max: 25 },
  { id: 'fortune', name: 'FORTUNE', does: '+2% coins', per: 2, max: 25 },
  { id: 'alchemy', name: 'ALCHEMY', does: '+2% potion healing', per: 2, max: 25 }
]);
export const renownEarned = level => Math.max(0, Math.floor(level) - RENOWN_FROM);
export function renownFor(state) {
  const r = state.renown && typeof state.renown === 'object' ? state.renown : {};
  for (const p of RENOWN) r[p.id] = Math.max(0, Math.min(p.max, Math.floor(Number(r[p.id]) || 0)));
  state.renown = r;
  return r;
}
export const renownSpent = state => RENOWN.reduce((n, p) => n + renownFor(state)[p.id], 0);
export const renownLeft = (state, level) => Math.max(0, renownEarned(level) - renownSpent(state));
export function spendRenown(state, id, level) {
  const perk = RENOWN.find(p => p.id === id),
    r = renownFor(state);
  if (!perk) return { ok: false, reason: 'Unknown.' };
  if (renownLeft(state, level) < 1) return { ok: false, reason: 'No Renown to spend.' };
  if (r[id] >= perk.max) return { ok: false, reason: 'Maxed.' };
  r[id]++;
  return { ok: true };
}
export function resetRenown(state) {
  state.renown = {};
  renownFor(state);
}
// A perk's bonus in percent.
export const renownBonus = (state, id) => {
  const perk = RENOWN.find(p => p.id === id);
  return perk ? renownFor(state)[id] * perk.per : 0;
};

export function renownMenu(state, level) {
  const r = renownFor(state),
    left = renownLeft(state, level);
  return {
    title: 'RENOWN',
    currency: left + ' TO SPEND',
    rows: [
      ...RENOWN.map(p => ({
        id: p.id,
        label: p.name + ' · ' + r[p.id] + (Number.isFinite(p.max) ? '/' + p.max : ''),
        detail: p.does + ' a point · now +' + r[p.id] * p.per + '%',
        note: r[p.id] >= p.max ? 'MAXED' : '+1',
        disabled: left < 1 || r[p.id] >= p.max
      })),
      {
        id: 'reset',
        label: 'RESET POINTS',
        detail: 'Free. Spend them again.',
        disabled: renownSpent(state) < 1
      },
      { id: 'close', label: 'CLOSE' }
    ],
    help:
      level < RENOWN_FROM
        ? 'Renown starts at level ' + RENOWN_FROM + ': a point every level after.'
        : 'A point every level past ' + RENOWN_FROM + '.'
  };
}

// The Spire's door: which floor to enter.
export function spireMenu(state) {
  const p = spireFor(state),
    floors = [...new Set([p.open, p.open - 5, p.open - 10, 1])].filter(f => f >= 1);
  return {
    title: 'THE SPIRE',
    currency: 'BEST FLOOR ' + p.best,
    rows: [
      ...floors.map(f => ({
        id: 'floor-' + f,
        label: 'ENTER FLOOR ' + f,
        detail: 'Enemy HP ×' + spireHP(f).toFixed(2) + ' · ' + shardsFor(f) + ' shards when cleared',
        note: f === p.open ? 'HIGHEST' : ''
      })),
      { id: 'close', label: 'CLOSE' }
    ],
    help:
      SPIRE.fights +
      ' fights, then the floor guardian, in ' +
      SPIRE.seconds / 60 +
      ' minutes. Time to spare climbs more floors.'
  };
}
