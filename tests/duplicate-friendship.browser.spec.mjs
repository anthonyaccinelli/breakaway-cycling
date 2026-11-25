import {test,expect} from '@playwright/test';

test('Pedaldex displays a single entry with capture count and Friendship XP for legacy saves',async({page})=>{
 await page.addInitScript(()=>{
  localStorage.setItem('spokemon-caught-v1',JSON.stringify([
   {id:'dear',name:'Dear',capturedAt:'legacy',count:5,xp:275},
   {id:'hedgie',name:'Hedgie',capturedAt:'legacy',count:1}
  ]));
  localStorage.setItem('spokemon-buddy-v1','hedgie');
 });
 await page.goto('/');
 await page.evaluate(()=>document.getElementById('stepRide').click());
 await expect(page.locator('object.pk-exact-artboard')).toHaveAttribute('data',/Explore\.svg/i);
 // Journal / Buddy / Stats / Save & Close live in the PAUSED box (Esc) since Nov 25.
 await page.mouse.move(5,5);await page.keyboard.press('Escape');
 await expect(page.locator('.pk-fw-pause')).toBeVisible();
 await page.locator('[data-pk-action="journal"]').click();
 const dex=page.locator('.pk-pedaldex');
 await expect(dex).toBeVisible();
 await expect.poll(()=>dex.locator('svg .pk-nonexistent').count(),{timeout:10000}).toBe(0);
 await expect(dex.locator('svg')).toBeVisible();
 await expect(dex.locator('svg text').filter({hasText:'CAUGHT ×5'})).toHaveCount(1);
 await expect(dex.locator('svg text').filter({hasText:'FRIENDSHIP LV. 2'})).toHaveCount(1);
 await expect(dex.locator('svg text').filter({hasText:'CAUGHT ×1'})).toHaveCount(1);
 await expect(dex.locator('svg text').filter({hasText:'DEAR'})).toHaveCount(1);
 await page.screenshot({path:'test-results/duplicate-friendship-pedaldex.png',fullPage:true});
});

test('no-device Dear tame equips approved Buddy art, enables Buddy choices, and never touches permanent saves',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.addInitScript(()=>{
  // Seed exactly once: re-seeding on reload would mask persistence bugs.
  if(!localStorage.getItem('pk-buddy-qa-seeded')){
   localStorage.setItem('spokemon-caught-v1',JSON.stringify([
    {id:'hedgie',name:'Hedgie',capturedAt:'saved',count:1,xp:190}
   ]));
   localStorage.setItem('spokemon-buddy-v1','hedgie');
   localStorage.setItem('pk-buddy-qa-seeded','1');
  }
 });
 await page.goto('/?biomePreview=1&pedalkinPreview=encounter&spokemonSpecies=dear&testInput=power');
 await expect(page.locator('#pk-cinematic-live')).toBeVisible({timeout:18000});
 const before=await page.evaluate(()=>({
  collection:localStorage.getItem('spokemon-caught-v1'),
  buddy:localStorage.getItem('spokemon-buddy-v1'),
  variant:localStorage.getItem('pedalkin-buddy-variant-v1')
 }));
 await page.evaluate(()=>{
  window.dispatchEvent(new Event('spokemon:demo-start'));
  window.dispatchEvent(new Event('spindlkin:qa-preview-tame'));
 });
 // Hedgie is already the chosen Buddy, so Dear only takes over on Keep (+).
 await expect(page.locator('#pk-cine-tame-choice')).toBeVisible({timeout:16000});
 await page.evaluate(()=>window.dispatchEvent(new CustomEvent('spindlkin:tame-choice',{detail:{keep:true}})));
 await expect.poll(()=>page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  return svg?.querySelector('#pk-active-buddy')?.getAttribute('data-creature-id');
 }),{timeout:16000}).toContain('dear:standard:level-');
 // The authored Buddy box now contains Dear's approved sprite, not a placeholder.
 await expect.poll(()=>page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  const img=svg?.querySelector('#pk-active-buddy #pk-buddy-creature image');
  return {
   src:img?.getAttribute('data-pk-art-source'),
   ready:img?.getAttribute('href')?.startsWith('data:image/png;base64,')
  };
 }),{timeout:16000}).toEqual({src:'pedalkin/creatures/dear.png',ready:true});
 // The Buddy hitspot sits in the PAUSED box (Nov 25); this checks what it opens.
 await page.evaluate(()=>document.querySelector('.pk-hitspot.pk-buddy').click());
 await expect(page.locator('.pk-popup')).toBeVisible();
 await expect(page.locator('.pk-popup-body')).toContainText('TEST RIDE: Buddy changes are temporary and not saved.');
 await expect(page.locator('.pk-popup-body')).toContainText('ACTIVE: Dear');
 await expect(page.locator('.pk-buddy-choice')).toHaveCount(2);
 await expect(page.locator('.pk-buddy-choice').filter({hasText:'Dear'})).toHaveCount(1);
 // Choosing a preexisting real companion in QA must not rewrite real preference.
 await page.locator('.pk-buddy-choice').filter({hasText:'Hedgie'}).click();
 await expect.poll(()=>page.evaluate(()=>
  document.querySelector('object.pk-exact-artboard')?.contentDocument
   ?.querySelector('#pk-active-buddy')?.getAttribute('data-creature-id')
 ),{timeout:16000}).toContain('hedgie:standard:level-');
 const after=await page.evaluate(()=>({
  collection:localStorage.getItem('spokemon-caught-v1'),
  buddy:localStorage.getItem('spokemon-buddy-v1'),
  variant:localStorage.getItem('pedalkin-buddy-variant-v1')
 }));
 expect(after).toEqual(before);
 // A new page loses its temporary capture. Ensure persistence is
 // identical after reload, without the setup script re-seeding it.
 await page.reload();
 const afterReload=await page.evaluate(()=>({
  collection:localStorage.getItem('spokemon-caught-v1'),
  buddy:localStorage.getItem('spokemon-buddy-v1'),
  variant:localStorage.getItem('pedalkin-buddy-variant-v1')
 }));
 expect(afterReload).toEqual(before);
 expect(JSON.parse(afterReload.collection).map(creature=>creature.id)).toEqual(['hedgie']);
 expect(errors).toEqual([]);
});
