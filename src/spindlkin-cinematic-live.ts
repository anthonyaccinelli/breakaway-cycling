/** Presentation-only default encounter. Existing game owns trust, captures,
 * timed resolution, physics, storage, and the separate 170px AOT overlay. */
import './spindlkin-cinematic-live.css';
import {BIOME_BACKGROUNDS,BIOME_GRADE_PALETTES,BIOME_LANDSCAPE_URLS} from './spindlkin-biome-visuals';
import {isBiomeId} from './spindlkin-biome-journey';
import type {BiomeId} from './spindlkin-biome-journey';
import type {SpokemonSpecies} from './pedalkin-creatures';
import type {SpokemonRideTelemetry} from './spokemon-playable';
import {getCurrentEncounterOverlayState} from './spindlkin-encounter-overlay';
import type {OverlayEncounterState} from './spindlkin-encounter-overlay';

const NS='http://www.w3.org/2000/svg';
const finite=(n:unknown):n is number=>typeof n==='number'&&Number.isFinite(n);
const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));
const bucket=(slope:number)=>slope<0?0:slope<1?1:slope<4?2:slope<8?3:slope<12?4:5;
const BANDS=72;
const imagePath=(s:string)=>new URL(s.startsWith('/')?s.slice(1):s,document.baseURI).pathname;
const landscape=(biome:BiomeId)=>biome==='forest'?'pedalkin/forest-from-illustrator.png':BIOME_LANDSCAPE_URLS[biome];
/** Drop-in native pixel-art backdrop for each biome (recommended 240x135,
 * 16:9 — exactly 8x at 1080p). When present it replaces the legacy landscape
 * and is drawn at the SAME scale as the 64x64 creature sprite, so background
 * and creature pixels are identical on screen. Missing files fall back. */
export const NATIVE_BACKDROP_URL=(biome:BiomeId)=>'pedalkin/biomes/'+biome+'-encounter.png';
const SPRITE_NATIVE=64;
/** Backdrop layout on the 240x135 canvas (see docs/NATIVE_BACKDROPS.md and
 * docs/templates). The creature's 64x64 box spans rows 25-88, columns 88-151:
 * its feet stand on row GROUND_ROW on every screen shape. On 16:9 the scene
 * shows rows 0-89 (VIEW_BOTTOM_ROW); taller screens reveal more floor and
 * ultrawide screens trim sky, but the feet never move on the art. */
export const BACKDROP_TEMPLATE={width:240,height:135,groundRow:89,viewBottomRow:90,
 creature:{x:88,y:25,size:64}} as const;
type NativeBackdrop={url:string;width:number;height:number};
const nativeBackdrops=new Map<BiomeId,Promise<NativeBackdrop|null>>();
function probeNativeBackdrop(biome:BiomeId):Promise<NativeBackdrop|null>{
 let known=nativeBackdrops.get(biome);
 if(!known){
  const url=imagePath(NATIVE_BACKDROP_URL(biome));
  known=new Promise(resolve=>{
   const probe=new Image();
   probe.onload=()=>resolve(probe.naturalWidth>0&&probe.naturalHeight>0
    ?{url,width:probe.naturalWidth,height:probe.naturalHeight}:null);
   probe.onerror=()=>resolve(null);
   probe.src=url;
  });
  nativeBackdrops.set(biome,known);
 }
 return known;
}

