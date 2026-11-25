import {test,expect} from '@playwright/test';

/** 20 km route sampled every 50 m: flat, then a 1.6 km 6% climb at 8 km
 * (1,600 m x 6% = 9,600: a Cat 4), then a steep descent. */
const ROUTE=(()=>{const step=50,n=20000/step+1,samples=[];let e=100;
 for(let i=0;i<n;i++){const m=i*step;if(m>8000&&m<=9600)e+=step*.06;if(m>10000&&m<=11000)e-=step*.05;samples.push(Math.round(e*100)/100);}
 return {samples,totalMeters:20000};})();

/** Feed the full-width layer a synthetic route and block the game's own
 * snapshots, so the road, profile and props are measured on a known route. */
async function driveSyntheticRoute(page){
 await page.evaluate(route=>{
  window.addEventListener('spindlkin:fullwidth-hud',event=>{if(!event.detail?.__test)event.stopImmediatePropagation();},true);
  window.__fwDistance=0;
  window.__fwTimer=setInterval(()=>window.dispatchEvent(new CustomEvent('spindlkin:fullwidth-hud',{detail:{__test:true,
   scene:'explore',biome:'forest',message:'',status:'',statusState:'idle',metric:'power',buddy:null,friendship:'',xpRatio:0,
   encounterInSeconds:null,virtualShifting:false,gear:null,
   frame:{...route,distanceMeters:window.__fwDistance,elapsedSeconds:60,gradePercent:0,biomeId:'forest',speedMph:0,running:false}}})),80);
 },ROUTE);
}
const setDistance=(page,m)=>page.evaluate(d=>{window.__fwDistance=d;},m);
const fw=page=>page.locator('#pk-fullwidth');
const data=(page,key)=>page.evaluate(k=>document.getElementById('pk-fullwidth')?.dataset[k]??'',key);

test('No 5-mile profile: the road sits low with ground under it, staying inside the 720 window',async({page})=>{
 test.setTimeout(60000);
 await page.goto('/?pedalkinPreview=explore');
 await expect(fw(page)).toBeVisible({timeout:20000});
 await expect(page.locator('.pk-fw-profile')).toHaveCount(0);
 await driveSyntheticRoute(page);
 await expect.poll(()=>data(page,'roadBottom'),{timeout:15000}).not.toBe('');
 let sawProps=false;
 // Flat, approaching the climb, on the climb, cresting, and on the descent.
 for(const meters of [500,6600,8400,9550,10400,10900]){
  await setDistance(page,meters);
  // The road eases toward its resting height after a jump along the route.
  await expect.poll(async()=>Number(await data(page,'roadBottom')),{timeout:8000,message:'road settles low at '+meters+' m'}).toBeGreaterThan(400);
  for(let i=0;i<5;i++){
   const bottom=Number(await data(page,'roadBottom'));
   // 44 world rows (132 screen px at 3x) of ground always stay under the road.
   expect(bottom,'road bottom at '+meters+' m').toBeLessThanOrEqual(720-132+3);
   if(Number(await data(page,'propCount'))>0)sawProps=true;
   await page.waitForTimeout(90);
  }
 }
 expect(sawProps,'ground objects are drawn on the grade ground').toBe(true);
});

test('Full-route map zooms into a categorized climb ahead and while riding it, then zooms back out',async({page})=>{
 await page.goto('/?pedalkinPreview=explore');
 await expect(fw(page)).toBeVisible({timeout:20000});
 await driveSyntheticRoute(page);
 const map=page.locator('.pk-fw-mini');
 const width=async()=>Number(await map.getAttribute('data-window-end'))-Number(await map.getAttribute('data-window-start'));
 await setDistance(page,1000);
 await expect(map).toHaveAttribute('data-zoom','route',{timeout:10000});
 await expect.poll(width,{timeout:8000}).toBeGreaterThan(19000);
 await setDistance(page,6600);   // the Cat 4 starts in ~0.87 mi
 await expect(map).toHaveAttribute('data-zoom','climb',{timeout:8000});
 await expect(map).toHaveAttribute('data-category','4');
 await expect.poll(width,{timeout:8000}).toBeLessThan(4000);
 expect(Number(await map.getAttribute('data-window-start')),'rider stays in the zoomed map').toBeLessThanOrEqual(6600);
 await setDistance(page,8800);
 await expect(map).toHaveAttribute('data-zoom','on-climb',{timeout:8000});
 await setDistance(page,15000);  // well past the climb
 await expect(map).toHaveAttribute('data-zoom','route',{timeout:8000});
 await expect.poll(width,{timeout:8000}).toBeGreaterThan(19000);
});

