import {test,expect} from '@playwright/test';

test('copied numeric seed restores the same generated elevation route after refresh',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 const home=page.locator('.pk-combined');
 await expect(home).toBeVisible();
 await expect(home.locator('[data-combined-lock]')).toHaveCount(0);
 await home.locator('[data-combined-miles]').fill('13.5');
 await home.locator('[data-combined-gain]').fill('1750');
 await home.locator('[data-combined-action="generate"]').click();
 const seed=await home.locator('[data-combined-seed]').inputValue();
 expect(Number(seed)).toBeGreaterThan(0);
 const first=await page.evaluate(()=>{
  const engine=document.getElementById('studioLiveChart');
  return {
   profile:engine?.querySelector('svg')?.outerHTML,
   gain:document.getElementById('studioPreviewGain')?.textContent,
   length:document.getElementById('studioPreviewMiles')?.textContent,
  };
 });
 expect(first.profile).toMatch(/<svg/);
 expect(first.gain).toMatch(/ft/);
 await page.reload();
 const input=page.locator('.pk-combined [data-combined-seed]');
 await expect(input).toBeVisible();
 await input.fill(seed);
 await input.press('Enter');
 await expect(page.locator('.pk-combined [data-combined-miles]')).toHaveValue('13.5');
 await expect(input).toHaveValue(seed);
 const second=await page.evaluate(()=>{
  const engine=document.getElementById('studioLiveChart');
  return {
   profile:engine?.querySelector('svg')?.outerHTML,
   gain:document.getElementById('studioPreviewGain')?.textContent,
   length:document.getElementById('studioPreviewMiles')?.textContent,
  };
 });
 expect(second).toEqual(first);
 expect(errors).toEqual([]);
});

test('manually pasted unknown seed generates an actual seeded route without Lock',async({page})=>{
 await page.goto('/');
 const input=page.locator('.pk-combined [data-combined-seed]');
 await input.fill('481025');
 await input.press('Enter');
 await expect(input).toHaveValue('481025');
 const output=await page.evaluate(()=>document.getElementById('studioLiveChart')?.querySelector('svg')?.outerHTML);
 expect(output).toMatch(/<svg/);
 await page.reload();
 const next=page.locator('.pk-combined [data-combined-seed]');
 await next.fill('481025');
 await next.press('Enter');
 await expect(next).toHaveValue('481025');
});

// Owner, Jan 1: "at the end of a ride, give a route seed that can be shared". The finished-ride card
// shows it; on another computer, with nothing saved, it brings back the same road.
test('a seed from a finished ride gives someone else the same route',async({page,browser})=>{
 const profile=p=>p.evaluate(()=>document.getElementById('studioLiveChart').innerHTML+document.getElementById('studioPreviewMiles').textContent+document.body.dataset.spindlkinBiomeMode);
 await page.goto('/?pedalkinPreview=finish');
 const row=page.locator('.pk-finish-seed');
 await expect(row).toBeVisible({timeout:20000});
 const seed=await row.locator('b').textContent(),want=await profile(page);
 expect(seed).toMatch(/^[0-9A-Z]{4}(-[0-9A-Z]{1,4})+$/);
 const other=await browser.newContext(),friend=await other.newPage();
 await friend.goto('/');
 const input=friend.locator('.pk-combined [data-combined-seed]');
 await friend.evaluate(()=>document.querySelector('[data-combined-mode="journey"]').click());
 await input.fill(seed.toLowerCase());await input.press('Enter');
 await expect.poll(()=>profile(friend)).toBe(want);
 // One wrong letter is caught and the route stays.
 await input.fill((seed[6]==='4'?seed.slice(0,6)+'5':seed.slice(0,6)+'4')+seed.slice(7));await input.press('Enter');
 await expect(friend.locator('[data-combined-notice]')).toContainText('not right');
 expect(await profile(friend)).toBe(want);
 await other.close();
});
