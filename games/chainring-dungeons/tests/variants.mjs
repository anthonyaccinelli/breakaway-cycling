// Boss variants: one boss fight per band (levels 11–150), every attack from the demo panel plus the
// new Sprint Check, then a sped-up fight. Fails on any page error or a missing variant.
// Run: python3 -m http.server 4442 & node tests/variants.mjs
import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://localhost:4442/index.html';
const errors = [], seen = [];
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const NAMES = ['Sharpened', 'Twin-Marked', 'Drumming', 'Haunted', 'Stormcalled', 'Ironclad', 'Siphoning', 'Twinned', 'Relentless', 'Bulwarked', 'Eclipsed', 'Unbound', 'Endless', 'Legendary'];
for (let band = 0; band < 15; band++) {
  const dl = band * 10 + 5, page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on('pageerror', e => errors.push('band ' + (band + 1) + ': ' + e.message));
  await page.addInitScript(d => localStorage.setItem('raid-me', JSON.stringify({ cls: ['tank', 'dps', 'healer'][d % 3], name: 'CI', ftp: 250, maxhr: 185, world: 'random', diff: 'medium', dl: d, warm: 'quick', picked: true })), dl);
  await page.goto(BASE + '?demo=1');
  await page.click('#pkCont'); await page.click('#go'); await page.waitForTimeout(600);
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (b) b.click(); }, sel);
  await click('#demo [data-a=boss]'); await page.waitForTimeout(800);
  const v = await page.evaluate(() => window.__variant());
  const want = band ? NAMES[band - 1] : null;
  if ((v && v.name) !== want) errors.push('band ' + (band + 1) + ': variant ' + (v && v.name) + ', expected ' + want);
  if (want && !(v.seg || '').startsWith(want + ' ')) errors.push('band ' + (band + 1) + ': boss name not prefixed: ' + v.seg);
  for (const ev of ['slam', 'mark', 'adds', 'shield', 'beat', 'wisps', 'sprint']) { await page.evaluate(e => { const b = document.querySelector('#demo [data-ev]'); if (b) { b.dataset.ev = e; b.click(); } }, ev); await page.waitForTimeout(1200); }
  await click('#spdctl button[data-s="10"]'); await page.waitForTimeout(12000);
  for (const a of ['stagger', 'hurt']) { await click(`#demo [data-a=${a}]`); await page.waitForTimeout(400); }
  await page.waitForTimeout(6000);
  seen.push((band + 1) + ':' + (v && v.name) + (v && v.vm.length ? '[' + v.vm.join(',') + ']' : ''));
  await page.close();
}
await browser.close();
console.log(seen.join(' '));
if (errors.length) { console.error('Variant test failed:\n' + errors.join('\n')); process.exit(1); }
console.log('Variant test passed: all 15 bands.');
