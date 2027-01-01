/* Spokebound level ring: the shared character's level, an XP ring that fills as XP comes in,
   and the coin count. One file, copied unchanged into each game (like ride-character.js).

   LevelRing.mount(host, {
     theme: 'hud' | 'pedalborn' | 'spindlkin',
     left, top,            // px inside host (host should be position: relative/absolute/fixed)
     fixed: true,          // optional: pin to the window instead of the host
     shown: () => bool,    // optional: hide the ring when this returns false
     coins: () => number,  // optional: the game's live wallet (defaults to the shared character's)
     xp: () => number      // optional: live XP (defaults to the shared character's)
   }) -> { el, update(), destroy() }

   It reads the shared character twice a second, so it moves with every game's XP and coins and
   with rides finished in another tab. When XP goes up it shows "+N XP" for a moment. */
(function (root) {
  'use strict';
  var THEMES = {
    pedalborn: {
      bar: '#ffe777', off: '#2a3570', ink: '#f6f7ff', pill: '#060b20', gain: '#fff6c8',
      font: "'VT323', monospace", big: 44, small: 20, coin: 34, xp: 26, coinPx: 32
    },
    // The same ring on every ride screen (owner, Jan 1).
    hud: {
      bar: '#ffe777', off: '#2a3570', ink: '#f6f7ff', pill: '#060b20', gain: '#fff6c8',
      font: "'Jersey 10', 'VT323', monospace", big: 48, small: 20, coin: 34, xp: 25, coinPx: 32
    },
    spindlkin: {
      bar: '#f6d58c', off: '#21484e', ink: '#fcf0d6', pill: '#102f36', gain: '#fff6c8',
      font: "'Pedalkin Minecraft', Minecraft, monospace", big: 38, small: 15, coin: 26, xp: 17, coinPx: 32
    }
  };
  // Spinning coin: a 5-frame, 16x16 pixel sprite sheet (80x16), stepped like the game sprites.
  var COIN_SHEET = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFAAAAAQCAYAAACBSfjBAAACXElEQVRYR+WYy3ECMQyGTQNwDbf0QBspgg4y6YAOMumAItIGPXAjV2iA+PdKi2xLtnaZgZnEF2BZvT7LknYXwVgvy+VV/vVzuSyse7Xr98pDJ+uYalvKsm9TdXj9r6Cw4Ol8ybisV8v02+MIdJzOZ5KHiWtYr1YuWTY66Bh8gG2PXU2Wr3l1tOLXfMgASqfDvsir7ZCQPRAZvH1UD7n4eTiG8PbpB8G+HHbz5Er/Pfab8SP299r/EeAoXIIDNYIHEPjegjgCFPCgwhOA3LJHA2zGT45pMSSApvAW/1IpdGRTBS/Q/tCmeCGW/syVC8n/uDr2m/HLhFJOoQ1QwDvsFmGzG45iK5tuR4DujTpwBDevQxxzQEAGy3P8KxBO+ypAxB/hwX7yn+CBhfRFByjg8bFleH2AsXmkbCVozwI4wb4GXmZtSh4spYQZAHOBlIGURX2AsXPGnUvLmQF09/ghA3p2Bpb1v5+B3DBS/bp10H8J0FH/8wxUBDjj/gJAa4LQa+BwCnv1XwCkwZe7LTKQjuJYSOmQWc1gbhF/yBFuzLG13/XkwT6WsecAldkNgjL7ptRArl9zuzA6OK85XXi0T02grF+sOwNYzLyyeWqxF4M0ddAyJcTv1ijSG0a9YwzMJV1fF/foM8rg8Y+bWGpkdgeVYVpPUPIec5CudgIXpBOoBcfhrl4mWBCnwJsLsILohFfHf5t5+T/Lf/NlwvdH/jIB4LA8D/WAqMl7ZGUwrKO3aeWBkdnETaD3DC/t4rvXf/MVlfd1jnXa75XnbPJumgZRXpuyedI267DkfwErQyw+eVsjjwAAAABJRU5ErkJgggAA';
  var R = 40, C = 2 * Math.PI * R;
  function addStyle(host) {
    var scope = host.getRootNode ? host.getRootNode() : null, home = scope && scope.host ? scope : document.head;
    if (!home || (home.querySelector && home.querySelector('[data-level-ring]'))) return;
    var st = document.createElement('style');
    st.textContent =
      '.rb-coin{display:inline-block;flex:none;background:url(' + COIN_SHEET + ') 0 0/500% 100% no-repeat;' +
      'image-rendering:pixelated;animation:rb-coin-spin .8s steps(5) infinite}' +
      '@keyframes rb-coin-spin{to{background-position-x:125%}}' +
      '@media (prefers-reduced-motion: reduce){.rb-coin{animation:none}}';
    if (st.setAttribute) st.setAttribute('data-level-ring', '');
    home.appendChild(st);
  }
  function coinSvg(px) {
    return '<i class="rb-coin" aria-hidden="true" style="width:' + px + 'px;height:' + px + 'px"></i>';
  }
  function fmt(n) {
    return Math.max(0, Math.floor(Number(n) || 0)).toLocaleString('en-US');
  }

  function mount(host, opts) {
    opts = opts || {};
    addStyle(host);
    var t = THEMES[opts.theme] || THEMES.pedalborn;
    var el = document.createElement('div');
    el.className = 'rb-level-ring';
    el.setAttribute('role', 'status');
    el.style.cssText =
      'position:' + (opts.fixed ? 'fixed' : 'absolute') + ';left:' + (opts.left == null ? 24 : opts.left) + 'px;top:' + (opts.top == null ? 24 : opts.top) +
      'px;z-index:' + (opts.fixed ? 2147483000 : 30) + ';pointer-events:none;display:flex;align-items:center;gap:12px;font-family:' + t.font +
      ';color:' + t.ink + ';line-height:1';
    el.innerHTML =
      '<span style="position:relative;width:100px;height:100px;flex:none">' +
      '<svg width="100" height="100" viewBox="0 0 100 100" aria-hidden="true">' +
      '<circle cx="50" cy="50" r="49" fill="' + t.pill + '"/>' +
      '<circle cx="50" cy="50" r="' + R + '" fill="none" stroke="' + t.off + '" stroke-width="10"/>' +
      '<circle class="rb-arc" cx="50" cy="50" r="' + R + '" fill="none" stroke="' + t.bar + '" stroke-width="10" stroke-dasharray="0 ' + C.toFixed(1) + '" transform="rotate(-90 50 50)" style="transition:stroke-dasharray .6s ease-out"/>' +
      '<circle class="rb-gain" cx="50" cy="50" r="' + R + '" fill="none" stroke="' + t.gain + '" stroke-width="10" stroke-dasharray="0 ' + C.toFixed(1) + '" transform="rotate(-90 50 50)" opacity="0" style="transition:opacity .8s"/>' +
      '</svg>' +
      '<span style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:.85">' +
      '<small style="font-size:' + t.small + 'px">LV</small><b class="rb-lv" style="font-size:' + t.big + 'px;font-weight:400">1</b></span></span>' +
      '<span style="display:flex;flex-direction:column;gap:6px;align-items:flex-start">' +
      '<span style="display:flex;align-items:center;gap:8px;padding:4px 14px 4px 8px;background:' + t.pill + ';border-radius:999px;font-size:' + t.coin + 'px;color:' + t.bar + '">' +
      coinSvg(t.coinPx) + '<span class="rb-coins">0</span></span>' +
      '<span style="display:flex;gap:8px;align-items:center">' +
      '<span class="rb-xp" style="padding:3px 12px;background:' + t.pill + ';border-radius:999px;font-size:' + t.xp + 'px">0 / 0 XP</span>' +
      '<span class="rb-pop" style="padding:3px 10px;background:' + t.pill + ';border-radius:999px;color:' + t.bar + ';font-size:' + t.xp + 'px;opacity:0;transition:opacity .4s"></span>' +
      '</span></span>';
    host.appendChild(el);

    var q = function (s) { return el.querySelector(s); };
    var last = { xp: null, text: '' }, popTimer = 0, timer = 0;

    function update() {
      var RC = root.RideCharacter;
      var shown = !opts.shown || opts.shown();
      el.style.display = RC && shown ? 'flex' : 'none';
      if (!RC || !shown) return;
      var c;
      try { c = RC.load(); } catch (e) { return; }
      var xp = opts.xp ? Number(opts.xp()) || 0 : Number(c.xp) || 0;
      var info = RC.levelInfo(xp);
      var L = info.rawLevel, need = RC.levelCost(L), into = Math.max(0, xp - RC.xpToReach(L));
      var pct = Math.max(0, Math.min(1, into / need));
      var coins = opts.coins ? opts.coins() : (Number(c.coins) || 0) + (Number(c.coinsBank) || 0);
      var text = L + '|' + Math.floor(into) + '|' + Math.floor(coins);
      if (text !== last.text) {
        q('.rb-lv').textContent = L;
        q('.rb-xp').textContent = fmt(into) + ' / ' + fmt(need) + ' XP';
        q('.rb-coins').textContent = fmt(coins);
        q('.rb-arc').setAttribute('stroke-dasharray', (pct * C).toFixed(1) + ' ' + C.toFixed(1));
        el.setAttribute('aria-label', 'Level ' + L + ', ' + fmt(into) + ' of ' + fmt(need) + ' XP, ' + fmt(coins) + ' coins');
        last.text = text;
      }
      if (last.xp != null && xp - last.xp >= 1) {
        var gained = xp - last.xp, gp = Math.min(pct, gained / need);
        var g = q('.rb-gain');
        g.setAttribute('stroke-dasharray', (gp * C).toFixed(1) + ' ' + C.toFixed(1));
        g.setAttribute('stroke-dashoffset', (-(pct - gp) * C).toFixed(1));
        g.setAttribute('opacity', '1');
        var pop = q('.rb-pop');
        // Riding XP trickles in every second; only call out real chunks.
        if (gained >= 5) {
          pop.textContent = '+' + fmt(gained) + ' XP';
          pop.style.opacity = '1';
        }
        clearTimeout(popTimer);
        popTimer = setTimeout(function () {
          pop.style.opacity = '0';
          g.setAttribute('opacity', '0');
        }, 2200);
      }
      last.xp = xp;
    }
    update();
    timer = setInterval(update, 500);
    return {
      el: el,
      update: update,
      destroy: function () {
        clearInterval(timer);
        clearTimeout(popTimer);
        el.remove();
      }
    };
  }

  root.LevelRing = { mount: mount, THEMES: THEMES };
})(typeof window !== 'undefined' ? window : globalThis);
