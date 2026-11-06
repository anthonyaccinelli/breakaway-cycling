import {test,expect} from '@playwright/test';

test('approved Explore leaves forest visible behind live colored elevation and rider',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?pedalkinPreview=explore');
 const artwork=page.locator('object.pk-exact-artboard');
 await expect(artwork).toHaveAttribute('data',/Explore\.svg/i);
 await expect.poll(()=>page.evaluate(()=>{
  const stage=document.querySelector('.pk-game-dynamic-art');
  return stage?.querySelectorAll('path').length||0;
 }),{timeout:15000}).toBeGreaterThan(0);
 const state=await page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  const chart=document.querySelector('.pk-game-dynamic-art');
  const img=svg?.querySelector('image');
  return {forest:img?.getAttribute('href')||'',clip:img?.getAttribute('clip-path')||'',
   viewBox:svg?.getAttribute('viewBox'),
   paths:chart?.querySelectorAll('path').length||0,
   rider:!!chart?.querySelector('circle'),
   darkCover:Array.from(chart?.querySelectorAll('rect')||[]).some(r=>r.getAttribute('fill')==='#102e35'&&Number(r.getAttribute('width'))>1000)
  };
 });
 expect(state.viewBox).toBe('0 0 1920 1080');
 expect(state.forest).toContain('forest-from-illustrator.png');
 expect(state.clip).toContain('pk-submitted-landscape-clip');
 expect(state.paths).toBeGreaterThan(0);
 expect(state.rider).toBe(true);
 expect(state.darkCover).toBe(false);
 expect(errors).toEqual([]);
});
