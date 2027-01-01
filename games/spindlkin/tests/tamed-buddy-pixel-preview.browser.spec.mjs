import {test,expect} from '@playwright/test';
const url='/?biomePreview=1&pedalkinPreview=encounter&testInput=power&transitionPreview=1&buddyPreview=1&spokemonSpecies=dear';
test('new capture announces TAMED with a Keep / Stow choice; duplicate for 1s',async({page})=>{
 await page.addInitScript(()=>{
  localStorage.setItem('spokemon-caught-v1',JSON.stringify([
   {id:'hedgie',name:'Hedgie',count:1,xp:150,capturedAt:'saved'}
  ]));
  localStorage.setItem('spokemon-buddy-v1','hedgie');
 });
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);
 const art=page.locator('object.pk-exact-artboard');
 const captured=page.locator('#pk-cine-capture');
 await expect(art).toHaveAttribute('data',/Encounter.svg$/,{timeout:16000});
 await page.evaluate(()=>window.dispatchEvent(new Event('spindlkin:qa-preview-tame')));
 await expect(captured).toBeVisible({timeout:10000});
 await expect(captured).toHaveAttribute('data-new-discovery','true');
 // A Buddy is already chosen, so the newcomer waits for Keep (+) / Stow (−).
 await expect(captured).toHaveAttribute('data-hold-ms','10000');
 await expect(page.locator('#pk-cine-tame-choice')).toBeVisible();
 await expect(page.locator('#pk-cine-tame-question')).toHaveText('MAKE DEAR YOUR BUDDY?');
 await expect(page.locator('#pk-cine-capture-rarity')).toHaveText('COMMON');
 await expect(page.locator('#pk-cine-capture-status')).toHaveText('NEW SPINDLKIN DISCOVERED!');
 await expect(page.locator('#pk-cine-capture-species')).toHaveText('DEAR');
 const font=await captured.evaluate(x=>getComputedStyle(x).fontFamily.toLowerCase());
 expect(font).toContain('minecraft');
 await expect(art).toHaveAttribute('data',/Encounter.svg$/);
 await page.locator('.pk-cine-tame-keep').click();
 await expect(art).toHaveAttribute('data',/Explore.svg$/,{timeout:8000});
 await expect.poll(()=>page.evaluate(()=>document.querySelector('object.pk-exact-artboard')
  ?.contentDocument?.querySelector('#pk-active-buddy')?.getAttribute('data-creature-id')))
  .toContain('dear'); // Only an explicit Keep replaces Hedgie as active Buddy.
 // The SVG swaps at the COVERED midpoint. A click before reveal finishes
 // is deliberately ignored so transitions never overlap.
 await expect(page.locator('#pk-fullscreen-transition-preview'))
  .toHaveAttribute('data-phase','idle',{timeout:15000});
 const qa=page.locator('#spindlkin-fullscreen-transition-lab');
 await qa.getByRole('button',{name:'01 PIXEL STATIC'}).click();
 await expect(art).toHaveAttribute('data',/Encounter.svg$/,{timeout:15000});
 await expect(page.locator('#pk-fullscreen-transition-preview')).toHaveAttribute('data-phase','idle',{timeout:12000});
 await page.evaluate(()=>window.dispatchEvent(new Event('spindlkin:qa-preview-tame')));
 await expect(captured).toHaveAttribute('data-new-discovery','false',{timeout:8000});
 await expect(captured).toHaveAttribute('data-hold-ms','1000');
 await expect(page.locator('#pk-cine-capture-status')).toHaveText('WELCOME BACK, FRIEND!');
 await expect(art).toHaveAttribute('data',/Explore.svg$/,{timeout:7000});
 expect(errors).toEqual([]);
});

