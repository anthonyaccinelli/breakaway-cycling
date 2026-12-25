import {test,expect} from '@playwright/test';

// User-facing release gate: a 15-minute egg must not become an unrelated
// already-illustrated wild species just to avoid displaying missing art.
test('real cycling preserves egg-exclusive identity and earned XP while hatch artwork is missing',async({page})=>{
 await page.addInitScript(()=>{
  if(!localStorage.getItem('spindlkin-egg-qa-seeded')){
   const egg={id:'qa-egg-spriglet',speciesId:'spriglet',name:'Woodland Egg',xp:899,requiredXp:900};
   localStorage.setItem('pedalkin-eggs-v1',JSON.stringify([egg]));
   localStorage.setItem('pedalkin-active-egg-v1',egg.id);
   localStorage.setItem('spokemon-caught-v1','[]');
   localStorage.setItem('spindlkin-egg-qa-seeded','1');
  }
  const characteristic=kind=>({
   callbacks:[],properties:{write:true},
   addEventListener(event,fn){if(event==='characteristicvaluechanged')this.callbacks.push(fn);},
   async startNotifications(){return this;},
   emit(data){
    const value=new DataView(new Uint8Array(data).buffer);
    this.callbacks.forEach(fn=>fn({target:{value}}));
   },
   async writeValueWithResponse(data){if(kind==='cp')queueMicrotask(()=>this.emit([0x80,data[0],1]));}
  });
  const cp=characteristic('cp'),bike=characteristic('bike');
  const device={id:'qa-egg-trainer',name:'Egg QA trainer',addEventListener(){},
   gatt:{connected:false,async connect(){
    this.connected=true;
    return {async getPrimaryService(){return {
     async getCharacteristic(id){return id===0x2ad9?cp:bike;}
    };}};
   },disconnect(){this.connected=false;}}
  };
  Object.defineProperty(navigator,'bluetooth',{configurable:true,value:{async requestDevice(){return device;}}});
  window.__eggQaBike=()=>bike.emit([0x44,0,0xc8,0x05,0xa0,0,0xb4,0]);
 });
 await page.goto('/');
 await page.getByRole('button',{name:'Pair trainer',exact:true}).click();
 await expect(page.locator('[data-combined-state="trainer"]')).toHaveText('CONNECTED');
 await page.evaluate(()=>{
  window.__eggQaBike();
  window.__eggQaInterval=setInterval(window.__eggQaBike,300);
  document.getElementById('stepRide').click();
  document.getElementById('start').click();
 });
 await expect.poll(()=>page.evaluate(()=>{
  const eggs=JSON.parse(localStorage.getItem('pedalkin-eggs-v1')||'[]');
  return eggs.find(egg=>egg.id==='qa-egg-spriglet')?.xp;
 }),{timeout:15000}).toBe(900);
 const state=()=>page.evaluate(()=>({
  eggs:JSON.parse(localStorage.getItem('pedalkin-eggs-v1')||'[]'),
  active:localStorage.getItem('pedalkin-active-egg-v1'),
  collection:JSON.parse(localStorage.getItem('spokemon-caught-v1')||'[]')
 }));
 const after=await state();
 expect(after.eggs).toEqual([{id:'qa-egg-spriglet',speciesId:'spriglet',name:'Woodland Egg',xp:900,requiredXp:900}]);
 expect(after.active).toBe('qa-egg-spriglet');
 expect(after.collection).toEqual([]);
 // The progress is persistent, even if the page reloads before art ships.
 await page.reload();
 const restored=await state();
 expect(restored.eggs).toEqual(after.eggs);
 expect(restored.active).toBe(after.active);
 expect(restored.collection).toEqual([]);
 await page.evaluate(()=>{clearInterval(window.__eggQaInterval);});
});
