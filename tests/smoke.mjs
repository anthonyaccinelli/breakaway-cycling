// Smoke test: every class, every attack and effect from the demo panel, then a sped-up fight.
// Fails on any page error. Run: python3 -m http.server 4442 & node tests/smoke.mjs
import { chromium } from 'playwright';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const BASE = process.env.BASE || 'http://localhost:4442/index.html';
const errors = [];
const { encode } = require('../fit-export.js');
{ const t0 = 1797000000, s = []; for (let i = 0; i < 120; i++) s.push({ t: t0 + i, w: 200 + i, c: 90, hr: 130 });
  const { bytes } = encode(s); if (String.fromCharCode(...bytes.slice(8, 12)) !== '.FIT') errors.push('FIT header missing'); }
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
for (const cls of ['tank', 'dps', 'healer']) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on('pageerror', e => errors.push(cls + ': ' + e.message));
  await page.addInitScript(c => localStorage.setItem('raid-me', JSON.stringify({ cls: c, name: 'CI', ftp: 250, maxhr: 185, world: 'random', diff: 'medium', warm: 'quick', subs: { tank: 'guardian', dps: 'rogue', healer: 'necro' }, picked: true, ok: { char: 1, dun: 1, raid: 1 } })), cls);
  await page.goto(BASE + '?demo=1');
  await page.click('#pkCont');
  await page.click('#go');
  await page.waitForTimeout(800);
  const click = sel => page.evaluate(s => document.querySelector(s).click(), sel);
  await click('#demo [data-a=boss]'); await page.waitForTimeout(800);
  for (const ev of ['slam', 'mark', 'weak', 'adds', 'grip', 'shield', 'sanctuary', 'scorch', 'dodge', 'beat']) { await click(`#demo [data-ev=${ev}]`); await page.waitForTimeout(1500); }
  for (const a of ['hit', 'crit', 'stagger', 'bar', 'enrage', 'hurt']) { await click(`#demo [data-a=${a}]`); await page.waitForTimeout(500); }
  await click('#spdctl button[data-s="10"]'); await page.waitForTimeout(15000);
  await click('#demo [data-a=kill]'); await page.waitForTimeout(4000);
  await page.close();
}
await browser.close();
if (errors.length) { console.error('Smoke test failed:\n' + errors.join('\n')); process.exit(1); }
console.log('Smoke test passed: 3 classes, 10 attacks, 6 effects, sped-up fight, FIT encoder.');
