// The Spokebound world (owner, Dec 31): one square map, 40 miles a side, shared by the games.
//
//   coast (top left)          snowy mountains (top right)
//              pine ring around The Lair
//   pine forest (bottom left)   red rock desert (bottom right)
//
// A generated ride is a road across this map. Where it goes decides the scenery, and how high
// the land is there decides the climbing: coast 0-300 ft, pines 300-4,500, red rock
// 2,500-4,500, mountains 4,500-8,000. The mountains come down to the red rocks or the pines;
// coast to mountains is the epic climb, up only. Long descents have a flat or a small rise
// every couple of miles. Nothing here is fixed road: each ride draws its own from its seed, so
// even an endless ride in one place keeps finding new ground.
//
// Story chapters, catalogue routes and uploaded routes never use this: their hills are their own.
// Pure functions of (seed, start, mode): nothing is saved but those.

const MILE = 1609.344;
const FT = 0.3048;
export const WORLD = Object.freeze({
  miles: 40,
  winding: 1.15, // a mile of road covers 1 / 1.15 miles of map
  leg: [15, 24], // road miles in one place before the next, on a journey
  afterRing: [4, 9], // the same in the forest, when the road also goes round The Lair
  firstBorder: [5, 7], // a journey starts this many miles from its first change
  laidBack: 0.35, // how much of the land's rise and fall a "flat" ride keeps
  longestDrop: 3, // miles
  seaLevel: 3 // metres: the lowest a road goes, just above the water
});
export const PLACES = Object.freeze(['coast', 'forest', 'desert', 'mountain', 'lair']);
// Where each place touches the next. The mountains never lead down to the coast.
export const NEIGHBOURS = Object.freeze({
  coast: ['forest'],
  forest: ['coast', 'desert', 'mountain'],
  desert: ['forest', 'mountain'],
  mountain: ['desert', 'forest'],
  lair: ['forest']
});
const C = [20, 20]; // the middle of the map
const RING = 8.8; // miles from the middle to the outside of the pine ring
const LAIR = 4.4;

