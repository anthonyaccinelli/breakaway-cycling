/* Spokebound pets: Spindlkin creatures as buddies in Chainring Dungeons.
 *
 * A captured Spindlkin creature can be the rider's buddy. Its temperament sets a small passive
 * boon and one move per boss phase; rarity scales the passive boon (+10% / +20% / +30% of the
 * base) and so does its Spindlkin buddy level (up to +50% at level 10). Moves are the same at
 * every rarity. Temperaments and rarities follow the patch spec (every temperament has all four
 * rarities).
 *
 * Reads Spindlkin's collection (spokemon-caught-v1) and never writes it. The chosen buddy is
 * kept under its own key, so Spindlkin's own buddy choice is untouched.
 * Plain script: defines globalThis.RidePets. Keep the copies in every repo identical.
 */
(function (root) {
  'use strict';
  var KEY = 'ride-breakaway.pet.v1';
  var CAUGHT = 'spokemon-caught-v1';

  var TEMPERAMENTS = {
    gentle: { name: 'Gentle', ride: 'ride gently', role: 'Healer', boon: 4, boonText: 'healing received', boonSign: '+',
      move: 'Mend', moveText: 'Heals the lowest-health rider for 15% of max health.' },
    shy: { name: 'Shy', ride: 'smooth and steady', role: 'Tank', boon: 3, boonText: 'damage taken', boonSign: '\u2212',
      move: 'Veil', moveText: 'Blocks one big boss hit on its rider.' },
    stubborn: { name: 'Stubborn', ride: 'hold strong', role: 'Tank or DPS', boon: 5, boonText: 'stagger build', boonSign: '+',
      move: 'Dig In', moveText: 'A missed \u201chold above\u201d check still counts if the rider reached 90% of it.' },
    curious: { name: 'Curious', ride: 'easy and brisk, long switches', role: 'Any role', boon: 2, boonText: 's earlier boss warnings', boonSign: '', boonUnit: 's',
      move: 'Light the Way', moveText: 'Frees one rider from a stun, such as a Ghost Wisp.' },
    playful: { name: 'Playful', ride: 'easy and brisk, quick switches', role: 'DPS', boon: 3, boonText: 'job and combo progress', boonSign: '+',
      move: 'Pounce', moveText: 'Fills the rider\u2019s combo or burst bar at once.' }
  };
  var ORDER = ['gentle', 'shy', 'stubborn', 'curious', 'playful'];
  var RARITY = { common: 1, uncommon: 1.1, rare: 1.2, mystic: 1.3 };
  var RARITY_ORDER = ['common', 'uncommon', 'rare', 'mystic'];

  // id: [name, rarity, temperament, accent colour, art file]
  var PETS = {
    dear: ['Dear', 'common', 'gentle', '#dfaa73'],
    fernie: ['Fernie', 'common', 'gentle', '#58bd49'],
    slowroll: ['Slowroll', 'common', 'gentle', '#9db58a'],
    'pb-jelly': ['PB Jelly', 'common', 'gentle', '#c06ad0'],
    barkbud: ['Barkbud', 'uncommon', 'gentle', '#b99465'],
    fernbro: ['Fernbro', 'rare', 'gentle', '#71c870'],
    mooncap: ['Mooncap', 'mystic', 'gentle', '#bcaedb'],
    sandsneak: ['Sandsneak', 'common', 'shy', '#d99a52'],
    shrewbat: ['Shrewbat', 'uncommon', 'shy', '#ab8d69'],
    shroomble: ['Shroomble', 'rare', 'shy', '#a997d6'],
    hushowl: ['Hushowl', 'rare', 'shy', '#a77b4f'],
    lumiwing: ['Lumiwing', 'mystic', 'shy', '#f4cd66'],
    mossgob: ['Bob Moss', 'common', 'stubborn', '#78bd61', 'bob-moss'],
    seaswole: ['Seaswole', 'common', 'stubborn', '#e8e8e8'],
    volcamel: ['Volcamel', 'uncommon', 'stubborn', '#e0874a'],
    germwhale: ['Germwhale', 'rare', 'stubborn', '#9ccf9a'],
    starfern: ['Starfern', 'mystic', 'stubborn', '#b4d9c2'],
    pipcone: ['Pipcone', 'common', 'curious', '#b9874e'],
    sapsqueak: ['Sapsqueak', 'common', 'curious', '#e1b568'],
    scorpiyo: ['ScorpiYo', 'common', 'curious', '#e0c27a'],
    sealine: ['Sealine', 'uncommon', 'curious', '#d6a46b'],
    'mr-snake': ['Mr. Snake', 'rare', 'curious', '#85c879'],
    lanternmoth: ['Lanternmoth', 'mystic', 'curious', '#e9c25a'],
    peary: ['Peary', 'common', 'playful', '#14e628'],
    hedgie: ['Hedgie', 'common', 'playful', '#63b750'],
    pebblepup: ['Pebblepup', 'common', 'playful', '#a9a9a9'],
    krablegs: ['Krablegs', 'uncommon', 'playful', '#d8402e'],
    oktokin: ['Oktokin', 'rare', 'playful', '#a873c8'],
    sketi: ['Sketi', 'mystic', 'playful', '#cfe3f2']
  };
  var ALIAS = { 'bob-moss': 'mossgob' };

  function storage() {
    try {
      return root.localStorage || null;
    } catch (e) {
      return null;
    }
  }
  // Spindlkin's friendship curve: level = floor(sqrt(xp / 120)) + 1
  function buddyLevel(xp) {
    return Math.floor(Math.sqrt(Math.max(0, Number(xp) || 0) / 120)) + 1;
  }
  // Up to +50% at buddy level 10.
  function buddyScale(level) {
    return 1 + 0.5 * Math.min(Math.max(0, (Number(level) || 1) - 1), 9) / 9;
  }
  function round1(n) {
    return Math.round(n * 10) / 10;
  }

  function info(id, xp) {
    id = ALIAS[id] || id;
    var p = PETS[id];
    if (!p) return null;
    var t = TEMPERAMENTS[p[2]],
      level = buddyLevel(xp),
      boon = round1(t.boon * RARITY[p[1]] * buddyScale(level));
    return {
      id: id,
      name: p[0],
      rarity: p[1],
      temperament: p[2],
      temperamentName: t.name,
      ride: t.ride,
      role: t.role,
      accent: p[3],
      art: '/spindlkin/pedalkin/creatures/' + (p[4] || id) + '.png',
      level: level,
      boon: boon,
      boonLabel: t.boonUnit === 's' ? boon + t.boonText : t.boonSign + boon + '% ' + t.boonText,
      move: t.move,
      moveText: t.moveText
    };
  }

  /** Spindlkin creatures this browser has caught: [{ id, count, xp }]. */
  function caught() {
    var s = storage();
    if (!s) return [];
    try {
      var a = JSON.parse(s.getItem(CAUGHT) || '[]');
      if (!Array.isArray(a)) return [];
      var out = {};
      for (var i = 0; i < a.length; i++) {
        var r = a[i],
          id = r && ALIAS[r.id] ? ALIAS[r.id] : r && r.id;
        if (!id || !PETS[id] || !(Number(r.count) > 0)) continue;
        var prev = out[id];
        out[id] = { id: id, count: (prev ? prev.count : 0) + Number(r.count), xp: Math.max(prev ? prev.xp : 0, Number(r.xp) || 0) };
      }
      return Object.keys(out).map(function (k) {
        return out[k];
      });
    } catch (e) {
      return [];
    }
  }

  /** Every pet in catalogue order, with caught: true/false and its stats for this rider. */
  function roster() {
    var have = {};
    caught().forEach(function (c) {
      have[c.id] = c;
    });
    var list = [];
    ORDER.forEach(function (t) {
      RARITY_ORDER.forEach(function (r) {
        Object.keys(PETS).forEach(function (id) {
          if (PETS[id][2] !== t || PETS[id][1] !== r) return;
          var c = have[id],
            p = info(id, c ? c.xp : 0);
          p.caught = !!c;
          p.count = c ? c.count : 0;
          list.push(p);
        });
      });
    });
    return list;
  }

  function current() {
    var s = storage(),
      id = null;
    try {
      id = s ? s.getItem(KEY) : null;
    } catch (e) {}
    if (!id) return null;
    var c = caught().filter(function (x) {
      return x.id === id;
    })[0];
    return c ? info(id, c.xp) : null;
  }
  function choose(id) {
    var s = storage();
    if (!s) return false;
    if (id == null) {
      s.removeItem(KEY);
      return true;
    }
    id = ALIAS[id] || id;
    if (!caught().some(function (c) {
      return c.id === id;
    })) return false;
    s.setItem(KEY, id);
    return true;
  }

  root.RidePets = {
    KEY: KEY,
    TEMPERAMENTS: TEMPERAMENTS,
    ORDER: ORDER,
    RARITY: RARITY,
    PETS: PETS,
    buddyLevel: buddyLevel,
    buddyScale: buddyScale,
    info: info,
    caught: caught,
    roster: roster,
    current: current,
    choose: choose
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
