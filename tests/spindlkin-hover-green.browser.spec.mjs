import {test,expect} from '@playwright/test';

async function svgFill(page,x,y){
 return page.evaluate(({x,y})=>{
  const svg=document.querySelector('object.pk-combined-art')?.contentDocument?.documentElement;
  const fill=svg?.querySelector('rect[x="'+x+'"][y="'+y+'"]')?.style.fill??null;
  return fill==='rgb(158, 202, 150)'?'#9eca96':fill;
 },{x,y});
}
test('Surprise Me gets exact green SVG background with no yellow hover overlay',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await expect(page.locator('.pk-combined--exact')).toBeVisible();
 await expect.poll(()=>svgFill(page,'487.5','570.3')).toBe('');
 const button=page.locator('[data-combined-action="surprise"]');
 await button.hover();
 await expect.poll(()=>svgFill(page,'487.5','570.3')).toBe('#9eca96');
 await expect(button).toHaveCSS('box-shadow','none');
 await expect(button).toHaveCSS('outline-style','none');
 // The authored rectangle still has exactly its original rounded bounds.
 const rect=await page.evaluate(()=>{
  const svg=document.querySelector('object.pk-combined-art').contentDocument.documentElement;
  const target=svg.querySelector('rect[x="487.5"][y="570.3"]');
  return {x:target.getAttribute('x'),y:target.getAttribute('y'),
   width:target.getAttribute('width'),height:target.getAttribute('height'),rx:target.getAttribute('rx')};
 });
 expect(rect).toEqual({x:'487.5',y:'570.3',width:'443.3',height:'87.7',rx:'25'});
 await page.mouse.move(3,3);
 await expect.poll(()=>svgFill(page,'487.5','570.3')).toBe('');
 expect(errors).toEqual([]);
});
test('heart-rate card and virtual shifting use #9eca96 without overlaid borders',async({page})=>{
 await page.goto('/');
 await expect.poll(()=>svgFill(page,'1279.1','128.4')).toBe('');
 const heart=page.locator('[data-combined-device="hr"]');
 await heart.hover();
 await expect.poll(()=>svgFill(page,'1279.1','128.4')).toBe('#9eca96');
 await expect(heart.locator('.pk-combined-state')).toHaveCSS('background-color','rgb(158, 202, 150)');
 await expect(heart).toHaveCSS('box-shadow','none');
 const shifting=page.locator('[data-combined-device="shifting"]');
 await shifting.hover();
 await expect.poll(()=>svgFill(page,'987.1','716.2')).toBe('#9eca96');
 await expect.poll(()=>svgFill(page,'1279.1','128.4')).toBe('');
 await expect(shifting).toHaveCSS('box-shadow','none');
 await page.screenshot({path:'test-results/spindlkin-green-hover.png',fullPage:true});
});
test('generate route and native fields respond to hover without yellow outline',async({page})=>{
 await page.goto('/');
 await expect.poll(()=>svgFill(page,'487.5','422.2')).toBe('');
 await page.locator('[data-combined-action="generate"]').hover();
 await expect.poll(()=>svgFill(page,'487.5','422.2')).toBe('#9eca96');
 await expect.poll(()=>svgFill(page,'496.4','431.2')).toBe('#9eca96');
 await page.locator('[data-combined-miles]').hover();
 await expect(page.locator('[data-combined-miles]')).toHaveCSS('background-color','rgb(158, 202, 150)');
 await expect(page.locator('[data-combined-miles]')).toHaveCSS('outline-style','none');
 await expect.poll(()=>svgFill(page,'487.5','422.2')).toBe('');
});
