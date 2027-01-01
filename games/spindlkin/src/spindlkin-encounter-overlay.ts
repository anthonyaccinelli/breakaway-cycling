import {applyMinecraftFontToArtwork} from './spindlkin-svg-font';
import {ALL_SPINDLKIN,findSpindlkin} from './pedalkin-creatures';
import {addWorkingCreatureSilhouette} from './pedalkin-creature-art';
import {attachPixelArt} from './pedalkin-pixel-art-loader';
import {BIOME_LABEL,isBiomeId} from './spindlkin-biome-journey';
import type {BiomeId} from './spindlkin-biome-journey';
import {BIOME_BACKGROUNDS,BIOME_LANDSCAPE_URLS} from './spindlkin-biome-visuals';

export type OverlayEncounterState={
 scene:'encounter'|'explore';
 biomeId?:BiomeId;
 name?:string;speciesId?:string;temperament?:string;announcement?:string;
 targetMin?:number;targetMax?:number;unit?:string;
 /** Travel range of a gliding target; equals the target when it never moves. */
 envelopeMin?:number;envelopeMax?:number;targetMotion?:'resting'|'rising'|'falling';
 /** How to win this personality over, and whether a surge just startled it. */
 hint?:string;startled?:boolean;
 effort?:number;axisMin?:number;axisMax?:number;
 trust?:number;patience?:number;patienceMax?:number;
 artSrc?:string;outcome?:string|null;newDiscovery?:boolean;captureHoldMs?:number;
 rarity?:'common'|'uncommon'|'rare'|'mystic';
 /** A new friend waiting for Keep (+) / Stow (−). */
 tameChoice?:{name:string;keeps:string;secondsLeft:number};
};
export type OverlayRideFrame={
 powerWatts?:number;powerAvailable?:boolean;
 biomeId?:BiomeId;
 distanceMeters?:number;elapsedSeconds?:number;
 cadenceRpm?:number;speedMph?:number;heartRateBpm?:number|null;
};
const SVG_NS='http://www.w3.org/2000/svg';
let latestEncounterState:OverlayEncounterState|null=null;
/** Cache the real encounter snapshot even when Picture-in-Picture is not open. */
export function publishEncounterOverlayState(state:OverlayEncounterState):void{
 latestEncounterState={...state};
 window.dispatchEvent(new CustomEvent('spindlkin:overlay-encounter-state',{detail:latestEncounterState}));
}
export function getCurrentEncounterOverlayState():OverlayEncounterState|null{
 return latestEncounterState?{...latestEncounterState}:null;
}
const ID=(name:string)=>name.replace(/_/g,'_x5F_');
const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));
const finite=(value:unknown,fallback=0)=>typeof value==='number'&&Number.isFinite(value)?value:fallback;

/** Repaint ONLY the Illustrator backdrop and embedded landscape of the
 * approved 1600×170 overlay. The forest image and original clip hierarchy
 * stay untouched. Never change live text placement or tame-gauge dimensions.
 */
