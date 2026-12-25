/** Handheld always-on-top overlay (approved Nov 24 mockup).
 *
 * A vertical 300x470 "handheld" for watching something else while riding,
 * e.g. a football game: a screen on top (the live Explore road with the rider
 * and Buddy, drawn by its own road renderer; or the encounter scene with the
 * wild creature), a 5-mile elevation profile or the tame gauge under it, and
 * readouts below. Presentation only: it listens to the same events as the
 * approved 1600x170 bar overlay and never changes telemetry, game decisions,
 * saves or ride history. The bar overlay stays available unchanged.
 */
import universalFontCss from './pedalkin-universal-font.css?raw';
import {ROAD_GRADE_PALETTES} from './spindlkin-biome-visuals';
import {BIOME_LABEL,isBiomeId} from './spindlkin-biome-journey';
import type {BiomeId} from './spindlkin-biome-journey';
import {findSpindlkin} from './pedalkin-creatures';
import {SpindlkinRoadRenderer} from './spindlkin-road-renderer';
import {createBuddySprite} from './spindlkin-buddy-sprite';
import type {BiomeTimeline} from './spindlkin-biome-journey';
import {climbInFocus,elevationAt,findClimbs,gradeAt,gradeBucket,profileWindow,METERS_PER_MILE} from './spindlkin-route-view';
import type {Climb,RouteShape} from './spindlkin-route-view';
import {getCurrentEncounterOverlayState} from './spindlkin-encounter-overlay';
import type {OverlayEncounterState,OverlayRideFrame} from './spindlkin-encounter-overlay';

export const HANDHELD_WIDTH=300;
export const HANDHELD_HEIGHT=470;
export type OverlayLayout='handheld'|'bar';
/** New key: the existing storage keys are untouched. */
export const OVERLAY_LAYOUT_STORAGE='spindlkin-overlay-layout-v1';

/** ?overlayLayout=bar|handheld wins, then the saved choice; handheld by default. */
export function overlayLayoutPreference(source:Window):OverlayLayout{
 const param=new URLSearchParams(source.location.search).get('overlayLayout');
 if(param==='bar'||param==='handheld')return param;
 try{
  const saved=source.localStorage.getItem(OVERLAY_LAYOUT_STORAGE);
  if(saved==='bar'||saved==='handheld')return saved;
 }catch{}
 return 'handheld';
}
export function saveOverlayLayout(source:Window,layout:OverlayLayout):void{
 try{source.localStorage.setItem(OVERLAY_LAYOUT_STORAGE,layout);}catch{}
}

type Rarity='common'|'uncommon'|'rare'|'mystic';
type HudBuddy={name:string;speciesId:string|null;rarity:Rarity|null;artSrc:string|null;level:number;egg:boolean;golden:boolean}|null;
type HudFrame=RouteShape&{distanceMeters?:number;elapsedSeconds?:number;gradePercent?:number;powerWatts?:number;
 cadenceRpm?:number;heartRateBpm?:number|null;speedMph?:number;gear?:number|null;biomeId?:BiomeId;powerAvailable?:boolean;
 biomeTimeline?:BiomeTimeline;routeSeed?:number;running?:boolean;endless?:boolean};
type Hud={scene?:string;frame?:HudFrame;biome?:BiomeId;buddy?:HudBuddy;gear?:number|null;virtualShifting?:boolean;metric?:string};

export const RARITY_COLORS:Record<Rarity,string>={common:'#8e9298',uncommon:'#3c7fd6',rare:'#e5b52a',mystic:'#9152d6'};
const RARITY_INK:Record<Rarity,string>={common:'#ffffff',uncommon:'#ffffff',rare:'#102f36',mystic:'#ffffff'};
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));

