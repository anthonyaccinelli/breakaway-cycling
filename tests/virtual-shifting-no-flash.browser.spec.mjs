import {test,expect} from '@playwright/test';

// The two independent update loops (native ride telemetry and game paint)
// previously fought over this same submitted Illustrator metric panel.
test('virtual gear replaces calories consistently while ride frames arrive',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await page.evaluate(()=>document.getElementById('stepRide').click());
 await expect(page.locator('object.pk-exact-artboard')).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  return !!svg?.querySelector('text[transform="translate(52 739.9)"]');
 })).toBe(true);

 const telemetry={distanceMeters:220,totalMeters:24140,samples:[120,135,123,145],
  elapsedSeconds:60,gradePercent:-2,caloriesKcal:5,powerWatts:145,
  cadenceRpm:80,heartRateBpm:120,speedMph:15,
  connected:true,running:true,gear:9};
 await page.evaluate(t=>{
  document.getElementById('drivetrainMode').value='virtual';
  for(let i=0;i<3;i++)document.getElementById('up').click();
  window.dispatchEvent(new CustomEvent('pedalkin:ride-frame',{detail:t}));
 },telemetry);
 const read=()=>page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  return {
   label:svg?.querySelector('text[transform="translate(52 739.9)"]')?.textContent?.trim(),
   value:svg?.querySelector('text[transform="translate(48 801.8)"]')?.textContent?.trim()
  };
 });
 await expect.poll(async()=> (await read()).label).toBe('VIRTUAL GEAR');
 await expect.poll(async()=> (await read()).value).toBe('09 / 24');

 // Observe across multiple native-frame / gameplay-paint cycles, including
 // missing gear in the frame immediately following a Click connection.
 for(let i=0;i<10;i++){
  await page.evaluate(t=>window.dispatchEvent(new CustomEvent('pedalkin:ride-frame',{detail:t})),
   {...telemetry,gear:i%2===0?null:9,caloriesKcal:5+i});
  await page.waitForTimeout(115);
  expect(await read()).toEqual({label:'VIRTUAL GEAR',value:'09 / 24'});
 }
 await page.waitForTimeout(650);
 expect(await read()).toEqual({label:'VIRTUAL GEAR',value:'09 / 24'});

 await page.evaluate(t=>{
  document.getElementById('drivetrainMode').value='traditional';
  window.dispatchEvent(new CustomEvent('pedalkin:ride-frame',{detail:t}));
 },{...telemetry,gear:null});
 await expect.poll(async()=>(await read()).label).toBe('CALORIES (EST.)');
 await expect.poll(async()=>(await read()).value).toMatch(/^\\d+ KCAL$/);
 expect(errors).toEqual([]);
});
