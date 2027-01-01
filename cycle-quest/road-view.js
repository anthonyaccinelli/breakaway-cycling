// Side-view pixel road for the ride display, ported from Spindlkin's road renderer
// (anthonyaccinelli/pedalkin, src/spindlkin-road-renderer.ts) with its art pack, copied to
// cycle-quest/road/<biome>/. Presentation only: it reads the route and the rider's position
// and never changes the ride. World pixels go into a 640 × 240 canvas that CSS scales by a
// whole number; the rider is drawn on a separate sprite canvas at three times that size.
// Also here: Spindlkin's grade colours, climb categories and climb zoom, shared by the
// route profile so the road and the profile agree.
export const ROAD_MANIFEST = Object.freeze({
  layers: {
    sky: { file: 'sky.png', speed: 0, drift: 0 },
    far: { file: 'far.png', speed: 0.12, drift: 0.12 },
    mid: { file: 'mid.png', speed: 0.4, drift: 0.3 },
    near: { file: 'near.png', speed: 0.7, drift: 0.4 },
    fg: { file: 'fg.png', speed: 1.5 }
  },
  textures: { verge: 'verge-back.png', road: 'road-trail.png', soil: 'soil.png' },
  common: { marker: 'common/marker.png' },
  biomes: {
    forest: {
      clouds: ['clouds/cloud-1.png', 'clouds/cloud-2.png', 'clouds/cloud-3.png'],
      back: [
        {
          name: 'pine',
          weight: 0.62,
          files: ['props/pine-a.png', 'props/pine-b.png', 'props/pine-c.png'],
          cluster: [0, 2]
        },
        { name: 'bush', weight: 0.18, files: ['props/bush-a.png'] },
        { name: 'rock', weight: 0.04, files: ['props/rock-a.png'] },
        { name: 'flowers', weight: 0.08, files: ['props/flowers-a.png'] }
      ],
      front: [
        { name: 'front-tuft', weight: 0.43, files: ['props/front-tuft-a.png'] },
        { name: 'front-flowers', weight: 0.12, files: ['props/front-flowers-a.png'] }
      ],
      cycle: {}
    },
    coast: {
      clouds: ['clouds/cloud-1.png', 'clouds/cloud-2.png', 'clouds/cloud-3.png'],
      back: [
        // About 2.6 times the pines (owner, Dec 30: the Oregon coast): picked more often, in bigger clusters.
        { name: 'cpine', weight: 0.4, files: ['props/cpine-a.png', 'props/cpine-b.png'], cluster: [1, 2] },
        { name: 'beachgrass', weight: 0.3, files: ['props/beachgrass-a.png'] },
        { name: 'drift', weight: 0.06, files: ['props/drift-a.png'] },
        { name: 'flowers', weight: 0.06, files: ['props/flowers-a.png'] }
      ],
      front: [
        { name: 'front-tuft', weight: 0.43, files: ['props/front-tuft-a.png'] },
        { name: 'front-flowers', weight: 0.12, files: ['props/front-flowers-a.png'] }
      ],
      cycle: { far: ['#3888c3', '#4797cf', '#58a7da', '#6db6e3'] }
    },
    desert: {
      clouds: ['clouds/cloud-1.png', 'clouds/cloud-2.png', 'clouds/cloud-3.png'],
      back: [
        { name: 'juniper', weight: 0.26, files: ['props/juniper-a.png'] },
        { name: 'sage', weight: 0.34, files: ['props/sage-a.png'] },
        { name: 'rock', weight: 0.06, files: ['props/rock-a.png'] },
        { name: 'rabbitbrush', weight: 0.08, files: ['props/rabbitbrush-a.png'] }
      ],
      front: [
        { name: 'front-tuft', weight: 0.43, files: ['props/front-tuft-a.png'] },
        { name: 'front-flowers', weight: 0.12, files: ['props/front-flowers-a.png'] }
      ],
      cycle: {}
    },
    mountain: {
      clouds: ['clouds/cloud-1.png', 'clouds/cloud-2.png', 'clouds/cloud-3.png'],
      back: [
        { name: 'fir', weight: 0.45, files: ['props/fir-a.png', 'props/fir-b.png'], cluster: [0, 2] },
        { name: 'snowfir', weight: 0.12, files: ['props/snowfir-a.png'], cluster: [0, 1] },
        { name: 'boulder', weight: 0.12, files: ['props/boulder-a.png'] },
        { name: 'flowers', weight: 0.08, files: ['props/flowers-a.png'] }
      ],
      front: [
        { name: 'front-tuft', weight: 0.43, files: ['props/front-tuft-a.png'] },
        { name: 'front-flowers', weight: 0.12, files: ['props/front-flowers-a.png'] }
      ],
      cycle: {}
    },
    // The dragon's lair (proposal, Dec 29). cycle.far: the lava on the volcanoes flows.
    lair: {
      clouds: ['clouds/cloud-1.png', 'clouds/cloud-2.png', 'clouds/cloud-3.png'],
      // Barren (owner, Dec 29): long empty stretches, and nothing ever on the road.
      back: [
        {
          name: 'spire',
          weight: 0.055,
          files: ['props/spire-a.png', 'props/spire-b.png', 'props/spire-c.png']
        },
        { name: 'vent', weight: 0.02, files: ['props/vent-a.png'] },
        { name: 'skull', weight: 0.03, files: ['props/skull-a.png', 'props/skull-b.png'] },
        { name: 'ember', weight: 0.04, files: ['props/ember-a.png', 'props/ember-b.png'] },
        { name: 'mud', weight: 0.012, files: ['props/mud-a.png'] }
      ],
      front: [
        { name: 'front-rubble', weight: 0.1, files: ['props/front-rubble-a.png'] },
        { name: 'front-embers', weight: 0.03, files: ['props/front-embers-a.png'] }
      ],
      cycle: { far: ['#ff5a1f', '#ff8a2a', '#ffb03c', '#ffd45e'] }
    }
  }
});
// The world's biomes, in the order the story rides through them (Dec 9). Each draws one art
// set from ROAD_MANIFEST (cycle-quest/road/<art>/). Biomes still waiting for their own art
// borrow the closest set (placeholder), and may hide layers or props that don't fit:
//   ground: how often something lies in front of the road (0.34 when unset).
//   clear: true keeps every prop's whole width off the road, on any slope and in both views.
//   hide: big layers left out ('far', 'mid' or 'near'); skipProps: back props left out.
// When a biome's own art arrives: add its folder to ROAD_MANIFEST and set `art` to it.
export const BIOMES = Object.freeze({
  coast: { art: 'coast' },
  forest: { art: 'forest' },
  redrock: { art: 'desert', placeholder: true },
  mountain: { art: 'mountain' },
  dragonlair: { art: 'lair', ground: 0.05, clear: true }
});
export const ROAD_BIOMES = Object.freeze(Object.keys(BIOMES));
// The art set a biome draws (an art set's own name passes through).
export const artSet = biome => BIOMES[biome]?.art || (ROAD_MANIFEST.biomes[biome] ? biome : 'forest');
// Each chapter's biomes, in riding order: one place per chapter (owner, Dec 29), and the story
// text keeps to it. A chapter with two would change biome at its midpoint
// (where the mini-boss waits), blending over a few hundred metres.
export const CHAPTER_BIOMES = Object.freeze({
  1: ['coast'],
  2: ['forest'],
  3: ['redrock'],
  4: ['mountain'],
  5: ['dragonlair']
});
export const chapterBiomes = chapter => CHAPTER_BIOMES[chapter] || ['forest'];
export const chapterBiome = chapter => chapterBiomes(chapter)[0];
// Where on a route (metres) each biome starts: [{ from, biome }], first from 0.
export function biomeStops(biomes, splitMeters) {
  return biomes.map((biome, i) => ({ from: i ? splitMeters * i : 0, biome }));
}
// URL of a file next to this module: the beta endpoint (?asset=) or a plain folder (autoplay).
export function roadAssetUrl(file) {
  try {
    const here = new URL(import.meta.url);
    if (here.searchParams.has('asset')) {
      here.searchParams.set('asset', file);
      return here.href;
    }
    if (here.protocol === 'http:' || here.protocol === 'https:') return new URL(file, here).href;
  } catch {
    /* no usable module URL (tests): fall through */
  }
  return '/api/cycle-quest?asset=' + encodeURIComponent(file);
}
// Every image the road needs, relative to cycle-quest/ (listed in assets.js).
export function roadArtFiles() {
  const M = ROAD_MANIFEST,
    files = new Set([M.common.marker]);
  for (const [biome, spec] of Object.entries(M.biomes)) {
    for (const k of ['sky', 'far', 'mid', 'near', 'fg']) files.add(biome + '/' + M.layers[k].file);
    for (const k of ['verge', 'road', 'soil']) files.add(biome + '/' + M.textures[k]);
    for (const f of spec.clouds) files.add(biome + '/' + f);
    for (const p of [...spec.back, ...spec.front]) for (const f of p.files) files.add(biome + '/' + f);
  }
  return [...files].map(f => 'road/' + f).sort();
}

