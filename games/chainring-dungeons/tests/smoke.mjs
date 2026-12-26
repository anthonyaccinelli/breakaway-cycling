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
  // buddies: each class rides with a different temperament (Spindlkin captures + the pet chosen on Spokebound home)
  const PET = { tank: 'shroomble', dps: 'krablegs', healer: 'dear' }[cls];
  await page.addInitScript(id => { localStorage.setItem('spokemon-caught-v1', JSON.stringify([{ id, count: 1, xp: 1200 }])); localStorage.setItem('ride-breakaway.pet.v1', id); }, PET);
  await page.addInitScript(c => localStorage.setItem('raid-me', JSON.stringify({ cls: c, name: 'CI', ftp: 260, maxhr: 185, world: c === 'dps' ? 'crypts' : 'random', diff: 'medium', dl: 1, warm: 'quick', subs: { tank: 'guardian', dps: 'rogue', healer: 'necro' }, picked: true })), cls);
  await page.goto(BASE + '?demo=1');
  await page.click('#pkCont');
  await page.click('#go');
  await page.waitForTimeout(800);
  const click = sel => page.evaluate(s => document.querySelector(s).click(), sel);
  await click('#demo [data-a=boss]'); await page.waitForTimeout(800);
  for (const ev of ['slam', 'mark', 'weak', 'adds', 'grip', 'shield', 'sanctuary', 'scorch', 'dodge', 'beat', 'wisps']) { await click(`#demo [data-ev=${ev}]`); await page.waitForTimeout(1500); }
  for (const a of ['hit', 'crit', 'stagger', 'bar', 'enrage', 'hurt']) { await click(`#demo [data-a=${a}]`); await page.waitForTimeout(500); }
  await click('#spdctl button[data-s="10"]'); await page.waitForTimeout(15000);
  // a big boss hit: a Shy buddy's Veil blocks it (once per phase); everyone else takes it
  const hitTaken = await page.evaluate(() => window.__petHit());
  if (cls === 'tank' && hitTaken !== 0) errors.push('tank: Veil did not block the big hit (' + hitTaken + ')');
  const pet = await page.evaluate(() => window.__petCheck && window.__petCheck());
  if (!pet || !pet.pet) errors.push(cls + ': buddy not riding along ' + JSON.stringify(pet));
  else if (!pet.hud) errors.push(cls + ': buddy not shown on the HUD');
  else if (!(pet.uses > 0)) errors.push(cls + ': buddy move never fired (' + pet.t + ')');
  await click('#demo [data-a=kill]'); await page.waitForTimeout(9000);
  // patch spec: the win pays XP into the shared character and opens the 2-minute next-chainring screen
  const after = await page.evaluate(() => ({
    res: !document.getElementById('result').hidden,
    nxd: !document.getElementById('nxd').hidden,
    rwd: document.getElementById('rwd').textContent,
    ch: JSON.parse(localStorage.getItem('ride-breakaway.character.v1') || '{}')
  }));
  if (!after.res) errors.push(cls + ': result screen not shown after the boss died');
  if (!after.nxd) errors.push(cls + ': next-chainring screen not shown after a win');
  if (!/XP/.test(after.rwd)) errors.push(cls + ': no XP shown on the result screen');
  if (!(after.ch.xp > 0)) errors.push(cls + ': shared character got no XP');
  if (!(after.ch.dungeon && after.ch.dungeon.cleared.includes(1))) errors.push(cls + ': 1T not recorded as cleared');
  // a real (non-test) ride is handed to Coach through the shared outbox
  const sent = await page.evaluate(async () => { const n = window.__coachHandoff(); await new Promise(r => setTimeout(r, 300));
    const l = await RideOutbox.list(); return { n, l: l.length, tcx: l[0] && /<Trackpoint>/.test(l[0].tcx), mode: l[0] && l[0].mode }; });
  if (sent.n >= 60 && !(sent.l === 1 && sent.tcx && sent.mode === 'wattbound')) errors.push(cls + ': ride not handed to Coach ' + JSON.stringify(sent));
  const trip = await page.evaluate(async () => ({ m: (await RideOutbox.list())[0].meters, rs: document.getElementById('rs').textContent, title: document.title, opt: document.querySelector('#dlv').options.length + document.querySelector('#dlv').options[149].textContent }));
  if (!(trip.m > 100) || !/^1T chainring/.test(trip.rs) || trip.title !== 'The Chainrings' || !/^150150T · Legend/.test(trip.opt)) errors.push(cls + ': distance or tier labels wrong ' + JSON.stringify(trip));
  if (sent.n < 60) errors.push(cls + ': fight too short to test the Coach handoff (' + sent.n + ' samples)');
  await page.evaluate(() => { const b = document.querySelector('#nxd [data-x=quit]'); if (b) b.click(); });
  await page.waitForTimeout(300);
  if (await page.evaluate(() => document.getElementById('lobby').hidden)) errors.push(cls + ': save and quit did not return to the lobby');
  // a win moves up one chainring; an earlier one can be picked again in the lobby; a loss stays put
  const step = await page.evaluate(() => { const s = document.getElementById('dlv'), up = [s.value, JSON.parse(localStorage.getItem('raid-me')).dl, s.options[0].disabled, s.disabled];
    s.value = '1'; s.dispatchEvent(new Event('change')); return up.concat(s.value, JSON.parse(localStorage.getItem('raid-me')).dl); });
  if (JSON.stringify(step) !== '["2",2,false,false,"1",1]') errors.push(cls + ': wrong chainring after a win ' + JSON.stringify(step));
  // a wipe before the boss: the Wiped card, then the next pull clears it
  await page.evaluate(() => { document.getElementById('go').click(); });
  await page.waitForTimeout(600);
  await page.evaluate(() => wipe('The whole party is down.')); await page.waitForTimeout(1300);
  const card = await page.evaluate(() => ({ on: !document.getElementById('wiped').hidden, txt: document.getElementById('wiped').textContent }));
  if (!card.on || !/Wiped/.test(card.txt) || !/0:1\d/.test(card.txt) || !/Wipes this run 1/.test(card.txt)) errors.push(cls + ': wiped card wrong ' + JSON.stringify(card));
  await page.evaluate(() => finish(false)); await page.waitForTimeout(300);
  if (await page.evaluate(() => !document.getElementById('wiped').hidden)) errors.push(cls + ': wiped card stayed up after leaving');
  await page.evaluate(() => { document.getElementById('result').hidden = true; document.getElementById('lobby').hidden = false; lobby(); });
  // losing to the boss: the party has fallen, with everyone's stats, then the lobby on Save and quit
  await page.evaluate(() => { document.getElementById('go').click(); });
  await page.waitForTimeout(500);
  await click('#demo [data-a=boss]'); await page.waitForTimeout(2500);
  await page.evaluate(() => finish(false, 'The whole party is down.')); await page.waitForTimeout(500);
  const lost = await page.evaluate(() => ({ on: !document.getElementById('fail').hidden, rows: document.querySelectorAll('#fail tbody tr').length,
    txt: document.getElementById('fail').textContent }));
  if (!lost.on || lost.rows !== 3 || !/Party Has Fallen/.test(lost.txt) || !/Damage dealt.*Healing.*Damage blocked.*Damage taken/.test(lost.txt) || !/% left/.test(lost.txt) || !/try again/.test(lost.txt))
    errors.push(cls + ': fallen-party screen wrong ' + JSON.stringify(lost).slice(0, 300));
  await click('#fail [data-x=quit]'); await page.waitForTimeout(300);
  if (await page.evaluate(() => document.getElementById('dlv').value) !== '1') errors.push(cls + ': a loss changed the chainring');
  if (await page.evaluate(() => document.getElementById('lobby').hidden)) errors.push(cls + ': save and quit after a loss did not return to the lobby');
  await page.close();
}
await browser.close();
if (errors.length) { console.error('Smoke test failed:\n' + errors.join('\n')); process.exit(1); }
console.log('Smoke test passed: 3 classes, 11 attacks, shared XP, buddies, Coach handoff, next-chainring screen, wiped card, fallen-party screen, 6 effects, sped-up fight, FIT encoder.');
