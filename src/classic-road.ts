/** Classic's road view (Dec 28): Pedalborn's pixel road, from the side or over the handlebars,
 *  as an option in place of the elevation profile. Riders choose BARS (the profile, and the
 *  workout chart in a workout) or ROAD; the choice is kept on this device. In a workout with
 *  ROAD on, the workout panel becomes a strip under the road and the coach's prompts show on
 *  the road. The renderers are Pedalborn's own modules (cycle-quest/road-view.js and
 *  road-fpv.js), loaded the first time ROAD is chosen. Presentation only: never changes the ride.
 */
import './classic-road.css';

export type ClassicView='bars'|'road';
export type RoadCamera='side'|'first';
export type ClassicRoadBridge={
 /** Route points, metres from the start. */
 route():{points:readonly {distance:number;elevation:number}[];name:string}|null;
 distance():number;
 /** Metres per second. */
 speed():number;
 cadence():number;
 power():number|null;
 ftp():number;
 running():boolean;
};
export const CLASSIC_VIEW_KEY='spokebound.classic-view.v1';
export const ROAD_CAMERA_KEY='spokebound.classic-road-camera.v1';
/** The road scrolls faster than real life so riding feels quick; distance and grade stay exact (Pedalborn's value). */
const SPEED_SCALE=2.5;
const SKY_TOP:Record<string,string>={coast:'#3f8fd0',desert:'#5d9fd6',forest:'#4f98ad',mountain:'#4f7cc4'};
/** Real settings only; the placeholder biomes reuse their art. */
export const BIOMES=['forest','coast','desert','mountain'] as const;
export type Scenery='random'|typeof BIOMES[number];
export const SCENERY_KEY='spokebound.classic-road-scenery.v1';
/** The renderer's biome for each scenery: its desert art is the 'redrock' biome (road-view.js BIOMES). */
export const RENDER_BIOME:Record<string,string>={forest:'forest',coast:'coast',desert:'redrock',mountain:'mountain'};
const CUE_EVENT='spokebound:workout-cue',VIEW_EVENT='spokebound:classic-view';
const asset=(file:string)=>'/api/cycle-quest?asset='+encodeURIComponent(file);

const read=<T extends string>(key:string,allowed:readonly T[],fallback:T):T=>{
 try{const v=localStorage.getItem(key) as T|null;return v&&allowed.includes(v)?v:fallback;}catch{return fallback;}
};
const write=(key:string,value:string)=>{try{localStorage.setItem(key,value);}catch{/* A private window keeps it for this visit. */}};
/** The rider's scenery choice, or a random one when they left it on Random. */
export function pickScenery(choice:Scenery,random:()=>number=Math.random):string{
 return choice==='random'?BIOMES[Math.min(BIOMES.length-1,Math.floor(random()*BIOMES.length))]:choice;
}
/** The road renderers' route shape: elevations every 10 m. */
export function roadShape(points:readonly {distance:number;elevation:number}[],biome:string){
 const total=Math.max(1,points.at(-1)?.distance||0),n=Math.max(2,Math.ceil(total/10)+1),samples=new Array<number>(n);
 let j=0;
 for(let i=0;i<n;i++){
  const d=i/(n-1)*total;
  while(j<points.length-2&&points[j+1].distance<d)j++;
  const a=points[j],b=points[Math.min(points.length-1,j+1)],span=Math.max(.001,b.distance-a.distance),f=Math.max(0,Math.min(1,(d-a.distance)/span));
  samples[i]=a.elevation+(b.elevation-a.elevation)*f;
 }
 return {samples,totalMeters:total,biomeId:biome,biomeStops:[{from:0,biome}]};
}

