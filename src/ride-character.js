/* Spokebound shared character (patch spec, preview build).
 *
 * One character for every Spokebound game: Classic, Spindlkin, Pedalborn and The Chainrings.
 * Stored in the browser under ridebreakaway.com, which every game is served from, so all
 * games see the same character. A real server ledger replaces this later.
 *
 *   XP        = training stress (TSS) x 10, in every game. Coach-prescribed workouts x1.25.
 *               After ~150 TSS in a day, further XP counts at 50%.
 *   Levels    = 1-100, cost 600 + 30 x current level. Past 100: unlimited paragon levels.
 *   Power     = attack and HP multiplier 1.04^(effective level - 1). Paragon adds a small,
 *               diminishing number of effective levels. Pedalborn gear adds on top.
 *   Coins     = earned only in Pedalborn (mirrored here so other games can show them).
 *   FTP       = auto-detected: starts from weight x rider type, rises from ride data.
 *               It is never lowered by hand; only a Coach FTP test can set it lower.
 *
 * Plain script: defines globalThis.RideCharacter. Import it for its side effect in module code.
 * Keep the copies in wattbound, breakaway-cycling and pedalkin identical.
 */
(function (root) {
  'use strict';
  var KEY = 'ride-breakaway.character.v1';
  var LOG_KEY = 'ride-breakaway.character-log.v1';
  var MAX_LEVEL = 100;
  var DAILY_TSS_FULL = 150;
  var COACH_BONUS = 1.25;
  /* Coins. Pedalborn pays its own coins in-game (monsters, loot, workouts). Every other game pays
     a flat rate for each second you are actually riding: no FTP or power meter needed. 0.5 a
     second is 1,800 an hour, about a third of an average Pedalborn hour; a finished Coach
     workout pays x1.5. After 2.5 hours of riding in a day the rate halves (the daily soft cap).
     Simulated test rides pay no coins. Coins earned outside Pedalborn wait in coinsBank until
     Pedalborn or the home shop deposits them into the one wallet (Pedalborn's save). */
  var COINS_PER_SECOND = 0.5;
  var DAILY_COIN_SECONDS_FULL = 2.5 * 3600;
  var COACH_COIN_BONUS = 1.5;
  var BREAKTHROUGH_XP_PER_PCT = 500;
  var POWER_STEP = 1.04;

  /* rider types: FTP in watts per kg for an untested starting estimate */
  // Starting FTP in watts per kg (owner, Dec 25): the middle of each band in his benchmark chart
  // (Coggan power profile). Racers sit above that chart. Rides raise FTP but never lower it, so
  // these must not run high.
  var RIDER_TYPES = {
    new: { name: 'Beginner', wkg: 1.75 }, // 1.5-2.0
    casual: { name: 'Casual', wkg: 2.25 }, // 2.0-2.5
    fit: { name: 'Regular', wkg: 2.75 }, // 2.5-3.0
    racer: { name: 'Racer', wkg: 3.5 },
    'new-w': { name: 'Beginner', wkg: 1.4 }, // 1.2-1.6
    'casual-w': { name: 'Casual', wkg: 1.9 }, // 1.6-2.2
    'fit-w': { name: 'Regular', wkg: 2.25 }, // 2.0-2.5
    'racer-w': { name: 'Racer', wkg: 2.9 }
  };

  /* How the rider looks, picked in the CUSTOMIZATION tab of the character screen (owner, Dec 26, Jan 1): the same in every game and in both
     the side and first-person views. Skin and jersey are a light and a shade; the helmet is one colour.
     LOOK_START is what every rider wears until they choose. */
  var LOOK_START = { skin: 'golden', jersey: 'brown', helmet: 'gold' };
  // The first six jerseys, on the test build for one day: each becomes the nearest earth tone.
  var OLD_JERSEYS = { green: 'forest', red: 'maroon', blue: 'gray', yellow: 'ochre', white: 'tan', black: 'gray' };
  var LOOKS = {
    skin: [
      { id: 'fair', name: 'Fair', c: ['#f7d5bf', '#c4937b'] },
      { id: 'light', name: 'Light', c: ['#edc09a', '#b3825f'] },
      { id: 'golden', name: 'Golden', c: ['#dcaa78', '#9d7049'] },
      { id: 'tan', name: 'Tan', c: ['#c08a5c', '#825838'] },
      { id: 'brown', name: 'Brown', c: ['#965f3c', '#5e3a26'] },
      { id: 'deep', name: 'Deep', c: ['#694433', '#3f281f'] }
    ],
    // The sleeved jacket (owner, Dec 26: earth tones): [lit side, folds]. Brown is as he drew it.
    jersey: [
      { id: 'brown', name: 'Brown', c: ['#9f7355', '#543a27'] },
      { id: 'tan', name: 'Tan', c: ['#d2b588', '#8a6b42'] },
      { id: 'gray', name: 'Gray', c: ['#a0a09a', '#4c4d4b'] },
      { id: 'forest', name: 'Forest green', c: ['#4f7f4f', '#1f3a24'] },
      { id: 'maroon', name: 'Maroon', c: ['#a0434c', '#481820'] },
      { id: 'ochre', name: 'Ochre', c: ['#d99f38', '#7d5317'] }
    ],
    helmet: [
      { id: 'gold', name: 'Gold', c: ['#f4d17d'] },
      { id: 'white', name: 'White', c: ['#f4f6fa'] },
      { id: 'black', name: 'Black', c: ['#434957'] },
      { id: 'red', name: 'Red', c: ['#dc3b3b'] },
      { id: 'blue', name: 'Blue', c: ['#2f7be0'] },
      { id: 'green', name: 'Green', c: ['#2f9a5a'] }
    ]
  };
  function pickLook(kind, id) {
    var list = LOOKS[kind], start = null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
      if (list[i].id === LOOK_START[kind]) start = list[i];
    }
    return start;
  }
  /* The rider's choices, by id. */
  function look() {
    var l = load().look || {};
    return { skin: pickLook('skin', l.skin).id, jersey: pickLook('jersey', Object.prototype.hasOwnProperty.call(OLD_JERSEYS, l.jersey) ? OLD_JERSEYS[l.jersey] : l.jersey).id, helmet: pickLook('helmet', l.helmet).id };
  }
  function setLook(kind, id) {
    if (!Object.prototype.hasOwnProperty.call(LOOKS, kind) || pickLook(kind, id).id !== id) return false;
    var c = load(), l = look();
    l[kind] = id;
    c.look = l;
    kitCache = null;
    save(c);
    return true;
  }
  function mixHex(a, b, t) {
    var out = '#';
    for (var i = 1; i < 7; i += 2) {
      var x = parseInt(a.slice(i, i + 2), 16), y = parseInt(b.slice(i, i + 2), 16);
      out += ('0' + Math.round(x + (y - x) * t).toString(16)).slice(-2);
    }
    return out;
  }
  /* The gear tier the rider has in a slot: 0 bronze, 1 silver, 2 gold, 3 mithral, 4 carbon dragonbone, -1
     none. The better of the Pedalborn save and what was bought at the home shop. Asked for on every frame,
     so it is read once a second at most. */
  var tierCache = null;
  function gearTier(part) {
    var now = Date.now();
    if (!tierCache || now - tierCache.at >= 1000 || now < tierCache.at) {
      var own = null;
      try { own = JSON.parse(localStorage.getItem('cycle-quest-character-v1')).gear.you; } catch (e) { /* no save yet */ }
      tierCache = { at: now, own: own || {}, hub: load().hubGear || {} };
    }
    var a = tierCache.own[part], b = tierCache.hub[part];
    return Math.max(Number.isInteger(a) ? a : -1, Number.isInteger(b) ? b : -1);
  }
  /* What the games draw with: [jersey, jersey shade, helmet, skin]. skin.light and skin.shade are the
     first-person arms; face, arm, near and far (the legs) are the side view's. Drawn 30 times a second, so
     it is worked out once a second at most. */
  var kitCache = null;
  function kit() {
    var now = Date.now();
    if (kitCache && now - kitCache.at < 1000 && now >= kitCache.at) return kitCache.kit;
    var l = look(), s = pickLook('skin', l.skin).c, j = pickLook('jersey', l.jersey).c;
    kitCache = { at: now, kit: [j[0], j[1], pickLook('helmet', l.helmet).c[0],
      { light: s[0], shade: s[1], face: s[0], arm: mixHex(s[0], s[1], 0.22), near: s[0], far: mixHex(s[0], s[1], 0.62) }] };
    return kitCache.kit;
  }

  function today(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  /* Time Played (Dec 22): lifetime totals across every game. Distances and ascent in metres. */
  function blankStats() {
    return {
      seconds: 0,
      meters: 0,
      ascent: 0,
      coins: 0,
      wb: { tank: { blocked: 0, seconds: 0 }, healer: { healed: 0, seconds: 0 }, dps: { dmg: 0, seconds: 0 }, clears: 0 }
    };
  }
  // Fills in any missing total (older saves) and keeps every number finite and >= 0.
  function fixStats(o) {
    var b = blankStats();
    (function walk(dst, src) {
      for (var k in dst) {
        var v = src && src[k];
        if (typeof dst[k] === 'object') walk(dst[k], v && typeof v === 'object' ? v : null);
        else dst[k] = Math.max(0, Number(v) || 0);
      }
    })(b, o && typeof o === 'object' ? o : null);
    return b;
  }
  function blank() {
    return {
      v: 1,
      name: '',
      xp: 0,
      coins: 0, // mirror of Pedalborn's wallet
      coinsBank: 0, // earned outside Pedalborn, not yet deposited
      hubGear: null, // parts bought at the home shop before a Pedalborn save existed: { part: tier }
      ftp: null, // { w, src: 'estimate'|'rides'|'test'|'legacy', at }
      weightKg: null,
      riderType: null,
      look: null, // { skin, jersey, helmet }: ids from LOOKS
      gear: null, // Pedalborn rider gear: { frame, saddle, wheels, tires } as percent bonuses
      day: { date: today(), tss: 0 },
      titles: [],
      dungeon: { cleared: [], best: 0 },
      rides: 0,
      stats: blankStats(), // Time Played: totals that only ever go up
      outdoor: [], // outdoor rides already counted: { s, e (ms), h (file hash), tss, sec }, 60 days

      updatedAt: 0
    };
  }

  function storage() {
    try {
      return root.localStorage || null;
    } catch (e) {
      return null;
    }
  }

  function load() {
    var s = storage();
    var c = blank();
    if (!s) return c;
    try {
      var raw = s.getItem(KEY);
      if (raw) {
        var o = JSON.parse(raw);
        for (var k in o) if (Object.prototype.hasOwnProperty.call(c, k)) c[k] = o[k];
      }
    } catch (e) {}
    if (!c.day || c.day.date !== today()) c.day = { date: today(), tss: 0 };
    if (!c.dungeon || !Array.isArray(c.dungeon.cleared)) c.dungeon = { cleared: [], best: 0 };
    if (!Array.isArray(c.titles)) c.titles = [];
    c.coinsBank = Math.max(0, Math.floor(Number(c.coinsBank) || 0));
    if (!c.hubGear || typeof c.hubGear !== 'object') c.hubGear = null;
    c.stats = fixStats(c.stats);
    c.outdoor = Array.isArray(c.outdoor) ? c.outdoor.filter(function (x) { return x && x.e > x.s; }) : [];
    return c;
  }

  var listeners = [];
  function save(c) {
    c.updatedAt = Date.now();
    var s = storage();
    if (s) {
      try {
        s.setItem(KEY, JSON.stringify(c));
      } catch (e) {}
    }
    for (var i = 0; i < listeners.length; i++) {
      try {
        listeners[i](c);
      } catch (e) {}
    }
    return c;
  }

  /* ---------- levels ---------- */
  function levelCost(level) {
    return 600 + 30 * level;
  }
  function xpToReach(level) {
    // total XP to reach `level` from level 1: sum of costs 1..level-1
    var n = Math.max(0, level - 1);
    return 600 * n + 15 * n * (n + 1);
  }
  function levelInfo(xp) {
    xp = Math.max(0, Number(xp) || 0);
    // solve 15n^2 + 615n - xp = 0 for n = levels gained
    var n = Math.floor((-615 + Math.sqrt(615 * 615 + 60 * xp)) / 30);
    while (xpToReach(n + 2) <= xp) n++;
    while (n > 0 && xpToReach(n + 1) > xp) n--;
    var raw = n + 1;
    var into = xp - xpToReach(raw);
    var need = levelCost(raw);
    return {
      rawLevel: raw,
      level: Math.min(MAX_LEVEL, raw),
      paragon: Math.max(0, raw - MAX_LEVEL),
      into: into,
      need: need,
      pct: need ? into / need : 0
    };
  }
  function paragonLevels(p) {
    // diminishing: Paragon 30 ~ +21 levels, 300 ~ +72, 3000 ~ +138
    return p > 0 ? 30 * Math.log(1 + p / 30) : 0;
  }
  function effectiveLevel(xp) {
    var L = levelInfo(xp);
    return L.level + paragonLevels(L.paragon);
  }
  function powerFor(xp, gear) {
    var e = effectiveLevel(xp);
    var base = Math.pow(POWER_STEP, e - 1);
    var g = gear || {};
    return {
      effectiveLevel: e,
      atk: base * (1 + (Number(g.wheels) || 0) / 100),
      hp: base * (1 + (Number(g.frame) || 0) / 100) * (1 + (Number(g.tunic) || 0) / 100),
      taken: 1 - (Number(g.tires) || 0) / 100
    };
  }

  /* ---------- ride math ---------- */
  function rolling(samples, win) {
    // best average over `win` seconds of 1 Hz samples
    if (!samples || samples.length < win) return 0;
    var sum = 0,
      best = 0;
    for (var i = 0; i < samples.length; i++) {
      sum += Number(samples[i]) || 0;
      if (i >= win) sum -= Number(samples[i - win]) || 0;
      if (i >= win - 1 && sum / win > best) best = sum / win;
    }
    return best;
  }
  function normalizedPower(samples) {
    if (!samples || !samples.length) return 0;
    if (samples.length < 30) {
      var s = 0;
      for (var j = 0; j < samples.length; j++) s += Number(samples[j]) || 0;
      return s / samples.length;
    }
    var sum = 0,
      acc = 0,
      n = 0;
    for (var i = 0; i < samples.length; i++) {
      sum += Number(samples[i]) || 0;
      if (i >= 30) sum -= Number(samples[i - 30]) || 0;
      if (i >= 29) {
        acc += Math.pow(sum / 30, 4);
        n++;
      }
    }
    return Math.pow(acc / n, 0.25);
  }
  function tssFor(samples, ftp) {
    if (!samples || !samples.length || !(ftp > 0)) return 0;
    var np = normalizedPower(samples);
    var IF = np / ftp;
    return ((samples.length * np * IF) / (ftp * 3600)) * 100;
  }
  function estimateFtp(samples) {
    // best 20 min x 0.95, else best 8 min x 0.90, else best 5 min x 0.85
    var e20 = rolling(samples, 1200) * 0.95;
    var e8 = rolling(samples, 480) * 0.9;
    var e5 = rolling(samples, 300) * 0.85;
    return Math.round(Math.max(e20, e8, e5));
  }

  /* ---------- FTP ---------- */
  function ftpOf(c) {
    return c.ftp && c.ftp.w > 0 ? c.ftp.w : null;
  }
  function setStartingEstimate(weightKg, riderType) {
    var c = load();
    var t = RIDER_TYPES[riderType] || RIDER_TYPES.casual;
    c.weightKg = Number(weightKg) || null;
    c.riderType = RIDER_TYPES[riderType] ? riderType : 'casual';
    if (!ftpOf(c) && c.weightKg) c.ftp = { w: Math.round((c.weightKg * t.wkg) / 5) * 5, src: 'estimate', at: Date.now() };
    return save(c);
  }
  function adoptLegacyFtp(w) {
    // a game's old FTP setting, used once when the character has none
    var c = load();
    w = Math.round(Number(w) || 0);
    if (ftpOf(c) || !(w >= 80 && w <= 600)) return c;
    c.ftp = { w: w, src: 'legacy', at: Date.now() };
    return save(c);
  }
  function setFtpFromTest(w) {
    var c = load();
    w = Math.round(Number(w) || 0);
    if (!(w >= 60 && w <= 700)) return c;
    c.ftp = { w: w, src: 'test', at: Date.now() };
    return save(c);
  }

  /* ---------- awarding a ride ---------- */
  /* opts: { game, samples (1 Hz watts), seconds (time ridden, for coins), tss, coach (bool), bonusXp }
     Outdoor rides (awardOutdoor) also pass: ftpSamples (watts with stops filled in, so a rest never
     flatters the FTP estimate), day (that date's { tss, coinSec } so far, when it isn't today),
     at (when it was ridden) and dry (work out the reward, change nothing). */
  function awardRide(opts) {
    opts = opts || {};
    var c = load();
    var day = opts.day || c.day; // what this ride's date has earned so far, for the daily soft caps
    var before = levelInfo(c.xp);
    var ftp = ftpOf(c);
    var samples = opts.samples || null;
    var pedaled = 0; // seconds with power
    if (samples) for (var k = 0; k < samples.length; k++) if (samples[k] > 0) pedaled++;
    // No FTP yet but the ride has real power: judge the ride against an FTP estimated from it,
    // so it still earns full XP (and that estimate becomes the rider's FTP below).
    var rideFtp = ftp || (opts.tss == null && pedaled >= 300 ? estimateFtp(samples) : 0);
    var tss = opts.tss != null ? Number(opts.tss) || 0 : rideFtp ? tssFor(samples, rideFtp) : 0;
    // soft cap: TSS beyond 150 in a day counts half
    var full = Math.max(0, Math.min(tss, DAILY_TSS_FULL - day.tss));
    var half = Math.max(0, tss - full);
    var stress = full + half * 0.5;
    var game = opts.game || '';
    // Pedalborn pays its XP in-game, as it happens (addXp), so its finished ride adds none here.
    var rideXp = game === 'pedalborne' ? 0 : stress * 10;
    if (opts.coach) rideXp *= COACH_BONUS;
    // Loot (ride-loot.js): more XP from riding and more coins.
    var Loot = root.RideLoot, worn = Loot ? Loot.bonuses() : {};
    rideXp *= 1 + (worn.xp || 0) / 100;
    // Riding seconds: the game says how long the rider moved, else the seconds with power.
    // A simulated ride passes neither, so it pays no coins.
    var ridden = game === 'pedalborne' ? 0 : Math.max(0, Math.round(opts.seconds != null ? Number(opts.seconds) || 0 : pedaled));
    var coinSecDone = Number(day.coinSec) || 0;
    var fullSec = Math.max(0, Math.min(ridden, DAILY_COIN_SECONDS_FULL - coinSecDone));
    var coins = Math.round((fullSec + (ridden - fullSec) * 0.5) * COINS_PER_SECOND * (opts.coach ? COACH_COIN_BONUS : 1) * (1 + (worn.coins || 0) / 100));
    day.coinSec = coinSecDone + ridden;
    c.coinsBank += coins;
    day.tss += tss;
    // auto FTP: rides only ever raise it
    var ftpUp = 0,
      breakthroughXp = 0;
    if (samples && samples.length >= 300) {
      var est = estimateFtp(opts.ftpSamples || samples);
      if (est > 0 && (!ftp || est > ftp)) {
        if (ftp) {
          var pct = ((est - ftp) / ftp) * 100;
          breakthroughXp = Math.round(pct * BREAKTHROUGH_XP_PER_PCT);
          ftpUp = est - ftp;
        }
        c.ftp = { w: est, src: 'rides', at: Date.now() };
      }
    }
    var bonusXp = Math.max(0, Number(opts.bonusXp) || 0);
    var gained = Math.round(rideXp + bonusXp + breakthroughXp);
    c.xp += gained;
    c.rides += 1;
    // Time Played: how long, how far and how much climbing (games pass what they know)
    var secs = opts.elapsed != null ? Number(opts.elapsed) || 0 : samples ? samples.length : Number(opts.seconds) || 0;
    c.stats.seconds += Math.max(0, Math.round(secs));
    c.stats.meters += Math.max(0, Number(opts.meters) || 0);
    c.stats.ascent += Math.max(0, Number(opts.ascent) || 0);
    c.stats.coins += coins;
    if (opts.outdoor) rememberOutdoor(c, opts.outdoor, tss, ridden);
    if (!opts.dry) save(c);
    // Chests: one an outdoor ride, else one for every 20 minutes ridden with power. No power, no chest.
    var chests = opts.dry || !Loot ? 0 : opts.outdoor ? Loot.addOutdoor() : pedaled ? Loot.addRideSeconds(pedaled, game === 'wattbound' ? 'chainrings' : game === 'pedalborne' ? 'pedalborn' : game) : 0;
    var after = levelInfo(c.xp);
    var result = {
      game: opts.game || '',
      tss: Math.round(tss),
      rideXp: Math.round(rideXp),
      bonusXp: Math.round(bonusXp),
      breakthroughXp: breakthroughXp,
      xp: gained,
      coins: coins,
      chests: chests,
      coach: !!opts.coach,
      softCapped: half > 0,
      ftp: ftpOf(c),
      ftpUp: ftpUp,
      before: before,
      after: after,
      levelsGained: after.rawLevel - before.rawLevel
    };
    if (!opts.dry) logRide(result, opts.at);
    return result;
  }
  /* ---------- outdoor rides ----------
     A ride recorded outside (Garmin, Wahoo, any GPS file) pays like an indoor one: training stress
     x 10 XP and coins for the time moving. Each counts once, here or in Pedalborn's Add workout. */
  var OUTDOOR_DAYS = 30;
  function sameRide(a, b) {
    if (a.h && b.h && a.h === b.h) return true;
    var overlap = Math.max(0, Math.min(a.e, b.e) - Math.max(a.s, b.s)),
      shorter = Math.min(a.e - a.s, b.e - b.s);
    return Math.abs(a.s - b.s) <= 120000 || (shorter > 0 && overlap / shorter >= 0.5);
  }
  function outdoorCounted(o) {
    var list = load().outdoor;
    for (var i = 0; i < list.length; i++) if (sameRide(list[i], o)) return true;
    return false;
  }
  function rememberOutdoor(c, o, tss, sec) {
    var cut = Date.now() - 60 * 86400000;
    c.outdoor = c.outdoor.filter(function (x) { return x.e >= cut; });
    c.outdoor.push({ s: o.s, e: o.e, h: o.h || '', tss: Math.round(tss || 0), sec: Math.round(sec || 0) });
  }
  /* Pedalborn counted this ride itself: remember it so the home screen can't count it again. */
  function claimOutdoor(o) {
    var c = load();
    rememberOutdoor(c, o, 0, 0);
    save(c);
  }
  /* o: { s, e, h, samples|null, ftpSamples, seconds (moving), meters, ascent, dry } */
  function awardOutdoor(o) {
    var now = Date.now();
    if (!(o.e > o.s) || o.e > now + 300000) return { error: 'future' };
    if (o.s < now - OUTDOOR_DAYS * 86400000) return { error: 'old' };
    if (outdoorCounted(o)) return { error: 'counted' };
    var date = today(new Date(o.s)),
      used = null;
    if (date !== today()) {
      used = { tss: 0, coinSec: 0 };
      load().outdoor.forEach(function (x) {
        if (today(new Date(x.s)) === date) {
          used.tss += Number(x.tss) || 0;
          used.coinSec += Number(x.sec) || 0;
        }
      });
    }
    var opts = { game: 'outdoor', seconds: o.seconds, elapsed: o.seconds, meters: o.meters, ascent: o.ascent, outdoor: o, day: used, at: o.e, dry: !!o.dry };
    if (o.samples) {
      opts.samples = o.samples;
      opts.ftpSamples = o.ftpSamples;
    } else opts.tss = (o.seconds / 3600) * 36; // no power meter: easy endurance, as in Classic
    return awardRide(opts);
  }
  function logRide(r, at) {
    var s = storage();
    if (!s) return;
    try {
      var a = JSON.parse(s.getItem(LOG_KEY) || '[]');
      a.unshift({ at: at || Date.now(), game: r.game, tss: r.tss, xp: r.xp, coins: r.coins, coach: r.coach });
      s.setItem(LOG_KEY, JSON.stringify(a.slice(0, 200)));
    } catch (e) {}
  }

  /* ---------- XP paid during play ---------- */
  /* Pedalborn levels the shared character directly: every fight, find and second of riding adds
     XP here, so its level is this level. Returns the new total. No ride log entry (too frequent). */
  function addXp(amount) {
    var c = load();
    c.xp = Math.max(0, (Number(c.xp) || 0) + Math.max(0, Number(amount) || 0));
    save(c);
    return c.xp;
  }
  /* Raise XP to at least `xp` (moving an older Pedalborn save onto the shared level). Never lowers it. */
  function raiseXpTo(xp) {
    var c = load();
    xp = Math.max(0, Number(xp) || 0);
    if (xp > (Number(c.xp) || 0)) {
      c.xp = xp;
      save(c);
    }
    return c.xp;
  }

  /* ---------- Pedalborn bridge ---------- */
  function syncPedalborne(coins, gearPercents) {
    var c = load();
    if (coins != null) {
      var n = Math.max(0, Math.round(Number(coins) || 0));
      // coins Pedalborn earned since the last sync (spending lowers the mirror, deposits raise it first)
      if (n > c.coins) c.stats.coins += n - c.coins;
      c.coins = n;
    }
    if (gearPercents) c.gear = gearPercents;
    return save(c);
  }

  /* ---------- One wallet ----------
     Pedalborn's save is the wallet and the gear of record. takeBank() hands over the coins
     earned elsewhere (call it only while depositing them into Pedalborn's save); takeHubGear()
     hands over parts bought at the home shop before Pedalborn existed. buyFromBank() is the
     home shop's purchase when there is no Pedalborn save yet. */
  function takeBank() {
    var c = load(),
      n = c.coinsBank;
    if (!n) return 0;
    c.coinsBank = 0;
    c.coins += n;
    save(c);
    return n;
  }
  /* Coins for loot that was replaced or not wanted. */
  function addCoins(n) {
    var c = load();
    n = Math.max(0, Math.round(Number(n) || 0));
    c.coinsBank += n;
    c.stats.coins += n;
    save(c);
    return n;
  }
  function takeHubGear() {
    var c = load(),
      g = c.hubGear;
    if (!g) return null;
    c.hubGear = null;
    save(c);
    return g;
  }
  function buyFromBank(part, tier, price, percent) {
    var c = load();
    price = Math.max(0, Math.round(Number(price) || 0));
    var owned = c.hubGear && Number.isInteger(c.hubGear[part]) ? c.hubGear[part] : -1;
    if (tier <= owned) return { ok: false, reason: 'Already owned.' };
    if (c.coinsBank < price) return { ok: false, reason: 'Not enough coins.' };
    c.coinsBank -= price;
    c.hubGear = c.hubGear || {};
    c.hubGear[part] = tier;
    c.gear = c.gear || { frame: 0, saddle: 0, wheels: 0, tires: 0 };
    c.gear[part] = Number(percent) || 0;
    save(c);
    return { ok: true, price: price };
  }

  /* ---------- The Chainrings record ---------- */
  function clearDungeon(level, title) {
    var c = load();
    level = Math.round(Number(level) || 0);
    if (level > 0 && c.dungeon.cleared.indexOf(level) < 0) c.dungeon.cleared.push(level);
    if (level > 0) c.stats.wb.clears += 1;
    if (level > c.dungeon.best) c.dungeon.best = level;
    var newTitle = title && c.titles.indexOf(title) < 0;
    if (newTitle) c.titles.push(title);
    save(c);
    return { newTitle: newTitle ? title : null };
  }

  /* The Chainrings: one finished run's numbers for the rider's class (tank, healer or dps). */
  function recordWattbound(cls, o) {
    var c = load(),
      w = c.stats.wb[cls];
    if (!w) return null;
    o = o || {};
    w.seconds += Math.max(0, Math.round(Number(o.seconds) || 0));
    if (cls === 'tank') w.blocked += Math.max(0, Math.round(Number(o.blocked) || 0));
    if (cls === 'healer') w.healed += Math.max(0, Math.round(Number(o.healed) || 0));
    if (cls === 'dps') w.dmg += Math.max(0, Math.round(Number(o.dmg) || 0));
    save(c);
    return w;
  }
  /* Time Played numbers, for the character screen. */
  function stats() {
    var c = load();
    return { stats: c.stats, xp: c.xp, rides: c.rides, dungeon: { best: c.dungeon.best, cleared: c.dungeon.cleared.length } };
  }
  function summary() {
    var c = load();
    var L = levelInfo(c.xp);
    var P = powerFor(c.xp, c.gear);
    return {
      name: c.name,
      xp: c.xp,
      level: L.level,
      paragon: L.paragon,
      into: L.into,
      need: L.need,
      pct: L.pct,
      label: L.paragon ? 'Level 100 · Paragon ' + L.paragon : 'Level ' + L.level,
      effectiveLevel: P.effectiveLevel,
      atk: P.atk,
      hp: P.hp,
      taken: P.taken,
      coins: c.coins + c.coinsBank,
      coinsBank: c.coinsBank,
      hubGear: c.hubGear,
      ftp: ftpOf(c),
      ftpSource: c.ftp ? c.ftp.src : null,
      weightKg: c.weightKg,
      riderType: c.riderType,
      gear: c.gear,
      titles: c.titles.slice(),
      dungeon: { cleared: c.dungeon.cleared.slice(), best: c.dungeon.best }
    };
  }

  root.RideCharacter = {
    KEY: KEY,
    MAX_LEVEL: MAX_LEVEL,
    RIDER_TYPES: RIDER_TYPES,
    LOOKS: LOOKS,
    look: look,
    setLook: setLook,
    kit: kit,
    gearTier: gearTier,
    POWER_STEP: POWER_STEP,
    load: load,
    save: save,
    summary: summary,
    levelCost: levelCost,
    xpToReach: xpToReach,
    levelInfo: levelInfo,
    paragonLevels: paragonLevels,
    effectiveLevel: effectiveLevel,
    powerFor: powerFor,
    normalizedPower: normalizedPower,
    tssFor: tssFor,
    estimateFtp: estimateFtp,
    setStartingEstimate: setStartingEstimate,
    adoptLegacyFtp: adoptLegacyFtp,
    setFtpFromTest: setFtpFromTest,
    awardRide: awardRide,
    awardOutdoor: awardOutdoor,
    outdoorCounted: outdoorCounted,
    claimOutdoor: claimOutdoor,
    OUTDOOR_DAYS: OUTDOOR_DAYS,
    addXp: addXp,
    raiseXpTo: raiseXpTo,
    syncPedalborne: syncPedalborne,
    recordWattbound: recordWattbound,
    stats: stats,
    fixStats: fixStats,
    takeBank: takeBank,
    addCoins: addCoins,
    takeHubGear: takeHubGear,
    buyFromBank: buyFromBank,
    COINS_PER_SECOND: COINS_PER_SECOND,
    COACH_COIN_BONUS: COACH_COIN_BONUS,
    clearDungeon: clearDungeon,
    setName: function (n) {
      var c = load();
      c.name = String(n || '').slice(0, 18);
      return save(c);
    },
    onChange: function (fn) {
      listeners.push(fn);
    }
  };
  if (root.addEventListener) {
    root.addEventListener('storage', function (e) {
      if (e.key !== KEY) return;
      var c = load();
      for (var i = 0; i < listeners.length; i++) {
        try {
          listeners[i](c);
        } catch (x) {}
      }
    });
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
