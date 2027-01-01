import {test,expect} from '@playwright/test';

// Minimal ride screen (owner, Dec 31): "A for riding, C for encounters".
const fw=page=>page.locator('#pk-fullwidth');
const BUDDY={name:'Barkbud',speciesId:'barkbud',rarity:'uncommon',artSrc:'pedalkin/creatures/barkbud.png',level:12,egg:false,golden:false};
async function ride(page,query='',over={}){
 await page.addInitScript(()=>window.addEventListener('spindlkin:fullwidth-hud',e=>{if(!e.detail?.__test)e.stopImmediatePropagation();},true));
 await page.goto('/?pedalkinPreview=explore'+query);
 await expect(fw(page)).toBeVisible({timeout:20000});
 await page.evaluate(over=>{
  const samples=Array.from({length:801},(_,i)=>300+8*Math.sin(i/30));let d=5000;window.__ride=over;
  setInterval(()=>{const r=window.__ride;if(!r.stopped)d+=.4;window.dispatchEvent(new CustomEvent('spindlkin:fullwidth-hud',{detail:{__test:true,scene:'explore',biome:'forest',message:'',status:'',statusState:'real',metric:'power',
   buddy:r.buddy||null,friendship:'',xpRatio:.6,encounterInSeconds:200,virtualShifting:true,gear:14,
   frame:{samples,totalMeters:40000,distanceMeters:d,elapsedSeconds:r.seconds||2538,gradePercent:1.2,biomeId:'forest',speedMph:r.stopped?0:17,running:!r.stopped,powerWatts:165,heartRateBpm:148,cadenceRpm:88}}}));},80);
 },over);
}

test('Riding: heart rate and buddy left, time, distance and ascent right, route top right, no bands',async({page})=>{
 await ride(page,'',{buddy:BUDDY});
 await expect(fw(page)).toHaveAttribute('data-hud','min');
 await expect(page.locator('.pk-min-hr b')).toHaveText('148');
 await expect(page.locator('.pk-min-buddy b')).toHaveText('Barkbud');
 await expect(page.locator('.pk-min-buddy span')).toHaveText('Lv 12');
 await expect(page.locator('.pk-min-time')).toHaveText('42:18');
 await expect(page.locator('.pk-min-distance')).toHaveText('3.1mi');
 await expect(page.locator('.pk-min-ascent')).toContainText('ft');
 await expect(page.locator('.rb-level-ring')).toBeVisible();
 await expect(page.locator('.pk-min-route')).toBeVisible();
 for(const gone of ['.pk-fw-explore-band','.pk-fw-encounter-band','.pk-fw-logo','.pk-min-creature'])expect(await page.locator(gone).evaluate(e=>{const c=getComputedStyle(e);return c.display==='none'||c.opacity==='0';}),gone).toBe(true);
 // The route is a third of the screen, clear of everything else, and nothing leaves the screen.
 const boxes=await page.evaluate(()=>{const s=document.querySelector('.pk-fw-screen').getBoundingClientRect();
  return ['.rb-level-ring','.pk-min-route','.pk-min-left','.pk-min-right'].map(q=>{const r=document.querySelector(q).getBoundingClientRect();return {q,inside:r.left>=s.left&&r.right<=s.right+1&&r.top>=s.top&&r.bottom<=s.bottom+1,share:r.width/s.width,l:r.left,r:r.right};});});
 for(const b of boxes)expect(b.inside,b.q).toBe(true);
 expect(boxes[1].share).toBeCloseTo(1/3,2);
 expect(boxes[0].r).toBeLessThan(boxes[1].l);expect(boxes[2].r).toBeLessThan(boxes[3].l);
});

