// Builds the route catalogue: traces each climb in data/catalogue-climbs.json on
// OpenStreetMap roads with BRouter (which adds elevation), saves the GPX under
// public/catalogue/, and writes public/catalogue/index.json for the app.
//
// Run by hand when the list changes: node scripts/build-catalogue.mjs [id ...]
// Routes © OpenStreetMap contributors (ODbL); elevation from BRouter's SRTM data.
import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const run = promisify(execFile);

const root = new URL('../', import.meta.url);
const OUT = new URL('public/catalogue/', root);
const {climbs} = JSON.parse(await readFile(new URL('data/catalogue-climbs.json', root), 'utf8'));
const only = new Set(process.argv.slice(2));
await mkdir(OUT, {recursive: true});

const R = 6371000, rad = d => d * Math.PI / 180;
const meters = (a, b) => {
  const dl = rad(b.lat - a.lat), dn = rad(b.lon - a.lon);
  const h = Math.sin(dl / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dn / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

/** Distance, climbing (with a little smoothing so GPS noise isn't counted) and a small profile for the list. */
export function stats(pts) {
  let d = 0; const dist = [0];
  for (let i = 1; i < pts.length; i++) { d += meters(pts[i - 1], pts[i]); dist.push(d); }
  const ele = pts.map((_, i) => {
    let s = 0, n = 0;
    for (let j = Math.max(0, i - 3); j <= Math.min(pts.length - 1, i + 3); j++) { s += pts[j].ele; n++; }
    return s / n;
  });
  let gain = 0;
  for (let i = 1; i < ele.length; i++) if (ele[i] > ele[i - 1]) gain += ele[i] - ele[i - 1];
  const profile = Array.from({length: 48}, (_, k) => {
    const target = d * k / 47; let i = dist.findIndex(x => x >= target); if (i < 0) i = ele.length - 1;
    return Math.round(ele[i]);
  });
  return {km: d / 1000, gain, top: Math.max(...ele), start: ele[0], profile};
}

// BRouter writes lon before lat; read the attributes in either order.
const parse = xml => [...xml.matchAll(/<trkpt([^>]*)>\s*(?:<ele>([-\d.]+)<\/ele>)?/g)].map(m => ({
  lat: +(m[1].match(/lat="([-\d.]+)"/) || [])[1], lon: +(m[1].match(/lon="([-\d.]+)"/) || [])[1], ele: m[2] === undefined ? NaN : +m[2],
})).filter(p => Number.isFinite(p.lat) && Number.isFinite(p.lon) && Number.isFinite(p.ele));

let index = [];
try { index = JSON.parse(await readFile(new URL('index.json', OUT), 'utf8')).routes || []; } catch { /* first build */ }
const problems = [];
for (const c of climbs) {
  if (only.size && !only.has(c.id)) continue;
  const lonlats = c.points.map(([lat, lon]) => lon + ',' + lat).join('|');
  const url = `https://brouter.de/brouter?lonlats=${lonlats}&profile=${c.profile || 'fastbike'}&alternativeidx=0&format=gpx`;
  let xml;
  try {
    // curl, so the request goes through this machine's proxy settings; BRouter can take a minute on long climbs.
    for (let attempt = 0; ; attempt++) {
      try { ({stdout: xml} = await run('curl', ['-sS', '--fail', '--max-time', '180', url], {maxBuffer: 64 * 1024 * 1024})); break; }
      catch (e) { if (attempt >= 2) throw e; await new Promise(r => setTimeout(r, 8000)); } // the free server turns busy callers away; wait and retry
    }
    if (!xml.includes('<trkpt')) throw new Error(xml.slice(0, 120));
  } catch (e) { problems.push(c.id + ': ' + e.message); continue; }
  let pts = parse(xml);
  // trim: the summit is right but the start town lies before the climb, so keep only the last published km.
  if (c.trim) { let d = 0, i = pts.length - 1; while (i > 0 && d < c.km * 1000) { d += meters(pts[i - 1], pts[i]); i--; } pts = pts.slice(i); }
  if (pts.length < 2) { problems.push(c.id + ': no elevation in the trace'); continue; }
  const s = stats(pts);
  const gpx = `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Spokebound route catalogue" xmlns="http://www.topografix.com/GPX/1/1"><metadata><name>${c.name}</name><copyright author="OpenStreetMap contributors"><license>https://opendatacommons.org/licenses/odbl/</license></copyright></metadata><trk><name>${c.name}</name><trkseg>` +
    pts.map(p => `<trkpt lat="${p.lat}" lon="${p.lon}"><ele>${p.ele}</ele></trkpt>`).join('') + '</trkseg></trk></gpx>\n';
  await writeFile(new URL(c.id + '.gpx', OUT), gpx);
  const offKm = Math.abs(s.km - c.km) / c.km, offGain = c.gain ? Math.abs(s.gain - c.gain) / c.gain : 0;
  const kmTol = c.kind === 'rolling' ? .3 : .15; // a rolling route's published length is rougher than a climb's
  if (offKm > kmTol || offGain > .2) problems.push(`${c.id}: traced ${s.km.toFixed(1)} km / ${Math.round(s.gain)} m, published ${c.km} km / ${c.gain ?? '?'} m`);
  const entry = {id: c.id, kind: c.kind || 'climb', name: c.name, from: c.from, country: c.country, region: c.region, continent: c.continent,
    km: +s.km.toFixed(1), gain: Math.round(s.gain), top: Math.round(s.top), grade: +(100 * (s.top - s.start) / (s.km * 1000)).toFixed(1), profile: s.profile,
    checked: offKm <= kmTol && offGain <= .2, section: c.section || null};
  index = index.filter(x => x.id !== c.id).concat(entry);
  console.log(`${c.id.padEnd(22)} ${s.km.toFixed(1).padStart(5)} km ${String(Math.round(s.gain)).padStart(5)} m   (published ${c.km} km, ${c.gain ?? '?'} m)`);
  await new Promise(r => setTimeout(r, 1200)); // be gentle with the free server
}
const order = climbs.map(c => c.id);
index.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
await writeFile(new URL('index.json', OUT), JSON.stringify({attribution: 'Routes © OpenStreetMap contributors, traced with BRouter', routes: index}, null, 1) + '\n');
console.log(problems.length ? '\nCheck these:\n' + problems.join('\n') : '\nAll routes match their published figures.');
