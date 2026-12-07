// Cycle Quest balance check: plays all five chapters (with their mini-bosses) with the real game rules for three
// kinds of riders and prints one row per chapter. Run: npm run simulate:quest
// Exits non-zero if any rider cannot finish, so tuning mistakes are caught before release.
// The rider model: steady effort with small wobbles; after a win it heals 20% under 60% HP, else
// takes the coins (rewards.js, market.js) and buys the best parts it can at each chapter start; level-ups
// heal fully, and a lost chapter boss is retried after an hour of Freeroam grinding.
// Chapter bosses have a fixed level per chapter (combat.chapterBossLevel).
import { loadQuestModule } from '../tests/quest-loader.mjs';

const progression = await loadQuestModule('progression.js');
const combat = await loadQuestModule('combat.js');
const rewards = await loadQuestModule('rewards.js');
const market = await loadQuestModule('market.js');
const { CHAPTER_COUNT, chapterMiles, chapterMiniBoss } = await loadQuestModule('chapters.js');
const stamina = await loadQuestModule('stamina.js');
const mechanics = await loadQuestModule('boss-mechanics.js');
const techs = await loadQuestModule('techs.js');

export const RIDERS = {
  casual: { label: 'Casual (62% FTP, 14 mph)', effort: 0.62, mph: 14 },
  typical: { label: 'Typical (75% FTP, 17 mph)', effort: 0.75, mph: 17 },
  strong: { label: 'Strong (88% FTP, 21 mph)', effort: 0.88, mph: 21 },
  // Rides easy between fights, then attacks every battle with 1-minute surges at 125% FTP
  // and 1-minute recoveries at 60%. Exercises the stamina bar and the exhausted penalty.
  intervals: {
    label: 'Intervals (65% FTP riding, 125%/60% surges in battle, 16 mph)',
    effort: 0.65,
    mph: 16,
    battleEffort: t => (Math.floor(t / 60) % 2 === 0 ? 1.25 : 0.6)
  }
};
const FTP = 250; // any value works: enemy HP is scaled to the rider's FTP

