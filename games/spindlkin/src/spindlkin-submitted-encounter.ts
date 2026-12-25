/** User-supplied Encounter-03 (2026-11-05) runtime bindings.
 * The Illustrator SVG file is served unchanged. We update only its existing
 * text nodes; no new artwork, layout reflow, translated labels or redraws.
 * Metrics come exclusively from the real pedalkin:ride-frame event.
 */
export type EncounterFrame={
 distanceMeters?:number;totalMeters?:number;samples?:number[];
 elapsedSeconds?:number;gradePercent?:number;caloriesKcal?:number;
 powerWatts?:number;powerAvailable?:boolean;
 cadenceRpm?:number;cadenceAvailable?:boolean;
 speedMph?:number;speedAvailable?:boolean;
 heartRateBpm?:number|null;heartRateAvailable?:boolean;
};
export const submittedEncounterSvg='pedalkin/encounter-submitted-20261105.svg';
const positions:Readonly<Record<string,string>>={
 power:'translate(48 184.8)',
 heart:'translate(48 308.2)',
 cadence:'translate(48 431.6)',
 speed:'translate(48 555)',
 grade:'translate(48 678.4)',
 calories:'translate(48 801.8)',
 elapsed:'translate(1594.8 181.4) scale(1 1)',
 distance:'translate(1590.6 310.6) scale(1 1)',
 climbing:'translate(1590.6 416.6) scale(1 1)',
};
function originalText(svg:SVGSVGElement,key:keyof typeof positions,value:string):void{
 const element=Array.from(svg.querySelectorAll<SVGTextElement>('text'))
  .find(e=>e.getAttribute('transform')===positions[key]);
 if(!element)return;
 const span=element.querySelector('tspan');
 if(span){if(span.textContent!==value)span.textContent=value;}
 else if(element.textContent!==value)element.textContent=value;
}
function elevationGainUntil(samples:readonly number[],total:number,covered:number):number{
 if(samples.length<2||total<=0||!Number.isFinite(covered))return 0;
 const until=Math.max(0,Math.min(1,covered/total))*(samples.length-1);
 let climbed=0;
 for(let i=0;i<Math.ceil(until);i++){
  const fraction=Math.max(0,Math.min(1,until-i));
  climbed+=Math.max(0,samples[i+1]-samples[i])*fraction;
 }
 return Math.round(climbed*3.2808399);
}
function duration(sec:number):string{
 const n=Math.max(0,Math.floor(sec));const h=Math.floor(n/3600),m=Math.floor(n%3600/60);
 return h>0?h+' hr '+m+' min':m+' min '+String(n%60)+' sec';
}
export function paintSubmittedEncounterReadouts(svg:SVGSVGElement,frame:EncounterFrame):void{
 if(!frame)return;
 const num=(n:unknown)=>typeof n==='number'&&Number.isFinite(n);
 originalText(svg,'power',frame.powerAvailable&&num(frame.powerWatts)?Math.round(frame.powerWatts!)+' W':'— W');
 originalText(svg,'heart',frame.heartRateAvailable&&num(frame.heartRateBpm)?Math.round(frame.heartRateBpm!)+' BPM':'— BPM');
 originalText(svg,'cadence',frame.cadenceAvailable&&num(frame.cadenceRpm)?Math.round(frame.cadenceRpm!)+' RPM':'— RPM');
 originalText(svg,'speed',frame.speedAvailable&&num(frame.speedMph)?frame.speedMph!.toFixed(1)+' MPH':'— MPH');
 if(num(frame.gradePercent))originalText(svg,'grade',frame.gradePercent!.toFixed(1)+'%');
 if(num(frame.caloriesKcal))originalText(svg,'calories',Math.round(frame.caloriesKcal!)+' KCAL');
 if(num(frame.elapsedSeconds))originalText(svg,'elapsed',duration(frame.elapsedSeconds!));
 if(num(frame.distanceMeters))originalText(svg,'distance',(frame.distanceMeters!/1609.344).toFixed(2)+' mi.');
 if(Array.isArray(frame.samples)&&num(frame.totalMeters)&&num(frame.distanceMeters))
  originalText(svg,'climbing',elevationGainUntil(frame.samples,frame.totalMeters!,frame.distanceMeters!).toLocaleString('en-US')+' ft.');
}
