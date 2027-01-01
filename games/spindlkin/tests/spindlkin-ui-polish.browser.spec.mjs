import {test,expect} from '@playwright/test';

// Regression coverage for the Nov 16 Explore / Encounter / Overlay UI pass.
const artText=page=>page.evaluate(()=>{
 const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
 return [...svg?.querySelectorAll('text')||[]].map(t=>t.textContent||'');
});

test('Explore test ride shows simulated readouts instead of idle native dashes',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width:1920,height:1080});
 await page.goto('/?pedalkinPreview=explore');
 await expect(page.locator('object.pk-exact-artboard')).toHaveAttribute('data',/Explore\.svg$/);
 await expect.poll(async()=>(await artText(page)).some(t=>t==='— W')).toBe(true);
 await page.locator('.pk-game-toolbar summary').click();
 await page.locator('[data-pk-control="simulate"]').click();
 // The native recorder keeps broadcasting idle frames; they must not reset
 // the test ride's cards back to "— RPM" on every tick.
 await expect.poll(async()=>(await artText(page)).some(t=>/^\d+ RPM$/.test(t)),{timeout:10000}).toBe(true);
 await page.waitForTimeout(1500);
 const texts=await artText(page);
 expect(texts.some(t=>/^\d+ RPM$/.test(t))).toBe(true);
 expect(texts).not.toContain('— RPM');
 const state=await page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard').contentDocument.documentElement;
  const stats=[...svg.querySelectorAll('text[transform="translate(1436 1004)"] tspan')][0];
  return {
   chip:!!svg.querySelector('#pk-submitted-explore-dialogue [data-line="instruction-chip"]'),
   dialogueState:svg.querySelector('#pk-submitted-explore-dialogue')?.dataset.state,
   statsX:stats?.getAttribute('x'),
   rustle:svg.querySelectorAll('#pk-rustle [data-pk-rustle-pip]').length,
   activeCard:svg.querySelector('rect[data-pk-metric-active="true"]')?.dataset.pkMetricCard,
   labels:[...document.querySelectorAll('.pk-game-dynamic-art [data-pk-profile-label]')].map(g=>g.dataset.pkProfileLabel)
  };
 });
 expect(state.chip).toBe(true);
 expect(state.dialogueState).toBe('test');
 expect(state.statsX).toBe('-84');
 expect(state.rustle).toBe(5);
 expect(state.activeCard).toBeTruthy();
 expect(state.labels).toEqual(expect.arrayContaining(['rider','end']));
 expect(errors).toEqual([]);
});

test('Encounter tells the rider which way to go and centres IN RANGE',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width:1536,height:960});
 await page.goto('/?biomePreview=1&pedalkinPreview=encounter&spokemonSpecies=dear');
 await expect(page.locator('#pk-cinematic-live')).toBeVisible({timeout:20000});
 const read=effort=>page.evaluate(effort=>{
  window.dispatchEvent(new CustomEvent('spindlkin:overlay-encounter-state',{detail:{
   scene:'encounter',name:'Dear',speciesId:'dear',temperament:'gentle',unit:'RPM',
   artSrc:'pedalkin/creatures/dear.png',targetMin:62,targetMax:71,effort,trust:20,patience:60,patienceMax:90
  }}));
  window.dispatchEvent(new CustomEvent('spindlkin:cinematic-frame',{detail:{
   samples:Array.from({length:50},(_,i)=>100+i),totalMeters:8000,distanceMeters:500,
   cadenceRpm:effort,connected:true,running:true
  }}));
  const meter=document.getElementById('pk-cine-bars').getBoundingClientRect();
  const green=document.querySelector('.pk-cine-good').getBoundingClientRect();
  return {zone:document.getElementById('pk-cinematic-live').dataset.zone,
   cue:document.getElementById('pk-cine-cue').textContent,
   name:document.getElementById('pk-cine-name').textContent,
   trust:document.getElementById('pk-cine-trust').getAttribute('aria-valuenow'),
   greenShare:green.width/meter.width,
   greenCentre:(green.x+green.width/2-meter.x)/meter.width};
 },effort);
 const below=await read(50),inside=await read(66),above=await read(95);
 expect(below).toMatchObject({zone:'below',cue:'PUSH ▲ +12 RPM'});
 expect(inside).toMatchObject({zone:'in',cue:'IN RANGE · HOLD IT'});
 expect(above).toMatchObject({zone:'above',cue:'EASE UP ▼ −24 RPM'});
 expect(inside.name).toBe('GENTLE DEAR');
 expect(inside.greenShare).toBeGreaterThan(.25);
 expect(Math.abs(inside.greenCentre-.5)).toBeLessThan(.05);
 expect(inside.trust).toBe('20');
 expect(errors).toEqual([]);
});

