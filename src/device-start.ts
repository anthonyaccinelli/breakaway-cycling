// The front page (design A2, owner approved Dec 24): three big pair buttons, no icons, then
// "Choose your game". It lies over the devices step while body[data-device-shortcut] is set
// (style.css) and drives that step's own pairing buttons, so there is one pairing path.
import {mountRiderLook} from './rider-look-ui';
export type StartRole='trainer'|'hr'|'click';
export type StartDevice={connected:boolean;name:string;value:string;unit:string;detail:string};
export type StartDeps={
 read(role:StartRole):StartDevice;
 pair(role:StartRole):void;
 bluetooth():boolean;
 online():string;
 auto():boolean;
 setAuto(on:boolean):void;
 done():void;
 weight():number|null;
 setWeight(value:string):boolean;
 ftp():number|null;
 setFtp(value:string):boolean;
 estimateFtp(type:string):boolean;
 setting(id:string):string;
 setSetting(id:string,value:string):void;
};
export type StartCard={state:'connected'|'pairing'|'error'|'idle';value:string;unit:string;note:string;action:string};
const CARDS:Record<StartRole,{title:string;need:string;pair:string;wake:string;change:string}>={
 trainer:{title:'SMART TRAINER',need:'Required',pair:'PAIR TRAINER',wake:'Pedal a few strokes to wake it',change:'Change trainer'},
 hr:{title:'HEART RATE',need:'Optional',pair:'PAIR HEART RATE',wake:'Put your strap on to wake it',change:'Change heart rate strap'},
 click:{title:'SHIFTERS',need:'Optional · virtual gears',pair:'PAIR SHIFTERS',wake:'Press a button to wake them',change:'Change shifters'},
};
const FAILED=/error|fail|not found|denied|unable|unavailable|disconnected/i;
const CANCELLED=/cancel/i;
// True once a pairing attempt has an outcome in its status line.
export const pairingSettled=(detail:string)=>FAILED.test(detail)||CANCELLED.test(detail);
// What one card says. `tried` = the rider pressed it on this screen, so an older or unrelated
// status line never shows up as a pairing error.
export function startCard(role:StartRole,d:StartDevice,{pending=false,tried=false,bluetooth=true}={}):StartCard{
 const c=CARDS[role];
 if(d.connected)return {state:'connected',value:d.value,unit:d.unit,note:d.name,action:'✓ CONNECTED'};
 if(!bluetooth)return {state:'idle',value:'—',unit:'Not connected',note:'Needs Chrome or Edge on a computer',action:c.pair};
 if(pending)return {state:'pairing',value:'…',unit:'Pairing',note:'Pick it in the browser’s list',action:'PAIRING…'};
 if(tried&&FAILED.test(d.detail)&&!CANCELLED.test(d.detail))return {state:'error',value:'—',unit:'Couldn’t connect',note:'Close other trainer apps, then try again',action:'TRY AGAIN'};
 return {state:'idle',value:'—',unit:'Not connected',note:c.wake,action:c.pair};
}
const SETTINGS=[['bikeWeight','Bike weight (lb)','2','110','0.1'],['difficulty','Trainer difficulty (%)','0','100','1'],['crr','Rolling coefficient','0','0.02','0.001']] as const;
const TYPES=[['new','Beginner · rides now and then'],['casual','Casual · rides for fun or fitness'],['fit','Regular · 3–4 rides a week'],['racer','Racer · trains to race']] as const;
// Benchmarks differ for men and women, so the list does too (ride-character.js has the numbers).
const typeList=[['Men',''],['Women','-w']].map(([group,end])=>`<optgroup label="${group}">${TYPES.map(([id,label])=>`<option value="${id}${end}">${label}</option>`).join('')}</optgroup>`).join('');
// Rider Settings (owner, Dec 25): one menu. Weight and FTP must be filled in before leaving the page.
const riderFields=()=>`<div class="ds-rider"><button type="button" class="ds-more" aria-expanded="false" aria-controls="dsSettings">Rider Settings <span class="ds-caret" aria-hidden="true">▾</span></button>
 <div class="ds-settings" id="dsSettings" role="group" aria-label="Rider Settings" hidden><div class="ds-cols"><div class="ds-numbers"><p class="ds-need" id="dsNeed" hidden></p>
 <label>Rider weight (lb)<input type="number" inputmode="decimal" data-rider="weight" min="66" max="551" step="0.1" placeholder="Enter" required aria-describedby="dsNeed dsWeightNote"/></label>
 <label>FTP (watts)<input type="number" inputmode="numeric" data-rider="ftp" min="60" max="700" step="1" placeholder="Enter" required aria-describedby="dsNeed"/></label>
 <label class="ds-guess">Not sure of your FTP?<select data-rider="type"><option value="">Estimate it from your weight</option>${typeList}</select></label>
 ${SETTINGS.map(([id,label,min,max,step])=>`<label>${label}<input type="number" inputmode="decimal" data-setting="${id}" min="${min}" max="${max}" step="${step}"/></label>`).join('')}<p id="dsWeightNote">Weight sets how hard climbs feel. FTP sets how hard fights and workouts are. Both are used in every game.</p></div><div class="ds-look"></div></div></div></div>`;
