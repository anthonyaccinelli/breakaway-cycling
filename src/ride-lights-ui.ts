// Room lights: pairing, settings and the loop that keeps the strip in step with the ride (owner, Dec 25).
// The button sits in the front page's footer; the strip stays with this page while games open inside it.
import './ride-lights.js';
import {createLightMix,type LightInput} from './ride-lights-mix';
import {openStrip,stripRequest,type Strip} from './ride-lights-strip';

type Settings={on:boolean;level:number;calm:boolean};
type Deps={ride():{watts:number;ftp:number;riding:boolean;grade:number};autoConnect():boolean};
const SETTINGS_KEY='breakaway-lights-v1',DEVICE_KEY='spokebound-lights-device'; // the device id is this browser's own, so it isn't synced
const read=():Settings=>{let s:Partial<Settings>={};try{s=JSON.parse(localStorage.getItem(SETTINGS_KEY)||'{}')||{};}catch{}
 const level=Number(s.level);return {on:s.on!==false,level:level>=10&&level<=100?level:100,calm:typeof s.calm==='boolean'?s.calm:matchMedia('(prefers-reduced-motion:reduce)').matches};};

export function mountRideLights(deps:Deps){
 const settings=read(),mix=createLightMix();
 let strip:Strip|null=null,busy=false,note='',paused=false,last='',lastSent=0,writing=false,test=0;
 const channel=typeof BroadcastChannel==='function'?new BroadcastChannel('spokebound-lights'):null;
 channel?.addEventListener('message',e=>mix.hear(e.data||{},performance.now()));
 /* eslint-disable @typescript-eslint/no-explicit-any */
 const bluetooth=()=>(navigator as any).bluetooth;

 const button=document.createElement('button');button.type='button';button.className='ds-lights';
 document.querySelector('#deviceStart .ds-auto')?.after(button);
 const el=document.createElement('dialog');el.id='rideLights';el.className='od rl';el.setAttribute('aria-labelledby','rlTitle');document.body.append(el);
 el.innerHTML=`<header><h2 id="rlTitle">ROOM LIGHTS</h2><button type="button" class="od-x" data-rl="close" aria-label="Close">✕</button></header>
  <p class="od-lead">Your DayBetter light strip follows the ride: your power zone, attacks to dodge, wins, losses and new Spindlkin.</p>
  <div class="rl-state"><span class="rl-dot"></span><b data-rl-text="name"></b><button type="button" class="od-go" data-rl="pair"></button></div><p class="rl-note" role="status"></p>
  <label class="rl-row"><span><b>Lights follow the ride</b><small>Off leaves the strip as it is</small></span><input type="checkbox" role="switch" data-set="on"></label>
  <label class="rl-row"><span><b>Brightness</b><small data-rl-text="level"></small></span><input type="range" min="10" max="100" step="5" data-set="level"></label>
  <label class="rl-row"><span><b>Calm lights</b><small>No flashes on hits, kills or new fights. Boss warnings still pulse slowly.</small></span><input type="checkbox" role="switch" data-set="calm"></label>
  <footer><small>Close the DayBetter app first. The strip talks to one device at a time.</small><button type="button" class="rb-outdoor rl-test" data-rl="test">SHOW ME</button></footer>`;
 const q=<T extends HTMLElement>(s:string)=>el.querySelector<T>(s)!;
 function paint(){
  const name=strip?'Connected to '+strip.name:busy?'Connecting…':'Not connected';
  button.textContent=strip?'💡 Lights connected':busy?'💡 Connecting lights…':'💡 Room lights';button.dataset.on=String(!!strip);
  el.dataset.on=String(!!strip);q('[data-rl-text=name]').textContent=name;q('[data-rl-text=level]').textContent=settings.level+'%';q('.rl-note').textContent=note;
  const pair=q<HTMLButtonElement>('[data-rl=pair]');pair.textContent=strip?'DISCONNECT':'PAIR LIGHTS';pair.disabled=busy;
  q<HTMLButtonElement>('[data-rl=test]').disabled=!strip||!settings.on;
  q<HTMLInputElement>('[data-set=on]').checked=settings.on;q<HTMLInputElement>('[data-set=calm]').checked=settings.calm;
  const level=q<HTMLInputElement>('[data-set=level]');if(document.activeElement!==level)level.value=String(settings.level);
 }
 async function connect(device:any,quiet=false){
  if(busy||strip)return;busy=true;if(!quiet)note='';paint();
  try{
   strip=await openStrip(device,()=>{strip=null;last='';note='The strip disconnected. It reconnects by itself when it is back in range.';paint();});
   last='';paused=false;note='';try{localStorage.setItem(DEVICE_KEY,strip.id);}catch{}
  }catch(error){if(!quiet)note=error instanceof Error?error.message:'The strip did not connect.';}
  busy=false;paint();
 }
 async function pair(){
  if(!bluetooth()){note='Room lights need Chrome or Edge on a computer.';paint();return;}
  let device;try{device=await bluetooth().requestDevice(stripRequest());}
  catch(error){note=(error as Error)?.name==='NotFoundError'?'No strip was picked. If yours is not listed, close the DayBetter app on your phone and try again.':'Bluetooth could not open: '+String((error as Error)?.message||error);paint();return;}
  await connect(device);
 }
 // The browser remembers a strip you paired; no picker is needed the next time.
 async function reconnect(){
  if(strip||busy||paused||!settings.on||!deps.autoConnect()||document.hidden||typeof bluetooth()?.getDevices!=='function')return;
  let id='';try{id=localStorage.getItem(DEVICE_KEY)||'';}catch{}
  if(!id)return;
  const known=(await bluetooth().getDevices().catch(()=>[])).find((d:any)=>d.id===id);
  if(known)await connect(known,true);
 }
 const DEMO:[number,Record<string,string>|null,number][]=[[0,null,.65],[2500,null,.85],[5000,null,1],[7500,{kind:'moment',value:'ambush'},1],[11500,{kind:'moment',value:'crit'},1],[13500,{kind:'state',value:'warn'},1],[18000,{kind:'state',value:'victory'},.8],[23000,{kind:'state',value:'down'},.8],[27000,{kind:'state',value:''},.8]];
 const SAY=['Zone 2','Zone 3','Zone 4','A fight starts','Critical hit','Attack coming: get ready','Victory','You fell','Back to your ride'];
 let share=0;
 function demo(){const run=++test;mix.clear();DEMO.forEach(([at,m,z],i)=>setTimeout(()=>{if(test!==run)return;share=z;if(m)mix.hear(m,performance.now());note=SAY[i];paint();},at));
  setTimeout(()=>{if(test!==run)return;test=0;share=0;mix.clear();note='';paint();},29000);}
 function tick(){
  if(!strip||!settings.on||writing)return;
  const now=performance.now(),r=deps.ride();
  const input:LightInput={now,calm:settings.calm,level:settings.level/100,...(test?{watts:share,ftp:1,riding:true,grade:3}:r)};
  const rgb=mix.color(input),key=rgb.join();
  if(key===last&&now-lastSent<8000)return;
  last=key;lastSent=now;writing=true;
  strip.color(rgb).catch(()=>{}).finally(()=>{writing=false;});
 }
 setInterval(tick,110);setInterval(()=>void reconnect(),9000);setTimeout(()=>void reconnect(),1500);
 button.addEventListener('click',()=>{paint();el.showModal();});
 el.addEventListener('click',e=>{
  if(e.target===el){el.close();return;}
  const a=(e.target as HTMLElement).closest<HTMLElement>('[data-rl]')?.dataset.rl;
  if(a==='close')el.close();else if(a==='test')demo();
  else if(a==='pair'){if(strip){const s=strip;strip=null;paused=true;note='Disconnected.';s.close();paint();}else void pair();}
 });
 el.addEventListener('input',e=>{const t=e.target as HTMLInputElement,k=t.dataset.set;if(!k)return;
  if(k==='level')settings.level=Number(t.value);else if(k==='on')settings.on=t.checked;else settings.calm=t.checked;
  last='';try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(settings));}catch{}paint();});
 paint();
 return {clear:()=>mix.clear(),connected:()=>!!strip,open:()=>{paint();el.showModal();}};
}