export function simulate(rider, opts = {}) {
  const { seed = 7, chapters = CHAPTER_COUNT, followBoss = true } = opts;
  let rng = seed;
  const random = () => (rng = (rng * 16807) % 2147483647) / 2147483647;
  const s = {
    coins: 0,
    xp: 0,
    hp: progression.baseMaxHP(1),
    stamina: stamina.STAMINA.max,
    chapterEncounter: null
  };
  const level = () => progression.levelFromXP(s.xp);
  const bonus = part => market.partBonus(s, 'you', part) / 100;
  const maxHP = () => Math.round(progression.baseMaxHP(level()) * (1 + bonus('frame')));
  const staminaK = () => progression.staminaEfficiency(level()) / (1 - bonus('saddle'));
  const award = xp => {
    const before = level();
    s.xp += xp;
    if (level() > before) s.hp = maxHP(); // level-ups fully heal
  };
  const watts = (effort = rider.effort) => FTP * effort * (0.9 + 0.2 * random());
  let exhaustedSeconds = 0;
  // Techs and the party (techs.js): level gates for crits, stagger and heavy hits; Maren's
  // heals from Chapter 3 on, Dame Tamsin's share of each hit from Chapter 5 (conservative:
  // they actually join part-way through Chapters 2 and 4).
  let chapterNow = 1;
  function fight(battle) {
    let seconds = 0;
    const tech = {};
    for (;;) {
      // Summit bosses: ease off to 60% FTP for each brace and push 20% harder in the counter.
      // Chapter bosses: follow the boss's mechanic (or ignore it with followBoss: false).
      const phase = battle.kind === 'summit' ? combat.bossPhase(battle).phase : null;
      const base = rider.battleEffort ? rider.battleEffort(seconds) : rider.effort;
      const advice =
        battle.kind === 'boss' && followBoss
          ? mechanics.chapterBossAdvice(battle, base)
          : { effort: base, cadence: 85 };
      const w = watts(
        phase === 'brace' ? Math.min(base, 0.6) : phase === 'counter' ? base * 1.2 : advice.effort
      );
      s.stamina = stamina.advanceStamina(s.stamina, w / FTP, 1, staminaK());
      if (stamina.isExhausted(s.stamina)) exhaustedSeconds++;
      const unlock = techs.techUnlocks(level()),
        party = techs.partyFor(chapterNow, {}),
        foe = battle.enemies?.find(e => e.hp > 0) || battle;
      const baseDamage =
        combat.riderDamagePerSecond(w, FTP, { crit: unlock.crit }) *
        stamina.staminaDamageMultiplier(s.stamina);
      const t = techs.tickTechs(tech, {
        level: level(),
        effort: w / FTP,
        cadence: advice.cadence,
        grade: 0,
        dt: 1,
        damage: baseDamage,
        foeShare: foe.max > 0 ? foe.hp / foe.max : 1,
        foeMax: foe.max || 0,
        foeDPS: foe.dps || battle.dps || 0,
        kind: battle.kind,
        group: Array.isArray(battle.enemies) && battle.form !== 'horde',
        party,
        maxHP: maxHP(),
        hpShare: s.hp / maxHP()
      });
      tech.guard = (tech.guard || 0) + t.guard;
      const damage = baseDamage * (1 + bonus('wheels')) * t.multiplier + t.blow;
      const hpBefore = s.hp;
      const out =
        battle.kind === 'enemy'
          ? combat.advanceBattle(battle, s.hp, damage, 1, {
              effort: w / FTP,
              stagger: unlock.stagger,
              heavy: unlock.heavy
            })
          : battle.kind === 'boss'
            ? mechanics.advanceChapterBoss(
                battle,
                s.hp,
                { damage, dive: 0, effort: w / FTP, watts: w, cadence: advice.cadence },
                1,
                battle.mech?.chapter
              )
            : combat.advanceBossBattle(battle, s.hp, damage, 1, {
                watts: w,
                cadence: 85,
                effort: w / FTP,
                maxHP: maxHP(),
                stagger: unlock.stagger
              });
      const taken = Math.max(0, hpBefore - out.hp);
      if (taken > 0) {
        const shared = party.knight ? taken * techs.TECH.knightShare : 0,
          saved = shared + (taken - shared) * bonus('tires'),
          guarded = Math.min(tech.guard, taken - saved);
        tech.guard -= guarded;
        out.hp = Math.min(maxHP(), out.hp + saved + guarded);
        if (out.outcome === 'loss' && out.hp > 1.5) out.outcome = null;
      }
      if (t.heal > 0 && out.outcome !== 'loss') out.hp = Math.min(maxHP(), out.hp + t.heal);
      battle = out.battle;
      s.hp = out.hp;
      award(progression.RIDING_XP_PER_SECOND);
      seconds++;
      if (out.outcome) return { won: out.outcome === 'win', seconds, battle };
    }
  }
  function settle(result, battle) {
    if (result.won) {
      // The heal-or-coins choice: the game suggests heal under SMART_HEAL_BELOW% HP, else coins.
      const reward = rewards.battleRewards(battle);
      award(reward.xp);
      if ((s.hp / maxHP()) * 100 < rewards.SMART_HEAL_BELOW)
        s.hp = Math.min(maxHP(), s.hp + Math.round((maxHP() * reward.healPercent) / 100));
      else s.coins += market.coinsForWin(reward.xp);
    } else {
      s.hp = Math.round((maxHP() * rewards.HEALING.lossHPPercent) / 100);
    }
  }
  const rows = [];
  for (let chapter = 1; chapter <= chapters; chapter++) {
    chapterNow = chapter;
    // Shopping at the start of each chapter: the best tier each part's coins allow, in order.
    if (opts.gear !== false)
      for (const part of ['wheels', 'frame', 'tires', 'saddle'])
        for (let tier = market.TIERS.length - 1; tier >= 0; tier--)
          if (market.buyPart(s, 'you', part, tier).ok) break;
    exhaustedSeconds = 0;
    let miles = 0,
      seconds = 0,
      next = combat.encounterDelay(false, random),
      wins = 0,
      losses = 0,
      fightSeconds = 0,
      lowHP = 0,
      miniAt = chapterMiniBoss(chapter) ? chapterMiles(chapter) * chapterMiniBoss(chapter).share : Infinity;
    const miniLog = [];
    const startLevel = level();
    while (miles < chapterMiles(chapter)) {
      seconds++;
      // The mid-chapter mini-boss: a loss means a rematch 2 miles on.
      if (miles >= miniAt) {
        const mini = combat.makeBattle('boss', { chapter, mini: true }),
          result = fight(mini);
        seconds += result.seconds;
        miniLog.push(
          (result.won ? 'W ' + Math.round((100 * s.hp) / maxHP()) + '%' : 'L') +
            ' ' +
            Math.round(result.seconds / 60) +
            'm'
        );
        settle(result, mini);
        if (result.won) s.hp = maxHP();
        miniAt = result.won ? Infinity : miles + 2;
      }
      miles += rider.mph / 3600;
      award(progression.RIDING_XP_PER_SECOND);
      s.stamina = stamina.advanceStamina(s.stamina, rider.effort, 1, staminaK());
      s.hp = Math.min(maxHP(), s.hp + rewards.regenPerSecond(maxHP(), rider.effort));
      if (--next > 0) continue;
      if (s.hp < (maxHP() * rewards.HEALING.encounterMinPercent) / 100) {
        next = 30;
        lowHP += 30;
        continue;
      }
      next = combat.encounterDelay(false, random);
      const roll = random(),
        count = roll < 0.1 ? 3 : roll < 0.3 ? 2 : 1,
        fights = [];
      const picked = combat.chapterEncounterGroup(chapter, s.chapterEncounter, count, random);
      s.chapterEncounter = picked.state;
      for (const monsterId of picked.monsterIds)
        fights.push(
          combat.makeBattle('enemy', {
            chapter,
            level: combat.encounterLevel(chapter, miles, random),
            monsterId
          })
        );
      const group = combat.enemyGroup(fights),
        result = fight(group);
      fightSeconds += result.seconds;
      seconds += result.seconds;
      result.won ? wins++ : losses++;
      settle(result, group);
    }
    let attempts = 0,
      beaten = false,
      lastBossLevel = 0;
    const bossLog = [];
    while (!beaten && attempts < 6) {
      attempts++;
      const recover = Math.max(0, (0.9 * maxHP() - s.hp) / rewards.regenPerSecond(maxHP(), rider.effort));
      seconds += recover;
      award(Math.round(recover * progression.RIDING_XP_PER_SECOND));
      s.hp = Math.max(s.hp, 0.9 * maxHP());
      const bossLevel = combat.chapterBossLevel(chapter),
        boss = combat.makeBattle('boss', { chapter, level: bossLevel }),
        result = fight(boss);
      seconds += result.seconds;
      const hpLeft = Math.round((100 * s.hp) / maxHP());
      settle(result, boss);
      lastBossLevel = bossLevel + (result.won ? '' : ' (lost)');
      bossLog.push(
        bossLevel + (result.won ? ' W ' + hpLeft + '%' : ' L') + ' ' + Math.round(result.seconds / 60) + 'm'
      );
      beaten = result.won;
      if (!beaten) {
        seconds += 3600;
        award(3600 * progression.RIDING_XP_PER_SECOND * 1.5);
      } // an hour of Freeroam grinding
    }
    rows.push({
      chapter,
      hours: +(seconds / 3600).toFixed(1),
      level: startLevel + '→' + level(),
      enemyLevels: combat.chapterLevels(chapter, 0).min + '–' + combat.chapterLevels(chapter, 99).max,
      bossLevel: lastBossLevel,
      winRate: Math.round((100 * wins) / Math.max(1, wins + losses)) + '%',
      avgFight: Math.round(fightSeconds / Math.max(1, wins + losses)) + 's',
      lowHPMinutes: Math.round(lowHP / 60),
      exhaustedMin: Math.round(exhaustedSeconds / 60),
      bossTries: beaten ? attempts : 'FAILED',
      miniBoss: miniLog.join(' → '),
      bossFights: bossLog.join(' → '),
      coins: s.coins,
      gear: ['wheels', 'frame', 'tires', 'saddle'].map(p => s.gear?.you?.[p] ?? -1).join('')
    });
    if (!beaten) break;
  }
  return rows;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  let failed = false;
  const ignore = process.argv.includes('--ignore-boss-mechanics');
  if (ignore) console.log('Riders IGNORE each chapter boss mechanic (steady effort).');
  for (const [id, rider] of Object.entries(RIDERS)) {
    const rows = simulate(rider, { followBoss: !ignore });
    console.log('\n' + rider.label);
    console.table(rows);
    if (rows.length < CHAPTER_COUNT || rows.some(r => r.bossTries === 'FAILED')) {
      failed = true;
      console.error(id + ' rider could not finish');
    }
  }
  process.exit(failed ? 1 : 0);
}