test('Encounter is truly full screen: tabs tuck away and controls compact',async({page})=>{
 await page.setViewportSize({width:1366,height:768});
 await page.goto('/?biomePreview=1&pedalkinPreview=encounter');
 await expect(page.locator('#pk-cinematic-live')).toBeVisible({timeout:20000});
 await expect(page.locator('.pk-ride-host')).toHaveAttribute('data-pk-scene','encounter');
 // The tabs fade back in on hover by design; Playwright's mouse starts at
 // (0,0), on top of the tab bar, so move it into the scene first.
 await page.mouse.move(683,500);
 await expect.poll(()=>page.evaluate(()=>getComputedStyle(document.querySelector('.pk-ride-nav')).opacity)).toBe('0');
 const hidden=await page.evaluate(()=>['collection','fullscreen','encounter'].map(id=>
  getComputedStyle(document.querySelector('[data-pk-control="'+id+'"]')).display));
 expect(hidden).toEqual(['none','none','none']);
 const save=page.getByRole('button',{name:'EXPORT SPINDLKIN SAVE'});
 if(await save.count())await expect(save).toBeHidden();
 // Test-ride input stays reachable while it is the only way to play.
 await expect(page.locator('[data-pk-control="simulate"]')).toBeVisible();
});

test('Save & Close asks before ending the ride',async({page})=>{
 await page.goto('/?pedalkinPreview=explore');
 await expect(page.locator('object.pk-exact-artboard')).toHaveAttribute('data',/Explore\.svg$/);
 await page.locator('.pk-game-toolbar summary').click();
 await page.locator('[data-pk-control="simulate"]').click();
 await page.evaluate(()=>document.querySelector('.pk-hitspot.pk-save')?.click());
 await expect(page.locator('.pk-popup-title')).toHaveText('END THIS RIDE?');
 await expect(page.locator('body')).toHaveAttribute('data-breakaway-screen','ride');
 await expect(page.locator('.pk-save-confirm')).toBeVisible();
});

