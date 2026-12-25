import {test,expect} from '@playwright/test';

async function centeredTitle(page,selector){
 return page.evaluate(async selector=>{
  const obj=document.querySelector(selector);
  const svg=obj?.contentDocument?.documentElement;
  if(!svg)return null;
  await obj.contentDocument.fonts.ready;
  const title=[...svg.querySelectorAll('text')].find(t=>t.textContent?.trim()==='SPINDLKIN');
  if(!title)return null;
  const frame=svg.getBoundingClientRect(),text=title.getBoundingClientRect();
  if(!frame.width||!text.width)return null;
  return {delta:((text.left+text.right)-(frame.left+frame.right))/2,
   anchor:title.getAttribute('text-anchor'),viewBox:svg.getAttribute('viewBox')};
 },selector);
}
test('current Route artboard Spindlkin wordmark stays centered',async({page})=>{
 await page.goto('/');
 await expect(page.locator('object.pk-combined-art')).toBeVisible();
 await expect.poll(()=>centeredTitle(page,'object.pk-combined-art'),{timeout:15000}).not.toBeNull();
 const m=await centeredTitle(page,'object.pk-combined-art');
 expect(m.viewBox).toBe('0 0 1920 1080');
 expect(Math.abs(m.delta)).toBeLessThan(6);
});
test('Explore and Encounter artboards retain centered original wordmarks',async({page})=>{
 for(const preview of ['explore','encounter']){
  await page.goto('/?pedalkinPreview='+preview);
  await expect(page.locator('object.pk-exact-artboard')).toBeVisible();
  await expect.poll(()=>centeredTitle(page,'object.pk-exact-artboard'),{timeout:15000}).not.toBeNull();
  const m=await centeredTitle(page,'object.pk-exact-artboard');
  expect(m.viewBox).toBe('0 0 1920 1080');
  expect(Math.abs(m.delta)).toBeLessThan(6);
 }
});
