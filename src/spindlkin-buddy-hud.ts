/**
 * Bind the TWO approved Illustrator Buddy panels to live game state.
 * Intentionally does not rewrite source SVG artwork or change any geometry.
 * Explore and Encounter have distinct CSS class names, but share coordinates.
 */
const NS='http://www.w3.org/2000/svg';
const XP_BAR='rect[x="1597.1"][y="761.2"][width="271.1"][height="40.9"]';
const BUDDY_TEXT='text[transform="translate(1660.6 704.4) scale(1 1)"]';
const bounded=(number:number)=>Number.isFinite(number)?Math.max(0,Math.min(1,number)):0;

export function paintAuthoredBuddyXp(svg:SVGSVGElement,ratio:number):void{
 // The words BUDDY ART and the sample ellipse are layout placeholders,
 // NOT part of the actual Buddy illustration. Hide them even at 0 XP.
 const placeholder=svg.querySelector<SVGTextElement>(BUDDY_TEXT);
 if(placeholder)placeholder.setAttribute('visibility','hidden');
 const example=svg.querySelector<SVGEllipseElement>('ellipse[cx="1724.9"][cy="654"]');
 if(example)example.setAttribute('visibility','hidden');

 // Both artboards export this as a FULL GREEN rectangle. Reuse its precise
 // outline and make the interior cream. Add only the live, inset progress
 // fill, so 0 XP = empty and the fill grows smoothly with real Buddy XP.
 const authored=svg.querySelector<SVGRectElement>(XP_BAR);
 if(!authored)return;
 authored.style.fill='#fcf0d6'; // inline style overrides Illustrator .st10/.st12
 authored.dataset.pkBuddyXpTrack='true';
 let fill=svg.querySelector<SVGRectElement>('#pk-live-buddy-xp-fill');
 if(!fill){
  fill=svg.ownerDocument.createElementNS(NS,'rect');
  fill.id='pk-live-buddy-xp-fill';
  for(const [name,value] of Object.entries({
   x:'1599.6',y:'763.7',width:'0',height:'35.9',rx:'4.3',ry:'4.3',
   fill:'#69ad37','pointer-events':'none'
  }))fill.setAttribute(name,value);
 }
 // Paint after the background/outline, but remain 2.5px inside its 3px
 // stroke so the original bounding shape and border stay visible.
 if(fill.previousElementSibling!==authored){
  authored.parentNode?.insertBefore(fill,authored.nextSibling);
 }
 const progress=bounded(ratio);
 fill.setAttribute('width',String(266.1*progress));
 fill.dataset.pkBuddyXpRatio=progress.toFixed(4);
}
