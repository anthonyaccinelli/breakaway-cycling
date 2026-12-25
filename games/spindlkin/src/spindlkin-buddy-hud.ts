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

/** Rarity colours shared by the Buddy panel and the taming card. */
export const RARITY_STYLE:Readonly<Record<'common'|'uncommon'|'rare'|'mystic',{fill:string;ink:string}>>={
 common:{fill:'#fcf0d6',ink:'#352b2b'},
 uncommon:{fill:'#cfe8c5',ink:'#2b654f'},
 rare:{fill:'#cfe0f2',ink:'#24507a'},
 mystic:{fill:'#e6d6f4',ink:'#5a2f86'}
};
const CREATURE_LABEL='text[transform="translate(1593.3 589.4) scale(1 1)"]';
/** Name the Buddy in the authored CREATURE heading and add its rarity title.
 * Only live text/badge change; the panel geometry is untouched. */
export function paintBuddyTitle(svg:SVGSVGElement,name:string|null,rarity:'common'|'uncommon'|'rare'|'mystic'|null):void{
 const heading=svg.querySelector<SVGTextElement>(CREATURE_LABEL);
 if(heading){
  const target=heading.querySelector('tspan')||heading;
  const text=(name||'CREATURE').toUpperCase();
  if(target.textContent!==text)target.textContent=text;
  // Long names shrink so they never run under the rarity title.
  heading.style.fontSize=text.length>9?'19px':'';
 }
 let badge=svg.querySelector<SVGGElement>('#pk-buddy-rarity');
 if(!rarity){badge?.remove();return;}
 const style=RARITY_STYLE[rarity];
 const label=rarity.toUpperCase();
 if(badge?.dataset.rarity===rarity)return;
 badge?.remove();
 badge=svg.ownerDocument.createElementNS(NS,'g') as SVGGElement;
 badge.id='pk-buddy-rarity';badge.dataset.rarity=rarity;badge.setAttribute('pointer-events','none');
 const width=label.length*12+18;
 const rect=svg.ownerDocument.createElementNS(NS,'rect');
 for(const [k,v] of Object.entries({x:String(1878-width),y:'566',width:String(width),height:'28',rx:'4',ry:'4',
  fill:style.fill,stroke:style.ink,'stroke-width':'2.5'}))rect.setAttribute(k,v);
 const text=svg.ownerDocument.createElementNS(NS,'text');
 for(const [k,v] of Object.entries({x:String(1878-width/2),y:'586','text-anchor':'middle','font-size':'17',
  'font-family':'Minecraft, monospace','font-weight':'bold',fill:style.ink,'letter-spacing':'1.5'}))text.setAttribute(k,v);
 text.textContent=label;
 badge.append(rect,text);svg.append(badge);
}
