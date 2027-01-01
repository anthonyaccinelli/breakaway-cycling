/** Classic in first person (owner, Jan 1: "bring back first person in classic"). An option beside the
 *  elevation profile, kept on this device: the same road, handlebars and HUD as Pedalborn and
 *  Spindlkin. In a workout the HUD's route becomes the workout, with its target bottom left.
 *  Presentation only: it reads the ride and never changes it. The road modules are Pedalborn's own,
 *  loaded the first time it is switched on. Lives in a shadow root, clear of the site's styles.
 */
import {createCornerHud,drawCornerRoute,drawCornerWorkout} from './corner-hud.js';

type Point={distance:number;elevation:number};
type Snapshot={name:string;remaining:string;target:number|null;done:boolean;next:string;left:string;coachShort:string};
type Plan={segments:{minutes:number;low:number;high:number;color:string}[];progress:number;index:number};
export type FirstPersonBridge={
 route():{points:readonly Point[];name:string;endless:boolean}|null;
 running():boolean;
 /** Metres along the route, and metres ridden this ride. */
 distance():number;ridden():number;
 /** Metres per second. */
 speed():number;
 cadence():number|null;power():number|null;heartRate():number|null;grade():number;
 /** The virtual gear, or null without virtual gears. */
 gear():number|null;
 seconds():number;ascentFeet():number;
 workout():Snapshot|null;plan():Plan|null;
 act(name:'down'|'up'|'skip'|'end'):void;
};
export const CLASSIC_VIEW_KEY='spokebound.classic-view.v2',SCENERY_KEY='spokebound.classic-scenery.v1';
export const SCENERY=['forest','coast','desert','mountain'] as const;
const SPEED_SCALE=2.5,ENDLESS_WINDOW=10*1609.344,MILE=1609.344;
const asset=(file:string)=>'/api/cycle-quest?asset='+encodeURIComponent(file);
const read=(key:string)=>{try{return localStorage.getItem(key)||'';}catch{return '';}};
const write=(key:string,value:string)=>{try{localStorage.setItem(key,value);}catch{/* A private window keeps it for this visit. */}};

/** The road's own route shape: an elevation every 10 m. */
export function roadShape(points:readonly Point[],biome:string){
 const total=Math.max(1,points.at(-1)?.distance||0),n=Math.max(2,Math.ceil(total/10)+1),samples=new Array<number>(n);
 let j=0;
 for(let i=0;i<n;i++){
  const d=i/(n-1)*total;
  while(j<points.length-2&&points[j+1].distance<d)j++;
  const a=points[j],b=points[Math.min(points.length-1,j+1)],t=Math.max(0,Math.min(1,(d-a.distance)/Math.max(.001,b.distance-a.distance)));
  samples[i]=a.elevation+(b.elevation-a.elevation)*t;
 }
 return {samples,totalMeters:total,biomeId:biome,biomeStops:[{from:0,biome}]};
}
/** A route keeps its scenery: picked from its name and height until the rider chooses one. */
export function sceneryFor(choice:string,name:string,height:number):string{
 if((SCENERY as readonly string[]).includes(choice))return choice;
 let h=Math.round(height*10)|0;for(const c of name)h=Math.imul(h^c.charCodeAt(0),16777619);
 return SCENERY[(h>>>0)%SCENERY.length];
}
/** Watts against a workout's target: within 5% is good. */
export const wattsState=(watts:number|null,target:number|null):''|'good'|'low'|'high'=>
 watts===null||target===null?'':Math.abs(watts-target)<=target*.05?'good':watts<target?'low':'high';

