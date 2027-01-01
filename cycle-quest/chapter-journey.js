// Freeroam's places on the world map (owner, Dec 31; ride-world.js has the map itself). Each of
// the five chapters has its corner of it: coast, pine forest, red rocks, snowy mountains, and
// The Lair in the middle. A biome journey rides through them in the story's order from wherever
// the rider starts, with each place's scenery, monsters and battle backdrops; enemies keep
// scaling to the rider. Staying rides one place for as long as you like.
//
// A plan is { seed, mode, start, totalMeters, endless }: mode 'journey', 'stay' or 'epic' (the
// climb from the coast to the snow), start a chapter. Pure functions; only mode and start are saved.
import { layOnLand, PLACES, worldPlan } from '/api/cycle-quest?asset=ride-world.js';

const METERS_PER_MILE = 1609.344;
const CHAPTER_OF = Object.fromEntries(PLACES.map((place, i) => [place, i + 1]));
// A chapter to start from: 1 unless it is a real chapter.
export const journeyStart = n => (Number.isInteger(n) && n >= 1 && n <= PLACES.length ? n : 1);

function plan({ seed = 1, mode = 'journey', start = 1, totalMeters = 0, endless = false } = {}) {
  return worldPlan({
    seed,
    mode,
    start: PLACES[journeyStart(start) - 1],
    story: true,
    miles: endless || !(totalMeters > 0) ? Infinity : Math.round((totalMeters / METERS_PER_MILE) * 100) / 100
  });
}
// The chapter `meters` along the ride.
export const journeyChapterAt = (meters, ride = {}) =>
  CHAPTER_OF[plan(ride).placeAt(Math.max(0, Number(meters) || 0))];

// The stretches between `fromMeters` and `toMeters`, each with its chapter: [{ from, to, chapter }],
// in metres along the ride. For the road's biome stops.
export function journeyStretches(fromMeters, toMeters, ride = {}) {
  const from = Math.max(0, Number(fromMeters) || 0),
    to = Math.max(from, Number(toMeters) || 0),
    stops = plan(ride).stops(to),
    out = [];
  stops.forEach((stop, i) => {
    const a = Math.max(from, stop.from),
      b = Math.min(to, stops[i + 1]?.from ?? Infinity);
    if (b > a) out.push({ from: a, to: b, chapter: CHAPTER_OF[stop.place] });
  });
  return out.length ? out : [{ from, to, chapter: journeyChapterAt(from, ride) }];
}

// Steepest grade by terrain: the map's own hills never turn an easy ride into a steep one.
const STEEPEST = { flat: 5, rolling: 9 };
// A generated route laid on the land where its plan takes it: same length, same hills, but it
// climbs and drops as the map does. gainFeet: the ascent the rider asked for, or null.
export function onTheMap(route, { mode, start }, gainFeet = null) {
  const ride = { seed: route.seed, mode, start, totalMeters: route.distance, endless: route.endless },
    heights = layOnLand({
      hills: route.points.map(p => p.e),
      meters: route.distance,
      plan: plan(ride),
      flat: route.terrain === 'flat',
      gain: gainFeet === null ? null : gainFeet * 0.3048,
      max: STEEPEST[route.terrain] || 12
    });
  return {
    ...route,
    world: { mode, start },
    points: route.points.map((p, i) => ({ d: p.d, e: heights[i] })),
    gain: heights.reduce((sum, e, i) => sum + (i ? Math.max(0, e - heights[i - 1]) : 0), 0)
  };
}
