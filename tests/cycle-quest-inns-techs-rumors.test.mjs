import test from 'node:test';
import assert from 'node:assert/strict';
import { loadQuestModule } from './quest-loader.mjs';
import { QUEST_ASSETS } from '../cycle-quest/assets.js';

const inns = await loadQuestModule('inns.js');
const techs = await loadQuestModule('techs.js');
const rumors = await loadQuestModule('rumors.js');
const combat = await loadQuestModule('combat.js');
const { CHAPTER_COUNT, chapterMiles } = await loadQuestModule('chapters.js');
const { STORY_SCENES } = await loadQuestModule('story-text.js');

test('the new modules are served', () => {
  for (const name of ['inns.js', 'techs.js', 'rumors.js'])
    assert.equal(QUEST_ASSETS[name], 'text/javascript; charset=utf-8', name);
});

test('inns stand every 10–15 miles and a mile before each boss', () => {
  for (let ch = 1; ch <= CHAPTER_COUNT; ch++) {
    const list = inns.chapterInns(ch),
      length = chapterMiles(ch);
    assert.equal(list.at(-1).mile, length - 1, 'chapter ' + ch + ' has an inn before the boss');
    let last = 0;
    for (const inn of list) {
      assert(inn.mile - last <= 15, 'chapter ' + ch + ' gap at ' + inn.mile);
      assert(inn.name && !/Roadside|Last Inn/.test(inn.name), 'chapter ' + ch + ' inn is named');
      last = inn.mile;
    }
  }
  assert.deepEqual(
    inns.chapterInns(1).map(i => i.mile),
    [10, 20, 29]
  );
  assert.equal(inns.innPassed(1, 9.9, 10.1).name, 'The Gull & Anchor');
  assert.equal(inns.innPassed(1, 10.1, 12), null);
  // A fall wakes you at the last inn reached this chapter, or the chapter's start.
  assert.equal(inns.wakeMile(1, { chapter: 1, mile: 20 }, 24.6), 20);
  assert.equal(inns.wakeMile(2, { chapter: 1, mile: 20 }, 6), 0);
  assert.equal(inns.innName(1, 0), 'the road’s start');
  assert.equal(inns.nextInn(1, 20).mile, 29);
});

test('levels unlock crits, the stagger bar and heavy hits, one at a time', () => {
  assert.deepEqual(techs.techUnlocks(2), { crit: false, stagger: false, heavy: false });
  assert.deepEqual(techs.techUnlocks(3), { crit: true, stagger: false, heavy: false });
  assert.deepEqual(techs.techUnlocks(12), { crit: true, stagger: true, heavy: false });
  assert.deepEqual(techs.techUnlocks(25), { crit: true, stagger: true, heavy: true });
  assert.deepEqual(
    techs.newTechs(2, 6).map(t => t.id),
    ['power-strike', 'spin-slash']
  );
  // Without crits, 400 W at a 250 W FTP is just 400 damage.
  assert.equal(combat.riderDamagePerSecond(400, 250, { crit: false }), 400);
  assert.equal(combat.riderDamagePerSecond(400, 250), 400 * 1.6);
  // A locked stagger bar never moves; a locked heavy hit never winds up.
  const foe = {
    kind: 'enemy',
    name: 'TROLL',
    monsterId: 'troll',
    hp: 1e6,
    max: 1e6,
    dps: 1,
    level: 5,
    reward: 1
  };
  let out = combat.advanceBattle(foe, 100, 10, 30, { effort: 2, stagger: false, heavy: false });
  assert.equal(out.battle.stagger, undefined);
  assert.equal(out.battle.heavy, undefined);
  out = combat.advanceBattle(foe, 100, 10, 30, { effort: 2 });
  assert.ok(out.battle.stagger);
});

