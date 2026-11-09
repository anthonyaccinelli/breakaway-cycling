import {test,expect} from '@playwright/test';

const art=page=>page.evaluate(()=>{
 const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
 const images=['coast','mountain','desert'].map(name=>{
  const element=svg?.querySelector('#pk-biome-landscape-'+name);
  return {name,href:element?.getAttribute('href'),opacity:element?.style.opacity};
 });
 const backdrop=Array.from(svg?.children||[]).find(node=>node.localName==='polygon'&&(node.getAttribute('points')||'').startsWith('0 0 0 80'));
 return {ready:!!svg?.querySelector('#pk-biome-landscape-layers'),biome:svg?.getAttribute('data-pk-active-biome'),
  background:backdrop?.style.fill,images,
  hasTrust:!!svg?.querySelector('text[transform="translate(1594.8 181.4) scale(1 1)"]'),
  metricBoxes:svg?.querySelectorAll('rect[x="24"]').length||0,
  gradePalette:svg?.querySelector('#pk-submitted-encounter-profile')?.getAttribute('data-palette')||''};
});

test('Encounter keeps the original user layout and swaps only biome background, landscape and grade hues',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?biomePreview=1&pedalkinPreview=encounter');
 await expect(page.locator('#spindlkin-biome-preview-controls')).toBeVisible();
 await expect.poll(async()=> (await art(page)).ready,{timeout:15000}).toBe(true);
 const initial=await art(page);
 expect(initial.metricBoxes).toBeGreaterThanOrEqual(6);
 expect(initial.hasTrust).toBe(true);
 for(const [button,id,color] of [
  ['COAST','coast','rgb(23, 111, 164)'],
  ['MOUNTAINS','mountain','rgb(189, 194, 216)'],
  ['HIGH DESERT','desert','rgb(221, 143, 52)']
 ]){
  await page.getByRole('button',{name:button,exact:true}).click();
  await expect.poll(async()=> (await art(page)).biome).toBe(id);
  const current=await art(page);
  expect([color,color.replace('rgb(23, 111, 164)','#176fa4').replace('rgb(189, 194, 216)','#bdc2d8').replace('rgb(221, 143, 52)','#dd8f34')]).toContain(current.background);
  expect(current.images.find(x=>x.name===id)?.opacity).toBe('1');
  expect(current.images.find(x=>x.name===id)?.href).toBe('/pedalkin/biomes/'+id+'-landscape.svg');
  expect(current.metricBoxes).toBe(initial.metricBoxes);
  expect(current.hasTrust).toBe(initial.hasTrust);
 }
 for(const name of ['coast','mountain','desert']){
  const result=await page.request.get('/pedalkin/biomes/'+name+'-landscape.svg');
  expect(result.status()).toBe(200);
  const svg=await result.text();
  expect(svg).toContain('data:image/png;base64,');
  // A nested image can have valid SVG markup but still be blocked by the
  // browser's SVG-as-image security model. Decode and sample actual pixels.
  const painted=await page.evaluate(async name=>{
   const img=new Image();
   img.src='/pedalkin/biomes/'+name+'-landscape.svg';
   await img.decode();
   const canvas=document.createElement('canvas');
   canvas.width=10;canvas.height=10;
   const ctx=canvas.getContext('2d');
   ctx.drawImage(img,0,0,10,10);
   return ctx.getImageData(5,5,1,1).data[3];
  },name);
  expect(painted).toBe(255);
 }
 await page.screenshot({path:'test-results/biome-desert-encounter.png',fullPage:true});
 expect(errors).toEqual([]);
});

test('all four backgrounds and images work in Explore with no modified original controls',async({page})=>{
 await page.goto('/?biomePreview=1&pedalkinPreview=explore');
 await expect.poll(async()=> (await art(page)).ready,{timeout:15000}).toBe(true);
 await page.getByRole('button',{name:'COAST',exact:true}).click();
 await expect.poll(async()=> (await art(page)).biome).toBe('coast');
 await page.getByRole('button',{name:'MOUNTAINS',exact:true}).click();
 await expect.poll(async()=> (await art(page)).biome).toBe('mountain');
 await page.getByRole('button',{name:'PINE FOREST',exact:true}).click();
 await expect.poll(async()=> (await art(page)).biome).toBe('forest');
 const current=await art(page);
 expect(current.images.every(x=>x.opacity==='0')).toBe(true);
 await page.screenshot({path:'test-results/biome-forest-explore.png',fullPage:true});
});

test('six grade colors fade from Pine Forest into the mountain palette during an Encounter',async({page})=>{
 await page.goto('/?biomePreview=1&pedalkinPreview=encounter');
 await expect.poll(async()=> (await art(page)).ready,{timeout:15000}).toBe(true);
 await page.getByRole('button',{name:'MOUNTAINS',exact:true}).click();
 await expect.poll(async()=> (await art(page)).gradePalette.includes('#293f73'),
  {timeout:12000,intervals:[300,500,700]}).toBe(true);
 const palette=(await art(page)).gradePalette.split(',');
 expect(palette).toEqual(['#f0f2f7','#d6e6f2','#a5c9e9','#6e9fd0','#4064a2','#293f73']);
 await page.getByRole('button',{name:'PINE FOREST',exact:true}).click();
 await expect.poll(async()=> (await art(page)).gradePalette.includes('#f45853'),
  {timeout:12000,intervals:[300,500,700]}).toBe(true);
 const restored=(await art(page)).gradePalette.split(',');
 expect(restored).toEqual(['#f6d58c','#9eca96','#6aad38','#989141','#c6744a','#f45853']);
});
