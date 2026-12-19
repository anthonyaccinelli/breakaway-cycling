import './spindlkin-welcome-preview.css';
import {SAVE_ROUTE_AFTER_SLOT_CHANGE_KEY} from './spindlkin-save-slots';

/** Opt-in design review only. The existing Route/Devices/Ride runtime is untouched. */
export function mountSpindlkinWelcomePreview():void {
 const params=new URLSearchParams(location.search);
 const host=location.hostname;
 // On deployed sites, the approved welcome is the first screen. Developer
 // browser tests and dedicated gameplay previews retain direct entry.
 const local=host==='localhost'||host==='127.0.0.1';
 const explicitlyEnabled=params.get('welcomePreview')==='1';
 const explicitlyDisabled=params.get('welcomePreview')==='0';
 const gameplayPreview=params.has('pedalkinPreview')||params.has('artboard')||params.has('corruptionLab')||params.has('hardwarePurificationTest');
 // After a slot switch the page must reload before any game module resumes,
 // but should continue to Route instead of returning to the home overlay.
 try{if(sessionStorage.getItem(SAVE_ROUTE_AFTER_SLOT_CHANGE_KEY)==='1'){
  sessionStorage.removeItem(SAVE_ROUTE_AFTER_SLOT_CHANGE_KEY);
  return;
 }}catch{}
 if(!explicitlyEnabled&&(local||explicitlyDisabled||gameplayPreview))return;
 const shell=document.createElement('section');
 shell.id='spindlkin-welcome-preview';
 shell.setAttribute('role','dialog');
 shell.setAttribute('aria-modal','true');
 shell.setAttribute('aria-label','Welcome to Spindlkin');
 shell.innerHTML=`
  <div class="sw-scene" aria-hidden="true"></div>
  <div class="sw-vignette" aria-hidden="true"></div>
  <div class="sw-content">
   <div class="sw-top"><span>✦ A CYCLING ADVENTURE ✦</span><span>PINE FOREST · CHAPTER 01</span></div>
   <div class="sw-hero">
    <div class="sw-stamp">A WORLD THAT MOVES WITH YOU</div>
    <h1>SPINDLKIN</h1>
    <p class="sw-tagline">Every adventure begins with a pedal.</p>
    <p class="sw-intro">Ride through enchanted landscapes. Meet curious creatures.<br>Build trust through steady movement and make new friends.</p>
   </div>
   <div class="sw-rules" aria-label="How Spindlkin works">
    <article><span class="sw-number">01</span><span class="sw-icon">♧</span><h2>EXPLORE</h2><p>Your movement carries you through the world.</p></article>
    <article><span class="sw-number">02</span><span class="sw-icon">♡</span><h2>BEFRIEND</h2><p>Stay in the target effort range to earn trust.</p></article>
    <article><span class="sw-number">03</span><span class="sw-icon">✧</span><h2>COLLECT</h2><p>Discover unique Spindlkin and grow your collection.</p></article>
   </div>
   <div class="sw-actions">
    <button type="button" class="sw-primary" data-sw-action="begin">BEGIN ADVENTURE <span aria-hidden="true">›</span></button>
    <button type="button" class="sw-secondary" data-sw-action="help">HOW TO PLAY</button>
    <a class="sw-secondary sw-home" data-sw-action="home" href="${/^\/spindlkin/i.test(location.pathname)?'/':'https://ridebreakaway.com/'}">⌂ RIDE BREAKAWAY HOME</a>
   </div>
   <p class="sw-footnote">Works with compatible cycling trainers and speed, cadence or power sensors.<br>Continue to Route → Devices → Ride to get started.</p>
  </div>
  <div class="sw-help" hidden role="region" aria-label="How to play Spindlkin">
   <header class="sw-help-header"><span class="sw-help-chapter">PINE FOREST · THE FIRST ENCOUNTER</span><h2>HOW TO PLAY</h2><button type="button" data-sw-action="close-help-icon" aria-label="Close How to Play">×</button></header>
   <div class="sw-demo" aria-label="Animated tutorial of Dear encounter and the Tame Gauge. Illustrative effort values; this is not a real ride.">
    <div class="sw-demo-heading"><span>MEET DEAR · A GENTLE SPINDLKIN</span><span class="sw-demo-time">8 SECOND LOOP · ILLUSTRATION</span></div>
    <div class="sw-demo-world">
     <img class="sw-demo-dear" src="pedalkin/creatures/dear.png" alt="Dear, the illustrated Pine Forest Spindlkin" width="400" height="400"/>
     <div class="sw-demo-prompt"><span class="sw-demo-intro">A GENTLE DEAR APPEARED!</span><span class="sw-demo-tamed">DEAR BEFRIENDED! ★</span></div>
    </div>
    <div class="sw-demo-hud">
     <div class="sw-demo-readout"><span>YOUR EFFORT</span><strong class="sw-demo-watts"><span class="sw-watt-low">128 W</span><span class="sw-watt-steady">165 W</span><span class="sw-watt-high">192 W</span></strong><span>TARGET 148–178 W</span></div>
     <div class="sw-demo-gauge" aria-label="Effort bar: yellow too low, green target, red too high"><div class="sw-demo-low"></div><div class="sw-demo-good"></div><div class="sw-demo-high"></div><div class="sw-demo-needle"></div></div>
     <div class="sw-demo-progress-label"><span>TAME GAUGE</span><span class="sw-demo-progress-status">STAY IN GREEN TO BUILD TRUST</span></div>
     <div class="sw-demo-progress"><div class="sw-demo-progress-fill"></div></div>
    </div>
    <div class="sw-demo-controls"><span>Illustrative effort values · No real ride or device connected</span><button type="button" data-sw-action="pause-demo" aria-pressed="false">PAUSE</button><button type="button" data-sw-action="replay-demo">REPLAY ↻</button></div>
   </div>
   <ol class="sw-help-steps">
    <li><strong>01 · CHOOSE A ROUTE</strong><span>Create terrain, try Surprise Me, or import GPX.</span></li>
    <li><strong>02 · CONNECT DEVICES</strong><span>Pair your compatible trainer or cycling sensor.</span></li>
    <li><strong>03 · START PEDALING</strong><span>Explore Pine Forest and meet Spindlkin.</span></li>
    <li><strong>04 · BEFRIEND CREATURES</strong><span>Hold steady in the green target zone to earn trust.</span></li>
   </ol>
   <footer class="sw-help-footer"><span>Bluetooth pairing: supported browsers include desktop Chrome and Edge. This tutorial does not start a ride.</span><button type="button" class="sw-primary" data-sw-action="close-help">BACK TO WELCOME</button></footer>
  </div>
 `;
 document.body.append(shell);
 const begin=shell.querySelector<HTMLButtonElement>('[data-sw-action="begin"]')!;
 const help=shell.querySelector<HTMLElement>('.sw-help')!;
 const content=shell.querySelector<HTMLElement>('.sw-content')!;
 const helpButton=shell.querySelector<HTMLButtonElement>('[data-sw-action="help"]')!;
 const closeButton=shell.querySelector<HTMLButtonElement>('[data-sw-action="close-help"]')!;
 const animation=shell.querySelector<HTMLElement>('.sw-demo')!;
 const pauseDemo=shell.querySelector<HTMLButtonElement>('[data-sw-action="pause-demo"]')!;
 pauseDemo.addEventListener('click',()=>{
  const paused=animation.classList.toggle('sw-demo-paused');
  pauseDemo.textContent=paused?'PLAY':'PAUSE';
  pauseDemo.setAttribute('aria-pressed',String(paused));
 });
 shell.querySelector<HTMLButtonElement>('[data-sw-action="replay-demo"]')!.addEventListener('click',()=>{
  animation.classList.remove('sw-demo-paused');
  pauseDemo.textContent='PAUSE';pauseDemo.setAttribute('aria-pressed','false');
  animation.classList.remove('sw-demo-active');
  void animation.offsetWidth;
  animation.classList.add('sw-demo-active');
 });
 animation.classList.add('sw-demo-active');
 const showHelp=(open:boolean)=>{content.hidden=open;help.hidden=!open;(open?closeButton:helpButton).focus();};
 helpButton.addEventListener('click',()=>showHelp(true));
 closeButton.addEventListener('click',()=>showHelp(false));
 shell.querySelector<HTMLButtonElement>('[data-sw-action="close-help-icon"]')!.addEventListener('click',()=>showHelp(false));
 begin.addEventListener('click',()=>{
  // Return to the already-mounted original app. No ride, trainer or save changes.
  shell.remove();
  document.getElementById('stepRoute')?.click();
 });
 begin.focus();
}