export function mountSpindlkinCinematicEncounter(host:HTMLElement,active:()=>boolean){
 const root=document.createElement('section');
 root.id='pk-cinematic-live';root.className='pk-cinematic-live';root.hidden=true;
 root.setAttribute('role','region');
 root.setAttribute('aria-label','Full-screen Spindlkin creature encounter');
 root.setAttribute('aria-hidden','true');
 root.innerHTML=[
  '<div class="pk-cine-land">',
   '<img class="pk-cine-background" alt="" aria-hidden="true">',
   '<div class="pk-cine-ground" aria-hidden="true"></div>',
   '<img class="pk-cine-creature" id="pk-cine-creature" alt="" hidden>',
  '</div>',
  '<div class="pk-cine-hud">',
   '<div class="pk-cine-panel pk-cine-power">',
    '<div class="pk-cine-caption" id="pk-cine-metric-label">CURRENT POWER</div>',
    '<div class="pk-cine-readout">',
     '<output class="pk-cine-number" id="pk-cine-effort">—</output>',
     '<span class="pk-cine-measure" id="pk-cine-unit">W</span>',
    '</div>',
   '</div>',
   '<div class="pk-cine-panel pk-cine-tame">',
    '<div class="pk-cine-caption pk-cine-name" id="pk-cine-name">TAME GAUGE</div>',
    '<div class="pk-cine-target-row">',
     '<div class="pk-cine-target" id="pk-cine-target">RIDE STEADY</div>',
     '<div class="pk-cine-cue" id="pk-cine-cue" role="status" aria-live="polite"></div>',
    '</div>',
    '<div class="pk-cine-bars" id="pk-cine-bars" role="meter" aria-label="Effort relative to taming target" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">',
     '<div class="pk-cine-zone pk-cine-low"></div>',
     '<div class="pk-cine-zone pk-cine-good"></div>',
     '<div class="pk-cine-zone pk-cine-high"></div>',
     '<div class="pk-cine-needle" id="pk-cine-needle"></div>',
    '</div>',
    '<div class="pk-cine-zones"><span>BELOW</span><span>IN RANGE</span><span>ABOVE</span></div>',
    '<div class="pk-cine-progress" role="meter" id="pk-cine-trust" aria-label="Taming progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span id="pk-cine-trust-label">TAMING 0%</span><div class="pk-cine-trust-rail"><div id="pk-cine-trust-fill"></div></div></div>',
    '<div class="pk-cine-patience" role="meter" id="pk-cine-patience" aria-label="Patience remaining" aria-valuemin="0" aria-valuemax="90" aria-valuenow="90">',
     '<span id="pk-cine-patience-label">PATIENCE 90s</span>',
     '<div class="pk-cine-patience-rail"><div id="pk-cine-patience-fill"></div></div>',
    '</div>',
   '</div>',
   '<div class="pk-cine-panel pk-cine-elevation">',
    '<div class="pk-cine-caption">ELEVATION PROFILE</div>',
    '<svg id="pk-cine-profile" viewBox="0 0 520 190" preserveAspectRatio="none" role="img" aria-label="10 times zoomed route elevation with rider" data-zoom="10">',
     '<g id="pk-cine-grade-bands"></g>',
     '<path id="pk-cine-contour" fill="none" stroke="#fff1d7" stroke-width="4" stroke-linejoin="round"></path>',
     '<line id="pk-cine-rider-line" x1="20" y1="9" x2="20" y2="180" stroke="#f6d58c" stroke-width="3"></line>',
     '<circle id="pk-cine-rider-dot" cx="20" cy="150" r="6" fill="#f6d58c" stroke="#17343b" stroke-width="2"></circle>',
    '</svg>',
    '<span class="pk-cine-elevation-empty" id="pk-cine-elevation-empty" hidden>WAITING FOR ROUTE</span>',
   '</div>',
  '</div>',
  '<div class="pk-cine-capture" id="pk-cine-capture" hidden aria-live="polite">',
   '<div class="pk-cine-capture-panel">',
    '<div class="pk-cine-capture-heading">TAMED!</div>',
    '<div class="pk-cine-capture-species" id="pk-cine-capture-species"></div>',
    '<div class="pk-cine-capture-status" id="pk-cine-capture-status"></div>',
   '</div>',
  '</div>'
 ].join('');
 host.append(root);
 const q=<T extends Element>(s:string)=>root.querySelector<T>(s)!;
 const background=q<HTMLImageElement>('.pk-cine-background');
 const sprite=q<HTMLImageElement>('#pk-cine-creature');
 const name=q<HTMLElement>('#pk-cine-name');
 const value=q<HTMLOutputElement>('#pk-cine-effort');
 const label=q<HTMLElement>('#pk-cine-metric-label'),unit=q<HTMLElement>('#pk-cine-unit');
 const target=q<HTMLElement>('#pk-cine-target'),bars=q<HTMLElement>('#pk-cine-bars');
 const needle=q<HTMLElement>('#pk-cine-needle'),trustLabel=q<HTMLElement>('#pk-cine-trust-label');
 const trustFill=q<HTMLElement>('#pk-cine-trust-fill');
 const patienceMeter=q<HTMLElement>('#pk-cine-patience');
 const patienceLabel=q<HTMLElement>('#pk-cine-patience-label');
 const patienceFill=q<HTMLElement>('#pk-cine-patience-fill');
 const capture=q<HTMLElement>('#pk-cine-capture');
 const captureSpecies=q<HTMLElement>('#pk-cine-capture-species');
 const captureStatus=q<HTMLElement>('#pk-cine-capture-status');
 const profile=q<SVGSVGElement>('#pk-cine-profile');
 const bands=q<SVGGElement>('#pk-cine-grade-bands'),contour=q<SVGPathElement>('#pk-cine-contour');
 const guide=q<SVGLineElement>('#pk-cine-rider-line'),dot=q<SVGCircleElement>('#pk-cine-rider-dot');
 const empty=q<HTMLElement>('#pk-cine-elevation-empty');
 const cue=q<HTMLElement>('#pk-cine-cue'),trustMeter=q<HTMLElement>('#pk-cine-trust');
 let scene:'explore'|'encounter'='explore',creature:SpokemonSpecies|undefined;
 let snapshot:OverlayEncounterState|null=null,frame:SpokemonRideTelemetry|null=null;
 let biome:BiomeId='forest',lastBackground='',lastArt='',lastRoute='';
 let native:NativeBackdrop|null=null;
 const land=q<HTMLElement>('.pk-cine-land');
 /** One shared pixel scale: the backdrop covers the scene, and the creature
  * uses the identical factor so its pixels match the backdrop's exactly. */
 function applyPixelScale():void{
  if(!native){
   delete root.dataset.nativeBackdrop;
   for(const name of ['--pk-px','--pk-bg-w','--pk-bg-h','--pk-sprite','--pk-bg-top','--pk-sprite-bottom'])root.style.removeProperty(name);
   return;
  }
  const box=land.getBoundingClientRect();
  if(!box.width||!box.height)return;
  // Template rows scale with the file height (240x135 is the reference).
  const rowScale=native.height/BACKDROP_TEMPLATE.height;
  const viewBottom=BACKDROP_TEMPLATE.viewBottomRow*rowScale,ground=BACKDROP_TEMPLATE.groundRow*rowScale;
  // Cover the scene, except on very wide/short screens (phone landscape,
  // 32:9) where covering would crop the creature: there, keep rows 23-90
  // in view and let the biome colour fill the sides.
  const mustShow=viewBottom-(BACKDROP_TEMPLATE.creature.y-2)*rowScale;
  const scale=Math.min(Math.max(box.width/native.width,box.height/native.height),box.height/mustShow);
  const spriteSize=(sprite.naturalWidth||SPRITE_NATIVE)*scale;
  // Put row 90 at the bottom of the scene when the art is tall enough,
  // never leaving a gap above or below the image.
  const top=Math.min(0,Math.max(box.height-native.height*scale,box.height-viewBottom*scale));
  const feetFromBottom=box.height-(top+ground*scale);
  root.dataset.nativeBackdrop='true';
  root.style.setProperty('--pk-bg-top',top.toFixed(2)+'px');
  root.style.setProperty('--pk-sprite-bottom',feetFromBottom.toFixed(2)+'px');
  root.style.setProperty('--pk-px',scale.toFixed(4));
  root.style.setProperty('--pk-bg-w',(native.width*scale).toFixed(2)+'px');
  root.style.setProperty('--pk-bg-h',(native.height*scale).toFixed(2)+'px');
  root.style.setProperty('--pk-sprite',spriteSize.toFixed(2)+'px');
 }
 if(typeof ResizeObserver==='function')new ResizeObserver(()=>applyPixelScale()).observe(land);
 sprite.addEventListener('load',()=>applyPixelScale());
 function syncVisibility():boolean{
  const visible=scene==='encounter'&&active();
  root.hidden=!visible;root.setAttribute('aria-hidden',String(!visible));
  root.dataset.scene=visible?'encounter':'explore';
  return visible;
 }
 function paintProfile():void{
  if(!frame||!Array.isArray(frame.samples)||frame.samples.length<2||
     !finite(frame.totalMeters)||frame.totalMeters<=0||!finite(frame.distanceMeters)){
   profile.setAttribute('hidden','');empty.hidden=false;lastRoute='';return;
  }
  profile.removeAttribute('hidden');empty.hidden=true;
  const samples=frame.samples.map(n=>finite(n)?n:0);
  const total=frame.totalMeters,distance=clamp(frame.distanceMeters,0,total);
  const visible=total/10,start=clamp(distance-visible/2,0,Math.max(0,total-visible));
  const key=biome+'|'+distance.toFixed(1)+'|'+total+'|'+samples.length+
   '|'+samples[0]+'|'+samples[samples.length-1];
  if(key===lastRoute)return;
  lastRoute=key;
  const at=(meters:number)=>{
   const fraction=clamp(meters/total,0,1)*(samples.length-1);
   const i=Math.min(samples.length-2,Math.floor(fraction));
   return samples[i]+(samples[i+1]-samples[i])*(fraction-i);
  };
  const heights=Array.from({length:BANDS+1},(_,i)=>at(start+visible*i/BANDS));
  const lo=Math.min(...heights),hi=Math.max(...heights),span=Math.max(12,hi-lo);
  const x=(i:number)=>12+496*i/BANDS;
  const y=(h:number)=>177-(h-lo)/span*160;
  const palette=BIOME_GRADE_PALETTES[biome],fragment=profile.ownerDocument.createDocumentFragment();
  let path='';
  heights.forEach((h,i)=>{path+=(i===0?'M':' L')+x(i).toFixed(2)+' '+y(h).toFixed(2);});
  for(let i=0;i<BANDS;i++){
   const slope=(heights[i+1]-heights[i])/(visible/BANDS)*100;
   const polygon=profile.ownerDocument.createElementNS(NS,'polygon');
   polygon.setAttribute('points',[x(i)+',182',x(i)+','+y(heights[i]),
    x(i+1)+','+y(heights[i+1]),x(i+1)+',182'].join(' '));
   polygon.setAttribute('fill',palette[bucket(slope)]);
   fragment.append(polygon);
  }
  bands.replaceChildren(fragment);contour.setAttribute('d',path);
  const riderX=12+496*clamp((distance-start)/visible,0,1);
  guide.setAttribute('x1',riderX.toFixed(2));guide.setAttribute('x2',riderX.toFixed(2));
  dot.setAttribute('cx',riderX.toFixed(2));dot.setAttribute('cy',y(at(distance)).toFixed(2));
  profile.dataset.windowStart=start.toFixed(1);
  profile.dataset.windowEnd=(start+visible).toFixed(1);
  profile.dataset.distanceMeters=distance.toFixed(1);
  profile.dataset.biome=biome;
 }
 function paint():void{
  if(!syncVisibility())return;
  // The game publishes the authoritative species, target and effort. The
  // visual artboard's initial preview species can lag behind the actual game
  // (notably after Explore -> Encounter), so never discard a live game
  // snapshot just because the presentation placeholder differs.
  const s=snapshot;
  const actualBiome=s?.biomeId&&isBiomeId(s.biomeId)?s.biomeId:
   isBiomeId(host.dataset.pkLastShownBiome)?host.dataset.pkLastShownBiome:
   frame?.biomeId&&isBiomeId(frame.biomeId)?frame.biomeId:'forest';
  if(biome!==actualBiome){biome=actualBiome;lastRoute='';}
  root.style.backgroundColor=BIOME_BACKGROUNDS[biome];
  const fallback=imagePath(landscape(biome));
  const showBiome=biome;
  if(lastBackground!==fallback&&lastBackground!==NATIVE_BACKDROP_URL(biome)){
   // Show the legacy art immediately; swap to the native backdrop if one exists.
   lastBackground=fallback;native=null;background.src=fallback;applyPixelScale();
   void probeNativeBackdrop(showBiome).then(found=>{
    if(!found||biome!==showBiome)return;
    native=found;lastBackground=NATIVE_BACKDROP_URL(showBiome);
    background.src=found.url;background.dataset.native='true';
    applyPixelScale();
   });
  }
  if(!native)delete background.dataset.native;
  root.dataset.biome=biome;
  const who=s?.name||creature?.name||'Spindlkin';
  root.dataset.outcome=s?.outcome||'active';
  // Keep the creature title in the true screen-centered middle HUD panel.
  // Capture/escape status is already shown by the taming progress label.
  // One naming format everywhere (matches the 04 Overlay): TEMPERAMENT NAME.
  // Only borrow the preview creature's temperament when the game hasn't
  // named the species yet; never pair one creature's mood with another.
  const temperament=(s?.name?s.temperament||'':s?.temperament||creature?.personality||'').trim();
  name.textContent=((temperament?temperament+' ':'')+who).toUpperCase();
  const art=s?.artSrc||creature?.artSrc||'';
  const image=art?imagePath(art):'';
  if(lastArt!==image){lastArt=image;sprite.hidden=!image;
   if(image){sprite.src=image;sprite.alt=who+' original Spindlkin art';}
   else{sprite.removeAttribute('src');sprite.alt='';}
  }
  const suffix=s?.unit||'W';
  label.textContent=suffix==='RPM'?'CURRENT CADENCE':suffix==='MPH'?'CURRENT SPEED':
   suffix==='BPM'?'CURRENT HEART RATE':'CURRENT POWER';
  unit.textContent=suffix;
  const current=suffix==='RPM'?frame?.cadenceRpm:suffix==='MPH'?frame?.speedMph:
   suffix==='BPM'?frame?.heartRateBpm:frame?.powerWatts;
  const measured=finite(current)?current:finite(s?.effort)?s!.effort:null;
  value.textContent=measured===null?'—':suffix==='MPH'?measured.toFixed(1):String(Math.round(measured));
  const low=finite(s?.targetMin)?s!.targetMin:0,high=finite(s?.targetMax)?s!.targetMax:0;
  // Presentation scale is centred on the target so IN RANGE is roughly the
  // middle third and readable at a glance mid-effort. The game's own axis
  // and smoothing still own the taming maths; this only changes the drawing.
  // A gliding (Curious/Playful) target reports its full travel range; the
  // scale is fixed to that so the green zone slides like a fishing bar.
  const envLow=Math.min(low,finite(s?.envelopeMin)?s!.envelopeMin!:low);
  const envHigh=Math.max(high,finite(s?.envelopeMax)?s!.envelopeMax!:high);
  const pad=high>low?Math.max(high-low,(envLow+envHigh)/2*.15):50;
  const axisLow=high>low?Math.max(0,envLow-pad):finite(s?.axisMin)?s!.axisMin:Math.max(0,low-50);
  const axisHigh=high>low?Math.max(axisLow+1,envHigh+pad):finite(s?.axisMax)?Math.max(axisLow+1,s!.axisMax!):Math.max(axisLow+1,high+50);
  root.dataset.motion=s?.targetMotion||'resting';
  root.dataset.gliding=String(envHigh-envLow>(high-low)+.5);
  target.textContent=high>low?'RIDE AT '+Math.round(low)+'–'+Math.round(high)+' '+suffix:'RIDE STEADY';
  // Use the unfiltered slider value for immediate visual feedback in a
  // non-recording preview. Real rides still show the game-owned smoothed
  // effort used by the actual taming calculation.
  const previewEffort=frame?.connected===false&&finite(current)?current:null;
  const effort=previewEffort??(finite(s?.effort)?s!.effort:measured??0);
  const position=clamp((effort-axisLow)/(axisHigh-axisLow),0,1);
  const a=clamp((low-axisLow)/(axisHigh-axisLow),0,1);
  const b=clamp((high-axisLow)/(axisHigh-axisLow),a,1);
  const zones=root.querySelectorAll<HTMLElement>('.pk-cine-zone');
  const hasTarget=high>low;
  bars.dataset.ready=String(hasTarget);
  // Do not display a full red bar and a needle pinned to 100% while the
  // initial encounter snapshot is still loading.
  zones[0].style.flexBasis=(hasTarget?a*100:0)+'%';
  zones[1].style.flexBasis=(hasTarget?(b-a)*100:0)+'%';
  zones[2].style.flexBasis=(hasTarget?(1-b)*100:0)+'%';
  // Labels track their zones so IN RANGE stays under the green bar as it
  // glides; a small floor keeps a squeezed edge label readable.
  const zoneLabels=root.querySelector<HTMLElement>('.pk-cine-zones');
  if(zoneLabels)zoneLabels.style.gridTemplateColumns=hasTarget
   ?[a,b-a,1-b].map(w=>'minmax(0,'+Math.max(.16,w).toFixed(3)+'fr)').join(' '):'';
  needle.hidden=!hasTarget;
  const zone=!hasTarget||s?.outcome?'none':effort<low?'below':effort>high?'above':'in';
  root.dataset.zone=zone;
  const gap=zone==='below'?low-effort:zone==='above'?effort-high:0;
  const amount=suffix==='MPH'?gap.toFixed(1):String(Math.max(1,Math.ceil(gap)));
  cue.textContent=zone==='below'?'PUSH ▲ +'+amount+' '+suffix:
   zone==='above'?'EASE UP ▼ −'+amount+' '+suffix:
   zone==='in'?(s?.targetMotion==='rising'?'IN RANGE · FOLLOW IT ▲':
    s?.targetMotion==='falling'?'IN RANGE · FOLLOW IT ▼':'IN RANGE · HOLD IT'):'';
  if(hasTarget){
   needle.style.left=position*100+'%';
   bars.setAttribute('aria-valuenow',String(Math.round(position*100)));
   bars.removeAttribute('aria-valuetext');
  }else{
   bars.setAttribute('aria-valuenow','0');
   bars.setAttribute('aria-valuetext','Waiting for encounter target');
  }
  const trust=clamp(finite(s?.trust)?s!.trust:0,0,100);
  trustLabel.textContent=s?.outcome==='captured'?'BEFRIENDED!':
   s?.outcome==='escaped'?'ESCAPED':'TAMING '+Math.floor(trust)+'%';
  trustFill.style.width=trust+'%';
  trustMeter.setAttribute('aria-valuenow',String(Math.floor(trust)));
  const patienceMax=Math.max(1,finite(s?.patienceMax)?s!.patienceMax:90);
  const patience=clamp(finite(s?.patience)?s!.patience:patienceMax,0,patienceMax);
  patienceLabel.textContent='PATIENCE '+Math.ceil(patience)+'s';
  patienceFill.style.width=(patience/patienceMax*100)+'%';
  patienceMeter.setAttribute('aria-valuemax',String(patienceMax));
  patienceMeter.setAttribute('aria-valuenow',String(Math.ceil(patience)));
  capture.hidden=s?.outcome!=='captured';
  if(!capture.hidden){
   capture.dataset.newDiscovery=String(Boolean(s?.newDiscovery));
   capture.dataset.holdMs=String(s?.captureHoldMs||5000);
   captureSpecies.textContent=who.toUpperCase();
   captureStatus.textContent=s?.newDiscovery?'NEW SPINDLKIN DISCOVERED!':'WELCOME BACK, FRIEND!';
  }
  paintProfile();
 }
 const onState=(event:Event)=>{
  const incoming=(event as CustomEvent<OverlayEncounterState>).detail;
  if(incoming?.scene==='encounter'){snapshot={...incoming};paint();}
 };
 const onFrame=(event:Event)=>{
  const incoming=(event as CustomEvent<SpokemonRideTelemetry>).detail;
  if(incoming&&Array.isArray(incoming.samples)&&finite(incoming.totalMeters)){
   frame=incoming;lastRoute='';paint();
  }
 };
 window.addEventListener('spindlkin:overlay-encounter-state',onState);
 window.addEventListener('spindlkin:cinematic-frame',onFrame);
 function setScene(next:'explore'|'encounter',species?:SpokemonSpecies):void{
  const changed=scene!==next||next==='encounter'&&species?.id!==creature?.id;
  scene=next;
  // Ride chrome reads this to compact Game Controls and tuck the top tabs
  // away so the encounter is genuinely full screen.
  host.dataset.pkScene=next;
  if(changed&&next==='encounter'){
   // Real rides: close the controls so they never cover the encounter.
   // Test rides keep them open because the test slider IS the input.
   const status=host.querySelector('.pk-game-status')?.textContent||'';
   if(!/TEST|DEMO/i.test(status))host.querySelector('.pk-game-toolbar details')?.removeAttribute('open');
  }
  if(next==='explore'){
   creature=undefined;snapshot=null;capture.hidden=true;
   root.hidden=true;root.setAttribute('aria-hidden','true');root.dataset.scene='explore';
   return;
  }
  if(changed){
   creature=species;snapshot=null;frame=null;lastRoute='';lastArt='';
   const previous=getCurrentEncounterOverlayState();
   if(previous?.scene==='encounter'&&(!species||previous.speciesId===species.id))
    snapshot=previous;
   window.dispatchEvent(new Event('spindlkin:overlay-state-request'));
  }
  paint();
 }
 function setActive(visible:boolean):void{
  if(!visible){root.hidden=true;root.setAttribute('aria-hidden','true');}
  else paint();
 }
 return {setScene,setActive,element:root};
}
