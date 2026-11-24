/** Full-width Explore + zoom-into-the-landscape Encounter (approved 2026-11-23).
 *
 * Presentation only. The game (spokemon-playable) still owns encounters,
 * taming, captures, Buddy XP, eggs and saves; standalone still owns sensors,
 * physics, FTMS/ERG and the TCX recorder. This layer listens to the events the
 * game already publishes and draws:
 *  - Explore: a 1920x720 2D pixel road, a 5-mile auto climb-zoom elevation
 *    profile the road rests on, a full-route mini-map (top right), and six
 *    readouts + message bar + menu in the bottom third.
 *  - Encounter: a camera push into the biome's scene painting over the same
 *    1920x720 area, with only the encounter readouts in the bottom third.
 * The original Illustrator artboards stay loaded (unchanged) underneath.
 * `?layout=artboard` shows them instead, for comparison. */
import './spindlkin-fullwidth.css';
import {BIOME_BACKGROUNDS,BIOME_GRADE_PALETTES} from './spindlkin-biome-visuals';
import {BIOME_LABEL,isBiomeId} from './spindlkin-biome-journey';
import type {BiomeId,BiomeTimeline} from './spindlkin-biome-journey';
import {loadSceneArt,encounterFraming} from './spindlkin-scenes';
import type {SceneArt} from './spindlkin-scenes';
import type {OverlayEncounterState} from './spindlkin-encounter-overlay';
import {getCurrentEncounterOverlayState} from './spindlkin-encounter-overlay';
import {SpindlkinRoadRenderer} from './spindlkin-road-renderer';
import {ascentTo,biomeAt,climbInFocus,elevationAt,findClimbs,gradeBucket,profileWindow,METERS_PER_MILE} from './spindlkin-route-view';
import type {Climb,RouteShape} from './spindlkin-route-view';
import {levelColorArtDataUri} from './pedalkin-pixel-art-loader';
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
 buddy:{name:string;speciesId:string|null;rarity:'common'|'uncommon'|'rare'|'mystic'|null;artSrc:string|null;level:number;egg:boolean;golden:boolean}|null;
 friendship:string;xpRatio:number;
 encounterInMeters:number|null;
 virtualShifting:boolean;gear:number|null;
};

