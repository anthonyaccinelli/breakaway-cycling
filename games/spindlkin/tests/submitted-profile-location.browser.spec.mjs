import {test,expect} from '@playwright/test';

test('Route/Devices removes authored placeholder and expands six-color profile to frame edges',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?artboard=triple');
 const artwork=page.locator('object.pk-combined-art');
 await expect(artwork).toHaveAttribute('data','/pedalkin/SETUP_EXPLORE_ENCOUNTER_RouteDevices.svg');
 await expect.poll(()=>page.evaluate(()=>{
  const root=document.querySelector('object.pk-combined-art')?.contentDocument;
  return root?.querySelector('path.st27[d^="M27.6"]')?.getAttribute('visibility');
 })).toBe('hidden');
 await expect.poll(()=>page.locator('[data-combined-chart] svg path[fill]').count()).toBeGreaterThan(100);
 const geometry=await page.evaluate(()=>{
  const stage=document.querySelector('.pk-combined-stage')?.getBoundingClientRect();
  const chart=document.querySelector('.pk-combined-profile')?.getBoundingClientRect();
  return stage&&chart?{left:(chart.left-stage.left)*1920/stage.width,
   right:(chart.right-stage.left)*1920/stage.width,bottom:(chart.bottom-stage.top)*1080/stage.height}:null;
 });
 expect(geometry?.left).toBeGreaterThanOrEqual(30);
 expect(geometry?.left).toBeLessThanOrEqual(34);
 expect(geometry?.right).toBeGreaterThanOrEqual(923);
 expect(geometry?.bottom).toBeGreaterThanOrEqual(395);
 expect(errors).toEqual([]);
});

test('Explore restores prompt lines and real route gradient without the green placeholder',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?pedalkinPreview=explore&artboard=triple');
 await expect.poll(()=>page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  return svg?.querySelector('#pk-submitted-explore-dialogue')?.querySelectorAll('text').length||0;
 })).toBe(2);
 await expect.poll(()=>page.evaluate(()=>{
  return document.querySelector('.pk-game-dynamic-art')?.querySelectorAll('g[clip-path="url(#pk-spokemon-grade-clip)"] rect').length||0;
 })).toBeGreaterThan(30);
 const state=await page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  const txt=Array.from(svg?.querySelectorAll('#pk-submitted-explore-dialogue text')||[]).map(x=>x.textContent);
  const colors=new Set(Array.from(document.querySelectorAll('.pk-game-dynamic-art rect[fill]')).map(x=>x.getAttribute('fill')));
  return {hidden:svg?.querySelector('path.st26[d^="M378.5"]')?.getAttribute('visibility'),txt,colors:[...colors]};
 });
 expect(state.hidden).toBe('hidden');
 expect(state.txt.every(x=>x&&x.length>0)).toBe(true);
 expect(state.colors.some(x=>['#f6d58c','#9eca96','#6aad38','#989141','#c6744a','#f45853'].includes(x))).toBe(true);
 await page.screenshot({path:'test-results/revised-explore-prompts-and-graded-terrain.png',fullPage:true});
 expect(errors).toEqual([]);
});

test('Encounter uses the bottom-RIGHT menu box for the new gradient; bottom-left dialogue survives',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?pedalkinPreview=encounter&artboard=triple');
 await expect.poll(()=>page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  return svg?.querySelector('#pk-submitted-encounter-profile')?.querySelectorAll('path[fill]').length||0;
 })).toBeGreaterThan(80);
 const chart=await page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  const g=svg?.querySelector('#pk-submitted-encounter-profile');
  const rect=g?.querySelector('rect');
  const menu=[...svg?.querySelectorAll('text')||[]].filter(x=>['MENU','BUDDY','STATS','SAVE & CLOSE'].includes(x.textContent?.trim()||''));
  const prompt=svg?.querySelector('text[transform="translate(56 926.7)"]');
  const colors=[...new Set([...g?.querySelectorAll('path[fill]')||[]].map(x=>x.getAttribute('fill')))];
  return {x:Number(rect?.getAttribute('x')),y:Number(rect?.getAttribute('y')),
   width:Number(rect?.getAttribute('width')),menuHidden:menu.every(x=>x.getAttribute('visibility')==='hidden'),
   prompt:prompt?.textContent,colors};
 });
 expect(chart.x).toBeGreaterThan(1312);
 expect(chart.y).toBeGreaterThan(836);
 expect(chart.x+chart.width).toBeLessThan(1896);
 expect(chart.menuHidden).toBe(true);
 expect(chart.prompt).toBeTruthy();
 expect(chart.colors.some(x=>['#f6d58c','#9eca96','#6aad38','#989141','#c6744a','#f45853'].includes(x))).toBe(true);
 await expect(page.locator('.pk-ride-host')).toHaveAttribute('data-pk-bottom-right-chart','true');
 await page.screenshot({path:'test-results/revised-encounter-right-gradient.png',fullPage:true});
 expect(errors).toEqual([]);
});
