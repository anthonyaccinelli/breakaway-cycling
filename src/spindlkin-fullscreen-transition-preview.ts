/**
 * Full-viewport Explore <-> Encounter transition engine.
 * Approved default: Pixel Wave. Other effects remain available in the QA comparison lab.
 * All effects cover the entire browser viewport (including readouts and menu).
 * Never touches route physics, save data, PiP, FTMS, or Illustrator SVGs.
 */
import './spindlkin-fullscreen-transition-preview.css';
import {nextStep} from './spindlkin-frame';
import type {CancelStep} from './spindlkin-frame';

export const FULLSCREEN_TRANSITION_EFFECTS=[
 'dissolve','pixel-snow','pixel-wave','pixel-spiral','pixel-bloom',
 'flash','crossfade','mosaic','color-wipe'
] as const;
export type FullscreenTransitionEffect=typeof FULLSCREEN_TRANSITION_EFFECTS[number];

const palette=['#102f36','#2b654f','#6c9e63','#f6d58c','#fcf0d6'];
const clamp=(value:number)=>Math.max(0,Math.min(1,value));
const hash=(n:number)=>{
 const mixed=Math.imul(n^0x45d9f3b,0x27d4eb2d)>>>0;
 return (mixed%100003)/100003;
};
const isEffect=(value:string|null):value is FullscreenTransitionEffect=>
 FULLSCREEN_TRANSITION_EFFECTS.some(effect=>effect===value);

type TransitionSwap=()=>void|Promise<void>;
type DocumentWithViewTransition=Document & {
 startViewTransition?:(update:()=>Promise<void>)=>{finished:Promise<void>}
};

