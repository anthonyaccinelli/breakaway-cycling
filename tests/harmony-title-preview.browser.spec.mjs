import {test,expect} from '@playwright/test';
test('actual Explore SVG gets only a clipped title-backing meter; full state is rainbow',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?pedalkinPreview=harmony');
 await expect(page.locator('body')).toHaveAttribute('data-breakaway-screen','ride');
 await expect(page.locator('object.pk-exact-artboard')).toBeVisible();
 await page.waitForFunction(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  return !!svg?.querySelector('#pk-harmony-title-overlay');
 });
 const result=await page.evaluate(async()=>{
  const {paintHarmonyBehindTitle}=await import('/src/pedalkin-harmony-title.ts');
  const svg=document.querySelector('object.pk-exact-artboard').contentDocument.documentElement;
  paintHarmonyBehindTitle(svg,75);
  const overlay=svg.querySelector('#pk-harmony-title-overlay');
  const fill=svg.querySelector('#pk-harmony-title-fill');
  const partial={width:Number(fill.getAttribute('width')),rainbow:svg.querySelector('#pk-harmony-title-rainbow').classList.contains('pk-full')};
  paintHarmonyBehindTitle(svg,100);
  return {partial,full:svg.querySelector('#pk-harmony-title-rainbow').classList.contains('pk-full'),
   title:svg.querySelector('#pk-harmony-front-title')?.textContent,
   correctLayering: overlay.compareDocumentPosition(svg.querySelector('rect[x="746.3"][width="427.3"]')) & Node.DOCUMENT_POSITION_FOLLOWING,
   titleAboveBorder: svg.querySelector('rect[x="746.3"][width="427.3"]').compareDocumentPosition(svg.querySelector('#pk-harmony-front-title')) & Node.DOCUMENT_POSITION_FOLLOWING,
   clipRect:overlay.querySelector('#pk-harmony-title-clip rect')?.getAttribute('width'),
   count:svg.querySelectorAll('#pk-harmony-title-overlay').length};
 });
 expect(result.partial.width).toBeCloseTo(427.3*.75,1);
 expect(result.partial.rainbow).toBe(false);
 expect(result.full).toBe(true);
 expect(result.title).toBe('PEDALKIN');
 expect(result.correctLayering).toBeTruthy();
 expect(result.titleAboveBorder).toBeTruthy();
 expect(result.clipRect).toBe('427.3');
 expect(result.count).toBe(1);
 expect(errors).toEqual([]);
});
