import {test,expect} from '@playwright/test';

test('approved Nov 8 overlay text and geometry remain intact as biome landscapes switch',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?overlayPreview=1');
 const observed=await page.evaluate(async()=>{
  const api=await import('/src/spindlkin-encounter-overlay.ts');
  const cleanup=await api.openSpindlkinEncounterOverlay(window,window);
  const svg=document.querySelector('svg');
  const backdrop=svg.querySelector('#overlay_x5F_background rect');
  const text=(name)=>svg.getElementById(name.replace(/_/g,'_x5F_'))?.querySelector('text');
  window.dispatchEvent(new CustomEvent('spindlkin:overlay-encounter-state',{
   detail:{scene:'encounter',name:'Pipcone',temperament:'Curious',
    targetMin:67,targetMax:77,unit:'RPM',effort:82,
    trust:48,patience:81,patienceMax:90}
  }));
  const approved={
   prompt:text('encounter_announcement')?.textContent,
   target:text('target_power_range')?.textContent,
   creature:text('creature_name')?.textContent,
   promptAlign:text('encounter_announcement')?.getAttribute('text-anchor'),
   metricAlign:text('power_label')?.getAttribute('text-anchor'),
   creatureAlign:text('creature_name')?.getAttribute('text-anchor'),
   promptClip:text('encounter_announcement')?.getAttribute('clip-path'),
   titleClip:text('creature_name')?.getAttribute('clip-path'),
   metricMaxWidth:text('power_value')?.getAttribute('data-fit-width'),
   titleWidth:svg.querySelector('#creature_x5F_name rect')?.getAttribute('width'),
   promptX:svg.querySelector('#prompt_x5F_background rect')?.getAttribute('x'),
   tameX:svg.querySelector('#taming_x5F_bar_x5F_track rect')?.getAttribute('x')
  };
  const original=svg.querySelector('#wShoCz11 image#image1');
  const overlays=['coast','mountain','desert'].map(biome=>{
   const layer=svg.querySelector('#pk-overlay-landscape-'+biome);
   return {biome,href:layer?.getAttribute('href'),
    width:layer?.getAttribute('width'),height:layer?.getAttribute('height'),
    transform:layer?.getAttribute('transform'),
    clipped:layer?.closest('#wShoCz11')!==null};
  });
  const snapshots=[];
  for(const biome of ['coast','mountain','desert','forest']){
   window.dispatchEvent(new CustomEvent('pedalkin:ride-frame',{
    detail:{biomeId:biome,distanceMeters:1609.344,elapsedSeconds:100}
   }));
   snapshots.push({
    biome,
    color:backdrop.style.fill,
    active:svg.dataset.pkOverlayBiome,
    opacity:svg.querySelector('#pk-overlay-landscape-'+biome)?.style.opacity,
    visibleLayers:['coast','mountain','desert'].filter(x=>
     svg.querySelector('#pk-overlay-landscape-'+x)?.style.opacity==='1')
   });
  }
  const output={viewBox:svg.getAttribute('viewBox'),approved,
   original:!!original,overlays,snapshots,
   minecraft:!!svg.querySelector('#pk-approved-minecraft-font')};
  cleanup();
  return output;
 });
 expect(observed.viewBox).toBe('0 0 1600 170');
 expect(observed.minecraft).toBe(true);
 expect(observed.original).toBe(true);
 expect(observed.approved).toMatchObject({
  prompt:'Ride at',target:'67-77',creature:'CURIOUS PIPCONE',
  promptAlign:'middle',metricAlign:'start',creatureAlign:'middle',
  titleWidth:'490',promptX:'10.6',tameX:'555'
 });
 expect(observed.approved.promptClip).toContain('pk-overlay-clip-encounter_announcement');
 expect(observed.approved.titleClip).toContain('pk-overlay-clip-creature_name');
 expect(Number(observed.approved.metricMaxWidth)).toBeGreaterThan(100);
 for(const layer of observed.overlays){
  expect(layer.href).toContain('/pedalkin/biomes/'+layer.biome+'-landscape.svg');
  expect(layer.width).toBe('666');
  expect(layer.height).toBe('409');
  expect(layer.transform).toBe('translate(496.96 -107.17) scale(.91 .96)');
  expect(layer.clipped).toBe(true);
 }
 expect(observed.snapshots.map(x=>x.biome)).toEqual(['coast','mountain','desert','forest']);
 expect(observed.snapshots.map(x=>x.active)).toEqual(['coast','mountain','desert','forest']);
 expect(observed.snapshots.map(x=>x.visibleLayers)).toEqual([
  ['coast'],['mountain'],['desert'],[]
 ]);
 const colors=observed.snapshots.map(x=>x.color);
 expect(colors[0]).toMatch(/#176fa4|rgb\(23, 111, 164\)/);
 expect(colors[1]).toMatch(/#bdc2d8|rgb\(189, 194, 216\)/);
 expect(colors[2]).toMatch(/#dd8f34|rgb\(221, 143, 52\)/);
 expect(colors[3]).toMatch(/#102f36|rgb\(16, 47, 54\)/);
 expect(errors).toEqual([]);
});

test('manual biome selector also changes cropped scenery while keeping text panel unchanged',async({page})=>{
 await page.goto('/?overlayPreview=1&biomePreview=1');
 const observed=await page.evaluate(async()=>{
  const api=await import('/src/spindlkin-encounter-overlay.ts');
  const cleanup=await api.openSpindlkinEncounterOverlay(window,window);
  const svg=document.querySelector('svg');
  const read=()=>({
   active:svg.dataset.pkOverlayBiome,
   color:svg.querySelector('#overlay_x5F_background rect')?.style.fill,
   titleWidth:svg.querySelector('#creature_x5F_name rect')?.getAttribute('width')
  });
  document.body.dataset.spindlkinPreviewBiome='desert';
  window.dispatchEvent(new CustomEvent('spindlkin:biome-preview-change'));
  const desert=read();
  document.body.dataset.spindlkinPreviewBiome='coast';
  window.dispatchEvent(new CustomEvent('spindlkin:biome-preview-change'));
  const coast=read();
  cleanup();
  return {desert,coast};
 });
 expect(observed.desert.active).toBe('desert');
 expect(observed.coast.active).toBe('coast');
 expect(observed.desert.color).toMatch(/#dd8f34|rgb\(221, 143, 52\)/);
 expect(observed.coast.color).toMatch(/#176fa4|rgb\(23, 111, 164\)/);
 expect(observed.coast.titleWidth).toBe(observed.desert.titleWidth);
 expect(observed.coast.titleWidth).toBe('490');
});

test('overlay obeys the biome actually shown by the game while active tame holds a boundary',async({page})=>{
 await page.goto('/?overlayPreview=1');
 const observed=await page.evaluate(async()=>{
  const api=await import('/src/spindlkin-encounter-overlay.ts');
  const cleanup=await api.openSpindlkinEncounterOverlay(window,window);
  const scene=document.createElement('div');
  scene.dataset.pkLastShownBiome='forest';document.body.append(scene);
  window.dispatchEvent(new CustomEvent('pedalkin:ride-frame',{detail:{biomeId:'mountain'}}));
  const stillForest=document.querySelector('svg').dataset.pkOverlayBiome;
  scene.dataset.pkLastShownBiome='mountain';
  window.dispatchEvent(new CustomEvent('pedalkin:ride-frame',{detail:{biomeId:'mountain'}}));
  const nowMountain=document.querySelector('svg').dataset.pkOverlayBiome;
  cleanup();
  return {stillForest,nowMountain};
 });
 expect(observed).toEqual({stillForest:'forest',nowMountain:'mountain'});
});

// Since Nov 24 the handheld is the default layout (its own spec); a player who
// picks BOTTOM BAR in Game Controls still gets the approved artwork, no URL flag.
test('04 OVERLAY launches approved 1600x170 artwork when the saved layout is the bar',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('spindlkin-overlay-layout-v1','bar'));
 await page.goto('/?biomePreview=1&pedalkinPreview=encounter');
 await page.evaluate(()=>{
  const pane=document.createElement('iframe');
  pane.id='pk-test-aot-frame';
  pane.hidden=true;
  document.body.append(pane);
  Object.defineProperty(window,'documentPictureInPicture',{
   configurable:true,
   value:{requestWindow:async size=>{
    window.__pkTestOverlaySize=size;
    return pane.contentWindow;
   }}
  });
  document.getElementById('nativeProfile').click();
 });
 await expect.poll(()=>page.evaluate(()=>
  document.querySelector('#pk-test-aot-frame')?.contentDocument
    ?.querySelector('svg')?.getAttribute('viewBox')),{timeout:15000}).toBe('0 0 1600 170');
 const result=await page.evaluate(()=>{
  const svg=document.querySelector('#pk-test-aot-frame').contentDocument.querySelector('svg');
  return {
   size:window.__pkTestOverlaySize,
   prompt:svg.getElementById('encounter_x5F_announcement')?.querySelector('text')?.textContent,
   original:!!svg.querySelector('#wShoCz11 image#image1'),
   coast:!!svg.querySelector('#pk-overlay-landscape-coast'),
   mountain:!!svg.querySelector('#pk-overlay-landscape-mountain'),
   desert:!!svg.querySelector('#pk-overlay-landscape-desert'),
  };
 });
 expect(result.size).toEqual({width:1600,height:170});
 expect(result.prompt).toBe('Ride at');
 expect(result).toMatchObject({original:true,coast:true,mountain:true,desert:true});
});


test('AOT overlay repaints from Encounter to Explore and back without closing the 170px window',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?overlayPreview=1');
 const observed=await page.evaluate(async()=>{
  const api=await import('/src/spindlkin-encounter-overlay.ts');
  const cleanup=await api.openSpindlkinEncounterOverlay(window,window);
  const svg=document.querySelector('svg');
  const text=(name)=>svg.getElementById(name.replace(/_/g,'_x5F_'))?.querySelector('text')?.textContent;
  const state=(detail)=>window.dispatchEvent(new CustomEvent('spindlkin:overlay-encounter-state',{detail}));
  const frame=(detail)=>window.dispatchEvent(new CustomEvent('pedalkin:ride-frame',{detail}));
  frame({biomeId:'forest',powerWatts:165,distanceMeters:1609.344,elapsedSeconds:360});
  state({scene:'encounter',name:'Dear',speciesId:'dear',temperament:'Gentle',
   unit:'W',effort:165,targetMin:135,targetMax:163,axisMin:100,axisMax:220,
   trust:50,patience:40,patienceMax:90,artSrc:'pedalkin/creatures/dear.png'});
  const encountered={
   scene:svg.dataset.pkOverlayScene,title:text('creature_name'),
   target:text('target_power_range'),
   artHidden:svg.getElementById('creature_x5F_artwork')?.getAttribute('visibility'),
   needleHidden:svg.getElementById('taming_x5F_bar_x5F_indicator')?.getAttribute('visibility')
  };
  state({scene:'explore',biomeId:'forest',unit:'W'});
  frame({biomeId:'coast',powerWatts:177,distanceMeters:3218.688,elapsedSeconds:420});
  const explored={
   scene:svg.dataset.pkOverlayScene,title:text('creature_name'),
   prompt:text('encounter_announcement'),middle:text('target_power_range'),
   instruction:text('encounter_instruction'),power:text('power_value'),
   distance:text('distance_value'),time:text('time_value'),
   artHidden:svg.getElementById('creature_x5F_artwork')?.getAttribute('visibility'),
   needleHidden:svg.getElementById('taming_x5F_bar_x5F_indicator')?.getAttribute('visibility'),
   viewBox:svg.getAttribute('viewBox')
  };
  state({scene:'encounter',name:'Pipcone',speciesId:'pipcone',temperament:'Curious',
   unit:'W',effort:190,targetMin:175,targetMax:205,axisMin:115,axisMax:240,
   trust:20,patience:70,patienceMax:90,artSrc:'pedalkin/creatures/pipcone.png'});
  const resumed={
   scene:svg.dataset.pkOverlayScene,title:text('creature_name'),
   target:text('target_power_range'),
   artHidden:svg.getElementById('creature_x5F_artwork')?.getAttribute('visibility'),
   needleHidden:svg.getElementById('taming_x5F_bar_x5F_indicator')?.getAttribute('visibility')
  };
  cleanup();
  return {encountered,explored,resumed};
 });
 expect(observed.encountered).toMatchObject({
  scene:'encounter',title:'GENTLE DEAR',target:'135-163'
 });
 expect(observed.explored).toMatchObject({
  scene:'explore',title:'COAST',prompt:'CONTINUE',middle:'RIDING',
  instruction:'TO EXPLORE',power:'177',distance:'2.00 mi',
  viewBox:'0 0 1600 170',artHidden:'hidden',needleHidden:'hidden'
 });
 expect(observed.resumed).toMatchObject({
  scene:'encounter',title:'CURIOUS PIPCONE',target:'175-205'
 });
 expect(observed.resumed.artHidden).not.toBe('hidden');
 expect(observed.resumed.needleHidden).not.toBe('hidden');
 expect(errors).toEqual([]);
});

test('Real preview game announces Explore to an already-open mock PiP overlay',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?pedalkinPreview=encounter&testInput=power&overlayLayout=bar');
 await expect(page.locator('#pk-cinematic-live')).toBeVisible({timeout:18000});
 await page.evaluate(()=>{
  const pane=document.createElement('iframe');
  pane.id='pk-aot-scene-test';pane.hidden=true;document.body.append(pane);
  Object.defineProperty(window,'documentPictureInPicture',{configurable:true,
   value:{requestWindow:async()=>pane.contentWindow}});
  document.getElementById('nativeProfile').click();
 });
 const scene=()=>page.evaluate(()=>document.getElementById('pk-aot-scene-test')
  ?.contentDocument?.querySelector('svg')?.dataset.pkOverlayScene);
 await expect.poll(scene,{timeout:16000}).toBe('encounter');
 await page.keyboard.press('x');
 await expect(page.locator('object.pk-exact-artboard')).toHaveAttribute('data',
  '/pedalkin/SETUP_EXPLORE_ENCOUNTER_Explore.svg',{timeout:16000});
 await expect.poll(scene,{timeout:16000}).toBe('explore');
 await expect.poll(()=>page.evaluate(()=>document.getElementById('pk-aot-scene-test')
  ?.contentDocument?.querySelector('svg')
  ?.getElementById('creature_x5F_name')?.querySelector('text')?.textContent)).toBe('PINE FOREST');
 // The real game's FIND control must turn the same PiP back to encounter.
 await page.evaluate(()=>document.querySelector('[data-pk-control="encounter"]').click());
 await expect.poll(scene,{timeout:16000}).toBe('encounter');
 expect(errors).toEqual([]);
});

test('QA Explore to Encounter to Explore keeps the same open PiP window without navigation',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/?biomePreview=1&pedalkinPreview=explore&testInput=power&overlayLayout=bar');
 await expect(page.locator('#spindlkin-biome-preview-controls')).toBeVisible();
 // Playwright's framenavigated also fires for History API replaceState.
 // Check document identity and pagehide instead of treating that as a reload.
 await page.evaluate(()=>{
  window.__pkRootDocument=document;
  window.__pkPageHides=0;
  window.addEventListener('pagehide',()=>window.__pkPageHides++);
  const pane=document.createElement('iframe');
  pane.id='pk-aot-qa-lifecycle';pane.hidden=true;
  document.body.append(pane);
  window.__pkPiPDocument=pane.contentDocument;
  Object.defineProperty(window,'documentPictureInPicture',{
   configurable:true,
   value:{requestWindow:async()=>pane.contentWindow}
  });
  document.getElementById('nativeProfile').click();
 });
 const overlayState=()=>page.evaluate(()=>{
  const iframe=document.getElementById('pk-aot-qa-lifecycle');
  const svg=iframe?.contentDocument?.querySelector('svg');
  const text=name=>svg?.getElementById(name.replace(/_/g,'_x5F_'))?.querySelector('text')?.textContent;
  return {
   liveDocument:document===window.__pkRootDocument,
   livePiP:iframe?.contentDocument===window.__pkPiPDocument,
   scene:svg?.dataset.pkOverlayScene,
   width:svg?.getAttribute('viewBox'),
   heading:text('creature_name'),
   power:text('power_value'),
   pagehides:window.__pkPageHides,
   overlayCount:iframe?.contentDocument?.querySelectorAll('svg').length
  };
 });
 await expect.poll(async()=>(await overlayState()).scene,{timeout:15000}).toBe('explore');
 const qa=page.locator('#spindlkin-biome-preview-controls');
 await qa.getByRole('button',{name:'ENCOUNTER',exact:true}).click();
 await expect.poll(async()=>(await overlayState()).scene,{timeout:16000}).toBe('encounter');
 await expect.poll(async()=>{
  const heading=(await overlayState()).heading;
  return !!heading&&heading!=='PINE FOREST'&&heading!=='SYNCING';
 },{timeout:16000}).toBe(true);
 await qa.getByRole('button',{name:'EXPLORE',exact:true}).click();
 await expect.poll(async()=>(await overlayState()).scene,{timeout:16000}).toBe('explore');
 await expect.poll(async()=>(await overlayState()).heading).toBe('PINE FOREST');
 await qa.getByRole('button',{name:'ENCOUNTER',exact:true}).click();
 await expect.poll(async()=>(await overlayState()).scene,{timeout:16000}).toBe('encounter');
 const observed=await overlayState();
 expect(observed.liveDocument).toBe(true);
 expect(observed.livePiP).toBe(true);
 expect(observed.pagehides).toBe(0);
 expect(observed.overlayCount).toBe(1);
 expect(observed.width).toBe('0 0 1600 170');

 expect(errors).toEqual([]);
});

test('Rapid QA scene changes during the classic wipe are queued, never reloaded',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/?biomePreview=1&pedalkinPreview=explore&testInput=power');
 const qa=page.locator('#spindlkin-biome-preview-controls');
 // Playwright's framenavigated also fires for History API replaceState.
 // Check document identity and pagehide instead of treating that as a reload.
 await page.evaluate(()=>{
  window.__pkQAOriginalDocument=document;
  window.__pkQAUnloaded=false;
  window.addEventListener('pagehide',()=>{window.__pkQAUnloaded=true;});
 });
 await qa.getByRole('button',{name:'ENCOUNTER',exact:true}).click();
 await qa.getByRole('button',{name:'EXPLORE',exact:true}).click();
 await expect.poll(()=>page.locator('#pk-cinematic-live').isVisible(),{timeout:16000}).toBe(false);
 await expect(page.locator('object.pk-exact-artboard')).toHaveAttribute('data',
  '/pedalkin/SETUP_EXPLORE_ENCOUNTER_Explore.svg',{timeout:16000});
 expect(await page.evaluate(()=>document===window.__pkQAOriginalDocument&&!window.__pkQAUnloaded)).toBe(true);
 expect(errors).toEqual([]);
});
