/** First-person pixel road for Explore: the same route, biomes and road art as
 * the side view (spindlkin-road-renderer), seen over the handlebars.
 * Presentation only: no ride, trainer, TCX or encounter state is read back.
 * Ported from Spindlkin (anthonyaccinelli/pedalkin, src/spindlkin-road-fpv.ts); keep
 * the drawing code the same in both. Here the biomes and art come from road-view.js. */
//
// How it works: the land ahead is cut into slices every few metres. Each slice is projected
// to the screen and painted far to near, so crests hide what is behind them. Hills come from
// the real route elevation; bends come from the route seed, so a chapter always looks the same.
// Every pixel is drawn into one small canvas that CSS scales up.
import {
  MIX,
  mixAt,
  ROAD_MANIFEST,
  BIOMES,
  artSet,
  roadGradeColor,
  biomeAt,
  elevationAt,
  gradeAt
} from '/api/cycle-quest?asset=road-view.js';

// ---- Pedalborn's own places -----------------------------------------------------------------
// Only Pedalborn has these, so they stay above the drawing code it shares with Spindlkin.
// The dragon's lair (chapter 5): barren ash, black rock, embers. big: stands well off the road.
const OWN_DRESS = {
  lair: {
    grass: ['#81725f', '#706252', '#998870', '#5b4b3d'],
    road: ['#b8a88f', '#9f9079', '#d2c4a9', '#7c6e5e'],
    haze: '#ae7b5d',
    hor: { far: 196, mid: 211, near: 238 },
    density: 0.13,
    props: [
      ['spire', 0.34],
      ['vent', 0.08],
      ['skull', 0.2],
      ['ember', 0.16],
      ['mud', 0.05],
      ['rubble', 0.17]
    ]
  }
};
const lairArt = (metres, files, big = false) => ({
  files: files.map(f => 'lair/fpv/' + f + '.png'),
  metres,
  big
});
// The lair's road art (owner, Dec 30): its own road surface, like the shared sets' (FPV_ROAD).
const OWN_ROAD = { lair: { file: 'lair/fpv/road.png', edges: true } };
const OWN_TURF = { lair: 'lair/fpv/turf.png' };
const OWN_ART = {
  spire: lairArt(9.5, ['spire-a', 'spire-b', 'spire-c'], true),
  vent: lairArt(5.5, ['vent-a', 'vent-b'], true),
  skull: lairArt(0.62, ['skull-a', 'skull-b', 'skull-c']),
  ember: lairArt(1.7, ['ember-a', 'ember-b']),
  mud: lairArt(0.95, ['mud-a']),
  rubble: lairArt(0.6, ['rubble-a'])
};
// The glowing colours as they appear at every distance (faded toward the haze).
export function glowShades(biome, colours) {
  const to = rgb(dressOf(biome).haze);
  return colours.flatMap(c => HAZE_STEPS.map(t => mix(hex(c), to, t)));
}

export const FPV_SCREEN = Object.freeze({ width: 480, height: 180 }); // ×4 = the road's 1920 × 720
// A 4 × 4 ordered dither, centred on 0 (the headlight's soft edge in pixel steps).
const DITHER4 = [0, 0.5, 0.125, 0.625, 0.75, 0.25, 0.875, 0.375, 0.1875, 0.6875, 0.0625, 0.5625, 0.9375, 0.4375, 0.8125, 0.3125].map(v => v - 0.5);

// ---- Tuning ------------------------------------------------------------------------------
const CAMERA_HEIGHT = 1.75; // metres, a rider's eyes
const ROAD_HALF = 2.7; // metres
const STEP = 4; // metres per slice
const SLICES = 95;
const PRELOAD = [1500, 4000, 8000]; // metres ahead to look for the next biome's art
// How steep a grade LOOKS (a screen slope, not the real one): hugely exaggerated, levelling off
// so the steepest ramps still fit on screen. At CLIMB_AT % the road climbs about five sixths
// of the way from eye level to the top of the screen; at 8% it reaches it.
const CLIMB = 0.355;
const CLIMB_AT = 5;
const DROP = 0.3; // the same for descents, gentler so the road stays in view above the bars
const DROP_AT = 6;
const steep = g => (g > 0 ? CLIMB * Math.tanh(g / CLIMB_AT) : DROP * Math.tanh(g / DROP_AT));
// How much the view tilts with the slope: the land, then the backdrop.
const TILT_UP = 0.1;
const TILT_DOWN = 0.76;
const BACKDROP_DOWN = 0.35;
const SHOULDER = 0.86; // how far a climb's hillside falls away to each side (0 = a flat wall)
// The sea side has 30% more land than at first (owner, Dec 30): the water sat close enough to
// clip at the screen's edge and pop in.
const SEA_ROOM = 1.3;
const BEACH = 13 * SEA_ROOM; // metres from the road's centre to the water at sea level
const ROCK = [4, 22]; // real metres above the water where rock first shows, and where it is all cliff
const RIM = 3.6 * SEA_ROOM; // metres left of the road's centre where the coast's cliff begins
const HAZE = 5;

// ---- Singletrack (owner, Dec 27) ---------------------------------------------------------------
// Now and then the road narrows to a trail about four feet wide (the same road and edges, with a
// pale line down the middle: owner, Jan 1) and the forest closes in, on
// flats and climbs as well as descents. Looks only: distance, grade and the trainer don't change.
const TRAIL_HALF = 0.62; // metres
const TRAIL_SHOULDER = 0.36; // metres of the road's dark shoulder left out on the trail
const TRAIL_EVERY = 1000; // real metres: at most one stretch in each of these
const TRAIL_ODDS = 0.6; // how many of them have one (the first always does)
const TRAIL_LENGTH = [260, 560]; // real metres
const TRAIL_EASE = 60; // scenery metres to narrow, and to widen again
const TRAIL_TURN = 132; // scenery metres per turn: as often as the road bends, linked left and right
const TRAIL_WOODS = 0.65; // how many of the places beside the trail have something growing
const TRAIL_GAP = 1.38; // how far back the closest trees stand, more or less metres

// Ground colours per biome, taken from each art set's road, verge and soil textures.
// hor: which row of each backdrop layer sits on the horizon. props: [sprite, weight].
const DRESS = {
  coast: {
    grass: ['#d3ba83', '#c6ab73', '#e2cfa7', '#b0925b'],
    road: ['#9a7a48', '#89693a', '#b0925b', '#624a29'],
    haze: '#b8d9dd',
    hor: { far: 190, mid: 205, near: 190 },
    // face, shade, lit, crack, ledge: brown headland rock, like the Oregon coast (owner, Dec 30)
    cliff: ['#624a29', '#4b3a26', '#89693a', '#33291c', '#b0925b'],
    sand: ['#d3ba83', '#b0925b', '#e2cfa7', '#89693a', '#624a29'], // dry, shade, lit, wet, shell
    density: 0.5,
    inland: ['pine', 0.05], // now and then one of Pine Forest's trees, never on the ocean side (owner, Jan 1)
    trees: 2.5, // times as many trees as the mix alone gives (owner, Dec 30: the Oregon coast)
    props: [
      ['cpine', 0.3],
      ['beachgrass', 0.42],
      ['drift', 0.08],
      ['flowers', 0.2]
    ]
  },
  forest: {
    grass: ['#618434', '#557732', '#7e9a4a', '#47693e'],
    road: ['#7e5c36', '#62472a', '#8f6e43', '#7b6345'],
    haze: '#90a27d',
    hor: { far: 205, mid: 226, near: 268 },
    density: 1,
    props: [
      ['pine', 0.7],
      ['bush', 0.14],
      ['rock', 0.05],
      ['flowers', 0.11]
    ]
  },
  desert: {
    grass: ['#bd773a', '#b36d30', '#c19f6b', '#985e2b'],
    road: ['#c19f6b', '#ae8855', '#e2c99a', '#6a4f2f'],
    haze: '#c4a676',
    hor: { far: 176, mid: 214, near: 214 },
    density: 0.6,
    props: [
      ['juniper', 0.22],
      ['sage', 0.48],
      ['rock', 0.08],
      ['rabbitbrush', 0.22]
    ]
  },
  mountain: {
    grass: ['#eeeadc', '#e3e3d8', '#f8f4e7', '#d5d7ce'],
    road: ['#9a9a8f', '#84847b', '#bbc2bd', '#6e716a'],
    haze: '#d5d7ce',
    hor: { far: 194, mid: 200, near: 200 },
    density: 0.85,
    props: [
      ['fir', 0.4],
      ['snowfir', 0.34],
      ['boulder', 0.16],
      ['tuft', 0.1]
    ]
  },
  ...OWN_DRESS
};

// A biome still waiting for its own art borrows the dress of the set it draws (redrock: desert).
const dressOf = biome => DRESS[biome] || DRESS[artSet(biome)] || DRESS.forest;

// ---- The rider's three positions -----------------------------------------------------------
// The rider eases between these as the grade changes. Flat is the drawing as it is.
//   size, drop: the bike, larger when the rider leans over it, smaller when the rider is behind it.
//     Arms go with the bike; elbow and shoulder then add [outward, down] in sprite pixels.
//   eye: metres the rider's eyes move.
const STEM_FOOT = 26; // rows from the pivot to the bottom of the drawn stem
const POSES = {
  up: { size: 0.1, drop: 7, elbow: [5, 5], shoulder: [2, 4], eye: 0.1 }, // leaning in over the bars
  down: { size: -0.21, drop: -11, elbow: [27, 5], shoulder: [40, 0], eye: -0.55 } // low, well behind the stem, elbows bent
};
const POSE_UP = [1.2, 5]; // the grade where leaning in starts, and where it is complete
const POSE_DOWN = [1.2, 5]; // the same for descents
// Joints on the 600 x 200 drawing template, left side. Everything right of
// and below `hold` is solid; the arm bends beyond it.
const JOINTS = {
  hoods: {
    hand: [
      [206, 100],
      [196, 120],
      [222, 128],
      [230, 104]
    ],
    elbow: [
      [104, 70],
      [88, 80]
    ],
    shoulder: [
      [78, -8],
      [50, -80]
    ],
    hold: [206, 98]
  }
};
const LEAN = 0.38; // radians, about 22 degrees: the most the bike leans in a bend
const OUTSIDE_IN = 0.45; // how far the outside shoulder comes in with a full lean (0.4 = turns exactly with the bike)
const LEAN_SPEED = 13; // metres a second for that full lean
const ROCK_BIKE = 0.13; // radians the bike rocks to each side on the steepest climbs

