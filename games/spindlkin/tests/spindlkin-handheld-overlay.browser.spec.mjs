import {test,expect} from '@playwright/test';

/** Fake Document Picture-in-Picture: a 300x470 iframe records the requested
 * window size, and the overlay renders into its document. */
async function openOverlay(page){
 await page.evaluate(()=>{
  const pane=document.createElement('iframe');
  pane.id='pk-test-pip';
  pane.style.cssText='position:fixed;right:0;bottom:0;width:300px;height:470px;border:0;z-index:2147483647';
  document.body.append(pane);
  window.__pkRequested=null;
  Object.defineProperty(window,'documentPictureInPicture',{configurable:true,
   value:{requestWindow:async size=>{window.__pkRequested=size;return pane.contentWindow;}}});
  document.getElementById('nativeProfile').click();
 });
 await expect.poll(()=>page.evaluate(()=>window.__pkRequested)).not.toBeNull();
 return page.frameLocator('#pk-test-pip');
}
const ROUTE=(()=>{const step=50,n=20000/step+1,samples=[];let e=100;
 for(let i=0;i<n;i++){const m=i*step;if(m>4000&&m<=5200)e+=step*.06;samples.push(Math.round(e*100)/100);}
 return {samples,totalMeters:20000};})();
/** Block the game's own HUD snapshots (registered before any app listener)
 * so the overlay shows only the known values fed below. */
const blockGameHud=page=>page.addInitScript(()=>window.addEventListener('spindlkin:fullwidth-hud',
 e=>{if(!e.detail?.__test)e.stopImmediatePropagation();},true));
async function driveHud(page,detail){
 await page.evaluate(([route,detail])=>{
  window.dispatchEvent(new CustomEvent('spindlkin:fullwidth-hud',{detail:{__test:true,scene:'explore',biome:'coast',metric:'power',
   buddy:{name:'Seaswole',speciesId:'seaswole',rarity:'common',artSrc:'pedalkin/creatures/seaswole.png',level:5,egg:false,golden:false},
   gear:14,virtualShifting:true,...detail,
   frame:{...route,distanceMeters:3000,elapsedSeconds:5862,gradePercent:4.25,powerWatts:234,powerAvailable:true,biomeId:'coast',...(detail.frame||{})}}}));
 },[ROUTE,detail]);
}

test('Handheld is the default always-on-top overlay: vertical window with power, time, gear, grade and a 5-mile profile',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await blockGameHud(page);
 await page.goto('/?pedalkinPreview=explore');
 const pip=await openOverlay(page);
 expect(await page.evaluate(()=>window.__pkRequested)).toEqual({width:300,height:470});
 const hh=pip.locator('.pk-hh');
 await expect(hh).toHaveAttribute('data-scene','explore');
 await driveHud(page,{});
 await expect(pip.locator('.pk-hh-power')).toHaveText('234');
 await expect(pip.locator('.pk-hh-time')).toHaveText('1:37:42');
 await expect(pip.locator('.pk-hh-gear')).toHaveText('14');
 await expect(pip.locator('.pk-hh-grade')).toHaveText('+4.3%');
 await expect(pip.locator('.pk-hh-chip')).toHaveText('SEASWOLE LV 5');
 await expect(pip.locator('.pk-hh-rarity')).toHaveText('COMMON');
 // Screen on top, profile under it, readouts below: a vertical handheld.
 const box=async sel=>pip.locator(sel).boundingBox();
 const screen=await box('.pk-hh-screen'),profile=await box('.pk-hh-profile'),tiles=await box('[data-hh-part="explore-tiles"]');
 expect(screen.y+screen.height).toBeLessThanOrEqual(profile.y+1);
 expect(profile.y+profile.height).toBeLessThan(tiles.y);
 expect(screen.height).toBeGreaterThan(screen.width*.45);
 // 5-mile window: 0.5 mi behind the rider, 4.5 mi ahead.
 const canvas=pip.locator('.pk-hh-profile');
 const start=Number(await canvas.getAttribute('data-window-start')),end=Number(await canvas.getAttribute('data-window-end'));
 expect(Math.abs(end-start-5*1609.344)).toBeLessThan(2);
 expect(start).toBeLessThan(3000);
 await expect(pip.locator('.pk-hh-profile-label.r')).toHaveText('CLIMB IN 0.6 MI');
 // Nov 25: the screen shows the live Explore road (rider + Buddy), not a
 // still picture of the Buddy.
 await expect(hh).toHaveAttribute('data-road','live',{timeout:15000});
 await expect(pip.locator('.pk-hh-road')).toBeVisible();
 await expect(pip.locator('.pk-hh-art')).toBeHidden();
 await expect.poll(async()=>Math.abs(Number(await hh.getAttribute('data-road-rider'))-3000)).toBeLessThan(5);
 expect(errors).toEqual([]);
});

