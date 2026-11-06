import {test,expect} from '@playwright/test';

test('user Encounter-03 renders the unmodified SVG in live game with original hit targets',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?pedalkinPreview=encounter&artboard=encounter-03');
 await expect(page.locator('body')).toHaveAttribute('data-breakaway-screen','ride');
 const artwork=page.locator('object.pk-exact-artboard');
 await expect(artwork).toHaveAttribute('data','/pedalkin/encounter-submitted-20261105.svg');
 await expect.poll(()=>page.evaluate(()=>{
  const root=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  return root?.querySelectorAll('text').length||0;
 })).toBeGreaterThan(10);
 const details=await page.evaluate(()=>{
  const root=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  const text=Array.from(root?.querySelectorAll('text')||[]).map(el=>el.textContent);
  const linked=root?.querySelector('image')?.getAttributeNS('http://www.w3.org/1999/xlink','href');
  return {viewBox:root?.getAttribute('viewBox'),title:text.some(t=>t==='SPINDLKIN'),linked,texts:text};
 });
 expect(details.viewBox).toBe('0 0 1920 1080');
 expect(details.title).toBe(true);
 expect(details.linked).toBe('SETUP_EXPLORE_ENCOUNTER_Encounter-03-1.png');
 // This immutable legacy Illustrator export does not contain a Pedaldex label.
 // The clickable Pedaldex control is mounted by the current game UI.
 await expect(page.locator('.pk-hitspot.pk-journal')).toBeAttached();
 await expect(page.locator('.pk-hitspot.pk-buddy')).toBeAttached();
 await expect(page.locator('.pk-hitspot.pk-save')).toBeAttached();
 await page.screenshot({path:'test-results/user-supplied-encounter-03.png',fullPage:true});
 expect(errors).toEqual([]);
});
