import {test,expect} from '@playwright/test';

// Future DLC acceptance test. Preserve the full scripted scenario; do not
// require Corrupted/Purified gameplay in the 160-species base-game release.
// Reactivate alongside the reviewed expansion feature gate.
test.skip(true,'Corrupted/Purified expansion is parked until all 160 base species are illustrated and implemented.');

// End-to-end REAL-recorder wiring with a simulated FTMS source.
// Never claims a physical trainer was tested.
test('Corruption ambush requires riding, opts into purification, preserves one purified creature',async({page})=>{
 test.setTimeout(120000);
 await page.clock.install();
 await page.addInitScript(()=>{
  // Playwright init scripts also run in embedded SVG browsing contexts.
  // Seed the real document ONCE; never reset localStorage when scenes swap.
  if(window.top!==window)return;
  localStorage.setItem('spokemon-caught-v1',JSON.stringify([
   {id:'dear',name:'Dear',capturedAt:'2026-11-06',count:1,xp:300}
  ]));
  localStorage.setItem('pedalkin-corruption-v1',JSON.stringify({
   cumulativeMeters:3218.688,rolledMiles:2,pendingSpeciesId:'dear',totalCorruptions:1
  }));
  const service=kind=>({
   callbacks:[],properties:{write:true},addEventListener(event,cb){
    if(event==='characteristicvaluechanged')this.callbacks.push(cb);
   },
   async startNotifications(){return this;},
   emit(data){const value=new DataView(new Uint8Array(data).buffer);
    this.callbacks.forEach(cb=>cb({target:{value}}));},
   async writeValueWithResponse(bytes){
    if(kind==='cp')queueMicrotask(()=>this.emit([0x80,bytes[0],1]));
   }
  });
  const control=service('cp'),bike=service('bike');
  const device={id:'corruption-qa-trainer',name:'QA FTMS',addEventListener(){},
   gatt:{connected:false,async connect(){this.connected=true;
    return {async getPrimaryService(){return {async getCharacteristic(uuid){
     return uuid===0x2ad9?control:bike;
    }};}};},disconnect(){this.connected=false;}}};
  Object.defineProperty(navigator,'bluetooth',{configurable:true,
   value:{async requestDevice(){return device;}}});
  window.__qaWatts=180;
  window.__emitCorruptionBike=()=>{
   const w=window.__qaWatts;
   bike.emit([0x44,0,0xC8,0x05,0xA0,0,w&255,w>>8]);
  };
 });
 await page.goto('/');
 await page.getByRole('button',{name:'Pair trainer',exact:true}).click();
 await expect(page.locator('[data-combined-state="trainer"]')).toHaveText('CONNECTED');
 await page.evaluate(()=>{
  window.__emitCorruptionBike();
  window.__qaPowerStream=setInterval(window.__emitCorruptionBike,250);
  document.getElementById('stepRide').click();
  document.getElementById('start').click();
 });
 // A restored pending encounter must NOT immediately ambush the rider.
 await expect(page.locator('[data-pk-corruption-action="purify"]')).not.toBeVisible();
 await page.clock.runFor(295000);
 await expect(page.locator('object.pk-exact-artboard')).toHaveAttribute('data',/Explore\.svg$/i);
 await page.clock.runFor(9000);
 await expect(page.locator('object.pk-exact-artboard')).toHaveAttribute('data',/Encounter\.svg$/i);
 const accept=page.locator('[data-pk-corruption-action="purify"]');
 await expect(accept).toBeVisible();
 await expect(page.locator('[data-pk-corruption-status]')).toContainText('CORRUPTED DEAR');
 await accept.click();
 await page.evaluate(()=>window.__qaWatts=350);
 await page.clock.runFor(185000);
 await expect.poll(()=>page.evaluate(()=>{
  const x=JSON.parse(localStorage.getItem('spokemon-caught-v1')||'[]');
  return x.find(item=>item.id==='dear')?.purified;
 }),{timeout:15000}).toBe(true);
 await expect.poll(()=>page.evaluate(()=>{
  const c=JSON.parse(localStorage.getItem('pedalkin-corruption-v1')||'null');
  return c?.pendingSpeciesId;
 })).toBeNull();
 await page.evaluate(()=>document.querySelector('.pk-hitspot.pk-journal')?.click());
 await expect(page.locator('.pk-pedaldex')).toBeVisible();
 await expect.poll(()=>page.locator('.pk-pedaldex-artboard').textContent()).toContain('PURIFIED DEAR');
 const record=await page.evaluate(()=>({summary:localStorage.getItem('spokemon-rides-v1'),
  recorded:document.getElementById('distance')?.textContent}));
 expect(record.summary).toBeNull(); // Ride is still in progress, not auto-finished by purification.
 expect(Number(record.recorded)).toBeGreaterThan(0);
});