// ---- Chance, always the same for the same seed ------------------------------------------------
function hash(a, b, c) {
  let n = (Math.imul(a + 1, 0x9e3779b1) ^ Math.imul(b | 0, 0x85ebca6b) ^ Math.imul(c | 0, 0xc2b2ae35)) | 0;
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  n = Math.imul(n ^ (n >>> 15), 0x846ca68b);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
const dice = (seed, salt) => {
  let i = 0;
  return () => hash(i++, seed, salt);
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = t => ((t = clamp(t, 0, 1)), t * t * (3 - 2 * t));
const lerp = (a, b, t) => a + (b - a) * t;

// ---- The land ---------------------------------------------------------------------------------
// Where a road may wander inside each place: convex, so a road between its points stays in it.
const ZONES = {
  coast: [[4, 3], [15, 3], [10, 20.6], [4.5, 20.6]],
  forest: [[4.5, 20.6], [10, 20.6], [20, 30], [20, 38], [5, 38]],
  desert: [[20, 33], [20, 38], [37, 38], [38, 20.3], [32, 20.3]],
  mountain: [[24, 3], [27, 13], [32, 20.3], [38, 20.3], [38, 3]]
};
// Borders on a journey: a stretch of border where the road may cross.
const GATES = {
  'coast/forest': [[5, 20.6], [9.5, 20.6]],
  'forest/desert': [[20, 33.5], [20, 37.5]],
  'desert/mountain': [[32.5, 20.3], [37.5, 20.3]]
};
const ringPoint = (degrees, r) => [
  C[0] + r * Math.cos((degrees * Math.PI) / 180),
  C[1] + r * Math.sin((degrees * Math.PI) / 180)
]; // 0 = east, 90 = south
const inside = (zone, [x, y]) => {
  let sign = 0;
  for (let i = 0; i < zone.length; i++) {
    const [ax, ay] = zone[i],
      [bx, by] = zone[(i + 1) % zone.length],
      c = (bx - ax) * (y - ay) - (by - ay) * (x - ax);
    if (c && sign && Math.sign(c) !== sign) return false;
    if (c) sign = Math.sign(c);
  }
  return true;
};
const lumps = (x, y, wave, salt) => {
  const u = x / wave,
    v = y / wave,
    i = Math.floor(u),
    j = Math.floor(v),
    a = smooth(u - i),
    b = smooth(v - j),
    h = (p, q) => hash(p, q, salt) * 2 - 1;
  return lerp(lerp(h(i, j), h(i + 1, j), a), lerp(h(i, j + 1), h(i + 1, j + 1), a), b);
};
// Height by direction from the middle, in feet: up from the coast, round through the pines and
// the red rocks, to the mountains. [degrees from north, going west, south, east], feet, lumpiness.
const AROUND = [
  [0, 250, 70],
  [30, 75, 75],
  [60, 65, 75],
  [90, 300, 120],
  [135, 1350, 330],
  [180, 2500, 330],
  [225, 3400, 320],
  [270, 4500, 380],
  [305, 5600, 600],
  [335, 6300, 700],
  [360, 6000, 600]
];
/** Height of the land in feet at (x, y) miles from the map's top left corner. */
export function landFeet(x, y) {
  const dx = x - C[0],
    dy = y - C[1],
    r = Math.hypot(dx, dy),
    way = (Math.atan2(-dx, -dy) * 180) / Math.PI,
    deg = way < 0 ? way + 360 : way;
  let i = 0;
  while (i < AROUND.length - 2 && AROUND[i + 1][0] < deg) i++;
  const [d0, h0, n0] = AROUND[i],
    [d1, h1, n1] = AROUND[i + 1],
    t = clamp((deg - d0) / (d1 - d0), 0, 1);
  const rough = lerp(n0, n1, t) * (0.65 * lumps(x, y, 5.5, 11) + 0.35 * lumps(x, y, 2.6, 12)),
    land = lerp(h0, h1, t) + rough;
  // The Lair: a basin of scorched rock, a little above the pines that lead out of it.
  const lair = 3000 + 320 * lumps(x, y, 3, 13);
  return Math.max(6, lerp(lair, land, smooth((r - 3) / 2.3)));
}

// ---- Roads ------------------------------------------------------------------------------------
// Corner cutting: rounds a line off without it ever leaving the shape its points make.
function rounded(points) {
  let p = points;
  for (let k = 0; k < 3; k++) {
    const q = [p[0]];
    for (let i = 0; i < p.length - 1; i++) {
      const [a, b] = [p[i], p[i + 1]];
      q.push([lerp(a[0], b[0], 0.25), lerp(a[1], b[1], 0.25)], [lerp(a[0], b[0], 0.75), lerp(a[1], b[1], 0.75)]);
    }
    q.push(p.at(-1));
    p = q;
  }
  return p;
}
const length = p => p.slice(1).reduce((n, q, i) => n + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0) * WORLD.winding;
function somewhere(place, rnd) {
  if (place === 'lair') {
    const r = (LAIR - 0.8) * Math.sqrt(rnd());
    return ringPoint(rnd() * 360, r);
  }
  const zone = ZONES[place],
    xs = zone.map(p => p[0]),
    ys = zone.map(p => p[1]);
  for (let k = 0; k < 60; k++) {
    const p = [lerp(Math.min(...xs), Math.max(...xs), rnd()), lerp(Math.min(...ys), Math.max(...ys), rnd())];
    if (inside(zone, p)) return p;
  }
  return [xs.reduce((a, b) => a + b) / xs.length, ys.reduce((a, b) => a + b) / ys.length];
}
// A road from a to b inside one place, as near `miles` long as chance allows, without hairpins.
function wander(place, a, b, miles, rnd) {
  let best = null;
  for (let k = 0; k < 40; k++) {
    const n = Math.floor(rnd() * 5) + (b ? 0 : 1),
      raw = [a, ...Array.from({ length: n }, () => somewhere(place, rnd)), ...(b ? [b] : [])];
    let turns = 0;
    for (let i = 1; i < raw.length - 1; i++) {
      const u = [raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]],
        v = [raw[i + 1][0] - raw[i][0], raw[i + 1][1] - raw[i][1]],
        cos = (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v) || 1);
      if (cos < -0.4) turns += 4 * (-0.4 - cos);
    }
    const points = rounded(raw),
      score = Math.abs(length(points) - miles) + turns;
    if (!best || score < best.score) best = { points, score };
  }
  return best.points;
}
const gate = (from, to, rnd) => {
  const [a, b] = GATES[from + '/' + to] || GATES[to + '/' + from],
    t = rnd();
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
};
// Between the mountains and the forest: round The Lair through the ring of pines.
const ringRoad = (from, to, r = 5.6) => {
  const n = Math.max(1, Math.round(Math.abs(to - from) / 22)),
    out = [ringPoint(from, RING)];
  for (let i = 1; i < n; i++) out.push(ringPoint(lerp(from, to, i / n), r));
  out.push(ringPoint(to, RING - 0.4));
  return out;
};