test('Following Buddy is mirrored only when listed (or ?flipBuddy=all), never the original art',async({page})=>{
 const buddyHud=route=>{
  window.addEventListener('spindlkin:fullwidth-hud',e=>{if(!e.detail?.__test)e.stopImmediatePropagation();},true);
  setInterval(()=>window.dispatchEvent(new CustomEvent('spindlkin:fullwidth-hud',{detail:{__test:true,
   scene:'explore',biome:'coast',message:'',status:'',statusState:'idle',metric:'power',friendship:'',xpRatio:0,
   buddy:{name:'Seaswole',speciesId:'seaswole',rarity:'common',artSrc:'pedalkin/creatures/seaswole.png',level:1,egg:false,golden:true},
   encounterInSeconds:null,virtualShifting:false,gear:null,
   frame:{...route,distanceMeters:2000,elapsedSeconds:60,gradePercent:0,biomeId:'coast',speedMph:0,running:false}}})),80);
 };
 await page.addInitScript(buddyHud,ROUTE);
 await page.goto('/?pedalkinPreview=explore');
 await expect(fw(page)).toBeVisible({timeout:20000});
 await expect.poll(()=>data(page,'buddyFlipped'),{timeout:15000}).toBe('false');
 // The artist's list names seaswole: now it faces the direction of travel.
 await page.route('**/pedalkin/creatures/follow-flip.json',r=>r.fulfill({contentType:'application/json',body:JSON.stringify({flipWhenFollowing:['seaswole']})}));
 await page.reload();
 await expect(fw(page)).toBeVisible({timeout:20000});
 await expect.poll(()=>data(page,'buddyFlipped'),{timeout:15000}).toBe('true');
 await page.unroute('**/pedalkin/creatures/follow-flip.json');
 await page.goto('/?pedalkinPreview=explore&flipBuddy=none');
 await expect.poll(()=>data(page,'buddyFlipped'),{timeout:15000}).toBe('false');
 await page.goto('/?pedalkinPreview=explore&flipBuddy=all');
 await expect.poll(()=>data(page,'buddyFlipped'),{timeout:15000}).toBe('true');
});

test('Encounter zooms into the biome scene and fills the same 1920x720 window as the road',async({page})=>{
 await page.setViewportSize({width:1600,height:900});
 await page.goto('/?pedalkinPreview=explore&testInput=power');
 await expect(fw(page)).toBeVisible({timeout:20000});
 await page.mouse.move(800,600);
 await page.keyboard.press('e');
 await expect(fw(page)).toHaveAttribute('data-scene','encounter',{timeout:10000});
 await expect(page.locator('.pk-fw-creature.pk-fw-pop')).toBeVisible({timeout:10000});
 // Measure once the pop-in has settled (the game may restart it if it
 // settles on a different species a moment after the encounter starts).
 await page.addStyleTag({content:'.pk-fw-creature.pk-fw-pop{animation:none!important}'}); // idle hop moves the sprite
 const measure=()=>page.evaluate(()=>{
  const r=s=>document.querySelector(s).getBoundingClientRect();
  const screen=r('.pk-fw-screen'),scene=r('.pk-fw-scene'),bg=r('.pk-fw-scene-bg'),crit=r('.pk-fw-creature');
  return {screen:{top:screen.top,width:screen.width,height:screen.height},
   scene:{top:scene.top,height:scene.height,width:scene.width},bgWidth:bg.width,
   crit:{width:crit.width,bottom:crit.bottom,center:crit.left+crit.width/2}};
 });
 await expect.poll(async()=>{const m=await measure();return Math.abs(m.crit.width-512*m.screen.width/1920)<=3;},{timeout:10000}).toBe(true);
 const m=await measure();
 const px=m.screen.width/1920;
 expect(Math.abs(m.scene.top-m.screen.top)).toBeLessThanOrEqual(1);
 expect(Math.abs(m.scene.height-720*px)).toBeLessThanOrEqual(1.5);
 expect(Math.abs(m.scene.width-m.screen.width)).toBeLessThanOrEqual(1);
 // 240x135 frame at scale 8: the 480 px scene is 3840 design units wide,
 // the 64 px creature 512 units, feet on frame row 89 (712 units down).
 expect(Math.abs(m.bgWidth-3840*px)).toBeLessThanOrEqual(3);
 expect(Math.abs(m.crit.width-512*px)).toBeLessThanOrEqual(3);
 expect(Math.abs(m.crit.bottom-(m.screen.top+712*px))).toBeLessThanOrEqual(8*px+2);
 expect(Math.abs(m.crit.center-(m.screen.width/2+(1600-m.screen.width)/2))).toBeLessThanOrEqual(3);
 // The full-route mini-map stays up during encounters.
 await expect(page.locator('.pk-fw-mini')).toBeVisible();
});

