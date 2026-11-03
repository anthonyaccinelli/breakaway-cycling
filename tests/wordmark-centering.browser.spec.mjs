import {test,expect} from '@playwright/test';

async function wordmarkDelta(page,insideObject=false){
 return page.evaluate(async inside=>{
  const root=inside
   ?document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement
   :[...document.querySelectorAll('svg.pk-v2-art,svg.pk-dev-art')].find(svg=>svg.getBoundingClientRect().width>0);
  if(!root)return null;
  const title=[...root.querySelectorAll('text')].find(t=>t.textContent?.trim()==='PEDALKIN');
  if(!title)return null;
  await root.ownerDocument.fonts.ready;
  const frame=root.getBoundingClientRect(),text=title.getBoundingClientRect();
  if(!frame.width||!text.width)return null;
  return {
   deltaPx:((text.left+text.right)/2)-((frame.left+frame.right)/2),
   leftMarginPx:text.left-frame.left,
   rightMarginPx:frame.right-text.right,
   anchor:title.getAttribute('text-anchor'),
   transform:title.getAttribute('transform')
  };
 },insideObject);
}

test('Route and Devices wordmark is horizontally centered in its oval',async({page})=>{
 await page.goto('/');
 await expect.poll(async()=>wordmarkDelta(page)).not.toBeNull();
 let m=await wordmarkDelta(page);
 expect(m.anchor).toBe('middle');
 expect(Math.abs(m.deltaPx)).toBeLessThan(5);
 expect(m.leftMarginPx).toBeGreaterThan(0);
 expect(m.rightMarginPx).toBeGreaterThan(0);

 await page.locator('.pk-v2-nav-devices').click();
 await expect.poll(async()=>wordmarkDelta(page)).not.toBeNull();
 m=await wordmarkDelta(page);
 expect(Math.abs(m.deltaPx)).toBeLessThan(5);
});

test('Explore and Encounter wordmarks remain centered after scene changes',async({page})=>{
 await page.goto('/');
 await page.locator('.pk-v2-nav-ride').click();
 await expect(page.locator('object.pk-exact-artboard')).toHaveAttribute('data',/explore\.svg/);
 await expect.poll(async()=>wordmarkDelta(page,true),{timeout:15000}).not.toBeNull();
 let m=await wordmarkDelta(page,true);
 expect(m.anchor).toBe('middle');
 expect(Math.abs(m.deltaPx)).toBeLessThan(5);
 expect(m.leftMarginPx).toBeGreaterThan(0);
 expect(m.rightMarginPx).toBeGreaterThan(0);

 await page.locator('.pk-ride-nav [data-pk-nav="devices"]').click();
 await page.locator('[data-pk-play-test]').click();
 await expect(page.locator('object.pk-exact-artboard')).toHaveAttribute('data',/encounter\.svg/);
 await expect.poll(async()=>wordmarkDelta(page,true),{timeout:15000}).not.toBeNull();
 m=await wordmarkDelta(page,true);
 expect(m.anchor).toBe('middle');
 expect(Math.abs(m.deltaPx)).toBeLessThan(5);
 expect(m.leftMarginPx).toBeGreaterThan(0);
 expect(m.rightMarginPx).toBeGreaterThan(0);
});
