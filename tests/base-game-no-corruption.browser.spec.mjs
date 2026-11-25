import {test,expect} from '@playwright/test';

test('base game never exposes corruption, even with URL flag and a legacy pending ambush',async({page})=>{
 const pending=JSON.stringify({cumulativeMeters:3218.688,rolledMiles:2,pendingSpeciesId:'dear',totalCorruptions:1});
 const legacyCreature=JSON.stringify([{id:'dear',name:'Dear',capturedAt:'2026-11-06',count:1,xp:300,purified:true,purifiedTitle:'Brightheart'}]);
 const recovery='parked-dlc-recovery-data-preserved';
 await page.addInitScript(({pending,legacyCreature,recovery})=>{
  if(window.top!==window)return;
  localStorage.setItem('spokemon-caught-v1',legacyCreature);
  localStorage.setItem('pedalkin-corruption-v1',pending);
  localStorage.setItem('pedalkin-purification-recovery-v1',recovery);
 },{pending,legacyCreature,recovery});
 await page.goto('/?pedalkinPreview=encounter&spokemonSpecies=dear&corruptionTest=1');
 await expect(page.locator('object.pk-exact-artboard')).toHaveAttribute('data',/Encounter\.svg$/i,{timeout:20000});
 await expect(page.locator('[data-pk-corruption-action]')).toHaveCount(0);
 await expect(page.locator('[data-pk-corruption-status]')).toHaveCount(0);
 await expect(page.locator('.pk-corruption-choice')).toHaveCount(0);
 const saved=await page.evaluate(()=>({
  collection:localStorage.getItem('spokemon-caught-v1'),
  lottery:localStorage.getItem('pedalkin-corruption-v1'),
  recovery:localStorage.getItem('pedalkin-purification-recovery-v1')
 }));
 expect(saved.collection).toBe(legacyCreature);
 expect(saved.lottery).toBe(pending);
 expect(saved.recovery).toBe(recovery);
});

test('the base Pedaldex and Buddy chooser conceal legacy Purified titles and badges',async({page})=>{
 await page.addInitScript(()=>{
  if(window.top!==window)return;
  localStorage.setItem('spokemon-caught-v1',JSON.stringify([
   {id:'dear',name:'Dear',capturedAt:'2026-11-06',count:1,xp:300,purified:true,purifiedTitle:'Brightheart'}
  ]));
 });
 await page.goto('/');
 await page.evaluate(()=>document.getElementById('stepRide').click());
 // Journal / Buddy / Stats / Save & Close live in the PAUSED box (Esc) since Nov 25.
 await page.mouse.move(5,5);await page.keyboard.press('Escape');
 await expect(page.locator('.pk-fw-pause')).toBeVisible();
 await expect(page.locator('.pk-hitspot.pk-journal')).toBeVisible();
 await page.locator('.pk-hitspot.pk-journal').click();
 await expect(page.locator('.pk-pedaldex')).toBeVisible();
 const text=await page.locator('.pk-pedaldex-artboard').textContent();
 expect(text).not.toMatch(/PURIFIED|BRIGHTHEART|FOREVER PROTECTED/i);
 expect(text).toContain('Dear'.toUpperCase());
 const persisted=await page.evaluate(()=>JSON.parse(localStorage.getItem('spokemon-caught-v1')||'[]')[0]);
 expect(persisted.purified).toBe(true);
 expect(persisted.purifiedTitle).toBe('Brightheart');
});
