// The front page (design A2, owner approved Dec 24): three big pair buttons, no icons, then
// "Choose your game". It lies over the devices step while body[data-device-shortcut] is set
// (style.css) and drives that step's own pairing buttons, so there is one pairing path.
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
const SETTINGS=[['ftp','FTP (watts)','50','1000','1'],['bikeWeight','Bike weight (lb)','2','110','0.1'],['difficulty','Trainer difficulty (%)','0','100','1'],['crr','Rolling coefficient','0','0.02','0.001']] as const;
// The rider's weight and trainer settings (owner, Dec 24): in view on the front page, not only in Classic.
const riderFields=()=>`<div class="ds-rider"><label class="ds-weight"><span>RIDER WEIGHT</span><span class="ds-field"><input type="number" inputmode="decimal" min="66" max="551" step="0.1" placeholder="Enter" required aria-describedby="dsNeed dsWeightNote"/><i>lb</i></span></label><p class="ds-need" id="dsNeed" hidden></p><button type="button" class="ds-more" aria-expanded="false" aria-controls="dsSettings">Trainer settings</button>
 <div class="ds-settings" id="dsSettings" hidden>${SETTINGS.map(([id,label,min,max,step])=>`<label>${label}<input type="number" inputmode="decimal" data-setting="${id}" min="${min}" max="${max}" step="${step}"/></label>`).join('')}<p id="dsWeightNote">Your weight sets how hard climbs feel. It is used in every game.</p></div></div>`;
export function mountDeviceStart(deps:StartDeps){
 const root=document.createElement('section');
 root.id='deviceStart';root.setAttribute('aria-label','Pair your devices');
 root.innerHTML=`<div class="ds-page"><header class="ds-head"><div><span class="ds-brand">RIDE BREAKAWAY</span><span class="ds-step">STEP 1 OF 2 · CONNECT ONCE, RIDE EVERY GAME</span><h1>PAIR YOUR DEVICES.</h1></div><div class="ds-side">${riderFields()}<span class="ds-online" hidden></span></div></header>
 <div class="ds-cards">${(Object.keys(CARDS) as StartRole[]).map(r=>`<button type="button" class="ds-card" data-role="${r}"><span class="ds-top"><b>${CARDS[r].title}</b><span>${CARDS[r].need}</span></span><span class="ds-mid"><b data-ds="value"></b><span data-ds="unit"></span></span><span class="ds-low"><span class="ds-note" data-ds="note"></span><span class="ds-action" data-ds="action"></span></span></button>`).join('')}</div>
 <footer class="ds-foot"><label class="ds-auto"><input type="checkbox" role="switch"/><i aria-hidden="true"></i>Reconnect these devices automatically</label><div class="ds-go"><button type="button" class="ds-skip">Skip for now</button><button type="button" class="ds-next">CHOOSE YOUR GAME <span aria-hidden="true">→</span></button></div></footer>
 <span class="ds-live" role="status"></span></div>`;
 document.body.append(root);
 const pending=new Set<StartRole>(),tried=new Set<StartRole>(),states=new Map<StartRole,string>();
 const auto=root.querySelector<HTMLInputElement>('.ds-auto input')!,next=root.querySelector<HTMLButtonElement>('.ds-next')!,
  online=root.querySelector<HTMLElement>('.ds-online')!,live=root.querySelector<HTMLElement>('.ds-live')!;
 const weight=root.querySelector<HTMLInputElement>('.ds-weight input')!,more=root.querySelector<HTMLButtonElement>('.ds-more')!,panel=root.querySelector<HTMLElement>('.ds-settings')!;
 const show=(open:boolean)=>{panel.hidden=!open;more.setAttribute('aria-expanded',String(open));};
 more.addEventListener('click',()=>{show(panel.hidden===true);if(!panel.hidden)panel.querySelector('input')?.focus();});
 root.addEventListener('pointerdown',e=>{if(!panel.hidden&&!(e.target as Element).closest('.ds-rider'))show(false);});
 root.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){show(false);more.focus();}if(e.key==='Enter'&&(e.target as Element).matches('.ds-rider input'))(e.target as HTMLInputElement).blur();});
 const need=root.querySelector<HTMLElement>('.ds-need')!,box=root.querySelector<HTMLElement>('.ds-weight')!;
 const ASK='Enter your weight to continue';
 weight.addEventListener('change',()=>{const ok=deps.setWeight(weight.value);need.textContent=ok?ASK:'Enter a weight from 66 to 551 lb';box.toggleAttribute('data-asked',!ok);weight.blur();fields();});
 // No way past this page without a weight (owner, Dec 24): point at the field instead.
 function askWeight(){
  if(need.textContent!==ASK&&need.textContent?.startsWith('Enter a weight')!==true)need.textContent=ASK;
  box.removeAttribute('data-asked');void box.offsetWidth;box.setAttribute('data-asked','');
  live.textContent='';live.textContent=need.textContent;
  root.scrollTo({top:0});weight.focus();
 }
 const leave=()=>{if(deps.weight()===null)askWeight();else deps.done();};
 panel.addEventListener('change',e=>{const input=e.target as HTMLInputElement;if(input.dataset.setting&&input.value!==''&&input.checkValidity())deps.setSetting(input.dataset.setting,input.value);input.value=deps.setting(input.dataset.setting||'');});
 const idle=(input:HTMLInputElement)=>document.activeElement!==input;
 function fields(){
  const lb=deps.weight();
  if(idle(weight)&&weight.value!==String(lb??''))weight.value=String(lb??'');
  box.toggleAttribute('data-empty',lb===null);if(lb!==null)box.removeAttribute('data-asked');
  if(!need.textContent)need.textContent=ASK;need.hidden=lb!==null;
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
 return {paint,root,askWeight};
}
