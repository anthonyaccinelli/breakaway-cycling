import {test,expect} from '@playwright/test';

test('Old collection becomes Slot 1 and New Game / Load Game switch 3 isolated browser-local states',async({page})=>{
 await page.addInitScript(()=>{
  if(sessionStorage.getItem('spindlkin-qa-seeded')==='1')return;
  sessionStorage.setItem('spindlkin-qa-seeded','1');
  localStorage.setItem('spokemon-caught-v1',JSON.stringify([
   {id:'dear',name:'Dear',count:1,xp:16500,capturedAt:'2026-11-10T00:00:00Z'}
  ]));
  localStorage.setItem('spokemon-buddy-v1','dear');
  localStorage.setItem('pedalkin-eggs-v1',JSON.stringify([
   {id:'egg-pending',speciesId:'spriglet',name:'Woodland Egg',xp:899,requiredXp:900}
  ]));
  localStorage.setItem('pedalkin-active-egg-v1','egg-pending');
  localStorage.setItem('spokemon-rides-v1','[{"id":"archived-ride"}]');
 });
 await page.goto('/?welcomePreview=1');
 await expect.poll(()=>page.evaluate(()=>window.spindlkinSaveSlots?.list().length)).toBe(3);
 const first=await page.evaluate(()=>window.spindlkinSaveSlots.list());
 expect(first[0]).toMatchObject({id:1,occupied:true,active:true,discoveredSpecies:1,ownedEggs:1,buddyId:'dear'});
 expect(first[1].occupied).toBe(false);
 expect(first[2].occupied).toBe(false);
 await Promise.all([
  page.waitForEvent('load'),
  page.evaluate(()=>window.spindlkinSaveSlots.newGame(2))
 ]);
 await expect.poll(()=>page.evaluate(()=>window.spindlkinSaveSlots?.active())).toBe(2);
 const blank=await page.evaluate(()=>({
  collection:localStorage.getItem('spokemon-caught-v1'),
  egg:localStorage.getItem('pedalkin-eggs-v1'),
  archive:localStorage.getItem('spokemon-rides-v1')
 }));
 expect(blank).toEqual({collection:null,egg:null,archive:'[{"id":"archived-ride"}]'});
 await page.evaluate(()=>{
  localStorage.setItem('spokemon-caught-v1',JSON.stringify([
   {id:'fernie',name:'Fernie',count:1,xp:700,capturedAt:'2026-11-10T00:00:00Z'}
  ]));
  localStorage.setItem('spokemon-buddy-v1','fernie');
  window.spindlkinSaveSlots.flush();
 });
 await Promise.all([
  page.waitForEvent('load'),
  page.evaluate(()=>window.spindlkinSaveSlots.loadGame(1))
 ]);
 await expect.poll(()=>page.evaluate(()=>window.spindlkinSaveSlots?.active())).toBe(1);
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('spokemon-caught-v1'))[0])).toMatchObject({id:'dear',xp:16500});
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('pedalkin-eggs-v1'))[0])).toMatchObject({speciesId:'spriglet',xp:899});
 await Promise.all([
  page.waitForEvent('load'),
  page.evaluate(()=>window.spindlkinSaveSlots.loadGame(2))
 ]);
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('spokemon-caught-v1'))[0].id)).toBe('fernie');
 expect(await page.evaluate(()=>window.spindlkinSaveSlots.list().filter(s=>s.occupied).length)).toBe(2);
 await Promise.all([
  page.waitForEvent('load'),
  page.evaluate(()=>window.spindlkinSaveSlots.newGame(3))
 ]);
 await expect.poll(()=>page.evaluate(()=>window.spindlkinSaveSlots?.active())).toBe(3);
 expect(await page.evaluate(()=>window.spindlkinSaveSlots.list().filter(s=>s.occupied).length)).toBe(3);
 expect(await page.evaluate(()=>localStorage.getItem('spokemon-rides-v1'))).toBe('[{"id":"archived-ride"}]');
});

test('Loading or overwriting occupied slot refuses when current ride is not finalized',async({page})=>{
 await page.goto('/?welcomePreview=0');
 await expect.poll(()=>page.evaluate(()=>!!window.spindlkinSaveSlots)).toBe(true);
 await page.evaluate(()=>{document.getElementById('rideFinishNow').hidden=false;});
 const attempted=await page.evaluate(()=>{
  let error='';
  try{window.spindlkinSaveSlots.newGame(2);}
  catch(e){error=String(e);}
  return {error,active:window.spindlkinSaveSlots.active(),count:window.spindlkinSaveSlots.list().filter(s=>s.occupied).length};
 });
 expect(attempted.error).toContain('Finish or recover');
 expect(attempted.active).toBe(1);
 expect(attempted.count).toBe(1);
});
