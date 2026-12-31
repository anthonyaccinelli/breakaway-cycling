import {test,expect} from '@playwright/test';

// Owner's Dec 27 playtest notes for the Explore screen (trail band, C3 layout).

const MI=1609.344;
/** 20 km: flat, a 1.6 km 6% climb at 8 km, then a descent. */
const ROUTE=(()=>{const step=50,n=20000/step+1,samples=[];let e=100;
 for(let i=0;i<n;i++){const m=i*step;if(m>8000&&m<=9600)e+=step*.06;if(m>10000&&m<=11000)e-=step*.05;samples.push(Math.round(e*100)/100);}
 return {samples,totalMeters:20000};})();
/** 100 rolling miles (no categorized climb), as Endless hands over. */
const ROLLING=(()=>{const n=1200,samples=[];for(let i=0;i<n;i++)samples.push(1000+12*Math.sin(i/7)+5*Math.sin(i/2.3));return {samples,totalMeters:100*MI};})();

const fw=page=>page.locator('#pk-fullwidth');
/** Block the game's own snapshots from page start; tests publish their own. */
async function blockGameHud(page){
 await page.addInitScript(()=>window.addEventListener('spindlkin:fullwidth-hud',e=>{if(!e.detail?.__test)e.stopImmediatePropagation();},true));
}
/** Publish a ride snapshot every 80 ms; window.__ride changes it on the fly. */
async function drive(page,ride){
 await page.evaluate(ride=>{
  window.__ride=ride;
  window.__fwTimer=setInterval(()=>{const r=window.__ride;window.dispatchEvent(new CustomEvent('spindlkin:fullwidth-hud',{detail:{__test:true,
   scene:'explore',biome:'forest',message:'',status:'',statusState:r.statusState||'real',metric:'power',
   buddy:r.buddy||null,friendship:'',xpRatio:0,encounterInSeconds:200,virtualShifting:true,gear:17,
   frame:{samples:r.samples,totalMeters:r.totalMeters,distanceMeters:r.distanceMeters,elapsedSeconds:r.elapsedSeconds,endless:!!r.endless,
    gradePercent:r.gradePercent??-12.5,biomeId:'forest',speedMph:17.4,running:true,powerWatts:r.powerWatts??245,heartRateBpm:152,cadenceRpm:88}}}));},80);
 },ride);
}
async function open(page,query=''){
 await blockGameHud(page);
 await page.goto('/?pedalkinPreview=explore&exploreBand=trail'+query); // the wooden band, before the minimal screen (Dec 31)
 await expect(fw(page)).toBeVisible({timeout:20000});
 await expect(fw(page)).toHaveAttribute('data-explore-band','trail');
}

// "In first person, all readouts need to be centered in their bounding boxes",
// and GEAR "17 / 24" was cut off by the wooden frame drawn over the TIME | RPM | GEAR box.
for(const view of ['first','side'])for(const size of [{width:1440,height:900},{width:1280,height:720},{width:1920,height:1080}]){
 test(`Readouts sit inside their wooden frames and are centred (${view} view, ${size.width}x${size.height})`,async({page})=>{
  await page.setViewportSize(size);
  await open(page,'&roadView='+view);
  await drive(page,{...ROUTE,distanceMeters:8400,elapsedSeconds:36127});
  await expect(page.locator('[data-fw-tile="gear"] .v')).toHaveText('17 / 24');
  await expect(page.locator('[data-fw-tile="time"] .v')).toHaveText('10:02:07');
  await page.waitForTimeout(300);
  const tiles=await page.evaluate(()=>{
   const u=document.querySelector('.pk-fw-screen').getBoundingClientRect().width/1920;
   const inner=el=>{const r=el.getBoundingClientRect(),cs=getComputedStyle(el);
    return {l:r.left+parseFloat(cs.borderLeftWidth),r:r.right-parseFloat(cs.borderRightWidth),t:r.top+parseFloat(cs.borderTopWidth),b:r.bottom-parseFloat(cs.borderBottomWidth)};};
   const frame=inner(document.querySelector('.pk-fw-statframe'));
   return [...document.querySelectorAll('.pk-fw-explore-band .pk-fw-tile')].filter(t=>getComputedStyle(t).display!=='none').map(t=>{
    const slot=t.dataset.fwSlot,own=inner(t);
    // TIME | RPM | GEAR draw inside the shared frame; POWER and HR have their own.
    const box=['2','3','4'].includes(slot)?{l:Math.max(own.l,frame.l),r:Math.min(own.r,frame.r),t:Math.max(own.t,frame.t),b:Math.min(own.b,frame.b)}:own;
    const rg=document.createRange();rg.selectNodeContents(t.querySelector('.v'));const v=rg.getBoundingClientRect();
    // Up and down is measured on the visible pixels in the test further below.
    return {tile:t.dataset.fwTile,inside:v.left>=box.l-1&&v.right<=box.r+1,
     dx:Math.abs((v.left-box.l)-(box.r-v.right))/u};});
  });
  expect(tiles.length).toBe(5);
  for(const t of tiles){
   expect(t.inside,t.tile+' inside its frame').toBe(true);
   expect(t.dx,t.tile+' centred across').toBeLessThanOrEqual(8);
  }
 });
}

