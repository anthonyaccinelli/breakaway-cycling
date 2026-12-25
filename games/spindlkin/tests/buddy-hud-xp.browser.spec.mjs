import {test,expect} from '@playwright/test';

const url='/?biomePreview=1&pedalkinPreview=explore&testInput=power';
const readBuddy=()=>({
 // Evaluated within page through page.evaluate(read...)
});

// The approved 1920x1080 Illustrator artboards use identical XP geometry,
// but different class names. Check actual rendered SVG nodes, not a mock bar.
async function buddyState(page){
 return page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  const authored=svg?.querySelector('rect[x="1597.1"][y="761.2"][width="271.1"][height="40.9"]');
  const fill=svg?.querySelector('#pk-live-buddy-xp-fill');
  const label=svg?.querySelector('text[transform="translate(1590.6 748.2) scale(1 1)"]');
  const placeholder=svg?.querySelector('text[transform="translate(1660.6 704.4) scale(1 1)"]');
  const ellipse=svg?.querySelector('ellipse[cx="1724.9"][cy="654"]');
  return {
   artboard:document.querySelector('object.pk-exact-artboard')?.dataset.artboard,
   buddy:svg?.querySelector('#pk-active-buddy')?.getAttribute('data-creature-id')||null,
   label:label?.textContent?.trim(),
   placeholderHidden:placeholder?.getAttribute('visibility')==='hidden',
   exampleHidden:ellipse?.getAttribute('visibility')==='hidden',
   background:authored?.style.fill,
   hasTrack:authored?.dataset.pkBuddyXpTrack,
   fillCount:svg?.querySelectorAll('#pk-live-buddy-xp-fill').length,
   width:Number(fill?.getAttribute('width')),
   maxWidth:266.1,
   ratio:Number(fill?.dataset.pkBuddyXpRatio)
  };
 });
}

test('Buddy placeholder is hidden and 0 XP starts with an empty bar on BOTH original screens',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto(url);
 await expect(page.locator('object.pk-exact-artboard')).toHaveAttribute('data',
  '/pedalkin/SETUP_EXPLORE_ENCOUNTER_Explore.svg',{timeout:16000});
 await expect.poll(async()=>(await buddyState(page)).hasTrack).toBe('true');
 let state=await buddyState(page);
 expect(state).toMatchObject({
  artboard:'explore',placeholderHidden:true,exampleHidden:true,
  background:'rgb(252, 240, 214)',fillCount:1,width:0,ratio:0
 });
 await page.locator('#spindlkin-biome-preview-controls')
  .getByRole('button',{name:'ENCOUNTER',exact:true}).click();
 await expect(page.locator('object.pk-exact-artboard')).toHaveAttribute('data',
  '/pedalkin/SETUP_EXPLORE_ENCOUNTER_Encounter.svg',{timeout:16000});
 await expect.poll(async()=>(await buddyState(page)).hasTrack).toBe('true');
 state=await buddyState(page);
 expect(state).toMatchObject({
  artboard:'encounter',placeholderHidden:true,exampleHidden:true,
  background:'rgb(252, 240, 214)',fillCount:1,width:0,ratio:0
 });
 expect(errors).toEqual([]);
});

test('existing Buddy XP displays actual fractional progress, not original full Illustrator bar',async({page})=>{
 await page.addInitScript(()=>{
  localStorage.setItem('spokemon-caught-v1',JSON.stringify([
   {id:'dear',name:'Dear',capturedAt:'saved',count:1,xp:30}
  ]));
  localStorage.setItem('spokemon-buddy-v1','dear');
 });
 await page.goto(url);
 await expect.poll(async()=>(await buddyState(page)).buddy,{timeout:15000})
  .toContain('dear:standard:level-');
 const state=await buddyState(page);
 expect(state.label).toContain('XP 30 / 120');
 expect(state.width).toBeGreaterThan(65);
 expect(state.width).toBeLessThan(68);
 expect(state.ratio).toBeCloseTo(.25,3);
 expect(state.placeholderHidden).toBe(true);
});

test('taming Dear in no-device preview earns gradually increasing XP only in temporary memory',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/?biomePreview=1&pedalkinPreview=encounter&spokemonSpecies=dear&testInput=power');
 await expect(page.locator('object.pk-exact-artboard')).toHaveAttribute('data',
  '/pedalkin/SETUP_EXPLORE_ENCOUNTER_Encounter.svg',{timeout:16000});
 const realSavedBefore=await page.evaluate(()=>localStorage.getItem('spokemon-caught-v1'));
 await page.evaluate(()=>{
  window.dispatchEvent(new Event('spokemon:demo-start'));
  window.dispatchEvent(new Event('spindlkin:qa-preview-tame'));
 });
 await expect.poll(async()=>(await buddyState(page)).buddy,{timeout:16000})
  .toContain('dear:standard:level-');
 // A new friend starts with essentially zero XP, NEVER a full bar.
 const initial=await buddyState(page);
 expect(initial.width).toBeLessThan(15);
 expect(initial.placeholderHidden).toBe(true);
 expect(initial.exampleHidden).toBe(true);
 await expect.poll(async()=>(await buddyState(page)).width,{timeout:9000})
  .toBeGreaterThan(initial.width+12);
 const gained=await buddyState(page);
 expect(gained.width).toBeLessThan(gained.maxWidth);
 expect(gained.label).toMatch(/FRIENDSHIP LV\. 1 - XP \d+ \/ 120/);
 // A paused preview must stop gaining XP; a timer alone cannot grant it.
 await page.locator('[data-pk-control="simulate"]').click();
 // Allow the last queued 250ms painter tick to settle before comparing a
 // paused interval. XP must stay flat once the simulator is actually paused.
 await page.waitForTimeout(700);
 const pauseBaseline=await buddyState(page);
 await page.waitForTimeout(1300);
 const paused=await buddyState(page);
 expect(paused.width).toBeCloseTo(pauseBaseline.width,0);
 expect(await page.evaluate(()=>localStorage.getItem('spokemon-caught-v1'))).toBe(realSavedBefore);
 expect(errors).toEqual([]);
});
