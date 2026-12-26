// Chapter boss win mechanics. Every chapter boss (and both mid-chapter mini-bosses) teaches
// one riding skill (see docs/cycle-quest.md, "Chapter bosses"). Each mechanic is a numbered
// rule; chapters.js says which rule each boss uses (`bossRule`, `miniBoss.rule`). Rules 3 and 5
// (Old Mother's warm water, Captain Redd's crew) are kept for future fights but unused now. Damage still comes from watts as a share of FTP with
// critical hits above 100% FTP; each boss changes when that damage lands, what it costs, or
// what the boss does back. Summit bosses keep the brace fight in combat.js.
//
// State lives in battle.mech and is plain JSON, so a fight survives a reload. Every timer is
// deterministic (no random rolls), so the same ride always plays out the same way.

import { CHAPTER_COUNT, chapterInfo } from '/api/cycle-quest?asset=chapters.js';
import { fightPrompt } from '/api/cycle-quest?asset=fight-prompt.js';

export const BOSS_RULES = Object.freeze({
  // Every chapter boss enrages after this long: its steady attack grows so fights end.
  enrageAfter: 20 * 60,
  enrageAttack: 1.6,
  // Rule 1 · Redd the Bandit (Ch 1): the chase.
  chase: {
    first: 45,
    every: 120,
    gap: 100,
    closeFast: 10,
    fastEffort: 1.05,
    closeSlow: 1.5,
    slowEffort: 0.5
  },
  // Rule 2 · Ironhoof (Ch 2): the charge.
  charge: {
    first: 90,
    every: 180,
    warn: 3,
    window: 12,
    effort: 1.5,
    need: 8,
    strikeSeconds: 40,
    missSeconds: 60
  },
  // Rule 3 · the warm water (unused): heal per second as a share of max HP.
  water: { heal: 0.00025, stoppedEffort: 0.2, stoppedHeal: 2 },
  // Rule 4 · Sir Callum (Ch 3): steady blows.
  shield: { cap: 1.1, crackEffort: 1.5, crackSeconds: 10, crackedFor: 20 },
  // Rule 5 · the crew (unused).
  crew: {
    first: 30,
    on: 60,
    off: 60,
    effort: 1.15,
    answerWithin: 5,
    holdSeconds: 2,
    missHeal: 0.04,
    waveAttack: 1.3
  },
  // Rule 6 · Gorrath (Ch 3 mini-boss): walls of fire (trainer grade rises on a wall).
  walls: { flat: 90, wall: [45, 60, 30], grade: 6, critFrom: 1.2, flatAttack: 0.5 },
  // Rule 7 · Skarr the Ice Devil (Ch 4 mini-boss): ice shards, damage from cadence.
  shards: {
    first: 30,
    gaps: [40, 55, 45, 60, 50],
    warn: 5,
    duckEffort: 0.5,
    duckSeconds: 2.5,
    hitSeconds: 45,
    fullCadence: 100,
    zeroCadence: 70,
    noCadenceAfter: 10
  },
  // Rule 8 · Brannoc (Ch 4): carry the boulder (a long steady climb).
  boulder: {
    grade: 7,
    critShare: 0.5,
    step: 300,
    stepBonus: 0.12,
    maxSteps: 4,
    stopEffort: 0.1,
    stopSeconds: 5
  },
  // Rule 10 · Vharrok (Ch 5): three phases plus the stagger.
  storm: {
    risingGrade: 5,
    risingEffort: 0.85,
    risingBelow: 0.4,
    lightningAt: 0.66,
    exhaustedAt: 0.33,
    strikeGaps: [35, 45, 30, 40],
    strikeWarn: 5,
    strikeSeconds: 40,
    sprintEvery: 60,
    sprintWindow: 15,
    sprintEffort: 1.5,
    sprintMultiplier: 3,
    staggerEffort: 1.2,
    staggerSurgeSeconds: 3,
    staggerWithin: 60,
    staggerFor: 20,
    staggerCooldown: 60
  },
  // Boss HP compared with the old brace fight, so a rider who follows the mechanic needs
  // about 12–18 minutes. Index = rule.
  hp: [1, 0.6, 1, 0.65, 0.85, 0.7, 0.55, 0.6, 0.75, 1, 0.85],
  // Boss steady attack compared with the old brace fight's ATTACK phase.
  attack: [1, 0.9, 0.9, 0.85, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9],
  // Mini-bosses have this share of their rule's HP: about a 4–8 minute fight.
  miniHP: 0.35
});

export const BOSS_SKILLS = Object.freeze({
  1: 'The chase',
  2: 'The charge',
  3: 'The warm water',
  4: 'Steady blows',
  5: 'The crew',
  6: 'Walls of fire',
  7: 'Ice shards',
  8: 'Carry the boulder',
  10: 'The storm'
});

const R = BOSS_RULES;
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const crit = e => 1 + Math.max(0, e - 1);
const fmt = n => Math.round(n).toLocaleString('en-US');

