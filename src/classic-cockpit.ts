import './classic-cockpit.css';
import './classic-companion-preview.css';

/** Arrange the existing Classic controls in the shared cockpit layout. */
export function mountClassicCockpit():void {
 const get=(id:string)=>document.getElementById(id);
 const route=get('screenRoute'),setup=get('screenSetup'),ride=get('screenRide');
 const rideView=ride?.querySelector<HTMLElement>('.ride-screen-content');
 const dashboard=ride?.querySelector<HTMLElement>('.ride-dashboard');
 const profile=get('profileSection');
 const metrics=dashboard?.querySelector<HTMLElement>('.metrics');
 const actions=profile?.querySelector<HTMLElement>('.profile-ride-actions');
 const survivalPanel=ride?.querySelector<HTMLElement>(':scope > .survive-beta');
 const previousSurvivalDisplay=survivalPanel?.style.getPropertyValue('display')||'';
 const previousSurvivalPriority=survivalPanel?.style.getPropertyPriority('display')||'';
 if(!route||!setup||!ride||!rideView||!dashboard||!profile||!metrics||!actions)return;
 const originalMetrics=Array.from(metrics.children);
 const buttons=['start','rideFinishNow','inspectReset'].map(get).filter((item):item is HTMLElement=>!!item);
 const header=document.createElement('header');
 header.className='sc-masthead';
 header.innerHTML='<div class="sc-head"><div class="sc-brand"><small>SPOKEBOUND / ORIGINAL MODE</small><strong>CLASSIC<span class="sc-brand-mark"> / 01</span></strong></div><nav class="sc-tabs" aria-label="Classic navigation"><button type="button" data-cc-step="route">01 ROUTE</button><button type="button" data-cc-step="setup">02 DEVICES</button><button type="button" data-cc-step="ride">03 RIDE</button><button type="button" data-cc-step="overlay">OVERLAY ↗</button></nav><div class="sc-head-right"><div class="sc-phase"><i aria-hidden="true"></i><span>YOUR RIDE</span></div><button type="button" class="sc-mode-change" id="ccModeChange">CHANGE MODE</button></div></div><div class="sc-subhead"><strong id="ccTitle">BUILD YOUR ROUTE</strong><span>CREATE. CONNECT. RIDE.</span></div>';
 const status=document.createElement('section');
 status.className='cc-status';
 status.setAttribute('aria-label','Route status');
 status.innerHTML='<div><small>DISTANCE REMAINING</small><strong id="ccRemaining">—</strong><span>MI</span></div><div><small>ELEVATION GAIN</small><strong id="ccGain">—</strong><span>FT</span></div><div><small>ESTIMATED TIME LEFT</small><strong id="ccEta">—</strong></div>';
 const hidden=document.createElement('div');hidden.hidden=true;hidden.className='sc-meter-storage';
 const gear=document.createElement('div');gear.className='metric sc-gear-metric';gear.innerHTML='<b id="ccGear">—</b><small>Virtual gear</small>';
 const grade=document.createElement('div');grade.className='metric';grade.innerHTML='<b id="ccGrade">—</b><small>Grade</small>';
 const footer=document.createElement('div');footer.className='sc-ride-controls';footer.innerHTML='<span class="sc-ride-control-label">RIDE CONTROLS</span>';
 const arrangement=['power','heartRate','cadence','speed','elapsedTime','distance'];
 const cells=arrangement.map(id=>get(id)?.closest<HTMLElement>('.metric')).filter((node):node is HTMLElement=>!!node);
 const gainCell=get('totalGain')?.closest<HTMLElement>('.metric');
 const remainingCell=get('remaining')?.closest<HTMLElement>('.metric');
 const active=()=>((document.body.dataset.rideExperience==='classic'&&document.body.dataset.breakawayScreen!=='home')||(document.body.dataset.rideExperience==='pedalkin'&&document.body.dataset.breakawayScreen==='route'))&&document.body.dataset.deviceShortcut!=='true';
 function mount(){
  if(document.body.classList.contains('cc-cockpit-mounted'))return;
  document.body.classList.add('cc-cockpit-mounted');
  survivalPanel?.style.setProperty('display','none','important');
  for(const cell of cells)metrics!.append(cell);
  // Keep eight tiles while the duplicated route values live in the status bar.
  if(gainCell)hidden.append(gainCell);
  metrics!.append(grade);
  metrics!.append(gear);
  if(remainingCell)hidden.append(remainingCell);
  dashboard!.append(hidden);
  rideView!.insertBefore(status,dashboard!);
  rideView!.append(footer);
  placeWorkoutBar();
  for(const button of buttons)footer.append(button);
 }
 function unmount(){
  if(!document.body.classList.contains('cc-cockpit-mounted'))return;
  document.body.classList.remove('cc-cockpit-mounted');header.remove();status.remove();footer.remove();
  if(survivalPanel){if(previousSurvivalDisplay)survivalPanel.style.setProperty('display',previousSurvivalDisplay,previousSurvivalPriority);else survivalPanel.style.removeProperty('display');}
  for(const button of buttons)actions!.append(button);
  const bar=get('workoutHud');if(bar&&bar.parentElement===rideView)document.body.append(bar);
  for(const cell of originalMetrics)metrics!.append(cell);
  gear.remove();grade.remove();hidden.remove();
 }
 /** The workout bar leads the ride screen, above the elevation profile. */
 function placeWorkoutBar(){const bar=get('workoutHud');if(bar&&rideView!.firstElementChild!==bar)rideView!.prepend(bar);}
 function readouts(){
  const text=(id:string)=>(get(id)?.textContent||'—').trim();
  const set=(id:string,value:string)=>{const node=get(id);if(node&&node.textContent!==value)node.textContent=value;};
  set('ccRemaining',text('remaining'));set('ccGain',text('totalGain'));set('ccGear',text('profileBarGear'));set('ccGrade',text('profileBarGrade'));
  const distance=Number.parseFloat(text('remaining')),speed=Number.parseFloat(text('speed'));
  const minutes=Number.isFinite(distance)&&Number.isFinite(speed)&&speed>=1?Math.ceil(distance/speed*60):null;
  set('ccEta',minutes===null?'—':Math.floor(minutes/60)+'h '+String(minutes%60).padStart(2,'0')+'m');
 }
 function sync(){
  if(!active()){unmount();return;}
  mount();
  const screen=document.body.dataset.breakawayScreen;
  const host=screen==='setup'?setup:screen==='ride'?ride:route;
  if(header.parentElement!==host)host!.prepend(header);
  const brandLabel=header.querySelector<HTMLElement>('.sc-brand small');
  if(brandLabel)brandLabel.textContent=document.body.dataset.rideExperience==='pedalkin'?'PEDALKIN / CREATURE COLLECTOR':'SPOKEBOUND / CLASSIC MODE';
  const title=get('ccTitle');if(title)title.textContent=screen==='setup'?'connect your trainer':screen==='ride'?'enjoy the ride':'create your route';
  const overlayTab=header.querySelector<HTMLButtonElement>('[data-cc-step="overlay"]');
  if(overlayTab)overlayTab.textContent='OVERLAY';
  header.querySelectorAll<HTMLButtonElement>('[data-cc-step]').forEach(button=>{
   const selected=button.dataset.ccStep===screen;button.classList.toggle('sc-active',selected);button.setAttribute('aria-current',selected?'page':'false');
  });
  placeWorkoutBar();readouts();
 }
 header.addEventListener('click',event=>{
  const button=(event.target as HTMLElement).closest<HTMLButtonElement>('[data-cc-step]');
  if(!button)return;
  const step=button.dataset.ccStep;
  if(step==='overlay'&&document.body.dataset.rideExperience==='classic'){
   // A menu of overlay layouts rather than opening one straight away.
   button.setAttribute('aria-haspopup','dialog');
   document.dispatchEvent(new CustomEvent('spokebound:overlay-menu',{detail:{anchor:button}}));
   return;
  }
  const id=step==='overlay'?'nativeProfile':step==='route'?'stepRoute':step==='setup'?'stepSetup':'stepRide';
  (get(id) as HTMLButtonElement|null)?.click();
 });
 header.querySelector('#ccModeChange')?.addEventListener('click',()=>(get('modeHomeButton') as HTMLButtonElement|null)?.click());
 const observer=new MutationObserver(sync);observer.observe(document.body,{attributes:true,attributeFilter:['data-ride-experience','data-breakaway-screen','data-device-shortcut']});
 const readoutObserver=new MutationObserver(readouts);
 for(const id of ['profileBarGear','profileBarGrade','remaining','totalGain','speed']){const node=get(id);if(node)readoutObserver.observe(node,{childList:true,characterData:true,subtree:true});}
 sync();
}
