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
   // 18 world rows (54 screen px at 3x) of ground always stay under the road (owner, Dec 20).
   expect(bottom,'road bottom at '+meters+' m').toBeLessThanOrEqual(720-54+3);
   if(Number(await data(page,'propCount'))>0)sawProps=true;
   await page.waitForTimeout(90);
  }
 }
 expect(sawProps,'ground objects are drawn on the grade ground').toBe(true);
});

test('Full-route map zooms into a categorized climb ahead and while riding it, then zooms back out',async({page})=>{
 await page.goto('/?pedalkinPreview=explore&exploreBand=trail');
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
 await page.goto('/?pedalkinPreview=explore&exploreBand=trail&testInput=power');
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
 // The route map lives in the Explore readout band (Nov 25), which gives way to the encounter readouts.
 const mapTop=await page.evaluate(()=>{const sc=document.querySelector('.pk-fw-screen').getBoundingClientRect();return (document.querySelector('.pk-fw-mini').getBoundingClientRect().top-sc.top)/(sc.width/1920);});
 expect(mapTop).toBeGreaterThanOrEqual(1080);   // slid off with the Explore band
});

test('Explore and Encounter readouts swap places in the bottom third',async({page})=>{
 await page.setViewportSize({width:1600,height:900});
 await page.goto('/?pedalkinPreview=explore&exploreBand=trail&testInput=power');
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
 expect(exploreLabels).toEqual(['POWER','HEART RATE','RPM','GEAR','TIME','DISTANCE']);
 await page.keyboard.press('e');
 await expect.poll(placement,{timeout:10000}).toEqual({explore:expect.any(Number),encounter:726});
 expect((await placement()).explore).toBeGreaterThanOrEqual(1080);
 // Simplified encounter screen (owner approved Nov 25): only the creature,
 // Taming, Patience and the tame gauge.
 const encounterLabels=await page.locator('.pk-fw-encounter-band .k').allTextContents();
 expect(encounterLabels).toEqual(['WILD SPINDLKIN','TAMING','PATIENCE']);
 await expect(page.locator('.pk-fw-gauge .pk-fw-track')).toBeVisible();
 await expect(page.locator('.pk-fw-encounter-band')).not.toContainText('RIDE AT');
 await expect(page.locator('.pk-fw-encounter-band')).not.toContainText('POWER');
 // The target range is the label over the green zone, centred on it.
 await expect(page.locator('.pk-fw-lab-in')).toHaveText(/^\d+–\d+ W$/,{timeout:10000});
 const lab=await page.evaluate(()=>{const z=document.querySelector('.pk-fw-zone-in').getBoundingClientRect(),l=document.querySelector('.pk-fw-lab-in').getBoundingClientRect();
  return Math.abs((z.left+z.right)/2-(l.left+l.right)/2);});
 expect(lab).toBeLessThan(4);
 // Rarity colours the creature card's border; the name is the biggest type in the band.
 const card=page.locator('.pk-fw-ecard');
 await expect(card).toHaveAttribute('data-rarity',/^(common|uncommon|rare|mystic)$/);
 const big=await page.evaluate(()=>{const u=document.querySelector('.pk-fw-screen').getBoundingClientRect().width/1920;
  return parseFloat(getComputedStyle(document.querySelector('.pk-fw-name')).fontSize)/u;});
 expect(big).toBeGreaterThanOrEqual(72);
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
 // Trail band (Dec 24): wooden frame, rarity colour as an inner line.
 expect(await bud.evaluate(el=>getComputedStyle(el).boxShadow)).toContain('rgb(229, 181, 42)');
 await page.mouse.move(5,5);await page.keyboard.press('Escape');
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
 await page.goto('/?pedalkinPreview=explore&exploreBand=trail');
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
 expect(size).toEqual({w:640,h:360});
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
 await page.goto('/?pedalkinPreview=explore&exploreBand=trail&testInput=power');
 await expect(fw(page)).toBeVisible({timeout:20000});
 const labels=()=>page.locator('.pk-fw-explore-band .pk-fw-tile .k').allTextContents();
 await expect.poll(labels).toEqual(['POWER','HEART RATE','RPM','GEAR','TIME','DISTANCE']);
 // Titles stay big enough to read from 6 feet: 38 design units since the
 // owner asked for all readout fonts ~10% smaller (Dec 17; was 42).
 const unit=await page.evaluate(()=>document.querySelector('.pk-fw-screen').getBoundingClientRect().width/1920);
 const k=await page.locator('.pk-fw-explore-band .pk-fw-tile .k').first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize));
 // The owner's C3 design (Dec 24) uses small labels over large numbers in the trail band.
 expect(k/unit).toBeGreaterThanOrEqual(21);
 expect(k/unit).toBeLessThanOrEqual(23);
 // Swap CADENCE for SPEED, then put ASCENT where TIME is.
 await page.locator('[data-fw-slot="2"]').click();
 await expect(page.locator('.pk-fw-picker')).toBeVisible();
 await page.locator('[data-fw-pick="speed"]').click();
 await expect(page.locator('.pk-fw-picker')).toBeHidden();
 await page.locator('[data-fw-slot="4"]').click();
 await page.locator('[data-fw-pick="ascent"]').click();
 await expect.poll(labels).toEqual(['POWER','HEART RATE','SPEED','GEAR','ASCENT','DISTANCE']);
 // Picking one already shown swaps the two tiles instead of doubling it.
 await page.locator('[data-fw-slot="0"]').click();
 await page.locator('[data-fw-pick="distance"]').click();
 await expect.poll(labels).toEqual(['DISTANCE','HEART RATE','SPEED','GEAR','ASCENT','POWER']);
 expect(JSON.parse(await page.evaluate(()=>localStorage.getItem('spindlkin-explore-readouts-v1'))))
  .toEqual(['distance','heart','speed','gear','ascent','power']);
 await page.reload();
 await expect(fw(page)).toBeVisible({timeout:20000});
 await expect.poll(labels).toEqual(['DISTANCE','HEART RATE','SPEED','GEAR','ASCENT','POWER']);
});

