import {BIOME_LABEL} from './spindlkin-biome-journey';
import type {BiomeId} from './spindlkin-biome-journey';
/** Live bindings for the user-authored 1920x1080 Illustrator artboards.
 * The source SVGs remain untouched; only native text/tspan nodes are changed.
 */
export const submittedArtworkPaths={
 route:'pedalkin/SETUP_EXPLORE_ENCOUNTER_RouteDevices.svg',
 explore:'pedalkin/SETUP_EXPLORE_ENCOUNTER_Explore.svg',
 encounter:'pedalkin/SETUP_EXPLORE_ENCOUNTER_Encounter.svg'
} as const;
export type SubmittedFrame={
 distanceMeters?:number;totalMeters?:number;samples?:readonly number[];
 biomeId?:BiomeId;
 elapsedSeconds?:number;gradePercent?:number;caloriesKcal?:number;
 powerWatts?:number;powerAvailable?:boolean;
 cadenceRpm?:number;cadenceAvailable?:boolean;
 speedMph?:number;speedAvailable?:boolean;
 heartRateBpm?:number|null;heartRateAvailable?:boolean;
};
export type SubmittedHud={
 trust?:number;patience?:number;
 announcement?:string;instruction?:string;
 friendship?:string;virtualShifting?:boolean;gear?:number|null;
};
type Scene='explore'|'encounter';
/** This 10% reduction applies ONLY to the six left numerical readouts on
 * Explore. All right-side metrics and every Encounter readout are unchanged.
 * Source Illustrator files are preserved byte-for-byte. */
export function sizeExploreLeftReadouts(svg:SVGSVGElement):void{
 for(const text of Array.from(svg.querySelectorAll<SVGTextElement>('text.st19[transform^="translate(48 "]'))){
  const initial=70; // user-authored Explore .st19 numerical font size
  text.style.fontSize=(initial*.9)+'px';
 }
}

// Encounter's metric values are the same 70px size as Explore, but Illustrator
// assigned them class st18 rather than st19. Reduce only these six figures.
// The right-side Trust, Patience and Buddy typography is intentionally untouched.
export function sizeEncounterLeftReadouts(svg:SVGSVGElement):void{
 for(const text of Array.from(svg.querySelectorAll<SVGTextElement>('text.st18[transform^="translate(48 "]'))){
  text.style.fontSize='63px';
 }
}

/** Exact authored landscape placement (1920x1080 stage coordinates).
 * Both submitted artboards use the same image slot. Adobe exported a
 * width=661/height=399 image with scale(1.8), extending past the slot.
 * Reposition and clip that ORIGINAL forest raster in the live SVG DOM, while
 * preserving the user's source SVG byte-for-byte.
 */
export const SUBMITTED_LANDSCAPE={x:380.6,y:111.3,width:1160,height:700} as const;
export function placeSubmittedLandscape(svg:SVGSVGElement):void{
 const image=svg.querySelector<SVGImageElement>('image');
 if(!image)return;
 const doc=svg.ownerDocument;
 const ns='http://www.w3.org/2000/svg';
 const clipId='pk-submitted-landscape-clip';
 let defs=svg.querySelector<SVGDefsElement>('defs');
 if(!defs){
  defs=doc.createElementNS(ns,'defs');
  svg.insertBefore(defs,svg.firstChild);
 }
 let clip=defs.querySelector<SVGClipPathElement>('#'+clipId);
 if(!clip){
  clip=doc.createElementNS(ns,'clipPath');
  clip.id=clipId;
  clip.setAttribute('clipPathUnits','userSpaceOnUse');
  const bounds=doc.createElementNS(ns,'rect');
  for(const [name,value] of Object.entries(SUBMITTED_LANDSCAPE))
   bounds.setAttribute(name,String(value));
  clip.appendChild(bounds);
  defs.appendChild(clip);
 }
 image.removeAttribute('transform');
 for(const [name,value] of Object.entries(SUBMITTED_LANDSCAPE))
  image.setAttribute(name,String(value));
 image.setAttribute('preserveAspectRatio','xMidYMid meet');
 image.setAttribute('clip-path','url(#'+clipId+')');
 // This asset is the existing Illustrator forest art used by the game,
 // not generated or substituted scenery.
 // Resolve against the app, not the nested SVG object's asset directory.
 const url=new URL('pedalkin/forest-from-illustrator.png',document.baseURI).pathname;
 image.setAttribute('href',url);
 image.setAttributeNS('http://www.w3.org/1999/xlink','href',url);
}

