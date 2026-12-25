import {test,expect} from '@playwright/test';

test('homepage has centered route controls and evenly spaced device cards',async({page})=>{
 await page.goto('/');
 const home=page.locator('.pk-combined');
 await expect(home).toBeVisible();
 await expect(home.locator('[data-combined-settings]')).toHaveCount(0);
 await expect(home.getByRole('button',{name:/settings/i})).toHaveCount(0);
 const fields=home.locator('.pk-combined-field');
 await expect(fields).toHaveCount(4);
 for(const input of await fields.all()){
  await expect(input).toHaveCSS('text-align','center');
 }
 const layout=await home.evaluate((root)=>{
  const stage=root.querySelector('.pk-combined-stage');
  const rect=stage.getBoundingClientRect();
  const read=sel=>{const b=root.querySelector(sel).getBoundingClientRect();return {
   x:(b.x-rect.x)/rect.width*1920, y:(b.y-rect.y)/rect.height*1080,
   w:b.width/rect.width*1920,h:b.height/rect.height*1080
  }};
  const cards=Array.from(root.querySelectorAll('.pk-combined-device:not([data-combined-device="shifting"])')).map(card=>{
   const container=card.getBoundingClientRect();
   return {state:(card.querySelector('.pk-combined-state').getBoundingClientRect().top-container.top)/container.height,
    helper:(card.querySelector('small').getBoundingClientRect().top-container.top)/container.height};
  });
  return {biome:read('[data-combined-biome]'),miles:read('[data-combined-miles]'),
   gain:read('[data-combined-gain]'),seed:read('[data-combined-seed]'),cards};
 });
 expect(layout.biome.x).toBeCloseTo(249.2,0);
 expect(layout.biome.y).toBeCloseTo(582.4,0);
 expect(layout.miles.y).toBeCloseTo(637.4,0);
 expect(layout.gain.y).toBeCloseTo(692.3,0);
 expect(layout.seed.y).toBeCloseTo(747.2,0);
 for(const c of layout.cards){
  expect(c.state).toBeCloseTo(.54,1);
  expect(c.helper).toBeCloseTo(.77,1);
 }
 await expect(home.locator('[data-combined-device="shifting"] small')).toHaveCount(0);
 await expect(home.locator('[data-combined-device="shifting"] .pk-combined-state')).toHaveText('NOT CONNECTED');
});