export function createSpindlkinFullscreenTransitionPreview(options:{
 onDone:()=>void;
 previewMode?:boolean;
}){
 const overlay=document.createElement('div');
 overlay.className='pk-fullscreen-transition';
 overlay.id='pk-fullscreen-transition-preview';
 overlay.setAttribute('aria-hidden','true');
 overlay.hidden=true;
 const mask=document.createElement('div');
 mask.className='pk-fullscreen-transition-mask';
 const grid=document.createElement('div');
 grid.className='pk-fullscreen-transition-grid';
 overlay.append(mask,grid);
 document.body.append(overlay);

 // Only a dedicated QA showcase may override the approved Pixel Wave transition.
 // An ordinary ride never switches transitions from an arbitrary URL flag.
 const starting=options.previewMode
  ?new URLSearchParams(location.search).get('transitionEffect'):null;
 // Pixel Wave is the user-approved transition for the consolidated integration preview.
 let effect:FullscreenTransitionEffect=isEffect(starting)?starting:'pixel-wave';
 let running=false,swapped=false,destroyed=false;
 let raf:CancelStep|null=null;
 let cells:{element:HTMLElement;threshold:number}[]=[];

 function rebuildTiles(next:FullscreenTransitionEffect){
  cells=[];grid.replaceChildren();
  // A user may compare multiple effects in one session. Remove the last
  // curtain's inline gradient/opacity so flash always remains a true flash.
  mask.style.background='';mask.style.opacity='0';
  mask.style.clipPath='none';mask.style.display='none';
  grid.style.display='none';
  const pixelModes=['dissolve','mosaic','pixel-snow','pixel-wave','pixel-spiral','pixel-bloom'];
  if(!pixelModes.includes(next))return;
  const cols=next==='mosaic'?18:34,rows=next==='mosaic'?11:20;
  grid.style.gridTemplateColumns='repeat('+cols+',minmax(0,1fr))';
  grid.style.gridTemplateRows='repeat('+rows+',minmax(0,1fr))';
  const fragment=document.createDocumentFragment();
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
   const i=y*cols+x;
   const tile=document.createElement('span');
   tile.className='pk-fullscreen-transition-tile';
   const noise=hash(i+41);
   const dx=(x+.5)/cols-.5,dy=((y+.5)/rows-.5)*.84;
   const radial=clamp(Math.hypot(dx,dy)/.66);
   let threshold=0;
   if(next==='dissolve')threshold=.01+.98*noise;
   else if(next==='mosaic'||next==='pixel-bloom')
    threshold=.015+.97*clamp(radial*(next==='pixel-bloom'?.86:.91)+noise*.12);
   else if(next==='pixel-snow'){
    // Ordered 4x4 Bayer dither creates true checkerboard clusters, not a
    // single sliding curtain. Different pixels are revealed every tick.
    const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
    threshold=.025+.95*clamp((bayer[(y%4)*4+x%4]+.5)/16*.87+noise*.13);
   }else if(next==='pixel-wave')
    threshold=.025+.95*clamp((x/cols)*.82+Math.sin(y*.85)*.11+noise*.10);
   else {
    const angle=(Math.atan2(dy,dx)+Math.PI)/(Math.PI*2);
    threshold=.025+.95*clamp(radial*.71+angle*.22+noise*.07);
   }
   tile.style.backgroundColor=palette[(i+Math.floor(noise*palette.length))%palette.length];
   tile.dataset.tileIndex=String(i);
   tile.style.opacity='0';fragment.append(tile);
   cells.push({element:tile,threshold});
  }
  grid.append(fragment);
 }

 function paint(coverage:number):void{
  const p=clamp(coverage);
  overlay.dataset.coverage=p.toFixed(3);
  if(['dissolve','mosaic','pixel-snow','pixel-wave','pixel-spiral','pixel-bloom'].includes(effect)){
   mask.style.display='none';
   grid.style.display='grid';
   for(const tile of cells)tile.element.style.opacity=p>=tile.threshold?'1':'0';
   return;
  }
  grid.style.display='none';
  mask.style.display='block';
  mask.style.clipPath='none';
  if(effect==='flash'){
   // Two deliberate, low-frequency retro color bursts, not repeated
   // high-frequency strobing. Honors prefers-reduced-motion below.
   mask.style.backgroundColor=p>.60?'#fcf0d6':'#f6d58c';
   const opacity=p<.18?p*4.7:p<.35?.05:p<.56?.78:p<.69?.22:1;
   mask.style.opacity=String(opacity);
   return;
  }
  if(effect==='crossfade'){
   // Fallback for browsers without native View Transitions.
   mask.style.backgroundColor='#102f36';
   mask.style.opacity=String(p);
   return;
  }
  // A diagonal cream/gold/forest color curtain, edge-to-edge. It extends
  // past the viewport before the scene swap, including extreme aspect ratios.
  mask.style.background='linear-gradient(110deg,#f6d58c 0%,#f6d58c 20%,#2b654f 20%,#2b654f 42%,#102f36 42%,#102f36 72%,#9eca96 72%,#9eca96 100%)';
  mask.style.opacity='1';
  const edge=-18+136*p;
  mask.style.clipPath='polygon(0 0,'+edge.toFixed(2)+'% 0,'+(edge-18).toFixed(2)+'% 100%,0 100%)';
 }

 function animate(duration:number,paintProgress:(progress:number)=>void):Promise<void>{
  return new Promise(resolve=>{
   let began=0;
   const tick=(now:number)=>{
    if(!running||destroyed){resolve();return;}
    if(!began)began=now;
    const raw=clamp((now-began)/duration);
    // Smooth step with well-defined fully-covered endpoint.
    const eased=raw*raw*(3-2*raw);
    paintProgress(eased);
    if(raw>=1){raf=null;resolve();}
    else raf=nextStep(tick);
   };
   raf=nextStep(tick);
  });
 }

 async function maskedTransition(swap:TransitionSwap):Promise<void>{
  overlay.dataset.effect=effect;
  overlay.dataset.phase='cover';
  overlay.hidden=false;
  rebuildTiles(effect);
  paint(0);
  const duration=effect==='flash'?460:
   ['dissolve','mosaic','pixel-snow','pixel-wave','pixel-spiral','pixel-bloom'].includes(effect)?540:
   effect==='color-wipe'?520:460;
  await animate(duration,paint);
  if(destroyed)return;
  overlay.dataset.phase='swap';
  paint(1);
  swapped=true;
  await Promise.resolve().then(swap);
  if(destroyed)return;
  overlay.dataset.phase='reveal';
  await animate(duration,p=>paint(1-p));
 }

 async function nativeCrossfade(swap:TransitionSwap):Promise<void>{
  const doc=document as DocumentWithViewTransition;
  if(!doc.startViewTransition){
   await maskedTransition(swap);return;
  }
  overlay.dataset.effect='crossfade';
  overlay.dataset.phase='native';
  document.documentElement.classList.add('pk-transition-crossfade');
  try{
   const transition=doc.startViewTransition(async()=>{
    swapped=true;
    await Promise.resolve().then(swap);
   });
   await transition.finished;
  }finally{
   document.documentElement.classList.remove('pk-transition-crossfade');
  }
 }

 function transition(swap:TransitionSwap):boolean{
  if(running||destroyed)return false;
  running=true;swapped=false;
  overlay.dataset.effect=effect;
  overlay.dataset.phase='starting';
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  void (async()=>{
   try{
    if(reduced){swapped=true;await Promise.resolve().then(swap);}
    else if(effect==='crossfade')await nativeCrossfade(swap);
    else await maskedTransition(swap);
   }catch(error){
    console.error('Spindlkin transition preview could not swap scenes',error);
   }finally{
    if(raf){raf();raf=null;}
    overlay.hidden=true;
    overlay.dataset.phase='idle';
    document.documentElement.classList.remove('pk-transition-crossfade');
    grid.replaceChildren();cells=[];
    running=false;swapped=false;
    if(!destroyed)options.onDone();
   }
  })();
  return true;
 }

 return {
  transition,
  setEffect:(next:FullscreenTransitionEffect)=>{if(!running&&isEffect(next))effect=next;},
  getEffect:()=>effect,
  isRunning:()=>running,
  hasSwapped:()=>running&&swapped,
  destroy:()=>{
   destroyed=true;running=false;
   if(raf)raf();
   document.documentElement.classList.remove('pk-transition-crossfade');
   overlay.remove();
  }
 };
}