test('The play metric is always on screen even when the rider did not pick it',async({page})=>{
 await page.addInitScript(()=>{if(window.top===window)localStorage.setItem('spindlkin-explore-readouts-v1',JSON.stringify(['time','distance','gear','heart','speed','cadence']));});
 await page.goto('/?pedalkinPreview=explore&testInput=power');
 await expect(fw(page)).toBeVisible({timeout:20000});
 await driveSyntheticRoute(page);   // played by power
 await expect.poll(()=>page.locator('.pk-fw-explore-band .pk-fw-tile .k').allTextContents()).toEqual(['TIME','DISTANCE','POWER','HEART RATE','SPEED','RPM']);
 await expect(page.locator('[data-fw-slot="2"]')).toHaveClass(/\bon\b/);
});

test('Classic band (?exploreBand=classic): Grade box (grade | ascent) over the route map, in a column right of the readouts spanning both rows, with a yellow position line',async({page})=>{
 // Block the game's own HUD from page start so only the synthetic route draws.
 await page.addInitScript(()=>window.addEventListener('spindlkin:fullwidth-hud',e=>{if(!e.detail?.__test)e.stopImmediatePropagation();},true));
 await page.goto('/?pedalkinPreview=explore&exploreBand=classic');
 await expect(fw(page)).toBeVisible({timeout:20000});
 await driveSyntheticRoute(page);
 await setDistance(page,8700);
 const map=page.locator('.pk-fw-mini');
 await expect(map).toHaveAttribute('data-zoom','on-climb',{timeout:10000});
 const m=await page.evaluate(()=>{
  const sc=document.querySelector('.pk-fw-screen').getBoundingClientRect(),u=sc.width/1920;
  const r=el=>{const b=(typeof el==='string'?document.querySelector(el):el).getBoundingClientRect();return {l:(b.left-sc.left)/u,r:(b.right-sc.left)/u,t:(b.top-sc.top)/u,b:(b.bottom-sc.top)/u};};
  const tiles=[...document.querySelectorAll('.pk-fw-explore-band .pk-fw-tile')].filter(t=>t.offsetParent).map(r);
  return {grade:r('.pk-fw-grade'),map:r('.pk-fw-mini'),tiles,msg:r('.pk-fw-msg'),
   label:document.querySelector('.pk-fw-grade').textContent,menuRow:!!document.querySelector('.pk-fw-explore-band .pk-fw-menu')};
 });
 expect(m.tiles).toHaveLength(5);
 expect(m.menuRow).toBe(false);                               // no menu row under the readouts
 expect(m.grade.t).toBeGreaterThanOrEqual(726);               // in the readout band, not on the road
 expect(m.grade.l).toBeGreaterThan(Math.max(...m.tiles.map(t=>t.r)));   // right of the readouts
 expect(m.grade.l).toBeGreaterThan(m.msg.r);                  // and of the message row
 expect(Math.abs(m.grade.l-m.map.l)).toBeLessThan(2);         // one column
 expect(m.grade.b).toBeLessThanOrEqual(m.map.t);              // grade over the map
 expect(Math.abs(m.grade.t-m.tiles[0].t)).toBeLessThan(2);    // spans from the readout row...
 expect(Math.abs(m.map.b-m.msg.b)).toBeLessThan(2);           // ...down to the bottom of the message row
 expect(1920-m.map.r).toBeLessThan(30);
 // No GRADE label: the grade, a divider, then ascent so far.
 expect(m.label).not.toContain('GRADE');
 await expect(page.locator('.pk-fw-grade-sep')).toBeVisible();
 await expect(page.locator('.pk-fw-grade-asc')).toHaveText(/^\+[\d,]+FT$/);
 const fits=await page.locator('.pk-fw-grade').evaluate(el=>el.scrollWidth<=el.clientWidth+1);
 expect(fits).toBe(true);
 const x=Number(await map.getAttribute('data-rider-x'));
 const px=await map.evaluate((c,x)=>Array.from(c.getContext('2d').getImageData(x,Math.round(c.height/2),1,1).data).slice(0,3),x);
 expect(px).toEqual([255,210,31]);
});

