import {test,expect} from '@playwright/test';

test('Real game encounter mounts the default cinematic surface and returns to the unchanged Explore screen',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.setViewportSize({width:1920,height:1080});
 await page.goto('/?artboard=triple&pedalkinPreview=explore');
 const overlay=page.locator('#pk-cinematic-live');
 const original=page.locator('object.pk-exact-artboard');
 await expect(overlay).toBeAttached();
 await expect(overlay).toBeHidden();
 await expect(original).toHaveAttribute('data','/pedalkin/SETUP_EXPLORE_ENCOUNTER_Explore.svg');
 await page.locator('.pk-game-toolbar summary').click();
 await page.locator('[data-pk-control="encounter"]').click();
 await expect(original).toHaveAttribute('data','/pedalkin/SETUP_EXPLORE_ENCOUNTER_Encounter.svg',{timeout:18000});
 await expect(overlay).toBeVisible({timeout:18000});
 await expect(overlay).toHaveAttribute('data-scene','encounter');
 await expect(page.locator('#pk-cine-creature')).toHaveAttribute('src',/pedalkin\/creatures\/[a-z0-9-]+\.png$/);
 await expect(page.locator('#pk-cine-profile')).toHaveAttribute('data-zoom','10');
 const metrics=await page.evaluate(()=>{
  const ui=document.querySelector('#pk-cinematic-live').getBoundingClientRect();
  const center=document.querySelector('.pk-cine-tame').getBoundingClientRect();
  const graph=document.querySelector('#pk-cine-profile').getBoundingClientRect();
  const decorative=[...document.querySelectorAll('#pk-cinematic-live *')].filter(el=>{
   const s=getComputedStyle(el);return s.boxShadow!=='none'||s.textShadow!=='none'||s.filter.includes('drop-shadow');
  }).map(x=>x.tagName);
  return {width:ui.width,middle:center.x+center.width/2,screen:innerWidth,
   graphArea:graph.width*graph.height,decorative};
 });
 expect(metrics.width).toBe(metrics.screen);
 expect(Math.abs(metrics.middle-metrics.screen/2)).toBeLessThan(2);
 expect(metrics.graphArea).toBeGreaterThan(9000);
 expect(metrics.decorative).toEqual([]);
 await page.keyboard.press('x');
 await expect(overlay).toBeHidden({timeout:15000});
 await expect(original).toHaveAttribute('data','/pedalkin/SETUP_EXPLORE_ENCOUNTER_Explore.svg',{timeout:15000});
 expect(errors).toEqual([]);
});

test('True game snapshot drives cinematic targets, success outcome and scrolling 10x terrain without saving',async({page})=>{
 await page.goto('/?artboard=triple&pedalkinPreview=encounter&spokemonSpecies=dear');
 const overlay=page.locator('#pk-cinematic-live');
 await expect(overlay).toBeVisible({timeout:20000});
 await expect(page.locator('#pk-cine-creature')).toHaveAttribute('src',/pedalkin\/creatures\/dear\.png$/);
 await expect(page.locator('#pk-cine-target')).toContainText('RIDE AT');
 const before=await page.evaluate(()=>({
  collection:localStorage.getItem('spokemon-caught-v1'),
  eggs:localStorage.getItem('spindlkin-eggs-v1')
 }));
 // Assert within one JS turn: the actual game repaints cadence-mode demo
 // snapshots every 250ms. Do NOT assume a demo cadence input is measured watts.
 const emit=(meters,power)=>page.evaluate(({meters,power})=>{
  const samples=Array.from({length:101},(_,i)=>120+35*Math.sin(i*.15)+i*.3);
  window.dispatchEvent(new CustomEvent('spindlkin:overlay-encounter-state',{detail:{
   scene:'encounter',name:'Dear',speciesId:'dear',biomeId:'coast',unit:'W',
   artSrc:'pedalkin/creatures/dear.png',targetMin:148,targetMax:178,
   axisMin:100,axisMax:220,effort:power,trust:55
  }}));
  window.dispatchEvent(new CustomEvent('spindlkin:cinematic-frame',{detail:{
   samples,totalMeters:10000,distanceMeters:meters,biomeId:'coast',powerWatts:power,
   powerAvailable:true,running:true,connected:true,cadenceRpm:80,speedMph:16
  }}));
  const graph=document.getElementById('pk-cine-profile');
  return {
   effort:document.getElementById('pk-cine-effort').textContent,
   metric:document.getElementById('pk-cine-metric-label').textContent,
   windowStart:Number(graph.dataset.windowStart),
   windowEnd:Number(graph.dataset.windowEnd),
   distanceMeters:graph.dataset.distanceMeters,
   zoom:graph.dataset.zoom,
   polygons:document.querySelectorAll('#pk-cine-grade-bands polygon').length,
   biome:document.getElementById('pk-cinematic-live').dataset.biome
  };
 },{meters,power});
 const first=await emit(2700,174);
 expect(first.effort).toBe('174');
 expect(first.metric).toBe('CURRENT POWER');
 expect(first.biome).toBe('coast');
 expect(first.zoom).toBe('10');
 expect(first.polygons).toBe(72);
 expect(first.windowEnd-first.windowStart).toBeCloseTo(1000,0);
 const second=await emit(5100,190);
 expect(second.effort).toBe('190');
 expect(second.distanceMeters).toBe('5100.0');
 expect(second.windowStart).toBeGreaterThan(first.windowStart);
 const success=await page.evaluate(()=>{
  window.dispatchEvent(new CustomEvent('spindlkin:overlay-encounter-state',{detail:{
   scene:'encounter',name:'Dear',speciesId:'dear',biomeId:'coast',unit:'W',artSrc:'pedalkin/creatures/dear.png',
   targetMin:148,targetMax:178,axisMin:100,axisMax:220,effort:161,trust:100,outcome:'captured'
  }}));
  // Observe the synthetic state synchronously before live game tick replaces it.
  return {
   outcome:document.querySelector('#pk-cinematic-live')?.dataset.outcome,
   name:document.querySelector('#pk-cine-name')?.textContent,
   label:document.querySelector('#pk-cine-trust-label')?.textContent
  };
 });
 expect(success).toEqual({outcome:'captured',name:'DEAR',label:'BEFRIENDED!'});
 expect(await page.evaluate(()=>({collection:localStorage.getItem('spokemon-caught-v1'),eggs:localStorage.getItem('spindlkin-eggs-v1')}))).toEqual(before);
});


