import './pedalkin-combined.css';
import {looksLikeRouteCode,readRouteCode} from './route-code';
import {bindAuthoredPanelHover} from './spindlkin-svg-hover';
import {applyMinecraftFontToArtwork} from './spindlkin-svg-font';
import {BIOME_LABEL,describeJourney,normalizedBiome,normalizedMode} from './spindlkin-biome-journey';
import type {BiomeMode,BiomeTimeline} from './spindlkin-biome-journey';

/** Full-screen Ride + Devices shell. All actions delegate to standalone.ts.
 * No duplicate route generator, simulated Bluetooth device or ride recorder.
 */
export function mountCombinedRideDevices():void {
 const get=(id:string)=>document.getElementById(id);
 const root=get('screenRoute'); if(!root)return;
 const shell=document.createElement('section');shell.className='pk-combined';shell.hidden=true;
 const modeKey='spindlkin-generated-biome-mode-v1';
 let selectedMode:BiomeMode='single';
 // Whether the rider has ever picked a mode: until then an endless ride is a Biome Journey.
 const chosen=()=>{document.body.dataset.spindlkinBiomeModeChosen='1';};
 try{const kept=localStorage.getItem(modeKey);selectedMode=normalizedMode(kept);if(kept!==null)chosen();}catch{}
 document.body.dataset.spindlkinBiomeMode=selectedMode;
 document.body.dataset.spindlkinStartingBiome='forest';

 const exactSubmittedArtwork=new URLSearchParams(location.search).get('artboard')!=='legacy';
 const artUrl=new URL(exactSubmittedArtwork?'pedalkin/SETUP_EXPLORE_ENCOUNTER_RouteDevices.svg':'pedalkin/combined-ride-devices.svg',document.baseURI).pathname;
 if(exactSubmittedArtwork)shell.classList.add('pk-combined--exact');
 shell.setAttribute('aria-label','Pedalkin combined ride and device setup');
 shell.innerHTML=`
 <div class="pk-combined-stage">
 ${exactSubmittedArtwork
  ?'<object class="pk-combined-art" type="image/svg+xml" data="'+artUrl+'" aria-label="Exact Route and Devices Illustrator artboard"></object>'
  :'<img class="pk-combined-art" src="'+artUrl+'" draggable="false" alt=""/>'}
 <div class="pk-combined-layer">
 <div class="pk-combined-profile" data-combined-chart aria-label="Route elevation profile"></div>
 <select class="pk-combined-field" style="${exactSubmittedArtwork?'--x:249.2;--y:582.4;--w:180.2;--h:40.7':'--x:253;--y:587;--w:180;--h:41'}" data-combined-biome aria-label="Biome"><option value="pine">Pine Forest</option><option value="coast">Coast</option><option value="mountain">Mountains</option><option value="desert">High Desert</option><option value="epic">Epic Climb</option></select>
 <input class="pk-combined-field" style="${exactSubmittedArtwork?'--x:249.2;--y:637.4;--w:180.2;--h:40.7':'--x:253;--y:643;--w:180;--h:41'}" data-combined-miles aria-label="Route distance in miles" type="number" min="0.1" max="1000" step="0.1"/>
 <input class="pk-combined-field" style="${exactSubmittedArtwork?'--x:249.2;--y:692.3;--w:180.2;--h:40.7':'--x:253;--y:698;--w:180;--h:41'}" data-combined-gain aria-label="Total elevation gain in feet" type="number" min="0" max="30000" step="1" placeholder="Auto"/>
 <input class="pk-combined-field" style="${exactSubmittedArtwork?'--x:249.2;--y:747.2;--w:180.2;--h:40.7':'--x:253;--y:753;--w:180;--h:41'}" data-combined-seed aria-label="Route seed. Paste a seed and press Enter to load the route." type="text" maxlength="40" autocomplete="off" spellcheck="false" placeholder="Auto"/>

 <button class="pk-combined-hit" style="--x:487;--y:422;--w:444;--h:131" data-combined-action="generate" aria-label="Generate route"></button>
 <button class="pk-combined-hit" style="--x:487;--y:570;--w:444;--h:88" data-combined-action="surprise" aria-label="Surprise Me"></button>
 <button class="pk-combined-hit" style="--x:487;--y:676;--w:213;--h:88" data-combined-action="endless" aria-label="Endless route"></button>
 <button class="pk-combined-hit" style="--x:718;--y:676;--w:213;--h:88" data-combined-action="gpx" aria-label="Upload GPX"></button>
 <button class="pk-combined-hit" style="--x:487;--y:781;--w:213;--h:88" data-combined-mode="single" type="button" aria-label="Generated route: Single Biome" aria-pressed="false" title="Keep the entire generated route in your selected biome"></button>
 <button class="pk-combined-hit" style="--x:718;--y:781;--w:213;--h:88" data-combined-mode="journey" type="button" aria-label="Generated route: Biome Journey" aria-pressed="false" title="Build a seeded journey between neighboring biomes"></button>
 <div class="pk-combined-biome-summary" data-combined-biome-summary aria-live="polite">SINGLE BIOME · PINE FOREST</div>
 <button class="pk-combined-hit" style="--x:27;--y:894;--w:903;--h:160" data-combined-action="devices" aria-label="Connect your devices"></button>
 <button class="pk-combined-hit" style="--x:987;--y:892;--w:904;--h:162" data-combined-action="start" aria-label="Start adventure once a sensor is connected"></button>
 <button class="pk-combined-device" style="--x:987;--y:128;--w:273;--h:266" data-combined-device="trainer" aria-label="Pair trainer"><span class="pk-combined-state" data-combined-state="trainer">NOT CONNECTED</span><small data-combined-label="trainer">TAP TO PAIR</small></button>
 <button class="pk-combined-device" style="--x:1279;--y:128;--w:273;--h:266" data-combined-device="hr" aria-label="Pair heart rate"><span class="pk-combined-state" data-combined-state="hr">NOT CONNECTED</span><small data-combined-label="hr">TAP TO PAIR</small></button>
 <button class="pk-combined-device" style="--x:987;--y:422;--w:273;--h:266" data-combined-device="cadence" aria-label="Pair speed or cadence sensor"><span class="pk-combined-state" data-combined-state="cadence">NOT CONNECTED</span><small data-combined-label="cadence">TAP TO PAIR</small></button>
 <button class="pk-combined-device" style="--x:1279;--y:422;--w:273;--h:266" data-combined-device="power" aria-label="Power source"><span class="pk-combined-state" data-combined-state="power">NOT CONNECTED</span><small data-combined-label="power">FROM TRAINER</small></button>
 <button class="pk-combined-device" style="--x:987;--y:716;--w:565;--h:151" data-combined-device="shifting" aria-label="Pair Zwift Click"><span class="pk-combined-state" data-combined-state="shifting">NOT CONNECTED</span></button>
 <div class="pk-combined-ready" data-combined-ready>NOT READY</div>
 <div class="pk-combined-message" data-combined-message>CONNECT ONE ACTIVITY SENSOR TO BEGIN</div>
 <div class="pk-combined-checks" data-combined-checks></div>
 <div class="pk-combined-notice" role="status" aria-live="polite" data-combined-notice></div>

 </div></div>`;
 document.body.append(shell);
 const modeButtons=Array.from(shell.querySelectorAll<HTMLButtonElement>('[data-combined-mode]'));
 function syncMode(){
  modeButtons.forEach(button=>{
   button.setAttribute('aria-pressed',String(button.dataset.combinedMode===selectedMode));
   button.dispatchEvent(new Event('spindlkin:mode-sync'));
  });
 }
 syncMode();
 if(exactSubmittedArtwork){
  const artwork=shell.querySelector<HTMLObjectElement>('object.pk-combined-art');
  artwork?.addEventListener('load',()=>{
   // Remove only the SVG's provisional pale-green elevation silhouette.
   // The original uploaded Illustrator file stays intact on disk.
   const svg=artwork.contentDocument?.documentElement;
   if(svg?.localName==='svg'){
    svg.querySelector<SVGPathElement>('path.st27[d^="M27.6"]')?.setAttribute('visibility','hidden');
    // All six Illustrator device-icon images reference files that were not
    // exported. Hide broken links in the rendered preview, not the source SVG.
    svg.querySelectorAll('image').forEach(icon=>icon.setAttribute('visibility','hidden'));
    // Relabel only the two unused COMING SOON tiles in the rendered SVG.
    // Original illustrator SVG files, tile geometry and typography stay intact.
    for(const [transform,label,x] of [
     ['translate(496.5 835.1)','SINGLE BIOME',593.7],
     ['translate(729.9 835.1)','BIOME JOURNEY',824.6]
    ] as const){
     const node=svg.querySelector<SVGTextElement>('text[transform="'+transform+'"]');
     if(!node)continue;
     node.setAttribute('transform','translate('+x+' 835.1)');
     node.setAttribute('text-anchor','middle');
     node.style.fontSize='22px';
     const tspan=node.querySelector('tspan');
     if(tspan){tspan.textContent=label;tspan.setAttribute('x','0');}
     else node.textContent=label;
    }
    // Hover highlights exactly the Illustrator rectangle under the existing
    // clickable hit target; no overlay border or new artwork is introduced.
    applyMinecraftFontToArtwork(svg as unknown as SVGSVGElement);
    bindAuthoredPanelHover(shell,svg as unknown as SVGSVGElement);
    syncMode();
    // Reveal only after missing PNG links, font and hover are sanitized.
    shell.classList.add('pk-artwork-ready');
   }
  });
 }
 const q=<T extends Element=HTMLElement>(selector:string)=>shell.querySelector<T>(selector)!;
 const biomeSelect=q<HTMLSelectElement>('[data-combined-biome]');
 biomeSelect.addEventListener('change',()=>{
  // The epic climb, coast to snow, is picked here too: one road, so it overrides the two modes.
  const epic=biomeSelect.value==='epic',selected=biomeSelect.value==='pine'?'forest':epic?'coast':biomeSelect.value;
  document.body.dataset.spindlkinStartingBiome=normalizedBiome(selected);
  document.body.dataset.spindlkinBiomeMode=epic?'epic':selectedMode;
  q<HTMLElement>('[data-combined-biome-summary]').textContent=epic?'EPIC CLIMB · COAST TO SNOW':'START · '+BIOME_LABEL[normalizedBiome(selected)];
  window.dispatchEvent(new Event('spindlkin:biome-selection-change'));
 });
 modeButtons.forEach(button=>button.addEventListener('click',()=>{
  selectedMode=normalizedMode(button.dataset.combinedMode);
  chosen();
  document.body.dataset.spindlkinBiomeMode=selectedMode;
  if(biomeSelect.value==='epic')biomeSelect.value='coast';
  try{localStorage.setItem(modeKey,selectedMode);}catch{}
  syncMode();
  window.dispatchEvent(new Event('spindlkin:biome-selection-change'));
 }));
 window.addEventListener('spindlkin:biome-mode-restored',(event:Event)=>{
  const detail=(event as CustomEvent<{mode:BiomeMode;startBiome:string;keep?:boolean}>).detail;
  const mode=normalizedMode(detail?.mode);
  if(mode!=='epic')selectedMode=mode;
  document.body.dataset.spindlkinBiomeMode=mode;
  const biome=normalizedBiome(detail?.startBiome);
  document.body.dataset.spindlkinStartingBiome=biome;
  biomeSelect.value=mode==='epic'?'epic':biome==='forest'?'pine':biome;
  if(detail?.keep!==false&&mode!=='epic')try{localStorage.setItem(modeKey,selectedMode);}catch{}
  syncMode();
 });
 window.addEventListener('spindlkin:biome-plan',(event:Event)=>{
  const detail=(event as CustomEvent<{timeline?:BiomeTimeline;terrain:string}>).detail;
  const timeline=detail?.timeline;
  const summary=detail?.terrain==='GPX'?'GPX · FOREST (AUTO MAPPING LATER)':
   timeline?.mode==='epic'?'EPIC CLIMB · COAST TO SNOW':
   timeline?.mode==='journey'&&timeline.stops.length>1?
   'BIOME JOURNEY · '+BIOME_LABEL[timeline.startBiome]+' → '+BIOME_LABEL[timeline.stops[1].biome]+' AT '+(timeline.stops[1].startMeters/1609.344).toFixed(1)+' MI':
   timeline?describeJourney(timeline):'PINE FOREST';
  q<HTMLElement>('[data-combined-biome-summary]').textContent=summary;
 });

 const original={miles:get('generatedMiles') as HTMLInputElement, gain:get('generatedGain') as HTMLInputElement, seed:get('generatedSeed') as HTMLInputElement,chart:get('studioLiveChart')};
 const inputs=[['miles',original.miles],['seed',original.seed]] as const;
 for(const [name,real] of inputs){
  const input=q<HTMLInputElement>('[data-combined-'+name+']');
  input.value=real.value;
  input.addEventListener('input',()=>{real.value=input.value;real.dispatchEvent(new Event('input',{bubbles:true}));});
  real.addEventListener('change',()=>{if(document.activeElement!==input)input.value=real.value;});
 }
 // Ascent is both a requested target (when edited) and the actual calculated
 // route gain (after generation). Never copy the computed number into
 // generatedGain: that input is the optional manual override in the engine.
 const ascentInput=q<HTMLInputElement>('[data-combined-gain]');
 const routeGain=get('studioPreviewGain');
 function syncAscent(){
  if(document.activeElement===ascentInput)return;
  const match=routeGain?.textContent?.trim().match(/^([\d,]+)\s*ft$/i);
  ascentInput.value=match?match[1].replaceAll(',',''):original.gain.value;
 }
 ascentInput.addEventListener('input',()=>{
  original.gain.value=ascentInput.value;
  original.gain.dispatchEvent(new Event('input',{bubbles:true}));
 });
 original.gain.addEventListener('change',syncAscent);
 // Seed is an action, not a passive field: Enter restores the exact route
 // saved with that seed, including distance, terrain and ascent settings.
 const seedField=q<HTMLInputElement>('[data-combined-seed]');
 const fitSeed=()=>seedField.toggleAttribute('data-long',seedField.value.length>10);
 for(const type of ['input','blur'])seedField.addEventListener(type,fitSeed);
 original.seed.addEventListener('change',()=>setTimeout(fitSeed));
 seedField.addEventListener('keydown',event=>{
  if(event.key!=='Enter')return;
  event.preventDefault();
  const seed=Number(seedField.value),shared=looksLikeRouteCode(seedField.value);
  if(shared){const read=readRouteCode(seedField.value,'spindlkin');if('error' in read){announce(read.error);return;}}
  else if(!Number.isInteger(seed)||seed<1||seed>1000000000){
   announce('Enter a valid seed between 1 and 1,000,000,000.');
   return;
  }
  original.seed.value=shared?seedField.value.trim():String(seed);
  original.seed.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
  requestAnimationFrame(refresh);
 });

 function announce(message:string){const n=q<HTMLElement>('[data-combined-notice]');n.textContent=message;}
 function click(id:string){get(id)?.click();}
 // UPLOAD GPX asks first: a file, or the route catalogue (owner, Dec 30).
 const routes:{[key:string]:string}={generate:'generateRoute',surprise:'surpriseRoute',endless:'endlessRoute',gpx:'routeSource'};
 shell.querySelectorAll<HTMLButtonElement>('[data-combined-action]').forEach(btn=>btn.onclick=()=>{
  const action=btn.dataset.combinedAction!;
  if(routes[action]){click(routes[action]);requestAnimationFrame(refresh);return;}
  if(action==='devices'){announce('Tap a sensor card to pair. One activity sensor is enough.');return;}
  if(action==='start'){
   if(!ready()){announce('Connect at least one valid activity sensor before starting.');return;}
   click('stepRide');
  }
 });
 const pairs:{[key:string]:string}={trainer:'connect',hr:'connectHr',cadence:'connectSpeedCadence',shifting:'connectClick'};
 shell.querySelectorAll<HTMLButtonElement>('[data-combined-device]').forEach(btn=>btn.onclick=()=>{
  const kind=btn.dataset.combinedDevice!;
  if(kind==='power'){announce('Power comes from a paired FTMS trainer. Standalone power-meter pairing is not yet implemented.');return;}
  click(pairs[kind]);
 });
 const sensors=['trainer','hr','cadence','power','shifting'];
 function flags(){
  const isConnected=(id:string)=>get(id)?.closest<HTMLElement>('.setup-device-tile')?.dataset.connectionState==='connected';
  const trainer=!!isConnected('connect');
  const hr=!!isConnected('connectHr');
  const cadence=document.body.dataset.spokemonCscReady==='true';
  const shifting=!!isConnected('connectClick');
  return {trainer,hr,cadence,power:trainer,shifting};
 }
 // Heart-rate-only movement has not shipped. A connected HRM by itself cannot
 // advance a real ride or satisfy the cycling movement preflight.
 function ready(){const s=flags();return s.trainer||s.cadence;}
 function refresh(){
  if(shell.hidden)return;
  for(const [name,real] of inputs){const input=q<HTMLInputElement>('[data-combined-'+name+']');if(document.activeElement!==input)input.value=real.value;}
  syncAscent();
  
  const chart=original.chart?.querySelector('svg');
  if(chart){const clone=chart.cloneNode(true) as SVGSVGElement;clone.setAttribute('preserveAspectRatio','none');q('[data-combined-chart]').replaceChildren(clone);}
  const s=flags();const checks=q<HTMLElement>('[data-combined-checks]');checks.replaceChildren();
  sensors.forEach((key,i)=>{
   const on=s[key as keyof typeof s];
   const tile=q<HTMLButtonElement>('[data-combined-device="'+key+'"]');
   tile.dataset.connected=String(on);
   const state=q<HTMLElement>('[data-combined-state="'+key+'"]');
   state.textContent=on?'CONNECTED':'NOT CONNECTED';
   const label=q<HTMLElement>('[data-combined-label="'+key+'"]');
   const source=key==='trainer'?'connect':key==='hr'?'connectHr':key==='shifting'?'connectClick':'';
   const status=source?get(source)?.closest('.setup-device-tile')?.querySelector('.setup-connection-indicator')?.textContent?.trim():null;
   if(label)label.textContent=on?(status|| (key==='power'?'FTMS TRAINER':'SENSOR READY')):(key==='power'?'FROM TRAINER':'TAP TO PAIR');
   const box=document.createElement('span');box.className='pk-combined-check';box.style.top=(254+i*65.7)/1080*100+'%';box.textContent=on?'✓':'';checks.append(box);
  });
  const r=ready();
  const hrOnly=s.hr&&!r;
  q<HTMLElement>('[data-combined-ready]').textContent=r?'READY!':hrOnly?'HEART RATE ONLY':'NOT READY';
  q<HTMLElement>('[data-combined-message]').textContent=r?'CYCLING SENSOR CONNECTED — PEDAL TO BEGIN':hrOnly
   ?'HEART RATE CONNECTED — PAIR A TRAINER OR SPEED/CADENCE SENSOR TO MOVE. HR-ONLY MODE IS COMING SOON.'
   :'CONNECT A TRAINER OR SPEED/CADENCE SENSOR TO RECORD. TEST RIDES REQUIRE NO HARDWARE.';
 }
 function visibility(){
  const active=document.body.dataset.breakawayScreen==='route'&&document.body.dataset.rideExperience==='pedalkin';
  shell.hidden=!active;
  document.body.classList.toggle('pk-combined-active',active);
  if(active)refresh();
 }
 new MutationObserver(visibility).observe(document.body,{attributes:true,attributeFilter:['data-breakaway-screen','data-ride-experience']});
 if(original.chart)new MutationObserver(refresh).observe(original.chart,{subtree:true,childList:true});
 if(routeGain)new MutationObserver(refresh).observe(routeGain,{subtree:true,childList:true,characterData:true});
 // Real BLE handlers update these existing engine elements, so use lightweight observation.
 for(const id of ['connect','connectHr','connectClick','speedCadenceStatus']){
  const node=get(id)?.closest('.setup-device-tile')||get(id);
  if(node)new MutationObserver(refresh).observe(node,{attributes:true,childList:true,subtree:true});
 }
 new MutationObserver(refresh).observe(document.body,{attributes:true,attributeFilter:['data-spokemon-csc-ready']});
 visibility();
}