test('Explore and Encounter readouts swap places in the bottom third',async({page})=>{
 await page.setViewportSize({width:1600,height:900});
 await page.goto('/?pedalkinPreview=explore&testInput=power');
 await expect(fw(page)).toBeVisible({timeout:20000});
 await page.mouse.move(800,600);
 const placement=()=>page.evaluate(()=>{
  const screen=document.querySelector('.pk-fw-screen').getBoundingClientRect();
  const top=s=>(document.querySelector(s).getBoundingClientRect().top-screen.top)/screen.height*1080;
  return {explore:Math.round(top('.pk-fw-explore-band')),encounter:Math.round(top('.pk-fw-encounter-band'))};
 });
 await expect.poll(placement).toEqual({explore:726,encounter:expect.any(Number)});
 expect((await placement()).encounter).toBeGreaterThanOrEqual(1080);
 const exploreLabels=await page.locator('.pk-fw-explore-band .pk-fw-tile .k').allTextContents();
 expect(exploreLabels).toEqual(['TIME','DISTANCE','ASCENT','GEAR','HR','POWER']);
 await page.keyboard.press('e');
 await expect.poll(placement,{timeout:10000}).toEqual({explore:expect.any(Number),encounter:726});
 expect((await placement()).explore).toBeGreaterThanOrEqual(1080);
 const encounterLabels=await page.locator('.pk-fw-encounter-band .pk-fw-tile .k').allTextContents();
 expect(encounterLabels).toEqual(['WILD SPINDLKIN','POWER','RIDE AT','TAMING','PATIENCE']);
 await expect(page.locator('.pk-fw-gauge .pk-fw-track')).toBeVisible();
 await page.keyboard.press('x');
 await expect.poll(placement,{timeout:10000}).toEqual({explore:726,encounter:expect.any(Number)});
});

test('Buddy block shows the rarity name with a rarity-coloured border; menu still opens the Journal',async({page})=>{
 await page.addInitScript(()=>{
  if(window.top!==window)return;
  localStorage.setItem('spokemon-caught-v1',JSON.stringify([{id:'shroomble',name:'Shroomble',capturedAt:'2026-11-20',count:1,xp:150}]));
  localStorage.setItem('spokemon-buddy-v1','shroomble');
 });
 await page.goto('/?pedalkinPreview=explore');
 await expect(fw(page)).toBeVisible({timeout:20000});
 const bud=page.locator('.pk-fw-bud');
 await expect(bud).toHaveAttribute('data-rarity','rare',{timeout:10000});
 await expect(page.locator('.pk-fw-bud-name')).toHaveText('SHROOMBLE');
 await expect(page.locator('.pk-fw-bud-rarity')).toHaveText('RARE');
 await expect(bud).not.toContainText('RIDING IN');
 expect(await bud.evaluate(el=>getComputedStyle(el).borderTopColor)).toBe('rgb(229, 181, 42)');
 await page.locator('.pk-hitspot.pk-journal').click();
 await expect(page.locator('.pk-pedaldex')).toBeVisible();
});

