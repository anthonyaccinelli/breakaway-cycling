// The handheld overlay (approved Dec 11 mockup: claude.ai/artifact/7GSmombQYZQLUgBh8M7zur).
//
// A small always-on-top "handheld" for riding while watching something else: a screen on
// top (the live road while exploring, the battlefield in a fight), a strip under it (the
// next 5 miles' elevation, the enemies' health, or the reward to pick), the PEDALBORN
// wordmark with a minimize button, and five readouts (heart rate added Dec 24). Minimized, the screen goes and the
// strip, an XP bar and the readouts stay: for grinding levels. A fight pops it open until
// the victory screen closes.
//
// Designed at 300 wide (470 tall open, 366 minimized) and shown at 80%: a 240 × 376 window
// (240 × 293 minimized). The design scales to whatever window it is in.
//
// Presentation only: game.js builds the model (handheldModel) and draws the road and the
// cyclist on this window's own animation frames.

export const HANDHELD = Object.freeze({ width: 300, open: 470, mini: 366, scale: 0.8 });
export const HANDHELD_LAYOUT_KEY = 'pedalborne-overlay-layout-v1';
export const HANDHELD_MINI_KEY = 'pedalborne-overlay-mini-v1';

// The window to ask for (CSS px).
export function handheldWindowSize(mini) {
  return {
    width: Math.round(HANDHELD.width * HANDHELD.scale),
    height: Math.round((mini ? HANDHELD.mini : HANDHELD.open) * HANDHELD.scale)
  };
}

const read = (store, key) => {
  try {
    return store?.getItem(key);
  } catch {
    return null;
  }
};
const write = (store, key, value) => {
  try {
    store?.setItem(key, value);
  } catch {}
};
// 'handheld' (default) or 'bar' (the wide strip along the bottom).
export const overlayLayout = store => (read(store, HANDHELD_LAYOUT_KEY) === 'bar' ? 'bar' : 'handheld');
export const setOverlayLayout = (store, layout) =>
  write(store, HANDHELD_LAYOUT_KEY, layout === 'bar' ? 'bar' : 'handheld');
export const handheldMini = store => read(store, HANDHELD_MINI_KEY) === '1';
export const setHandheldMini = (store, mini) => write(store, HANDHELD_MINI_KEY, mini ? '1' : '0');

// Minimized only while there's no fight and no victory screen to see.
export const handheldShowsMini = (mini, { battle = false, reward = false } = {}) =>
  !!mini && !battle && !reward;

