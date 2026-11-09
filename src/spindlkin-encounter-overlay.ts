import {applyMinecraftFontToArtwork} from './spindlkin-svg-font';
import {PINE_FOREST_SPOKEMON} from './pedalkin-creatures';
import {addWorkingCreatureSilhouette} from './pedalkin-creature-art';
import {isBiomeId} from './spindlkin-biome-journey';
import type {BiomeId} from './spindlkin-biome-journey';
import {BIOME_BACKGROUNDS} from './spindlkin-biome-visuals';

export type OverlayEncounterState={
 scene:'encounter'|'explore';
 biomeId?:BiomeId;
 name?:string;speciesId?:string;temperament?:string;announcement?:string;
 targetMin?:number;targetMax?:number;unit?:string;
 effort?:number;axisMin?:number;axisMax?:number;
 trust?:number;patience?:number;patienceMax?:number;
 artSrc?:string;outcome?:string|null;
};
export type OverlayRideFrame={
 powerWatts?:number;powerAvailable?:boolean;
 biomeId?:BiomeId;
 distanceMeters?:number;elapsedSeconds?:number;
 cadenceRpm?:number;heartRateBpm?:number|null;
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
/** Recolor only the author's existing 1600x170 backdrop, no new SVG
 * elements and no changes to readout/creature/tame-gauge positions.
 * The 170px Encounter overlay has no landscape or elevation-profile panel.
 */
export function paintOverlayBiome(svg:SVGSVGElement,biome:BiomeId,instant=false):void{
 const rect=svg.getElementById('overlay_x5F_background')?.querySelector('rect');
 if(!rect||svg.dataset.pkOverlayBiome===biome)return;
 const color=BIOME_BACKGROUNDS[biome];
 rect.style.transition=instant?'none':'fill 6s linear';
 rect.style.fill=color;
 svg.dataset.pkOverlayBiome=biome;
 const body=svg.ownerDocument.body;
 if(body){
  body.style.transition=instant?'none':'background-color 6s linear';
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
  const min=finite(state.targetMin,148), max=Math.max(min,finite(state.targetMax,183));
  const effort=finite(state.effort,finite(ride.powerWatts));
  const axisMin=finite(state.axisMin,Math.max(0,min-60));
  const axisMax=Math.max(axisMin+1,finite(state.axisMax,max+60));
  setText('encounter_announcement',state.announcement||'A '+(state.temperament||'SHY').toUpperCase()+' '+(state.name||'Dear')+' appeared!');
  setText('target_power_range',Math.round(min)+'-'+Math.round(max));
  setText('power_label',state.unit==='RPM'?'CADENCE':state.unit==='BPM'?'HEART RATE':state.unit==='MPH'?'SPEED':'POWER');
  setText('encounter_instruction','to tame it!');
  setText('creature_name',((state.temperament||'SHY')+' '+(state.name||'Dear')).toUpperCase());
  const currentValue=state.unit==='RPM'?ride.cadenceRpm:state.unit==='BPM'?ride.heartRateBpm:
   state.unit==='MPH'?undefined:ride.powerWatts;
  const displayed=Number.isFinite(state.effort)?state.effort:currentValue;
  setText('power_value',typeof displayed==='number'&&Number.isFinite(displayed)?
   (state.unit==='MPH'?displayed.toFixed(1):String(Math.round(displayed))):'—');
  setText('trust_value',Math.round(clamp(finite(state.trust),0,100))+'%');
  setText('patience_value',Math.ceil(Math.max(0,finite(state.patience,48)))+'s');
  setText('time_value',formatTime(finite(ride.elapsedSeconds)));
  setText('distance_value',(finite(ride.distanceMeters)/1609.344).toFixed(2)+' mi');
  if(trust)trust.setAttribute('width',String(trustWidth*clamp(finite(state.trust),0,100)/100));
  if(patience)patience.setAttribute('width',String(patienceWidth*clamp(finite(state.patience,48)/Math.max(1,finite(state.patienceMax,48)),0,1)));
  if(track&&zone&&indicator){
   const x=finite(Number(track.getAttribute('x')));
   const w=finite(Number(track.getAttribute('width')),490);
   const px=(value:number)=>x+w*clamp((value-axisMin)/(axisMax-axisMin),0,1);
   zone.setAttribute('x',String(px(min)));
   zone.setAttribute('width',String(Math.max(0,px(max)-px(min))));
   indicator.setAttribute('x',String(px(effort)-2.5));
   group('taming_bar_indicator')?.removeAttribute('visibility');
  }
  const species=PINE_FOREST_SPOKEMON.find(item=>item.id===state.speciesId)||
   PINE_FOREST_SPOKEMON.find(item=>item.name.toLowerCase()===state.name?.toLowerCase());
  const requested=state.artSrc||species?.artSrc||'';
  const src=requested.startsWith('/')?requested:requested?'/'+requested:'';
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
    sprite.setAttribute('href',src);
    sprite.setAttribute('image-rendering','pixelated');
    sprite.setAttribute('aria-label',state.name||'Encounter creature');
    art.append(sprite);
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
 return {paint};
}
export async function openSpindlkinEncounterOverlay(pane:Window,source:Window):Promise<()=>void>{
 const doc=pane.document;
 const response=await source.fetch('/pedalkin/spindlkin-overlay-encounter.svg',{cache:'no-cache'});
 if(!response.ok)throw new Error('Encounter artwork failed to load: '+response.status);
 const xml=new DOMParser().parseFromString(await response.text(),'image/svg+xml');
 const sourceSvg=xml.documentElement;
 if(sourceSvg.nodeName.toLowerCase()==='parsererror')throw new Error('Invalid encounter SVG');
 const svg=doc.importNode(sourceSvg,true) as unknown as SVGSVGElement;
 svg.setAttribute('role','img');svg.setAttribute('aria-label','Spindlkin taming encounter');
 svg.style.cssText='display:block;width:100%;height:100%;max-height:170px';
 doc.body.style.cssText='margin:0;padding:0;overflow:hidden;background:#17363c';
 doc.body.replaceChildren(svg);
 applyMinecraftFontToArtwork(svg);
 const overlay=bindEncounterOverlay(svg);
 // Illustrator's sample figures are design placeholders, not fallback gameplay.
 const clearSamples=()=>{
  const targets:Record<string,string>={
   encounter_announcement:'SYNCING ENCOUNTER',
   target_power_range:'—',
   encounter_instruction:'waiting for the current creature',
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
 let state:OverlayEncounterState|null=getCurrentEncounterOverlayState();
 let ride:OverlayRideFrame={};
 const currentBiome=():BiomeId=>{
  const preview=new URLSearchParams(source.location.search).get('biomePreview')==='1';
  const forced=source.document.body.dataset.spindlkinPreviewBiome;
  if(preview&&isBiomeId(forced))return forced;
  // The main game defers a real biome boundary until the current tame ends.
  // Its encounter snapshot is authoritative while in a taming encounter.
  if(state?.scene==='encounter'&&isBiomeId(state.biomeId))return state.biomeId;
  if(isBiomeId(ride.biomeId))return ride.biomeId;
  const active=source.document.body.dataset.spindlkinActiveBiome;
  return isBiomeId(active)?active:'forest';
 };
 const repaintBiome=()=>paintOverlayBiome(svg,currentBiome());
 paintOverlayBiome(svg,currentBiome(),true);
 const onState=(event:Event)=>{
  state=(event as CustomEvent<OverlayEncounterState>).detail||null;
  repaintBiome();
  if(state?.scene==='encounter')overlay.paint(state,ride);
 };
 const onFrame=(event:Event)=>{
  ride=(event as CustomEvent<OverlayRideFrame>).detail||ride;
  repaintBiome();
  if(state?.scene==='encounter')overlay.paint(state,ride);
 };
 source.addEventListener('spindlkin:overlay-encounter-state',onState);
 source.addEventListener('pedalkin:ride-frame',onFrame);
 const onBiomePreview=()=>repaintBiome();
 source.addEventListener('spindlkin:biome-preview-change',onBiomePreview);
 source.addEventListener('spindlkin:biome-entered',onBiomePreview);
 // Ask the running engine for the CURRENT encounter, even if an SVG swap
 // prevented a previous render event. The response is synchronous.
 source.dispatchEvent(new Event('spindlkin:overlay-state-request'));
 state=getCurrentEncounterOverlayState();
 if(state?.scene==='encounter')overlay.paint(state,ride);
 return ()=>{
  source.removeEventListener('spindlkin:overlay-encounter-state',onState);
  source.removeEventListener('pedalkin:ride-frame',onFrame);
  source.removeEventListener('spindlkin:biome-preview-change',onBiomePreview);
  source.removeEventListener('spindlkin:biome-entered',onBiomePreview);
 };
}
