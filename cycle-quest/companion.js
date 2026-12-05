// Spindle the raven: Cycle Quest's one companion. A messenger raven of the Order of Stillwater
// who joins at mile 12 of Chapter 2. Pure rules (no DOM or saving), so they can be tested.
//  - Finds: about every 10 minutes of riding between battles, Spindle brings coins, sometimes a
//    healing potion, now and then a silver trinket worth a pile of coins.
//  - Potions heal 30% of max HP. Up to 3 are carried; in a battle one is drunk automatically
//    when HP drops below 25%, so the rider never has to let go of the bars.
//  - Dives: in every battle, bosses included, Spindle dives about every 10 seconds for one
//    second's worth of the rider's current damage (about +10%), so it follows the rider's effort.

export const SPINDLE = Object.freeze({
  joinChapter: 2,
  joinMile: 12,
  findSeconds: [480, 720],
  potionChance: 0.25,
  trinketChance: 0.05,
  maxPotions: 3,
  potionHealShare: 0.3,
  autoDrinkBelow: 0.25,
  diveEverySeconds: 10,
  diveDamageSeconds: 1
});

const roll = random => Math.min(1 - Number.EPSILON, Math.max(0, Number(random()) || 0));
const nextFind = random =>
  SPINDLE.findSeconds[0] + roll(random) * (SPINDLE.findSeconds[1] - SPINDLE.findSeconds[0]);

export function freshSpindle(random = Math.random) {
  return { joined: false, potions: 0, findIn: nextFind(random), diveIn: SPINDLE.diveEverySeconds };
}

// Old saves and fresh characters get a valid companion record.
export function spindleFor(rider, random = Math.random) {
  const sp = rider.spindle;
  if (!sp || typeof sp !== 'object') return (rider.spindle = freshSpindle(random));
  sp.joined = !!sp.joined;
  sp.potions = Math.max(0, Math.min(SPINDLE.maxPotions, Math.floor(Number(sp.potions) || 0)));
  if (!(Number(sp.findIn) >= 0)) sp.findIn = nextFind(random);
  if (!(Number(sp.diveIn) >= 0)) sp.diveIn = SPINDLE.diveEverySeconds;
  return sp;
}

// Spindle joins at Chapter 2, mile 12 (riders already past that point have it at once).
export function spindleShouldJoin(chapter, miles) {
  const c = Math.floor(Number(chapter) || 1);
  return c > SPINDLE.joinChapter || (c === SPINDLE.joinChapter && Number(miles) >= SPINDLE.joinMile);
}

// Riding time between battles. Returns a find when one is due, otherwise null.
export function advanceSpindleFind(rider, dt, chapter = 1, random = Math.random) {
  const sp = spindleFor(rider, random);
  if (!sp.joined || !(dt > 0)) return null;
  sp.findIn -= dt;
  if (sp.findIn > 0) return null;
  const c = Math.max(1, Math.min(10, Math.floor(Number(chapter) || 1)));
  const r = roll(random);
  sp.findIn = nextFind(random);
  if (r < SPINDLE.trinketChance) {
    const coins = 150 + 50 * c;
    rider.coins = (rider.coins || 0) + coins;
    return { kind: 'trinket', coins, text: 'Spindle brings a silver trinket · +' + coins + ' coins' };
  }
  if (r < SPINDLE.trinketChance + SPINDLE.potionChance && sp.potions < SPINDLE.maxPotions) {
    sp.potions++;
    return { kind: 'potion', text: 'Spindle brings a healing potion · ' + sp.potions + ' carried' };
  }
  const coins = Math.round((20 + 10 * c) * (1 + roll(random)));
  rider.coins = (rider.coins || 0) + coins;
  return { kind: 'coins', coins, text: 'Spindle drops ' + coins + ' coins in your hand' };
}

// In a battle: the extra damage Spindle's dive deals during this step (0 when no dive is due).
export function spindleDive(rider, dt, damagePerSecond) {
  const sp = spindleFor(rider);
  if (!sp.joined || !(dt > 0)) return 0;
  sp.diveIn -= dt;
  if (sp.diveIn > 0) return 0;
  sp.diveIn += SPINDLE.diveEverySeconds;
  return Math.max(0, Number(damagePerSecond) || 0) * SPINDLE.diveDamageSeconds;
}

// In a battle: drinks a potion when HP is below 25%. Returns the HP healed (0 if none).
export function spindleAutoDrink(rider, hp, maxHP) {
  const sp = spindleFor(rider);
  if (sp.potions <= 0 || !(maxHP > 0) || hp >= maxHP * SPINDLE.autoDrinkBelow) return 0;
  sp.potions--;
  return Math.min(maxHP - hp, Math.round(maxHP * SPINDLE.potionHealShare));
}

// Between rides, from the menu.
export function drinkPotion(rider, hp, maxHP) {
  const sp = spindleFor(rider);
  if (sp.potions <= 0 || hp >= maxHP) return 0;
  sp.potions--;
  return Math.min(maxHP - hp, Math.round(maxHP * SPINDLE.potionHealShare));
}
