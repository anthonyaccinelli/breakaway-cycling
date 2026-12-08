// Rider progression: the single source of truth for XP per level, HP and attack.
// Everything that needs a rider level (HUD, level-ups, stamina) imports from here.
// Tuned with scripts/simulate-balance.mjs: about one level per hour of riding at any fitness.

// Past the campaign the World Tiers keep going, so levels do too (about level 2,500 here).
export const MAX_XP = 1_000_000_000;

// XP needed to go from `level` to `level + 1`.
const FIRST_LEVEL_COST = 5000;
const COST_GROWTH = 300;

// Levels give HP (at the rate enemy attack grows, see combat.js BALANCE) and stamina. Your
// damage is your watts, so out-leveling a chapter (grinding) means more HP against the same
// hits and a bigger stamina tank for crits above FTP.
const HP_GROWTH = 1.06;
const STAMINA_PER_LEVEL = 0.02;
// Riding XP per second of pedaling (battles pay their own XP in combat.js).
export const RIDING_XP_PER_SECOND = 1.5;

export function levelCost(level) {
  return FIRST_LEVEL_COST + COST_GROWTH * (level - 1);
}

// Total XP a rider needs to *reach* `level` (level 1 needs 0).
export function xpForLevel(level) {
  const n = Math.max(0, level - 1);
  return n * FIRST_LEVEL_COST + (COST_GROWTH / 2) * n * (n - 1);
}

// Level for a total XP amount. Closed form, so it is cheap to call every frame.
export function levelFromXP(xp) {
  const total = Math.max(0, Number(xp) || 0);
  // xpForLevel(n + 1) = a·n² + b·n with a = COST_GROWTH / 2, b = FIRST_LEVEL_COST − a.
  const a = COST_GROWTH / 2;
  const b = FIRST_LEVEL_COST - a;
  let level = 1 + Math.floor((-b + Math.sqrt(b * b + 4 * a * total)) / (2 * a));
  // Guard against floating-point edges right at a level boundary.
  while (xpForLevel(level + 1) <= total) level++;
  while (level > 1 && xpForLevel(level) > total) level--;
  return level;
}

export function baseMaxHP(level) {
  return Math.round(100 * HP_GROWTH ** (level - 1));
}

// Stamina efficiency (stamina.js → advanceStamina): drains this many times slower and refills
// this many times faster. +2% per level: LV 11 is 1.2, LV 26 is 1.5.
export function staminaEfficiency(level) {
  return 1 + STAMINA_PER_LEVEL * (Math.max(1, Math.floor(Number(level) || 1)) - 1);
}
// The same as a whole-number bonus for screens: LV 11 → 20.
export const staminaBonusPercent = level => Math.round((staminaEfficiency(level) - 1) * 100);