// A chapter's boss uses its chapter's rule; a mini-boss passes its own `rule` (and `mini`).
export function initBossMechanic(chapter, { rule, mini = false } = {}) {
  const ch = clamp(Math.floor(Number(chapter) || 1), 1, CHAPTER_COUNT);
  const r = Number.isInteger(rule) && RULES[rule] ? rule : chapterInfo(ch)?.bossRule || 4;
  return mini ? { chapter: ch, rule: r, mini: true, t: 0 } : { chapter: ch, rule: r, t: 0 };
}

// Scale a freshly made chapter boss for its mechanic.
export function withBossMechanic(battle, chapter, options) {
  const mech = initBossMechanic(chapter, options);
  const hp = Math.round(battle.hp * (R.hp[mech.rule] ?? 1) * (mech.mini ? R.miniHP : 1));
  return { ...battle, hp, max: hp, dps: battle.dps * (R.attack[mech.rule] ?? 1), mech };
}

function normalize(battle, chapter) {
  const b = { ...battle };
  b.mech = b.mech && Number.isInteger(b.mech.rule) ? { ...b.mech } : initBossMechanic(chapter);
  b.mech.t = Math.max(0, Number(b.mech.t) || 0);
  return b;
}

// Seconds until the next repeating event that starts at `first` and repeats every `every`.
const cycleTime = (t, first, every) => (t < first ? -1 : (t - first) % every);

// The pieces of a step every rule shares.
function base(m, ctx) {
  const enraged = m.t >= R.enrageAfter;
  return {
    damage: ctx.damage,
    dive: ctx.dive,
    attack: enraged ? R.enrageAttack : 1,
    heal: 0,
    hit: 0,
    events: []
  };
}

// ---- One rule per boss -------------------------------------------------------------------