test('Classic band (?exploreBand=classic): Menu lives in a PAUSED box: Esc opens and closes it, and 30 s of not moving opens it',async({page})=>{
 await page.goto('/?pedalkinPreview=explore&exploreBand=classic&pauseAfterSeconds=2');
 await expect(fw(page)).toBeVisible({timeout:20000});
 const pause=page.locator('.pk-fw-pause');
 await page.mouse.move(5,5);
 // Stopped (the no-device preview is not moving): it opens on its own.
 await expect(pause).toBeVisible({timeout:10000});
 await expect(fw(page)).toHaveAttribute('data-paused','idle');
 await expect(pause).toContainText('RIDE OR PRESS ESC TO KEEP GOING');
 for(const k of ['journal','buddy','stats','save'])await expect(page.locator('.pk-fw-pause .pk-hitspot.pk-'+k)).toBeVisible();
 await page.keyboard.press('Escape');
 await expect(pause).toBeHidden();
 await page.keyboard.press('Escape');
 await expect(pause).toBeVisible();
 await expect(fw(page)).toHaveAttribute('data-paused','key');
 // Esc in the Journal closes the Journal only; the PAUSED box stays.
 await page.locator('.pk-hitspot.pk-journal').click();
 await expect(page.locator('.pk-pedaldex')).toBeVisible();
 await page.keyboard.press('Escape');
 await expect(page.locator('.pk-pedaldex')).toHaveCount(0);
 await expect(pause).toBeVisible();
 await page.keyboard.press('Escape');
 await expect(pause).toBeHidden();
});

test('Prompts are one or two big words with no status box, and count down to the next encounter in riding time',async({page})=>{
 // Block the game's own HUD from page start (a late blocker loses to the app's listener).
 await page.addInitScript(()=>window.addEventListener('spindlkin:fullwidth-hud',e=>{if(!e.detail?.__test)e.stopImmediatePropagation();},true));
 await page.goto('/?pedalkinPreview=explore&exploreBand=profile-prompts');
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
 // The prompt box shares the middle row with the route profile since the
 // owner chose that band (Dec 17): 50 u, shrinking only to fit its box.
 expect(sizes.font).toBeGreaterThanOrEqual(40);
 expect(sizes.inside).toBe(true);
});

test('Classic band (?exploreBand=classic): Map title bar (owner chose option B): big dark type on a tinted bar, readable from 6 feet',async({page})=>{
 await page.goto('/?pedalkinPreview=explore&exploreBand=classic');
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
 expect(Math.round(h)).toBe(210);
});