const CSS=`
:host{display:none}
:host([data-on]){display:block!important;position:relative!important;flex:1 1 auto!important;min-height:360px!important;order:-3!important;overflow:hidden!important;border-radius:12px!important;background:#98c4ca!important}
:host(:fullscreen){border-radius:0!important}
.stage{position:absolute;inset:0;overflow:hidden}
.road{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}
.loading{position:absolute;inset:45% 0 auto;margin:0;text-align:center;color:#fff}
.type{font-family:'Jersey 10','VT323',monospace;line-height:1;color:#fff;--o:3px;text-shadow:var(--o) 0 0 #0c1424,calc(var(--o)*-1) 0 0 #0c1424,0 var(--o) 0 #0c1424,0 calc(var(--o)*-1) 0 #0c1424,
 var(--o) var(--o) 0 #0c1424,calc(var(--o)*-1) var(--o) 0 #0c1424,var(--o) calc(var(--o)*-1) 0 #0c1424,calc(var(--o)*-1) calc(var(--o)*-1) 0 #0c1424}
.work{position:absolute;z-index:7;left:40px;bottom:28px;display:flex;flex-direction:column;gap:6px;font-size:34px;pointer-events:none}
.work b{font-weight:400;font-size:52px}
.coach{position:absolute;z-index:7;left:30%;right:34%;top:34px;margin:0;text-align:center;text-wrap:balance;font-size:38px;color:#ffe14a;pointer-events:none}
.tools{position:absolute;z-index:8;right:24px;top:0;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;opacity:0;transition:opacity .2s}
.stage[data-awake] .tools,.tools:focus-within{opacity:1}
.stage:not([data-awake]) .tools:not(:focus-within){pointer-events:none}
.tools button{min-height:40px;padding:0 14px;border:0;border-radius:8px;background:rgb(6 11 32 / 85%);color:#fff;font:400 24px/1 'Jersey 10','VT323',monospace;cursor:pointer}
.tools button:is(:hover,:focus-visible){background:#2a3570;outline:2px solid #ffe777}
[hidden]{display:none!important}`;

