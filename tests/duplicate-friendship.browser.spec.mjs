import {test,expect} from '@playwright/test';

test('Pedaldex displays a single entry with capture count and Friendship XP for legacy saves',async({page})=>{
 await page.addInitScript(()=>{
  localStorage.setItem('spokemon-caught-v1',JSON.stringify([
   {id:'dear',name:'Dear',capturedAt:'legacy',count:5,xp:275},
   {id:'hedgie',name:'Hedgie',capturedAt:'legacy',count:1}
  ]));
  localStorage.setItem('spokemon-buddy-v1','hedgie');
 });
 await page.goto('/');
 await page.evaluate(()=>document.getElementById('stepRide').click());
 await expect(page.locator('object.pk-exact-artboard')).toHaveAttribute('data',/Explore\.svg/i);
 await page.locator('[data-pk-action="journal"]').click();
 const dex=page.locator('.pk-pedaldex');
 await expect(dex).toBeVisible();
 await expect.poll(()=>dex.locator('svg .pk-nonexistent').count(),{timeout:10000}).toBe(0);
 await expect(dex.locator('svg')).toBeVisible();
 await expect(dex.locator('svg text').filter({hasText:'CAUGHT ×5'})).toHaveCount(1);
 await expect(dex.locator('svg text').filter({hasText:'FRIENDSHIP LV. 2'})).toHaveCount(1);
 await expect(dex.locator('svg text').filter({hasText:'CAUGHT ×1'})).toHaveCount(1);
 await expect(dex.locator('svg text').filter({hasText:'DEAR'})).toHaveCount(1);
 await page.screenshot({path:'test-results/duplicate-friendship-pedaldex.png',fullPage:true});
});