const RULES = {
  // Redd snatches at the vial and sprints off. You only hit him on his wheel (gap 0).
  1(m, ctx, dt, out) {
    const c = R.chase;
    m.gap = Math.max(0, Number(m.gap) || 0);
    m.next ??= c.first;
    if (m.gap <= 0 && m.t >= m.next) {
      m.gap = c.gap;
      out.events.push({
        cue: 'windup',
        text: 'Redd snatches at the vial and sprints away! Ride over 105% FTP to bridge.'
      });
    } else if (m.gap > 0) {
      const rate = ctx.effort >= c.fastEffort ? c.closeFast : ctx.effort >= c.slowEffort ? c.closeSlow : 0;
      m.gap = Math.max(0, m.gap - rate * dt);
      if (m.gap <= 0) {
        m.next = m.t + c.every;
        out.events.push({ cue: 'counter', text: 'On his wheel! Every watt hits now.' });
      }
    }
    if (m.gap > 0) {
      out.damage = 0;
      out.dive = 0;
    }
  },
  // Every ~3 minutes Ironhoof charges. Sprint above 150% FTP to dodge and strike him.
  2(m, ctx, dt, out, b) {
    const c = R.charge;
    const pos = cycleTime(m.t, c.first, c.every);
    m.cycle ??= -1;
    const n = m.t < c.first ? -1 : Math.floor((m.t - c.first) / c.every);
    if (n !== m.cycle && pos >= 0) {
      m.cycle = n;
      m.sprinted = 0;
      out.events.push({ cue: 'windup', text: 'Ironhoof paws the ground: CHARGE in 3!' });
    }
    if (pos >= c.warn && pos < c.warn + c.window) {
      if (ctx.effort >= c.effort) m.sprinted = (m.sprinted || 0) + dt;
    }
    if (pos >= 0 && pos < c.warn + c.window && pos + dt >= c.warn + c.window) {
      if ((m.sprinted || 0) >= c.need) {
        out.burst = (out.damage || 0) > 0 ? (ctx.baseDamage || 0) * c.strikeSeconds : 0;
        out.events.push({ cue: 'counter', text: 'Dodged! You strike Ironhoof as he thunders past.' });
      } else {
        out.hit = b.dps * c.missSeconds;
        out.events.push({ cue: 'hit', text: 'Ironhoof runs you down for ' + fmt(out.hit) + ' HP.' });
      }
      m.sprinted = 0;
    }
  },
  // Old Mother heals every second, twice as fast if you stop pedaling.
  3(m, ctx, dt, out, b) {
    const c = R.water;
    out.heal = b.max * c.heal * (ctx.effort < c.stoppedEffort ? c.stoppedHeal : 1) * dt;
  },
  // Sir Callum's shield blocks everything above 110% FTP, Spindle included, unless cracked by
  // 10 s at 150%+, which opens the plate for 20 s with no cap.
  4(m, ctx, dt, out) {
    const c = R.shield;
    m.cracked = Math.max(0, (Number(m.cracked) || 0) - dt);
    if (ctx.effort >= c.crackEffort) m.surge = (m.surge || 0) + dt;
    else m.surge = 0;
    if (!m.cracked && m.surge >= c.crackSeconds) {
      m.cracked = c.crackedFor;
      m.surge = 0;
      out.events.push({ cue: 'counter', text: 'The shield cracks! 20 seconds with no cap.' });
    }
    if (!m.cracked) {
      if (ctx.effort > c.cap && ctx.effort > 0) {
        const f = e => e * crit(e);
        out.damage *= f(c.cap) / f(ctx.effort);
      }
      out.dive = 0;
    }
  },
  // Captain Redd's bandits come in waves. Answer each with a surge to 115% FTP within 5 s,
  // or a bandit patches Redd up.
  5(m, ctx, dt, out) {
    const c = R.crew,
      every = c.on + c.off;
    const pos = cycleTime(m.t, c.first, every);
    const n = m.t < c.first ? -1 : Math.floor((m.t - c.first) / every);
    m.wave ??= -1;
    if (n !== m.wave && pos >= 0) {
      m.wave = n;
      m.answered = false;
      m.held = 0;
      out.events.push({ cue: 'windup', text: 'Bandits! Surge over 115% FTP now.' });
    }
    if (pos >= 0 && pos < c.on) {
      out.attack *= c.waveAttack;
      if (!m.answered && pos < c.answerWithin + c.holdSeconds) {
        m.held = ctx.effort >= c.effort ? (m.held || 0) + dt : 0;
        if (m.held >= c.holdSeconds) {
          m.answered = true;
          out.events.push({ cue: 'counter', text: 'Wave answered! The bandits scatter.' });
        } else if (pos + dt >= c.answerWithin + c.holdSeconds) {
          m.answered = 'missed';
          out.healShare = c.missHeal;
          out.events.push({ cue: 'hit', text: 'Missed the wave. A bandit patches Redd up.' });
        }
      }
    }
  },
  // Gorrath raises walls of fire across the road: the trainer climbs, and only then do you
  // hurt him, with critical hits above 120% FTP.
  6(m, ctx, dt, out) {
    const c = R.walls,
      w = wallState(m.t);
    if (w.onWall !== !!m.onWall) {
      m.onWall = w.onWall;
      out.events.push(
        w.onWall
          ? { cue: 'brace', text: 'A wall of fire! Climb it: damage only lands on the wall.' }
          : { cue: 'counter', text: 'Over the wall. Spin easy and recover.' }
      );
    }
    if (!w.onWall) {
      out.damage = 0;
      out.dive = 0;
      out.attack *= c.flatAttack;
    } else if (ctx.effort > 1) {
      out.damage *= crit(Math.max(1, ctx.effort - (c.critFrom - 1))) / crit(ctx.effort);
    }
  },
  // Skarr's ice shards: spin 100+ rpm to keep your legs from freezing and hurt him, ease
  // under 50% FTP to duck each volley.
  7(m, ctx, dt, out, b) {
    const c = R.shards;
    if (ctx.watts > 30 && !(ctx.cadence > 0)) m.noCadence = (m.noCadence || 0) + dt;
    else if (ctx.cadence > 0) m.noCadence = 0;
    const powerOnly = (m.noCadence || 0) >= c.noCadenceAfter;
    if (!powerOnly)
      out.damage *= clamp((ctx.cadence - c.zeroCadence) / (c.fullCadence - c.zeroCadence), 0, 1);
    m.next ??= c.first;
    m.n ??= 0;
    if (m.call == null && m.t >= m.next) {
      m.call = m.t;
      m.ducked = 0;
      out.events.push({ cue: 'windup', text: 'ICE SHARDS! Ease under 50% FTP to duck.' });
    }
    if (m.call != null) {
      if (ctx.effort < c.duckEffort) m.ducked = (m.ducked || 0) + dt;
      if (m.t + dt >= m.call + c.warn) {
        if ((m.ducked || 0) >= c.duckSeconds)
          out.events.push({ cue: 'counter', text: 'Ducked! The shards shatter on the road.' });
        else {
          out.hit = b.dps * c.hitSeconds;
          out.events.push({ cue: 'hit', text: 'The ice shards hit for ' + fmt(out.hit) + ' HP.' });
        }
        m.call = null;
        m.n++;
        m.next = m.t + c.gaps[m.n % c.gaps.length];
      }
    }
  },
  // Brannoc: one long climb. Crits and Spindle's dives are halved; every 5 minutes of
  // unbroken pedaling raises your damage a step.
  8(m, ctx, dt, out) {
    const c = R.boulder;
    if (ctx.effort < c.stopEffort) m.stopped = (m.stopped || 0) + dt;
    else m.stopped = 0;
    if (m.stopped >= c.stopSeconds) {
      if (m.streak >= c.step)
        out.events.push({ cue: 'hit', text: 'You stopped. The boulder slips: damage steps reset.' });
      m.streak = 0;
    } else {
      const before = Math.floor((m.streak || 0) / c.step);
      m.streak = (m.streak || 0) + dt;
      const after = Math.floor(m.streak / c.step);
      if (after > before && after <= c.maxSteps)
        out.events.push({
          cue: 'counter',
          text: 'Five more minutes carried! Damage +' + Math.round(after * c.stepBonus * 100) + '%.'
        });
    }
    const steps = Math.min(c.maxSteps, Math.floor((m.streak || 0) / c.step));
    if (ctx.effort > 1) out.damage *= (1 + (ctx.effort - 1) * c.critShare) / crit(ctx.effort);
    out.damage *= 1 + steps * c.stepBonus;
    out.dive *= c.critShare;
  },
  // Vharrok, the Storm Beneath: Rising, Lightning, Exhausted, plus the stagger.
  10(m, ctx, dt, out, b) {
    const c = R.storm;
    const share = b.max > 0 ? b.hp / b.max : 1;
    const phase = share > c.lightningAt ? 'rising' : share > c.exhaustedAt ? 'lightning' : 'exhausted';
    if (phase !== (m.phase || 'rising')) {
      m.phase = phase;
      m.since = m.t;
      out.events.push(
        phase === 'lightning'
          ? { cue: 'enrage', text: 'Vharrok takes to the sky. LIGHTNING: duck under 50% FTP when called.' }
          : {
              cue: 'enrage',
              text: 'Vharrok is EXHAUSTED. Sprint over 150% FTP in the windows to finish him.'
            }
      );
    }
    m.phase = phase;
    // Stagger: two surges over 120% FTP (3 s each) within 60 s.
    m.staggered = Math.max(0, (Number(m.staggered) || 0) - dt);
    m.cooldown = Math.max(0, (Number(m.cooldown) || 0) - dt);
    m.surges = (m.surges || []).filter(at => m.t - at <= c.staggerWithin);
    if (ctx.effort >= c.staggerEffort) {
      m.surge = (m.surge || 0) + dt;
      if (m.surge >= c.staggerSurgeSeconds && !m.counted) {
        m.counted = true;
        m.surges.push(m.t);
      }
    } else {
      m.surge = 0;
      m.counted = false;
    }
    if (!m.staggered && !m.cooldown && m.surges.length >= 2) {
      m.staggered = c.staggerFor;
      m.cooldown = c.staggerFor + c.staggerCooldown;
      m.surges = [];
      out.events.push({ cue: 'counter', text: 'STAGGER! Vharrok reels: double damage for 20 s.' });
    }
    if (phase === 'rising' && ctx.effort < c.risingEffort) {
      out.damage *= c.risingBelow;
      out.dive *= c.risingBelow;
    }
    if (phase === 'lightning') {
      const t = m.t - (m.since ?? m.t);
      m.next ??= t + c.strikeGaps[0];
      m.n ??= 0;
      if (m.call == null && t >= m.next) {
        m.call = t;
        m.ducked = 0;
        out.events.push({ cue: 'windup', text: 'LIGHTNING called! Ease under 50% FTP.' });
      }
      if (m.call != null) {
        if (ctx.effort < 0.5) m.ducked = (m.ducked || 0) + dt;
        if (t + dt >= m.call + c.strikeWarn) {
          if (m.ducked >= 2.5) out.events.push({ cue: 'counter', text: 'The bolt misses!' });
          else {
            out.hit = b.dps * c.strikeSeconds;
            out.events.push({ cue: 'hit', text: 'Lightning strikes for ' + fmt(out.hit) + ' HP.' });
          }
          m.call = null;
          m.n++;
          m.next = t + c.strikeGaps[m.n % c.strikeGaps.length];
        }
      }
    }
    if (phase === 'exhausted') {
      const pos = (m.t - (m.since ?? m.t)) % c.sprintEvery;
      const open = pos >= c.sprintEvery - c.sprintWindow;
      if (open !== !!m.window) {
        m.window = open;
        if (open) out.events.push({ cue: 'brace', text: 'An opening! Sprint over 150% FTP for 15 s.' });
      }
      if (open && ctx.effort >= c.sprintEffort) out.damage *= c.sprintMultiplier;
    }
    if (m.staggered) out.damage *= 2;
  }
};

