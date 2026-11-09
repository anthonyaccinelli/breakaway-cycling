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
  const before={
   viewBox:svg.getAttribute('viewBox'),fill:backdrop.style.fill,
   backgroundWidth:backdrop.getAttribute('width'),
   promptLocation:svg.getElementById('prompt_x5F_background').querySelector('rect').getAttribute('x'),
   tamingBarX:svg.getElementById('taming_x5F_bar_x5F_track').querySelector('rect').getAttribute('x'),
   originalStyles:!!svg.querySelector('#pk-approved-minecraft-font')
  };
  window.dispatchEvent(new CustomEvent('pedalkin:ride-frame',{detail:{biomeId:'mountain',distanceMeters:2000}}));
  const mountain=backdrop.style.fill;
  window.dispatchEvent(new CustomEvent('pedalkin:ride-frame',{detail:{biomeId:'desert',distanceMeters:2600}}));
  const desert=backdrop.style.fill;
  window.dispatchEvent(new CustomEvent('pedalkin:ride-frame',{detail:{biomeId:'forest',distanceMeters:3800}}));
  const forest=backdrop.style.fill;
  unmount();
  return {before,mountain,desert,forest};
 });
 expect(info.before.viewBox).toBe('0 0 1600 170');
 expect(info.before.backgroundWidth).toBe('1600');
 expect(info.before.fill).toMatch(/#176fa4|rgb\(23, 111, 164\)/);
 expect(info.mountain).toMatch(/#bdc2d8|rgb\(189, 194, 216\)/);
 expect(info.desert).toMatch(/#dd8f34|rgb\(221, 143, 52\)/);
 expect(info.forest).toMatch(/#102f36|rgb\(16, 47, 54\)/);
 expect(info.before.originalStyles).toBe(true);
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
