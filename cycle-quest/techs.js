// Techs and the party. Levels unlock riding techniques ("techs"), each set off by how you ride,
// never by a button, and they bring in the fight mechanics one at a time, the way SNES RPGs
// taught them: crits at level 3, the stagger bar at 12, heavy hits at 25.
//
// The party: Maren, an apprentice of the Order, joins in Chapter 2 and heals; Dame Tamsin, a
// knight who quits the King's army, joins in Chapter 4 and stands in front. Both stand on the
// battlefield. With a companion, some techs become dual techs.
//
// tickTechs runs once per battle step with the battle's own tech state (battle.tech) and
// returns what the step adds; game.js applies it. Edit the numbers in TECH freely.

export const TECHS = Object.freeze([
  {
    id: 'power-strike',
    level: 3,
    name: 'POWER STRIKE',
    how: 'Ride above 120% FTP for 5 s',
    does: 'Crits unlock, and every 5 s above 120% FTP lands a bonus blow.'
  },
  {
    id: 'spin-slash',
    level: 6,
    name: 'SPIN SLASH',
    how: 'Spin above 100 rpm for 10 s',
    does: 'A sweeping blow that hits every enemy in a group.'
  },
  {
    id: 'steady-guard',
    level: 9,
    name: 'STEADY GUARD',
    how: 'Hold your power within 5% for 30 s',
    does: 'Raises a guard that blocks the next 8 s of enemy damage.'
  },
  {
    id: 'break',
    level: 12,
    name: 'BREAK',
    how: 'Ride above FTP to drain a foe’s stagger bar',
    does: 'The stagger bar unlocks: a staggered foe takes double damage and cannot attack.'
  },
  {
    id: 'second-wind',
    level: 16,
    name: 'SECOND WIND',
    how: 'Ease off under 55% FTP for 15 s in a fight',
    does: 'Heals 12% of your HP, once a minute.'
  },
  {
    id: 'climbers-crush',
    level: 20,
    name: 'CLIMBER’S CRUSH',
    how: 'Fight on a grade above 4%',
    does: '+5% damage for every 1% of grade, up to +50%.'
  },
  {
    id: 'counter',
    level: 25,
    name: 'COUNTER',
    how: 'Surge above 110% FTP when a big foe winds up',
    does: 'Heavy hits unlock: knock one back and its stagger bar takes a big hit.'
  },
  {
    id: 'finisher',
    level: 30,
    name: 'FINISHER',
    how: 'Ride above 130% FTP for 3 s when a foe is under 20% HP',
    does: 'Ends a random foe at once, or takes 5% of a summit boss’s HP.'
  }
]);

export const TECH = Object.freeze({
  strikeEffort: 1.2,
  strikeSeconds: 5,
  strikeBlow: 3, // seconds of your damage
  spinCadence: 100,
  spinSeconds: 10,
  spinBlow: 4,
  steadyBand: 0.05,
  steadySeconds: 30,
  guardSeconds: 8, // seconds of the foe's damage blocked
  windEffort: 0.55,
  windSeconds: 15,
  windHeal: 0.12,
  windCooldown: 60,
  climbGrade: 4,
  climbPerGrade: 0.05,
  climbMax: 0.5,
  finishShare: 0.2,
  finishEffort: 1.3,
  finishSeconds: 3,
  finishSummit: 0.05,
  // Party
  rescueBelow: 0.4, // Maren heals when your HP falls under this share
  rescueHeal: 0.15, // of max HP; 0.2 while you ride steady
  rescueSteadyHeal: 0.2,
  rescueCooldown: 90,
  healSteadyBand: 0.1,
  mendHeal: 0.2, // Second Wind with Maren
  knightShare: 0.2, // of every hit Tamsin takes for you
  healerShare: 0.1, // of every hit Maren catches
  knightHeavy: 0.5, // of a heavy hit
  chargeBlow: 4 // Shield Charge: seconds of your damage when a foe staggers
});

export const PARTY = Object.freeze({
  healer: { name: 'MAREN', role: 'Apprentice of the Order', joinScene: '2-the-apprentice', chapter: 2 },
  knight: {
    name: 'DAME TAMSIN',
    role: 'Knight who left the King',
    joinScene: '4-a-knight-s-thanks',
    chapter: 4
  }
});

// Who rides with you: from the chapter after they join, or once their scene has played.
export function partyFor(chapter, seen = {}) {
  const has = m => chapter > m.chapter || !!seen[m.joinScene];
  return { healer: has(PARTY.healer), knight: has(PARTY.knight) };
}

export function techUnlocks(level) {
  return { crit: level >= 3, stagger: level >= 12, heavy: level >= 25 };
}
export const knownTechs = level => TECHS.filter(t => level >= t.level);
export const newTechs = (from, to) => TECHS.filter(t => t.level > from && t.level <= to);
const knows = (level, id) => level >= (TECHS.find(t => t.id === id)?.level ?? Infinity);