test('No-device Encounter preview centers the creature name and moves the power gauge needle with the test slider',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.setViewportSize({width:1536,height:960});
 await page.goto('/?biomePreview=1&pedalkinPreview=encounter&spokemonSpecies=dear&testInput=power');
 await expect(page.locator('#pk-cinematic-live')).toBeVisible({timeout:18000});
 await expect(page.locator('#pk-cine-name')).toHaveText('GENTLE DEAR');
 const layout=await page.evaluate(()=>{
  const title=document.getElementById('pk-cine-name').getBoundingClientRect();
  const panel=document.querySelector('.pk-cine-tame').getBoundingClientRect();
  return {screenCenter:innerWidth/2,titleCenter:title.x+title.width/2,
   insidePanel:title.top>=panel.top&&title.bottom<=panel.bottom,
   nameInLandscape:!!document.querySelector('.pk-cine-land #pk-cine-name')};
 });
 expect(Math.abs(layout.titleCenter-layout.screenCenter)).toBeLessThan(3);
 expect(layout.insidePanel).toBe(true);
 expect(layout.nameInLandscape).toBe(false);
 await expect(page.locator('#pk-cine-target')).toContainText('RIDE AT');
 await expect(page.locator('#pk-cine-bars')).toHaveAttribute('data-ready','true');
 const moveSlider=watts=>page.evaluate(value=>{
  const input=document.querySelector('[data-pk-control="watts"]');
  input.value=String(value);input.dispatchEvent(new Event('input',{bubbles:true}));
  return {
   current:document.getElementById('pk-cine-effort').textContent,
   needle:Number.parseFloat(document.getElementById('pk-cine-needle').style.left),
   hidden:document.getElementById('pk-cine-needle').hidden
  };
 },watts);
 const low=await moveSlider(80),high=await moveSlider(250),mid=await moveSlider(165);
 expect(low.current).toBe('80');
 expect(high.current).toBe('250');
 expect(mid.current).toBe('165');
 expect(low.hidden||high.hidden||mid.hidden).toBe(false);
 expect(low.needle).toBeLessThan(15);
 expect(high.needle).toBeGreaterThan(85);
 expect(mid.needle).toBeGreaterThan(low.needle);
 expect(mid.needle).toBeLessThan(high.needle);
 expect(errors).toEqual([]);
});


