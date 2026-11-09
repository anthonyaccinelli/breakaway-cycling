import {test,expect} from '@playwright/test';

test('170px Encounter overlay follows generated-route biome while preserving Illustrator controls',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/?overlayPreview=1');
 const info=await page.evaluate(async()=>{
  const overlay=await import('/src/spindlkin-encounter-overlay.ts');
  const unmount=await overlay.openSpindlkinEncounterOverlay(window,window);
  // Real stream shape; no GPS/sensor/TCX mutation.
  window.dispatchEvent(new CustomEvent('pedalkin:ride-frame',{
   detail:{biomeId:'coast',distanceMeters:1600,elapsedSeconds:100,powerWatts:182}
  }));
  const svg=document.querySelector('svg');
  const backdrop=svg.getElementById('overlay_x5F_background').querySelector('rect');
  // Inspect the actual approved November 8 overlay layout. The earlier
  // main-based branch accidentally reverted these bounded, centered labels.
  const label=(name)=>svg.getElementById(name.replace(/_/g,'_x5F_'))?.querySelector('text');
  window.dispatchEvent(new CustomEvent('spindlkin:overlay-encounter-state',{
   detail:{scene:'encounter',name:'Pipcone',temperament:'Curious',
    targetMin:67,targetMax:77,unit:'RPM',effort:82,
    trust:48,patience:81,patienceMax:90}
  }));
  const approvedLayout={
   prompt:label('encounter_announcement')?.textContent,
   target:label('target_power_range')?.textContent,
   creature:label('creature_name')?.textContent,
   promptAlign:label('encounter_announcement')?.getAttribute('text-anchor'),
   metricAlign:label('power_label')?.getAttribute('text-anchor'),
   creatureAlign:label('creature_name')?.getAttribute('text-anchor'),
   metricWidth:label('power_value')?.getAttribute('data-fit-width'),
   promptClip:label('encounter_announcement')?.getAttribute('clip-path'),
   titleClip:label('creature_name')?.getAttribute('clip-path'),
   titleRect:svg.getElementById('creature_x5F_name')?.querySelector('rect')?.getAttribute('width'),
   forest:!!svg.querySelector('#wShoCz11 image#image1'),
   newLayers:['coast','mountain','desert'].map(biome=>{
    const layer=svg.querySelector('#pk-overlay-landscape-'+biome);
    return {biome,href:layer?.getAttribute('href'),width:layer?.getAttribute('width'),
      height:layer?.getAttribute('height'),transform:layer?.getAttribute('transform'),
      opacity:layer?.style.opacity};
   })
  };
  const before={
   viewBox:svg.getAttribute('viewBox'),fill:backdrop.style.fill,
   backgroundWidth:backdrop.getAttribute('width'),
   promptLocation:svg.getElementById('prompt_x5F_background').querySelector('rect').getAttribute('x'),
   tamingBarX:svg.getElementById('taming_x5F_bar_x5F_track').querySelector('rect').getAttribute('x'),
   originalStyles:!!svg.querySelector('#pk-approved-minecraft-font'),
   approvedLayout
  };
  window.dispatchEvent(new CustomEvent('pedalkin:ride-frame',{detail:{biomeId:'mountain',distanceMeters:2000}}));
  const coastImageOpacity=svg.querySelector('#pk-overlay-landscape-coast')?.style.opacity;
  const mountain=backdrop.style.fill;
  window.dispatchEvent(new CustomEvent('pedalkin:ride-frame',{detail:{biomeId:'desert',distanceMeters:2600}}));
  const mountainImageOpacity=svg.querySelector('#pk-overlay-landscape-mountain')?.style.opacity;
  const desert=backdrop.style.fill;
  window.dispatchEvent(new CustomEvent('pedalkin:ride-frame',{detail:{biomeId:'forest',distanceMeters:3800}}));
  const desertImageOpacity=svg.querySelector('#pk-overlay-landscape-desert')?.style.opacity;
  const forest=backdrop.style.fill;
  unmount();
  return {before,mountain,desert,forest,coastImageOpacity,mountainImageOpacity,desertImageOpacity};
 });
 expect(info.before.viewBox).toBe('0 0 1600 170');
 expect(info.before.backgroundWidth).toBe('1600');
 expect(info.before.fill).toMatch(/#176fa4|rgb\(23, 111, 164\)/);
 expect(info.mountain).toMatch(/#bdc2d8|rgb\(189, 194, 216\)/);
 expect(info.desert).toMatch(/#dd8f34|rgb\(221, 143, 52\)/);
 expect(info.forest).toMatch(/#102f36|rgb\(16, 47, 54\)/);
 expect(info.before.originalStyles).toBe(true);
 expect(info.before.approvedLayout).toMatchObject({
  prompt:'Ride at',target:'67-77',creature:'CURIOUS PIPCONE',
  promptAlign:'middle',metricAlign:'start',creatureAlign:'middle',
  titleRect:'490',forest:true
 });
 expect(info.before.approvedLayout.promptClip).toMatch(/^url\(#pk-overlay-clip-/);
 expect(info.before.approvedLayout.titleClip).toMatch(/^url\(#pk-overlay-clip-/);
 expect(Number(info.before.approvedLayout.metricWidth)).toBeGreaterThan(100);
 for(const layer of info.before.approvedLayout.newLayers){
  expect(layer.href).toContain('/pedalkin/biomes/'+layer.biome+'-landscape.svg');
  expect(layer.width).toBe('666');
  expect(layer.height).toBe('409');
  expect(layer.transform).toBe('translate(496.96 -107.17) scale(.91 .96)');
 }
 expect(info.coastImageOpacity).toBe('1');
 expect(info.mountainImageOpacity).toBe('1');
 expect(info.desertImageOpacity).toBe('1');
 expect(info.before.promptLocation).toBe('10.6');
 expect(Number(info.before.tamingBarX)).toBeGreaterThan(500);
 expect(errors).toEqual([]);
});

test('overlay manual visual preview follows same biome selector without moving any SVG layers',async({page})=>{
 await page.goto('/?overlayPreview=1&biomePreview=1');
 const data=await page.evaluate(async()=>{
  const overlay=await import('/src/spindlkin-encounter-overlay.ts');
  const cleanup=await overlay.openSpindlkinEncounterOverlay(window,window);
  const svg=document.querySelector('svg');
  document.body.dataset.spindlkinPreviewBiome='desert';
  window.dispatchEvent(new CustomEvent('spindlkin:biome-preview-change',{detail:{biome:'desert'}}));
  const desert=svg.querySelector('#overlay_x5F_background rect').style.fill;
  document.body.dataset.spindlkinPreviewBiome='coast';
  window.dispatchEvent(new CustomEvent('spindlkin:biome-preview-change',{detail:{biome:'coast'}}));
  const coast=svg.querySelector('#overlay_x5F_background rect').style.fill;
  const target=svg.querySelector('#taming_x5F_bar_x5F_target_x5F_zone rect');
  const targetBefore={x:target?.getAttribute('x'),height:target?.getAttribute('height')};
  cleanup();
  return {desert,coast,targetBefore,svgWidth:svg.getAttribute('viewBox')};
 });
 expect(data.desert).toMatch(/#dd8f34|rgb\(221, 143, 52\)/);
 expect(data.coast).toMatch(/#176fa4|rgb\(23, 111, 164\)/);
 expect(data.svgWidth).toBe('0 0 1600 170');
 expect(data.targetBefore.height).toBeTruthy();
});
));
  expect(layer.width).toBe('666');
  expect(layer.height).toBe('409');
  expect(layer.transform).toBe('translate(496.96 -107.17) scale(.91 .96)');
 }
 expect(info.coastImageOpacity).toBe('1');
 expect(info.mountainImageOpacity).toBe('1');
 expect(info.desertImageOpacity).toBe('1');
 expect(info.before.promptLocation).toBe('10.6');
 expect(Number(info.before.tamingBarX)).toBeGreaterThan(500);
 expect(errors).toEqual([]);
});

test('overlay manual visual preview follows same biome selector without moving any SVG layers',async({page})=>{
 await page.goto('/?overlayPreview=1&biomePreview=1');
 const data=await page.evaluate(async()=>{
  const overlay=await import('/src/spindlkin-encounter-overlay.ts');
  const cleanup=await overlay.openSpindlkinEncounterOverlay(window,window);
  const svg=document.querySelector('svg');
  document.body.dataset.spindlkinPreviewBiome='desert';
  window.dispatchEvent(new CustomEvent('spindlkin:biome-preview-change',{detail:{biome:'desert'}}));
  const desert=svg.querySelector('#overlay_x5F_background rect').style.fill;
  document.body.dataset.spindlkinPreviewBiome='coast';
  window.dispatchEvent(new CustomEvent('spindlkin:biome-preview-change',{detail:{biome:'coast'}}));
  const coast=svg.querySelector('#overlay_x5F_background rect').style.fill;
  const target=svg.querySelector('#taming_x5F_bar_x5F_target_x5F_zone rect');
  const targetBefore={x:target?.getAttribute('x'),height:target?.getAttribute('height')};
  cleanup();
  return {desert,coast,targetBefore,svgWidth:svg.getAttribute('viewBox')};
 });
 expect(data.desert).toMatch(/#dd8f34|rgb\(221, 143, 52\)/);
 expect(data.coast).toMatch(/#176fa4|rgb\(23, 111, 164\)/);
 expect(data.svgWidth).toBe('0 0 1600 170');
 expect(data.targetBefore.height).toBeTruthy();
});