export function mountClassicRoad(bridge:ClassicRoadBridge):{setView(view:ClassicView):void;view():ClassicView}{
 let view=read<ClassicView>(CLASSIC_VIEW_KEY,['bars','road'],'bars');
 let camera=read<RoadCamera>(ROAD_CAMERA_KEY,['side','first'],'side');
 // Random unless the rider picks one; Random rolls again for each new route (not as an endless route grows).
 let scenery=read<Scenery>(SCENERY_KEY,['random',...BIOMES],'random'),biome=pickScenery(scenery),biomeFor='';
 const panel=document.createElement('section');
 panel.id='classicRoad';panel.className='cr-road';panel.setAttribute('aria-label','Road view');
 panel.innerHTML='<div class="cr-road-stage" role="img" aria-label="Your rider on the route">'+
  '<canvas class="cr-road-world"></canvas><canvas class="cr-road-sprites"></canvas><canvas class="cr-road-fpv" hidden></canvas>'+
  '<p class="cr-road-loading">Loading the road…</p><p class="cr-road-prompt" aria-live="polite"></p></div>'+
  '<div class="cr-road-bar"><div class="cr-road-info"><strong data-road="grade">0.0%</strong><span data-road="climb"></span></div>'+
  '<div class="cr-road-tools"><div class="cr-view-switch" role="group" aria-label="Ride view">'+
  '<button type="button" data-view="bars">Bars</button><button type="button" data-view="road">Road</button></div>'+
  '<button type="button" data-camera aria-label="Show the road in first person">1st person</button>'+
  '<label class="cr-scenery">Scenery <select data-scenery><option value="random">Random</option><option value="forest">Forest</option>'+
  '<option value="coast">Coast</option><option value="desert">Desert</option><option value="mountain">Mountain</option></select></label></div></div>';
 const stage=panel.querySelector<HTMLElement>('.cr-road-stage')!,
  world=panel.querySelector<HTMLCanvasElement>('.cr-road-world')!,
  sprites=panel.querySelector<HTMLCanvasElement>('.cr-road-sprites')!,
  fpvCanvas=panel.querySelector<HTMLCanvasElement>('.cr-road-fpv')!,
  loading=panel.querySelector<HTMLElement>('.cr-road-loading')!,
  prompt=panel.querySelector<HTMLElement>('.cr-road-prompt')!,
  cameraButton=panel.querySelector<HTMLButtonElement>('[data-camera]')!;
 // The way into ROAD from BARS: a button beside Overlay in the elevation profile's header.
 const profileButton=document.createElement('button');
 profileButton.type='button';profileButton.className='cr-road-open';profileButton.textContent='Road view';
 profileButton.setAttribute('aria-label','Show the road instead of the elevation profile');
 const placeProfileButton=()=>{
  const actions=document.querySelector('#profileSection .profile-heading-actions');
  if(actions&&profileButton.parentElement!==actions)actions.prepend(profileButton);
 };
 const placePanel=()=>{
  const profile=document.getElementById('profileSection');
  if(profile?.parentElement&&panel.nextElementSibling!==profile)profile.parentElement.insertBefore(panel,profile);
 };

 // Pedalborn's renderers, loaded once.
 type Mods={RoadRenderer:any;FirstPersonRoad:any;RIDER_ART:any;roadAssetUrl:(f:string)=>string;gradeAt:(r:unknown,m:number)=>number;riderX:number};
 let mods:Mods|null=null,loadingMods:Promise<void>|null=null,road:any=null,fpv:any=null,failed='';
 function load(){
  return loadingMods||=(async()=>{
   try{
    const [rv,fp,art]=await Promise.all([
     import(/* @vite-ignore */asset('road-view.js')),
     import(/* @vite-ignore */asset('road-fpv.js')),
     import(/* @vite-ignore */asset('rider-fpv-art.js'))
    ]);
    mods={RoadRenderer:rv.RoadRenderer,FirstPersonRoad:fp.FirstPersonRoad,RIDER_ART:art.RIDER_ART,roadAssetUrl:rv.roadAssetUrl,gradeAt:rv.gradeAt,riderX:rv.ROAD_RIDER.x/rv.ROAD_RIDER.width*640};
    road=new mods.RoadRenderer(world,sprites,mods.roadAssetUrl);
   }catch(error){failed='The road could not load. Bars still work.';console.warn(error);}
   due=0;
  })();
 }
 function firstPerson(){
  if(!mods)return null;
  if(!fpv){fpv=new mods.FirstPersonRoad(fpvCanvas,(path:string)=>mods!.roadAssetUrl('road/'+path));fpv.setRider(mods.RIDER_ART);}
  return fpv;
 }

 function setView(next:ClassicView,remember=true){
  view=next==='road'?'road':'bars';
  if(remember)write(CLASSIC_VIEW_KEY,view);
  document.body.dataset.classicView=view;
  panel.querySelectorAll<HTMLButtonElement>('[data-view]').forEach(b=>{const on=b.dataset.view===view;b.classList.toggle('cr-on',on);b.setAttribute('aria-pressed',String(on));});
  if(view==='road'){placePanel();void load();}
  shown=null;fit='';due=0;
  document.dispatchEvent(new CustomEvent('spokebound:classic-view-changed',{detail:{view}}));
 }
 function setCamera(next:RoadCamera,remember=true){
  camera=next==='first'?'first':'side';
  if(remember)write(ROAD_CAMERA_KEY,camera);
  const first=camera==='first';
  fpvCanvas.hidden=!first;world.hidden=sprites.hidden=first;stage.dataset.shot=camera;
  cameraButton.textContent=first?'Side view':'1st person';
  cameraButton.setAttribute('aria-label',first?'Show the road from the side':'Show the road in first person');
  fit='';due=0;
 }
 panel.addEventListener('click',event=>{
  const b=(event.target as HTMLElement).closest('button');if(!b)return;
  if(b.dataset.view)setView(b.dataset.view as ClassicView);
  else if(b.hasAttribute('data-camera'))setCamera(camera==='first'?'side':'first');
 });
 const sceneryPick=panel.querySelector<HTMLSelectElement>('[data-scenery]')!;
 sceneryPick.value=scenery;
 sceneryPick.addEventListener('change',()=>{
  scenery=(['random',...BIOMES] as string[]).includes(sceneryPick.value)?sceneryPick.value as Scenery:'random';
  write(SCENERY_KEY,scenery);biome=pickScenery(scenery);shapeKey='';fit='';due=0;
 });
 profileButton.addEventListener('click',()=>setView('road'));
 // The workout panel's own Bars / Road button sends this (workout-builder.ts).
 document.addEventListener(VIEW_EVENT,event=>{
  const want=(event as CustomEvent<{view?:ClassicView}>).detail?.view;
  setView(want||(view==='road'?'bars':'road'));
 });
 // The coach's prompts, shown on the road while ROAD is on (workout-builder.ts sends them).
 document.addEventListener(CUE_EVENT,event=>{
  const d=(event as CustomEvent<{text:string;kind:string}>).detail;
  if(prompt.textContent!==(d?.text||''))prompt.textContent=d?.text||'';
  prompt.dataset.kind=d?.kind||'';
 });

 // Sizing: whole-number pixel scale, road about 78% of the way down (Pedalborn's fitRoad).
 let fit='';
 function fitStage(biome:string){
  const rect=stage.getBoundingClientRect();if(!rect.width||!rect.height)return;
  const scale=Math.max(1,Math.ceil(rect.width/640-.01),Math.ceil(rect.height/240-.01));
  const top=Math.max(rect.height-240*scale,Math.min(0,Math.round(rect.height*.78)-172*scale)-Math.round(rect.height*.06));
  const key=[rect.width,rect.height,scale,top,biome,camera].join('|');if(key===fit)return;fit=key;
  fpvCanvas.style.width='100%';fpvCanvas.style.height=rect.height+'px';
  // A narrow screen shows only part of the 640-pixel road: slide it so the rider stays in view, a third of the way across.
  const left=Math.min(0,Math.round(rect.width*.34-(mods?.riderX??200)*scale));
  for(const c of [world,sprites]){c.style.width=640*scale+'px';c.style.height=240*scale+'px';c.style.top=top+'px';c.style.left=left+'px';}
  const art=biome;
  stage.style.setProperty('--road-sky-top',SKY_TOP[art]||'#3f8fd0');
  stage.style.setProperty('--road-sky-art',"url('"+(mods?mods.roadAssetUrl('road/'+art+'/sky.png'):'')+"')");
  stage.style.backgroundSize=580*scale+'px '+430*scale+'px';
  stage.style.backgroundPosition='0 '+(top-70*scale)+'px';
 }
 // Set inline (with priority) because the ride screen's own sheets mark display and flex !important.
 const styled=new Set<HTMLElement>();
 function force(el:HTMLElement|null,props:Record<string,string>|null){
  if(!el)return;
  if(props){for(const [k,v] of Object.entries(props))if(el.style.getPropertyValue(k)!==v)el.style.setProperty(k,v,'important');styled.add(el);}
  else if(styled.has(el)){for(const k of ['display','flex','min-height','order'])el.style.removeProperty(k);styled.delete(el);}
 }
 function layout(){
  const classicRide=document.body.dataset.rideExperience==='classic'&&document.body.dataset.breakawayScreen==='ride',road=classicRide&&view==='road';
  if(classicRide)placeProfileButton();
  force(profileButton,classicRide?null:{display:'none'});
  force(document.getElementById('profileSection'),road?{display:'none'}:null);
  const hud=document.getElementById('workoutHud');
  force(hud,road&&document.body.dataset.workout==='on'&&!hud?.hidden?{flex:'0 0 auto','min-height':'0',order:'-1'}:null);
 }
 const kit=()=>(globalThis as any).RideCharacter?.kit?.()||['#00b383','#007a5a','#f4d17d'];
 const TIRES=[{from:1.5,color:'#e0342b'},{from:.9,color:'#f08a24'},{from:0,color:'#1b1d22'}];
 let shape:ReturnType<typeof roadShape>|null=null,shapeKey='',shown:number|null=null,drawnAt=0,last=0,due=0,tire=0;
 const active=()=>view==='road'&&document.body.dataset.rideExperience==='classic'&&document.body.dataset.breakawayScreen==='ride'&&!document.hidden;
 function frame(t:number){
  requestAnimationFrame(frame);
  layout();
  if(!active()){last=t;return;}
  placePanel();
  if(t<due)return;due=t+33;
  const dt=Math.min(.25,Math.max(0,(t-(last||t))/1000));last=t;
  loading.hidden=!!(mods&&road)&&!failed;loading.textContent=failed||'Loading the road…';
  const r=bridge.route();
  if(!mods||!road||!r||r.points.length<2)return;
  const routeId=r.name+'|'+r.points[0].elevation+'|'+(r.points[1]?.distance??0);
  if(routeId!==biomeFor){biomeFor=routeId;biome=pickScenery(scenery);}
  const key=r.name+'|'+r.points.length+'|'+r.points.at(-1)!.distance+'|'+r.points[0].elevation+'|'+biome;
  if(key!==shapeKey){shapeKey=key;shape=roadShape(r.points,RENDER_BIOME[biome]||'forest');shown=null;}
  const s=shape!,running=bridge.running(),actual=Math.max(0,Math.min(s.totalMeters,bridge.distance())),speed=running?Math.max(0,bridge.speed()):0;
  // Snap after time away; otherwise glide between telemetry updates (Pedalborn's roadShown).
  if(shown===null||t-drawnAt>300||Math.abs(actual-shown)>200)shown=actual;
  else shown+=speed*dt+(actual-shown)*Math.min(1,dt*.8);
  drawnAt=t;
  fitStage(biome);
  const watts=running?Math.max(0,bridge.power()??0):0;tire+=(watts-tire)*Math.min(1,dt/3);
  const tireColor=TIRES.find(x=>tire/Math.max(1,bridge.ftp())>=x.from)!.color;
  const seed=Math.round(s.totalMeters)^7;
  const cadence=running?Math.max(0,bridge.cadence()||0):0;
  const info=panel.querySelector<HTMLElement>('[data-road="grade"]')!,grade=(mods.gradeAt(s,shown)||0).toFixed(1)+'%';
  if(info.textContent!==grade)info.textContent=grade;
  // The profile's climb line ("0.6 mi to the top", "6.8% avg · 222 ft to go"), without its grade.
  const line=document.getElementById('profileClimbLine'),climb=line?Array.from(line.querySelectorAll('span,small')).map(e=>(e.textContent||'').trim()).filter(Boolean).join(' · '):'',climbEl=panel.querySelector<HTMLElement>('[data-road="climb"]')!;
  if(climbEl.textContent!==climb)climbEl.textContent=climb;
  if(camera==='first'){
   const f=firstPerson();if(!f)return;
   f.setSeed(seed);f.still=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;f.wear(kit());
   stage.dataset.road=f.render({route:s,startMeters:0,riderMeters:shown,dt,cadenceRpm:cadence,speedMps:speed,speedScale:SPEED_SCALE})?'live':'loading';
   return;
  }
  road.setSeed(seed);
  road.render({route:s,riderMeters:shown,dt,cadenceRpm:cadence,speedMps:speed,verticalExaggeration:5,pack:false,speedScale:SPEED_SCALE,jersey:kit(),tire:tireColor,tireFire:null,mates:null});
  stage.dataset.road='live';
 }
 setCamera(camera,false);setView(view,false);placeProfileButton();
 requestAnimationFrame(frame);
 return {setView,view:()=>view};
}
