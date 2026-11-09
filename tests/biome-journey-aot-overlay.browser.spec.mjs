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

test('04 OVERLAY launches approved 1600x170 artwork without preview URL flag',async({page})=>{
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
