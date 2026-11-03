import {test,expect} from '@playwright/test';

test('public game artboards show Pedalkin on Route, Devices, Explore, and Encounter',async({page})=>{
 const inlineBrand=()=>page.evaluate(()=>{
  const svg=document.querySelector('svg.pk-v2-art,svg.pk-dev-art');
  return svg?Array.from(svg.querySelectorAll('text')).map(n=>n.textContent?.trim()).filter(Boolean):[];
 });
 const rideBrand=()=>page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  return svg?Array.from(svg.querySelectorAll('text')).map(n=>n.textContent?.trim()).filter(Boolean):[];
 });
 await page.goto('/');
 await expect.poll(async()=>(await inlineBrand()).includes('PEDALKIN'),{timeout:15000}).toBe(true);
 expect(await inlineBrand()).not.toContain('SPOKEMON');

 await page.locator('.pk-v2-nav-devices').click();
 await expect.poll(async()=>(await inlineBrand()).includes('PEDALKIN'),{timeout:15000}).toBe(true);
 expect(await inlineBrand()).not.toContain('SPOKEMON');

 await page.locator('[data-pk-action="continue"]').click();
 await expect(page.locator('object.pk-exact-artboard')).toHaveAttribute('data',/explore\.svg/,{timeout:15000});
 await expect.poll(async()=>(await rideBrand()).includes('PEDALKIN TRUST'),{timeout:15000}).toBe(true);
 expect(await rideBrand()).toContain('PEDALKIN');
 expect(await rideBrand()).not.toContain('SPOKEMON');

 await page.locator('.pk-ride-nav [data-pk-nav="devices"]').click();
 await page.locator('[data-pk-play-test]').click();
 await expect(page.locator('object.pk-exact-artboard')).toHaveAttribute('data',/encounter\.svg/,{timeout:15000});
 await expect.poll(async()=>(await rideBrand()).includes('PEDALKIN TRUST'),{timeout:15000}).toBe(true);
 expect(await rideBrand()).toContain('PEDALKIN');
 expect(await rideBrand()).not.toContain('SPOKEMON');
});
