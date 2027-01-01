/** Full-width Explore + zoom-into-the-landscape Encounter (approved 2026-11-23).
 *
 * Presentation only. The game (spokemon-playable) still owns encounters,
 * taming, captures, Buddy XP and saves; standalone still owns sensors,
 * physics, FTMS/ERG and the TCX recorder. This layer listens to the events the
 * game already publishes and draws:
 *  - Explore: a 1920x720 2D pixel road sitting low over grade-coloured ground,
 *    a full-route map (top right) that zooms into categorized climbs, and six
 *    readouts + message bar + menu in the bottom third. (The 5-mile profile
 *    was removed on Nov 24.)
 *  - Encounter: a camera push into the biome's scene painting over the same
 *    1920x720 area, with only the encounter readouts in the bottom third.
 * The original Illustrator artboards stay loaded (unchanged) underneath.
 * `?layout=artboard` shows them instead, for comparison. */
import './spindlkin-fullwidth.css';
import './ride-character.js';
import './ride-loot-items.js';
import './ride-loot.js';
import './ride-lights.js';
import './level-ring.js';
import {nextStep} from './spindlkin-frame';
import type {CancelStep} from './spindlkin-frame';
import {BIOME_BACKGROUNDS,ROAD_GRADE_PALETTES,ROUTE_GRADE_PALETTES} from './spindlkin-biome-visuals';
import {BIOME_LABEL,isBiomeId} from './spindlkin-biome-journey';
import type {BiomeId,BiomeTimeline} from './spindlkin-biome-journey';
import {loadFieldArt,loadSceneArt,encounterFraming} from './spindlkin-scenes';
import type {SceneArt} from './spindlkin-scenes';
import type {OverlayEncounterState} from './spindlkin-encounter-overlay';
import {getCurrentEncounterOverlayState} from './spindlkin-encounter-overlay';
import {SpindlkinRoadRenderer,riderKit,RX} from './spindlkin-road-renderer';
import {FirstPersonRoad} from './spindlkin-road-fpv';
import type {RoadFpv} from './spindlkin-road-fpv';
import {RIDER_ART,TIER_BARS} from './spindlkin-rider-art';
import {ascentTo,biomeAt,categorizedClimbInFocus,climbCategoryLabel,climbMapWindow,elevationAt,findClimbs,gradeBucket,METERS_PER_MILE} from './spindlkin-route-view';
import type {Climb,RouteShape} from './spindlkin-route-view';
import {createBuddySprite} from './spindlkin-buddy-sprite';
import {createSpindlkinDay,LAMP_REACH} from './spindlkin-day';
import {createPixelTransitions} from './spindlkin-transitions';
import type {TransitionStyle} from './spindlkin-transitions';
import {DEFAULT_GAME_MESSAGE,isAlertPrompt,shortPrompt} from './spindlkin-prompts';
import {READOUT_KEYS,READOUT_TITLES,assignReadout,displayedReadouts,loadReadouts,saveReadouts} from './spindlkin-readouts';
import type {ReadoutKey} from './spindlkin-readouts';
import type {SpokemonSpecies} from './pedalkin-creatures';

export type FullwidthFrame={
 distanceMeters:number;totalMeters:number;samples:number[];elapsedSeconds:number;endless?:boolean;
 gradePercent:number;biomeId?:BiomeId;biomeTimeline?:BiomeTimeline;routeSeed?:number;
 powerWatts?:number;cadenceRpm?:number;heartRateBpm?:number|null;speedMph?:number;gear?:number|null;
 running?:boolean;connected?:boolean;
};
/** Snapshot published by the game on every paint (see spokemon-playable). */
export type FullwidthHud={
 scene:'explore'|'encounter';
 frame:FullwidthFrame;
 biome:BiomeId;
 message:string;
 status:string;statusState:'real'|'test'|'idle';
 metric:'power'|'cadence'|'speed'|'heart-rate'|'none';
 buddy:{name:string;speciesId:string|null;rarity:'common'|'uncommon'|'rare'|'mystic'|null;artSrc:string|null;level:number;golden:boolean}|null;
 friendship:string;xpRatio:number;
 /** Explore riding time left before the next natural encounter (Nov 25). */
 encounterInSeconds:number|null;
 virtualShifting:boolean;gear:number|null;
};

const U=1920;            // design width; 1 u = screen width / 1920
// No 5-mile profile (removed Nov 24): the road sits low in the 720 window with
// grade-coloured ground under it, and the scenery shifts down with it so more
// mountains and sky show.
// Lower still on Dec 20 (44 -> 18 rows) so more landscape and sky show; the
// backdrop moves down by the same amount (70 -> 44) and stays behind the road.
const ROAD_GROUND_ROWS=18;  // world rows (3 px each) of ground under the road's lowest point
const ROAD_LAYER_TOP=44;    // backdrop manifest row at the top of the window (zoomed in 50% on Nov 24)
// First-person road (Dec 20): scenery pixels per real metre its hills and bends are tuned for.
const FPV_SPEED_SCALE=2;
const ROAD_VIEW_KEY='spindlkin-road-view-v1';
const RARITY_COLOR={common:'#8e9298',uncommon:'#3c7fd6',rare:'#e5b52a',mystic:'#9152d6'} as const;
const BIOME_STRIP:Record<BiomeId,string>={forest:'#6eac77',coast:'#6ba5d1',desert:'#d6a35e',mountain:'#7e92ba'};
const INK='#102f36',CREAM='#fcf0d6';
// Minimal encounter screen: how far the creature stands below the old spot, and the space between it and its name.
const MIN_DROP=44,MIN_BAR_GAP=26;
const FONT=(px:number)=>'bold '+px+'px "Pedalkin Minecraft", monospace';
const finite=(n:unknown):n is number=>typeof n==='number'&&Number.isFinite(n);
/** The rider's FTP from the shared Spokebound character, if one is set. */
const sharedFtp=():number|null=>{try{const rc=(globalThis as unknown as {RideCharacter?:{summary():{ftp:number|null}}}).RideCharacter;const w=rc?.summary().ftp;return finite(w)&&w>0?w:null;}catch{return null;}};
const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));
const u=(v:number)=>'calc(var(--u) * '+v.toFixed(2)+')';
const imagePath=(s:string)=>new URL(s.startsWith('/')?s.slice(1):s,document.baseURI).pathname;
const fmtClock=(s:number)=>{s=Math.max(0,Math.floor(s));return Math.floor(s/3600)+':'+String(Math.floor(s%3600/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');};
/** Linear mix of two #rrggbb colours. */
export function mixHex(a:string,b:string,t:number):string{
 const p=(h:string)=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 const x=p(a),y=p(b),k=Math.max(0,Math.min(1,t));
 return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,'0')).join('');
}
const titleCase=(s:string)=>s.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());

/** Fullwidth is the default presentation unless an artboard comparison is requested. */
export function fullwidthLayoutEnabled(params=new URLSearchParams(location.search)):boolean{
 if(params.get('layout')==='artboard')return false;
 const artboard=params.get('artboard')||'';
 return !['legacy','encounter-03'].includes(artboard)&&params.get('spokemonDynamic')!=='1';
}

// Pixel icons for the minimal readouts, each with its own dark edge.
const icon=(cls:string,vb:string,edge:string,fill:string)=>`<svg class="${cls}" viewBox="${vb}" shape-rendering="crispEdges" aria-hidden="true"><path fill="#0c1424" d="${edge}"/><path fill="#fff" d="${fill}"/></svg>`;
const HEART=icon('pk-min-heart','-1 -1 11 10','M0 -1h4v1h1v-1h4v1h1v5h-1v1h-1v1h-1v1h-1v1h-3v-1h-1v-1h-1v-1h-1v-1h-1v-5h1z','M1 0h2v1h1v1h1V1h1V0h2v1h1v3H8v1H7v1H6v1H5v1H4V7H3V6H2V5H1V4H0V1h1z');
const PEAK=icon('pk-min-peak','-1 -1 13 9','M4 -1h3v1h1v1h1v1h1v1h1v1h1v4H-1V4h1V3h1V2h1V1h1V0h1z','M5 0h1v1h1v1h1v1h1v1h1v1h1v2H0V5h1V4h1V3h1V2h1V1h1z');
/* Minimal ride screen (owner, Dec 31). Riding: the buddy's friendship bottom left; time and distance
   over heart rate and ascent bottom right; the route top right. Encounters: the name and rarity over
   the creature; at the bottom the effort gauge, then Taming, then Patience; heart rate stays put. */
const MIN_MARKUP=`  <div class="pk-min" data-pk-min>
   <canvas class="pk-min-route" width="640" height="124" aria-label="Your route" role="img"></canvas>
   <div class="pk-min-tools"><div class="pk-min-buttons"></div><span class="pk-min-more"></span></div>
   <div class="pk-min-left"><div class="pk-min-buddy"><div><b></b><span></span></div><div class="pk-min-bar" role="img"><i></i></div></div></div>
   <div class="pk-min-right"><div><span class="pk-min-time"></span><span class="pk-min-distance"></span></div><div><span class="pk-min-hr">${HEART}<b>—</b></span><span class="pk-min-climb">${PEAK}<span class="pk-min-ascent"></span></span></div></div>
   <div class="pk-min-creature"><b></b><span></span></div>
   <div class="pk-min-gauge" role="img"><b><span></span><em></em></b><div class="pk-min-track"><i></i><u></u></div><div class="pk-min-target"><span></span><span></span></div>
    <div class="pk-min-meter"><span>Taming</span><div class="pk-min-bar pk-min-taming" role="img"><i></i></div></div><div class="pk-min-meter"><span>Patience</span><div class="pk-min-bar pk-min-patience" role="img"><i></i></div></div></div>
  </div>`;