// ---- Grade colours and climbs (Spindlkin's, approved Nov 24) ----------------------------
// Order: downhill, 0–1%, 1–4%, 4–8%, 8–12%, 12%+. Climbs use one race-profile set in every
// setting; downhill and flat take the setting's own colour.
const RACE_CLIMB = ['#e9d77f', '#e9a865', '#d8695a', '#9a4752'];
const ART_GRADE_PALETTES = {
  forest: ['#53a967', '#61b663', ...RACE_CLIMB],
  coast: ['#cf9a58', '#f5d0a0', ...RACE_CLIMB],
  mountain: ['#dbe6ee', '#f0f0f0', ...RACE_CLIMB],
  desert: ['#d1703f', '#e68b3c', ...RACE_CLIMB],
  lair: ['#715c74', '#8d7686', ...RACE_CLIMB]
};
// Colours that glow: day and night never darkens them (game.js glowRoad). Per art set.
export const GLOW_COLORS = Object.freeze({
  lair: ['#ff5a1f', '#ff8a2a', '#ffb03c', '#ffd45e', '#ff3d1c', '#d9812a', '#ffb347', '#8f4a1c']
});
// By art set and by biome (a biome uses its art set's colours).
export const ROAD_GRADE_PALETTES = Object.freeze({
  ...ART_GRADE_PALETTES,
  ...Object.fromEntries(Object.keys(BIOMES).map(b => [b, ART_GRADE_PALETTES[artSet(b)]]))
});
export const gradeBucket = grade =>
  grade < 0 ? 0 : grade < 1 ? 1 : grade < 4 ? 2 : grade < 8 ? 3 : grade < 12 ? 4 : 5;
export const roadGradeColor = (biome, grade) =>
  (ROAD_GRADE_PALETTES[biome] || ROAD_GRADE_PALETTES.forest)[gradeBucket(grade)];

const METERS_PER_MILE = 1609.344;
const finite = n => typeof n === 'number' && Number.isFinite(n);
// route: { samples: elevations (m) evenly spaced along the route, totalMeters, biomeId }.
export function elevationAt(route, meters) {
  const s = route.samples,
    n = s.length;
  if (n === 0) return 0;
  if (n === 1 || !finite(route.totalMeters) || route.totalMeters <= 0) return finite(s[0]) ? s[0] : 0;
  const p = Math.max(0, Math.min(n - 1.000001, (meters / route.totalMeters) * (n - 1)));
  const i = Math.floor(p),
    a = finite(s[i]) ? s[i] : 0,
    b = finite(s[i + 1]) ? s[i + 1] : a;
  return a + (b - a) * (p - i);
}
export function gradeAt(route, meters) {
  const before = Math.max(0, meters - 20),
    after = Math.min(route.totalMeters, meters + 20);
  if (after - before < 1) return 0;
  return ((elevationAt(route, after) - elevationAt(route, before)) / (after - before)) * 100;
}
// The biome at a point on the route: from route.biomeStops when set, else route.biomeId.
export function biomeAt(route, meters = 0) {
  const stops = route?.biomeStops;
  if (Array.isArray(stops) && stops.length) {
    let b = stops[0].biome;
    for (const st of stops) if (meters >= st.from) b = st.biome;
    return ROAD_BIOMES.includes(b) ? b : 'forest';
  }
  return ROAD_BIOMES.includes(route?.biomeId) ? route.biomeId : 'forest';
}
// Every biome a route passes through.
const routeBiomes = route =>
  Array.isArray(route?.biomeStops) && route.biomeStops.length
    ? [...new Set(route.biomeStops.map(st => biomeAt({ biomeId: st.biome })))]
    : [biomeAt(route)];
