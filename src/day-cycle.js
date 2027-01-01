// Day and night on the road and in battles (owner, Dec 28). Light only: a colour wash and a
// pool of light laid over the finished picture, so every art file and drawing stays as made.
// One day is 40 minutes of riding, counted from the save's total ride time, so a ride picks up
// where the last one ended. Nights grow longer each chapter, the dragon's lair never sees full
// daylight, and the last mile before a chapter boss (and the fight) turns to blood dusk.
export const DAY_MINUTES = 40;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

// Each time of day. grade: saturate, brightness, contrast of the picture. tint: the wash, top to
// bottom. edge: the darkness around the light, and how strong. side / first: how far the light
// reaches (share of the screen) in each view. lamp: the light's colour and strength; soft: how
// it falls off; rise: how much sooner it fades upward; ahead: how much farther it reaches
// ahead of the rider (side view). fighter: saturate, brightness, sepia for riders and enemies.
// beam: how much the lamp is the bike's headlight, a short beam on the trail just ahead, rather
// than a pool of light around the rider (owner, Dec 30: on at dusk and night).
const LOOKS = {
  day: {
    grade: [1, 1, 1], // full day is the art's own colours, on rides and in battles alike (owner, Dec 31)
    tint: ['#ffffff', '#ffffff', '#ffffff', '#ffffff', '#ffffff'],
    edge: ['#0a1430', 0],
    side: [0.62, 1.05],
    first: [0.42, 0.74],
    lamp: ['#ffffff', 0.8],
    soft: [0.5, 0.5],
    rise: [1, 1],
    ahead: 0,
    fighter: [1, 1, 0],
    beam: 0
  },
  dusk: {
    grade: [0.6, 1, 1.18],
    tint: ['#3a1a4a', '#a02f50', '#ff8a45', '#a8564c', '#553047'],
    edge: ['#12040c', 0.46], // halved (owner, Dec 30: claustrophobic)
    side: [0.42, 0.8],
    first: [0.33, 0.6],
    lamp: ['#ffc48a', 0.6],
    soft: [0.5, 0.5],
    rise: [1, 1],
    ahead: 0.15,
    fighter: [1.05, 0.94, 0.22],
    beam: 1
  },
  night: {
    grade: [0.6, 1.08, 1.12],
    tint: ['#22346e', '#384f91', '#4461a8', '#405a9c', '#38508c'],
    edge: ['#02040d', 0], // no dark ring at night: the blue wash is the dark (owner, Dec 30)
    side: [0.25, 0.62],
    first: [0.27, 0.52],
    lamp: ['#ffd79a', 1],
    soft: [0.8, 0.5],
    rise: [3.2, 1.7],
    ahead: 0.75,
    fighter: [0.9, 0.9, 0.12],
    beam: 1
  },
  dawn: {
    grade: [0.72, 1, 1.08],
    tint: ['#5a6ea6', '#a99cc0', '#ffcfb4', '#c9b3b0', '#8f93a8'],
    edge: ['#070d22', 0.75],
    side: [0.48, 0.88],
    first: [0.36, 0.64],
    lamp: ['#fff0e0', 0.65],
    soft: [0.6, 0.5],
    rise: [1.4, 1.2],
    ahead: 0.2,
    fighter: [0.95, 0.98, 0.08],
    beam: 0.5
  }
};
export const DAY_PARTS = Object.freeze(Object.keys(LOOKS));
// A look as one list of numbers, so any two can be blended.
const flat = l =>
  Object.freeze([
    ...l.grade, // 0–2
    ...l.tint.flatMap(rgb), // 3–17
    ...rgb(l.edge[0]), // 18–20
    l.edge[1], // 21
    ...l.side, // 22–23
    ...l.first, // 24–25
    ...rgb(l.lamp[0]), // 26–28
    l.lamp[1], // 29
    ...l.soft, // 30–31
    ...l.rise, // 32–33
    l.ahead, // 34
    ...l.fighter, // 35–37
    l.beam // 38
  ]);
const FLAT = Object.fromEntries(DAY_PARTS.map(k => [k, flat(LOOKS[k])]));
const blend = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const ease = k => k * k * (3 - 2 * k);
const clamp01 = v => Math.min(1, Math.max(0, v));