test('Without a buddy there is a line of text and no bar; an egg shows as an egg',async({page})=>{
 await ride(page);
 await expect(page.locator('.pk-min-buddy b')).toHaveText('No buddy yet');
 await expect(page.locator('.pk-min-buddy .pk-min-bar')).toBeHidden();
 await page.evaluate(b=>{window.__ride={buddy:{...b,name:'Woodland Egg',egg:true}};},BUDDY);
 await expect(page.locator('.pk-min-buddy span')).toHaveText('Egg');
});

test('The buttons appear when the mouse moves or the ride stops, and hide again',async({page})=>{
 await ride(page,'',{buddy:BUDDY});
 const tools=page.locator('.pk-min-tools');
 await expect(fw(page)).toHaveAttribute('data-stopped','');
 await expect(tools).toBeHidden();
 await page.mouse.move(400,400);await expect(tools).toBeVisible();
 await expect(tools).toContainText('88 rpm');await expect(tools).toContainText('gear 14 / 24');
 await expect(tools).toBeHidden({timeout:6000});
 await page.evaluate(()=>{window.__ride={...window.__ride,stopped:true};});
 await expect(tools).toBeVisible();
 // Nothing invisible (the tab bar, the Game Controls tab) lies over any button.
 const blocked=await page.evaluate(()=>[...document.querySelectorAll('.pk-min-buttons :is(.pk-fw-slot,.pk-fw-view,.pk-fw-cog)')].filter(b=>{const r=b.getBoundingClientRect();return !b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));}).map(b=>b.textContent));
 expect(blocked).toEqual([]);
 // MENU opens the PAUSED box with SAVE & CLOSE, as before.
 await page.locator('.pk-min-buttons .pk-fw-more').click();
 await expect(page.locator('.pk-fw-pause')).toBeVisible();
 await expect(page.locator('.pk-fw-pause .pk-fw-save')).toBeVisible();
});

test('First person rests the handlebars on the bottom of the screen',async({page})=>{
 await ride(page,'&roadView=first',{buddy:BUDDY});
 await expect(fw(page)).toHaveAttribute('data-road-fpv','live',{timeout:15000});
 await page.waitForTimeout(1500);
 // The stem is the grey column in the middle: it reaches the last row.
 const stem=await page.locator('.pk-fw-fpv').evaluate(c=>{const d=c.getContext('2d').getImageData(200,c.height-2,80,1).data;let grey=0;for(let i=0;i<d.length;i+=4)if(Math.abs(d[i]-d[i+1])<12&&Math.abs(d[i+1]-d[i+2])<16&&d[i]>60)grey++;return grey;});
 expect(stem).toBeGreaterThan(3);
});

test('Encounters: the scene fills the screen, the name and bars sit over the creature and the gauge below',async({page})=>{
 await page.goto('/?pedalkinPreview=encounter&testInput=power');
 await expect(page.locator('.pk-min-creature')).toHaveCSS('opacity','1',{timeout:20000});
 await expect(page.locator('.pk-min-creature>b')).not.toHaveText('');
 await expect(page.locator('.pk-min-taming')).toHaveAttribute('aria-label',/^Taming \d+ percent$/);
 await expect(page.locator('.pk-min-patience')).toHaveAttribute('aria-label',/^Patience \d+ seconds$/);
 await expect(page.locator('.pk-min-gauge')).toHaveAttribute('aria-label',/target \d+.\d+ W/);
 await page.waitForTimeout(1500);
 const m=await page.evaluate(()=>{const r=q=>{const b=document.querySelector(q).getBoundingClientRect();return {t:b.top,b:b.bottom};};
  return {screen:r('.pk-fw-screen'),bg:r('.pk-fw-scene-bg'),art:r('.pk-fw-creature'),bars:r('.pk-min-creature'),gauge:r('.pk-min-gauge')};});
 expect(m.bg.b).toBeGreaterThanOrEqual(m.screen.b);expect(m.bg.t).toBeLessThanOrEqual(m.screen.t);
 expect(m.bars.t).toBeGreaterThan(m.screen.t);expect(m.bars.b).toBeLessThan(m.art.t+40);expect(m.art.b).toBeLessThanOrEqual(m.gauge.t+2);
 // Pine Forest is Pedalborn's Chapter 2 battlefield; no shadow under the creature.
 expect(await page.locator('.pk-fw-scene-bg').getAttribute('src')).toContain('forest-field.png');
 await expect(page.locator('.pk-fw-scene-shadow')).toHaveCSS('opacity','0');expect(m.gauge.b).toBeLessThanOrEqual(m.screen.b);
 await expect(page.locator('.pk-min-right')).toBeHidden();await expect(page.locator('.pk-min-route')).toBeHidden();
});

