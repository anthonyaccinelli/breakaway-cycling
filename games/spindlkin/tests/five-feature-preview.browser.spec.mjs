import {test,expect} from '@playwright/test';
test('Endless preview opens the real route with a five-mile visual window',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?pedalkinPreview=endless');
 await expect(page.locator('body')).toHaveAttribute('data-breakaway-screen','ride');
 await expect(page.locator('#studioLiveChart')).toHaveAttribute('aria-label','Rolling five-mile elevation during ride');
 // The rolling viewport is tested numerically in five-feature-release.test.mjs.
 // Here verify the playable Endless artboard loads without a browser error.
 await expect(page.locator('object.pk-exact-artboard')).toHaveAttribute('data',/(Explore|Encounter)\.svg/i);
 expect(errors).toEqual([]);
});
test('Historical ride page opens without corrupting or fabricating ride history',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?pedalkinPreview=history');
 const dialog=page.getByRole('dialog',{name:'Spindlkin ride history'});
 await expect(dialog).toBeVisible();
 await expect(dialog).toContainText('No finished rides have been archived yet');
 await expect(dialog.getByRole('button',{name:'DOWNLOAD HISTORY JSON'})).toBeVisible();
 await dialog.getByRole('button',{name:'CLOSE'}).click();
 await expect(dialog).not.toBeVisible();
 const state=await page.evaluate(()=>localStorage.getItem('spokemon-rides-v1'));
 expect(state).toBeNull();
 expect(errors).toEqual([]);
});

test('historical archive persists detailed recorded samples and exports them after reload',async({page})=>{
 await page.goto('/?pedalkinPreview=history');
 const record={
  id:'playwright-history-001',date:'2026-11-04T12:00:00.000Z',
  distanceMeters:16093.44,seconds:3600,climbingFeet:770,terrain:'rolling',
  seed:12345,endless:false,
  points:[{t:1793793600000,distance:100,cadence:82,power:170,hr:120},
   {t:1793793601000,distance:105,cadence:85,power:180,hr:125}],
  captures:[{id:'dear',name:'Dear',count:1,newDiscovery:true}],
  avgPower:175,maxPower:180,avgHeartRate:123,avgCadence:84
 };
 await page.evaluate(async(record)=>{
  const {saveHistoricalRide}=await import('/src/pedalkin-history.ts');
  await saveHistoricalRide(record);
 },record);
 await page.reload();
 const dialog=page.getByRole('dialog',{name:'Spindlkin ride history'});
 await expect(dialog).toContainText('10.0 MI');
 await expect(dialog).toContainText('175 AVG W');
 const dl=page.waitForEvent('download');
 await dialog.getByRole('button',{name:'DOWNLOAD HISTORY JSON'}).click();
 const item=await dl;
 expect(item.suggestedFilename()).toMatch(/^Spindlkin-Ride-History-.*\.json$/);
});