function wallState(t) {
  const c = R.walls;
  let at = 0;
  for (let i = 0; ; i++) {
    const wall = c.wall[i % c.wall.length];
    if (t < at + c.flat) return { onWall: false, left: at + c.flat - t, wall };
    at += c.flat;
    if (t < at + wall) return { onWall: true, left: at + wall - t, wall };
    at += wall;
  }
}

// Advance a chapter boss. ctx: { damage (rider damage per second, stamina included),
// dive (one Spindle dive landing this step, or 0), effort, watts, cadence, maxHP }.
export function advanceChapterBoss(battle, playerHP, ctx, dt, chapter = 1) {
  const b = normalize(battle, chapter);
  const m = b.mech;
  dt = Math.max(0, Number(dt) || 0);
  const c = {
    damage: Math.max(0, Number(ctx.damage) || 0),
    dive: Math.max(0, Number(ctx.dive) || 0),
    effort: Math.max(0, Number(ctx.effort) || 0),
    watts: Math.max(0, Number(ctx.watts) || 0),
    cadence: Math.max(0, Number(ctx.cadence) || 0)
  };
  c.baseDamage = c.damage;
  const out = base(m, c);
  const wasEnraged = m.t >= R.enrageAfter;
  RULES[m.rule]?.(m, c, dt, out, b);
  m.t += dt;
  if (!wasEnraged && m.t >= R.enrageAfter)
    out.events.push({ cue: 'enrage', text: b.name + ' is ENRAGED! Its attacks grow. Finish it!' });
  // Steady trade of blows, then one-off hits, heals and bursts.
  let hp = Math.max(1, playerHP);
  const outgoing = Math.max(0, out.damage) + (dt > 0 ? Math.max(0, out.dive) / dt : 0);
  const incoming = b.dps * out.attack;
  let bossHP = b.hp;
  const kill = outgoing > 0 ? bossHP / outgoing : Infinity,
    death = incoming > 0 ? (hp - 1) / incoming : Infinity;
  const slice = Math.min(dt, kill, death);
  bossHP = Math.max(0, bossHP - outgoing * slice);
  hp = Math.max(1, hp - incoming * slice);
  if (bossHP <= 1e-7) return done(b, m, 0, hp, 'win', out.events);
  if (death <= dt) return done(b, m, bossHP, 1, 'loss', out.events);
  if (out.burst) bossHP = Math.max(0, bossHP - out.burst);
  if (bossHP <= 1e-7) return done(b, m, 0, hp, 'win', out.events);
  const healShare = out.healShare || 0;
  bossHP = Math.min(b.max, bossHP + (m.rule === 5 ? healShare * b.max : out.heal));
  if (out.hit) {
    hp = Math.max(1, hp - out.hit);
    m.lastHit = Math.round(out.hit);
    if (hp <= 1) return done(b, m, bossHP, 1, 'loss', out.events);
  }
  return done(b, m, bossHP, hp, null, out.events);
}
function done(b, m, bossHP, hp, outcome, events) {
  return { battle: { ...b, hp: bossHP, mech: m }, hp, killed: 0, outcome, events };
}

