import {test,expect} from '@playwright/test';
test('finish preview displays only sample ride creatures and exports a valid PNG',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?pedalkinPreview=finish');
 const overlay=page.locator('.pk-finish-overlay');
 await expect(overlay).toBeVisible();
 await expect(overlay.locator('[data-pk-finish-status]')).toContainText('PREVIEW DATA');
 const canvas=overlay.locator('canvas.pk-finish-image');
 await expect.poll(()=>canvas.evaluate(c=>c.width)).toBe(1080);
 await expect.poll(()=>canvas.evaluate(c=>c.height)).toBeGreaterThan(1000);
 await expect(overlay.locator('[data-pk-finish="download"]')).toBeEnabled();
 const waiting=page.waitForEvent('download');
 await overlay.locator('[data-pk-finish="download"]').click();
 const file=await waiting;
 expect(file.suggestedFilename()).toMatch(/^Spindlkin-Tamed-\d{4}-\d{2}-\d{2}\.png$/);
 expect(errors).toEqual([]);
 await page.screenshot({path:'test-results/finish-pedalkin-tamed.png',fullPage:true});
 await overlay.locator('[data-pk-finish="close"]').click();
 await expect(overlay).toHaveCount(0);
});
test('finish preview never creates real captures or recorded ride entries',async({page})=>{
 await page.goto('/?pedalkinPreview=finish');
 await expect(page.locator('.pk-finish-overlay')).toBeVisible();
 const state=await page.evaluate(()=>({
  captures:localStorage.getItem('spokemon-caught-v1'),
  rides:localStorage.getItem('spokemon-rides-v1')
 }));
 expect(state.captures).toBeNull();expect(state.rides).toBeNull();
});