// ---- Small helpers -------------------------------------------------------------------------
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const pack = (r, g, b) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
const hex = h => pack(...rgb(h));
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const mod = (v, n) => ((v % n) + n) % n;
function mix(c, to, t) {
  const m = (a, b) => Math.round(a + (b - a) * t);
  return pack(m(c & 255, to[0]), m((c >> 8) & 255, to[1]), m((c >> 16) & 255, to[2]));
}
function hash(x, y, s) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul((s | 0) + 1, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
const NOISE = new Uint8Array(65536).map((_, i) => hash(i & 255, i >> 8, 5) * 256);
const noise = (a, b) => NOISE[(a & 255) | ((b & 255) << 8)];
// Smoothly varying 1-D noise, 0 to 1.
const drift = (x, row) => {
  const i = Math.floor(x),
    f = x - i,
    t = f * f * (3 - 2 * f);
  return (noise(i, row) * (1 - t) + noise(i + 1, row) * t) / 255;
};
// Smoothly varying 2-D noise, 0 to 255: soft-edged patches.
const soft2 = (x, y) => {
  const i = Math.floor(x),
    j = Math.floor(y),
    a = smooth(x - i),
    b = smooth(y - j);
  return (
    (noise(i, j) * (1 - a) + noise(i + 1, j) * a) * (1 - b) + (noise(i, j + 1) * (1 - a) + noise(i + 1, j + 1) * a) * b
  );
};
const BIG = /pine|fir|juniper/;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
const FOAM = [hex('#ebe7d8'), hex('#58a6b5')];
const HAZE_STEPS = [0, 0.14, 0.3, 0.46, 0.6];

const dune = g => (g.dune ||= [g[1], g[3], g[0], g[3], g[2]]); // grassy banks, in the cliff's order of tones

// ---- Roadside sprites ------------------------------------------------------------------------
// Close-up versions of the side-view props in the same colours (the side-view ones are 15 px
// wide, too small to fill a first-person view). Drawn once. To use hand-drawn art instead, put
// a PNG at road/<art set>/fpv/<name>.png and list it in FPV_ART below: it replaces these.
// Each piece loads with its own art set. metres: its height, or one for each file.
export const FPV_ART = {
  ...OWN_ART,
  // Pine Forest's trees are the owner's tree pack (Jan 1): five heights, each in two greens, and
  // the only trees there, beside the road and the trail. The coast has a few too.
  pine: {
    also: ['coast'],
    files: ['green', 'dark'].flatMap(c => [1, 2, 3, 4, 5].map(n => `forest/fpv/pine-${c}-${n}.png`)),
    metres: [24, 20.4, 13.6, 9.4, 7, 24, 20.4, 13.6, 9.4, 7]
  }
};
// The road's own art (owner, Dec 30): a PNG repeating down the road, at the PNG's own pixels a
// metre across. edges: true when it spans the road and both its edges (ROAD_HALF + ROAD_EDGE
// each side) and so replaces the game's grade-coloured edges; otherwise it spans the road
// alone (ROAD_HALF * 2) and the edges stay the game's. A set without one keeps the drawn road.
const ROAD_EDGE = 0.42; // metres
const FADE_IN = 0.35,
  FADE_OUT = 1.1; // metres either side of the road's edge where the ground takes over, stone by stone
export const FPV_ROAD = {
  ...OWN_ROAD,
  forest: { file: 'forest/fpv/road.png', edges: true },
  // the forest road recoloured for each (owner, Dec 30)
  coast: { file: 'coast/fpv/road.png', edges: true },
  desert: { file: 'desert/fpv/road.png', edges: true },
  mountain: { file: 'mountain/fpv/road.png', edges: true }
};
// The ground beside the road, from the owner's grass pack (Jan 1; scripts/ground-tiles.py): three
// tiles side by side, with the same blades in three colours. A set without one keeps its plain ground.
const TURF = {
  forest: 'forest/fpv/turf.png',
  desert: 'desert/fpv/turf.png',
  coast: 'coast/fpv/turf.png',
  mountain: 'mountain/fpv/turf.png',
  ...OWN_TURF
};
const TURF_PPM = 16; // the tiles' pixels to a metre
const TURF_TOP = 5; // the smallest copy: one pixel
function turfTiles(p) {
  return [0, 1, 2].map(i => {
    const w = p.h,
      d = new Uint32Array(w * w);
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) d[y * w + x] = p.d[y * p.w + i * w + x];
    return roadLevels({ w, h: w, d }, false).levels;
  });
}
// The tiles faded toward the haze for each distance, worked out once: [haze step][tile][copy].
function hazeTurf(tiles, fog) {
  return HAZE_STEPS.map((t, lv) =>
    lv ? tiles.map(levels => levels.map(L => ({ ...L, d: L.d.map(c => mix(c, fog, t)) }))) : tiles
  );
}
// Where the patches lie, over 64 × 160 m that repeat without a join: how much each spot leans to the
// second tile (even places) and the third (odd).
let patches = null;
function turfPatches() {
  const out = new Uint8Array(256 * 256 * 2);
  const wave = (x, y, cells, s) => {
    const at = cells / 256,
      i = Math.floor(x * at),
      j = Math.floor(y * at),
      a = smooth(x * at - i),
      b = smooth(y * at - j),
      n = (p, q) => noise((p % cells) + s, (q % cells) + s * 3);
    return (n(i, j) * (1 - a) + n(i + 1, j) * a) * (1 - b) + (n(i, j + 1) * (1 - a) + n(i + 1, j + 1) * a) * b;
  };
  for (let y = 0; y < 256; y++)
    for (let x = 0; x < 256; x++) {
      const o = (y * 256 + x) * 2;
      out[o] = wave(x, y, 16, 11) * 0.7 + wave(x, y, 64, 50) * 0.3;
      out[o + 1] = wave(x, y, 20, 90) * 0.65 + wave(x, y, 70, 7) * 0.35;
    }
  return out;
}
// Mostly the first tile, broad patches of the second, a few of the third, their edges broken up
// blade by blade (owner's mix B).
function turfTexel(turf, u, r, lv) {
  const fit = r.mpp * TURF_PPM,
    k = fit > 1 ? Math.min(TURF_TOP, Math.floor(Math.log2(fit))) : 0,
    per = TURF_PPM / 2 ** k,
    x = Math.floor(u * per),
    y = Math.floor(r.v * per),
    d = (noise(x + 5, y + 9) - 128) * 0.22,
    o = (((Math.floor(r.v * 1.6) & 255) << 8) | (Math.floor(u * 4) & 255)) * 2,
    L = turf[lv][patches[o + 1] + d > 165 ? 2 : patches[o] + d > 128 ? 1 : 0][k];
  return L.d[(y & (L.h - 1)) * L.w + (x & (L.w - 1))]; // the copies are powers of two
}
// A pixel of the road's art at u metres across, on row r: the smaller copy that best fits a
// screen pixel there, then the haze. Across, u lands in its strip first (left edge, road, right
// edge), so far off the grass stays exactly the edge's width and never spreads onto the road.
function roadTexel(surf, u, r, lv, fog) {
  // The copy is chosen by how wide a screen pixel is across the road, not by how squashed the
  // road is along it, so the art's texture runs all the way to the horizon (owner, Dec 31).
  const fit = r.mpp * surf.ppm,
    k = Math.min(surf.levels.length - 1, fit > 1 ? Math.floor(Math.log2(fit)) : 0),
    L = surf.levels[k],
    m = clamp(u + surf.half, 0, surf.half * 2 - 1e-6);
  let z = 0,
    at = m;
  while (z < surf.metres.length - 1 && at >= surf.metres[z]) at -= surf.metres[z++];
  const zw = L.zones[z],
    tx = L.from[z] + clamp(Math.floor((at / surf.metres[z]) * zw), 0, zw - 1),
    ty = mod(Math.floor((r.v * surf.ppm) / 2 ** k), L.h),
    c = L.d[ty * L.w + tx];
  return lv ? mix(c, fog, HAZE_STEPS[lv]) : c;
}
// The art, then smaller copies (each pixel the average of the art it covers), for the road
// farther off. Each strip (edge, road, edge) shrinks on its own, never below a pixel wide.
function roadLevels(p, edges) {
  const half = ROAD_HALF + (edges ? ROAD_EDGE : 0),
    ppm = p.w / (half * 2),
    edgePx = edges ? Math.round(ROAD_EDGE * ppm) : 0,
    zones = edges ? [edgePx, p.w - 2 * edgePx, edgePx] : [p.w],
    metres = edges ? [ROAD_EDGE, ROAD_HALF * 2, ROAD_EDGE] : [ROAD_HALF * 2],
    starts = zones.map((_, i) => zones.slice(0, i).reduce((a, b) => a + b, 0)),
    levels = [];
  for (let k = 0; ; k++) {
    const zw = zones.map(w => Math.max(1, w >> k)),
      w = zw.reduce((a, b) => a + b, 0),
      h = Math.max(1, p.h >> k),
      d = new Uint32Array(w * h),
      from = zw.map((_, i) => zw.slice(0, i).reduce((a, b) => a + b, 0));
    for (let z = 0; z < zones.length; z++)
      for (let x = 0; x < zw[z]; x++) {
        const sx0 = starts[z] + Math.floor((x * zones[z]) / zw[z]),
          sx1 = starts[z] + Math.max(Math.floor(((x + 1) * zones[z]) / zw[z]), Math.floor((x * zones[z]) / zw[z]) + 1);
        for (let y = 0; y < h; y++) {
          const sy0 = Math.floor((y * p.h) / h),
            sy1 = Math.max(Math.floor(((y + 1) * p.h) / h), sy0 + 1);
          let r = 0,
            g = 0,
            b = 0,
            n = 0;
          for (let yy = sy0; yy < sy1; yy++)
            for (let xx = sx0; xx < sx1; xx++) {
              const c = p.d[yy * p.w + xx];
              r += c & 255;
              g += (c >>> 8) & 255;
              b += (c >>> 16) & 255;
              n++;
            }
          d[y * w + from[z] + x] = pack(Math.round(r / n), Math.round(g / n), Math.round(b / n));
        }
      }
    levels.push({ w, h, d, zones: zw, from });
    if (zw.every((v, i) => v === 1 || zones[i] >> (k + 1) < 1) || h === 1) break;
  }
  return { levels, half, edges: !!edges, ppm, metres };
}

function sheet(w, h) {
  const d = new Uint32Array(w * h);
  return { w, h, d, set: (x, y, c) => x >= 0 && y >= 0 && x < w && y < h && (d[(y | 0) * w + (x | 0)] = c) };
}
// A conifer: layered boughs with drooping tips, lit from the left.
function conifer(seed, w, h, [mid, dark, light, trunk, trunkLit], snow, bare) {
  const s = sheet(w, h),
    c = [mid, dark, light, trunk, trunkLit].map(hex),
    white = hex('#eeeadc'),
    shade = hex('#d5d7ce');
  const cx = (w - 1) / 2,
    trunkTop = bare ? 4 : h - 14;
  for (let y = trunkTop; y < h; y++) {
    const r = bare ? 0.6 + (y / h) * 2 : 2;
    for (let x = Math.ceil(cx - r); x <= cx + r; x++) s.set(x, y, x < cx ? c[4] : c[3]);
  }
  const tiers = Math.round(h / 9),
    bottom = h - 7;
  for (let t = tiers - 1; t >= 0; t--) {
    const top = (t / tiers) * bottom * 0.94,
      tall = bottom / tiers + 7;
    const reach = (0.14 + 0.86 * ((t + 1) / tiers)) * (w / 2 - 1) * (0.86 + hash(t, 1, seed) * 0.14);
    if (bare) {
      for (const side of [-1, 1]) {
        if (hash(t, side + 3, seed) < 0.25) continue;
        const len = reach * (0.5 + hash(t, side + 5, seed) * 0.4);
        for (let i = 0; i < len; i++)
          s.set(
            Math.round(cx + side * i),
            Math.round(top + 6 + i * 0.35 + (i > len * 0.6 ? -2 : 0)),
            side < 0 ? c[4] : c[3]
          );
      }
      continue;
    }
    for (let j = 0; j < tall; j++) {
      const f = j / tall,
        half = reach * Math.pow(f, 0.85);
      for (let x = Math.ceil(cx - half); x <= cx + half; x++) {
        const u = (x - cx) / Math.max(1, reach),
          y = Math.round(top + j + Math.abs(u) * 3);
        const n = hash(x, y, seed + t);
        // ragged hem: the lowest rows of a bough break into tips
        if (f > 0.72 && ((x + t * 2) % 4 < 2 ? f > 0.9 : n > 1.45 - f)) continue;
        let col = u < -0.12 ? c[0] : c[1];
        if (u < 0.25 && n < 0.32 - u * 0.35 && f > 0.25) col = u < 0 ? c[2] : c[0];
        if (f > 0.78) col = c[1];
        if (f < 0.2 && t) col = c[1];
        if (snow && f > 0.18 && f < 0.62 && n < (u < 0.1 ? 0.85 : 0.45)) col = u < 0.15 ? white : shade;
        s.set(x, y, col);
      }
    }
  }
  return s;
}
// A leafy or rocky lump: a few overlapping domes, lit from the upper left.
function lump(seed, w, h, cols, { rough = 0.2, domes = 3, trunk = null, flat = false } = {}) {
  const s = sheet(w, h),
    c = cols.map(hex),
    base = trunk ? h - 5 : h;
  if (trunk) for (let y = h - 8; y < h; y++) for (let x = -1; x <= 1; x++) s.set((w >> 1) + x, y, hex(trunk));
  const D = Array.from({ length: domes }, (_, i) => {
    const r = (w / 2) * (domes === 1 ? 1 : 0.55 + hash(i, 2, seed) * 0.2);
    return [
      w / 2 + (domes === 1 ? 0 : ((i / (domes - 1)) * 2 - 1) * (w / 2 - r)),
      r,
      base * (0.68 + hash(i, 3, seed) * 0.32)
    ];
  });
  for (const [dx, r, tall] of D)
    for (let y = 0; y < tall; y++)
      for (let x = Math.ceil(dx - r); x < dx + r; x++) {
        const u = (x - dx) / r,
          v = y / tall,
          n = hash(x, y, seed);
        if (u * u + v * v > 1 - n * rough * 0.5) continue;
        const lit = flat
          ? Math.round((v * 0.9 - u * 0.55) * 4) / 4
          : v * 0.9 - u * 0.55 + (n - 0.5) * rough * 2;
        s.set(x, base - 1 - y, lit > 0.72 ? c[2] : lit > 0.18 ? c[0] : c[1]);
      }
  return s;
}
function blades(seed, w, h, cols, tips) {
  const s = sheet(w, h),
    c = cols.map(hex),
    n = Math.round(w * 0.9);
  for (let i = 0; i < n; i++) {
    const x0 = (w * (i + 0.5)) / n,
      lean = ((x0 - w / 2) / w) * 1.3 + (hash(i, 1, seed) - 0.5) * 0.5;
    const tall = h * (0.5 + hash(i, 2, seed) * 0.5) * (1 - Math.abs(x0 / w - 0.5) * 0.7);
    for (let y = 0; y < tall; y++)
      s.set(x0 + lean * y * (y / tall) * 0.8, h - 1 - y, c[y > tall * 0.65 ? 1 : 0]);
    if (tips && hash(i, 4, seed) < 0.5) {
      const tx = x0 + lean * tall * 0.8,
        col = hex(tips[i % tips.length]);
      for (const [a, b] of [
        [0, 0],
        [1, 0],
        [0, -1],
        [1, -1]
      ])
        s.set(tx + a, h - tall + b, col);
    }
  }
  return s;
}
// A layered red butte, close enough to ride past.
function butte(seed, w, h) {
  const s = sheet(w, h),
    c = ['#ab5b3b', '#703a28', '#c19f6b', '#83452e'].map(hex);
  for (let y = 0; y < h; y++) {
    const f = y / h,
      step = Math.floor(f * 5) / 5,
      half = (w / 2) * (0.5 + step * 0.34 + (f > 0.8 ? (f - 0.8) * 0.8 : 0)) - hash(y >> 2, 1, seed) * 2;
    for (let x = Math.ceil(w / 2 - half); x < w / 2 + half; x++) {
      const u = (x - w / 2) / half,
        crack = hash(x >> 1, y >> 4, seed) < 0.14;
      let col = u < -0.55 ? c[2] : u < 0.25 ? c[0] : c[3];
      if (crack || (u > 0.6 && (x + y) % 2)) col = c[1];
      if (y % 9 === 0) col = u < 0.25 ? c[3] : c[1];
      if (y < 2) col = c[2];
      s.set(x, y, col);
    }
  }
  return s;
}
function fronds(seed, w, h) {
  const s = sheet(w, h),
    c = ['#47693e', '#3f5032', '#7e9a4a'].map(hex);
  for (let i = 0; i < 9; i++) {
    const lean = (i - 4) / 4,
      len = w * (0.36 + hash(i, 1, seed) * 0.12),
      top = h * (0.95 - Math.abs(lean) * 0.35);
    for (let k = 0; k < len; k++) {
      const t = k / len,
        x = w / 2 + lean * k,
        y = h - 1 - top * Math.sin(Math.PI * (0.05 + t * (0.42 + Math.abs(lean) * 0.35))),
        leaf = 2.6 * (1 - t);
      for (let j = -leaf; j <= leaf; j++)
        if ((k + (j | 0)) % 2 === 0 || Math.abs(j) < 1)
          s.set(x, y + j, j < 0 ? c[2] : Math.abs(j) < 1 ? c[0] : c[1]);
    }
  }
  return s;
}
const G = {
  cpine: ['#3a4a28', '#242e1e', '#5d6939', '#3b3123', '#6d5131'],
  fir: ['#33412f', '#192218', '#d5d7ce', '#192218', '#33412f']
};
const trees = (pal, sizes, snow, bare) =>
  sizes.map(([w, h, m], i) => [conifer(i * 7 + 3, w, h, pal, snow, bare), m]);