// The trainer grade this boss wants right now (percent), for the parked boss fight.
export function bossGrade(battle) {
  const m = battle?.mech;
  if (!m) return 0;
  if (m.rule === 6) return wallState(m.t).onWall ? R.walls.grade : 0;
  if (m.rule === 8) return R.boulder.grade;
  if (m.rule === 10 && (m.phase || 'rising') === 'rising') return R.storm.risingGrade;
  return 0;
}

const clock = s => {
  const n = Math.max(0, Math.ceil(s));
  return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
};

// What the screen shows: a big instruction, a smaller detail line, a short label for the
// compact overlay and a tone for the prompt colour (attack | windup | brace | counter | enrage).
// During a timed effort with progress (Ironhoof's dodge, the shield crack) meter is that progress
// (0–1) and meterLabel names it, for the meter over the rider.
export function chapterBossView(battle, ftp = 250) {
  const m = battle?.mech || { rule: 4, t: 0 };
  const W = share => Math.round(share * ftp) + ' W';
  const enraged = m.t >= R.enrageAfter;
  const v = {
    tone: enraged ? 'enrage' : 'attack',
    grade: bossGrade(battle),
    skill: BOSS_SKILLS[m.rule] || ''
  };
  const set = (tone, big, small, label) =>
    Object.assign(v, { tone: enraged && tone === 'attack' ? 'enrage' : tone, big, small, label });
  switch (m.rule) {
    case 1:
      if (m.gap > 0)
        set(
          'windup',
          'BRIDGE THE GAP \xB7 OVER ' + W(R.chase.fastEffort),
          Math.round(m.gap) + '% GAP \xB7 NO DAMAGE OFF HIS WHEEL',
          'GAP ' + Math.round(m.gap) + '%'
        );
      else
        set(
          'attack',
          'ON HIS WHEEL \xB7 HIT HIM',
          'HE BOLTS AGAIN IN ' + clock((m.next ?? R.chase.first) - m.t),
          'ON WHEEL'
        );
      break;
    case 2: {
      const c = R.charge,
        pos = cycleTime(m.t, c.first, c.every);
      if (pos >= 0 && pos < c.warn)
        set(
          'windup',
          'CHARGE IN ' + Math.ceil(c.warn - pos),
          'GET READY TO SPRINT',
          'CHARGE ' + Math.ceil(c.warn - pos)
        );
      else if (pos >= c.warn && pos < c.warn + c.window)
        set(
          'brace',
          'SPRINT \xB7 OVER ' + W(c.effort) + ' \xB7 ' + clock(c.warn + c.window - pos),
          Math.floor(m.sprinted || 0) + ' OF ' + c.need + ' s TO DODGE',
          'SPRINT ' + clock(c.warn + c.window - pos)
        ) && Object.assign(v, { meter: Math.min(1, (m.sprinted || 0) / c.need), meterLabel: 'DODGE' });
      else {
        const left = m.t < c.first ? c.first - m.t : c.every - pos;
        set(
          'attack',
          'STEADY TEMPO \xB7 CHARGE IN ' + clock(left),
          'SPRINT OVER ' + W(c.effort) + ' WHEN HE CHARGES',
          'CHARGE IN ' + clock(left)
        );
      }
      break;
    }
    case 3:
      set(
        'attack',
        'OUTPACE HER HEALING',
        'SHE HEALS EVERY SECOND \xB7 TWICE AS FAST IF YOU STOP',
        'KEEP PEDALING'
      );
      break;
    case 4:
      if (m.cracked > 0)
        set(
          'counter',
          'SHIELD CRACKED \xB7 NO CAP \xB7 ' + clock(m.cracked),
          'EMPTY THE TANK',
          'CRACKED ' + clock(m.cracked)
        );
      else if ((m.surge || 0) > 0)
        set(
          'brace',
          'CRACKING \xB7 ' + Math.floor(m.surge) + ' OF ' + R.shield.crackSeconds + ' s',
          'HOLD OVER ' + W(R.shield.crackEffort),
          'CRACK ' + Math.floor(m.surge) + 's'
        ) && Object.assign(v, { meter: Math.min(1, m.surge / R.shield.crackSeconds), meterLabel: 'CRACK' });
      else
        set(
          'attack',
          'SHIELDED OVER ' + W(R.shield.cap),
          'STAY UNDER IT, OR HOLD ' + W(R.shield.crackEffort) + ' FOR 10 s TO CRACK IT',
          'SHIELD >' + W(R.shield.cap)
        );
      break;
    case 5: {
      const c = R.crew,
        every = c.on + c.off,
        pos = cycleTime(m.t, c.first, every);
      if (pos >= 0 && pos < c.on) {
        if (m.answered === true)
          set('counter', 'WAVE ANSWERED \xB7 ' + clock(c.on - pos), 'HOLD YOUR GROUND', 'ANSWERED');
        else if (m.answered === 'missed')
          set(
            'attack',
            'BANDITS ON YOU \xB7 ' + clock(c.on - pos),
            'REDD WAS PATCHED UP',
            'WAVE ' + clock(c.on - pos)
          );
        else
          set(
            'windup',
            'BANDITS! OVER ' + W(c.effort) + ' NOW',
            'ANSWER WITHIN ' + Math.max(0, Math.ceil(c.answerWithin + c.holdSeconds - pos)) + ' s',
            'SURGE NOW'
          );
      } else {
        const left = m.t < c.first ? c.first - m.t : every - pos;
        set(
          'attack',
          'NEXT WAVE IN ' + clock(left),
          'SURGE OVER ' + W(c.effort) + ' WHEN THEY COME',
          'WAVE IN ' + clock(left)
        );
      }
      break;
    }
    case 6: {
      const w = wallState(m.t);
      if (w.onWall)
        set(
          'brace',
          'WALL OF FIRE \xB7 CLIMB \xB7 ' + clock(w.left),
          'DAMAGE ONLY ON THE WALL \xB7 CRITS OVER ' + W(R.walls.critFrom),
          'WALL ' + clock(w.left)
        );
      else
        set(
          'attack',
          'SPIN EASY \xB7 WALL IN ' + clock(w.left),
          'NO DAMAGE ON THE FLAT',
          'WALL IN ' + clock(w.left)
        );
      break;
    }
    case 7: {
      const powerOnly = (m.noCadence || 0) >= R.shards.noCadenceAfter;
      if (m.call != null)
        set(
          'windup',
          'ICE SHARDS \xB7 DUCK UNDER ' +
            W(R.shards.duckEffort) +
            ' \xB7 ' +
            Math.ceil(m.call + R.shards.warn - m.t),
          'EASE OFF NOW',
          'DUCK!'
        );
      else
        set(
          'attack',
          powerOnly ? 'RIDE STEADY' : 'SPIN 100+ RPM',
          powerOnly ? 'NO CADENCE DATA: POWER ONLY' : 'SPIN TO STAY WARM \xB7 DUCK EACH VOLLEY',
          powerOnly ? 'STEADY' : 'SPIN 100+'
        );
      break;
    }
    case 8: {
      const c = R.boulder,
        steps = Math.min(c.maxSteps, Math.floor((m.streak || 0) / c.step));
      const next = steps >= c.maxSteps ? null : c.step - ((m.streak || 0) % c.step);
      set(
        'attack',
        'CARRY THE BOULDER \xB7 +' + Math.round(steps * c.stepBonus * 100) + '% DAMAGE',
        next ? 'NEXT STEP IN ' + clock(next) + ' \xB7 DON’T STOP' : 'FULL STRENGTH \xB7 DON’T STOP',
        'BOULDER +' + Math.round(steps * c.stepBonus * 100) + '%'
      );
      break;
    }
    case 10: {
      const c = R.storm,
        phase = m.phase || 'rising',
        st = m.staggered > 0 ? ' \xB7 STAGGERED x2' : '';
      if (phase === 'rising')
        set(
          m.staggered ? 'counter' : 'attack',
          'RISING \xB7 CLIMB OVER ' + W(c.risingEffort) + st,
          'TWO SURGES OVER ' + W(c.staggerEffort) + ' IN 60 s STAGGER HIM',
          'RISING'
        );
      else if (phase === 'lightning')
        m.call != null
          ? set('windup', 'LIGHTNING \xB7 DUCK UNDER ' + W(0.5), 'EASE OFF NOW', 'DUCK!')
          : set(
              m.staggered ? 'counter' : 'attack',
              'LIGHTNING STORM' + st,
              'DUCK EACH STRIKE \xB7 SURGE TWICE TO STAGGER',
              'LIGHTNING'
            );
      else
        m.window
          ? set(
              'brace',
              'SPRINT \xB7 OVER ' + W(c.sprintEffort) + ' \xB7 x' + c.sprintMultiplier + st,
              'FINISH HIM',
              'SPRINT x' + c.sprintMultiplier
            )
          : set(
              m.staggered ? 'counter' : 'attack',
              'EXHAUSTED' + st,
              'SPRINT WINDOWS EVERY MINUTE',
              'EXHAUSTED'
            );
      break;
    }
    default:
      set('attack', 'RIDE', '', 'BOSS');
  }
  if (enraged) {
    v.small = 'ENRAGED \xB7 ' + v.small;
    v.label = 'ENRAGED \xB7 ' + v.label;
  }
  return v;
}

