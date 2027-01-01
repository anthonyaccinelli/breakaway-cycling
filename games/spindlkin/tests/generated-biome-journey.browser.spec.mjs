import {test,expect} from '@playwright/test';

const svgLabel=page=>page.evaluate(()=>{
 const svg=document.querySelector('object.pk-combined-art')?.contentDocument?.documentElement;
 return [...svg?.querySelectorAll('text')||[]].filter(t=>['SINGLE BIOME','BIOME JOURNEY'].includes(t.textContent?.trim())).map(t=>t.textContent?.trim()).sort();
});
test('both formerly coming-soon tiles are working biome selectors on the exact Illustrator route screen',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await expect(page.locator('.pk-combined--exact')).toBeVisible();
 await expect.poll(()=>svgLabel(page)).toEqual(['BIOME JOURNEY','SINGLE BIOME']);
 await expect(page.locator('[data-combined-mode="single"]')).toHaveAttribute('aria-pressed','true');
 await page.locator('[data-combined-mode="journey"]').click();
 await expect(page.locator('[data-combined-mode="journey"]')).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('[data-combined-mode="single"]')).toHaveAttribute('aria-pressed','false');
 await page.locator('[data-combined-miles]').fill('35');
 await page.locator('[data-combined-action="generate"]').click();
 await expect.poll(()=>page.locator('[data-combined-biome-summary]').textContent())
  .toContain('→');
 const journey=await page.locator('[data-combined-biome-summary]').textContent();
 expect(journey).toContain('PINE FOREST');
 const selectedGreen=await page.evaluate(()=>{
  const svg=document.querySelector('object.pk-combined-art')?.contentDocument?.documentElement;
  return svg?.querySelector('rect[x="718.4"][y="781"]')?.style.fill;
 });
 expect(['#9eca96','rgb(158, 202, 150)']).toContain(selectedGreen);
 await page.reload();
 await expect(page.locator('[data-combined-mode="journey"]')).toHaveAttribute('aria-pressed','true');
 await page.locator('[data-combined-miles]').fill('35');
 await page.locator('[data-combined-action="generate"]').click();
 await expect.poll(()=>page.locator('[data-combined-biome-summary]').textContent()).toContain('→');
 await page.locator('[data-combined-mode="single"]').click();
 await page.locator('[data-combined-action="generate"]').click();
 await expect(page.locator('[data-combined-biome-summary]')).toHaveText('PINE FOREST');
 expect(errors).toEqual([]);
});

test('uploaded GPX stays Forest without artificial biome-journey assignment',async({page})=>{
 await page.goto('/');
 await page.locator('[data-combined-mode="journey"]').click();
 const xml='<?xml version="1.0"?><gpx><trk><trkseg><trkpt lat="44.05" lon="-121.3"><ele>1100</ele></trkpt><trkpt lat="44.06" lon="-121.32"><ele>1150</ele></trkpt><trkpt lat="44.08" lon="-121.35"><ele>1275</ele></trkpt></trkseg></trk></gpx>';
 await page.locator('#gpx').setInputFiles({name:'bike.gpx',mimeType:'application/gpx+xml',buffer:Buffer.from(xml)});
 await expect(page.locator('[data-combined-biome-summary]')).toContainText('GPX · FOREST');
});

test('a copied numeric seed restores the same journey and mode after refresh',async({page})=>{
 await page.goto('/');
 await page.locator('[data-combined-mode="journey"]').click();
 await page.locator('[data-combined-miles]').fill('42');
 await page.locator('[data-combined-seed]').fill('551234');
 await page.locator('[data-combined-action="generate"]').click();
 const itinerary=await page.locator('[data-combined-biome-summary]').textContent();
 expect(itinerary).toContain('→');
 await page.reload();
 await expect(page.locator('[data-combined-mode="journey"]')).toHaveAttribute('aria-pressed','true');
 await page.locator('[data-combined-seed]').fill('551234');
 await page.locator('[data-combined-seed]').press('Enter');
 await expect(page.locator('[data-combined-biome-summary]')).toHaveText(itinerary.trim());
 await expect(page.locator('[data-combined-mode="journey"]')).toHaveAttribute('aria-pressed','true');
});

// Owner, Dec 31: endless is a Biome Journey unless the rider has chosen otherwise; staying is a choice.
test('Endless defaults to a Biome Journey from the chosen biome, and keeps to one biome once Single is picked',async({page})=>{
 await page.goto('/');
 const summary=page.locator('[data-combined-biome-summary]');
 await expect(page.locator('[data-combined-mode="single"]')).toHaveAttribute('aria-pressed','true');
 await page.locator('[data-combined-biome]').selectOption('desert');
 await page.locator('[data-combined-action="endless"]').click();
 await expect(summary).toContainText('BIOME JOURNEY · HIGH DESERT →');
 await expect(page.locator('[data-combined-mode="journey"]')).toHaveAttribute('aria-pressed','true');
 await page.locator('[data-combined-mode="single"]').click();
 await page.locator('[data-combined-action="endless"]').click();
 await expect(summary).toHaveText('HIGH DESERT');
 await page.reload();
 await page.locator('[data-combined-action="endless"]').click();
 await expect(summary).toHaveText('PINE FOREST');
});
test('the Epic Climb is a choice beside the biomes: coast to snow, and off again when a mode is picked',async({page})=>{
 await page.goto('/');
 const summary=page.locator('[data-combined-biome-summary]');
 await page.locator('[data-combined-miles]').fill('10');
 await page.locator('[data-combined-biome]').selectOption('epic');
 await expect(summary).toHaveText('EPIC CLIMB · COAST TO SNOW');
 await page.locator('[data-combined-action="generate"]').click();
 await expect(summary).toHaveText('EPIC CLIMB · COAST TO SNOW');
 await page.locator('[data-combined-mode="single"]').click();
 await expect(page.locator('[data-combined-biome]')).toHaveValue('coast');
 await expect(summary).toHaveText('COAST');
});
