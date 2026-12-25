import {test,expect} from '@playwright/test';

// These are native-style physical sensor frames, NOT the no-device simulator.
// They exercise the real pairing/start boundary that preview-only tests missed.
const preview='/?biomePreview=1&pedalkinPreview=encounter&testInput=power';
const frames={
 initial:{distanceMeters:0,totalMeters:24000,samples:[100,120,90,130,110,150,125],
  elapsedSeconds:0,gradePercent:0,biomeId:'forest',powerWatts:175,
  cadenceRpm:86,speedMph:12,ftpWatts:300,
  powerAvailable:true,cadenceAvailable:true,speedAvailable:true,
  connected:true,running:false},
 riding:{distanceMeters:0,totalMeters:24000,samples:[100,120,90,130,110,150,125],
  elapsedSeconds:1,gradePercent:0,biomeId:'forest',powerWatts:175,
  cadenceRpm:86,speedMph:12,ftpWatts:300,
  powerAvailable:true,cadenceAvailable:true,speedAvailable:true,
  connected:true,running:true}
};
// The app still emits native disconnected frames in Playwright. Intercept
// them so synthetic real-hardware frames stay authoritative during tests.
const shieldNativeFrames=page=>page.addInitScript(()=>{
 window.addEventListener('pedalkin:ride-frame',event=>{
  if(!event.detail?.__mockRealFrame)event.stopImmediatePropagation();
 },true);
});
const send=(page,frame)=>page.evaluate(f=>{
 window.dispatchEvent(new CustomEvent('pedalkin:ride-frame',{
  detail:{...f,__mockRealFrame:true}
 }));
},frame);

test('pairing trainer while direct-Encounter preview is visible returns to Explore, without fake taming',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await shieldNativeFrames(page);
 await page.goto(preview);
 const art=page.locator('object.pk-exact-artboard');
 await expect(art).toHaveAttribute('data',/Encounter.svg$/,{timeout:16000});
 await page.evaluate(()=>window.dispatchEvent(new CustomEvent('pedalkin:device-connection',{
  detail:{connected:true}
 })));
 await expect(art).toHaveAttribute('data',/Explore.svg$/,{timeout:18000});
 await expect(page.locator('#pk-cinematic-live')).toBeHidden({timeout:18000});
 await send(page,frames.initial);
 await send(page,frames.riding);
 await page.waitForTimeout(900);
 await expect(art).toHaveAttribute('data',/Explore.svg$/);
 // Keyboard E and the simulator-start event must not bypass real sensor
 // validation or re-enter an uninitialized encounter.
 await page.keyboard.press('e');
 await page.evaluate(()=>window.dispatchEvent(new Event('spokemon:demo-start')));
 await page.waitForTimeout(950);
 await expect(art).toHaveAttribute('data',/Explore.svg$/);
 await expect(page.locator('.pk-demo-bar')).toBeHidden();
 expect(errors).toEqual([]);
});

test('real riding enters a controllable natural Encounter only after warmup riding time',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await shieldNativeFrames(page);
 await page.goto(preview);
 const art=page.locator('object.pk-exact-artboard');
 await page.evaluate(()=>window.dispatchEvent(new CustomEvent('pedalkin:device-connection',{
  detail:{connected:true}
 })));
 await expect(art).toHaveAttribute('data',/Explore.svg$/,{timeout:18000});
 await send(page,frames.riding);
 await page.waitForTimeout(700);
 await expect(art).toHaveAttribute('data',/Explore.svg$/);
 // After 40 s of riding, neither a real trainer nor QA may bypass first-encounter pacing.
 await send(page,{...frames.riding,distanceMeters:320,elapsedSeconds:40});
 await page.waitForTimeout(650);
 await expect(art).toHaveAttribute('data',/Explore.svg$/);
 // 85 s of riding passes the 75 s FIRST_ENCOUNTER_SECONDS threshold (encounters follow time, Nov 25).
 await send(page,{...frames.riding,distanceMeters:700,elapsedSeconds:85});
 await expect(art).toHaveAttribute('data',/Encounter.svg$/,{timeout:15000});
 await expect(page.locator('#pk-cinematic-live')).toBeVisible({timeout:15000});
 await expect(page.locator('#pk-cine-bars')).toHaveAttribute('data-ready','true');
 await expect(page.locator('#pk-cine-target')).toContainText('RIDE AT');
 // Live effort is supplied by native frames, not the old simulated slider.
 await send(page,{...frames.riding,distanceMeters:714,elapsedSeconds:87,powerWatts:195});
 await expect.poll(()=>page.locator('#pk-cine-effort').textContent())
  .not.toBe('0');
 // X remains an explicit escape/recovery path in a real encounter.
 await page.keyboard.press('x');
 await expect(art).toHaveAttribute('data',/Explore.svg$/,{timeout:18000});
 expect(errors).toEqual([]);
});

