// The ride HUD (owner, Jan 1: "one HUD that works across all modes"). One file, copied into each
// game by scripts/copy-shared.mjs, so Classic's first person, Spindlkin and Pedalborn show the same
// thing in the same place, riding and fighting:
//   top left      level, coins and XP (level-ring.js, theme 'hud')
//   top right     the route (or the workout), with watts, heart rate, grade and gear under it
//   over the stem  a climb coming up or being ridden: its name and distance over its own hills
//                 (owner, Jan 1), so the top right always shows the whole route
//   bottom right  time and ascent over distance ridden / left. The ascent takes only the room its
//                 digits need and grows to the left (owner, Jan 1).
//   bottom left   the game's own: HP and stamina, the buddy, the workout's target
// Presentation only. Sizes are shares of the screen: 1 unit (--hu) is its width / 1920.

const PEAK =
  '<svg viewBox="-1 -1 13 9" shape-rendering="crispEdges" aria-hidden="true"><path fill="#0c1424" d="M4 -1h3v1h1v1h1v1h1v1h1v1h1v4H-1V4h1V3h1V2h1V1h1V0h1z"/>' +
  '<path fill="#fff" d="M5 0h1v1h1v1h1v1h1v1h1v1h1v2H0V5h1V4h1V3h1V2h1V1h1z"/></svg>';
const METERS_PER_MILE = 1609.344;

export const CORNER_HUD_CSS = `
.ch-hud{position:absolute;inset:0;z-index:6;container-type:size;pointer-events:none}
.ch-hud *{box-sizing:border-box}
.ch-hud :is(.ch-box,.ch-right,.ch-climb){--hu:min(100cqw / 1920,100cqh / 1080);--ho:calc(var(--hu) * 4);position:absolute;
 font-family:'Jersey 10','VT323',monospace!important;font-weight:400;line-height:1;color:#fff;
 text-shadow:var(--ho) 0 0 #0c1424,calc(var(--ho) * -1) 0 0 #0c1424,0 var(--ho) 0 #0c1424,0 calc(var(--ho) * -1) 0 #0c1424,
  var(--ho) var(--ho) 0 #0c1424,calc(var(--ho) * -1) var(--ho) 0 #0c1424,var(--ho) calc(var(--ho) * -1) 0 #0c1424,calc(var(--ho) * -1) calc(var(--ho) * -1) 0 #0c1424}
.ch-hud :is(.ch-box,.ch-right,.ch-climb) :is(span,b,small,em){font-family:inherit!important;font-weight:400!important;font-style:normal;letter-spacing:0!important;line-height:1;color:inherit!important}
.ch-hud .ch-box.ch-box{--hu:calc(min(100cqw / 1920,100cqh / 1080) * .8);right:24px;top:24px;width:calc(var(--hu) * 640);background:rgb(6 11 32 / 50%);border-radius:calc(var(--hu) * 18);overflow:hidden;text-shadow:none}
.ch-hud .ch-map{position:relative;height:calc(var(--hu) * 124)}
.ch-hud .ch-map>canvas{position:absolute;inset:0;display:block;width:100%;height:100%}
.ch-hud .ch-reads{display:grid;grid-template-columns:repeat(4,1fr);padding:0 calc(var(--hu) * 12) calc(var(--hu) * 14)}
.ch-hud .ch-reads>span{display:flex;flex-direction:column;align-items:center;gap:calc(var(--hu) * 2);min-width:0;white-space:nowrap}
.ch-hud .ch-reads b{font-size:calc(var(--hu) * 62)!important}
.ch-hud .ch-reads small{font-size:calc(var(--hu) * 32)!important;text-transform:none}
.ch-hud .ch-reads>span[data-state=good] b{color:#5cf08a!important}
.ch-hud .ch-reads>span[data-state=low] b{color:#ffd35c!important}
.ch-hud .ch-reads>span[data-state=high] b{color:#ff6a7a!important}
.ch-hud .ch-right{right:calc(var(--hu) * 56);bottom:calc(var(--hu) * 40);display:flex;flex-direction:column;align-items:flex-end;gap:calc(var(--hu) * 12);white-space:nowrap;font-size:calc(var(--hu) * 68)}
.ch-hud .ch-right em{margin-left:.1em!important;font-size:.68em!important}
.ch-hud .ch-row{display:flex;align-items:center;gap:calc(var(--hu) * 32)}
.ch-hud .ch-up{display:flex;align-items:center;gap:calc(var(--hu) * 12)}
.ch-hud .ch-up svg{width:calc(var(--hu) * 52);display:block}
.ch-hud .ch-climb{left:50%;bottom:calc(var(--hu) * 40);width:calc(var(--hu) * 500);height:calc(var(--hu) * 148);margin-left:calc(var(--hu) * -250);background:rgb(6 11 32 / 72%);border-radius:calc(var(--hu) * 15);overflow:hidden;text-shadow:none;text-align:center;animation:ch-climb-in .3s}
.ch-hud .ch-climb[hidden]{display:none}
.ch-hud .ch-climb>span{display:block;padding-top:calc(var(--hu) * 12);font-size:calc(var(--hu) * 36);white-space:nowrap}
.ch-hud .ch-climb>canvas{position:absolute;left:0;bottom:0;display:block;width:100%;height:calc(var(--hu) * 100)}
@keyframes ch-climb-in{from{opacity:0}}`;

