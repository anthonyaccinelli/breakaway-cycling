// Connect once: inside Spokebound this shares the home page's Bluetooth devices (load first).
import './ride-device-bridge.js';
import './zwift-controllers.js';
import {openSpindlkinEncounterOverlay} from './spindlkin-encounter-overlay';
import {HANDHELD_HEIGHT,HANDHELD_WIDTH,openSpindlkinHandheldOverlay,overlayLayoutPreference,saveOverlayLayout} from './spindlkin-handheld-overlay';
import './standalone.css';
import {mountSpindlkinWelcomePreview} from './spindlkin-welcome-preview';
import {createBrowserPlatformPorts} from './platform-ports';
import './pedalkin-universal-font.css';
import {mountPedalkinRide} from './pedalkin-ride';
import {mountBiomeVisualPreview} from './spindlkin-biome-preview';
import {mountPedalkinHandheldRoute} from './pedalkin-handheld-route';
import {mountPedalkinHandheldDevices} from './pedalkin-handheld-devices';
import {mountCombinedRideDevices} from './pedalkin-combined';
import {parseCscMeasurement} from './spokemon-csc';
import type {CscState} from './spokemon-csc';
import {advanceCadenceSensorRide} from './spokemon-sensor-progress';
import {coastStep} from './pedalkin-coasting';
import {hasPedalingEvidence,advanceAutoStart} from './pedalkin-auto-start';
import {generateProfile,parseGpxRoute} from './standalone-route';
import {biomeAtDistance,normalizedBiome,normalizedMode} from './spindlkin-biome-journey';
import {EPIC_MILES,extendEndless,layProfile,oneBiome} from './spindlkin-world';
import {validSeed,readSeededRoute,rememberSeededRoute} from './pedalkin-seed-library';
import {looksLikeRouteCode,readRouteCode,routeCode} from './route-code';
import {terrainViewport} from './pedalkin-terrain-viewport';
import {gradeColoredElevationSvg} from './pedalkin-grade-preview';
import {pedalkinTcxFilename} from './pedalkin-tcx-name';
import {tcxAltitudeElement} from './spindlkin-tcx-elevation';
import {openHistoricalRideList} from './pedalkin-history';
import type {Profile} from './standalone-route';
import {PORTABLE_SAVE_KEYS,exportPortableSave,parsePortableSave} from './portable-save';
import {LocalSaveSlots,SAVE_ROUTE_AFTER_SLOT_CHANGE_KEY} from './spindlkin-save-slots';
import type {SlotId} from './spindlkin-save-slots';
import type {SaveValues} from './portable-save';
import {FtmsController,FTMS_CONTROL_POINT,slewGradient} from './ftms-control';
import {virtualGearTarget} from './virtual-drivetrain';
import {estimatedCaloriesDelta} from './estimated-calories';
import {openPedalkinFinishCard} from './pedalkin-finish-card';
import {awardSpindlkinRide,sharedFtp,sendSpindlkinRideToCoach} from './spindlkin-shared-character';
import {saveLiveCheckpoint,readLiveCheckpoint,clearLiveCheckpoint,recoveredTcx} from './pedalkin-live-checkpoint';
import {endCatalogueRide,mountSpindlkinCatalogue,type CatalogueRide} from './spindlkin-catalogue';
import type {LiveRideCheckpoint} from './pedalkin-live-checkpoint';
import {createSpindlkinBuddyClickControls} from './spindlkin-buddy-click';
import type {ClickState} from './zwift-click';