test('natural encounters wait until the gradient is above -3.0%',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await shieldNativeFrames(page);
 await page.goto(preview);
 const art=page.locator('object.pk-exact-artboard');
 await page.evaluate(()=>window.dispatchEvent(new CustomEvent('pedalkin:device-connection',{detail:{connected:true}})));
 await expect(art).toHaveAttribute('data',/Explore.svg$/,{timeout:18000});
 await send(page,frames.initial);
 await send(page,frames.riding);
 await page.waitForTimeout(700);
 await send(page,{...frames.riding,distanceMeters:700,gradePercent:-3.1,elapsedSeconds:85});
 await page.waitForTimeout(900);
 await expect(art).toHaveAttribute('data',/Explore.svg$/);
 await send(page,{...frames.riding,distanceMeters:700,gradePercent:-3,elapsedSeconds:86});
 await page.waitForTimeout(650);
 await expect(art).toHaveAttribute('data',/Explore.svg$/);
 await send(page,{...frames.riding,distanceMeters:700,gradePercent:-2.9,elapsedSeconds:87});
 await expect(art).toHaveAttribute('data',/Encounter.svg$/,{timeout:15000});
 expect(errors).toEqual([]);
});

test('an active encounter pauses on a steep downhill and resumes with its Trust intact',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await shieldNativeFrames(page);
 await page.goto(preview);
 const art=page.locator('object.pk-exact-artboard');
 await page.evaluate(()=>window.dispatchEvent(new CustomEvent('pedalkin:device-connection',{detail:{connected:true}})));
 await expect(art).toHaveAttribute('data',/Explore.svg$/,{timeout:18000});
 await send(page,frames.initial);
 await send(page,frames.riding);
 await page.waitForTimeout(700);
 const steady={...frames.riding,powerWatts:200,gradePercent:0};
 await send(page,steady);
 await page.waitForTimeout(5500); // establish a real exploration power baseline
 await send(page,{...steady,distanceMeters:700,gradePercent:-2.9,elapsedSeconds:86});
 await expect(art).toHaveAttribute('data',/Encounter.svg$/,{timeout:15000});
 const trustFill=page.locator('#pk-cine-trust-fill');
 await expect.poll(()=>trustFill.evaluate(el=>parseFloat(el.style.width)||0)).toBeGreaterThan(0);
 const trustBefore=await trustFill.evaluate(el=>el.style.width);
 await send(page,{...steady,distanceMeters:700,gradePercent:-3.1,elapsedSeconds:87});
 await expect(art).toHaveAttribute('data',/Explore.svg$/,{timeout:15000});
 // A 250 ms game tick can land between reading Trust and the downhill frame
 // arriving, so the paused value may be one tick above trustBefore; from then
 // on it must not move while paused.
 const trustPaused=await trustFill.evaluate(el=>el.style.width);
 expect(parseFloat(trustPaused)).toBeGreaterThanOrEqual(parseFloat(trustBefore));
 expect(parseFloat(trustPaused)).toBeLessThan(parseFloat(trustBefore)+3);
 await page.waitForTimeout(700);
 expect(await trustFill.evaluate(el=>el.style.width)).toBe(trustPaused);
 await send(page,{...steady,distanceMeters:700,gradePercent:-2.9,elapsedSeconds:88});
 await expect(art).toHaveAttribute('data',/Encounter.svg$/,{timeout:15000});
 // Resumes with Trust intact: never lost or reset. Once the encounter is back
 // the rider may already have earned a tick or two, so allow a small gain.
 const resumed=await trustFill.evaluate(el=>parseFloat(el.style.width));
 expect(resumed).toBeGreaterThanOrEqual(parseFloat(trustBefore));
 expect(resumed).toBeLessThan(parseFloat(trustBefore)+3);
 expect(errors).toEqual([]);
});

