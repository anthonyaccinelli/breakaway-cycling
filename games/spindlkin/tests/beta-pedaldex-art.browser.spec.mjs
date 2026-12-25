import {test,expect} from '@playwright/test';

test('collected illustrated species retain their exact approved pixel art in Pedaldex',async({page})=>{
 await page.addInitScript(()=>{
  localStorage.setItem('spokemon-caught-v1',JSON.stringify([
   {id:'pipcone',name:'Pipcone',count:1,xp:100},
   {id:'dear',name:'Dear',count:1,xp:80},
   {id:'mossprout',name:'Mossprout',count:1,xp:20}
  ]));
 });
 await page.goto('/');
 await page.evaluate(()=>document.getElementById('stepRide').click());
 // Journal / Buddy / Stats / Save & Close live in the PAUSED box (Esc) since Nov 25.
 await page.mouse.move(5,5);await page.keyboard.press('Escape');
 await expect(page.locator('.pk-fw-pause')).toBeVisible();
 await expect(page.locator('.pk-hitspot.pk-journal')).toBeVisible();
 await page.evaluate(()=>document.querySelector('.pk-hitspot.pk-journal').click());
 await expect(page.locator('.pk-pedaldex')).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>{
  const doc=document.querySelector('.pk-pedaldex-artboard');
  const art=path=>doc?.querySelector('image[data-pk-art-source="'+path+'"]')
    ?.getAttribute('href')?.startsWith('data:image/png;base64,');
  return {pipcone:art('pedalkin/creatures/pipcone.png'),
   dear:art('pedalkin/creatures/dear.png'),
   placeholder:!!doc?.querySelector('[data-pk-fallback-creature="mossprout"]'),
   unwantedText:(doc?.textContent||'').includes('WORKING CREATURE ART')};
 }),{timeout:15000}).toEqual({pipcone:true,dear:true,placeholder:false,unwantedText:false});
});