/** One verifiable version identity for every chat, issue, and hardware ride. */
declare const __SPINDLKIN_BUILD_SHA__:string;
declare const __SPINDLKIN_BUILD_BRANCH__:string;
document.documentElement.dataset.spindlkinCommit=__SPINDLKIN_BUILD_SHA__;
document.documentElement.dataset.spindlkinBranch=__SPINDLKIN_BUILD_BRANCH__;
if(new URLSearchParams(location.search).get('buildInfo')==='1'){
 const stamp=document.createElement('output');
 stamp.id='spindlkin-build-id';
 stamp.setAttribute('aria-label','Spindlkin Git commit and branch');
 stamp.textContent='SPINDLKIN · '+__SPINDLKIN_BUILD_BRANCH__+' · '+__SPINDLKIN_BUILD_SHA__.slice(0,12);
 stamp.style.cssText='position:fixed;right:0;bottom:0;z-index:2147483647;pointer-events:none;max-width:100vw;padding:7px 10px;background:#102f36;color:#fcf0d6;font:12px/1.4 monospace;text-align:right';
 document.body.append(stamp);
}
type BleDevice = any;
type Sensor={device:BleDevice;state:CscState;hasWheel:boolean;hasCrank:boolean};
const CSC=0x1816,CSC_DATA=0x2a5b,FTMS=0x1826,BIKE_DATA=0x2ad2,HR=0x180d,HR_DATA=0x2a37;
const METERS_PER_MILE=1609.344;
const app=document.getElementById('app')!;
app.innerHTML=[
 '<div id="engine" aria-hidden="true">',
 '<button id="stepRoute"></button><button id="stepSetup"></button><button id="stepRide"></button>',
 '<button id="nativeProfile"></button><button id="start">START REAL RIDE</button>',
 '<button id="rideFinishNow" hidden>FINISH RIDE</button>',
 '<button id="goToRide"></button><button id="enjoyRide"></button>',
 '<button id="connect"></button><button id="connectSpeedCadence"></button>',
 '<button id="connectHr"></button><button id="connectClick"></button>',
 '<button id="down"></button><button id="up"></button><button id="applyErgWatts"></button>',
 '<select id="drivetrainMode"><option value="traditional">Traditional</option><option value="virtual">Virtual</option></select>',
 '<select id="trainerMode"><option value="sim">SIM</option><option value="erg">ERG</option><option value="target">Fixed ERG</option></select>',
 '<input id="fixedErgWatts" type="number" value="180"><input id="autoBluetooth" type="checkbox">',
 '<span id="speedCadenceStatus">Not connected</span><span id="hrStatus">Not connected</span>',
 '<span id="clickStatus">Not connected</span><span id="gear">6</span>',
 '<span id="distance">0.00</span><span id="power">—</span>',
 '<input id="ftp" type="number" value="250">',
 '<span id="studioScrubMiles">0.00 mi</span><span id="studioScrubElevation">0 ft</span><span id="studioScrubGrade">0%</span>',
 '</div>',
 '<section id="screenRoute">',
 '<label>Distance <input id="generatedMiles" type="number" min="0.01" value="15"></label>',
 '<label>Terrain <select id="generatedTerrain"><option value="rolling">Rolling</option><option value="flat">Flat</option><option value="mountain">Mountain</option><option value="punchy">Punchy</option></select></label>',
 '<label>Gain (ft) <input id="generatedGain" type="number"></label>',
 '<label>Seed <input id="generatedSeed" type="text" maxlength="40"></label><input id="lockGeneratedSeed" type="checkbox">',
 '<input id="gpx" type="file" accept=".gpx,.xml">',
 '<button id="routeSource" type="button">Upload GPX or route catalogue</button>',
 '<button id="generateRoute">Generate</button><button id="surpriseRoute">Surprise</button><button id="endlessRoute">Endless</button>',
 '<button class="quick-preset-button" data-presets="recovery">Recovery</button>',
 '<button class="quick-preset-button" data-presets="rolling">Rolling</button>',
 '<button class="quick-preset-button" data-presets="climb">Climb</button>',
 '<div id="studioLiveChart"></div>',
 '<span id="studioPreviewMiles"></span><span id="studioPreviewGain"></span>',
 '<span id="studioDifficulty"></span><span id="studioEstimatedTime"></span><span id="studioSteepestGrade"></span>',
 '</section>',
 '<section id="screenRide"></section>',
 '<button type="button" id="pedalkin-history" hidden>RIDE HISTORY</button>',
 '<a id="spindlkin-home" aria-label="Spokebound home" hidden>⌂ HOME</a>',
 '<div id="standalone-banner" aria-live="polite"></div>'
].join('');
const get=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T;
const banner=get('standalone-banner');
const historyButton=get<HTMLButtonElement>('pedalkin-history');
historyButton.onclick=()=>{void openHistoricalRideList();};
// Back to the Spokebound home screen (Dec 20), where the shared character
// lives and where a finished ride is picked up for Coach. Same address rule as
// the welcome screen: the site it is served from, or the live site on its own.
const homeLink=get<HTMLAnchorElement>('spindlkin-home');
homeLink.href=/^\/spindlkin/i.test(location.pathname)?'/':'https://ridebreakaway.com/';
homeLink.onclick=event=>{
 if(!riding&&!finishing&&!recorder.length)return;
 event.preventDefault();status('Save your ride before going home: open the ride and press SAVE & CLOSE.');
};
/** What the current generated route was made from, so a new biome choice can lay the same hills elsewhere. */
type RouteRecipe={miles:number;terrain:string;seed:number;gain?:number;endless:boolean};
let recipe:RouteRecipe|null={miles:15,terrain:'rolling',seed:117349,endless:false};
/** The seed the finished ride gives to share, or null for a GPX or catalogue route (route-code.js). */
function sharedSeed():string|null{
 const plan=profile.biomeTimeline;if(!recipe||!plan||recipe.seed!==profile.seed||isEndless!==recipe.endless)return null;
 return routeCode({game:'spindlkin',terrain:recipe.terrain,seed:recipe.seed,miles:recipe.miles,endless:recipe.endless,
  gainFeet:recipe.gain===undefined?null:recipe.gain*3.28084,mode:plan.mode==='single'?'stay':plan.mode,place:plan.startBiome});
}
function chosenTrip(){
 return {mode:normalizedMode(document.body.dataset.spindlkinBiomeMode),start:normalizedBiome(document.body.dataset.spindlkinStartingBiome)};
}
function layRoute(r:RouteRecipe):Profile{
 const trip=chosenTrip(),miles=trip.mode==='epic'&&!r.endless?Math.max(EPIC_MILES,r.miles):r.miles;
 return layProfile(generateProfile(r.endless?100:miles,r.terrain,r.seed,trip.mode==='epic'?undefined:r.gain),{...trip,endless:r.endless},r.gain);
}
let profile:Profile=layRoute(recipe);
let previousBiome='forest';
let isEndless=false;
/** Where the test ride's simulated rider is (?testRide=1), so its endless road goes on too. */
let testRideMeters=0;
if(new URLSearchParams(location.search).get('testRide')==='1')window.addEventListener('spindlkin:test-drive',event=>{testRideMeters=Number((event as CustomEvent).detail?.distanceMeters)||0;});
let lastViewportTenth=-1;
let riding=false,elapsed=0,distance=0,gear=6,caloriesKcal=0;
// A catalogue route, and where on it this ride started (0, or the rider's saved place).
// Distance stays the route position; the ride's own distance is distance-rideOrigin.
let catalogueRide:CatalogueRide|null=null,rideOrigin=0;
let autoStartArmed=false,autoStartEvidenceSince:number|null=null;
let cadence=0,speedMps=0,power:number|undefined,heartRate:number|null=null;
let lastHeartRateAt=0;
let lastCadenceAt=0,lastSpeedAt=0,lastPowerAt=0;
let hasWheel=false,hasCrank=false,trainerConnected=false;
let recorder:{t:number;distance:number;cadence:number;power?:number;hr?:number}[]=[];
let pendingRecovery:LiveRideCheckpoint|null=null;
let checkpointInspectionPending=true,checkpointInspectionFailed=false;
let checkpointQueue:Promise<void>=Promise.resolve();
let lastCheckpointAt=0;
let lastFrameAt=performance.now(),lastRecordAt=0;
let estimatedRideSpeedMps=0;
const sensors=new Map<string,Sensor>();
let trainer:BleDevice|null=null,hrDevice:BleDevice|null=null;
let controller:FtmsController|null=null;
let lastResistanceAt=0,lastResistanceGrade=NaN,lastResistanceWatts=NaN,appliedGrade=NaN;
let lastResistanceFailure='';
// Click +/- edges are routed by the short/long press gesture controller.
const {bluetooth,progressStorage}=createBrowserPlatformPorts();
const localGameSlots=new LocalSaveSlots(progressStorage(),()=>
 checkpointInspectionPending||checkpointInspectionFailed||
 pendingRecovery!==null||riding||finishing||recorder.length>0||
 !get<HTMLButtonElement>('rideFinishNow').hidden
);
let saveSlotsReady=false;
try{localGameSlots.initialize();saveSlotsReady=true;}
catch(error){console.error('Local game slots unavailable; existing progress was not reset',error);}
// The original creature modules continue using their established keys.
// Only the current slot is mirrored periodically; no game or recorder hooks
// are replaced. Pagehide captures the last in-memory localStorage mutations.
const mirrorCurrentSlot=()=>{
 if(!saveSlotsReady)return;
 try{localGameSlots.syncActive();}
 catch(error){console.error('Could not persist current Spindlkin save slot',error);}
};
window.setInterval(mirrorCurrentSlot,2000);
window.addEventListener('pagehide',mirrorCurrentSlot);
// Homepage artwork is supplied separately. This stable API lets the future
// New Game / Continue / Load Game buttons bind without touching the engine.
const finishSlotSelection=(reload:boolean)=>{
 if(!reload){
  document.getElementById('spindlkin-welcome-preview')?.remove();
  get<HTMLButtonElement>('stepRoute').click();
  return;
 }
 sessionStorage.setItem(SAVE_ROUTE_AFTER_SLOT_CHANGE_KEY,'1');
 location.reload(); // Recreate all game modules from the selected save.
};
const checkedSlots=()=>{
 if(!saveSlotsReady)throw Error('Local save slots could not initialize; no progress was modified');
 return localGameSlots;
};
window.spindlkinSaveSlots={
 list:()=>checkedSlots().listSlots(),
 active:()=>checkedSlots().currentSlot(),
 continueGame:()=>finishSlotSelection(checkedSlots().continueGame()),
 newGame:(id?:SlotId,overwrite=false)=>{
  const chosen=checkedSlots().newGame(id,overwrite);
  finishSlotSelection(true);
  return chosen;
 },
 loadGame:(id:SlotId)=>finishSlotSelection(checkedSlots().loadGame(id)),
 exportSlot:(id:SlotId)=>checkedSlots().exportSlot(id),
 importSlot:(id:SlotId,content:string,overwrite=false)=>{
  checkedSlots().importSlot(id,content,overwrite);
  finishSlotSelection(true);
 },
 flush:()=>checkedSlots().syncActive()
};
window.dispatchEvent(new CustomEvent('spindlkin:save-slots-ready',{detail:{slots:saveSlotsReady?localGameSlots.listSlots():[]}}));
for(const id of ['connect','connectHr','connectClick']){
 const button=get<HTMLButtonElement>(id),parent=button.parentElement!;
 const tile=document.createElement('div');tile.className='setup-device-tile';tile.dataset.connectionState='disconnected';
 const indicator=document.createElement('span');indicator.className='setup-connection-indicator';indicator.textContent='Not connected';
 parent.insertBefore(tile,button);tile.append(button,indicator);
}
function deviceIndicator(id:string,state:'connected'|'disconnected'|'connecting',label:string){
 const tile=get(id).closest<HTMLElement>('.setup-device-tile');
 if(tile)tile.dataset.connectionState=state;
 const node=tile?.querySelector<HTMLElement>('.setup-connection-indicator');
 if(node)node.textContent=label;
}
function status(message:string){banner.textContent=message;}
function nav(page:'route'|'setup'|'ride'){
 if(finishing&&page!=='ride'){status('Finish archiving before leaving the ride.');return;}
 // The device screen's NEXT opens the adventure, but the actual recorded ride
 // starts only when fresh pedaling is measured. Do not re-arm paused rides.
 autoStartArmed=page==='ride'&&!riding&&elapsed===0&&recorder.length===0;
 autoStartEvidenceSince=null;
 if(autoStartArmed)status('Adventure ready. Start pedaling to begin your ride.');
 historyButton.hidden=homeLink.hidden=page!=='route';
 document.body.dataset.breakawayScreen=page;
 if(isEndless)renderProfile();
 get('screenRoute').hidden=page!=='route';
 get('screenRide').hidden=page!=='ride';
}
document.body.dataset.rideExperience='pedalkin';
document.body.dataset.breakawayScreen='route';
get('stepRoute').onclick=()=>nav('route');
get('stepSetup').onclick=()=>nav('setup');
get('stepRide').onclick=()=>nav('ride');
get('goToRide').onclick=()=>nav('ride');
get('enjoyRide').onclick=()=>nav('ride');
get('gear').textContent=String(gear);
function shift(delta:number){
 if(get<HTMLSelectElement>('drivetrainMode').value!=='virtual')return;
 gear=Math.max(1,Math.min(24,gear+delta));get('gear').textContent=String(gear);
 lastResistanceAt=0; // Shift updates resistance on next live tick.
}
get('down').onclick=()=>shift(-1);
get('up').onclick=()=>shift(1);
const buddyClick=createSpindlkinBuddyClickControls({
 isGame:()=>document.body.dataset.rideExperience==='pedalkin'&&document.body.dataset.breakawayScreen==='ride',
 isBuddyOpen:()=>document.body.dataset.spindlkinBuddyMenu==='open',
 command:action=>{
  const e=new CustomEvent('spindlkin:buddy-click',{detail:{action},cancelable:true});
  window.dispatchEvent(e);return e.defaultPrevented;
 },
 shortPress:button=>{
  const choice=new CustomEvent('pedalkin:click-choice',{
   detail:{choice:button==='plus'?'incubate':'store'},cancelable:true
  });
  window.dispatchEvent(choice);
  if(!choice.defaultPrevented)shift(button==='plus'?1:-1);
 }
});
// Use exact Zwift Click gesture emulation only on local/preview builds.
const buddyGesturePreview=new URLSearchParams(location.search).get('buddyPreview')==='1'&&
 (location.hostname==='localhost'||location.hostname==='127.0.0.1'||
  /^pedalkin-preview-[a-z0-9-]+\.vercel\.app$/.test(location.hostname));