test('paired trainer with incompatible input cannot start a blind battle',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  localStorage.setItem('spokemon-input-choice-v1','cadence');
 });
 await shieldNativeFrames(page);
 await page.goto('/?biomePreview=1&pedalkinPreview=explore&testInput=power');
 const art=page.locator('object.pk-exact-artboard');
 await page.evaluate(()=>window.dispatchEvent(new CustomEvent('pedalkin:device-connection',{
  detail:{connected:true}
 })));
 await send(page,{...frames.riding,cadenceRpm:undefined,cadenceAvailable:false,powerAvailable:true});
 // Well past the first-encounter riding time, but the chosen input is missing.
 await send(page,{...frames.riding,cadenceRpm:undefined,cadenceAvailable:false,powerAvailable:true,distanceMeters:1400,elapsedSeconds:100});
 await page.waitForTimeout(950);
 await expect(art).toHaveAttribute('data',/Explore.svg$/);
 // Real rider selects a supported input; the next natural trigger is valid.
 await page.evaluate(()=>{
  localStorage.setItem('spokemon-input-choice-v1','power');
  window.dispatchEvent(new Event('spokemon:input-choice'));
 });
 await send(page,{...frames.riding,distanceMeters:1600,elapsedSeconds:200});
 await expect(art).toHaveAttribute('data',/Encounter.svg$/,{timeout:15000});
 await expect(page.locator('#pk-cine-bars')).toHaveAttribute('data-ready','true');
 expect(errors).toEqual([]);
});

test('trainer connects during a queued full-screen test transition without trapping the game',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await shieldNativeFrames(page);
 await page.goto('/?biomePreview=1&pedalkinPreview=explore&testInput=power');
 const art=page.locator('object.pk-exact-artboard');
 await page.locator('#spindlkin-biome-preview-controls')
  .getByRole('button',{name:'ENCOUNTER',exact:true}).click();
 await page.evaluate(()=>window.dispatchEvent(new CustomEvent('pedalkin:device-connection',{
  detail:{connected:true}
 })));
 await expect(art).toHaveAttribute('data',/Explore.svg$/,{timeout:18000});
 await expect(page.locator('#pk-cinematic-live')).toBeHidden({timeout:18000});
 expect(errors).toEqual([]);
});


test('pairing on Devices clears stale Encounter before the rider opens Ride',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await shieldNativeFrames(page);
 await page.goto(preview);
 const art=page.locator('object.pk-exact-artboard');
 await expect(art).toHaveAttribute('data',/Encounter.svg$/,{timeout:16000});
 // Real-world path: Bluetooth pairing occurs on 02 Devices, not while
 // actively looking at 03 Ride. The hidden game must be ready to Explore.
 await page.evaluate(()=>{document.body.dataset.breakawayScreen='setup';});
 await page.evaluate(()=>window.dispatchEvent(new CustomEvent('pedalkin:device-connection',{
  detail:{connected:true}
 })));
 await expect(art).toHaveAttribute('data',/Explore.svg$/,{timeout:15000});
 await page.evaluate(()=>{document.body.dataset.breakawayScreen='ride';});
 await expect(art).toHaveAttribute('data',/Explore.svg$/);
 await expect(page.locator('#pk-cinematic-live')).toBeHidden();
 await expect(page.locator('.pk-demo-bar')).toBeHidden();
 expect(errors).toEqual([]);
});