// Minutes of full or fading daylight per chapter; dusk and dawn take 6 each, night the rest.
const DAYLIGHT = { 1: 16, 2: 14, 3: 12, 4: 10, 5: 8 };
// [minute, look] stops through one day. The light holds between equal stops and blends between
// different ones.
export function dayStops(chapter = 1, lair = false) {
  if (lair)
    return [
      [0, 'dusk'],
      [12, 'dusk'],
      [17, 'night'],
      [34, 'night'],
      [40, 'dusk']
    ];
  const a = DAYLIGHT[chapter] ?? DAYLIGHT[1];
  return [
    [0, 'day'],
    [a - 2, 'day'],
    [a + 2, 'dusk'],
    [a + 4, 'dusk'],
    [a + 8, 'night'],
    [32, 'night'],
    [36, 'dawn'],
    [37, 'dawn'],
    [40, 'day']
  ];
}
// The light for this moment. rideSeconds: the save's total ride time. bossMiles: miles to the
// chapter boss (0 while fighting it), or null when none is ahead.
export function dayLight({
  rideSeconds = 0,
  chapter = 1,
  lair = false,
  bossMiles = null,
  hold = '',
  minutes = DAY_MINUTES
} = {}) {
  if (FLAT[hold]) return [...FLAT[hold]];
  const stops = dayStops(chapter, lair),
    m = ((Math.max(0, rideSeconds) / 60 / minutes) % 1) * DAY_MINUTES;
  let i = stops.length - 2;
  while (i > 0 && m < stops[i][0]) i--;
  const [t0, a] = stops[i],
    [t1, b] = stops[i + 1];
  let look = a === b ? FLAT[a] : blend(FLAT[a], FLAT[b], ease(clamp01((m - t0) / (t1 - t0))));
  // Blood dusk gathers from 1.5 miles out and is full half a mile before the boss.
  if (bossMiles !== null && bossMiles < 1.5) look = blend(look, FLAT.dusk, ease(clamp01(1.5 - bossMiles)));
  return [...look];
}

const n = v => +v.toFixed(3);
export const gradeFilter = l => `saturate(${n(l[0])}) brightness(${n(l[1])}) contrast(${n(l[2])})`;
export const fighterFilter = l => `saturate(${n(l[35])}) brightness(${n(l[36])}) sepia(${n(l[37])})`;
// The wash alone, as a CSS gradient, for the little overlay windows.
export const washGradient = l =>
  'linear-gradient(' +
  [0, 1, 2, 3, 4]
    .map(i => `rgb(${[0, 1, 2].map(c => Math.round(l[3 + i * 3 + c])).join(' ')}) ${TINT_AT[i] * 100}%`)
    .join(',') +
  ')';