test('Coasting downhill (no pedaling, still moving) does not open the PAUSED box; stopping does',async({page})=>{
 await page.addInitScript(()=>window.addEventListener('spindlkin:fullwidth-hud',e=>{if(!e.detail?.__test)e.stopImmediatePropagation();},true));
 await page.goto('/?pedalkinPreview=explore&pauseAfterSeconds=1');
 await expect(fw(page)).toBeVisible({timeout:20000});
 await page.evaluate(route=>{
  window.__d=10200;window.__v=22;
  setInterval(()=>{window.__d+=window.__v*0.447*0.1;window.dispatchEvent(new CustomEvent('spindlkin:fullwidth-hud',{detail:{__test:true,
   scene:'explore',biome:'forest',message:'',status:'',statusState:'real',metric:'power',buddy:null,friendship:'',xpRatio:0,
   encounterInSeconds:null,virtualShifting:false,gear:null,
   frame:{...route,distanceMeters:window.__d,elapsedSeconds:600,gradePercent:-5,biomeId:'forest',speedMph:window.__v,running:true,powerWatts:0,cadenceRpm:0}}}));},100);
 },ROUTE);
 await page.waitForTimeout(2500);
 await expect(page.locator('.pk-fw-pause')).toBeHidden();
 await page.evaluate(()=>{window.__v=0;});
 await expect(page.locator('.pk-fw-pause')).toBeVisible({timeout:5000});
 // Rolling again closes a box the stop opened.
 await page.evaluate(()=>{window.__v=15;});
 await expect(page.locator('.pk-fw-pause')).toBeHidden({timeout:5000});
});

test('Biome change: the frame colour fades in step with the pixel dissolve, never jumps (forest to desert)',async({page})=>{
 await page.addInitScript(()=>window.addEventListener('spindlkin:fullwidth-hud',e=>{if(!e.detail?.__test)e.stopImmediatePropagation();},true));
 await page.goto('/?pedalkinPreview=explore');
 await expect(fw(page)).toBeVisible({timeout:20000});
 const route={...ROUTE,biomeTimeline:{version:1,mode:'journey',startBiome:'forest',stops:[{startMeters:0,biome:'forest'},{startMeters:3000,biome:'desert'}]}};
 await page.evaluate(route=>{window.__d=1700;
  setInterval(()=>{const b=window.__d<3000?'forest':'desert';window.dispatchEvent(new CustomEvent('spindlkin:fullwidth-hud',{detail:{__test:true,
   scene:'explore',biome:b,message:'',status:'',statusState:'real',metric:'power',buddy:null,friendship:'',xpRatio:0,
   encounterInSeconds:null,virtualShifting:false,gear:null,
   frame:{...route,distanceMeters:window.__d,elapsedSeconds:600,gradePercent:0,biomeId:b,speedMph:0,running:false}}}));},60);
 },route);
 const tint=()=>page.evaluate(()=>document.getElementById('pk-fullwidth').dataset.frameTint||'');
 await expect.poll(tint,{timeout:10000}).toBe('#102f36');
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 const seen=[];
 // A change takes a mile and a half (owner, Dec 31).
 for(let d=1700;d<=4300;d+=45){
  await page.evaluate(x=>{window.__d=x;},d);
  await page.waitForTimeout(140);
  seen.push(await tint());
 }
 expect(seen.at(-1)).toBe('#dd8f34');
 const distinct=[...new Set(seen)];
 expect(distinct.length).toBeGreaterThan(10);                 // a gradual fade, not a switch
 let worst=0;for(let i=1;i<seen.length;i++){const a=rgb(seen[i-1]),b=rgb(seen[i]);worst=Math.max(worst,...a.map((v,k)=>Math.abs(v-b[k])));}
 expect(worst).toBeLessThan(40);                              // 45 m steps: no single-frame jump
 // The page behind the screen (16:10 bars) uses the same colour.
 expect(await fw(page).evaluate(el=>getComputedStyle(el).backgroundColor)).toBe('rgb(221, 143, 52)');
});

/** Feed a mid-ride snapshot: gear 17 of 24 with virtual shifting, live power.
 * The game's own snapshots are blocked from page start (call before goto),
 * since a blocker added after load can lose the race to the app's listener. */
async function blockGameHud(page){
 await page.addInitScript(()=>window.addEventListener('spindlkin:fullwidth-hud',e=>{if(!e.detail?.__test)e.stopImmediatePropagation();},true));
}
async function driveMidRide(page){
 await page.evaluate(route=>{
  window.__fwTimer=setInterval(()=>window.dispatchEvent(new CustomEvent('spindlkin:fullwidth-hud',{detail:{__test:true,
   scene:'explore',biome:'forest',message:'',status:'',statusState:'real',metric:'power',buddy:null,friendship:'',xpRatio:0,
   encounterInSeconds:200,virtualShifting:true,gear:17,
   frame:{...route,distanceMeters:8400,elapsedSeconds:36127,gradePercent:0,biomeId:'forest',speedMph:17.4,running:true,
    powerWatts:1245,heartRateBpm:152,cadenceRpm:88}}})),80);
 },ROUTE);
}

