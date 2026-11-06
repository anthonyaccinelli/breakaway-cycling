import {test,expect} from '@playwright/test';

test('current public illustrator artboards display SPINDLKIN and never SPOKEMON',async({page})=>{
 const artText=selector=>page.evaluate(selector=>{
  const svg=document.querySelector(selector)?.contentDocument?.documentElement;
  return [...svg?.querySelectorAll('text')||[]].map(t=>t.textContent?.trim()).filter(Boolean);
 },selector);
 await page.goto('/');
 await expect(page.locator('object.pk-combined-art')).toBeVisible();
 await expect.poll(async()=>(await artText('object.pk-combined-art')).includes('SPINDLKIN'),{timeout:15000}).toBe(true);
 expect(await artText('object.pk-combined-art')).not.toContain('SPOKEMON');
 for(const preview of ['explore','encounter']){
  await page.goto('/?pedalkinPreview='+preview);
  await expect(page.locator('object.pk-exact-artboard')).toBeVisible();
  await expect.poll(async()=>(await artText('object.pk-exact-artboard')).includes('SPINDLKIN'),{timeout:15000}).toBe(true);
  expect(await artText('object.pk-exact-artboard')).not.toContain('SPOKEMON');
 }
});
