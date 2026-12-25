import {test,expect} from '@playwright/test';

test('actual Explore artwork switches between calorie and virtual gear readouts without resizing artboard',async({page})=>{
 const panel=()=>page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  const text=selector=>svg?.querySelector('text[transform="'+selector+'"]')?.textContent?.trim();
  return {label:text('translate(52 739.9)'),value:text('translate(48 801.8)')};
 });
 await page.goto('/');
 await page.evaluate(()=>document.getElementById('stepRide').click());
 await expect(page.locator('object.pk-exact-artboard')).toHaveAttribute('data',/Explore\.svg/i);
 await expect.poll(async()=>(await panel()).label).toBe('CALORIES (EST.)');
 await expect.poll(async()=>(await panel()).value).toMatch(/^\d+ KCAL$/);

 await page.evaluate(()=>document.getElementById('stepSetup').click());
 await page.locator('[data-pk-shifting]').selectOption('virtual');
 await page.locator('[data-pk-action="up"]').click();
 await page.locator('[data-pk-action="continue"]').click();
 await expect.poll(async()=>(await panel()).label).toBe('VIRTUAL GEAR');
 await expect.poll(async()=>(await panel()).value).toBe('07 / 24');

 await page.evaluate(()=>document.getElementById('stepSetup').click());
 await page.locator('[data-pk-shifting]').selectOption('traditional');
 await page.locator('[data-pk-action="continue"]').click();
 await expect.poll(async()=>(await panel()).label).toBe('CALORIES (EST.)');
 await expect.poll(async()=>(await panel()).value).toMatch(/^\d+ KCAL$/);
});
