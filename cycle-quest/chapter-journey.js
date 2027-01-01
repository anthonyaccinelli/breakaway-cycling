// Freeroam's chapter journey (owner, Dec 30: "like Spindlkin's biome journey"): one ride through
// the chapters in order, each with its own scenery, monsters and battle backdrops. Enemies keep
// scaling to the rider. Pure functions; nothing here is saved except the choice itself.
//
// A route of a set length visits more chapters the longer it is (Spindlkin's biome journey
// changes setting more often on longer routes), starting at the chapter the rider picks (owner,
// Dec 31: "so I'm not always starting on the coast") and going round after the last, with each change
// nudged a little either way by the route's seed so two routes don't change at the same place.
// An endless ride moves on a chapter every JOURNEY.endlessMiles and starts over after the last.

export const JOURNEY = Object.freeze({
  chapters: 5,
  endlessMiles: 6, // miles per chapter on an endless ride
  jitter: 0.15 // each change moves by up to this share of a chapter's stretch, either way
});
const METERS_PER_MILE = 1609.344;
// A chapter to start from: 1 unless it is a real chapter.
export const journeyStart = n => (Number.isInteger(n) && n >= 1 && n <= JOURNEY.chapters ? n : 1);
// The chapter `i` changes after `start`.
const after = (start, i) => ((journeyStart(start) - 1 + i) % JOURNEY.chapters) + 1;

// How many chapters a route of this many miles passes through.
export function journeyChapterCount(miles) {
  if (!(miles > 0)) return 1;
  if (miles < 5) return 2;
  if (miles < 15) return 3;
  if (miles < 30) return 4;
  return JOURNEY.chapters;
}

function seeded(seed) {
  let x = ((Number(seed) | 0) ^ 0x5f13a4cb) >>> 0 || 1;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return (x >>> 0) / 4294967296;
  };
}

// The journey's stops: [{ from (metres along the route), chapter }], from 0, in order.
export function chapterJourney(totalMeters, seed = 1, start = 1) {
  const miles = (Number(totalMeters) || 0) / METERS_PER_MILE,
    count = journeyChapterCount(miles),
    stops = [{ from: 0, chapter: journeyStart(start) }];
  if (count < 2) return stops;
  const rng = seeded(seed),
    each = totalMeters / count;
  for (let i = 1; i < count; i++) {
    const at = i * each + (rng() * 2 - 1) * JOURNEY.jitter * each;
    stops.push({ from: Math.round(at), chapter: after(start, i) });
  }
  return stops;
}

// The chapter at `meters` along the route. Endless: a chapter every endlessMiles, round again.
export function journeyChapterAt(
  meters,
  { totalMeters = 0, seed = 1, endless = false, start = 1 } = {}
) {
  const m = Math.max(0, Number(meters) || 0);
  if (endless) return after(start, Math.floor(m / (JOURNEY.endlessMiles * METERS_PER_MILE)));
  let chapter = journeyStart(start);
  for (const stop of chapterJourney(totalMeters, seed, start)) if (m >= stop.from) chapter = stop.chapter;
  return chapter;
}

// The stretches of the route between `fromMeters` and `toMeters`, each with its chapter:
// [{ from, to, chapter }], in metres along the route. For the road's biome stops.
export function journeyStretches(
  fromMeters,
  toMeters,
  { totalMeters = 0, seed = 1, endless = false, start = 1 } = {}
) {
  const from = Math.max(0, Number(fromMeters) || 0),
    to = Math.max(from, Number(toMeters) || 0),
    out = [];
  if (endless) {
    const len = JOURNEY.endlessMiles * METERS_PER_MILE;
    for (let a = Math.floor(from / len) * len; a < to; a += len)
      out.push({
        from: Math.max(from, a),
        to: Math.min(to, a + len),
        chapter: after(start, Math.floor(a / len))
      });
    return out.length ? out : [{ from, to, chapter: journeyChapterAt(from, { endless, start }) }];
  }
  const stops = chapterJourney(totalMeters, seed, start);
  stops.forEach((stop, i) => {
    const end = i + 1 < stops.length ? stops[i + 1].from : Infinity,
      a = Math.max(from, stop.from),
      b = Math.min(to, end);
    if (b > a) out.push({ from: a, to: b, chapter: stop.chapter });
  });
  return out.length ? out : [{ from, to, chapter: journeyChapterAt(from, { totalMeters, seed, start }) }];
}
