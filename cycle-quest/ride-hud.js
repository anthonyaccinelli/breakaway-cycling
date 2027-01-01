// Ride HUD: the full-screen view on the ride page, sized to read from about 6 feet on a 13"
// laptop. Two layouts designed at 1440×900, scaled to the window and stretched to fill it:
//   ROAD     (exploring)  the pixel road over the handlebars, its sky up to the top of
//                         the screen (grade, small buttons, BOSS IN; an XP bar along
//                         its bottom edge); then HP,
//                         stamina and the whole route's elevation; then time, distance,
//                         gear, power (with FTP %) and heart rate.
//   COCKPIT  (encounters) power (with gear) and heart rate, then the enemies and time, then the
//                         damage band (or boss phase), then HP and stamina. Rewards, level-ups
//                         and the boss warmup take over the enemy and damage rows.
// Moving between the two plays the pixel spin, both ways (pixel-change.js).
// Windows use the same framed style as the setup screen. The game computes a plain model each
// frame (see renderHud in game.js); this module only draws it, skipping unchanged DOM writes.
const STAGE_W = 1440,
  STAGE_H = 900;

// How much of the battlefield a w × h screen shows (owner, Dec 31: battles fill the screen). The
// picture is `rows` field pixels tall (120, or 180 for widescreen art) and always fills the
// height. Screens narrower than the picture lose its sides: x0 is the first column on screen,
// never past the rider (x 47), and `right` is where the last enemy has to end.
const FIELD_RIDER_X = 42,
  FIELD_MIN_COLS = 188;
export function fieldView(w, h, rows = 120) {
  const fp = Math.max(0.5, Math.min(h / rows, w / FIELD_MIN_COLS)),
    cols = w / fp,
    x0 = Math.min(160 - cols / 2, FIELD_RIDER_X);
  return { fp, cols, x0, right: Math.min(316, x0 + cols - 4) };
}

const menuIcon =
  '<svg width="28" height="22" viewBox="0 0 28 22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3"><path d="M2 3h24M2 11h24M2 19h24"/></svg>';
const bar = (cls, label) =>
  `<div class="cq-hud-bar ${cls}" role="img" data-h-aria="${cls}">` +
  `<i data-h-fill="${cls}"></i>` +
  (cls === 'cq-hud-stamina' ? '<b class="cq-hud-line" title="Below 25%: exhausted"></b>' : '') +
  `<span class="cq-hud-barlabel" data-h="${cls}-label">${label}</span>` +
  `<span class="cq-hud-barvalue" data-h="${cls}-value" data-h-html></span></div>`;
// A readout box. Its label, number and the small note beside the label (power's % FTP) come
// from the model; data-state colours it.
const slot = i =>
  `<button type="button" class="cq-hud-stat cq-hud-window cq-hud-slot" data-hud-readout="${i}" ` +
  `data-h-class="slot-${i}" data-h-aria="slot-${i}"><small><span data-h="slot-${i}-label"></span>` +
  `<span class="cq-hud-sub" data-h="slot-${i}-sub"></span></small>` +
  `<strong data-h="slot-${i}" data-h-html></strong></button>`;
const button = (attr, label, extra = '') =>
  `<button type="button" class="cq-hud-small" ${attr}${extra}>${label}</button>`;

// Pixel icons for the minimal readouts.
const heart =
  '<svg viewBox="-1 -1 11 10" shape-rendering="crispEdges" aria-hidden="true"><path fill="#0c1424" d="M0 -1h4v1h1v-1h4v1h1v5h-1v1h-1v1h-1v1h-1v1h-3v-1h-1v-1h-1v-1h-1v-1h-1v-5h1z"/><path fill="#fff" d="M1 0h2v1h1v1h1V1h1V0h2v1h1v3H8v1H7v1H6v1H5v1H4V7H3V6H2V5H1V4H0V1h1z"/></svg>';
