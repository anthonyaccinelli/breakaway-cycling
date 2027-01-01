/** Explore to encounter and back, in pixels (owner, Dec 31): "Pixel fade. Pixel spin. Pixel break."
 * Each draws from a small picture of where the rider was to a small picture of where they are going,
 * on one canvas over both. They take turns until the owner picks one.
 * ?encounterTransition=fade|spin|break holds one. Presentation only. */
import {nextStep} from './spindlkin-frame';
import type {CancelStep} from './spindlkin-frame';
export const TRANSITION_STYLES=['fade','spin','break'] as const;
export type TransitionStyle=typeof TRANSITION_STYLES[number];
export const TRANSITION_MS:Record<TransitionStyle,number>={fade:1000,spin:1300,break:1300};
const W=480,H=270;
const clamp=(v:number)=>v<0?0:v>1?1:v;
const smooth=(t:number)=>{t=clamp(t);return t*t*(3-2*t);};
const hash=(x:number,y:number)=>{let h=Math.imul(x+1,374761393)^Math.imul(y+1,668265263);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296;};

/** Blocks grow, turn over one by one, and shrink back to the new picture. */
function fade(out:Uint32Array,a:Uint32Array,b:Uint32Array,t:number){
 const SIZES=[1,2,3,5,6,10],k=1-Math.abs(t*2-1),size=SIZES[Math.min(SIZES.length-1,Math.floor(Math.min(1,k*1.5)*SIZES.length))];
 const turned=smooth((t-.22)/.56);
 for(let y=0;y<H;y+=size)for(let x=0;x<W;x+=size){
  // Blocks turn over in groups of 10 pixels at most, in a steady random order.
  const from=hash(Math.floor(x/10),Math.floor(y/10))<turned?b:a;
  const c=from[Math.min(H-1,y+(size>>1))*W+Math.min(W-1,x+(size>>1))];
  for(let j=y;j<Math.min(H,y+size);j++)out.fill(c,j*W+x,j*W+Math.min(W,x+size));
 }
}
/** The picture winds up around the middle and unwinds as the new one. */
function spin(out:Uint32Array,a:Uint32Array,b:Uint32Array,t:number){
 const k=1-Math.abs(t*2-1),wind=k*k*(3-2*k),way=t<.5?1:-1,turned=clamp((t-.42)/.16),R=275,size=k>.75?4:k>.4?3:k>.12?2:1;
 const zoom=1-wind*.35;
 for(let y=0;y<H;y+=size)for(let x=0;x<W;x+=size){
  const dx=x+size/2-W/2,dy=y+size/2-H/2,r=Math.sqrt(dx*dx+dy*dy),near=Math.max(0,1-r/R);
  const angle=way*wind*(.5+7.5*near*near),s=Math.sin(angle),c=Math.cos(angle);
  let u=Math.round((dx*c-dy*s)*zoom+W/2),v=Math.round((dx*s+dy*c)*zoom+H/2);
  // Past the edge, the picture mirrors, so no blank corner ever shows.
  if(u<0)u=-u;if(u>=W)u=2*W-2-u;if(v<0)v=-v;if(v>=H)v=2*H-2-v;
  u=Math.max(0,Math.min(W-1,u));v=Math.max(0,Math.min(H-1,v));
  const from=hash(x,y)*.5+near*.5<turned*1.001?b:a,p=from[v*W+u];
  for(let j=y;j<Math.min(H,y+size);j++)out.fill(p,j*W+x,j*W+Math.min(W,x+size));
 }
}
/** Square pieces of the old picture: x, y, size. Bigger and smaller ones, the same every time. */
const PIECES=(()=>{const list:{x:number;y:number;s:number;d:number;q:number}[]=[];
 for(let y=0;y<H;y+=30)for(let x=0;x<W;x+=30){
  const small=hash(x,y)<.55,s=small?15:30;
  for(let j=0;j<30;j+=s)for(let i=0;i<30;i+=s){const cx=x+i+s/2-W/2,cy=y+j+s/2-H/2;
   list.push({x:x+i,y:y+j,s,d:Math.hypot(cx,cy*1.3)/300,q:hash(x+i+7,y+j+3)});}
 }
 return list;})();