const U=1920;            // design width; 1 u = screen width / 1920
const PROFILE_TOP=446;   // profile canvas top inside the 1080 screen
const PROFILE_H=274;
const PROFILE_BASE=PROFILE_H-10;
const PROFILE_SPAN=136;  // drawable height of the 5-mile profile
const CWID=4,COLUMNS=U/CWID;
const DEFAULT_MESSAGE='Cruising through Pinepath Trail. Stay steady to attract nearby Pedalkin.';
const RARITY_COLOR={common:'#8e9298',uncommon:'#3c7fd6',rare:'#e5b52a',mystic:'#9152d6'} as const;
const BIOME_STRIP:Record<BiomeId,string>={forest:'#6eac77',coast:'#6ba5d1',desert:'#d6a35e',mountain:'#7e92ba'};
const INK='#102f36',CREAM='#fcf0d6';
const FONT=(px:number)=>'bold '+px+'px "Pedalkin Minecraft", monospace';
const finite=(n:unknown):n is number=>typeof n==='number'&&Number.isFinite(n);
const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));
const u=(v:number)=>'calc(var(--u) * '+v.toFixed(2)+')';
const imagePath=(s:string)=>new URL(s.startsWith('/')?s.slice(1):s,document.baseURI).pathname;
const fmtClock=(s:number)=>{s=Math.max(0,Math.floor(s));return Math.floor(s/3600)+':'+String(Math.floor(s%3600/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');};
const titleCase=(s:string)=>s.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());

/** Fullwidth is the default presentation unless an artboard comparison is requested. */
export function fullwidthLayoutEnabled(params=new URLSearchParams(location.search)):boolean{
 if(params.get('layout')==='artboard')return false;
 const artboard=params.get('artboard')||'';
 return !['legacy','encounter-03'].includes(artboard)&&params.get('spokemonDynamic')!=='1';
}

export function mountSpindlkinFullwidth(options:{
 host:HTMLElement;
 active:()=>boolean;
 hitspots:{journal:HTMLElement|null;buddy:HTMLElement|null;stats:HTMLElement|null;save:HTMLElement|null;buddyArt:HTMLElement|null};
}){
 const {host,active}=options;
 host.dataset.pkFullwidth='true';
 const root=document.createElement('section');
 root.className='pk-fw';root.id='pk-fullwidth';root.hidden=true;
 root.dataset.scene='explore';
 root.setAttribute('aria-label','Spindlkin ride screen');
 root.innerHTML=`
 <div class="pk-fw-screen" data-pk-fw-screen>
  <canvas class="pk-fw-road" width="960" height="360" aria-label="Pixel road following your route" role="img"></canvas>
  <canvas class="pk-fw-sprites" width="1920" height="720" aria-hidden="true"></canvas>
  <canvas class="pk-fw-profile" width="1920" height="${PROFILE_H}" aria-label="Next five miles of elevation" role="img"></canvas>
  <div class="pk-fw-scene" aria-hidden="true">
   <img class="pk-fw-scene-bg" alt="">
   <div class="pk-fw-scene-shadow"></div>
   <img class="pk-fw-creature" alt="">
  </div>
  <div class="pk-fw-grade" role="status"><i></i><span class="pk-fw-grade-k">GRADE</span><span class="pk-fw-grade-v">—%</span></div>
  <div class="pk-fw-logo">SPINDLKIN</div>
  <canvas class="pk-fw-mini" width="420" height="132" aria-label="Full route map" role="img"></canvas>
  <div class="pk-fw-banner" role="status" aria-live="polite"></div>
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
  <div class="pk-fw-overlays" data-pk-fw-overlays></div>
  <div class="pk-fw-seam"></div>
  <div class="pk-fw-band pk-fw-explore-band" data-pk-fw-band="explore">
   <div class="pk-fw-tiles">
    <div class="pk-fw-tile" data-fw-tile="time"><div class="k">ELAPSED TIME</div><div class="v">0:00:00</div></div>
    <div class="pk-fw-tile" data-fw-tile="distance"><div class="k">DISTANCE</div><div class="v">0.00<em>MI</em></div></div>
    <div class="pk-fw-tile" data-fw-tile="ascent"><div class="k">ASCENT</div><div class="v">0<em>FT</em></div></div>
    <div class="pk-fw-tile" data-fw-tile="gear"><div class="k">VIRTUAL GEAR</div><div class="v">—</div></div>
    <div class="pk-fw-tile" data-fw-tile="heart"><div class="k">HEART RATE</div><div class="v">—<em>BPM</em></div></div>
    <div class="pk-fw-tile" data-fw-tile="power"><div class="k">POWER</div><div class="v">—<em>W</em></div></div>
   </div>
   <div class="pk-fw-lower">
    <div class="pk-fw-msgbar">
     <div class="pk-fw-bud" data-rarity="none"><div class="pk-fw-bud-line"><b class="pk-fw-bud-name">NO BUDDY YET</b><i class="pk-fw-bud-rarity"></i></div><small class="pk-fw-bud-xp-text"></small><div class="pk-fw-xp"><span></span></div></div>
     <div class="pk-fw-msg"><span class="pk-fw-msg-text"></span><span class="pk-fw-status"></span></div>
    </div>
    <div class="pk-fw-menu" role="group" aria-label="Menu">
     <div class="pk-fw-slot" data-fw-menu="journal"><span>JOURNAL</span></div>
     <div class="pk-fw-slot" data-fw-menu="buddy"><span>BUDDY</span></div>
     <div class="pk-fw-slot" data-fw-menu="stats"><span>STATS</span></div>
     <div class="pk-fw-slot pk-fw-save" data-fw-menu="save"><span>SAVE &amp; CLOSE</span></div>
    </div>
   </div>
  </div>
  <div class="pk-fw-band pk-fw-encounter-band" data-pk-fw-band="encounter">
   <div class="pk-fw-tiles pk-fw-tiles-5">
    <div class="pk-fw-tile" data-fw-etile="creature"><div class="k">WILD SPINDLKIN</div><div class="pk-fw-name"></div><div class="pk-fw-chips"><span class="pk-fw-chip-rarity"></span><span class="pk-fw-chip-temper"></span></div></div>
    <div class="pk-fw-tile" data-fw-etile="metric"><div class="k">POWER</div><div class="v">—<em>W</em></div></div>
    <div class="pk-fw-tile" data-fw-etile="target"><div class="k">RIDE AT</div><div class="v">—</div><div class="pk-fw-hint"></div></div>
    <div class="pk-fw-tile" data-fw-etile="taming"><div class="k">TAMING</div><div class="v">0<em>%</em></div><div class="pk-fw-meter"><span class="pk-fw-meter-tame"></span></div></div>
    <div class="pk-fw-tile" data-fw-etile="patience"><div class="k">PATIENCE</div><div class="v">90<em>S</em></div><div class="pk-fw-meter"><span class="pk-fw-meter-patience"></span></div></div>
   </div>
   <div class="pk-fw-gauge">
    <b class="pk-fw-gauge-k">POWER</b>
    <div class="pk-fw-track" role="meter" aria-label="Effort relative to taming target" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
     <i class="pk-fw-zone-low"></i><i class="pk-fw-zone-in"></i><i class="pk-fw-zone-high"></i>
     <em class="pk-fw-lab-low">BELOW</em><em class="pk-fw-lab-in">IN RANGE</em><em class="pk-fw-lab-high">ABOVE</em>
     <div class="pk-fw-mark"></div>
    </div>
   </div>
  </div>
 </div>`;
 host.append(root);
 const q=<T extends Element>(s:string)=>root.querySelector<T>(s)!;
 const screen=q<HTMLElement>('[data-pk-fw-screen]');
 const roadCanvas=q<HTMLCanvasElement>('.pk-fw-road');
 const profileCanvas=q<HTMLCanvasElement>('.pk-fw-profile'),pg=profileCanvas.getContext('2d')!;
 const miniCanvas=q<HTMLCanvasElement>('.pk-fw-mini'),mg=miniCanvas.getContext('2d')!;
 const scene=q<HTMLElement>('.pk-fw-scene'),sceneBg=q<HTMLImageElement>('.pk-fw-scene-bg');
 const creature=q<HTMLImageElement>('.pk-fw-creature'),shadow=q<HTMLElement>('.pk-fw-scene-shadow');
 const banner=q<HTMLElement>('.pk-fw-banner'),tamed=q<HTMLElement>('.pk-fw-tamed');
 const overlays=q<HTMLElement>('[data-pk-fw-overlays]');
 const road=new SpindlkinRoadRenderer(roadCanvas,q<HTMLCanvasElement>('.pk-fw-sprites'));
 void road.load();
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

 // ---- state ----
 let hud:FullwidthHud|null=null;
 let snapshot:OverlayEncounterState|null=null;
 let encounterFrame:FullwidthFrame|null=null;
 let current:'explore'|'encounter'='explore';
 let speciesShown:SpokemonSpecies|undefined;
 let shownRider=0,lastT=performance.now(),raf=0,vex=5;
 // Frame caps keep the main thread light on small machines: road 30 fps,
 // profile 15 fps, mini-map 4 fps (the rider moves a few pixels a second).
 let roadDue=0,profileDue=0,miniDue=0,roadDt=0,profileDt=0;
 let climbs:Climb[]=[],climbKey='';
 let w0:number|null=null,w1=0,vlo:number|null=null,vhi=0;
 let typedMessage='',typed=0;
 const profileTop=new Int16Array(U).fill(32767);
 let buddyArtKey='',buddyImage:HTMLImageElement|null=null;
 let sceneArt:SceneArt|null=null,zoomAnim=0,transitioning=false;
 let bannerTimer=0;

 const routeOf=(f:FullwidthFrame):RouteShape=>({samples:f.samples,totalMeters:f.totalMeters,biomeTimeline:f.biomeTimeline,biomeId:f.biomeId});
 const visible=()=>active()&&!root.hidden;

 // ---- explore: readouts ----
 const setTile=(key:string,label:string|null,value:string,unit='')=>{
  const tile=q<HTMLElement>('[data-fw-tile="'+key+'"]');
  if(label!==null)tile.querySelector('.k')!.textContent=label;
  const v=tile.querySelector('.v')!,html=unit?value+'<em>'+unit+'</em>':value;
  if(v.innerHTML!==html)v.innerHTML=html;
 };
 function paintExploreReadouts(h:FullwidthHud){
  const f=h.frame;
  setTile('time',null,fmtClock(f.elapsedSeconds||0));
  setTile('distance',null,((f.distanceMeters||0)/METERS_PER_MILE).toFixed(2),'MI');
  setTile('ascent',null,Math.round(ascentTo(routeOf(f),f.distanceMeters||0)*3.28084).toLocaleString('en-US'),'FT');
  // Virtual gear replaces cadence. If the ride is played by cadence or
  // speed, that metric takes this slot so the play metric is always shown.
  if(h.metric==='cadence')setTile('gear','CADENCE',finite(f.cadenceRpm)?String(Math.round(f.cadenceRpm)):'—','RPM');
  else if(h.metric==='speed')setTile('gear','SPEED',finite(f.speedMph)?f.speedMph.toFixed(1):'—','MPH');
  else setTile('gear','VIRTUAL GEAR',h.virtualShifting&&finite(h.gear)&&h.gear>=1&&h.gear<=24?String(Math.round(h.gear)).padStart(2,'0')+' / 24':'—');
  setTile('heart',null,finite(f.heartRateBpm)?String(Math.round(f.heartRateBpm)):'—','BPM');
  setTile('power',null,finite(f.powerWatts)?String(Math.round(f.powerWatts)):'—','W');
  const on=h.metric==='power'?'power':h.metric==='heart-rate'?'heart':h.metric==='cadence'||h.metric==='speed'?'gear':'';
  root.querySelectorAll<HTMLElement>('[data-fw-tile]').forEach(tile=>{
   const key=tile.dataset.fwTile||'';
   tile.classList.toggle('on',key===on);
   tile.dataset.metric=key===on?(h.metric==='heart-rate'?'heart':h.metric):'';
  });
  // Buddy block: name, rarity (border colour follows rarity), friendship XP.
  const bud=q<HTMLElement>('.pk-fw-bud');
  const b=h.buddy;
  q<HTMLElement>('.pk-fw-bud-name').textContent=b?b.name.toUpperCase():'NO BUDDY YET';
  const rarity=b?.egg?'EGG':b?.rarity?b.rarity.toUpperCase():'';
  q<HTMLElement>('.pk-fw-bud-rarity').textContent=rarity;
  bud.dataset.rarity=b?.egg?'egg':b?.rarity||'none';
  q<HTMLElement>('.pk-fw-bud-xp-text').textContent=b?h.friendship:'TAME A SPINDLKIN TO RIDE TOGETHER';
  q<HTMLElement>('.pk-fw-xp>span').style.width=(b?clamp(h.xpRatio,0,1)*100:0)+'%';
  // Message: the game's own line; its idle default becomes approach prompts
  // counting down to the already pre-rolled next encounter (timing unchanged).
  let want=h.message||'';
  if(want===DEFAULT_MESSAGE){
   const left=h.encounterInMeters;
   want=finite(left)&&left<=100?'A creature runs across the path in front of you!':
    finite(left)&&left<=300?'You see something in the distance...':
    finite(left)&&left<=600?'You hear rustling nearby...':
    'Cruising through '+titleCase(BIOME_LABEL[h.biome])+'. Stay steady to attract nearby Spindlkin.';
  }
  if(want!==typedMessage){typedMessage=want;typed=0;}
  const status=q<HTMLElement>('.pk-fw-status');
  status.textContent=h.status;status.dataset.state=h.statusState;
  const msg=q<HTMLElement>('.pk-fw-msg');
  msg.dataset.alert=String(/rustling|distance|runs across/i.test(want));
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

 // ---- explore: 5-mile auto climb-zoom profile (+ per-column top for the road) ----
 function drawProfile(h:FullwidthHud,dt:number){
  const f=h.frame,route=routeOf(f);
  pg.clearRect(0,0,U,PROFILE_H);profileTop.fill(32767);
  if(!Array.isArray(f.samples)||f.samples.length<2||!finite(f.totalMeters)||f.totalMeters<=0)return;
  const key=f.samples.length+'|'+f.totalMeters+'|'+f.samples[0]+'|'+f.samples[f.samples.length-1];
  if(key!==climbKey){climbs=findClimbs(route);climbKey=key;w0=null;vlo=null;}
  const L=Math.max(1000,f.totalMeters-(f.endless?0:200)),rider=clamp(shownRider,0,L);
  const focus=climbInFocus(climbs,rider);
  const target=profileWindow(L,rider,focus.climb,true);
  const k=1-Math.exp(-dt*2.2);
  if(w0===null){w0=target.start;w1=target.end;}else{w0+=(target.start-w0)*k;w1+=(target.end-w1)*k;}
  const a0=w0,a1=Math.max(a0+50,w1);
  const e:number[]=[],gr:number[]=[],bi:BiomeId[]=[];let lo=1e9,hi=-1e9;
  for(let i=0;i<COLUMNS;i++){const a=a0+(a1-a0)*i/COLUMNS,b=a0+(a1-a0)*(i+1)/COLUMNS,v=elevationAt(route,(a+b)/2);
   e.push(v);gr.push((elevationAt(route,b)-elevationAt(route,a))/Math.max(1,b-a)*100);bi.push(biomeAt(route,(a+b)/2));lo=Math.min(lo,v);hi=Math.max(hi,v);}
  const minSpan=target.zoomed?8:15,mid=(lo+hi)/2,tl=Math.min(lo,mid-minSpan/2),th=Math.max(hi,mid+minSpan/2);
  if(vlo===null){vlo=tl;vhi=th;}else{vlo+=(tl-vlo)*k;vhi+=(th-vhi)*k;}
  const base=PROFILE_BASE,top=base-PROFILE_SPAN,low=vlo,span=Math.max(1,vhi-vlo);
  const Y=(v:number)=>base-Math.max(6,Math.round((v-low)/span*(base-top)/2)*2);
  const X=(m:number)=>Math.round((m-a0)/(a1-a0)*U);
  const mark=(x:number,w:number,y:number)=>{const s=Math.max(0,Math.floor(x)),t=Math.min(U,Math.ceil(x+w));for(let i=s;i<t;i++)if(y<profileTop[i])profileTop[i]=y;};
  const ri=clamp(Math.floor((rider-a0)/(a1-a0)*COLUMNS),0,COLUMNS-1);
  for(let i=0;i<COLUMNS;i++){
   const x=i*CWID,y=Y(e[i]);
   pg.globalAlpha=i<ri?.25:.5;
   pg.fillStyle=BIOME_GRADE_PALETTES[bi[i]][gradeBucket(gr[i])];pg.fillRect(x,y,CWID,base-y);
   pg.globalAlpha=.5;pg.fillStyle=CREAM;pg.fillRect(x,y-3,CWID,3);mark(x,CWID,y-3);
   if(i>0){const yp=Y(e[i-1]);if(yp!==y){pg.fillRect(x,Math.min(y,yp)-3,3,Math.abs(y-yp)+3);mark(x,3,Math.min(y,yp)-3);}}
   pg.fillStyle=BIOME_STRIP[bi[i]];pg.fillRect(x,base,CWID,8);pg.globalAlpha=1;
  }
  const plate=(t:string,x:number,y:number,dark:boolean,fill?:string)=>{
   pg.font=FONT(20);const w=pg.measureText(t).width+18;x=clamp(x,4,U-w-4);
   pg.fillStyle=fill||(dark?INK:CREAM);pg.fillRect(x,y,w,28);pg.strokeStyle=INK;pg.lineWidth=2;pg.strokeRect(x+1,y+1,w-2,26);
   pg.fillStyle=dark?CREAM:INK;pg.textBaseline='top';pg.fillText(t,x+9,y+5);mark(x,w,y);return {x,w};
  };
  const zoomOn=target.zoomed;
  pg.font=FONT(18);
  const label=zoomOn?(focus.onClimb?'CLIMB ZOOM · ON CLIMB':'CLIMB ZOOM'):'NEXT 5 MI',lw=pg.measureText(label).width+16;
  pg.fillStyle=zoomOn?'#a33a2c':INK;pg.fillRect(U-lw,base-26,lw,26);mark(U-lw,lw,base-26);
  pg.fillStyle=CREAM;pg.textBaseline='top';pg.fillText(label,U-lw+8,base-22);
  const rx=ri*CWID,ry0=Y(e[ri]);pg.font=FONT(20);
  const tagT=(rider/METERS_PER_MILE).toFixed(2)+' mi',tagW=pg.measureText(tagT).width+18;
  const tagX=clamp(rx+10,4,U-tagW-4),tagY=Math.min(base-34,ry0+10);
  const endT=(a1/METERS_PER_MILE).toFixed(1)+' mi',endW=pg.measureText(endT).width+18;
  if(!(U-endW-10<tagX+tagW+6&&base-64<tagY+32))plate(endT,U-endW-10,base-64,false);
  const c=focus.climb;
  if(c&&c.endMeters>=a0&&c.startMeters<=a1){
   const colr=BIOME_GRADE_PALETTES[biomeAt(route,(c.startMeters+c.endMeters)/2)][gradeBucket(c.averageGrade)];
   const ft=Math.round((elevationAt(route,c.endMeters)-elevationAt(route,c.startMeters))*3.28084);
   const t=focus.onClimb?(rider>=c.endMeters-15?'CRESTING · '+Math.round(c.averageGrade)+'% CLIMB DONE':
     'CLIMBING '+Math.round(c.averageGrade)+'% · '+Math.max(.1,(c.endMeters-rider)/METERS_PER_MILE).toFixed(1)+' mi TO TOP'):
    'CLIMB '+Math.round(c.averageGrade)+'% · '+(c.lengthMeters/METERS_PER_MILE).toFixed(1)+' mi · +'+ft+' ft IN '+((c.startMeters-rider)/METERS_PER_MILE).toFixed(1)+' mi';
   pg.font=FONT(20);const pw=pg.measureText(t).width+18;
   let px=clamp((X(c.startMeters)+X(c.endMeters))/2-pw/2,4,U-pw-4);
   if(px<tagX+tagW+8&&px+pw>tagX-8&&Math.abs(base-36-tagY)<34)px=Math.min(U-pw-4,tagX+tagW+12);
   plate(t,px,base-36,false,colr);
  }
  pg.fillStyle=CREAM;pg.fillRect(rx-1,ry0-16,5,16);pg.fillStyle=INK;pg.fillRect(rx,ry0-15,3,14);mark(rx-6,15,ry0-16);
  pg.fillStyle=INK;pg.fillRect(rx-6,ry0-8,15,14);pg.fillStyle=CREAM;pg.fillRect(rx-3,ry0-5,9,8);
  plate(tagT,tagX,tagY,true);
  profileCanvas.dataset.windowStart=a0.toFixed(1);profileCanvas.dataset.windowEnd=a1.toFixed(1);
  profileCanvas.dataset.zoom=zoomOn?(focus.onClimb?'on-climb':'climb'):'next-5-mi';
  vex+=((focus.onClimb?6:5)-vex)*Math.min(1,dt*1.5);
 }
 // ---- full-route mini-map (top right, both scenes) ----
 // The route line and biome strip only change with the route: draw them once.
 const miniBase=document.createElement('canvas');miniBase.width=miniCanvas.width;miniBase.height=miniCanvas.height;
 let miniKey='',miniLo=0,miniSpan=1;
 function drawMini(f:FullwidthFrame){
  const iw=miniCanvas.width,ih=miniCanvas.height,x0=16,y0=44,w=iw-32,h=ih-70;
  const ok=Array.isArray(f.samples)&&f.samples.length>1&&finite(f.totalMeters)&&f.totalMeters>0;
  const route=routeOf(f),L=Math.max(1000,(f.totalMeters||0)-(f.endless?0:200));
  const key=ok?f.samples.length+'|'+f.totalMeters+'|'+f.samples[0]+'|'+f.samples[f.samples.length-1]+'|'+(f.biomeTimeline?.stops.length||0)+'|'+f.biomeId:'none';
  if(key!==miniKey){
   miniKey=key;const bg=miniBase.getContext('2d')!;bg.clearRect(0,0,iw,ih);
   bg.fillStyle='rgba(16,47,54,.9)';bg.fillRect(0,0,iw,ih);
   bg.fillStyle=CREAM;bg.fillRect(0,0,iw,5);bg.fillRect(0,ih-5,iw,5);bg.fillRect(0,0,5,ih);bg.fillRect(iw-5,0,5,ih);
   bg.font=FONT(18);bg.textBaseline='top';bg.fillText('FULL ROUTE',16,13);
   if(ok){
    let lo=1e9,hi=-1e9;const pts:number[]=[];
    for(let i=0;i<w;i++){const v=elevationAt(route,L*(i+.5)/w);pts.push(v);lo=Math.min(lo,v);hi=Math.max(hi,v);}
    miniLo=lo;miniSpan=Math.max(30,hi-lo);
    for(let i=0;i<w;i++){bg.fillStyle=BIOME_STRIP[biomeAt(route,L*(i+.5)/w)];bg.fillRect(x0+i,ih-19,1,5);}
    bg.fillStyle='#ffffff';let yp:number|null=null;
    for(let i=0;i<w;i++){const y=y0+h-Math.round((pts[i]-miniLo)/miniSpan*h);bg.fillRect(x0+i,y-1,1,3);
     if(yp!==null&&Math.abs(y-yp)>1)bg.fillRect(x0+i,Math.min(y,yp),1,Math.abs(y-yp));yp=y;}
   }
  }
  mg.clearRect(0,0,iw,ih);mg.drawImage(miniBase,0,0);
  if(!ok)return;
  const FY=(v:number)=>y0+h-Math.round((v-miniLo)/miniSpan*h),FX=(m:number)=>x0+Math.round(clamp(m/L,0,1)*(w-1));
  mg.font=FONT(18);mg.textBaseline='top';mg.fillStyle=CREAM;
  const rt=(clamp(shownRider,0,L)/METERS_PER_MILE).toFixed(1)+' / '+(L/METERS_PER_MILE).toFixed(1)+' mi';
  mg.fillText(rt,iw-16-mg.measureText(rt).width,13);
  mg.fillStyle='rgba(252,240,214,.8)';if(w0!==null)for(const m of [w0,w1])mg.fillRect(FX(m)-1,y0-2,2,h+4);
  const fx=FX(shownRider),fy=FY(elevationAt(route,shownRider));
  mg.fillStyle=INK;mg.fillRect(fx-6,fy-6,13,13);mg.fillStyle='#ffffff';mg.fillRect(fx-3,fy-3,7,7);
 }
 // ---- buddy art riding along (level colours for standard Buddies) ----
 function syncBuddyArt(h:FullwidthHud){
  const b=h.buddy;
  const want=b&&!b.egg&&b.artSrc?b.artSrc+'|'+(b.golden?'golden':'level-'+b.level):'';
  if(want===buddyArtKey)return;
  buddyArtKey=want;buddyImage=null;
  if(!want||!b?.artSrc)return;
  const img=new Image();img.decoding='async';
  const source=b.golden||!b.speciesId?Promise.resolve(imagePath(b.artSrc)):levelColorArtDataUri(b.artSrc,b.speciesId,b.level).catch(()=>imagePath(b.artSrc!));
  void source.then(src=>{if(buddyArtKey===want){img.src=src;buddyImage=img;}});
 }

 // ---- encounter: zoom into the biome painting ----
 const sceneBiome=():BiomeId=>{
  const s=snapshot?.biomeId;if(isBiomeId(s))return s;
  const shown=host.dataset.pkLastShownBiome;if(isBiomeId(shown))return shown;
  return hud?.biome||'forest';
 };
 type Framing={l:number;t:number;w:number;h:number};
 const exploreFraming=(a:SceneArt):Framing=>{const sc=Math.max(U/a.width,720/a.height);return {w:a.width*sc,h:a.height*sc,l:(U-a.width*sc)/2,t:(720-a.height*sc)/2};};
 const framingFor=(a:SceneArt)=>{const fr=encounterFraming(U,720,a,64);return {l:fr.imgLeft,t:fr.imgTop,w:fr.imgWidth,h:fr.imgHeight,f:fr};};
 const placeBg=(p:Framing)=>{sceneBg.style.left=u(p.l);sceneBg.style.top=u(p.t);sceneBg.style.width=u(p.w);sceneBg.style.height=u(p.h);};
 const ease=(t:number)=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
 function tween(a:Framing,b:Framing,ms:number,done:()=>void){
  cancelAnimationFrame(zoomAnim);
  const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if(reduce||ms<=0){placeBg(b);done();return;}
  const t0=performance.now();
  const step=()=>{const k=Math.min(1,(performance.now()-t0)/ms),e=ease(k);
   placeBg({l:a.l+(b.l-a.l)*e,t:a.t+(b.t-a.t)*e,w:a.w+(b.w-a.w)*e,h:a.h+(b.h-a.h)*e});
   if(k<1)zoomAnim=requestAnimationFrame(step);else done();};
  step();
 }
 function showBanner(text:string,ms:number){
  banner.textContent=text;banner.dataset.show='true';
  clearTimeout(bannerTimer);bannerTimer=window.setTimeout(()=>{banner.dataset.show='false';},ms);
 }
 function enterEncounter(){
  const biome=sceneBiome();
  root.dataset.scene='encounter';
  creature.classList.remove('pk-fw-pop');creature.style.opacity='0';shadow.style.opacity='0';
  tamed.hidden=true;transitioning=true;root.dataset.transition='in';
  window.setTimeout(()=>{if(current==='encounter'){root.dataset.encounterHud='true';paintEncounter();}},300);
  void loadSceneArt(biome).then(found=>{
   if(current!=='encounter')return;
   sceneArt=found;
   if(!sceneArt){finishEnter(null);return;}
   sceneBg.src=sceneArt.url;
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
   const size=f.spriteSize,cx=U/2,feet=720-f.feetFromBottom;
   creature.style.left=u(cx-size/2);creature.style.top=u(feet-size);creature.style.width=u(size);creature.style.height=u(size);
   shadow.style.left=u(cx-size*.3);shadow.style.top=u(feet-size*.04);shadow.style.width=u(size*.6);shadow.style.height=u(size*.08);
   shadow.style.opacity='1';
  }
  void creature.offsetWidth;creature.style.opacity='';creature.classList.add('pk-fw-pop');
  const name=(snapshot?.name||speciesShown?.name||'Spindlkin').toUpperCase();
  showBanner('A WILD '+name+' APPEARS!',2600);
  paintEncounter();
 }
 function leaveEncounter(){
  root.dataset.encounterHud='false';tamed.hidden=true;
  creature.classList.remove('pk-fw-pop');creature.style.opacity='0';shadow.style.opacity='0';
  banner.dataset.show='false';
  const a=sceneArt;
  root.dataset.scene='explore';
  if(!a||a.kind!=='scene'){scene.dataset.show='false';return;}
  transitioning=true;root.dataset.transition='out';
  window.setTimeout(()=>{
   tween(framingFor(a),exploreFraming(a),900,()=>{
    transitioning=false;root.dataset.transition='';
    if(current==='explore')scene.dataset.show='false';
   });
  },250);
 }
 let lastOutcome:string|null=null;
 function paintEncounter(){
  if(current!=='encounter')return;
  const s=snapshot,f=encounterFrame;
  const who=s?.name||speciesShown?.name||'Spindlkin';
  const art=s?.artSrc||speciesShown?.artSrc||'';
  const src=art?imagePath(art):'';
  if(src&&creature.dataset.src!==src){creature.dataset.src=src;creature.src=src;creature.alt=who+' original Spindlkin art';}
  q<HTMLElement>('.pk-fw-name').textContent=who.toUpperCase();
  const rarity=s?.rarity||null;
  const rChip=q<HTMLElement>('.pk-fw-chip-rarity');rChip.textContent=rarity?rarity.toUpperCase():'';rChip.dataset.rarity=rarity||'';rChip.hidden=!rarity;
  const temperament=(s?.temperament||speciesShown?.personality||'').toUpperCase();
  const tChip=q<HTMLElement>('.pk-fw-chip-temper');tChip.textContent=temperament;tChip.hidden=!temperament;
  const unit=s?.unit||'W';
  const metricLabel=unit==='RPM'?'CADENCE':unit==='MPH'?'SPEED':unit==='BPM'?'HEART RATE':'POWER';
  const metricTile=q<HTMLElement>('[data-fw-etile="metric"]');
  metricTile.querySelector('.k')!.textContent=metricLabel;
  metricTile.dataset.metric=unit==='RPM'?'cadence':unit==='MPH'?'speed':unit==='BPM'?'heart':'power';
  q<HTMLElement>('.pk-fw-gauge-k').textContent=metricLabel;
  const reading=unit==='RPM'?f?.cadenceRpm:unit==='MPH'?f?.speedMph:unit==='BPM'?f?.heartRateBpm:f?.powerWatts;
  const measured=finite(reading)?reading:finite(s?.effort)?s!.effort:null;
  metricTile.querySelector('.v')!.innerHTML=(measured===null?'—':unit==='MPH'?measured.toFixed(1):String(Math.round(measured)))+'<em>'+unit+'</em>';
  const low=finite(s?.targetMin)?s!.targetMin:0,high=finite(s?.targetMax)?s!.targetMax:0,hasTarget=high>low;
  const targetTile=q<HTMLElement>('[data-fw-etile="target"]');
  targetTile.querySelector('.v')!.innerHTML=hasTarget?Math.round(low)+'–'+Math.round(high)+'<em>'+unit+'</em>':'—';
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
  const gap=zone==='below'?low-effort:zone==='above'?effort-high:0;
  const amount=unit==='MPH'?gap.toFixed(1):String(Math.max(1,Math.ceil(gap)));
  q<HTMLElement>('.pk-fw-hint').textContent=zone==='below'?'PUSH ▲ +'+amount+' '+unit:zone==='above'?'EASE UP ▼ −'+amount+' '+unit:
   zone==='in'?(s?.targetMotion==='rising'?'FOLLOW IT ▲':s?.targetMotion==='falling'?'FOLLOW IT ▼':'HOLD IT ✓'):'';
  const trust=clamp(finite(s?.trust)?s!.trust:0,0,100);
  q<HTMLElement>('[data-fw-etile="taming"] .v').innerHTML=Math.floor(trust)+'<em>%</em>';
  q<HTMLElement>('.pk-fw-meter-tame').style.width=trust+'%';
  const pMax=Math.max(1,finite(s?.patienceMax)?s!.patienceMax:90),pat=clamp(finite(s?.patience)?s!.patience:pMax,0,pMax);
  q<HTMLElement>('[data-fw-etile="patience"] .v').innerHTML=Math.ceil(pat)+'<em>S</em>';
  q<HTMLElement>('.pk-fw-meter-patience').style.width=(pat/pMax*100)+'%';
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
  }else if(outcome==='escaped'&&lastOutcome!=='escaped')showBanner(who.toUpperCase()+' WANDERED OFF...',2400);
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
   const v=finite(f.speedMph)&&f.running!==false?f.speedMph/2.236936:0;
   if(Math.abs(target-shownRider)>250)shownRider=target;
   else shownRider+=v*dt+(target-shownRider)*Math.min(1,dt*2);
   roadDt+=dt;profileDt+=dt;
   if((current==='explore'||transitioning)&&now>=roadDue){
    // Stopped: only the clouds drift, so 10 fps is plenty.
    roadDue=now+1000/(v>.2||transitioning?30:10);
    road.setSeed(finite(f.routeSeed)?f.routeSeed:Math.round((f.totalMeters||0)+(f.samples?.[0]||0)));
    if(now>=profileDue){profileDue=now+1000/15;drawProfile(h,profileDt);profileDt=0;}
    road.render({route:routeOf(f),riderMeters:shownRider,dt:roadDt,cadenceRpm:finite(f.cadenceRpm)&&f.running!==false?f.cadenceRpm:0,
     speedMps:v,buddy:buddyImage,verticalExaggeration:vex,profileTop,profileTopOffset:PROFILE_TOP});
    roadDt=0;
    // Measured invariants (read by the browser tests): the road and the
    // ground objects never overlap what the profile draws.
    root.dataset.roadBottom=String(road.lastRoadBottom);
    root.dataset.roadProfileGap=Number.isFinite(road.lastProfileGap)?road.lastProfileGap.toFixed(1):'';
    root.dataset.propCount=String(road.lastPropCount);
    root.dataset.foregroundCount=String(road.lastForegroundCount);root.dataset.riderHidden=String(road.lastRiderHidden);
    root.dataset.propProfileOverlap=Number.isFinite(road.lastPropOverlap)?road.lastPropOverlap.toFixed(1):'';
   }
   if(now>=miniDue){miniDue=now+250;drawMini(f);}
   typeMessage(dt);
  }
  raf=requestAnimationFrame(frameLoop);
 }
 const kick=()=>{if(!raf&&visible()){lastT=performance.now();raf=requestAnimationFrame(frameLoop);}};

 // ---- data in ----
 const onHud=(event:Event)=>{
  const detail=(event as CustomEvent<FullwidthHud>).detail;
  if(!detail||!detail.frame)return;
  hud=detail;
  screen.style.setProperty('--pk-fw-biome',BIOME_BACKGROUNDS[detail.biome]||INK);
  root.style.backgroundColor=BIOME_BACKGROUNDS[detail.biome]||INK;
  const g=detail.frame.gradePercent;
  const gb=q<HTMLElement>('.pk-fw-grade');
  gb.querySelector('.pk-fw-grade-v')!.textContent=finite(g)?((g>=0?'+':'')+(Math.abs(g)<.05?0:g).toFixed(1)+'%'):'—%';
  (gb.querySelector('i') as HTMLElement).style.background=finite(g)?BIOME_GRADE_PALETTES[detail.biome][gradeBucket(g)]:CREAM;
  paintExploreReadouts(detail);
  syncBuddyArt(detail);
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
 if(typeof ResizeObserver==='function')new ResizeObserver(()=>{q<HTMLElement>('.pk-fw-msg-text').textContent='';}).observe(screen);

 function setScene(next:'explore'|'encounter',species?:SpokemonSpecies){
  const changed=next!==current||next==='encounter'&&species?.id!==speciesShown?.id;
  if(!changed){paintEncounter();return;}
  const previous=current;current=next;
  if(next==='encounter'){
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
  overlayParent:overlays,
  setScene,setActive,
  isTransitioning:()=>transitioning,
 };
}
