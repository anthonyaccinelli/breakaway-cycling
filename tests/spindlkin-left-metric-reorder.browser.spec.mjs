import {test,expect} from '@playwright/test';

const savedOrder=()=>['heartrate','cadence','power','speed','grade','calories'];
const orderFromPage=page=>page.evaluate(()=>{
 const value=localStorage.getItem('spindlkin-left-readout-order-v1');
 return value?JSON.parse(value):null;
});
const svgReady=page=>expect.poll(()=>page.evaluate(()=>{
 const svg=document.querySelector('object.pk-exact-artboard')?.contentDocument?.documentElement;
 return svg?.querySelectorAll('#pk-left-metric-reorder [data-pk-metric-slot]').length||0;
}),{timeout:15000}).toBe(6);

test('drag native left readout boxes, persist after refresh, and share arrangement with Encounter',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/?artboard=triple&pedalkinPreview=explore');
 await svgReady(page);
 const centers=await page.evaluate(()=>{
  const object=document.querySelector('object.pk-exact-artboard');
  const doc=object.contentDocument;
  const offset=object.getBoundingClientRect();
  const point=slot=>{
   const r=doc.querySelector('[data-pk-metric-slot="'+slot+'"]').getBoundingClientRect();
   return {x:offset.left+r.left+r.width/2,y:offset.top+r.top+r.height/2};
  };
  return {from:point(0),to:point(2)};
 });
 await page.mouse.move(centers.from.x,centers.from.y);
 await page.mouse.down();
 await page.mouse.move(centers.to.x,centers.to.y,{steps:15});
 await page.mouse.up();
 await expect.poll(()=>orderFromPage(page)).toEqual(savedOrder());
 const source=await page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard').contentDocument.documentElement;
  const first=Array.from(svg.children).find(node=>node.localName==='rect'&&node.getAttribute('x')==='24'&&node.getAttribute('y')==='95');
  return {transform:first.getAttribute('transform'),colorClass:first.getAttribute('class'),
   handle0:svg.querySelector('[data-pk-metric-slot="0"]').getAttribute('data-pk-metric')};
 });
 expect(source.transform).toBe('translate(0 246.8)');
 expect(source.handle0).toBe('heartrate');
 expect(source.colorClass).toBe('st10'); // authored POWER panel retains red border

 await page.reload();
 await svgReady(page);
 await expect.poll(()=>orderFromPage(page)).toEqual(savedOrder());
 await expect.poll(()=>page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard').contentDocument.documentElement;
  return svg.querySelector('[data-pk-metric-slot="0"]').getAttribute('data-pk-metric');
 })).toBe('heartrate');

 await page.goto('/?artboard=triple&pedalkinPreview=encounter');
 await svgReady(page);
 await expect.poll(()=>page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard').contentDocument.documentElement;
  const first=Array.from(svg.children).find(node=>node.localName==='rect'&&node.getAttribute('x')==='24'&&node.getAttribute('y')==='95');
  return first.getAttribute('transform');
 })).toBe('translate(0 246.8)');
 await expect.poll(()=>orderFromPage(page)).toEqual(savedOrder());
 expect(errors).toEqual([]);
});

test('invalid stored order is ignored and artboard defaults stay intact',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('spindlkin-left-readout-order-v1','["power","power"]'));
 await page.goto('/?artboard=triple&pedalkinPreview=encounter');
 await svgReady(page);
 const metric=await page.evaluate(()=>{
  const svg=document.querySelector('object.pk-exact-artboard').contentDocument.documentElement;
  const rect=Array.from(svg.children).find(n=>n.localName==='rect'&&n.getAttribute('x')==='24'&&n.getAttribute('y')==='95');
  return {transform:rect.getAttribute('transform'),
   first:svg.querySelector('[data-pk-metric-slot="0"]').getAttribute('data-pk-metric')};
 });
 expect(metric).toEqual({transform:null,first:'power'});
});