// One battle step. state is the battle's tech state (mutated). input:
//   level, effort (watts ÷ FTP), cadence, grade, dt, damage (your damage per second),
//   foeShare (current foe's HP ÷ max), foeDPS, kind ('enemy' | 'summit' | 'boss'), group,
//   party { healer, knight }, maxHP, hpShare (your HP ÷ max)
// Returns { multiplier, blow, splash, heal, guard, finish, events: [{ id, name }] }:
//   multiplier on your damage this step, blow (extra HP to the current foe), splash (HP to
//   every foe in a group), heal (your HP), guard (HP of damage to block), finish (end the foe).
export function tickTechs(state, input) {
  const { level = 1, effort = 0, cadence = 0, grade = 0, dt = 0, damage = 0 } = input,
    { foeShare = 1, foeDPS = 0, kind = 'enemy', party = {}, maxHP = 0 } = input;
  const out = { multiplier: 1, blow: 0, splash: 0, heal: 0, guard: 0, finish: false, events: [] },
    fire = (id, name) => out.events.push({ id, name });
  if (!(dt > 0)) return out;
  // Power Strike
  if (knows(level, 'power-strike')) {
    state.strike = effort >= TECH.strikeEffort ? (state.strike || 0) + dt : 0;
    if (state.strike >= TECH.strikeSeconds) {
      state.strike = 0;
      out.blow += damage * TECH.strikeBlow;
      fire('power-strike', 'POWER STRIKE');
    }
  }
  // Spin Slash
  if (knows(level, 'spin-slash')) {
    state.spin = cadence >= TECH.spinCadence && effort > 0 ? (state.spin || 0) + dt : 0;
    if (state.spin >= TECH.spinSeconds) {
      state.spin = 0;
      if (input.group) out.splash += damage * TECH.spinBlow;
      else out.blow += damage * TECH.spinBlow;
      fire('spin-slash', 'SPIN SLASH');
    }
  }
  // Steady Guard: your power within 5% of its own running average.
  const avg = state.avg ?? effort;
  state.avg = avg + (effort - avg) * Math.min(1, dt / 10);
  const steady = effort > 0.3 && Math.abs(effort - avg) <= TECH.steadyBand * avg,
    roughlySteady = effort > 0.3 && Math.abs(effort - avg) <= TECH.healSteadyBand * avg;
  if (knows(level, 'steady-guard')) {
    state.steady = steady ? (state.steady || 0) + dt : 0;
    if (state.steady >= TECH.steadySeconds) {
      state.steady = 0;
      out.guard += foeDPS * TECH.guardSeconds;
      fire('steady-guard', party.knight ? 'IRON WALL' : 'STEADY GUARD');
      if (party.knight) out.guard += foeDPS * TECH.guardSeconds; // dual tech: twice the guard
    }
  }
  // Second Wind (Maren's Mend with the healer)
  state.windCd = Math.max(0, (state.windCd || 0) - dt);
  if (knows(level, 'second-wind') && !state.windCd) {
    state.wind = effort > 0 && effort < TECH.windEffort ? (state.wind || 0) + dt : 0;
    if (state.wind >= TECH.windSeconds) {
      state.wind = 0;
      state.windCd = TECH.windCooldown;
      out.heal += maxHP * (party.healer ? TECH.mendHeal : TECH.windHeal);
      fire('second-wind', party.healer ? 'MAREN’S MEND' : 'SECOND WIND');
    }
  }
  // Climber's Crush: a steady bonus while the road climbs.
  if (knows(level, 'climbers-crush') && grade > TECH.climbGrade)
    out.multiplier *= 1 + Math.min(TECH.climbMax, grade * TECH.climbPerGrade);
  // Finisher
  if (knows(level, 'finisher') && kind !== 'boss') {
    state.fin = foeShare < TECH.finishShare && effort >= TECH.finishEffort ? (state.fin || 0) + dt : 0;
    if (state.fin >= TECH.finishSeconds) {
      state.fin = 0;
      if (kind === 'summit') out.blow += input.foeMax * TECH.finishSummit;
      else out.finish = true;
      fire('finisher', 'FINISHER');
    }
  }
  // Maren keeps you standing: when your HP drops under 40% she heals 15% (20% while you ride
  // steady), then needs 90 s before she can again.
  state.healCd = Math.max(0, (state.healCd || 0) - dt);
  if (party.healer && !state.healCd && input.hpShare < TECH.rescueBelow) {
    state.healCd = TECH.rescueCooldown;
    out.heal += maxHP * (roughlySteady ? TECH.rescueSteadyHeal : TECH.rescueHeal);
    fire('heal', 'MAREN HEALS');
  }
  return out;
}