// ---- From one place to the next (owner, Dec 31) -------------------------------------------------
// One biome becomes the next over a mile and a half, each part in its own time. w: 0 = all the
// old place, 0.5 = the border, 1 = all the new one.
const MIX_HALF = 1200; // metres each side of the border
const over = (w, a, b) => {
  const t = Math.max(0, Math.min(1, (w - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export const MIX = {
  trees: w => over(w, 0.02, 0.8), // what grows here changes first
  land: w => over(w, 0.05, 0.5), // the sea draws off
  rise: w => over(w, 0.18, 0.72), // the new horizon comes up
  sink: w => over(w, 0.3, 0.85), // the old one goes down
  ground: w => over(w, 0.3, 0.95) // the ground goes last, in patches
};
export function mixAt(route, m) {
  const stops = route.biomeStops || [];
  for (let i = 1; i < stops.length; i++) {
    const d = m - stops[i].from;
    if (Math.abs(d) < MIX_HALF && stops[i].biome !== stops[i - 1].biome)
      return { from: stops[i - 1].biome, to: stops[i].biome, w: 0.5 + d / (2 * MIX_HALF) };
  }
  const b = biomeAt(route, m);
  return { from: b, to: b, w: 0 };
}
// Every climb: at least 3% average over at least 300 m, held together while the grade stays
// at 2% or more, with dips of up to 100 m allowed.
export function findClimbs(route) {
  const out = [],
    total = route.totalMeters;
  if (!finite(total) || total <= 0 || route.samples.length < 2) return out;
  const step = 50;
  const smooth = m =>
    ((elevationAt(route, Math.min(total, m + 75)) - elevationAt(route, Math.max(0, m - 75))) / 150) * 100;
  let start = -1,
    last = -1,
    dip = 0;
  const close = () => {
    const length = last - start;
    const averageGrade = ((elevationAt(route, last) - elevationAt(route, start)) / Math.max(1, length)) * 100;
    if (length >= 300 && averageGrade >= 3)
      out.push({ startMeters: start, endMeters: last, lengthMeters: length, averageGrade });
    start = -1;
  };
  for (let m = 0; m <= total; m += step) {
    const g = smooth(m);
    if (start < 0) {
      if (g >= 3) {
        start = m;
        last = m;
        dip = 0;
      }
    } else if (g >= 2) {
      last = m;
      dip = 0;
    } else if ((dip += step) > 100) close();
  }
  if (start >= 0) close();
  return out;
}
// Category from length × average grade (metres × %): Cat 4 ≥ 8,000 … HC ≥ 80,000.
export function climbCategory(c) {
  const score = c.lengthMeters * Math.max(0, c.averageGrade);
  return score >= 80000
    ? 'HC'
    : score >= 64000
      ? '1'
      : score >= 32000
        ? '2'
        : score >= 16000
          ? '3'
          : score >= 8000
            ? '4'
            : null;
}
export const climbCategoryLabel = cat => (cat === 'HC' ? 'HC CLIMB' : 'CAT ' + cat + ' CLIMB');
export const CLIMB_LOOKAHEAD_METERS = 1.5 * METERS_PER_MILE;
// The categorized climb to zoom into: the one being ridden, or the next starting within
// 1.5 miles.
export function categorizedClimbInFocus(climbs, riderMeters, lookahead = CLIMB_LOOKAHEAD_METERS) {
  for (const c of climbs) {
    const category = climbCategory(c);
    if (category && riderMeters >= c.startMeters - 20 && riderMeters <= c.endMeters + 60)
      return { climb: c, category, onClimb: true };
  }
  for (const c of climbs) {
    const category = climbCategory(c);
    if (category && c.startMeters > riderMeters && c.startMeters - riderMeters <= lookahead)
      return { climb: c, category, onClimb: false };
  }
  return null;
}
// Zoomed window: the climb with padding, always including the rider.
export function climbMapWindow(c, riderMeters, totalMeters) {
  const pad = Math.max(150, c.lengthMeters * 0.15);
  const start = Math.max(0, Math.min(riderMeters - 100, c.startMeters - pad));
  const end = Math.min(Math.max(totalMeters, c.endMeters), Math.max(riderMeters + 100, c.endMeters + pad));
  return { start, end: Math.max(end, start + 400) };
}

// ---- Renderer -------------------------------------------------------------------------
export const ROAD_SCREEN = Object.freeze({ width: 1920, height: 720 });
// Rows of ground drawn under the composed picture, so the scene runs on behind the readouts to
// the bottom of the screen (owner, Dec 30). The road keeps its place in the composed 240 rows.
export const ROAD_DEPTH = 80;
const S = 3,
  W = ROAD_SCREEN.width / S,
  H0 = ROAD_SCREEN.height / S,
  H = H0 + ROAD_DEPTH;
const K = S / 2;
const MPP = 0.6; // metres per world pixel along the road
const LAYER_TOP = 70; // manifest row at the top of the window
const RX = Math.min(170, Math.round(W * 0.3)); // rider column
const BASE_ROW = Math.round(H0 * (0.649 - 0.21 * 0.357));
const MILE = METERS_PER_MILE;
const GROUND_ROWS = 44;
const GROUND = {
  forest: ['rock', 'bush', 'flowers'],
  coast: ['drift', 'beachgrass', 'flowers'],
  desert: ['rock', 'sage', 'rabbitbrush'],
  mountain: ['boulder', 'flowers'],
  lair: ['ember', 'skull']
};
export const ROAD_RIDER = Object.freeze({ x: RX * S, width: ROAD_SCREEN.width });

const hexCache = {};
const rgb = h => hexCache[h] || (hexCache[h] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
const packed = h => {
  const [r, g, b] = rgb(h);
  return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
};
const shadeCache = {};
function gradeShades(h) {
  if (shadeCache[h]) return shadeCache[h];
  const sh = a => {
    const [r, g, b] = rgb(h),
      f = v => Math.max(0, Math.min(255, v + a));
    return ((255 << 24) | (f(b) << 16) | (f(g) << 8) | f(r)) >>> 0;
  };
  return (shadeCache[h] = [packed(h), sh(34), sh(-46), sh(-22)]);
}
function hash2(x, y, s) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul((s | 0) + 1, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
const bay = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
// 0 to 1 at a place on the ground (x along it, k rows down): big soft patches, broken up by stones.
function patch(x, k) {
  const ease = f => f * f * (3 - 2 * f),
    u = x / 34,
    v = k / 13,
    i = Math.floor(u),
    j = Math.floor(v),
    a = ease(u - i),
    b = ease(v - j),
    row = n => hash2(i, n, 91) * (1 - a) + hash2(i + 1, n, 91) * a;
  return (row(j) * (1 - b) + row(j + 1) * b) * 0.6 + hash2(x >> 1, k >> 1, 92) * 0.4;
}
const blendColor = (a, b, t) => {
  const m = s => Math.round(((a >>> s) & 255) + (((b >>> s) & 255) - ((a >>> s) & 255)) * t);
  return ((255 << 24) | (m(16) << 16) | (m(8) << 8) | m(0)) >>> 0;
};
// The first row of a backdrop layer with anything on it.
function firstRow(p) {
  if (p.first === undefined) {
    const i = p.d.findIndex(c => c >>> 24 >= 128);
    p.first = i < 0 ? p.h : Math.floor(i / p.w);
  }
  return p.first;
}
function line(P, x0, y0, x1, y1, c) {
  x0 = Math.round(x0);
  y0 = Math.round(y0);
  x1 = Math.round(x1);
  y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0),
    dy = -Math.abs(y1 - y0),
    sx = x0 < x1 ? 1 : -1,
    sy = y0 < y1 ? 1 : -1;
  let e = dx + dy;
  for (;;) {
    P(x0, y0, c);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * e;
    if (e2 >= dy) {
      e += dy;
      x0 += sx;
    }
    if (e2 <= dx) {
      e += dx;
      y0 += sy;
    }
  }
}

// Spindlkin's cyclist, 34 × 32 pixels, facing right: crank and wheel are angles (radians).
// Also the rider on the 3/4 battlefield.
export const CYCLIST_SIZE = Object.freeze({ width: 34, height: 32 });
// jersey: [light, shade, helmet, skin], from the rider's choices (ride-character.js kit()).
// pack: the courier's light-leather backpack (chapter 1 story), worn on the rider's back.
// tire: the tire colour (game.js → tireColor shows effort with it).
const SKIN = { face: '#e3ab7c', arm: '#d39a6e', near: '#e0a878', far: '#b98760' };
export function drawCyclist(
  canvas,
  crank = 0,
  wheel = 0,
  jersey = ['#9f7355', '#543a27', '#f4d17d'],
  pack = false,
  tire = '#1b1d22',
  lamp = 0 // the headlight on the bars, lit at dusk and night (owner, Dec 30)
) {
  const rg = canvas.getContext('2d'),
    skin = jersey[3] || SKIN;
  rg.clearRect(0, 0, 34, 32);
  const P = (x, y, c) => {
    rg.fillStyle = c;
    rg.fillRect(Math.round(x), Math.round(y), 1, 1);
  };
  const G = 29;
  const wheelAt = (cx, cy) => {
    for (let a = 0; a < 64; a++) {
      const t = (a / 64) * Math.PI * 2;
      P(cx + Math.cos(t) * 4.6, cy + Math.sin(t) * 4.6, tire);
    }
    for (let k = 0; k < 2; k++) {
      const t = wheel + (k * Math.PI) / 2;
      line(
        P,
        cx - Math.cos(t) * 3.4,
        cy - Math.sin(t) * 3.4,
        cx + Math.cos(t) * 3.4,
        cy + Math.sin(t) * 3.4,
        '#8c919b'
      );
    }
    P(cx, cy, '#d8dde6');
  };
  const rh = [7, G - 5],
    fh = [25, G - 5],
    bb = [15, G - 5],
    st = [13, G - 14],
    ht = [23, G - 13];
  const leg = (a, c1, c2) => {
    const F = [bb[0] + Math.cos(a) * 3, bb[1] + Math.sin(a) * 3],
      Hp = [12.5, G - 16];
    let dx = F[0] - Hp[0],
      dy = F[1] - Hp[1];
    const dd = Math.hypot(dx, dy),
      L = 6.6,
      half = Math.min(dd / 2, L - 0.01),
      hh = Math.sqrt(L * L - half * half);
    dx /= dd;
    dy /= dd;
    const Kn = [Hp[0] + (dx * dd) / 2 + dy * hh, Hp[1] + (dy * dd) / 2 - dx * hh];
    line(P, bb[0], bb[1], F[0], F[1], '#5d636e');
    line(P, Hp[0], Hp[1], Kn[0], Kn[1], c1);
    line(P, Hp[0] + 1, Hp[1], Kn[0], Kn[1], c1);
    line(P, Kn[0], Kn[1], F[0], F[1], c2);
    P(F[0] + 1, F[1], '#15161a');
    P(F[0], F[1], '#15161a');
  };
  leg(crank + Math.PI, '#14161d', skin.far);
  wheelAt(rh[0], rh[1]);
  wheelAt(fh[0], fh[1]);
  const fr = '#e9eef4';
  line(P, rh[0], rh[1], bb[0], bb[1], fr);
  line(P, rh[0], rh[1], st[0], st[1], fr);
  line(P, bb[0], bb[1], st[0], st[1], fr);
  line(P, st[0], st[1], ht[0], ht[1], fr);
  line(P, bb[0], bb[1], ht[0] - 1, ht[1] + 2, fr);
  line(P, ht[0], ht[1], fh[0], fh[1], '#c7cdd6');
  line(P, 11, G - 15, 14, G - 15, '#15161a');
  line(P, ht[0], ht[1] - 1, ht[0] + 2, ht[1] - 1, '#2b2f38');
  P(ht[0] + 2, ht[1], '#2b2f38');
  P(ht[0] + 1, ht[1] + 1, '#2b2f38');
  if (lamp > 0.05) {
    P(ht[0] + 3, ht[1] + 1, '#2b2f38');
    P(ht[0] + 4, ht[1] + 1, lamp > 0.4 ? '#fff6cf' : '#d9d2b2');
    P(ht[0] + 4, ht[1], '#3a3f4a');
  }
  const sh = [20, G - 21];
  line(P, 12, G - 16, sh[0], sh[1], jersey[0]);
  line(P, 12, G - 17, sh[0], sh[1] - 1, jersey[0]);
  line(P, 13, G - 15, sh[0] - 1, sh[1] + 1, jersey[1]);
  line(P, 12, G - 18, sh[0] - 1, sh[1] - 2, jersey[0]);
  // A long sleeve, its pale cuff and a dark glove, as in first person (owner, Dec 26).
  line(P, sh[0], sh[1], ht[0] + 2, ht[1] - 1, jersey[1]);
  P(ht[0] + 1, ht[1] - 2, '#dcc0ae');
  P(ht[0] + 2, ht[1] - 1, '#3c2e24');
  P(sh[0] + 1, sh[1], jersey[1]);
  // Two jersey pixels the diagonal lines skip, so the back reads solid (owner, Dec 24).
  P(19, G - 22, jersey[0]);
  P(17, G - 21, jersey[0]);
  if (pack) {
    // Sits on the middle of the back, following its slope: two rows of light leather, a
    // lighter top edge, darker ends, and the shoulder strap crossing the jersey.
    const backTop = x => Math.round(G - 18 - ((x - 12) * 5) / 8);
    for (let x = 13; x <= 17; x++) {
      const end = x === 13 || x === 17;
      P(x, backTop(x) - 1, end ? '#a87a4c' : '#c99a66');
      P(x, backTop(x) - 2, end ? '#a87a4c' : '#c99a66');
      if (!end) P(x, backTop(x) - 3, '#e2bc8c');
    }
    P(15, backTop(15) - 1, '#8a5f38');
    P(18, backTop(18), '#8a5f38');
    P(18, backTop(18) + 1, '#8a5f38');
  }
  const hx = 22,
    hy = G - 23;
  for (const [x, y, c] of [
    [0, 0, skin.face],
    [1, 0, skin.face],
    [0, 1, skin.arm],
    [1, 1, skin.face],
    [-1, -1, jersey[2]],
    [0, -1, jersey[2]],
    [1, -1, jersey[2]],
    [-2, 0, jersey[2]],
    [-1, 0, jersey[2]],
    [2, -1, '#20232b'],
    [-2, -1, jersey[2]],
    [0, -2, jersey[2]],
    [-1, -2, jersey[2]]
  ])
    P(hx + x, hy + y, c);
  leg(crank, '#1f2230', skin.near);
}

export class RoadRenderer {
  // target: the 640 × 240 world canvas; spriteLayer: the 1920 × 720 rider canvas.
  // assetUrl(path) turns 'road/coast/sky.png' into a URL the browser can load.
  constructor(target, spriteLayer, assetUrl) {
    const doc = target.ownerDocument;
    this.doc = doc;
    this.assetUrl = assetUrl;
    this.canvas = target;
    target.width = W;
    target.height = H;
    spriteLayer.width = ROAD_SCREEN.width;
    spriteLayer.height = H * S;
    this.ctx = target.getContext('2d');
    this.sprites = spriteLayer.getContext('2d');
    this.sprites.imageSmoothingEnabled = false;
    this.image = this.ctx.createImageData(W, H);
    this.buf = new Uint32Array(this.image.data.buffer);
    this.ry = new Int16Array(W);
    this.rT = new Int16Array(W);
    this.riderCanvas = doc.createElement('canvas');
    this.riderCanvas.width = 34;
    this.riderCanvas.height = 32;
    this.art = {};
    this.marker = null;
    this.ready = false;
    this.failed = '';
    this.time = 0;
    this.crank = 0;
    this.wheel = 0;
    this.camElev = null;
    this.lift = NaN;
    this.seed = 1;
    this.riderAngle = 0;
    this.skyCache = new Map();
    this.loading = null;
  }
  isReady() {
    return this.ready;
  }
  loadPix(path) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => {
        const c = this.doc.createElement('canvas');
        c.width = image.width;
        c.height = image.height;
        const g = c.getContext('2d');
        g.drawImage(image, 0, 0);
        const d = new Uint32Array(g.getImageData(0, 0, image.width, image.height).data.buffer);
        let top = 0;
        scan: for (; top < image.height; top++)
          for (let x = 0; x < image.width; x++) if (d[top * image.width + x] >>> 24 >= 128) break scan;
        resolve({ w: image.width, h: image.height, d, top });
      };
      image.onerror = () => reject(Error('missing road art ' + path));
      image.src = this.assetUrl('road/' + path);
    });
  }
  // Loads one setting's art (and the mile marker) the first time it is needed.
  load(biome) {
    biome = artSet(biome);
    if (this.art[biome]) return Promise.resolve();
    this.loading ||= {};
    if (this.loading[biome]) return this.loading[biome];
    const M = ROAD_MANIFEST,
      spec = M.biomes[biome];
    if (!spec) return Promise.reject(Error('no road art for ' + biome));
    return (this.loading[biome] = (async () => {
      try {
        if (!this.marker) this.marker = await this.loadPix(M.common.marker).catch(() => null);
        const L = M.layers,
          T = M.textures;
        const layer = k => this.loadPix(biome + '/' + L[k].file).catch(() => null);
        const props = list =>
          Promise.all(
            list.map(async p => ({
              name: p.name,
              weight: p.weight,
              cluster:
                Array.isArray(p.cluster) && p.cluster.length === 2
                  ? [Math.max(0, p.cluster[0] | 0), Math.max(0, p.cluster[1] | 0)]
                  : undefined,
              v: await Promise.all(p.files.map(f => this.loadPix(biome + '/' + f)))
            }))
          );
        const [sky, far, mid, near, fg, verge, road, soil, clouds, back, front] = await Promise.all([
          layer('sky'),
          layer('far'),
          layer('mid'),
          layer('near'),
          layer('fg'),
          this.loadPix(biome + '/' + T.verge),
          this.loadPix(biome + '/' + T.road),
          this.loadPix(biome + '/' + T.soil),
          Promise.all(spec.clouds.map(f => this.loadPix(biome + '/' + f))),
          props(spec.back),
          props(spec.front)
        ]);
        const cycle = {};
        for (const [k, arr] of Object.entries(spec.cycle || {})) cycle[k] = arr.map(packed);
        const nearUsed = near && near.d.some(c => c >>> 24 >= 128) ? near : null;
        this.art[biome] = {
          sky,
          far,
          mid,
          near: nearUsed,
          fg,
          verge,
          road,
          soil,
          clouds,
          back,
          front,
          cycle
        };
        this.ready = true;
      } catch (error) {
        this.failed = error instanceof Error ? error.message : String(error);
        console.warn('Road art could not load:', error);
        setTimeout(() => delete this.loading[biome], 3000); // try again shortly
        throw error;
      }
    })());
  }
  setSeed(seed) {
    this.seed = Number.isFinite(seed) ? seed | 0 : 1;
  }
  // A biome's art: its art set, less any layers and props the biome leaves out (BIOMES).
  biomeArt(b) {
    const set = artSet(b),
      base = this.art[set];
    if (!base) return Object.values(this.art)[0];
    this.views ||= {};
    if (this.views[b]?.base !== base) {
      const spec = BIOMES[b] || {},
        view = { ...base, ground: GROUND[set] || [] };
      for (const k of spec.hide || []) view[k] = null;
      if (spec.skipProps) view.back = base.back.filter(p => !spec.skipProps.includes(p.name));
      this.views[b] = { base, view };
    }
    return this.views[b].view;
  }
  blit(buf, s, x, y) {
    x |= 0;
    y |= 0;
    for (let j = 0; j < s.h; j++) {
      const yy = y + j;
      if (yy < 0 || yy >= H) continue;
      const row = yy * W;
      for (let i = 0; i < s.w; i++) {
        const xx = x + i;
        if (xx < 0 || xx >= W) continue;
        const c = s.d[j * s.w + i];
        if (c >>> 24 >= 128) buf[row + xx] = c;
      }
    }
  }
  layer(buf, s, xoff, yoff, cyc) {
    if (!s) return;
    const w = s.w,
      shift = Math.floor(this.time * 5);
    for (let y = Math.max(0, (s.top || 0) - yoff); y < H; y++) {
      let sy = y + yoff;
      if (sy < 0) continue;
      if (sy >= s.h) sy = s.h - 1;
      const row = sy * w;
      let sx = ((Math.floor(xoff) % w) + w) % w;
      for (let x = 0; x < W; x++, sx++) {
        if (sx >= w) sx = 0;
        let c = s.d[row + sx];
        if (c >>> 24 < 128) continue;
        if (cyc) {
          for (let i = 0; i < cyc.length; i++)
            if (c === cyc[i]) {
              c = cyc[(i + shift) % cyc.length];
              break;
            }
        }
        buf[y * W + x] = c;
      }
    }
  }
  sky(buf, s, yoff) {
    if (!s) return;
    let cached = this.skyCache.get(s);
    if (!cached) {
      cached = new Uint32Array(W * H);
      for (let y = 0; y < H; y++) {
        const sy = Math.max(0, Math.min(s.h - 1, y + yoff)),
          row = sy * s.w;
        for (let x = 0; x < W; x++) cached[y * W + x] = s.d[row + (x < s.w ? x : s.w - 4 + (x & 3))];
      }
      this.skyCache.set(s, cached);
    }
    buf.set(cached);
  }
  background(buf, b, camPx, es) {
    const a = this.biomeArt(b),
      L = ROAD_MANIFEST.layers;
    this.sky(buf, a.sky, LAYER_TOP);
    for (let i = 0; i < 5 && a.clouds.length; i++) {
      const span = W + 120,
        x = ((((i * 173 + hash2(i, 9, 1) * 300 - camPx * 0.06 - this.time * 4) % span) + span) % span) - 60;
      const y = 12 + Math.round(hash2(i, 3, 2) * Math.max(10, (150 + es * 0.12) * 0.45));
      this.blit(buf, a.clouds[i % a.clouds.length], x, y);
    }
    for (const k of ['far', 'mid', 'near'])
      this.layer(buf, a[k], camPx * L[k].speed, LAYER_TOP - Math.round(es * (L[k].drift || 0)), a.cycle[k]);
  }
  // Between two places: the new one's hills rise from behind the road while the old ones sink.
  // low: the lowest row of road on screen.
  between(buf, { from, to, w }, camPx, es, low) {
    const A = this.biomeArt(from),
      B = this.biomeArt(to),
      L = ROAD_MANIFEST.layers,
      t = w * w * (3 - 2 * w);
    this.alt ||= new Uint32Array(W * H);
    this.sky(buf, A.sky, LAYER_TOP);
    this.sky(this.alt, B.sky, LAYER_TOP);
    for (let i = 0; i < W * H; i++) buf[i] = blendColor(buf[i], this.alt[i], t);
    for (let i = 0; i < 5; i++) {
      const art = hash2(i, 4, 7) < t ? B : A;
      if (!art.clouds.length) continue;
      const span = W + 120,
        x = ((((i * 173 + hash2(i, 9, 1) * 300 - camPx * 0.06 - this.time * 4) % span) + span) % span) - 60;
      this.blit(buf, art.clouds[i % art.clouds.length], x, 12 + Math.round(hash2(i, 3, 2) * Math.max(10, (150 + es * 0.12) * 0.45)));
    }
    for (const k of ['far', 'mid', 'near'])
      for (const [a, up] of [
        [A, 1 - MIX.sink(w)],
        [B, MIX.rise(w)]
      ]) {
        if (!a[k] || up <= 0) continue;
        const top = LAYER_TOP - Math.round(es * (L[k].drift || 0)),
          down = Math.max(0, low + top - firstRow(a[k])); // rows until it is out of sight
        this.layer(buf, a[k], camPx * L[k].speed, top - Math.round((1 - up) * down), a.cycle[k]);
      }
  }
  pickEntry(list, q) {
    let acc = 0;
    for (const p of list) {
      acc += p.weight;
      if (q < acc) return p;
    }
    return null;
  }
  pickProp(list, q, near) {
    const p = this.pickEntry(list, q);
    return p ? p.v[Math.floor(near * p.v.length)] || null : null;
  }
  drawRider(jersey, tire, lamp = 0) {
    drawCyclist(this.riderCanvas, this.crank, this.wheel, jersey, !!this.pack, tire, lamp);
  }
  // f: { route, riderMeters, dt, cadenceRpm, speedMps, verticalExaggeration, pack, speedScale }
  // speedScale (default 1) makes the road look faster without moving the rider: the world
  // scrolls speedScale times as fast (scenery, props and wheels), while the road's shape and
  // grade still come from the rider's real position on the route, and the hills keep the
  // same on-screen steepness.
  render(f) {
    this.pack = !!f.pack;
    const ctx = this.ctx;
    this.time += f.dt;
    this.crank += (Math.max(0, f.cadenceRpm) / 60) * Math.PI * 2 * f.dt;
    const scale = Math.max(1, Number(f.speedScale) || 1);
    this.wheel += ((Math.max(0, f.speedMps) * scale) / 0.34) * f.dt;
    for (const b of routeBiomes(f.route)) this.load(b).catch(() => {});
    // What is on screen now must be loaded; until it is, hold the last picture rather than a blank one.
    const around = [-400, 0, 400].flatMap(d => {
      const q = mixAt(f.route, Math.max(0, f.riderMeters + d));
      return [q.from, q.to];
    });
    if (around.some(b => !this.art[artSet(b)])) {
      if (this.drawn) return;
      ctx.fillStyle = '#0b1a44';
      ctx.fillRect(0, 0, W, H);
      return;
    }
    this.drawn = true;
    const route = f.route,
      total = Math.max(1, route.totalMeters),
      riderM = Math.max(0, Math.min(total, f.riderMeters));
    const buf = this.buf,
      ry = this.ry,
      rT = this.rT,
      VEX = f.verticalExaggeration * scale;
    // camPx and camM are in "scenery metres" (real metres × scale); `real` turns a scenery position
    // back into the real route position for elevation, grade and mile markers.
    const camPx = Math.floor((riderM * scale) / MPP) - RX,
      camM = camPx * MPP,
      real = m => m / scale;
    const target = elevationAt(route, riderM);
    this.camElev =
      this.camElev === null || Math.abs(this.camElev - target) > 80
        ? target
        : this.camElev + (target - this.camElev) * Math.min(1, f.dt * 3);
    const camElev = this.camElev;
    for (let x = 0; x < W; x++) {
      const m = real((camPx + x) * MPP);
      rT[x] = 15;
      ry[x] = Math.round(BASE_ROW - (elevationAt(route, Math.max(0, m)) - camElev) * VEX);
    }
    // Keep GROUND_ROWS of ground under the road's lowest point: rise quickly, settle slowly.
    {
      let off = 1e9;
      for (let x = 0; x < W; x++) off = Math.min(off, H0 - GROUND_ROWS - (ry[x] + rT[x]) - 2);
      if (!Number.isFinite(this.lift)) this.lift = off;
      this.lift += (off - this.lift) * Math.min(1, f.dt * (off < this.lift ? 8 : 1.5));
      const sh = Math.floor(Math.min(this.lift, off));
      if (sh) for (let x = 0; x < W; x++) ry[x] += sh;
    }
    const es = Math.max(
      -120,
      Math.min(120, -(camElev - elevationAt(route, 0)) * f.verticalExaggeration * 0.25)
    );
    // Backdrop: one place's hills rise as the other's sink (Spindlkin's does the same). Biome
    // positions are real route metres.
    const now = mixAt(route, real(camM + W * MPP * 0.5));
    this.lastBackdrop = { from: now.from, to: now.to, t: now.w };
    if (now.from === now.to) this.background(buf, now.from, camPx, es);
    else {
      let low = 0;
      for (let x = 0; x < W; x++) low = Math.max(low, ry[x]);
      this.between(buf, now, camPx, es, low);
    }
    // Per-column biome: cb is the new place, cbo the old one. ctt: how much of what grows here is
    // the new place's; cgt: how much of the ground is (1 = all).
    const cb = new Array(W),
      cbo = new Array(W),
      ctt = new Float32Array(W),
      cgt = new Float32Array(W);
    for (let x = 0; x < W; x++) {
      const q = mixAt(route, real((camPx + x) * MPP)),
        same = q.from === q.to;
      cb[x] = q.to;
      cbo[x] = q.from;
      ctt[x] = same ? 1 : MIX.trees(q.w);
      cgt[x] = same ? 1 : MIX.ground(q.w);
    }
    // The ground turns in soft patches and single stones that belong to the road, not the screen.
    const fresh = (x, k) => cgt[x] >= 1 || (cgt[x] > 0 && patch(camPx + x, k) < cgt[x]);
    const pb = (x, k) => (fresh(x, k) ? cb[x] : cbo[x]);
    const colB = x => {
      const xc = Math.max(0, Math.min(W - 1, x));
      return hash2(camPx + xc, 0, 77) < ctt[xc] ? cb[xc] : cbo[xc];
    };
    // Back verge (6 rows above the road).
    for (let x = 0; x < W; x++) {
      const tx = (((camPx + x) % 64) + 64) % 64,
        y0 = ry[x];
      for (let k = 0; k < 6; k++) {
        const y = y0 - 6 + k;
        if (y < 0 || y >= H) continue;
        const v = this.biomeArt(pb(x, k - 6)).verge;
        buf[y * W + x] = v.d[Math.min(5, k) * v.w + tx];
      }
    }
    // Props behind the road every 5 m, chosen by route seed; a marker every half mile.
    for (let k = Math.floor(camM / 5) - 8; k <= Math.floor((camM + W * MPP) / 5) + 2; k++) {
      const m = k * 5 + hash2(k, 1, this.seed) * 3;
      if (m < 0) continue;
      const x = Math.round(m / MPP) - camPx,
        xc = Math.max(0, Math.min(W - 1, x));
      const isMarker =
        k > 0 &&
        this.marker &&
        Math.floor(real(k * 5) / (MILE / 2)) !== Math.floor(real(k * 5 + 5) / (MILE / 2));
      const entry = isMarker
        ? null
        : this.pickEntry(this.biomeArt(colB(x)).back, hash2(k, 2, this.seed + 11));
      if (entry?.cluster) {
        const [lo, hi] = entry.cluster,
          extra = lo + Math.floor(hash2(k, 4, this.seed + 17) * (hi - lo + 1));
        for (let e = 0; e < extra; e++) {
          const v = entry.v[Math.floor(hash2(k, 5 + e, this.seed + 19) * entry.v.length)];
          if (!v) continue;
          const dx = Math.round(
            (e % 2 ? 1 : -1) * (3 + hash2(k, 7 + e, this.seed + 23) * Math.max(3, v.w * 0.45))
          );
          const ex = Math.max(0, Math.min(W - 1, x + dx));
          this.blit(buf, v, x + dx - Math.round(v.w / 2), ry[ex] - 3 - v.h);
        }
      }
      const sp = isMarker
        ? this.marker
        : entry
          ? entry.v[Math.floor(hash2(k, 3, this.seed + 13) * entry.v.length)] || null
          : null;
      if (sp) {
        // The road's highest row under the whole prop, so a wide one never dips into it on a slope.
        let top = ry[xc];
        if (BIOMES[colB(x)]?.clear)
          for (let q = xc - (sp.w >> 1); q <= xc + (sp.w >> 1); q++)
            top = Math.min(top, ry[Math.max(0, Math.min(W - 1, q))]);
        this.blit(buf, sp, x - Math.round(sp.w / 2), top - 2 - sp.h);
      }
    }
    // Road texture, then grade-coloured ground below it.
    for (let x = 0; x < W; x++) {
      const wx = camPx + x,
        tx = ((wx % 64) + 64) % 64,
        y0 = ry[x];
      const mg = real((Math.floor(wx / 4) * 4 + 2) * MPP),
        gg = mg >= 0 ? gradeBucket(gradeAt(route, mg)) : 1,
        edge = ((wx % 4) + 4) % 4 === 3;
      // Colours are fixed for a column unless it straddles a biome boundary.
      const mixed = cgt[x] < 1,
        sh0 = gradeShades(ROAD_GRADE_PALETTES[cb[x]][gg]),
        sh1 = mixed ? gradeShades(ROAD_GRADE_PALETTES[cbo[x]][gg]) : sh0,
        road0 = this.biomeArt(cb[x]).road,
        road1 = mixed ? this.biomeArt(cbo[x]).road : road0;
      for (let y = Math.max(0, y0); y < H; y++) {
        const k = y - y0,
          turned = !mixed || fresh(x, k);
        let c;
        if (k >= 10) {
          const sh = turned ? sh0 : sh1,
            d = k - 10;
          c = d < 2 ? sh[1] : edge ? sh[3] : bay(x, y) < Math.min(0.6, d / 260) ? sh[2] : sh[0];
        } else {
          const r = turned ? road0 : road1;
          c = r.d[k * r.w + tx];
        }
        buf[y * W + x] = c;
      }
    }
    // Ground objects over the grade bars (nearer = lower = drawn later).
    const items = [];
    for (let k = Math.floor(camM / 4) - 4; k <= Math.floor((camM + W * MPP) / 4) + 2; k++) {
      const m = k * 4 + hash2(k, 22, this.seed) * 3,
        x = Math.round(m / MPP) - camPx,
        xc = Math.max(0, Math.min(W - 1, x));
      const spec = BIOMES[colB(x)] || {};
      if (hash2(k, 21, this.seed) > (spec.ground ?? 0.34)) continue;
      const ga = this.biomeArt(colB(x)),
        list = ga.back.filter(p => ga.ground.includes(p.name));
      if (!list.length) continue;
      const tot = list.reduce((s, p) => s + p.weight, 0),
        q = hash2(k, 23, this.seed) * tot;
      let acc = 0,
        pick = list[0];
      for (const p of list) {
        acc += p.weight;
        if (q < acc) {
          pick = p;
          break;
        }
      }
      const sp = pick.v[Math.floor(hash2(k, 24, this.seed) * pick.v.length)];
      if (!sp) continue;
      let low = ry[xc];
      if (spec.clear)
        for (let q = xc - (sp.w >> 1); q <= xc + (sp.w >> 1); q++)
          low = Math.max(low, ry[Math.max(0, Math.min(W - 1, q))] + 4);
      const y = low + rT[xc] + 4 + Math.floor(Math.pow(hash2(k, 25, this.seed), 1.4) * 70);
      items.push({ sp, x, y });
    }
    items.sort((p, q) => p.y - q.y);
    for (const it of items) this.blit(buf, it.sp, it.x - (it.sp.w >> 1), it.y - it.sp.h);
    // Roadside tufts and flowers every 7 m.
    for (let k = Math.floor(camM / 7) - 2; k <= Math.floor((camM + W * MPP) / 7) + 2; k++) {
      const x = Math.round((k * 7) / MPP) - camPx,
        xc = Math.max(0, Math.min(W - 1, x));
      const sp = this.pickProp(this.biomeArt(colB(x)).front, hash2(k, 6, this.seed), hash2(k, 8, this.seed));
      if (sp)
        this.blit(
          buf,
          sp,
          x - Math.round(sp.w / 2),
          ry[xc] + rT[xc] - sp.h + 2 + Math.floor(hash2(k, 7, 1) * 5)
        );
    }
    ctx.putImageData(this.image, 0, 0);
    // The rider pitches with the road under the wheels, eased so bumps do not jitter.
    const sp = this.sprites;
    const slopeAt = (x, half) => {
      const a = ry[Math.max(0, Math.min(W - 1, x - half))],
        b = ry[Math.max(0, Math.min(W - 1, x + half))];
      return Math.max(-0.5, Math.min(0.5, Math.atan2(b - a, 2 * half)));
    };
    this.riderAngle += (slopeAt(RX, 9) - this.riderAngle) * Math.min(1, f.dt * 8);
    sp.clearRect(0, 0, ROAD_SCREEN.width, H * S);
    // Party riders (f.mates: { gap, jersey, name, phase }): single file behind the rider, each
    // pitched to the road under its own wheels, with a name tag.
    (Array.isArray(f.mates) ? f.mates : []).forEach((m, i) => {
      const canvas =
        (this.mateCanvases ||= [])[i] ||
        (this.mateCanvases[i] = this.riderCanvas.ownerDocument.createElement('canvas'));
      canvas.width = 34;
      canvas.height = 32;
      drawCyclist(canvas, this.crank + (m.phase || 0), this.wheel, m.jersey, false, m.tire);
      const x = RX + Math.round(Number.isFinite(m.dx) ? m.dx : -(m.gap || 26 * (i + 1)));
      if (x < 10 || x > W - 10) {
        // Off screen: an arrow at that edge with the name and the gap.
        const right = x > W - 10;
        sp.save();
        sp.font = Math.round(11 * K) + "px 'Press Start 2P', 'VT323', monospace";
        sp.textAlign = right ? 'right' : 'left';
        sp.textBaseline = 'top';
        sp.lineWidth = 2 * K;
        sp.strokeStyle = '#0b1640';
        sp.fillStyle = m.color || '#fff';
        const label = right
            ? (m.name || '') + ' ' + Math.round(Math.abs(m.meters || 0)) + ' m >'
            : '< ' + (m.name || '') + ' ' + Math.round(Math.abs(m.meters || 0)) + ' m',
          lx = right ? (W - 4) * S : 4 * S,
          ly = (ry[right ? W - 20 : 20] - 40) * S - i * 14 * K;
        sp.strokeText(label, lx, ly);
        sp.fillText(label, lx, ly);
        sp.restore();
        return;
      }
      sp.save();
      sp.translate(x * S, (ry[x] + 7) * S);
      sp.rotate(slopeAt(x, 9));
      sp.fillStyle = 'rgba(0,0,0,.25)';
      sp.fillRect(-22 * K, -2 * K, 44 * K, 4 * K);
      sp.drawImage(canvas, -32 * K, -58 * K, 68 * K, 64 * K);
      sp.restore();
      if (m.name) {
        sp.save();
        sp.font = Math.round(11 * K) + "px 'Press Start 2P', 'VT323', monospace";
        sp.textAlign = 'center';
        sp.textBaseline = 'bottom';
        sp.lineWidth = 2 * K;
        sp.strokeStyle = '#0b1640';
        sp.fillStyle = m.color || '#fff';
        const ty = (ry[x] + 7) * S - 60 * K;
        sp.strokeText(m.name, x * S, ty);
        sp.fillText(m.name, x * S, ty);
        sp.restore();
      }
    });
    this.drawRider(f.jersey || ['#9f7355', '#543a27', '#f4d17d'], f.tire, f.headlight || 0);
    const rgy = (ry[RX] + 7) * S;
    sp.save();
    sp.translate(RX * S, rgy);
    sp.rotate(this.riderAngle);
    sp.fillStyle = 'rgba(0,0,0,.25)';
    sp.fillRect(-22 * K, -2 * K, 44 * K, 4 * K);
    sp.drawImage(this.riderCanvas, -32 * K, -58 * K, 68 * K, 64 * K);
    // Burning tires (f.tireFire, a frame of the effects' fireball): one on each wheel hub, at
    // the rider sprite's scale (2K per sprite pixel).
    const tf = f.tireFire;
    if (tf?.img)
      for (const [wx, wy] of [
        [7, 24],
        [25, 24]
      ])
        sp.drawImage(
          tf.img,
          tf.sx,
          0,
          tf.w,
          tf.h,
          -32 * K + (wx - tf.ox) * 2 * K,
          -58 * K + (wy - tf.oy) * 2 * K,
          tf.w * 2 * K,
          tf.h * 2 * K
        );
    sp.restore();
    this.lastRoadRow = ry[RX];
  }
}