// What the rider still has to fill in, in words.
export const riderNeed=(weight:number|null,ftp:number|null)=>weight===null&&ftp===null?'Enter your weight and FTP to continue':weight===null?'Enter your weight to continue':ftp===null?'Enter or estimate your FTP to continue':'';
export function mountDeviceStart(deps:StartDeps){
 const root=document.createElement('section');
 root.id='deviceStart';root.setAttribute('aria-label','Pair your devices');
 root.innerHTML=`<div class="ds-page"><header class="ds-head"><div><span class="ds-brand">SPOKEBOUND</span><span class="ds-step">STEP 1 OF 2 · CONNECT ONCE, RIDE EVERY GAME</span><h1>PAIR YOUR DEVICES.</h1></div><div class="ds-side">${riderFields()}<span class="ds-online" hidden></span></div></header>
 <div class="ds-cards">${(Object.keys(CARDS) as StartRole[]).map(r=>`<button type="button" class="ds-card" data-role="${r}"><span class="ds-top"><b>${CARDS[r].title}</b><span>${CARDS[r].need}</span></span><span class="ds-mid"><b data-ds="value"></b><span data-ds="unit"></span></span><span class="ds-low"><span class="ds-note" data-ds="note"></span><span class="ds-action" data-ds="action"></span></span></button>`).join('')}</div>
 <footer class="ds-foot"><label class="ds-auto"><input type="checkbox" role="switch"/><i aria-hidden="true"></i>Reconnect these devices automatically</label><a class="ds-move" href="/move/">Move my progress</a><div class="ds-go"><button type="button" class="ds-skip">Skip for now</button><button type="button" class="ds-next">CHOOSE YOUR GAME <span aria-hidden="true">→</span></button></div></footer>
 <span class="ds-live" role="status"></span></div>`;
 document.body.append(root);
 const pending=new Set<StartRole>(),tried=new Set<StartRole>(),states=new Map<StartRole,string>();
 const auto=root.querySelector<HTMLInputElement>('.ds-auto input')!,next=root.querySelector<HTMLButtonElement>('.ds-next')!,
  online=root.querySelector<HTMLElement>('.ds-online')!,live=root.querySelector<HTMLElement>('.ds-live')!;
 const more=root.querySelector<HTMLButtonElement>('.ds-more')!,panel=root.querySelector<HTMLElement>('.ds-settings')!,need=root.querySelector<HTMLElement>('.ds-need')!;
 const weight=panel.querySelector<HTMLInputElement>('[data-rider=weight]')!,ftp=panel.querySelector<HTMLInputElement>('[data-rider=ftp]')!,type=panel.querySelector<HTMLSelectElement>('[data-rider=type]')!;
 const riderLook=mountRiderLook(panel.querySelector<HTMLElement>('.ds-look')!);
 let problem=''; // a value that was refused; said until the next one is accepted
 const show=(open:boolean)=>{panel.hidden=!open;more.setAttribute('aria-expanded',String(open));if(open)riderLook.paint();};
 const missing=()=>deps.weight()===null?weight:deps.ftp()===null?ftp:null;
 more.addEventListener('click',()=>{show(panel.hidden===true);if(!panel.hidden)(missing()||weight).focus();});
 root.addEventListener('pointerdown',e=>{if(!panel.hidden&&!(e.target as Element).closest('.ds-rider'))show(false);});
 root.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){show(false);more.focus();}if(e.key==='Enter'&&(e.target as Element).matches('.ds-rider input'))(e.target as HTMLInputElement).blur();});
 // An estimate needs the weight, so one picked first waits for it.
 const estimate=()=>{if(type.value&&deps.weight()!==null&&deps.estimateFtp(type.value)){problem='';ftp.value=String(deps.ftp()??'');}};
 weight.addEventListener('change',()=>{const ok=deps.setWeight(weight.value);problem=ok?'':'Enter a weight from 66 to 551 lb';if(ok)estimate();weight.value=String(deps.weight()??'');fields();});
 ftp.addEventListener('change',()=>{const ok=deps.setFtp(ftp.value);problem=ok?'':'Enter an FTP from 60 to 700 watts';if(ok)type.value='';ftp.value=String(deps.ftp()??'');fields();});
 type.addEventListener('change',()=>{estimate();fields();if(type.value&&deps.weight()===null)weight.focus();});
 // No way past this page without a weight and an FTP (owner, Dec 24 and 25): open the menu at the empty one.
 function askRider(){
  fields();show(true);root.scrollTo({top:0});missing()?.focus();
  need.removeAttribute('data-asked');void need.offsetWidth;need.setAttribute('data-asked','');
  live.textContent='';live.textContent=need.textContent;
 }
 const leave=()=>{if(missing())askRider();else deps.done();};
 panel.addEventListener('change',e=>{const input=e.target as HTMLInputElement;if(!input.dataset.setting)return;if(input.value!==''&&input.checkValidity())deps.setSetting(input.dataset.setting,input.value);input.value=deps.setting(input.dataset.setting);});
 const idle=(input:HTMLInputElement)=>document.activeElement!==input;
 function fields(){
  for(const [input,value] of [[weight,deps.weight()],[ftp,deps.ftp()]] as const){
   if(idle(input)&&input.value!==String(value??''))input.value=String(value??'');
   input.toggleAttribute('data-empty',value===null);
  }
  const say=problem||riderNeed(deps.weight(),deps.ftp());
  if(need.textContent!==say)need.textContent=say;need.hidden=!say;
  more.toggleAttribute('data-empty',missing()!==null);
  panel.querySelectorAll<HTMLInputElement>('[data-setting]').forEach(input=>{const v=deps.setting(input.dataset.setting!);if(idle(input)&&input.value!==v)input.value=v;});
 }
 const text=(el:Element|null,v:string)=>{if(el&&el.textContent!==v)el.textContent=v;};
 function paint(){
  let any=false;
  root.querySelectorAll<HTMLButtonElement>('.ds-card').forEach(card=>{
   const role=card.dataset.role as StartRole,d=deps.read(role);
   if(d.connected||pairingSettled(d.detail))pending.delete(role);
   const c=startCard(role,d,{pending:pending.has(role),tried:tried.has(role),bluetooth:deps.bluetooth()});
   any||=d.connected;
   card.dataset.state=c.state;
   for(const key of ['value','unit','note','action'] as const)text(card.querySelector('[data-ds="'+key+'"]'),c[key]);
   card.setAttribute('aria-label',CARDS[role].title+', '+(d.connected?'connected to '+d.name+'. '+CARDS[role].change:c.unit+'. '+c.action));
   const was=states.get(role);
   if(was!==c.state){states.set(role,c.state);if(was&&(c.state==='connected'||c.state==='error'))live.textContent=CARDS[role].title+': '+(c.state==='connected'?'connected to '+d.name:c.unit+'. '+c.note);}
  });
  next.disabled=!any;
  fields();
  auto.checked=deps.auto();
  const who=deps.online();online.hidden=!who;text(online,who);
 }
 root.addEventListener('click',event=>{
  const card=(event.target as Element).closest<HTMLElement>('.ds-card');
  if(card){const role=card.dataset.role as StartRole;tried.add(role);if(!deps.read(role).connected&&deps.bluetooth())pending.add(role);deps.pair(role);paint();}
 });
 auto.addEventListener('change',()=>deps.setAuto(auto.checked));
 root.querySelector('.ds-skip')!.addEventListener('click',leave);
 next.addEventListener('click',leave);
 setInterval(()=>{if(root.offsetParent!==null||getComputedStyle(root).display!=='none')paint();},400);
 paint();
 return {paint,root,askRider};
}
