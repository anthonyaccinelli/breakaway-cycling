// The road's art, places and maths for the ride display: which pictures each biome uses, grade
// colours, climb categories and climb zoom (shared by the route profile, so the road and the
// profile agree), and the little cyclist of the battlefield. Presentation only. The road itself
// is drawn over the handlebars by road-fpv.js.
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
      cycle: { far: ['#ff4800', '#ff7f00', '#ffac1e', '#ffd06b'] }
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
  forest: ['#537532', '#618434', ...RACE_CLIMB],
  coast: ['#a0814d', '#d3ba83', ...RACE_CLIMB],
  mountain: ['#e0e0d5', '#eeeadc', ...RACE_CLIMB],
  desert: ['#c19f6b', '#bd773a', ...RACE_CLIMB],
  lair: ['#807060', '#968671', ...RACE_CLIMB]
};
// Colours that glow: day and night never darkens them (game.js glowRoad). Per art set.
export const GLOW_COLORS = Object.freeze({
  lair: ['#ff4800', '#ff7f00', '#ffac1e', '#ffd06b', '#fa1d00', '#eb7700', '#ffad23', '#876748']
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

// ---- The cyclist ----------------------------------------------------------------------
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