// ---- Plans ------------------------------------------------------------------------------------
/**
 * A ride's road across the map.
 *   seed    whole number: the same seed draws the same road
 *   start   'coast', 'forest', 'desert', 'mountain' or 'lair'
 *   mode    'journey' (place to place), 'stay' (never leaves `start`) or 'epic' (coast to snow)
 *   story   true: places in the story's order, with The Lair (Pedalborn). false: whichever
 *           neighbour the seed picks, and never The Lair (Spindlkin)
 *   miles   the ride's length, or Infinity
 */
const plans = new Map();
export function worldPlan({ seed = 1, start = 'forest', mode = 'stay', story = false, miles = Infinity } = {}) {
  const from = PLACES.includes(start) && (story || start !== 'lair') ? start : 'forest',
    how = mode === 'journey' || mode === 'epic' ? mode : 'stay',
    long = miles > 0 ? miles : Infinity,
    key = [seed | 0, from, how, !!story, long].join('|');
  let plan = plans.get(key);
  if (!plan) {
    if (plans.size > 11) plans.delete(plans.keys().next().value);
    plans.set(key, (plan = makePlan(seed | 0, from, how, !!story, long)));
  }
  return plan;
}
export const EPIC = Object.freeze({ miles: 12, feet: 4000, runIn: 1.2, pines: 4.2, snow: 9.6 });

