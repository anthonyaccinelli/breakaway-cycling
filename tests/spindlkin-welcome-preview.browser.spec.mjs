import {test,expect} from '@playwright/test';
test('opt-in welcome preview introduces and returns to existing Route without initiating ride',async({page})=>{
 await page.goto('/?welcomePreview=1');
 const welcome=page.getByRole('dialog',{name:'Welcome to Spindlkin'});
 await expect(welcome).toBeVisible();
 await expect(page.locator('body')).toHaveAttribute('data-breakaway-screen','route');
 await expect(page.getByRole('link',{name:/RIDE BREAKAWAY HOME/})).toHaveAttribute('href',/ridebreakaway\.com\/$|^\/$/);
 await page.getByRole('button',{name:'HOW TO PLAY'}).click();
 await expect(page.getByRole('region',{name:'How to play Spindlkin'})).toBeVisible();
 const demo=page.locator('.sw-demo');
 await expect(demo).toBeVisible();
 // Relative path so the picture also loads under the live /spindlkin/ subpath (Dec 2026 fix).
 await expect(demo.locator('img.sw-demo-dear')).toHaveAttribute('src','pedalkin/creatures/dear.png');
 await expect.poll(()=>demo.locator('img.sw-demo-dear').evaluate(i=>i.complete&&i.naturalWidth>0)).toBe(true);
 await expect(demo.locator('img.sw-demo-dear')).toBeVisible();
 await expect(page.locator('.sw-demo-world')).toHaveCSS('background-image',/forest-from-illustrator\.png/);
 const panelSize=await page.locator('.sw-help').evaluate(element=>({width:element.getBoundingClientRect().width,height:element.getBoundingClientRect().height}));
 expect(panelSize.width).toBeGreaterThan(900);
 expect(panelSize.height).toBeGreaterThan(600);
 await expect(demo.locator('.sw-demo-gauge')).toBeVisible();
 await expect(demo.locator('.sw-demo-progress-fill')).toBeVisible();
 await demo.getByRole('button',{name:'PAUSE'}).click();
 await expect(demo).toHaveClass(/sw-demo-paused/);
 await demo.getByRole('button',{name:/REPLAY/}).click();
 await expect(demo).not.toHaveClass(/sw-demo-paused/);
 await page.getByRole('button',{name:'BACK TO WELCOME'}).click();
 await page.getByRole('button',{name:/BEGIN ADVENTURE/}).click();
 await expect(welcome).toHaveCount(0);
 await expect(page.locator('body')).toHaveAttribute('data-breakaway-screen','route');
 await expect(page.locator('.pk-combined')).toBeVisible();
});
test('normal game launch has no welcome overlay',async({page})=>{
 await page.goto('/?welcomePreview=0');
 await expect(page.locator('#spindlkin-welcome-preview')).toHaveCount(0);
});
