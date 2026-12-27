import {test,expect} from '@playwright/test';

const COAST=['krablegs','pb-jelly','sealine','oktokin','seaswole','germwhale'];

test('a Coast ride spawns a Coast Spindlkin with its own art and temperament title',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?biomePreview=1&pedalkinPreview=explore');
 await page.getByRole('button',{name:'COAST',exact:true}).click();
 await page.getByRole('button',{name:'ENCOUNTER',exact:true}).click();
 await expect(page.locator('#pk-cinematic-live')).toBeVisible({timeout:20000});
 await expect(page.locator('#pk-cinematic-live')).toHaveAttribute('data-biome','coast');
 const src=await page.locator('#pk-cine-creature').getAttribute('src');
 const id=/creatures\/([a-z-]+)\.png$/.exec(src||'')?.[1];
 expect(COAST).toContain(id);
 await expect(page.locator('#pk-cine-name')).toHaveText(/^(SHY|CURIOUS|STUBBORN|GENTLE|PLAYFUL) [A-Z. ]+$/);
 expect(errors).toEqual([]);
});

test('Pedaldex pages through all four biomes and files each catch on its own page',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('spokemon-caught-v1',JSON.stringify([
  {id:'dear',name:'Dear',count:1,xp:80},{id:'hushowl',name:'Hushowl',count:1,xp:10},
  {id:'krablegs',name:'Krablegs',count:1,xp:10},{id:'germwhale',name:'Germwhale',count:1,xp:10},
  {id:'volcamel',name:'Volcamel',count:1,xp:10},{id:'sketi',name:'Sketi',count:1,xp:10}
 ])));
 await page.goto('/');
 await page.evaluate(()=>document.getElementById('stepRide').click());
 await page.evaluate(()=>document.querySelector('.pk-hitspot.pk-journal').click());
 const board=page.locator('.pk-pedaldex-artboard');
 const page_=async()=>page.evaluate(()=>{
  const svg=document.querySelector('.pk-pedaldex-artboard');
  const texts=[...svg.querySelectorAll('text')].map(t=>t.textContent||'');
  return {biome:svg.dataset.pkPedaldexBiome,
   label:texts.find(t=>t.startsWith('BIOME:')),
   count:texts.find(t=>t.startsWith('SPINDLKIN COLLECTED')),
   art:[...svg.querySelectorAll('image[data-pk-art-source]')].map(i=>i.getAttribute('data-pk-art-source'))};
 });
 const expected=[
  ['forest','BIOME: PINE FOREST','SPINDLKIN COLLECTED 2 / 40',['dear','hushowl']],
  ['coast','BIOME: COAST','SPINDLKIN COLLECTED 2 / 40',['krablegs','germwhale']],
  ['desert','BIOME: HIGH DESERT','SPINDLKIN COLLECTED 1 / 40',['volcamel']],
  ['mountain','BIOME: MOUNTAINS','SPINDLKIN COLLECTED 1 / 40',['sketi']],
  ['forest','BIOME: PINE FOREST','SPINDLKIN COLLECTED 2 / 40',['dear','hushowl']]
 ];
 for(const [i,[biome,label,count,ids]] of expected.entries()){
  await expect(board).toHaveAttribute('data-pk-pedaldex-biome',biome);
  const seen=await page_();
  expect(seen.label).toBe(label);
  expect(seen.count).toBe(count);
  expect(seen.art.sort()).toEqual(ids.map(id=>'pedalkin/creatures/'+id+'.png').sort());
  if(i<expected.length-1)await page.locator('.pk-pedaldex-next').click();
 }
});

test('Pedaldex text uses the game pixel font, not a monospace fallback',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('spokemon-caught-v1',JSON.stringify([{id:'dear',name:'Dear',count:1,xp:10}])));
 await page.goto('/');
 await page.evaluate(()=>document.getElementById('stepRide').click());
 await page.evaluate(()=>document.querySelector('.pk-hitspot.pk-journal').click());
 await expect(page.locator('.pk-pedaldex-artboard')).toBeVisible({timeout:15000});
 const fonts=await page.evaluate(()=>[...document.querySelectorAll('.pk-pedaldex-artboard text')]
  .map(t=>getComputedStyle(t).fontFamily.split(',')[0].replace(/["']/g,'').trim()));
 expect(fonts.length).toBeGreaterThan(3);
 expect(new Set(fonts)).toEqual(new Set(['Pedalkin Minecraft']));
});
