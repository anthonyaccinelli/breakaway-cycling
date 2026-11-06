/** The user-approved Encounter elevation location is the BOTTOM-RIGHT
 * Illustrator cream box, x=1312..1896 and y=836.2..1056 (1920x1080).
 * The bottom-left dialogue box is not touched. This preview renderer only
 * hides existing MENU labels, then attaches the six-color terrain profile
 * from the same route window as the ride. The SVG source file is unchanged.
 */
import {terrainViewport} from './pedalkin-terrain-viewport';
import {gradeColoredElevationSvg} from './pedalkin-grade-preview';

const NS='http://www.w3.org/2000/svg';
const MENU_TEXT_POSITIONS=new Set([
 'translate(1340 879)',
 'translate(1352 938)',
 'translate(1609 938)',
 'translate(1436 1004)',
 'translate(1609 1004)'
]);
export type EncounterProfileFrame={
 samples:readonly number[];totalMeters:number;distanceMeters:number;endless?:boolean;
};
export function paintSubmittedEncounterProfile(svg:SVGSVGElement,frame:EncounterProfileFrame):void{
 // The original menu typography belongs to the authored artboard. It stays
 // untouched in the file, and is hidden only while the preview chart is shown.
 for(const label of Array.from(svg.querySelectorAll<SVGTextElement>('text[transform]'))){
  if(MENU_TEXT_POSITIONS.has(label.getAttribute('transform')||''))
   label.setAttribute('visibility','hidden');
 }
 if(frame.samples.length<2||!Number.isFinite(frame.totalMeters)||frame.totalMeters<=0)return;
 const previous=svg.querySelector<SVGGElement>('#pk-submitted-encounter-profile');
 const position=Math.floor(Math.max(0,frame.distanceMeters)/20);
 if(previous?.getAttribute('data-window')===String(position))return;
 previous?.remove();
 const viewport=terrainViewport([...frame.samples],frame.totalMeters,frame.distanceMeters,!!frame.endless);
 const doc=svg.ownerDocument;
 const group=doc.createElementNS(NS,'g');
 group.id='pk-submitted-encounter-profile';
 group.setAttribute('data-window',String(position));
 group.setAttribute('pointer-events','none');
 group.setAttribute('aria-label','Upcoming grade-colored elevation profile in bottom-right menu box');
 const background=doc.createElementNS(NS,'rect');
 for(const [key,value] of Object.entries({
  x:'1335',y:'858',width:'538',height:'176',rx:'8',fill:'#15363d'
 }))background.setAttribute(key,value);
 group.append(background);
 const documentSvg=new DOMParser().parseFromString(
  gradeColoredElevationSvg(viewport.samples,viewport.totalMeters),
  'image/svg+xml'
 ).documentElement;
 const chart=doc.importNode(documentSvg,true) as unknown as SVGSVGElement;
 chart.setAttribute('x','1342');
 chart.setAttribute('y','866');
 chart.setAttribute('width','524');
 chart.setAttribute('height','163');
 chart.setAttribute('preserveAspectRatio','none');
 group.append(chart);
 svg.append(group);
}