// The same moment as the overlays' big prompt (fight-prompt.js): a word or two, a timer, one line.
export function chapterBossPrompt(battle, ftp = 250) {
  const m = battle?.mech || { rule: 4, t: 0 },
    W = share => Math.round(share * ftp) + ' W',
    until = (first, every) => (m.t < first ? first - m.t : every - cycleTime(m.t, first, every));
  let p = null;
  switch (m.rule) {
    case 1:
      p =
        m.gap > 0
          ? fightPrompt('push', 'CATCH HIM ' + Math.round(m.gap) + '%', 'OVER ' + W(R.chase.fastEffort))
          : fightPrompt('push', 'ATTACK', 'THEN HE BOLTS', { left: (m.next ?? R.chase.first) - m.t });
      break;
    case 2: {
      const c = R.charge,
        pos = cycleTime(m.t, c.first, c.every);
      if (pos >= 0 && pos < c.warn)
        p = fightPrompt('push', 'SPRINT IN', 'OVER ' + W(c.effort), { left: c.warn - pos });
      else if (pos >= c.warn && pos < c.warn + c.window)
        p = fightPrompt('push', 'SPRINT', 'OVER ' + W(c.effort) + ' \xB7 ' + Math.floor(m.sprinted || 0) + ' OF ' + c.need + ' s', {
          left: c.warn + c.window - pos
        });
      else p = fightPrompt('push', 'ATTACK', 'THEN SPRINT OVER ' + W(c.effort), { left: until(c.first, c.every) });
      break;
    }
    case 3:
      p = fightPrompt('push', 'ATTACK', 'DON’T STOP \xB7 SHE HEALS');
      break;
    case 4: {
      const c = R.shield;
      if (m.cracked > 0) p = fightPrompt('bonus', 'SHIELD DOWN', 'EMPTY THE TANK', { left: m.cracked });
      else if ((m.surge || 0) > 0)
        p = fightPrompt('push', 'CRACK IT', 'HOLD OVER ' + W(c.crackEffort), { left: c.crackSeconds - m.surge });
      else p = fightPrompt('push', 'SHIELD UP', 'HOLD ' + W(c.crackEffort) + ' ' + c.crackSeconds + ' s TO CRACK');
      break;
    }
    case 5: {
      const c = R.crew,
        pos = cycleTime(m.t, c.first, c.on + c.off);
      if (pos >= 0 && pos < c.on)
        p =
          m.answered === true || m.answered === 'missed'
            ? fightPrompt('push', 'ATTACK', m.answered === true ? 'WAVE ANSWERED' : 'BANDITS ON YOU', { left: c.on - pos })
            : fightPrompt('push', 'SURGE', 'BANDITS! OVER ' + W(c.effort), { left: c.answerWithin + c.holdSeconds - pos });
      else p = fightPrompt('push', 'ATTACK', 'THEN SURGE OVER ' + W(c.effort), { left: until(c.first, c.on + c.off) });
      break;
    }
    case 6: {
      const w = wallState(m.t);
      p = w.onWall
        ? fightPrompt('push', 'CLIMB', 'HURT HIM HERE \xB7 CRITS OVER ' + W(R.walls.critFrom), { left: w.left })
        : fightPrompt('ease', 'SPIN EASY', 'WALL COMING', { left: w.left, fill: 1 - w.left / R.walls.flat });
      break;
    }
    case 7: {
      const c = R.shards,
        powerOnly = (m.noCadence || 0) >= c.noCadenceAfter,
        left = m.call == null ? 0 : m.call + c.warn - m.t;
      if (m.call != null)
        p = fightPrompt('ease', 'DUCK', 'UNDER ' + W(c.duckEffort), { left, fill: 1 - left / c.warn });
      else
        p = powerOnly
          ? fightPrompt('push', 'RIDE STEADY', 'DUCK EACH VOLLEY')
          : fightPrompt('push', 'SPIN ' + c.fullCadence + '+', 'RPM \xB7 DUCK EACH VOLLEY');
      break;
    }
    case 8: {
      const c = R.boulder,
        steps = Math.min(c.maxSteps, Math.floor((m.streak || 0) / c.step)),
        next = steps >= c.maxSteps ? null : c.step - ((m.streak || 0) % c.step);
      p = fightPrompt(
        steps ? 'bonus' : 'push',
        steps ? '+' + Math.round(steps * c.stepBonus * 100) + '% DAMAGE' : 'DON’T STOP',
        next ? 'MORE DAMAGE IN ' + clock(next) : 'DON’T STOP'
      );
      break;
    }
    case 10: {
      const c = R.storm,
        phase = m.phase || 'rising',
        left = m.call == null ? 0 : m.call + c.strikeWarn - m.t;
      if (m.call != null)
        p = fightPrompt('ease', 'DUCK', 'UNDER ' + W(0.5), { left, fill: 1 - left / c.strikeWarn });
      else if (phase === 'exhausted' && m.window)
        p = fightPrompt('bonus', 'SPRINT', 'OVER ' + W(c.sprintEffort) + ' \xB7 ' + c.sprintMultiplier + 'X DAMAGE', {
          left: c.sprintEvery - ((m.t - (m.since ?? m.t)) % c.sprintEvery)
        });
      else if (m.staggered > 0) p = fightPrompt('bonus', '2X DAMAGE', 'STAGGERED', { left: m.staggered });
      else if (phase === 'rising')
        p = fightPrompt('push', 'CLIMB', 'OVER ' + W(c.risingEffort) + ' \xB7 SURGE TWICE');
      else if (phase === 'lightning') p = fightPrompt('push', 'ATTACK', 'DUCK EACH STRIKE');
      else
        p = fightPrompt('push', 'ATTACK', 'THEN SPRINT', {
          left: c.sprintEvery - c.sprintWindow - ((m.t - (m.since ?? m.t)) % c.sprintEvery)
        });
      break;
    }
    default:
      p = fightPrompt('push', 'ATTACK', 'HIT HARD');
  }
  if (m.t >= R.enrageAfter) p.hint = 'ENRAGED \xB7 ' + p.hint.split(' \xB7 ')[0];
  return p;
}