test('TAMED card over the scene offers Keep / Stow and sends the same choice as the Zwift Click',async({page})=>{
 await page.setViewportSize({width:1600,height:900});
 await page.goto('/?pedalkinPreview=explore&testInput=power');
 await expect(fw(page)).toBeVisible({timeout:20000});
 await page.mouse.move(800,600);
 await page.keyboard.press('e');
 await expect(fw(page)).toHaveAttribute('data-encounter-hud','true',{timeout:10000});
 await page.evaluate(()=>{
  window.__fwChoices=[];
  window.addEventListener('spindlkin:tame-choice',e=>window.__fwChoices.push(e.detail.keep),true);
  // Hold this captured snapshot: block the live game's own updates for the test.
  window.addEventListener('spindlkin:overlay-encounter-state',e=>{if(!e.detail?.__test)e.stopImmediatePropagation();},true);
  // Re-assert it: the game may still settle its encounter species a moment later.
  const captured=()=>window.dispatchEvent(new CustomEvent('spindlkin:overlay-encounter-state',{detail:{__test:true,scene:'encounter',name:'Dear',speciesId:'dear',
   rarity:'common',temperament:'gentle',unit:'W',targetMin:150,targetMax:180,trust:100,patience:40,patienceMax:90,
   outcome:'captured',newDiscovery:true,tameChoice:{name:'Dear',keeps:'Fernie',secondsLeft:8}}}));
  captured();window.__fwCaptured=setInterval(captured,150);
 });
 const card=page.locator('.pk-fw-tamed');
 await expect(card).toBeVisible();
 // The top-left route map steps aside so it never sits under the card.
 await expect.poll(()=>page.locator('.pk-fw-hud-r').evaluate(el=>getComputedStyle(el).opacity)).toBe('0');
 await expect(card).toContainText('MAKE DEAR YOUR BUDDY?');
 await expect(card).toContainText('FERNIE KEEPS LEVELING');
 // Retry if a test-ride encounter restart re-hides the card mid-click.
 await expect.poll(async()=>{
  await card.getByRole('button',{name:'+ KEEP AS BUDDY'}).click({timeout:2000}).catch(()=>{});
  return page.evaluate(()=>window.__fwChoices.includes(true));
 },{timeout:20000}).toBe(true);
});

