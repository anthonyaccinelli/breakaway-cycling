import {test,expect} from '@playwright/test';

// The original Harmony title overlay predates the three approved Illustrator
// artboards; the current player screen must not draw that legacy decoration.
test('new Explore artboard stays untouched by retired Harmony-title overlay',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?pedalkinPreview=harmony');
 const art=page.locator('object.pk-exact-artboard');
 await expect(art).toHaveAttribute('data',/Explore\.svg/i);
 await expect.poll(()=>page.evaluate(()=>document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement?.localName)).toBe('svg');
 const actual=await page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard').contentDocument.documentElement;
  return {viewBox:svg.getAttribute('viewBox'),legacyTitleOverlays:svg.querySelectorAll('#pk-harmony-title-overlay').length,
   title:[...svg.querySelectorAll('text')].some(t=>t.textContent?.trim()==='SPINDLKIN')};
 });
 expect(actual).toEqual({viewBox:'0 0 1920 1080',legacyTitleOverlays:0,title:true});
 expect(errors).toEqual([]);
});