// What a rider who follows the mechanic would ride now (for the balance simulator and tests).
export function chapterBossAdvice(battle, baseEffort = 0.75) {
  const m = battle?.mech || { rule: 0, t: 0 };
  let effort = baseEffort,
    cadence = 90;
  if (m.rule === 1 && m.gap > 0) effort = 1.15;
  if (m.rule === 2) {
    const pos = cycleTime(m.t, R.charge.first, R.charge.every);
    if (pos >= R.charge.warn - 1 && pos < R.charge.warn + R.charge.window) effort = 1.6;
  }
  if (m.rule === 4) effort = Math.min(baseEffort + 0.15, 1.05);
  if (m.rule === 5) {
    const every = R.crew.on + R.crew.off,
      pos = cycleTime(m.t, R.crew.first, every);
    if (pos >= 0 && pos < R.crew.answerWithin + R.crew.holdSeconds && m.answered !== true) effort = 1.2;
  }
  if (m.rule === 6) effort = wallState(m.t).onWall ? 1.1 : 0.55;
  if (m.rule === 7) {
    cadence = 102;
    if (m.call != null) effort = 0.4;
  }
  if (m.rule === 10) {
    const phase = m.phase || 'rising';
    if (phase === 'rising') effort = Math.max(baseEffort, 0.9);
    if (phase === 'lightning' && m.call != null) effort = 0.4;
    if (phase === 'exhausted' && m.window) effort = 1.6;
  }
  return { effort, cadence };
}

// Right-now multipliers for the screen: how much of the rider's damage lands, and the boss's
// steady attack as a multiple of its base. Runs the rule on a copy; nothing changes.
export function bossFactors(battle, { effort = 0, cadence = 0, watts = 0 } = {}) {
  const b = normalize(battle, battle?.mech?.chapter);
  const m = JSON.parse(JSON.stringify(b.mech));
  const ctx = { damage: 1, dive: 1, effort, cadence, watts, baseDamage: 1 };
  const out = base(m, ctx);
  RULES[m.rule]?.(m, ctx, 0, out, b);
  return { damage: Math.max(0, out.damage), dive: Math.max(0, out.dive), attack: out.attack };
}