test('full-screen Encounter has a live Patience meter and a 30 W target band',async({page})=>{
 await page.goto(url);
 await expect(page.locator('#pk-cinematic-live')).toBeVisible({timeout:17000});
 const meter=page.locator('#pk-cine-patience');
 await expect(meter).toBeVisible();
 await expect(meter).toHaveAttribute('aria-valuemax','90');
 await expect(page.locator('#pk-cine-patience-fill')).toBeVisible();
 const result=await page.evaluate(()=>{
  const m=document.getElementById('pk-cine-patience');
  const r=document.getElementById('pk-cine-patience-fill');
  const s=document.getElementById('pk-cine-target')?.textContent||'';
  const snapshot=window.__anyPreviewIgnored;
  return {label:m?.textContent?.trim(),width:r?.style.width,target:s};
 });
 expect(result.label).toContain('PATIENCE');
 expect(Number.parseFloat(result.width)).toBeGreaterThan(95);
 expect(Number.parseFloat(result.width)).toBeLessThanOrEqual(100);
 // Preview locks its baseline at 165W and sets the target 15 W either side.
 const targets=(result.target.match(/(\d+)[–-](\d+)/)||[]).slice(1).map(Number);
 expect(targets).toHaveLength(2);
 expect(targets[1]-targets[0]).toBe(30);
 const instant=await page.evaluate(()=>{
  // Inspect the injected snapshot synchronously: the real game publishes a
  // fresh Patience value every 250ms and should not be overridden by QA.
  window.dispatchEvent(new CustomEvent('spindlkin:overlay-encounter-state',{detail:{
   scene:'encounter',name:'Dear',speciesId:'dear',unit:'W',
   targetMin:135,targetMax:195,axisMin:90,axisMax:245,
   patience:45,patienceMax:90,trust:25,effort:166
  }}));
  return {
   now:document.getElementById('pk-cine-patience')?.getAttribute('aria-valuenow'),
   width:document.getElementById('pk-cine-patience-fill')?.style.width
  };
 });
 expect(instant).toEqual({now:'45',width:'50%'});
});

test('full-screen Buddy opens, navigates and selects without changing virtual gears',async({page})=>{
 await page.addInitScript(()=>{
  localStorage.setItem('spokemon-caught-v1',JSON.stringify([
   {id:'dear',name:'Dear',count:1,xp:0,capturedAt:'saved'},
   {id:'hedgie',name:'Hedgie',count:1,xp:170,capturedAt:'saved'}
  ]));
  localStorage.setItem('spokemon-buddy-v1','dear');
 });
 await page.goto('/?biomePreview=1&pedalkinPreview=explore&testInput=power&transitionPreview=1&buddyPreview=1');
 const menu=page.locator('#pk-buddy-fullscreen');
 const gear=()=>page.locator('#gear').textContent();
 const before=await gear();
 await page.getByRole('button',{name:'FULL-SCREEN BUDDY'}).click();
 await expect(menu).toBeVisible();
 await expect(menu.locator('.pk-buddy-screen-choice')).toHaveCount(2);
 await expect(menu.locator('.pk-buddy-screen-choice[data-focused=true]')).toHaveAttribute('data-entry-id','dear');
 await page.evaluate(()=>window.dispatchEvent(new CustomEvent('spindlkin:buddy-click',{
  detail:{action:'down'},cancelable:true
 })));
 await expect(menu.locator('.pk-buddy-screen-choice[data-focused=true]')).toHaveAttribute('data-entry-id','hedgie');
 await page.evaluate(()=>window.dispatchEvent(new CustomEvent('spindlkin:buddy-click',{
  detail:{action:'select'},cancelable:true
 })));
 await expect(menu).toBeHidden();
 await expect.poll(()=>page.evaluate(()=>document.querySelector('object.pk-exact-artboard')
  ?.contentDocument?.querySelector('#pk-active-buddy')?.getAttribute('data-creature-id')))
  .toContain('hedgie');
 expect(await gear()).toBe(before);
});

test('Nov 20 playtest: Click − (or no choice) stows the newcomer; the chosen Buddy keeps leveling',async({page})=>{
 await page.addInitScript(()=>{
  localStorage.setItem('spokemon-caught-v1',JSON.stringify([
   {id:'hedgie',name:'Hedgie',count:1,xp:150,capturedAt:'saved'}
  ]));
  localStorage.setItem('spokemon-buddy-v1','hedgie');
 });
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);
 const art=page.locator('object.pk-exact-artboard');
 await expect(art).toHaveAttribute('data',/Encounter.svg$/,{timeout:16000});
 await page.evaluate(()=>window.dispatchEvent(new Event('spindlkin:qa-preview-tame')));
 await expect(page.locator('#pk-cine-tame-choice')).toBeVisible({timeout:10000});
 await expect(page.locator('#pk-cine-tame-hint')).toContainText('HEDGIE KEEPS LEVELING');
 // Zwift Click "−" is the Stow button.
 await page.evaluate(()=>window.dispatchEvent(new CustomEvent('pedalkin:click-choice',{detail:{choice:'store'},cancelable:true})));
 await expect(art).toHaveAttribute('data',/Explore.svg$/,{timeout:8000});
 await expect.poll(()=>page.evaluate(()=>document.querySelector('object.pk-exact-artboard')
  ?.contentDocument?.querySelector('#pk-active-buddy')?.getAttribute('data-creature-id')))
  .toContain('hedgie');
 // The Buddy panel names the companion and shows its rarity title.
 await expect.poll(()=>page.evaluate(()=>document.querySelector('object.pk-exact-artboard')
  ?.contentDocument?.querySelector('#pk-buddy-rarity')?.textContent)).toBe('COMMON');
 expect(errors).toEqual([]);
});
