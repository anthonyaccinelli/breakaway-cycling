// Shared by build-catalogue.mjs and smooth-catalogue.mjs.
const R = 6371000, rad = d => d * Math.PI / 180;
export const meters = (a, b) => {
  const dl = rad(b.lat - a.lat), dn = rad(b.lon - a.lon);
  const h = Math.sin(dl / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dn / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
const along = pts => { let d = 0; return pts.map((p, i) => (i && (d += meters(pts[i - 1], p)), d)); };

export const SMOOTH_METERS = 200;
const STEP = 10; // meters between resampled points

/**
 * Elevation along the road, cleaned for riding indoors. The track is resampled
 * every 10 m (its points are uneven: tight in hairpins, sparse on straights), then:
 * 1. a running median over `spike` meters removes bad points (bridges, tunnels,
 *    gaps in the height data), which rise and fall back within a few hundred meters;
 *    a steady climb passes through a median unchanged;
 * 2. a weighted average over 200 m removes the small steps the height data comes in,
 *    which show as false flats and spikes.
 * The result is read back onto the original points.
 */
export function smoothElevation(pts, window = SMOOTH_METERS, spike = 400) {
  if (pts.length < 3) return pts;
  const d = along(pts), total = d.at(-1), n = Math.max(2, Math.ceil(total / STEP) + 1);
  const raw = new Float64Array(n);
  for (let k = 0, i = 0; k < n; k++) {
    const x = Math.min(total, k * STEP);
    while (i < pts.length - 2 && d[i + 1] < x) i++;
    const t = d[i + 1] > d[i] ? (x - d[i]) / (d[i + 1] - d[i]) : 0;
    raw[k] = pts[i].ele + (pts[i + 1].ele - pts[i].ele) * Math.max(0, Math.min(1, t));
  }
  const mh = Math.max(1, Math.round(spike / 2 / STEP)), med = new Float64Array(n);
  for (let k = 0; k < n; k++) {
    const h = Math.min(mh, k, n - 1 - k); // narrower near the ends, so the start and the top keep their height
    const part = Array.from(raw.subarray(k - h, k + h + 1)).sort((x, y) => x - y);
    med[k] = part[part.length >> 1];
  }
  const sh = Math.max(1, Math.round(window / 2 / STEP)), sm = new Float64Array(n);
  for (let k = 0; k < n; k++) {
    let s = 0, w = 0;
    const h = Math.min(sh, k, n - 1 - k);
    for (let j = k - h; j <= k + h; j++) { const q = 1 - Math.abs(j - k) / (sh + 1); s += med[j] * q; w += q; }
    sm[k] = s / w;
  }
  return pts.map((p, i) => {
    const x = d[i] / STEP, k = Math.min(n - 2, Math.floor(x)), t = x - k;
    return {...p, ele: Math.round((sm[k] + (sm[k + 1] - sm[k]) * t) * 10) / 10};
  });
}

/** Kept for older callers: smoothing now removes spikes itself. */
export const despike = pts => pts;

/** Distance, climbing, high point, steepest 100 m and a small profile for the list. */
export function stats(pts) {
  const dist = along(pts), d = dist.at(-1), ele = pts.map(p => p.ele);
  let gain = 0;
  for (let i = 1; i < ele.length; i++) if (ele[i] > ele[i - 1]) gain += ele[i] - ele[i - 1];
  let steepest = 0;
  for (let i = 0, j = 0; i < pts.length; i++) {
    while (j < pts.length - 1 && dist[j] - dist[i] < 100) j++;
    if (dist[j] - dist[i] >= 100) steepest = Math.max(steepest, 100 * (ele[j] - ele[i]) / (dist[j] - dist[i]));
  }
  const profile = Array.from({length: 48}, (_, k) => {
    const target = d * k / 47; let i = dist.findIndex(x => x >= target); if (i < 0) i = ele.length - 1;
    return Math.round(ele[i]);
  });
  return {km: d / 1000, gain, top: Math.max(...ele), start: ele[0], steepest, profile};
}

// BRouter writes lon before lat; read the attributes in either order.
export const parseGpx = xml => [...xml.matchAll(/<trkpt([^>]*)>\s*(?:<ele>([-\d.]+)<\/ele>)?/g)].map(m => ({
  lat: +(m[1].match(/lat="([-\d.]+)"/) || [])[1], lon: +(m[1].match(/lon="([-\d.]+)"/) || [])[1], ele: m[2] === undefined ? NaN : +m[2],
})).filter(p => Number.isFinite(p.lat) && Number.isFinite(p.lon) && Number.isFinite(p.ele));

export const gpxFile = (name, pts) => `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Spokebound route catalogue" xmlns="http://www.topografix.com/GPX/1/1"><metadata><name>${name}</name><desc>Elevation smoothed over ${SMOOTH_METERS} m</desc><copyright author="OpenStreetMap contributors"><license>https://opendatacommons.org/licenses/odbl/</license></copyright></metadata><trk><name>${name}</name><trkseg>` +
  pts.map(p => `<trkpt lat="${p.lat}" lon="${p.lon}"><ele>${p.ele}</ele></trkpt>`).join('') + '</trkseg></trk></gpx>\n';

/**
 * Where the road runs along a cliff, the height data (about a 30 m grid) picks up
 * the drop beside it: 40% "pitches" on roads like Chapman's Peak Drive. Any 100 m
 * steeper than `cap` percent is redrawn as a straight line between the good
 * elevations either side (300 m margin). Real steep pitches under the cap are kept.
 */
export function limitGrade(pts, cap = 20, margin = 300) {
  if (pts.length < 3) return pts;
  const d = along(pts), total = d.at(-1), n = Math.max(2, Math.ceil(total / STEP) + 1);
  let e = new Float64Array(n);
  for (let k = 0, i = 0; k < n; k++) {
    const x = Math.min(total, k * STEP);
    while (i < pts.length - 2 && d[i + 1] < x) i++;
    const t = d[i + 1] > d[i] ? (x - d[i]) / (d[i + 1] - d[i]) : 0;
    e[k] = pts[i].ele + (pts[i + 1].ele - pts[i].ele) * Math.max(0, Math.min(1, t));
  }
  const span = 100 / STEP, m = Math.round(margin / STEP);
  let changed = false;
  for (let pass = 0; pass < 6; pass++) {
    const bad = new Uint8Array(n);
    let any = false;
    for (let k = 0; k + span < n; k++) if (Math.abs(e[k + span] - e[k]) / 100 * 100 > cap) { any = true; for (let j = Math.max(0, k - m); j <= Math.min(n - 1, k + span + m); j++) bad[j] = 1; }
    if (!any) break;
    changed = true;
    for (let k = 0; k < n;) {
      if (!bad[k]) { k++; continue; }
      let a = k; while (k < n && bad[k]) k++; const b = k; // [a, b) is bad
      const lo = a > 0 ? a - 1 : b < n ? b : 0, hi = b < n ? b : lo;
      for (let j = a; j < b; j++) e[j] = hi === lo ? e[lo] : e[lo] + (e[hi] - e[lo]) * (j - lo) / (hi - lo);
    }
  }
  if (!changed) return pts;
  return pts.map((p, i) => {
    const x = d[i] / STEP, k = Math.min(n - 2, Math.floor(x)), t = x - k;
    return {...p, ele: Math.round((e[k] + (e[k + 1] - e[k]) * t) * 10) / 10};
  });
}
