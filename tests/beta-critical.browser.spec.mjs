import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';

// These tests exercise the current author-SVG UI and the real recorder with
// *mock* FTMS input. They are not a replacement for physical trainer QA.
async function fakeTrainer(page){
 await page.addInitScript(()=>{
  const characteristic=kind=>({
   callbacks:[],properties:{write:true},
   addEventListener(event,fn){if(event==='characteristicvaluechanged')this.callbacks.push(fn);},
   async startNotifications(){return this;},
   emit(data){
    const value=new DataView(new Uint8Array(data).buffer);
    this.callbacks.forEach(fn=>fn({target:{value}}));
   },
   async writeValueWithResponse(data){
    if(kind==='cp')queueMicrotask(()=>this.emit([0x80,data[0],1]));
   }
  });
  const cp=characteristic('cp'),bike=characteristic('bike');
  const device={id:'beta-ftms',name:'Beta mock trainer',addEventListener(){},
   gatt:{connected:false,async connect(){
    this.connected=true;
    return {async getPrimaryService(){return {
     async getCharacteristic(id){return id===0x2ad9?cp:bike;}
    };}};
   },disconnect(){this.connected=false;}}
  };
  Object.defineProperty(navigator,'bluetooth',{configurable:true,value:{async requestDevice(){return device;}}});
  window.__betaBike=()=>bike.emit([0x44,0,0xc8,0x05,0xa0,0,0xb4,0]);
 });
}
async function startRide(page){
 await page.goto('/');
 await page.getByRole('button',{name:'Pair trainer',exact:true}).click();
 await expect(page.locator('[data-combined-state="trainer"]')).toHaveText('CONNECTED');
 await page.evaluate(()=>{
  window.__betaBike();
  window.__betaTimer=setInterval(window.__betaBike,300);
  document.getElementById('stepRide').click();
  document.getElementById('start').click();
 });
 await expect.poll(()=>page.locator('#distance').textContent()).not.toBe('0.00');
 await expect.poll(()=>page.evaluate(()=>document.getElementById('rideFinishNow')?.hidden)).toBe(false);
}
async function readIdb(page,name,store,key){
 return page.evaluate(({name,store,key})=>new Promise((resolve,reject)=>{
  const req=indexedDB.open(name,1);
  req.onsuccess=()=>{
   const db=req.result;
   const get=db.transaction(store,'readonly').objectStore(store).get(key);
   get.onsuccess=()=>{const data=get.result;db.close();resolve(data||null);};
   get.onerror=()=>{db.close();reject(get.error);};
  };
  req.onerror=()=>reject(req.error);
 }),{name,store,key});
}
test('HR-only pairing cannot claim a real cycling movement sensor',async({page})=>{
 await page.goto('/');
 const setup=page.locator('.pk-combined');
 await expect(setup).toBeVisible();
 await page.evaluate(()=>{
  const tile=document.getElementById('connectHr').closest('.setup-device-tile');
  tile.dataset.connectionState='connected';
  tile.querySelector('.setup-connection-indicator').textContent='Heart-rate connected';
 });
 await expect(setup.locator('[data-combined-ready]')).toHaveText('HEART RATE ONLY');
 await expect(setup.locator('[data-combined-message]')).toContainText('PAIR A TRAINER OR SPEED/CADENCE SENSOR');
 await setup.locator('[data-combined-action="start"]').click();
 await expect(page.locator('body')).toHaveAttribute('data-breakaway-screen','route');
 await expect(setup.locator('[data-combined-notice]')).toContainText('Connect at least one valid activity sensor');
});
test('real-session finish waits for durable local history before clearing checkpoint',async({page})=>{
 await fakeTrainer(page);
 await startRide(page);
 const gotFile=page.waitForEvent('download',{timeout:20000});
 await page.evaluate(()=>document.querySelector('.pk-hitspot.pk-save')?.click());
 await page.locator('.pk-save-confirm').click();
 const file=await gotFile;
 expect(file.suggestedFilename()).toMatch(/\.tcx$/);
 const xml=await readFile(await file.path(),'utf8');
 const altitudes=[...xml.matchAll(/<AltitudeMeters>(-?[0-9.]+)<\/AltitudeMeters>/g)]
  .map(match=>Number(match[1]));
 expect(altitudes.length).toBeGreaterThan(0);
 expect(altitudes.every(Number.isFinite)).toBe(true);
 expect(xml).toContain('<DistanceMeters>');
 expect(xml).toContain('<Trackpoint>');
 await expect(page.locator('.pk-finish-overlay')).toBeVisible();
 // The finished ride is handed to Coach (Ride Breakaway) through the shared outbox, with the same TCX.
 const sent=await page.evaluate(async()=>(await globalThis.RideOutbox.list()).map(r=>({mode:r.mode,tcx:r.tcx})));
 expect(sent.length).toBe(1);expect(sent[0].mode).toBe('spindlkin');expect(sent[0].tcx).toBe(xml);
 const archive=await page.evaluate(()=>new Promise((resolve,reject)=>{
  const req=indexedDB.open('pedalkin-activity-history-v1');
  req.onsuccess=()=>{
   const db=req.result;
   const get=db.transaction('rides','readonly').objectStore('rides').getAll();
   get.onsuccess=()=>{db.close();resolve(get.result);};
   get.onerror=()=>reject(get.error);
  };
  req.onerror=()=>reject(req.error);
 }));
 expect(archive.length).toBe(1);
 expect(archive[0].points.length).toBeGreaterThan(0);
 const checkpoint=await readIdb(page,'pedalkin-live-recorder-v1','checkpoint','latest');
 expect(checkpoint).toBeNull();
});
test('failed archive retains full emergency checkpoint and allows retry/reload',async({page})=>{
 await fakeTrainer(page);
 await startRide(page);
 await page.evaluate(()=>{
  const original=IDBDatabase.prototype.transaction;
  IDBDatabase.prototype.transaction=function(store,...rest){
   if(store==='rides')throw Error('Intentionally blocked ride history write');
   return original.call(this,store,...rest);
  };
 });
 await page.evaluate(()=>document.querySelector('.pk-hitspot.pk-save')?.click());
 await page.locator('.pk-save-confirm').click();
 await expect(page.locator('.pk-popup-title')).toContainText('SAVE FAILED',{timeout:20000});
 const checkpoint=await readIdb(page,'pedalkin-live-recorder-v1','checkpoint','latest');
 expect(checkpoint?.points?.length).toBeGreaterThan(0);
 await page.reload();
 await expect(page.getByRole('dialog',{name:/Recover previous Pedalkin ride/i})).toBeVisible();
});