const peak =
  '<svg viewBox="-1 -1 13 9" shape-rendering="crispEdges" aria-hidden="true"><path fill="#0c1424" d="M4 -1h3v1h1v1h1v1h1v1h1v1h1v4H-1V4h1V3h1V2h1V1h1V0h1z"/><path fill="#fff" d="M5 0h1v1h1v1h1v1h1v1h1v1h1v2H0V5h1V4h1V3h1V2h1V1h1z"/></svg>';

const MARKUP =
  `<div class="cq-hud-stage">` +
  // ---- ROAD (exploring) ----
  `<div class="cq-hud-road">` +
  // Over the sky: only the small MENU / OVERLAY / SAVE & QUIT buttons in the top right.
  `<section class="cq-hud-top">` +
  `<div class="cq-hud-buttons">` +
  button('data-hud-menu', 'MENU', ' aria-label="Show menu and ride controls"') +
  button('data-hud-overlay', 'OVERLAY', ' aria-label="Open the always-on-top overlay"') +
  `<button type="button" class="cq-hud-small cq-hud-quit" data-hud-quit data-h="quit-label"></button>` +
  `</div>` +
  `</section>` +
  // The road over the handlebars (road-fpv.js), drawn by game.js.
  `<section class="cq-hud-road-profile cq-hud-window">` +
  `<div class="cq-hud-roadart" aria-hidden="true"><canvas class="cq-hud-roadfpv" width="480" height="180"></canvas>` +
  // Day and night (day-cycle.js): colour and light over the finished picture.
  `<i class="cq-day-grade"></i><canvas class="cq-day-light"></canvas><canvas class="cq-day-glow"></canvas><canvas class="cq-day-lit"></canvas></div>` +
  // BOSS IN under the buttons on the right (the grade moved down to the readouts).
  `<div class="cq-hud-sidenotes"><span class="cq-hud-bossin" data-h="boss-in"></span>` +
  // Always there as a guide: hold Click + for 3 s for the bag (or the market at an inn).
  `<span class="cq-hud-holdhint" data-h="hold" data-h-class="hold"></span></div>` +
  // Party preview (game.js partyPanel): the three riders' names, watts and HP.
  `<div class="cq-hud-party" data-h-block="party"></div>` +
  `<div class="cq-hud-segment" data-h-block="segment"></div>` +
  // RPG-style XP bar along the bottom edge of the scene: chapter and level, the bar, XP to go.
  `<div class="cq-hud-xpstrip"><span class="cq-hud-gold" data-h="level"></span>` +
  `<div class="cq-hud-xp" role="img" data-h-aria="xp"><i data-h-fill="xp"></i></div>` +
  `<span class="cq-hud-xpleft" data-h="xp-left"></span></div>` +
  `<span class="cq-hud-toast" role="status" data-h="toast"></span>` +
  // Before the ride starts: START RIDE, or simply start pedaling.
  `<div class="cq-hud-start" hidden><button type="button" data-hud-start data-h="start-label"></button>` +
  `<span data-h="start-hint"></span></div>` +
  // Story box over the road profile: scenes, quiet-stretch and downhill lines.
  `<div class="cq-hud-story" data-h-block="story"></div></section>` +
  `<section class="cq-hud-bars cq-hud-bars-row">` +
  bar('cq-hud-hp', 'HP') +
  bar('cq-hud-stamina', 'STAMINA') +
  // The whole route's elevation, zooming in on categorized climbs: top right, a third of the
  // screen wide (owner, Dec 31; ride-hud.css "Bottom corners").
  `<div class="cq-hud-routebox cq-hud-window"><div class="cq-profile cq-hudprofile" role="img" aria-label="Whole route elevation"></div>` +
  `<span class="cq-hud-routelabel" data-h="route-label"></span></div>` +
  `</section>` +
  // Seven readout boxes (readouts.js): click one to choose what it shows.
  `<section class="cq-hud-stats" data-hud-stats>` +
  Array.from({ length: 7 }, (_, i) => slot(i)).join('') +
  `</section>` +
  `</div>` +
  // ---- COCKPIT (encounters) ----
  `<div class="cq-hud-cockpit">` +
  // 3/4 battlefield (test build): rider left, enemies right, readouts below it.
  `<section class="cq-hud-field" data-h-block="field"></section>` +
  `<header class="cq-hud-head"><span class="cq-hud-gold" data-h="kind"></span><span class="cq-hud-title" data-h="title"></span>` +
  `<span class="cq-hud-gold" data-h="level-c"></span>` +
  button('data-hud-overlay', 'OVERLAY', ' aria-label="Open the always-on-top overlay"') +
  `<button type="button" class="cq-hud-iconbutton" data-hud-menu aria-label="Show menu and ride controls">${menuIcon}</button></header>` +
  `<section class="cq-hud-heroes">` +
  `<div class="cq-hud-tile cq-hud-window" data-h-class="power-tile"><div class="cq-hud-tilehead"><small>POWER</small><span data-h="target"></span></div>` +
  `<div class="cq-hud-tilebody"><strong class="cq-hud-hero" data-h="power-c" data-h-html></strong><span class="cq-hud-effort" data-h="effort"></span></div></div>` +
  `<div class="cq-hud-tile cq-hud-window"><div class="cq-hud-tilehead"><small>HEART RATE</small></div>` +
  `<div class="cq-hud-tilebody"><strong class="cq-hud-hero" data-h="hr-c" data-h-html></strong></div></div>` +
  `</section>` +
  `<section class="cq-hud-foot"><div class="cq-hud-enemies" data-h-block="enemies"></div>` +
  `<div class="cq-hud-tile cq-hud-window cq-hud-timetile"><small>TIME</small><strong data-h="time-c"></strong><span data-h="fight-time"></span></div></section>` +
  `<section class="cq-hud-prompt cq-hud-window" data-h-class="prompt"><span class="cq-hud-promptbig" data-h="prompt-big"></span>` +
  `<span class="cq-hud-promptsmall" data-h="prompt-small"></span><span class="cq-hud-countdown" data-h="countdown"></span></section>` +
  `<section class="cq-hud-event cq-hud-window" data-h-block="event"></section>` +
  // A mile of road around the rider (who stops for the fight), beside the readouts.
  `<section class="cq-hud-battleroute cq-hud-window"><div class="cq-profile cq-hudprofile cq-battleprofile" role="img" aria-label="The next mile of road"></div>` +
  `<span class="cq-hud-routelabel">1 MI</span></section>` +
  `<section class="cq-hud-bars cq-hud-bars-row cq-hud-bars-cockpit">` +
  bar('cq-hud-hp', 'HP') +
  bar('cq-hud-stamina', 'STAMINA') +
  `</section>` +
  `</div>` +
  // ---- BOTTOM CORNERS (owner, Dec 31) ----
  // The minimal readouts over the full-screen picture, exploring and fighting: heart rate, HP and
  // stamina bottom left; time, distance and ascent bottom right (road only); a boss's name and
  // health top centre; and a line of instructions only when the fight asks for something.
  `<div class="cq-min">` +
  `<div class="cq-min-left"><span class="cq-min-hr">${heart}<span data-h="min-hr"></span></span>` +
  `<span class="cq-min-bars"><span class="cq-min-bar cq-min-hp" role="img" data-h-aria="cq-hud-hp"><i data-h-fill="cq-hud-hp"></i></span>` +
  `<span class="cq-min-bar cq-min-stamina" role="img" data-h-aria="cq-hud-stamina"><i data-h-fill="cq-hud-stamina"></i></span></span></div>` +
  `<div class="cq-min-right"><span class="cq-min-row"><span data-h="min-time"></span><span data-h="min-distance" data-h-html></span></span>` +
  `<span class="cq-min-row"><span class="cq-min-ascent">${peak}<span data-h="min-ascent" data-h-html></span></span></span></div>` +
  `<div class="cq-min-top"><div class="cq-min-boss" data-h-block="min-boss"></div>` +
  `<div class="cq-min-prompt" role="status" data-h-class="min-prompt"><b data-h="min-prompt"></b><span data-h="min-prompt-sub"></span></div></div>` +
  `<span class="cq-min-more" data-h="min-more"></span></div>` +
  `<canvas class="cq-hud-change" aria-hidden="true" hidden></canvas>` +
  `</div>`;