if(buddyGesturePreview)window.addEventListener('spindlkin:qa-click-state',(event:Event)=>{
 const state=(event as CustomEvent<ClickState>).detail;
 if(typeof state?.plus==='boolean'&&typeof state?.minus==='boolean')buddyClick.handle(state);
});
get('drivetrainMode').onchange=()=>{lastResistanceAt=0;status('Shifting style updated. Resistance follows the selected mode during a real ride.');};
get('trainerMode').onchange=()=>{lastResistanceAt=0;lastResistanceGrade=NaN;lastResistanceWatts=NaN;status('Trainer mode selected. New settings apply during a real ride.');};
get('applyErgWatts').onclick=()=>{
 const watts=get<HTMLInputElement>('fixedErgWatts');
 const requested=Number(watts.value);
 if(!Number.isFinite(requested)||requested<30||requested>1000){status('Fixed ERG target must be between 30 and 1000 W.');return;}
 watts.value=String(Math.round(requested));lastResistanceAt=0;
 status('Fixed ERG target set: '+watts.value+' W.');
};
// Zwift Click, Click v2, Play and Ride (zwift-controllers.js, shared with every game). Opened from
// Spokebound, this follows the controllers already connected there; on its own it reads them itself.
type ClickInfo={name:string;model:string;connected:boolean};
type ClickHub={follows?:boolean;devices():ClickInfo[];connectedCount:number;ready:boolean;pair():Promise<unknown>};
type ZwiftClickApi={createHub(o:{onState(state:ClickState):void;onChange(devices:ClickInfo[]):void}):ClickHub;describeHub(devices:ClickInfo[]):string};
const zwiftClick=(window as unknown as {ZwiftClick:ZwiftClickApi}).ZwiftClick;
let clickHub:ClickHub|null=null,clickWasOn=false;
function clickLabel(devices:ClickInfo[]){
 return devices.length===1&&devices[0].model==='click-v1'&&devices[0].connected?'Zwift Click V1 ready':zwiftClick.describeHub(devices);
}
function openClickHub():ClickHub{
 return clickHub||=zwiftClick.createHub({
  onState:state=>buddyClick.handle({plus:state.plus,minus:state.minus}),
  onChange:devices=>{
   const on=devices.some(d=>d.connected),label=devices.length?clickLabel(devices):'Disconnected';
   // A Click v2's left side restarts now and then: keep its buttons in charge meanwhile.
   const ready=on||!!clickHub?.ready;
   document.body.dataset.pedalkinClickConnected=String(ready);
   get('clickStatus').textContent=label;
   deviceIndicator('connectClick',ready?'connected':'disconnected',label);
   if(on&&!clickWasOn){
    // Clicking to pair enables virtual drivetrain immediately, like Breakaway.
    get<HTMLSelectElement>('drivetrainMode').value='virtual';
    get<HTMLSelectElement>('drivetrainMode').dispatchEvent(new Event('change',{bubbles:true}));
    status('Zwift Click paired. + and − now shift virtual gears.');
   }else if(!ready&&clickWasOn){buddyClick.reset();status('Zwift Click disconnected. Press a button to wake it.');}
   clickWasOn=ready;
  }
 });
}
get('connectClick').onclick=async()=>{
 if(!bluetooth()){status('Web Bluetooth requires desktop Chrome or Edge.');return;}
 const hub=openClickHub();
 if(!hub.connectedCount)deviceIndicator('connectClick','connecting','Pairing Zwift Click…');
 try{
  // Bluetooth chooser must be opened from the original user click. A Click v2 is two devices:
  // press again to add its other side.
  await hub.pair();
 }catch(e){
  if(hub.connectedCount){deviceIndicator('connectClick','connected',clickLabel(hub.devices()));return;}
  document.body.dataset.pedalkinClickConnected='false';
  get('clickStatus').textContent='Connection failed';
  deviceIndicator('connectClick','disconnected','Not connected');
  status('Zwift Click connection failed: '+String(e));
 }
};
get('rideFinishNow').onclick=()=>{void finishRide().catch(error=>status('Finish failed: '+String(error)+'. Ride data is retained; retry Save & Close.'));};
function renderProfile(){
 const total=profile.totalMeters;
 get('studioPreviewMiles').textContent=(total/METERS_PER_MILE).toFixed(1)+' mi';
 get('studioPreviewGain').textContent=Math.round(profile.gainMeters*3.28084)+' ft';
 get('studioDifficulty').textContent=profile.terrain;
 get('studioEstimatedTime').textContent=Math.round(total/METERS_PER_MILE/12*60)+' min';
 get('studioSteepestGrade').textContent=profile.steepestPercent.toFixed(1)+'%';
 // Endless previews show the first 20 miles; once inside 03 Ride, follow
 // the rider with the existing five-mile rolling window.
 const inRide=document.body.dataset.breakawayScreen==='ride';
 const view=terrainViewport(profile.samples,profile.totalMeters,inRide?distance:0,isEndless,inRide?5:20);
 get('studioLiveChart').setAttribute('aria-label',isEndless?(inRide?'Rolling five-mile elevation during ride':'First twenty miles of endless route'):'Full route elevation');
 get('studioLiveChart').innerHTML=gradeColoredElevationSvg(view.samples,view.totalMeters);
 window.dispatchEvent(new CustomEvent('spindlkin:biome-plan',{detail:{
  timeline:profile.biomeTimeline,routeMeters:profile.totalMeters,terrain:profile.terrain
 }}));
}
function setRoute(next:Profile,endless=false){
 if(riding||finishing){status('Finish the current recorded ride before replacing its route.');return;}
 profile=next;isEndless=endless;lastViewportTenth=-1;distance=0;catalogueRide=null;rideOrigin=0;elapsed=0;caloriesKcal=0;recorder=[];estimatedRideSpeedMps=0;
 recipe=null; // an imported route can't be laid anywhere else
 previousBiome=biomeAtDistance(profile.biomeTimeline,0);
 renderProfile();
 status('Route ready: '+(profile.totalMeters/METERS_PER_MILE).toFixed(1)+' miles. Select 02 Devices or 03 Ride.');
}
/** Apply the selected Biome Journey directly to the CURRENT generated route.
 * Never require an extra Generate click, and never change a GPX or an
 * in-progress recording. The route's heights follow the land it now crosses.
 */
function applySelectedBiomeMode():void{
 if(riding||finishing||profile.terrain==='GPX')return;
 if(!recipe)return;
 // Nothing has been ridden yet: the same hills are laid where the new choice goes.
 if(distance>0){status('Your biome choice is for the next route.');return;}
 profile=layRoute(recipe);
 previousBiome=biomeAtDistance(profile.biomeTimeline,0);
 renderProfile();
 const next=profile.biomeTimeline!.stops[1];
 status(next?'Biome Journey scheduled: next change at '+(next.startMeters/METERS_PER_MILE).toFixed(1)+' mi.':
  'Single biome set for this route.');
}
window.addEventListener('spindlkin:biome-selection-change',applySelectedBiomeMode);

