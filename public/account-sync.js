/* Ride Breakaway account sync for apps served under ridebreakaway.com
 * (Spindlkin at /spindlkin/, Wattbound at /wattbound/).
 * If the rider is signed in on ridebreakaway.com, this pulls their cloud saves
 * for this app once on load and uploads changes as they happen. Riders without
 * an account are untouched: everything stays on this device.
 * Rows live in Supabase `account_settings` (see database/account-settings.sql),
 * protected by row-level security so each rider can only reach their own rows. */
(function () {
  'use strict';
  var SB_URL = 'https://kfzoherzlaypqrportir.supabase.co';
  var SB_KEY = 'sb_publishable_z1W0dGL0ckU-PcQMndtwNQ_IvIXf_c4';
  var TOKEN_KEY = 'sb-kfzoherzlaypqrportir-auth-token';
  var OWNER_KEY = 'breakaway.account.owner.v1';
  var MAX = 1024 * 1024;
  var path = location.pathname.toLowerCase();
  var app = path.indexOf('/wattbound') === 0 ? 'wattbound' : path.indexOf('/spindlkin') === 0 ? 'spindlkin' : '';
  if (!app) return;

  function tracked(key) {
    if (!key) return false;
    if (app === 'wattbound') return key === 'raid-me';
    if (!/^(pedalkin|spindlkin-|spokemon-)/.test(key)) return false;
    return !/(backup|build-id|live-recorder|recovered|preimport|biome-preview)/.test(key);
  }

  var raw = { get: Storage.prototype.getItem, set: Storage.prototype.setItem, remove: Storage.prototype.removeItem };
  function session() {
    try {
      var s = JSON.parse(raw.get.call(localStorage, TOKEN_KEY) || 'null');
      if (!s || !s.access_token || !s.user || !s.user.id) return null;
      return s;
    } catch (e) { return null; }
  }
  var s = session();
  if (!s) return;
  // Only sync a browser whose local saves already belong to this rider.
  var owner = raw.get.call(localStorage, OWNER_KEY);
  if (owner && owner !== s.user.id) return;

  function expired() { return !s.expires_at || s.expires_at * 1000 < Date.now() + 30000; }
  function headers() {
    return { apikey: SB_KEY, Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json' };
  }
  function refresh() {
    return fetch(SB_URL + '/auth/v1/token?grant_type=refresh_token', {
      method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: s.refresh_token })
    }).then(function (r) { if (!r.ok) throw new Error('refresh ' + r.status); return r.json(); })
      .then(function (fresh) {
        if (!fresh || !fresh.access_token) throw new Error('refresh failed');
        s = fresh;
        raw.set.call(localStorage, TOKEN_KEY, JSON.stringify(fresh));
      });
  }
  function ready() { return expired() ? refresh() : Promise.resolve(); }

  var pending = {}, removed = {}, timer = 0;
  function schedule() { clearTimeout(timer); timer = setTimeout(flush, 1500); }
  function flush(keepalive) {
    var rows = [], dels = Object.keys(removed);
    Object.keys(pending).forEach(function (k) {
      var v = raw.get.call(localStorage, k);
      if (v !== null && v.length <= MAX) rows.push({ user_id: s.user.id, setting_key: k, setting_value: v, updated_at: new Date().toISOString() });
    });
    pending = {}; removed = {};
    if (!rows.length && !dels.length) return Promise.resolve();
    return ready().then(function () {
      var jobs = [];
      if (rows.length) jobs.push(fetch(SB_URL + '/rest/v1/account_settings?on_conflict=user_id,setting_key', {
        method: 'POST', keepalive: !!keepalive,
        headers: Object.assign(headers(), { Prefer: 'resolution=merge-duplicates,return=minimal' }),
        body: JSON.stringify(rows)
      }));
      if (dels.length) jobs.push(fetch(SB_URL + '/rest/v1/account_settings?user_id=eq.' + encodeURIComponent(s.user.id) +
        '&setting_key=in.(' + dels.map(function (k) { return '"' + k.replace(/"/g, '') + '"'; }).join(',') + ')', {
        method: 'DELETE', keepalive: !!keepalive, headers: headers()
      }));
      return Promise.all(jobs);
    }).catch(function (e) {
      rows.forEach(function (r) { pending[r.setting_key] = 1; });
      dels.forEach(function (k) { removed[k] = 1; });
      console.warn('[Account sync] will retry', e);
      clearTimeout(timer); timer = setTimeout(flush, 15000);
    });
  }

  Storage.prototype.setItem = function (k, v) {
    raw.set.call(this, k, v);
    if (this === localStorage && tracked(String(k))) { delete removed[k]; pending[k] = 1; schedule(); }
  };
  Storage.prototype.removeItem = function (k) {
    raw.remove.call(this, k);
    if (this === localStorage && tracked(String(k))) { delete pending[k]; removed[k] = 1; schedule(); }
  };
  addEventListener('pagehide', function () { flush(true); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) flush(true); });

  // Every load: cloud saves win (another device may have moved on), local-only saves are uploaded.
  // If anything changed, reload once so the game starts from the newest save.
  var guard = 'breakaway.account.reloaded.' + app;
  ready().then(function () {
    return fetch(SB_URL + '/rest/v1/account_settings?select=setting_key,setting_value&user_id=eq.' + encodeURIComponent(s.user.id) + '&limit=1000', { headers: headers() });
  }).then(function (r) { if (!r.ok) throw new Error('load ' + r.status); return r.json(); })
    .then(function (rows) {
      var changed = false, cloud = {};
      rows.forEach(function (row) {
        if (!tracked(row.setting_key)) return;
        cloud[row.setting_key] = 1;
        delete pending[row.setting_key];
        if (raw.get.call(localStorage, row.setting_key) !== row.setting_value) {
          raw.set.call(localStorage, row.setting_key, row.setting_value); changed = true;
        }
      });
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (tracked(k) && !cloud[k]) pending[k] = 1;
      }
      raw.set.call(localStorage, OWNER_KEY, s.user.id);
      var again = sessionStorage.getItem(guard);
      return flush().then(function () {
        if (changed && !again) { sessionStorage.setItem(guard, '1'); location.reload(); }
        else sessionStorage.removeItem(guard);
      });
    })
    .catch(function (e) { console.warn('[Account sync] could not load cloud saves', e); });
})();