test('04 Overlay names the unit and colours trust as progress',async({page})=>{
 await page.goto('/?overlayPreview=1');
 const out=await page.evaluate(async()=>{
  const api=await import('/src/spindlkin-encounter-overlay.ts');
  const cleanup=await api.openSpindlkinEncounterOverlay(window,window);
  const svg=document.querySelector('svg');
  window.dispatchEvent(new CustomEvent('spindlkin:overlay-encounter-state',{detail:{
   scene:'encounter',name:'Pipcone',temperament:'Curious',targetMin:67,targetMax:77,unit:'RPM',
   effort:90,trust:48,patience:61,patienceMax:90}}));
  const text=name=>svg.getElementById(name.replace(/_/g,'_x5F_'))?.querySelector('text')?.textContent;
  const r=name=>svg.getElementById(name.replace(/_/g,'_x5F_'))?.querySelector('rect');
  const result={instruction:text('encounter_instruction'),trustFill:r('trust_bar_fill')?.style.fill,
   zone:svg.dataset.pkOverlayZone};
  cleanup();
  return result;
 });
 expect(out.instruction).toBe('RPM to tame it!');
 expect(out.trustFill).toMatch(/79, 159, 105|#4f9f69/i);
 expect(out.zone).toBe('above');
});

test('gliding Curious/Playful target slides along a fixed scale with its label',async({page})=>{
 await page.setViewportSize({width:1536,height:960});
 await page.goto('/?biomePreview=1&pedalkinPreview=encounter&spokemonSpecies=pipcone');
 await expect(page.locator('#pk-cinematic-live')).toBeVisible({timeout:20000});
 const at=(min,max,motion)=>page.evaluate(({min,max,motion})=>{
  const root=document.getElementById('pk-cinematic-live');
  // Disable the 0.25s easing so geometry is read at its final position.
  root.querySelectorAll('.pk-cine-zone,.pk-cine-zones').forEach(el=>el.style.transition='none');
  window.dispatchEvent(new CustomEvent('spindlkin:overlay-encounter-state',{detail:{
   scene:'encounter',name:'Pipcone',speciesId:'pipcone',temperament:'curious',unit:'RPM',
   artSrc:'pedalkin/creatures/pipcone.png',targetMin:min,targetMax:max,
   envelopeMin:67,envelopeMax:93,targetMotion:motion,effort:(min+max)/2,trust:30}}));
  const meter=document.getElementById('pk-cine-bars').getBoundingClientRect();
  const g=document.querySelector('.pk-cine-good').getBoundingClientRect();
  const label=[...document.querySelectorAll('.pk-cine-zones span')][1].getBoundingClientRect();
  return {centre:(g.x+g.width/2-meter.x)/meter.width,width:g.width/meter.width,
   labelCentre:(label.x+label.width/2-meter.x)/meter.width,
   motion:root.dataset.motion,gliding:root.dataset.gliding,cue:document.getElementById('pk-cine-cue').textContent};
 },{min,max,motion});
 const low=await at(67,77,'resting'),mid=await at(74,84,'rising'),high=await at(84,93,'resting');
 expect(low.gliding).toBe('true');
 expect(mid.motion).toBe('rising');
 expect(mid.cue).toBe('IN RANGE · FOLLOW IT ▲');
 expect(low.centre).toBeLessThan(mid.centre);
 expect(mid.centre).toBeLessThan(high.centre);
 // Fixed scale: the band keeps (nearly) the same width as it travels.
 expect(Math.abs(low.width-high.width)).toBeLessThan(.03);
 for(const s of [low,mid,high])expect(Math.abs(s.labelCentre-s.centre)).toBeLessThan(.08);
});

test('a native 240x135 backdrop is drawn at the same pixel scale as the 64x64 creature',async({page})=>{
 await page.setViewportSize({width:1920,height:1080});
 const fixture=new URL('./fixtures/backdrop-240x135.png',import.meta.url).pathname;
 await page.route('**/pedalkin/biomes/forest-encounter.png',route=>route.fulfill({path:fixture,contentType:'image/png'}));
 await page.route('**/pedalkin/biomes/*-scene.png',route=>route.fulfill({status:404,body:''})); // exercise the no-scene fallback
 await page.goto('/?biomePreview=1&pedalkinPreview=encounter&spokemonSpecies=dear');
 await expect(page.locator('#pk-cinematic-live')).toBeVisible({timeout:20000});
 await expect(page.locator('#pk-cinematic-live')).toHaveAttribute('data-native-backdrop','true',{timeout:10000});
 const m=await page.evaluate(()=>{
  const bg=document.querySelector('.pk-cine-background'),sp=document.getElementById('pk-cine-creature');
  const land=document.querySelector('.pk-cine-land').getBoundingClientRect();
  const b=bg.getBoundingClientRect(),s=sp.getBoundingClientRect();
  return {src:bg.getAttribute('src'),bgPx:b.width/240,bgPxY:b.height/135,spritePx:sp.offsetWidth/64,spriteH:sp.offsetHeight/64,
   coversWidth:b.left<=land.left+.5&&b.right>=land.right-.5,top:b.top-land.top,
   rendering:[getComputedStyle(bg).imageRendering,getComputedStyle(sp).imageRendering]};
 });
 expect(m.src).toContain('forest-encounter.png');
 expect(m.bgPx).toBeCloseTo(8,1);           // exactly 8x at 1080p
 expect(m.bgPxY).toBeCloseTo(m.bgPx,2);     // square pixels
 // Layout size (ignores the creature's reaction animation transforms).
 expect(m.spritePx).toBeCloseTo(m.bgPx,1);  // creature pixels == background pixels
 expect(m.spriteH).toBeCloseTo(m.bgPx,1);
 expect(m.coversWidth).toBe(true);
 expect(Math.abs(m.top)).toBeLessThan(1);   // anchored to the top; HUD hides the bottom rows
 expect(m.rendering).toEqual(['pixelated','pixelated']);
});

test('without a native backdrop the legacy landscape and sizing stay unchanged',async({page})=>{
 await page.route('**/pedalkin/biomes/*-scene.png',route=>route.fulfill({status:404,body:''})); // exercise the no-scene fallback
 await page.route('**/pedalkin/biomes/*-encounter.png',route=>route.fulfill({status:404,body:''}));
 await page.goto('/?biomePreview=1&pedalkinPreview=encounter&spokemonSpecies=dear');
 await expect(page.locator('#pk-cinematic-live')).toBeVisible({timeout:20000});
 await page.waitForTimeout(1500);
 await expect(page.locator('#pk-cinematic-live')).not.toHaveAttribute('data-native-backdrop','true');
 expect(await page.locator('.pk-cine-background').getAttribute('src')).toContain('forest-from-illustrator.png');
});

for(const [label,w,h] of [['16:9',1920,1080],['16:10',1680,1050],['21:9',2560,1080],['32:9',3840,1080],['phone',390,844],['phone landscape',844,390]]){
 test('creature stands in the template box on the backdrop at '+label,async({page})=>{
  await page.setViewportSize({width:w,height:h});
  const fixture=new URL('./fixtures/backdrop-240x135.png',import.meta.url).pathname;
  await page.route('**/pedalkin/biomes/forest-encounter.png',route=>route.fulfill({path:fixture,contentType:'image/png'}));
 await page.route('**/pedalkin/biomes/*-scene.png',route=>route.fulfill({status:404,body:''})); // exercise the no-scene fallback
  await page.goto('/?biomePreview=1&pedalkinPreview=encounter&spokemonSpecies=dear');
  await expect(page.locator('#pk-cinematic-live')).toHaveAttribute('data-native-backdrop','true',{timeout:20000});
  await page.waitForTimeout(300);
  const g=await page.evaluate(()=>{
   const bg=document.querySelector('.pk-cine-background').getBoundingClientRect();
   const land=document.querySelector('.pk-cine-land').getBoundingClientRect();
   const sp=document.getElementById('pk-cine-creature');
   const px=bg.width/240;
   // Layout box (offset*) ignores the reaction animation transforms.
   const left=land.left+sp.offsetLeft-(sp.offsetWidth/2),top=land.top+sp.offsetTop;
   return {px,feetRow:(top+sp.offsetHeight-bg.top)/px,leftCol:(left-bg.left)/px,topRow:(top-bg.top)/px,
    gapTop:bg.top-land.top,gapBottom:land.bottom-bg.bottom,
    creatureVisible:top>=land.top-.5&&top+sp.offsetHeight<=land.bottom+.5};
  });
  // Feet on row 89 and box at columns 88-151 of the 240x135 template.
  expect(Math.abs(g.feetRow-89)).toBeLessThan(.6);
  expect(Math.abs(g.topRow-25)).toBeLessThan(.6);
  expect(Math.abs(g.leftCol-88)).toBeLessThan(.6);
  // The art always fills the scene: no empty strip above or below.
  expect(g.gapTop).toBeLessThanOrEqual(.5);
  expect(g.gapBottom).toBeLessThanOrEqual(.5);
  // The whole creature is always on screen.
  expect(g.creatureVisible).toBe(true);
 });
}
