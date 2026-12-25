import {test,expect} from '@playwright/test';

test('speed-only CSC wheel sensor runs a real ride, measures distance without inventing watts or RPM, then expires',async({page})=>{
 await page.addInitScript(()=>{
  const listeners=[];
  const wheel={
   async startNotifications(){return this;},
   addEventListener(name,fn){if(name==='characteristicvaluechanged')listeners.push(fn);}
  };
  const device={
   id:'wheel-sensor',name:'Wheel CSC',
   addEventListener(){},
   gatt:{async connect(){return {async getPrimaryService(){return {async getCharacteristic(){return wheel;}};}};}}
  };
  Object.defineProperty(navigator,'bluetooth',{configurable:true,value:{requestDevice:async()=>device}});
  window.__emitWheel=(rev,ticks)=>{
   const v=new DataView(new ArrayBuffer(7));v.setUint8(0,1);
   v.setUint32(1,rev,true);v.setUint16(5,ticks,true);
   listeners.forEach(fn=>fn({target:{value:v}}));
  };
  window.__latestRideFrame=null;
  window.addEventListener('pedalkin:ride-frame',e=>{window.__latestRideFrame=e.detail;});
 });
 await page.goto('/');
 await page.evaluate(()=>document.getElementById('stepSetup').click());
 await page.locator('[data-pk-input]').selectOption('speed');
 await page.locator('[data-pk-wheel-mm]').fill('2200');
 await page.locator('[data-pk-wheel-mm]').dispatchEvent('change');
 await page.locator('[data-pk-action="sensor"]').click();
 await page.evaluate(()=>{window.__emitWheel(500,1000);window.__emitWheel(502,2024);});
 await expect(page.locator('[data-pk-status="sensor"]')).toContainText('Speed ✓');
 await expect(page.locator('[data-pk-status="sensor"]')).toContainText('Cadence —');
 await page.locator('[data-pk-action="continue"]').click();
 await page.evaluate(()=>document.getElementById('start').click());
 await expect.poll(()=>page.evaluate(()=>window.__latestRideFrame?.running)).toBe(true);
 await expect.poll(()=>page.evaluate(()=>window.__latestRideFrame?.distanceMeters||0)).toBeGreaterThan(0);
 const frame=await page.evaluate(()=>window.__latestRideFrame);
 expect(frame.speedAvailable).toBe(true);
 expect(frame.powerAvailable).toBe(false);
 expect(frame.cadenceAvailable).toBe(false);
 expect(frame.speedMph).toBeGreaterThan(9);
 expect(frame.speedMph).toBeLessThan(11);
 await expect.poll(()=>page.evaluate(()=>window.__latestRideFrame?.running),{timeout:9000}).toBe(false);
 const expired=await page.evaluate(()=>window.__latestRideFrame);
 expect(expired.speedAvailable).toBe(false);
 expect(expired.speedMph).toBe(0);
});
test('speed-only TEST RIDE shows speed slider and encounter challenge in MPH',async({page})=>{
 await page.goto('/');
 await page.evaluate(()=>document.getElementById('stepSetup').click());
 await page.locator('[data-pk-input]').selectOption('speed');
 await page.locator('[data-pk-play-test]').click();
 await expect(page.locator('body')).toHaveAttribute('data-breakaway-screen','ride');
 await expect(page.locator('[data-pk-demo-speed]')).toBeVisible();
 await expect(page.locator('[data-pk-demo-power]')).toBeHidden();
 await expect(page.locator('[data-pk-demo-cadence]')).toBeHidden();
 await page.locator('input[data-pk-control="mph"]').fill('14');
 await expect(page.locator('[data-pk-game-mph]')).toContainText('14.0 MPH');
 await expect(page.locator('object.pk-exact-artboard')).toHaveAttribute('data',/SETUP_EXPLORE_ENCOUNTER_Encounter\.svg$/i,{timeout:15000});
 await expect.poll(()=>page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  return svg?.textContent?.includes('MPH')||false;
 }),{timeout:15000}).toBe(true);
});
