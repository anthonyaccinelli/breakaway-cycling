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
  await page.addInitScript(c => localStorage.setItem('raid-me', JSON.stringify({ cls: c, name: 'CI', ftp: 250, maxhr: 185, world: c === 'dps' ? 'crypts' : 'random', diff: 'medium', dl: 1, warm: 'quick', subs: { tank: 'guardian', dps: 'rogue', healer: 'necro' }, picked: true })), cls);
  await page.goto(BASE + '?demo=1');
  await page.click('#pkCont');
  await page.click('#go');
  await page.waitForTimeout(800);
  const click = sel => page.evaluate(s => document.querySelector(s).click(), sel);
  await click('#demo [data-a=boss]'); await page.waitForTimeout(800);
  for (const ev of ['slam', 'mark', 'weak', 'adds', 'grip', 'shield', 'sanctuary', 'scorch', 'dodge', 'beat', 'wisps']) { await click(`#demo [data-ev=${ev}]`); await page.waitForTimeout(1500); }
  for (const a of ['hit', 'crit', 'stagger', 'bar', 'enrage', 'hurt']) { await click(`#demo [data-a=${a}]`); await page.waitForTimeout(500); }
  await click('#spdctl button[data-s="10"]'); await page.waitForTimeout(15000);
  await click('#demo [data-a=kill]'); await page.waitForTimeout(9000);
  // patch spec: the win pays XP into the shared character and opens the 2-minute next-dungeon screen
  const after = await page.evaluate(() => ({
    res: !document.getElementById('result').hidden,
    nxd: !document.getElementById('nxd').hidden,
    rwd: document.getElementById('rwd').textContent,
    ch: JSON.parse(localStorage.getItem('ride-breakaway.character.v1') || '{}')
  }));
  if (!after.res) errors.push(cls + ': result screen not shown after the boss died');
  if (!after.nxd) errors.push(cls + ': next-dungeon screen not shown after a win');
  if (!/XP/.test(after.rwd)) errors.push(cls + ': no XP shown on the result screen');
  if (!(after.ch.xp > 0)) errors.push(cls + ': shared character got no XP');
  if (!(after.ch.dungeon && after.ch.dungeon.cleared.includes(1))) errors.push(cls + ': dungeon level 1 not recorded as cleared');
  // a real (non-test) ride is handed to Coach through the shared outbox
  const sent = await page.evaluate(async () => { const n = window.__coachHandoff(); await new Promise(r => setTimeout(r, 300));
    const l = await RideOutbox.list(); return { n, l: l.length, tcx: l[0] && /<Trackpoint>/.test(l[0].tcx), mode: l[0] && l[0].mode }; });
  if (sent.n >= 60 && !(sent.l === 1 && sent.tcx && sent.mode === 'wattbound')) errors.push(cls + ': ride not handed to Coach ' + JSON.stringify(sent));
  if (sent.n < 60) errors.push(cls + ': fight too short to test the Coach handoff (' + sent.n + ' samples)');
  await page.evaluate(() => { const b = document.querySelector('#nxd [data-x=quit]'); if (b) b.click(); });
  await page.waitForTimeout(300);
  if (await page.evaluate(() => document.getElementById('lobby').hidden)) errors.push(cls + ': save and quit did not return to the lobby');
  await page.close();
}
await browser.close();
if (errors.length) { console.error('Smoke test failed:\n' + errors.join('\n')); process.exit(1); }
console.log('Smoke test passed: 3 classes, 11 attacks, shared XP, Coach handoff, next-dungeon screen, 6 effects, sped-up fight, FIT encoder.');