test('Every biome meets its Spindlkin on the matching Pedalborn battlefield',async({page})=>{
 test.setTimeout(120000);
 for(const biome of ['forest','coast','desert','mountain']){
  await page.goto('/?pedalkinPreview=explore&testInput=power&biomePreview=1');
  const controls=page.locator('#spindlkin-biome-preview-controls');
  await controls.locator(`button[data-biome="${biome}"]`).evaluate(b=>b.click());
  await expect(page.locator('[data-pk-last-shown-biome]').first()).toHaveAttribute('data-pk-last-shown-biome',biome,{timeout:20000});
  await controls.getByRole('button',{name:'ENCOUNTER',exact:true}).evaluate(b=>b.click());
  await expect(page.locator('.pk-min-creature')).toHaveCSS('opacity','1',{timeout:20000});
  await expect(page.locator('.pk-fw-scene-bg')).toHaveAttribute('src',new RegExp(biome+'-field\\.png$'));
 }
});

// Owner, Dec 31: "before each transition the screen flickers dark blue."
test('First person never goes blank on the way into the next biome, even on a slow connection',async({page})=>{
 await page.route(/biomes\/side\/forest\/.*\.png/,async r=>{await new Promise(k=>setTimeout(k,300));await r.continue();});
 await page.addInitScript(()=>{
  window.addEventListener('spindlkin:fullwidth-hud',e=>{if(!e.detail?.__test)e.stopImmediatePropagation();},true);
  const fill=CanvasRenderingContext2D.prototype.fillRect;window.__blank=0;
  CanvasRenderingContext2D.prototype.fillRect=function(x,y,w,h){if(window.__near&&this.fillStyle==='#0b1a44'&&w>=480)window.__blank++;return fill.call(this,x,y,w,h);};
 });
 await page.goto('/?pedalkinPreview=explore&roadView=first');
 await expect(fw(page)).toBeVisible({timeout:20000});
 await page.evaluate(()=>{
  const samples=Array.from({length:801},(_,i)=>100+8*Math.sin(i/30)),stops=[{startMeters:0,biome:'coast'},{startMeters:4000,biome:'forest'}];let d=3000;
  setInterval(()=>{if(window.__go)d+=10;window.__near=d>3400;const biome=d<4000?'coast':'forest';window.dispatchEvent(new CustomEvent('spindlkin:fullwidth-hud',{detail:{__test:true,scene:'explore',biome,message:'',status:'',statusState:'real',metric:'power',buddy:null,friendship:'',xpRatio:.6,encounterInSeconds:200,virtualShifting:true,gear:14,
   frame:{samples,totalMeters:16000,distanceMeters:d,elapsedSeconds:900,gradePercent:1,biomeId:biome,biomeTimeline:{version:1,mode:'journey',startBiome:'coast',stops},speedMph:17,running:true,powerWatts:165,heartRateBpm:148,cadenceRpm:88}}}));window.__d=d;},80);
 });
 await expect(fw(page)).toHaveAttribute('data-road-fpv','live',{timeout:20000});
 await page.evaluate(()=>{window.__go=true;});
 await page.waitForFunction(()=>window.__d>4200,null,{timeout:30000});
 expect(await page.evaluate(()=>window.__blank)).toBe(0);
});
