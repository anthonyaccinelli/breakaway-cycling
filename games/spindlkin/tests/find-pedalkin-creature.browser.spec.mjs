import {test,expect} from '@playwright/test';

test('Find Pedalkin draws the selected species over the forest in the exact Encounter SVG',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/?artboard=triple&pedalkinPreview=explore');
 const art=page.locator('object.pk-exact-artboard');
 await expect(art).toHaveAttribute('data','/pedalkin/SETUP_EXPLORE_ENCOUNTER_Explore.svg');
 await page.locator('.pk-game-toolbar summary').click();
 await page.locator('[data-pk-control="encounter"]').click();
 await expect(art).toHaveAttribute('data','/pedalkin/SETUP_EXPLORE_ENCOUNTER_Encounter.svg');
 await expect.poll(()=>page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  return svg?.querySelector('#pk-working-creature')?.getAttribute('data-creature-id')||null;
 }),{timeout:15000}).not.toBeNull();
 // The artboard can swap without a wipe (full-width layout), so wait for the
 // landscape layer too instead of reading it in the same instant.
 await expect.poll(()=>page.evaluate(()=>document.querySelector('object.pk-exact-artboard')
  ?.contentDocument?.documentElement?.querySelector('image')?.getAttribute('href')||null),{timeout:15000})
  .toBe('/pedalkin/forest-from-illustrator.png');
 const details=await page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  const sprite=svg?.querySelector('#pk-working-creature');
  const rect=sprite?.getBBox();
  return {name:sprite?.getAttribute('data-creature-id'),label:sprite?.getAttribute('aria-label'),
   spriteCount:svg?.querySelectorAll('#pk-working-creature').length,
   bbox:rect?{x:rect.x,y:rect.y,width:rect.width,height:rect.height}:null,
   chart:!!svg?.querySelector('#pk-submitted-encounter-profile'),
   forest:svg?.querySelector('image')?.getAttribute('href')};
 });
 expect(details.spriteCount).toBe(1);
 expect(details.name).toBeTruthy();
 expect(details.label).toContain('art');
 expect(details.bbox?.width).toBeGreaterThan(0);
 expect(details.bbox?.height).toBeGreaterThan(0);
 expect(details.bbox?.x).toBeGreaterThanOrEqual(730);
 expect(details.bbox?.x).toBeLessThan(1190);
 expect(details.bbox?.y).toBeGreaterThanOrEqual(355);
 expect(details.bbox?.y).toBeLessThan(725);
 expect(details.chart).toBe(true);
 expect(details.forest).toBe('/pedalkin/forest-from-illustrator.png');
 await page.screenshot({path:'test-results/find-pedalkin-creature-restored.png',fullPage:true});
 expect(errors).toEqual([]);
});

test('direct encounter preview displays the real creature artwork immediately',async({page})=>{
 await page.goto('/?artboard=triple&pedalkinPreview=encounter&spokemonSpecies=dear');
 await expect.poll(()=>page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  return svg?.querySelector('#pk-working-creature')?.getAttribute('data-creature-id')||null;
 })).toBe('dear');
 // Original approved PNGs are fetched and converted to a data URI
 // asynchronously. A mounted image can briefly report "loading" on CI
 // before becoming ready; assert actual embedded art, not fetch timing.
 await expect.poll(()=>page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  const node=svg?.querySelector('#pk-working-creature image');
  return {
   path:node?.getAttribute('data-pk-art-source'),
   ready:node?.getAttribute('data-pk-art-state'),
   embedded:node?.getAttribute('href')?.startsWith('data:image/png;base64,')
  };
 }),{timeout:15000}).toEqual({path:'pedalkin/creatures/dear.png',ready:'ready',embedded:true});
});