export const HANDHELD_CSS = `
html,body{margin:0!important;padding:0!important;height:100%!important;overflow:hidden!important;background:#070e2b}
.pb-hh-stage{position:absolute;left:50%;top:50%;width:300px;transform-origin:center center}
.pb-hh{position:relative;box-sizing:border-box;width:300px;height:470px;padding:14px 14px 16px;background:#1d2d78;
 border:4px solid #070e2b;border-radius:14px 14px 46px 14px;display:flex;flex-direction:column;gap:9px;
 font-family:'VT323',monospace;color:#fff;-webkit-user-select:none;user-select:none}
.pb-hh[data-mini]{height:366px}
.pb-hh-bezel{background:#070e2b;border-radius:10px 10px 30px 10px;padding:9px 9px 12px;display:flex;flex-direction:column;gap:7px}
.pb-hh-screen{position:relative;height:150px;border:3px solid #a7b2d1;border-radius:4px;overflow:hidden;box-sizing:border-box;background:#3f8fd0}
.pb-hh[data-mini] .pb-hh-screen{display:none}
.pb-hh-road,.pb-hh-sprites{position:absolute;top:0;left:-40px;width:384px;height:144px;image-rendering:pixelated;display:block}
.pb-hh-road,.pb-hh-sprites{filter:var(--day-grade,none)}
.pb-hh-screen{isolation:isolate}.pb-hh-day{position:absolute;inset:0;background:var(--day-wash,none);mix-blend-mode:multiply;pointer-events:none}.pb-hh:not([data-scene='road']) .pb-hh-day{display:none}
.pb-hh-field{position:absolute;inset:0;container-type:size;overflow:hidden}
.pb-hh[data-scene='road'] .pb-hh-field,.pb-hh:not([data-scene='road']) .pb-hh-road,.pb-hh:not([data-scene='road']) .pb-hh-sprites{display:none}
.pb-hh-tag{position:absolute;top:5px;background:#0d1955e6;border:1px solid #a7b2d1;padding:1px 6px;font-size:14px;line-height:1.1;white-space:nowrap}
.pb-hh-tag.l{left:5px}.pb-hh-tag.r{right:5px;border-color:#ffe777;color:#ffe777}
.pb-hh-banner{position:absolute;left:0;right:0;top:0;background:#070e2be0;padding:3px 6px;font-size:15px;line-height:1.1;text-align:center;color:#ffe777;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pb-hh[data-scene='road'] .pb-hh-banner:empty{display:none}
.pb-hh:not([data-scene='road']) .pb-hh-tag,.pb-hh[data-banner] .pb-hh-tag{display:none}
.pb-hh-story{position:absolute;left:0;right:0;bottom:0;background:#070e2be0;padding:5px 8px 6px;font-size:16px;line-height:1.05;text-align:center;color:#fff}
.pb-hh[data-fell] .pb-hh-sprites{display:none}.pb-hh[data-fell] .pb-hh-road{filter:brightness(.38) saturate(.75) hue-rotate(18deg)}.pb-hh[data-fell] .pb-hh-banner{color:#ff7a6b}
.pb-hh-story:empty,.pb-hh:not([data-scene='road']) .pb-hh-story{display:none}
.pb-hh-strip{position:relative;height:46px;background:#0d1955;border-radius:3px 3px 18px 3px;overflow:hidden}
.pb-hh[data-mini] .pb-hh-strip{height:74px}
.pb-hh-profile{position:absolute;inset:0;width:100%;height:100%;display:block;image-rendering:pixelated}
.pb-hh-plabel{position:absolute;top:2px;font-size:13px;line-height:1.1;color:#c9d5f5;text-shadow:0 1px 0 #070e2b}
.pb-hh-plabel.l{left:6px}.pb-hh-plabel.r{right:6px;color:#ffe777}
.pb-hh-plabel.b{left:6px;top:auto;bottom:2px;color:#fff;background:#0d1955cc;padding:0 3px}
.pb-hh:not([data-mini]) .pb-hh-plabel.b{display:none}
.pb-hh-foes{position:absolute;inset:0;display:grid;place-items:center;overflow:hidden;box-sizing:border-box;background:#2a1030;border:3px solid #a7b2d1;border-radius:4px}
.pb-hh-foes>i{position:absolute;left:0;top:0;bottom:0;transition:width .3s linear}
.pb-hh-foes>b{position:relative;font-weight:400;font-size:44px;line-height:.95;white-space:nowrap;-webkit-text-stroke:.6px currentColor;text-shadow:-2px -2px 0 #14060c,2px -2px 0 #14060c,-2px 2px 0 #14060c,2px 2px 0 #14060c,0 4px 0 #14060c}
.pb-hh-foes[data-long]>b{font-size:36px}
#cq-preview .pb-hh-foes small{display:inline;font-size:.65em;letter-spacing:0;margin:0;color:inherit;-webkit-text-stroke:0}
/* In a fight the enemy's name is a tag in the picture's corner. */
.pb-hh[data-scene='field'] .pb-hh-banner{right:auto;max-width:100%;box-sizing:border-box;z-index:40;font-size:19px;line-height:1;padding:4px 9px 5px;text-align:left}
.pb-hh-choices{position:absolute;inset:4px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px}
#cq-preview .pb-hh-choices button{display:block;min-width:0;font:inherit;font-size:14px;line-height:1;white-space:normal;text-align:center;padding:2px 4px;background:#102158;border:2px solid #a7b2d1;border-radius:4px;color:#fff;cursor:pointer;overflow:hidden}
#cq-preview .pb-hh-choices button[aria-pressed='true']{border-color:#ffe777;color:#ffe777;background:#66531a;box-shadow:inset 0 0 0 1px #ffe777}
#cq-preview .pb-hh-choices button[aria-pressed='true'] small{color:#fff2b8}
#cq-preview .pb-hh-choices small{display:block;font-size:12px;line-height:1.1;color:#c9d5f5;margin:0;letter-spacing:0}
#cq-preview .pb-hh-choices .cq-key{display:inline;color:#ffe777;font-weight:400;margin:0}
.pb-hh-strip>[hidden]{display:none!important}
.pb-hh-bar{height:12px;background:#2a1030;border:2px solid #a7b2d1;box-sizing:border-box}
.pb-hh-bar i{display:block;height:100%;width:0;background:#e2475a}
.pb-hh-brand{position:relative;height:24px;display:flex;align-items:center;justify-content:center}
.pb-hh-brand span{font-family:'Cinzel','Liberation Serif',Georgia,serif;font-weight:700;font-size:17px;letter-spacing:3px;color:#ffe777}
/* The big prompt takes the bottom quarter: HP and stamina go to the thin bars, as on the road. */
.pb-hh-prompt{display:none}
.pb-hh[data-prompt] .pb-hh-prompt{display:block;margin:0 -5px -4px}
.pb-hh-prompt>.pb-prompt{height:118px}
.pb-hh[data-prompt] .pb-hh-vitals{display:flex;padding-right:0}
.pb-hh[data-prompt] .pb-hh-brand{height:16px}
.pb-hh[data-prompt] :is(.pb-hh-brand>span,.pb-hh-toggle,.pb-hh-tile[data-tile='hp'],.pb-hh-tile[data-tile='stamina']){display:none!important}
.pb-hh[data-prompt] .pb-hh-tiles{grid-template-rows:minmax(0,1fr)}
.pb-hh[data-prompt] .pb-hh-tile{padding:2px 7px}
.pb-hh[data-prompt] .pb-hh-v{font-size:30px}
/* On the road the wordmark's row is HP and stamina, bars only (owner, Dec 25); a fight has them in boxes. */
.pb-hh-vitals{display:none;gap:8px;width:100%;box-sizing:border-box;padding-right:36px}
.pb-hh[data-scene='road'] .pb-hh-vitals{display:flex}
.pb-hh[data-scene='road'] .pb-hh-brand>span{display:none}
.pb-hh-vitals .pb-hh-bar{flex:1;height:16px}
.pb-hh-vitals [data-vital='hp'] i{background:#32e05a}
.pb-hh-vitals [data-vital='stamina'] i{background:#4fb8d8}
#cq-preview .pb-hh-toggle{position:absolute;right:0;top:0;width:28px;height:24px;min-height:0;min-width:0;margin:0;padding:0;background:#102158;border:2px solid #a7b2d1;border-radius:4px;color:#ffe777;font-family:'VT323',monospace;font-size:20px;line-height:1;cursor:pointer}
.pb-hh-xp{display:flex;flex-direction:column;gap:3px}
.pb-hh:not([data-mini]) .pb-hh-xp{display:none}
.pb-hh-xp>div:first-child{display:flex;justify-content:space-between;font-size:16px;line-height:1;color:#ffe777}
.pb-hh-xp>div:first-child span+span{color:#c9d5f5}
.pb-hh-xp .pb-hh-bar{height:10px;background:#070e2b}
.pb-hh-xp .pb-hh-bar i{background:#7ee0ff}
.pb-hh-tiles{flex:1 1 auto;display:grid;grid-template-columns:repeat(12,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr));gap:8px;min-height:0}
.pb-hh-tile{background:#102158;border:3px solid #a7b2d1;border-radius:6px;padding:5px 9px;display:flex;flex-direction:column;justify-content:space-between;min-width:0;overflow:hidden}
.pb-hh-k{display:flex;justify-content:space-between;gap:6px;font-size:16px;line-height:1;color:#ffe777;white-space:nowrap}
.pb-hh-k span+span{color:#c9d5f5}
.pb-hh-v{font-size:38px;line-height:1;white-space:nowrap}
#cq-preview .pb-hh-v small{display:inline;font-size:16px;line-height:1;color:#c9d5f5;margin:0;letter-spacing:0}
.pb-hh-v{overflow:hidden}
.pb-hh-tile .pb-hh-bar{height:14px}
.pb-hh-tile[data-tile='hp'] .pb-hh-bar i{background:#32e05a}
.pb-hh-tile[data-tile='stamina'] .pb-hh-bar i{background:#4fb8d8}
.pb-hh-tile[hidden]{display:none}
/* One layout everywhere (owner, Dec 25): POWER | HEART | GEAR or CADENCE, then TIME | DISTANCE on the
   road and HP | STAMINA in a fight. Fights always show cadence. */
.pb-hh-tile{grid-column:span 4;padding:5px 7px}
.pb-hh-tile:is([data-tile='time'],[data-tile='distance'],[data-tile='hp'],[data-tile='stamina']){grid-column:span 6;padding:5px 9px}
.pb-hh-tile[data-tile='heart'] .pb-hh-v{color:#ff9fb0}
`;

