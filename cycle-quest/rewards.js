// After a win the rider earns XP, then picks ONE reward: heal the party WIN_HEAL_PERCENT of
// max HP, or the win's coins (market.js). Keep pedaling for the suggested one (heal when HP is
// under SMART_HEAL_BELOW%), stop pedaling for 2 s for the other, or press − (heal) / + (coins).
// Without shifters, cadence picks instead (owner, Dec 24): under 60 rpm the left option (heal),
// over 60 rpm the right one (coins).
export const WIN_HEAL_PERCENT = 20;
export const SMART_HEAL_BELOW = 60;
export const CADENCE_PICK_RPM = 60;
// A rider with no shifters picks with cadence. A trainer that sends power but no cadence can't.
export const cadencePicks = ({ shifters = false, cadence = 0, power = 0 } = {}) =>
  !shifters && !(power >= 10 && !(cadence > 0));
// The option the game would take right now. Exactly 60 rpm keeps the current one.
export function rewardPick({ shifters, cadence = 0, power = 0, suggested = 'coins', current, stoppedMs = 0 } = {}) {
  if (cadencePicks({ shifters, cadence, power })) {
    if (cadence < CADENCE_PICK_RPM) return 'heal';
    return cadence > CADENCE_PICK_RPM ? 'coins' : current || suggested;
  }
  return stoppedMs >= 2000 ? (suggested === 'heal' ? 'coins' : 'heal') : suggested;
}

// Slow healing between fights while pedaling. Easy spinning heals twice as fast.
export const HEALING = Object.freeze({
  percentPerMinute: 2,
  easyPercentPerMinute: 3,
  easyEffort: 0.55, // at or below 55% FTP counts as easy
  encounterMinPercent: 20, // random encounters wait until HP is back to 20%
  lossHPPercent: 50 // losing a battle leaves you at half HP
});

export function regenPerSecond(maxHP, effort) {
  const rate =
    effort > 0 && effort <= HEALING.easyEffort ? HEALING.easyPercentPerMinute : HEALING.percentPerMinute;
  return (maxHP * rate) / 100 / 60;
}
// Between fights, every 4–8 miles, the road offers a rest: a spring, a farmhouse, a kind
// traveller. It heals ROADSIDE_HEAL_PERCENT of max HP.
export const ROADSIDE_HEAL_PERCENT = 25;
const ROADSIDE = [
  'A cold spring by the road',
  'A farmhouse well and a slice of bread',
  'A traveller shares her water',
  'Wild berries along the fence',
  'A shady rest stop'
];
export function roadsideFind(rider, miles, random = Math.random) {
  if (!Number.isFinite(miles) || miles <= 0) return null;
  rider.roadsideRemaining ??= 4 + 4 * random();
  rider.roadsideRemaining = Math.max(0, rider.roadsideRemaining - miles);
  if (rider.roadsideRemaining > 0) return null;
  rider.roadsideRemaining = 4 + 4 * random();
  const place = ROADSIDE[Math.floor(random() * ROADSIDE.length) % ROADSIDE.length];
  return { healPercent: ROADSIDE_HEAL_PERCENT, text: place + ' · +' + ROADSIDE_HEAL_PERCENT + '% HP' };
}

export function battleRewards(battle) {
  const count =
    battle.kind === 'enemy' && Array.isArray(battle.enemies)
      ? Math.max(1, Math.min(3, battle.enemies.length))
      : 1;
  return { count, xp: Math.max(0, Number(battle.reward) || 0), healPercent: WIN_HEAL_PERCENT };
}

// The victory screen's details survive a reload, coins included.
export function normalizePendingReward(value) {
  if (!value || typeof value !== 'object') return value;
  // eslint-disable-next-line no-unused-vars
  const { hp, bonusCoins, coinsPaid, ...kept } = value;
  const coins = Number.isFinite(kept.coins) && kept.coins >= 0 ? Math.round(kept.coins) : 0;
  return { ...kept, coins, healPercent: WIN_HEAL_PERCENT };
}

export function validPendingReward(value) {
  return !!value && [1, 2, 3].includes(value.count) && Number.isFinite(value.xp) && value.xp >= 0;
}
export function sessionMetrics(state, live) {
  const seconds = Number.isFinite(live.sessionSeconds)
    ? live.sessionSeconds
    : state.session
      ? state.rideSeconds - (state.session.startSeconds ?? state.rideSeconds)
      : 0;
  const miles = Number.isFinite(live.sessionDistanceM)
    ? live.sessionDistanceM / 1609.344
    : state.session
      ? state.rideMiles - state.session.startMiles
      : 0;
  return { seconds: Math.max(0, seconds), miles: Math.max(0, miles) };
}