// "Camera and settings boxes need to be aligned with top edge of XP bar."
for(const size of [{width:1440,height:900},{width:1920,height:1080},{width:1280,height:720}]){
 test(`Top row (LV and XP, biome name, CAMERA, settings) shares one top edge at ${size.width}x${size.height}`,async({page})=>{
  await page.setViewportSize(size);
  await open(page);
  await drive(page,{...ROUTE,distanceMeters:2000,elapsedSeconds:600});
  await expect(page.locator('.pk-fw-lvbox')).toBeVisible();
  const tops=await page.evaluate(()=>['.pk-fw-lvbox','.pk-fw-logo','.pk-fw-view','.pk-fw-cog'].map(s=>document.querySelector(s).getBoundingClientRect().top));
  for(const t of tops)expect(Math.abs(t-tops[0])).toBeLessThanOrEqual(1);
  // CAMERA and the cog stay clear of the invisible 52 px tab bar that would catch their clicks.
  expect(tops[2]).toBeGreaterThanOrEqual(52);
 });
}

/** Pixels of one colour in a region of the route strip's canvas. */
const stripPixels=(page,rgb,x0,x1)=>page.evaluate(([rgb,x0,x1])=>{
 const c=document.querySelector('.pk-fw-mini'),g=c.getContext('2d'),w=c.width,h=c.height;
 const a=g.getImageData(0,0,w,h).data,hits=[];
 for(let y=0;y<h;y++)for(let x=Math.max(0,x0);x<Math.min(w,x1);x++){const i=(y*w+x)*4;if(a[i]===rgb[0]&&a[i+1]===rgb[1]&&a[i+2]===rgb[2]&&a[i+3]===255)hits.push([x,y]);}
 return {w,h,hits};
},[rgb,x0,x1]);

// "Gradient percent centered" and "make the vertical bar that follows the ride black".
test('Route strip: grade centred in its column; the line that follows the rider is black',async({page})=>{
 await open(page,'&roadView=side');
 await drive(page,{...ROUTE,distanceMeters:2000,elapsedSeconds:600,gradePercent:4.2});
 const strip=page.locator('.pk-fw-mini');
 await expect(strip).toHaveAttribute('data-grade','+4.2%');
 const [c0,c1]=(await strip.getAttribute('data-grade-column')).split(',').map(Number);
 await page.waitForTimeout(300);
 const grade=await stripPixels(page,[0x7a,0x4a,0x12],c0,c1);
 expect(grade.hits.length).toBeGreaterThan(50);
 const xs=grade.hits.map(p=>p[0]),ys=grade.hits.map(p=>p[1]);
 const cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;
 expect(Math.abs(cx-(c0+c1)/2)).toBeLessThanOrEqual(4);
 expect(Math.abs(cy-grade.h/2)).toBeLessThanOrEqual(6);
 // A black column at least as tall as the graph, at the rider.
 const black=await stripPixels(page,[0,0,0],c1,grade.w);
 const perColumn={};for(const [x] of black.hits)perColumn[x]=(perColumn[x]||0)+1;
 expect(Math.max(0,...Object.values(perColumn))).toBeGreaterThanOrEqual(grade.h*.6);
 // The old brown line is gone from the graph.
 const brownLine=await stripPixels(page,[0x3a,0x24,0x16],c1,grade.w);
 expect(brownLine.hits.length).toBe(0);
});

