import {test,expect} from '@playwright/test';

async function buddyInfo(page){
 return page.evaluate(()=>{
  const doc=document.querySelector('object.pk-exact-artboard')?.contentDocument;
  const image=doc?.querySelector('#pk-active-buddy image');
  return {species:image?.getAttribute('data-pk-species-id'),
   tier:image?.getAttribute('data-pk-color-level'),
   ready:image?.getAttribute('data-pk-art-state'),
   encoded:image?.getAttribute('href')?.startsWith('data:image/png;base64,')};
 });
}
for(const [species,filename] of [['dear','dear'],['fernie','fernie'],['mossgob','bob-moss']]){
 for(const [level,tier] of [[1,0],[20,20],[50,50],[100,100]]){
  test('Approved original '+filename+' sprite at level '+level+' has color tier '+tier,async({page})=>{
   await page.addInitScript(({species,level})=>{
    localStorage.setItem('spokemon-caught-v1',JSON.stringify([{id:species,
     name:species==='mossgob'?'Bob Moss':species,capturedAt:new Date(0).toISOString(),count:1,
     xp:120*(level-1)**2}]));
    localStorage.setItem('spokemon-buddy-v1',species);
    localStorage.setItem('pedalkin-buddy-variant-v1','standard');
   },{species,level});
   await page.goto('/?artboard=triple&pedalkinPreview=explore');
   await expect.poll(()=>buddyInfo(page),{timeout:15000}).toMatchObject({
    species,tier:String(tier),ready:'ready',encoded:true});
   const state=await page.evaluate(()=>{
    const image=document.querySelector('object.pk-exact-artboard')?.contentDocument?.querySelector('#pk-active-buddy image');
    return {src:image.getAttribute('data-pk-art-source'),uri:image.getAttribute('href')};
   });
   expect(state.src).toBe('pedalkin/creatures/'+filename+'.png');
   const image=await page.evaluate(async uri=>{
    const bitmap=await createImageBitmap(await (await fetch(uri)).blob());
    const canvas=document.createElement('canvas');canvas.width=bitmap.width;canvas.height=bitmap.height;
    const context=canvas.getContext('2d',{willReadFrequently:true});
    context.drawImage(bitmap,0,0);const pixels=context.getImageData(0,0,bitmap.width,bitmap.height).data;
    return {w:bitmap.width,h:bitmap.height,alpha:Array.from(pixels).filter((_,i)=>i%4===3)};
   },state.uri);
   expect(image.w).toBeGreaterThan(0);expect(image.h).toBeGreaterThan(0);
   await page.reload();
   await expect.poll(()=>buddyInfo(page),{timeout:15000}).toMatchObject({species,tier:String(tier),ready:'ready',encoded:true});
  });
 }
}
