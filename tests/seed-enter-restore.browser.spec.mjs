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