// name → [sprite, height in metres] for each variant
const SPRITES = {
  cpine: () =>
    trees(G.cpine, [
      [47, 84, 7],
      [45, 104, 9.5]
    ]),
  fir: () =>
    trees(G.fir, [
      [41, 88, 8],
      [43, 110, 11]
    ]),
  snowfir: () =>
    trees(
      G.fir,
      [
        [43, 92, 8.5],
        [45, 112, 11]
      ],
      true
    ),
  deadfir: () =>
    trees(
      ['#000000', '#000000', '#000000', '#2c2a36', '#4a4656'],
      [
        [45, 92, 8],
        [41, 108, 10]
      ],
      false,
      true
    ),
  // The trail's own art. A PNG listed in FPV_ART replaces each of these.
  fern: () => [
    [fronds(4, 40, 22), 0.85],
    [fronds(9, 32, 19), 0.7]
  ],
  bush: () => [[lump(2, 30, 19, ['#47693e', '#3f5032', '#6e7a44'], { rough: 0.5 }), 1.5]],
  juniper: () => [
    [lump(4, 34, 42, ['#575932', '#454626', '#827c41'], { rough: 0.6, trunk: '#594328' }), 3.4],
    [lump(9, 28, 30, ['#575932', '#454626', '#827c41'], { rough: 0.6, trunk: '#594328' }), 2.4]
  ],
  sage: () => [[lump(5, 26, 14, ['#827c41', '#575932', '#a9a471'], { rough: 0.8 }), 0.9]],
  rabbitbrush: () => [[lump(6, 24, 15, ['#a9a471', '#765b25', '#cdc38a'], { rough: 0.9 }), 0.9]],
  rock: () => [[lump(7, 24, 15, ['#7b6345', '#634a2d', '#ac946c'], { domes: 2, flat: true, rough: 0.1 }), 1]],
  redrock: () => [
    [lump(8, 34, 24, ['#ab5b3b', '#703a28', '#c19f6b'], { domes: 2, flat: true, rough: 0.12 }), 1.8]
  ],
  boulder: () => [
    [lump(3, 36, 24, ['#9a9a8f', '#6e716a', '#d5d7ce'], { domes: 2, flat: true, rough: 0.12 }), 1.9],
    [lump(12, 22, 16, ['#9a9a8f', '#6e716a', '#d5d7ce'], { domes: 2, flat: true, rough: 0.12 }), 1.1]
  ],
  crag: () => [
    [lump(5, 30, 26, ['#7a746a', '#3c3b2d', '#a29a8b'], { domes: 2, flat: true, rough: 0.12 }), 1.7],
    [lump(14, 40, 22, ['#7a746a', '#3c3b2d', '#a29a8b'], { domes: 3, flat: true, rough: 0.12 }), 1.2],
    [lump(21, 22, 34, ['#7a746a', '#3c3b2d', '#a29a8b'], { domes: 2, flat: true, rough: 0.1 }), 2.6]
  ],
  mesa: () => [
    [butte(2, 120, 84), 17],
    [butte(6, 70, 96), 19]
  ],
  drift: () => [[lump(11, 36, 7, ['#89693a', '#624a29', '#d3ba83'], { domes: 3 }), 0.5]],
  beachgrass: () => [
    [blades(1, 26, 18, ['#89693a', '#b0925b']), 0.95],
    [blades(6, 18, 14, ['#89693a', '#b0925b']), 0.7]
  ],
  tuft: () => [[blades(3, 20, 12, ['#33412f', '#9a9a8f']), 0.6]],
  flowers: () => [[blades(2, 24, 12, ['#4b5a30', '#5d6939'], ['#e5dcc3', '#edd591', '#c1a18b']), 0.6]],
  marker: () => {
    const s = sheet(10, 22),
      edge = hex('#6e4a2c'),
      face = hex('#f4e3b5'),
      red = hex('#b8423a');
    for (let y = 0; y < 22; y++)
      for (let x = 2; x < 8; x++)
        if (y > 0 || (x > 2 && x < 7)) s.set(x, y, x === 7 ? edge : y > 3 && y < 8 ? red : face);
    return [[s, 1.15]];
  }
};

// ---- Handlebars -------------------------------------------------------------------------------

// The colours the arms are drawn in (rider-fpv-art), swapped for the rider's own by wear().
const DRAWN = {
  cloth: ['#bf977c', '#9f7355', '#6b4e39', '#543a27'], // edge light, lit side, base, folds
  skin: ['#eac468'],
  skinShade: ['#977f43'],
  gloves: ['#604431', '#3c2e24'] // light, dark
};
const smooth = t => ((t = clamp(t, 0, 1)), t * t * (3 - 2 * t));
// The worn middle of the trail: the same road surface, shaded, so it dips and keeps its texture
// (owner, Jan 1). It fades out from the middle and with distance.
const LINE_DARK = 0.3,
  LINE_IN = 0.06,
  LINE_OUT = 0.5; // metres from the middle: full shade, then none
