import {test,expect} from '@playwright/test';

test('Heart Rate Mode appears in Devices and persists its personalized target zone',async({page})=>{
 const errors=[];page.on('pageerror',err=>errors.push(err.message));
 await page.goto('/');
 await page.evaluate(()=>document.getElementById('stepSetup')?.click());
 const devices=page.locator('.pk-dev-shell');
 await expect(devices).toBeVisible();
 const input=devices.locator('[data-pk-input]');
 await expect(input.locator('option[value="heart-rate"]')).toHaveText('HEART RATE · ZONE 2');
 await input.selectOption('heart-rate');
 const zone=devices.locator('[data-pk-hr-zone]');
 await expect(zone).toBeVisible();
 await zone.locator('[data-pk-hr-min]').fill('123');
 await zone.locator('[data-pk-hr-min]').dispatchEvent('change');
 await zone.locator('[data-pk-hr-max]').fill('143');
 await zone.locator('[data-pk-hr-max]').dispatchEvent('change');
 const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('pedalkin-heart-rate-zone-v1')));
 expect(stored).toEqual({min:123,max:143});
 await page.reload();
 await page.evaluate(()=>document.getElementById('stepSetup')?.click());
 const restored=page.locator('.pk-dev-shell');
 await expect(restored.locator('[data-pk-input]')).toHaveValue('heart-rate');
 await expect(restored.locator('[data-pk-hr-min]')).toHaveValue('123');
 await expect(restored.locator('[data-pk-hr-max]')).toHaveValue('143');
 expect(errors).toEqual([]);
});