const tile = (key, label, extra = '') =>
  `<div class="pb-hh-tile" data-tile="${key}"><span class="pb-hh-k"><span>${label}</span><span data-hh="${key}-note"></span></span>` +
  (extra || `<span class="pb-hh-v" data-hh="${key}"></span>`) +
  `</div>`;

export const HANDHELD_MARKUP =
  `<div class="pb-hh-stage"><div class="pb-hh" data-scene="road" role="region" aria-label="Pedalborn overlay">` +
  `<div class="pb-hh-bezel"><div class="pb-hh-screen">` +
  `<canvas class="pb-hh-road" aria-hidden="true"></canvas><canvas class="pb-hh-sprites" aria-hidden="true"></canvas><i class="pb-hh-day"></i>` +
  `<div class="pb-hh-field"></div>` +
  `<span class="pb-hh-tag l" data-hh="chip"></span><span class="pb-hh-tag r" data-hh="boss-in"></span>` +
  `<div class="pb-hh-banner" data-hh="banner"></div><div class="pb-hh-story" data-hh="story"></div></div>` +
  `<div class="pb-hh-strip">` +
  `<div data-hh-part="profile"><canvas class="pb-hh-profile" width="252" height="74" role="img" aria-label="Elevation of this 5-mile stretch, with your place on it"></canvas>` +
  `<span class="pb-hh-plabel l">5 MI VIEW</span><span class="pb-hh-plabel r" data-hh="climb"></span>` +
  `<span class="pb-hh-plabel b" data-hh="mini-note"></span></div>` +
  `<div class="pb-hh-foes" data-hh-part="foes" role="img" hidden></div>` +
  `<div class="pb-hh-choices" data-hh-part="choices" hidden></div>` +
  `</div></div>` +
  `<div class="pb-hh-brand"><span>PEDALBORN</span>` +
  `<div class="pb-hh-vitals"><div class="pb-hh-bar" data-vital="hp" role="img"><i data-hh-bar="vital-hp"></i></div>` +
  `<div class="pb-hh-bar" data-vital="stamina" role="img"><i data-hh-bar="vital-stamina"></i></div></div>` +
  `<button type="button" class="pb-hh-toggle" data-hh-toggle></button></div>` +
  `<div class="pb-hh-xp"><div><span data-hh="xp-level"></span><span data-hh="xp-left"></span></div>` +
  `<div class="pb-hh-bar"><i data-hh-bar="xp"></i></div></div>` +
  `<div class="pb-hh-tiles">` +
  tile('power', 'POWER') +
  tile('heart', 'HEART') +
  tile('gear', 'GEAR') +
  tile('cadence', 'CADENCE') +
  tile('time', 'TIME') +
  tile('distance', 'DISTANCE') +
  tile('hp', 'HP', '<div class="pb-hh-bar"><i data-hh-bar="hp"></i></div>') +
  tile('stamina', 'STAMINA', '<div class="pb-hh-bar"><i data-hh-bar="stamina"></i></div>') +
  `</div><div class="pb-hh-prompt" role="group" aria-label="What to do now"></div><div class="pb-hh-level"><div data-hh="level" role="status"></div><div class="pb-hh-foot">` +
  `<div class="pb-hh-restored"><span>HP RESTORED</span><span data-hh="level-seconds"></span></div>` +
  `<div class="pb-lv-count"><i data-hh-bar="level"></i></div>` +
  `<div class="pb-hh-live"><span>POWER</span><b data-hh="level-power"></b><span>HEART</span><b class="heart" data-hh="level-heart"></b></div>` +
  `</div></div></div></div>`;

