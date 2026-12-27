/** Big non-blocking ride announcement. Drawn inside the original 1920×1080
 * Illustrator scene, so it scales consistently without replacing artwork.
 */
import {addWorkingCreatureSilhouette} from './pedalkin-creature-art';
import type {SpokemonSpecies} from './pedalkin-creatures';
import type {OwnedEgg} from './pedalkin-eggs';

const NS='http://www.w3.org/2000/svg';
export type EggAnnouncement={
 phase:'discovered'|'incubating'|'stored'|'hatched';
 egg:OwnedEgg; species?:SpokemonSpecies;
};
function node<T extends SVGElement>(doc:Document,parent:SVGElement,tag:string,attrs:Record<string,string>={}):T{
 const el=doc.createElementNS(NS,tag) as T;
 for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
 parent.appendChild(el);return el;
}
function label(doc:Document,parent:SVGElement,value:string,y:number,size:number,color='#fff0d4'){
 const el=node<SVGTextElement>(doc,parent,'text',{
  x:'885',y:String(y),'text-anchor':'middle','font-size':String(size),
  'font-family':'Minecraft, monospace','font-weight':'bold',fill:color});
 el.textContent=value;return el;
}
export function renderEggAnnouncement(svg:SVGSVGElement,event:EggAnnouncement):void{
 const previous=svg.querySelector<SVGGElement>('#pk-egg-announcement');
 // Keep one static announcement across HUD updates so artwork remains steady.
 if(previous?.getAttribute('data-egg-id')===event.egg.id&&previous.getAttribute('data-egg-phase')===event.phase)return;
 previous?.remove();
 const doc=svg.ownerDocument;
 const g=node<SVGGElement>(doc,svg,'g',{transform:'translate(75 0)',id:'pk-egg-announcement','data-egg-id':event.egg.id,'data-egg-phase':event.phase,'aria-label':event.phase==='hatched'?'Egg hatched: '+event.species?.name:'Egg discovered: '+event.egg.name});
 // A static popup; no entrance scaling, pulsing, particles, or glow.
 // The 75 px horizontal offset centers the panel beneath PEDALKIN.
 // Forest image window: roughly x=400..1250, y=190..705.
 // Keep every announcement fully inside it, not across the side readouts.
 node(doc,g,'rect',{x:'533',y:'228',width:'704',height:'455',rx:'20',fill:'#133b43',stroke:'#f6d58c','stroke-width':'9'});
 const phase=event.phase;
 label(doc,g,phase==='discovered'?'EGG DISCOVERED!':phase==='hatched'?'A PEDALKIN HATCHED!':
  phase==='incubating'?'INCUBATION STARTED!':'EGG SAVED!',304,42,'#f6d58c');
 if(phase==='hatched'&&event.species){
  const art=node<SVGSVGElement>(doc,g,'svg',{x:'759',y:'326',width:'252',height:'205',viewBox:'730 355 460 370','shape-rendering':'crispEdges'});
  addWorkingCreatureSilhouette(art,event.species);
  art.querySelector('#pk-working-creature > text')?.remove();
  label(doc,g,event.species.name.toUpperCase()+' JOINED YOU!',585,30,'#a9dc9e');
 }else{
  // Dedicated original egg illustration, not a generic emoji. Deliberate
  // pixelated silhouette is easy to replace with approved biome egg art.
  const shell=node<SVGGElement>(doc,g,'g',{transform:'translate(885 449) scale(.57)','shape-rendering':'crispEdges'});
  node(doc,shell,'path',{d:'M-48 -169 H48 V-153 H85 V-115 H115 V-60 H141 V32 H127 V106 H94 V145 H-94 V106 H-127 V32 H-141 V-60 H-115 V-115 H-85 V-153 H-48 Z',fill:'#fae9bd',stroke:'#f6d58c','stroke-width':'14','stroke-linejoin':'miter'});
  node(doc,shell,'path',{d:'M-78 -82 H-32 V-48 H-78 Z M43 23 H91 V60 H43 Z M-41 75 H11 V106 H-41 Z',fill:'#a9d39c'});
  label(doc,g,event.egg.name.toUpperCase(),580,30);
 }
 if(phase==='discovered'){
  label(doc,g,'CLICK: + INCUBATE / - STORE',618,23,'#a9dc9e');
  label(doc,g,'PEDAL 5 SEC: INCUBATE  /  STOP: STORE',653,21,'#fff0d4');
 }else if(phase==='incubating')label(doc,g,'Egg equipped as your Buddy.',631,22);
 else if(phase==='stored')label(doc,g,'Egg saved to Spindldex.',631,22);
 else if(phase==='hatched')label(doc,g,'Your new Buddy is ready!',630,24);
}