function makePlan(seed, start, mode, story, miles) {
  const rnd = dice(seed, 101 + PLACES.indexOf(start) * 7),
    legs = []; // { place, from, to (road miles), points, along }
  let place = start,
    came = null,
    here = null;
  const add = (where, points, skip = 0) => {
    const along = [0];
    for (let i = 1; i < points.length; i++)
      along.push(along[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]) * WORLD.winding);
    const at = legs.length ? legs.at(-1).to : 0;
    legs.push({ place: where, from: at, to: at + along.at(-1) - skip, points, along, skip });
    here = points.at(-1);
  };
  const next = () => {
    if (mode === 'epic' && !legs.length) {
      // Beach, pines and snow along the top of the map; the climb itself is in `epicFeet`.
      const line = rounded([[7.5, 9], [10, 6.5], [13, 7.5], [16, 6], [19, 7.5], [22, 6], [25, 7.5], [28, 7]]),
        k = length(line) / (EPIC.runIn + EPIC.miles + 2);
      const cut = [0, EPIC.runIn + EPIC.pines, EPIC.runIn + EPIC.snow, EPIC.runIn + EPIC.miles + 2];
      let walked = 0,
        part = [line[0]],
        p = 1;
      for (let i = 1; i < line.length; i++) {
        walked += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]) * WORLD.winding;
        part.push(line[i]);
        if (walked >= cut[p] * k || i === line.length - 1) {
          const leg = ['coast', 'forest', 'mountain'][p - 1];
          add(leg, part);
          // Exact borders, however the line's points fall.
          const l = legs.at(-1);
          l.stretch = (cut[p] - cut[p - 1]) / l.along.at(-1);
          l.to = l.from + cut[p] - cut[p - 1];
          part = [line[i]];
          p++;
        }
      }
      place = 'mountain';
      return;
    }
    if (mode !== 'journey') {
      const a = here || somewhere(place, rnd);
      add(place, wander(place, a, null, 14 + rnd() * 8, rnd));
      return;
    }
    // The next place, and where the road crosses into it.
    let to;
    if (story) to = PLACES[(PLACES.indexOf(place) + 1) % PLACES.length];
    else {
      // The way round The Lair is long, so a ride that starts in the woods leaves them elsewhere.
      const open = NEIGHBOURS[place].filter(
        p => p !== came && !(!legs.length && place === 'forest' && p === 'mountain')
      );
      const long = p => (place === 'forest' && p === 'mountain') || (place === 'mountain' && p === 'forest'),
        draw = (open.length ? open : NEIGHBOURS[place]).map(p => [p, long(p) ? 0.35 : 1]);
      let roll = rnd() * draw.reduce((n, [, w]) => n + w, 0);
      to = draw.find(([, w]) => (roll -= w) <= 0)?.[0] || draw[0][0];
    }
    const first = !legs.length,
      round = place === 'forest' && (came === 'mountain' || to === 'mountain'), // the ring is part of it
      want = first ? Math.min(lerp(...WORLD.firstBorder, rnd()), miles * 0.6) : lerp(...(round ? WORLD.afterRing : WORLD.leg), rnd());
    const out = place === 'mountain' && to !== 'desert' ? ringPoint(-(12 + rnd() * 18), RING) : null;
    let end;
    if (out) end = out;
    else if (place === 'lair') end = ringPoint(80 + rnd() * 20, LAIR);
    else if (place === 'forest' && to === 'mountain') end = ringPoint(132 + rnd() * 16, RING - 0.4);
    else end = gate(place, to, rnd);
    const a = here || somewhere(place, rnd);
    let road = wander(place, a, end, first ? want + 2 : place === 'lair' ? want * 0.6 : want, rnd);
    if (first) {
      // Start the ride the chosen distance from the border, not at the far end of the road.
      let long = length(road);
      if (long < want) {
        road = wander(place, somewhere(place, rnd), end, want + 6, rnd);
        long = length(road);
      }
      let skip = Math.max(0, long - want),
        i = 1;
      for (; i < road.length - 1; i++) {
        const d = Math.hypot(road[i][0] - road[i - 1][0], road[i][1] - road[i - 1][1]) * WORLD.winding;
        if (skip < d) break;
        skip -= d;
      }
      const d = Math.hypot(road[i][0] - road[i - 1][0], road[i][1] - road[i - 1][1]) * WORLD.winding || 1,
        t = clamp(skip / d, 0, 0.99);
      road = [[lerp(road[i - 1][0], road[i][0], t), lerp(road[i - 1][1], road[i][1], t)], ...road.slice(i)];
    }
    add(place, road);
    came = place;
    if (place === 'mountain' && to === 'lair') {
      // Down through the pines and into The Lair.
      const turn = (Math.atan2(end[1] - C[1], end[0] - C[0]) * 180) / Math.PI;
      add('forest', rounded([end, ringPoint(turn + 12, 7), ringPoint(turn + 30, 6.8), ringPoint(turn + 50, 6.6), ringPoint(turn + 62, 5.6), ringPoint(turn + 62, LAIR)]));
    } else if (place === 'lair') {
      const turn = (Math.atan2(end[1] - C[1], end[0] - C[0]) * 180) / Math.PI,
        cross = gate('coast', 'forest', rnd);
      add('forest', rounded([end, ringPoint(turn + 12, 6), ringPoint(turn + 30, 7.4), ringPoint(140, RING + 1), [cross[0] + 1, 24], cross]));
    } else if (place === 'mountain' && to === 'forest') {
      // Round The Lair and on into the big woods: the forest's own leg starts where this ends.
      const turn = (Math.atan2(end[1] - C[1], end[0] - C[0]) * 180) / Math.PI;
      add('forest', rounded(ringRoad(turn, 138)));
      came = 'mountain';
    } else if (place === 'forest' && to === 'mountain') {
      const turn = (Math.atan2(end[1] - C[1], end[0] - C[0]) * 180) / Math.PI;
      add('forest', rounded(ringRoad(turn, -(12 + rnd() * 18))));
      came = 'forest';
    }
    place = to;
  };
  const reach = m => {
    while (!legs.length || legs.at(-1).to <= m) next();
  };
  const legAt = m => {
    reach(m);
    let lo = 0,
      hi = legs.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (legs[mid].to <= m) lo = mid + 1;
      else hi = mid;
    }
    return legs[lo];
  };
  // Miles along the road in, miles across and down the map out.
  const point = m => {
    const leg = legAt(Math.max(0, m)),
      d = (Math.max(0, m) - leg.from) / (leg.stretch || 1);
    let i = 1;
    while (i < leg.along.length - 1 && leg.along[i] < d) i++;
    const t = clamp((d - leg.along[i - 1]) / (leg.along[i] - leg.along[i - 1] || 1), 0, 1);
    const [ax, ay] = leg.points[i - 1],
      [bx, by] = leg.points[i],
      long = Math.hypot(bx - ax, by - ay) || 1,
      // No road runs dead straight: it swings half a mile to either side, and back on line at the borders.
      swing =
        (0.32 * Math.sin(m / 0.83 + seed) + 0.22 * Math.sin(m / 0.47 + seed * 2)) *
        smooth(Math.min(m - leg.from, leg.to - m) / 1.5);
    return [lerp(ax, bx, t) - ((by - ay) / long) * swing, lerp(ay, by, t) + ((bx - ax) / long) * swing];
  };
  const land = m => landFeet(...point(m));
  const AVERAGE = [-1.5, -1, -0.5, 0, 0.5, 1, 1.5]; // miles: the road takes the easy line over each lump
  const even = m => AVERAGE.reduce((n, k) => n + land(Math.max(0, m + k)), 0) / AVERAGE.length;
  // Steps (owner, Dec 31: a descent "way too long to be fun"): two and a half miles of slope,
  // then most of a mile that is flat, with a small rise in it on the way down.
  const STEP = 3.2,
    SLOPE = 2.45;
  const marks = [];
  const mark = k => (marks[k] ??= even(k * STEP));
  const stepped = m => {
    const k = Math.floor(m / STEP),
      r = m - k * STEP,
      a = mark(k),
      b = mark(k + 1);
    if (r <= SLOPE) {
      // The land's own shape between the two marks, squeezed into the sloping part.
      const u = r / SLOPE,
        shape = even((k + u) * STEP);
      return shape;
    }
    const t = (r - SLOPE) / (STEP - SLOPE),
      falling = clamp((a - b) / 60, 0, 1);
    return b + 32 * falling * Math.sin(Math.PI * t) ** 2;
  };
  const epicFeet = m => {
    const up = clamp((m - EPIC.runIn) / EPIC.miles, 0, 1);
    return 60 + EPIC.feet * up;
  };
  const feet = m => {
    if (mode !== 'epic') return stepped(m);
    const end = EPIC.runIn + EPIC.miles;
    if (m <= end + 1) return epicFeet(m);
    // Over the top: rolling snow country from here.
    const t = smooth((m - end - 1) / 3);
    return lerp(60 + EPIC.feet, Math.max(3800, (stepped(m) - stepped(end + 4)) * 0.6 + 300 + EPIC.feet), t);
  };
  return {
    seed,
    start,
    mode,
    story,
    /** The places up to `toMeters`: [{ from (metres), place }], in order, each different from the last. */
    stops(toMeters) {
      const end = toMeters / MILE,
        out = [];
      reach(end);
      for (const leg of legs) {
        if (leg.from >= end && out.length) break;
        if (out.at(-1)?.place !== leg.place) out.push({ from: Math.round(leg.from * MILE), place: leg.place });
      }
      return out;
    },
    placeAt: meters => legAt(Math.max(0, meters) / MILE).place,
    /** Height of the land under the road, in metres. */
    heightAt: meters => feet(Math.max(0, meters) / MILE) * FT,
    /** Where the road is on the map, in miles from its top left corner. */
    pointAt: meters => point(meters / MILE)
  };
}

