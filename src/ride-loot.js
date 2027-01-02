/* Spokebound chests and loot (owner, Dec 28 2026). Nothing here has a name yet: items are shown by slot,
 * rarity and bonuses.
 *
 *   Chests   = one for every 20 minutes of riding with power (what is left over counts toward the next),
 *              one for each outdoor ride, one for every completed chainring and every chapter boss or World
 *              Tier guardian, and 1 in 3 mini-bosses and summit bosses. Opened on the character screen.
 *   Items    = ride-loot-items.js: 1,000, Rare to Legendary. Loot is an addition to the gear in a slot, two
 *              for each slot (owner, Dec 28), so 20 is all a rider can hold: there is no loot bag. A chest
 *              offers three pieces, each with its own rarity and for a different slot, and the rider keeps
 *              one (owner, Dec 28). They wait in hand until one is added or put in place of another piece,
 *              or all three are turned into the coins for the best one. A chest's odds are for its best piece. Of two with the same bonus only the stronger counts; every penalty counts.
 *   Strength = 100% to 150% of the item's bonuses, from the chainring or chapter the chest came from
 *              (ride chests: the rider's best). Penalties never grow.
 *   Fights   = fighter() keeps one rider's effects during a fight, once for Pedalborn and The Chainrings.
 *              Damage bonuses add to each other; they do not multiply.
 *
 * Plain script: defines globalThis.RideLoot. Load ride-loot-items.js first.
 */