// Make `from` match `to` with the fewest DOM changes: same-shaped trees are patched
// attribute by attribute and text by text; anything else is replaced.
function morphChildren(from, to) {
  const a = [...from.childNodes],
    b = [...to.childNodes];
  if (a.length !== b.length || a.some((n, i) => n.nodeName !== b[i].nodeName)) {
    from.replaceChildren(...b);
    return;
  }
  a.forEach((n, i) => {
    const m = b[i];
    if (n.nodeType === 3) {
      if (n.nodeValue !== m.nodeValue) n.nodeValue = m.nodeValue;
      return;
    }
    if (n.nodeType !== 1) return;
    for (const attr of [...n.attributes]) if (!m.hasAttribute(attr.name)) n.removeAttribute(attr.name);
    for (const attr of m.attributes)
      if (n.getAttribute(attr.name) !== attr.value) n.setAttribute(attr.name, attr.value);
    morphChildren(n, m);
  });
}
export function mountRideHud(
  host,
  {
    onMenu = () => {},
    onStart = () => {},
    onOverlay = () => {},
    onQuit = () => {},
    onReadout = () => {},
    makeChange, // pixel-change.js createPixelChange
    onPicture = () => {} // (mode, context, w, h): the road or the battlefield, drawn small
  } = {}
) {
  const doc = host.ownerDocument,
    win = doc.defaultView;
  const el = doc.createElement('section');
  el.className = 'cq-hud cq-hud-min';
  el.hidden = true;
  el.setAttribute('aria-label', 'Ride display');
  el.innerHTML = MARKUP;
  host.append(el);
  const stage = el.querySelector('.cq-hud-stage');
  // Outside the scaled stage, so a change covers the whole screen, edges included.
  el.append(el.querySelector('.cq-hud-change'));
  const cache = new Map();
  const changed = (key, value) => {
    if (cache.get(key) === value) return false;
    cache.set(key, value);
    return true;
  };
  let shownMode = null,
    lastModel = null,
    quitArmedUntil = 0;
  // The buttons, BOSS IN and the small extras (grade, gear) stay out of the picture until the mouse
  // moves, then hide again after 3 seconds. They stay up while the ride is stopped (ride-hud.css).
  let awakeTimer = 0;
  el.addEventListener('pointermove', () => {
    el.classList.add('cq-hud-awake');
    win.clearTimeout(awakeTimer);
    awakeTimer = win.setTimeout(() => el.classList.remove('cq-hud-awake'), 3000);
  });
  el.addEventListener('click', event => {
    if (event.target.closest('[data-hud-menu]')) onMenu();
    if (event.target.closest('[data-hud-start]')) onStart();
    if (event.target.closest('[data-hud-overlay]')) onOverlay();
    const readout = event.target.closest('[data-hud-readout]');
    if (readout) onReadout(Number(readout.dataset.hudReadout), readout);

    // SAVE & QUIT asks once more (for 10 seconds, time to reach the mouse) before ending the ride.
    if (event.target.closest('[data-hud-quit]')) {
      if (performance.now() < quitArmedUntil) {
        quitArmedUntil = 0;
        onQuit();
      } else quitArmedUntil = performance.now() + 10000;
      if (lastModel) update(lastModel);
    }
  });
  // Scale so the 1440×900 design fits the shorter side, then stretch the stage along the
  // longer side so the display fills the whole window (no letterbox bars). The layouts are
  // flex and grid, so extra width widens the columns and extra height goes to the road.
  function fit() {
    const k = Math.min(win.innerWidth / STAGE_W, win.innerHeight / STAGE_H);
    const width = (win.innerWidth / k).toFixed(1) + 'px',
      height = (win.innerHeight / k).toFixed(1) + 'px',
      transform = `scale(${k})`;
    if (changed('size', width + height)) {
      stage.style.width = width;
      stage.style.height = height;
    }
    if (changed('transform', transform)) {
      stage.style.transform = transform;
      stage.style.setProperty('--hud-k', k.toFixed(5));
    }
  }
  win.addEventListener('resize', fit);

  // Between the road and a fight, both ways: the pixel spin (pixel-change.js). The canvas covers
  // the whole screen with the old picture, the layouts swap under it, and it unwinds as the new one.
  const change = makeChange(el.querySelector('.cq-hud-change'), 'spin');
  function switchMode(model) {
    if (shownMode === null) {
      shownMode = model.mode;
      el.dataset.mode = model.mode;
      return;
    }
    if (change.isRunning()) return;
    const into = model.mode,
      box = el.getBoundingClientRect(),
      picture = mode => (g, w, h) => onPicture(mode, g, w, h);
    change.run({
      from: picture(shownMode),
      to: picture(into),
      live: true,
      height: Math.max(90, Math.min(480, Math.round((480 * box.height) / (box.width || 1)) || 270)),
      swap: () => {
        shownMode = into;
        el.dataset.mode = into;
      },
      done: () => {
        if (lastModel && lastModel.mode !== shownMode) switchMode(lastModel);
      }
    });
  }

  const fitted = new WeakMap();
  function update(model) {
    lastModel = model;
    if (changed('visible', !!model)) {
      el.hidden = !model;
      if (!model) shownMode = null;
    }
    if (!model) return;
    fit();
    if (model.readoutColumns && changed('readout-columns', model.readoutColumns))
      el.querySelector('[data-hud-stats]').style.gridTemplateColumns = model.readoutColumns;
    if (model.mode !== shownMode) switchMode(model);
    if (changed('idle', !!model.idle)) {
      el.querySelector('.cq-hud-start').hidden = !model.idle;
      el.classList.toggle('cq-hud-idle', !!model.idle);
    }
    const quitArmed = performance.now() < quitArmedUntil;
    model.text['quit-label'] = quitArmed ? 'CONFIRM?' : 'SAVE & QUIT';
    if (changed('quit', quitArmed))
      el.querySelector('[data-hud-quit]').classList.toggle('cq-armed', quitArmed);
    for (const node of el.querySelectorAll('[data-h]')) {
      const key = node.dataset.h,
        value = model.text[key] ?? '';
      if (!changed('t:' + key + ':' + (node.closest('.cq-hud-road') ? 'r' : 'c'), value)) continue;
      if (node.hasAttribute('data-h-html')) node.innerHTML = value;
      else node.textContent = value;
    }
    // Readout numbers shrink to fit their box instead of clipping (a 3-hour ride time,
    // a five-digit ascent). Measured only when the text's length changes, and only while
    // the box is on screen; a hidden box is measured when it next shows.
    for (const node of el.querySelectorAll('.cq-hud-stat strong, .cq-hud-timetile strong, .cq-hud-sub')) {
      // Keyed by the text's length and the box's width (a readout swap can resize the boxes).
      const length = node.textContent.length + ':' + (node.parentElement?.clientWidth || 0);
      if (fitted.get(node) === length || !node.clientWidth) continue;
      node.style.fontSize = '';
      // A few passes: the unit (em) keeps its own size, so one proportional step can fall short.
      for (let pass = 0; pass < 4 && node.scrollWidth > node.clientWidth; pass++)
        node.style.fontSize =
          Math.floor(
            parseFloat(win.getComputedStyle(node).fontSize) * (node.clientWidth / node.scrollWidth) * 0.98
          ) + 'px';
      fitted.set(node, length);
    }
    for (const node of el.querySelectorAll('[data-h-fill]')) {
      const key = node.dataset.hFill,
        width = Math.max(0, Math.min(100, model.fill[key] ?? 0)).toFixed(1) + '%';
      if (node.style.width !== width) node.style.width = width;
    }
    for (const node of el.querySelectorAll('[data-h-aria]')) {
      const label = model.aria[node.dataset.hAria] || '';
      if (node.getAttribute('aria-label') !== label) node.setAttribute('aria-label', label);
    }
    for (const node of el.querySelectorAll('[data-h-class]')) {
      const cls = model.classes[node.dataset.hClass] || '';
      if (node.dataset.state !== cls) node.dataset.state = cls;
    }
    for (const node of el.querySelectorAll('[data-h-block]')) {
      const html = model.blocks[node.dataset.hBlock] || '';
      if (changed('b:' + node.dataset.hBlock, html)) {
        // Patch in place so images (monster art) are not recreated on every HP change.
        const next = document.createElement('div');
        next.innerHTML = html;
        morphChildren(node, next);
      }
    }
    const exhausted = !!model.exhausted;
    if (changed('exhausted', exhausted)) {
      el.querySelectorAll('.cq-hud-stamina').forEach(n => n.classList.toggle('cq-exhausted', exhausted));
      el.classList.toggle('cq-min-exhausted', exhausted);
    }
    if (changed('event', !!model.blocks.event)) el.classList.toggle('cq-hud-has-event', !!model.blocks.event);
    // Battles draw the 3/4 battlefield with the readouts in the lower third. Without it
    // (older layout), boss fights put POWER and HEART RATE beside a full-height boss card.
    const field = !!model.blocks.field;
    if (changed('field', field)) el.classList.toggle('cq-hud-field-on', field);
    if (changed('boss', !!model.boss && !field)) el.classList.toggle('cq-hud-boss', !!model.boss && !field);
    fitField();
    const toast = !!model.text.toast;
    if (changed('toast', toast)) el.querySelector('.cq-hud-toast').classList.toggle('cq-show', toast);
  }
  // Battlefield scale and which columns of it are on screen (fieldView).
  function fitField() {
    const field = el.querySelector('.cq-hud-field');
    if (!field || el.dataset.mode !== 'cockpit' || !el.classList.contains('cq-hud-field-on')) return;
    const r = field.getBoundingClientRect();
    if (!r.width || !r.height || !field.offsetWidth) return;
    const k = r.width / field.offsetWidth,
      art = field.querySelector('.cq-fld'),
      rows = Number(art?.dataset.rows) || 120,
      view = fieldView(r.width, r.height, rows);
    // The picture always fills the screen from top to bottom (owner, Dec 31). 120-row art shows
    // about two thirds of its width; 180-row art shows nearly all of it.
    for (const [name, value] of [
      ['--field-fp', (view.fp / k).toFixed(4) + 'px'],
      ['--fld-x0', view.x0.toFixed(3)],
      ['--fld-cols', view.cols.toFixed(3)]
    ])
      if (changed('field' + name, value)) field.style.setProperty(name, value);
  }
  // ---- Damage numbers -------------------------------------------------------------
  // Big outlined numbers burst from the active enemy, rise and fan out, then fade
  // (Diablo / Borderlands style). kind: hit | crit | dive | heal; crit is the crit bonus
  // (0.3 = +30%), which grows the number and shifts it from yellow to orange to red.
  const pops = doc.createElement('div');
  pops.className = 'cq-hud-pops';
  stage.append(pops);
  let popCount = 0;
  function pop({ amount, kind = 'hit', crit = 0, tag = '' }) {
    if (el.dataset.mode !== 'cockpit' || el.hidden) return;
    // On the battlefield, numbers start at the middle of the active enemy, in pixel type
    // sized to the field's pixels, and the enemy flashes the colour of its damage number.
    const foe = el.classList.contains('cq-hud-field-on') && el.querySelector('.cq-fld-active .cq-fld-body');
    const card = foe || el.querySelector('.cq-hud-enemy.cq-hud-active');
    if (!card) return;
    const art = foe || card.querySelector('.cq-hud-enemyart img') || card;
    const scale = stage.getBoundingClientRect().width / stage.offsetWidth || 1;
    const s = stage.getBoundingClientRect(),
      r = art.getBoundingClientRect();
    const n = popCount++;
    const side = n % 2 ? 1 : -1;
    const span = doc.createElement('span');
    span.className =
      'cq-hud-pop cq-pop-' +
      kind +
      (kind === 'crit' && crit >= 0.5 ? ' cq-pop-mega' : '') +
      (foe ? ' cq-pop-px' : '');
    if (foe) {
      const fp = el.querySelector('.cq-fld').offsetWidth / 320;
      span.style.setProperty('--fp', fp.toFixed(3) + 'px');
    }
    // Size: normal hits 1×, crits grow with the bonus up to 1.7×.
    const size = kind === 'crit' ? 1.15 + Math.min(0.55, crit) : kind === 'hit' ? 1 : 0.85;
    span.style.setProperty('--pop-size', size.toFixed(2));
    // Colour for crits: +0% yellow (50°) → +50% orange (25°) → +100% red (0°).
    span.style.setProperty('--pop-hue', Math.max(0, 50 - crit * 50).toFixed(0));
    span.style.setProperty('--pop-x', side * (18 + ((n * 37) % 70)) + 'px');
    span.style.left = ((r.left + r.width / 2 - s.left) / scale).toFixed(0) + 'px';
    span.style.top =
      ((r.top + r.height * (art === card && !foe ? 0.22 : 0.5) - s.top) / scale).toFixed(0) + 'px';
    span.innerHTML =
      kind === 'stagger' || kind === 'knock' || kind === 'heavy'
        ? tag
        : (tag ? '<small>' + tag + '</small>' : '') +
          (kind === 'heal' ? '+' : '') +
          Math.round(amount).toLocaleString('en-US');
    pops.append(span);
    win.setTimeout(() => span.remove(), 1400);
    if (foe && (kind === 'hit' || kind === 'crit' || kind === 'dive'))
      flashFoe(foe, win.getComputedStyle(span).color, s, scale);
    if (pops.childElementCount > 14) pops.querySelector('.cq-hud-pop')?.remove();
  }

  // The struck enemy flashes the colour of its damage number: a silhouette of the sprite in that
  // colour (the sprite itself as a mask), laid over it in the pops layer, which the field's DOM
  // patching never touches. A sprite still to be drawn (a black box) flashes its box instead.
  function flashFoe(foe, color, stageRect, scale) {
    const target = foe.querySelector('img, .cq-fld-box');
    if (!target) return;
    if (target.tagName !== 'IMG') {
      target.animate(
        [
          { background: color, color: '#000' },
          { background: '#000', color: '#fff' }
        ],
        { duration: 160, easing: 'steps(1, end)' }
      );
      return;
    }
    const r = target.getBoundingClientRect();
    if (!r.width || !target.currentSrc) return;
    const flash = doc.createElement('i');
    flash.className = 'cq-hud-flash';
    const mask = 'url("' + target.currentSrc.replace(/"/g, '%22') + '") center / 100% 100% no-repeat';
    Object.assign(flash.style, {
      left: ((r.left - stageRect.left) / scale).toFixed(1) + 'px',
      top: ((r.top - stageRect.top) / scale).toFixed(1) + 'px',
      width: (r.width / scale).toFixed(1) + 'px',
      height: (r.height / scale).toFixed(1) + 'px',
      background: color,
      webkitMask: mask,
      mask
    });
    // Under the numbers (first in the layer), so the number stays readable over the flash.
    pops.prepend(flash);
    flash
      .animate([{ opacity: 1 }, { opacity: 0.85 }, { opacity: 0 }], {
        duration: 180,
        easing: 'steps(2, end)'
      })
      .finished.finally(() => flash.remove());
  }

  return { update, pop, element: el };
}
