/** User-selected order for the six LEFT live sensor readout boxes.
 *
 * The Illustrator SVGs remain byte-for-byte unchanged. We translate each
 * existing rectangle + two original text groups together, preserving their
 * authored shapes, color borders, font, and native telemetry text transforms.
 * One browser-local order applies to both Explore and Encounter.
 */
export const LEFT_METRIC_IDS=['power','heartrate','cadence','speed','grade','calories'] as const;
export type LeftMetricId=typeof LEFT_METRIC_IDS[number];
export const LEFT_METRIC_STORAGE_KEY='spindlkin-left-readout-order-v1';
export const LEFT_METRIC_ROW_Y=[95,218.4,341.8,465.2,588.6,712] as const;
const NS='http://www.w3.org/2000/svg';
const ROW_GAP=123.4;

const isMetricId=(value:unknown):value is LeftMetricId=>
 typeof value==='string'&&(LEFT_METRIC_IDS as readonly string[]).includes(value);

export function normalizeLeftMetricOrder(value:unknown):LeftMetricId[]{
 if(!Array.isArray(value)||value.length!==LEFT_METRIC_IDS.length||
  value.some(id=>!isMetricId(id))||new Set(value).size!==LEFT_METRIC_IDS.length)
  return [...LEFT_METRIC_IDS];
 return [...value] as LeftMetricId[];
}
export function moveLeftMetric(order:readonly LeftMetricId[],from:number,to:number):LeftMetricId[]{
 const current=normalizeLeftMetricOrder(order);
 if(!Number.isInteger(from)||!Number.isInteger(to)||
  from<0||from>=current.length||to<0||to>=current.length||from===to)return current;
 const [selected]=current.splice(from,1);
 current.splice(to,0,selected);
 return current;
}
export function loadLeftMetricOrder():LeftMetricId[]{
 try{return normalizeLeftMetricOrder(JSON.parse(localStorage.getItem(LEFT_METRIC_STORAGE_KEY)||'null'));}
 catch{return [...LEFT_METRIC_IDS];}
}
export function saveLeftMetricOrder(order:readonly LeftMetricId[]):void{
 try{localStorage.setItem(LEFT_METRIC_STORAGE_KEY,JSON.stringify(normalizeLeftMetricOrder(order)));}
 catch{/* Private browsing/disabled storage keeps working for this session. */}
}
type ArtPiece={rect:SVGRectElement;label:SVGGElement;value:SVGGElement};
function findArtPieces(svg:SVGSVGElement):ArtPiece[]|null{
 const children=Array.from(svg.children);
 const boxes=children.filter((el):el is SVGRectElement=>
  el.localName==='rect'&&el.getAttribute('x')==='24'&&
  LEFT_METRIC_ROW_Y.some(y=>Math.abs(Number(el.getAttribute('y'))-y)<.1));
 if(boxes.length!==6)return null;
 const pieces:ArtPiece[]=[];
 for(const rect of boxes){
  const label=rect.nextElementSibling;
  const value=label?.nextElementSibling;
  if(label?.localName!=='g'||value?.localName!=='g'||
   !label.querySelector('text')||!value.querySelector('text'))return null;
  pieces.push({rect,label:label as SVGGElement,value:value as SVGGElement});
 }
 return pieces;
}
/** Called once after each authored Explore/Encounter <object> finishes loading.
 * Returns false if the Illustrator structure has changed, rather than
 * applying offsets to an unknown artboard.
 */