// "Endless needs to be miles / infinite sign and show 10 miles at a time."
test('Endless: the strip reads miles / ∞ and shows a sliding 10-mile window',async({page})=>{
 await open(page,'&roadView=side');
 await drive(page,{...ROLLING,endless:true,distanceMeters:23.4*MI,elapsedSeconds:4000,gradePercent:1});
 const strip=page.locator('.pk-fw-mini');
 await expect(strip).toHaveAttribute('data-distance','23.4 / \u221e MI');
 await expect.poll(async()=>{const [a,b]=(await strip.getAttribute('data-window')).split(',').map(Number);return Math.round((b-a)/MI*10)/10;}).toBe(10);
 const [a]=(await strip.getAttribute('data-window')).split(',').map(Number);
 expect(Math.round(a/MI*10)/10).toBe(21.4); // 2 miles behind the rider, 8 ahead
 // The window moves on with the rider as the route keeps generating.
 await page.evaluate(()=>{window.__ride={...window.__ride,distanceMeters:61*1609.344};});
 await expect(strip).toHaveAttribute('data-distance','61.0 / \u221e MI');
 await expect.poll(async()=>Math.round(Number((await strip.getAttribute('data-window')).split(',')[0])/MI)).toBe(59);
 // A route with an end still shows its length.
 await page.evaluate(r=>{window.__ride={...window.__ride,...r,endless:false,distanceMeters:2000};},ROUTE);
 await expect(strip).toHaveAttribute('data-distance','1.2 / 12.3 MI'); // the last 200 m are the finish run-out
});

// "Coin counter needs to be live."
test('Coin counter counts up while a real ride is riding, and does not double when the ride is paid',async({page})=>{
 await open(page);
 const coins=page.locator('.pk-fw-coin-n');
 await expect(coins).toBeVisible();
 const start=Number((await coins.textContent()).replace(/,/g,''));
 // A test ride pays no coins, so the counter stays put.
 await drive(page,{...ROUTE,distanceMeters:2000,elapsedSeconds:0,statusState:'test'});
 await page.evaluate(()=>{window.__tick=setInterval(()=>{window.__ride={...window.__ride,elapsedSeconds:window.__ride.elapsedSeconds+2};},80);});
 await page.waitForTimeout(1500);
 expect(Number((await coins.textContent()).replace(/,/g,''))).toBe(start);
 // A real ride with power: 0.5 a second ridden, shown as it is earned.
 await page.evaluate(()=>{window.__ride={...window.__ride,statusState:'real',elapsedSeconds:0};});
 await expect.poll(async()=>Number((await coins.textContent()).replace(/,/g,'')),{timeout:8000}).toBeGreaterThan(start+20);
 const a=Number((await coins.textContent()).replace(/,/g,''));
 await page.waitForTimeout(1200);
 expect(Number((await coins.textContent()).replace(/,/g,''))).toBeGreaterThan(a);
 // Stop riding, then pay the ride as the save does: the shown total stays the same.
 await page.evaluate(()=>clearInterval(window.__tick));
 await page.waitForTimeout(700);
 const shown=Number((await coins.textContent()).replace(/,/g,''));
 const ridden=await page.evaluate(()=>window.__ride.elapsedSeconds);
 await page.evaluate(s=>window.RideCharacter.awardRide({game:'spindlkin',seconds:s,tss:0}),ridden);
 await page.waitForTimeout(800);
 const after=Number((await coins.textContent()).replace(/,/g,''));
 const stored=await page.evaluate(()=>{const c=window.RideCharacter.load();return Math.floor((+c.coins||0)+(+c.coinsBank||0));});
 expect(after).toBe(stored);
 expect(Math.abs(after-shown)).toBeLessThanOrEqual(1);
});