const clock = seconds => {
  const s = Math.max(0, Math.floor(Number(seconds) || 0)),
    two = n => String(n).padStart(2, '0');
  return (s >= 3600 ? Math.floor(s / 3600) + ':' : '') + two(Math.floor((s % 3600) / 60)) + ':' + two(s % 60);
};
const known = n => typeof n === 'number' && Number.isFinite(n);

/** How far the bottom-right corner reaches in from the edge, in HUD units (the width / 1920). */
export const CORNER_REACH = 430;

/** The four readouts for a ride: gear with virtual gears, cadence without (owner, Jan 1). */
export function cornerReadouts({ watts, heartRate, grade, gear, cadence, wattsState = '' }) {
  const g = known(grade) ? (Math.abs(grade) < 0.05 ? 0 : grade) : null;
  return [
    { value: known(watts) ? String(Math.round(watts)) : '—', label: 'watts', state: wattsState },
    { value: known(heartRate) && heartRate > 0 ? String(Math.round(heartRate)) : '—', label: 'bpm' },
    { value: g === null ? '—' : g.toFixed(1) + '%', label: 'grade' },
    known(gear) && gear > 0
      ? { value: String(Math.round(gear)), label: 'gear' }
      : { value: known(cadence) ? String(Math.round(cadence)) : '—', label: 'rpm' }
  ];
}
/** "CAT 4 CLIMB · 0.20 MI LEFT · ETA 2 MIN" on it, "CAT 4 CLIMB IN 0.3 MI" before it. */
export function cornerClimb({ category, onClimb, meters, speedMps }) {
  const left = Math.max(0, Number(meters) || 0),
    miles = left / METERS_PER_MILE;
  if (!onClimb) return category + ' IN ' + miles.toFixed(1) + ' MI';
  return category + ' · ' + miles.toFixed(2) + ' MI LEFT · ETA ' + (speedMps > 0.45 ? Math.ceil(left / speedMps / 60) + ' MIN' : '—');
}
/** Ridden / left: "0.4 / 17.6 mi"; an endless road has no miles left. */
export function cornerDistance(metersRidden, metersLeft) {
  const ridden = (Math.max(0, Number(metersRidden) || 0) / METERS_PER_MILE).toFixed(1);
  return known(metersLeft)
    ? ridden + ' / ' + (Math.max(0, metersLeft) / METERS_PER_MILE).toFixed(1) + '<em>mi</em>'
    : ridden + '<em>mi</em>';
}

export function createCornerHud(host) {
  const doc = host.ownerDocument,
    scope = host.getRootNode(), // the page, or a shadow root (Classic)
    home = scope.host ? scope : doc.head;
  if (!home.querySelector('#corner-hud-css')) {
    const style = doc.createElement('style');
    style.id = 'corner-hud-css';
    style.textContent = CORNER_HUD_CSS;
    home.append(style);
  }
  const el = doc.createElement('div');
  el.className = 'ch-hud';
  el.innerHTML =
    '<section class="ch-box" aria-label="Route and ride numbers"><div class="ch-map"><canvas width="640" height="124" role="img" aria-label="Your route"></canvas></div>' +
    '<div class="ch-reads">' + '<span><b></b><small></small></span>'.repeat(4) + '</div></section>' +
    '<section class="ch-climb" aria-label="This climb" hidden><span></span><canvas width="640" height="128" role="img" aria-label="The climb"></canvas></section>' +
    '<section class="ch-right" aria-label="Time, ascent and distance"><span class="ch-row"><span class="ch-time"></span>' +
    '<span class="ch-up">' + PEAK + '<span class="ch-ascent"></span></span></span><span class="ch-distance"></span></section>';
  host.append(el);
  const q = s => el.querySelector(s),
    map = q('.ch-map'),
    canvas = q('canvas'),
    climb = q('.ch-climb'),
    reads = [...el.querySelectorAll('.ch-reads>span')];
  let climbKey = '';
  const text = (node, value) => {
    if (node.textContent !== value) node.textContent = value;
  };
  const html = (node, value) => {
    if (node.dataset.html !== value) {
      node.dataset.html = value;
      node.innerHTML = value;
    }
  };
  return {
    el,
    map,
    canvas,
    /** The climb over the stem, or null for none: cornerClimb's fields, with the stretch of road to
     *  draw (start, end), the rider on it, and any bosses (marks), all in metres along `road`. */
    climb(view, road) {
      if (climb.hidden !== !view) climb.hidden = !view;
      if (!view) return;
      text(climb.firstChild, cornerClimb(view));
      const canvas = climb.lastChild,
        { start, end, rider, marks = [] } = view,
        key = [start, end, Math.round(((rider - start) / (end - start)) * canvas.width), marks].map(String).join('|');
      if (key === climbKey) return;
      climbKey = key;
      drawCornerRoute(canvas, road, { start, end, rider, zoomed: true, marks });
    },
    /** seconds, meters, metersLeft (null: endless), ascentFeet, and cornerReadouts' fields. */
    update(ride) {
      cornerReadouts(ride).forEach((r, i) => {
        text(reads[i].firstChild, r.value);
        text(reads[i].lastChild, r.label);
        if (reads[i].dataset.state !== (r.state || '')) reads[i].dataset.state = r.state || '';
      });
      text(q('.ch-time'), clock(ride.seconds));
      html(q('.ch-distance'), cornerDistance(ride.meters, ride.metersLeft));
      html(q('.ch-ascent'), Math.round(Math.max(0, Number(ride.ascentFeet) || 0)).toLocaleString('en-US') + '<em>ft</em>');
    }
  };
}