const OVERLAY_FADE_MS=6000;
function installOverlayBiomeLandscapes(svg:SVGSVGElement,source:Window):void{
 const holder=svg.getElementById('wShoCz11');
 const original=holder?.querySelector<SVGImageElement>('image#image1');
 if(!holder||!original||svg.getElementById('pk-overlay-biome-landscapes'))return;
 const group=svg.ownerDocument.createElementNS(SVG_NS,'g');
 group.id='pk-overlay-biome-landscapes';
 group.setAttribute('pointer-events','none');
 for(const biome of ['coast','mountain','desert'] as const){
  const layer=svg.ownerDocument.createElementNS(SVG_NS,'image');
  layer.id='pk-overlay-landscape-'+biome;
  for(const attr of ['width','height','transform']){
   const value=original.getAttribute(attr);
   if(value!==null)layer.setAttribute(attr,value);
  }
  layer.setAttribute('preserveAspectRatio','xMidYMid slice');
  // Document Picture-in-Picture uses a distinct document. Absolute same-origin
  // URLs are essential: a relative URL can silently fail to show its image.
  layer.setAttribute('href',new URL(BIOME_LANDSCAPE_URLS[biome].replace(/^\//,''),source.document.baseURI).href);
  layer.style.opacity='0';
  layer.style.transition='opacity '+OVERLAY_FADE_MS+'ms linear';
  group.append(layer);
 }
 original.after(group);
}
export function paintOverlayBiome(svg:SVGSVGElement,biome:BiomeId,instant=false):void{
 const backdrop=svg.getElementById('overlay_x5F_background')?.querySelector('rect');
 if(!backdrop||svg.dataset.pkOverlayBiome===biome)return;
 const color=BIOME_BACKGROUNDS[biome];
 backdrop.style.transition=instant?'none':'fill '+OVERLAY_FADE_MS+'ms linear';
 backdrop.style.fill=color;
 for(const candidate of ['coast','mountain','desert'] as const){
  const layer=svg.getElementById('pk-overlay-landscape-'+candidate) as SVGImageElement|null;
  if(!layer)continue;
  layer.style.transition=instant?'none':'opacity '+OVERLAY_FADE_MS+'ms linear';
  layer.style.opacity=biome===candidate?'1':'0';
 }
 svg.dataset.pkOverlayBiome=biome;
 const body=svg.ownerDocument.body;
 if(body){
  body.style.transition=instant?'none':'background-color '+OVERLAY_FADE_MS+'ms linear';
  body.style.backgroundColor=color;
 }
}

const formatTime=(seconds:number)=>{
 const n=Math.max(0,Math.floor(seconds));
 return Math.floor(n/3600)+'h '+String(Math.floor(n%3600/60)).padStart(2,'0')+'m '+String(n%60).padStart(2,'0')+'s';
};
/** Pure SVG binding layer: never changes input telemetry, game decisions or ride history. */
export function bindEncounterOverlay(svg:SVGSVGElement){
 const group=(name:string)=>svg.getElementById(ID(name)) as SVGGElement|null;
 const rect=(name:string)=>group(name)?.querySelector('rect')||null;
 const setText=(name:string,value:string)=>{
  const element=group(name)?.querySelector('text');
  if(!element)return;
  const tspans=element.querySelectorAll('tspan');
  (tspans[tspans.length-1]||element).textContent=value;
 };
 /** Keep every live SVG label inside its authored 1600x170 panel. Geometry is
  * measured in Illustrator viewBox units; font fitting is repeated on font load. */
 const bounds={
  prompt:{x:10.6,y:9,width:347.34,height:152},
  metric:{x:371.11,y:9,width:170.73,height:152},
  title:{x:555,y:0,width:490,height:39.45},
 } as const;
 const fitLabel=(name:string,value:string,opts:{
  x:number;y:number;width:number;height:number;baseline:number;
  font:number;minFont:number;align:'middle'|'start';pad:number
 })=>{
  const node=group(name);
  const label=node?.querySelector('text');
  if(!node||!label)return;
  const {x,y,width,height,pad,baseline,align}=opts;
  // Use a real SVG clip region as a last line of defense against overflow.
  const clipId='pk-overlay-clip-'+name;
  let defs=svg.querySelector<SVGDefsElement>('defs');
  if(!defs){defs=svg.ownerDocument.createElementNS(SVG_NS,'defs');svg.insertBefore(defs,svg.firstChild);}
  let clip=svg.getElementById(clipId) as SVGClipPathElement|null;
  if(!clip){
   clip=svg.ownerDocument.createElementNS(SVG_NS,'clipPath');
   clip.id=clipId;
   const region=svg.ownerDocument.createElementNS(SVG_NS,'rect');
   region.setAttribute('x',String(x+pad));
   region.setAttribute('y',String(y+2));
   region.setAttribute('width',String(width-2*pad));
   region.setAttribute('height',String(height-4));
   clip.append(region);defs.append(clip);
  }
  // Clip text ONLY. Clipping the full title group would trim its dark backing.
  label.setAttribute('clip-path','url(#'+clipId+')');
  const spans=label.querySelectorAll('tspan');
  (spans[spans.length-1]||label).textContent=value;
  label.removeAttribute('transform');
  spans.forEach(span=>{span.removeAttribute('x');span.removeAttribute('y');});
  label.setAttribute('x',String(align==='middle'?x+width/2:x+pad));
  label.setAttribute('y',String(baseline));
  label.setAttribute('text-anchor',align);
  label.setAttribute('font-size',String(opts.font));
  // SVG CSS classes from Illustrator set font-size; inline style overrides them.
  const fontStyle=(size:number)=>label.style.setProperty('font-size',size+'px','important');
  fontStyle(opts.font);
  const available=Math.max(1,width-2*pad);
  const measured=()=>{
   try{return label.getComputedTextLength();}catch{return value.length*opts.font*.62;}
  };
  let w=measured();
  let size=opts.font;
  if(w>available){
   size=Math.max(opts.minFont,opts.font*available/Math.max(w,1)*.97);
   fontStyle(size);
   w=measured();
   if(w>available&&w>0){size=Math.max(10,size*available/w*.98);fontStyle(size);}
  }
  label.setAttribute('data-fit-width',String(available));
 };
 const fitPanelText=(name:string,value:string,opts:{
  x:number;y:number;width:number;height:number;baseline:number;
  font:number;minFont:number;align:'middle'|'start';pad:number
 })=>fitLabel(name,value,opts);
 const layoutLiveText=(state:OverlayEncounterState,metricValue:string,min:number,max:number)=>{
  const p=bounds.prompt,m=bounds.metric,t=bounds.title;
  fitPanelText('encounter_announcement','Ride at',{
   ...p,baseline:43,font:24,minFont:18,align:'middle',pad:15
  });
  fitPanelText('target_power_range',Math.round(min)+'-'+Math.round(max),{
   ...p,baseline:110,font:56,minFont:25,align:'middle',pad:14
  });
  // Name the unit: "67-77" alone doesn't say RPM vs watts.
  fitPanelText('encounter_instruction',(state.unit||'W')+' to tame it!',{
   ...p,baseline:145,font:24,minFont:16,align:'middle',pad:14
  });
  const metric=state.unit==='RPM'?'CADENCE':state.unit==='BPM'?'HEART RATE':
   state.unit==='MPH'?'SPEED':'POWER';
  fitPanelText('power_label',metric,{
   ...m,baseline:43,font:23,minFont:14,align:'start',pad:12
  });
  fitPanelText('power_value',metricValue,{
   ...m,baseline:128,font:61,minFont:22,align:'middle',pad:13
  });
  const caption=((state.temperament||'')+' '+(state.name||'')).trim().toUpperCase()||'ENCOUNTER';
  const title=group('creature_name');
  const backing=title?.querySelector('rect');
  if(backing){
   backing.setAttribute('x',String(t.x));
   backing.setAttribute('width',String(t.width));
   backing.setAttribute('height',String(t.height));
   backing.setAttribute('fill','#18373d');
  }
  fitPanelText('creature_name',caption,{
   ...t,baseline:33,font:35,minFont:15,align:'middle',pad:13
  });
 };
 const track=rect('taming_bar_track');
 const zone=rect('taming_bar_target_zone');
 const indicator=rect('taming_bar_indicator');
 const trust=rect('trust_bar_fill');
 const patience=rect('patience_bar_fill');
 const trustWidth=Number(trust?.getAttribute('width')||0);
 const patienceWidth=Number(patience?.getAttribute('width')||0);
 const art=group('creature_artwork');
 let sprite:SVGImageElement|null=null;
 let procedural:SVGSVGElement|null=null;
 let lastSrc='';
 function paint(state:OverlayEncounterState,ride:OverlayRideFrame){
  // An Explore-to-Encounter transition must re-enable authored artwork and
  // gauge groups hidden by the non-encounter scene.
  art?.removeAttribute('visibility');
  group('taming_bar_track')?.removeAttribute('visibility');
  group('taming_bar_target_zone')?.removeAttribute('visibility');
  const min=finite(state.targetMin,148), max=Math.max(min,finite(state.targetMax,183));
  const effort=finite(state.effort,finite(ride.powerWatts));
  // Same target-centred scale as the full-screen gauge, so IN RANGE reads
  // as the middle third in both views.
  // Scale to the target's full travel range so a gliding band slides along
  // a fixed axis (and a steady band sits in the middle third).
  const envLo=Math.min(min,finite(state.envelopeMin,min)),envHi=Math.max(max,finite(state.envelopeMax,max));
  const pad=envHi>envLo?Math.max(max-min,(envLo+envHi)/2*.15):60;
  const axisMin=envHi>envLo?Math.max(0,envLo-pad):finite(state.axisMin,Math.max(0,min-60));
  const axisMax=envHi>envLo?Math.max(axisMin+1,envHi+pad):Math.max(axisMin+1,finite(state.axisMax,max+60));

  const currentValue=state.unit==='RPM'?ride.cadenceRpm:state.unit==='BPM'?ride.heartRateBpm:
   state.unit==='MPH'?undefined:ride.powerWatts;
  const displayed=Number.isFinite(state.effort)?state.effort:currentValue;
  const effortLabel=typeof displayed==='number'&&Number.isFinite(displayed)?
   (state.unit==='MPH'?displayed.toFixed(1):String(Math.round(displayed))):'—';
  layoutLiveText(state,effortLabel,min,max);
  setText('trust_value',Math.round(clamp(finite(state.trust),0,100))+'%');
  setText('patience_value',Math.ceil(Math.max(0,finite(state.patience,48)))+'s');
  setText('time_value',formatTime(finite(ride.elapsedSeconds)));
  setText('distance_value',(finite(ride.distanceMeters)/1609.344).toFixed(2)+' mi');
  if(trust){
   trust.setAttribute('width',String(trustWidth*clamp(finite(state.trust),0,100)/100));
   // Trust is progress, not danger: green like the full-screen taming bar.
   trust.style.fill='#4f9f69';
  }
  if(patience)patience.setAttribute('width',String(patienceWidth*clamp(finite(state.patience,48)/Math.max(1,finite(state.patienceMax,48)),0,1)));
  if(track&&zone&&indicator){
   const x=finite(Number(track.getAttribute('x')));
   const w=finite(Number(track.getAttribute('width')),490);
   const px=(value:number)=>x+w*clamp((value-axisMin)/(axisMax-axisMin),0,1);
   zone.setAttribute('x',String(px(min)));
   zone.setAttribute('width',String(Math.max(0,px(max)-px(min))));
   indicator.setAttribute('x',String(px(effort)-2.5));
   indicator.style.fill=effort<min?'#9a6c12':effort>max?'#a3402f':'#2b7a4b';
   svg.dataset.pkOverlayZone=effort<min?'below':effort>max?'above':'in';
   group('taming_bar_indicator')?.removeAttribute('visibility');
  }
  const species=findSpindlkin(state.speciesId)||
   ALL_SPINDLKIN.find(item=>item.name.toLowerCase()===state.name?.toLowerCase());
  const requested=state.artSrc||species?.artSrc||'';
  const src=requested?new URL(requested.startsWith('/')?requested.slice(1):requested,document.baseURI).pathname:'';
  const identity=state.speciesId||state.name||'';
  const artKey=identity+':'+src;
  if(artKey!==lastSrc&&art){
   lastSrc=artKey;
   sprite?.remove();sprite=null;
   procedural?.remove();procedural=null;
   if(src){
    sprite=svg.ownerDocument.createElementNS(SVG_NS,'image');
    sprite.setAttribute('x','717');sprite.setAttribute('y','49.93');
    sprite.setAttribute('width','166');sprite.setAttribute('height','91.12');
    sprite.setAttribute('preserveAspectRatio','xMidYMid meet');
    sprite.setAttribute('image-rendering','pixelated');
    sprite.setAttribute('aria-label',state.name||'Encounter creature');
    art.append(sprite);
    // External PNGs are blocked in isolated Illustrator SVG/PiP documents.
    attachPixelArt(sprite,requested);
   }else if(species){
    // Use precisely the same provisional creature generator as the main encounter.
    const temporary=svg.ownerDocument.createElementNS(SVG_NS,'svg') as SVGSVGElement;
    addWorkingCreatureSilhouette(temporary,species);
    const generated=temporary.querySelector('#pk-working-creature');
    if(generated){
     const viewport=svg.ownerDocument.createElementNS(SVG_NS,'svg');
     viewport.setAttribute('x','717');
     viewport.setAttribute('y','49.93');
     viewport.setAttribute('width','166');
     viewport.setAttribute('height','91.12');
     viewport.setAttribute('viewBox','730 350 460 370');
     viewport.setAttribute('preserveAspectRatio','xMidYMid meet');
     viewport.append(generated);
     art.append(viewport);
     procedural=viewport;
    }
   }
  }
 }
 /** Keep the existing author-approved 1600x170 SVG, with live ride data
  * visible when there is no creature to tame. Hide only encounter content,
  * never its landscape/biome layer, telemetry or outer box geometry. */
 function paintExplore(state:OverlayEncounterState,ride:OverlayRideFrame,biome:BiomeId){
  const p=bounds.prompt,m=bounds.metric,t=bounds.title;
  const unit=state.unit||'W';
  const label=unit==='RPM'?'CADENCE':unit==='MPH'?'SPEED':
   unit==='BPM'?'HEART RATE':'POWER';
  const current=unit==='RPM'?ride.cadenceRpm:unit==='MPH'?ride.speedMph:
   unit==='BPM'?ride.heartRateBpm:ride.powerWatts;
  const shown=typeof current==='number'&&Number.isFinite(current)?
   (unit==='MPH'?current.toFixed(1):String(Math.round(current))):'—';
  fitPanelText('encounter_announcement','CONTINUE',{
   ...p,baseline:43,font:24,minFont:18,align:'middle',pad:15
  });
  fitPanelText('target_power_range','RIDING',{
   ...p,baseline:110,font:56,minFont:25,align:'middle',pad:14
  });
  fitPanelText('encounter_instruction','TO EXPLORE',{
   ...p,baseline:145,font:24,minFont:16,align:'middle',pad:14
  });
  fitPanelText('power_label',label,{
   ...m,baseline:43,font:23,minFont:14,align:'start',pad:12
  });
  fitPanelText('power_value',shown,{
   ...m,baseline:128,font:61,minFont:22,align:'middle',pad:13
  });
  fitPanelText('creature_name',BIOME_LABEL[biome],{
   ...t,baseline:33,font:35,minFont:15,align:'middle',pad:13
  });
  setText('trust_value','—');
  setText('patience_value','—');
  setText('time_value',formatTime(finite(ride.elapsedSeconds)));
  setText('distance_value',(finite(ride.distanceMeters)/1609.344).toFixed(2)+' mi');
  if(trust)trust.setAttribute('width','0');
  if(patience)patience.setAttribute('width','0');
  zone?.setAttribute('width','0');
  group('taming_bar_target_zone')?.setAttribute('visibility','hidden');
  group('taming_bar_indicator')?.setAttribute('visibility','hidden');
  group('taming_bar_track')?.setAttribute('visibility','hidden');
  art?.setAttribute('visibility','hidden');
 }
 return {paint,paintExplore};
}
export async function openSpindlkinEncounterOverlay(pane:Window,source:Window):Promise<()=>void>{
 const doc=pane.document;
 const response=await source.fetch(new URL('pedalkin/spindlkin-overlay-encounter.svg',source.document.baseURI).href,{cache:'no-cache'});
 if(!response.ok)throw new Error('Encounter artwork failed to load: '+response.status);
 const xml=new DOMParser().parseFromString(await response.text(),'image/svg+xml');
 const sourceSvg=xml.documentElement;
 if(sourceSvg.nodeName.toLowerCase()==='parsererror')throw new Error('Invalid encounter SVG');
 const svg=doc.importNode(sourceSvg,true) as unknown as SVGSVGElement;
 svg.setAttribute('role','img');svg.setAttribute('aria-label','Spindlkin cycling overlay');
 svg.style.cssText='display:block;width:100%;height:100%;max-height:170px';
 doc.body.style.cssText='margin:0;padding:0;overflow:hidden;background:#17363c';
 doc.body.replaceChildren(svg);
 applyMinecraftFontToArtwork(svg);
 installOverlayBiomeLandscapes(svg,source);
 const overlay=bindEncounterOverlay(svg);
 // Illustrator's sample figures are design placeholders, not fallback gameplay.
 const clearSamples=()=>{
  const targets:Record<string,string>={
   encounter_announcement:'Ride at',
   target_power_range:'—',
   encounter_instruction:'to tame it!',
   creature_name:'SYNCING',
   power_value:'—',trust_value:'—',patience_value:'—',
   time_value:'—',distance_value:'—'
  };
  for(const [name,value] of Object.entries(targets)){
   const node=svg.getElementById(ID(name))?.querySelector('text');
   if(node){const spans=node.querySelectorAll('tspan');(spans[spans.length-1]||node).textContent=value;}
  }
  svg.getElementById(ID('trust_bar_fill'))?.querySelector('rect')?.setAttribute('width','0');
  svg.getElementById(ID('patience_bar_fill'))?.querySelector('rect')?.setAttribute('width','0');
  svg.getElementById(ID('taming_bar_target_zone'))?.querySelector('rect')?.setAttribute('width','0');
  svg.getElementById(ID('taming_bar_indicator'))?.setAttribute('visibility','hidden');
 };
 clearSamples();
 // The SVG itself has older Illustrator sample text; paint a neutral, fully
 // bounded placeholder before the game publishes its first snapshot.
 const initial=bindEncounterOverlay(svg);
 initial.paint({scene:'encounter',name:'',temperament:'',targetMin:0,targetMax:0,unit:'RPM',effort:0,trust:0,patience:0,patienceMax:1},{}); 
 clearSamples();
 let state:OverlayEncounterState|null=getCurrentEncounterOverlayState();
 let ride:OverlayRideFrame={};
 const currentBiome=():BiomeId=>{
  const preview=new URLSearchParams(source.location.search).get('biomePreview')==='1';
  const forced=source.document.body.dataset.spindlkinPreviewBiome;
  if(preview&&isBiomeId(forced))return forced;
  // The main rendered scene is the source of truth. Ride frames can already
  // point into the next biome while an encounter is still being completed,
  // and the last encounter snapshot may remain cached after Explore resumes.
  const visible=source.document.querySelector<HTMLElement>('[data-pk-last-shown-biome]')?.dataset.pkLastShownBiome;
  if(isBiomeId(visible))return visible;
  if(state?.scene==='encounter'&&isBiomeId(state.biomeId))return state.biomeId;
  if(isBiomeId(ride.biomeId))return ride.biomeId;
  const active=source.document.body.dataset.spindlkinActiveBiome;
  return isBiomeId(active)?active:'forest';
 };
 const repaintBiome=()=>paintOverlayBiome(svg,currentBiome());
 paintOverlayBiome(svg,currentBiome(),true);
 const repaint=()=>{
  repaintBiome();
  svg.dataset.pkOverlayScene=state?.scene==='encounter'?'encounter':'explore';
  if(state?.scene==='encounter')overlay.paint(state,ride);
  else overlay.paintExplore(state||{scene:'explore'},ride,currentBiome());
 };
 const onState=(event:Event)=>{
  state=(event as CustomEvent<OverlayEncounterState>).detail||null;
  repaint();
 };
 const onFrame=(event:Event)=>{
  ride=(event as CustomEvent<OverlayRideFrame>).detail||ride;
  repaint();
 };
 source.addEventListener('spindlkin:overlay-encounter-state',onState);
 source.addEventListener('pedalkin:ride-frame',onFrame);
 const onBiomeChange=()=>repaintBiome();
 source.addEventListener('spindlkin:biome-preview-change',onBiomeChange);
 source.addEventListener('spindlkin:biome-entered',onBiomeChange);
 // Ask the running engine for the CURRENT encounter, even if an SVG swap
 // prevented a previous render event. The response is synchronous.
 source.dispatchEvent(new Event('spindlkin:overlay-state-request'));
 state=getCurrentEncounterOverlayState();
 repaint();
 return ()=>{
  source.removeEventListener('spindlkin:overlay-encounter-state',onState);
  source.removeEventListener('pedalkin:ride-frame',onFrame);
  source.removeEventListener('spindlkin:biome-preview-change',onBiomeChange);
  source.removeEventListener('spindlkin:biome-entered',onBiomeChange);
 };
}