// "Add device connections to the in game settings to fix any drops without having to back out."
test('Settings cog: Game Controls lists the devices; each one presses the same pairing button as the device screen',async({page})=>{
 await open(page);
 await drive(page,{...ROUTE,distanceMeters:2000,elapsedSeconds:600});
 await page.evaluate(()=>{window.__pressed=[];for(const id of ['connect','connectHr','connectClick','connectSpeedCadence'])
  document.getElementById(id)?.addEventListener('click',()=>window.__pressed.push(id),true);});
 await page.locator('.pk-fw-cog').click();
 const devices=page.locator('.pk-game-toolbar details[open] .pk-game-devices button');
 await expect(devices).toHaveCount(4);
 await expect(devices.nth(0)).toContainText('TRAINER');
 await expect(devices.nth(0)).toContainText('TAP TO PAIR');
 for(let i=0;i<4;i++)await devices.nth(i).click();
 expect(await page.evaluate(()=>window.__pressed)).toEqual(['connect','connectHr','connectClick','connectSpeedCadence']);
 // The state follows the device screen's own indicator.
 await page.evaluate(()=>{const t=document.getElementById('connectHr').closest('.setup-device-tile');t.dataset.connectionState='connected';t.querySelector('.setup-connection-indicator').textContent='Heart-rate connected';});
 await expect(devices.nth(1)).toContainText('CONNECTED');
 await page.evaluate(()=>{const t=document.getElementById('connect').closest('.setup-device-tile');t.dataset.connectionState='disconnected';t.querySelector('.setup-connection-indicator').textContent='Disconnected';});
 await expect(devices.nth(0)).toContainText('DROPPED');
});

// "Put a 1px border around the Spindlkin to indicate their rarity."
test('Rarity outline: one art pixel in the rarity colour around the creature, same size, original untouched',async({page})=>{
 await open(page);
 const r=await page.evaluate(async()=>{
  const m=await import('/src/spindlkin-rarity-outline.ts');
  const c=document.createElement('canvas');c.width=8;c.height=8;const g=c.getContext('2d');g.fillStyle='#204020';g.fillRect(2,2,4,4);
  const src=c.toDataURL();
  const read=async uri=>{const img=new Image();img.src=uri;await img.decode();const k=document.createElement('canvas');k.width=img.width;k.height=img.height;
   const kg=k.getContext('2d');kg.drawImage(img,0,0);const d=kg.getImageData(0,0,k.width,k.height).data;
   return {w:k.width,h:k.height,px:(x,y)=>Array.from(d.slice((y*k.width+x)*4,(y*k.width+x)*4+4))};};
  const out=await read(await m.rarityOutlineDataUri(src,'mystic'));
  const none=await m.rarityOutlineDataUri(src,null);
  return {size:[out.w,out.h],edge:out.px(1,3),top:out.px(3,1),corner:out.px(1,1),far:out.px(0,3),inside:out.px(3,3),same:none===src,colors:m.RARITY_OUTLINE};
 });
 expect(r.size).toEqual([8,8]);
 expect(r.edge).toEqual([0x91,0x52,0xd6,255]);
 expect(r.top).toEqual([0x91,0x52,0xd6,255]);
 expect(r.corner[3]).toBe(0);   // edge-on neighbours only: a clean pixel line
 expect(r.far[3]).toBe(0);      // one pixel wide
 expect(r.inside).toEqual([0x20,0x40,0x20,255]);
 expect(r.same).toBe(true);     // no rarity, no change
 expect(r.colors).toEqual({common:'#8e9298',uncommon:'#3c7fd6',rare:'#e5b52a',mystic:'#9152d6'});
});

/** Pixels of the exact rarity colour in an image source. */
const colourCount=(page,src,hex)=>page.evaluate(async([src,hex])=>{
 const img=new Image();img.src=src;await img.decode();const k=document.createElement('canvas');k.width=img.width;k.height=img.height;
 const g=k.getContext('2d');g.drawImage(img,0,0);const d=g.getImageData(0,0,k.width,k.height).data,c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));let n=0;
 for(let i=0;i<d.length;i+=4)if(d[i]===c[0]&&d[i+1]===c[1]&&d[i+2]===c[2]&&d[i+3]===255)n++;return n;
},[src,hex]);
const HEX={common:'#8e9298',uncommon:'#3c7fd6',rare:'#e5b52a',mystic:'#9152d6'};

// Owner, later on Dec 27: the outline shows only while taming and in the Spindldex.
test('Rarity outline: not on the Buddy that follows the rider',async({page})=>{
 await open(page);
 const src=await page.evaluate(async()=>{
  const m=await import('/src/spindlkin-buddy-sprite.ts');const s=m.createBuddySprite();
  s.sync({name:'Mossgob',speciesId:'mossgob',artSrc:'pedalkin/creatures/mossgob.png',level:1,egg:false,golden:true,rarity:'rare'});
  for(let i=0;i<50&&!s.image;i++)await new Promise(r=>setTimeout(r,100));
  return s.image.src;
 });
 expect(src).toMatch(/creatures\/mossgob\.png$/);
 expect(await colourCount(page,src,HEX.rare)).toBe(0);
});

