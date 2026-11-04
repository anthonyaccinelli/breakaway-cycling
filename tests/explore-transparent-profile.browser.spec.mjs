import {test,expect} from '@playwright/test';

test('Explore route profile retains colored terrain, contour and rider without dark backdrop',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?pedalkinPreview=explore');
 await expect(page.locator('body')).toHaveAttribute('data-breakaway-screen','ride');
 await expect(page.locator('object.pk-exact-artboard')).toHaveAttribute('data',/explore\.svg/);
 await expect.poll(()=>page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  const chart=document.querySelector('.pk-game-dynamic-art');
  return chart?.querySelectorAll('path').length||0;
 }),{timeout:12000}).toBeGreaterThan(0);
 const result=await page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
  const chart=document.querySelector('.pk-game-dynamic-art');
  const dark=Array.from(chart?.querySelectorAll('rect')||[]).filter(el=>
   el.getAttribute('fill')==='#102e35'&&Number(el.getAttribute('width'))>1000);
  const original=Array.from(svg?.querySelectorAll('path.st8[d^="M380.12"],path.st32[d^="M380.12"]')||[]);
  const overlayGrid=Array.from(chart?.querySelectorAll('line')||[]).filter(el=>el.getAttribute('stroke')==='#355d63');
  const clippedStripes=chart?.querySelector('g[clip-path="url(#pk-spokemon-grade-clip)"]');
  return {dark:dark.length,overlayGrid:overlayGrid.length,clippedStripes:clippedStripes?.querySelectorAll('line').length||0,paths:chart?.querySelectorAll('path').length||0,
    hasRider:!!chart?.querySelector('circle'),hasForest:!!svg?.querySelector('image'),
    originalCount:original.length,
    staticProfileHidden:original.every(path=>path.getAttribute('visibility')==='hidden'),
    darkPolygonHidden:!!svg?.querySelector('polygon.st34[visibility="hidden"]'),
    guideLinesHidden:Array.from(svg?.querySelectorAll('line.st4,line.st5')||[])
      .filter(l=>Number(l.getAttribute('x1'))>=380&&Number(l.getAttribute('y1'))>=435&&Number(l.getAttribute('y1'))<=811)
      .every(l=>l.getAttribute('visibility')==='hidden'),
    staticMarkerHidden:svg?.querySelector('circle.st30[cx="818.12"]')?.getAttribute('visibility')==='hidden',
    chartBoundaryHidden:svg?.querySelector('rect.st7[x="380.12"][y="435.42"][width="1160"]')?.getAttribute('visibility')==='hidden'
  };
 });
 expect(result.dark).toBe(0);
 expect(result.overlayGrid).toBe(0);
 expect(result.clippedStripes).toBeGreaterThan(0);
 expect(result.originalCount).toBeGreaterThan(0);
 expect(result.staticProfileHidden).toBe(true);
 expect(result.darkPolygonHidden).toBe(true);
 expect(result.guideLinesHidden).toBe(true);
 expect(result.staticMarkerHidden).toBe(true);
 expect(result.chartBoundaryHidden).toBe(true);
 expect(result.paths).toBeGreaterThan(0);
 expect(result.hasRider).toBe(true);
 expect(result.hasForest).toBe(true);
 expect(errors).toEqual([]);
 await page.screenshot({path:'test-results/explore-transparent-profile.png',fullPage:true});
});