test('Handheld encounter shows the creature, tame gauge, trust and patience, and Keep/Stow reaches the game',async({page})=>{
 // Hold the test state: block the game's own encounter snapshots from page start.
 await page.addInitScript(()=>window.addEventListener('spindlkin:overlay-encounter-state',
  e=>{if(!e.detail?.__test)e.stopImmediatePropagation();},true));
 await page.goto('/?pedalkinPreview=explore');
 const pip=await openOverlay(page);
 await page.evaluate(()=>{
  window.__pkChoices=[];
  window.addEventListener('spindlkin:tame-choice',e=>window.__pkChoices.push(e.detail.keep));
  window.dispatchEvent(new CustomEvent('spindlkin:overlay-encounter-state',{detail:{__test:true,scene:'encounter',biomeId:'forest',
   name:'Hushowl',speciesId:'hushowl',temperament:'Shy',rarity:'rare',artSrc:'pedalkin/creatures/hushowl.png',
   targetMin:148,targetMax:178,unit:'W',effort:165,trust:48,patience:36,patienceMax:48}}));
 });
 const hh=pip.locator('.pk-hh');
 await expect(hh).toHaveAttribute('data-scene','encounter');
 await expect(pip.locator('.pk-hh-banner')).toHaveText('A SHY HUSHOWL APPEARED!');
 await expect(pip.locator('.pk-hh-hold')).toHaveText('HOLD 148-178 W');
 await expect(pip.locator('.pk-hh-effort')).toHaveText('165');
 await expect(pip.locator('.pk-hh-trust')).toHaveText('48%');
 await expect(pip.locator('.pk-hh-patience')).toHaveText('36S');
 await expect(hh).toHaveAttribute('data-zone','in');
 await expect(hh).toHaveAttribute('data-rarity','rare');
 await expect(pip.locator('.pk-hh-screen')).toHaveCSS('border-top-color','rgb(229, 181, 42)');
 await expect(pip.locator('[data-hh-part="profile"]')).toBeHidden();
 await expect(pip.locator('.pk-hh-art')).toHaveAttribute('src',/hushowl\.png$/);
 await page.evaluate(()=>window.dispatchEvent(new CustomEvent('spindlkin:overlay-encounter-state',{detail:{__test:true,scene:'encounter',biomeId:'forest',
  name:'Hushowl',speciesId:'hushowl',rarity:'rare',outcome:'captured',tameChoice:{name:'Hushowl',keeps:'Seaswole',secondsLeft:8}}})));
 await expect(pip.locator('.pk-hh-banner')).toHaveText('TAMED! HUSHOWL JOINS YOU');
 await expect(pip.locator('.pk-hh-choice-note')).toHaveText('CLICK + OR - | STOWS IN 8S');
 await pip.getByRole('button',{name:'+ KEEP'}).click();
 await pip.getByRole('button',{name:'- STOW'}).click();
 expect(await page.evaluate(()=>window.__pkChoices)).toEqual([true,false]);
});

test('The approved 1600x170 bar stays available: saved layout choice and ?overlayLayout=bar',async({page})=>{
 await page.goto('/?pedalkinPreview=explore');
 const toggle=page.locator('#pk-overlay-layout-toggle');
 await expect(toggle).toHaveAttribute('data-layout','handheld');
 await toggle.evaluate(b=>b.click());
 await expect(toggle).toHaveAttribute('data-layout','bar');
 expect(await page.evaluate(()=>localStorage.getItem('spindlkin-overlay-layout-v1'))).toBe('bar');
 const pip=await openOverlay(page);
 expect(await page.evaluate(()=>window.__pkRequested)).toEqual({width:1600,height:170});
 await expect(pip.locator('svg[aria-label="Spindlkin cycling overlay"]')).toHaveAttribute('viewBox','0 0 1600 170');
 await expect(pip.locator('.pk-hh')).toHaveCount(0);
 await toggle.evaluate(b=>b.click());
 await expect(toggle).toHaveAttribute('data-layout','handheld');
});