(function (root) {
  'use strict';
  var KEY = 'spokebound.loot.v1', PEDALBORN = 'cycle-quest-character-v1';
  var ITEMS = root.RIDE_LOOT_ITEMS || [];
  var CHEST_SECONDS = 1200, PITY = 20, SPACES = 2, CHOICES = 3, MAX_CHESTS = 300, FITS = 2 / 3;
  var RARITIES = [
    { id: 'rare', name: 'Rare', color: '#7ee0ff', coins: 250 },
    { id: 'epic', name: 'Epic', color: '#b57cff', coins: 750 },
    { id: 'legendary', name: 'Legendary', color: '#ffd84a', coins: 2500 }
  ];
  var SLOTS = ['frame', 'wheels', 'saddle', 'tires', 'handlebars', 'helmet', 'gloves', 'tunic', 'shoes', 'socks'];
  var SLOT_NAMES = { frame: 'Frame', wheels: 'Wheels', saddle: 'Saddle', tires: 'Tires', handlebars: 'Handlebars', helmet: 'Helmet', gloves: 'Gloves', tunic: 'Tunic', shoes: 'Shoes', socks: 'Socks' };

  /* in: the games a bonus works in (f = both fighting games, p = Pedalborn, c = The Chainrings,
     s = Spindlkin, a = every ride). # is the value. no: the wording of a penalty.
     n: its short name, where boosts are compared. */
  var EFFECTS = {
    dmg: { in: 'f', n: 'Damage', t: '+#% damage', no: '−#% damage' },
    boss: { in: 'f', n: 'Damage to bosses', t: '+#% damage to bosses' },
    climb: { in: 'f', n: 'Damage on climbs', t: '+#% damage on climbs of 3% or more, and in the second phase of a Chainrings boss' },
    sprint: { in: 'f', n: 'Damage above 120% FTP', t: '+#% damage while you ride above 120% FTP' },
    tempo: { in: 'f', n: 'Damage at 76% to 90% FTP', t: '+#% damage while you ride at 76% to 90% FTP' },
    crit: { in: 'f', n: 'Triple hit chance', t: '#% chance each second to hit for triple damage' },
    critdmg: { in: 'f', n: 'Triple hit damage', t: 'Triple hits land #% harder, with 5% more chance of one each second' },
    execute: { in: 'f', n: 'Damage to weak enemies', t: '+#% damage to enemies under 30% health' },
    opener: { in: 'f', n: 'Damage to fresh enemies', t: '+#% damage to enemies over 80% health' },
    combo: { in: 'f', n: 'Damage per 30 s above 75% FTP', t: '+#% damage for every 30 s you stay above 75% FTP, up to 5 times' },
    berserk: { in: 'f', n: 'Damage while under 35% health', t: '+#% damage while you are under 35% health' },
    burn: { in: 'f', n: 'Burn damage', t: 'Burn: riding above FTP sets the enemy alight for #% more damage, for 8 s' },
    poison: { in: 'f', n: 'Poison damage', t: 'Poison: builds over 10 s above 90% FTP, up to #% more damage' },
    bleed: { in: 'f', n: 'Open wound damage', t: 'Triple hits open a wound: #% more damage for 6 s, with 5% more chance of one each second' },
    shock: { in: 'f', n: 'Lightning strike', t: 'Electric shock: every 20 s above 90% FTP, lightning deals # s of your damage at once' },
    doom: { in: 'f', n: 'Heavy blow every 60 s', t: 'Every 60 s of a fight, a blow deals # s of your damage at once' },
    ambush: { in: 'f', n: 'First blow', t: 'Your first blow of every fight deals # s of your damage at once' },
    thorns: { in: 'f', n: 'Strike back', t: 'Losing 10% health strikes back with # s of your damage' },
    hp: { in: 'f', n: 'Health', t: '+#% health', no: '−#% health' },
    dr: { in: 'f', n: 'Damage protection', t: '−#% damage taken', no: '+#% damage taken' },
    shield: { in: 'f', n: 'Starting shield', t: 'Start every fight with a shield worth #% of your health' },
    ward: { in: 'f', n: 'Shield every 30 s', t: 'Every 30 s of a fight, gain a shield worth #% of your health' },
    dodge: { in: 'f', n: 'Dodge chance', t: '#% chance each second to avoid all damage' },
    lastdr: { in: 'f', n: 'Protection under 35% health', t: '−#% damage taken while you are under 35% health' },
    steal: { in: 'f', n: 'Life steal', t: 'Life steal: every 10 s above 90% FTP in a fight heals #% of your health' },
    regen: { in: 'f', n: 'Healing every 10 s', t: 'Every 10 s of a fight heals #% of your health' },
    healing: { in: 'f', n: 'Healing received', t: '+#% healing received', no: '−#% healing received' },
    wind: { in: 'f', n: 'Health after a knockout', t: 'Once per ride, get back up from a knockout with #% health' },
    ice: { in: 'f', n: 'Ice touch', t: 'Ice touch: riding above 90% FTP chills the enemy, which hits #% softer for 8 s' },
    weaken: { in: 'f', n: 'Weaken by sprinting', t: '5 s above 120% FTP makes the enemy hit #% softer for 15 s' },
    freeze: { in: 'f', n: 'Freeze every 45 s', t: 'Every 45 s of a fight, the enemy freezes and can’t hurt you for # s' },
    stam: { in: 'p', n: 'Stamina saved', t: '−#% stamina drain in Pedalborn' },
    stamregen: { in: 'p', n: 'Stamina recovery', t: '+#% stamina recovery in Pedalborn' },
    stagger: { in: 'f', n: 'Stagger speed', t: 'Stagger bars empty #% faster' },
    jobs: { in: 'c', n: 'Chainrings job speed', t: 'Your jobs fill #% faster in The Chainrings' },
    meter: { in: 'c', n: 'Class bar speed', t: 'Your class bar fills #% faster in The Chainrings' },
    coins: { in: 'a', n: 'Coins', t: '+#% coins in every game' },
    xp: { in: 'a', n: 'XP', t: '+#% XP from riding in every game' },
    lure: { in: 's', n: 'Rare Spindlkin', t: 'Rare and Mystic Spindlkin appear #% more often' },
    gentle: { in: 's', n: 'Spindlkin trust', t: 'Spindlkin trust you #% faster' },
    friend: { in: 'c', n: 'Buddy bonus', t: 'Your Spindlkin buddy’s bonus is #% stronger in The Chainrings' },
    find: { in: 'a', n: 'Better chest boosts', t: '#% chance that a chest holds a boost one rarity better' }
  };
  var GAME = { 'chainrings': 'fca', 'pedalborn': 'fpa', 'spindlkin': 'sa' };

  /* ---------- items ---------- */
  function strengthOf(p) { return Math.min(150, Math.max(100, Number(p) || 100)); }
  /* { id, slot, rarity, rarityName, color, p, bonus: { effect: value }, lines: [text], fits(game) } */
  function item(id, p) {
    var row = ITEMS[id - 1];
    if (!row) return null;
    p = strengthOf(p);
    var bonus = {}, lines = [];
    for (var e in row[2]) {
      var v = row[2][e];
      if (v > 0) v = Math.round(v * p / 10) / 10;
      bonus[e] = v;
      lines.push({ text: (v < 0 ? EFFECTS[e].no : EFFECTS[e].t).replace('#', String(Math.abs(v))), bad: v < 0, effect: e });
    }
    var R = RARITIES[row[1]];
    return { id: id, slot: row[0], slotName: SLOT_NAMES[row[0]], rank: row[1], rarity: R.id, rarityName: R.name, color: R.color, p: p, bonus: bonus, lines: lines };
  }
  /* What a set of worn items adds up to: the strongest of each bonus, and every penalty. */
  function combine(list) {
    var best = {}, bad = {}, out = {};
    list.forEach(function (it) {
      if (!it) return;
      for (var e in it.bonus) {
        if (it.bonus[e] < 0) bad[e] = (bad[e] || 0) + it.bonus[e];
        else best[e] = Math.max(best[e] || 0, it.bonus[e]);
      }
    });
    for (var a in best) out[a] = best[a];
    for (var b in bad) out[b] = Math.max(-60, (out[b] || 0) + bad[b]);
    return out;
  }

  /* ---------- the save ---------- */
  function store() { try { return root.localStorage || null; } catch (e) { return null; } }
  function noLoot() { var o = {}; SLOTS.forEach(function (s) { o[s] = []; }); return o; }
  function blank() { return { v: 1, updatedAt: 0, sec: 0, dry: 0, n: 0, chests: [], opened: [], hand: null, fitted: noLoot() }; }
  function clean(o) {
    var d = blank();
    if (!o || typeof o !== 'object') return d;
    ['updatedAt', 'sec', 'dry', 'n'].forEach(function (k) { d[k] = Math.max(0, Number(o[k]) || 0); });
    if (Array.isArray(o.chests)) d.chests = o.chests.filter(function (c) { return c && typeof c.id === 'string'; });
    if (Array.isArray(o.opened)) d.opened = o.opened.filter(function (x) { return typeof x === 'string'; }).slice(-400);
    var piece = function (x, slot) { return Array.isArray(x) && ITEMS[x[0] - 1] && (!slot || ITEMS[x[0] - 1][0] === slot) ? [Number(x[0]), strengthOf(x[1])] : null; };
    var fit = o.fitted && typeof o.fitted === 'object' ? o.fitted : {};
    SLOTS.forEach(function (s) { d.fitted[s] = (Array.isArray(fit[s]) ? fit[s] : []).map(function (x) { return piece(x, s); }).filter(Boolean).slice(0, SPACES); });
    // Chests opened before there were three choices left one `piece` in hand.
    var h = o.hand && (Array.isArray(o.hand.pieces) ? o.hand.pieces : [o.hand.piece]).map(function (x) { return piece(x); }).filter(Boolean).slice(0, CHOICES);
    if (h && h.length) d.hand = { pieces: h, chest: String(o.hand.chest || ''), better: !!o.hand.better };
    return d;
  }
  var cache = { raw: undefined, data: null, bonus: null };
  function load() {
    var s = store(), raw = null;
    try { raw = s && s.getItem(KEY); } catch (e) {}
    if (cache.data && raw === cache.raw) return cache.data;
    var o = null;
    try { o = raw ? JSON.parse(raw) : null; } catch (e) {}
    cache = { raw: raw, data: clean(o), bonus: null };
    return cache.data;
  }
  var listeners = [];
  function save(d) {
    d.updatedAt = Date.now();
    var raw = JSON.stringify(d), s = store();
    try { if (s) s.setItem(KEY, raw); } catch (e) {}
    cache = { raw: s ? raw : null, data: d, bonus: null };
    listeners.forEach(function (f) { try { f(); } catch (e) {} });
  }
  /* Two copies of the save (two computers): chests from both, the newer copy's pieces, then the other's in any
     space left. */
  function merge(a, b) {
    a = clean(a); b = clean(b);
    var newer = a.updatedAt >= b.updatedAt ? a : b, out = clean(newer), gone = {}, by = {};
    out.opened = b.opened.concat(a.opened).filter(function (x) { return gone[x] ? false : (gone[x] = true); }).slice(-400);
    b.chests.concat(a.chests).forEach(function (c) { if (!gone[c.id]) by[c.id] = c; });
    out.chests = Object.keys(by).map(function (k) { return by[k]; }).sort(function (x, y) { return (x.at || 0) - (y.at || 0); });
    var older = newer === a ? b : a;
    SLOTS.forEach(function (s) {
      older.fitted[s].forEach(function (x) { if (out.fitted[s].length < SPACES && !out.fitted[s].some(function (y) { return y[0] === x[0]; })) out.fitted[s].push(x); });
    });
    if (!out.hand && older.hand && newer.opened.indexOf(older.hand.chest) < 0) out.hand = older.hand;
    out.sec = Math.max(a.sec, b.sec); out.n = Math.max(a.n, b.n); out.updatedAt = newer.updatedAt;
    return out;
  }

  /* ---------- chests ---------- */
  function ringShare(ring) { return Math.min(1, Math.max(0, ((Number(ring) || 1) - 1) / 149)); }
  /* Pedalborn's 14 steps: Chapters 1 to 5, then World Tiers II to X and up. */
  function stepShare(chapter, tier) {
    var step = chapter > 5 ? 5 + Math.max(1, (Number(tier) || 2) - 1) : Math.max(1, Number(chapter) || 1);
    return (Math.min(14, step) - 1) / 13;
  }
  function bestShare() {
    var ring = 0, step = 0;
    try { ring = ringShare(root.RideCharacter.load().dungeon.best); } catch (e) {}
    try { var s = JSON.parse(store().getItem(PEDALBORN) || 'null'); if (s) step = stepShare(s.chapter, s.endgame && s.endgame.tier); } catch (e) {}
    return Math.max(ring, step);
  }
  function chest(from, share, odds, game) {
    return { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), at: Date.now(), from: from, game: game || '', p: Math.round((100 + 50 * share) * 10) / 10,
      e: Math.round((0.2 + 0.3 * odds) * 1000) / 1000, l: Math.round((0.05 + 0.25 * odds) * 1000) / 1000 };
  }
  function put(list) {
    var d = load();
    d.chests = d.chests.concat(list).slice(-MAX_CHESTS);
    save(d);
    return list.length;
  }
  /* Riding time with power, any game. Returns how many chests it paid. */
  function addRideSeconds(seconds, game) {
    seconds = Math.max(0, Math.round(Number(seconds) || 0));
    if (!seconds) return 0;
    var d = load(), total = d.sec + seconds, n = Math.floor(total / CHEST_SECONDS), list = [], share = bestShare();
    d.sec = total - n * CHEST_SECONDS;
    for (var i = 0; i < n; i++) list.push(chest('ride', share, 0, game));
    return put(list);
  }
  function addOutdoor() { return put([chest('outdoor', bestShare(), 0, '')]); }
  /* Pedalborn's red zone: 30 s in it during one fight (owner, Dec 30). Its odds are half a boss chest's. */
  function addRedZone(chapter, tier) { var k = stepShare(chapter, tier); return put([chest('redzone', k, k * 0.5, 'pedalborn')]); }
  function addChainring(ring) { var k = ringShare(ring); return put([chest('chainring', k, k, 'chainrings')]); }
  /* kind: 'boss' or 'gate' (always), 'mini' or 'summit' (1 in 3). */
  function addBoss(kind, chapter, tier, random) {
    if ((kind === 'mini' || kind === 'summit') && (random || Math.random)() >= 1 / 3) return 0;
    var k = stepShare(chapter, tier);
    return put([chest(kind, k, k, 'pedalborn')]);
  }
  /* Opens the oldest chest (or the one given). The three pieces to choose from are then in hand(); nothing else
     opens until one has been added or they have been turned into coins. */
  function open(id, random) {
    random = random || Math.random;
    var d = load(), at = id ? d.chests.findIndex(function (c) { return c.id === id; }) : 0, c = d.chests[at];
    if (!c || !ITEMS.length || d.hand) return null;
    // The chest's odds are for the best of the three, so each piece on its own has a smaller chance.
    var each = function (p) { return 1 - Math.pow(1 - Math.min(1, p), 1 / CHOICES); }, legendary = each(c.l), epic = each(c.l + c.e);
    var ranks = [], better = false, works = GAME[c.game];
    for (var k = 0; k < CHOICES; k++) { var x = random(); ranks.push(x < legendary ? 2 : x < epic ? 1 : 0); }
    var top = ranks.indexOf(Math.max.apply(null, ranks));
    if (ranks[top] < 2 && random() * 100 < (bonuses().find || 0)) { ranks[top]++; better = true; }
    if (++d.dry >= PITY) ranks[top] = 2;
    if (ranks[top] === 2) d.dry = 0;
    var pools = [0, 1, 2].map(function (rank) {
      var ids = [], fits = [];
      for (var i = 0; i < ITEMS.length; i++) {
        if (ITEMS[i][1] !== rank) continue;
        ids.push(i + 1);
        if (works && Object.keys(ITEMS[i][2]).every(function (e) { return works.indexOf(EFFECTS[e].in) >= 0; })) fits.push(i + 1);
      }
      return { ids: ids, fits: fits };
    });
    var got = [], taken = {};
    var free = function (n) { return !taken[ITEMS[n - 1][0]]; };
    ranks.forEach(function (rank) {
      var from = random() < FITS ? pools[rank].fits.filter(free) : [];
      if (!from.length) from = pools[rank].ids.filter(free);
      if (!from.length) return;
      var one = from[Math.min(from.length - 1, Math.floor(random() * from.length))];
      taken[ITEMS[one - 1][0]] = true;
      got.push([one, strengthOf(c.p)]);
    });
    if (!got.length) return null;
    // The best piece, the one the beam takes its color from, always sits in the middle (owner, Dec 28).
    var rankOf = function (x) { return ITEMS[x[0] - 1][1]; }, best = got.reduce(function (b, x, i) { return rankOf(x) > rankOf(got[b]) ? i : b; }, 0);
    if (got.length === CHOICES) got.splice(1, 0, got.splice(best, 1)[0]);
    d.hand = { pieces: got, chest: c.id, better: better };
    d.chests.splice(at, 1);
    d.opened.push(c.id);
    d.opened = d.opened.slice(-400);
    d.n++;
    save(d);
    return hand();
  }
  /* { items, better }: what the last chest offers, one of them to keep. */
  function hand() { var h = load().hand; return h ? { items: h.pieces.map(function (x) { return item(x[0], x[1]); }), better: h.better } : null; }
  function pay(piece) {
    var n = piece ? RARITIES[ITEMS[piece[0] - 1][1]].coins : 0;
    if (n && root.RideCharacter && root.RideCharacter.addCoins) root.RideCharacter.addCoins(n);
    return n;
  }
  /* Adds choice `which` (0 to 2) to its slot, in a free space or in place of piece `space` (0 or 1), which turns
     into coins. The other choices are gone. Returns the coins, or -1 if both spaces are taken and none was picked. */
  function add(which, space) {
    var d = load(), h = d.hand, got = h && h.pieces[which || 0], out = null;
    if (!got) return -1;
    var list = d.fitted[ITEMS[got[0] - 1][0]];
    if ((space === 0 || space === 1) && list[space]) { out = list[space] || null; list[space] = got; }
    else if (list.length < SPACES) list.push(got);
    else return -1;
    d.hand = null;
    save(d);
    return pay(out);
  }
  /* Keeps none of them: the coins for the best one. */
  function sellHand() { var d = load(), h = d.hand; if (!h) return 0; d.hand = null; save(d); return pay(h.pieces.reduce(function (a, b) { return ITEMS[b[0] - 1][1] > ITEMS[a[0] - 1][1] ? b : a; })); }
  /* { slot: [item, item] }, with fewer where a space is free. */
  function fitted() { var d = load(), out = {}; SLOTS.forEach(function (s) { out[s] = d.fitted[s].map(function (x) { return item(x[0], x[1]); }); }); return out; }
  function wornList() { var d = load(), out = []; SLOTS.forEach(function (s) { out = out.concat(d.fitted[s]); }); return out; }
  /* A value in a few characters: +7.5%, −15%, +3 s, and no decimals from 20 up. */
  function amount(effect, v) { var n = Math.abs(v); return (v < 0 ? '−' : '+') + (n < 20 ? Math.round(n * 10) / 10 : Math.round(n)) + (/# s\b/.test(EFFECTS[effect].t) ? ' s' : '%'); }
  /* What a boost is worth on a scale of its own kind, so a swap can be judged across kinds: 1 is the best there is. */
  var most = null;
  function worth(effect, v) {
    if (!most) { most = {}; ITEMS.forEach(function (row) { for (var e in row[2]) most[e] = Math.max(most[e] || 0, Math.abs(row[2][e])); }); }
    return v / (most[effect] || 1);
  }
  /* What taking choice `which` would change for the rider, over everything worn, since only the strongest boost of a
     kind counts (owner, Jan 1). space: the one of the slot's two it goes in; left out, the free one or the swap
     that costs least. { space, out, rows: [{ effect, name, before, after, rival }], verdict }, where rival is the
     worn item that already gives as much or more, and verdict is 'up', 'mixed', 'same' or 'down'. */
  function compare(which, space) {
    var h = hand(), it = h && h.items[which];
    if (!it) return null;
    var worn = fitted(), here = worn[it.slot], all = SLOTS.reduce(function (a, s) { return a.concat(worn[s]); }, []), before = combine(all);
    var at = function (i) {
      var out = here[i] || null, rest = all.filter(function (x) { return x !== out; }), after = combine(rest.concat(it)), seen = {}, gain = 0, loss = 0, sum = 0;
      var rows = Object.keys(it.bonus).concat(out ? Object.keys(out.bonus) : []).filter(function (e) { return seen[e] ? false : (seen[e] = true); }).map(function (e) {
        var b = before[e] || 0, a = after[e] || 0, d = a - b;
        if (d > 0.001) gain++; else if (d < -0.001) loss++;
        sum += worth(e, d);
        return { effect: e, name: EFFECTS[e].n, before: b, after: a,
          rival: Math.abs(d) <= 0.001 && it.bonus[e] > 0 && rest.filter(function (x) { return x.bonus[e] >= it.bonus[e]; }).sort(function (x, y) { return y.bonus[e] - x.bonus[e]; })[0] || null };
      }).filter(function (r) { return r.effect in it.bonus || Math.abs(r.after - r.before) > 0.001; }); // what the old one gave and something else still does is no change
      return { space: i, out: out, rows: rows, sum: sum, verdict: gain ? (loss ? 'mixed' : 'up') : loss ? 'down' : 'same' };
    };
    if (here.length < SPACES) return at(here.length);
    if (here[space]) return at(space);
    return here.map(function (x, i) { return at(i); }).reduce(function (a, b) { return b.sum > a.sum + 1e-9 || (Math.abs(b.sum - a.sum) < 1e-9 && b.out.rank < a.out.rank) ? b : a; });
  }
  /* From another rider's list (a party in The Chainrings): only real items, two to a slot. */
  function fromList(list) {
    var by = {}, all = [];
    (Array.isArray(list) ? list : []).slice(0, SLOTS.length * SPACES).forEach(function (x) {
      var it = Array.isArray(x) ? item(Number(x[0]), x[1]) : null;
      if (it && (by[it.slot] = (by[it.slot] || 0) + 1) <= SPACES) all.push(it);
    });
    return combine(all);
  }
  /* What the rider is wearing now adds up to. */
  function bonuses() {
    load();
    if (!cache.bonus) cache.bonus = fromList(wornList());
    return cache.bonus;
  }
  function reset() { save(blank()); }
  /* Test tool: chests with nothing ridden for them. What the rider had before the first of them is kept aside, on
     this computer only, so removeTests() can bring it back (owner, Dec 28: clearing test loot took real loot too). */
  var BEFORE = 'spokebound.loot.backup';
  function testing() { try { return !!store().getItem(BEFORE); } catch (e) { return false; } }
  function removeTests() {
    var old = null;
    try { old = JSON.parse(store().getItem(BEFORE) || 'null'); } catch (e) {}
    if (!old) return false;
    var now = load(), d = clean(old), had = {};
    d.chests.concat(d.opened.map(function (id) { return { id: id }; })).forEach(function (c) { had[c.id] = true; });
    // Chests earned since then stay. One from before that was opened while testing comes back shut, under a new id:
    // the old one counts as opened in the account.
    d.chests.forEach(function (c) { if (now.opened.indexOf(c.id) >= 0) c.id += 'r'; });
    d.chests = d.chests.concat(now.chests.filter(function (c) { return c.from !== 'test' && !had[c.id]; }));
    d.opened = now.opened.concat(d.opened).filter(function (x, i, all) { return all.indexOf(x) === i; }).slice(-400);
    d.sec = now.sec;
    save(d);
    try { store().removeItem(BEFORE); } catch (e) {}
    return true;
  }
  function addTestChests(n) {
    try { if (!testing()) store().setItem(BEFORE, JSON.stringify(load())); } catch (e) { return 0; }
    var list = [];
    for (var i = 0; i < n; i++) { var k = i / Math.max(1, n - 1); list.push(chest('test', k, k, '')); }
    return put(list);
  }

  /* ---------- one rider's effects in a fight ---------- */
  function fighter(b, random) {
    b = b || {};
    random = random || Math.random;
    var v = function (e) { return (b[e] || 0) / 100; }, any = Object.keys(b).length > 0;
    var st;
    var f = {
      active: any, b: b, windUsed: false,
      health: Math.max(0.4, 1 + v('hp')), healing: Math.max(0.2, 1 + v('healing')), stagger: 1 + v('stagger'), jobs: 1 + v('jobs'), meter: 1 + v('meter'), friend: 1 + v('friend'),
      /* A new fight. */
      start: function () {
        st = { t: 0, sec: 0, combo: 0, burn: 0, poison: 0, wound: 0, volt: 0, chill: 0, surge: 0, weak: 0, frozen: 0, drain: 0, thorn: 0, shield: v('shield'), dodge: false, first: true, low: false };
      },
      state: function () { return st; },
      /* One slice of the fight. o: dt, effort (share of FTP), hp and foe (0 to 1), boss, climb.
         Returns mult (your damage), blow (extra damage, in seconds of your unboosted damage), heal (share
         of your health), soft (share of its damage the enemy loses), frozen, and events to show. */
      step: function (o) {
        var dt = Math.max(0, Number(o.dt) || 0), e = Math.max(0, Number(o.effort) || 0), out = { mult: 1, blow: 0, heal: 0, soft: 0, frozen: false, events: [] };
        if (!any || !dt) return out;
        var before = st.t;
        st.t += dt;
        st.low = o.hp < 0.35;
        var every = function (s) { return Math.floor(st.t / s) > Math.floor(before / s); };
        // timers
        st.burn = e >= 1 ? 8 : Math.max(0, st.burn - dt);
        st.chill = e >= 0.9 ? 8 : Math.max(0, st.chill - dt);
        st.poison = e >= 0.9 ? Math.min(10, st.poison + dt) : Math.max(0, st.poison - dt / 2);
        st.wound = Math.max(0, st.wound - dt);
        st.combo = e >= 0.75 ? st.combo + dt : e < 0.6 ? 0 : st.combo;
        st.surge = e >= 1.2 ? st.surge + dt : 0;
        st.weak = st.surge >= 5 ? 15 : Math.max(0, st.weak - dt);
        st.frozen = Math.max(0, st.frozen - dt);
        // damage: every bonus adds to the others
        var add = v('dmg') + (o.boss ? v('boss') : 0) + (o.climb ? v('climb') : 0) + (e >= 1.2 ? v('sprint') : 0) + (e >= 0.76 && e <= 0.9 ? v('tempo') : 0) +
          (o.foe < 0.3 ? v('execute') : 0) + (o.foe > 0.8 ? v('opener') : 0) + v('combo') * Math.min(5, Math.floor(st.combo / 30)) + (st.low ? v('berserk') : 0) +
          (st.burn > 0 ? v('burn') : 0) + v('poison') * st.poison / 10 + (st.wound > 0 ? v('bleed') : 0);
        out.mult = Math.max(0.2, 1 + add);
        st.sec += dt;
        while (st.sec >= 1) {
          st.sec -= 1;
          st.dodge = random() < v('dodge');
          var chance = v('crit') + (b.critdmg ? 0.05 : 0) + (b.bleed ? 0.05 : 0);
          if (e >= 0.5 && chance && random() < chance) { out.blow += (2 + 3 * v('critdmg')) * out.mult; if (b.bleed) st.wound = 6; out.events.push('crit'); }
        }
        if (st.first && e >= 0.5) { st.first = false; if (b.ambush) { out.blow += b.ambush; out.events.push('ambush'); } }
        if (b.shock && e >= 0.9) { st.volt += dt; if (st.volt >= 20) { st.volt -= 20; out.blow += b.shock; out.events.push('shock'); } }
        if (b.doom && every(60)) { out.blow += b.doom; out.events.push('doom'); }
        if (b.thorns && st.thorn > 0) { out.blow += st.thorn * 10 * b.thorns; st.thorn = 0; }
        // health
        if (b.steal && e >= 0.9) { st.drain += dt; if (st.drain >= 10) { st.drain -= 10; out.heal += v('steal'); out.events.push('steal'); } }
        if (b.regen && every(10)) out.heal += v('regen');
        out.heal *= f.healing;
        if (b.ward && every(30)) { st.shield = Math.min(1, st.shield + v('ward')); out.events.push('ward'); }
        if (b.freeze && every(45)) { st.frozen = b.freeze; out.events.push('freeze'); }
        out.frozen = st.frozen > 0;
        out.soft = Math.min(0.6, 1 - (1 - (st.chill > 0 ? v('ice') : 0)) * (1 - (st.weak > 0 ? v('weaken') : 0)));
        return out;
      },
      /* How much of a hit gets past the armour (before shields). */
      guard: function () { return st.dodge ? 0 : Math.min(1.6, Math.max(0.3, (1 - v('dr')) * (st.low ? 1 - v('lastdr') : 1))); },
      /* A hit, as a share of your health. Returns the share you lose. */
      hit: function (share) {
        if (!any || !(share > 0)) return share;
        share *= f.guard();
        var k = Math.min(st.shield, share);
        st.shield -= k;
        share -= k;
        if (b.thorns) st.thorn += share;
        return share;
      },
      shield: function () { return st.shield; },
      /* Knocked out: the share of health you get back up with, once, or 0. */
      wind: function () { if (!b.wind || f.windUsed) return 0; f.windUsed = true; return Math.min(1, v('wind')); }
    };
    f.start();
    return f;
  }
  var EVENTS = { crit: 'TRIPLE HIT', ambush: 'FIRST BLOW', shock: 'SHOCK', doom: 'HEAVY BLOW', steal: 'LIFE STEAL', ward: 'SHIELD', freeze: 'FROZEN', wind: 'BACK UP' };

  root.RideLoot = {
    KEY: KEY, ITEMS: ITEMS, EFFECTS: EFFECTS, RARITIES: RARITIES, SLOTS: SLOTS, SLOT_NAMES: SLOT_NAMES, EVENTS: EVENTS, CHEST_SECONDS: CHEST_SECONDS, SPACES: SPACES, CHOICES: CHOICES,
    load: load, item: item, combine: combine, merge: merge, fitted: fitted, wornList: wornList, fromList: fromList, bonuses: bonuses, open: open, hand: hand, compare: compare, amount: amount, add: add, sellHand: sellHand, reset: reset,
    addRideSeconds: addRideSeconds, addOutdoor: addOutdoor, addChainring: addChainring, addBoss: addBoss, addRedZone: addRedZone, addTestChests: addTestChests, testing: testing, removeTests: removeTests,
    ringShare: ringShare, stepShare: stepShare, bestShare: bestShare, fighter: fighter,
    onChange: function (f) { listeners.push(f); }
  };
  if (root.addEventListener) root.addEventListener('storage', function (e) { if (e.key === KEY) listeners.forEach(function (f) { try { f(); } catch (x) {} }); });
})(typeof globalThis !== 'undefined' ? globalThis : this);