// ---- Laying a ride's hills on the land ----------------------------------------------------------
/**
 * hills: heights in metres, evenly spaced over `meters` of road (a generator's own hills).
 * Returns the ride's heights: the land's rise and fall with those hills on top. The steepest
 * grade stays within 12%, no descent runs on past WORLD.longestDrop miles, and a wanted ascent
 * (`gain`, metres) is met by easing the hills first and the land only if it must.
 */
export function layOnLand({ hills, meters, plan, flat = false, gain = null, from = 0, max = 12, floor = WORLD.seaLevel }) {
  const n = hills.length - 1,
    step = meters / n,
    land = Array.from({ length: n + 1 }, (_, i) => plan.heightAt(from + i * step)),
    tilt = (hills[n] - hills[0]) / n,
    own = hills.map((h, i) => h - hills[0] - tilt * i), // the land says where the ride ends up
    cap = (Math.max(max, plan.mode === 'epic' ? 9 : 0) / 100) * step;
  const build = (ground, hill) => {
    const out = [Math.max(floor, land[0])];
    for (let i = 1; i <= n; i++) {
      // The ride's own hills ease off where the land itself is steep.
      const slope = (land[i] - land[i - 1]) * ground,
        ease = 1 - 0.6 * Math.min(1, Math.abs(slope) / (0.07 * step)),
        rise = clamp(slope + (own[i] - own[i - 1]) * hill * ease, -cap, cap);
      out.push(Math.max(floor, out[i - 1] + rise));
    }
    return out;
  };
  const climbs = e => e.reduce((t, v, i) => t + (i ? Math.max(0, v - e[i - 1]) : 0), 0);
  let ground = flat && plan.mode !== 'epic' ? WORLD.laidBack : 1,
    hill = plan.mode === 'epic' ? 0.3 : 1;
  if (gain !== null && Number.isFinite(gain)) {
    const solve = (make, top) => {
      let lo = 0,
        hi = top;
      for (let i = 0; i < 26; i++) {
        const mid = (lo + hi) / 2;
        if (climbs(make(mid)) < gain) lo = mid;
        else hi = mid;
      }
      return lo;
    };
    if (climbs(build(ground, 0)) >= gain) {
      hill = 0;
      ground = solve(g => build(g, 0), ground);
    } else hill = solve(h => build(ground, h), 400);
  }
  let e = build(ground, hill);
  for (let pass = 0; pass < 8; pass++) {
    const next = restStops(e, step, floor);
    if (!next) break;
    e = next.slice();
    for (let i = 1, drift = 0; i < e.length; i++) {
      const rise = next[i] - next[i - 1],
        fit = clamp(rise, -cap, cap);
      drift += fit - rise;
      e[i] = Math.max(floor, next[i] + drift);
    }
  }
  return e;
}
// Breaks up any descent that still runs on too long: a short rise, paid back over the next miles.
// Null when there is nothing to change.
function restStops(e, step, floor) {
  const far = (WORLD.longestDrop * MILE * 0.66) / step,
    rise = Math.max(2, Math.round(500 / step)),
    extra = new Float64Array(e.length); // change to each step
  let top = 0,
    low = e[0],
    found = false;
  for (let i = 1; i < e.length - rise * 3; i++) {
    low = Math.min(low, e[i]);
    if (e[i] - low > 3) {
      top = i;
      low = e[i];
    } else if (i - top > far && e[top] - low > 10) {
      found = true;
      const at = Math.max(top + 1, i - rise);
      let given = 0;
      for (let k = at; k < at + rise; k++) {
        const up = step * 0.012 - (e[k + 1] - e[k]);
        extra[k + 1] += up;
        given += up;
      }
      // Given back gently, so the ride still ends about where the land does.
      const back = Math.min(e.length - 1 - (at + rise), Math.round((2 * MILE) / step));
      for (let k = 1; k <= back; k++) extra[at + rise + k] -= given / back;
      i = at + rise;
      top = i;
      low = e[i];
    }
  }
  if (!found) return null;
  let sum = 0;
  return e.map((v, i) => Math.max(floor, v + (sum += extra[i])));
}
