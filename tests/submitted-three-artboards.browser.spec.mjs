import {test,expect} from '@playwright/test';

test('exact user Route/Devices SVG keeps live Generate Route inputs',async({page})=>{
 const pageErrors=[];page.on('pageerror',error=>pageErrors.push(error.message));
 await page.goto('/?artboard=triple');
 await expect(page.locator('body')).toHaveAttribute('data-breakaway-screen','route');
 const art=page.locator('.pk-combined-art');
 await expect(art).toHaveAttribute('src','/pedalkin/SETUP_EXPLORE_ENCOUNTER_RouteDevices.svg');
 await expect(art).toBeVisible();
 await page.locator('[data-combined-miles]').fill('12');
 await page.locator('[data-combined-action="generate"]').click();
 await expect(page.locator('#studioPreviewMiles')).toHaveText('12.0 mi');
 await expect(page.locator('[data-combined-gain]')).not.toHaveValue('');
 await page.screenshot({path:'test-results/exact-user-route-devices.png',fullPage:true});
 expect(pageErrors).toEqual([]);
});

test('exact user Explore SVG is rendered without legacy replacement panels',async({page})=>{
 const pageErrors=[];page.on('pageerror',error=>pageErrors.push(error.message));
 await page.goto('/?pedalkinPreview=explore&artboard=triple');
 await expect(page.locator('body')).toHaveAttribute('data-breakaway-screen','ride');
 const art=page.locator('object.pk-exact-artboard');
 await expect(art).toHaveAttribute('data','/pedalkin/SETUP_EXPLORE_ENCOUNTER_Explore.svg');
 await expect.poll(()=>page.evaluate(()=>{
  const root=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  return root?.querySelectorAll('text').length||0;
 })).toBeGreaterThan(20);
 const data=await page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  return {viewBox:svg?.getAttribute('viewBox'),title:[...svg?.querySelectorAll('text')||[]].some(n=>n.textContent==='SPINDLKIN'),
    hasReplacement:!!svg?.querySelector('#pk-game-progression')};
 });
 expect(data).toMatchObject({viewBox:'0 0 1920 1080',title:true,hasReplacement:false});
 await page.screenshot({path:'test-results/exact-user-explore.png',fullPage:true});
 expect(pageErrors).toEqual([]);
});

test('exact user Encounter SVG retains original artwork and active game controls',async({page})=>{
 const pageErrors=[];page.on('pageerror',error=>pageErrors.push(error.message));
 await page.goto('/?pedalkinPreview=encounter&artboard=triple');
 const art=page.locator('object.pk-exact-artboard');
 await expect(art).toHaveAttribute('data','/pedalkin/SETUP_EXPLORE_ENCOUNTER_Encounter.svg');
 await expect.poll(()=>page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  return svg?.querySelectorAll('text').length||0;
 })).toBeGreaterThan(20);
 const sample=await page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  return {viewBox:svg?.getAttribute('viewBox'),
   linkedImage:svg?.querySelector('image')?.getAttributeNS('http://www.w3.org/1999/xlink','href'),
   hasReplacement:!!svg?.querySelector('#pk-game-progression'),
   title:[...svg?.querySelectorAll('text')||[]].some(n=>n.textContent==='SPINDLKIN')};
 });
 expect(sample).toMatchObject({viewBox:'0 0 1920 1080',linkedImage:'SETUP_EXPLORE_ENCOUNTER_Encounter-1.png',
  hasReplacement:false,title:true});
 await expect(page.locator('.pk-hitspot.pk-buddy')).toBeAttached();
 await expect(page.locator('.pk-hitspot.pk-save')).toBeAttached();
 await page.screenshot({path:'test-results/exact-user-encounter.png',fullPage:true});
 expect(pageErrors).toEqual([]);
});
