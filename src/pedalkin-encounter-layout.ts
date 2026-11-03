import type {SpokemonRideTelemetry} from './spokemon-playable';

/** Encounter-only HUD artwork. Draw in the original SVG coordinate system.
 * The real route profile and trainer gradient remain unchanged.
 */
export function paintEncounterTerrainAndPrompt(
 svg:SVGSVGElement,hud:SVGGElement|SVGElement,
 frame:SpokemonRideTelemetry,
 info:{name:string;temperament:string;cue:string;targetMin:number;targetMax:number;unit:string;trust:number;patience:number;outcome:'captured'|'escaped'|null}
):void{
 const NS='http://www.w3.org/2000/svg';
 const el=(tag:string,attributes:Record<string,string>,label?:string)=>{
  const node=svg.ownerDocument.createElementNS(NS,tag);
  for(const [key,value] of Object.entries(attributes))node.setAttribute(key,value);
  if(label!==undefined)node.textContent=label;
  hud.appendChild(node);
  return node;
 };
 const rect=(x:number,y:number,w:number,h:number,fill:string,stroke='#102f36',sw=5)=>
  el('rect',{x:String(x),y:String(y),width:String(w),height:String(h),rx:'8',fill,stroke,'stroke-width':String(sw)});
 const text=(x:number,y:number,value:string,size=23,color='#102f36',anchor='start')=>
  el('text',{x:String(x),y:String(y),fill:color,'font-size':String(size),'font-family':'Minecraft, monospace','font-weight':'700','text-anchor':anchor},value);
 const line=(x1:number,y1:number,x2:number,y2:number,color:string,width=3)=>
  el('line',{x1:String(x1),y1:String(y1),x2:String(x2),y2:String(y2),stroke:color,'stroke-width':String(width)});
 // Two independently readable components: requirement above the creature;
 // map in the lower-left panel, never over the actual creature illustration.
 rect(420,104,1090,208,'#fcf0d6');
 text(454,153,'WILD '+info.name.toUpperCase(),30);
 rect(1190,116,284,57,'#9eca96','#214f55',3);
 text(1332,155,info.temperament.toUpperCase(),24,'#102f36','middle');
 if(info.outcome){
  text(454,223,info.outcome==='captured'?'CAPTURED! NEW FRIEND JOINED':'THE PEDALKIN WANDERED AWAY',28);
  text(454,271,'Keep pedaling to continue your journey',21);
 }else{
  text(454,218,info.cue.toUpperCase()+' '+info.targetMin+' - '+info.targetMax+' '+info.unit,29);
  text(454,271,'Stay in range to build Trust  ·  Patience '+Math.ceil(info.patience)+'s',21);
 }
 // The Illustrator dialogue panel is retained geometrically; only its live
 // contents are replaced by the profile. Use opaque cream backing to prevent
 // legacy prompt text bleeding through the new chart.
 rect(39,841,1218,210,'#fcf0d6');
 text(66,876,'YOUR ROUTE  /  UPCOMING TERRAIN',23);
 const left=69,right=1209,top=902,bottom=1006,width=right-left,height=bottom-top;
 rect(left,top,width,height,'#17363d','#214f55',2);
 const heights=frame.samples.filter(Number.isFinite);
 if(heights.length<2||!(frame.totalMeters>0)){
  text(639,964,'ROUTE ELEVATION UNAVAILABLE',23,'#fff0d4','middle');
  return;
 }
 const pos=Math.max(0,Math.min(1,frame.distanceMeters/frame.totalMeters));
 // A rolling window shows some distance behind and more terrain ahead.
 const windowSize=Math.min(1,Math.max(.035,3000/frame.totalMeters));
 const start=Math.max(0,Math.min(1-windowSize,pos-windowSize*.23));
 const end=Math.min(1,start+windowSize);
 const at=(p:number)=>{
  const t=Math.max(0,Math.min(heights.length-1,p*(heights.length-1)));
  const i=Math.min(heights.length-2,Math.floor(t));
  return heights[i]+(heights[i+1]-heights[i])*(t-i);
 };
 const values=Array.from({length:97},(_,i)=>at(start+(end-start)*i/96));
 const low=Math.min(...values),high=Math.max(...values),range=Math.max(10,high-low);
 const py=(n:number)=>bottom-11-(n-low)/range*(height-26);
 for(let i=1;i<4;i++)line(left,top+i*height/4,right,top+i*height/4,'#406167',1);
 const points=values.map((v,i)=>[left+width*i/96,py(v)]);
 let outline='M '+points.map(([x,y])=>x.toFixed(1)+' '+y.toFixed(1)).join(' L ');
 const fill=outline+' L '+right+' '+bottom+' L '+left+' '+bottom+' Z';
 el('path',{d:fill,fill:'#6aad38','fill-opacity':'.84',stroke:'none'});
 el('path',{d:outline,fill:'none',stroke:'#f6d58c','stroke-width':'5','stroke-linejoin':'round'});
 const markerX=left+width*(pos-start)/(end-start);
 const markerY=py(at(pos));
 line(markerX,top+4,markerX,bottom-4,'#fff0d4',3);
 el('circle',{cx:String(markerX),cy:String(markerY),r:'9',fill:'#fff0d4',stroke:'#102f36','stroke-width':'3'});
 const grade=Number.isFinite(frame.gradePercent)?frame.gradePercent:0;
 rect(Math.max(left+8,Math.min(right-143,markerX-66)),top+7,132,41,'#fcf0d6','#214f55',2);
 text(Math.max(left+74,Math.min(right-77,markerX)),top+36,grade.toFixed(1)+'% NOW',19,'#102f36','middle');
 text(75,1034,(frame.distanceMeters/1609.344).toFixed(1)+' mi ridden',20);
 text(1189,1034,'NEXT '+Math.round((end-pos)*frame.totalMeters/1609.344*10)/10+' mi',19,'#102f36','end');
}