export function mountSpindlkinFullwidth(options:{
 host:HTMLElement;
 active:()=>boolean;
 hitspots:{journal:HTMLElement|null;buddy:HTMLElement|null;stats:HTMLElement|null;save:HTMLElement|null;buddyArt:HTMLElement|null};
}){
 const {host,active}=options;
 // The minimal ride screen is the default (owner, Dec 31): the picture fills the screen and the
 // readouts keep to the corners. ?exploreBand= still shows the older bands (trail, route, ...).
 const min=!new URLSearchParams(location.search).get('exploreBand');
 host.dataset.pkFullwidth='true';
 const root=document.createElement('section');
 root.className='pk-fw';root.id='pk-fullwidth';root.hidden=true;
 root.dataset.scene='explore';
 root.setAttribute('aria-label','Spindlkin ride screen');
 root.innerHTML=`
 <div class="pk-fw-screen" data-pk-fw-screen>
  <canvas class="pk-fw-road" width="640" height="240" aria-label="Pixel road following your route" role="img"></canvas>
  <canvas class="pk-fw-sprites" width="1920" height="720" aria-hidden="true"></canvas>
  <canvas class="pk-fw-fpv" width="480" height="180" aria-label="Pixel road seen over your handlebars" role="img" hidden></canvas>
${min?'  <div class="pk-day-grade" aria-hidden="true"></div><canvas class="pk-day-light pk-day-road" aria-hidden="true"></canvas><canvas class="pk-day-lit" aria-hidden="true"></canvas><canvas class="pk-change" aria-hidden="true" hidden></canvas>':''}
  <div class="pk-fw-scene" aria-hidden="true">
   <img class="pk-fw-scene-bg" alt="">
   ${min?'<canvas class="pk-day-light pk-day-field"></canvas>':''}
   <div class="pk-fw-scene-shadow"></div>
   <img class="pk-fw-creature" alt="">
  </div>
  <div class="pk-fw-logo">SPINDLKIN</div>
  <button type="button" class="pk-fw-view" data-fw-view></button>
  <div class="pk-fw-pause" hidden role="dialog" aria-label="Paused">
   <div class="pk-fw-pause-title">PAUSED</div>
   <div class="pk-fw-menu" role="group" aria-label="Menu">
    <div class="pk-fw-slot" data-fw-menu="journal"><span>JOURNAL</span></div>
    <div class="pk-fw-slot" data-fw-menu="buddy"><span>BUDDY</span></div>
    <div class="pk-fw-slot" data-fw-menu="stats"><span>STATS</span></div>
    <div class="pk-fw-slot pk-fw-save" data-fw-menu="save"><span>SAVE &amp; CLOSE</span></div>
   </div>
   <div class="pk-fw-pause-hint">PRESS ESC TO KEEP RIDING</div>
  </div>
  <div class="pk-fw-banner" role="status" aria-live="polite"></div>
${min?MIN_MARKUP:''}
  <div class="pk-fw-tamed" hidden role="dialog" aria-label="Tamed">
   <div class="pk-fw-tamed-title">TAMED!</div>
   <div class="pk-fw-tamed-name"></div>
   <div class="pk-fw-tamed-rarity"></div>
   <div class="pk-fw-tamed-status"></div>
   <div class="pk-fw-tamed-choice" hidden>
    <div class="pk-fw-tamed-question"></div>
    <div class="pk-fw-tamed-buttons">
     <button type="button" data-fw-tame-keep="true">+ KEEP AS BUDDY</button>
     <button type="button" data-fw-tame-keep="false">− STOW</button>
    </div>
    <div class="pk-fw-tamed-hint"></div>
   </div>
  </div>
  <div class="pk-fw-seam"></div>
  <div class="pk-fw-band pk-fw-explore-band" data-pk-fw-band="explore">
   <div class="pk-fw-tiles" data-fw-readouts>
${[0,1,2,3,4,5].map(i=>`    <button type="button" class="pk-fw-tile" data-fw-slot="${i}" aria-label="Change this readout"><div class="k"></div><div class="v">—</div><div class="pk-fw-tbar" aria-hidden="true"><i></i></div></button>`).join('\n')}
   </div>
   <div class="pk-fw-side">
    <div class="pk-fw-grade" role="status"><i></i><span class="pk-fw-grade-v" aria-label="Grade">—%</span><b class="pk-fw-grade-sep" aria-hidden="true"></b><span class="pk-fw-grade-asc">+0<em>FT</em></span></div>
    <canvas class="pk-fw-mini" width="560" height="210" aria-label="Full route map" role="img"></canvas>
   </div>
   <div class="pk-fw-picker" role="dialog" aria-label="Choose a readout" hidden>
    <div class="pk-fw-picker-k">SHOW HERE:</div>
    <div class="pk-fw-picker-row">${READOUT_KEYS.map(k=>`<button type="button" data-fw-pick="${k}">${READOUT_TITLES[k]}</button>`).join('')}</div>
    <button type="button" class="pk-fw-picker-x" aria-label="Close">✕</button>
   </div>
   <div class="pk-fw-lower">
    <div class="pk-fw-msgbar">
     <div class="pk-fw-bud" data-rarity="none"><div class="pk-fw-bud-line"><b class="pk-fw-bud-name">NO BUDDY YET</b><i class="pk-fw-bud-rarity"></i></div><small class="pk-fw-bud-xp-text"></small><div class="pk-fw-xp"><span></span></div></div>
     <div class="pk-fw-msg"><span class="pk-fw-msg-text"></span></div>
    </div>
   </div>
  </div>
  <div class="pk-fw-band pk-fw-encounter-band" data-pk-fw-band="encounter">
   <div class="pk-fw-ecard" data-fw-etile="creature" data-rarity=""><div class="k">WILD SPINDLKIN</div><div class="pk-fw-name"></div><div class="pk-fw-chips"><span class="pk-fw-chip-rarity"></span><span class="pk-fw-chip-temper"></span></div></div>
   <div class="pk-fw-ebar" data-fw-etile="taming"><div class="pk-fw-ebar-row"><b class="k">TAMING</b><div class="v">0<em>%</em></div></div><div class="pk-fw-meter"><span class="pk-fw-meter-tame"></span></div></div>
   <div class="pk-fw-ebar" data-fw-etile="patience"><div class="pk-fw-ebar-row"><b class="k">PATIENCE</b><div class="v">90<em>S</em></div></div><div class="pk-fw-meter"><span class="pk-fw-meter-patience"></span></div></div>
   <div class="pk-fw-gauge">
    <div class="pk-fw-gauge-labels"><em class="pk-fw-lab-low">BELOW</em><em class="pk-fw-lab-in">IN RANGE</em><em class="pk-fw-lab-high">ABOVE</em></div>
    <div class="pk-fw-track" role="meter" aria-label="Effort relative to taming target" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
     <i class="pk-fw-zone-low"></i><i class="pk-fw-zone-in"></i><i class="pk-fw-zone-high"></i>
     <div class="pk-fw-mark"></div>
    </div>
   </div>
  </div>
 </div>`;
 host.append(root);
 const q=<T extends Element>(s:string)=>root.querySelector<T>(s)!;
 const screen=q<HTMLElement>('[data-pk-fw-screen]');
 // Spokebound level ring (shared character level, XP ring, coins), top-left while exploring.
 const levelRing=(globalThis as unknown as {LevelRing?:{mount:(h:HTMLElement,o:object)=>unknown}}).LevelRing;
 if(!min)levelRing?.mount(screen,{
  theme:'spindlkin',left:24,top:24,
  shown:()=>!root.hidden&&root.dataset.scene==='explore'&&q<HTMLElement>('.pk-fw-pause').hidden&&q<HTMLElement>('.pk-fw-tamed').hidden
 });
 const roadCanvas=q<HTMLCanvasElement>('.pk-fw-road');
 const miniCanvas=q<HTMLCanvasElement>('.pk-fw-mini'),mg=miniCanvas.getContext('2d')!;
 const scene=q<HTMLElement>('.pk-fw-scene'),sceneBg=q<HTMLImageElement>('.pk-fw-scene-bg');
 const creature=q<HTMLImageElement>('.pk-fw-creature'),shadow=q<HTMLElement>('.pk-fw-scene-shadow');
 const banner=q<HTMLElement>('.pk-fw-banner'),tamed=q<HTMLElement>('.pk-fw-tamed');
 const road=new SpindlkinRoadRenderer(roadCanvas,q<HTMLCanvasElement>('.pk-fw-sprites'),360);
 void road.load();
 let roadDue=0;
 // ---- road view: from the side, or through the rider's own eyes (Dec 20) ----
 // Kept on this device under its own key, never in a save slot: it only
 // changes the picture. ?roadView=first|side previews either one.
 const fpvCanvas=q<HTMLCanvasElement>('.pk-fw-fpv'),spriteCanvas=q<HTMLCanvasElement>('.pk-fw-sprites'),viewButton=q<HTMLButtonElement>('[data-fw-view]');
 const reducedMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 let roadView:'side'|'first'='side',fpv:RoadFpv|null=null;
 function setRoadView(next:string|null,remember:boolean){
  roadView=next==='first'?'first':'side';
  const first=roadView==='first';
  // Built the first time it is needed, so side-view riders pay nothing for it.
  if(first&&!fpv){
   fpv=new FirstPersonRoad(fpvCanvas,(path:string)=>new URL('pedalkin/biomes/side/'+path,document.baseURI).pathname,{width:480,height:270,view:180} as never) as unknown as RoadFpv;
   fpv.setRider(RIDER_ART);
   // The bars rest on the bottom of the picture at every grade.
   (fpv as unknown as {barsDown:boolean}).barsDown=min;
   if(min)(fpv as unknown as {setLit(c:HTMLCanvasElement):void}).setLit(q<HTMLCanvasElement>('.pk-day-lit'));
  }
  fpvCanvas.hidden=!first;roadCanvas.hidden=spriteCanvas.hidden=first;
  if(min)q<HTMLCanvasElement>('.pk-day-lit').hidden=!first;
  root.dataset.roadView=roadView;
  viewButton.textContent=trail?(first?'CAMERA: 1ST':'CAMERA: 3RD'):first?'SIDE VIEW':'1ST PERSON';
  viewButton.setAttribute('aria-label',first?'Show the ride from the side':'Show the ride in first person');
  roadDue=0;
  if(remember)try{window.localStorage.setItem(ROAD_VIEW_KEY,roadView);}catch{}
 }
 viewButton.addEventListener('click',()=>{setRoadView(roadView==='first'?'side':'first',true);viewButton.blur();});
 // The original menu/Buddy hit targets keep their listeners; they now sit
 // exactly over the new menu labels and the Buddy block.
 for(const [key,el] of Object.entries(options.hitspots)){
  if(!el)continue;
  if(key==='buddyArt')q<HTMLElement>('.pk-fw-bud').append(el);
  else q<HTMLElement>('[data-fw-menu="'+key+'"]').append(el);
 }
 tamed.querySelectorAll<HTMLButtonElement>('[data-fw-tame-keep]').forEach(button=>button.addEventListener('click',()=>{
  window.dispatchEvent(new CustomEvent('spindlkin:tame-choice',{detail:{keep:button.dataset.fwTameKeep==='true'}}));
 }));

 // ---- explore band layout options (Dec 17; ?exploreBand=) ----
 const bandParam=new URLSearchParams(location.search).get('exploreBand');
 // Dec 20: the owner took out the prompt and the grade | ascent box, so the
 // route profile fills the whole lower row ("route", the default). The
 // profile shows the gradient itself. ?exploreBand=profile-prompts shows the Dec 17 band,
 // ?exploreBand=profile that band without its prompt, ?exploreBand=classic Nov 25.
 // Dec 24: the owner's "trail" band is the default: POWER and HR big with a
 // bar each, CADENCE | GEAR and TIME | DISTANCE stacked beside them, the route
 // profile (miles, grade) under them, the biome name in the title pill and
 // the camera switch top right. ?exploreBand=route keeps the Dec 20 band.
 const bandOption=bandParam==='classic'?null:bandParam==='profile'||bandParam==='profile-prompts'||bandParam==='route'?bandParam:'trail';
 const trail=bandOption==='trail';
 if(bandOption){
  root.dataset.exploreBand=bandOption;
  // Buddy (name, rarity, XP) heads the right column; the grade box moves into
  // the message row.
  const side=q<HTMLElement>('.pk-fw-side'),bar=q<HTMLElement>('.pk-fw-msgbar');
  side.prepend(q<HTMLElement>('.pk-fw-bud'));
  // Lower row: prompt, then grade | ascent, then the route strip (owner, Dec 17).
  q<HTMLElement>('.pk-fw-msg').after(q<HTMLElement>('.pk-fw-grade'));
  side.append(q<HTMLElement>('.pk-fw-menu'));
  const box=document.createElement('div');box.className='pk-fw-routebox';
  box.append(miniCanvas);q<HTMLElement>('.pk-fw-msgbar').append(box);
  if(typeof ResizeObserver==='function')new ResizeObserver(()=>sizeMini()).observe(box);
 }
 // ---- live coins (owner, Dec 27) ----
 // Coins are paid when the ride is saved (0.5 a second ridden, halved after
 // 2.5 hours in a day). While riding, the counter adds what this ride has
 // earned so far, worked out by the shared character's own rule in dry-run
 // mode (nothing is saved). Real rides only: test rides pay no coins. When
 // the ride is paid the stored total catches up, so it never counts twice.
 const coinRide={last:-1,total:0,powered:0,anyPower:false,base:null as number|null};
 function trackCoins(h:FullwidthHud){
  const e=finite(h.frame?.elapsedSeconds)?h.frame.elapsedSeconds:0;
  if(e<coinRide.last-1||coinRide.last<0){Object.assign(coinRide,{total:0,powered:0,anyPower:false,base:null});}
  const dt=coinRide.last<0?0:clamp(e-coinRide.last,0,5);coinRide.last=e;
  if(h.statusState!=='real'||h.frame?.running===false||!dt)return;
  const w=Number(h.frame.powerWatts)||0;
  coinRide.total+=dt;if(w>0){coinRide.powered+=dt;coinRide.anyPower=true;}
 }
 /** Coins to show: the stored wallet, or what it will be once this ride is paid. */
 function liveCoins(stored:number,RC:{awardRide?:(o:object)=>{coins?:number}}):number{
  if(coinRide.base===null)coinRide.base=stored;
  const ridden=Math.round(coinRide.anyPower?coinRide.powered:coinRide.total);
  if(!ridden||!RC.awardRide)return stored;
  let pending=0;try{pending=Number(RC.awardRide({game:'spindlkin',seconds:ridden,tss:0,dry:true}).coins)||0;}catch{}
  return Math.max(stored,coinRide.base+pending);
 }
 // ---- Dec 24 (owner approved "C3"): wooden pixel frames; TIME | RPM | GEAR share one
 // box at the left, POWER and HEART RATE sit at the centre of the screen, then Buddy and
 // a 2x2 menu. The menu's MENU opens the PAUSED box, which holds SAVE & CLOSE.
 if(trail){
  const band=q<HTMLElement>('.pk-fw-explore-band');
  if(min)root.dataset.hud='min';
  const frame=document.createElement('div');frame.className='pk-fw-statframe pk-fw-wood';frame.setAttribute('aria-hidden','true');
  band.prepend(frame);
  for(const el of [q<HTMLElement>('[data-fw-slot="0"]'),q<HTMLElement>('[data-fw-slot="1"]'),q<HTMLElement>('.pk-fw-bud'),q<HTMLElement>('.pk-fw-side .pk-fw-menu'),q<HTMLElement>('.pk-fw-msgbar'),q<HTMLElement>('.pk-fw-logo'),viewButton])if(!min)el.classList.add('pk-fw-wood');
  const menu=q<HTMLElement>('.pk-fw-side .pk-fw-menu'),save=q<HTMLElement>('[data-fw-menu="save"]');
  const more=document.createElement('button');more.type='button';more.className='pk-fw-slot pk-fw-more';more.dataset.fwMenu='menu';more.innerHTML='<span>MENU</span>';
  more.addEventListener('click',()=>setPause(pauseBy?null:'key'));
  menu.append(more);
  q<HTMLElement>('.pk-fw-pause-title').after(save);
  // Level and XP in a wooden box at the top left, the coins floating under it.
  const lv=document.createElement('div');lv.className='pk-fw-lvhud';lv.setAttribute('role','status');
  if(!min)lv.innerHTML='<div class="pk-fw-lvbox pk-fw-wood"><b class="pk-fw-lv">LV 1</b><span class="pk-fw-lvbar"><i></i></span></div>'+
   '<div class="pk-fw-coins"><i class="rb-coin" aria-hidden="true"></i><span class="pk-fw-coin-n">0</span></div>';
  if(!min)screen.append(lv);
  const paintLv=()=>{
   const RC=(globalThis as unknown as {RideCharacter?:{load():{xp?:number;coins?:number;coinsBank?:number};levelInfo(x:number):{rawLevel:number;level?:number;paragon?:number};levelCost(l:number):number;xpToReach(l:number):number;awardRide?:(o:object)=>{coins?:number}}}).RideCharacter;
   lv.hidden=!RC||root.hidden||root.dataset.scene!=='explore';
   if(!RC||lv.hidden)return;
   try{
    const c=RC.load(),xp=Number(c.xp)||0,info=RC.levelInfo(xp),L=info.rawLevel,need=RC.levelCost(L),into=Math.max(0,xp-RC.xpToReach(L));
    const label=info.paragon?'P'+info.paragon:'LV '+(info.level??L),coins=Math.floor(liveCoins((Number(c.coins)||0)+(Number(c.coinsBank)||0),RC)).toLocaleString('en-US');
    const b=lv.querySelector<HTMLElement>('.pk-fw-lv')!;if(b.textContent!==label)b.textContent=label;
    lv.querySelector<HTMLElement>('.pk-fw-lvbar>i')!.style.width=(clamp(into/need,0,1)*100)+'%';
    const n=lv.querySelector<HTMLElement>('.pk-fw-coin-n')!;if(n.textContent!==coins)n.textContent=coins;
    lv.setAttribute('aria-label',label+', '+Math.floor(into).toLocaleString('en-US')+' of '+need.toLocaleString('en-US')+' XP, '+coins+' coins');
   }catch{}
  };
  if(!min){paintLv();setInterval(paintLv,500);}
  // The minimal screen shows Pedalborn's level ring, with this ride's coins counting up in it.
  else levelRing?.mount(screen,{theme:'spindlkin',left:24,top:24,
   shown:()=>!root.hidden&&root.dataset.scene==='explore'&&q<HTMLElement>('.pk-fw-pause').hidden&&q<HTMLElement>('.pk-fw-tamed').hidden,
   coins:()=>{const RC=(globalThis as unknown as {RideCharacter:{load():{coins?:number;coinsBank?:number};awardRide?:(o:object)=>{coins?:number}}}).RideCharacter,c=RC.load();
    return liveCoins((Number(c.coins)||0)+(Number(c.coinsBank)||0),RC);}});
  // The cog opens the Game Controls panel (test ride, start, pause, save, cadence).
  const cog=document.createElement('button');cog.type='button';cog.className='pk-fw-cog'+(min?'':' pk-fw-wood');cog.setAttribute('aria-label','Settings');
  cog.innerHTML='<svg viewBox="0 0 13 13" aria-hidden="true" shape-rendering="crispEdges"><path fill="currentColor" d="M5 0h3v2h2v1h1v2h2v3h-2v2h-1v1H8v2H5v-2H3v-1H2V8H0V5h2V3h1V2h2zM5 5v3h3V5z"/></svg>';
  cog.addEventListener('click',()=>{const d=document.querySelector<HTMLDetailsElement>('.pk-game-toolbar details');if(d){d.open=!d.open;if(d.open)d.querySelector<HTMLElement>('summary')?.focus();}cog.blur();});
  screen.append(cog);
  if(min){
   // Menu, camera and settings: under the route, only when the mouse moves or the ride is stopped.
   q<HTMLElement>('.pk-min-buttons').append(menu,viewButton,cog);
   let awake=0;
   window.addEventListener('pointermove',()=>{if(root.hidden)return;root.dataset.awake='true';clearTimeout(awake);awake=window.setTimeout(()=>{delete root.dataset.awake;},3000);});
  }
 }
 // The map draws in design units (1 u = 1 canvas px), so a wide strip gets a
 // canvas of its own shape instead of a stretched 560x210 one.
 function sizeMini(){
  if(!bandOption)return;
  const per=screen.clientWidth/U;if(!(per>0))return;
  const w=Math.round(miniCanvas.clientWidth/per),h=Math.round(miniCanvas.clientHeight/per);
  if(w>0&&h>0&&(miniCanvas.width!==w||miniCanvas.height!==h)){miniCanvas.width=w;miniCanvas.height=h;miniDue=0;}
 }
 // ---- state ----
 let hud:FullwidthHud|null=null;
 let snapshot:OverlayEncounterState|null=null;
 let encounterFrame:FullwidthFrame|null=null;
 let current:'explore'|'encounter'='explore';
 let speciesShown:SpokemonSpecies|undefined;
 const TEST_RIDE=new URLSearchParams(location.search).get('testRide')==='1';
 let shownRider=0,lastT=performance.now(),raf=0,vex=5;
 // Frame caps keep the main thread light on small machines: road 30 fps,
 // profile 15 fps, mini-map 4 fps (the rider moves a few pixels a second).
 let miniDue=0,roadDt=0,miniDt=0;
 let typedMessage='',typed=0;
 // Buddy riding along: level colours, mirrored per creatures/follow-flip.json.
 const buddySprite=createBuddySprite();
 // Day and night, and the pixel transitions (owner, Dec 31).
 const day=min?createSpindlkinDay(root,{side:q<HTMLCanvasElement>('.pk-day-road'),field:q<HTMLCanvasElement>('.pk-day-field')}):null;
 const change=min?createPixelTransitions(q<HTMLCanvasElement>('.pk-change')):null;
 if(TEST_RIDE)window.addEventListener('spindlkin:test-look',event=>{
  const d=(event as CustomEvent<{day?:string;transition?:string}>).detail||{};
  if(typeof d.day==='string'){day?.hold(d.day);roadDue=0;}
  if(typeof d.transition==='string')change?.hold((d.transition||null) as TransitionStyle|null);
 });
 let sceneArt:SceneArt|null=null,zoomAnim:CancelStep=()=>{},transitioning=false;
 let bannerTimer=0,hintTimer=0,wasStartled=false;

 let frameTintSet=false,frameTint='';
 function setFrameTint(color:string){
  frameTintSet=true;
  if(color===frameTint)return;
  frameTint=color;
  screen.style.setProperty('--pk-fw-biome',color);
  root.style.backgroundColor=color;
  root.dataset.frameTint=color;
 }
 const routeOf=(f:FullwidthFrame):RouteShape=>({samples:f.samples,totalMeters:f.totalMeters,biomeTimeline:f.biomeTimeline,biomeId:f.biomeId});
 const visible=()=>active()&&!root.hidden;

 setRoadView(new URLSearchParams(location.search).get('roadView')||(()=>{try{return window.localStorage.getItem(ROAD_VIEW_KEY);}catch{return null;}})(),false);

 // ---- explore: readouts (swappable, saved ride to ride; Nov 25) ----
 let readouts:ReadoutKey[]=(()=>{try{return loadReadouts(window.localStorage);}catch{return loadReadouts(null);}})();
 let pickerSlot=-1;
 const picker=q<HTMLElement>('.pk-fw-picker');
 const slotTiles=Array.from(root.querySelectorAll('[data-fw-slot]')) as HTMLElement[];
 const closePicker=()=>{pickerSlot=-1;picker.hidden=true;slotTiles.forEach(t=>t.classList.remove('picking'));};
 slotTiles.forEach((tile,slot)=>tile.addEventListener('click',()=>{
  if(pickerSlot===slot){closePicker();return;}
  pickerSlot=slot;picker.hidden=false;
  slotTiles.forEach((t,i)=>t.classList.toggle('picking',i===slot));
  picker.querySelectorAll<HTMLElement>('[data-fw-pick]').forEach(b=>b.classList.toggle('on',b.dataset.fwPick===tile.dataset.fwTile));
 }));
 picker.querySelectorAll<HTMLButtonElement>('[data-fw-pick]').forEach(button=>button.addEventListener('click',()=>{
  if(pickerSlot<0)return;
  readouts=assignReadout(readouts,pickerSlot,button.dataset.fwPick as ReadoutKey);
  try{saveReadouts(window.localStorage,readouts);}catch{}
  closePicker();
  if(hud)paintExploreReadouts(hud);
 }));
 q<HTMLElement>('.pk-fw-picker-x').addEventListener('click',closePicker);
 root.dataset.readouts=readouts.join(',');
 function readoutValue(key:ReadoutKey,h:FullwidthHud):{value:string;unit:string}{
  const f=h.frame;
  switch(key){
   case 'time':return {value:fmtClock(f.elapsedSeconds||0),unit:''};
   case 'distance':return {value:((f.distanceMeters||0)/METERS_PER_MILE).toFixed(2),unit:'MI'};
   case 'ascent':return {value:Math.round(ascentTo(routeOf(f),f.distanceMeters||0)*3.28084).toLocaleString('en-US'),unit:'FT'};
   case 'gear':return {value:h.virtualShifting&&finite(h.gear)&&h.gear>=1&&h.gear<=24?String(Math.round(h.gear)).padStart(2,'0')+' / 24':'—',unit:''};
   case 'heart':return {value:finite(f.heartRateBpm)?String(Math.round(f.heartRateBpm)):'—',unit:'BPM'};
   case 'power':return {value:finite(f.powerWatts)?String(Math.round(f.powerWatts)):'—',unit:'W'};
   case 'cadence':return {value:finite(f.cadenceRpm)?String(Math.round(f.cadenceRpm)):'—',unit:'RPM'};
   case 'speed':return {value:finite(f.speedMph)?f.speedMph.toFixed(1):'—',unit:'MPH'};
  }
 }
 // A value that would run past its tile (a two-digit gear, a long ride's
 // clock) shrinks to fit instead of spilling (Dec 17).
 // Measured against the tile's content box: in a grid or flex tile the value's
 // own box grows with its text, so comparing it with itself never fires (Dec 27).
 function fitValue(v:HTMLElement){
  v.style.fontSize='';
  const tile=v.parentElement;if(!tile)return;
  const cs=getComputedStyle(tile),room=tile.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
  const range=document.createRange();range.selectNodeContents(v);const need=range.getBoundingClientRect().width;
  if(room>0&&need>room)v.style.fontSize=(parseFloat(getComputedStyle(v).fontSize)*room/need*.97)+'px';
 }
 function paintExploreReadouts(h:FullwidthHud){
  const play:ReadoutKey|null=h.metric==='power'?'power':h.metric==='heart-rate'?'heart':h.metric==='cadence'?'cadence':h.metric==='speed'?'speed':null;
  const shown=displayedReadouts(readouts,play);
  root.dataset.readouts=shown.join(',');
  slotTiles.forEach((tile,i)=>{
   const key=shown[i];
   tile.dataset.fwTile=key;
   const k=tile.querySelector<HTMLElement>('.k')!;
   const title=trail&&key==='cadence'?'RPM':trail&&key==='heart'?'HEART RATE':READOUT_TITLES[key];
   if(k.textContent!==title)k.textContent=title;
   const {value,unit}=readoutValue(key,h);
   const v=tile.querySelector<HTMLElement>('.v')!,html=unit?value+'<em>'+unit+'</em>':value;
   if(v.innerHTML!==html){v.innerHTML=html;fitValue(v);}
   tile.classList.toggle('on',key===play);
   // Trail band: POWER and HR carry a bar (power against 150% of FTP, so FTP
   // sits two thirds along; heart rate against 200 BPM).
   const bar=trail&&i<2&&(key==='power'||key==='heart')?key:'';
   tile.dataset.bar=bar;
   if(bar){
    const f=h.frame,ftp=sharedFtp()||200;
    const pct=bar==='power'?(finite(f.powerWatts)?f.powerWatts/(ftp*1.5):0):(finite(f.heartRateBpm)?f.heartRateBpm/200:0);
    tile.querySelector<HTMLElement>('.pk-fw-tbar>i')!.style.width=(clamp(pct,0,1)*100)+'%';
   }
   tile.dataset.metric=key===play?key:'';
  });
  // Buddy block: name, rarity (border colour follows rarity), friendship XP.
  const bud=q<HTMLElement>('.pk-fw-bud');
  const b=h.buddy;
  q<HTMLElement>('.pk-fw-bud-name').textContent=b?b.name.toUpperCase():'NO BUDDY YET';
  const rarity=b?.rarity?b.rarity.toUpperCase():'';
  q<HTMLElement>('.pk-fw-bud-rarity').textContent=rarity;
  bud.dataset.rarity=b?.rarity||'none';
  q<HTMLElement>('.pk-fw-bud-xp-text').textContent=b?h.friendship:'TAME A SPINDLKIN TO RIDE TOGETHER';
  q<HTMLElement>('.pk-fw-xp>span').style.width=(b?clamp(h.xpRatio,0,1)*100:0)+'%';
  // Message: the game's line, shortened to one or two big words that read
  // from 6 feet away; the idle line counts down to the next encounter.
  const want=shortPrompt(h.message||DEFAULT_GAME_MESSAGE,h.encounterInSeconds);
  if(want!==typedMessage){typedMessage=want;typed=0;}
  q<HTMLElement>('.pk-fw-msg').dataset.alert=String(isAlertPrompt(want));
 }
 const setText=(sel:string,text:string)=>{const el=q<HTMLElement>(sel);if(el.textContent!==text)el.textContent=text;};
 const setUnit=(sel:string,value:string,unit:string)=>{const el=q<HTMLElement>(sel),html=value+'<em>'+unit+'</em>';if(el.innerHTML!==html)el.innerHTML=html;};
 const minHeart=(bpm:unknown)=>setText('.pk-min-hr>b',finite(bpm)&&bpm>0?String(Math.round(bpm)):'—');
 function paintMinExplore(h:FullwidthHud){
  const f=h.frame,b=h.buddy;
  minHeart(f.heartRateBpm);
  setText('.pk-min-time',fmtClock(f.elapsedSeconds||0).replace(/^0:/,''));
  setUnit('.pk-min-distance',((f.distanceMeters||0)/METERS_PER_MILE).toFixed(1),'mi');
  setUnit('.pk-min-ascent',readoutValue('ascent',h).value,'ft');
  const g=finite(f.gradePercent)?(f.gradePercent>=0?'+':'')+(Math.abs(f.gradePercent)<.05?0:f.gradePercent).toFixed(1)+'%':'—';
  setText('.pk-min-more',[BIOME_LABEL[h.biome],g,readoutValue('cadence',h).value+' rpm',h.virtualShifting?'gear '+readoutValue('gear',h).value:''].filter(Boolean).join(' · '));
  // The buddy: name, level and friendship, in its rarity colour.
  const bud=q<HTMLElement>('.pk-min-buddy');
  bud.dataset.rarity=b?.rarity||'none';
  setText('.pk-min-buddy b',b?b.name:'No buddy yet');
  setText('.pk-min-buddy span',!b?'':'Lv '+b.level);
  const pct=b?clamp(h.xpRatio,0,1)*100:0,bar=q<HTMLElement>('.pk-min-buddy .pk-min-bar');
  bar.hidden=!b;bar.setAttribute('aria-label','Friendship '+Math.round(pct)+' percent');
  bar.querySelector<HTMLElement>('i')!.style.width=pct+'%';
 }
 function typeMessage(dt:number){
  const text=q<HTMLElement>('.pk-fw-msg-text');
  typed=Math.min(typedMessage.length,typed+Math.max(1,Math.round(dt*45)));
  const next=typedMessage.slice(0,typed);
  if(text.textContent!==next){
   text.textContent=next;
   // Shrink long lines to fit the box instead of clipping them.
   text.style.fontSize='';
   const box=text.parentElement!;
   const room=box.clientWidth-parseFloat(getComputedStyle(box).paddingLeft)*2;
   if(room>0&&text.scrollWidth>room)text.style.fontSize=(parseFloat(getComputedStyle(text).fontSize)*room/text.scrollWidth*.98)+'px';
  }
 }

 // ---- full-route map (bottom right under the grade box, both scenes) ----
 // The whole route, until a categorized climb is ahead (1.5 mi) or underway:
 // then it zooms into that climb and says how far and how steep. A yellow
 // line marks where you are (Nov 25).
 // Readable from 6 feet (owner chose option B, Nov 25): a title bar across
 // the top in big dark type (tinted on a categorized climb) over the graph.
 let climbs:Climb[]=[],climbKey='';
 let mapWin:{start:number;end:number}|null=null;
 // The game font has no infinity sign, so it is drawn as pixels (7 x 4 cells,
 // the font's own stroke width) between the words, centred on x.
 const INFINITY='\u221e';
 const INF_ROWS=['.##.##.','#..#..#','#..#..#','.##.##.'];
 function fillTextWithInfinity(text:string,cx:number,y:number,px:number){
  const [a,b]=text.split(INFINITY),cell=Math.max(2,Math.round(px/8)),iw=7*cell,gap=Math.round(px*.2);
  const wa=mg.measureText(a).width,wb=mg.measureText(b).width,total=wa+gap+iw+gap+wb;
  const left=cx-total/2,align=mg.textAlign;mg.textAlign='left';
  mg.fillText(a,left,y);mg.fillText(b,left+wa+gap+iw+gap,y);
  const top=Math.round(y+px*.62-4*cell);
  INF_ROWS.forEach((row,r)=>[...row].forEach((c,i)=>{if(c==='#')mg.fillRect(Math.round(left+wa+gap)+i*cell,top+r*cell,cell,cell);}));
  mg.textAlign=align;
 }
 /** The stretch of road the map shows: the route, ten miles of an endless one, or a categorized
  * climb coming up or underway, eased so a zoom reads as a camera move. Shared by both maps. */
 function mapWindow(f:FullwidthFrame,route:RouteShape,dt:number){
  const L=Math.max(1000,(f.totalMeters||0)-(f.endless?0:200));
  const key=f.samples.length+'|'+f.totalMeters+'|'+f.samples[0]+'|'+f.samples[f.samples.length-1];
  if(key!==climbKey){climbs=findClimbs(route);climbKey=key;mapWin=null;}
  const rider=clamp(shownRider,0,L);
  const focus=categorizedClimbInFocus(climbs,rider);
  // Endless (owner, Dec 27): ten miles at a time, sliding with the rider (2 mi
  // behind, 8 ahead) as the route keeps generating, not the whole 100+ miles.
  const ENDLESS_WINDOW=10*METERS_PER_MILE;
  const base=f.endless?(()=>{const st=Math.max(0,Math.min(L-ENDLESS_WINDOW,rider-2*METERS_PER_MILE));return {start:st,end:Math.min(L,st+ENDLESS_WINDOW)};})():{start:0,end:L};
  const target=focus?climbMapWindow(focus.climb,rider,L):base;
  // Ease the window so the zoom reads as a camera move, not a cut.
  const k=mapWin?1-Math.exp(-dt*3):1;
  mapWin=mapWin?{start:mapWin.start+(target.start-mapWin.start)*k,end:mapWin.end+(target.end-mapWin.end)*k}:{...target};
  // The road's vertical exaggeration eases up a little on a climb.
  vex+=((focus?.onClimb?6:5)-vex)*Math.min(1,dt*1.5);
  return {L,rider,focus,base,a0:mapWin.start,a1:Math.max(mapWin.start+100,mapWin.end)};
 }
 /** Minimal screen: the hills by grade, the rider's line, and a climb's name and distance. */
 function drawMinRoute(f:FullwidthFrame,dt:number){
  const c=q<HTMLCanvasElement>('.pk-min-route'),g=c.getContext('2d')!,w=c.width,h=c.height;
  g.clearRect(0,0,w,h);
  if(!Array.isArray(f.samples)||f.samples.length<2||!finite(f.totalMeters)||f.totalMeters<=0)return;
  const route=routeOf(f),{rider,focus,base,a0,a1}=mapWindow(f,route,dt);
  const x0=20,iw=w-40,floor=h-18,top=focus?44:24,M=(i:number)=>a0+(a1-a0)*(i+.5)/iw;
  const pts:number[]=[];for(let i=0;i<iw;i++)pts.push(elevationAt(route,M(i)));
  const lo=Math.min(...pts),span=Math.max((a1-a0)<(base.end-base.start)*.95?20:30,Math.max(...pts)-lo);
  const Y=(v:number)=>floor-8-Math.round((v-lo)/span*(floor-8-top));
  let last=Y(pts[0]);
  for(let i=0;i<iw;i++){
   const m=M(i),y=Y(pts[i]),grade=(elevationAt(route,m+15)-elevationAt(route,m-15))/30*100;
   g.fillStyle=ROUTE_GRADE_PALETTES[biomeAt(route,m)][gradeBucket(grade)];g.fillRect(x0+i,y,1,floor-y);
   g.fillStyle=CREAM;g.fillRect(x0+i,Math.min(y,last)-1,1,Math.abs(y-last)+3);last=y;
  }
  const x=x0+Math.round(clamp((rider-a0)/(a1-a0),0,1)*(iw-1));
  g.fillStyle='#f6d58c';g.fillRect(x-2,8,4,h-16);
  if(focus){
   g.font='32px "Jersey 10", "Pedalkin Minecraft", monospace';g.textBaseline='top';g.textAlign='right';g.fillStyle='#fff';
   const miles=(focus.onClimb?focus.climb.endMeters-rider:focus.climb.startMeters-rider)/METERS_PER_MILE;
   g.fillText(climbCategoryLabel(focus.category).replace('CAT','Cat').replace('CLIMB','climb')+(focus.onClimb?', ':' in ')+Math.max(0,miles).toFixed(1)+' mi'+(focus.onClimb?' to top':''),w-20,8);
  }
  c.dataset.zoom=focus?(focus.onClimb?'on-climb':'climb'):'route';c.dataset.window=Math.round(a0)+','+Math.round(a1);c.dataset.riderX=String(x);
 }
 function drawMini(f:FullwidthFrame,dt:number){
  const iw=miniCanvas.width,ih=miniCanvas.height;
  // Wide strip (middle box): the title reads down a panel at the left and
  // the graph runs the rest of the width. Otherwise a title bar over it.
  const wide=bandOption!==null;
  // The panel is as wide as its longest line (at most 300), so a shorter
  // middle box (prompt beside it) still leaves most of the width to the graph.
  let panel=0;
  if(wide){mg.font=FONT(30);const longest=Math.max(mg.measureText('0.0 / 00.0 MI').width,mg.measureText(miniCanvas.dataset.title||'').width);
   mg.font=FONT(36);panel=Math.min(300,Math.ceil(Math.max(longest,mg.measureText('ROUTE').width)+32));}
  // Both views: the gradient at the top left of the profile, in a column of its
  // own so neither the route line nor the rider marker can run through it.
  const gradeText=bandOption==='route'||trail?(finite(f.gradePercent)?((f.gradePercent>=0?'+':'')+(Math.abs(f.gradePercent)<.05?0:f.gradePercent).toFixed(1)+'%'):'—%'):'';
  let gradeW=0;
  if(gradeText){mg.font=FONT(54);gradeW=Math.ceil(mg.measureText('+00.0%').width)+16;}
  const x0=panel+gradeW+16,y0=wide?16:70,w=iw-x0-16,h=ih-y0-(wide?26:22);
  const ok=Array.isArray(f.samples)&&f.samples.length>1&&finite(f.totalMeters)&&f.totalMeters>0;
  mg.clearRect(0,0,iw,ih);
  // Trail band: a parchment map inside the wooden frame (owner, Dec 24).
  mg.fillStyle=trail?'#e9d9b0':'rgba(16,47,54,.9)';mg.fillRect(0,0,iw,ih);
  if(!trail){mg.fillStyle=CREAM;mg.fillRect(0,0,iw,5);mg.fillRect(0,ih-5,iw,5);mg.fillRect(0,0,5,ih);mg.fillRect(iw-5,0,5,ih);}
  mg.textBaseline='top';
  if(!ok){if(wide)mg.fillRect(0,0,panel,ih);else mg.fillRect(0,0,iw,58);mg.fillStyle=INK;mg.font=FONT(36);mg.fillText('ROUTE',16,wide?14:12);miniCanvas.dataset.zoom='route';return;}
  // Centred in its own column, across and down (owner, Dec 27).
  // Centred on the glyphs' own ink, since the pixel font sits high in its box.
  if(gradeText){mg.fillStyle=trail?'#7a4a12':CREAM;mg.font=FONT(54);mg.textAlign='center';mg.textBaseline='alphabetic';
   const m=mg.measureText(gradeText);
   mg.fillText(gradeText,panel+(gradeW+16)/2,Math.round(ih/2+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2));mg.textAlign='left';mg.textBaseline='top';}
  miniCanvas.dataset.grade=gradeText;
  miniCanvas.dataset.gradeColumn=gradeText?panel+','+(panel+gradeW+16):'';
  const route=routeOf(f),{L,rider,focus,base,a0,a1}=mapWindow(f,route,dt);
  const zoomed=(a1-a0)<(base.end-base.start)*.95;
  miniCanvas.dataset.window=Math.round(a0)+','+Math.round(a1);
  const M=(i:number)=>a0+(a1-a0)*(i+.5)/w;
  let lo=1e9,hi=-1e9;const pts:number[]=[];
  for(let i=0;i<w;i++){const v=elevationAt(route,M(i));pts.push(v);lo=Math.min(lo,v);hi=Math.max(hi,v);}
  const span=Math.max(zoomed?20:30,hi-lo);
  const FY=(v:number)=>y0+h-Math.round((v-lo)/span*h),FX=(m:number)=>x0+Math.round(clamp((m-a0)/(a1-a0),0,1)*(w-1));
  // Climb fill, coloured by grade, under the line. In the trail band (owner,
  // Dec 24) the whole profile is filled by grade, not only the climb in focus.
  if(focus||trail){
   const c=focus?.climb;
   for(let i=0;i<w;i++){const m=M(i);if(!trail&&c&&(m<c.startMeters||m>c.endMeters))continue;
    const g=(elevationAt(route,m+15)-elevationAt(route,m-15))/30*100;
    mg.fillStyle=ROAD_GRADE_PALETTES[biomeAt(route,m)][gradeBucket(g)];
    const y=FY(pts[i]);mg.fillRect(x0+i,y,1,y0+h-y+2);}
  }
  for(let i=0;i<w;i++){mg.fillStyle=BIOME_STRIP[biomeAt(route,M(i))];mg.fillRect(x0+i,ih-19,1,5);}
  mg.fillStyle=trail?'#7a4a12':'#ffffff';let yp:number|null=null;
  for(let i=0;i<w;i++){const y=FY(pts[i]);mg.fillRect(x0+i,y-1,1,3);
   if(yp!==null&&Math.abs(y-yp)>1)mg.fillRect(x0+i,Math.min(y,yp),1,Math.abs(y-yp));yp=y;}
  // Where you are: a yellow line through the whole graph, then the marker.
  const fx=FX(rider),fy=FY(elevationAt(route,rider));
  // Trail band: the line that follows the rider is black (owner, Dec 27).
  if(trail){mg.fillStyle='#000000';mg.fillRect(fx-1,y0-6,2,h+12);mg.fillRect(fx-5,fy-5,11,11);mg.fillStyle='#f7ecd2';mg.fillRect(fx-2,fy-2,5,5);}
  else{mg.fillStyle='#ffd21f';mg.fillRect(fx-2,y0-6,5,h+12);
  mg.fillStyle=INK;mg.fillRect(fx-6,fy-6,13,13);mg.fillStyle='#ffd21f';mg.fillRect(fx-3,fy-3,7,7);}
  // Title bar.
  const c=focus?.climb;
  const hot=focus&&(focus.category==='HC'||focus.category==='1');
  const right=c?(focus!.onClimb?Math.max(.1,(c.endMeters-rider)/METERS_PER_MILE).toFixed(1)+' MI TO TOP':'IN '+Math.max(0,(c.startMeters-rider)/METERS_PER_MILE).toFixed(1)+' MI'):
   (rider/METERS_PER_MILE).toFixed(1)+' / '+(f.endless?INFINITY:(L/METERS_PER_MILE).toFixed(1))+' MI';
  miniCanvas.dataset.distance=right;
  mg.fillStyle=focus?(hot?'#f2a08f':'#f6d58c'):trail?'#f7ecd2':CREAM;
  const title=focus?climbCategoryLabel(focus.category).replace(' CLIMB',''):'ROUTE';
  if(wide){
   mg.fillRect(0,0,panel,ih);
   mg.fillStyle=trail?'#3a2416':INK;mg.font=FONT(36);
   if(trail){mg.textAlign='center';mg.fillText(title,panel/2,14);mg.font=FONT(30);
    if(right.includes(INFINITY))fillTextWithInfinity(right,panel/2,ih-14-30,30);else mg.fillText(right,panel/2,ih-14-30,panel-28);mg.textAlign='left';}
   else{mg.fillText(title,16,14);mg.font=FONT(30);mg.fillText(right,16,ih-14-30,panel-28);}
  }else{
   mg.fillRect(0,0,iw,58);
   mg.fillStyle=INK;mg.font=FONT(36);mg.fillText(title,16,12);
   mg.font=FONT(30);mg.fillText(right,iw-16-mg.measureText(right).width,16);
  }
  miniCanvas.dataset.title=right;
  miniCanvas.dataset.zoom=focus?(focus.onClimb?'on-climb':'climb'):'route';
  miniCanvas.dataset.category=focus?focus.category:'';
  miniCanvas.dataset.windowStart=a0.toFixed(1);miniCanvas.dataset.windowEnd=a1.toFixed(1);
  miniCanvas.dataset.riderX=String(fx);
 }
 // ---- encounter: zoom into the biome painting ----
 const sceneBiome=():BiomeId=>{
  const s=snapshot?.biomeId;if(isBiomeId(s))return s;
  const shown=host.dataset.pkLastShownBiome;if(isBiomeId(shown))return shown;
  return hud?.biome||'forest';
 };
 const roomLights=()=>(globalThis as unknown as {RideLights?:{place(game:string,biome:string):void;gauge(game:string,zone:string):void;moment(game:string,what:string):void}}).RideLights;
 type Framing={l:number;t:number;w:number;h:number};
 // The painting's window: the whole screen on the minimal screen, else above the readout band.
 const sceneH=min?1080:720,cover=min?1100:720;
 const exploreFraming=(a:SceneArt):Framing=>{const sc=Math.max(U/a.width,cover/a.height);return {w:a.width*sc,h:a.height*sc,l:(U-a.width*sc)/2,t:(sceneH-a.height*sc)/2};};
 const framingFor=(a:SceneArt)=>{const fr=encounterFraming(U,720,a,64);return {l:fr.imgLeft,t:fr.imgTop,w:fr.imgWidth,h:fr.imgHeight,f:fr};};
 const placeBg=(p:Framing)=>{sceneBg.style.left=u(p.l);sceneBg.style.top=u(p.t);sceneBg.style.width=u(p.w);sceneBg.style.height=u(p.h);};
 const ease=(t:number)=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
 function tween(a:Framing,b:Framing,ms:number,done:()=>void){
  zoomAnim();
  const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if(reduce||ms<=0){placeBg(b);done();return;}
  const t0=performance.now();
  const step=()=>{const k=Math.min(1,(performance.now()-t0)/ms),e=ease(k);
   placeBg({l:a.l+(b.l-a.l)*e,t:a.t+(b.t-a.t)*e,w:a.w+(b.w-a.w)*e,h:a.h+(b.h-a.h)*e});
   if(k<1)zoomAnim=nextStep(step);else done();};
  step();
 }
 function showBanner(text:string,ms:number){
  banner.textContent=text;banner.dataset.show='true';
  clearTimeout(bannerTimer);bannerTimer=window.setTimeout(()=>{banner.dataset.show='false';},ms);
 }
 // What the rider sees, drawn small for a transition: the road, or the battlefield, in its light.
 type Pen=CanvasRenderingContext2D;
 const lit=(g:Pen,c:HTMLCanvasElement)=>{g.filter='none';if(!day||day.isDay())return;g.globalCompositeOperation='multiply';g.drawImage(c,0,0,480,270);g.globalCompositeOperation='source-over';};
 const drawExplore=(g:Pen)=>{
  if(day&&!day.isDay())g.filter=day.grade();
  if(roadView==='first')g.drawImage(fpvCanvas,0,0,480,270);
  else{g.setTransform(.375,0,0,.375,-71.25,-51);g.drawImage(roadCanvas,0,0,1920,1080);g.drawImage(spriteCanvas,0,0,1920,720);g.setTransform(1,0,0,1,0,0);}
  lit(g,q<HTMLCanvasElement>('.pk-day-road'));
  if(roadView==='first'&&day&&!day.isDay())g.drawImage(q<HTMLCanvasElement>('.pk-day-lit'),0,0,480,270);
 };
 const drawField=(a:SceneArt)=>(g:Pen)=>{
  const p=framingFor(a);if(day&&!day.isDay())g.filter=day.grade();
  g.drawImage(sceneBg,p.l/4,p.t/4+2,p.w/4,p.h/4);lit(g,q<HTMLCanvasElement>('.pk-day-field'));
 };
 function enterEncounter(){
  const biome=sceneBiome();
  if(root.dataset.scene!=='encounter')roomLights()?.moment('spindlkin','encounter');
  root.dataset.scene='encounter';
  creature.classList.remove('pk-fw-pop');creature.style.opacity='0';shadow.style.opacity='0';
  tamed.hidden=true;transitioning=true;root.dataset.transition='in';
  window.setTimeout(()=>{if(current==='encounter'){root.dataset.encounterHud='true';paintEncounter();}},300);
  void (min?loadFieldArt:loadSceneArt)(biome).then(found=>{
   if(current!=='encounter')return;
   sceneArt=found;
   if(!sceneArt){finishEnter(null);return;}
   sceneBg.src=sceneArt.url;
   if(change){
    const a=sceneArt;placeBg(framingFor(a));
    void Promise.race([sceneBg.decode().catch(()=>{}),new Promise(r=>setTimeout(r,1500))]).then(()=>{
     if(current!=='encounter')return;
     day?.field();
     root.dataset.transitionStyle=change.run(drawExplore,drawField(a),{done:()=>{if(current!=='encounter')return;scene.dataset.show='true';finishEnter(a);}});
    });
    return;
   }
   const start=sceneArt.kind==='scene'?exploreFraming(sceneArt):framingFor(sceneArt);
   placeBg(start);
   scene.dataset.show='true';
   window.setTimeout(()=>{if(current!=='encounter')return;tween(start,framingFor(sceneArt!),1100,()=>finishEnter(sceneArt));},280);
  });
 }
 function finishEnter(a:SceneArt|null){
  transitioning=false;root.dataset.transition='';
  root.dataset.encounterHud='true';
  if(a){
   const {f}=framingFor(a);
   // Minimal screen (owner, Dec 31): lower, so it is centred between its bars and the gauge.
   const size=f.spriteSize,cx=U/2,feet=720-f.feetFromBottom+(min?MIN_DROP:0);
   creature.style.left=u(cx-size/2);creature.style.top=u(feet-size);creature.style.width=u(size);creature.style.height=u(size);
   shadow.style.left=u(cx-size*.3);shadow.style.top=u(feet-size*.04);shadow.style.width=u(size*.6);shadow.style.height=u(size*.08);
   shadow.style.opacity=min?'0':'1';
   creatureBox={top:feet-size,size};placeMinBars();
  }
  void creature.offsetWidth;creature.style.opacity='';creature.classList.add('pk-fw-pop');
  const name=(snapshot?.name||speciesShown?.name||'Spindlkin').toUpperCase();
  // Then how to win it over.
  clearTimeout(hintTimer);
  if(min&&snapshot?.hint&&!snapshot.outcome)hintTimer=window.setTimeout(()=>{if(current==='encounter'&&snapshot?.hint&&!snapshot.outcome)showBanner(snapshot.hint,5000);},2800);
  showBanner(min?'A wild '+(snapshot?.name||speciesShown?.name||'Spindlkin')+' appears!':'A WILD '+name+' APPEARS!',2600);
  paintEncounter();
 }
 function leaveEncounter(){
  roomLights()?.gauge('spindlkin','');
  root.dataset.encounterHud='false';tamed.hidden=true;
  creature.classList.remove('pk-fw-pop');creature.style.opacity='0';shadow.style.opacity='0';
  banner.dataset.show='false';
  const a=sceneArt;
  root.dataset.scene='explore';
  if(change&&a){
   transitioning=true;root.dataset.transition='out';roadDue=0;
   change.run(drawField(a),drawExplore,{back:true,live:true,done:()=>{transitioning=false;root.dataset.transition='';}});
   scene.dataset.show='false';return;
  }
  if(!a||a.kind!=='scene'){scene.dataset.show='false';return;}
  transitioning=true;root.dataset.transition='out';
  window.setTimeout(()=>{
   tween(framingFor(a),exploreFraming(a),900,()=>{
    transitioning=false;root.dataset.transition='';
    if(current==='explore')scene.dataset.show='false';
   });
  },250);
 }
 // The name and rarity sit just above the creature's highest drawn row, whatever its height.
 let creatureBox:{top:number;size:number}|null=null;
 function placeMinBars(){
  if(!min||!creatureBox)return;
  let empty=0;
  try{
   const c=document.createElement('canvas'),n=creature.naturalHeight;c.width=creature.naturalWidth;c.height=n;
   const g=c.getContext('2d',{willReadFrequently:true})!;g.drawImage(creature,0,0);
   const a=g.getImageData(0,0,c.width,n).data;let first=a.findIndex((v,i)=>i%4===3&&v>127);
   if(first>=0){first=Math.floor(first/4/c.width);empty=first/n;}
  }catch{/* not drawn yet: the bars sit over the whole sprite */}
  q<HTMLElement>('.pk-min-creature').style.bottom=u(1080-(creatureBox.top+empty*creatureBox.size)+MIN_BAR_GAP);
 }
 creature.addEventListener('load',placeMinBars);
 let lastOutcome:string|null=null;
 function paintEncounter(){
  if(current!=='encounter')return;
  const s=snapshot,f=encounterFrame;
  const who=s?.name||speciesShown?.name||'Spindlkin';
  const art=s?.artSrc||speciesShown?.artSrc||'';
  const src=art?imagePath(art):'';
  const rarity=s?.rarity||null;
  // The art as drawn: its rarity shows in the word under its name and in the taming bar (owner, Dec 31).
  const want=src;
  if(src&&creature.dataset.src!==want){
   creature.dataset.src=want;creature.alt=who+' original Spindlkin art';   creature.src=src;
  }
  q<HTMLElement>('.pk-fw-name').textContent=who.toUpperCase();
  const rChip=q<HTMLElement>('.pk-fw-chip-rarity');rChip.textContent=rarity?rarity.toUpperCase():'';rChip.dataset.rarity=rarity||'';rChip.hidden=!rarity;
  q<HTMLElement>('.pk-fw-ecard').dataset.rarity=rarity||'';
  const temperament=(s?.temperament||speciesShown?.personality||'').toUpperCase();
  const tChip=q<HTMLElement>('.pk-fw-chip-temper');tChip.textContent=temperament;tChip.hidden=!temperament;
  const unit=s?.unit||'W';
  // Simplified encounter screen (owner approved Nov 25): only the creature,
  // Taming, Patience and the tame gauge. The target range is the label over
  // the green zone; the marker shows where the rider's effort is.
  const reading=unit==='RPM'?f?.cadenceRpm:unit==='MPH'?f?.speedMph:unit==='BPM'?f?.heartRateBpm:f?.powerWatts;
  const measured=finite(reading)?reading:finite(s?.effort)?s!.effort:null;
  const low=finite(s?.targetMin)?s!.targetMin:0,high=finite(s?.targetMax)?s!.targetMax:0,hasTarget=high>low;
  const fmtT=(v:number)=>unit==='MPH'?v.toFixed(1):String(Math.round(v));
  const inLabel=hasTarget?fmtT(low)+'–'+fmtT(high)+' '+unit:'IN RANGE';
  const labIn=q<HTMLElement>('.pk-fw-lab-in');if(labIn.textContent!==inLabel)labIn.textContent=inLabel;
  // Same axis as the cinematic gauge: centred on the target, gliding targets
  // keep a fixed scale. The game's smoothed effort still owns the maths.
  const envLow=Math.min(low,finite(s?.envelopeMin)?s!.envelopeMin!:low),envHigh=Math.max(high,finite(s?.envelopeMax)?s!.envelopeMax!:high);
  const pad=hasTarget?Math.max(high-low,(envLow+envHigh)/2*.15):50;
  const axisLow=hasTarget?Math.max(0,envLow-pad):finite(s?.axisMin)?s!.axisMin:0;
  const axisHigh=hasTarget?Math.max(axisLow+1,envHigh+pad):finite(s?.axisMax)?Math.max(axisLow+1,s!.axisMax!):axisLow+100;
  const preview=f?.connected===false&&finite(reading)?reading:null;
  const effort=preview??(finite(s?.effort)?s!.effort:measured??0);
  const P=(x:number)=>clamp((x-axisLow)/(axisHigh-axisLow),0,1)*100;
  const pa=hasTarget?P(low):0,pbb=hasTarget?P(high):0;
  q<HTMLElement>('.pk-fw-zone-low').style.width=pa+'%';
  q<HTMLElement>('.pk-fw-zone-in').style.width=(pbb-pa)+'%';
  q<HTMLElement>('.pk-fw-zone-high').style.width=(hasTarget?100-pbb:0)+'%';
  q<HTMLElement>('.pk-fw-lab-low').style.left=pa/2+'%';
  q<HTMLElement>('.pk-fw-lab-in').style.left=(pa+pbb)/2+'%';
  q<HTMLElement>('.pk-fw-lab-high').style.left=(pbb+100)/2+'%';
  const mark=q<HTMLElement>('.pk-fw-mark');mark.hidden=!hasTarget;mark.style.left=P(effort)+'%';
  q<HTMLElement>('.pk-fw-track').setAttribute('aria-valuenow',String(Math.round(P(effort))));
  const zone=!hasTarget||s?.outcome?'none':effort<low?'below':effort>high?'above':'in';
  root.dataset.zone=zone;
  roomLights()?.gauge('spindlkin',zone==='none'?'':zone);
  const shownEffort=measured??(finite(s?.effort)?s!.effort:null);
  const trust=clamp(finite(s?.trust)?s!.trust:0,0,100);
  q<HTMLElement>('[data-fw-etile="taming"] .v').innerHTML=Math.floor(trust)+'<em>%</em>';
  q<HTMLElement>('.pk-fw-meter-tame').style.width=trust+'%';
  const pMax=Math.max(1,finite(s?.patienceMax)?s!.patienceMax:90),pat=clamp(finite(s?.patience)?s!.patience:pMax,0,pMax);
  q<HTMLElement>('[data-fw-etile="patience"] .v').innerHTML=Math.ceil(pat)+'<em>S</em>';
  q<HTMLElement>('.pk-fw-meter-patience').style.width=(pat/pMax*100)+'%';
  if(min){
   minHeart(f?.heartRateBpm??hud?.frame.heartRateBpm);
   setText('.pk-min-creature>b',who);root.dataset.rarity=rarity||'common';
   setText('.pk-min-creature>span',[titleCase(rarity||''),unit==='BPM'?'':temperament.toLowerCase()].filter(Boolean).join(', '));
   if(s?.startled&&!wasStartled&&!s.outcome){clearTimeout(hintTimer);showBanner('It got startled. Ride smoothly.',2200);}
   wasStartled=!!s?.startled;
   const tb=q<HTMLElement>('.pk-min-taming'),pb=q<HTMLElement>('.pk-min-patience');
   tb.querySelector<HTMLElement>('i')!.style.width=trust+'%';tb.setAttribute('aria-label','Taming '+Math.floor(trust)+' percent');
   pb.querySelector<HTMLElement>('i')!.style.width=(pat/pMax*100)+'%';pb.setAttribute('aria-label','Patience '+Math.ceil(pat)+' seconds');
   setText('.pk-min-gauge>b>span',shownEffort===null?'—':fmtT(shownEffort));setText('.pk-min-gauge>b>em',unit==='W'?'W':unit.toLowerCase());
   const track=q<HTMLElement>('.pk-min-track'),zoneEl=track.querySelector<HTMLElement>('i')!,at=track.querySelector<HTMLElement>('u')!;
   zoneEl.style.left=pa+'%';zoneEl.style.width=(pbb-pa)+'%';at.style.left=P(effort)+'%';at.hidden=!hasTarget;
   const [lowEl,highEl]=Array.from(root.querySelectorAll<HTMLElement>('.pk-min-target>span'));
   lowEl.textContent=hasTarget?fmtT(low):'';highEl.textContent=hasTarget?fmtT(high):'';lowEl.style.left=pa+'%';highEl.style.left=pbb+'%';
   q<HTMLElement>('.pk-min-gauge').setAttribute('aria-label',(shownEffort===null?'No reading':fmtT(shownEffort)+' '+unit)+(hasTarget?', target '+inLabel:''));
  }
  // Outcome: the TAMED card (with Keep / Stow) sits over the scene; an
  // escape gets a short banner. The game still decides both.
  const outcome=s?.outcome||null;
  root.dataset.outcome=outcome||'active';
  tamed.hidden=outcome!=='captured';
  if(outcome==='captured'){
   q<HTMLElement>('.pk-fw-tamed-name').textContent=who.toUpperCase();
   const tr=q<HTMLElement>('.pk-fw-tamed-rarity');tr.textContent=rarity?rarity.toUpperCase():'';tr.dataset.rarity=rarity||'';tr.hidden=!rarity;
   q<HTMLElement>('.pk-fw-tamed-status').textContent=s?.newDiscovery?'NEW SPINDLKIN DISCOVERED!':'WELCOME BACK, FRIEND!';
   const choice=s?.tameChoice;
   q<HTMLElement>('.pk-fw-tamed-choice').hidden=!choice;
   if(choice){
    q<HTMLElement>('.pk-fw-tamed-question').textContent='MAKE '+choice.name.toUpperCase()+' YOUR BUDDY?';
    q<HTMLElement>('.pk-fw-tamed-hint').textContent='CLICK + / −  ·  STOWING IN '+choice.secondsLeft+'s'+(choice.keeps?' — '+choice.keeps.toUpperCase()+' KEEPS LEVELING':'');
   }
   banner.dataset.show='false';
  }else if(outcome==='escaped'&&lastOutcome!=='escaped')showBanner(min?who+' wandered off...':who.toUpperCase()+' WANDERED OFF...',2400);
  if(outcome==='captured'&&lastOutcome!=='captured')roomLights()?.moment('spindlkin','catch');
  lastOutcome=outcome;
 }

 // ---- frame loop ----
 function frameLoop(now:number){
  raf=0;
  if(!visible())return;
  const dt=Math.min(.1,Math.max(0,(now-lastT)/1000));lastT=now;
  const h=hud;
  if(h){
   const f=h.frame;
   // Smooth the rider between 4 Hz frames; snap on big jumps (seek, reset).
   const target=finite(f.distanceMeters)?f.distanceMeters:0;
   day?.step(now,finite(f.elapsedSeconds)?f.elapsedSeconds:0);if(current==='encounter')day?.field();
   const v=finite(f.speedMph)&&f.running!==false?f.speedMph/2.236936:0;
   // The test ride gives the exact place many times a second, at any speed.
   if(Math.abs(target-shownRider)>250||TEST_RIDE)shownRider=target;
   else shownRider+=v*dt+(target-shownRider)*Math.min(1,dt*2);
   roadDt+=dt;
   if((current==='explore'||transitioning)&&now>=roadDue){
    // Stopped: only the clouds drift, so 10 fps is plenty.
    roadDue=now+1000/(v>.2||transitioning?30:10);
    const seed=finite(f.routeSeed)?f.routeSeed:Math.round((f.totalMeters||0)+(f.samples?.[0]||0));
    let bd:{from:string;to:string;t:number};
    if(roadView==='first'&&fpv){
     fpv.setSeed(seed);
     fpv.still=!!reducedMotion?.matches;
     fpv.wear(riderKit());
     // The handlebars the rider owns: gear is shared by every game.
     fpv.fitBars((globalThis as unknown as {RideCharacter?:{gearTier?(part:string):number}}).RideCharacter?.gearTier?.('handlebars')??-1,TIER_BARS);
     root.dataset.roadFpv=fpv.render({route:routeOf(f),riderMeters:shownRider,dt:Math.min(.25,roadDt),
      cadenceRpm:finite(f.cadenceRpm)&&f.running!==false?f.cadenceRpm:0,speedMps:v,speedScale:FPV_SPEED_SCALE,headlight:day?.headlight()||0} as never)?'live':'loading';
     day?.first();
     roadDt=0;
     bd=root.dataset.roadFpv==='live'?fpv.lastBackdrop:{from:h.biome,to:h.biome,t:0};
    }else{
     road.setSeed(seed);
     road.render({route:routeOf(f),riderMeters:shownRider,dt:roadDt,cadenceRpm:finite(f.cadenceRpm)&&f.running!==false?f.cadenceRpm:0,
      speedMps:v,buddy:buddySprite.image,buddyFlip:buddySprite.flip,verticalExaggeration:vex,profileTop:null,profileTopOffset:0,
      groundRows:ROAD_GROUND_ROWS,layerTop:ROAD_LAYER_TOP,fitTop:new URLSearchParams(location.search).get('roadFit')!=='off'});
     roadDt=0;
     day?.side(RX,road.roadRow(RX),road.roadRow(RX+LAMP_REACH));
     // Measured invariants (read by the browser tests): the road and the
     // ground objects never overlap what the profile draws.
     root.dataset.roadBottom=String(road.lastRoadBottom);root.dataset.roadTop=String(road.lastRoadTop);
     root.dataset.roadProfileGap=Number.isFinite(road.lastProfileGap)?road.lastProfileGap.toFixed(1):'';
     root.dataset.propCount=String(road.lastPropCount);
     root.dataset.buddyFlipped=String(road.lastBuddyFlipped);
     root.dataset.riderPitch=road.lastRiderPitch.toFixed(1);root.dataset.buddyPitch=road.lastBuddyPitch.toFixed(1);
     root.dataset.propProfileOverlap=Number.isFinite(road.lastPropOverlap)?road.lastPropOverlap.toFixed(1):'';
     bd=road.lastBackdrop;
    }
    // The frame around the road takes the same biome mix as the road's pixel
    // dissolve, so it fades in step instead of jumping at the boundary.
    setFrameTint(mixHex(BIOME_BACKGROUNDS[bd.from as BiomeId]||INK,BIOME_BACKGROUNDS[bd.to as BiomeId]||INK,bd.t));
   }
   miniDt+=dt;
   if(now>=miniDue){miniDue=now+250;(min?drawMinRoute:drawMini)(f,miniDt);miniDt=0;}
   typeMessage(dt);
  }
  roomLights()?.place('spindlkin',sceneBiome());
  raf=requestAnimationFrame(frameLoop);
 }
 const kick=()=>{if(!raf&&visible()){lastT=performance.now();raf=requestAnimationFrame(frameLoop);}};

 // ---- pause menu (Nov 25) ----
 // Journal / Buddy / Stats / Save & Close no longer take a row under the
 // readouts. They appear in a PAUSED box once the rider has stopped moving
 // for 30 seconds, or on Esc. Stopped means not moving at all, not just no
 // pedaling: coasting downhill still moves the rider. Esc closes the box;
 // moving again closes a box the stop opened.
 // ?pauseAfterSeconds= shortens the wait for tests and no-device previews.
 const PAUSE_AFTER_MS=((v)=>Number.isFinite(v)&&v>0?v*1000:30*1000)(Number(new URLSearchParams(location.search).get('pauseAfterSeconds')));
 const pause=q<HTMLElement>('.pk-fw-pause');
 let stoppedSince=0,pauseBy:'idle'|'key'|null=null,lastMeters=NaN;
 const moving=(f:FullwidthFrame)=>{
  const d=finite(f.distanceMeters)?f.distanceMeters:NaN;
  const advanced=finite(d)&&finite(lastMeters)&&d-lastMeters>.05;
  lastMeters=d;
  return f.running!==false&&((f.speedMph||0)>.2||advanced);
 };
 function setPause(by:'idle'|'key'|null){
  if(by&&current!=='explore')by=null;
  pauseBy=by;
  pause.hidden=!by;
  root.dataset.paused=by||'';
  q<HTMLElement>('.pk-fw-pause-hint').textContent=by==='idle'?'RIDE OR PRESS ESC TO KEEP GOING':'PRESS ESC TO KEEP RIDING';
 }
 function updatePause(h:FullwidthHud){
  const now=performance.now();
  const going=moving(h.frame);root.dataset.stopped=going?'':'true';
  if(going){stoppedSince=0;if(pauseBy==='idle')setPause(null);return;}
  if(!stoppedSince)stoppedSince=now;
  if(!pauseBy&&now-stoppedSince>=PAUSE_AFTER_MS)setPause('idle');
 }
 // Capture phase, so an open Journal, Buddy menu, finish card or popup gets
 // its own Esc first and the PAUSED box does not pop up behind it.
 window.addEventListener('keydown',event=>{
  if(event.key!=='Escape'||event.defaultPrevented||!visible()||current!=='explore')return;
  if(document.querySelector('.pk-pedaldex,.pk-finish-overlay,.pk-popup:not([hidden])')||
   document.body.dataset.spindlkinBuddyMenu==='open'||!picker.hidden)return;
  setPause(pauseBy?null:'key');
 },true);

 // ---- data in ----
 const onHud=(event:Event)=>{
  const detail=(event as CustomEvent<FullwidthHud>).detail;
  if(!detail||!detail.frame)return;
  hud=detail;
  // Before the road has drawn, start from the game's biome colour. After
  // that the frame colour follows the road's own dissolve (see frameLoop).
  if(!frameTintSet)setFrameTint(BIOME_BACKGROUNDS[detail.biome]||INK);
  const g=detail.frame.gradePercent;
  const gb=q<HTMLElement>('.pk-fw-grade');
  if(trail){
   const name=BIOME_LABEL[detail.biome]||'SPINDLKIN',logo=q<HTMLElement>('.pk-fw-logo');
   if(logo.textContent!==name)logo.textContent=name;
  }
  gb.querySelector('.pk-fw-grade-v')!.textContent=finite(g)?((g>=0?'+':'')+(Math.abs(g)<.05?0:g).toFixed(1)+'%'):'—%';
  (gb.querySelector('i') as HTMLElement).style.background=finite(g)?ROAD_GRADE_PALETTES[detail.biome][gradeBucket(g)]:CREAM;
  // Ascent so far rides in the grade box (Nov 25), after a divider.
  const f=detail.frame;
  const asc='+'+Math.round(ascentTo(routeOf(f),f.distanceMeters||0)*3.28084).toLocaleString('en-US')+'<em>FT</em>';
  const ascEl=gb.querySelector<HTMLElement>('.pk-fw-grade-asc')!;
  if(ascEl.innerHTML!==asc){
   ascEl.innerHTML=asc;
   // A big climbing day (+12,000 FT) shrinks to fit instead of clipping.
   ascEl.style.fontSize='';
   const over=gb.scrollWidth-gb.clientWidth;
   if(over>0){const px=parseFloat(getComputedStyle(ascEl).fontSize);ascEl.style.fontSize=Math.max(px*.6,px*(ascEl.offsetWidth-over)/ascEl.offsetWidth)+'px';}
  }
  trackCoins(detail);
  updatePause(detail);
  if(min)paintMinExplore(detail);
  paintExploreReadouts(detail);
  buddySprite.sync(detail.buddy);
  kick();
 };
 const onState=(event:Event)=>{
  const incoming=(event as CustomEvent<OverlayEncounterState>).detail;
  if(incoming?.scene==='encounter'){snapshot={...incoming};paintEncounter();}
 };
 const onFrame=(event:Event)=>{
  const incoming=(event as CustomEvent<FullwidthFrame>).detail;
  if(incoming&&Array.isArray(incoming.samples)){encounterFrame=incoming;paintEncounter();}
 };
 window.addEventListener('spindlkin:fullwidth-hud',onHud);
 window.addEventListener('spindlkin:overlay-encounter-state',onState);
 window.addEventListener('spindlkin:cinematic-frame',onFrame);
 // Re-fit the message line when the screen is resized.
 if(typeof ResizeObserver==='function')new ResizeObserver(()=>{q<HTMLElement>('.pk-fw-msg-text').textContent='';
  slotTiles.forEach(t=>fitValue(t.querySelector<HTMLElement>('.v')!));sizeMini();}).observe(screen);

 function setScene(next:'explore'|'encounter',species?:SpokemonSpecies){
  const changed=next!==current||next==='encounter'&&species?.id!==speciesShown?.id;
  if(!changed){paintEncounter();return;}
  const previous=current;current=next;
  if(next==='encounter'){
   setPause(null);
   speciesShown=species;snapshot=null;encounterFrame=null;lastOutcome=null;
   const known=getCurrentEncounterOverlayState();
   if(known?.scene==='encounter'&&(!species||known.speciesId===species.id))snapshot=known;
   if(previous!=='encounter')enterEncounter();else paintEncounter();
  }else{
   speciesShown=undefined;snapshot=null;
   if(previous==='encounter')leaveEncounter();
  }
 }
 function setActive(on:boolean){
  root.hidden=!on;
  if(on){kick();window.dispatchEvent(new Event('spindlkin:overlay-state-request'));}
 }
 return {
  element:root,
  setScene,setActive,
  isTransitioning:()=>transitioning,
 };
}