test('techs fire from how you ride', () => {
  const run = (state, input, seconds) => {
    const events = [];
    let heal = 0,
      blow = 0,
      splash = 0;
    for (let t = 0; t < seconds; t++) {
      const out = techs.tickTechs(state, { dt: 1, damage: 100, maxHP: 1000, hpShare: 1, ...input });
      events.push(...out.events.map(e => e.id));
      heal += out.heal;
      blow += out.blow;
      splash += out.splash;
    }
    return { events, heal, blow, splash };
  };
  // Power Strike: 5 s above 120% FTP, once unlocked.
  assert.deepEqual(run({}, { level: 2, effort: 1.3 }, 5).events, []);
  const strike = run({}, { level: 3, effort: 1.3 }, 5);
  assert.deepEqual(strike.events, ['power-strike']);
  assert.equal(strike.blow, 300);
  // Spin Slash sweeps a group.
  const spin = run({}, { level: 6, effort: 0.7, cadence: 105, group: true }, 10);
  assert(spin.events.includes('spin-slash'));
  assert.equal(spin.splash, 400);
  // Second Wind heals once a minute; with Maren it is Maren's Mend.
  const wind = run({}, { level: 16, effort: 0.4 }, 80);
  assert.equal(wind.events.filter(e => e === 'second-wind').length, 1);
  assert.equal(wind.heal, 120);
  assert.equal(run({}, { level: 16, effort: 0.4, party: { healer: true } }, 16).heal, 200);
  // Maren rescues you under 40% HP, then waits 90 s.
  const rescue = run({}, { level: 1, effort: 0.7, party: { healer: true }, hpShare: 0.3 }, 100);
  assert.equal(rescue.events.filter(e => e === 'heal').length, 2);
  // The finisher never ends a chapter boss.
  assert(!run({}, { level: 30, effort: 1.4, foeShare: 0.1, kind: 'boss' }, 5).events.includes('finisher'));
  assert.ok(techs.tickTechs({ fin: 2.5 }, { level: 30, effort: 1.4, foeShare: 0.1, dt: 1 }).finish);
});

test('Maren joins in Chapter 2 and Dame Tamsin in Chapter 4, in the story', () => {
  assert.deepEqual(techs.partyFor(1, {}), { healer: false, knight: false });
  assert.deepEqual(techs.partyFor(2, { '2-the-apprentice': true }), { healer: true, knight: false });
  assert.deepEqual(techs.partyFor(5, {}), { healer: true, knight: true });
  for (const role of ['healer', 'knight'])
    assert.ok(
      STORY_SCENES.some(s => s.id === techs.PARTY[role].joinScene),
      role + ' has a joining scene'
    );
  const vow = STORY_SCENES.find(s => s.id === '4-a-knight-s-thanks');
  assert.match(vow.text.join(' '), /Tamsin/);
});

test('rumors come one by one and secrets are found by riding', () => {
  const state = {},
    r = rumors.rumorsFor(state);
  const first = rumors.tellRumor(r, 'note');
  assert.match(first, /^A note outside your door reads/);
  assert.deepEqual(r.heard, ['steady-days']);
  assert.match(rumors.tellRumor(r, 'sign'), /signpost/);
  assert.equal(r.heard.length, 2);
  // A riding streak counts days in a row ending today.
  const day = d => new Date(2026, 11, d, 12);
  for (const d of [1, 2, 3, 4]) rumors.markRideDay(r, day(d));
  assert.equal(rumors.markRideDay(r, day(5)), 5);
  assert.equal(rumors.markRideDay(r, day(7)), 1);
  // 150% FTP for a minute finds the Lionheart Medal, once.
  const track = {};
  let found = [];
  for (let t = 0; t < 60; t++)
    found.push(...rumors.tickSecrets(r, track, { dt: 1, effort: 1.6, cadence: 90 }));
  assert.deepEqual(
    found.map(x => x.id),
    ['brave-minute']
  );
  assert.deepEqual(rumors.tickSecrets(r, track, { dt: 1, effort: 1.6, cadence: 90 }), []);
  // The steepest grade of a route.
  assert.equal(
    Math.round(
      rumors.steepestGrade({
        points: [
          { d: 0, e: 0 },
          { d: 100, e: 2 },
          { d: 200, e: 10 }
        ]
      })
    ),
    8
  );
});

test('on a descent no rumor asks for watts', () => {
  const r = rumors.rumorsFor({});
  r.heard = ['steady-days'];
  assert.doesNotMatch(rumors.tellRumor(r, 'sign', { descending: true }), /FTP/);
  assert.ok(!r.heard.includes('brave-minute'));
  assert.match(rumors.tellRumor(r, 'sign'), /150% FTP/);
  // Only power rumors left: nothing is told on the descent.
  for (const x of rumors.RUMORS) if (!x.power) r.found[x.id] = 1;
  assert.equal(rumors.tellRumor(r, 'note', { descending: true }), null);
});
