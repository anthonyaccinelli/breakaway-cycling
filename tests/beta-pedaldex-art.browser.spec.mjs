import {test,expect} from '@playwright/test';

test('collected species always has its own visible art, even before approved PNG exists',async({page})=>{
 await page.addInitScript(()=>{
  localStorage.setItem('spokemon-caught-v1',JSON.stringify([
   {id:'pipcone',name:'Pipcone',count:1,xp:100},
   {id:'dear',name:'Dear',count:1,xp:80}
  ]));
 });
 await page.goto('/');
 await page.evaluate(()=>document.getElementById('stepRide').click());
 await expect(page.locator('.pk-hitspot.pk-journal')).toBeVisible();
 await page.evaluate(()=>document.querySelector('.pk-hitspot.pk-journal').click());
 await expect(page.locator('.pk-pedaldex')).toBeVisible();
 await expect(page.locator('[data-pk-fallback-creature="pipcone"]')).toHaveCount(1);
 const data=await page.evaluate(()=>{
  const svg=document.querySelector('[data-pk-fallback-creature="pipcone"]');
  const group=svg?.querySelector('#pk-working-creature');
  const art=group?.querySelectorAll('rect').length||0;
  const txt=document.querySelector('.pk-pedaldex-artboard')?.textContent||'';
  const hasOriginal=!!document.querySelector('.pk-pedaldex-artboard image[href*="dear.png"]');
  return {art,hasOriginal,hasDevCaption:txt.includes('WORKING CREATURE ART')};
 });
 expect(data.art).toBeGreaterThan(10);
 expect(data.hasOriginal).toBe(true);
 expect(data.hasDevCaption).toBe(false);
});
