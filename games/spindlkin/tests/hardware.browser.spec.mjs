import {test,expect} from '@playwright/test';

test('fake FTMS device grants control, SIM changes resistance, and Click V1 only shifts on press edges',async({page})=>{
 await page.addInitScript(()=>{
  const handlers=(kind)=>({kind,callbacks:[],addEventListener(event,callback){if(event==='characteristicvaluechanged')this.callbacks.push(callback);},
   async startNotifications(){return this;},
   emit(bytes){const value=new DataView(new Uint8Array(bytes).buffer);this.callbacks.forEach(fn=>fn({target:{value}}));},
   properties:{writeWithoutResponse:true,write:true},
   async writeValueWithResponse(bytes){
    const data=Array.from(bytes);window.__bleWrites.push({kind,data});
    if(kind==='ftms-cp')queueMicrotask(()=>this.emit([0x80,data[0],0x01]));
   },
   async writeValueWithoutResponse(bytes){window.__bleWrites.push({kind,data:Array.from(bytes)});}
  });
  window.__bleWrites=[];
  const cp=handlers('ftms-cp'),bike=handlers('bike'),notify=handlers('click-notify'),write=handlers('click-write');
  const makeDevice=(id,service)=>({
   id,name:id,handlers:[],
   addEventListener(event,callback){if(event==='gattserverdisconnected')this.handlers.push(callback);},
   gatt:{
    connected:false,
    async connect(){
     this.connected=true;
     return {
      async getPrimaryService(){
       return {
        async getCharacteristic(uuid){
         if(service==='ftms')return uuid===0x2ad9?cp:bike;
         return String(uuid).startsWith('00000002')?notify:write;
        }
       };
      }
     };
    },
    disconnect(){this.connected=false;}
   }
  });
  const trainer=makeDevice('trainer','ftms'),click=makeDevice('Zwift Click','click');
  window.__mockTrainer={emitBike:()=>bike.emit([0x44,0,0xC8,0x05,0xA0,0,0xB4,0])};
  window.__mockClick={emit:bytes=>notify.emit(bytes)};
  Object.defineProperty(navigator,'bluetooth',{configurable:true,value:{
    async requestDevice(opts){return opts.filters?.some(f=>f.namePrefix)?click:trainer;}
  }});
 });
 await page.goto('/');
 await page.evaluate(()=>document.getElementById('stepSetup').click());
 await page.locator('[data-pk-action="trainer"]').click();
 await expect(page.locator('[data-pk-status="trainer"]')).toContainText('FTMS control ready');
 await page.evaluate(()=>window.__mockTrainer.emitBike());
 await page.evaluate(()=>document.getElementById('start').click());
 await expect.poll(()=>page.evaluate(()=>window.__bleWrites.some(p=>p.kind==='ftms-cp'&&p.data[0]===0x11)),{timeout:10000}).toBe(true);
 await page.locator('[data-pk-shifting]').selectOption('virtual');
 await page.locator('[data-pk-action="click"]').click();
 await expect(page.locator('[data-pk-status="click"]')).toContainText('Zwift Click V1');
 await expect(page.locator('[data-pk-gear-value]')).toContainText('06 / 24');
 // + is only a SHIFT after a short-release. That prevents a 3-second
 // hold-to-open-Buddy from accidentally changing virtual trainer gears.
 await page.evaluate(()=>window.__mockClick.emit([0x37,0x08,0,0x10,1]));
 await expect(page.locator('[data-pk-gear-value]')).toContainText('06 / 24');
 await page.evaluate(()=>window.__mockClick.emit([0x37,0x08,0,0x10,1]));
 await expect(page.locator('[data-pk-gear-value]')).toContainText('06 / 24');
 await page.evaluate(()=>window.__mockClick.emit([0x37,0x08,1,0x10,1]));
 await expect(page.locator('[data-pk-gear-value]')).toContainText('07 / 24');
 await page.evaluate(()=>window.__mockClick.emit([0x37,0x08,1,0x10,1]));
 await expect(page.locator('[data-pk-gear-value]')).toContainText('07 / 24');
 await expect.poll(()=>page.evaluate(()=>window.__bleWrites.some(p=>p.kind==='ftms-cp'&&p.data[0]===0x05)),{timeout:10000}).toBe(true);
});
test('portable legacy save import migrates creature XP and refuses invalid files',async({page})=>{
 page.on('dialog',dialog=>dialog.accept());
 await page.goto('/');
 await page.evaluate(()=>document.getElementById('stepRide').click());
 const values={'spokemon-caught-v1':JSON.stringify([{id:'dear',name:'Dear',count:2,xp:540,capturedAt:'2026-11-01'}]),
  'spokemon-buddy-v1':'dear','spokemon-input-choice-v1':'cadence'};
 const payload=JSON.stringify({format:'spokemon-portable-save',version:1,exportedAt:'2026-11-02',data:values});
 const chooser=page.locator('input[aria-label="Import Pedalkin save file"]');
 const reload=page.waitForEvent('load');
 await chooser.setInputFiles({name:'legacy-save.json',mimeType:'application/json',buffer:Buffer.from(payload)});
 await reload; // Imported saves deliberately reload before the collection is rendered.
 await expect.poll(async()=>{try{return await page.evaluate(()=>localStorage.getItem('spokemon-buddy-v1'));}catch{return null;}},{timeout:10000}).toBe('dear');
 await expect.poll(async()=>{try{return await page.evaluate(()=>localStorage.getItem('spokemon-caught-v1'));}catch{return null;}},{timeout:10000}).toContain('"xp":540');
 await chooser.setInputFiles({name:'invalid-save.json',mimeType:'application/json',buffer:Buffer.from('{bad')});
 await expect(page.locator('#standalone-banner')).toContainText('Save import failed');
 expect(await page.evaluate(()=>localStorage.getItem('spokemon-buddy-v1'))).toBe('dear');
});