export class FirstPersonRoad {
  // target: one canvas. assetUrl(path) turns 'road/coast/sky.png' into a URL the browser loads.
  constructor(target, assetUrl, size = FPV_SCREEN) {
    this.canvas = target;
    this.doc = target.ownerDocument;
    this.assetUrl = assetUrl;
    this.ctx = target.getContext('2d', { willReadFrequently: true }); // the lamplight reads it back
    this.art = {};
    this.loading = {};
    this.seed = 1;
    this.time = this.crank = this.pan = this.lean = this.slope = this.yaw = this.pose = this.poseSpeed = 0;
    this.lastV = null;
    this.lastBackdrop = { from: 'forest', to: 'forest', t: 0 };
    this.cockpit = true;
    this.scale = 1;
    this.start = 0;
    this.barsDown = false; // true: the stem always meets the bottom of the picture (Pedalborn)
    this.still = false; // true: no bob or sway (reduced motion)
    this.sprites = {};
    this.surface = {};
    this.turf = {};
    this.hazed = new Map();
    this.resize(size);
  }
  // view: the rows the picture is composed for. Any extra rows below it show more of the ground.
  resize({ width, height, view = height }) {
    this.view = view;
    this.W = this.canvas.width = width;
    this.H = this.canvas.height = height;
    this.image = this.ctx.createImageData(width, height);
    this.buf = new Uint32Array(this.image.data.buffer);
    this.alt = new Uint32Array(width * height);
    this.F = Math.max(width * 0.6, view * 1.2); // focal length in pixels
    this.eye = Math.round(view * 0.46); // horizon row on flat ground
  }
  setSeed(seed) {
    this.seed = Number.isFinite(seed) ? seed | 0 : 1;
  }
  pix(path) {
    return new Promise((ok, no) => {
      const im = new Image();
      im.onload = () => {
        const c = this.doc.createElement('canvas');
        c.width = im.width;
        c.height = im.height;
        const g = c.getContext('2d');
        g.drawImage(im, 0, 0);
        ok({
          w: im.width,
          h: im.height,
          d: new Uint32Array(g.getImageData(0, 0, im.width, im.height).data.buffer)
        });
      };
      im.onerror = () => no(Error('missing road art ' + path));
      im.src = this.assetUrl(path);
    });
  }
  // Loads one art set's backdrop the first time it is needed.
  load(biome) {
    const set = artSet(biome);
    return (this.loading[set] ||= (async () => {
      const M = ROAD_MANIFEST,
        L = M.layers;
      const one = k => this.pix(set + '/' + L[k].file).catch(() => null);
      const [sky, far, mid, near, ...clouds] = await Promise.all([
        one('sky'),
        one('far'),
        one('mid'),
        one('near'),
        ...M.biomes[set].clouds.map(f => this.pix(set + '/' + f))
      ]);
      for (const [name, a] of Object.entries(FPV_ART))
        if (!this.sprites[name] && (a.files[0].startsWith(set + '/') || a.also?.includes(set))) {
          this.sprites[name] = (await Promise.all(a.files.map(f => this.pix(f)))).map((s, i) => [s, a.metres[i] ?? a.metres]);
        }
      if (TURF[set] && !this.turf[set]) {
        const p = await this.pix(TURF[set]).catch(() => null);
        if (p) this.turf[set] = { tiles: turfTiles(p) };
        patches ||= turfPatches();
      }
      if (FPV_ROAD[set] && !this.surface[set]) {
        const p = await this.pix(FPV_ROAD[set].file).catch(() => null);
        if (p) this.surface[set] = roadLevels(p, FPV_ROAD[set].edges);
      }
      const cycle = (M.biomes[set].cycle?.far || []).map(hex);
      this.art[set] = { sky, far, mid, near, clouds, cycle };
    })().catch(error => {
      setTimeout(() => delete this.loading[set], 3000); // try again shortly
      throw error;
    }));
  }
  dress(b) {
    const d = dressOf(b);
    if (!d.ramp) {
      const to = rgb(d.haze);
      d.ramp = HAZE_STEPS.map(t => ({
        grass: d.grass.map(c => mix(hex(c), to, t)),
        road: d.road.map(c => mix(hex(c), to, t)),
        cliff: (d.cliff || []).map(c => mix(hex(c), to, t)),
        sand: (d.sand || []).map(c => mix(hex(c), to, t))
      }));
    }
    return d;
  }
  // Metres the route stands above the sea. The sea is at 0 ft, the route's lowest point
  // (owner, Dec 30), so the road runs along the water only where the route is at sea level and
  // the surf never climbs with it.
  above(route, m) {
    if (this.seaSamples !== route.samples || this.seaTimeline !== route.biomeTimeline) {
      this.seaSamples = route.samples;
      this.seaTimeline = route.biomeTimeline;
      // A ride on the world map knows where the sea is; any other takes its own lowest point.
      let low = route.seaLevel ?? route.biomeTimeline?.seaLevel ?? Infinity;
      if (low === Infinity) for (const e of route.samples) if (e < low) low = e;
      this.rise = route.samples.map(e => Math.max(0, e - low));
    }
    return elevationAt({ samples: this.rise, totalMeters: route.totalMeters }, m);
  }
  // Where the road is a trail: 0 on the road, 1 on the trail, easing between. v is a scenery
  // position; the stretches belong to real places on the route, so they never move.
  trail(v) {
    const at = v / this.scale + this.start,
      i = Math.floor(at / TRAIL_EVERY);
    if (at < 0 || (i && hash(i, 61, this.seed) > TRAIL_ODDS)) return 0;
    const long = TRAIL_LENGTH[0] + hash(i, 62, this.seed) * (TRAIL_LENGTH[1] - TRAIL_LENGTH[0]);
    const from = i * TRAIL_EVERY + 120 + hash(i, 63, this.seed) * (TRAIL_EVERY - 240 - long),
      ease = TRAIL_EASE / this.scale;
    return smooth((at - from) / ease) * smooth((from + long - at) / ease);
  }
  half(trail) {
    return ROAD_HALF + (TRAIL_HALF - ROAD_HALF) * trail;
  }
  // The trail's turns: always one or the other, so they link up.
  flow(v) {
    const i = Math.floor(v / TRAIL_TURN),
      s = Math.sin(Math.PI * (v / TRAIL_TURN - i));
    const way = (i & 1 ? 1 : -1) * (hash(i >> 3, 23, this.seed) < 0.5 ? -1 : 1);
    return ((way * 2.3 * (0.7 + hash(i, 21, this.seed) * 0.6)) / TRAIL_TURN) * s * s;
  }
  // The biome's ground tiles, in its haze of the moment.
  turfAt(biome) {
    const T = this.turf[artSet(biome)],
      haze = this.dress(biome).haze;
    if (!T) return null;
    if (T.haze !== haze) Object.assign(T, { haze, hazed: hazeTurf(T.tiles, rgb(haze)) });
    return T.hazed;
  }
  // Sideways bend of the road at a scenery position: gentle sweepers with straights between,
  // and tighter switchbacks where the road is steep.
  bend(V, steep) {
    const trail = this.trail(V);
    if (trail === 1) return this.flow(V);
    const road = this.roadBend(V, steep);
    return trail ? road * (1 - trail) + this.flow(V) * trail : road;
  }
  roadBend(V, steep) {
    let k = 0;
    for (const [len, salt, amp] of [
      [150, 1, 0.0135],
      [260, 2, 0.0095]
    ]) {
      const i = Math.floor(V / len),
        r = hash(i, salt, this.seed);
      if (r < 0.28) continue;
      const t = V / len - i,
        s = Math.sin(Math.PI * t);
      k += (hash(i, salt + 4, this.seed) < 0.5 ? -1 : 1) * amp * (0.35 + r * 0.65) * s * s;
    }
    return k * (1 + clamp((steep - 4) / 5, 0, 0.9));
  }
  // Copies of a sprite faded toward the biome's haze.
  haze(sprite, level, biome) {
    if (!level) return sprite.d;
    let m = this.hazed.get(sprite);
    if (!m) this.hazed.set(sprite, (m = {}));
    const key = biome + level;
    if (!m[key]) {
      const to = rgb(dressOf(biome).haze),
        seen = new Map();
      m[key] = sprite.d.map(c => {
        if (c >>> 24 < 128) return 0;
        if (!seen.has(c)) seen.set(c, mix(c, to, HAZE_STEPS[level]));
        return seen.get(c);
      });
    }
    return m[key];
  }
  backdrop(buf, biome, horizon) {
    const { W, H } = this,
      a = this.art[artSet(biome)],
      hor = this.dress(biome).hor,
      hide = BIOMES[biome]?.hide || [];
    const skyTop = Math.round(146 - this.eye + (this.eye - horizon) * 0.5),
      pan = Math.round(this.pan * this.F);
    for (let y = 0; y < H; y++) {
      const row = clamp(y + skyTop, 0, a.sky.h - 1) * a.sky.w;
      for (let x = 0; x < W; x++) buf[y * W + x] = a.sky.d[row + mod(x + pan + 190, a.sky.w)];
    }
    for (let i = 0; i < 7; i++) {
      const c = a.clouds[i % a.clouds.length],
        span = 900;
      const cx = mod(i * 137 + hash(i, 9, 1) * 90 - pan - this.time * 2.5, span) - 60,
        cy = Math.round(horizon * (0.1 + hash(i, 3, 2) * 0.5));
      this.stamp(buf, c.d, c.w, c.h, Math.round(cx), cy);
    }
    const shift = Math.floor(this.time * 5),
      cyc = a.cycle;
    for (const k of ['far', 'mid', 'near']) {
      const s = a[k];
      if (!s || hide.includes(k)) continue;
      const dy = hor[k] - horizon;
      for (let y = Math.max(0, -dy); y < H; y++) {
        const row = Math.min(s.h - 1, y + dy) * s.w;
        for (let x = 0, sx = mod(pan, s.w); x < W; x++, sx = sx + 1 === s.w ? 0 : sx + 1) {
          let c = s.d[row + sx];
          if (c >>> 24 < 128) continue;
          if (k === 'far' && cyc.length) {
            const i = cyc.indexOf(c);
            if (i >= 0) c = cyc[(i + shift) % cyc.length];
          }
          buf[y * W + x] = c;
        }
      }
    }
  }
  // Between two places: the new one's hills rise from behind the horizon while the old ones sink.
  between(buf, { from, to, w }, horizon) {
    const { W, H } = this,
      A = this.art[artSet(from)],
      B = this.art[artSet(to)],
      ha = this.dress(from).hor,
      hb = this.dress(to).hor;
    const skyTop = Math.round(146 - this.eye + (this.eye - horizon) * 0.5),
      pan = Math.round(this.pan * this.F),
      t = smooth(w);
    for (let y = 0; y < H; y++) {
      const ra = clamp(y + skyTop, 0, A.sky.h - 1) * A.sky.w;
      for (let x = 0; x < W; x++) {
        const o = mod(x + pan + 190, A.sky.w);
        buf[y * W + x] = mix(A.sky.d[ra + o], [B.sky.d[ra + o] & 255, (B.sky.d[ra + o] >> 8) & 255, (B.sky.d[ra + o] >> 16) & 255], t);
      }
    }
    for (let i = 0; i < 7; i++) {
      const art = hash(i, 4, 7) < t ? B : A,
        c = art.clouds[i % art.clouds.length];
      const cx = mod(i * 137 + hash(i, 9, 1) * 90 - pan - this.time * 2.5, 900) - 60;
      this.stamp(buf, c.d, c.w, c.h, Math.round(cx), Math.round(horizon * (0.1 + hash(i, 3, 2) * 0.5)));
    }
    const top = s => {
      if (s.top === undefined) {
        const i = s.d.findIndex(c => c >>> 24 >= 128);
        s.top = i < 0 ? s.h : Math.floor(i / s.w);
      }
      return s.top;
    };
    // While there is still sea beside the road it fills everything below the horizon; the other
    // place only shows above it.
    const sea = b => !!this.dress(b).cliff,
      wet = (sea(from) && MIX.land(w) < 1) || (sea(to) && MIX.land(1 - w) < 1),
      hidden = (b, k) => (BIOMES[b]?.hide || []).includes(k);
    const shift = Math.floor(this.time * 5);
    const draw = (s, hor, up, clip, cyc = []) => {
      if (!s || up <= 0) return;
      const dy = hor - horizon - Math.round((1 - up) * Math.max(0, hor - top(s)));
      for (let y = Math.max(0, -dy); y < clip; y++) {
        const row = Math.min(s.h - 1, y + dy) * s.w;
        for (let x = 0, sx = mod(pan, s.w); x < W; x++, sx = sx + 1 === s.w ? 0 : sx + 1) {
          let c = s.d[row + sx];
          if (c >>> 24 < 128) continue;
          if (cyc.length) {
            const i = cyc.indexOf(c);
            if (i >= 0) c = cyc[(i + shift) % cyc.length];
          }
          buf[y * W + x] = c;
        }
      }
    };
    for (const k of ['far', 'mid', 'near'])
      for (const [b, art, hor, up] of [
        [from, A, ha, 1 - MIX.sink(w)],
        [to, B, hb, MIX.rise(w)]
      ])
        if (!hidden(b, k))
          draw(art[k], hor[k], wet && sea(b) && k === 'far' ? 1 : up, wet && !sea(b) ? Math.min(H, horizon + 1) : H, k === 'far' ? art.cycle : []);
  }
  stamp(buf, d, w, h, x, y) {
    const { W, H } = this;
    for (let j = Math.max(0, -y); j < h && y + j < H; j++)
      for (let i = Math.max(0, -x); i < w && x + i < W; i++) {
        const c = d[j * w + i];
        if (c >>> 24 >= 128) buf[(y + j) * W + x + i] = c;
      }
  }
  // A roadside sprite, nearest-neighbour scaled, standing at (x, foot).
  // keep: { c, half, top }: screen columns within half of c, on rows from top down, stay the
  // road's (the road's own art: nothing goes past its grass edge, owner Dec 30).
  billboard(buf, s, d, x, foot, tall, keep = null) {
    const { W, H } = this,
      h = Math.round(tall),
      w = Math.max(1, Math.round((tall * s.w) / s.h));
    if (h < 2) return;
    const x0 = Math.round(x - w / 2),
      y0 = Math.round(foot) - h,
      fx = s.w / w,
      fy = s.h / h;
    for (let y = Math.max(0, y0); y < Math.min(H, y0 + h); y++) {
      const row = (((y - y0) * fy) | 0) * s.w,
        o = y * W;
      const guard = keep && y >= keep.top;
      for (let i = Math.max(0, -x0); i < w && x0 + i < W; i++) {
        const c = d[row + ((i * fx) | 0)];
        if (c >>> 24 >= 128 && !(guard && Math.abs(x0 + i - keep.c) < keep.half)) buf[o + x0 + i] = c;
      }
    }
  }
  // f: { route, riderMeters, dt, cadenceRpm, speedMps, speedScale, effort }: the same call as
  // RoadRenderer.render. speedScale stretches the scenery so riding feels quicker; hills keep
  // their slope and the rider's place on the route stays exact.
  render(f) {
    const { W, H, F, buf } = this,
      route = f.route,
      total = Math.max(1, route.totalMeters);
    const scale = Math.max(1, Number(f.speedScale) || 1),
      m = clamp(f.riderMeters, 0, total),
      V = m * scale,
      dt = f.dt;
    this.scale = scale;
    this.start = Number(f.startMeters) || 0; // where this piece of the route begins on the whole route
    this.time += dt;
    this.crank += (Math.max(0, f.cadenceRpm) / 60) * Math.PI * 2 * dt;
    const reach = (SLICES * STEP) / scale,
      here = biomeAt(route, m),
      ahead = biomeAt(route, Math.min(total, m + reach)),
      now = mixAt(route, Math.min(total, m + reach * 0.5));
    this.load(now.from).catch(() => {});
    this.load(now.to).catch(() => {});
    // The next biome's art loads miles before it comes into view.
    for (const far of [0, reach, ...PRELOAD]) this.load(biomeAt(route, Math.min(total, m + far))).catch(() => {});
    if (![here, ahead, now.from, now.to].every(b => this.art[artSet(b)])) {
      // Still loading: hold the last picture. Only the very first one starts from a plain screen.
      if (this.drawn) return true;
      this.ctx.fillStyle = '#0b1a44';
      this.ctx.fillRect(0, 0, W, H);
      return false;
    }
    this.drawn = true;
    const gradeNow = gradeAt(route, m),
      coast = b => !!this.dress(b).cliff;
    // The look of the slope at a scenery position; a beach is drawn level.
    const tilt = v => {
      const at = clamp(v / scale, 0, total),
        g = gradeAt(route, at);
      return steep(g) * (g < 0 && coast(biomeAt(route, at)) ? clamp(this.above(route, at) / 3, 0, 1) : 1);
    };
    // How far the sea has drawn off at a slice (0 = at the road's edge, 1 = out of sight).
    const seaside = q => {
      const off = coast(q.from) ? (q.from === q.to ? 0 : MIX.land(q.w)) : coast(q.to) ? MIX.land(1 - q.w) : 1;
      return { blend: q, off, sea: off < 1 };
    };
    const slope = tilt(V);
    const jump = this.lastV === null || Math.abs(V - this.lastV) > 60,
      ease = r => (jump ? 1 : Math.min(1, dt * r));
    this.slope += (slope - this.slope) * ease(3);
    const onTrail = this.trail(V);
    const bendNow = this.bend(V, Math.abs(gradeNow));
    if (!jump) this.pan += bendNow * (V - this.lastV);
    this.lastV = V;
    // How far the bike leans into the bend: more with a tighter bend, and much more with speed.
    this.lean +=
      (LEAN * Math.tanh(bendNow * 70) * Math.min(1, (f.speedMps / LEAN_SPEED) ** 1.4) - this.lean) *
      ease(2.2 + onTrail * 4.5);
    // The slices ahead: distance, centre line and height, each projected to the screen.
    const P = [];
    let heading = 0,
      x = 0,
      y = 0,
      last = 0,
      low = 0;
    const bob = this.still ? 0 : Math.sin(this.crank * 2) * 0.012 * Math.min(1, f.cadenceRpm / 60);
    const ramp = (g, [a, b]) => {
      const t = clamp((g - a) / (b - a), 0, 1);
      return t * t * (3 - 2 * t);
    };
    const want = ramp(gradeNow, POSE_UP) - ramp(-gradeNow, POSE_DOWN);
    if (jump) {
      this.pose = want;
      this.poseSpeed = 0;
    }
    // A soft spring: the rider settles into each position with a little give.
    for (let left = Math.min(dt, 0.25); left > 0; left -= 0.02) {
      const h = Math.min(left, 0.02);
      this.poseSpeed += ((want - this.pose) * 7 - this.poseSpeed * 4.2) * h;
      this.pose += this.poseSpeed * h;
    }
    const leanIn = Math.max(0, this.pose),
      tuck = Math.max(0, -this.pose);
    const camY = CAMERA_HEIGHT + bob + leanIn * POSES.up.eye + tuck * POSES.down.eye,
      up = this.slope > 0;
    const level = this.eye + this.slope * (up ? TILT_UP : TILT_DOWN) * F; // eye level for the land
    const horizon = this.eye + this.slope * (up ? TILT_UP : BACKDROP_DOWN) * F; // and for the backdrop
    this.horizonNow = horizon;
    // Thin slices close up, where each one fills many rows, and full ones further out.
    for (let v = V + 1.2, grid = Math.floor(V + 1.5) + 1; v - V < SLICES * STEP; v = grid) {
      const z = v - V;
      if (P.length) grid += z > 44 && grid % 4 === 0 ? 4 : z > 14 && grid % 2 === 0 ? 2 : 1;
      const g = gradeAt(route, clamp(v / scale, 0, total));
      heading += this.bend((v + V + last) / 2, Math.abs(g)) * (z - last);
      x += Math.sin(clamp(heading, -1.2, 1.2)) * (z - last);
      y += tilt(V + (z + last) / 2) * (z - last);
      low = Math.min(low, y);
      last = z;
      P.push({
        v,
        z,
        x,
        y,
        g,
        e: BEACH,
        brink: 0,
        k: 0,
        ...seaside(mixAt(route, clamp(v / scale, 0, total)))
      });
    }
    // Riders look into the bend: turn the view part-way toward the road 25 m ahead.
    const look = P.find(p => p.z > 25 - onTrail * 14) || P.at(-1);
    this.yaw += ((look.x / look.z) * (0.75 + onTrail * 0.1) - this.yaw) * ease(4 + onTrail * 3);
    this.seaRow = horizon + 2;
    // How high the road stands over the water here, as drawn (climbs are exaggerated), and
    // never so low that land ahead would dip under it.
    const high = Math.max(Math.min(45, (this.above(route, m) * (coast(now.from) || coast(now.to) ? 1 : 0)) * 5.4), -low);
    this.deep = high + CAMERA_HEIGHT + 0.7;
    for (const p of P) {
      p.sx = W / 2 + F * (p.x / p.z - this.yaw);
      p.sy = level + (F * (camY - p.y)) / p.z;
      // Hillsides fall away from the road on a climb, so it stands up as a hill, not a wall.
      p.fall = Math.max(0, p.y / p.z) * F * SHOULDER;
      p.flat = (9 * F) / p.z;
      p.trail = this.trail(p.v);
      p.half = this.half(p.trail);
      // Banked on the outside of each turn, higher the tighter it is.
      const turn = p.trail ? this.bend(p.v, 0) : 0;
      p.out = turn > 0 ? -1 : 1;
      p.berm = p.trail * clamp(Math.abs(turn) * 13, 0, 1.05);
      p.px = F / p.z; // pixels a metre
      const j = Math.floor(p.v / 3),
        w = p.v / 3 - j; // the brink is craggy
      // Beach at the bottom, turning to cliff as the road climbs away from the water.
      p.up = Math.max(0, high + p.y);
      p.k = p.sea
        ? clamp((this.above(route, clamp(p.v / scale, 0, total)) - ROCK[0]) / (ROCK[1] - ROCK[0]), 0, 1)
        : 0;
      const draw = p.sea ? p.off * p.off * p.off * 900 + p.off * 40 : 0; // metres of new land
      p.bank = clamp(p.up / 9, 0, 1); // low banks above the beach are grassy dunes
      p.e = p.sea ? BEACH + (drift(p.v / 14, 41) - 0.5) * 5 * (1 - p.k) + (this.shore(p.v) - BEACH) * p.k + draw : 0;
      p.drop = Math.min(14 + p.fall * 1.12, (p.up * F) / p.z);
      p.brink =
        RIM +
        0.5 +
        p.k +
        Math.max(0, p.e - 19) * (0.75 + 0.2 * p.off) * Math.max(p.k, p.off) +
        (hash(j, 6, 9) * (1 - w) + hash(j + 1, 6, 9) * w) * (0.6 + 1.3 * p.k);
    }
    const pan = this.pan;
    this.pan += this.yaw;
    if (now.from === now.to) this.backdrop(buf, here, Math.round(horizon));
    else this.between(buf, now, Math.round(horizon));
    // Past a crest in the woods there is more shaded forest, not the backdrop's bright meadow.
    if (onTrail && here === 'forest')
      for (let y = Math.max(0, Math.round(horizon) - 6), U = this.dress(here).ramp[2].grass; y < H; y++)
        for (let q = 0; q < W; q++)
          if (BAYER[(y & 3) * 4 + (q & 3)] < onTrail)
            buf[y * W + q] = U[noise((q + Math.round(this.pan * F)) >> 2, y >> 1) < 120 ? 3 : 0];
    this.pan = pan;
    this.lastBackdrop = { from: now.from, to: now.to, t: now.w };
    for (let i = P.length - 2; i >= 0; i--) {
      const a = P[i],
        b = P[i + 1],
        q = a.blend,
        shoreline = coast(q.from) ? q.from : q.to;
      if (a.sea) this.wall(buf, a, b, shoreline, horizon);
      this.ground(buf, a, b, q, V, shoreline);
      this.roadside(buf, a, b, q, scale, total);
    }
    // The whole view tips a little with the bike on the trail.
    const roll = this.still ? 0 : Math.tan(this.lean * 0.3) * onTrail;
    if (Math.abs(roll) > 0.003) {
      this.alt.set(buf);
      for (let q = 0; q < W; q++) {
        const d = Math.round((q - W / 2) * roll);
        if (d) for (let y = 0; y < H; y++) buf[y * W + q] = this.alt[clamp(y + d, 0, H - 1) * W + q];
      }
    }
    this.ctx.putImageData(this.image, 0, 0);
    if (this.cockpit) this.bars(f, gradeNow);
    this.litTrail(f.headlight || 0);
    return true;
  }
  // The headlight on the trail (owner, Dec 30): a lit copy of the trail ahead, drawn on its own
  // canvas (setLit) above the night's light, so it is the ground that shines and never the
  // rider's arms, gloves or bars: every pixel they cover after bars() is left out. The beam
  // narrows with distance and fades at its far end and its edges.
  setLit(canvas) {
    this.lit = canvas || null;
    this.litG = canvas ? canvas.getContext('2d') : null;
  }
  litTrail(on) {
    const c = this.lit;
    if (!c) return;
    const { W, H } = this;
    if (c.width !== W || c.height !== H) {
      c.width = W;
      c.height = H;
    }
    const g = this.litG;
    if (!(on > 0.05) || !this.cockpit) {
      if (this.litOn) g.clearRect(0, 0, W, H);
      this.litOn = false;
      return;
    }
    this.litOn = true;
    g.clearRect(0, 0, W, H);
    const far = Math.max(0, Math.round((this.horizonNow ?? this.eye) + 10)),
      near = Math.min(H - 1, Math.round(this.barsDown ? H : this.view + 6)),
      cx = W / 2 - this.lean * 45,
      reach = Math.round(W * 0.24),
      x0 = Math.max(0, Math.floor(cx - reach)),
      x1 = Math.min(W, Math.ceil(cx + reach));
    if (near <= far || x1 <= x0) return;
    const bw = x1 - x0,
      bh = near - far + 1;
    const drawn = new Uint32Array(this.ctx.getImageData(x0, far, bw, bh).data.buffer),
      out = g.createImageData(bw, bh),
      o = new Uint32Array(out.data.buffer),
      buf = this.buf;
    for (let j = 0; j < bh; j++) {
      const y = far + j,
        t = j / (bh - 1), // 0 far, 1 at the bars
        along = Math.min(1, t / 0.35) * (1 - 0.25 * t),
        half = W * (0.05 + 0.17 * t);
      for (let i = 0; i < bw; i++) {
        const x = x0 + i,
          k = y * W + x,
          world = buf[k];
        if (drawn[j * bw + i] !== world) continue; // the bars, arms or gloves are in front here
        const u = Math.abs(x + 0.5 - cx) / half;
        if (u >= 1) continue;
        const dither = DITHER4[(y & 3) * 4 + (x & 3)],
          a = Math.round(along * (1 - u * u) * 4 * on + dither) / 4;
        if (a <= 0) continue;
        // A warm copy of the ground: brighter, a little yellow.
        const r = world & 255,
          gg = (world >>> 8) & 255,
          b = (world >>> 16) & 255,
          lr = Math.min(255, r * 1.25 + 18),
          lg = Math.min(255, gg * 1.15 + 12),
          lb = Math.min(255, b * 0.85 + 4);
        o[j * bw + i] = (Math.round(Math.min(1, a) * 235) << 24) | (lb << 16) | (lg << 8) | lr;
      }
    }
    g.putImageData(out, x0, far);
  }
  // Where the cliff meets the water, metres left of the road: coves and jutting headlands.
  shore(v) {
    const len = 110,
      i = Math.floor(v / len),
      t = v / len - i,
      ease = q => q * q * (3 - 2 * q);
    const out = 18 + hash(i, 1, this.seed + 71) * 34,
      at = 0.05 + hash(i, 2, this.seed + 71) * 0.3;
    const f = ease(clamp((t - at) / 0.11, 0, 1)) * (1 - ease(clamp((t - at - 0.17) / 0.16, 0, 1)));
    const j = Math.floor(v / 5),
      w = v / 5 - j;
    return (17 + out * f + (hash(j, 3, 9) * (1 - w) + hash(j + 1, 3, 9) * w) * 3) * SEA_ROOM;
  }
  // Rows the ground sits lower at screen column offset d from the road's centre. On the coast
  // the sea side drops away as a cliff; it is sloped just enough for the rider to see down it.
  shoulder(p, d) {
    if (d < 0 && p.sea) {
      // a nearly level shelf of rock, then the drop; headlands carry their shelf out with them
      const m = p.flat / 9,
        shelf = -d - m * RIM,
        past = -d - m * p.brink;
      return shelf > 0
        ? shelf * 0.07 +
            (past > 0
              ? past * 0.1 * p.k + p.drop * (1 - Math.exp(-past / (this.W * (0.07 + 0.07 * (1 - p.k)))))
              : 0)
        : 0;
    }
    const past = (d < 0 ? -d : d) - p.flat,
      fall = past > 0 && p.fall ? p.fall * (1 - Math.exp(-past / (this.W * 0.27))) : 0;
    const u = p.trail ? Math.abs(d) / p.px - p.half : 0; // metres off the trail
    if (u <= 0) return fall;
    const side = d < 0 ? -1 : 1;
    const bank =
      side === p.out ? p.berm * (u < 1.3 ? smooth(u / 1.3) : 1 - 0.55 * smooth((u - 1.3) / 2.2)) : 0;
    // The trail is worn into the ground, which humps up a little on both sides.
    const hump = 0.14 * smooth(u / 0.5) + 0.5 * smooth((u - 1.5) / 5) * drift(p.v / 7 + side * 40, 91);
    return fall - (bank + p.trail * hump) * p.px;
  }
  // One slice of land: every column between its far and near edge, every pixel by its real
  // place on the ground, so gravel, ruts and grass stream past in true perspective.
  ground(buf, a, b, q0, V, shoreline) {
    const { W, H, F } = this;
    if (a.sy <= b.sy && !a.fall && !b.fall && !a.sea && !a.trail) return; // faces away: hidden behind the crest
    const turned = q0.from === q0.to ? 0 : MIX.ground(q0.w) * 256,
      biome = turned > 128 ? q0.to : q0.from,
      old = [this.dress(q0.from), this.surface[artSet(q0.from)], rgb(this.dress(q0.from).haze), this.turfAt(q0.from)],
      young = [this.dress(q0.to), this.surface[artSet(q0.to)], rgb(this.dress(q0.to).haze), this.turfAt(q0.to)],
      shoreR = this.dress(shoreline).ramp,
      sea = a.sea,
      iz0 = 1 / a.z,
      iz1 = 1 / b.z;
    const paint = hex(roadGradeColor(biome, a.g)),
      hazeNow = rgb(this.dress(biome).haze);
    const strips = HAZE_STEPS.map(t =>
      [paint, mix(paint, [255, 255, 255], 0.28), mix(paint, [40, 32, 30], 0.16)].map(c =>
        t ? mix(c, hazeNow, t * 0.6) : c
      )
    );
    // Everything that depends only on distance, worked out once per step through the slice.
    const N = clamp(Math.ceil(a.sy - b.sy) + 1, 2, 90),
      rows = this.rows || (this.rows = []);
    for (let k = 0; k < N; k++) {
      const t = (k + 0.5) / N,
        z = 1 / (iz0 + (iz1 - iz0) * t),
        v = V + z,
        R = (rows[k] ||= {});
      const mpp = z / F,
        dv = (z * mpp) / CAMERA_HEIGHT;
      // Stones grow with distance so far gravel never shimmers. Sizes double in steps, and each
      // stone makes the switch at its own distance (fu, fv), so no line shows across the road.
      const lu = Math.max(-3.06, Math.log2(mpp * 1.2)),
        lv = Math.max(-2.6, Math.log2(dv * 1.05)),
        bu = Math.floor(lu),
        bv = Math.floor(lv);
      const cv = 2 ** (bv + 1);
      R.v = v;
      R.trail = a.trail + (b.trail - a.trail) * t;
      R.half = a.half + (b.half - a.half) * t;
      R.icu = 2 ** -bu;
      R.icv = 2 ** -bv;
      R.fu = (lu - bu) * 256;
      R.fv = (lv - bv) * 256;
      R.cx = a.sx + (b.sx - a.sx) * t;
      R.mpp = mpp;
      R.iv = Math.floor(v / cv);
      R.soft = clamp(1.25 - z / 130, 0, 1);
      R.far = clamp((z - 45) / 300, 0, 0.999) * (HAZE - 1);
      R.wob = (drift(v / Math.max(1.6, cv * 2), 3) - 0.5) * 0.5;
      if (sea) {
        const g = Math.max(1.1, cv); // gullies run down the face, so they are cells along the road
        R.edge = a.e + (b.e - a.e) * t + (noise(Math.floor(v / Math.max(0.8, cv)), 9) / 255) * 1.8;
        R.gully = noise(Math.floor(v / (g * 2)), 11) * 0.6 + noise(Math.floor(v / g), 12) * 0.4;
        R.rim =
          RIM + Math.max(0, R.edge - 22) * 0.22 + (noise(Math.floor(v / Math.max(0.5, cv)), 13) / 255) * 0.9;
        R.k = a.k + (b.k - a.k) * t;
        R.dune = 9.6 - (a.bank + (b.bank - a.bank) * t) * 5.2;
        const calm = 1 - R.k,
          tide = Math.sin(this.time * 0.9 + v * 0.05);
        R.edge += tide * 0.9 * calm;
        R.wet = 2.4 - tide * 0.9; // sand stays dark where the last wave reached
        const roll = (this.time * 0.16 + drift(v / 22, 43) * 1.5) % 1; // breakers rolling in
        R.wave = calm > 0.4 ? 7 * (1 - roll) + 0.6 : -9;
        R.crest = Math.max(0.35, mpp * 1.2) * (0.5 + roll);
        R.ledge = Math.max(2.6, mpp * 5);
        R.surf = Math.max(0.9, mpp * 1.4) * (1.1 + 0.7 * Math.sin(this.time * 1.5 + v * 0.18));
      }
    }
    for (let q = 0; q < W; q++) {
      const top = b.sy + this.shoulder(b, q - b.sx),
        foot = a.sy + this.shoulder(a, q - a.sx);
      if (foot <= top) continue;
      const y0 = Math.max(0, Math.ceil(top)),
        y1 = Math.min(H, Math.ceil(foot)),
        per = N / (foot - top);
      for (let y = y0; y < y1; y++) {
        const r = rows[clamp(((foot - y) * per) | 0, 0, N - 1)],
          u = (q - r.cx) * r.mpp,
          au = u < 0 ? -u : u;
        if (sea && u < -r.edge) {
          if (y > this.seaRow && Math.abs(-u - r.edge - r.wave) < r.crest) {
            if (noise(Math.floor(r.v * 0.7), 77) > 50)
              buf[y * W + q] = FOAM[(q + y) & 1 && -u - r.edge > r.wave ? 1 : 0];
            continue;
          }
          // surf at the foot of the cliff, then open water (the backdrop)
          const out = -u - r.edge;
          if (y > this.seaRow && out < r.surf * 2.2)
            buf[y * W + q] = out < r.surf ? FOAM[0] : (q + y) & 1 ? FOAM[1] : buf[y * W + q];
          continue;
        }
        // On the trail the same road narrows from its middle (owner, Jan 1): w is where this pixel
        // falls on the full-width road, so the shoulders and grass edges come in at their own size.
        // On a berm's side the road carries on up the face.
        const bank = a.berm > 0.15 && (u < 0 ? -1 : 1) === a.out ? a.berm * 1.75 * smooth((a.berm - 0.15) * 4) : 0,
          at = au + Math.max(0, ROAD_HALF - r.half - bank),
          // the dark shoulder slims with the road, or nothing else would fit beside the line
          aw = at < ROAD_HALF ? at - Math.min((ROAD_HALF - at) * 3, TRAIL_SHOULDER) * r.trail : at,
          // (its two halves meet in the middle, along a ragged join so no seam shows)
          w = (r.trail > 0 && au < 0.12 ? u + (noise(Math.floor(r.v * 16), 77) - 128) * 0.0009 : u) < 0 ? -aw : aw;
        const lv = (r.far | 0) + (r.far % 1 > BAYER[(y & 3) * 4 + (q & 3)] ? 1 : 0),
          // Patches of the new ground turn up in the old, then run together.
          side = turned <= 0 ? old : turned >= 256 ? young :
            (aw < ROAD_HALF + 0.42
              ? soft2(u * 0.35, r.v * 0.045) * 0.3 + noise(Math.floor(u * r.icu), Math.floor(r.v * r.icv)) * 0.7 // stone by stone
              : soft2(u * 0.16, r.v * 0.07) * 0.72 + noise(Math.floor(u * r.icu), Math.floor(r.v * r.icv)) * 0.28) < turned ? young : old,
          R = side[0].ramp[lv],
          C = shoreR[lv],
          surf = side[1],
          fog = side[2],
          turf = side[3],
          soft = r.soft;
        // Each column of stones is shifted along the road by its own amount, so they never line up.
        const bigU = Math.floor(u * r.icu * 0.5),
          bigV = Math.floor(r.v * r.icv * 0.5 + noise(bigU, 201) / 256),
          turn = noise(bigU * 5 + 17, bigV * 3 + 7);
        const iu = turn < r.fu ? bigU : Math.floor(u * r.icu),
          iv = turn < r.fv ? bigV : Math.floor(r.v * r.icv + noise(iu, 202) / 256);
        const n = noise(iu, iv),
          rag = (n - 128) * 0.0009;
        let c;
        const deep = sea ? -u - r.rim : -1; // metres out past the cliff's lip
        if (deep > 0 && noise(iu >> 1, (iv >> 1) + 90) >= r.k * 330 - 40) {
          // sand, darker where the waves have just been, with the odd shell
          const foot = r.edge + u;
          if (foot > r.dune + rag * 12) c = R.grass[n < 70 ? 3 : n > 185 ? 2 : n & 1];
          else c = foot < r.wet + rag * 4 ? C.sand[3] : C.sand[n < 60 ? 1 : n > 205 ? 2 : 0];
          if (foot > r.dune + rag * 12);
          else if (deep < 0.35) c = R.grass[n < 128 ? 3 : 2];
          else if (n < 5) c = C.sand[4];
        } else if (deep > 0) {
          // stone stepping down in ledges: each has a sunlit top, then a shadowed face
          const d = deep / r.ledge + r.gully / 150,
            step = d - Math.floor(d),
            m = noise(Math.floor(d) * 7, r.iv >> 1);
          const tone = r.gully * 0.6 + m * 0.35 + n * 0.15 - deep * 1.2 + 14,
            foot = r.edge + u;
          if (deep < 0.5 + r.mpp)
            c = R.grass[3]; // grass hanging over the lip
          else if (foot < 1.6 + r.mpp && y > this.seaRow)
            c = C.cliff[n < 120 ? 1 : 3]; // wet boulders
          else if (step < 0.2 && m > 50) c = C.cliff[4];
          else if (step > 0.78 && m > 40) c = C.cliff[3];
          else c = C.cliff[tone > 150 ? 2 : tone > 98 ? 0 : tone > 52 ? 1 : 3];
        } else if (surf && aw > ROAD_HALF - FADE_IN && aw < ROAD_HALF + FADE_OUT) {
          // Stone by stone from the road's own dark shoulder to the ground: the chance of ground grows
          // outward, in clumps, so it reads as dirt thrown over the edge rather than a line. Every biome's (owner, Jan 1).
          const out = (aw - ROAD_HALF + FADE_IN) / (FADE_IN + FADE_OUT),
            clump = soft2(u * 1.1 + 40, r.v * 0.35) * 0.45 + n * 0.55;
          if (clump < out * out * (3 - 2 * out) * 256)
            c = turf ? turfTexel(turf, u, r, lv) : R.grass[out < 0.72 ? 3 : n < 90 ? 3 : n > 225 ? 2 : n & 1];
          else c = roadTexel(surf, Math.sign(w) * Math.min(aw, ROAD_HALF - 0.12 - (n / 255) * 0.3), r, lv, fog);
        } else if (aw < ROAD_HALF + r.wob + rag) {
          // No ruts (owner, Dec 30: they read as tire tracks) and no centre line (owner, Dec 30,
          // later): plain road, with the edges in the colour of the grade.
          if (surf) c = roadTexel(surf, w, r, lv, fog);
          else {
            c = R.road[0];
            if (n < 22 * soft) c = R.road[3];
            else if (n > 255 - 44 * soft) c = R.road[2];
            else if (n < 62 * soft) c = R.road[1];
          }
        } else if (!surf?.edges && aw < ROAD_HALF + 0.42 + r.wob * 0.6 + rag)
          c = strips[lv][n > 190 ? 1 : n < 40 ? 2 : 0]; // the art's own edges replace these
        else if (turf) c = turfTexel(turf, u, r, lv);
        else {
          const patch = noise(
            Math.floor(u * 0.4),
            Math.floor(r.v * 0.3 + noise(Math.floor(u * 0.4), 203) / 256) + 60
          );
          c = R.grass[patch * 0.6 + n * 0.4 < 128 ? 0 : 1]; // soft patches, not bands
          if (n < 34 * soft) c = R.grass[3];
          else if (n > 255 - 46 * soft) c = R.grass[2];
          if (aw < ROAD_HALF + 0.75 && n < 130) c = R.grass[3];
        }
        if (r.trail > 0 && au < LINE_OUT && deep <= 0) {
          // In a few steps of shade, the steps broken up on the road art's own pixels.
          const cell = 2 ** Math.max(0, Math.floor(Math.log2(r.mpp * 32))) / 32,
            worn = smooth((LINE_OUT - au) / (LINE_OUT - LINE_IN)) * r.trail,
            step = Math.floor(worn * 4 + noise(Math.floor(u / cell) + 7, Math.floor(r.v / cell / 2)) / 256) / 4;
          if (step > 0) c = mix(c, [0, 0, 0], Math.min(1, step) * LINE_DARK * (1 - HAZE_STEPS[lv] * 0.8));
        }
        buf[y * W + q] = c;
      }
    }
  }
  // Where the cliff's foot is still above the water (on climbs), a sheer wall carries it the
  // rest of the way down to the surf, so no land ever hangs in the sky.
  wall(buf, a, b, biome, horizon) {
    const { W, H, F } = this,
      xa = -(a.e * F) / a.z,
      xb = -(b.e * F) / b.z;
    const ya = a.sy + this.shoulder(a, xa),
      yb = b.sy + this.shoulder(b, xb),
      x0 = a.sx + xa,
      x1 = b.sx + xb;
    const left = Math.min(x0, x1),
      right = Math.max(x0, x1),
      mpp = a.z / F,
      dress = this.dress(biome);
    const water = Math.round(horizon + (F * this.deep) / a.z),
      far = clamp((a.z - 45) / 300, 0, 0.999) * (HAZE - 1);
    for (let q = Math.max(0, Math.floor(left)); q < Math.min(W, right + 1); q++) {
      const t = clamp((q - x0) / (x1 - x0 || 1), 0, 1),
        top = Math.floor(ya + (yb - ya) * t) - 1;
      if (top >= water) continue;
      const s = a.v + (b.v - a.v) * t,
        flute = noise(Math.floor(s / Math.max(0.7, mpp * 2)), 11);
      for (let y = Math.max(0, top); y < Math.min(H, water); y++) {
        const lv = (far | 0) + (far % 1 > BAYER[(y & 3) * 4 + (q & 3)] ? 1 : 0),
          n = noise(Math.floor(s), (y - water) >> 2),
          R =
            noise(Math.floor(s * 0.6), ((y - water) >> 3) + 120) < Math.max(a.k, a.up / 12) * 330 - 40
              ? dress.ramp[lv].cliff
              : (water - y) * mpp < 1.6 + flute / 130
                ? dress.ramp[lv].sand
                : dune(dress.ramp[lv].grass);
        const tone = flute * 0.7 + n * 0.3;
        buf[y * W + q] = R[tone > 165 ? 2 : tone > 95 ? 0 : tone > 40 ? 1 : 3];
      }
      const wash = 1 + Math.round((1 + Math.sin(this.time * 1.5 + s * 0.2)) * 0.8);
      for (let y = water; y < Math.min(H, water + wash); y++) buf[y * W + q] = FOAM[0];
    }
  }
  // Trees, rocks and grass rooted in this slice, and a post every half mile.
  roadside(buf, a, b, q0, scale, total) {
    const { F, W, H } = this,
      k = Math.floor(a.v / STEP + 1e-6),
      turned = q0.from === q0.to ? 0 : MIX.trees(q0.w),
      kind = salt => (hash(k, 12, this.seed + salt) < turned ? q0.to : q0.from), // what grows in this spot
      biome = kind(1),
      dress = this.dress(biome),
      list = [];
    if (a.z < 1.5) return;
    const half = 804.672 * scale;
    if (a.v > 1 && Math.floor(a.v / half) !== Math.floor(b.v / half))
      list.push(['marker', a.half + 1.1, 0.5, 0]);
    const trail = a.trail,
      ends = a.v / scale >= total;
    if (trail && !ends) this.woods(a, b, k, list, dress, biome);
    if (!ends && trail < 1)
      for (const side of [-1, 1])
        for (let j = 0; j < 2; j++) {
          const s = this.seed + side * 31 + j * 57,
            biome = kind(s),
            dress = this.dress(biome);
          if (hash(k, 1, s) > dress.density || hash(k, 8, s) < trail) continue;
          let pick = hash(k, 2, s),
            name = null;
          for (const [n, w] of dress.props)
            if ((pick -= w) <= 0) {
              name = n;
              break;
            }
          if (!name || (BIOMES[biome]?.skipProps || []).includes(name)) continue;
          const big = BIG.test(name) || !!FPV_ART[name]?.big,
            huge = name === 'mesa',
            r = hash(k, 3, s);
          let u = ROAD_HALF + (huge ? 22 + r * 40 : big ? 2.6 + r * r * 26 : 1 + r * r * 14);
          if (!dress.cliff && a.sea && side < 0 && u > a.brink - 1) continue;
          if (dress.cliff && side < 0) {
            // crags along the brink, grass on the lip, the odd pine holding on
            const high = a.k > 0.45;
            if (big && !high) continue; // open beach
            if (big && r > 0.2) name = 'crag';
            else if (name === 'drift' && a.up > 2) continue; // driftwood only lies on the beach
            u =
              name === 'drift'
                ? 5 + r * 4.5
                : name === 'crag'
                  ? a.brink - 1.2 + r * 2
                  : big
                    ? RIM + 1.2 + r * 6
                    : ROAD_HALF + 0.6 + r * 0.6;
          }
          const at = (k + hash(k, 5, s)) * STEP; // its exact spot along the road
          if (at < a.v || at >= b.v) continue;
          list.push([name, side * u, hash(k, 4, s), (at - a.v) / (b.v - a.v), biome]);
        }
    // More trees where the setting asks for them (the coast): extra chances that only grow trees,
    // as many again as the mix's own share times (trees - 1).
    if (!ends && trail < 1)
      for (const side of [-1, 1]) {
        const biome = kind(side * 47 + 9),
          dress = this.dress(biome),
          tree = dress.props.find(([n]) => BIG.test(n) || FPV_ART[n]?.big);
        if (!tree || !(dress.trees > 1)) continue;
        const extra = 2 * (dress.trees - 1);
        for (let j = 0; j < Math.ceil(extra); j++) {
          const s = this.seed + side * 47 + j * 83 + 5000;
          if (hash(k, 1, s) > dress.density * tree[1] * Math.min(1, extra - j) || hash(k, 8, s) < trail) continue;
          if (dress.cliff && side < 0 && a.k <= 0.45) continue; // open beach on the sea side
          const r = hash(k, 3, s),
            u = dress.cliff && side < 0 ? RIM + 1.2 + r * 6 : ROAD_HALF + 2.6 + r * r * 26,
            at = (k + hash(k, 5, s)) * STEP;
          if (at < a.v || at >= b.v) continue;
          list.push([tree[0], side * u, hash(k, 4, s), (at - a.v) / (b.v - a.v), biome]);
        }
      }
    // The sea is on the left, so these stand on the right, back from the road.
    if (!ends && dress.inland && hash(k, 1, this.seed + 9100) < dress.inland[1]) {
      const at = (k + hash(k, 5, this.seed + 9100)) * STEP;
      if (at >= a.v && at < b.v)
        list.push([
          dress.inland[0],
          ROAD_HALF + 5 + hash(k, 3, this.seed + 9100) * 24,
          hash(k, 4, this.seed + 9100),
          (at - a.v) / (b.v - a.v)
        ]);
    }
    for (const [name, u0, r, t, home = biome] of list) {
      if (!this.sprites[name] && !SPRITES[name]) continue; // its art is still on the way
      const set = (this.sprites[name] ||= SPRITES[name]()),
        [s, metres] = set[Math.floor(r * set.length)];
      // Where the road is kept clear, a prop's whole width stands off its edge.
      const edge = a.half + 0.9 + (metres * 1.12 * s.w) / s.h / 2,
        u = BIOMES[biome]?.clear && name !== 'marker' ? Math.sign(u0) * Math.max(Math.abs(u0), edge) : u0;
      const z = a.z + (b.z - a.z) * t; // its real place in the slice
      const w = (1 / z - 1 / a.z) / (1 / b.z - 1 / a.z || 1),
        off = (u * F) / z,
        sx = a.sx + (b.sx - a.sx) * w + off;
      const sy =
        a.sy + this.shoulder(a, off) + (b.sy + this.shoulder(b, off) - a.sy - this.shoulder(a, off)) * w;
      const tall = (metres * (0.88 + r * 0.24) * F) / z,
        wide = (tall * s.w) / s.h;
      if (sx + wide < 0 || sx - wide > W) continue;
      // Where the road has its own art, nothing goes past its grass edge (owner, Dec 30): the
      // shadow and the foot of the prop stop at it. Above the slice the prop may still stand in
      // front of road farther off, as a tree beside the road does.
      const art = this.surface[artSet(home)],
        keep = art?.edges
          ? {
              c: a.sx + (b.sx - a.sx) * w,
              half: ((art.half - ROAD_HALF + a.half) * F) / z,
              top: Math.round(Math.min(sy, b.sy + this.shoulder(b, 0))) - 2
            }
          : null;
      // shadow pooled to the right, away from the light
      const rows = Math.min(7, Math.round(wide * 0.06));
      const dark = dress.ramp[0].grass[3];
      for (let y = -1; y < rows; y++) {
        const yy = Math.round(sy) + y - 1,
          hw = Math.min(trail > 0.3 ? (0.75 * F) / z : W, wide * 0.42) * (1 - Math.max(0, y) / (rows + 1));
        if (yy < 0 || yy >= H || rows < 1) continue;
        for (let q = Math.max(0, Math.round(sx - hw * 0.7)); q < Math.min(W, sx + hw * 1.3); q++)
          if (((q + yy) & 1 || y < rows * 0.6) && !(keep && Math.abs(q - keep.c) < keep.half)) buf[yy * W + q] = dark;
      }
      this.billboard(
        buf,
        s,
        this.haze(s, Math.round(clamp((z - 45) / 300, 0, 1) * (HAZE - 1)), home),
        sx,
        sy + 1,
        tall,
        keep
      );
    }
  }
  // The forest closes in on the trail: pines beside it, and ferns between them.
  // Other biomes crowd it with what grows there. Never a rock, and never on the riding line.
  woods(a, b, k, list, dress, biome) {
    const slots = a.z < 70 ? 6 : a.z < 160 ? 4 : 2,
      forest = biome === 'forest',
      skip = BIOMES[biome]?.skipProps || [];
    for (const side of dress.cliff ? [1] : [-1, 1])
      for (let j = 0; j < slots; j++) {
        const s = this.seed + side * 91 + j * 131;
        if (hash(k, 1, s) > a.trail * TRAIL_WOODS * (forest ? 1 : dress.density)) continue;
        const at = (k + hash(k, 5, s)) * STEP;
        if (at < a.v || at >= b.v) continue;
        const p = hash(k, 2, s),
          r = hash(k, 3, s),
          low = j === 2 || j === 3;
        let name;
        if (forest)
          name = low
            ? p < 0.6
              ? 'fern'
              : p < 0.8
                ? 'bush'
                : 'flowers'
            : 'pine';
        else {
          const kinds = dress.props.filter(
            ([n]) => !/rock|boulder|drift/.test(n) && !skip.includes(n) && BIG.test(n) !== low
          );
          if (!kinds.length) continue;
          name = kinds[Math.floor(p * kinds.length)][0];
        }
        const u = low
          ? 0.35 + TRAIL_GAP * 0.3 + r * 3 + (name === 'bush' ? 1.4 : 0)
          : j < 2
            ? 0.95 + TRAIL_GAP * 0.9 + r * r * 5 + 1.5
            : 5 + r * 13;
        list.push([
          name,
          side * (a.half + (side === a.out ? a.berm * 1.7 : 0) + u),
          hash(k, 4, s),
          (at - a.v) / (b.v - a.v)
        ]);
      }
  }
  // Colours the drawn arms and sleeves: kit = [jersey, jersey shade, helmet, { light, shade }].
  // Cheap to call every frame; it repaints only when the rider has picked something new.
  wear(kit) {
    const key = kit?.[3] ? [kit[0], kit[1], kit[3].light, kit[3].shade, kit[4]?.light, kit[4]?.dark].join() : '';
    if (key === this.kitKey) return;
    this.kit = key ? kit : null;
    this.kitKey = key;
    if (this.rider) this.paint(this.rider.hoods);
  }
  paint(art) {
    if (!this.kit) return;
    const [jersey, jerseyShade, , skin, gloves] = this.kit,
      to = new Map();
    // The cuff keeps the colours it is drawn in; the gloves take their gear tier's (owner, Jan 1).
    const cloth = [
      mix(hex(jersey), [255, 255, 255], 0.28),
      hex(jersey),
      mix(hex(jersey), rgb(jerseyShade), 0.67),
      hex(jerseyShade)
    ];
    DRAWN.cloth.forEach((c, i) => to.set(hex(c), cloth[i]));
    for (const c of DRAWN.skin) to.set(hex(c), hex(skin.light));
    for (const c of DRAWN.skinShade) to.set(hex(c), hex(skin.shade));
    if (gloves) [gloves.light, gloves.dark].forEach((c, i) => to.set(hex(DRAWN.gloves[i]), hex(c)));
    art.raw ||= art.d;
    art.d = art.raw.map(c => to.get(c) ?? c);
  }
  // Uses drawn art for the bars, arms and hands in place of the stand-in.
  // art: { bars, hoods }, each { src, pivot }.
  setRider(art) {
    this.rider = this.wanted = null;
    if (!art) return;
    const layers = {},
      names = Object.keys(JOINTS).concat('bars'),
      wanted = (this.wanted = art);
    this.barSets = null;
    for (const name of names)
      this.loadLayer(art[name], JOINTS[name], layer => {
        if (this.wanted !== wanted) return;
        layers[name] = layer;
        if (names.every(n => layers[n])) {
          this.paint(layers.hoods);
          this.rider = layers;
        }
      });
  }
  // The handlebars for the rider's gear tier: -1 is the plain bars, 0 the first of `tiers`
  // (rider-fpv-art's TIER_BARS). A tier without art of its own rides the best drawn below it.
  // Cheap to call every frame; a tier's art is loaded once, the first time it is ridden.
  fitBars(tier, tiers) {
    if (!this.rider) return;
    const sets = (this.barSets ||= new Map([[-1, this.rider.bars]])),
      n = Math.max(-1, Math.min(tiers.length - 1, Number.isInteger(tier) ? tier : -1));
    if (sets.get(n)) this.rider.bars = sets.get(n);
    else if (!sets.has(n)) {
      sets.set(n, null);
      this.loadLayer(tiers[n], null, layer => sets.set(n, layer));
    }
  }
  // One drawn layer, read into pixels and rigged.
  loadLayer(art, joints, done) {
    const image = new Image();
    image.onload = () => {
      const c = this.doc.createElement('canvas');
      c.width = image.width;
      c.height = image.height;
      const g = c.getContext('2d');
      g.drawImage(image, 0, 0);
      const d = new Uint32Array(g.getImageData(0, 0, c.width, c.height).data.buffer);
      done(this.rig({ w: c.width, h: c.height, d, pivot: art.pivot }, joints));
    };
    image.src = art.src;
  }
  // Lays a net of points over the drawing and works out how strongly the elbow and shoulder pull
  // on each one. The pull is a thin-plate spline, the shape a springy sheet takes, so the arms
  // bend in one smooth sweep. Bars and hands stay solid.
  rig(art, joints) {
    const N = joints ? 8 : 40,
      cols = Math.ceil(art.w / N),
      rows = Math.ceil(art.h / N),
      [px, py] = art.pivot,
      top = py - 170;
    const { hand, elbow, shoulder, hold } = joints || JOINTS.hoods;
    const pins = [...hand, ...elbow, ...shoulder],
      n = pins.length,
      U = (a, b) => {
        const q = a * a + b * b;
        return q ? q * Math.log(q) : 0;
      };
    // Solve once for each joint: pulled by 1 there, held at 0 at the others.
    const solve = on => {
      const M = pins.map(([x, y], i) => [...pins.map(([a, b]) => U(x - a, y - b)), 1, x, y, on(i) ? 1 : 0]);
      for (const k of [0, 1, 2]) M.push([...pins.map(q => (k ? q[k - 1] : 1)), 0, 0, 0, 0]);
      for (let c = 0; c < n + 3; c++) {
        let best = c;
        for (let q = c; q < n + 3; q++) if (Math.abs(M[q][c]) > Math.abs(M[best][c])) best = q;
        [M[c], M[best]] = [M[best], M[c]];
        for (let q = 0; q < n + 3; q++)
          if (q !== c) {
            const k = M[q][c] / M[c][c];
            for (let z = c; z <= n + 3; z++) M[q][z] -= k * M[c][z];
          }
      }
      const w = M.map((row, q) => row[n + 3] / row[q]);
      return (x, y) =>
        pins.reduce((t, [a, b], q) => t + w[q] * U(x - a, y - b), w[n] + w[n + 1] * x + w[n + 2] * y);
    };
    const h = hand.length,
      e = h + elbow.length,
      elbowAt = solve(i => i >= h && i < e),
      shoulderAt = solve(i => i >= e);
    const net = [];
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        const x = Math.min(i * N, art.w),
          y = Math.min(j * N, art.h),
          side = x < px ? 1 : -1;
        const u = 300 - Math.abs(x - px),
          v = y - top,
          away = joints
            ? clamp(Math.hypot(Math.max(0, hold[0] - u), Math.max(0, hold[1] - v)) / 60, 0, 1)
            : 0,
          free = away * away * (3 - 2 * away);
        const el = free && free * elbowAt(u, v),
          sh = free && free * shoulderAt(u, v);
        net.push({ x, y, elbow: el, shoulder: sh, hand: 1 - el - sh });
      }
    const cells = [];
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        let used = false;
        for (let y = j * N; y < Math.min(art.h, j * N + N) && !used; y++)
          for (let x = i * N; x < Math.min(art.w, i * N + N); x++)
            if (art.d[y * art.w + x] >>> 24 >= 128) {
              used = true;
              break;
            }
        if (used) {
          const a = j * (cols + 1) + i,
            left = i * N < px;
          cells.push([a, a + 1, a + cols + 1, left], [a + 1, a + cols + 2, a + cols + 1, left]);
        }
      }
    return { ...art, net, cells };
  }
  // Draws the bars, then each arm with its hand on the hoods.
  drawRider(art, at, leanIn, tuck) {
    const { W, H } = this;
    if (!this.riderLayer || this.riderLayer.width !== W || this.riderLayer.height !== H) {
      this.riderLayer = this.doc.createElement('canvas');
      this.riderLayer.width = W;
      this.riderLayer.height = H;
      this.riderImage = this.ctx.createImageData(W, H);
    }
    const buf = new Uint32Array(this.riderImage.data.buffer),
      [cx, cy] = at(0, 0),
      [ax, ay] = at(1, 0);
    buf.fill(0);
    const size = Math.hypot(ax - cx, ay - cy),
      rest = { hand: [0, 0], elbow: [0, 0], shoulder: [0, 0] };
    this.warp(buf, art.bars, at, 1, rest);
    this.warp(buf, art.bars, at, -1, rest);
    for (const side of [1, -1]) {
      const move = { hand: [0, 0] };
      // In a bend the outside shoulder swings in toward the middle with the bike, so the wrist
      // stays straight; the inside one follows part-way.
      const turn = clamp(Math.abs(this.lean) / 0.12, 0, 1),
        follow = turn * turn * (3 - 2 * turn),
        outside = this.lean * side > 0;
      const lag = 0.4 - follow * (outside ? OUTSIDE_IN : 0.15),
        tuckOut = 1 - follow * (outside ? 0.6 : 0);
      for (const k of ['elbow', 'shoulder']) {
        const [u, v] = JOINTS.hoods[k][0],
          pose = n => leanIn * POSES.up[k][n] + tuck * tuckOut * POSES.down[k][n];
        // The body rocks and leans less than the bike, so the far joints lag behind it.
        const x = (u - 300) * side,
          y = v - 170,
          [bx, by] = at(x, y);
        move[k] = [(W / 2 + x * size - bx) * lag - side * pose(0), (cy + y * size - by) * lag + pose(1)];
      }
      this.warp(buf, art.hoods, at, side, move);
    }
    this.riderLayer.getContext('2d').putImageData(this.riderImage, 0, 0);
    this.ctx.drawImage(this.riderLayer, 0, 0);
  }
  // Moves one side of a layer's net into position and redraws it, whole pixels only.
  warp(buf, art, at, side, move) {
    const { W, H } = this,
      [px, py] = art.pivot,
      { hand: h, elbow: e, shoulder: s0 } = move;
    for (const p of art.net) {
      const [bx, by] = at(p.x - px, p.y - py);
      p.X = bx + h[0] * p.hand + e[0] * p.elbow + s0[0] * p.shoulder;
      p.Y = by + h[1] * p.hand + e[1] * p.elbow + s0[1] * p.shoulder;
    }
    for (const [i, j, k, left] of art.cells) {
      if (left !== side > 0) continue;
      const a = art.net[i],
        b = art.net[j],
        c = art.net[k],
        area = (b.X - a.X) * (c.Y - a.Y) - (c.X - a.X) * (b.Y - a.Y);
      if (Math.abs(area) < 1e-6) continue;
      const x0 = Math.max(0, Math.floor(Math.min(a.X, b.X, c.X))),
        x1 = Math.min(W - 1, Math.ceil(Math.max(a.X, b.X, c.X)));
      const y0 = Math.max(0, Math.floor(Math.min(a.Y, b.Y, c.Y))),
        y1 = Math.min(H - 1, Math.ceil(Math.max(a.Y, b.Y, c.Y)));
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const qx = x + 0.5 - a.X,
            qy = y + 0.5 - a.Y,
            s = (qx * (c.Y - a.Y) - (c.X - a.X) * qy) / area,
            t = ((b.X - a.X) * qy - qx * (b.Y - a.Y)) / area;
          if (s < -1e-4 || t < -1e-4 || s + t > 1.0001) continue;
          const u = (a.x + (b.x - a.x) * s + (c.x - a.x) * t) | 0,
            v = (a.y + (b.y - a.y) * s + (c.y - a.y) * t) | 0;
          const color = art.d[v * art.w + u];
          if (color >>> 24 >= 128) buf[y * W + x] = color;
        }
    }
  }
  // Placeholder bars, hands and arms, built from shaded tubes.
  standIn(tube, TAPE, ALLOY, SKIN, KIT) {
    for (const s of [-1, 1])
      tube(
        [
          [s * 98, -50, 4],
          [s * 104, -32, 4.5],
          [s * 103, -6, 4.5]
        ],
        TAPE
      );
    tube(
      [
        [0, -34, 6],
        [0, 2, 8]
      ],
      ['#2b2f38', '#e9eef4', '#ffffff']
    );
    tube(
      [
        [-88, -38, 4.5],
        [-60, -35, 4.5],
        [60, -35, 4.5],
        [88, -38, 4.5]
      ],
      TAPE
    );
    tube(
      [
        [-13, -35, 4.5],
        [13, -35, 4.5]
      ],
      ALLOY
    );
    for (const s of [-1, 1]) {
      tube(
        [
          [s * 86, -38, 4.5],
          [s * 95, -45, 5.5],
          [s * 97, -64, 5.5]
        ],
        TAPE
      ); // hood
      tube(
        [
          [s * 99, -68, 2.2],
          [s * 103, -56, 2],
          [s * 105, -44, 1.6]
        ],
        ALLOY
      ); // lever
      tube(
        [
          [s * 106, -34, 10],
          [s * 126, -10, 13],
          [s * 150, 26, 17]
        ],
        SKIN
      ); // forearm
      tube(
        [
          [s * 130, -2, 15.5],
          [s * 160, 36, 21]
        ],
        KIT
      ); // sleeve
      tube(
        [
          [s * 98, -51, 8.5],
          [s * 106, -36, 9.5]
        ],
        SKIN
      ); // back of the hand
      for (let k = 0; k < 3; k++)
        tube(
          [
            [s * 103, -58 + k * 5, 2.6],
            [s * (108.5 - k * 0.4), -54 + k * 5, 2.6]
          ],
          SKIN
        ); // fingers
      tube(
        [
          [s * 92, -47, 3],
          [s * 89, -55, 2.8]
        ],
        SKIN
      ); // thumb
    }
  }
  // The rider's own view of the bike: bars, and hands on the hoods. No front wheel and no bike
  // computer (owner, Dec 26): the grade is in the ride readouts.
  // Redrawn each frame from points, so leaning never smears the pixels.
  bars(f, grade) {
    const g = this.ctx,
      { W } = this,
      moving = this.still ? 0 : Math.min(1, f.cadenceRpm / 50);
    const climb = clamp((grade - 2) / 6, 0, 1),
      sway = Math.sin(this.crank) * moving;
    const ang = this.lean + sway * (0.008 + climb * ROCK_BIKE),
      cos = Math.cos(ang),
      sin = Math.sin(ang);
    const ox = W / 2 - this.lean * 45 + sway * (0.7 + climb * 4);
    // The bike's place for this position, with small movements of its own: a surge with each
    // pedal stroke uphill, and a buzz from the gravel at speed downhill.
    const leanIn = Math.max(0, this.pose),
      tuck = Math.max(0, -this.pose),
      surge = Math.sin(this.crank * 2) * moving * leanIn;
    const buzz = this.still ? 0 : tuck * clamp((f.speedMps - 5) / 8, 0, 1) * Math.sin(this.time * 47) * 0.8;
    const size = 1 + leanIn * POSES.up.size + tuck * POSES.down.size + surge * 0.012;
    const drop = leanIn * POSES.up.drop + tuck * POSES.down.drop + surge * 1.1 + buzz;
    // Where the bike's pivot sits: lower on the trail, so more of it shows. With barsDown the stem's
    // foot (STEM_FOOT rows under the pivot) rests on the bottom edge at every grade.
    const oy = this.barsDown
      ? this.H + 1 - STEM_FOOT * size - leanIn * POSES.up.drop - tuck * POSES.down.drop
      : this.view + 10 + 13 * this.trail(this.lastV || 0);
    const at = (x, y) => [ox + (x * cos - y * sin) * size, oy + drop + (x * sin + y * cos) * size];
    const dot = (x, y, r, c) => {
      g.fillStyle = c;
      for (let j = Math.ceil(y - r); j <= y + r; j++) {
        const w = Math.sqrt(Math.max(0, r * r - (j - y) ** 2)),
          l = Math.round(x - w);
        g.fillRect(l, j, Math.max(1, Math.round(x + w) - l), 1);
      }
    };
    // A shaded tube through points [x, y, radius]: outline, body, then light from the upper left.
    const tube = (pts, [line, body, lit]) => {
      const run = (dx, dy, dr, c) => {
        for (let i = 0; i + 1 < pts.length; i++) {
          const [ax, ay, ar] = pts[i],
            [bx, by, br] = pts[i + 1],
            n = Math.ceil(Math.hypot(bx - ax, by - ay)) || 1;
          for (let k = 0; k <= n; k++) {
            const t = k / n,
              [px, py] = at(ax + (bx - ax) * t, ay + (by - ay) * t),
              r = ar + (br - ar) * t + dr;
            if (r > 0.3) dot(px + dx, py + dy, r, c);
          }
        }
      };
      run(0, 0, 1, line);
      run(0, 0, 0, body);
      const r = pts[0][2];
      run(-r * 0.28, -r * 0.38, -r * 0.55, lit);
    };
    const INK = '#15161a',
      TAPE = [INK, '#2b2f38', '#4a505e'],
      SKIN = ['#7a4a30', '#d39a6e', '#ecb98c'],
      KIT = ['#123f25', '#2f9a5a', '#4dbb76'],
      ALLOY = [INK, '#c7cdd6', '#ffffff'];
    const own = this.rider; // drawn art, from setRider
    if (own) {
      this.drawRider(own, at, leanIn, tuck);
    } else this.standIn(tube, TAPE, ALLOY, SKIN, KIT);
    if (f.headlight > 0.05) this.lamp(at, f.headlight);
  }
  // The headlight clamped under the stem (owner, Dec 30), seen from behind: its body and the
  // glow round its front edge. Drawn on its own, after the bars; the bar art is not touched.
  lamp(at, on) {
    const g = this.ctx,
      [cx, cy] = at(0, 0),
      [ax, ay] = at(1, 0),
      k = Math.hypot(ax - cx, ay - cy),
      [x, y] = at(0, 30),
      w = Math.max(6, Math.round(44 * k)),
      h = Math.max(3, Math.round(20 * k)),
      l = Math.round(x - w / 2),
      t = Math.round(y - h / 2);
    g.fillStyle = '#15161a';
    g.fillRect(l - 1, t - 1, w + 2, h + 2);
    g.fillStyle = '#2b2f38';
    g.fillRect(l, t, w, h);
    g.fillStyle = '#4a505e';
    g.fillRect(l, t, w, 1);
    g.fillStyle = on > 0.4 ? '#fff6cf' : '#d9d2b2';
    g.fillRect(l + 1, t - 1, w - 2, 1); // the beam's edge, spilling over the top
    g.fillStyle = '#15161a';
    g.fillRect(Math.round(x - 1), t - Math.max(2, Math.round(10 * k)), 2, Math.max(2, Math.round(10 * k))); // its clamp
  }
}
