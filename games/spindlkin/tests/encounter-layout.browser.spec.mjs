import {test,expect} from '@playwright/test';

test('current Encounter preserves approved Illustrator art and the two-mile terrain view',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/?pedalkinPreview=encounter');
 const art=page.locator('object.pk-exact-artboard');
 await expect(art).toHaveAttribute('data',/Encounter\.svg/i);
 await expect.poll(()=>page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  return svg?.querySelector('#pk-submitted-encounter-profile')?.getAttribute('data-visible-miles');
 }),{timeout:15000}).toBe('2');
 const state=await page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard').contentDocument.documentElement;
  const profile=svg.querySelector('#pk-submitted-encounter-profile');
  const sprite=svg.querySelector('#pk-working-creature');
  return {viewBox:svg.getAttribute('viewBox'),profilePaths:profile?.querySelectorAll('path').length||0,
   sprite:!!sprite,legacyHud:!!svg.querySelector('#pk-game-progression'),
   hasBottomRightProfile:profile?.querySelector('rect')?.getAttribute('x')==='1335'};
 });
 expect(state.viewBox).toBe('0 0 1920 1080');
 expect(state.profilePaths).toBeGreaterThan(0);
 expect(state.sprite).toBe(true);
 expect(state.legacyHud).toBe(false);
 expect(state.hasBottomRightProfile).toBe(true);
 expect(errors).toEqual([]);
});
test('simulation-only encounter updates original challenge text without writing a real ride',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('spokemon-input-choice-v1','power'));
 await page.goto('/?pedalkinPreview=encounter');
 await expect.poll(()=>page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  return !!svg?.textContent?.includes('Stay steady');
 }),{timeout:15000}).toBe(true);
 const state=await page.evaluate(()=>({rides:localStorage.getItem('spokemon-rides-v1'),
  art:document.querySelector('object.pk-exact-artboard')?.getAttribute('data')}));
 expect(state.rides).toBeNull();
 expect(state.art).toMatch(/Encounter\.svg$/i);
});