test('Biome Explore to Encounter without a species query retains a visible, moving tame gauge',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.setViewportSize({width:1536,height:960});
 // This is the user's route: the Explore link does NOT include spokemonSpecies.
 await page.goto('/?biomePreview=1&pedalkinPreview=explore&testInput=power');
 await page.getByRole('button',{name:'ENCOUNTER',exact:true}).click();
 await expect(page).toHaveURL(/pedalkinPreview=encounter/);
 await expect(page).not.toHaveURL(/spokemonSpecies=/);
 await expect(page.locator('#pk-cinematic-live')).toBeVisible({timeout:20000});
 await expect(page.locator('#pk-cine-name')).toHaveText('GENTLE DEAR');
 await expect(page.locator('#pk-cine-target')).toContainText('RIDE AT');
 await expect(page.locator('#pk-cine-bars')).toHaveAttribute('data-ready','true');
 const inspect=()=>page.evaluate(()=>{
  const meter=document.getElementById('pk-cine-bars');
  const needle=document.getElementById('pk-cine-needle');
  const zones=[...meter.querySelectorAll('.pk-cine-zone')];
  return {
   position:parseFloat(needle.style.left),
   needleVisible:!needle.hidden&&getComputedStyle(needle).display!=='none',
   coloredWidth:zones.reduce((sum,zone)=>sum+zone.getBoundingClientRect().width,0),
   meterWidth:meter.getBoundingClientRect().width,
   greenWidth:zones[1].getBoundingClientRect().width,
   title:document.getElementById('pk-cine-name').textContent
  };
 });
 // Verify the rendered pixels actually occupy the meter: style.left alone
 // passed the previous test even when the user saw an entirely empty gauge.
 await expect.poll(async()=> (await inspect()).needleVisible).toBe(true);
 await expect.poll(async()=> (await inspect()).greenWidth).toBeGreaterThan(10);
 const initial=await inspect();
 expect(initial.coloredWidth).toBeGreaterThan(initial.meterWidth*.85);
 const setPower=watts=>page.evaluate(value=>{
  const input=document.querySelector('[data-pk-control="watts"]');
  input.value=String(value);
  input.dispatchEvent(new Event('input',{bubbles:true}));
 },watts);
 await setPower(80);
 await expect.poll(async()=> (await inspect()).position).toBeLessThan(10);
 await page.waitForTimeout(900);
 expect((await inspect()).needleVisible).toBe(true);
 await setPower(250);
 await expect.poll(async()=> (await inspect()).position).toBeGreaterThan(90);
 await page.waitForTimeout(900);
 expect((await inspect()).needleVisible).toBe(true);
 await setPower(165);
 await expect.poll(async()=> (await inspect()).position).toBeGreaterThan(30);
 await expect.poll(async()=> (await inspect()).position).toBeLessThan(70);
 expect(errors).toEqual([]);
});

test('Cinematic follows real encounter species even when initial preview artwork differs',async({page})=>{
 await page.goto('/?biomePreview=1&pedalkinPreview=encounter&testInput=power');
 await expect(page.locator('#pk-cinematic-live')).toBeVisible({timeout:20000});
 const result=await page.evaluate(()=>{
  window.dispatchEvent(new CustomEvent('spindlkin:overlay-encounter-state',{detail:{
   scene:'encounter',name:'Pipcone',speciesId:'pipcone',artSrc:'pedalkin/creatures/pipcone.png',
   unit:'W',targetMin:145,targetMax:180,axisMin:90,axisMax:240,effort:165,trust:5
  }}));
  return {
   name:document.getElementById('pk-cine-name').textContent,
   target:document.getElementById('pk-cine-target').textContent,
   ready:document.getElementById('pk-cine-bars').dataset.ready,
   src:document.getElementById('pk-cine-creature').getAttribute('src')
  };
 });
 expect(result.name).toBe('PIPCONE');
 expect(result.target).toContain('145');
 expect(result.ready).toBe('true');
 expect(result.src).toContain('pipcone.png');
});

for(const biome of ['forest','coast','mountain','desert']){
 test('Cinematic uses original '+biome+' artwork and colors',async({page})=>{
  await page.route('**/pedalkin/biomes/*-scene.png',route=>route.fulfill({status:404,body:''})); // exercise the no-scene fallback
 await page.goto('/?artboard=triple&pedalkinPreview=encounter&spokemonSpecies=dear');
  const overlay=page.locator('#pk-cinematic-live');
  await expect(overlay).toBeVisible({timeout:20000});
  // The live game republishes its own (forest) snapshot every tick, so the
  // injected state and the assertion must be read in the same JS turn.
  const seen=await page.evaluate(biome=>{
   window.dispatchEvent(new CustomEvent('spindlkin:overlay-encounter-state',{detail:{
    scene:'encounter',name:'Dear',speciesId:'dear',artSrc:'pedalkin/creatures/dear.png',
    biomeId:biome,unit:'W',targetMin:148,targetMax:178,effort:160,
    axisMin:100,axisMax:220,trust:55
   }}));
   return {biome:document.getElementById('pk-cinematic-live').dataset.biome,
    src:document.querySelector('.pk-cine-background').getAttribute('src')};
  },biome);
  expect(seen.biome).toBe(biome);
  expect(seen.src).toContain(biome==='forest'?'forest-from-illustrator.png':biome+'-landscape.svg');
 });
}
