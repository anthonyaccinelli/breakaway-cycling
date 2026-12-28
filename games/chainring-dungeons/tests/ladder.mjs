// The top chainrings: ridden in order from 101T, a win opens the next for good, and the third
// wipe before the boss ends the raid.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const BASE = process.env.BASE || 'http://localhost:4442/index.html';
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const page = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
const me = () => page.evaluate(() => JSON.parse(localStorage.getItem('raid-me')));
const open = async extra => {
  await page.goto(BASE + '?demo=1');
  await page.evaluate(x => localStorage.setItem('raid-me', JSON.stringify({ cls: 'dps', name: 'CI', ftp: 260, world: 'wilds', diff: 'medium', warm: 'quick', subs: { tank: 'guardian', dps: 'mage', healer: 'cleric' }, ...x })), extra);
  await page.goto(BASE + '?demo=1');
  await page.waitForTimeout(700);
};
const raid = async () => { await page.evaluate(() => start()); await page.waitForTimeout(400); };
const press = a => page.evaluate(x => document.querySelector(`#demo [data-a=${x}]`).click(), a);

await open({ dl: 150 });
let m = await me();
assert.deepEqual([m.dl, m.top], [101, 101], 'a new rider can go no higher than 101T');
assert(await page.evaluate(() => { const o = document.getElementById('dlv').options; return !o[100].disabled && o[101].disabled && /locked/.test(o[101].textContent); }));

await open({ dl: 120, top: 120 });
await raid(); await press('boss'); await page.waitForTimeout(900);
await page.reload(); await page.waitForTimeout(700);
m = await me();
assert.deepEqual([m.dl, m.top], [120, 120], 'leaving costs nothing');
await raid(); await press('boss'); await page.waitForTimeout(900); await press('wipe'); await page.waitForTimeout(1200);
m = await me();
assert.deepEqual([m.dl, m.top], [120, 120], 'unlocked stays unlocked after a loss');

await open({ dl: 119, top: 119 });
await raid(); await press('boss'); await page.waitForTimeout(900); await press('kill'); await page.waitForTimeout(9000);
m = await me();
assert.deepEqual([m.dl, m.top], [120, 120], 'a win opens the next one');
assert.match(await page.textContent('#rs'), /120T is open/);

await open({ dl: 120, top: 120 });
await raid();
await page.evaluate(() => { wipe('Down.'); wipe('Down.'); });
assert(await page.evaluate(() => document.getElementById('result').hidden), 'two wipes are only wipes');
await page.evaluate(() => { wipe('Down.'); });
await page.waitForTimeout(400);
assert(!(await page.evaluate(() => document.getElementById('result').hidden)), 'the third one ends the raid');
m = await me();
assert.deepEqual([m.dl, m.top], [120, 120]);

await open({ dl: 60, top: 130 });
await raid(); await press('boss'); await page.waitForTimeout(900); await press('wipe'); await page.waitForTimeout(1200);
m = await me();
assert.deepEqual([m.dl, m.top], [60, 130], 'losing a lower chainring costs nothing');
assert.deepEqual(errors, []);
await b.close();
console.log('Ladder test passed.');
