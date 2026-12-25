/* Room lights, the games' half (owner, Dec 25). Games say what is happening; the Spokebound page
 * holds the strip's Bluetooth connection and turns it into light (ride-lights-strip.ts).
 *   RideLights.state(game, 'warn' | 'down' | 'wipe' | 'victory' | '')   stays until it changes
 *   RideLights.moment(game, 'crit' | 'hurt' | 'kill' | 'levelup' | 'catch' | 'encounter' | 'ambush')   once
 *   RideLights.place(game, 'forest' | 'coast' | 'desert' | 'mountain' | '')   Spindlkin's biome
 *   RideLights.gauge(game, 'below' | 'in' | 'above' | '')   Spindlkin's taming gauge
 * Safe to call every frame: a state, place or gauge is only sent when it changes. Does nothing without lights. */
(function () {
  'use strict';
  var root = typeof globalThis !== 'undefined' ? globalThis : window;
  var ch = null, last = {};
  try { if (typeof window !== 'undefined' && typeof BroadcastChannel === 'function') ch = new BroadcastChannel('spokebound-lights'); } catch (e) {}
  function send(kind, game, value) {
    if (ch) try { ch.postMessage({ kind: kind, game: game, value: value }); } catch (e) {}
  }
  function held(kind) {
    return function (game, value) {
      value = value || '';
      var key = kind + game;
      if ((last[key] || '') === value) return;
      last[key] = value;
      send(kind, game, value);
    };
  }
  root.RideLights = { state: held('state'), place: held('place'), gauge: held('gauge'), moment: function (game, value) { send('moment', game, value); } };
})();