function changeNativeText(svg:SVGSVGElement,transform:string,value:string){
 const node=Array.from(svg.querySelectorAll<SVGTextElement>('text[transform]'))
  .find(el=>el.getAttribute('transform')===transform);
 if(!node)return;
 const tspan=node.querySelector('tspan');
 const target=tspan||node;
 if(target.textContent!==value)target.textContent=value;
}
const left={
 power:'translate(48 184.8)',heart:'translate(48 308.2)',
 cadence:'translate(48 431.6)',speed:'translate(48 555)',
 grade:'translate(48 678.4)',calories:'translate(48 801.8)'
};
function gainFeet(samples:readonly number[],total:number,covered:number){
 if(samples.length<2||total<=0||!Number.isFinite(covered))return 0;
 const until=Math.max(0,Math.min(1,covered/total))*(samples.length-1);
 let gained=0;
 for(let i=0;i<Math.ceil(until);i++){
  const fraction=Math.max(0,Math.min(1,until-i));
  gained+=Math.max(0,samples[i+1]-samples[i])*fraction;
 }
 return Math.round(gained*3.280839895);
}
function duration(seconds:number){
 const n=Math.max(0,Math.floor(seconds));
 const hours=Math.floor(n/3600),minutes=Math.floor((n%3600)/60);
 return hours+' hr '+minutes+' min';
}
export function paintSubmittedSvg(svg:SVGSVGElement,scene:Scene,frame:SubmittedFrame,hud:SubmittedHud={}):void{
 const valid=(n:unknown):n is number=>typeof n==='number'&&Number.isFinite(n);
 changeNativeText(svg,left.power,valid(frame.powerWatts)?Math.round(frame.powerWatts)+' W':'— W');
 changeNativeText(svg,left.heart,valid(frame.heartRateBpm)?Math.round(frame.heartRateBpm)+' BPM':'— BPM');
 changeNativeText(svg,left.cadence,valid(frame.cadenceRpm)?Math.round(frame.cadenceRpm)+' RPM':'— RPM');
 changeNativeText(svg,left.speed,valid(frame.speedMph)?frame.speedMph.toFixed(1)+' MPH':'— MPH');
 if(valid(frame.gradePercent))changeNativeText(svg,left.grade,frame.gradePercent.toFixed(1)+'%');
 if(hud.virtualShifting){
  // The display mode is authoritative even if the very first telemetry
  // frame has no gear yet. Never allow missing gear to reveal CALORIES.
  changeNativeText(svg,'translate(52 739.9)','VIRTUAL GEAR');
  changeNativeText(svg,left.calories,valid(hud.gear)&&hud.gear>=1
   ?String(Math.min(24,Math.round(hud.gear))).padStart(2,'0')+' / 24'
   :'— / 24');
 }else{
  // Returning to traditional shifting must also restore the static panel title.
  // Otherwise a stale "VIRTUAL GEAR" header remains above calorie data.
  changeNativeText(svg,'translate(52 739.9)','CALORIES (EST.)');
  if(valid(frame.caloriesKcal))changeNativeText(svg,left.calories,Math.round(frame.caloriesKcal)+' KCAL');
 }
 if(frame.biomeId){
  // Both user-authored screens share this exact BIOME value coordinate.
  // The scenery and encounter pool remain Pine Forest until other biome
  // artwork/species have been approved; show the planned geography only.
  changeNativeText(svg,'translate(1590.6 500) scale(1 1)',BIOME_LABEL[frame.biomeId]);
 }
 if(hud.friendship!==undefined)changeNativeText(svg,'translate(1590.6 748.2) scale(1 1)',hud.friendship);
 if(scene==='explore'){
  if(valid(frame.elapsedSeconds))changeNativeText(svg,'translate(1594.8 181.4) scale(1 1)',duration(frame.elapsedSeconds));
  if(valid(frame.distanceMeters))changeNativeText(svg,'translate(1590.6 310.6) scale(1 1)',(frame.distanceMeters/1609.344).toFixed(2)+' mi.');
  if(valid(frame.totalMeters)&&valid(frame.distanceMeters)&&Array.isArray(frame.samples))
   changeNativeText(svg,'translate(1590.6 416.6) scale(1 1)',
    gainFeet(frame.samples,frame.totalMeters,frame.distanceMeters).toLocaleString('en-US')+' ft.');
 }else{
  if(valid(hud.trust))changeNativeText(svg,'translate(1594.8 181.4) scale(1 1)',Math.round(hud.trust)+'%');
  if(valid(hud.patience))changeNativeText(svg,'translate(1590.6 367.3) scale(1 1)',Math.ceil(hud.patience)+' s');
  if(hud.announcement!==undefined)changeNativeText(svg,'translate(56 926.7)',hud.announcement);
  if(hud.instruction!==undefined)changeNativeText(svg,'translate(56 1004.1)',hud.instruction);
 }
}

