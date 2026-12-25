import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium,expect} from '@playwright/test';

// Run against either a standalone root, a routing preview, or the live subpath.
const base=new URL(process.env.SPINDLKIN_BASE_URL||'http://127.0.0.1:5181/spindlkin/');
assert.ok(base.pathname.endsWith('/'),'Use the canonical URL with a trailing slash');
const browser=await chromium.launch({headless:true,
 ...(process.env.SPINDLKIN_PROXY_URL?{proxy:{server:process.env.SPINDLKIN_PROXY_URL}}:{})});
const context=await browser.newContext({viewport:{width:1920,height:1080},acceptDownloads:true,
 ignoreHTTPSErrors:process.env.SPINDLKIN_IGNORE_HTTPS_ERRORS==='1'});
const page=await context.newPage();
const errors=[];
page.on('pageerror',error=>errors.push(error.message));
const assetUrl=path=>new URL('pedalkin/'+path,base).pathname;
const go=query=>page.goto(new URL(query,base).href);
const svgReady=()=>expect.poll(()=>page.evaluate(()=>
 document.querySelector('object.pk-exact-artboard')?.contentDocument?.querySelectorAll('[data-pk-metric-slot]').length||0
),{timeout:20000}).toBe(6);

try{
 await go('');
 await expect(page.locator('.pk-combined')).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>document.querySelector('object.pk-combined-art')?.contentDocument?.documentElement.localName)).toBe('svg');
 await page.reload();
 await expect(page.locator('.pk-combined')).toBeVisible();
 console.log('PASS setup and refresh: '+base.href);

 await go('?pedalkinPreview=explore');
 await svgReady();
 const forest=await page.evaluate(()=>document.querySelector('object.pk-exact-artboard').contentDocument.querySelector('image').getAttribute('href'));
 assert.equal(forest,assetUrl('forest-from-illustrator.png'));
 assert.equal((await page.request.get(new URL(forest,base).href)).status(),200);
 // Reordering in the nested SVG must still save to the app origin.
 await page.evaluate(()=>{
  const grip=document.querySelector('object.pk-exact-artboard').contentDocument.querySelector('[data-pk-metric-slot="0"]');
  grip.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}));
 });
 const order=await page.evaluate(()=>localStorage.getItem('spindlkin-left-readout-order-v1'));
 assert.equal(JSON.parse(order)[0],'heartrate');
 await page.reload();await svgReady();
 assert.equal(await page.evaluate(()=>localStorage.getItem('spindlkin-left-readout-order-v1')),order);
 console.log('PASS Explore forest and saved readout preferences');

 await go('?pedalkinPreview=encounter&spokemonSpecies=dear');
 await svgReady();
 await expect.poll(()=>page.evaluate(()=>document.querySelector('object.pk-exact-artboard').contentDocument.querySelector('#pk-working-creature image')?.getAttribute('href'))).toBe(assetUrl('creatures/dear.png'));
 assert.equal((await page.request.get(new URL(assetUrl('creatures/dear.png'),base).href)).status(),200);
 await expect.poll(()=>page.evaluate(()=>document.querySelector('object.pk-exact-artboard').contentDocument.querySelector('[data-pk-metric-slot="0"]').getAttribute('data-pk-metric'))).toBe('heartrate');
 console.log('PASS Encounter, approved creature sprite, and shared preferences');
 if(process.env.SPINDLKIN_SCREENSHOT)await page.screenshot({path:process.env.SPINDLKIN_SCREENSHOT});

 // Isolated mocked GATT device: verifies chooser wiring, telemetry and export;
 // it never claims a physical trainer has been tested.
 await page.addInitScript(()=>{
  window.__writes=[];
  const handlers=kind=>({callbacks:[],properties:{write:true},
   addEventListener(event,cb){if(event==='characteristicvaluechanged')this.callbacks.push(cb);},
   async startNotifications(){return this;},
   emit(bytes){const value=new DataView(new Uint8Array(bytes).buffer);this.callbacks.forEach(cb=>cb({target:{value}}));},
   async writeValueWithResponse(bytes){const data=Array.from(bytes);window.__writes.push(data);if(kind==='cp')queueMicrotask(()=>this.emit([0x80,data[0],1]));}
  });
  const cp=handlers('cp'),bike=handlers('bike');
  const device={id:'verification-trainer',name:'Verification FTMS',addEventListener(){},gatt:{connected:false,
   async connect(){this.connected=true;return {async getPrimaryService(){return {async getCharacteristic(id){return id===0x2ad9?cp:bike;}};}};},disconnect(){this.connected=false;}}};
  Object.defineProperty(navigator,'bluetooth',{configurable:true,value:{async requestDevice(){return device;}}});
  window.__emitBike=()=>bike.emit([0x44,0,0xC8,0x05,0xA0,0,0xB4,0]);
 });
 await go('');
 await page.getByRole('button',{name:'Pair trainer',exact:true}).click();
 await expect(page.locator('[data-combined-state="trainer"]')).toHaveText('CONNECTED');
 await page.evaluate(()=>{
  window.__emitBike();window.__telemetryTimer=setInterval(window.__emitBike,500);
  document.getElementById('stepRide').click();document.getElementById('start').click();
 });
 await expect.poll(()=>page.evaluate(()=>window.__writes.some(p=>p[0]===0x11)),{timeout:10000}).toBe(true);
 await expect.poll(()=>page.locator('#distance').textContent(),{timeout:10000}).not.toBe('0.00');
 const downloading=page.waitForEvent('download');
 await page.evaluate(()=>document.getElementById('rideFinishNow').click());
 const file=await downloading;
 assert.match(file.suggestedFilename(),/\.tcx$/);
 const xml=await readFile(await file.path(),'utf8');
 assert.match(xml,/<Trackpoint>/);assert.match(xml,/<Watts>180<\/Watts>/);
 const parsed=await page.evaluate(xml=>!new DOMParser().parseFromString(xml,'application/xml').querySelector('parsererror'),xml);
 assert.equal(parsed,true);
 await expect(page.locator('.pk-finish-overlay')).toBeVisible();
 assert.equal(JSON.parse(await page.evaluate(()=>localStorage.getItem('spokemon-rides-v1'))).length,1);
 assert.deepEqual(errors,[]);
 console.log('PASS mocked trainer pairing, SIM control, recording, finish screen and valid TCX export');
}finally{await context.close();await browser.close();}