export function formatElapsed(seconds:unknown):string{
 if(!finite(seconds))return '—';
 const n=Math.max(0,Math.floor(seconds));
 return Math.floor(n/3600)+':'+String(Math.floor(n%3600/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
}
export function formatGrade(grade:unknown):string{
 if(!finite(grade))return '—';
 const g=Math.round(grade*10)/10;
 return (g>0?'+':g<0?'-':'')+Math.abs(g).toFixed(1)+'%';
}

const CSS=`
html,body{margin:0;height:100%;overflow:hidden;background:#17363c}
.pk-hh-stage{position:absolute;left:50%;top:50%;width:${HANDHELD_WIDTH}px;height:${HANDHELD_HEIGHT}px;transform-origin:center center}
.pk-hh{box-sizing:border-box;width:100%;height:100%;padding:14px 14px 16px;background:#fcf0d6;border:4px solid #102f36;
 border-radius:14px 14px 46px 14px;display:flex;flex-direction:column;gap:9px;
 font-family:"Pedalkin Minecraft","Courier New",monospace;font-weight:700;color:#102f36}
.pk-hh-bezel{background:#2c3b40;border-radius:10px 10px 30px 10px;padding:9px 9px 12px;display:flex;flex-direction:column;gap:7px}
.pk-hh-screen{position:relative;height:150px;border-radius:4px;overflow:hidden;background:#3b6b4a center bottom/cover no-repeat;
 image-rendering:pixelated;border:3px solid #8e9298;box-sizing:border-box}
.pk-hh-road,.pk-hh-sprites{position:absolute;top:0;left:-32px;width:384px;height:144px;image-rendering:pixelated;display:block}
.pk-hh-road[hidden],.pk-hh-sprites[hidden]{display:none}
.pk-hh[data-scene="explore"][data-road="live"] .pk-hh-screen{background-image:none!important}
.pk-hh[data-scene="explore"] .pk-hh-chip{bottom:auto;top:5px}
.pk-hh-banner{position:absolute;top:0;left:0;right:0;background:rgba(16,47,54,.88);color:#fcf0d6;font-size:12px;text-align:center;
 padding:5px 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pk-hh-banner[hidden],.pk-hh-art[hidden],.pk-hh-chip[hidden],.pk-hh-rarity[hidden]{display:none}
.pk-hh-art{position:absolute;left:50%;bottom:6px;width:84px;height:84px;transform:translateX(-50%);image-rendering:pixelated;object-fit:contain}
.pk-hh[data-scene="encounter"] .pk-hh-art{width:104px;height:104px}
.pk-hh-rarity{position:absolute;right:5px;bottom:5px;font-size:10px;padding:2px 6px;border-radius:3px}
.pk-hh-chip{position:absolute;left:5px;bottom:5px;background:rgba(252,240,214,.92);font-size:10px;padding:2px 6px;border-radius:3px;
 max-width:150px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pk-hh-strip{height:46px;position:relative}
.pk-hh-profile{position:absolute;inset:0;width:100%;height:100%;border-radius:3px 3px 18px 3px;background:#163338;display:block}
.pk-hh-profile-label{position:absolute;top:3px;font-size:9px;color:#fcf0d6}
.pk-hh-profile-label.l{left:5px}.pk-hh-profile-label.r{right:5px;color:#f6d58c}
.pk-hh-gauge{position:absolute;inset:0 8px 0 0;display:flex;flex-direction:column;justify-content:center;gap:5px}
.pk-hh-gauge-head{display:flex;justify-content:space-between;font-size:10px;color:#fcf0d6}
.pk-hh-gauge-track{position:relative;height:16px;border-radius:4px;background:#fcf0d6}
.pk-hh-gauge-zone{position:absolute;top:0;bottom:0;background:#8cc46e}
.pk-hh-gauge-mark{position:absolute;top:-4px;bottom:-4px;width:4px;margin-left:-2px;border-radius:2px;background:#102f36;box-shadow:0 0 0 2px #fcf0d6}
.pk-hh-ask{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:12px;color:#fcf0d6;text-align:center}
.pk-hh-brand{text-align:center;font-size:13px;letter-spacing:3px;color:#2c3b40}
.pk-hh-tiles{flex:1 1 auto;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr));gap:8px}
.pk-hh-tile{background:#fff8e8;border:3px solid #102f36;border-radius:8px;padding:6px 9px;display:flex;flex-direction:column;justify-content:space-between;min-width:0}
.pk-hh-k{font-size:13px;color:#4a5a5e;display:flex;justify-content:space-between}
.pk-hh-v{font-size:30px;line-height:1;white-space:nowrap}
.pk-hh-v small{font-size:12px}
.pk-hh-v.time{font-size:22px}
.pk-hh-bar{height:10px;border:2px solid #102f36;border-radius:4px;overflow:hidden}
.pk-hh-bar i{display:block;height:100%;width:0}
.pk-hh-choice{flex:1 1 auto;display:flex;flex-direction:column;justify-content:center;gap:10px}
.pk-hh-choice-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.pk-hh-choice button{font:inherit;font-size:16px;min-height:56px;border:3px solid #102f36;border-radius:10px;color:#102f36;cursor:pointer}
.pk-hh-choice button[data-keep="true"]{background:#9eca96}.pk-hh-choice button[data-keep="false"]{background:#fff8e8}
.pk-hh-choice small{text-align:center;font-size:10px;color:#4a5a5e}
[hidden]{display:none!important}
`;

const TEMPLATE=`
<div class="pk-hh-stage"><div class="pk-hh" data-scene="explore" role="region" aria-label="Spindlkin handheld overlay">
 <div class="pk-hh-bezel">
  <div class="pk-hh-screen">
   <canvas class="pk-hh-road" width="640" height="240" aria-label="Explore road" role="img" hidden></canvas>
   <canvas class="pk-hh-sprites" width="1920" height="720" aria-hidden="true" hidden></canvas>
   <div class="pk-hh-banner" hidden></div>
   <img class="pk-hh-art" alt="" hidden>
   <div class="pk-hh-chip" hidden></div>
   <div class="pk-hh-rarity" hidden></div>
  </div>
  <div class="pk-hh-strip">
   <div data-hh-part="profile"><canvas class="pk-hh-profile" width="252" height="46" aria-label="Next 5 miles elevation profile"></canvas>
    <span class="pk-hh-profile-label l">NEXT 5 MI</span><span class="pk-hh-profile-label r"></span></div>
   <div class="pk-hh-gauge" data-hh-part="gauge" hidden>
    <div class="pk-hh-gauge-head"><span>TAME GAUGE</span><span class="pk-hh-hold"></span></div>
    <div class="pk-hh-gauge-track"><div class="pk-hh-gauge-zone"></div><div class="pk-hh-gauge-mark"></div></div>
   </div>
   <div class="pk-hh-ask" data-hh-part="ask" hidden></div>
  </div>
 </div>
 <div class="pk-hh-brand">SPINDLKIN</div>
 <div class="pk-hh-tiles" data-hh-part="explore-tiles">
  <div class="pk-hh-tile" data-hh-tile="power"><span class="pk-hh-k"><span class="pk-hh-metric">POWER</span></span><span class="pk-hh-v"><b class="pk-hh-power">—</b><small class="pk-hh-unit"> W</small></span></div>
  <div class="pk-hh-tile" data-hh-tile="time"><span class="pk-hh-k">TIME</span><span class="pk-hh-v time pk-hh-time">—</span></div>
  <div class="pk-hh-tile" data-hh-tile="gear"><span class="pk-hh-k">GEAR</span><span class="pk-hh-v pk-hh-gear">—</span></div>
  <div class="pk-hh-tile" data-hh-tile="grade"><span class="pk-hh-k">GRADE</span><span class="pk-hh-v pk-hh-grade">—</span></div>
 </div>
 <div class="pk-hh-tiles" data-hh-part="encounter-tiles" hidden>
  <div class="pk-hh-tile"><span class="pk-hh-k"><span class="pk-hh-emetric">POWER</span></span><span class="pk-hh-v"><b class="pk-hh-effort">—</b><small class="pk-hh-eunit"> W</small></span></div>
  <div class="pk-hh-tile"><span class="pk-hh-k">TIME</span><span class="pk-hh-v time pk-hh-etime">—</span></div>
  <div class="pk-hh-tile"><span class="pk-hh-k"><span>TRUST</span><span class="pk-hh-trust">—</span></span><div class="pk-hh-bar"><i class="pk-hh-trust-bar" style="background:#4f9f69"></i></div></div>
  <div class="pk-hh-tile"><span class="pk-hh-k"><span>PATIENCE</span><span class="pk-hh-patience">—</span></span><div class="pk-hh-bar"><i class="pk-hh-patience-bar" style="background:#e9bf5c"></i></div></div>
 </div>
 <div class="pk-hh-choice" data-hh-part="choice" hidden>
  <div class="pk-hh-choice-row"><button type="button" data-keep="true">+ KEEP</button><button type="button" data-keep="false">- STOW</button></div>
  <small class="pk-hh-choice-note"></small>
 </div>
</div></div>`;

/** The gauge uses the same target-centred axis as the bar overlay. */
export function gaugeAxis(state:OverlayEncounterState):{min:number;max:number;axisMin:number;axisMax:number}{
 const min=finite(state.targetMin)?state.targetMin:148;
 const max=Math.max(min,finite(state.targetMax)?state.targetMax:183);
 const envLo=Math.min(min,finite(state.envelopeMin)?state.envelopeMin:min);
 const envHi=Math.max(max,finite(state.envelopeMax)?state.envelopeMax:max);
 const pad=envHi>envLo?Math.max(max-min,(envLo+envHi)/2*.15):60;
 const axisMin=envHi>envLo?Math.max(0,envLo-pad):(finite(state.axisMin)?state.axisMin:Math.max(0,min-60));
 const axisMax=envHi>envLo?Math.max(axisMin+1,envHi+pad):Math.max(axisMin+1,finite(state.axisMax)?state.axisMax:max+60);
 return {min,max,axisMin,axisMax};
}

export async function openSpindlkinHandheldOverlay(pane:Window,source:Window):Promise<()=>void>{
 const doc=pane.document;
 const fontFace=universalFontCss.match(/@font-face\s*\{[^}]*\}/)?.[0]||'';
 const style=doc.createElement('style');
 style.id='pk-handheld-overlay-style';
 style.textContent=fontFace+CSS;
 doc.head.querySelector('#pk-handheld-overlay-style')?.remove();
 doc.head.append(style);
 doc.title='Spindlkin';
 doc.body.innerHTML=TEMPLATE;
 const q=<T extends Element>(sel:string)=>doc.body.querySelector(sel) as T;
 const root=q<HTMLElement>('.pk-hh');
 const stage=q<HTMLElement>('.pk-hh-stage');
 const screen=q<HTMLElement>('.pk-hh-screen');
 const banner=q<HTMLElement>('.pk-hh-banner');
 const art=q<HTMLImageElement>('.pk-hh-art');
 const chip=q<HTMLElement>('.pk-hh-chip');
 const rarityTag=q<HTMLElement>('.pk-hh-rarity');
 const canvas=q<HTMLCanvasElement>('.pk-hh-profile');
 const climbLabel=q<HTMLElement>('.pk-hh-profile-label.r');
 const part=(name:string)=>q<HTMLElement>('[data-hh-part="'+name+'"]');
 const text=(sel:string,value:string)=>{const el=q<HTMLElement>(sel);if(el&&el.textContent!==value)el.textContent=value;};

 const fit=()=>{
  const s=Math.max(.2,Math.min(pane.innerWidth/HANDHELD_WIDTH,pane.innerHeight/HANDHELD_HEIGHT));
  stage.style.transform='translate(-50%,-50%) scale('+s+')';
 };
 fit();
 pane.addEventListener('resize',fit);

 // Live Explore road: its own renderer, drawn on the overlay window's own
 // animation frames so it keeps moving while the main tab sits behind the
 // game you're watching. It mirrors the rider position the game publishes.
 const roadCanvas=q<HTMLCanvasElement>('.pk-hh-road'),spriteCanvas=q<HTMLCanvasElement>('.pk-hh-sprites');
 const road=new SpindlkinRoadRenderer(roadCanvas,spriteCanvas);
 void road.load();
 const buddySprite=createBuddySprite();
 let roadRaf=0,roadLast=0,roadDue=0,roadDt=0,shownRider=NaN,closed=false;
 const roadLoop=(now:number)=>{
  roadRaf=0;
  if(closed)return;
  const f=hud.frame;
  const dt=Math.min(.1,Math.max(0,(now-(roadLast||now))/1000));roadLast=now;
  if(root.dataset.scene==='explore'&&f&&Array.isArray(f.samples)&&f.samples.length>1&&finite(f.totalMeters)&&road.isReady()){
   const target=finite(f.distanceMeters)?f.distanceMeters:0;
   const v=finite(f.speedMph)&&f.running!==false?f.speedMph/2.236936:0;
   if(!finite(shownRider)||Math.abs(target-shownRider)>250)shownRider=target;
   else shownRider+=v*dt+(target-shownRider)*Math.min(1,dt*2);
   roadDt+=dt;
   if(now>=roadDue){
    roadDue=now+1000/(v>.2?24:8);
    road.setSeed(finite(f.routeSeed)?f.routeSeed:Math.round((f.totalMeters||0)+(f.samples[0]||0)));
    road.render({route:{samples:f.samples,totalMeters:f.totalMeters,biomeTimeline:f.biomeTimeline,biomeId:f.biomeId},
     riderMeters:shownRider,dt:roadDt,cadenceRpm:finite(f.cadenceRpm)&&f.running!==false?f.cadenceRpm:0,speedMps:v,
     buddy:buddySprite.image,buddyFlip:buddySprite.flip,verticalExaggeration:5,profileTop:null,profileTopOffset:0,
     groundRows:44,layerTop:70});
    roadDt=0;
    root.dataset.road='live';roadCanvas.hidden=false;spriteCanvas.hidden=false;
    root.dataset.roadRider=String(Math.round(shownRider));
   }
  }
  roadRaf=pane.requestAnimationFrame(roadLoop);
 };
 const kickRoad=()=>{if(!roadRaf&&!closed)roadRaf=pane.requestAnimationFrame(roadLoop);};

 let state:OverlayEncounterState|null=getCurrentEncounterOverlayState();
 let ride:OverlayRideFrame={};
 let hud:Hud={};
 let climbsFor:RouteShape|null=null;let climbs:Climb[]=[];
 let lastProfileKey='';

 // Resolve app files against the game page's base URL, never the domain root:
 // live Spindlkin runs under ridebreakaway.com/spindlkin/, where /pedalkin/...
 // is a 404 and the creature showed as a broken image (Dec 2026 playtest).
 const abs=(path:string)=>new URL(path.startsWith('/')?path.slice(1):path,source.document.baseURI).href;
 const currentBiome=():BiomeId=>{
  const visible=source.document.querySelector<HTMLElement>('[data-pk-last-shown-biome]')?.dataset.pkLastShownBiome;
  if(isBiomeId(visible))return visible;
  if(state?.scene==='encounter'&&isBiomeId(state.biomeId))return state.biomeId;
  if(isBiomeId(hud.biome))return hud.biome;
  if(isBiomeId(ride.biomeId))return ride.biomeId;
  const active=source.document.body.dataset.spindlkinActiveBiome;
  return isBiomeId(active)?active:'forest';
 };
 const setScreen=(biome:BiomeId,artSrc:string|null,alt:string,rarity:Rarity|null)=>{
  const scene='url("'+abs('pedalkin/biomes/'+biome+'-scene.png')+'")';
  if(screen.dataset.biome!==biome){screen.dataset.biome=biome;screen.style.backgroundImage=scene;}
  if(artSrc){
   const src=abs(artSrc);
   if(art.dataset.src!==src){art.dataset.src=src;art.src=src;}
   art.alt=alt;art.hidden=false;
  }else{art.hidden=true;art.removeAttribute('src');delete art.dataset.src;}
  const color=rarity?RARITY_COLORS[rarity]:'#8e9298';
  screen.style.borderColor=color;
  root.dataset.rarity=rarity||'none';
  if(rarity){rarityTag.hidden=false;rarityTag.textContent=rarity.toUpperCase();rarityTag.style.background=color;rarityTag.style.color=RARITY_INK[rarity];}
  else rarityTag.hidden=true;
 };

 const drawProfile=(f:HudFrame|undefined,biome:BiomeId)=>{
  const ctx=canvas.getContext('2d');
  const samples=f?.samples;
  if(!ctx)return;
  if(!f||!Array.isArray(samples)||samples.length<2||!finite(f.totalMeters)){
   if(lastProfileKey!=='empty'){ctx.clearRect(0,0,canvas.width,canvas.height);lastProfileKey='empty';climbLabel.textContent='';}
   return;
  }
  const rider=finite(f.distanceMeters)?f.distanceMeters:0;
  const key=samples.length+':'+f.totalMeters+':'+Math.round(rider/5)+':'+biome;
  if(key===lastProfileKey)return;
  lastProfileKey=key;
  if(climbsFor!==f){climbsFor=f;climbs=findClimbs(f);}
  const w=canvas.width,h=canvas.height,cols=63,colW=w/cols;
  const win=profileWindow(f.totalMeters,rider,null,false);
  const span=Math.max(1,win.end-win.start);
  const el:number[]=[],gr:number[]=[];let lo=Infinity,hi=-Infinity;
  for(let i=0;i<cols;i++){
   const a=win.start+span*i/cols,b=win.start+span*(i+1)/cols;
   const v=elevationAt(f,(a+b)/2);el.push(v);lo=Math.min(lo,v);hi=Math.max(hi,v);
   gr.push((elevationAt(f,b)-elevationAt(f,a))/Math.max(1,b-a)*100);
  }
  // At least ~30 m of vertical range so a flat road reads as flat.
  const range=Math.max(30,hi-lo),floor=lo-range*.15,top=14,base=h;
  ctx.clearRect(0,0,w,h);
  const palette=ROAD_GRADE_PALETTES[biome]||ROAD_GRADE_PALETTES.forest;
  for(let i=0;i<cols;i++){
   const y=base-(el[i]-floor)/(range*1.15)*(base-top);
   ctx.fillStyle=palette[gradeBucket(gr[i])];
   ctx.fillRect(Math.floor(i*colW),Math.round(y),Math.ceil(colW)-1,base-Math.round(y));
  }
  const rx=(rider-win.start)/span*w;
  ctx.fillStyle='#ffd21f';ctx.fillRect(Math.round(rx)-1,0,3,h);
  const focus=climbInFocus(climbs,rider);
  climbLabel.textContent=!focus.climb?'':focus.onClimb?'CLIMB '+focus.climb.averageGrade.toFixed(1)+'%':
   'CLIMB IN '+((focus.climb.startMeters-rider)/METERS_PER_MILE).toFixed(1)+' MI';
  canvas.dataset.windowStart=String(Math.round(win.start));
  canvas.dataset.windowEnd=String(Math.round(win.end));
 };

 const metricOf=(unit:string|undefined)=>unit==='RPM'?{label:'CADENCE',unit:' RPM'}:unit==='BPM'?{label:'HEART RATE',unit:' BPM'}:
  unit==='MPH'?{label:'SPEED',unit:' MPH'}:{label:'POWER',unit:' W'};

 const paintExplore=()=>{
  root.dataset.scene='explore';
  const biome=currentBiome();
  const f=hud.frame;
  const b=hud.buddy||null;
  const sp=b?.speciesId?findSpindlkin(b.speciesId):null;
  buddySprite.sync(b);
  const live=root.dataset.road==='live';
  // The road draws the Buddy following the rider; the still picture is only
  // a fallback until the road art has loaded.
  setScreen(biome,!live&&b&&!b.egg?(b.artSrc||sp?.artSrc||null):null,b?b.name+', your Buddy':'',b&&!b.egg?b.rarity:null);
  roadCanvas.hidden=!live;spriteCanvas.hidden=!live;
  kickRoad();
  banner.hidden=true;
  chip.hidden=false;
  chip.textContent=b?b.egg?b.name.toUpperCase()+' (EGG)':b.name.toUpperCase()+' LV '+b.level:BIOME_LABEL[biome].toUpperCase();
  part('profile').hidden=false;part('gauge').hidden=true;part('ask').hidden=true;
  part('explore-tiles').hidden=false;part('encounter-tiles').hidden=true;part('choice').hidden=true;
  const power=finite(f?.powerWatts)?f!.powerWatts:ride.powerWatts;
  text('.pk-hh-power',finite(power)&&(f?.powerAvailable!==false||ride.powerAvailable!==false)?String(Math.round(power)):'—');
  text('.pk-hh-time',formatElapsed(finite(f?.elapsedSeconds)?f!.elapsedSeconds:ride.elapsedSeconds));
  const gear=finite(hud.gear)?hud.gear:finite(f?.gear)?f!.gear:null;
  text('.pk-hh-gear',finite(gear)?String(Math.round(gear)):'—');
  const grade=finite(f?.gradePercent)?f!.gradePercent:f&&finite(f.distanceMeters)?gradeAt(f,f.distanceMeters):undefined;
  text('.pk-hh-grade',formatGrade(grade));
  const gradeEl=q<HTMLElement>('.pk-hh-grade');
  gradeEl.style.color=finite(grade)&&grade>=4?'#9b6a10':finite(grade)&&grade<=-2?'#2b67b8':'#102f36';
  drawProfile(f,biome);
 };

 const paintEncounter=(s:OverlayEncounterState)=>{
  root.dataset.scene='encounter';
  roadCanvas.hidden=true;spriteCanvas.hidden=true;
  const biome=isBiomeId(s.biomeId)?s.biomeId:currentBiome();
  const species=findSpindlkin(s.speciesId);
  const rarity=(s.rarity||null) as Rarity|null;
  setScreen(biome,s.artSrc||species?.artSrc||null,(s.name||'Wild Spindlkin')+' encounter',rarity);
  chip.hidden=true;
  banner.hidden=false;
  const who=((s.temperament||'')+' '+(s.name||'')).trim().toUpperCase();
  const tame=s.tameChoice;
  if(tame){
   banner.textContent='TAMED! '+tame.name.toUpperCase()+' JOINS YOU';
   part('profile').hidden=true;part('gauge').hidden=true;part('ask').hidden=false;
   part('ask').textContent=tame.keeps?'KEEP '+tame.name.toUpperCase()+' AS BUDDY?':'MAKE '+tame.name.toUpperCase()+' YOUR BUDDY?';
   part('explore-tiles').hidden=true;part('encounter-tiles').hidden=true;part('choice').hidden=false;
   text('.pk-hh-choice-note','CLICK + OR - | STOWS IN '+Math.max(0,Math.ceil(tame.secondsLeft))+'S');
   return;
  }
  banner.textContent=s.outcome==='captured'?'TAMED '+(s.name||'').toUpperCase()+'!':
   s.outcome?(s.announcement||who+' WANDERED OFF').toUpperCase():(who?'A '+who+' APPEARED!':'A WILD SPINDLKIN APPEARED!');
  part('profile').hidden=true;part('gauge').hidden=false;part('ask').hidden=true;
  part('explore-tiles').hidden=true;part('encounter-tiles').hidden=false;part('choice').hidden=true;
  const ax=gaugeAxis(s);
  const unit=metricOf(s.unit);
  const current=s.unit==='RPM'?ride.cadenceRpm:s.unit==='BPM'?ride.heartRateBpm:s.unit==='MPH'?ride.speedMph:ride.powerWatts;
  const effort=finite(s.effort)?s.effort:finite(current)?current:undefined;
  const pos=(v:number)=>clamp((v-ax.axisMin)/(ax.axisMax-ax.axisMin),0,1)*100;
  const zone=q<HTMLElement>('.pk-hh-gauge-zone'),mark=q<HTMLElement>('.pk-hh-gauge-mark');
  zone.style.left=pos(ax.min)+'%';zone.style.width=Math.max(0,pos(ax.max)-pos(ax.min))+'%';
  if(finite(effort)){
   mark.hidden=false;mark.style.left=pos(effort)+'%';
   mark.style.background=effort<ax.min?'#9a6c12':effort>ax.max?'#a3402f':'#2b7a4b';
   root.dataset.zone=effort<ax.min?'below':effort>ax.max?'above':'in';
  }else{mark.hidden=true;root.dataset.zone='none';}
  const fmt=(v:number)=>s.unit==='MPH'?v.toFixed(1):String(Math.round(v));
  text('.pk-hh-hold','HOLD '+fmt(ax.min)+'-'+fmt(ax.max)+unit.unit);
  text('.pk-hh-emetric',unit.label);text('.pk-hh-eunit',unit.unit);
  text('.pk-hh-effort',finite(effort)?fmt(effort):'—');
  text('.pk-hh-etime',formatElapsed(finite(hud.frame?.elapsedSeconds)?hud.frame!.elapsedSeconds:ride.elapsedSeconds));
  const trust=clamp(finite(s.trust)?s.trust:0,0,100);
  const patience=Math.max(0,finite(s.patience)?s.patience:0);
  const patienceMax=Math.max(1,finite(s.patienceMax)?s.patienceMax:48);
  text('.pk-hh-trust',Math.round(trust)+'%');
  text('.pk-hh-patience',Math.ceil(patience)+'S');
  q<HTMLElement>('.pk-hh-trust-bar').style.width=trust+'%';
  q<HTMLElement>('.pk-hh-patience-bar').style.width=clamp(patience/patienceMax,0,1)*100+'%';
 };

 const repaint=()=>{
  if(state?.scene==='encounter')paintEncounter(state);
  else paintExplore();
 };
 const onState=(event:Event)=>{state=(event as CustomEvent<OverlayEncounterState>).detail||null;repaint();};
 const onFrame=(event:Event)=>{ride=(event as CustomEvent<OverlayRideFrame>).detail||ride;repaint();};
 const onHud=(event:Event)=>{
  const detail=(event as CustomEvent<Hud>).detail;
  if(!detail)return;
  hud=detail;
  repaint();
 };
 const onChoice=(event:Event)=>{
  const button=(event.target as HTMLElement|null)?.closest<HTMLButtonElement>('button[data-keep]');
  if(!button)return;
  source.dispatchEvent(new CustomEvent('spindlkin:tame-choice',{detail:{keep:button.dataset.keep==='true'}}));
 };
 doc.body.addEventListener('click',onChoice);
 source.addEventListener('spindlkin:overlay-encounter-state',onState);
 source.addEventListener('pedalkin:ride-frame',onFrame);
 source.addEventListener('spindlkin:fullwidth-hud',onHud);
 source.dispatchEvent(new Event('spindlkin:overlay-state-request'));
 state=getCurrentEncounterOverlayState();
 repaint();
 return ()=>{
  closed=true;if(roadRaf)pane.cancelAnimationFrame(roadRaf);roadRaf=0;
  pane.removeEventListener('resize',fit);
  doc.body.removeEventListener('click',onChoice);
  source.removeEventListener('spindlkin:overlay-encounter-state',onState);
  source.removeEventListener('pedalkin:ride-frame',onFrame);
  source.removeEventListener('spindlkin:fullwidth-hud',onHud);
 };
}
