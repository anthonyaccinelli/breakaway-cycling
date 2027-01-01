import {test,expect} from '@playwright/test';

test('navigate current Route/Devices/Explore through the approved SVG artboards',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await expect(page.locator('body')).toHaveAttribute('data-breakaway-screen','route');
 await expect(page.locator('.pk-combined')).toBeVisible();
 const route=page.locator('object.pk-combined-art');
 await expect(route).toBeVisible();
 await page.evaluate(()=>document.getElementById('stepSetup').click());
 await expect(page.locator('body')).toHaveAttribute('data-breakaway-screen','setup');
 await expect(page.locator('.pk-dev-shell')).toBeVisible();
 await page.evaluate(()=>document.getElementById('stepRide').click());
 await expect(page.locator('object.pk-exact-artboard')).toHaveAttribute('data',/Explore\.svg/i);
 await expect(page.locator('.pk-ride-stage')).toBeVisible();
 expect(errors).toEqual([]);
});
test('current route generation and navigation work without connected trainer',async({page})=>{
 await page.goto('/');
 await page.locator('[data-combined-miles]').fill('20');
 await page.locator('[data-combined-action="generate"]').click();
 await expect(page.locator('#studioPreviewMiles')).toHaveText('20.0 mi');
 await page.evaluate(()=>document.getElementById('stepRide').click());
 await expect(page.locator('object.pk-exact-artboard')).toHaveAttribute('data',/Explore\.svg/i);
 await page.evaluate(()=>document.getElementById('stepRoute').click());
 await expect(page.locator('body')).toHaveAttribute('data-breakaway-screen','route');
});
test('portable player backup remains in Game Controls, not the cycling setup screen',async({page})=>{
 await page.goto('/');
 await expect(page.locator('button[data-pk-control="collection"]')).toBeAttached();
 await page.evaluate(()=>document.getElementById('stepRide').click());
 const details=page.locator('.pk-game-toolbar details');
 await details.locator('summary').click();
 const got=page.waitForEvent('download');
 await page.getByRole('button',{name:'EXPORT SPINDLKIN SAVE'}).click();
 const file=await got;
 expect(file.suggestedFilename()).toMatch(/^pedalkin-save-.*\.json$/);
});
