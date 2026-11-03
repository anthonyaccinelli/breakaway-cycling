import type {SpokemonRideTelemetry} from './spokemon-playable';

/** Approved concept preview: creature remains central, trust-zone feedback
 * across the bottom of the scene, route profile in the lower-right menu box.
 * Uses the existing Illustrator SVG coordinate space, colours and font.
 * Does not alter the ride profile or trainer resistance control.
 */
export function paintEncounterTerrainAndPrompt(
 svg:SVGSVGElement, hud:SVGElement, frame:SpokemonRideTelemetry,
 info:{
  name:string;temperament:string;cue:string;targetMin:number;targetMax:number;
  unit:string;trust:number;patience:number;outcome:'captured'|'escaped'|null;
  currentEffort:number;moving:boolean;
 }
):void{
 // Illustrator has two scene frames at the same 1160×700 position:
 // st1 is dark teal, st17 is the cream overdraw. Keep the dark outline
 // and remove only the redundant cream frame from the live encounter SVG.
 svg.querySelectorAll<SVGRectElement>('rect.st17').forEach(node=>{
  if(node.getAttribute('x')==='380'&&node.getAttribute('y')==='110.7'
    &&node.getAttribute('width')==='1160'&&node.getAttribute('height')==='700')node.remove();
 });
 const NS='http://www.w3.org/2000/svg';
 const add=(tag:string,attributes:Record<string,string>,label?:string)=>{
  const node=svg.ownerDocument.createElementNS(NS,tag);
  for(const [key,value] of Object.entries(attributes))node.setAttribute(key,value);
  if(label!==undefined)node.textContent=label;
  hud.appendChild(node);return node;
 };
 const rect=(x:number,y:number,w:number,h:number,fill:string,stroke='none',sw=0,rx=0)=>
  add('rect',{x:String(x),y:String(y),width:String(w),height:String(h),fill,stroke,'stroke-width':String(sw),rx:String(rx)});
 const txt=(x:number,y:number,s:string,size=24,color='#102f36',anchor='start')=>
  add('text',{x:String(x),y:String(y),fill:color,'font-size':String(size),'font-family':'Minecraft, Spokemon Minecraft, monospace','font-weight':'700','text-anchor':anchor},s);
 const line=(x1:number,y1:number,x2:number,y2:number,color:string,width=3)=>
  add('line',{x1:String(x1),y1:String(y1),x2:String(x2),y2:String(y2),stroke:color,'stroke-width':String(width)});
 // LIVE EFFORT BAR: the two black markers bound the acceptable effort zone.
 // Preserve the centre stage for full-size creature art (460x370 Illustrator slot).
 // Illustrator's existing cream effort-track bounds on the 1920 x 1080
 // Encounter artboard. Draw only INSIDE the track; never a second cream box.
 // Single cream track, aligned within the character scene. The colour
 // fill and vertical markers are inset, never spilling outside the track.
 // Existing 972×49 bar size, centered on both the 1160px creature
 // scene (center x=960) and the PEDALKIN heading (center x≈959.95).
 rect(474,749,972,49,'#fcf0d6','#102f36',3,10);
 const x=497,y=760,w=946,h=31;
 const tmin=Number.isFinite(info.targetMin)?info.targetMin:0;
 const tmax=Number.isFinite(info.targetMax)?Math.max(tmin+1,info.targetMax):tmin+1;
 const span=tmax-tmin;
 // Keep under-target effort visible: zero-width fill used to hide the
 // yellow warning entirely when the rider was far below the target.
 const from=(v:number)=>Number.isFinite(v)?Math.max(.025,Math.min(.975,.36+(v-tmin)/span*.32)):.025;
 const left=.36,right=.68;
 // A bar that moves left/right while holding a consistent target window.
 const fraction=from(info.currentEffort);
 const isLow=info.currentEffort<tmin,isHigh=info.currentEffort>tmax;
 const active=info.outcome===null&&info.moving;
 const fill=active?(isLow?'#f6d58c':isHigh?'#f45853':'#6aad38'):'#a0b3ae';
 const width=Math.max(0,w*fraction);
 if(width>0)rect(x+3,y+3,Math.min(w-6,Math.max(0,width-6)),h-6,fill,'none',0,3);
 line(x+w*left,y+1,x+w*left,y+h-1,'#102f36',3);
 line(x+w*right,y+1,x+w*right,y+h-1,'#102f36',3);
 // The underlying dialogue box is retained: this is the game instruction area.
 // Bottom-right original MENU region becomes the upcoming terrain graph.
 // The Illustrator MENU cream rectangle is x=1312..1896 and
 // y=836.2..1056 (6px stroke). A generous 22px cream margin
 // surrounds this entire chart. No part of it crosses that border.
 const chartX=1336,chartY=859,chartW=536,chartH=173;
 rect(chartX,chartY,chartW,chartH,'#15363d','#102f36',3,9);
 const plotX=chartX+11,plotY=chartY+43,plotW=chartW-22,plotH=chartH-56;
 const clip=add('clipPath',{id:'pk-encounter-terrain-clip'});
 const clipRect=svg.ownerDocument.createElementNS(NS,'rect');
 for(const [k,v] of Object.entries({x:String(plotX),y:String(plotY),width:String(plotW),height:String(plotH)}))clipRect.setAttribute(k,v);
 clip.appendChild(clipRect);
 const plot=add('g',{'clip-path':'url(#pk-encounter-terrain-clip)'});
 const plotElement=(tag:string,attrs:Record<string,string>)=>{
  const node=svg.ownerDocument.createElementNS(NS,tag);
  for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
  plot.appendChild(node);return node;
 };
 const plotLine=(x1:number,y1:number,x2:number,y2:number,color:string,width=3)=>plotElement('line',{
  x1:String(x1),y1:String(y1),x2:String(x2),y2:String(y2),stroke:color,'stroke-width':String(width)
 });
 const heights=frame.samples.filter(Number.isFinite);
 if(heights.length<2||!Number.isFinite(frame.totalMeters)||frame.totalMeters<=0){
  txt(chartX+chartW/2,chartY+105,'ELEVATION UNAVAILABLE',18,'#fcf0d6','middle');return;
 }
 const pos=Math.max(0,Math.min(1,frame.distanceMeters/frame.totalMeters));
 const rangeMeters=Math.min(frame.totalMeters,4500);
 const spanFraction=Math.max(.02,rangeMeters/frame.totalMeters);
 const start=Math.max(0,Math.min(1-spanFraction,pos-spanFraction*.25));
 const end=Math.min(1,start+spanFraction);
 const sample=(p:number)=>{
  const v=Math.max(0,Math.min(heights.length-1,p*(heights.length-1)));
  const i=Math.min(heights.length-2,Math.floor(v));
  return heights[i]+(heights[i+1]-heights[i])*(v-i);
 };
 const points=Array.from({length:97},(_,i)=>sample(start+(end-start)*i/96));
 const min=Math.min(...points),max=Math.max(...points),elevationSpan=Math.max(15,max-min);
 const yy=(v:number)=>plotY+plotH-4-(v-min)/elevationSpan*(plotH-23);
 for(let j=1;j<4;j++)plotLine(plotX,plotY+j*plotH/4,plotX+plotW,plotY+j*plotH/4,'#355d63',1);
 const path='M '+points.map((v,i)=>(plotX+plotW*i/96).toFixed(1)+' '+yy(v).toFixed(1)).join(' L ');
 plotElement('path',{d:path+' L '+(plotX+plotW)+' '+(plotY+plotH)+' L '+plotX+' '+(plotY+plotH)+' Z',fill:'#6aad38'});
 plotElement('path',{d:path,fill:'none',stroke:'#f6d58c','stroke-width':'5','stroke-linejoin':'round'});
 const mx=plotX+plotW*(pos-start)/(end-start),my=yy(sample(pos));
 plotLine(mx,plotY+2,mx,plotY+plotH,'#fcf0d6',2);
 plotElement('circle',{cx:String(mx),cy:String(my),r:'8',fill:'#f6d58c',stroke:'#102f36','stroke-width':'3'});
 const grade=Number.isFinite(frame.gradePercent)?frame.gradePercent:0;
 txt(chartX+18,chartY+29,grade.toFixed(1)+'% GRADE',19,'#fcf0d6');
}