// Dec 17 playtest: "17 / 24" ran past the GEAR tile. Readout fonts are ~10%
// smaller, and any value that still would not fit shrinks to fit its tile.
for(const size of [{width:1440,height:900},{width:1280,height:720},{width:1024,height:768}]){
 test('Readout values stay inside their tiles at '+size.width+'x'+size.height,async({page})=>{
  await page.setViewportSize(size);
  await blockGameHud(page);
  await page.goto('/?pedalkinPreview=explore');
  await expect(fw(page)).toBeVisible({timeout:20000});
  await driveMidRide(page);
  await expect(page.locator('[data-fw-tile="gear"] .v')).toHaveText('17 / 24');
  await expect(page.locator('[data-fw-tile="time"] .v')).toHaveText('10:02:07');
  const spill=await page.evaluate(()=>[...document.querySelectorAll('.pk-fw-explore-band .pk-fw-tile')].filter(t=>t.offsetParent).map(t=>{
   const box=t.getBoundingClientRect(),pad=parseFloat(getComputedStyle(t).paddingRight)+parseFloat(getComputedStyle(t).borderRightWidth);
   const v=t.querySelector('.v'),range=document.createRange();range.selectNodeContents(v);
   return {tile:t.dataset.fwTile,over:range.getBoundingClientRect().right-(box.right-pad)};}));
  for(const s of spill)expect(s.over,s.tile+' value fits').toBeLessThanOrEqual(1);
 });
}

// Dec 17: the owner chose the route profile beside the prompt in the middle
// box, with the menu where the map was and the Buddy box and grade box swapped.
// Kept behind ?exploreBand=profile-prompts since Dec 20; ?exploreBand=profile drops the prompt, and
// ?exploreBand=classic shows the Nov 25 band.
for(const [option,query] of [['profile-prompts','&exploreBand=profile-prompts'],['profile','&exploreBand=profile']]){
 test('Explore band option '+option+': Buddy and menu in the right column; prompt, grade box and route profile in the lower row',async({page})=>{
  await blockGameHud(page);
  await page.goto('/?pedalkinPreview=explore'+query);
  await expect(fw(page)).toBeVisible({timeout:20000});
  await expect(fw(page)).toHaveAttribute('data-explore-band',option);
  await driveMidRide(page);
  const menu=page.locator('.pk-fw-side .pk-fw-menu');
  await expect(menu).toBeVisible();
  for(const k of ['journal','buddy','stats','save'])await expect(menu.locator('[data-fw-menu="'+k+'"]')).toBeVisible();
  await expect(page.locator('.pk-fw-pause .pk-fw-menu')).toHaveCount(0);
  await expect(page.locator('.pk-fw-side>.pk-fw-bud')).toBeVisible();
  await expect(page.locator('.pk-fw-msgbar>.pk-fw-grade')).toBeVisible();
  const map=page.locator('.pk-fw-msgbar .pk-fw-mini');
  await expect(map).toBeVisible();
  await expect(page.locator('.pk-fw-msg')).toBeVisible({visible:option==='profile-prompts'});
  const box=await page.evaluate(()=>{const r=s=>document.querySelector(s).getBoundingClientRect();
   const m=r('.pk-fw-mini'),bar=r('.pk-fw-msgbar'),g=r('.pk-fw-grade'),bud=r('.pk-fw-bud'),me=r('.pk-fw-side .pk-fw-menu'),band=r('.pk-fw-explore-band'),tile=r('.pk-fw-tile');
   const c=document.querySelector('.pk-fw-mini'),gb=document.querySelector('.pk-fw-grade');
   return {aspect:c.width/c.height,canvasMatchesBox:Math.abs(c.width/c.height-m.width/m.height)<.05,
    mapInBar:m.top>=bar.top-1&&m.bottom<=bar.bottom+1,
    // Prompt first, then grade | ascent, then the route strip (owner, Dec 17).
    gradeFirstInBar:(document.querySelector('.pk-fw-msg').offsetParent?Math.abs(r('.pk-fw-msg').left-bar.left)<2&&r('.pk-fw-msg').right<g.left:Math.abs(g.left-bar.left)<2)&&g.right<m.left,
    budOverMenu:bud.bottom<=me.top&&Math.abs(bud.top-tile.top)<2,menuInBand:me.bottom<=band.bottom+1,
    gradeFits:gb.scrollWidth<=gb.clientWidth+1,
    rowsU:[tile.height,bar.height].map(v=>Math.round(v/(r('.pk-fw-screen').width/1920)))};});
  // Readout row ~15% shorter (owner, Dec 17) so the lower row gets the room.
  expect(box.rowsU[0]).toBeGreaterThanOrEqual(160);
  expect(box.rowsU[0]).toBeLessThanOrEqual(170);
  expect(box.rowsU[1]).toBe(137);
  expect(box.canvasMatchesBox,'map canvas is drawn at the box shape, not stretched').toBe(true);
  expect(box.aspect).toBeGreaterThan(2.5);
  expect(box.mapInBar).toBe(true);
  expect(box.gradeFirstInBar,'lower row reads prompt, grade, route').toBe(true);
  expect(box.budOverMenu,'Buddy box heads the right column, over the menu').toBe(true);
  expect(box.menuInBand).toBe(true);
  expect(box.gradeFits).toBe(true);
  // The strip still zooms into the Cat 4 climb and says so.
  await expect(map).toHaveAttribute('data-zoom',/climb/);
 });
}