/** The route's hills by grade, where the rider is, and the bosses on it (marks).
 *  `road` is the game's own reading of its route: elevation(m), color(m, grade%). */
export function drawCornerRoute(canvas, road, { start, end, rider, zoomed = false, marks = [] }) {
  const g = canvas.getContext('2d'),
    w = canvas.width,
    h = canvas.height,
    x0 = 20,
    iw = w - 40,
    floor = h - 14,
    top = 24,
    at = i => start + ((end - start) * (i + 0.5)) / iw,
    heights = [];
  g.clearRect(0, 0, w, h);
  for (let i = 0; i < iw; i++) heights.push(road.elevation(at(i)));
  const low = Math.min(...heights),
    span = Math.max(zoomed ? 20 : 30, Math.max(...heights) - low),
    y = v => floor - 8 - Math.round(((v - low) / span) * (floor - 8 - top));
  let last = y(heights[0]);
  for (let i = 0; i < iw; i++) {
    const m = at(i),
      py = y(heights[i]),
      grade = ((road.elevation(m + 15) - road.elevation(m - 15)) / 30) * 100;
    g.fillStyle = road.color(m, grade);
    g.fillRect(x0 + i, py, 1, floor - py);
    g.fillStyle = '#fcf0d6';
    g.fillRect(x0 + i, Math.min(py, last) - 1, 1, Math.abs(py - last) + 3);
    last = py;
  }
  const x = x0 + Math.round(Math.max(0, Math.min(1, (rider - start) / Math.max(1, end - start))) * (iw - 1));
  g.fillStyle = '#ffe777';
  g.fillRect(x - 2, 6, 4, h - 14);
  g.font = '22px sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'top';
  for (const m of marks) if (m >= start && m <= end) g.fillText('⚔', x0 + ((m - start) / (end - start)) * iw, 2);
  return x;
}
function cornerLabel(g, label, x, y, align) {
  g.font = '32px "Jersey 10", "VT323", monospace';
  g.textBaseline = 'top';
  g.textAlign = align;
  g.lineJoin = 'round';
  g.lineWidth = 6;
  g.strokeStyle = '#0c1424';
  g.strokeText(label, x, y);
  g.fillStyle = '#fff';
  g.fillText(label, x, y);
}
/** A workout in place of the route: one block an interval, as tall as its watts. */
export function drawCornerWorkout(canvas, { segments, progress = 0, index = -1, label = '' }) {
  const g = canvas.getContext('2d'),
    w = canvas.width,
    h = canvas.height,
    x0 = 20,
    iw = w - 40,
    floor = h - 14,
    total = segments.reduce((n, s) => n + s.minutes, 0) || 1,
    peak = Math.max(1.2, ...segments.map(s => Math.max(s.low, s.high)));
  g.clearRect(0, 0, w, h);
  let t = 0;
  segments.forEach((s, i) => {
    const a = x0 + Math.round((t / total) * iw),
      b = x0 + Math.round(((t += s.minutes) / total) * iw),
      y = v => floor - Math.max(6, Math.round((v / peak) * (floor - (label ? 42 : 18))));
    g.globalAlpha = i < index ? 0.45 : 1;
    g.fillStyle = s.color;
    g.beginPath();
    g.moveTo(a, floor);
    g.lineTo(a, y(s.low));
    g.lineTo(Math.max(a + 1, b - 2), y(s.high));
    g.lineTo(Math.max(a + 1, b - 2), floor);
    g.fill();
    if (i === index) {
      g.strokeStyle = '#fff';
      g.lineWidth = 3;
      g.stroke();
    }
  });
  g.globalAlpha = 1;
  const x = x0 + Math.round(Math.max(0, Math.min(1, progress)) * iw);
  g.fillStyle = '#ffe777';
  g.fillRect(x - 2, 6, 4, h - 14);
  if (label) cornerLabel(g, label, w - 20, 8, 'right');
}