// How far across the profile the rider's line stands: a third (owner, Dec 25).
export const RIDER_LINE = 1 / 3;
// Draws this stretch's elevation: a pixel column per step, the climb in gold, the road already
// ridden darker, and the rider's place as a gold line.
export function drawProfile(canvas, profile, mini) {
  const g = canvas.getContext('2d'),
    w = canvas.width,
    h = mini ? 74 : 46;
  if (canvas.height !== h) canvas.height = h;
  g.clearRect(0, 0, w, h);
  const e = profile?.elevations || [];
  if (e.length < 2) return;
  const lo = Math.min(...e),
    hi = Math.max(...e),
    span = Math.max(30, hi - lo),
    top = 18,
    room = h - top - (mini ? 16 : 2),
    step = w / e.length,
    x = Math.round(RIDER_LINE * w);
  for (let i = 0; i < e.length; i++) {
    const y = Math.round(top + room - ((e[i] - lo) / span) * room),
      climb = profile.climb && i >= profile.climb[0] && i <= profile.climb[1];
    const ridden = (i + 1) * step <= x;
    g.fillStyle = climb ? (ridden ? '#8a6a33' : '#d9a441') : ridden ? '#36447c' : '#5d6fb4';
    g.fillRect(Math.floor(i * step), y, Math.ceil(step), h - y);
  }
  g.fillStyle = '#ffe777';
  g.fillRect(x, top - 1, 2, h - top + 1); // under the labels, never through them
}

