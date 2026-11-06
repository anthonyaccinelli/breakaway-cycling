import {test,expect} from '@playwright/test';

test('V2 collection, egg and personal preferences import safely through the live game menu',async({page})=>{
 page.on('dialog',dialog=>dialog.accept());
 await page.goto('/');
 await page.evaluate(()=>document.getElementById('stepRide')?.click());
 const payload={format:'spokemon-portable-save',version:2,data:{
  'spokemon-caught-v1':JSON.stringify([{id:'dear',name:'Dear',count:1,xp:222}]),
  'spokemon-buddy-v1':'dear','spokemon-input-choice-v1':'heart-rate',
  'pedalkin-eggs-v1':JSON.stringify([{id:'egg-beta',speciesId:'spriglet',name:'Woodland Egg',xp:90,requiredXp:900}]),
  'pedalkin-active-egg-v1':'egg-beta','pedalkin-buddy-variant-v1':'golden',
  'pedalkin-heart-rate-zone-v1':JSON.stringify({min:121,max:145}),
  'spindlkin-left-readout-order-v1':JSON.stringify(['heartrate','power','cadence','speed','grade','calories'])
 }};
 const field=page.locator('input[aria-label="Import Pedalkin save file"]');
 await expect(field).toBeAttached();
 const reload=page.waitForEvent('load');
 await field.setInputFiles({name:'spindlkin-progress-v2.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(payload))});
 await reload;
 const actual=await page.evaluate(()=>Object.fromEntries([
  'spokemon-buddy-v1','spokemon-input-choice-v1','pedalkin-eggs-v1','pedalkin-active-egg-v1',
  'pedalkin-buddy-variant-v1','pedalkin-heart-rate-zone-v1','spindlkin-left-readout-order-v1'
 ].map(key=>[key,localStorage.getItem(key)])));
 expect(actual['spokemon-buddy-v1']).toBe('dear');
 expect(actual['spokemon-input-choice-v1']).toBe('heart-rate');
 expect(JSON.parse(actual['pedalkin-eggs-v1'])[0].xp).toBe(90);
 expect(actual['pedalkin-active-egg-v1']).toBe('egg-beta');
 expect(actual['pedalkin-buddy-variant-v1']).toBe('golden');
 expect(JSON.parse(actual['pedalkin-heart-rate-zone-v1'])).toEqual({min:121,max:145});
 expect(JSON.parse(actual['spindlkin-left-readout-order-v1'])[0]).toBe('heartrate');
});
