/** Camera zoom between Explore and Encounter for biomes with a native scene.
 * Explore -> Encounter: push in from the Explore window (whole scene) to the
 * encounter framing (artist-chosen 240x135 window at sprite pixel scale),
 * then swap scenes underneath and let the HUD rise in.
 * Encounter -> Explore: swap underneath, then pull back out to the window.
 * Presentation only: no ride, trust or recording state is touched here. */
import {encounterFraming,exploreFraming,EXPLORE_WINDOW} from './spindlkin-scenes';
import {nextStep} from './spindlkin-frame';
import type {SceneArt} from './spindlkin-scenes';

type Rect={left:number;top:number;width:number;height:number};
type Shot={view:Rect;img:Rect};
export const ZOOM_IN_MS=1100,ZOOM_OUT_MS=900;
const easeInOut=(t:number)=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
const lerpRect=(a:Rect,b:Rect,t:number):Rect=>({left:lerp(a.left,b.left,t),top:lerp(a.top,b.top,t),
 width:lerp(a.width,b.width,t),height:lerp(a.height,b.height,t)});

/** Where the Explore artboard shows its landscape, in viewport pixels. */
export function exploreWindowRect(doc:Document=document):Rect|null{
 const art=doc.querySelector<HTMLElement>('object.pk-exact-artboard');
 const box=art?.getBoundingClientRect();
 if(!box||!box.width)return null;
 const k=box.width/1920;
 return {left:box.left+EXPLORE_WINDOW.x*k,top:box.top+EXPLORE_WINDOW.y*k,
  width:EXPLORE_WINDOW.width*k,height:EXPLORE_WINDOW.height*k};
}
/** The encounter scene box (top part of the full-screen cinematic). */
export function encounterLandRect(win:Window=window):Rect{
 const w=win.innerWidth,h=win.innerHeight;
 const landH=w<=850?h*.52:h-Math.max(225,h/3);
 return {left:0,top:0,width:w,height:landH};
}
function exploreShot(art:SceneArt):Shot|null{
 const view=exploreWindowRect();
 if(!view)return null;
 const f=exploreFraming(view,art);
 return {view,img:{left:f.imgLeft,top:f.imgTop,width:f.imgWidth,height:f.imgHeight}};
}
function encounterShot(art:SceneArt):Shot{
 const view=encounterLandRect();
 const f=encounterFraming(view.width,view.height,art);
 return {view,img:{left:view.left+f.imgLeft,top:view.top+f.imgTop,width:f.imgWidth,height:f.imgHeight}};
}

export function createSpindlkinZoomTransition(options:{onDone:()=>void}){
 let running=false,swapped=false;
 const overlay=document.createElement('div');
 overlay.className='pk-zoom-transition';overlay.hidden=true;overlay.setAttribute('aria-hidden','true');
 const view=document.createElement('div');view.className='pk-zoom-view';
 const img=document.createElement('img');img.className='pk-zoom-scene';img.alt='';
 view.append(img);overlay.append(view);document.body.append(overlay);
 const place=(shot:Shot)=>{
  Object.assign(view.style,{left:shot.view.left+'px',top:shot.view.top+'px',width:shot.view.width+'px',height:shot.view.height+'px'});
  Object.assign(img.style,{left:(shot.img.left-shot.view.left)+'px',top:(shot.img.top-shot.view.top)+'px',
   width:shot.img.width+'px',height:shot.img.height+'px'});
 };
 const animate=(from:Shot,to:Shot,ms:number,fadeIn=false)=>new Promise<void>(resolve=>{
  const start=performance.now();
  const step=(now:number)=>{
   const t=Math.min(1,(now-start)/ms),e=easeInOut(t);
   place({view:lerpRect(from.view,to.view,e),img:lerpRect(from.img,to.img,e)});
   // Zooming in: dissolve over Explore's profile/labels instead of popping.
   if(fadeIn)overlay.style.opacity=String(Math.min(1,t/.18));
   overlay.dataset.progress=t.toFixed(3);
   if(t<1)nextStep(step);else resolve();
  };
  nextStep(step);
 });
 // Stay "transitioning" until the encounter HUD has finished rising (0.32s),
 // so Trust/Patience never tick before the rider can see the gauge.
 const fadeOut=(hold=220)=>new Promise<void>(resolve=>{
  overlay.style.transition='opacity .2s linear';overlay.style.opacity='0';
  setTimeout(resolve,hold);
 });
 const ready=()=>new Promise<void>(resolve=>{
  if(img.complete&&img.naturalWidth)resolve();
  else{img.onload=()=>resolve();img.onerror=()=>resolve();}
 });
 const finish=()=>{
  overlay.hidden=true;overlay.style.transition='';overlay.style.opacity='1';
  delete overlay.dataset.direction;delete overlay.dataset.progress;
  running=false;swapped=false;options.onDone();
 };
 /** Returns false when it cannot run (already running / no Explore window). */
 function run(direction:'in'|'out',art:SceneArt,swap:()=>Promise<void>|void):boolean{
  if(running)return false;
  const explore=exploreShot(art);
  if(!explore)return false;
  running=true;swapped=false;
  overlay.dataset.direction=direction;
  img.src=art.url;
  const encounter=encounterShot(art);
  void (async()=>{
   try{
    await ready();
    overlay.style.opacity='1';overlay.hidden=false;
    if(direction==='in'){
     place(explore);overlay.style.opacity='0';
     await animate(explore,encounter,ZOOM_IN_MS,true);
     await Promise.resolve(swap());swapped=true;
     await fadeOut(360);
    }else{
     place(encounter);
     await Promise.resolve(swap());swapped=true;
     const back=exploreShot(art)||explore;
     await animate(encounter,back,ZOOM_OUT_MS);
     await fadeOut();
    }
   }catch(error){console.error('Spindlkin zoom transition failed',error);}
   finally{finish();}
  })();
  return true;
 }
 return {run,isRunning:()=>running,hasSwapped:()=>swapped,element:overlay};
}