// Ordered 4 × 4 dither, so the light falls off in pixel-art steps, not a smooth blur.
const DITHER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(x => (x + 0.5) / 16 - 0.5);
const TINT_AT = [0, 0.28, 0.5, 0.65, 1];
// Draws the light into a canvas that is multiplied over the picture: white leaves a pixel as it
// is. at: { x, y } the light's centre in canvas pixels; w, h: the part of the canvas on screen
// (x0, y0 its corner). view: 'side', 'first' or 'field' (a battle, lit wide enough for everyone).
// vh: the rows the picture is composed for, when the canvas runs on below them (first person
// under the readouts): the lamp's pool and the headlight keep to the composed rows.
// road (side view): { y, slope }, the road's top row under the lamp and its rise per pixel ahead;
// the beam stops at the road and never lights the ground below it.
export function paintLight(canvas, l, { x, y, w, h, vh = h, x0 = 0, y0 = 0, view = 'side', lamp = { x: 12, y: 7, reach: 72 }, road = null }) {
  const W = canvas.width,
    H = canvas.height,
    g = canvas.getContext('2d'),
    img = g.createImageData(W, H),
    d = img.data,
    first = view === 'first' ? 1 : 0,
    field = view === 'field',
    // A battle's light always reaches the rider on one side and the enemies on the other.
    rx = Math.max(1, (field ? Math.max(0.6, l[22] * 1.45) : l[first ? 24 : 22]) * w),
    ry = Math.max(1, l[first ? 25 : 23] * vh * (field ? 1.2 : 1)),
    soft = l[30 + first],
    rise = first ? l[33] : field ? 1 + (l[32] - 1) * 0.5 : l[32],
    ahead = view === 'side' ? 1 + l[34] : 1,
    lampX = first || field ? 1 : 1.1,
    beam = field ? 0 : clamp01(l[38] || 0);
  // The headlight: a beam from the lamp on the bars that lights the trail a few bike lengths
  // ahead (10 to 15 feet). Side view only: the lamp is lamp.x, lamp.y in canvas pixels and the
  // beam reaches lamp.reach pixels to the right, aimed a little up and stopped at the road
  // (owner, Dec 30: it dipped under the road). First person draws its own lit trail
  // (road-fpv.js litTrail), in front of the bars, so the light never lands on the rider.
  const headlight = (px, py) => {
    if (first) return 0;
    const lx0 = x + lamp.x,
      ly0 = y + lamp.y,
      ax = px - lx0;
    if (ax <= 0) return 0;
    const ground = road ? road.y + road.slope * ax + 1 : Infinity;
    if (py > ground) return 0;
    const along = ax / lamp.reach,
      mid = ly0 - ax * 0.04, // aimed a little up
      half = 1.5 + ax * (py < mid ? 0.1 : 0.16),
      across = Math.abs(py - mid) / half,
      cone = along < 1 && across < 1 ? Math.pow(1 - along, 0.8) * (1 - across * across) : 0,
      // where it meets the road: a bright strip along the road's top
      spot = road
        ? Math.max(0, 1 - Math.hypot((ax - lamp.reach * 0.55) / (lamp.reach * 0.5), (ground - py) / 6)) * 1.2
        : 0;
    return Math.min(1, Math.max(cone * 1.1, spot));
  };
  for (let py = 0; py < H; py++) {
    const dy = (py + 0.5 - y) / ry,
      up = dy < 0 ? dy * rise : dy,
      v = (py + 0.5 - y0) / vh;
    for (let px = 0; px < W; px++) {
      const dt = DITHER[(py % 4) * 4 + (px % 4)],
        o = (py * W + px) * 4;
      // The wash, in 14 steps from top to bottom.
      const q = clamp01(Math.round(v * 14 + dt) / 14);
      let j = 1;
      while (j < 4 && q > TINT_AT[j]) j++;
      const k = (q - TINT_AT[j - 1]) / (TINT_AT[j] - TINT_AT[j - 1]);
      // The lamp's pool of light, in 8 steps.
      const raw = (px + 0.5 - x) / rx,
        dx = raw > 0 ? raw / ahead : raw,
        lx = raw / (raw > 0 ? lampX + ahead - 1 : lampX),
        pool = Math.pow(Math.max(0, 1 - Math.sqrt(lx * lx + up * up) / 0.95), soft),
        lamp =
          clamp01(
            Math.round((beam ? pool * (1 - beam) + headlight(px + 0.5, py + 0.5) * beam : pool) * 8 + dt) / 8
          ) * l[29];
      // The dark around it, in 7 steps.
      const far = clamp01(Math.sqrt(dx * dx + dy * dy) - 0.55),
        dark = clamp01(Math.round(ease(far) * 7 + dt) / 7) * l[21];
      for (let c = 0; c < 3; c++) {
        const t = l[3 + (j - 1) * 3 + c],
          wash = t + (l[3 + j * 3 + c] - t) * k,
          lit = wash + (l[26 + c] - wash) * lamp;
        d[o + c] = lit + (l[18 + c] - lit) * dark;
      }
      d[o + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
}
// Highlights are redrawn by html2canvas, which cannot multiply. This turns a light canvas into a
// see-through one that looks nearly the same laid over the picture the ordinary way.
export function flattenLight(canvas) {
  const g = canvas.getContext('2d'),
    img = g.getImageData(0, 0, canvas.width, canvas.height),
    d = img.data;
  for (let o = 0; o < d.length; o += 4) {
    const low = Math.min(d[o], d[o + 1], d[o + 2]),
      a = 255 - low;
    for (let c = 0; c < 3; c++) d[o + c] = a ? (127.5 * (d[o + c] - low)) / a : 0;
    d[o + 3] = d[o + 3] ? a : 0;
  }
  g.putImageData(img, 0, 0);
}