export function mountClassicFirstPerson(bridge:FirstPersonBridge){
 const host=document.createElement('section');host.id='classicFirstPerson';host.setAttribute('aria-label','First person ride view');
 const shadow=host.attachShadow({mode:'open'});
 shadow.innerHTML='<style>'+CSS+'</style><div class="stage"><canvas class="road" role="img" aria-label="The road over your handlebars"></canvas>'+
  '<p class="loading type">Loading the road...</p><p class="coach type" aria-live="polite"></p><div class="work type" hidden><b></b><span data-w="now"></span><span data-w="next"></span></div>'+
  '<div class="tools"><button type="button" data-t="down" aria-label="Make targets 5% easier">−5%</button><button type="button" data-t="up" aria-label="Make targets 5% harder">+5%</button>'+
  '<button type="button" data-t="skip">Skip</button><button type="button" data-t="end">End workout</button><button type="button" data-t="scenery"></button><button type="button" data-t="full">Full screen</button></div></div>';
 const q=<T extends Element>(s:string)=>shadow.querySelector<T>(s)!;
 const stage=q<HTMLElement>('.stage'),canvas=q<HTMLCanvasElement>('.road'),loading=q<HTMLElement>('.loading'),coach=q<HTMLElement>('.coach'),work=q<HTMLElement>('.work'),tools=q<HTMLElement>('.tools');
 const corner=createCornerHud(stage);
 const rc=()=>(globalThis as unknown as {RideCharacter?:{kit?():string[];gearTier?(part:string):number}}).RideCharacter;
 const toggle=document.createElement('button');toggle.type='button';toggle.id='classicViewToggle';
 const text=(el:Element,value:string)=>{if(el.textContent!==value)el.textContent=value;};

 // ---- The road, loaded once
 // eslint-disable-next-line @typescript-eslint/no-explicit-any
 let road:any=null,view:any=null,bars:unknown=null,loaded:Promise<void>|null=null;
 const load=()=>loaded||=(async()=>{
  try{
   const [rv,fp,art]=await Promise.all(['road-view.js','road-fpv.js','rider-fpv-art.js'].map(f=>import(/* @vite-ignore */asset(f))));
   view=rv;bars=art.TIER_BARS;
   road=new fp.FirstPersonRoad(canvas,(path:string)=>rv.roadAssetUrl('road/'+path),{width:480,height:270,view:180});
   road.setRider(art.RIDER_ART);road.barsDown=true;size='';
  }catch(error){loaded=null;text(loading,'The road could not load. The elevation profile still works.');console.warn(error);}
 })();
 (globalThis as unknown as {LevelRing?:{mount(h:HTMLElement,o:object):unknown}}).LevelRing?.mount(stage,{theme:'hud',left:24,top:24});

 // ---- On and off
 let on=read(CLASSIC_VIEW_KEY)==='first-person';
 const riding=()=>document.body.dataset.rideExperience==='classic'&&document.body.dataset.breakawayScreen==='ride';
 const hiddenByUs=new Set<HTMLElement>();
 function layout(){
  const content=document.querySelector<HTMLElement>('#screenRide .ride-screen-content'),controls=document.querySelector<HTMLElement>('#screenRide .sc-ride-controls');
  const show=on&&riding();
  if(content&&riding()){
   if(host.parentElement!==content)content.prepend(host);
   if(controls&&toggle.parentElement!==controls)controls.querySelector('.sc-ride-control-label')?.after(toggle);
  }
  host.toggleAttribute('data-on',show);
  const shown=on?'Elevation profile':'First person';text(toggle,shown);toggle.setAttribute('aria-label',on?'Show the elevation profile':'Ride in first person');
  // Inline and important, since the ride screen's own sheets mark display !important.
  const gone=show?['profileSection','workoutHud','inspectReset'].map(id=>document.getElementById(id)).concat(Array.from(document.querySelectorAll<HTMLElement>('#screenRide :is(.cc-status,.ride-dashboard)'))):[];
  for(const el of gone)if(el&&!hiddenByUs.has(el)){el.style.setProperty('display','none','important');hiddenByUs.add(el);}
  if(!show){for(const el of hiddenByUs)el.style.removeProperty('display');hiddenByUs.clear();}
  return show;
 }
 function setOn(next:boolean){on=next;write(CLASSIC_VIEW_KEY,on?'first-person':'profile');if(on)void load();else if(document.fullscreenElement===host)void document.exitFullscreen();layout();}
 toggle.addEventListener('click',()=>setOn(!on));
 let scenery=read(SCENERY_KEY),biome='forest',awake=0;
 stage.addEventListener('pointermove',()=>{stage.dataset.awake='';clearTimeout(awake);awake=window.setTimeout(()=>{delete stage.dataset.awake;},3000);});
 tools.addEventListener('click',event=>{
  const t=(event.target as HTMLElement).closest('button')?.dataset.t;
  if(t==='full'){if(document.fullscreenElement)void document.exitFullscreen();else void host.requestFullscreen?.();}
  else if(t==='scenery'){scenery=SCENERY[(SCENERY.indexOf(biome as typeof SCENERY[number])+1)%SCENERY.length];write(SCENERY_KEY,scenery);shapeKey='';}
  else if(t)bridge.act(t as 'down'|'up'|'skip'|'end');
 });

 // ---- Each frame
 let size='',shape:ReturnType<typeof roadShape>|null=null,shapeKey='',climbs:unknown=null,shown:number|null=null,last=0,due=0,mapDue=0,win:{start:number;end:number}|null=null;
 function fit(){
  const r=stage.getBoundingClientRect(),key=Math.round(r.width)+'x'+Math.round(r.height);
  if(!r.width||key===size||!road)return;size=key;
  road.resize({width:480,height:Math.max(200,Math.min(330,Math.round(480*r.height/r.width))),view:180});
  tools.style.top=corner.el.querySelector('.ch-box')!.getBoundingClientRect().bottom-r.top+12+'px';
 }
 function drawMap(dt:number,endless:boolean){
  const plan=bridge.plan(),c=corner.canvas;
  if(plan){const w=bridge.workout();drawCornerWorkout(c,{...plan,label:w&&!w.done?w.left+' left':''});c.setAttribute('aria-label','Your workout');c.dataset.shows='workout';return;}
  c.setAttribute('aria-label','Your route');c.dataset.shows='route';
  if(!shape||!view)return;
  const s=shape,rider=shown||0,total=s.totalMeters;
  const focus=view.categorizedClimbInFocus(climbs,rider);
  const start=endless?Math.max(0,Math.min(total-ENDLESS_WINDOW,rider-2*MILE)):0,base={start,end:endless?Math.min(total,start+ENDLESS_WINDOW):total};
  const to=focus?view.climbMapWindow(focus.climb,rider,total):base,k=win?1-Math.exp(-dt*3):1;
  win=win?{start:win.start+(to.start-win.start)*k,end:win.end+(to.end-win.end)*k}:{...to};
  const miles=focus?Math.max(0,(focus.onClimb?focus.climb.endMeters:focus.climb.startMeters)-rider)/MILE:0;
  drawCornerRoute(c,{elevation:m=>view.elevationAt(s,m),color:(m,g)=>view.roadGradeColor(view.biomeAt(s,m),g)},{start:win!.start,end:Math.max(win!.start+100,win!.end),rider,zoomed:win!.end-win!.start<(base.end-base.start)*.95,
   label:focus?String(view.climbCategoryLabel(focus.category)).replace('CAT','Cat').replace('CLIMB','climb')+(focus.onClimb?', ':' in ')+miles.toFixed(1)+' mi'+(focus.onClimb?' to top':''):''});
 }
 function frame(t:number){
  requestAnimationFrame(frame);
  if(t<due)return;due=t+33;
  if(!layout()||document.hidden){last=t;return;}
  const dt=Math.min(.25,Math.max(0,(t-(last||t))/1000));last=t;
  const r=bridge.route(),running=bridge.running(),watts=bridge.power(),w=bridge.workout(),target=w&&!w.done?w.target:null;
  const total=r?.points.at(-1)?.distance||0;
  corner.update({watts,heartRate:bridge.heartRate(),grade:bridge.grade(),gear:bridge.gear(),cadence:bridge.cadence(),wattsState:wattsState(watts,target),
   seconds:bridge.seconds(),meters:bridge.ridden(),metersLeft:w||!r||r.endless?null:total-bridge.distance(),ascentFeet:bridge.ascentFeet()});
  work.hidden=!w;
  if(w){text(work.querySelector('b')!,w.done?'Workout complete':w.target===null?'Free ride':'Target '+w.target+' W');
   text(work.querySelector('[data-w=now]')!,w.done?'Keep riding, or finish':w.remaining+' '+w.name);text(work.querySelector('[data-w=next]')!,w.done?'':w.next);}
  text(coach,w?.coachShort||'');
  tools.querySelectorAll<HTMLElement>('[data-t=down],[data-t=up],[data-t=skip],[data-t=end]').forEach(b=>{b.hidden=!w||w.done;});
  void load();
  if(!road||!r||r.points.length<2)return;
  fit();
  const key=[r.name,r.points.length,total,r.points[0].elevation,scenery].join('|');
  if(key!==shapeKey){
   shapeKey=key;biome=sceneryFor(scenery,r.name,r.points[0].elevation);
   shape=roadShape(r.points,biome==='desert'?'redrock':biome);climbs=view.findClimbs(shape);win=null;mapDue=0;
   text(tools.querySelector('[data-t=scenery]')!,'Scenery: '+biome);
  }
  const actual=Math.max(0,Math.min(total,bridge.distance())),speed=running?Math.max(0,bridge.speed()):0;
  // Glide between telemetry updates; snap after a jump.
  if(shown===null||Math.abs(actual-shown)>200)shown=actual;else shown+=speed*dt+(actual-shown)*Math.min(1,dt*.8);
  road.setSeed(Math.round(r.points[0].elevation*10)^r.name.length);
  road.still=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const kit=rc()?.kit?.();if(kit)road.wear(kit);
  road.fitBars(rc()?.gearTier?.('handlebars')??-1,bars);
  const live=road.render({route:shape,riderMeters:shown,dt,cadenceRpm:running?bridge.cadence()||0:0,speedMps:speed,speedScale:SPEED_SCALE});
  loading.hidden=!!live;host.dataset.road=live?'live':'loading';
  if(t>=mapDue){drawMap(.25,r.endless);mapDue=t+250;}
 }
 requestAnimationFrame(frame);
 return {setOn,get on(){return on;}};
}
