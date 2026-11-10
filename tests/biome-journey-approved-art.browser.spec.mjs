import {test,expect} from '@playwright/test';

test('Biome Journey selection immediately replans the existing generated route and exposes its first mile marker',async({page})=>{
 await page.goto('/');
 await page.locator('[data-combined-miles]').fill('12');
 await page.locator('[data-combined-action="generate"]').click();
 await page.evaluate(()=>{
  window.__pkLatestBiomePlan=null;
  window.addEventListener('spindlkin:biome-plan',event=>{
   window.__pkLatestBiomePlan=event.detail.timeline;
  });
 });
 await page.locator('[data-combined-mode="journey"]').click();
 await expect(page.locator('[data-combined-mode="journey"]')).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('[data-combined-biome-summary]')).toContainText(/BIOME JOURNEY.*AT [0-9.]+ MI/);
 const plan=await page.evaluate(()=>window.__pkLatestBiomePlan);
 expect(plan.mode).toBe('journey');
 expect(plan.stops).toHaveLength(2);
 expect(plan.stops[1].startMeters).toBeGreaterThan(0);
 expect(plan.stops[1].biome).not.toBe(plan.stops[0].biome);
 // The actual route classifier switches at exactly this mileage;
 // no special preview override or generated route regeneration is required.
 const result=await page.evaluate(async plan=>{
  const {biomeAtDistance}=await import('/src/spindlkin-biome-journey.ts');
  const boundary=plan.stops[1].startMeters;
  return {before:biomeAtDistance(plan,boundary-1),after:biomeAtDistance(plan,boundary)};
 },plan);
 expect(result.before).toBe(plan.startBiome);
 expect(result.after).toBe(plan.stops[1].biome);
});

test('Encounter uses the uploaded artwork, not a procedural placeholder, inside the Illustrator creature viewport',async({page})=>{
 await page.goto('/?pedalkinPreview=encounter&spokemonSpecies=barkbud');
 await expect.poll(()=>page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  const image=svg?.querySelector('#pk-working-creature image');
  return {ready:image?.getAttribute('data-pk-art-state'),
   source:image?.getAttribute('data-pk-art-source'),
   embedded:image?.getAttribute('href')?.startsWith('data:image/png;base64,')};
 }),{timeout:15000}).toEqual({
  ready:'ready',source:'pedalkin/creatures/barkbud.png',embedded:true
 });
});

test('Previously collected buddy appears in both authored Explore and Encounter artboards',async({page})=>{
 await page.addInitScript(()=>{
  localStorage.setItem('spokemon-caught-v1',JSON.stringify([
   {id:'pipcone',name:'Pipcone',count:1,capturedAt:'2026-11-09T10:00:00.000Z',xp:40}
  ]));
  localStorage.setItem('spokemon-buddy-v1','pipcone');
  localStorage.removeItem('pedalkin-active-egg-v1');
 });
 for(const scene of ['explore','encounter']){
  await page.goto('/?pedalkinPreview='+scene+'&spokemonSpecies=dear');
  await expect.poll(()=>page.evaluate(()=>{
   const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
   const node=svg?.querySelector('#pk-active-buddy image');
   return {ready:node?.getAttribute('data-pk-art-state'),
    src:node?.getAttribute('data-pk-art-source'),
    embedded:node?.getAttribute('href')?.startsWith('data:image/png;base64,')};
  }),{timeout:15000}).toEqual({
   ready:'ready',src:'pedalkin/creatures/pipcone.png',embedded:true
  });
 }
});
