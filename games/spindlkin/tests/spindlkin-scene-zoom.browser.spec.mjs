import {test,expect} from '@playwright/test';
const fixture=new URL('./fixtures/scene-480x290.png',import.meta.url).pathname;
const FRAME={x:100,y:140};
async function withScene(page){
 await page.route('**/pedalkin/biomes/forest-scene.png',r=>r.fulfill({path:fixture,contentType:'image/png'}));
 await page.route('**/pedalkin/biomes/scenes.json',r=>r.fulfill({contentType:'application/json',body:JSON.stringify({forest:FRAME})}));
}

test('Explore shows the whole biome scene in its window, crisp',async({page})=>{
 await withScene(page);
 await page.goto('/?biomePreview=1&pedalkinPreview=explore');
 await expect.poll(()=>page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  const layer=svg?.querySelector('#pk-biome-scene-forest');
  return layer?{ready:layer.dataset.ready,opacity:layer.style.opacity,href:layer.getAttribute('href'),
   fit:layer.getAttribute('preserveAspectRatio'),rendering:layer.style.imageRendering}:null;
 }),{timeout:15000}).toEqual({ready:'true',opacity:'1',href:'/pedalkin/biomes/forest-scene.png',
  fit:'xMidYMid slice',rendering:'pixelated'});
});

test('Encounter frames the artist-chosen 240x135 window at the sprite pixel scale',async({page})=>{
 await page.setViewportSize({width:1920,height:1080});
 await withScene(page);
 await page.goto('/?biomePreview=1&pedalkinPreview=encounter&spokemonSpecies=dear');
 await expect(page.locator('#pk-cinematic-live')).toHaveAttribute('data-scene-kind','scene',{timeout:20000});
 const m=await page.evaluate(()=>{
  const bg=document.querySelector('.pk-cine-background').getBoundingClientRect();
  const land=document.querySelector('.pk-cine-land').getBoundingClientRect();
  const sp=document.getElementById('pk-cine-creature');
  const px=bg.width/480;
  return {px,frameLeftCol:(land.left-bg.left)/px,frameTopRow:(land.top-bg.top)/px,spritePx:sp.offsetWidth/64,
   src:document.querySelector('.pk-cine-background').getAttribute('src')};
 });
 expect(m.src).toContain('forest-scene.png');
 expect(m.px).toBeCloseTo(8,1);
 expect(m.spritePx).toBeCloseTo(m.px,1);
 // At 16:9 the scene box shows exactly the chosen frame from its top-left.
 expect(m.frameLeftCol).toBeCloseTo(FRAME.x,0);
 expect(m.frameTopRow).toBeCloseTo(FRAME.y,0);
});

// The Illustrator-artboard presentation keeps its own camera zoom. The default
// full-width screen zooms inside its own layer (spindlkin-fullwidth.browser.spec).
test('camera zooms in to the encounter and back out to Explore',async({page})=>{
 await page.setViewportSize({width:1920,height:1080});
 await withScene(page);
 await page.goto('/?biomePreview=1&pedalkinPreview=explore&spokemonSpecies=pipcone&layout=artboard');
 await expect.poll(()=>page.evaluate(()=>document.querySelector('object.pk-exact-artboard')
  ?.contentDocument?.querySelector('#pk-biome-scene-forest')?.dataset.ready),{timeout:15000}).toBe('true');
 await page.evaluate(()=>{
  window.__zoomLog=[];
  const o=document.querySelector('.pk-zoom-transition');
  new MutationObserver(()=>window.__zoomLog.push((o.dataset.direction||'')+':'+(o.hidden?'hidden':'shown')))
   .observe(o,{attributes:true,attributeFilter:['hidden','data-direction']});
  window.dispatchEvent(new CustomEvent('spindlkin:qa-scene-request',{detail:{scene:'encounter'}}));
 });
 await expect(page.locator('#pk-cinematic-live')).toBeVisible({timeout:10000});
 await expect(page.locator('.pk-zoom-transition')).toBeHidden({timeout:5000});
 await page.evaluate(()=>window.dispatchEvent(new CustomEvent('spindlkin:qa-scene-request',{detail:{scene:'explore'}})));
 await expect(page.locator('#pk-cinematic-live')).toBeHidden({timeout:10000});
 await expect(page.locator('.pk-zoom-transition')).toBeHidden({timeout:5000});
 const log=await page.evaluate(()=>window.__zoomLog);
 expect(log).toContain('in:shown');
 expect(log).toContain('out:shown');
 // No pixel wipe ran: the zoom replaced it.
 expect(await page.evaluate(()=>document.querySelector('.pk-fullscreen-transition')?.hidden!==false)).toBe(true);
});
