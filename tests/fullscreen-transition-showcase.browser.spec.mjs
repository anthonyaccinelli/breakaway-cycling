import {test,expect} from '@playwright/test';

// The real four-biome Explore/Encounter SVGs and game engine are used.
// No devices, no saved progress, and no changes to the approved 16-bar wipe.
const url='/?biomePreview=1&pedalkinPreview=explore&testInput=power&transitionPreview=1';
const effects=[
 {id:'dissolve',label:'01 PIXEL DISSOLVE'},
 {id:'flash',label:'02 YELLOW FLASH'},
 {id:'crossfade',label:'03 CROSSFADE'},
 {id:'mosaic',label:'04 PIXEL MOSAIC'},
 {id:'color-wipe',label:'05 COLOR WIPE'}
];

test('each of five choices transitions across the actual full viewport and original artboards',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.setViewportSize({width:1536,height:960});
 await page.goto(url);
 const lab=page.locator('#spindlkin-fullscreen-transition-lab');
 const mask=page.locator('#pk-fullscreen-transition-preview');
 const art=page.locator('object.pk-exact-artboard');
 await expect(lab).toBeVisible({timeout:15000});
 await expect(art).toHaveAttribute('data','/pedalkin/SETUP_EXPLORE_ENCOUNTER_Explore.svg');
 const initial=await page.evaluate(()=>{
  window.__pkTransitionDocument=document;
  window.__pkTransitionPageHides=0;
  window.addEventListener('pagehide',()=>window.__pkTransitionPageHides++);
  window.__pkViewTransitions=0;
  const native=document.startViewTransition?.bind(document);
  if(native)document.startViewTransition=(cb)=>{
   window.__pkViewTransitions++;
   return native(cb);
  };
  return {
   real:!!native,
   startingCollection:localStorage.getItem('spokemon-caught-v1'),
   startingBuddy:localStorage.getItem('spokemon-buddy-v1')
  };
 });
 let expected='encounter';
 for(const effect of effects){
  await lab.getByRole('button',{name:effect.label,exact:true}).click();
  await expect(mask).toHaveAttribute('data-effect',effect.id);
  await expect(lab).toHaveAttribute('data-effect',effect.id);
  await expect(lab).toHaveAttribute('data-last-target',expected);
  if(effect.id!=='crossfade'){
   await expect(mask).toBeVisible();
   const coverage=await page.evaluate(()=>{
    const layer=document.getElementById('pk-fullscreen-transition-preview');
    const r=layer.getBoundingClientRect();
    return {left:r.left,top:r.top,width:r.width,height:r.height,
     viewportWidth:window.innerWidth,viewportHeight:window.innerHeight,
     position:getComputedStyle(layer).position,children:layer.querySelectorAll('.pk-fullscreen-transition-tile').length};
   });
   expect(coverage).toMatchObject({left:0,top:0,position:'fixed'});
   expect(coverage.width).toBe(coverage.viewportWidth);
   expect(coverage.height).toBe(coverage.viewportHeight);
   if(effect.id==='dissolve')expect(coverage.children).toBe(510);
   if(effect.id==='mosaic')expect(coverage.children).toBe(198);
  }
  await expect(art).toHaveAttribute('data','/pedalkin/SETUP_EXPLORE_ENCOUNTER_'+
   (expected==='encounter'?'Encounter':'Explore')+'.svg',{timeout:20000});
  await expect(mask).toHaveAttribute('data-phase','idle',{timeout:20000});
  await expect(mask).toBeHidden();
  if(expected==='encounter')await expect(page.locator('#pk-cinematic-live')).toBeVisible({timeout:20000});
  else await expect(page.locator('#pk-cinematic-live')).toBeHidden({timeout:20000});
  const same=await page.evaluate(()=>({
   document:document===window.__pkTransitionDocument,
   pageHides:window.__pkTransitionPageHides
  }));
  expect(same).toEqual({document:true,pageHides:0});
  expected=expected==='explore'?'encounter':'explore';
 }
 const after=await page.evaluate(()=>({
  collection:localStorage.getItem('spokemon-caught-v1'),
  buddy:localStorage.getItem('spokemon-buddy-v1'),
  viewTransitions:window.__pkViewTransitions
 }));
 expect(after.collection).toBe(initial.startingCollection);
 expect(after.buddy).toBe(initial.startingBuddy);
 if(initial.real)expect(after.viewTransitions).toBeGreaterThan(0);
 expect(errors).toEqual([]);
});

