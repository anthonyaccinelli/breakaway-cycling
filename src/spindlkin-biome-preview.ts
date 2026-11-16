/** Browser-only QA toolbar for original four-biome scene transitions.
 * Never starts a real ride, writes saves, or connects to a trainer.
 */
import type {BiomeId} from './spindlkin-biome-journey';
import {BIOME_LABEL} from './spindlkin-biome-journey';
const order:BiomeId[]=['forest','coast','mountain','desert'];
const journey:BiomeId[]=['forest','mountain','desert','forest','coast','forest'];
export function mountBiomeVisualPreview():void{
 if(new URLSearchParams(location.search).get('biomePreview')!=='1')return;
 if(document.getElementById('spindlkin-biome-preview-controls'))return;
 const box=document.createElement('aside');
 box.id='spindlkin-biome-preview-controls';
 box.setAttribute('role','region');
 box.setAttribute('aria-label','Biome visual transition preview controls');
 box.style.cssText='position:fixed;bottom:12px;left:12px;z-index:2147483600;max-width:min(680px,calc(100vw - 24px));padding:12px 15px;background:#102f36f0;color:#fcf0d6;border:3px solid #fcf0d6;border-radius:10px;box-shadow:0 4px 15px #05171dcc;font:700 14px monospace';
 const heading=document.createElement('div');
 heading.textContent='BIOME VISUAL QA · 6-SECOND CROSSFADE · NO TRAINER REQUIRED';
 heading.style.cssText='font-size:12px;margin-bottom:8px';
 const buttons=document.createElement('div');
 buttons.style.cssText='display:flex;gap:7px;flex-wrap:wrap';
 let current:BiomeId='forest',timer:number|null=null,step=0;
 const select=(biome:BiomeId)=>{
  current=biome;
  document.body.dataset.spindlkinPreviewBiome=biome;
  window.dispatchEvent(new CustomEvent('spindlkin:biome-preview-change',{detail:{biome}}));
  for(const button of Array.from(buttons.querySelectorAll<HTMLButtonElement>('button[data-biome]'))){
   button.setAttribute('aria-pressed',String(button.dataset.biome===biome));
   button.style.background=button.dataset.biome===biome?'#9eca96':'#fcf0d6';
  }
 };
 const makeButton=(label:string,action:()=>void)=>{
  const b=document.createElement('button');b.type='button';b.textContent=label;
  b.style.cssText='border:0;border-radius:5px;padding:7px 9px;background:#fcf0d6;color:#102f36;font:700 13px monospace;cursor:pointer';
  b.onclick=action;buttons.append(b);return b;
 };
 const stop=()=>{if(timer!==null)window.clearInterval(timer);timer=null;};
 for(const biome of order){
  const button=makeButton(BIOME_LABEL[biome],()=>{stop();select(biome);});
  button.dataset.biome=biome;
 }
 const cycle=makeButton('AUTO JOURNEY',()=>{
  if(timer!==null){stop();cycle.textContent='AUTO JOURNEY';return;}
  step=0;select(journey[step]);cycle.textContent='PAUSE JOURNEY';
  timer=window.setInterval(()=>{step=(step+1)%journey.length;select(journey[step]);},7500);
 });
 const scene=(label:string,target:'explore'|'encounter')=>{
  const b=makeButton(label,()=>{
   stop();
   // Document Picture-in-Picture belongs to this document and Chromium
   // closes it if the opener navigates. Switching the QA scene must NOT
   // assign location.href or reload: ask the existing game engine instead.
   window.dispatchEvent(new CustomEvent('spindlkin:qa-scene-request',{
    detail:{scene:target}
   }));
   // Keep copyable preview links current WITHOUT creating a new document.
   const uri=new URL(location.href);
   uri.searchParams.set('biomePreview','1');
   uri.searchParams.set('pedalkinPreview',target);
   history.replaceState(history.state,'',uri.toString());
  });
  b.title='Switch to '+target+' without reloading the game or closing overlay';
 };
 scene('EXPLORE','explore');scene('ENCOUNTER','encounter');
 makeButton('HIDE',()=>{box.style.opacity='.18';box.style.pointerEvents='none';restore.hidden=false;});
 const restore=document.createElement('button');
 restore.type='button';restore.hidden=true;restore.textContent='SHOW BIOME CONTROLS';
 restore.style.cssText='position:fixed;bottom:12px;left:12px;z-index:2147483601;padding:10px;border:2px solid #fcf0d6;border-radius:6px;background:#102f36;color:#fcf0d6;font:700 13px monospace;cursor:pointer';
 restore.addEventListener('click',()=>{restore.hidden=true;box.style.opacity='1';box.style.pointerEvents='auto';});
 box.append(heading,buttons);
 const note=document.createElement('div');
 note.textContent='Only background, original landscape and grade colors change. All creatures remain Pine Forest until biome catalogues are supplied.';
 note.style.cssText='font-size:10px;opacity:.85;margin-top:7px';
 box.append(note);
 document.body.append(box,restore);
 const options=new URLSearchParams(location.search);
 const showcase=options.get('transitionPreview')==='1'&&
  (location.hostname==='localhost'||location.hostname==='127.0.0.1'||
   /^pedalkin-preview-[a-z0-9-]+\.vercel\.app$/.test(location.hostname));
 if(showcase){
  // Same-document controls: a browser navigation would close Document PiP
  // and would no longer be testing the real scene transition.
  const lab=document.createElement('section');
  lab.id='spindlkin-fullscreen-transition-lab';
  lab.className='pk-transition-lab';
  lab.setAttribute('aria-label','Compare five fullscreen Spindlkin pixel transitions');
  const head=document.createElement('div');
  head.className='pk-transition-lab-head';
  const heading=document.createElement('strong');
  heading.textContent='PIXEL FADE LAB · 5 FULL-SCREEN EFFECTS';
  const current=document.createElement('span');
  current.className='pk-transition-lab-subtitle';
  current.textContent='EXPLORE → ENCOUNTER · NO TRAINER';
  head.append(heading,current);
  const choices=document.createElement('div');
  choices.className='pk-transition-lab-buttons';
  const modes=[
   {id:'dissolve',label:'01 PIXEL STATIC',hint:'Random staggered pixels over the entire screen'},
   {id:'pixel-snow',label:'02 BAYER DITHER',hint:'Ordered 4x4 SNES-style checkerboard dissolve'},
   {id:'pixel-wave',label:'03 PIXEL WAVE',hint:'Small pixel fragments ripple across the screen'},
   {id:'pixel-spiral',label:'04 PIXEL SPIRAL',hint:'Staggered pixel fade curling outward'},
   {id:'pixel-bloom',label:'05 PIXEL BLOOM',hint:'Pixels grow outward from the center'}
  ] as const;
  let selected=options.get('transitionEffect')||'pixel-wave';
  if(!modes.some(mode=>mode.id===selected))selected='pixel-wave';
  lab.dataset.effect=selected;
  const foot=document.createElement('div');
  foot.className='pk-transition-lab-foot';
  foot.textContent='Click a pixel fade to enter Encounter; click another to return to Explore. TAME NOW shows the capture result.';
  for(const mode of modes){
   const button=document.createElement('button');
   button.type='button';button.textContent=mode.label;
   button.title=mode.hint;
   button.dataset.effect=mode.id;
   button.setAttribute('aria-pressed',String(mode.id===selected));
   button.addEventListener('click',()=>{
    const surface=document.getElementById('pk-fullscreen-transition-preview');
    if(surface&&surface.dataset.phase&&surface.dataset.phase!=='idle')return;
    selected=mode.id;lab.dataset.effect=mode.id;
    for(const other of Array.from(choices.querySelectorAll<HTMLButtonElement>('button[data-effect]')))
     other.setAttribute('aria-pressed',String(other.dataset.effect===selected));
    window.dispatchEvent(new CustomEvent('spindlkin:transition-effect-change',{
     detail:{effect:mode.id}
    }));
    const artboard=document.querySelector<HTMLObjectElement>('object.pk-exact-artboard');
    const from=artboard?.dataset.artboard==='encounter'?'encounter':'explore';
    const to=from==='explore'?'encounter':'explore';
    current.textContent=from.toUpperCase()+' → '+to.toUpperCase()+' · '+mode.label;
    lab.dataset.lastTarget=to;
    window.dispatchEvent(new CustomEvent('spindlkin:qa-scene-request',{detail:{scene:to}}));
    const url=new URL(location.href);
    url.searchParams.set('pedalkinPreview',to);
    url.searchParams.set('transitionEffect',mode.id);
    history.replaceState(history.state,'',url.toString());
   });
   choices.append(button);
  }
  const actions=document.createElement('div');
  actions.className='pk-transition-lab-actions';
  const tame=document.createElement('button');
  tame.type='button';tame.textContent='TAME NOW';
  tame.title='Befriend the active preview Spindlkin and show the new/duplicate confirmation';
  tame.onclick=()=>window.dispatchEvent(new Event('spindlkin:qa-preview-tame'));
  const buddy=document.createElement('button');
  buddy.type='button';buddy.textContent='FULL-SCREEN BUDDY';
  buddy.title='Open the Buddy screen without pairing a physical Zwift Click';
  buddy.onclick=()=>window.dispatchEvent(new CustomEvent('spindlkin:buddy-click',{
   detail:{action:'open'},cancelable:true
  }));
  actions.append(tame,buddy);
  lab.append(head,choices,actions,foot);
  document.body.append(lab);
 }
 // The rest of the game is mounted synchronously from standalone.ts.
 window.setTimeout(()=>select(current),200);
 window.addEventListener('pagehide',stop,{once:true});
}