function biomeModeChosen():boolean{
 return document.body.dataset.spindlkinBiomeModeChosen==='1'; // pedalkin-combined.ts keeps it
}
function selectedSeed(){
 const seedInput=get<HTMLInputElement>('generatedSeed');
 const entered=Number(seedInput.value);
 // A valid pasted seed ALWAYS takes precedence. There is no lock checkbox.
 const seed=seedInput.value.trim()&&validSeed(entered)&&entered!==profile.seed?entered:Math.floor(Math.random()*1000000000)+1;
 seedInput.value=String(seed);
 return seed;
}
function generated(endless=false){
 const miles=Math.max(.1,Math.min(1000,Number(get<HTMLInputElement>('generatedMiles').value)||15));
 const terrain=get<HTMLSelectElement>('generatedTerrain').value;
 const gainText=get<HTMLInputElement>('generatedGain').value;
 const requestedGain=gainText.trim()?Math.max(0,Number(gainText))/3.28084:undefined;
 const seed=selectedSeed();
 if(riding||finishing){status('Finish your current ride before loading another route.');return;}
 // Endless is a Biome Journey until the rider has chosen a mode (owner, Dec 31).
 if(endless&&!biomeModeChosen())window.dispatchEvent(new CustomEvent('spindlkin:biome-mode-restored',{
  detail:{mode:'journey',startBiome:chosenTrip().start,keep:false}
 }));
 // Generated routes alone cross the world map; GPX stays unchanged.
 const made:RouteRecipe={miles,terrain,seed,gain:requestedGain,endless},next=layRoute(made);
 setRoute(next,endless);
 recipe=made;
 rememberSeededRoute({
  seed,profile:next,endless,requestedMiles:miles,terrain,
  requestedGainFeet:gainText,time:Date.now()
 });
}
let loadedSeedText='';
/** A seed shared at the end of someone's ride: their length, terrain, climbing and biomes, all in it. */
function loadSharedSeed(text:string):void{
 const r=readRouteCode(text,'spindlkin');
 if('error' in r){status(r.error);return;}
 if(riding||finishing){status('Finish your current ride before loading another route.');return;}
 loadedSeedText=text;
 if(r.miles!==null)get<HTMLInputElement>('generatedMiles').value=String(r.miles);
 get<HTMLSelectElement>('generatedTerrain').value=r.terrain;
 get<HTMLInputElement>('generatedGain').value=r.gainFeet===null?'':String(r.gainFeet);
 const mode=r.mode==='stay'?'single':r.mode,startBiome=normalizedBiome(r.place);
 document.body.dataset.spindlkinBiomeMode=mode;document.body.dataset.spindlkinStartingBiome=startBiome;
 window.dispatchEvent(new CustomEvent('spindlkin:biome-mode-restored',{detail:{mode,startBiome,keep:false}}));
 const made:RouteRecipe={miles:r.miles??15,terrain:r.terrain,seed:r.seed,gain:r.gainFeet===null?undefined:r.gainFeet/3.28084,endless:r.endless};
 setRoute(layRoute(made),r.endless);recipe=made;
 get<HTMLInputElement>('generatedSeed').dispatchEvent(new Event('change',{bubbles:true}));
 status('Shared route ready: '+(r.endless?'endless':(profile.totalMeters/METERS_PER_MILE).toFixed(1)+' miles')+'. Select 02 Devices or 03 Ride.');
}
function loadEnteredSeed():void{
 if(riding){status('Finish your current ride before loading another route.');return;}
 const value=get<HTMLInputElement>('generatedSeed').value.trim();
 if(looksLikeRouteCode(value)){loadSharedSeed(value);return;}
 const seed=Number(value);
 if(!value||!validSeed(seed)){status('Enter a valid route seed (1–1,000,000,000).');return;}
 const saved=readSeededRoute(seed);
 if(saved){
  get<HTMLInputElement>('generatedMiles').value=String(saved.requestedMiles);
  get<HTMLSelectElement>('generatedTerrain').value=saved.terrain;
  get<HTMLInputElement>('generatedGain').value=saved.requestedGainFeet;
  setRoute(saved.profile,saved.endless);
  recipe={miles:saved.requestedMiles,terrain:saved.terrain,seed,endless:saved.endless,
   gain:saved.requestedGainFeet.trim()?Math.max(0,Number(saved.requestedGainFeet))/3.28084:undefined};
  if(saved.profile.biomeTimeline){
   const plan=saved.profile.biomeTimeline;
   document.body.dataset.spindlkinBiomeMode=plan.mode;
   document.body.dataset.spindlkinStartingBiome=plan.startBiome;
   window.dispatchEvent(new CustomEvent('spindlkin:biome-mode-restored',{
    detail:{mode:plan.mode,startBiome:plan.startBiome}
   }));
  }
  get<HTMLInputElement>('generatedSeed').dispatchEvent(new Event('change',{bubbles:true}));
  status('Seed '+seed+' restored: '+(saved.profile.totalMeters/METERS_PER_MILE).toFixed(1)+' miles.');
 }else{
  // Unknown seeds use the selected length, terrain and ascent. Seed-based
  // terrain remains deterministic given those route settings.
  generated();
  status('Seed '+seed+' generated using the selected route settings.');
 }
}
get<HTMLInputElement>('generatedSeed').addEventListener('keydown',event=>{
 if(event.key==='Enter'){event.preventDefault();loadEnteredSeed();}
});
// A shared seed waiting in the box is loaded by either button, as by Enter.
const sharedSeedWaiting=()=>{const text=get<HTMLInputElement>('generatedSeed').value.trim();if(!looksLikeRouteCode(text)||text===loadedSeedText)return false;loadEnteredSeed();return true;};
get('generateRoute').onclick=()=>{if(!sharedSeedWaiting())generated();};
get('endlessRoute').onclick=()=>{if(!sharedSeedWaiting())generated(true);};
get('surpriseRoute').onclick=()=>{
 get<HTMLInputElement>('generatedSeed').value='';
 get<HTMLInputElement>('generatedMiles').value=String(5+Math.round(Math.random()*15));
 get<HTMLSelectElement>('generatedTerrain').value=['flat','rolling','mountain','punchy'][Math.floor(Math.random()*4)];
 get<HTMLInputElement>('generatedGain').value='';
 generated();
};
document.querySelectorAll<HTMLButtonElement>('[data-presets]').forEach(b=>b.onclick=()=>{
 const preset=b.dataset.presets;
 get<HTMLSelectElement>('generatedTerrain').value=preset==='climb'?'mountain':preset==='recovery'?'flat':'rolling';
 get<HTMLInputElement>('generatedMiles').value=preset==='climb'?'60':preset==='recovery'?'30':'45';
 get<HTMLInputElement>('generatedGain').value='';
 generated();
});
get<HTMLInputElement>('gpx').onchange=async event=>{
 const file=(event.target as HTMLInputElement).files?.[0];if(!file)return;
 try{
  const imported=parseGpxRoute(await file.text());
  // No real-world biome inference until GPX geography classification ships.
  imported.biomeTimeline=oneBiome('forest');
  setRoute(imported);status('GPX route loaded; biome mapping will come later.');
 }
 catch(e){status('Could not read GPX: '+String(e));}
};
// UPLOAD GPX asks: a file of your own, or a route from the catalogue (owner, Dec 30).
const spindlkinCatalogue=mountSpindlkinCatalogue((gpx,name,id,startMeters,kind)=>{
 if(riding||finishing){status('Finish the current recorded ride before replacing its route.');return;}
 try{
  const imported=parseGpxRoute(gpx);
  imported.biomeTimeline=oneBiome('forest');
  setRoute(imported);
  catalogueRide={id,kind,name,origin:0,resumed:false};
  if(startMeters>0&&startMeters<profile.totalMeters){
   distance=rideOrigin=catalogueRide.origin=startMeters;catalogueRide.resumed=true;
   previousBiome=biomeAtDistance(profile.biomeTimeline,distance);renderProfile();
   status(name+': picking up at mile '+(startMeters/METERS_PER_MILE).toFixed(1)+', '+((profile.totalMeters-startMeters)/METERS_PER_MILE).toFixed(1)+' miles to go. Select 02 Devices or 03 Ride.');
  }else status(name+' ready: '+(profile.totalMeters/METERS_PER_MILE).toFixed(1)+' miles. Select 02 Devices or 03 Ride.');
 }catch(e){status('Could not load '+name+': '+String(e));}
});
get('routeSource').onclick=()=>void spindlkinCatalogue.chooseSource(()=>get('gpx').click());
function routeElevationAt(meters:number){
 const s=profile.samples,f=Math.max(0,Math.min(s.length-1,meters/Math.max(1,profile.totalMeters)*(s.length-1))),i=Math.floor(f);
 return i>=s.length-1?s[s.length-1]:s[i]+(s[i+1]-s[i])*(f-i);
}
function liveCadence(now:number){return now-lastCadenceAt<4500?cadence:0;}
function connected(now:number){
 const fresh=(ts:number)=>ts>0&&now>=ts&&now-ts<4500;
 return fresh(lastCadenceAt)||fresh(lastSpeedAt)||fresh(lastPowerAt);
}
let previouslyPaired=false;
function updateConnection(){
 const flags=[...sensors.values()];
 hasWheel=flags.some(x=>x.hasWheel);hasCrank=flags.some(x=>x.hasCrank);
 const el=get('speedCadenceStatus');
 el.textContent=flags.length?('Speed '+(hasWheel?'✓':'—')+' · Cadence '+(hasCrank?'✓':'—')):'Not connected';
 const paired=trainerConnected||flags.length>0;
 document.body.dataset.spokemonCscReady=String(paired);
 // Publish real physical pairing before telemetry arrives, allowing game
 // startup to cancel any stale simulated Encounter preview safely.
 if(paired!==previouslyPaired){
  previouslyPaired=paired;
  window.dispatchEvent(new CustomEvent('pedalkin:device-connection',{
   detail:{connected:paired}
  }));
 }
}
async function subscribe(gatt:any,service:number,characteristic:number,fn:(value:DataView)=>void){
 const serviceRef=await gatt.getPrimaryService(service);
 const characteristicRef=await serviceRef.getCharacteristic(characteristic);
 await characteristicRef.startNotifications();
 characteristicRef.addEventListener('characteristicvaluechanged',(event:any)=>{
  const value=event.target?.value as DataView|null;if(value)fn(value);
 });
}
get('connectSpeedCadence').onclick=async()=>{
 const deviceSelector=bluetooth();
 if(!deviceSelector){status('Web Bluetooth requires desktop Chrome or Edge over HTTPS.');return;}
 try{
  const device:BleDevice=await deviceSelector.requestDevice({filters:[{services:[CSC]}]});
  const gatt=await device.gatt.connect();
  const sensor:Sensor={device,state:{},hasWheel:false,hasCrank:false};
  sensors.set(device.id,sensor);
  device.addEventListener('gattserverdisconnected',()=>{sensors.delete(device.id);updateConnection();status('Cadence sensor disconnected. Real-ride progression paused if no other sensor is active.');});
  await subscribe(gatt,CSC,CSC_DATA,value=>{
   try{
    const result=parseCscMeasurement(value,sensor.state,Math.max(900,Math.min(3000,Number(document.querySelector<HTMLInputElement>('[data-pk-wheel-mm]')?.value)||2105)));
    sensor.state=result.state;sensor.hasWheel=result.wheelPresent;sensor.hasCrank=result.crankPresent;
    const now=Date.now();
    if(result.cadenceRpm!==null){cadence=result.cadenceRpm;lastCadenceAt=now;}
    if(result.speedMps!==null){speedMps=result.speedMps;lastSpeedAt=now;}
    updateConnection();
   }catch(e){console.error('CSC parse failure',e);}
  });
  updateConnection();status('Bluetooth CSC sensor paired. Wheel speed drives real distance; cadence-only movement uses estimated speed.');
 }catch(e){status('Sensor connection failed or was cancelled: '+String(e));}
};
function parseIndoorBikeData(value:DataView){
 if(value.byteLength<2)return;
 const flags=value.getUint16(0,true);let at=2;
 const available=(bytes:number)=>at+bytes<=value.byteLength;
 const u16=()=>{if(!available(2))throw Error('Short FTMS packet');const v=value.getUint16(at,true);at+=2;return v;};
 const s16=()=>{if(!available(2))throw Error('Short FTMS packet');const v=value.getInt16(at,true);at+=2;return v;};
 try{
  if(!(flags&1)){speedMps=u16()/100/3.6;lastSpeedAt=Date.now();}
  if(flags&2)u16();
  if(flags&4){cadence=u16()/2;lastCadenceAt=Date.now();}
  if(flags&8)u16();
  if(flags&16){if(!available(3))return;at+=3;}
  if(flags&32)s16();
  if(flags&64){power=s16();lastPowerAt=Date.now();}
  if(flags&128)s16();
  if(flags&256){if(!available(5))return;at+=5;}
  if(flags&512){if(!available(1))return;heartRate=value.getUint8(at);lastHeartRateAt=Date.now();at++;}
 }catch(e){console.warn('Incomplete FTMS data',e);}
}
/** The on-screen and BLE paths must use the same FTMS control point.
 * SIM uses route grade; virtual gears use target power computed from the same
 * drivetrain ratios as Breakaway. No virtual wattage is added to telemetry.
 */