export function mountHandheld(win, host, { onToggle = () => {}, onChoice = () => {}, patch = (node, html) => void (node.innerHTML = html) } = {}) {
  const doc = win.document;
  host.innerHTML = HANDHELD_MARKUP;
  const q = sel => host.querySelector(sel);
  const el = q('.pb-hh'),
    stage = q('.pb-hh-stage'),
    profileCanvas = q('.pb-hh-profile'),
    foes = q('[data-hh-part="foes"]'),
    choices = q('[data-hh-part="choices"]');
  const shown = new Map();
  const set = (key, value) => {
    const node = q('[data-hh="' + key + '"]');
    if (node && shown.get(key) !== value) {
      node.innerHTML = value;
      shown.set(key, value);
    }
  };
  const bar = (key, pct) => {
    const node = q('[data-hh-bar="' + key + '"]');
    if (node) node.style.width = Math.max(0, Math.min(100, pct || 0)).toFixed(1) + '%';
  };
  let mini = false;
  const fit = () => {
    const h = mini ? HANDHELD.mini : HANDHELD.open,
      k = Math.max(0.2, Math.min(win.innerWidth / HANDHELD.width, win.innerHeight / h));
    stage.style.height = h + 'px';
    stage.style.transform = 'translate(-50%,-50%) scale(' + k + ')';
  };
  win.addEventListener('resize', fit);
  host.addEventListener('click', event => {
    if (event.target.closest('[data-hh-toggle]')) onToggle();
    const pick = event.target.closest('[data-hh-choice]');
    if (pick) onChoice(pick.dataset.hhKind, pick.dataset.hhChoice);
  });
  let choiceKey = '',
    profileKey = '';
  function update(m) {
    if (!m) return;
    if (mini !== !!m.mini) {
      mini = !!m.mini;
      el.toggleAttribute('data-mini', mini);
      profileKey = '';
      fit();
    }
    el.dataset.scene = m.scene;
    el.toggleAttribute('data-fell', !!m.fell);
    // A level-up takes the whole face for its ten seconds, big or small, over live power and heart rate.
    el.toggleAttribute('data-level', !!m.level);
    if (m.level) {
      set('level', m.level.html);
      set('level-seconds', String(m.level.seconds));
      bar('level', m.level.pct);
      set('level-power', m.readouts?.power ?? '—');
      set('level-heart', m.readouts?.heart ?? '—');
    }
    const toggle = q('[data-hh-toggle]');
    const label = mini ? 'Show the road' : 'Minimize to the profile and readouts';
    if (toggle.getAttribute('aria-label') !== label) {
      toggle.setAttribute('aria-label', label);
      toggle.title = label;
      toggle.textContent = mini ? '□' : '–';
    }
    set('chip', m.chip || '');
    set('boss-in', m.bossIn || '');
    set('banner', m.banner || '');
    set('story', m.story || '');
    el.toggleAttribute('data-banner', !!m.banner);
    set('climb', m.profile?.label || '');
    set('mini-note', m.miniNote || '');
    set('xp-level', m.xp?.level || '');
    set('xp-left', m.xp?.left || '');
    bar('xp', m.xp?.pct);
    // The strip: the reward to pick, the enemies' health, or the road ahead.
    const strip = m.choices?.length ? 'choices' : m.foes ? 'foes' : 'profile';
    for (const part of ['profile', 'foes', 'choices'])
      q('[data-hh-part="' + part + '"]').hidden = part !== strip;
    if (strip === 'foes') {
      patch(foes, m.foes.html);
      foes.setAttribute('aria-label', m.foes.label);
      foes.toggleAttribute('data-long', !!m.foes.long);
    }
    el.toggleAttribute('data-prompt', !!m.prompt);
    patch(q('.pb-hh-prompt'), m.prompt || '');
    const ck = JSON.stringify(m.choices || []);
    if (ck !== choiceKey) {
      choiceKey = ck;
      choices.innerHTML = (m.choices || [])
        .map(
          c =>
            '<button type="button" data-hh-kind="' +
            c.kind +
            '" data-hh-choice="' +
            c.id +
            '"' +
            (c.on ? ' aria-pressed="true"' : '') +
            '>' +
            c.label +
            '</button>'
        )
        .join('');
    }
    if (strip === 'profile') {
      const pk = mini + '|' + (m.profile?.key || '');
      if (pk !== profileKey) {
        profileKey = pk;
        drawProfile(profileCanvas, m.profile, mini);
      }
    }
    const r = m.readouts || {},
      third = m.scene === 'road' && r.gear != null ? 'gear' : 'cadence',
      bottom = m.scene === 'road' ? ['time', 'distance'] : ['hp', 'stamina'];
    for (const t of host.querySelectorAll('[data-tile]')) {
      const key = t.dataset.tile;
      t.hidden =
        key !== 'power' &&
        key !== 'heart' &&
        key !== third &&
        !bottom.includes(key);
    }
    set('power', r.power ?? '—');
    set('time', r.time ?? '—');
    set('gear', r.gear ?? '—');
    set('distance', r.distance ?? '—');
    set('cadence', r.cadence ?? '—');
    set('heart', r.heart ?? '—');
    set('hp-note', r.hp ?? '');
    set('stamina-note', r.stamina ?? '');
    bar('hp', r.hpPct);
    bar('stamina', r.staminaPct);
    bar('vital-hp', r.hpPct);
    bar('vital-stamina', r.staminaPct);
    q('[data-vital=hp]').setAttribute('aria-label', 'HP ' + (r.hp ?? ''));
    q('[data-vital=stamina]').setAttribute('aria-label', 'Stamina ' + (r.stamina ?? ''));
    // Big numbers shrink to fit their tile (a 3-hour ride time, 1,000 W) instead of clipping.
    for (const node of host.querySelectorAll('.pb-hh-v')) {
      const key = node.textContent.length + (m.prompt ? 100 : 0);
      if (fitted.get(node) === key || !node.clientWidth) continue;
      fitted.set(node, key);
      node.style.fontSize = '';
      for (let pass = 0; pass < 4 && node.scrollWidth > node.clientWidth; pass++)
        node.style.fontSize =
          Math.floor(
            parseFloat(win.getComputedStyle(node).fontSize) * (node.clientWidth / node.scrollWidth) * 0.97
          ) + 'px';
    }
  }
  const fitted = new WeakMap();
  fit();
  return {
    update,
    fit,
    element: el,
    road: q('.pb-hh-road'),
    sprites: q('.pb-hh-sprites'),
    field: q('.pb-hh-field'),
    doc
  };
}
