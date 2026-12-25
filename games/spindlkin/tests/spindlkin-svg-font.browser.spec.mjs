import {test,expect} from '@playwright/test';

async function artworkFont(page,selector){
 return page.evaluate(selector=>{
  const documentSvg=document.querySelector(selector)?.contentDocument;
  const svg=documentSvg?.documentElement;
  const rule=svg?.querySelector('#pk-approved-minecraft-font');
  const text=svg?.querySelector('text');
  return {hasStyle:!!rule,hasBundledFace:rule?.textContent?.includes('data:font/woff2;base64,'),
   hasForcedFace:rule?.textContent?.includes('font-family:"Pedalkin Minecraft",monospace !important;'),
   fontFamily:text?documentSvg.defaultView.getComputedStyle(text).fontFamily:null,
   fontReady:documentSvg?.fonts?.check('700 22px "Pedalkin Minecraft"')??false};
 },selector);
}
test('Route/Devices loads the bundled Minecraft face into its exact Illustrator SVG document',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await expect.poll(async()=> (await artworkFont(page,'object.pk-combined-art')).hasBundledFace,{timeout:15000}).toBe(true);
 await expect.poll(async()=> (await artworkFont(page,'object.pk-combined-art')).fontReady,{timeout:15000}).toBe(true);
 const state=await artworkFont(page,'object.pk-combined-art');
 expect(state.hasStyle).toBe(true);
 expect(state.hasForcedFace).toBe(true);
 expect(state.fontFamily).toContain('Pedalkin Minecraft');
 await page.screenshot({path:'test-results/route-devices-minecraft-font-and-green-hover.png',fullPage:true});
 expect(errors).toEqual([]);
});
for(const scene of ['explore','encounter']){
 test(scene+' loads the same bundled Minecraft face on the supplied Illustrator artwork',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/?pedalkinPreview='+scene);
  await expect.poll(async()=> (await artworkFont(page,'object.pk-exact-artboard')).hasBundledFace,{timeout:15000}).toBe(true);
  await expect.poll(async()=> (await artworkFont(page,'object.pk-exact-artboard')).fontReady,{timeout:15000}).toBe(true);
  const state=await artworkFont(page,'object.pk-exact-artboard');
  expect(state.hasForcedFace).toBe(true);
  expect(state.fontFamily).toContain('Pedalkin Minecraft');
  expect(errors).toEqual([]);
 });
}