test('Rarity outline: on the wild Spindlkin while taming',async({page})=>{
 await page.goto('/?pedalkinPreview=encounter');
 const creature=page.locator('.pk-fw-creature');
 await expect(creature).toHaveAttribute('src',/^data:image\/png/,{timeout:20000});
 const rarity=await creature.getAttribute('data-rarity-outline');
 expect(Object.keys(HEX)).toContain(rarity);
 expect(await colourCount(page,await creature.getAttribute('src'),HEX[rarity])).toBeGreaterThan(40);
});

test('Rarity outline: on collected Spindlkin in the Spindldex',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('spokemon-caught-v1',JSON.stringify([
  {id:'pipcone',name:'Pipcone',count:1,xp:100},{id:'dear',name:'Dear',count:1,xp:80}])));
 await open(page);
 await page.evaluate(()=>document.querySelector('.pk-hitspot.pk-journal').click());
 // Titled SPINDLDEX (was PEDALDEX) and centred inside its pill.
 const title=page.locator('.pk-pedaldex-artboard [data-dex-title]');
 await expect(title).toHaveText('SPINDLDEX');
 const fit=await title.evaluate(t=>{const b=t.getBBox();return {width:b.width,middle:t.transform.baseVal.consolidate().matrix.e+b.x+b.width/2};});
 expect(fit.width).toBeLessThan(400); // the pill is 427 wide
 expect(Math.abs(fit.middle-960)).toBeLessThanOrEqual(5);
 await expect(page.locator('.pk-pedaldex-artboard')).not.toContainText(/PEDALDEX|PEDALKIN/);
 for(const id of ['pipcone','dear']){
  const art=page.locator('.pk-pedaldex-artboard image[data-pk-art-source="pedalkin/creatures/'+id+'.png"]');
  await expect(art).toHaveAttribute('href',/^data:image\/png/,{timeout:15000});
  const rarity=await art.getAttribute('data-rarity-outline');
  expect(await colourCount(page,await art.getAttribute('href'),HEX[rarity]),id).toBeGreaterThan(20);
 }
});

// "There are fewer pixels to the top of the box than to the bottom": measured on
// the pixels drawn, since the font sits high inside its own text box.
for(const size of [{width:1440,height:900},{width:1280,height:720},{width:1920,height:1080}]){
 test(`Readouts have the same space above and below their visible pixels at ${size.width}x${size.height}`,async({page})=>{
  await page.setViewportSize(size);
  await open(page);
  await drive(page,{...ROUTE,distanceMeters:2000,elapsedSeconds:4527});
  await expect(page.locator('[data-fw-tile="power"] .v')).toHaveText(/245/);
  await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(400);
  for(const tile of ['power','heart','time','cadence','gear']){
   const clip=await page.locator('[data-fw-tile="'+tile+'"]').evaluate(t=>{
    const own=['power','heart'].includes(t.dataset.fwTile),b=own?t:document.querySelector('.pk-fw-statframe'),r=b.getBoundingClientRect(),cs=getComputedStyle(b),
     tr=t.getBoundingClientRect(),bw=parseFloat(cs.borderTopWidth);
    return {x:tr.x+tr.width*.15,y:r.y+bw,width:tr.width*.68,height:r.height-2*bw};});
   const png=(await page.screenshot({clip})).toString('base64');
   const gap=await page.evaluate(async png=>{const i=new Image();i.src='data:image/png;base64,'+png;await i.decode();
    const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.drawImage(i,0,0);
    const d=g.getImageData(0,0,i.width,i.height).data;let top=-1,bottom=-1;
    for(let y=0;y<i.height;y++)for(let x=0;x<i.width;x++){const k=(y*i.width+x)*4;if(d[k]+d[k+1]+d[k+2]<400){if(top<0)top=y;bottom=y;break;}}
    return {above:top,below:i.height-1-bottom};},png);
   expect(Math.min(gap.above,gap.below),tile+' clear of its frame').toBeGreaterThanOrEqual(6);
   expect(Math.abs(gap.above-gap.below),tile+' '+JSON.stringify(gap)).toBeLessThanOrEqual(3);
  }
 });
}
