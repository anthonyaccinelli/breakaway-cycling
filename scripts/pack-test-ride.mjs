// Gathers the built test ride (/test-ride/) and the two games it rides into one folder that works
// on its own: node scripts/pack-test-ride.mjs <folder>, after `npm run build`.
// Where the folder is shown inside another page's frame, <object> is not allowed, and Spindlkin
// keeps its authored artboards in one. They are hidden behind its full-width screen on a ride, so
// here they are read and parsed instead of drawn.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';
const out = process.argv[2];
if (!out) throw Error('Where to? node scripts/pack-test-ride.mjs <folder>');
rmSync(out, { recursive: true, force: true });
mkdirSync(out + '/test-ride', { recursive: true });
for (const game of ['cq-autoplay', 'spindlkin'])
  cpSync('dist/' + game, out + '/' + game, { recursive: true, filter: path => !/cq-autoplay\/(index\.html|autoplay\.js)$/.test(path) });
const shim = `<script>{
const read = async o => {
  const url = o.getAttribute('data');
  if (!url || o.readUrl === url) return;
  o.readUrl = url;
  const doc = new DOMParser().parseFromString(await (await fetch(url)).text(), 'image/svg+xml');
  if (o.readUrl !== url) return;
  o.parsed = doc;
  o.dispatchEvent(new Event('load'));
};
Object.defineProperty(HTMLObjectElement.prototype, 'contentDocument', { configurable: true, get() { return this.parsed || null; } });
new MutationObserver(list => {
  for (const m of list) {
    if (m.type === 'attributes' && m.target.localName === 'object') read(m.target);
    for (const n of m.addedNodes) if (n.nodeType === 1) for (const o of n.localName === 'object' ? [n] : n.querySelectorAll('object')) read(o);
  }
}).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['data'] });
}</script>`;
const page = out + '/spindlkin/index.html';
writeFileSync(page, readFileSync(page, 'utf8').replace('</title>', '</title>' + shim));
cpSync('dist/test-ride/test-ride.js', out + '/test-ride/test-ride.js');
writeFileSync(out + '/index.html', readFileSync('dist/test-ride/index.html', 'utf8').replace('./test-ride.js', './test-ride/test-ride.js').replace('"/fonts/fonts.css"', '"fonts/fonts.css"'));
cpSync('dist/fonts', out + '/fonts', { recursive: true });
const ride = out + '/cq-autoplay/ride.html';
writeFileSync(ride, readFileSync(ride, 'utf8').replace('"/fonts/fonts.css"', '"../fonts/fonts.css"'));

// Fewer files: Pedalborn's modules become one, and Spindlkin reads the scenery the two share from
// Pedalborn's folder.
const quest = out + '/cq-autoplay/', own = ['ride-world.js', 'demo-storage.js', 'endless-road.js'];
await build({ entryPoints: [quest + 'game.js'], outfile: quest + 'all.js', bundle: true, format: 'esm', target: 'es2022', logLevel: 'error' });
for (const f of readdirSync(quest)) if ((f.endsWith('.js') && f !== 'all.js' && !own.includes(f)) || f.endsWith('.txt')) rmSync(quest + f);
writeFileSync(quest + 'game.js', readFileSync(quest + 'all.js'));
rmSync(quest + 'all.js');
const side = out + '/spindlkin/pedalkin/biomes/side';
cpSync(side, quest + 'road', { recursive: true });
rmSync(side, { recursive: true });
for (const f of readdirSync(out + '/spindlkin/assets')) {
  const path = out + '/spindlkin/assets/' + f;
  if (/\.woff2?$/.test(f)) rmSync(path); // the page's other fonts stand in
  else if (f.endsWith('.js')) writeFileSync(path, readFileSync(path, 'utf8').replaceAll('"pedalkin/biomes/side/"', '"../cq-autoplay/road/"'));
}
// Artwork of older screens that no ride shows.
for (const f of ['encounter-submitted-20261105.svg', 'encounter.svg', 'explore.svg', 'forest-from-illustrator.png', 'forest-placeholder.svg', 'forest.jpg', 'pedaldex-pineforest.svg', 'route-v2.svg', 'route-v3.svg', 'spindlkin-overlay-encounter.svg', 'combined-ride-devices.svg', 'biomes/coast-landscape.svg', 'biomes/desert-landscape.svg', 'biomes/mountain-landscape.svg'])
  rmSync(out + '/spindlkin/pedalkin/' + f, { force: true });
