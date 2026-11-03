import {test,expect} from '@playwright/test';

test('actual Explore artwork switches between calorie and virtual gear readouts without resizing artboard',async({page})=>{
 const panel=()=>page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  const text=selector=>svg?.querySelector('text[transform="'+selector+'"]')?.textContent?.trim();
  return {label:text('translate(52 738.5)'),value:text('translate(48 778.5)')};
 });
 await page.goto('/');
 await page.locator('.pk-v2-nav-ride').click();
 await expect(page.locator('object.pk-exact-artboard')).toHaveAttribute('data',/explore\.svg/);
 await expect.poll(async()=>(await panel()).label).toBe('CALORIES (EST.)');
 await expect.poll(async()=>(await panel()).value).toMatch(/^\d+ KCAL$/);

 await page.locator('.pk-ride-nav [data-pk-nav="devices"]').click();
 await page.locator('[data-pk-shifting]').selectOption('virtual');
 await page.locator('[data-pk-action="up"]').click();
 await page.locator('[data-pk-action="continue"]').click();
 await expect.poll(async()=>(await panel()).label).toBe('VIRTUAL GEAR');
 await expect.poll(async()=>(await panel()).value).toBe('07 / 24');

 await page.locator('.pk-ride-nav [data-pk-nav="devices"]').click();
 await page.locator('[data-pk-shifting]').selectOption('traditional');
 await page.locator('[data-pk-action="continue"]').click();
 await expect.poll(async()=>(await panel()).label).toBe('CALORIES (EST.)');
 await expect.poll(async()=>(await panel()).value).toMatch(/^\d+ KCAL$/);
});