test('SPINDLKIN logo text is centred in its pill, horizontally and vertically',async({page})=>{
 await page.setViewportSize({width:1640,height:1025});
 await page.goto('/?pedalkinPreview=explore');
 const logo=page.locator('.pk-fw-logo');
 await expect(logo).toBeVisible({timeout:20000});
 await page.evaluate(()=>document.fonts.ready);
 const png=(await logo.screenshot()).toString('base64');
 // Find the cream interior and the dark letter ink from the rendered pixels.
 const gaps=await page.evaluate(async b64=>{
  const img=new Image();img.src='data:image/png;base64,'+b64;await img.decode();
  const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
  const g=c.getContext('2d');g.drawImage(img,0,0);
  const {data,width:w,height:h}=g.getImageData(0,0,c.width,c.height);
  const sum=(x,y)=>{const i=(y*w+x)*4;return data[i]+data[i+1]+data[i+2];};
  const cx=Math.floor(w/2),cy=Math.floor(h/2);
  let top=0;while(top<h&&sum(cx,top)<=600)top++;
  let bottom=h-1;while(bottom>0&&sum(cx,bottom)<=600)bottom--;
  let left=0;while(left<w&&sum(left,cy)<=600)left++;
  let right=w-1;while(right>0&&sum(right,cy)<=600)right--;
  let x0=w,x1=0,y0=h,y1=0;
  for(let y=top+1;y<bottom;y++){
   // Stay inside this row's cream run so the rounded border never counts as ink.
   let l=0;while(l<w&&sum(l,y)<=600)l++;
   let r=w-1;while(r>0&&sum(r,y)<=600)r--;
   for(let x=l;x<r;x++)if(sum(x,y)<200){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
  }
  return {left:x0-left,right:right-x1,top:y0-top,bottom:bottom-y1,height:bottom-top};
 },png);
 expect(Math.abs(gaps.left-gaps.right),'horizontal: '+JSON.stringify(gaps)).toBeLessThanOrEqual(4);
 expect(Math.abs(gaps.top-gaps.bottom),'vertical: '+JSON.stringify(gaps)).toBeLessThanOrEqual(Math.max(4,gaps.height*.05));
});

test('Zoomed road (3x pixels) and no foreground trees in front of the rider',async({page})=>{
 await page.goto('/?pedalkinPreview=explore');
 await expect(fw(page)).toBeVisible({timeout:20000});
 const size=await page.locator('.pk-fw-road').evaluate(c=>({w:c.width,h:c.height}));
 expect(size).toEqual({w:640,h:240});
 expect(await fw(page).evaluate(el=>'foregroundCount' in el.dataset||'riderHidden' in el.dataset)).toBe(false);
});

test('Rider and Buddy pitch with the road: level on the flat, nose up on the climb, down on the descent',async({page})=>{
 await page.goto('/?pedalkinPreview=explore');
 await expect(fw(page)).toBeVisible({timeout:20000});
 await driveSyntheticRoute(page);
 const pitch=async()=>Number(await data(page,'riderPitch'));
 await setDistance(page,3000);
 await expect.poll(pitch,{timeout:10000}).toBeLessThan(1);
 expect(Math.abs(await pitch())).toBeLessThan(1);
 await setDistance(page,8800);   // the 6% climb
 await expect.poll(pitch,{timeout:10000}).toBeGreaterThan(4);
 await setDistance(page,10500);  // the 5% descent
 await expect.poll(pitch,{timeout:10000}).toBeLessThan(-4);
 expect(Math.abs(await pitch())).toBeLessThanOrEqual(29);
});

test('Readouts are swappable from the tile and the choice is saved for the next ride',async({page})=>{
 await page.goto('/?pedalkinPreview=explore&testInput=power');
 await expect(fw(page)).toBeVisible({timeout:20000});
 const labels=()=>page.locator('.pk-fw-explore-band .pk-fw-tile .k').allTextContents();
 await expect.poll(labels).toEqual(['TIME','DISTANCE','ASCENT','GEAR','HR','POWER']);
 // Titles are big enough to read from 6 feet: at least 40 design units.
 const unit=await page.evaluate(()=>document.querySelector('.pk-fw-screen').getBoundingClientRect().width/1920);
 const k=await page.locator('.pk-fw-explore-band .pk-fw-tile .k').first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize));
 expect(k/unit).toBeGreaterThanOrEqual(40);
 // Swap ASCENT for SPEED, then put CADENCE where TIME is.
 await page.locator('[data-fw-slot="2"]').click();
 await expect(page.locator('.pk-fw-picker')).toBeVisible();
 await page.locator('[data-fw-pick="speed"]').click();
 await expect(page.locator('.pk-fw-picker')).toBeHidden();
 await page.locator('[data-fw-slot="0"]').click();
 await page.locator('[data-fw-pick="cadence"]').click();
 await expect.poll(labels).toEqual(['CADENCE','DISTANCE','SPEED','GEAR','HR','POWER']);
 // Picking one already shown swaps the two tiles instead of doubling it.
 await page.locator('[data-fw-slot="5"]').click();
 await page.locator('[data-fw-pick="distance"]').click();
 await expect.poll(labels).toEqual(['CADENCE','POWER','SPEED','GEAR','HR','DISTANCE']);
 expect(JSON.parse(await page.evaluate(()=>localStorage.getItem('spindlkin-explore-readouts-v1'))))
  .toEqual(['cadence','power','speed','gear','heart','distance']);
 await page.reload();
 await expect(fw(page)).toBeVisible({timeout:20000});
 await expect.poll(labels).toEqual(['CADENCE','POWER','SPEED','GEAR','HR','DISTANCE']);
});

test('The play metric is always on screen even when the rider did not pick it',async({page})=>{
 await page.addInitScript(()=>{if(window.top===window)localStorage.setItem('spindlkin-explore-readouts-v1',JSON.stringify(['time','distance','ascent','gear','heart','speed']));});
 await page.goto('/?pedalkinPreview=explore&testInput=power');
 await expect(fw(page)).toBeVisible({timeout:20000});
 await driveSyntheticRoute(page);   // played by power
 await expect.poll(()=>page.locator('.pk-fw-explore-band .pk-fw-tile .k').allTextContents()).toEqual(['TIME','DISTANCE','ASCENT','POWER','HR','SPEED']);
 await expect(page.locator('[data-fw-slot="3"]')).toHaveClass(/\bon\b/);
});