test('transitions keep the opened 1600x170 always-on-top overlay alive',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.goto(url);
 await page.evaluate(()=>{
  const pane=document.createElement('iframe');
  pane.id='pk-transition-pip';pane.hidden=true;document.body.append(pane);
  window.__pkTransitionPiPDoc=pane.contentDocument;
  Object.defineProperty(window,'documentPictureInPicture',{configurable:true,
   value:{requestWindow:async()=>pane.contentWindow}});
  document.getElementById('nativeProfile').click();
 });
 const scene=()=>page.evaluate(()=>{
  const pane=document.getElementById('pk-transition-pip');
  const svg=pane?.contentDocument?.querySelector('svg');
  return {alive:pane?.contentDocument===window.__pkTransitionPiPDoc,
   scene:svg?.dataset.pkOverlayScene,viewBox:svg?.getAttribute('viewBox')};
 });
 await expect.poll(async()=>(await scene()).scene,{timeout:15000}).toBe('explore');
 const lab=page.locator('#spindlkin-fullscreen-transition-lab');
 await lab.getByRole('button',{name:'01 PIXEL DISSOLVE'}).click();
 await expect.poll(async()=>(await scene()).scene,{timeout:18000}).toBe('encounter');
 // The scene state changes at the covered midpoint; do not click again
 // until the first animation has actually completed its reveal.
 await expect(page.locator('#pk-fullscreen-transition-preview')).toHaveAttribute('data-phase','idle',{timeout:18000});
 await lab.getByRole('button',{name:'03 CROSSFADE'}).click();
 await expect.poll(async()=>(await scene()).scene,{timeout:18000}).toBe('explore');
 expect(await scene()).toEqual({alive:true,scene:'explore',viewBox:'0 0 1600 170'});
});

test('approved 05 Color Wipe is the default full-screen transition outside the QA lab',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.setViewportSize({width:1536,height:960});
 await page.goto('/?biomePreview=1&pedalkinPreview=explore&testInput=power');
 await expect(page.locator('#spindlkin-fullscreen-transition-lab')).toHaveCount(0);
 const transition=page.locator('#pk-fullscreen-transition-preview');
 await expect(transition).toHaveCount(1);
 await expect(page.locator('.pk-classic-wipe')).toHaveCount(0);
 const qa=page.locator('#spindlkin-biome-preview-controls');
 await qa.getByRole('button',{name:'ENCOUNTER',exact:true}).click();
 await expect(transition).toHaveAttribute('data-effect','color-wipe');
 await expect(transition).toBeVisible({timeout:5000});
 // A hidden overlay correctly has zero geometry. Assert its true viewport
 // coverage while the curtain is visibly animating, not after it finishes.
 const layout=await page.evaluate(()=>{
  const layer=document.getElementById('pk-fullscreen-transition-preview');
  const r=layer.getBoundingClientRect();
  return {width:r.width,height:r.height,left:r.left,top:r.top,
   viewportWidth:innerWidth,viewportHeight:innerHeight,
   visible:!layer.hidden};
 });
 expect(layout).toEqual({width:1536,height:960,left:0,top:0,viewportWidth:1536,viewportHeight:960,visible:true});
 await expect(transition).toHaveAttribute('data-phase','idle',{timeout:16000});
 await expect(page.locator('object.pk-exact-artboard')).toHaveAttribute('data',
  '/pedalkin/SETUP_EXPLORE_ENCOUNTER_Encounter.svg');
});

test('original 16-bar transition is still available via explicit QA fallback only',async({page})=>{
 await page.goto('/?biomePreview=1&pedalkinPreview=explore&testInput=power&classicWipe=1');
 await expect(page.locator('#spindlkin-fullscreen-transition-lab')).toHaveCount(0);
 await expect(page.locator('#pk-fullscreen-transition-preview')).toHaveCount(0);
 await expect(page.locator('.pk-classic-wipe')).toHaveCount(1);
 expect(await page.evaluate(()=>document.querySelectorAll('.pk-classic-wipe-bar').length)).toBe(16);
});

test('reduced-motion preference skips all color flashes while retaining the scene change',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto(url);
 const lab=page.locator('#spindlkin-fullscreen-transition-lab');
 const mask=page.locator('#pk-fullscreen-transition-preview');
 await lab.getByRole('button',{name:'02 YELLOW FLASH'}).click();
 await expect(page.locator('object.pk-exact-artboard')).toHaveAttribute('data',
  '/pedalkin/SETUP_EXPLORE_ENCOUNTER_Encounter.svg',{timeout:18000});
 await expect(mask).toBeHidden();
 await expect(mask).toHaveAttribute('data-phase','idle');
});
