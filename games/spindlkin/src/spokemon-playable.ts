import {publishEncounterOverlayState,getCurrentEncounterOverlayState} from './spindlkin-encounter-overlay';
import {PINE_FOREST_SPOKEMON,ALL_SPINDLKIN,findSpindlkin,biomeWild,chooseBiomeSpokemon,nextPreviewSpokemon,normalizedRarity} from './pedalkin-creatures';
import {freshHarmony,advanceHarmony,harmonyPercent,isAerobicHarmonyEffort,chooseFullHarmonyCreature} from './pedalkin-harmony';
import type {HarmonyState} from './pedalkin-harmony';
import type {SpokemonSpecies} from './pedalkin-creatures';
import {addWorkingCreatureSilhouette} from './pedalkin-creature-art';
import {paintSubmittedSvg} from './spindlkin-submitted-artboards';
import {emphasizeLeftMetric} from './spindlkin-left-metric-reorder';
import {paintSubmittedEncounterProfile} from './spindlkin-submitted-encounter-elevation';
import {applyBiomeVisuals,activeBiomeForPreview,transitioningGradePalette,isBiomeTransitioning} from './spindlkin-biome-visuals';
import {RecentPowerBaseline,lockAdaptivePowerTarget} from './pedalkin-adaptive-power';
import type {AdaptivePowerTarget} from './pedalkin-adaptive-power';
import {evaluateTemperament,evaluateCadenceTemperament,evaluateSpeedTemperament,evaluateAdaptivePowerTemperament,initialTemperamentAttempt} from './spokemon-temperament';
import {estimatedCaloriesDelta} from './estimated-calories';
import {paintEncounterTerrainAndPrompt} from './pedalkin-encounter-layout';
import {terrainViewport} from './pedalkin-terrain-viewport';
import {EffortWindow} from './pedalkin-effort-window';
import {loadHeartRateZone,evaluateHeartRateTemperament} from './pedalkin-heart-rate-mode';
import {updateTameGauge,removeTameGauge} from './pedalkin-tame-gauge';
import {ENCOUNTER_PATIENCE_SECONDS,FIRST_ENCOUNTER_SECONDS,nextTimedEncounterSecond,adjustTrustGain,isEncounterGradeSafe} from './encounter-balance';
import {isQualifyingActivity,qualifyingActivitySeconds} from './pedalkin-active-time';
import {applyFriendshipCapture,friendshipLevel,friendshipThreshold} from './pedalkin-friendship';
import {paintAuthoredBuddyXp,paintBuddyTitle} from './spindlkin-buddy-hud';
import {ACTIVE_EGG_STORAGE,EGG_STORAGE,SAMPLE_WOODLAND_EGG,loadEggs,incubate,discoverEgg,nextEggDiscoveryDistance,EGG_DROP_FIRST_METERS,previewHatchSpeciesId,eggArtworkSource} from './pedalkin-eggs';
import {attachPixelArt} from './pedalkin-pixel-art-loader';
import {colorMilestone} from './spindlkin-level-palettes';
import {rollSpecialColor,awardSpecialColor} from './pedalkin-variants';
import {renderEggAnnouncement} from './pedalkin-egg-announcement';
import type {EggAnnouncement} from './pedalkin-egg-announcement';
import type {OwnedEgg} from './pedalkin-eggs';
import type {CaptureResult} from './pedalkin-friendship';
import {getSpokemonInputChoice,resolveSpokemonInput} from './spokemon-input-mode';
import type {SpokemonInputMode} from './spokemon-input-mode';
import type {TemperamentFeedback} from './spokemon-temperament';
import {RealRideCorruption} from './pedalkin-corruption-runtime';
import {CORRUPTION_EXPANSION_ENABLED,DormantCorruption} from './spindlkin-expansion-flags';
import {purificationTargetWatts,requiredPurificationSeconds} from './pedalkin-power-purification';
import {paintCorruptionTint,paintCorruptedCreature,purifiedVisual} from './spindlkin-corruption-art';
import './spokemon-playable.css';

import {biomeAtDistance,isBiomeId} from './spindlkin-biome-journey';
import type {BiomeId,BiomeTimeline} from './spindlkin-biome-journey';
export type SpokemonRideTelemetry={
 distanceMeters:number;totalMeters:number;samples:number[];elapsedSeconds:number;endless?:boolean;
 gradePercent:number;biomeId?:BiomeId;biomeTimeline?:BiomeTimeline;routeSeed?:number;powerWatts?:number;cadenceRpm?:number;heartRateBpm?:number|null;
 speedMph?:number;speedEstimated?:boolean;caloriesKcal?:number;gear?:number|null;ftpWatts?:number;running?:boolean;connected?:boolean;heartRateAvailable?:boolean;
 powerAvailable?:boolean;cadenceAvailable?:boolean;speedAvailable?:boolean;
};
type Scene='explore'|'encounter';
type SavedCreature={id:string;name:string;capturedAt:string;count:number;xp?:number;variantCount?:number;purified?:boolean;purifiedTitle?:string;};
const levelAt=friendshipLevel;
const threshold=friendshipThreshold;
const NS='http://www.w3.org/2000/svg';
const STORAGE='spokemon-caught-v1';
/** Worn loot (ride-loot.js), as a share: 0.4 = 40%. */
const lootBonus=(effect:string):number=>((globalThis as unknown as {RideLoot?:{bonuses():Record<string,number>}}).RideLoot?.bonuses()[effect]||0)/100;
const BUDDY_STORAGE='spokemon-buddy-v1';
const METERS_PER_MILE=1609.344;