test('Live game drives the same open handheld window Explore to Encounter to Explore',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?biomePreview=1&pedalkinPreview=explore&testInput=power');
 await expect(page.locator('#spindlkin-biome-preview-controls')).toBeVisible();
 const pip=await openOverlay(page);
 const docBefore=await page.evaluate(()=>{window.__pkPiPDoc=document.getElementById('pk-test-pip').contentDocument;return true;});
 expect(docBefore).toBe(true);
 const hh=pip.locator('.pk-hh');
 await expect(hh).toHaveAttribute('data-scene','explore',{timeout:15000});
 await expect(pip.locator('.pk-hh-gear')).not.toHaveText('');
 const qa=page.locator('#spindlkin-biome-preview-controls');
 await qa.getByRole('button',{name:'ENCOUNTER',exact:true}).click();
 await expect(hh).toHaveAttribute('data-scene','encounter',{timeout:16000});
 await expect(pip.locator('.pk-hh-banner')).toHaveText(/APPEARED!$/,{timeout:16000});
 await expect(pip.locator('.pk-hh-art')).toBeVisible();
 await qa.getByRole('button',{name:'EXPLORE',exact:true}).click();
 await expect(hh).toHaveAttribute('data-scene','explore',{timeout:16000});
 // Back in Explore the road returns; the encounter creature does not linger.
 await expect(pip.locator('.pk-hh-road')).toBeVisible({timeout:16000});
 await expect(pip.locator('.pk-hh-art')).toBeHidden();
 expect(await page.evaluate(()=>document.getElementById('pk-test-pip').contentDocument===window.__pkPiPDoc)).toBe(true);
 expect(errors).toEqual([]);
});

test('Hidden main tab: the overlay still returns to Explore after an encounter (no animation frames)',async({page})=>{
 // A covered or background tab gets no animation frames. Transitions must
 // still finish, or the game freezes and the overlay keeps the last creature.
 await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;window.cancelAnimationFrame=()=>{};});
 await page.goto('/?biomePreview=1&pedalkinPreview=explore&testInput=power');
 await expect(page.locator('#spindlkin-biome-preview-controls')).toBeVisible({timeout:20000});
 const pip=await openOverlay(page);
 const hh=pip.locator('.pk-hh');
 await expect(hh).toHaveAttribute('data-scene','explore',{timeout:15000});
 const qa=page.locator('#spindlkin-biome-preview-controls');
 await qa.getByRole('button',{name:'ENCOUNTER',exact:true}).click();
 await expect(hh).toHaveAttribute('data-scene','encounter',{timeout:16000});
 await qa.getByRole('button',{name:'EXPLORE',exact:true}).click();
 await expect(hh).toHaveAttribute('data-scene','explore',{timeout:16000});
 // The game keeps ticking: a second encounter can still start.
 await qa.getByRole('button',{name:'ENCOUNTER',exact:true}).click();
 await expect(hh).toHaveAttribute('data-scene','encounter',{timeout:16000});
});

// Dec 2026 playtest: on the live subpath (ridebreakaway.com/spindlkin/) the
// handheld asked for /pedalkin/creatures/*.png at the domain root (a 404),
// so encounter creatures showed as broken images. The overlay must resolve
// art against the game page's base URL. Simulate the subpath with <base> and
// make the domain-root copy unreachable, then check every illustrated species.
test('Handheld creature art loads under a subpath base (live /spindlkin/ hosting)',async({page})=>{
 const rootHits=[];
 await page.route(/\/spindlkin\/pedalkin\//,async route=>{
  const url=new URL(route.request().url());url.pathname=url.pathname.replace('/spindlkin/','/');
  await route.fulfill({response:await route.fetch({url:url.href})});
 });
 await page.goto('/?pedalkinPreview=explore');
 await page.evaluate(()=>{const base=document.createElement('base');base.href='/spindlkin/';document.head.prepend(base);});
 await page.route(/127\.0\.0\.1:\d+\/pedalkin\/(creatures|biomes)\//,route=>{rootHits.push(route.request().url());return route.fulfill({status:404,body:''});});
 const pip=await openOverlay(page);
 const ids=await page.evaluate(async()=>{
  const m=await import('/src/pedalkin-creatures.ts');
  return m.ALL_SPINDLKIN.filter(s=>s.artSrc&&s.weight>0).map(s=>({id:s.id,artSrc:s.artSrc}));
 });
 expect(ids.length).toBeGreaterThanOrEqual(29);
 for(const {id,artSrc} of ids){
  await page.evaluate(([id,artSrc])=>window.dispatchEvent(new CustomEvent('spindlkin:overlay-encounter-state',{detail:{scene:'encounter',
   biomeId:'forest',speciesId:id,name:id,rarity:'common',artSrc,targetMin:100,targetMax:150,effort:120,unit:'W'}})),[id,artSrc]);
  const art=pip.locator('.pk-hh-art');
  await expect(art).toHaveAttribute('src',new RegExp('/spindlkin/'+artSrc.replace(/[.]/g,'\\.')+'$'));
  await expect.poll(()=>art.evaluate(i=>i.complete&&i.naturalWidth>0),{message:id+' art'}).toBe(true);
 }
 await expect(pip.locator('.pk-hh-screen')).toHaveCSS('background-image',/\/spindlkin\/pedalkin\/biomes\/forest-scene\.png/);
 expect(rootHits).toEqual([]);
});
