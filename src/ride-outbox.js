/* Spokebound ride outbox.
 *
 * Every game hands its finished ride to Spokebound through this outbox. Games served under
 * ridebreakaway.com (The Chainrings at /wattbound/, Spindlkin at /spindlkin/) add the ride here;
 * the Spokebound app empties it the next time it opens: each ride joins the ride
 * history.
 *
 * Plain script: defines globalThis.RideOutbox. Keep the copies in every repo identical.
 *
 *   RideOutbox.add(ride)  ride: {id, start, end, name, mode, meters, elapsed, kcal, gain, avgPower, tcx}
 *   RideOutbox.list()     every waiting ride, oldest first
 *   RideOutbox.remove(id)
 *   RideOutbox.tcxFromSamples(samples, {name})  samples: [{t: unix seconds, w, c, hr, d: meters so far}] -> TCX text
 *   RideOutbox.rideFromSamples(samples, {mode, name}) -> a ride ready for add()
 */
(function (root) {
  'use strict';
  var DB = 'ride-breakaway-outbox-v1', STORE = 'rides';

  function open() {
    return new Promise(function (resolve, reject) {
      if (!root.indexedDB) return reject(new Error('This browser cannot store rides.'));
      var req = root.indexedDB.open(DB, 1);
      req.onupgradeneeded = function () {
        if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE, { keyPath: 'id' });
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error || new Error('Could not open the ride outbox.')); };
    });
  }
  function tx(mode, work) {
    return open().then(function (db) {
      return new Promise(function (resolve, reject) {
        var t = db.transaction(STORE, mode), out;
        t.oncomplete = function () { db.close(); resolve(out); };
        t.onerror = t.onabort = function () { db.close(); reject(t.error || new Error('Ride outbox failed.')); };
        work(t.objectStore(STORE), function (v) { out = v; });
      });
    });
  }

  function add(ride) {
    if (!ride || !ride.id || typeof ride.tcx !== 'string' || ride.tcx.length < 50) return Promise.reject(new Error('Not a ride.'));
    var r = {};
    for (var k in ride) r[k] = ride[k];
    r.addedAt = Date.now();
    return tx('readwrite', function (store) { store.put(r); });
  }
  function list() {
    return tx('readonly', function (store, done) {
      var req = store.getAll();
      req.onsuccess = function () { done((req.result || []).sort(function (a, b) { return a.addedAt - b.addedAt; })); };
    });
  }
  function remove(id) { return tx('readwrite', function (store) { store.delete(id); }); }

  var esc = function (v) { return String(v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]; }); };
  var iso = function (s) { return new Date(s * 1000).toISOString().replace(/\.\d{3}Z$/, 'Z'); };
  var num = function (v) { return v != null && isFinite(v) && v >= 0; };

  /* Distance for a game with no road of its own (The Chainrings): speed from watts on a flat road,
     the same physics as Classic (virtual-drivetrain.ts advanceRoadSpeed at 0% grade). */
  function flatRoad(riderKg, bikeLb, crr) {
    var bike = Number(bikeLb), roll = Number(crr), kg = Number(riderKg);
    return { massKg: (kg >= 30 && kg <= 250 ? kg : 75) + (bike >= 2 && bike <= 110 ? bike : 22) / 2.2046226218,
      crr: crr !== '' && crr != null && roll >= 0 && roll <= 0.02 ? roll : 0.004 };
  }
  function roadStep(v, watts, seconds, road) {
    if (!(seconds > 0)) return v;
    var m = road.massKg, p = Math.max(0, watts || 0) * 0.975;
    var force = function (s) { return m * 9.80665 * road.crr + 0.5 * 1.225 * 0.38 * s * s; };
    if (!p) return Math.max(0, Math.min(35, v - force(v) / m * seconds));
    var lo = 0, hi = 35, bal = function (n) { return 0.5 * m * (n * n - v * v) - seconds * (p - force((v + n) / 2) * (v + n) / 2); };
    if (bal(0) >= 0) return 0;
    for (var i = 0; i < 40; i++) { var mid = (lo + hi) / 2; if (bal(mid) > 0) hi = mid; else lo = mid; }
    return (lo + hi) / 2;
  }

  /* An indoor ride as TCX: time, power, cadence, heart rate and distance when the game has it (no GPS). */
  function metersOf(samples) { var d = Number(samples[samples.length - 1].d); return d > 0 && isFinite(d) ? d : 0; }
  function tcxFromSamples(samples, meta) {
    meta = meta || {};
    if (!samples || samples.length < 2) throw new Error('Not enough ride data.');
    var start = iso(samples[0].t), last = samples[samples.length - 1].t;
    var secs = Math.max(1, last - samples[0].t), kj = 0, hrSum = 0, hrN = 0, hrMax = 0;
    var pts = samples.map(function (s, i) {
      var dt = i ? Math.max(0, Math.min(5, s.t - samples[i - 1].t)) : 0;
      if (num(s.w)) kj += s.w * dt / 1000;
      if (num(s.hr) && s.hr > 0) { hrSum += s.hr; hrN++; hrMax = Math.max(hrMax, s.hr); }
      return '<Trackpoint><Time>' + iso(s.t) + '</Time>' +
        (num(s.d) ? '<DistanceMeters>' + Number(s.d).toFixed(1) + '</DistanceMeters>' : '') +
        (num(s.hr) && s.hr > 0 ? '<HeartRateBpm><Value>' + Math.round(s.hr) + '</Value></HeartRateBpm>' : '') +
        (num(s.c) ? '<Cadence>' + Math.min(254, Math.round(s.c)) + '</Cadence>' : '') +
        (num(s.w) ? '<Extensions><ns3:TPX><ns3:Watts>' + Math.round(s.w) + '</ns3:Watts></ns3:TPX></Extensions>' : '') +
        '</Trackpoint>';
    }).join('');
    return '<?xml version="1.0" encoding="UTF-8"?><TrainingCenterDatabase xmlns="http://www.garmin.com/xmlschemas/TrainingCenterDatabase/v2" xmlns:ns3="http://www.garmin.com/xmlschemas/ActivityExtension/v2">' +
      '<Activities><Activity Sport="Biking"><Id>' + start + '</Id><Notes>' + esc(meta.name || 'Spokebound ride') + '</Notes><Lap StartTime="' + start + '">' +
      '<TotalTimeSeconds>' + secs + '</TotalTimeSeconds><DistanceMeters>' + (metersOf(samples) ? metersOf(samples).toFixed(1) : 0) + '</DistanceMeters><Calories>' + Math.round(kj) + '</Calories>' +
      (hrN ? '<AverageHeartRateBpm><Value>' + Math.round(hrSum / hrN) + '</Value></AverageHeartRateBpm><MaximumHeartRateBpm><Value>' + Math.round(hrMax) + '</Value></MaximumHeartRateBpm>' : '') +
      '<Intensity>Active</Intensity><TriggerMethod>Manual</TriggerMethod><Track>' + pts + '</Track></Lap></Activity></Activities></TrainingCenterDatabase>';
  }

  /* A finished ride from 1-second samples, ready for add(). */
  function rideFromSamples(samples, meta) {
    meta = meta || {};
    var tcx = tcxFromSamples(samples, meta);
    var t0 = samples[0].t, t1 = samples[samples.length - 1].t, kj = 0, wSum = 0, wN = 0;
    for (var i = 0; i < samples.length; i++) {
      var s = samples[i];
      if (num(s.w)) { wSum += s.w; wN++; if (i) kj += s.w * Math.max(0, Math.min(5, s.t - samples[i - 1].t)) / 1000; }
    }
    var start = new Date(t0 * 1000).toISOString();
    return {
      id: (meta.mode || 'ride') + ':' + start, start: start, end: new Date(t1 * 1000).toISOString(),
      name: meta.name || 'Spokebound ride', mode: meta.mode || 'classic', meters: metersOf(samples), elapsed: t1 - t0,
      kcal: Math.round(kj), gain: 0, avgPower: wN ? wSum / wN : null, tcx: tcx
    };
  }

  root.RideOutbox = { DB: DB, add: add, list: list, remove: remove, tcxFromSamples: tcxFromSamples, rideFromSamples: rideFromSamples, flatRoad: flatRoad, roadStep: roadStep };
})(typeof globalThis !== 'undefined' ? globalThis : this);