const clamp=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v));
const bucket=(p:number)=>p<0?0:p<1?1:p<4?2:p<8?3:p<12?4:5;
function loadCollection():SavedCreature[]{
 try{const x=JSON.parse(localStorage.getItem(STORAGE)||'[]');return Array.isArray(x)?x.filter(y=>typeof y?.id==='string'&&typeof y?.count==='number').map(y=>y.id==='mossgob'?{...y,name:'Bob Moss'}:y):[];}catch{return [];}
}
export function mountSpokemonPlayable(options:{
 host:HTMLElement;slot:HTMLElement;active:()=>boolean;getScene:()=>Scene;
 switchScene:(to:Scene,species?:SpokemonSpecies)=>void;
 resetSceneImmediately?:(to:Scene)=>void;
 isTransitioning?:()=>boolean;
 canPaintDuringTransition?:()=>boolean;
 onFinishRide:()=>void;
 onCollection?:(items:SavedCreature[])=>void;
 /** Where egg announcements are drawn (the full-width layer when active). */
 overlayParent?:()=>HTMLElement|null;
}){
 const {host,slot,active,getScene,switchScene,onFinishRide}=options;
 let collection=loadCollection();
 // No-device captures and Buddy selection live only in RAM.
 const previewCollection=collection.map(creature=>({...creature}));
 let previewBuddyId='';
 let previewBuddyVariant:'standard'|'golden'='standard';
 // Optional deterministic *preview-only* real-hardware acceptance path:
 // natural 10-minute warmup and all 180 seconds of actual power still apply.
 // Production ridebreakaway.com can never force an encounter this way.
 const corruptionTestHost=location.hostname==='localhost'||location.hostname==='127.0.0.1'||
  /^pedalkin-preview-[a-z0-9-]+\.vercel\.app$/.test(location.hostname);
 // A public URL can never switch on unreleased expansion content.
 const corruptionTest=CORRUPTION_EXPANSION_ENABLED&&corruptionTestHost&&new URLSearchParams(location.search).get('corruptionTest')==='1';
 const corruption=CORRUPTION_EXPANSION_ENABLED
  ?new RealRideCorruption(collection,corruptionTest?()=>0:Math.random)
  :new DormantCorruption();
 const rideCaptures=new Map<string,{id:string;name:string;count:number;newDiscovery:boolean}>();
 let eggs=loadEggs();
 // Preview launch: one sample egg, not the future egg-drop economy.
 if(new URLSearchParams(location.search).get('pedalkinPreview')==='egg'&&!eggs.length&&!collection.some(c=>c.id===SAMPLE_WOODLAND_EGG.speciesId)){
  eggs=[{...SAMPLE_WOODLAND_EGG}];
  try{localStorage.setItem(EGG_STORAGE,JSON.stringify(eggs));}catch{}
 }
 let selectedEggId='';
 try{selectedEggId=localStorage.getItem(ACTIVE_EGG_STORAGE)||'';}catch{}
 if(!eggs.some(e=>e.id===selectedEggId))selectedEggId='';
 let demoEggXp=0,demoHatched=false;
 let pendingEgg:OwnedEgg|null=null;
 /** A newly tamed species waits for the rider: Keep (+) makes it the Buddy,
  * Stow (−) files it in the Journal. Silence = Stow, so the companion the
  * rider chose keeps leveling unless they deliberately switch. */
 let pendingTame:{id:string;name:string;until:number}|null=null;
 const TAME_CHOICE_MS=10000;
 let eggPedalSeconds=0,eggStillSeconds=0;
 let eggAnnouncement:EggAnnouncement|null=null,eggAnnouncementUntil=0;
 // Art-only previews show each announcement without modifying ride/egg saves.
 const eggArtPreview=new URLSearchParams(location.search).get('pedalkinPreview');
 if(eggArtPreview==='egg-discovery'||eggArtPreview==='egg-hatch'){
  eggAnnouncement={
   phase:eggArtPreview==='egg-hatch'?'hatched':'discovered',
   egg:{...SAMPLE_WOODLAND_EGG},
   species:eggArtPreview==='egg-hatch'?findSpindlkin(previewHatchSpeciesId(SAMPLE_WOODLAND_EGG.speciesId)):undefined
  };
  eggAnnouncementUntil=Infinity;
 }
 const activeEgg=()=>isPreviewSession()&&previewBuddyId?undefined:eggs.find(e=>e.id===selectedEggId);
 const selectEgg=(id:string)=>{
  if(!eggs.some(e=>e.id===id))return false;
  selectedEggId=id;demoEggXp=0;demoHatched=false;
  try{localStorage.setItem(ACTIVE_EGG_STORAGE,id);}catch{}
  paint();return true;
 };
 let selectedBuddyId='';
 let selectedBuddyVariant:'standard'|'golden'='standard';
 try{if(localStorage.getItem('pedalkin-buddy-variant-v1')==='golden')selectedBuddyVariant='golden';}catch{}
 try{selectedBuddyId=localStorage.getItem(BUDDY_STORAGE)||'';}catch{}
 if(!collection.some(c=>c.id===selectedBuddyId&&ALL_SPINDLKIN.some(species=>species.id===c.id)))
  selectedBuddyId=collection.find(c=>ALL_SPINDLKIN.some(species=>species.id===c.id))?.id||'';
 const activeCollection=()=>isPreviewSession()?previewCollection:collection;
 const getBuddyVariantForSession=()=>isPreviewSession()?previewBuddyVariant:selectedBuddyVariant;
 const buddy=()=>{
  if(activeEgg()&&!demoHatched&&!isPreviewSession())return undefined;
  const id=isPreviewSession()?(previewBuddyId||selectedBuddyId):selectedBuddyId;
  return activeCollection().find(c=>c.id===id);
 };
 const setBuddy=(id:string,variant:'standard'|'golden'='standard')=>{
  if(!ALL_SPINDLKIN.some(species=>species.id===id)||
    !activeCollection().some(c=>c.id===id&&(variant==='standard'||(c.variantCount||0)>0)))return false;
  if(isPreviewSession()){
   previewBuddyVariant=variant;
   previewBuddyId=id;
   paint();return true; // Never touch the saved Buddy or localStorage in QA.
  }
  selectedBuddyVariant=variant;
  selectedBuddyId=id;
  selectedEggId='';demoEggXp=0;demoHatched=false;
  try{localStorage.setItem(BUDDY_STORAGE,id);localStorage.setItem('pedalkin-buddy-variant-v1',variant);localStorage.removeItem(ACTIVE_EGG_STORAGE);}catch{}
  paint();return true;
 };
 const decideDiscoveredEgg=(incubateNow:boolean):boolean=>{
  if(!pendingEgg)return false;
  const discovered=pendingEgg;
  pendingEgg=null;eggPedalSeconds=0;eggStillSeconds=0;
  if(incubateNow)selectEgg(discovered.id);
  eggAnnouncement={phase:incubateNow?'incubating':'stored',egg:discovered};
  eggAnnouncementUntil=performance.now()+3300;
  message=incubateNow?discovered.name+' selected for incubation.':discovered.name+' saved to your egg collection.';
  paint();return true;
 };
 const decideTame=(keep:boolean):boolean=>{
  if(!pendingTame)return false;
  const tamed=pendingTame;pendingTame=null;
  const kept=buddy()?.name||activeEgg()?.name||'Your Buddy';
  if(keep&&setBuddy(tamed.id))message=tamed.name+' is now your Buddy!';
  else message=tamed.name+' stowed in your Journal. '+kept+' keeps leveling.';
  // Close the TAMED card shortly after a deliberate choice.
  if(outcome==='captured')resolveAt=Math.min(resolveAt||Infinity,performance.now()+1200);
  if(getScene()==='encounter')publishCurrentEncounter();
  paint();return true;
 };
 const onClickTameChoice=(event:Event)=>{
  if(!pendingTame)return;
  const selection=(event as CustomEvent<{choice:'incubate'|'store'}>).detail?.choice;
  if(selection!=='incubate'&&selection!=='store')return;
  event.preventDefault();event.stopImmediatePropagation();
  decideTame(selection==='incubate');
 };
 const onTameChoice=(event:Event)=>{
  const keep=(event as CustomEvent<{keep:boolean}>).detail?.keep;
  if(typeof keep==='boolean')decideTame(keep);
 };
 window.addEventListener('pedalkin:click-choice',onClickTameChoice);
 window.addEventListener('spindlkin:tame-choice',onTameChoice);
 const onClickEggChoice=(event:Event)=>{
  if(!active()||!pendingEgg)return;
  const selection=(event as CustomEvent<{choice:'incubate'|'store'}>).detail?.choice;
  if(selection!=='incubate'&&selection!=='store')return;
  event.preventDefault();
  decideDiscoveredEgg(selection==='incubate');
 };
 window.addEventListener('pedalkin:click-choice',onClickEggChoice);
 const previewSpeciesId=new URLSearchParams(location.search).has('pedalkinPreview')
  ?new URLSearchParams(location.search).get('spokemonSpecies'):null;
 // Direct no-device Encounter starts before normal random discovery. Use the
 // same first illustrated species as the cinematic renderer, otherwise its
 // species gate drops the real challenge and the gauge looks empty.
 const directEncounterPreview=new URLSearchParams(location.search).get('pedalkinPreview')==='encounter';
 let species:SpokemonSpecies=findSpindlkin(previewSpeciesId)
  ||(directEncounterPreview?nextPreviewSpokemon(0,activeBiomeForPreview(undefined)):PINE_FOREST_SPOKEMON[0]);
 // encounterCooldown is the Explore riding time (seconds) at which the next
 // natural encounter appears; exploreSeconds counts that time (Nov 25).
 let trust=0,patience=ENCOUNTER_PATIENCE_SECONDS,encounterCooldown=0,resolveAt=0;
 let exploreSeconds=0,lastRideClock=0;
 let specialColorEncounter=false;
 let temperamentAttempt=initialTemperamentAttempt();
 let temperamentFeedback:TemperamentFeedback|null=null;
 const effortWindow=new EffortWindow();
 const recentPower=new RecentPowerBaseline();
 let encounterPowerTarget:AdaptivePowerTarget|null=null;
 let filteredEffort=0;
 let outcome:'captured'|'escaped'|null=null;
 let captureResult:CaptureResult|null=null;
 let message='Cruising through Pinepath Trail. Stay steady to attract nearby Pedalkin.';
 let descentPausedEncounter=false,descentPausedAt=0,visualPreviewEncounter=false;
 let lastKnownGradePercent=0;
 let lastReal:SpokemonRideTelemetry|null=null;
 let lastSourceTime=0,lastTick=performance.now();
 // Pairing and telemetry are distinct. A bookmarked simulator Encounter must
 // never become a real uninitialized encounter when a trainer connects.
 let physicalSensorPaired=false,realTelemetrySeen=false;
 let realEncounterInitialized=false,pendingRealExplore=false;
 let harmony:HarmonyState=freshHarmony();
 const broadcastHarmony=()=>window.dispatchEvent(new CustomEvent('pedalkin:harmony',{detail:{percent:harmonyPercent(harmony),full:harmony.phase==='bonus'}}));
 let simulator=false,simulationRunning=false,simDistance=0,simPower=165,simCadence=82,simSpeed=12,simElapsed=0,simKcal=0;
 const isPreviewSession=()=>simulator&&!ready();
 // The test ride (/test-ride/, ?testRide=1) says where its simulated rider is and asks for each
 // encounter it wants. Like every test ride, it never reaches a real recording, trainer or save.
 type TestDrive={distanceMeters:number;elapsedSeconds:number;powerWatts:number;speedMph:number;running:boolean};
 let testDrive:TestDrive|null=null;
 if(new URLSearchParams(location.search).get('testRide')==='1')window.addEventListener('spindlkin:test-drive',event=>{
  const drive=(event as CustomEvent<TestDrive>).detail;
  if(physicalSensorPaired||ready()||!Number.isFinite(drive?.distanceMeters))return;
  testDrive=drive;simulator=true;simulationRunning=drive.running;
  simDistance=Math.max(0,drive.distanceMeters);simElapsed=drive.elapsedSeconds;simPower=drive.powerWatts;
  paint();
 });
 let cadenceBaseline=82,cadenceSampleSeconds=0;
 let speedBaselineMph=12,speedSampleSeconds=0;
 let encounterInputMode:SpokemonInputMode='none';
 let progressDistance=0;
 // Presentation-only: where the current encounter countdown started, so the
 // empty Creature card can show how close the next Spindlkin is.
 let rustleSeenCooldown=-1,rustleBase=0;
 let eggDiscoveryAt=EGG_DROP_FIRST_METERS;
 let levelFlashUntil=0;
 let encounterCount=0;
 let savedAt=0;
 const view=document.createElementNS(NS,'svg');
 view.setAttribute('viewBox','0 0 1920 1080');
 view.setAttribute('preserveAspectRatio','none');
 view.classList.add('pk-game-dynamic-art');
 const eggOverlayView=document.createElementNS(NS,'svg');
 eggOverlayView.setAttribute('viewBox','0 0 1920 1080');
 eggOverlayView.setAttribute('preserveAspectRatio','none');
 eggOverlayView.classList.add('pk-game-dynamic-art');
 eggOverlayView.style.pointerEvents='none';
 eggOverlayView.setAttribute('aria-label','Egg discovery and hatching announcements');
 view.setAttribute('role','img');
 view.setAttribute('aria-label','Live Pedalkin ride information');
 const tool=document.createElement('div');
 tool.className='pk-game-toolbar';
 tool.innerHTML='<details><summary>GAME CONTROLS <span class="pk-game-status">OFFLINE</span></summary>'+
  '<div class="pk-game-toolbar-body"><p data-pk-game-note>Pair a power, cadence or speed sensor, or use Test Ride.</p>'+ 
  '<div class="pk-game-toolbar-buttons"><button data-pk-control="simulate">START TEST RIDE</button>'+
  '<button data-pk-control="session">START / PAUSE REAL RIDE</button>'+
  '<button data-pk-control="encounter">FIND PEDALKIN</button>'+
  '<button data-pk-control="collection">COLLECTION</button>'+ 
  '<button data-pk-control="fullscreen">FULL SCREEN</button>'+
  '<button data-pk-control="finish">SAVE & FINISH REAL RIDE</button></div>'+
  '<label data-pk-demo-power>TEST POWER <output data-pk-game-watts>165 W</output><input data-pk-control="watts" type="range" min="60" max="310" value="165"></label>'+
   '<label data-pk-demo-cadence hidden>TEST CADENCE <output data-pk-game-rpm>82 RPM</output><input data-pk-control="rpm" type="range" min="40" max="115" value="82"></label>'+ 
  '<label data-pk-demo-speed hidden>TEST SPEED <output data-pk-game-mph>12.0 MPH</output><input data-pk-control="mph" type="range" min="4" max="30" step="0.5" value="12"></label>'+
  '<small>Test rides are simulated and never recorded or exported. Real rides record live sensor data.</small></div></details>';
 host.append(tool);
 // Small, accessible action strip, kept outside the original Illustrator SVG.
 // The browser/game never commands additional trainer resistance for Purification.
 const corruptionPanel=document.createElement('section');
 corruptionPanel.className='pk-corruption-choice';
 corruptionPanel.setAttribute('role','region');
 corruptionPanel.setAttribute('aria-label','Corrupted Ride choice');
 corruptionPanel.hidden=true;
 corruptionPanel.style.display='none';
 corruptionPanel.style.cssText='position:fixed;z-index:14000;left:50%;bottom:3%;transform:translateX(-50%);max-width:min(760px,95vw);width:max-content;display:flex;flex-wrap:wrap;justify-content:center;gap:9px;align-items:center;background:#241a34f2;color:#fff4da;border:3px solid #c7a17e;border-radius:9px;padding:10px 15px;font:700 15px "Pedalkin Minecraft",monospace;box-shadow:0 5px 20px #0008';
 const corruptionLabel=document.createElement('span');
 corruptionLabel.setAttribute('data-pk-corruption-status','');
 corruptionLabel.setAttribute('role','status');
 const corruptionAccept=document.createElement('button');
 corruptionAccept.type='button';corruptionAccept.dataset.pkCorruptionAction='purify';
 corruptionAccept.textContent='START PURIFICATION';
 const corruptionDecline=document.createElement('button');
 corruptionDecline.type='button';corruptionDecline.dataset.pkCorruptionAction='decline';
 corruptionDecline.textContent='LET IT GO';
 for(const button of [corruptionAccept,corruptionDecline]){
  button.style.cssText='padding:8px 10px;cursor:pointer;border:2px solid #f6d58c;border-radius:5px;background:#fcf0d6;color:#102f36;font:inherit';
 }
 corruptionPanel.append(corruptionLabel,corruptionAccept,corruptionDecline);
 // Preserve the entire DLC control component in source, but do not mount
 // its text, buttons or handlers into the public base-game DOM.
 if(CORRUPTION_EXPANSION_ENABLED)host.append(corruptionPanel);
 corruptionPanel.style.display='none';
 const status=tool.querySelector<HTMLElement>('.pk-game-status')!;
 const note=tool.querySelector<HTMLElement>('[data-pk-game-note]')!;
 const simButton=tool.querySelector<HTMLButtonElement>('[data-pk-control="simulate"]')!;
 const output=tool.querySelector<HTMLOutputElement>('[data-pk-game-watts]')!;
 const wattsControl=tool.querySelector<HTMLInputElement>('[data-pk-control="watts"]')!;
  const cadenceControl=tool.querySelector<HTMLInputElement>('[data-pk-control="rpm"]')!;
  const rpmOutput=tool.querySelector<HTMLOutputElement>('[data-pk-game-rpm]')!;
  const demoPower=tool.querySelector<HTMLElement>('[data-pk-demo-power]')!;
  const demoCadence=tool.querySelector<HTMLElement>('[data-pk-demo-cadence]')!;
 const demoSpeed=tool.querySelector<HTMLElement>('[data-pk-demo-speed]')!;
 const speedControl=tool.querySelector<HTMLInputElement>('[data-pk-control="mph"]')!;
 const mphOutput=tool.querySelector<HTMLOutputElement>('[data-pk-game-mph]')!;
 const make=(tag:string,attrs:Record<string,string>,text?:string)=>{
  const el=document.createElementNS(NS,tag);
  Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));
  if(text!==undefined)el.textContent=text;
  return el;
 };
 const rect=(parent:SVGElement,x:number,y:number,w:number,h:number,color:string,r=0)=>parent.appendChild(make('rect',{x:String(x),y:String(y),width:String(w),height:String(h),fill:color,rx:String(r)}));
 const text=(parent:SVGElement,x:number,y:number,label:string,size=38,color='#17343b')=>parent.appendChild(make('text',{x:String(x),y:String(y),'font-size':String(size),'font-family':'Minecraft, Pedalkin Minecraft, monospace','font-weight':'700',fill:color},label));
 const line=(parent:SVGElement,x1:number,y1:number,x2:number,y2:number,color:string,width=3)=>parent.appendChild(make('line',{x1:String(x1),y1:String(y1),x2:String(x2),y2:String(y2),stroke:color,'stroke-width':String(width)}));
 const ready=()=>Boolean(lastReal?.connected&&Date.now()-lastSourceTime<7000);
 // Explicit preview mode is session-only; do not alter saved device selection.
 const previewInput=new URLSearchParams(location.search).has('pedalkinPreview')
  ?new URLSearchParams(location.search).get('testInput'):null;
 const inputMode=():SpokemonInputMode=>resolveSpokemonInput(
  simulator&&(previewInput==='power'||previewInput==='cadence'||previewInput==='speed'||previewInput==='heart-rate')
   ?previewInput:getSpokemonInputChoice(),
  ready()&&!!lastReal?.powerAvailable,
  ready()&&!!lastReal?.cadenceAvailable,
  ready()&&!!lastReal?.speedAvailable,
  simulator,
  ready()&&!!lastReal?.heartRateAvailable
 );
 const labelSource=()=>ready()?(inputMode()==='heart-rate'?'HEART RATE SENSOR':inputMode()==='cadence'?'CADENCE SENSOR':inputMode()==='speed'?'SPEED SENSOR':inputMode()==='power'?'POWER SENSOR':'SELECT SENSOR'):simulator?'TEST RIDE':'READY';
 const frame=():SpokemonRideTelemetry=>{
  const route=lastReal&&Array.isArray(lastReal.samples)&&lastReal.samples.length>1?lastReal:null;
  const samples=route?.samples||Array.from({length:97},(_,i)=>85+31*Math.sin(i*.15)+22*Math.sin(i*.39)+65*Math.sin(i*.055));
  const totalMeters=route?.totalMeters||24000;
  if(ready()&&lastReal)return lastReal;
  // Use the rider's actual GPX/generated terrain even before pairing.
  // Never use stale real power, calories, speed or distance in offline mode.
  const i=clamp(Math.floor(simDistance/totalMeters*(samples.length-1)),0,samples.length-2);
  const slope=(samples[i+1]-samples[i])/Math.max(1,totalMeters/(samples.length-1))*100;
  return {distanceMeters:simulator?simDistance:0,totalMeters,samples,elapsedSeconds:simElapsed,endless:route?.endless,
   // The place the simulated rider has reached, not the one the real ride is waiting in.
   biomeId:simulator&&route?.biomeTimeline?biomeAtDistance(route.biomeTimeline,simDistance):route?.biomeId,
   biomeTimeline:route?.biomeTimeline,routeSeed:route?.routeSeed,
   gradePercent:simulator?slope:lastKnownGradePercent,powerWatts:simulator&&inputMode()==='power'?simPower:undefined,
    ftpWatts:Math.max(50,Math.min(1000,Number((document.getElementById('ftp') as HTMLInputElement|null)?.value)||250)),
   cadenceRpm:simulator?simCadence:0,heartRateBpm:simulator?130:null,heartRateAvailable:simulator,
   speedMph:testDrive?testDrive.speedMph:simulator?(inputMode()==='speed'?simSpeed:inputMode()==='cadence'?simCadence*.15:simPower*.083):0,caloriesKcal:simulator?simKcal:0,
   running:simulator&&simulationRunning,connected:false,gear:(document.getElementById('drivetrainMode') as HTMLSelectElement|null)?.value==='virtual'?Number(document.getElementById('gear')?.textContent||'6'):null,powerAvailable:false,cadenceAvailable:false};
 };
 function hideAuthoredExploreProfile(svg:SVGSVGElement){
  // The authored Explore artboard contains a static, filled sample elevation
  // (path.st8 starting at x=380.12; legacy artboard uses path.st32).
  // When the background was made transparent it became visible beneath the
  // live route, creating TWO elevation contours. Hide only that source shape.
  // Never hide the forest image, cream frame, or non-profile SVG elements.
  const originals=svg.querySelectorAll<SVGPathElement>(
   'path.st8[d^="M380.12"],path.st32[d^="M380.12"]'
  );
  originals.forEach(path=>path.setAttribute('visibility','hidden'));
  // Illustrator Explore also contains a completely separate opaque chart
  // BACKGROUND polygon. Hiding the filled contour alone leaves this dark
  // rectangle over the forest. Hide only the exact original chart backdrop,
  // authored grid, old static rider marker, and obsolete distance labels.
  // The dynamic route overlay draws one profile, clipped gradient bands,
  // its own live rider marker, and fresh distance labels.
  svg.querySelectorAll<SVGPolygonElement>('polygon.st34').forEach(polygon=>{
   const points=(polygon.getAttribute('points')||'').trim();
   if(points.startsWith('380.12 435.42 1540.12 435.42'))
    polygon.setAttribute('visibility','hidden');
  });
  svg.querySelectorAll<SVGLineElement>('line.st4,line.st5,line.st1').forEach(el=>{
   const x1=Number(el.getAttribute('x1')),y1=Number(el.getAttribute('y1'));
   if(x1>=380&&x1<=1540&&y1>=435&&y1<=811)
    el.setAttribute('visibility','hidden');
  });
  // The final stray horizontal line is the TOP stroke of Illustrator's
  // unfilled chart boundary rect.st7, not a <line>. Hide that obsolete
  // chart-only rectangle but retain the full cream outer scene frame.
  svg.querySelectorAll<SVGRectElement>('rect.st7').forEach(el=>{
   if(el.getAttribute('x')==='380.12'&&el.getAttribute('y')==='435.42'
      &&el.getAttribute('width')==='1160'&&el.getAttribute('height')==='375.3')
    el.setAttribute('visibility','hidden');
  });
  svg.querySelectorAll<SVGCircleElement>('circle.st30').forEach(el=>{
   if(el.getAttribute('cx')==='818.12'&&el.getAttribute('cy')==='646.42')
    el.setAttribute('visibility','hidden');
  });
  svg.querySelectorAll<SVGTextElement>('text[transform]').forEach(el=>{
   const position=el.getAttribute('transform')||'';
   if(position==='translate(415.12 765.42)'||position==='translate(1435.1187 765.4152)')
    el.setAttribute('visibility','hidden');
  });
 }
 /** MENU is a clean 2x2 grid: JOURNAL/STATS share a left edge, BUDDY and
  * SAVE & CLOSE a right edge; SAVE & CLOSE is tinted as the ride-ending action. */
 function alignExploreMenu(svg:SVGSVGElement):void{
  for(const t of Array.from(svg.querySelectorAll<SVGTextElement>('text[transform]'))){
   const span=t.querySelector('tspan');
   const label=(span?.textContent||t.textContent||'').trim();
   const transform=t.getAttribute('transform')||'';
   if(label==='JOURNAL'&&transform==='translate(1352 938)'&&span&&span.textContent!=='JOURNAL')span.textContent='JOURNAL';
   if(label==='STATS'&&transform==='translate(1436 1004)'&&span)span.setAttribute('x','-84');
   if(label==='SAVE & CLOSE'&&transform==='translate(1609 1004)')t.style.fill='#a3402f';
  }
 }
 /** Empty Creature card: a five-pip "something's rustling" proximity meter
  * toward the next natural encounter. Drawn only when there is no buddy or
  * egg to show, and never alters encounter timing. */
 function paintRustleMeter(svg:SVGSVGElement,show:boolean):void{
  let group=svg.querySelector<SVGGElement>('#pk-rustle');
  if(!show){group?.remove();return;}
  if(encounterCooldown!==rustleSeenCooldown){rustleSeenCooldown=encounterCooldown;rustleBase=Math.min(exploreSeconds,encounterCooldown);}
  const span=Math.max(1,encounterCooldown-rustleBase);
  const ratio=clamp((exploreSeconds-rustleBase)/span,0,1);
  const lit=Math.min(5,Math.floor(ratio*5+1e-9));
  const label=lit>=4?"SOMETHING'S CLOSE!":lit>=2?'RUSTLING NEARBY…':'KEEP RIDING…';
  if(!group){
   group=svg.ownerDocument.createElementNS(NS,'g') as SVGGElement;
   group.id='pk-rustle';group.setAttribute('pointer-events','none');
   const t=svg.ownerDocument.createElementNS(NS,'text');
   for(const [k,v] of Object.entries({x:'1729',y:'652','text-anchor':'middle','font-size':'19',
    'font-family':'Minecraft, Pedalkin Minecraft, monospace','font-weight':'700',fill:'#17343b','data-pk-rustle-label':''}))t.setAttribute(k,v);
   group.append(t);
   for(let i=0;i<5;i++){
    const pip=svg.ownerDocument.createElementNS(NS,'rect');
    for(const [k,v] of Object.entries({x:String(1644+i*36),y:'670',width:'26',height:'26',rx:'4',
     stroke:'#17343b','stroke-width':'3','data-pk-rustle-pip':String(i)}))pip.setAttribute(k,v);
    group.append(pip);
   }
   svg.append(group);
  }
  group.dataset.lit=String(lit);
  const t=group.querySelector('[data-pk-rustle-label]');
  if(t&&t.textContent!==label)t.textContent=label;
  group.querySelectorAll<SVGRectElement>('[data-pk-rustle-pip]').forEach((pip,i)=>
   pip.setAttribute('fill',i<lit?(lit>=4?'#c6744a':'#6aad38'):'#fcf0d6'));
 }
 function drawProfile(root:SVGElement,frame:SpokemonRideTelemetry,palette:readonly string[]){
  const viewport=terrainViewport(frame.samples,frame.totalMeters,frame.distanceMeters,!!frame.endless);
  const f={...frame,...viewport};
  // Exact measured chart inset in the user's 1920x1080 Illustrator SVG.
  // Repaint ONLY this rectangle, preserving forest, cream frame and other UI.
  // In the Illustrator master, the cream frame is rect x=380..1540
  // with a 10-unit stroke CENTERED on its edge. The live chart used to
  // paint over half that stroke, leaving a dark line outside the frame.
  // Keep all dynamic pixels 5 units INSIDE each vertical/bottom border.
  const minX=385.12,maxX=1535.12,top=435.42,bottom=805.72,width=maxX-minX;
  const clipDefs=make('defs',{});
  const innerClip=make('clipPath',{id:'pk-spokemon-frame-clip',clipPathUnits:'userSpaceOnUse'});
  innerClip.appendChild(make('rect',{
   x:String(minX),y:String(top),width:String(width),height:String(bottom-top)
  }));
  clipDefs.appendChild(innerClip);
  root.appendChild(clipDefs);
  const plot=make('g',{'clip-path':'url(#pk-spokemon-frame-clip)'});
  root.appendChild(plot);
  // Transparent Explore profile: keep original forest visible above terrain.
  // Dynamic elevation bands and rider dot remain drawn over the scene.
  const heights=f.samples.filter(Number.isFinite);
  if(heights.length<2)return;
  // No full-width grid over the forest; only terrain-clipped scanlines.
  const low=Math.min(...heights),high=Math.max(...heights),span=Math.max(1,high-low);
  // Keep the terrain to roughly the lower quarter of the scene so the forest
  // art stays the hero; the profile is a guide, not a wall.
  const py=(i:number)=>bottom-21-(heights[i]-low)/span*150;
  const meters=Math.max(1,f.totalMeters),step=meters/(heights.length-1);
  // Trace the exact same interpolated profile used by the cream contour.
  // Sampled rectangular grade columns otherwise poke above the line on
  // descents, even when horizontal scanlines themselves are correctly clipped.
  const outline=['M '+minX.toFixed(2)+' '+py(0).toFixed(1)];
  for(let i=1;i<heights.length;i++){
   const x=minX+width*i/(heights.length-1);
   outline.push('L '+x.toFixed(2)+' '+py(i).toFixed(1));
  }
  const silhouette=outline.join(' ');
  const defs=make('defs',{});
  const clip=make('clipPath',{id:'pk-spokemon-grade-clip',clipPathUnits:'userSpaceOnUse'});
  clip.appendChild(make('path',{d:silhouette+' L '+maxX+' '+bottom+' L '+minX+' '+bottom+' Z'}));
  defs.appendChild(clip);
  plot.appendChild(defs);
  // BOTH the colored grade columns and the horizontal scanlines share one
  // closed silhouette mask. Neither can extend above the white profile line.
  const clipped=make('g',{'clip-path':'url(#pk-spokemon-grade-clip)',opacity:'.82'});
  for(let i=0;i<heights.length-1;i++){
   const x1=minX+width*i/(heights.length-1);
   const x2=minX+width*(i+1)/(heights.length-1);
   const slope=(heights[i+1]-heights[i])/step*100;
   rect(clipped,x1,top,x2-x1+0.5,bottom-top,palette[bucket(slope)]);
  }
  // One clipped scanline layer, not thousands of separate profile fragments.
  const scan=make('g',{opacity:'.35'});
  for(let y=Math.ceil(top/7)*7;y<bottom;y+=7){
   line(scan as SVGElement,minX,y,maxX,y,'#16383d',0.9);
  }
  clipped.appendChild(scan);
  plot.appendChild(clipped);
  // Cream silhouette is drawn last so antialiasing never exposes a grade tip.
  plot.appendChild(make('path',{d:silhouette,fill:'none',stroke:'#fff1d7','stroke-width':'4','stroke-linejoin':'round'}));
  const position=clamp(f.distanceMeters/meters,0,1),x=minX+position*width;
  // Rider height must be evaluated at its exact fractional position.
  // Flooring the sample index made the dot teleport between jagged steps,
  // even though the cream route contour connects those samples smoothly.
  const samplePosition=position*(heights.length-1);
  const leftIndex=Math.min(heights.length-2,Math.floor(samplePosition));
  const fraction=samplePosition-leftIndex;
  const riderY=py(leftIndex)+(py(leftIndex+1)-py(leftIndex))*fraction;
  line(plot,x,top+9,x,bottom-5,'#f6d58c',2);
  plot.appendChild(make('circle',{cx:String(x),cy:String(riderY),r:'10',fill:'#f6d58c',stroke:'#17343b','stroke-width':'3'}));
  // Labels sit on small cream plates so they read over any terrain colour.
  // The current-distance plate rides above the rider dot instead of
  // colliding with it in the corner.
  const plate=(cx:number,cy:number,label:string,anchor:'start'|'middle'|'end',id:string)=>{
   const w=label.length*14+18,h=32;
   const x0=anchor==='middle'?cx-w/2:anchor==='end'?cx-w:cx;
   const g=make('g',{'data-pk-profile-label':id});
   g.appendChild(make('rect',{x:x0.toFixed(1),y:String(cy-h+8),width:String(w),height:String(h),rx:'6',
    fill:'#fcf0d6',stroke:'#17343b','stroke-width':'2.5',opacity:'.95'}));
   const t=text(g as SVGElement,x0+w/2,cy,label,22,'#17343b');
   t.setAttribute('text-anchor','middle');
   plot.appendChild(g);
  };
  const here=(frame.distanceMeters/METERS_PER_MILE).toFixed(1)+' mi';
  const hereX=clamp(x,minX+8+(here.length*14+18)/2,maxX-8-(here.length*14+18)/2);
  plate(hereX,Math.max(top+40,riderY-22),here,'middle','rider');
  const endText=(frame.endless?(viewport.endMeters/METERS_PER_MILE).toFixed(1):(meters/METERS_PER_MILE).toFixed(1))+' mi';
  plate(maxX-10,bottom-10,endText,'end','end');
  // Next climb marker: first sustained >=4% section ahead of the rider.
  const startIndex=Math.ceil(samplePosition);
  for(let i=startIndex;i<heights.length-2;i++){
   const g1=(heights[i+1]-heights[i])/step*100,g2=(heights[i+2]-heights[i+1])/step*100;
   if(g1>=4&&g2>=4){
    const cx=minX+width*i/(heights.length-1);
    if(cx-x<60)break;
    let peak=i+1;
    while(peak<heights.length-1&&heights[peak+1]>heights[peak])peak++;
    const gradeAvg=(heights[peak]-heights[i])/Math.max(step,(peak-i)*step)*100;
    const away=((i*step-f.distanceMeters)/METERS_PER_MILE);
    const marker=make('g',{'data-pk-profile-label':'next-climb'});
    marker.appendChild(make('path',{d:'M '+cx.toFixed(1)+' '+(py(i)-6).toFixed(1)+' l -9 -16 h 18 Z',
     fill:'#c6744a',stroke:'#17343b','stroke-width':'2'}));
    plot.appendChild(marker);
    plate(clamp(cx,minX+90,maxX-90),Math.max(top+40,py(i)-30),'CLIMB '+Math.round(gradeAvg)+'% IN '+away.toFixed(1)+' mi','middle','climb');
    break;
   }
  }
 }
 /** Current encounter snapshot is independent of Illustrator SVG paint timing. */
 function publishCurrentEncounter():void{
  if(!active()||getScene()!=='encounter'||descentPausedEncounter)return;
  const f=frame(),metric=inputMode();
  // The same telemetry frame is shared with the read-only cinematic view.
  // No second scoring engine, saving, FTMS or resistance commands.
  window.dispatchEvent(new CustomEvent('spindlkin:cinematic-frame',{detail:f}));
  const base=metric==='heart-rate'?(loadHeartRateZone().min+loadHeartRateZone().max)/2:
   metric==='cadence'?cadenceBaseline:metric==='speed'?speedBaselineMph:
   encounterPowerTarget?.center||Math.max(50,Math.min(1000,f.ftpWatts||250));
  const challenge=temperamentFeedback||(metric==='heart-rate'
   ?evaluateHeartRateTemperament(loadHeartRateZone(),0,false,0,temperamentAttempt)
   :metric==='cadence'
   ?evaluateCadenceTemperament(species.personality,cadenceBaseline,0,false,0,temperamentAttempt)
   :metric==='speed'
   ?evaluateSpeedTemperament(species.personality,speedBaselineMph,0,false,0,temperamentAttempt)
   :metric==='power'&&encounterPowerTarget
   ?evaluateAdaptivePowerTemperament(species.personality,encounterPowerTarget.min,encounterPowerTarget.max,0,false,0,temperamentAttempt)
   :evaluateTemperament(species.personality,Math.max(50,f.ftpWatts||250),0,false,0,temperamentAttempt));
  const unit=metric==='heart-rate'?'BPM':metric==='cadence'?'RPM':metric==='speed'?'MPH':'W';
  publishEncounterOverlayState({
   scene:'encounter',name:species.name,speciesId:species.id,
   // Match the scenery the rider actually sees: boundaries are deferred
   // until this encounter ends, even if ride distance crosses a biome edge.
   biomeId:isBiomeId(host.dataset.pkLastShownBiome)?host.dataset.pkLastShownBiome:activeBiomeForPreview(f.biomeId),
   temperament:species.personality,
   announcement:'A '+species.personality.toUpperCase()+' '+species.name+' appeared!',
   targetMin:challenge.targetMin,targetMax:challenge.targetMax,unit,
   // Full travel range of a gliding (Curious/Playful) target, so gauges hold
   // a fixed scale and the green zone visibly slides along it.
   envelopeMin:challenge.envelopeMin,envelopeMax:challenge.envelopeMax,
   targetMotion:challenge.motion,
   effort:filteredEffort,
   axisMin:metric==='heart-rate'?Math.max(30,loadHeartRateZone().min-25):
    metric==='power'&&encounterPowerTarget?Math.max(0,base-75):Math.max(0,base*.35),
   axisMax:metric==='heart-rate'?Math.min(240,loadHeartRateZone().max+25):
    metric==='power'&&encounterPowerTarget?base+75:base*1.30,
   trust,patience,patienceMax:ENCOUNTER_PATIENCE_SECONDS,
   artSrc:species.artSrc||'',outcome,
   newDiscovery:outcome==='captured'&&Boolean(captureResult&&!captureResult.duplicate),
   captureHoldMs:outcome==='captured'?(pendingTame?TAME_CHOICE_MS:captureResult?.duplicate?1000:5000):undefined,
   rarity:normalizedRarity(species.rarity),
   tameChoice:pendingTame?{name:pendingTame.name,keeps:buddy()?.name||activeEgg()?.name||'',
    secondsLeft:Math.max(0,Math.ceil((pendingTame.until-performance.now())/1000))}:undefined
  });
 }
 /** Explicit Explore snapshot clears the last encounter in an already-open
  * document PiP window. Real hardware data still comes from ride-frame. */
 const overlayUnit=()=>{
  const metric=inputMode();
  return metric==='heart-rate'?'BPM':metric==='cadence'?'RPM':metric==='speed'?'MPH':'W';
 };
 function publishExploreOverlay(force=false):void{
  if(!active()||(!force&&getScene()!=='explore'))return;
  const f=frame();
  publishEncounterOverlayState({
   scene:'explore',biomeId:activeBiomeForPreview(f.biomeId),unit:overlayUnit()
  });
 }
 function publishCurrentOverlay():void{
  if(!active())return;
  if(getScene()==='encounter'&&!descentPausedEncounter)publishCurrentEncounter();
  else publishExploreOverlay(descentPausedEncounter);
 }
 const onOverlayStateRequest=()=>publishCurrentOverlay();
 window.addEventListener('spindlkin:overlay-state-request',onOverlayStateRequest);
 window.addEventListener('spindlkin:biome-preview-change',()=>paint());
 function paint(){
  // Draw only after the new SVG has been covered and swapped, preventing
  // preauthored sample readouts from flashing on screen during reveal.
  if(!active()||(options.isTransitioning?.()&&!options.canPaintDuringTransition?.()))return;
  const object=slot.querySelector<HTMLObjectElement>('object.pk-exact-artboard');
  const doc=object?.contentDocument;
  const svg=doc?.documentElement as unknown as SVGSVGElement|null;
  // Keep the original SVG isolated; it is not rebuilt on every telemetry tick.
  if(!svg||svg.localName!=='svg')return;
  const f=frame();
  // Use the route's real active biome, except in the explicit visual preview.
  // No power/cadence/ride data is modified by the preview override.
  const desiredBiome=activeBiomeForPreview(f.biomeId);
  // A biome boundary reached mid-tame must not change scenery or the
  // challenge out from under the rider. Show it when Explore resumes.
  const previousBiome=host.dataset.pkLastShownBiome;
  const inEncounter=getScene()==='encounter';
  const previewOnly=new URLSearchParams(location.search).get('biomePreview')==='1';
  const biome=(!previewOnly&&inEncounter&&
   (previousBiome==='forest'||previousBiome==='coast'||previousBiome==='mountain'||previousBiome==='desert'))
   ?previousBiome:desiredBiome;
  host.dataset.pkLastShownBiome=biome;
  applyBiomeVisuals(svg,biome);
  const gradePalette=transitioningGradePalette(svg);
  const themedFrame={...f,biomeId:biome};
  const egg=activeEgg();
  const currentBuddy=buddy();
  // Only standard illustrated buddies unlock their approved level palettes.
  // Golden is independent, and future Purified art remains a separate slot.
  const buddyLevel=currentBuddy?levelAt(currentBuddy.xp||0):1;
  const buddyColorTier=getBuddyVariantForSession()==='golden'?0:colorMilestone(buddyLevel);
  // Draw buddy art on BOTH authored Explore and Encounter artboards before
  // the modern painter's early return; legacy-only rendering hid the buddy.
  const existingBuddy=svg.querySelector('#pk-active-buddy');
  if((existingBuddy?.getAttribute('data-creature-id')||'')!==(egg&&!demoHatched?'egg:'+egg.id:(demoHatched?'pipcone':(currentBuddy?.id||'')+':'+getBuddyVariantForSession()+':level-'+buddyColorTier))){
   existingBuddy?.remove();
   if(egg&&!demoHatched){
    const group=svg.ownerDocument.createElementNS(NS,'g');
    group.id='pk-active-buddy';group.setAttribute('data-creature-id','egg:'+egg.id);
    const backdrop=svg.ownerDocument.createElementNS(NS,'rect');
    for(const [k,v] of Object.entries({x:'1660',y:'607',width:'131',height:'113',fill:'#fcf0d6'}))backdrop.setAttribute(k,v);
    group.append(backdrop);
    const image=svg.ownerDocument.createElementNS(NS,'image');
    for(const [k,v] of Object.entries({x:'1680',y:'611',width:'90',height:'100',
      preserveAspectRatio:'xMidYMid meet','image-rendering':'pixelated',
      'data-pk-buddy-egg':egg.id}))image.setAttribute(k,v);
    group.append(image);svg.append(group);
    attachPixelArt(image,eggArtworkSource(egg));
   }else if(currentBuddy||demoHatched){
    const creature=findSpindlkin(demoHatched?'pipcone':currentBuddy?.id);
    if(creature){
     const group=svg.ownerDocument.createElementNS(NS,'g');
     group.id='pk-active-buddy';group.setAttribute('data-creature-id',demoHatched?creature.id:creature.id+':'+getBuddyVariantForSession()+':level-'+buddyColorTier);
     const backdrop=svg.ownerDocument.createElementNS(NS,'rect');
     for(const [k,v] of Object.entries({x:'1660',y:'607',width:'131',height:'113',fill:'#fcf0d6'}))backdrop.setAttribute(k,v);
     group.append(backdrop);
     const sprite=svg.ownerDocument.createElementNS(NS,'svg');
     for(const [k,v] of Object.entries({x:'1659',y:'608',width:'132',height:'112',viewBox:'730 355 460 370',preserveAspectRatio:'xMidYMid meet'}))sprite.setAttribute(k,v);
     sprite.setAttribute('role','img');sprite.setAttribute('aria-label',creature.name+' active buddy');
     sprite.setAttribute('shape-rendering','crispEdges');
     addWorkingCreatureSilhouette(sprite,getBuddyVariantForSession()==='golden'?{...creature,variant:'golden'}:creature,buddyLevel);
     // Buddy artwork must never share the Encounter sprite ID. Otherwise
     // an encounter refresh can mistake this nested sprite for the active
     // encounter and remove it when clearing #pk-working-creature.
     sprite.querySelector('#pk-working-creature')?.setAttribute('id','pk-buddy-creature');
     sprite.querySelector('#pk-buddy-creature > text')?.remove();
     group.append(sprite);svg.append(group);
    }
   }
  }
  // The submitted Illustrator placeholders use their original coordinates;
  // paintAuthoredBuddyXp hides them on both Explore and Encounter views.
   const ftp=Math.max(50,Math.min(1000,f.ftpWatts||250));
   const metric=inputMode();
    const challenge=temperamentFeedback||(metric==='heart-rate'
     ?evaluateHeartRateTemperament(loadHeartRateZone(),0,false,0,temperamentAttempt)
     :metric==='cadence'
     ?evaluateCadenceTemperament(species.personality,cadenceBaseline,0,false,0,temperamentAttempt)
     :metric==='speed'?evaluateSpeedTemperament(species.personality,speedBaselineMph,0,false,0,temperamentAttempt)
     :metric==='power'&&encounterPowerTarget
     ?evaluateAdaptivePowerTemperament(species.personality,encounterPowerTarget.min,encounterPowerTarget.max,0,false,0,temperamentAttempt)
     :evaluateTemperament(species.personality,ftp,0,false,0,temperamentAttempt));
  // The three revised Illustrator artboards are displayed unchanged.
  // This opt-in path updates the original text layers only. Do not draw
  // replacement cards, move the source elements, or restyle the SVG.
  if(!['legacy','encounter-03'].includes(new URLSearchParams(location.search).get('artboard')||'')){
   const scene=getScene();
   const corruptionActive=CORRUPTION_EXPANSION_ENABLED&&Boolean(corruption.pendingId&&corruption.ambushVisible&&scene==='encounter');
   const battle=corruption.battle;
   const currentXp=Math.max(0,buddy()?.xp||0);
   const currentLevel=levelAt(currentXp);
   const xpLower=threshold(currentLevel-1),xpUpper=threshold(currentLevel);
   const egg=activeEgg();
   const friendship=egg&&!demoHatched?
    (egg.xp>=egg.requiredXp?'EGG READY - ART PENDING':
     'INCUBATION '+Math.floor(Math.min(egg.requiredXp,egg.xp+demoEggXp))+' / '+egg.requiredXp+' XP'):
    'FRIENDSHIP LV. '+currentLevel+' - XP '+Math.floor(currentXp-xpLower)+' / '+(xpUpper-xpLower);
   const units=metric==='heart-rate'?'BPM':metric==='cadence'?'RPM':metric==='speed'?'MPH':'W';
   const announcement=corruptionActive?'A CORRUPTED '+species.name.toUpperCase()+' BLOCKS THE TRAIL!':
    outcome==='captured'?species.name+' joined your collection!':
    outcome==='escaped'?species.name+' wandered away.':
    'A '+species.personality.toUpperCase()+' '+species.name+' appeared!';
   const instruction=corruptionActive
    ?corruption.phase==='prompt'?'CHOOSE PURIFY OR LET IT GO. TARGET '+(corruption.targetWatts||'—')+' W.'
    :corruption.phase==='warmup'?'PEDAL EASY · REWARMUP '+Math.ceil(battle?.warmupRemaining||0)+' SEC.'
    :corruption.phase==='paused'?'PAUSED · RECONNECT THEN WARM UP SAFELY.'
    :'HOLD '+(corruption.targetWatts||'—')+' W · '+Math.ceil(battle?.remainingSeconds||0)+' SEC LEFT · STOP ANY TIME.'
    :outcome==='captured'?'Your new friend is ready to ride!':
    outcome==='escaped'?'Keep riding to discover another.':
    'Stay steady '+challenge.targetMin+' - '+challenge.targetMax+' '+units+" to earn it's trust!";
   paintSubmittedSvg(svg,scene,themedFrame,{
    trust:corruptionActive?100*Math.min(1,(battle?.qualifyingSeconds||0)/requiredPurificationSeconds()):trust,
    patience:corruptionActive?(battle?.remainingSeconds||180):patience,
    announcement,instruction,
    friendship:corruptionActive?'PURIFICATION '+Math.floor(battle?.qualifyingSeconds||0)+
     ' / '+requiredPurificationSeconds()+' SEC':friendship,
    virtualShifting:(document.getElementById('drivetrainMode') as HTMLSelectElement|null)?.value==='virtual',
    // Local frame can lag the Click connection by one tick. Use the current
    // native gear when virtual mode is active, never revert to calorie text.
    gear:Number.isFinite(f.gear)&&f.gear!>=1?f.gear:Number(document.getElementById('gear')?.textContent)||null
   });
   const xpRatio=egg&&!demoHatched
    ?clamp((egg.xp+demoEggXp)/Math.max(1,egg.requiredXp),0,1)
    :clamp((currentXp-xpLower)/Math.max(1,xpUpper-xpLower),0,1);
   paintAuthoredBuddyXp(svg,xpRatio);
   {const shown=egg&&!demoHatched?null:findSpindlkin(demoHatched?'pipcone':currentBuddy?.id);
    paintBuddyTitle(svg,egg&&!demoHatched?egg.name:shown?.name||null,shown?normalizedRarity(shown.rarity):null);}
   paintRustleMeter(svg,scene==='explore'&&!egg&&!demoHatched&&!currentBuddy);
   {// Same state, published for the full-width screen (presentation only).
    const shown=egg&&!demoHatched?null:findSpindlkin(demoHatched?'pipcone':currentBuddy?.id);
    const live=ready()||simulator;
    window.dispatchEvent(new CustomEvent('spindlkin:fullwidth-hud',{detail:{
     scene,frame:themedFrame,biome,message,
     status:ready()?'REAL RIDE · '+labelSource():simulator?'TEST RIDE · '+inputMode().toUpperCase():'CONNECT A SENSOR OR START A TEST RIDE',
     statusState:ready()?'real':live?'test':'idle',
     metric,
     buddy:egg&&!demoHatched?{name:egg.name,speciesId:null,rarity:null,artSrc:null,level:1,egg:true,golden:false}:
      shown?{name:shown.name,speciesId:shown.id,rarity:normalizedRarity(shown.rarity),artSrc:shown.artSrc||null,
       level:buddyLevel,egg:false,golden:getBuddyVariantForSession()==='golden'}:null,
     friendship,xpRatio,
     encounterInSeconds:scene==='explore'&&Number.isFinite(encounterCooldown-exploreSeconds)?Math.max(0,encounterCooldown-exploreSeconds):null,
     virtualShifting:(document.getElementById('drivetrainMode') as HTMLSelectElement|null)?.value==='virtual',
     gear:Number.isFinite(f.gear)&&f.gear!>=1?f.gear:Number(document.getElementById('gear')?.textContent)||null
    }}));
   }
   emphasizeLeftMetric(svg,metric==='heart-rate'?'heartrate':metric==='none'?null:metric);
   if(CORRUPTION_EXPANSION_ENABLED)paintCorruptionTint(svg,corruptionActive);
   // The SVG's light-green hill is a placeholder authored in Illustrator.
   // Keep the uploaded file intact and hide only that one path in preview.
   host.dataset.pkBottomRightChart=scene==='encounter'?'true':'false';
   if(scene==='explore'){
    svg.querySelector<SVGPathElement>('path.st26[d^="M378.5"]')?.setAttribute('visibility','hidden');
    alignExploreMenu(svg);
    if(view.parentNode!==slot)slot.append(view);
    view.replaceChildren();
    drawProfile(view,themedFrame,gradePalette); // Unchanged terrain geometry, six biome-derived grade colors.
    // Restore the two prompt lines in the exact original left-bottom
    // dialogue frame, using the gameplay message and sensor instructions.
    let dialogue=svg.querySelector<SVGGElement>('#pk-submitted-explore-dialogue');
    if(!dialogue){
     dialogue=make('g',{id:'pk-submitted-explore-dialogue','pointer-events':'none'}) as SVGGElement;
     dialogue.append(
      make('text',{x:'56',y:'928','font-size':'43','font-family':'Minecraft, Pedalkin Minecraft, monospace',
       'font-weight':'700',fill:'#102f36','data-line':'announcement'}),
      make('text',{x:'56',y:'1004','font-size':'33','font-family':'Minecraft, Pedalkin Minecraft, monospace',
       'font-weight':'700',fill:'#102f36','data-line':'instruction'})
     );
     svg.append(dialogue);
    }
    const instruction=ready()?'REAL RIDE · '+labelSource():
     simulator?'TEST RIDE · '+inputMode().toUpperCase():
     'CONNECT A SENSOR OR START A TEST RIDE';
    for(const [selector,value,baseSize] of [
     ['[data-line="announcement"]',message,43],
     ['[data-line="instruction"]',instruction,24]
    ] as const){
     const node=dialogue.querySelector<SVGTextElement>(selector);
     if(!node)continue;
     if(node.textContent!==value)node.textContent=value;
     node.setAttribute('font-size',String(baseSize));
     const width=node.getComputedTextLength();
     if(width>1200)node.setAttribute('font-size',String(Math.max(18,baseSize*1200/width)));
    }
    // The sensor/ride state is secondary to the story line: show it as a
    // compact status badge instead of a second headline.
    const instructionNode=dialogue.querySelector<SVGTextElement>('[data-line="instruction"]');
    if(instructionNode){
     instructionNode.setAttribute('x','74');instructionNode.setAttribute('y','1002');
     let chip=dialogue.querySelector<SVGRectElement>('[data-line="instruction-chip"]');
     if(!chip){
      chip=make('rect',{'data-line':'instruction-chip',x:'56',y:'974',height:'40',rx:'8',
       fill:'#f6d58c',stroke:'#102f36','stroke-width':'3'}) as SVGRectElement;
      dialogue.insertBefore(chip,instructionNode);
     }
     const live=ready()||simulator;
     chip.setAttribute('fill',ready()?'#9eca96':simulator?'#f6d58c':'#f4c6b8');
     chip.setAttribute('width',String(Math.round(instructionNode.getComputedTextLength()+36)));
     dialogue.dataset.state=ready()?'real':live?'test':'idle';
    }
    {const parent=options.overlayParent?.()||slot;if(eggOverlayView.parentNode!==parent)parent.append(eggOverlayView);}
    if(eggAnnouncement&&(eggAnnouncement.phase==='discovered'&&pendingEgg||
       performance.now()<eggAnnouncementUntil)){
     renderEggAnnouncement(eggOverlayView,eggAnnouncement);
    }else{
     eggAnnouncement=null;
     eggOverlayView.replaceChildren();
    }
   }else{
    view.remove();
    eggOverlayView.remove();
    // The submitted Encounter SVG only supplies the 1920x1080 screen art.
    // Its center creature slot (x=730..1190, y=355..725) must still render
    // the ACTUAL selected encounter species. Previously this preview path
    // returned before the existing creature renderer was reached.
    // Reuse approved species artwork where available, or the same original
    // in-game fallback silhouette as the legacy Encounter view. Never
    // regenerate the sprite every telemetry frame.
    const currentSprite=svg.querySelector<SVGGElement>(':scope > #pk-working-creature');
    const spriteVariant=species.variant==='golden'?'golden':'standard';
    if(currentSprite?.dataset.creatureId!==species.id||
       currentSprite?.dataset.creatureVariant!==spriteVariant){
     addWorkingCreatureSilhouette(svg,species);
     const sprite=svg.querySelector<SVGGElement>('#pk-working-creature');
     if(sprite){
      sprite.dataset.creatureId=species.id;
      sprite.dataset.creatureVariant=spriteVariant;
     }
    }
    // The current Illustrator Encounter path returns before the legacy
    // Tame Gauge 2.0 renderer below. Attach the SAME persistent gauge here,
    // using the exact filtered effort and target as the capture rules.
    const base=metric==='heart-rate'?(loadHeartRateZone().min+loadHeartRateZone().max)/2:
     metric==='cadence'?cadenceBaseline:metric==='speed'?speedBaselineMph:
     encounterPowerTarget?.center||ftp;
    updateTameGauge(svg,{
     effort:filteredEffort,targetMin:challenge.targetMin,targetMax:challenge.targetMax,
     axisMin:metric==='heart-rate'?Math.max(30,loadHeartRateZone().min-25):
      metric==='power'&&encounterPowerTarget?Math.max(0,base-75):base*.35,
     axisMax:metric==='heart-rate'?Math.min(240,loadHeartRateZone().max+25):
      metric==='power'&&encounterPowerTarget?base+75:base*1.30,
     moving:Boolean(f.running&&metric!=='none'&&isQualifyingActivity({
      mode:metric,running:!!f.running,cadenceRpm:f.cadenceRpm,
      speedMph:f.speedMph,powerWatts:f.powerWatts
     })),
     outcome
    });
    // The corrected placement is the BOTTOM-RIGHT menu rectangle.
    // Bottom-left Encounter dialogue and prompts are not moved.
    paintSubmittedEncounterProfile(svg,themedFrame,gradePalette);
    if(CORRUPTION_EXPANSION_ENABLED)paintCorruptedCreature(svg,corruptionActive);
   }
   if(scene==='explore')removeTameGauge(svg);
   // Follow the crossfade on the exact original profile without touching
   // trainer cadence/telemetry or re-generating the elevation data.
   if(isBiomeTransitioning(svg)&&!host.dataset.pkBiomePainting){
    host.dataset.pkBiomePainting='true';
    window.setTimeout(()=>{delete host.dataset.pkBiomePainting;paint();},240);
   }
   refreshCorruptionActions();
   status.textContent=labelSource();
   note.textContent=ready()?'Live sensor readings are driving the game.':'No sensor detected. Start a simulated test ride to explore.';
   simButton.textContent=simulator?(simulationRunning?'PAUSE TEST RIDE':'RESUME TEST RIDE'):'START TEST RIDE';
   tool.querySelector<HTMLButtonElement>('[data-pk-control="session"]')!.disabled=!ready();
   tool.querySelector<HTMLButtonElement>('[data-pk-control="finish"]')!.disabled=!ready();
   return;
  }
  refreshCorruptionActions();
  // The supplied SVG owns the layout. Live data only updates the authored panels.
  svg.querySelector('#pk-game-progression')?.remove();
  const hud=make('g',{id:'pk-game-progression','pointer-events':'none'});
  const scene=getScene();
  const currentXp=Math.max(0,currentBuddy?.xp||0);
  const currentLevel=levelAt(currentXp);
  const xpLower=threshold(currentLevel-1),xpUpper=threshold(currentLevel);
  const xpRatio=egg&&!demoHatched?clamp((egg.xp+demoEggXp)/egg.requiredXp,0,1):clamp((currentXp-xpLower)/(xpUpper-xpLower),0,1);
  // Shared companion card, using exactly the artist's XP bar bounds.
  rect(hud,1581,716,306,88,'#fcf0d6',0);
  text(hud,1586.3,745.3,
   demoHatched?'PIPCONE HATCHED! (TEST ONLY)':
   egg?(egg.xp>=egg.requiredXp?'EGG READY - ART PENDING':
    'INCUBATION '+Math.floor(Math.min(egg.requiredXp,egg.xp+demoEggXp))+' / '+egg.requiredXp+' XP'):
   'FRIENDSHIP LV. '+currentLevel+' - XP '+Math.floor(currentXp-xpLower)+' / '+(xpUpper-xpLower),
   17,'#102f36');
  rect(hud,1592.9,758.2,274.9,40.5,'#fcf0d6',6.8);
  if(xpRatio>0)rect(hud,1596,761.3,268.7*xpRatio,34.3,'#6aad38',4.5);
  hud.appendChild(make('rect',{x:'1592.9',y:'758.2',width:'274.9',height:'40.5',
   rx:'6.8',fill:'none',stroke:'#102f36','stroke-width':'6'}));
  if(currentBuddy&&performance.now()<levelFlashUntil)
   text(hud,1745,784,'LEVEL UP!',19,'#102f36');
  if(scene==='encounter'){
   // The supplied trust and patience bars are fixed bounding boxes, not fills.
   const borderedBar=(x:number,y:number,w:number,h:number,ratio:number,fill:string,r:number)=>{
    rect(hud,x,y,w,h,'#fcf0d6',r);
    if(ratio>0)rect(hud,x+3,y+3,(w-6)*clamp(ratio,0,1),h-6,fill,Math.max(1,r-2));
    hud.appendChild(make('rect',{x:String(x),y:String(y),width:String(w),height:String(h),
     rx:String(r),fill:'none',stroke:'#102f36','stroke-width':'5'}));
   };
   borderedBar(1592.9,199.3,138.6,40.5,trust/100,'#d27573',4.8);
   borderedBar(1588.3,383.9,233.7,40.5,patience/ENCOUNTER_PATIENCE_SECONDS,'#f4d58e',6.3);
  }
  const set=(transform:string,value:string,maxWidth?:number)=>{
   const match=/translate\(([-\d.]+)\s+([-\d.]+)\)/.exec(transform);
   const t=svg.querySelector<SVGTextElement>('text[transform="'+transform+'"]')||
    (match?Array.from(svg.querySelectorAll<SVGTextElement>('text[transform]')).find(el=>{
     const m=/translate\(([-\d.]+)\s+([-\d.]+)\)/.exec(el.getAttribute('transform')||'');
     return !!m&&Math.abs(Number(m[1])-Number(match[1]))<0.7&&
      Math.abs(Number(m[2])-Number(match[2]))<0.7;
    }):undefined);
   if(!t)return;
   const span=t.querySelector<SVGTSpanElement>('tspan');
   if(span){if(span.textContent!==value)span.textContent=value;}
   else if(t.textContent!==value)t.textContent=value;
   if(maxWidth===undefined)return;
   // The Illustrator text uses the supplied Minecraft font. Preserve its
   // baseline and original size whenever it fits; only reduce its font size
   // if the ENTIRE dynamic message would exceed the cream dialogue panel.
   const fontView=svg.ownerDocument.defaultView;
   const computed=fontView?.getComputedStyle(t).fontSize;
   const initialSize=parseFloat(computed||'');
   const baseSize=Number(t.dataset.pkOriginalFontSize)||
    (Number.isFinite(initialSize)&&initialSize>0?initialSize:44);
   if(!t.dataset.pkOriginalFontSize)t.dataset.pkOriginalFontSize=String(baseSize);
   t.style.fontSize=baseSize+'px';
   const measured=t.getComputedTextLength();
   if(Number.isFinite(measured)&&measured>maxWidth){
    const ratio=Math.min(1,(maxWidth-8)/measured);
    t.style.fontSize=(baseSize*ratio).toFixed(2)+'px';
   }
  };
  const virtualShifting=(document.getElementById('drivetrainMode') as HTMLSelectElement|null)?.value==='virtual';
  set('translate(52 738.5)',virtualShifting?'VIRTUAL GEAR':'CALORIES (EST.)',295);
  const numbers=[
   ['translate(48 161.5)',f.powerWatts==null?'— W':Math.round(f.powerWatts)+' W'],
   ['translate(177 161.5)',''], // Don't show the stale example W/kg.
   ['translate(48 284.3)',f.heartRateBpm==null?'— BPM':Math.round(f.heartRateBpm)+' BPM'],
   ['translate(48 407.1)',f.cadenceRpm==null?'— RPM':Math.round(f.cadenceRpm)+' RPM'],
   ['translate(48 529.9)',(f.speedMph||0).toFixed(1)+' MPH'],
   ['translate(48 652.8)',f.gradePercent.toFixed(1)+' %'],
   ['translate(48 778.5)',virtualShifting?String(Math.max(1,Math.min(24,Math.round(f.gear||Number(document.getElementById('gear')?.textContent)||6)))).padStart(2,'0')+' / 24':Math.max(0,Math.round(f.caloriesKcal||0))+' KCAL'],
   ['translate(1590.5 183.8)',scene==='encounter'?Math.floor(trust)+'%':''],
   ['translate(1586.3 368)',scene==='encounter'?Math.ceil(patience)+' s':'']
  ] as const;
  // Hide BOTH the outlined tracks (st24) and the colored fills, all
  // inside the six left-side metric cards. Earlier preview hid only fills.
  const leftBarPrefixes=['M54,168h244','M54,290.8h244','M54,413.6h244',
   'M54,536.4h244','M54,659.3h244','M54,785h244',
   'M54,171','M52.4,293.8','M52.39,293.8','M52.9,416.6','M52.88,416.6',
   'M54,539.4','M54,662.3','M54,788'];
  for(const path of Array.from(svg.querySelectorAll<SVGPathElement>('path[d]'))){
   if(leftBarPrefixes.some(prefix=>path.getAttribute('d')?.startsWith(prefix)))path.style.display='none';
  }
  for(const [selector,value] of numbers){
   set(selector,value);
   if(!selector.startsWith('translate(48 ')||!value)continue;
   const node=svg.querySelector<SVGTextElement>('text[transform="'+selector+'"]');
   if(!node)continue;
   const span=node.querySelector<SVGTSpanElement>('tspan');
   // Push baseline ~19 pixels below the old Illustrator baseline.
   // Font fits inside 99 px metric panels without touching the label.
   node.setAttribute('dy','19');
   node.style.fontSize='48px';
   if(span)span.style.fontSize='48px';
   const measured=node.getComputedTextLength();
   if(measured>292){
    const fitted=Math.max(30,Math.floor(48*292/measured));
    node.style.fontSize=fitted+'px';
    if(span)span.style.fontSize=fitted+'px';
   }
  }
  if(scene==='explore'){
   // Preserve the TWO existing Encounter-sized panels. Only the data inside
   // changes to the user's Explore screenshot; no extra or resized cards.
   const ascentMeters=(()=>{
    const samples=f.samples.filter(Number.isFinite);
    if(samples.length<2||f.totalMeters<=0)return 0;
    const completed=clamp(f.distanceMeters/f.totalMeters,0,1)*(samples.length-1);
    let sum=0;
    for(let i=1;i<=Math.floor(completed);i++)sum+=Math.max(0,samples[i]-samples[i-1]);
    const index=Math.floor(completed),fraction=completed-index;
    if(index<samples.length-1)sum+=Math.max(0,samples[index+1]-samples[index])*fraction;
    return sum;
   })();
   const miles=(f.distanceMeters/METERS_PER_MILE).toFixed(1)+' mi.';
   const feet=Math.round(ascentMeters*3.280839895).toLocaleString('en-US')+' ft.';
   const seconds=Math.max(0,Math.floor(f.elapsedSeconds||0));
   const elapsed=Math.floor(seconds/3600)+' hr '+Math.floor(seconds%3600/60)+' min';
   // Inset backgrounds conceal the capture-only labels and progress bars,
   // without covering any outer #102f36 border or changing card geometry.
   rect(hud,1573,104,316,145,'#fcf0d6');
   text(hud,1590,132,'DISTANCE TRAVELED',20,'#214f55');
   text(hud,1590,172,miles,40,'#102f36');
   text(hud,1590,207,'ELEVATION GAINED',20,'#214f55');
   text(hud,1590,247,feet,39,'#102f36');
   rect(hud,1573,284,316,148,'#fcf0d6');
   text(hud,1590,320,'ELAPSED TIME',24,'#214f55');
   text(hud,1590,378,elapsed,37,'#102f36');
   // The existing divider, BIOME / PINE FOREST and companion card remain.
  }
  // Text lives in its original authored SVG positions, not in new popups.
  if(scene==='encounter'){
   const announcement=outcome==='captured'
    ?captureResult?.duplicate?species.name+'! +'+captureResult.bonusXp+' FRIENDSHIP XP':species.name+' joined your collection!'
    :outcome==='escaped'?species.name+' wandered away.'
    :'A '+(specialColorEncounter?'GOLDEN ':'')+species.personality.toUpperCase()+' '+species.name+' appeared!';
   const cue=species.personality==='shy'?'Stay steady':
    species.personality==='gentle'?'Ride gently':
    species.personality==='stubborn'?'Hold strong':
    challenge.cue==='BRISK'?'Ride brisk':'Ride easy';
   const requirement=outcome==='captured'?(captureResult?.duplicate
     ?'CAPTURED ×'+captureResult.totalCaptures+' · FRIENDSHIP LV. '+captureResult.levelAfter
     +(captureResult.levelAfter>captureResult.levelBefore?' · LEVEL UP!':'')
     :pendingTame?'CLICK + KEEP AS BUDDY  ·  - STOW':'Your new friend is ready to ride!'):
    outcome==='escaped'?'Keep riding to discover another.':
    cue+' '+challenge.targetMin+' - '+challenge.targetMax+(metric==='heart-rate'?' BPM':metric==='cadence'?' RPM':metric==='speed'?' MPH':' W')+' to earn its trust!';
   // Preserve the approved dialogue copy and its Illustrator typography.
   // Creature art remains unobstructed. The lower-right menu area now shows
   // actual upcoming terrain; the original route/FTMS gradient is unchanged.
   set('translate(56 926.7)',announcement,1205);
   set('translate(56 1004.1)',requirement,1205);
   paintEncounterTerrainAndPrompt(svg,hud,f,{
    name:species.name,temperament:species.personality,cue,
    targetMin:challenge.targetMin,targetMax:challenge.targetMax,
    unit:metric==='heart-rate'?'BPM':metric==='cadence'?'RPM':metric==='speed'?'MPH':'W',
    trust,patience,outcome,
    currentEffort:filteredEffort,
    moving:Boolean(f.running&&metric!=='none'&&
      (metric==='heart-rate'?((f.cadenceRpm||0)>=20||(f.powerWatts||0)>50||(f.speedMph||0)>=2):
       metric==='cadence'?(f.cadenceRpm||0)>=20:
       metric==='speed'?(f.speedMph||0)>=2:(f.powerWatts||0)>50))
   });
  }else{
   set('translate(56 946)',message,1212);
   set('translate(56 1001.0032)',ready()?'REAL RIDE · '+labelSource():simulator?'TEST RIDE · '+inputMode().toUpperCase():'CONNECT SENSORS OR START TEST RIDE',1212);
  }
  svg.appendChild(hud);
  if(scene==='encounter'){
   const base=metric==='heart-rate'?(loadHeartRateZone().min+loadHeartRateZone().max)/2:metric==='cadence'?cadenceBaseline:metric==='speed'?speedBaselineMph:encounterPowerTarget?.center||ftp;
   const effort=filteredEffort;
   updateTameGauge(svg,{
    effort,targetMin:challenge.targetMin,targetMax:challenge.targetMax,
    axisMin:metric==='heart-rate'?Math.max(30,loadHeartRateZone().min-25):metric==='power'&&encounterPowerTarget?Math.max(0,base-75):base*.35,
    axisMax:metric==='heart-rate'?Math.min(240,loadHeartRateZone().max+25):metric==='power'&&encounterPowerTarget?base+75:base*1.30,
    moving:Boolean(f.running&&metric!=='none'&&isQualifyingActivity({
      mode:metric,running:!!f.running,cadenceRpm:f.cadenceRpm,
      speedMph:f.speedMph,powerWatts:f.powerWatts
    })),
    outcome
   });
   publishCurrentEncounter();
  }else removeTameGauge(svg);
  // The original elevation artwork is replaced only within its exact bounds.
  if(getScene()==='explore'){
   hideAuthoredExploreProfile(svg);
   if(view.parentNode!==slot)slot.append(view);
   view.replaceChildren();
   drawProfile(view,f,transitioningGradePalette(svg));
   // Independent topmost scene overlay ensures the elevation profile is
   // always BEHIND the egg or hatched sprite, never through its artwork.
   {const parent=options.overlayParent?.()||slot;if(eggOverlayView.parentNode!==parent)parent.append(eggOverlayView);}
   if(eggAnnouncement&&(eggAnnouncement.phase==='discovered'&&pendingEgg||
     performance.now()<eggAnnouncementUntil)){
    renderEggAnnouncement(eggOverlayView,eggAnnouncement);
   }else{
    eggAnnouncement=null;
    eggOverlayView.replaceChildren();
   }
  }else{
   view.remove();
   eggOverlayView.remove();
  }
  status.textContent=labelSource();
  note.textContent=ready()?'Live cycling sensor detected. Real measurements are driving the game.':'No cycling sensor detected. Start a simulated test ride to explore.';
  simButton.textContent=simulator?(simulationRunning?'PAUSE TEST RIDE':'RESUME TEST RIDE'):'START TEST RIDE';
  tool.querySelector<HTMLButtonElement>('[data-pk-control="session"]')!.disabled=!ready();
  tool.querySelector<HTMLButtonElement>('[data-pk-control="finish"]')!.disabled=!ready();
 }
 function refreshCorruptionActions(){
  if(!CORRUPTION_EXPANSION_ENABLED)return;
  const id=corruption.pendingId;
  const battle=corruption.battle;
  const phase=corruption.phase;
  const name=collection.find(x=>x.id===id)?.name||id||'Pedalkin';
  const real=ready()&&!simulator&&!!lastReal?.running&&!!lastReal?.powerAvailable;
  const visible=!!id&&!corruption.gradeBlocked&&
   (corruption.ambushVisible||phase==='warmup'||phase==='battle'||phase==='paused');
  // Inline display must be toggled explicitly because the panel has custom
  // author CSS; relying on the native hidden attribute can expose controls.
  corruptionPanel.hidden=!visible;
  corruptionPanel.style.display=visible?'flex':'none';
  if(!id)return;
  const target=corruption.targetWatts;
  const required=requiredPurificationSeconds();
  if(phase==='prompt'){
   corruptionLabel.textContent='CORRUPTED '+name.toUpperCase()+
    ' · OPTIONAL · 3 MIN POWER CHALLENGE · TARGET '+(target||'—')+' W';
  }else if(phase==='warmup'||phase==='paused'){
   corruptionLabel.textContent=phase==='paused'
    ?'PURIFICATION PAUSED · RECONNECT / RESUME · 5 MIN ACTIVE WARMUP REQUIRED'
    :'RETURNING TO '+name.toUpperCase()+' · '+Math.ceil((battle?.warmupRemaining||0)/60)+' MIN WARMUP';
  }else{
   corruptionLabel.textContent='PURIFY '+name.toUpperCase()+' · '+(target||'—')+
    ' W TARGET · '+Math.ceil(battle?.remainingSeconds||0)+'s LEFT · '+
    Math.floor(battle?.qualifyingSeconds||0)+'/'+required+'s QUALIFYING';
  }
  corruptionAccept.hidden=phase!=='prompt';
  corruptionAccept.disabled=!real||!target;
  corruptionAccept.style.display=phase==='prompt'?'inline-block':'none';
  corruptionDecline.textContent=phase==='battle'?'STOP CHALLENGE':'LET IT GO';
  // A pause/disconnect never forces the player into another hard effort.
  corruptionDecline.disabled=false;
 }
 function showCorruptedEncounter(){
  if(!CORRUPTION_EXPANSION_ENABLED)return;
  const id=corruption.pendingId;
  const selected=id&&findSpindlkin(id);
  if(!selected)return;
  species=selected;
  outcome=null;trust=0;patience=ENCOUNTER_PATIENCE_SECONDS;
  encounterPowerTarget=null;temperamentFeedback=null;
  message='THE TRAIL DARKENS. '+selected.name.toUpperCase()+' IS CORRUPTED.';
  switchScene('encounter',selected);
  paint();
 }
 function finishCorruption(purified:boolean){
  if(!CORRUPTION_EXPANSION_ENABLED)return;
  const id=corruption.pendingId;
  const creature=id?collection.find(c=>c.id===id):undefined;
  if(purified&&creature){
   const visual=purifiedVisual(creature.id);
   const previouslyPurified=creature.purified;
   const previousTitle=creature.purifiedTitle;
   creature.purified=true;creature.purifiedTitle=visual.title;
   try{localStorage.setItem(STORAGE,JSON.stringify(collection));}
   catch(error){
    creature.purified=previouslyPurified;creature.purifiedTitle=previousTitle;
    message='SAVE ERROR: purification needs available browser storage. Keep the session open.';
    paint();return;
   }
  }
  corruption.finalize();
  outcome=null;trust=0;patience=ENCOUNTER_PATIENCE_SECONDS;
  message=purified&&creature
   ?'PURIFIED! '+creature.name.toUpperCase()+' · '+creature.purifiedTitle+' · FOREVER PROTECTED.'
   :'THE CORRUPTION FADES. '+(creature?.name||'THE CREATURE')+' IS NORMAL AGAIN.';
  encounterCooldown=nextTimedEncounterSecond(exploreSeconds);
  if(getScene()==='encounter')switchScene('explore');
  paint();
 }
 corruptionAccept.addEventListener('click',()=>{
  if(!CORRUPTION_EXPANSION_ENABLED)return;
  if(!ready()||simulator||!lastReal?.running||!lastReal.powerAvailable||
    !isEncounterGradeSafe(frame().gradePercent))return;
  if(corruption.accept()){
   message='PURIFICATION STARTED. HOLD '+(corruption.targetWatts||'—')+
    ' W FOR 144 OF THE NEXT 180 SECONDS. YOU CAN STOP AT ANY TIME.';
   paint();
  }else{
   message='KEEP PEDALING UNTIL YOUR 10 MINUTE WARMUP IS COMPLETE.';
   paint();
  }
 });
 corruptionDecline.addEventListener('click',()=>{
  if(!CORRUPTION_EXPANSION_ENABLED||!corruption.pendingId)return;
  finishCorruption(false);
 });
 function saveCreature():CaptureResult|undefined{
  if(isPreviewSession()){
   // Visual QA: test captures and buddy selection are session-only.
   // Never modify real collection, XP, capture counts or save slots.
   let captured=previewCollection.find(c=>c.id===species.id);
   const duplicate=Boolean(captured);
   if(!captured){
    captured={id:species.id,name:species.name,capturedAt:new Date().toISOString(),count:1,xp:0};
    previewCollection.push(captured);
   }else captured.count++;
   // The first friend joins as the Buddy. After that, a new friend never
   // silently replaces the companion the rider chose: they Keep or Stow it.
   if(!previewBuddyId&&!selectedBuddyId){previewBuddyId=species.id;previewBuddyVariant='standard';}
   else if(!duplicate&&(previewBuddyId||selectedBuddyId)!==species.id)
    pendingTame={id:species.id,name:species.name,until:performance.now()+TAME_CHOICE_MS};
   paint();
   return {duplicate,bonusXp:0,totalCaptures:captured.count,
    levelBefore:levelAt(captured.xp||0),levelAfter:levelAt(captured.xp||0),creature:captured};
  }
  const result=applyFriendshipCapture(collection,species);
  awardSpecialColor(result.creature,specialColorEncounter);
  const entry=rideCaptures.get(species.id);
  rideCaptures.set(species.id,{id:species.id,name:species.name,
   count:(entry?.count||0)+1,newDiscovery:(entry?.newDiscovery||false)||!result.duplicate});
  if(result.levelAfter>result.levelBefore&&result.creature.id===selectedBuddyId)
   levelFlashUntil=performance.now()+3500;
  try{localStorage.setItem(STORAGE,JSON.stringify(collection));}catch{}
  // Only the very first friend is equipped automatically. Otherwise the
  // chosen Buddy (or incubating egg) keeps leveling unless the rider picks
  // Keep (+) on the TAMED card; doing nothing stows the newcomer.
  const hasCompanion=Boolean(activeEgg())||collection.some(c=>c.id===selectedBuddyId&&c.id!==species.id);
  if(!hasCompanion&&!selectedBuddyId)setBuddy(species.id);
  else if(!result.duplicate&&selectedBuddyId!==species.id)
   pendingTame={id:species.id,name:species.name,until:performance.now()+TAME_CHOICE_MS};
  else paint();
  return result;
 }
 function encounter(forceVisiblePreview=false){
  // Direct Encounter preview URLs open the presentation before the game
  // has initialized its challenge. Initialize that existing scene once,
  // without starting a real ride or changing production encounter pacing.
  const alreadyVisible=getScene()==='encounter';
  if((alreadyVisible&&!forceVisiblePreview)||!active()||corruption.pendingId||
    (descentPausedEncounter&&!forceVisiblePreview))return;
  if(!forceVisiblePreview&&!isEncounterGradeSafe(frame().gradePercent)){
   message='ENCOUNTERS PAUSED ON DOWNHILLS OF 3% OR STEEPER.';
   paint();return;
  }
  descentPausedEncounter=false;descentPausedAt=0;
  visualPreviewEncounter=forceVisiblePreview;
  const sensorMode=inputMode();
  if(physicalSensorPaired||ready()){
   if(!ready()||!frame().running||sensorMode==='none'){
    message='START RIDING · Choose a connected power, cadence or speed input.';
    paint();return;
   }
  }else if(!simulator)return;
  // Each biome spawns only its own illustrated creatures: whatever scenery
  // the rider is looking at decides the pool.
  const encounterBiome=isBiomeId(host.dataset.pkLastShownBiome)?host.dataset.pkLastShownBiome:activeBiomeForPreview(frame().biomeId);
  const selected=forceVisiblePreview?species:harmony.phase==='bonus'
   ?chooseFullHarmonyCreature(biomeWild(encounterBiome)):chooseBiomeSpokemon(encounterBiome,Math.random,lootBonus('lure'));
  specialColorEncounter=forceVisiblePreview?false:rollSpecialColor();
  species=specialColorEncounter?{...selected,variant:'golden',accent:'#e4b64e',dark:'#89602c'}:selected;
  trust=0;patience=ENCOUNTER_PATIENCE_SECONDS;outcome=null;captureResult=null;resolveAt=0;
  temperamentAttempt=initialTemperamentAttempt();
  temperamentFeedback=null;
  encounterPowerTarget=(inputMode()==='power'||simulator)
   ?lockAdaptivePowerTarget(recentPower.getAverage()??Math.max(25,frame().powerWatts||frame().ftpWatts!*.6||150)):null;
  effortWindow.reset();filteredEffort=0;
  encounterCount++;
  message='A wild '+species.name+' appeared! Keep pedaling steadily to earn Trust.';
  realEncounterInitialized=ready()&&!simulator;
  if(!alreadyVisible)switchScene('encounter',species);
  paint();
  // Publish the exact challenge immediately, even if its Illustrator SVG
  // is still loading. This gives the cinematic preview valid gauge bounds.
  publishCurrentEncounter();
 }
 function returnExplore(){
  if(pendingTame)decideTame(false);
  descentPausedEncounter=false;descentPausedAt=0;visualPreviewEncounter=false;
  realEncounterInitialized=false;
  outcome=null;trust=0;patience=ENCOUNTER_PATIENCE_SECONDS;
  encounterPowerTarget=null;
  temperamentAttempt=initialTemperamentAttempt();
  temperamentFeedback=null;
  message='Cruising through Pinepath Trail. Stay steady to attract nearby Pedalkin.';
  switchScene('explore');
  encounterCooldown=nextTimedEncounterSecond(exploreSeconds);
  paint();
 }
 function resolve(success:boolean){
  if(outcome)return;
  outcome=success?'captured':'escaped';
  if(success){
   captureResult=saveCreature()??null;
   message=pendingTame?species.name+' joined your collection! + Keep as Buddy  /  − Stow':
    isPreviewSession()?species.name+' is your TEST BUDDY! Preview only — your saved collection is unchanged.':
    captureResult?.duplicate?species.name+' captured ×'+captureResult.totalCaptures+'! +'+captureResult.bonusXp+' Friendship XP.':
    (specialColorEncounter?'GOLDEN ':'')+species.name+' joined your collection! '+collection.length+' species discovered.';
  }
  else message=species.name+' wandered away. Another chance awaits on the trail.';
  resolveAt=performance.now()+(success?(pendingTame?TAME_CHOICE_MS:captureResult?.duplicate?1000:5000):3600);
  paint();
 }
 // Browser QA can complete an encounter without waiting for human pedaling.
 // This is strictly a non-persistent test-ride hook, never a real-ride reward.
 const onQaPreviewTame=()=>{
  if(new URLSearchParams(location.search).get('biomePreview')==='1'&&
    active()&&isPreviewSession()&&getScene()==='encounter')resolve(true);
 };
 window.addEventListener('spindlkin:qa-preview-tame',onQaPreviewTame);
 const journal=()=>{
  const visible=activeCollection();
  const lines=visible.length?visible.map(c=>c.name+' ×'+c.count+' · Friendship Lv. '+levelAt(c.xp||0)).join('\n'):'No Spindlkin befriended yet.';
  if(options.onCollection)options.onCollection(visible.map(c=>({...c})));
  else window.alert((isPreviewSession()?'TEST COLLECTION — NOT SAVED\n\n':'SPINDLKIN COLLECTION\n\n')+
   lines+'\n\n'+visible.length+' / '+ALL_SPINDLKIN.length+' species');
 };
 tool.querySelectorAll<HTMLButtonElement>('button[data-pk-control]').forEach(button=>button.addEventListener('click',()=>{
  const action=button.dataset.pkControl;
  if(action==='simulate'){if(ready())return;simulator=true;simulationRunning=!simulationRunning;paint();}
  else if(action==='session'){if(ready())document.getElementById('start')?.click();}
  else if(action==='encounter'){
   // Explicitly requested no-device visual QA may start its simulator
   // lazily from FIND. Never do this with a paired real cycling sensor.
   if(!simulator&&!physicalSensorPaired&&!ready()&&
    new URLSearchParams(location.search).has('pedalkinPreview')){
    simulator=true;simulationRunning=true;refreshInputControls();
   }
   encounter();
  }
  else if(action==='collection')journal();
   else if(action==='fullscreen'){
    if(document.fullscreenElement)void document.exitFullscreen?.();
    else if(host.requestFullscreen)void host.requestFullscreen();
   }
  else if(action==='finish'&&ready())onFinishRide();
 }));
 wattsControl.addEventListener('input',()=>{
  simPower=Number(wattsControl.value);output.textContent=simPower+' W';
  paint();
  // Ensure slider tests repaint independently of SVG load/transition timing.
  if(simulator&&getScene()==='encounter')publishCurrentEncounter();
 });
 cadenceControl.addEventListener('input',()=>{simCadence=Number(cadenceControl.value);rpmOutput.textContent=simCadence+' RPM';paint();});
 speedControl.addEventListener('input',()=>{simSpeed=Number(speedControl.value);mphOutput.textContent=simSpeed.toFixed(1)+' MPH';paint();});
 function refreshInputControls(){
  const mode=inputMode();
  demoPower.hidden=mode!=='power';
  demoCadence.hidden=mode!=='cadence';
  demoSpeed.hidden=mode!=='speed';
  note.textContent=ready()?('REAL RIDE · '+(mode==='none'?'Waiting for selected sensor':mode.toUpperCase()+' MODE'))
   :simulator?('PLAY TEST · '+mode.toUpperCase()+' MODE · Test rides are simulated and are never recorded or exported.')
   :'No sensors connected. Choose Power, Cadence or Speed in 02 Devices, then start a test ride.';
  status.textContent=ready()?mode.toUpperCase():simulator?'DEMO · '+mode.toUpperCase():'OFFLINE';
 }
 const demoStart=()=>{
  if(physicalSensorPaired||ready())return;
  simulator=true;simulationRunning=true;
  tool.querySelector('details')?.setAttribute('open','');
  refreshInputControls();paint();
  // The menu's Play Test button should reveal an actual RPM/W encounter
  // immediately rather than waiting for hundreds of virtual meters.
  encounter(getScene()==='encounter');
 };
 // Preview-only scene requests originate in the biome QA toolbar.
 // Do not navigate the opener page: that would close Document PiP.
 // Queue requests during the classic wipe so rapid QA clicks cannot lose
 // a scene change or desynchronize the window and game.
 let queuedQaScene:Scene|null=null;
 let queuedManualExplore=false;
 const applyQaScene=(requested:Scene):void=>{
  if(!active()||physicalSensorPaired||ready())return;
  // Never hijack a real sensor that's paired but has not sent telemetry yet.
  if(options.isTransitioning?.()){queuedQaScene=requested;return;}
  if(requested==='explore'){
   if(getScene()==='encounter'||descentPausedEncounter)returnExplore();
   else publishExploreOverlay();
  }else{
   simulator=true;simulationRunning=true;
   tool.querySelector('details')?.setAttribute('open','');
   refreshInputControls();
   if(getScene()!=='encounter'){
    // QA previously loaded the direct Encounter preview, which starts with
    // Dear. Keep that predictable visual sample while real rides still use
    // randomized encounters.
    const selectedId=new URLSearchParams(location.search).get('spokemonSpecies');
    species=findSpindlkin(selectedId)||nextPreviewSpokemon(0,activeBiomeForPreview(frame().biomeId));
    encounter(true);
   }
  }
 };
 const onQaSceneRequest=(event:Event)=>{
  if(new URLSearchParams(location.search).get('biomePreview')!=='1')return;
  const requested=(event as CustomEvent<{scene:Scene}>).detail?.scene;
  if(requested==='explore'||requested==='encounter')applyQaScene(requested);
 };
 window.addEventListener('spindlkin:qa-scene-request',onQaSceneRequest);
 const choiceChanged=()=>{
  recentPower.reset();encounterPowerTarget=null;
  temperamentAttempt=initialTemperamentAttempt();temperamentFeedback=null;
  encounterInputMode='none';refreshInputControls();
  if(ready()&&getScene()==='encounter'&&inputMode()==='none')returnExplore();
  else paint();
 };
 window.addEventListener('spokemon:demo-start',demoStart);
 window.addEventListener('spokemon:input-choice',choiceChanged);
 function onHardwareConnection(connected:boolean){
  physicalSensorPaired=connected;
  if(!connected)return;
  const wasPreview=simulator;
  simulator=false;simulationRunning=false;queuedQaScene=null;
  if(wasPreview||(getScene()==='encounter'&&!realEncounterInitialized)){
   pendingRealExplore=true;
   realEncounterInitialized=false;
   descentPausedEncounter=false;descentPausedAt=0;visualPreviewEncounter=false;
   trust=0;outcome=null;captureResult=null;resolveAt=0;
   patience=ENCOUNTER_PATIENCE_SECONDS;
   encounterPowerTarget=null;temperamentFeedback=null;
   temperamentAttempt=initialTemperamentAttempt();
   effortWindow.reset();filteredEffort=0;recentPower.reset();
   encounterCooldown=Math.max(encounterCooldown,exploreSeconds+FIRST_ENCOUNTER_SECONDS);
   message='Trainer connected. Explore before your first real encounter.';
   // The rider normally pairs on 02 Devices while Ride is hidden. Clear
   // the Encounter preview now instead of flashing it when Ride opens.
   if(!active()&&options.resetSceneImmediately){
    options.resetSceneImmediately('explore');
    pendingRealExplore=false;
   }
  }
 }
 const onHardwareConnectionEvent=(event:Event)=>{
  onHardwareConnection(Boolean((event as CustomEvent<{connected:boolean}>).detail?.connected));
 };
 window.addEventListener('pedalkin:device-connection',onHardwareConnectionEvent);
 const onManualReturnExplore=()=>{
  if(!active()||(getScene()!=='encounter'&&!descentPausedEncounter))return;
  // Never lose the rider's X/escape request during the Color Wipe; the
  // scene switcher correctly refuses changes while another wipe is active.
  if(options.isTransitioning?.()){queuedManualExplore=true;return;}
  returnExplore();
 };
 window.addEventListener('spindlkin:manual-return-explore',onManualReturnExplore);
 function setFrame(f:SpokemonRideTelemetry){
  if(!f||!Number.isFinite(f.totalMeters)||f.totalMeters<=0)return;
  lastReal=f;lastSourceTime=Date.now();
  if(f.connected&&Number.isFinite(f.gradePercent))lastKnownGradePercent=f.gradePercent;
  if(f.connected){
   if(!realTelemetrySeen){
    realTelemetrySeen=true;
    onHardwareConnection(true); // Defensive fallback if pairing event was missed.
    encounterCooldown=Math.max(encounterCooldown,exploreSeconds+FIRST_ENCOUNTER_SECONDS);
   }else{simulator=false;simulationRunning=false;}
  }
  if(active()){
   if(ready()&&f.running)progressDistance=f.distanceMeters;
   paint();
  }
 }
 let previousActive=false;
 const timer=window.setInterval(()=>{
  if(!active()){previousActive=false;lastTick=performance.now();return;}
  const now=performance.now(),dt=clamp((now-lastTick)/1000,0,1.5);
  lastTick=now;
  if(queuedManualExplore&&!options.isTransitioning?.()){
   queuedManualExplore=false;
   if(getScene()==='encounter'||descentPausedEncounter)returnExplore();
   return;
  }
  if(queuedQaScene&&!options.isTransitioning?.()){
   const requested=queuedQaScene;queuedQaScene=null;applyQaScene(requested);
  }
  // Wait for an in-flight full-screen wipe, then restore Explore. Never
  // score a stale test encounter using real trainer power or cadence.
  if((physicalSensorPaired||ready())&&getScene()==='encounter'&&
   !realEncounterInitialized)pendingRealExplore=true;
  if(pendingRealExplore){
   if(options.isTransitioning?.())return;
   pendingRealExplore=false;
   if(getScene()==='encounter')switchScene('explore');
   paint();return;
  }
  if(!previousActive){previousActive=true;paint();}
  if(!ready()&&simulator&&simulationRunning){
   // 5x traversal speed is exclusively a trainer-free game test. The native
   // Breakaway activity recorder never receives synthetic data.
   if(!testDrive)simElapsed+=dt*5;
   if(!testDrive)simDistance+=(inputMode()==='speed'?simSpeed/2.236936:inputMode()==='cadence'?simCadence*.0105:simPower*.042)*dt*5;
   const mode=inputMode();
   const lbs=Number(document.querySelector<HTMLInputElement>('[data-pk-total-mass]')?.value)||220;
   simKcal+=estimatedCaloriesDelta({
    seconds:dt*5,moving:mode==='power'?simPower>0:mode==='cadence'?simCadence>=20:simSpeed>=2,
    powerWatts:mode==='power'?simPower:undefined,
    cadenceRpm:mode==='cadence'?simCadence:undefined,
    speedMph:mode==='speed'?simSpeed:undefined,
    riderMassKg:Math.max(35,(lbs-20)*.45359237)
   });
  }
  // The smart trainer keeps running normally, but Trust/Patience and new
  // encounters pause while the wipe conceals and reveals the scene.
  if(options.isTransitioning?.())return;
  const f=frame(),mode=inputMode();
  const activity={mode,running:!!f.running,cadenceRpm:f.cadenceRpm,
   powerWatts:f.powerWatts,speedMph:f.speedMph};
  const moving=isQualifyingActivity(activity);
  const encounterGradeSafe=isEncounterGradeSafe(f.gradePercent);
  // Encounters follow time ridden in Explore (Nov 25), read from the ride's
  // own clock so a throttled background tab still counts every second. Time
  // in an encounter, paused, stopped or in the Buddy menu does not count.
  const rideClock=Number.isFinite(f.elapsedSeconds)?Math.max(0,f.elapsedSeconds):0;
  if(rideClock<lastRideClock)lastRideClock=rideClock;
  const rideDelta=rideClock-lastRideClock;lastRideClock=rideClock;
  if(getScene()==='explore'&&!descentPausedEncounter&&!corruption.pendingId&&moving&&
   document.body.dataset.spindlkinBuddyMenu!=='open'&&
   (simulator||(ready()&&f.running&&mode!=='none')))exploreSeconds+=rideDelta;
  if(!encounterGradeSafe&&getScene()==='encounter'&&!visualPreviewEncounter&&!corruption.pendingId){
   if(!descentPausedEncounter){
    descentPausedEncounter=true;descentPausedAt=now;
    effortWindow.reset();filteredEffort=0;
    message='ENCOUNTER PAUSED — STEEP DOWNHILL. IT WILL RESUME WHEN THE GRADE IS ABOVE −3.0%.';
    switchScene('explore');
    publishExploreOverlay(true);
    paint();
   }
  }
  if(descentPausedEncounter&&!corruption.pendingId&&encounterGradeSafe&&moving&&f.running&&(ready()||simulator)){
   const pausedMs=Math.max(0,now-descentPausedAt);
   if(outcome&&resolveAt)resolveAt+=pausedMs;
   descentPausedEncounter=false;descentPausedAt=0;
   effortWindow.reset();filteredEffort=0;
   message='DOWNHILL CLEARED. YOUR ENCOUNTER RESUMES.';
   switchScene('encounter',species);
   paint();
   publishCurrentEncounter();
   return;
  }
  // Sample the rider's valid exploration watts, excluding pauses, stale
  // sensor data and encounters; lock the last 30s mean at encounter start.
  if(getScene()==='explore'&&mode==='power')recentPower.add(f.powerWatts||0,now,dt,
   ready()&&moving&&typeof f.powerWatts==='number'&&f.powerWatts>0);
  else if(!f.running||(!ready()&&!simulator)||mode!=='power')recentPower.reset();
  // Run Harmony on actual real sensor measurements, never on demo timers.
  // Prefer measured HR when available, otherwise use a conservative power,
  // cadence or speed proxy. Neither power spikes nor resting HR earn credit.
  const zone=loadHeartRateZone();
  harmony=advanceHarmony(harmony,dt,ready()&&isAerobicHarmonyEffort({
   moving,heartRateBpm:f.heartRateBpm,heartRateAvailable:f.heartRateAvailable,
   zoneMin:zone.min,zoneMax:zone.max,
   powerWatts:f.powerWatts,powerAvailable:f.powerAvailable,ftpWatts:f.ftpWatts,
   cadenceRpm:f.cadenceRpm,cadenceAvailable:f.cadenceAvailable,
   speedMph:f.speedMph,speedAvailable:f.speedAvailable
  }));
  broadcastHarmony();
  if(mode!==encounterInputMode){
   encounterInputMode=mode;temperamentAttempt=initialTemperamentAttempt();temperamentFeedback=null;
   if(getScene()==='encounter'&&mode==='power'&&!encounterPowerTarget)
    encounterPowerTarget=lockAdaptivePowerTarget(recentPower.getAverage()??Math.max(25,f.powerWatts||150));
   effortWindow.reset();filteredEffort=0;
  }
  // One filtered effort drives both the capture rules and the gauge.
  // Do not blend paused, disconnected, or stale readings into a later encounter.
  const rawEffort=mode==='heart-rate'?(f.heartRateBpm||0):mode==='power'?(f.powerWatts||0):
   mode==='cadence'?(f.cadenceRpm||0):mode==='speed'?(f.speedMph||0):0;
  if(!f.running||mode==='none'||(!ready()&&!simulator)||(mode==='heart-rate'&&!f.heartRateBpm)){
   effortWindow.reset();filteredEffort=0;
  }else filteredEffort=effortWindow.push(mode,rawEffort,now,dt);
  if(moving&&mode==='cadence'&&getScene()==='explore'&&ready()&&cadenceSampleSeconds<24){
   const sample=clamp(f.cadenceRpm||0,55,115);
   cadenceBaseline=clamp((cadenceBaseline*cadenceSampleSeconds+sample*dt)/(cadenceSampleSeconds+dt),60,110);
   cadenceSampleSeconds+=dt;
  }
  if(moving&&mode==='speed'&&getScene()==='explore'&&ready()&&speedSampleSeconds<24){
   // Learn rider's natural speed before setting adaptive challenges.
   const sample=clamp(f.speedMph||0,4,30);
   speedBaselineMph=clamp((speedBaselineMph*speedSampleSeconds+sample*dt)/(speedSampleSeconds+dt),4,30);
   speedSampleSeconds+=dt;
  }
  refreshInputControls();
  const measuredDistance=Math.max(0,f.distanceMeters);
  if(ready()||simulator){progressDistance=measuredDistance;}
  if(ready()&&moving&&getScene()==='explore'&&!pendingEgg&&progressDistance>=eggDiscoveryAt){
   const found=discoverEgg();
   eggDiscoveryAt=nextEggDiscoveryDistance(progressDistance);
   if(found){eggs.push(found);try{localStorage.setItem(EGG_STORAGE,JSON.stringify(eggs));}catch{}
    pendingEgg=found;eggPedalSeconds=0;eggStillSeconds=0;
    eggAnnouncement={phase:'discovered',egg:found};
    message='EGG DISCOVERED! Choose to incubate now or save to your egg collection.';}
  }
  // While the discovery announcement is open, gestures decide whether to
  // equip the new egg. Coasting does not count as five seconds of pedaling.
  if(pendingEgg&&ready()&&f.running&&document.body.dataset.pedalkinClickConnected!=='true'){
   if(moving){
    eggPedalSeconds+=dt;eggStillSeconds=0;
    if(eggPedalSeconds>=5)decideDiscoveredEgg(true);
   }else{
    eggStillSeconds+=dt;eggPedalSeconds=0;
    if(eggStillSeconds>=1)decideDiscoveredEgg(false);
   }
  }
   // Companion XP is ACTIVE PEDALING TIME only, never elapsed ride time.
   // Simulated/test rides must not mutate real collection XP.
   const activeSeconds=qualifyingActivitySeconds(dt,ready(),activity);
   if(ready()&&moving&&activeEgg()){
    const selected=activeEgg()!;
    const previousEggXp=selected.xp;
    const progress=incubate(selected,activeSeconds);
    selected.xp=progress.egg.xp;
    if(progress.hatched){
     // A real egg must hatch into its OWN species. Never substitute an
     // illustrated wild creature for an unillustrated exclusive hatchling.
     // Keep the original ID and completed XP across reloads until its art
     // and species are explicitly added to the playable catalogue.
     const hatchedSpecies=findSpindlkin(selected.speciesId);
     if(hatchedSpecies){
      const hatch=applyFriendshipCapture(collection,hatchedSpecies);
      const specialHatch=rollSpecialColor();
      awardSpecialColor(hatch.creature,specialHatch);
      selectedBuddyVariant=specialHatch?'golden':'standard';
      selectedBuddyId=hatchedSpecies.id;
      selectedEggId='';
      eggs=eggs.filter(e=>e.id!==selected.id);
      try{localStorage.setItem(STORAGE,JSON.stringify(collection));localStorage.setItem(BUDDY_STORAGE,selectedBuddyId);localStorage.setItem('pedalkin-buddy-variant-v1',selectedBuddyVariant);
       localStorage.removeItem(ACTIVE_EGG_STORAGE);}catch{}
      message=hatchedSpecies.name+' hatched! It is now your active buddy.';
      eggAnnouncement={phase:'hatched',egg:{...selected},species:hatchedSpecies};
      eggAnnouncementUntil=performance.now()+7000;
     }else if(previousEggXp<selected.requiredXp){
      message='EGG READY! Your original '+selected.name+' is safely incubated. Its species will hatch when its artwork is released.';
     }
    }
    // A completed egg with unreleased art can remain the buddy for weeks.
    // Do not rewrite unchanged localStorage four times per second at full XP.
    if(selected.xp!==previousEggXp||!eggs.includes(selected)){
     try{localStorage.setItem(EGG_STORAGE,JSON.stringify(eggs));}catch{}
    }
   }else if(ready()&&moving&&buddy()){
    const current=buddy()!;
    const previous=levelAt(current.xp||0);
    current.xp=(current.xp||0)+Math.max(0,activeSeconds);
    if(levelAt(current.xp)>previous)levelFlashUntil=performance.now()+3500;
    try{localStorage.setItem(STORAGE,JSON.stringify(collection));}catch{}
   }else if(isPreviewSession()&&simulationRunning&&moving&&buddy()){
    // A preview test ride runs at 5x traversal speed. Award visual XP at
    // the same simulated active-pedaling rate, ONLY to the RAM copy.
    const current=buddy()!;
    const previous=levelAt(current.xp||0);
    current.xp=(current.xp||0)+Math.max(0,dt)*5;
    if(levelAt(current.xp)>previous)levelFlashUntil=performance.now()+3500;
   }else if(simulator&&simulationRunning&&moving&&activeEgg()&&!demoHatched){
    demoEggXp+=dt*5; // Test ride is accelerated and NEVER saves hatch progress.
    if(activeEgg()!.xp+demoEggXp>=activeEgg()!.requiredXp){demoHatched=true;message='Pipcone hatched in TEST RIDE (not saved).';}
   }
  // Corrupted Rides are tied strictly to the native, actual recorded ride.
  // Synthetic playtests can show ordinary creatures but NEVER roll, award
  // purification, or alter persistent corruption progress.
  // Hold onto last native distance on sensor loss; the offline frame resets
  // to 0 and MUST NOT replay already-completed virtual miles on reconnect.
  if(CORRUPTION_EXPANSION_ENABLED&&!simulator&&(getScene()==='explore'||!!corruption.pendingId)){
   const realDistance=lastReal?.distanceMeters??0;
   const corruptionEvent=corruption.tick({
    distanceMeters:realDistance,seconds:dt,gradePercent:f.gradePercent,
    running:!!f.running&&ready(),connected:ready()&&!!f.connected,
    moving:moving&&!!f.running&&ready(),
    powerWatts:ready()&&f.powerAvailable?f.powerWatts:null,
    powerAvailable:ready()&&!!f.powerAvailable,
    ftpWatts:f.ftpWatts
   },collection);
   if(corruptionEvent==='ambush'){
    showCorruptedEncounter();
    return;
   }
   if(corruptionEvent==='purified'){
    finishCorruption(true);
    return;
   }
   if(corruptionEvent==='restored'){
    finishCorruption(false);
    return;
   }
   if(corruptionEvent==='paused'){
    message='CORRUPTION PAUSED. CONTINUE YOUR RIDE WHEN READY; ANOTHER 5-MINUTE WARMUP WILL BEGIN.';
    if(getScene()==='encounter'){
     switchScene('explore');
     publishExploreOverlay(true);
    }
    paint();return;
   }
   if(corruptionEvent==='resumed'){
    message='CORRUPTION RESUMING. PEDAL AT YOUR OWN PACE FOR FIVE MINUTES BEFORE THE CHALLENGE.';
    paint();return;
   }
  }
  // The Buddy chooser is an intentional UI pause: leave physical trainer
  // and route recording running, but do not burn encounter Patience or roll
  // a new battle behind a full-screen selection menu.
  if(document.body.dataset.spindlkinBuddyMenu==='open'){
   if(getScene()==='encounter')publishCurrentEncounter();
   paint();return;
  }
  if(getScene()==='explore'&&!corruption.pendingId&&!descentPausedEncounter&&encounterGradeSafe&&moving&&
   (simulator||(ready()&&f.running&&mode!=='none'))&&
   !testDrive&&exploreSeconds>=encounterCooldown)encounter();
  if(getScene()==='encounter'&&!corruption.pendingId&&!descentPausedEncounter){
   if(outcome){
    if(now>=resolveAt)returnExplore();
    else if(pendingTame)publishCurrentEncounter(); // live Keep/Stow countdown
   }else{
    if(mode==='none'||(!ready()&&!simulator)||!f.running){paint();return;}
    // HR takes time to respond. Never penalize the rider for settling into
    // their personal aerobic band, or for missing HR packets.
    if(mode!=='heart-rate'&&(temperamentAttempt.transitionSeconds||0)<=0)patience=Math.max(0,patience-dt);
    const challenge=mode==='heart-rate'
     ?evaluateHeartRateTemperament(loadHeartRateZone(),filteredEffort,moving,dt,temperamentAttempt)
     :mode==='cadence'
     ?evaluateCadenceTemperament(species.personality,cadenceBaseline,filteredEffort,moving,dt,temperamentAttempt)
     :mode==='speed'?evaluateSpeedTemperament(species.personality,speedBaselineMph,filteredEffort,moving,dt,temperamentAttempt)
     :mode==='power'&&encounterPowerTarget
     ?evaluateAdaptivePowerTemperament(species.personality,encounterPowerTarget.min,encounterPowerTarget.max,filteredEffort,moving,dt,temperamentAttempt)
     :evaluateTemperament(species.personality,f.ftpWatts||250,filteredEffort,moving,dt,temperamentAttempt);
    temperamentAttempt=challenge.next;
    temperamentFeedback=challenge;
    trust=clamp(trust+adjustTrustGain(challenge.trustGain)*(1+lootBonus('gentle')),0,100);
    if(trust>=100){
     // At 100% Trust a creature always joins the collection.
     // Escape can still occur if Patience runs out before full Trust;
     // when both thresholds happen on one tick, capture wins.
     resolve(true);
    }else if(patience<=0)resolve(false);
   }
  }
  if(getScene()==='encounter'&&!descentPausedEncounter)publishCurrentEncounter();
  else {
   // Announce the finished encounter once the actual screen is Explore,
   // including after a classic wipe; don't leave AOT on the last monster.
   const last=getCurrentEncounterOverlayState();
   if(last?.scene!=='explore'||last.unit!==overlayUnit()||descentPausedEncounter)publishExploreOverlay(descentPausedEncounter);
  }
  if(!savedAt||now-savedAt>600){
   paint();savedAt=now;
  }
 },250);
 encounterCooldown=FIRST_ENCOUNTER_SECONDS; // First natural appearance after 75 s of riding.
 const resetRideCaptures=()=>{rideCaptures.clear();harmony=freshHarmony();broadcastHarmony();recentPower.reset();encounterPowerTarget=null;lastKnownGradePercent=0;descentPausedEncounter=false;descentPausedAt=0;visualPreviewEncounter=false;corruption.startRide();exploreSeconds=0;lastRideClock=0;encounterCooldown=FIRST_ENCOUNTER_SECONDS;};
 window.addEventListener('pedalkin:ride-start',resetRideCaptures);
 const checkpointCorruption=()=>corruption.checkpoint();
 const checkpointOnHide=()=>{if(document.hidden)corruption.checkpoint();};
 window.addEventListener('pedalkin:ride-finished',checkpointCorruption);
 document.addEventListener('visibilitychange',checkpointOnHide);
 function stopTestRide(){
  // This stops ONLY the trainer-free simulator. Temporary captures and XP
  // stay in RAM; native FTMS activity and real save data are unchanged.
  simulator=false;simulationRunning=false;
  harmony=freshHarmony();broadcastHarmony();
  recentPower.reset();encounterPowerTarget=null;
  simDistance=0;simElapsed=0;simKcal=0;
  progressDistance=0;
  trust=0;patience=ENCOUNTER_PATIENCE_SECONDS;outcome=null;resolveAt=0;
  descentPausedEncounter=false;descentPausedAt=0;visualPreviewEncounter=false;
  demoEggXp=0;demoHatched=false;
  pendingEgg=null;eggAnnouncement=null;eggPedalSeconds=0;eggStillSeconds=0;
  temperamentAttempt=initialTemperamentAttempt();temperamentFeedback=null;
  effortWindow.reset();filteredEffort=0;
  exploreSeconds=0;lastRideClock=0;
  encounterCooldown=FIRST_ENCOUNTER_SECONDS;
  eggDiscoveryAt=EGG_DROP_FIRST_METERS;
  message='Cruising through Pinepath Trail. Stay steady to attract nearby Pedalkin.';
  if(active())paint();
 }
 function sync(){if(active()){lastTick=performance.now();paint();}else{tool.querySelector('details')?.removeAttribute('open');}}
 new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['data-ride-experience','data-breakaway-screen']});
 sync();
 return {setFrame,paint,stopTestRide,hasRealSensor:()=>physicalSensorPaired||ready(),
 setBuddy,selectEgg,getEggs:()=>eggs.slice(),getActiveEgg:()=>activeEgg(),getBuddy:()=>buddy(),getBuddyVariant:()=>getBuddyVariantForSession(),getCollection:()=>activeCollection().map(c=>({...c})),getRideCaptures:()=>Array.from(rideCaptures.values()).map(x=>({...x})),getCurrentSpecies:()=>species,isSimulating:()=>simulator,destroy:()=>{window.clearInterval(timer);window.removeEventListener('spindlkin:overlay-state-request',onOverlayStateRequest);window.removeEventListener('spindlkin:qa-scene-request',onQaSceneRequest);window.removeEventListener('pedalkin:device-connection',onHardwareConnectionEvent);window.removeEventListener('spindlkin:manual-return-explore',onManualReturnExplore);window.removeEventListener('spindlkin:qa-preview-tame',onQaPreviewTame);window.removeEventListener('spokemon:demo-start',demoStart);window.removeEventListener('spokemon:input-choice',choiceChanged);window.removeEventListener('pedalkin:click-choice',onClickEggChoice);window.removeEventListener('pedalkin:click-choice',onClickTameChoice);window.removeEventListener('spindlkin:tame-choice',onTameChoice);window.removeEventListener('pedalkin:ride-start',resetRideCaptures);window.removeEventListener('pedalkin:ride-finished',checkpointCorruption);document.removeEventListener('visibilitychange',checkpointOnHide);view.remove();eggOverlayView.remove();tool.remove();corruptionPanel.remove();}};
}