test('Dec 20: the road switches to first person and back, and the choice survives a reload',async({page})=>{
 test.setTimeout(60000);
 await page.goto('/?pedalkinPreview=explore');
 await expect(fw(page)).toBeVisible({timeout:20000});
 await driveSyntheticRoute(page);
 await setDistance(page,8400);
 const button=page.locator('[data-fw-view]'),fpv=page.locator('.pk-fw-fpv'),side=page.locator('.pk-fw-road');
 // The side view stays the default.
 await expect(side).toBeVisible();await expect(fpv).toBeHidden();
 const saves=()=>page.evaluate(()=>JSON.stringify(Object.entries(localStorage).filter(([k])=>k!=='spindlkin-road-view-v1').sort()));
 const before=await saves();
 // A real click: nothing invisible may sit over the button. Moving the mouse brings it up (Dec 31).
 await page.mouse.move(300,300);
 await button.click();
 await expect(fpv).toBeVisible();await expect(side).toBeHidden();await expect(page.locator('.pk-fw-sprites')).toBeHidden();
 await expect.poll(()=>data(page,'roadFpv'),{timeout:15000}).toBe('live');
 // Every road pixel is painted: no holes showing the page behind it.
 await expect.poll(()=>fpv.evaluate(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let holes=0;for(let i=3;i<d.length;i+=4)if(d[i]<255)holes++;return holes;})).toBe(0);
 expect(await fpv.evaluate(c=>[c.width,c.height])).toEqual([480,270]);
 expect(await saves(),'player saves are untouched').toBe(before);
 await page.reload();
 await expect(fw(page)).toBeVisible({timeout:20000});
 await expect(page.locator('.pk-fw-fpv')).toBeVisible();
 await page.mouse.move(320,320);
 await page.locator('[data-fw-view]').click();
 await expect(page.locator('.pk-fw-road')).toBeVisible();await expect(page.locator('.pk-fw-fpv')).toBeHidden();
});

for(const [band,query] of [['route','&exploreBand=route'],['trail','&exploreBand=trail']])
test('Dec 20 '+band+' band: no prompt or grade box, the route profile fills the lower row, and the side view shows the gradient on it',async({page})=>{
 await blockGameHud(page);
 await page.goto('/?pedalkinPreview=explore'+query);
 await expect(fw(page)).toBeVisible({timeout:20000});
 await expect(fw(page)).toHaveAttribute('data-explore-band',band);
 await driveMidRide(page);
 await expect(page.locator('.pk-fw-msg')).toBeHidden();
 await expect(page.locator('.pk-fw-grade')).toBeHidden();
 const map=page.locator('.pk-fw-msgbar .pk-fw-mini');
 await expect(map).toBeVisible();
 const box=await page.evaluate(()=>{const r=s=>document.querySelector(s).getBoundingClientRect(),m=r('.pk-fw-mini'),bar=r('.pk-fw-msgbar'),tile=r('.pk-fw-tile'),c=document.querySelector('.pk-fw-mini');
  return {left:Math.abs(m.left-bar.left),right:Math.abs(m.right-bar.right),tile:Math.abs(m.left-tile.left),stretch:Math.abs(c.width/c.height-m.width/m.height)};});
 // Trail band (Dec 24): the map sits inside a wooden frame, so it starts at the frame's inside edge.
 const edge=band==='trail'?40:2;
 expect(box.left).toBeLessThan(edge);expect(box.right).toBeLessThan(edge);if(band!=='trail')expect(box.tile).toBeLessThan(10);
 expect(box.stretch,'map canvas is drawn at the box shape, not stretched').toBeLessThan(.1);
 await expect(map).toHaveAttribute('data-grade',/^[+-]\d+\.\d%$/);
 // First person shows it here too: there is no bike computer (owner, Dec 26).
 await page.locator('[data-fw-view]').click();
 await expect(page.locator('.pk-fw-fpv')).toBeVisible();
 await expect(map).toHaveAttribute('data-grade',/^[+-]\d+\.\d%$/);
 await page.locator('[data-fw-view]').click();
 await expect(map).toHaveAttribute('data-grade',/%$/);
});