async function releaseResistance(){
 if(!trainerConnected||!controller?.granted)return;
 const mode=get<HTMLSelectElement>('trainerMode').value;
 const virtual=get<HTMLSelectElement>('drivetrainMode').value==='virtual';
 if(virtual||mode!=='sim')await controller.setPower(30);
 else await controller.setSimulation(0);
 lastResistanceAt=0;lastResistanceWatts=NaN;lastResistanceGrade=NaN;appliedGrade=NaN;
}
let resistanceBusy=false;
async function updateResistance(grade:number,now:number){
 const ctl=controller;
 if(!riding||!trainerConnected||!ctl?.granted||resistanceBusy||!connected(Date.now()))return;
 const mode=get<HTMLSelectElement>('trainerMode').value;
 const virtual=get<HTMLSelectElement>('drivetrainMode').value==='virtual';
 const nextInterval=virtual||mode!=='sim'?750:1000;
 if(lastResistanceAt&&now-lastResistanceAt<nextInterval)return;
 let watts=NaN,requestGrade=grade;
 if(mode==='target'){
  watts=Number(get<HTMLInputElement>('fixedErgWatts').value);
  if(!Number.isFinite(watts)||watts<30||watts>1000)return;
 }else if(virtual){
  const fresh=liveCadence(Date.now());
  if(fresh<15)return;
  const totalPounds=Number(document.querySelector<HTMLInputElement>('[data-pk-total-mass]')?.value)||220;
  const massKg=Math.max(40,Math.min(250,totalPounds*.45359237));
  watts=virtualGearTarget(gear,fresh,{massKg,gradePercent:grade,crr:.004}).watts;
 }else if(mode==='erg'){
  // ERG virtual-gear mode only applies if virtual shifting is selected.
  // Traditional shifting retains real route simulation, never a hidden ERG setpoint.
  requestGrade=grade;
 }
 if(Number.isFinite(watts)){
  watts=Math.round(Math.max(30,Math.min(1000,watts)));
  if(watts===lastResistanceWatts&&now-lastResistanceAt<2000)return;
 }else{
  appliedGrade=slewGradient(appliedGrade,requestGrade,lastResistanceAt?Math.min(2,(now-lastResistanceAt)/1000):0,2);
  requestGrade=appliedGrade;
  if(Number.isFinite(lastResistanceGrade)&&Math.abs(requestGrade-lastResistanceGrade)<.15)return;
 }
 resistanceBusy=true;lastResistanceAt=now;
 try{
  const ok=Number.isFinite(watts)?await ctl.setPower(watts):await ctl.setSimulation(requestGrade);
  if(ok){if(Number.isFinite(watts))lastResistanceWatts=watts;else lastResistanceGrade=requestGrade;}
  else if(ctl.lastError&&lastResistanceFailure!==ctl.lastError){
   lastResistanceFailure=ctl.lastError;
   deviceIndicator('connect','connected','Connected · control lost');
   status('Trainer control stopped: '+ctl.lastError+'. Reconnect trainer to restore resistance.');
  }
 }finally{resistanceBusy=false;}
}
get('connect').onclick=async()=>{
 const deviceSelector=bluetooth();
 if(!deviceSelector){status('Web Bluetooth is unavailable.');return;}
 deviceIndicator('connect','connecting','Pairing trainer…');
 try{
  const selected:BleDevice=await deviceSelector.requestDevice({acceptAllDevices:true,optionalServices:[FTMS]});
  if(trainer&&trainer!==selected&&trainer.gatt?.connected)trainer.gatt.disconnect();
  trainer=selected;
  const gatt=await selected.gatt.connect();
  selected.addEventListener('gattserverdisconnected',()=>{
   if(trainer!==selected)return;
   trainerConnected=false;controller?.disconnect();controller=null;
   lastPowerAt=0;lastSpeedAt=0;lastCadenceAt=0;
   if(!hasCrank){riding=false;get('start').textContent='RESUME REAL RIDE';}
   deviceIndicator('connect','disconnected','Disconnected');updateConnection();
   status('Trainer disconnected. Pair again to resume FTMS resistance.');
  });
  const service=await gatt.getPrimaryService(FTMS);
  const cp=await service.getCharacteristic(FTMS_CONTROL_POINT);
  const bike=await service.getCharacteristic(BIKE_DATA);
  const newController=new FtmsController(cp);
  controller=newController;
  await cp.startNotifications();
  cp.addEventListener('characteristicvaluechanged',(event:any)=>{
   const data=event.target?.value as DataView|null;
   if(data&&controller===newController)newController.receive(data);
  });
  await bike.startNotifications();
  bike.addEventListener('characteristicvaluechanged',(event:any)=>{
   if(trainer===selected&&event.target?.value)parseIndoorBikeData(event.target.value);
  });
  trainerConnected=true;lastResistanceAt=0;lastResistanceFailure='';
  const granted=await newController.requestControl();
  deviceIndicator('connect','connected',granted?'Connected · FTMS control ready':'Connected · telemetry only');
  updateConnection();
  status(granted?'Trainer connected. It follows the hills once you start riding.':
   'FTMS data connected but control denied: '+(newController.lastError||'trainer did not grant control')+'. Reconnect to retry.');
 }catch(e){
  trainerConnected=false;controller?.disconnect();controller=null;
  deviceIndicator('connect','disconnected','Not connected');
  status('Trainer connection failed: '+String(e));
 }
};
get('connectHr').onclick=async()=>{
 const deviceSelector=bluetooth();
 if(!deviceSelector){status('Web Bluetooth is unavailable.');return;}
 try{
  hrDevice=await deviceSelector.requestDevice({filters:[{services:[HR]}]});
  const gatt=await hrDevice.gatt.connect();
  hrDevice.addEventListener('gattserverdisconnected',()=>{heartRate=null;lastHeartRateAt=0;get('hrStatus').textContent='Disconnected';deviceIndicator('connectHr','disconnected','Disconnected');});
  await subscribe(gatt,HR,HR_DATA,v=>{
   const large=!!(v.getUint8(0)&1);heartRate=large?v.getUint16(1,true):v.getUint8(1);lastHeartRateAt=Date.now();
   get('hrStatus').textContent=String(heartRate)+' bpm';
  });
  get('hrStatus').textContent='Connected';deviceIndicator('connectHr','connected','Heart-rate connected');status('Heart-rate sensor connected.');
 }catch(e){status('Heart-rate connection failed: '+String(e));}
};
get('start').onclick=()=>{
 if(finishing){status('Ride finalization is in progress.');return;}
 autoStartArmed=false;autoStartEvidenceSince=null;
 if(pendingRecovery){status('Recover or discard the previous recording before starting another ride.');return;}
 if(riding){riding=false;get('start').textContent='RESUME REAL RIDE';void releaseResistance();status('Ride paused.');return;}
 const now=Date.now();
 if(!connected(now)){status('No fresh power, speed, or cadence telemetry. Pair a cycling sensor, or use GAME CONTROLS for a test ride.');return;}
 if(recorder.length===0&&elapsed===0)
  window.dispatchEvent(new Event('pedalkin:ride-start'));
 riding=true;lastResistanceAt=0;get('start').textContent='PAUSE REAL RIDE';
 get('rideFinishNow').hidden=false;status('Ride started.');
};
function tcx(){
 const esc=(value:string)=>value.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 // When the ride began, not now minus the riding time: a pause would move the start.
 const started=new Date(recorder[0].t).toISOString();
 const points=recorder.map(p=>{
  const powerField=p.power===undefined?'':'<Extensions><TPX xmlns="http://www.garmin.com/xmlschemas/ActivityExtension/v2"><Watts>'+Math.round(p.power)+'</Watts></TPX></Extensions>';
  return '<Trackpoint><Time>'+new Date(p.t).toISOString()+'</Time>'+
   tcxAltitudeElement(profile.samples,profile.totalMeters,p.distance)+
   '<DistanceMeters>'+Math.max(0,p.distance-rideOrigin).toFixed(2)+'</DistanceMeters>'+
   (p.hr?'<HeartRateBpm><Value>'+Math.round(p.hr)+'</Value></HeartRateBpm>':'')+
   (p.cadence>0?'<Cadence>'+Math.round(p.cadence)+'</Cadence>':'')+powerField+'</Trackpoint>';
 }).join('');
 return '<?xml version="1.0" encoding="utf-8"?><TrainingCenterDatabase xmlns="http://www.garmin.com/xmlschemas/TrainingCenterDatabase/v2" xmlns:ns3="http://www.garmin.com/xmlschemas/ActivityExtension/v2"><Activities><Activity Sport="Biking"><Id>'+esc(started)+'</Id><Lap StartTime="'+esc(started)+'"><TotalTimeSeconds>'+elapsed.toFixed(0)+'</TotalTimeSeconds><DistanceMeters>'+Math.max(0,distance-rideOrigin).toFixed(2)+'</DistanceMeters><Track>'+points+'</Track></Lap></Activity></Activities></TrainingCenterDatabase>';
}
function download(name:string,content:string,type:string){
 const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
}
function routeClimbFeetUntil(meters:number):number{
 const samples=profile.samples;
 if(!Array.isArray(samples)||samples.length<2||profile.totalMeters<=0)return 0;
 const segments=Math.max(0,Math.min(samples.length-1,meters/profile.totalMeters*(samples.length-1)));
 let gain=0;
 for(let i=1;i<=Math.floor(segments);i++)gain+=Math.max(0,samples[i]-samples[i-1]);
 const part=segments-Math.floor(segments),i=Math.floor(segments);
 if(part>0&&i<samples.length-1)gain+=Math.max(0,samples[i+1]-samples[i])*part;
 return Math.round(gain*3.28084);
}
// Keep samples in memory until a full recovery snapshot AND the historical
// archive commit. Never delete the only durable copy merely because a browser
// download was requested: download completion is not observable from JavaScript.
let finishing=false;
async function finishRide():Promise<boolean>{
 if(!recorder.length){status('No measured trackpoints yet. Keep riding before finishing.');return false;}
 if(finishing)return false;
 finishing=true;
 get<HTMLButtonElement>('rideFinishNow').disabled=true;
 riding=false;autoStartArmed=false;autoStartEvidenceSince=null;
 void releaseResistance();
 get('start').textContent='RESUME REAL RIDE';
 status('Archiving your recorded ride before export…');
 try{
  const exportXml=tcx();
  const parsed=new DOMParser().parseFromString(exportXml,'application/xml');
  if(parsed.querySelector('parsererror')||!parsed.querySelector('Trackpoint'))
   throw Error('TCX validation failed');
  const saved={date:new Date().toISOString(),distanceMeters:Math.max(0,distance-rideOrigin),seconds:elapsed,points:recorder.length};
  const samples=recorder.map(point=>({...point}));
  const snapshot:LiveRideCheckpoint={
   version:1,savedAt:Date.now(),elapsed,distance,
   route:{terrain:profile.terrain,seed:profile.seed,totalMeters:profile.totalMeters,samples:profile.samples.slice(),biomeTimeline:profile.biomeTimeline},
   endless:isEndless,catalogue:catalogueRide,recipe,points:samples
  };
  await checkpointQueue; // Flush any preceding periodic checkpoint first.
  await saveLiveCheckpoint(snapshot); // Wait for the transaction COMMIT, not request success.
  const detail={
   date:saved.date,distanceMeters:saved.distanceMeters,seconds:saved.seconds,
   climbingFeet:Math.max(0,routeClimbFeetUntil(distance)-routeClimbFeetUntil(rideOrigin)),
   terrain:profile.terrain,seed:profile.seed,endless:isEndless,points:samples,routeSeed:sharedSeed(),
   historyWrite:undefined as Promise<void>|undefined
  };
  // The illustrated Ride module owns captures and supplies the archive promise
  // synchronously; neither module can claim completion until that promise resolves.
  window.dispatchEvent(new CustomEvent('pedalkin:ride-finished',{detail}));
  if(!detail.historyWrite)throw Error('Ride history archiver unavailable');
  await detail.historyWrite;
  try{
   const previous=JSON.parse(progressStorage().getItem('spokemon-rides-v1')||'[]');
   progressStorage().setItem('spokemon-rides-v1',JSON.stringify([saved,...(Array.isArray(previous)?previous:[])].slice(0,100)));
  }catch(error){console.warn('Ride summary backup failed; full archive is safe',error);}
  // Shared Spokebound character: XP only, after the ride is safely archived.
  let sharedXp='';
  try{const award=awardSpindlkinRide(samples,{seconds:saved.seconds,meters:saved.distanceMeters,climbingFeet:detail.climbingFeet});if(award)sharedXp=' +'+award.xp.toLocaleString()+' Spokebound XP'+(award.coins?' and +'+award.coins.toLocaleString()+' coins':'')+' ('+award.label+').';}
  catch(error){console.warn('Shared character XP failed; the ride archive is safe',error);}
  // Every ride goes to Spokebound's ride history, after the ride is safely archived.
  try{if(await sendSpindlkinRideToCoach({tcx:exportXml,points:samples,seconds:saved.seconds,meters:saved.distanceMeters,climbingFeet:detail.climbingFeet}))sharedXp+=' It joins your Spokebound history when you go home.';}
  catch(error){console.warn('Sending the ride to Coach failed; the ride archive is safe',error);}
  let downloadRequested=false;
  try{
   download(pedalkinTcxFilename({date:new Date(saved.date),biome:({forest:'Pine Forest',coast:'Coast',desert:'High Desert',mountain:'Mountains'} as const)[normalizedBiome(previousBiome)],mode:isEndless?'Endless':profile.terrain,distanceMeters:saved.distanceMeters}),exportXml,'application/xml');
   downloadRequested=true;
  }catch(error){console.warn('TCX download request failed; full local history is safe',error);}
  const catalogueEnd=catalogueRide?{ride:catalogueRide,at:distance,total:profile.totalMeters,seconds:elapsed,points:samples}:null;
  // The next ride starts from nothing: on the same route it used to carry on from this one's time and miles,
  // and never started by itself. A finished route starts over; a catalogue route keeps its place (below).
  recorder=[];elapsed=0;caloriesKcal=0;estimatedRideSpeedMps=0;lastViewportTenth=-1;
  if(!catalogueEnd||catalogueEnd.at>=catalogueEnd.total-50){distance=0;rideOrigin=0;previousBiome=biomeAtDistance(profile.biomeTimeline,0);}
  get('rideFinishNow').hidden=true;
  get('start').textContent='START REAL RIDE';
  // Only the committed history archive allows deletion of the emergency checkpoint.
  try{await clearLiveCheckpoint();}
  catch(error){console.warn('Archived ride checkpoint cleanup failed',error);}
  status((downloadRequested
   ?'Ride saved. Its TCX file is in your downloads.'
   :'Ride saved to your history. Its TCX file could not be downloaded.')+sharedXp);
  if(catalogueEnd){
   // The next ride on this route carries on from here; a finished route is done with.
   if(catalogueEnd.at>=catalogueEnd.total-50)catalogueRide=null;else{catalogueRide={...catalogueEnd.ride,origin:catalogueEnd.at,resumed:true};rideOrigin=catalogueEnd.at;}
   void endCatalogueRide(catalogueEnd.ride,{...catalogueEnd,elevationAt:routeElevationAt}).catch(error=>console.warn('Catalogue route end failed; the ride archive is safe',error));
  }
  return true;
 }catch(error){
  // The real samples and Finish control stay intact, so the player can retry.
  // A completed final checkpoint, if any, remains available for crash recovery.
  status('SAVE FAILED: '+String(error)+'. Ride samples remain in this tab; retry Save & Close.');
  throw error;
 }finally{finishing=false;get<HTMLButtonElement>('rideFinishNow').disabled=false;}
}
// The artboard button uses an asynchronous handshake so it cannot navigate
// away until recovery and history transactions have committed.
window.addEventListener('pedalkin:finish-request',(event:Event)=>{
 const result=(event as CustomEvent<{
  status:'saved'|'empty'|'none'|'error';points:number;completion?:Promise<void>;error?:string
 }>).detail;
 if(!result)return;
 if(!recorder.length){
  result.status=(riding||!get('rideFinishNow').hidden)?'empty':'none';
  return;
 }
 if(finishing){result.status='error';result.error='A finish operation is already in progress';return;}
 result.points=recorder.length;
 result.completion=finishRide().then(ok=>{result.status=ok?'saved':'error';}).catch(error=>{
  result.status='error';result.error=String(error);
 });
});
async function openOverlay(){
 // Browsers only let the top page open an always-on-top window, so inside Spokebound
 // (connect once) the home page opens it for us.
 const bridge=(window as unknown as {RideDeviceBridge?:{embedded:boolean}}).RideDeviceBridge;
 const host=(bridge?.embedded?window.parent:window) as Window & {documentPictureInPicture?:any};
 const api=host.documentPictureInPicture;
 if(!api?.requestWindow){status('Always-on-top overlay requires supported desktop Chrome.');return;}
 try{
  // Two AOT layouts: the vertical handheld (approved Nov 24, default) and the
  // approved 1600×170 Illustrator bar, unchanged. Never the older generic strip.
  const layout=overlayLayoutPreference(window);
  const pane=layout==='bar'?await api.requestWindow({width:1600,height:170}):
   await api.requestWindow({width:HANDHELD_WIDTH,height:HANDHELD_HEIGHT});
  const cleanup=layout==='bar'?await openSpindlkinEncounterOverlay(pane,window):
   await openSpindlkinHandheldOverlay(pane,window);
  pane.addEventListener('pagehide',cleanup,{once:true});
  // Leaving the game closes its overlay: a window opened by the home page would otherwise stay up, frozen.
  if(host!==window)window.addEventListener('pagehide',()=>pane.close(),{once:true});
 }catch(e){status('Overlay could not open: '+String(e));}
}
get('nativeProfile').onclick=()=>void openOverlay();
mountPedalkinHandheldRoute();
mountPedalkinHandheldDevices();
mountCombinedRideDevices();
// Connect once (owner, Dec 24): opened from Spokebound, Spindlkin takes the trainer, heart rate and
// shifters already connected there through the same connect buttons (no picker), so FTMS control and
// its safety checks run exactly as when the rider pairs here.
{
 const bridge=(window as unknown as {RideDeviceBridge?:{embedded:boolean;roles():string[]}}).RideDeviceBridge;
 const buttons:Record<string,string>={trainer:'connect',hr:'connectHr'};
 if(bridge?.embedded)openClickHub(); // shifters come straight from the home page's reader
 if(bridge?.embedded)setTimeout(()=>{for(const role of bridge.roles())if(buttons[role])get<HTMLButtonElement>(buttons[role]).click();},300);
}
mountPedalkinRide();
mountBiomeVisualPreview();
// Devices in the in-game settings (owner, Dec 27): the settings cog opens Game Controls, and
// these re-pair a trainer, heart rate, shifters or speed/cadence sensor that dropped, without
// leaving the ride. Each one presses the same hidden pairing button the device screen uses, so
// FTMS control and its safety checks run exactly as they do there; the state shown is that
// button's own (Connected / Disconnected / Pairing...).
{
 const body=document.querySelector<HTMLElement>('.pk-game-toolbar-body');
 if(body){
  const box=document.createElement('div');box.className='pk-game-devices';box.setAttribute('role','group');box.setAttribute('aria-label','Devices');
  const head=document.createElement('b');head.className='pk-game-devices-title';head.textContent='DEVICES';
  const grid=document.createElement('div');grid.className='pk-game-devices-buttons';
  box.append(head,grid);
  const devices:[string,string][]=[['connect','TRAINER'],['connectHr','HEART RATE'],['connectClick','SHIFTERS'],['connectSpeedCadence','SPEED / CADENCE']];
  for(const [id,label] of devices){
   const source=document.getElementById(id) as HTMLButtonElement|null;if(!source)continue;
   const button=document.createElement('button');button.type='button';button.dataset.pkDevice=id;
   const name=document.createElement('span');name.textContent=label;
   const state=document.createElement('small');state.className='pk-game-device-state';
   button.append(name,state);
   // A real click inside the rider's own click, so the browser's Bluetooth picker may open.
   button.addEventListener('click',()=>source.click());
   const tile=source.closest<HTMLElement>('.setup-device-tile');
   const paint=()=>{
    const st=tile?.dataset.connectionState||'';
    const text=tile?.querySelector('.setup-connection-indicator')?.textContent||'';
    button.dataset.state=st;
    state.textContent=st==='connected'?'CONNECTED':st==='connecting'?'PAIRING…':st==='disconnected'&&/disconnected/i.test(text)?'DROPPED · TAP TO PAIR':st?'TAP TO PAIR':'TAP TO PAIR';
    button.setAttribute('aria-label',label+': '+(text||'not connected'));
   };
   paint();
   if(tile)new MutationObserver(paint).observe(tile,{attributes:true,attributeFilter:['data-connection-state'],subtree:true,childList:true,characterData:true});
   grid.append(button);
  }
  body.querySelector('p')?.after(box);
 }
}
// Save portability controls live inside the existing Game Controls menu;
// nothing is painted on top of the user's Illustrator artboard.
const controls=document.querySelector<HTMLElement>('.pk-game-toolbar-buttons');
if(controls){
 const readSave=():SaveValues=>{
  const data={} as SaveValues;
  for(const key of PORTABLE_SAVE_KEYS)data[key]=progressStorage().getItem(key);
  return data;
 };
 const exportButton=document.createElement('button');exportButton.type='button';exportButton.textContent='EXPORT SPINDLKIN SAVE';
 exportButton.onclick=()=>{
  try{
   download('pedalkin-save-'+new Date().toISOString().slice(0,10)+'.json',
    exportPortableSave(readSave()),'application/json');
   status('Progress backup includes collection, buddy and preferences. Ride history is exported separately.');
  }catch(e){status('Save export failed: '+String(e));}
 };
 const importInput=document.createElement('input');importInput.type='file';
 importInput.accept='.json,application/json';importInput.hidden=true;
 importInput.setAttribute('aria-label','Import Pedalkin save file');
 const importButton=document.createElement('button');importButton.type='button';importButton.textContent='IMPORT SPINDLKIN SAVE';
 importButton.onclick=()=>importInput.click();
 importInput.onchange=async()=>{
  const file=importInput.files?.[0];importInput.value='';
  if(!file)return;
  try{
   if(file.size>1024*1024)throw Error('Save exceeds 1 MB');
   const data=parsePortableSave(await file.text());
   if(!window.confirm('Import saved progress? This replaces your collection and buddy, plus preferences when present. A rollback backup will be created. Ride history is separate.'))return;
   const previous=readSave();
   const backup=exportPortableSave(previous);
   progressStorage().setItem('pedalkin-preimport-backup-v1',backup);
   try{
    for(const key of PORTABLE_SAVE_KEYS){
     const value=data[key];
     // V1 files contain only the original three keys. Keep newer state intact.
     if(value===undefined)continue;
     if(value===null)progressStorage().removeItem(key);else progressStorage().setItem(key,value);
    }
   }catch(error){
    for(const key of PORTABLE_SAVE_KEYS){
     if(data[key]===undefined)continue;
     try{if(previous[key]===null)progressStorage().removeItem(key);else progressStorage().setItem(key,previous[key]!);}catch{}
    }
    throw error;
   }
   status('Save imported. Reloading to populate your creature collection.');
   location.reload();
  }catch(e){status('Save import failed. Previous collection kept: '+String(e));}
 };
 const note=document.createElement('small');
 note.textContent='Moving from Spokebound? Export your creature collection on the old site, then import it here. Existing creature XP and buddy are preserved.';
 // Always-on-top overlay layout: vertical handheld or the approved bar.
 const layoutButton=document.createElement('button');layoutButton.type='button';
 layoutButton.id='pk-overlay-layout-toggle';
 const showLayout=()=>{
  const layout=overlayLayoutPreference(window);
  layoutButton.dataset.layout=layout;
  layoutButton.textContent='OVERLAY LAYOUT: '+(layout==='bar'?'BOTTOM BAR':'HANDHELD');
 };
 layoutButton.onclick=()=>{
  saveOverlayLayout(window,overlayLayoutPreference(window)==='bar'?'handheld':'bar');
  showLayout();
  status('Overlay layout saved. Open 04 OVERLAY to use it.');
 };
 showLayout();
 controls.append(layoutButton,exportButton,importButton,importInput,note);
}
renderProfile();
const layoutPreview=new URLSearchParams(location.search).get('pedalkinPreview');
nav(['encounter','explore','harmony'].includes(layoutPreview||'')?'ride':'route');
if(layoutPreview==='endless'){
 get('endlessRoute').click();
 nav('ride');
 window.dispatchEvent(new Event('spokemon:demo-start'));
}
if(layoutPreview==='history')void openHistoricalRideList();
if(layoutPreview==='finish'){
 // Share-screen concept preview; these captures are sample artwork only.
 // The preview does not finish a ride, store captures, or download a TCX.
 openPedalkinFinishCard({
  date:new Date().toISOString(),distanceMeters:20.1*METERS_PER_MILE,seconds:4832,
  climbingFeet:770,preview:true,routeSeed:sharedSeed(),captures:[
   {id:'dear',name:'Dear',count:1,newDiscovery:true},
   {id:'peary',name:'Peary',count:1,newDiscovery:true},
   {id:'fernie',name:'Fernie',count:2,newDiscovery:false},
   {id:'mossgob',name:'Bob Moss',count:1,newDiscovery:true}
  ]
 });
}
if(layoutPreview==='encounter'){
 // Explicit preview-only, non-recorded simulated ride. This activates live
 // effort feedback and a capture attempt without connecting any BLE hardware.
 window.dispatchEvent(new Event('spokemon:demo-start'));
}
status('Pick a route, then pedal to begin.');
// Opt-in preview overlay: render after native screen initialization, with no changes to route/ride runtime.
mountSpindlkinWelcomePreview();
function publishFrame(now:number){
 const wall=Date.now();const dt=Math.max(0,Math.min(1,(now-lastFrameAt)/1000));lastFrameAt=now;
 const live=connected(wall);
 const liveSpeed=lastSpeedAt>0&&wall-lastSpeedAt<4500;
 const livePower=lastPowerAt>0&&wall-lastPowerAt<4500;
 const freshCadence=lastCadenceAt>0&&wall-lastCadenceAt<4500;
 const pedaling=freshCadence?cadence>=20:livePower&&Number.isFinite(power)&&power!>30;
 const climbIndex=Math.min(profile.samples.length-2,Math.max(0,Math.floor(distance/profile.totalMeters*(profile.samples.length-1))));
 const currentGrade=(profile.samples[climbIndex+1]-profile.samples[climbIndex])/(profile.totalMeters/(profile.samples.length-1))*100;
 // Real riding begins automatically once the player opens Ride and starts
 // pedaling. Reuse the normal Start handler for the same recording/FTMS path.
 if(autoStartArmed&&!riding&&document.body.dataset.breakawayScreen==='ride'&&!pendingRecovery){
  const moving=live&&hasPedalingEvidence({
   nowMs:wall,lastCadenceAtMs:lastCadenceAt,cadenceRpm:cadence,
   lastPowerAtMs:lastPowerAt,powerWatts:power,lastSpeedAtMs:lastSpeedAt,speedMps
  });
  const motion=advanceAutoStart(autoStartEvidenceSince,wall,moving);
  autoStartEvidenceSince=motion.since;
  if(motion.ready)get<HTMLButtonElement>('start').click();
 }else if(autoStartArmed){
  autoStartEvidenceSince=null;
 }
 const progress=advanceCadenceSensorRide({
  nowMs:wall,lastSpeedAtMs:lastSpeedAt,lastCadenceAtMs:lastCadenceAt,lastPowerAtMs:lastPowerAt,
  speedSensorConnected:hasWheel||trainerConnected, speedMps, cadenceRpm:cadence, powerWatts:power,
  distanceMeters:distance,stepSeconds:riding?dt:0,routeLimitMeters:isEndless?Infinity:profile.totalMeters,
  // Without a separate wheel sensor, a power rider's speed follows physics
  // (watts, grade, total mass), like other trainer apps. A trainer's own
  // flywheel speed ignores the route grade and read ~2x too fast on climbs.
  roadPhysics:hasWheel?undefined:{gradePercent:currentGrade,previousSpeedMps:estimatedRideSpeedMps,
   totalMassKg:(Number(document.querySelector<HTMLInputElement>('[data-pk-total-mass]')?.value)||220)*.45359237}
 });
 // Real physical wheel rotation takes precedence. Without a separate wheel
 // sensor, virtual momentum survives zero-RPM / zero-watt downhill sections.
 // No synthetic power is injected into the recorder or rewards.
 const paired=trainerConnected||sensors.size>0;
 const allowCoast=riding&&!hasWheel&&!pedaling&&estimatedRideSpeedMps>0&&paired;
 const coast=allowCoast?coastStep({speedMps:estimatedRideSpeedMps,gradePercent:currentGrade,seconds:dt,
  totalMassKg:(Number(document.querySelector<HTMLInputElement>('[data-pk-total-mass]')?.value)||220)*.45359237}):null;
 const sessionLive=live||allowCoast;
 let routeSpeedMps=progress.speedMps;
 if(riding&&sessionLive){
  if(coast){
   routeSpeedMps=coast.speedMps;
   distance=Math.min(isEndless?Infinity:profile.totalMeters,distance+coast.meters);
  }else{
   distance=progress.distanceMeters;
  }
  estimatedRideSpeedMps=routeSpeedMps;
  elapsed+=dt;
  const totalPounds=Number(document.querySelector<HTMLInputElement>('[data-pk-total-mass]')?.value)||220;
  caloriesKcal+=estimatedCaloriesDelta({
   seconds:dt,moving:pedaling,
   powerWatts:livePower?power:undefined,
   cadenceRpm:freshCadence?cadence:undefined,
   speedMph:liveSpeed&&!coast?progress.speedMps*2.236936:undefined,
   riderMassKg:Math.max(35,(totalPounds-20)*.45359237)
  });
  if(wall-lastRecordAt>=1000){
   recorder.push({t:wall,distance,cadence:liveCadence(wall),power:livePower?power:undefined,hr:heartRate||undefined});
   lastRecordAt=wall;
  }
  if(recorder.length>0&&wall-lastCheckpointAt>=12000){
   lastCheckpointAt=wall;
   const snapshot:LiveRideCheckpoint={version:1,savedAt:wall,elapsed,distance,
    route:{terrain:profile.terrain,seed:profile.seed,totalMeters:profile.totalMeters,samples:profile.samples.slice(),biomeTimeline:profile.biomeTimeline},
    endless:isEndless,catalogue:catalogueRide,recipe,points:recorder.map(p=>({...p}))};
   checkpointQueue=checkpointQueue.then(()=>saveLiveCheckpoint(snapshot)).catch(err=>{
    console.warn('Pedalkin autosave failed',err);
    status('Ride is recording, but local recovery checkpoint could not be saved.');
   });
  }
 }
 if(riding&&!sessionLive)estimatedRideSpeedMps=0;
 if(isEndless&&Math.max(distance,testRideMeters)>profile.totalMeters-16000){
  const extra=generateProfile(100,profile.terrain,profile.seed+Math.floor(profile.totalMeters/1000));
  profile=extendEndless(profile,extra);
  renderProfile();
 }
 const idx=Math.min(profile.samples.length-2,Math.max(0,Math.floor(distance/profile.totalMeters*(profile.samples.length-1))));
 const grade=(profile.samples[idx+1]-profile.samples[idx])/(profile.totalMeters/(profile.samples.length-1))*100;
 if(riding)void updateResistance(grade,now);
 if(isEndless&&Math.floor(distance/(METERS_PER_MILE*.10))!==lastViewportTenth){
  lastViewportTenth=Math.floor(distance/(METERS_PER_MILE*.10));renderProfile();
 }
 get('distance').textContent=(distance/METERS_PER_MILE).toFixed(2);
 get('power').textContent=livePower?String(Math.round(power||0)):'—';
 const biomeId=biomeAtDistance(profile.biomeTimeline,distance);
 if(riding&&sessionLive&&biomeId!==previousBiome){
  previousBiome=biomeId;
  window.dispatchEvent(new CustomEvent('spindlkin:biome-entered',{detail:{biomeId,distanceMeters:distance}}));
 }
 document.body.dataset.spindlkinActiveBiome=biomeId;
 const frame={distanceMeters:distance,totalMeters:profile.totalMeters,samples:profile.samples,endless:isEndless,biomeId,
  // View-only route context for the full-width road (biome at any distance).
  biomeTimeline:profile.biomeTimeline,routeSeed:profile.seed,
  elapsedSeconds:elapsed,gradePercent:grade,caloriesKcal,
  powerWatts:livePower?power:undefined,powerAvailable:livePower,
  cadenceRpm:lastCadenceAt>0&&wall-lastCadenceAt<4500?cadence:undefined,
  cadenceAvailable:lastCadenceAt>0&&wall-lastCadenceAt<4500,
  speedAvailable:liveSpeed&&(hasWheel||trainerConnected),
  heartRateBpm:lastHeartRateAt>0&&wall-lastHeartRateAt<4500?heartRate:null,
  heartRateAvailable:lastHeartRateAt>0&&wall-lastHeartRateAt<4500&&heartRate!==null,
  speedMph:routeSpeedMps*2.236936,
  speedEstimated:!!coast||progress.source==='cadence'||progress.source==='power',
  gear:get<HTMLSelectElement>('drivetrainMode').value==='virtual'?gear:null,ftpWatts:sharedFtp()||Number(get<HTMLInputElement>('ftp').value)||250,
  running:riding&&sessionLive,connected:sessionLive};
 window.dispatchEvent(new CustomEvent('pedalkin:ride-frame',{detail:frame}));
}
window.setInterval(()=>publishFrame(performance.now()),250);

