import './pedalkin-handheld-devices.css';
import {shareTotalPounds,sharedTotalPounds} from './shared-weight';
import {enableSpokemonHandheldFont} from './pedalkin-font-artwork';
import {getSpokemonInputChoice,setSpokemonInputChoice} from './spokemon-input-mode';
import type {SpokemonInputChoice} from './spokemon-input-mode';
import {loadHeartRateZone,saveHeartRateZone,validHeartRateZone} from './pedalkin-heart-rate-mode';

/** 02 Devices — the exact 01 Route console frame, with controls bridged
 * to Breakaway's original BLE and shifting handlers. */
export function mountPedalkinHandheldDevices():void{
 const el=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T|null;
 const required=['connect','connectHr','connectClick','autoBluetooth','drivetrainMode',
  'trainerMode','down','up','goToRide','stepRoute','stepSetup','stepRide','nativeProfile'];
 if(required.some(id=>!el(id)))return;
 const shell=document.createElement('section');
 shell.className='pk-dev-shell';shell.hidden=true;
 shell.setAttribute('aria-label','Pedalkin 02 Devices');
 shell.innerHTML=`
 <div class="pk-dev-stage">
  <img class="pk-dev-art" src="pedalkin/route-v3.svg" alt="Pedalkin handheld console" draggable="false"/>
  <nav class="pk-dev-frame-nav" aria-label="Game navigation">
   <button data-pk-nav="stepRoute" aria-label="01 Route"></button>
   <button data-pk-nav="stepSetup" aria-current="page" aria-label="02 Devices"></button>
   <button data-pk-nav="stepRide" aria-label="03 Ride"></button>
   <button data-pk-nav="nativeProfile" aria-label="Overlay"></button>
  </nav>
  <div class="pk-dev-screen">
   <header class="pk-dev-heading">
    <span class="pk-dev-step">2</span><h1>Connect Your Devices</h1>
    <span class="pk-dev-route-chip">PINE FOREST <span>/</span> <span data-pk-distance>15 MI</span></span>
   </header>
   <div class="pk-dev-columns">
    <section class="pk-dev-column">
     <h2>01 / PAIR DEVICES</h2>
     <div class="pk-dev-device" data-pk-device="trainer">
      <div class="pk-dev-device-heading"><span class="pk-dev-bluetooth">ᛒ</span>
       <div class="pk-dev-device-name"><strong>Smart Trainer</strong><small>FTMS / optional smart-trainer pairing</small></div>
       <span class="pk-dev-tag">OPTIONAL</span></div>
      <button data-pk-action="trainer">CONNECT TRAINER</button>
      <small class="pk-dev-device-status" data-pk-status="trainer">Not connected</small>
     </div>
     <div class="pk-dev-device" data-pk-device="sensor">
      <div class="pk-dev-device-heading"><span class="pk-dev-bluetooth">ᛒ</span>
       <div class="pk-dev-device-name"><strong>Speed / Cadence</strong><small>Bluetooth CSC · speed-only, cadence-only or combined</small></div>
       <span class="pk-dev-tag">OPTIONAL</span></div>
      <button data-pk-action="sensor">CONNECT SENSOR</button>
      <small class="pk-dev-device-status" data-pk-status="sensor">Not connected</small>
      <label class="pk-dev-wheel-label" style="display:flex;gap:8px;align-items:center;font-size:11px;margin-top:4px">WHEEL CIRCUMFERENCE (MM)
       <input data-pk-wheel-mm aria-label="Wheel circumference in millimeters" type="number" min="900" max="3000" step="1" value="2105" style="width:78px;padding:4px"/>
      </label>
     </div>
     <div class="pk-dev-device" data-pk-device="hr">
      <div class="pk-dev-device-heading"><span class="pk-dev-bluetooth">ᛒ</span>
       <div class="pk-dev-device-name"><strong>Heart Rate</strong><small>Bluetooth heart-rate sensor</small></div>
       <span class="pk-dev-tag">OPTIONAL</span></div>
      <button data-pk-action="hr">CONNECT HEART RATE</button>
      <small class="pk-dev-device-status" data-pk-status="hr">Not connected</small>
     </div>
     <div class="pk-dev-device" data-pk-device="click">
      <div class="pk-dev-device-heading"><span class="pk-dev-bluetooth">ᛒ</span>
       <div class="pk-dev-device-name"><strong>Zwift Click</strong><small>Virtual gear controls</small></div>
       <span class="pk-dev-tag">OPTIONAL</span></div>
      <button data-pk-action="click">CONNECT CLICK</button>
      <small class="pk-dev-device-status" data-pk-status="click">Not connected</small>
     </div>
     <p class="pk-dev-optional">Pair manually each session. Automatic Bluetooth reconnection is not available yet.</p>
     <small class="pk-dev-optional">A trainer or cycling movement sensor is required for recorded rides. No hardware is needed for a test ride.</small>
    </section>
    <section class="pk-dev-column">
     <h2>02 / RIDE SETTINGS</h2>
     <div class="pk-dev-settings">
      <label for="pkDevInput">ENCOUNTER INPUT</label>
      <select id="pkDevInput" data-pk-input>
       <option value="auto">AUTO DETECT (RECOMMENDED)</option>
       <option value="power">POWER · WATTS</option>
       <option value="cadence">CADENCE · RPM</option>
       <option value="speed">SPEED · MPH</option>
       <option value="heart-rate">HEART RATE · ZONE 2</option>
      </select>
      <div class="pk-dev-hr-zone" data-pk-hr-zone hidden style="margin:6px 0 8px;padding:8px;border:1px solid #102f36;border-radius:4px">
       <label for="pkDevHrMin">YOUR TARGET HEART RATE (BPM)</label>
       <div style="display:flex;gap:8px;align-items:center">
        <input id="pkDevHrMin" data-pk-hr-min type="number" min="50" max="215" step="1" aria-label="Lower heart-rate target" style="width:72px"/>
        <span>TO</span>
        <input id="pkDevHrMax" data-pk-hr-max type="number" min="55" max="220" step="1" aria-label="Upper heart-rate target" style="width:72px"/>
       </div>
       <small data-pk-hr-error role="status">Set your personal aerobic zone, not a generic age-based estimate. A chest strap is recommended.</small>
      </div>
      <p class="pk-dev-mode-info" data-pk-mode-info aria-live="polite">Choose your encounter input.</p>
      <button class="pk-dev-play-test" data-pk-play-test type="button">PLAY TEST THIS MODE →</button>
      <label for="pkDevShifting">SHIFTING STYLE</label>
      <select id="pkDevShifting" data-pk-shifting><option value="traditional">Traditional Shifting</option><option value="virtual">Virtual Shifting</option></select>
      <label for="pkDevControl">TRAINER CONTROL</label>
      <select id="pkDevControl" data-pk-control><option value="sim">Route Simulation (SIM)</option><option value="erg">Virtual Gears (ERG)</option><option value="target">Fixed Target (ERG)</option></select>
      <div class="pk-dev-target" data-pk-target hidden>
       <label for="pkDevWatts">TARGET POWER (W)</label>
       <div><input id="pkDevWatts" data-pk-watts type="number" min="30" max="1000" step="1"/><button data-pk-action="watts">SET</button></div>
      </div>
      <div class="pk-dev-gear" data-pk-gear>
       <label>VIRTUAL GEAR</label>
       <div class="pk-dev-gear-controls"><button data-pk-action="down" aria-label="Shift down">−</button><output data-pk-gear-value>06 / 24</output><button data-pk-action="up" aria-label="Shift up">+</button></div>
       <label class="pk-dev-mass-label">RIDER + BIKE WEIGHT (LB) <input data-pk-total-mass aria-label="Rider and bicycle combined weight in pounds" type="number" min="90" max="550" step="1" value="220" style="width:84px;margin-left:8px"/></label>
      </div>
      <p class="pk-dev-control-note">SIM follows the actual route grade; virtual shifting uses FTMS power targets. Fixed ERG ignores hills. Original Zwift Click V1 supported.</p>
      <p class="pk-dev-ready" data-pk-ready>● TRAINER OPTIONAL</p>
     </div>
    </section>
   </div>
   <p class="pk-dev-banner" data-pk-banner role="status">● TRAINER OPTIONAL. SKIP TO RIDE ANYTIME.</p>
   <button class="pk-dev-continue" data-pk-action="continue">SKIP TO 03 RIDE <span aria-hidden="true">→</span></button>
  </div>
 </div>`;
 document.body.append(shell);
 void enableSpokemonHandheldFont(shell);
 const q=<T extends Element=HTMLElement>(selector:string)=>shell.querySelector<T>(selector)!;
 const buttons={
  sensor:el<HTMLButtonElement>('connectSpeedCadence'),trainer:el<HTMLButtonElement>('connect')!,hr:el<HTMLButtonElement>('connectHr')!,
  click:el<HTMLButtonElement>('connectClick')!,down:el<HTMLButtonElement>('down')!,
  up:el<HTMLButtonElement>('up')!,watts:el<HTMLButtonElement>('applyErgWatts'),
  continue:el<HTMLButtonElement>('goToRide')!
 };
 const real={
  shifting:el<HTMLSelectElement>('drivetrainMode')!,
  control:el<HTMLSelectElement>('trainerMode')!,
  watts:el<HTMLInputElement>('fixedErgWatts')
 };
 // Real handlers run synchronously during the click, preserving the BLE user gesture.
 shell.querySelectorAll<HTMLButtonElement>('[data-pk-nav]').forEach(btn=>btn.addEventListener('click',()=>{
  el<HTMLButtonElement>(btn.dataset.pkNav||'')?.click();
 }));
 shell.querySelectorAll<HTMLButtonElement>('[data-pk-action]').forEach(btn=>btn.addEventListener('click',()=>{
  const name=btn.dataset.pkAction as keyof typeof buttons;
  if(name==='continue'&&buttons.continue.disabled)return;
  buttons[name]?.click();requestAnimationFrame(refresh);
 }));
 const shifting=q<HTMLSelectElement>('[data-pk-shifting]');
 const control=q<HTMLSelectElement>('[data-pk-control]');
 const mass=q<HTMLInputElement>('[data-pk-total-mass]');
 const circumference=q<HTMLInputElement>('[data-pk-wheel-mm]');
 try{const saved=Number(localStorage.getItem('pedalkin-wheel-mm'));if(saved>=900&&saved<=3000)circumference.value=String(saved);}catch{}
 circumference.addEventListener('change',()=>{
  const mm=Number(circumference.value);
  if(!Number.isFinite(mm)||mm<900||mm>3000){circumference.value='2105';return;}
  try{localStorage.setItem('pedalkin-wheel-mm',String(Math.round(mm)));}catch{}
 });
 try{const saved=Number(localStorage.getItem('pedalkin-total-mass-lb'));if(saved>=90&&saved<=550)mass.value=String(saved);}catch{}
 // One rider weight for every game: Ride Breakaway's shared weight plus the bike weight set there.
 const sharedTotal=sharedTotalPounds();if(sharedTotal!==null)mass.value=String(sharedTotal);
 mass.addEventListener('change',()=>{const lbs=Number(mass.value);if(lbs<90||lbs>550||!Number.isFinite(lbs)){mass.value=String(sharedTotalPounds()??220);return;}try{localStorage.setItem('pedalkin-total-mass-lb',String(lbs));}catch{}shareTotalPounds(lbs);});
 const watts=q<HTMLInputElement>('[data-pk-watts]');
 const input=q<HTMLSelectElement>('[data-pk-input]');
 const hrMin=q<HTMLInputElement>('[data-pk-hr-min]');
 const hrMax=q<HTMLInputElement>('[data-pk-hr-max]');
 const savedHeartZone=loadHeartRateZone();hrMin.value=String(savedHeartZone.min);hrMax.value=String(savedHeartZone.max);
 const saveZone=()=>{
  const min=Number(hrMin.value),max=Number(hrMax.value);
  const valid=validHeartRateZone(min,max);
  q<HTMLElement>('[data-pk-hr-error]').textContent=valid
   ?'Personal aerobic zone saved. Actual pedaling is still required.'
   :'Enter a valid range between 50–220 BPM, at least 5 BPM wide.';
  if(valid)saveHeartRateZone(min,max);
 };
 hrMin.addEventListener('change',saveZone);
 hrMax.addEventListener('change',saveZone);
 input.value=getSpokemonInputChoice();
 input.addEventListener('change',()=>{setSpokemonInputChoice(input.value as SpokemonInputChoice);refresh();});
 q<HTMLButtonElement>('[data-pk-play-test]').addEventListener('click',()=>{
  // No fake BLE data: the test lives entirely inside the game's simulator.
  if(document.body.dataset.rideExperience!=='pedalkin')return;
  buttons.continue.click();
  requestAnimationFrame(()=>window.dispatchEvent(new Event('spokemon:demo-start')));
 });
 const updateSelect=(src:HTMLSelectElement,dest:HTMLSelectElement)=>{
  dest.value=src.value;dest.dispatchEvent(new Event('change',{bubbles:true}));
 };
 shifting.addEventListener('change',()=>updateSelect(shifting,real.shifting));
 control.addEventListener('change',()=>updateSelect(control,real.control));
 watts.addEventListener('change',()=>{
  if(!real.watts)return;
  real.watts.value=watts.value;
  real.watts.dispatchEvent(new Event('input',{bubbles:true}));
  real.watts.dispatchEvent(new Event('change',{bubbles:true}));
 });
 function deviceStatus(which:'trainer'|'hr'|'click'){
  const button=buttons[which];
  const tile=button.closest<HTMLElement>('.setup-device-tile');
  const state=tile?.dataset.connectionState||'';
  const status=tile?.querySelector<HTMLElement>('.setup-connection-indicator')?.textContent?.trim()||'';
  const fallback=which==='hr'?el('hrStatus')?.textContent?.trim():which==='click'?el('clickStatus')?.textContent?.trim():'';
  const connected=state==='connected';
  const pending=state==='connecting'||state==='initializing';
  return {connected,pending,text:status||(connected?'Connected':pending?'Connecting…':fallback||'Not connected')};
 }
 function refresh(){
  if(shell.hidden)return;
  if(document.activeElement!==shifting)shifting.value=real.shifting.value;
  if(document.activeElement!==input)input.value=getSpokemonInputChoice();
  const preferred=getSpokemonInputChoice();
  q<HTMLElement>('[data-pk-hr-zone]').hidden=preferred!=='heart-rate';
  const sensorState=(el('speedCadenceStatus')?.textContent||'Not connected').trim();
  q<HTMLElement>('[data-pk-status="sensor"]').textContent=sensorState;
  const sensorReady=document.body.dataset.spokemonCscReady==='true';
  q<HTMLElement>('[data-pk-device="sensor"]').dataset.state=sensorReady?'connected':'disconnected';
  q<HTMLButtonElement>('[data-pk-action="sensor"]').textContent=sensorReady?'SENSOR READY ✓':'CONNECT SENSOR';
  q<HTMLElement>('[data-pk-mode-info]').textContent=preferred==='heart-rate'
   ?'Heart-rate Zone 2 targets (BPM). Pair a HR monitor and power/cadence/speed source to prove movement; HR alone cannot move the bike.'
   :preferred==='power'
   ?'Power targets (W). Trainer or power meter required for real rides.'
   :preferred==='cadence'
    ?'Cadence targets (RPM). Cadence sensor alone works; distance is estimated without speed.'
    :preferred==='speed'
     ?'Speed targets (MPH). A wheel speed sensor alone works; distance uses wheel circumference. No fabricated cadence or watts.'
     :'Auto: measured power first, cadence second, wheel speed third.';
  q<HTMLButtonElement>('[data-pk-play-test]').textContent=
   'PLAY TEST '+(preferred==='heart-rate'?'HEART RATE':preferred==='power'?'POWER':preferred==='speed'?'SPEED':'CADENCE')+' →';
  if(document.activeElement!==control)control.value=real.control.value;
  if(real.watts&&document.activeElement!==watts)watts.value=real.watts.value;
  q<HTMLElement>('[data-pk-target]').hidden=control.value!=='target';
  q<HTMLElement>('[data-pk-gear]').hidden=shifting.value!=='virtual';
  const gear=Number(el('gear')?.textContent?.replace(/[^0-9]/g,'')||'');
  q<HTMLElement>('[data-pk-gear-value]').textContent=
   Number.isInteger(gear)&&gear>=1&&gear<=24?String(gear).padStart(2,'0')+' / 24':'— / 24';
  for(const kind of ['trainer','hr','click'] as const){
   const state=deviceStatus(kind);
   q<HTMLElement>('[data-pk-status="'+kind+'"]').textContent=state.text;
   q<HTMLElement>('[data-pk-device="'+kind+'"]').dataset.state=state.connected?'connected':state.pending?'connecting':'disconnected';
   const button=q<HTMLButtonElement>('[data-pk-action="'+kind+'"]');
   button.textContent=state.connected?'CONNECTED ✓':state.pending?'CONNECTING…':kind==='trainer'?'CONNECT TRAINER':kind==='hr'?'CONNECT HEART RATE':'CONNECT CLICK';
   button.disabled=state.pending;
  }
  const trainerConnected=deviceStatus('trainer').connected;
  const sensorConnected=document.body.dataset.spokemonCscReady==='true';
  const next=q<HTMLButtonElement>('[data-pk-action="continue"]');
  next.disabled=false;
  next.innerHTML=trainerConnected||sensorConnected?'READY TO RIDE! <span aria-hidden="true">→</span>':'SKIP DEVICES — 03 RIDE <span aria-hidden="true">→</span>';
  q<HTMLElement>('[data-pk-ready]').textContent=trainerConnected?'● TRAINER READY':sensorConnected?'● SENSORS READY':'● DEVICE OPTIONAL';
  q<HTMLElement>('[data-pk-ready]').dataset.ready=String(trainerConnected||sensorConnected);
  q<HTMLElement>('[data-pk-banner]').textContent=trainerConnected?'✓ TRAINER CONNECTED. READY FOR THE NEXT STEP.':sensorConnected?'✓ CYCLING SENSOR CONNECTED. READY TO RIDE.':'● NO TRAINER REQUIRED — SELECT A MODE OR PLAY TEST.';
  q<HTMLElement>('[data-pk-distance]').textContent=(el<HTMLInputElement>('generatedMiles')?.value||'—')+' MI';
 }
 function sync(){
  const active=document.body.dataset.rideExperience==='pedalkin'&&document.body.dataset.breakawayScreen==='setup';
  shell.hidden=!active;document.body.classList.toggle('pk-dev-active',active);
  if(active)refresh();
 }
 new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['data-ride-experience','data-breakaway-screen']});
 window.setInterval(()=>{if(!shell.hidden)refresh();},650);
 sync();
}
