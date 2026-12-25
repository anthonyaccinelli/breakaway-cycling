/** Visual-only Harmony title preview. Does not adjust spawn tables, trainer
 * control, active time, or recorded sessions. The artist's artboard is kept.
 * Only the existing title pill receives a dynamic backing fill. */
const NS='http://www.w3.org/2000/svg';
const clamp=(v:number)=>Math.max(0,Math.min(100,Number.isFinite(v)?v:0));
const REAR_X=746.3,REAR_Y=16.5,REAR_W=427.3,REAR_H=75.5;
const TITLE_SELECTOR='text';
function titleText(svg:SVGSVGElement):SVGTextElement|null{
 return Array.from(svg.querySelectorAll<SVGTextElement>(TITLE_SELECTOR)).find(t=>t.textContent?.trim()==='PEDALKIN')||null;
}
export function paintHarmonyBehindTitle(svg:SVGSVGElement,percent:number):void{
 const title=titleText(svg);
 if(!title)return;
 const outline=Array.from(svg.querySelectorAll<SVGRectElement>('rect')).find(r=>
  Math.abs(Number(r.getAttribute('x'))-REAR_X)<1&&
  Math.abs(Number(r.getAttribute('y'))-REAR_Y)<6&&
  Math.abs(Number(r.getAttribute('width'))-REAR_W)<1);
 if(!outline)return;
 const pct=clamp(percent);
 let overlay=svg.querySelector<SVGGElement>('#pk-harmony-title-overlay');
 if(!overlay){
  const doc=svg.ownerDocument;
  overlay=doc.createElementNS(NS,'g');
  overlay.id='pk-harmony-title-overlay';
  overlay.setAttribute('pointer-events','none');
  // Make no changes to any other UI pixels: restrict all fill to the
  // existing 427.3 × 75.5 px PEDALKIN title plaque.
  const clip=doc.createElementNS(NS,'clipPath');
  clip.id='pk-harmony-title-clip';
  const clipping=doc.createElementNS(NS,'rect');
  Object.entries({x:REAR_X,y:REAR_Y,width:REAR_W,height:REAR_H,rx:37.7,ry:37.7})
   .forEach(([k,v])=>clipping.setAttribute(k,String(v)));
  clip.appendChild(clipping);
  const layer=doc.createElementNS(NS,'g');
  layer.setAttribute('clip-path','url(#pk-harmony-title-clip)');
  const fill=doc.createElementNS(NS,'rect');
  fill.id='pk-harmony-title-fill';
  Object.entries({x:REAR_X,y:REAR_Y,width:0,height:REAR_H,fill:'#6aad38'})
   .forEach(([k,v])=>fill.setAttribute(k,String(v)));
  layer.appendChild(fill);
  const rainbow=doc.createElementNS(NS,'rect');
  rainbow.id='pk-harmony-title-rainbow';
  Object.entries({x:REAR_X,y:REAR_Y,width:REAR_W,height:REAR_H,fill:'#ff5070',opacity:0})
   .forEach(([k,v])=>rainbow.setAttribute(k,String(v)));
  layer.appendChild(rainbow);
  overlay.append(clip,layer);
  // In the source artboard the outline comes AFTER the title. The fill must
  // render BEFORE the existing border; the title must render AFTER it.
  // Keep those layers separate so only the original backing receives color.
  const duplicate=title.cloneNode(true) as SVGTextElement;
  duplicate.id='pk-harmony-front-title';
  duplicate.setAttribute('pointer-events','none');
  const style=doc.createElementNS(NS,'style');
  style.textContent=`
    @keyframes pk-harmony-rainbow {
      0%{fill:#ff5070} 16%{fill:#ffa52e} 33%{fill:#f5ef4e}
      50%{fill:#47de72} 67%{fill:#37dbe7} 83%{fill:#637fff} 100%{fill:#ec55e8}
    }
    #pk-harmony-title-rainbow.pk-full {animation:pk-harmony-rainbow 1.6s steps(7,end) infinite;}
    @media (prefers-reduced-motion:reduce) {
      #pk-harmony-title-rainbow.pk-full {animation:none;fill:#8b5bde;}
    }`;
  overlay.appendChild(style);
  svg.insertBefore(overlay,outline);
  svg.appendChild(duplicate);
 }
 const fill=overlay.querySelector<SVGRectElement>('#pk-harmony-title-fill')!;
 const rainbow=overlay.querySelector<SVGRectElement>('#pk-harmony-title-rainbow')!;
 fill.setAttribute('width',String(REAR_W*pct/100));
 const full=pct>=100;
 rainbow.classList.toggle('pk-full',full);
 rainbow.setAttribute('opacity',full?'1':'0');
 overlay.setAttribute('data-harmony',String(Math.round(pct)));
}
export function previewHarmonyPercent(elapsedMs:number):number{
 // 12 seconds to charge, 6 seconds fully rainbow, 2 seconds reset.
 const phase=((elapsedMs%20000)+20000)%20000;
 return phase<12000?100*phase/12000:phase<18000?100:0;
}