export function mountLeftMetricReorder(svg:SVGSVGElement):boolean{
 if(svg.querySelector('#pk-left-metric-reorder'))return true;
 const pieces=findArtPieces(svg);
 if(!pieces)return false;
 const document=svg.ownerDocument;
 const order=loadLeftMetricOrder();
 let activePointer:number|null=null;
 let startSlot=-1;
 let hoveredSlot=-1;
 const create=(tag:string)=>document.createElementNS(NS,tag);
 const controls=create('g') as SVGGElement;
 controls.id='pk-left-metric-reorder';
 controls.setAttribute('role','group');
 controls.setAttribute('aria-label','Drag left metric boxes to change order. Saved automatically.');
 const outline=create('rect') as SVGRectElement;
 outline.setAttribute('x','22');
 outline.setAttribute('width','329');
 outline.setAttribute('height','103');
 outline.setAttribute('rx','11');
 outline.setAttribute('fill','none');
 outline.setAttribute('stroke','#f6d58c');
 outline.setAttribute('stroke-width','4');
 outline.setAttribute('visibility','hidden');
 outline.setAttribute('pointer-events','none');
 const grips:SVGRectElement[]=[];
 const apply=()=>{
  for(let source=0;source<pieces.length;source++){
   const target=order.indexOf(LEFT_METRIC_IDS[source]);
   const delta=LEFT_METRIC_ROW_Y[target]-LEFT_METRIC_ROW_Y[source];
   for(const node of Object.values(pieces[source])){
    if(Math.abs(delta)<.01)node.removeAttribute('transform');
    else node.setAttribute('transform','translate(0 '+delta.toFixed(1)+')');
   }
  }
  for(let slot=0;slot<grips.length;slot++){
   grips[slot].setAttribute('aria-label','Drag '+order[slot]+' readout to change its position');
   grips[slot].setAttribute('data-pk-metric',order[slot]);
  }
 };
 const pointToSvgY=(event:PointerEvent):number=>{
  const transform=svg.getScreenCTM();
  if(!transform)return -1;
  return new DOMPoint(event.clientX,event.clientY).matrixTransform(transform.inverse()).y;
 };
 const targetSlot=(y:number)=>Math.max(0,Math.min(5,Math.round((y-95-49.65)/ROW_GAP)));
 const showTarget=(slot:number)=>{
  hoveredSlot=slot;
  outline.setAttribute('y',String(LEFT_METRIC_ROW_Y[slot]-2));
  outline.setAttribute('visibility','visible');
 };
 const complete=(event:PointerEvent,commit:boolean)=>{
  if(activePointer!==event.pointerId)return;
  if(commit&&startSlot>=0&&hoveredSlot>=0&&startSlot!==hoveredSlot){
   const next=moveLeftMetric(order,startSlot,hoveredSlot);
   order.splice(0,order.length,...next);
   saveLeftMetricOrder(order);
   apply();
  }
  activePointer=null;startSlot=-1;hoveredSlot=-1;
  outline.setAttribute('visibility','hidden');
  for(const handle of grips)handle.style.cursor='grab';
 };
 for(let slot=0;slot<6;slot++){
  const y=LEFT_METRIC_ROW_Y[slot];
  const handle=create('rect') as SVGRectElement;
  handle.setAttribute('x','24');
  handle.setAttribute('y',String(y));
  handle.setAttribute('width','325.3');
  handle.setAttribute('height','99.3');
  handle.setAttribute('rx','9.9');
  handle.setAttribute('fill','transparent');
  handle.setAttribute('pointer-events','all');
  handle.setAttribute('role','button');
  handle.setAttribute('tabindex','0');
  handle.setAttribute('data-pk-metric-slot',String(slot));
  handle.style.cursor='grab';
  handle.style.touchAction='none';
  handle.addEventListener('pointerdown',event=>{
   if(event.button!==0||activePointer!==null)return;
   activePointer=event.pointerId;
   startSlot=slot;hoveredSlot=slot;
   handle.setPointerCapture(event.pointerId);
   handle.style.cursor='grabbing';
   showTarget(slot);
   event.preventDefault();
  });
  handle.addEventListener('pointermove',event=>{
   if(activePointer!==event.pointerId)return;
   showTarget(targetSlot(pointToSvgY(event)));
  });
  handle.addEventListener('pointerup',event=>{
   if(activePointer!==event.pointerId)return;
   const to=targetSlot(pointToSvgY(event));
   hoveredSlot=to;
   complete(event,true);
  });
  handle.addEventListener('pointercancel',event=>complete(event,false));
  handle.addEventListener('keydown',event=>{
   if(event.key!=='ArrowDown'&&event.key!=='ArrowUp')return;
   const to=slot+(event.key==='ArrowDown'?1:-1);
   if(to<0||to>=6)return;
   const next=moveLeftMetric(order,slot,to);
   order.splice(0,order.length,...next);
   saveLeftMetricOrder(order);apply();
   grips[to].focus();
   event.preventDefault();
  });
  const title=create('title');
  title.textContent='Drag to reorder; use arrow keys when focused';
  handle.append(title);
  controls.appendChild(handle);
  grips.push(handle);
  // Small, noninteractive drag dots in the empty right edge of each card.
  // The original metric rectangle, border and typography are unchanged.
  for(const cx of [316,327])for(const dy of [37,48,59]){
   const dot=create('circle');
   dot.setAttribute('cx',String(cx));
   dot.setAttribute('cy',String(y+dy));
   dot.setAttribute('r','2.2');
   dot.setAttribute('fill','#102f36');
   dot.setAttribute('opacity','.42');
   dot.setAttribute('pointer-events','none');
   dot.setAttribute('class','pk-grip-dot');
   controls.appendChild(dot);
  }
 }
 controls.append(outline);
 // Grip dots are an affordance, not content: show them only on hover/focus.
 const style=create('style');
 style.textContent='#pk-left-metric-reorder .pk-grip-dot{opacity:0;transition:opacity .2s}'+
  '#pk-left-metric-reorder:hover .pk-grip-dot,#pk-left-metric-reorder:focus-within .pk-grip-dot{opacity:.42}';
 controls.append(style);
 svg.appendChild(controls);
 apply();
 return true;
}

/** Emphasize the readout that is driving the game (e.g. cadence in cadence
 * mode) and quiet the other five borders so the eye lands on one number.
 * Only stroke opacity/width change; geometry and colours are preserved. */
export function emphasizeLeftMetric(svg:SVGSVGElement,active:LeftMetricId|null):void{
 const pieces=findArtPieces(svg);
 if(!pieces)return;
 pieces.forEach((piece,i)=>{
  const id=LEFT_METRIC_IDS[i];
  piece.rect.dataset.pkMetricCard=id;
  const focused=active===null||active===id;
  piece.rect.dataset.pkMetricActive=String(active===id);
  piece.rect.style.strokeOpacity=focused?'1':'.38';
  piece.rect.style.strokeWidth=active===id?'9px':'';
 });
}