/** Restore the last real recording independently of trainer connection.
 * The rider chooses to resume, export the saved samples, or explicitly discard.
 */
void readLiveCheckpoint().then(snapshot=>{
 if(!snapshot||snapshot.points.length===0||!Number.isFinite(snapshot.savedAt))return;
 if(snapshot.savedAt>Date.now()+60000)return;
 pendingRecovery=snapshot;
 const panel=document.createElement('section');
 panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Recover previous Spindlkin ride');
 panel.style.cssText='position:fixed;z-index:2147483646;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(6,24,29,.85);padding:20px;';
 const card=document.createElement('div');
 card.style.cssText='max-width:520px;width:100%;padding:24px;background:#fcf0d6;border:5px solid #102f36;border-radius:12px;color:#102f36;font:700 18px monospace;display:grid;gap:16px;max-height:90vh;overflow:auto;';
 const headline=document.createElement('h2');headline.textContent='RECOVER PREVIOUS RIDE';headline.style.margin='0';
 const info=document.createElement('p');info.style.margin='0';
 info.textContent=(snapshot.distance/METERS_PER_MILE).toFixed(2)+' miles · '+Math.round(snapshot.elapsed/60)+' minutes · '+snapshot.points.length+' recorded samples saved locally.';
 const buttons=document.createElement('div');buttons.style.cssText='display:flex;flex-wrap:wrap;gap:8px;';
 const makeAction=(name:string,fn:()=>void)=>{
  const button=document.createElement('button');button.type='button';button.textContent=name;
  button.style.cssText='padding:12px;background:#102f36;color:#fff1d7;border:0;border-radius:6px;cursor:pointer;font:inherit;';
  button.onclick=fn;buttons.append(button);
 };
 makeAction('RESUME',()=>{
  if(!pendingRecovery)return;
  recorder=pendingRecovery.points.map(p=>({...p}));
  distance=pendingRecovery.distance;elapsed=pendingRecovery.elapsed;
  catalogueRide=pendingRecovery.catalogue||null;rideOrigin=catalogueRide?.origin||0;
  isEndless=pendingRecovery.endless;recipe=pendingRecovery.recipe||null;
  const savedProfile=pendingRecovery.route,samples=savedProfile.samples,segment=savedProfile.totalMeters/Math.max(1,samples.length-1);
  let gain=0,steepest=0;
  for(let i=1;i<samples.length;i++){const rise=samples[i]-samples[i-1];gain+=Math.max(0,rise);steepest=Math.max(steepest,rise/Math.max(1,segment)*100);}
  profile={...savedProfile,gainMeters:gain,steepestPercent:steepest};
   previousBiome=biomeAtDistance(profile.biomeTimeline,distance);
  lastRecordAt=recorder[recorder.length-1]?.t||0;
  get('rideFinishNow').hidden=false;
  get('start').textContent='RESUME REAL RIDE';
  pendingRecovery=null;panel.remove();renderProfile();
  status('Ride restored from local checkpoint. Reconnect your sensors to resume or choose Finish Ride to export.');
 });
 makeAction('EXPORT TCX',()=>{
  if(!pendingRecovery)return;
  try{
   const xml=recoveredTcx(pendingRecovery);
   if(new DOMParser().parseFromString(xml,'application/xml').querySelector('parsererror'))throw Error('Invalid TCX XML');
   download('pedalkin-recovered-'+new Date(pendingRecovery.savedAt).toISOString().slice(0,10)+'.tcx',xml,'application/xml');
   status('Recovered TCX download requested. Check your Downloads folder before discarding the checkpoint.');
  }catch(error){status('Recovery export failed: '+String(error));}
 });
 makeAction('DISCARD',()=>{
  if(!window.confirm('Discard the recoverable recording? This cannot be undone.'))return;
  pendingRecovery=null;panel.remove();
  checkpointInspectionPending=true;
  void clearLiveCheckpoint().catch(err=>{
   checkpointInspectionFailed=true;
   status('Unable to clear checkpoint; save switching stays blocked: '+String(err));
  }).finally(()=>{checkpointInspectionPending=false;});
  status('Old checkpoint discard requested.');
 });
 const note=document.createElement('p');note.style.cssText='margin:0;font-size:13px';
 note.textContent='Your old samples are saved in this browser. Export requests cannot guarantee that the file was actually saved. No trainer resistance will be applied during recovery.';
 card.append(headline,info,buttons,note);panel.append(card);document.body.append(panel);
}).catch(error=>{
 checkpointInspectionFailed=true;
 console.warn('Ride recovery unavailable; save switching stays blocked',error);
}).finally(()=>{checkpointInspectionPending=false;});
