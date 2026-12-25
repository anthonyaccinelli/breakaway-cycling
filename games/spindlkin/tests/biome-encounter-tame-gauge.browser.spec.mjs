import {test,expect} from '@playwright/test';

async function tameGauge(page){
 return page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  const root=svg?.querySelector('#pk-tame-gauge');
  const frame=root?.querySelector('rect[x="474"][y="749"]');
  const zone=root?.querySelector('rect[fill="#17363d"]');
  const fill=root?.querySelector('rect[clip-path="url(#pk-tame-fill-clip)"][fill]');
  const background=svg?.querySelector('#pk-biome-landscape-layers');
  const landscape=svg?.querySelector('image');
  const bounds=root?.getBBox();
  return {
   hasGauge:!!root,hasFrame:!!frame,hasZone:!!zone,hasFill:!!fill,
   rootRect:bounds?{x:bounds.x,y:bounds.y,width:bounds.width,height:bounds.height}:null,
   scenery:!!background,landscape:!!landscape,
   aboveLandscape:!!root&&!!background&&!!(background.compareDocumentPosition(root)&Node.DOCUMENT_POSITION_FOLLOWING),
   fillColor:fill?.getAttribute('fill'),
   targetWidth:Number(zone?.getAttribute('width')||0)
  };
 });
}
for(const biome of ['forest','coast','mountain','desert']){
 test('Encounter '+biome+' restores existing tame gauge below creature with original 1920x1080 geometry',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/?biomePreview=1&pedalkinPreview=encounter');
  await expect(page.locator('#spindlkin-biome-preview-controls')).toBeVisible();
  if(biome!=='forest'){
   const names={coast:'COAST',mountain:'MOUNTAINS',desert:'HIGH DESERT'};
   await page.getByRole('button',{name:names[biome],exact:true}).click();
  }
  await expect.poll(async()=> (await tameGauge(page)).hasGauge,{timeout:15000}).toBe(true);
  const gauge=await tameGauge(page);
  expect(gauge.hasFrame).toBe(true);
  expect(gauge.hasZone).toBe(true);
  expect(gauge.hasFill).toBe(true);
  expect(gauge.scenery).toBe(true);
  expect(gauge.landscape).toBe(true);
  expect(gauge.aboveLandscape).toBe(true);
  expect(gauge.targetWidth).toBeGreaterThan(0);
  // Gauge is contained within x380.6..1540.6, y111.3..811.3 landscape.
  expect(gauge.rootRect.x).toBeGreaterThanOrEqual(380);
  expect(gauge.rootRect.y).toBeGreaterThanOrEqual(700);
  expect(gauge.rootRect.y+gauge.rootRect.height).toBeLessThan(811.4);
  expect(gauge.rootRect.x+gauge.rootRect.width).toBeLessThan(1541);
  await page.screenshot({path:'test-results/tame-gauge-'+biome+'-encounter.png',fullPage:true});
  expect(errors).toEqual([]);
 });
}
test('tame gauge follows mode, survives the visual biome crossfade and never appears on Explore',async({page})=>{
 await page.goto('/?biomePreview=1&pedalkinPreview=encounter');
 await expect.poll(async()=> (await tameGauge(page)).hasGauge,{timeout:15000}).toBe(true);
 await page.getByRole('button',{name:'MOUNTAINS',exact:true}).click();
 await expect.poll(async()=>page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  return svg?.dataset.pkActiveBiome;
 })).toBe('mountain');
 expect((await tameGauge(page)).hasGauge).toBe(true);
 await page.getByRole('button',{name:'EXPLORE',exact:true}).click();
 await expect.poll(async()=>page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  return svg?.querySelector('#pk-tame-gauge')===null;
 }),{timeout:12000}).toBe(true);
});