test('Dec 20: however steep, the side-view road never passes the top of the screen, and steeper still looks steeper',async({page})=>{
 test.setTimeout(90000);
 await blockGameHud(page);
 await page.goto('/?pedalkinPreview=explore&roadView=side');
 await expect(fw(page)).toBeVisible({timeout:20000});
 await page.evaluate(()=>{
  window.__grade=0;
  setInterval(()=>{const samples=Array.from({length:401},(_,i)=>3000+i*50*window.__grade/100);
   window.dispatchEvent(new CustomEvent('spindlkin:fullwidth-hud',{detail:{__test:true,scene:'explore',biome:'forest',message:'',status:'',statusState:'real',
    metric:'power',buddy:null,friendship:'',xpRatio:0,encounterInSeconds:200,virtualShifting:false,gear:null,
    frame:{samples,totalMeters:20000,distanceMeters:5000,elapsedSeconds:60,gradePercent:window.__grade,biomeId:'forest',speedMph:10,running:true}}}));},60);
  window.__top=Infinity;
  setInterval(()=>{const v=document.getElementById('pk-fullwidth').dataset.roadTop;if(v!==undefined&&v!=='')window.__top=Math.min(window.__top,Number(v));},20);
 });
 const tops=[];
 for(const grade of [2,5,9,14,25]){
  await page.evaluate(g=>{window.__grade=g;},grade);
  await page.waitForTimeout(4000);
  tops.push(Number(await data(page,'roadTop')));
 }
 for(let i=1;i<tops.length;i++)expect(tops[i],'steeper climb reaches higher: '+tops).toBeLessThan(tops[i-1]);
 await page.evaluate(()=>{window.__grade=-25;});
 await page.waitForTimeout(3000);
 expect(await page.evaluate(()=>window.__top),'highest road row at any moment').toBeGreaterThanOrEqual(0);
});

test('Dec 20: the route and devices page has a way back to the Spokebound home screen',async({page})=>{
 await page.goto('/');
 const home=page.locator('#spindlkin-home');
 await expect(home).toBeVisible({timeout:20000});
 await expect(home).toHaveAttribute('href','https://ridebreakaway.com/');
 // Not over the ride.
 await page.evaluate(()=>document.getElementById('goToRide').click());
 await expect(home).toBeHidden();
});

test('Dec 20: HOME refuses to leave a ride that is not saved yet',async({page})=>{
 await page.goto('/');
 await page.evaluate(async()=>{
  const {saveLiveCheckpoint}=await import('/src/pedalkin-live-checkpoint.ts');
  const t=Date.now()-60000,points=Array.from({length:30},(_,i)=>({t:t+i*1000,distance:i*5,cadence:80,power:150}));
  await saveLiveCheckpoint({version:1,savedAt:Date.now(),elapsed:30,distance:145,
   route:{terrain:'rolling',seed:1,totalMeters:10000,samples:Array.from({length:101},()=>100)},endless:false,points});
 });
 await page.reload();
 await page.getByRole('button',{name:'RESUME',exact:true}).click({timeout:20000});
 const before=page.url();
 await page.locator('#spindlkin-home').click();
 await expect(page.locator('#standalone-banner')).toContainText('Save your ride before going home');
 expect(page.url()).toBe(before);
});

