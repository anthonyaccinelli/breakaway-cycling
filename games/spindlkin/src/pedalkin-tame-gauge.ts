/** Persistent animated tame gauge. Original Illustrator encounter artwork stays
 * intact. This is rendered independently of the frequently replaced HUD layer.
 */
const NS='http://www.w3.org/2000/svg';
const clamp=(x:number,a:number,b:number)=>Math.max(a,Math.min(b,x));
type Gauge={root:SVGGElement;fill:SVGRectElement;zone:SVGRectElement;position:number;low:number;high:number;desired:number;desiredLow:number;desiredHigh:number;raf:number;last:number};
const gauges=new WeakMap<SVGSVGElement,Gauge>();
const TRACK_X=474,TRACK_Y=749,TRACK_W=972,TRACK_H=49;
const X=497,Y=760,W=946,H=31;
function el<T extends SVGElement>(tag:string,attrs:Record<string,string>,parent:SVGElement):T{
 const node=parent.ownerDocument.createElementNS(NS,tag) as T;
 for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
 parent.appendChild(node);return node;
}
export type TameGaugeState={
 effort:number;targetMin:number;targetMax:number;axisMin:number;axisMax:number;moving:boolean;outcome:string|null;
};
export function updateTameGauge(svg:SVGSVGElement,s:TameGaugeState){
 let g=gauges.get(svg);
 const toPos=(v:number)=>clamp((v-s.axisMin)/Math.max(1,s.axisMax-s.axisMin),.025,.975);
 if(!g||!g.root.isConnected){
  const root=el<SVGGElement>('g',{id:'pk-tame-gauge','pointer-events':'none'},svg);
  el('rect',{x:String(TRACK_X),y:String(TRACK_Y),width:String(TRACK_W),height:String(TRACK_H),rx:'10',fill:'#fcf0d6',stroke:'#102f36','stroke-width':'3'},root);
  const clip=el<SVGClipPathElement>('clipPath',{id:'pk-tame-fill-clip'},root);
  el('rect',{x:String(X+3),y:String(Y+3),width:String(W-6),height:String(H-6),rx:'3'},clip);
  // The dark target band is behind the effort bar and moves for each phase.
  const zone=el<SVGRectElement>('rect',{y:String(Y+3),height:String(H-6),fill:'#17363d','clip-path':'url(#pk-tame-fill-clip)'},root);
  const fill=el<SVGRectElement>('rect',{x:String(X+3),y:String(Y+6),height:String(H-12),rx:'2','clip-path':'url(#pk-tame-fill-clip)'},root);
  const p=toPos(s.effort),lo=toPos(s.targetMin),hi=toPos(s.targetMax);
  g={root,fill,zone,position:p,low:lo,high:hi,desired:p,desiredLow:lo,desiredHigh:hi,raf:0,last:0};
  gauges.set(svg,g);
 }
 g.desired=toPos(s.effort);g.desiredLow=toPos(s.targetMin);g.desiredHigh=toPos(s.targetMax);
 const color=s.outcome||!s.moving?'#a0b3ae':s.effort<s.targetMin?'#f6d58c':s.effort>s.targetMax?'#cf716e':'#6aad38';
 g.fill.setAttribute('fill',color);
 const current=g;
 const paint=()=>{
  current.zone.setAttribute('x',String(X+W*current.low));
  current.zone.setAttribute('width',String(Math.max(1,W*(current.high-current.low))));
  current.fill.setAttribute('width',String(clamp(W*current.position-6,4,W-6)));
 };
 const animate=(now:number)=>{
  current.raf=0;
  if(!current.root.isConnected)return;
  const dt=current.last?clamp((now-current.last)/1000,0,.05):.016;
  current.last=now;
  const ease=1-Math.exp(-dt/.085); // ~0.25 s to settle (95%)
  current.position+= (current.desired-current.position)*ease;
  const zoneEase=1-Math.exp(-dt/.135); // ~0.4 s to settle (95%); moving target stays legible
  current.low+=(current.desiredLow-current.low)*zoneEase;
  current.high+=(current.desiredHigh-current.high)*zoneEase;
  paint();
  if(Math.max(Math.abs(current.position-current.desired),Math.abs(current.low-current.desiredLow),Math.abs(current.high-current.desiredHigh))>.0005){
   current.raf=requestAnimationFrame(animate);
  }else{current.position=current.desired;current.low=current.desiredLow;current.high=current.desiredHigh;paint();current.last=0;}
 };
 if(!g.raf)g.raf=requestAnimationFrame(animate);
}
export function removeTameGauge(svg:SVGSVGElement){
 const g=gauges.get(svg);if(!g)return;
 if(g.raf)cancelAnimationFrame(g.raf);
 g.root.remove();gauges.delete(svg);
}
