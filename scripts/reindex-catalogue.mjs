// Rebuilds public/catalogue/index.json from the GPX files already there, without
// tracing anything again. Same checks as build-catalogue.mjs.
import {readFile, writeFile} from 'node:fs/promises';
import {stats, parseGpx, limitGrade, gpxFile} from './catalogue-lib.mjs';
const FIX = process.argv.includes('--fix-cliffs');
const root = new URL('../', import.meta.url), OUT = new URL('public/catalogue/', root);
const {climbs} = JSON.parse(await readFile(new URL('data/catalogue-climbs.json', root), 'utf8'));
const routes = [], problems = [];
for (const c of climbs) {
  const xml = await readFile(new URL(c.id + '.gpx', OUT), 'utf8');
  if (!xml.includes('Elevation smoothed')) problems.push(c.id + ': not smoothed yet');
  let pts = parseGpx(xml);
  if (FIX) { const fixed = limitGrade(pts, c.maxGrade || 16); if (fixed !== pts) { pts = fixed; await writeFile(new URL(c.id + '.gpx', OUT), gpxFile(c.name, pts)); console.log('cliff fix: ' + c.id); } }
  const s = stats(pts);
  const kmTol = c.kind === 'rolling' ? .3 : .15, offKm = Math.abs(s.km - c.km) / c.km, offGain = c.gain ? Math.abs(s.gain - c.gain) / c.gain : 0, maxGrade = c.maxGrade || 16;
  if (s.steepest > maxGrade) problems.push(`${c.id}: steepest 100 m is ${s.steepest.toFixed(0)}%, above ${maxGrade}%`);
  if (offKm > kmTol || offGain > .2) problems.push(`${c.id}: traced ${s.km.toFixed(1)} km / ${Math.round(s.gain)} m, published ${c.km} km / ${c.gain ?? '?'} m`);
  routes.push({id: c.id, kind: c.kind || 'climb', name: c.name, from: c.from, country: c.country, region: c.region, continent: c.continent,
    km: +s.km.toFixed(1), gain: Math.round(s.gain), top: Math.round(s.top), grade: +(100 * (s.top - s.start) / (s.km * 1000)).toFixed(1), profile: s.profile,
    checked: offKm <= kmTol && offGain <= .2 && s.steepest <= maxGrade, steepest: +s.steepest.toFixed(1), section: c.section || null});
}
await writeFile(new URL('index.json', OUT), JSON.stringify({attribution: 'Routes © OpenStreetMap contributors, traced with BRouter', routes}, null, 1) + '\n');
console.log(routes.length + ' routes indexed.' + (problems.length ? '\nCheck these:\n' + problems.join('\n') : ' All pass.'));