// Dec 24: the owner's "trail" band is the default. Only the layout changes:
// POWER and HR are big tiles with a bar, CADENCE | GEAR and TIME | DISTANCE
// stack beside them, the route profile sits under them, Buddy heads a 2x2
// menu whose four buttons are the same size, the title pill names the biome
// and the camera switch is at the top right.
test('Dec 24 trail band (owner approved C3): wooden boxes, TIME | RPM | GEAR, POWER and HEART RATE centred, Buddy, 2x2 menu',async({page})=>{
 await page.setViewportSize({width:1344,height:756});
 await blockGameHud(page);
 await page.goto('/?pedalkinPreview=explore&exploreBand=trail');
 await expect(fw(page)).toBeVisible({timeout:20000});
 await expect(fw(page)).toHaveAttribute('data-explore-band','trail');
 await driveMidRide(page);
 await expect(page.locator('.pk-fw-logo')).toHaveText('PINE FOREST');
 await expect(page.locator('[data-fw-view]')).toHaveText('CAMERA: 3RD');
 await expect(page.locator('.pk-fw-lvbox')).toBeVisible();
 await expect(page.locator('.pk-fw-coins .rb-coin')).toBeVisible();
 await expect(page.locator('.rb-level-ring')).toBeHidden();
 const m=await page.evaluate(()=>{const r=e=>{const b=(typeof e==='string'?document.querySelector(e):e).getBoundingClientRect();return {l:b.left,t:b.top,r:b.right,b:b.bottom,w:b.width,h:b.height,c:(b.left+b.right)/2};};
  const t=k=>r('[data-fw-slot="'+k+'"]');
  return {power:t(0),heart:t(1),rpm:t(2),gear:t(3),time:t(4),dist:document.querySelector('[data-fw-slot="5"]').offsetParent,frame:r('.pk-fw-statframe'),
   bud:r('.pk-fw-side>.pk-fw-bud'),menu:r('.pk-fw-side .pk-fw-menu'),slots:[...document.querySelectorAll('.pk-fw-side .pk-fw-slot')].map(r),
   map:r('.pk-fw-msgbar'),screen:r('.pk-fw-screen'),view:r('[data-fw-view]'),cog:r('.pk-fw-cog'),
   units:[...document.querySelectorAll('.pk-fw-tile .v em')].map(e=>getComputedStyle(e).display),
   wood:['[data-fw-slot="0"]','.pk-fw-bud','.pk-fw-side .pk-fw-menu','.pk-fw-msgbar','.pk-fw-logo','[data-fw-view]'].every(s=>document.querySelector(s).classList.contains('pk-fw-wood'))};});
 // POWER and HEART RATE are centred on the screen as a pair.
 expect(Math.abs((m.power.l+m.heart.r)/2-m.screen.c)).toBeLessThan(4);
 // TIME, RPM and GEAR share the one framed box at the left; DISTANCE is on the trail map instead.
 for(const k of [m.time,m.rpm,m.gear]){expect(k.l).toBeGreaterThanOrEqual(m.frame.l-1);expect(k.r).toBeLessThanOrEqual(m.frame.r+1);}
 expect(m.time.r).toBeLessThanOrEqual(m.rpm.l+1);expect(m.rpm.r).toBeLessThanOrEqual(m.gear.l+1);
 expect(m.dist).toBeNull();
 expect(m.frame.r).toBeLessThan(m.power.l);expect(m.heart.r).toBeLessThan(m.bud.l);expect(m.bud.r).toBeLessThan(m.menu.l);
 expect(m.units.every(d=>d==='none'),'numbers only, no units').toBe(true);
 expect(m.wood).toBe(true);
 // Four menu words in the one box, two by two; the map runs under the whole row.
 expect(m.slots).toHaveLength(4);
 for(const b of m.slots){expect(b.l).toBeGreaterThanOrEqual(m.menu.l-1);expect(b.r).toBeLessThanOrEqual(m.menu.r+1);}
 expect(m.map.t).toBeGreaterThan(m.power.b-1);expect(Math.abs(m.map.l-m.frame.l)).toBeLessThan(2);expect(Math.abs(m.map.r-m.menu.r)).toBeLessThan(2);
 for(const b of [m.power,m.heart,m.bud,m.menu,m.map])expect(b.b).toBeLessThanOrEqual(m.screen.b+1);
 // Camera switch and settings cog at the top right.
 expect(m.cog.l).toBeGreaterThan(m.view.r-1);expect(m.cog.r).toBeGreaterThan(m.screen.r-60);
 await page.locator('[data-fw-view]').click();
 await expect(page.locator('[data-fw-view]')).toHaveText('CAMERA: 1ST');
 // MENU opens the PAUSED box, which holds SAVE & CLOSE.
 await page.locator('.pk-fw-more').click();
 await expect(page.locator('.pk-fw-pause')).toBeVisible();
 await expect(page.locator('.pk-fw-pause [data-fw-menu="save"]')).toBeVisible();
});
