import {test,expect} from '@playwright/test';

test('missing Illustrator PNG links never paint before the homepage SVG is sanitized',async({page})=>{
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 let releaseSvg;
 const gate=new Promise(resolve=>{releaseSvg=resolve;});
 await page.route('**/pedalkin/SETUP_EXPLORE_ENCOUNTER_RouteDevices.svg',async route=>{
  await gate;
  await route.continue();
 });
 try{
  await page.goto('/',{waitUntil:'domcontentloaded'});
  const shell=page.locator('.pk-combined--exact');
  const stage=shell.locator('.pk-combined-stage');
  await expect(shell).toBeVisible();
  // Artwork download is paused above; even if the browser creates the
  // external <object>, not a pixel of the unprocessed SVG may be painted.
  await expect(stage).toHaveCSS('visibility','hidden');
  await expect(shell).not.toHaveClass(/pk-artwork-ready/);
  releaseSvg();
  await expect(shell).toHaveClass(/pk-artwork-ready/);
  await expect(stage).toHaveCSS('visibility','visible');
  const result=await page.evaluate(()=>{
   const svg=document.querySelector('object.pk-combined-art')?.contentDocument?.documentElement;
   return {images:Array.from(svg?.querySelectorAll('image')||[]).map(n=>n.getAttribute('visibility')),
    font:!!svg?.querySelector('#pk-approved-minecraft-font'),
    viewport:svg?.getAttribute('viewBox')};
  });
  expect(result.images).toEqual(Array(6).fill('hidden'));
  expect(result.font).toBe(true);
  expect(result.viewport).toBe('0 0 1920 1080');
  await page.locator('[data-combined-action="surprise"]').hover();
  const green=await page.evaluate(()=>{
   const svg=document.querySelector('object.pk-combined-art')?.contentDocument?.documentElement;
   const fill=svg?.querySelector('rect[x="487.5"][y="570.3"]')?.style.fill;
   return fill==='rgb(158, 202, 150)'?'#9eca96':fill;
  });
  expect(green).toBe('#9eca96');
  expect(errors).toEqual([]);
 }finally{
  releaseSvg();
 }
});
