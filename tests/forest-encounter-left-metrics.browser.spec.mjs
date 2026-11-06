import {test,expect} from '@playwright/test';

test('Explore uses existing forest image and shrinks only left numerical readouts ten percent',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?artboard=triple&pedalkinPreview=explore');
 await expect.poll(()=>page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  return svg?.querySelector('image')?.getAttribute('href');
 })).toBe('/pedalkin/forest-from-illustrator.png');
 const metrics=await page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  const positions=['184.8','308.2','431.6','555','678.4','801.8'];
  const left=positions.map(y=>svg?.querySelector('text[transform="translate(48 '+y+')"]')?.style.fontSize);
  const right=svg?.querySelector('text[transform="translate(1594.8 181.4) scale(1 1)"]');
  return {left,rightInlineFont:right?.style.fontSize,rightComputedFont:right?right.ownerDocument.defaultView.getComputedStyle(right).fontSize:null};
 });
 expect(metrics.left).toEqual(Array(6).fill('63px'));
 expect(metrics.rightInlineFont).toBe('');
 expect(metrics.rightComputedFont).toBeTruthy();
 // The authored image may not escape the precise 1160x700 center frame.
 const landscape=await page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  const image=svg?.querySelector('image');
  const clip=svg?.querySelector('#pk-submitted-landscape-clip rect');
  return {x:image?.getAttribute('x'),y:image?.getAttribute('y'),
   width:image?.getAttribute('width'),height:image?.getAttribute('height'),
   transform:image?.getAttribute('transform'),clipPath:image?.getAttribute('clip-path'),
   bounds:clip?['x','y','width','height'].map(k=>clip.getAttribute(k)):null};
 });
 expect(landscape).toMatchObject({x:'380.6',y:'111.3',width:'1160',height:'700',
  transform:null,clipPath:'url(#pk-submitted-landscape-clip)',
  bounds:['380.6','111.3','1160','700']});
 const image=await page.request.get('/pedalkin/forest-from-illustrator.png');
 expect(image.status()).toBe(200);
 expect(errors).toEqual([]);
});

test('Encounter forest image renders and bottom RIGHT chart uses valid SVG path namespace at two-mile zoom',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?artboard=triple&pedalkinPreview=encounter');
 await expect.poll(()=>page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  return svg?.querySelector('#pk-submitted-encounter-profile svg path')?.namespaceURI;
 })).toBe('http://www.w3.org/2000/svg');
 const state=await page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  const group=svg?.querySelector('#pk-submitted-encounter-profile');
  const nested=group?.querySelector('svg');
  const path=nested?.querySelector('path[fill]');
  return {visibleMiles:group?.getAttribute('data-visible-miles'),
   imageHref:svg?.querySelector('image')?.getAttribute('href'),
   pathCount:nested?.querySelectorAll('path[fill]').length,
   namespace:nested?.namespaceURI,
   pathBox:path?.getBBox().width,
   x:Number(nested?.getAttribute('x')),y:Number(nested?.getAttribute('y'))};
 });
 expect(state.visibleMiles).toBe('2');
 expect(state.imageHref).toBe('/pedalkin/forest-from-illustrator.png');
 const encounterBox=await page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  const image=svg?.querySelector('image');
  const clip=svg?.querySelector('#pk-submitted-landscape-clip rect');
  const values=['184.8','308.2','431.6','555','678.4','801.8'].map(y=>
   svg?.querySelector('text[transform="translate(48 '+y+')"]')?.style.fontSize);
  const right=svg?.querySelector('text[transform="translate(1594.8 181.4) scale(1 1)"]');
  return {bounds:clip?['x','y','width','height'].map(k=>clip.getAttribute(k)):null,
   imageSize:[image?.getAttribute('width'),image?.getAttribute('height')],
   imageTransform:image?.getAttribute('transform'),
   clipPath:image?.getAttribute('clip-path'),
   leftFonts:values,rightInlineFont:right?.style.fontSize};
 });
 expect(encounterBox).toMatchObject({
  bounds:['380.6','111.3','1160','700'],imageSize:['1160','700'],
  imageTransform:null,clipPath:'url(#pk-submitted-landscape-clip)',
  leftFonts:Array(6).fill('63px'),rightInlineFont:''
 });
 expect(state.namespace).toBe('http://www.w3.org/2000/svg');
 expect(state.pathCount).toBeGreaterThan(100);
 expect(state.pathBox).toBeGreaterThan(0);
 expect(state.x).toBeGreaterThan(1312);
 expect(state.y).toBeGreaterThan(836);
 await page.screenshot({path:'test-results/fixed-encounter-upcoming-elevation.png',fullPage:true});
 expect(errors).toEqual([]);
});

test('Route/Devices hides broken external icon image references on the artboard only',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?artboard=triple');
 await expect.poll(()=>page.evaluate(()=>{
  const svg=document.querySelector('object.pk-combined-art')?.contentDocument?.documentElement;
  return svg?.querySelectorAll('image[visibility="hidden"]').length;
 })).toBe(6);
 await expect(page.locator('[data-combined-device="trainer"]')).toBeVisible();
 await expect(page.locator('[data-combined-device="hr"]')).toBeVisible();
 expect(errors).toEqual([]);
});