/** Cracks run out from the middle, then the pieces drop away in front of the new picture. */
function breakUp(g:CanvasRenderingContext2D,a:CanvasImageSource,b:CanvasImageSource,t:number){
 g.drawImage(b,0,0);
 for(const p of PIECES){
  const crack=t>p.d*.2,start=.16+p.d*.22+p.q*.1,f=Math.max(0,(t-start)/(1-.16-.22-.1));
  if(f>=1)continue;
  const fall=f*f*(H+80)*1.5-Math.sin(Math.min(1,f*3)*Math.PI)*7,side=(p.x+p.s/2-W/2)*f*.45;
  const turn=Math.round((p.q-.5)*f*9*4)/4;
  g.save();g.translate(Math.round(p.x+p.s/2+side),Math.round(p.y+p.s/2+fall));
  if(f>0)g.rotate(turn*.5);
  const inset=crack?1:0,s=p.s-inset;
  g.drawImage(a,p.x,p.y,s,s,-p.s/2,-p.s/2,s,s);
  if(f>0){g.fillStyle='rgba(6,12,24,.35)';g.fillRect(-p.s/2,p.s/2-inset-2,s,2);}
  g.restore();
 }
}

type Draw=(g:CanvasRenderingContext2D)=>void;
export function createPixelTransitions(canvas:HTMLCanvasElement){
 canvas.width=W;canvas.height=H;canvas.hidden=true;
 const g=canvas.getContext('2d')!;g.imageSmoothingEnabled=false;
 const sheet=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const q=c.getContext('2d',{willReadFrequently:true})!;q.imageSmoothingEnabled=false;return {c,q};};
 const A=sheet(),B=sheet(),out=g.createImageData(W,H),pixels=new Uint32Array(out.data.buffer);
 const asked=new URLSearchParams(location.search).get('encounterTransition') as TransitionStyle;
 let held:TransitionStyle|null=TRANSITION_STYLES.includes(asked)?asked:null,turn=0,frame:CancelStep=()=>{},style:TransitionStyle='fade';
 const read=(s:{q:CanvasRenderingContext2D})=>new Uint32Array(s.q.getImageData(0,0,W,H).data.buffer);
 const shot=(s:{q:CanvasRenderingContext2D},draw:Draw)=>{s.q.setTransform(1,0,0,1,0,0);s.q.globalCompositeOperation='source-over';s.q.filter='none';s.q.fillStyle='#0c1424';s.q.fillRect(0,0,W,H);draw(s.q);};
 const stop=()=>{frame();canvas.hidden=true;};
 return {
  /** One style, or null for all three in turn. */
  hold(next:TransitionStyle|null){held=next&&TRANSITION_STYLES.includes(next)?next:null;},
  /** The way back uses the style that brought the rider in. live: redraw the new picture each frame. */
  run(from:Draw,to:Draw,o:{back?:boolean;live?:boolean;done:()=>void}){
   stop();
   if(!o.back){style=held||TRANSITION_STYLES[turn%TRANSITION_STYLES.length];turn++;}
   shot(A,from);shot(B,to);
   const calm=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,use:TransitionStyle=calm?'fade':style,ms=calm?400:TRANSITION_MS[use];
   const a=use==='break'?null:read(A);let b=use==='break'?null:read(B);
   canvas.dataset.style=use;canvas.hidden=false;
   const t0=performance.now();
   const step=()=>{
    const t=clamp((performance.now()-t0)/ms);
    if(o.live&&t>.1){shot(B,to);if(b)b=read(B);}
    if(use==='break')breakUp(g,A.c,B.c,t);
    else{(use==='spin'?spin:fade)(pixels,a!,b!,t);g.putImageData(out,0,0);}
    canvas.dataset.progress=t.toFixed(2);
    if(t<1)frame=nextStep(step);else{stop();o.done();}
   };
   step();
   return use;
  },
  stop
 };
}
