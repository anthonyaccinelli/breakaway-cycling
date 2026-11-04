import {test,expect} from '@playwright/test';

// The preview must use the shipped Illustrator SVG, not an image-generation mockup.
test('encounter preview renders original artwork with bounded live effort bar and elevation',async({page})=>{
 const pageErrors=[];page.on('pageerror',e=>pageErrors.push(e.message));
 await page.goto('/?pedalkinPreview=encounter');
 await expect(page.locator('body')).toHaveAttribute('data-breakaway-screen','ride');
 await expect(page.locator('object.pk-exact-artboard')).toHaveAttribute('data',/encounter\.svg/);
 await expect.poll(()=>page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  return svg?.querySelector('#pk-game-progression')?.querySelectorAll('path').length||0;
 }),{timeout:12000}).toBeGreaterThanOrEqual(2);
 const state=await page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  const hud=svg?.querySelector('#pk-game-progression');
  const texts=Array.from(hud?.querySelectorAll('text')||[]).map(t=>t.textContent||'');
  const rectangles=Array.from(hud?.querySelectorAll('rect')||[]).map(r=>({
   x:Number(r.getAttribute('x')),y:Number(r.getAttribute('y')),width:Number(r.getAttribute('width'))
  }));
  return {viewBox:svg?.getAttribute('viewBox'),texts,rectangles,artboard:document.querySelector('object.pk-exact-artboard')?.getAttribute('data')};
 });
 expect(state.artboard).toBe('/pedalkin/encounter.svg');
 expect(state.texts.some(t=>t.includes('GRADE'))).toBe(true);
 expect(await page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  const track=svg?.querySelector('#pk-tame-gauge > rect');
  return track?.getAttribute('x')==='474'&&track?.getAttribute('width')==='972';
 })).toBe(true);
 expect(state.rectangles.some(r=>r.y===859&&r.x===1336&&r.width===536)).toBe(true);
 expect(await page.evaluate(()=>!!document.querySelector('object.pk-exact-artboard')?.contentDocument?.querySelector('rect.st17[x="380"][y="110.7"]'))).toBe(false);
 // Enforce the original cream frame as a true containment boundary.
 expect(state.rectangles.filter(r=>r.y===859&&r.x===1336).every(r=>r.x>=1318&&r.x+r.width<=1890)).toBe(true);
 expect(await page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  const hud=svg?.querySelector('#pk-game-progression');
  return !!hud?.querySelector('#pk-encounter-terrain-clip')&&
    !!hud?.querySelector('g[clip-path="url(#pk-encounter-terrain-clip)"]');
 })).toBe(true);
 expect(pageErrors).toEqual([]);
 await page.screenshot({path:'test-results/encounter-effort-elevation.png',fullPage:true});
});
test('effort bar color changes for low target and high target in simulated encounter',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('spokemon-input-choice-v1','power'));
 await page.goto('/?pedalkinPreview=encounter');
 const color=()=>page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  return Array.from(svg?.querySelectorAll('#pk-tame-gauge > rect[clip-path]')||[]).at(-1)?.getAttribute('fill')||'';
 });
 // Simulated test explicitly does not write a real ride or creature rewards.
 await expect.poll(()=>page.locator('.pk-game-toolbar').count()).toBeGreaterThan(0);
 const details=page.locator('.pk-game-toolbar details');
 if(await details.getAttribute('open')===null)await page.locator('.pk-game-toolbar summary').click();
 const watts=page.locator('.pk-game-toolbar [data-pk-control="watts"]');
 await expect(watts).toBeVisible();
 await watts.fill('60');
 await expect.poll(color).toBe('#f6d58c');
 await watts.fill('310');
 await expect.poll(color).toBe('#cf716e');
 // Zone is a persistent SVG element even while the HUD is rebuilt.
 const layer=()=>page.evaluate(()=>{
  const doc=document.querySelector('object.pk-exact-artboard')?.contentDocument;
  return doc?.querySelectorAll('#pk-tame-gauge').length||0;
 });
 await expect.poll(layer).toBe(1);
});