test('Grade box sits above the route map in the top-left corner, clear of the rider, with a yellow position line',async({page})=>{
 await page.goto('/?pedalkinPreview=explore');
 await expect(fw(page)).toBeVisible({timeout:20000});
 await driveSyntheticRoute(page);
 await setDistance(page,8700);
 const map=page.locator('.pk-fw-mini');
 await expect(map).toHaveAttribute('data-zoom','on-climb',{timeout:10000});
 const m=await page.evaluate(()=>{
  const sc=document.querySelector('.pk-fw-screen').getBoundingClientRect(),u=sc.width/1920;
  const r=s=>{const b=document.querySelector(s).getBoundingClientRect();return {l:(b.left-sc.left)/u,r:(b.right-sc.left)/u,t:(b.top-sc.top)/u,b:(b.bottom-sc.top)/u};};
  return {grade:r('.pk-fw-grade'),map:r('.pk-fw-mini')};
 });
 expect(Math.abs(m.grade.l-m.map.l)).toBeLessThan(2);      // both left-aligned
 expect(m.map.l).toBeLessThan(30);                          // on the left edge
 expect(m.grade.t).toBeLessThan(30);                        // at the top
 expect(m.grade.b).toBeLessThanOrEqual(m.map.t);            // grade box above the map
 expect(m.map.b).toBeLessThan(400);                         // in the upper half of the road window
 expect(m.map.r).toBeLessThan(1920*.26-40);                 // ends left of the rider's column
 // Yellow line through the graph at the rider.
 const x=Number(await map.getAttribute('data-rider-x'));
 const px=await map.evaluate((c,x)=>Array.from(c.getContext('2d').getImageData(x,Math.round(c.height/2),1,1).data).slice(0,3),x);
 expect(px).toEqual([255,210,31]);
});

test('Prompts are one or two big words with no status box, and count down to the next encounter in riding time',async({page})=>{
 // Block the game's own HUD from page start (a late blocker loses to the app's listener).
 await page.addInitScript(()=>window.addEventListener('spindlkin:fullwidth-hud',e=>{if(!e.detail?.__test)e.stopImmediatePropagation();},true));
 await page.goto('/?pedalkinPreview=explore');
 await expect(fw(page)).toBeVisible({timeout:20000});
 await expect(page.locator('.pk-fw-status')).toHaveCount(0);
 await page.evaluate(route=>{
  window.__left=200;
  window.__route=route;
  setInterval(()=>window.dispatchEvent(new CustomEvent('spindlkin:fullwidth-hud',{detail:{__test:true,
   scene:'explore',biome:'forest',message:'Cruising through Pinepath Trail. Stay steady to attract nearby Pedalkin.',status:'',statusState:'real',
   metric:'power',buddy:null,friendship:'',xpRatio:0,encounterInSeconds:window.__left,virtualShifting:false,gear:null,
   frame:{...window.__route,distanceMeters:100,elapsedSeconds:60,gradePercent:0,biomeId:'forest',speedMph:0,running:false}}})),80);
 },ROUTE);
 const text=page.locator('.pk-fw-msg-text');
 await expect(text).toHaveText('CRUISING');
 for(const [left,want] of [[50,'RUSTLING...'],[20,'MOVEMENT!'],[5,'INCOMING!']]){
  await page.evaluate(l=>{window.__left=l;},left);
  await expect(text).toHaveText(want);
 }
 const sizes=await text.evaluate(el=>{const sc=document.querySelector('.pk-fw-screen').getBoundingClientRect();
  const box=el.parentElement.getBoundingClientRect(),t=el.getBoundingClientRect();
  return {font:parseFloat(getComputedStyle(el).fontSize)/(sc.width/1920),inside:t.right<=box.right+1&&t.left>=box.left-1};});
 expect(sizes.font).toBeGreaterThanOrEqual(60);
 expect(sizes.inside).toBe(true);
});

test('Map title bar (owner chose option B): big dark type on a tinted bar, readable from 6 feet',async({page})=>{
 await page.goto('/?pedalkinPreview=explore');
 await expect(fw(page)).toBeVisible({timeout:20000});
 await driveSyntheticRoute(page);
 const map=page.locator('.pk-fw-mini');
 await setDistance(page,1000);
 await expect(map).toHaveAttribute('data-zoom','route',{timeout:10000});
 await expect(map).toHaveAttribute('data-title',/^0\.6 \/ 12\.3 MI$/);
 await setDistance(page,8700);
 await expect(map).toHaveAttribute('data-zoom','on-climb',{timeout:10000});
 await expect(map).toHaveAttribute('data-title',/MI TO TOP$/);
 // Tinted title bar at the top, dark ink in it.
 const bar=await map.evaluate(c=>Array.from(c.getContext('2d').getImageData(c.width-8,8,1,1).data).slice(0,3));
 expect(bar).toEqual([246,213,140]);
 const h=await map.evaluate(c=>c.getBoundingClientRect().height/(document.querySelector('.pk-fw-screen').getBoundingClientRect().width/1920));
 expect(Math.round(h)).toBe(196);
});
