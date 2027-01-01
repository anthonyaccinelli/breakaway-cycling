/** Full-width 2D pixel road for Explore (presentation only).
 * Drawn entirely from the art pack in public/pedalkin/biomes/side/<biome>/,
 * described by its manifest.json. World pixels are 2x2 screen pixels: the
 * 640x240 world fills the 1920x720 road window (3x pixels: zoomed in 50%
 * on Nov 24, was 960x360 at 2x). No ride, trainer, TCX or
 * encounter state is read back from this module. */
import {ROAD_GRADE_PALETTES} from './spindlkin-biome-visuals';
import {biomeAt,elevationAt,gradeAt,gradeBucket,MIX,mixAt} from './spindlkin-route-view';
import type {RouteShape} from './spindlkin-route-view';
import type {BiomeId} from './spindlkin-biome-journey';

export const ROAD_SCREEN={width:1920,height:720} as const;
const S=3,W=ROAD_SCREEN.width/S,H=ROAD_SCREEN.height/S;
/** Sprite sizes were authored for 2x world pixels; keep them in proportion. */
const K=S/2;
const MPP=.6;            // metres per world pixel along the road
const LAYER_TOP=80;      // manifest row shown at the top of the window
export const RX=Math.min(170,Math.round(W*.3)); // rider column
const BASE_ROW=Math.round(H*(.649-.21*.357)); // road row at rest (before resting on the profile)
const MILE=1609.344;
const ROOT='pedalkin/biomes/side/';

type Pix={w:number;h:number;d:Uint32Array;top?:number};
/** cluster: [min,max] extra copies drawn beside the picked one, so trees grow in clumps. */
type Prop={name:string;weight:number;v:Pix[];cluster?:[number,number]};
type BiomeArt={sky:Pix|null;far:Pix|null;mid:Pix|null;near:Pix|null;fg:Pix|null;
 verge:Pix;road:Pix;soil:Pix;clouds:Pix[];back:Prop[];front:Prop[];cycle:Record<string,number[]>};
type Manifest={
 layers:Record<'sky'|'far'|'mid'|'near'|'fg',{file:string;speed:number;drift?:number}>;
 textures:{verge:string;road:string;soil:string};
 common:{marker:string};
 biomes:Record<string,{clouds:string[];back:{name:string;weight:number;files:string[];cluster?:[number,number]}[];front:{name:string;weight:number;files:string[]}[];cycle?:Record<string,string[]>}>;
};
/** Ground-level art scattered over the grade bars below the road (no trees). */
const GROUND:Record<BiomeId,string[]>={forest:['rock','bush','flowers'],coast:['drift','beachgrass','flowers'],
 desert:['rock','sage','rabbitbrush'],mountain:['boulder','flowers']};

const hexCache:Record<string,[number,number,number]>={};
const rgb=(h:string):[number,number,number]=>hexCache[h]||(hexCache[h]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)) as [number,number,number]);
const packed=(h:string)=>{const[r,g,b]=rgb(h);return((255<<24)|(b<<16)|(g<<8)|r)>>>0;};
const shadeCache:Record<string,number[]>={};
function gradeShades(h:string):number[]{
 if(shadeCache[h])return shadeCache[h];
 const sh=(a:number)=>{const[r,g,b]=rgb(h),f=(v:number)=>Math.max(0,Math.min(255,v+a));return((255<<24)|(f(b)<<16)|(f(g)<<8)|f(r))>>>0;};
 return shadeCache[h]=[packed(h),sh(34),sh(-46),sh(-22)];
}
export function hash2(x:number,y:number,s:number):number{
 let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul((s|0)+1,2246822519);
 h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h>>>0)/4294967296;
}
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
const bay=(x:number,y:number)=>BAYER[(y&3)*4+(x&3)];
/** 0 to 1 at a place on the ground (x along it, k rows down): big soft patches, broken up by stones. */
function patch(x:number,k:number):number{
 const ease=(f:number)=>f*f*(3-2*f),u=x/34,v=k/13,i=Math.floor(u),j=Math.floor(v),a=ease(u-i),b=ease(v-j);
 const row=(n:number)=>hash2(i,n,91)*(1-a)+hash2(i+1,n,91)*a;
 return (row(j)*(1-b)+row(j+1)*b)*.6+hash2(x>>1,k>>1,92)*.4;
}
const blendColor=(a:number,b:number,t:number)=>{
 const m=(s:number)=>Math.round(((a>>>s)&255)+(((b>>>s)&255)-((a>>>s)&255))*t);
 return ((255<<24)|(m(16)<<16)|(m(8)<<8)|m(0))>>>0;
};
/** The first row of a backdrop layer with anything on it. */
const firstRows=new WeakMap<Pix,number>();
function firstRow(p:Pix):number{
 let n=firstRows.get(p);
 if(n===undefined){const i=p.d.findIndex(c=>c>>>24>=128);firstRows.set(p,n=i<0?p.h:Math.floor(i/p.w));}
 return n;
}
const canvas=(w:number,h:number)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const assetUrl=(path:string)=>new URL(ROOT+path,document.baseURI).pathname;

function loadPix(path:string):Promise<Pix>{
 return new Promise((resolve,reject)=>{
  const image=new Image();
  image.onload=()=>{
   const c=canvas(image.width,image.height),g=c.getContext('2d')!;g.drawImage(image,0,0);
   const d=new Uint32Array(g.getImageData(0,0,image.width,image.height).data.buffer);
   // First row with any opaque pixel, so transparent bands are skipped.
   let top=0;scan:for(;top<image.height;top++)for(let x=0;x<image.width;x++)if((d[top*image.width+x]>>>24)>=128)break scan;
   resolve({w:image.width,h:image.height,d,top});
  };
  image.onerror=()=>reject(Error('missing road art '+path));
  image.src=assetUrl(path);
 });
}
function line(P:(x:number,y:number,c:string)=>void,x0:number,y0:number,x1:number,y1:number,c:string){
 x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);
 const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy;
 for(;;){P(x0,y0,c);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx;}if(e2<=dx){e+=dx;y0+=sy;}}
}

export type RoadFrame={
 route:RouteShape;
 riderMeters:number;
 dt:number;
 cadenceRpm:number;
 speedMps:number;
 buddy:HTMLImageElement|null;
 /** Mirror the following Buddy so it faces the direction of travel. */
 buddyFlip?:boolean;
 verticalExaggeration:number;
 /** Highest drawn row of the elevation profile per screen column (profile
  * canvas coordinates); the road rests just above it and never overlaps. */
 profileTop:Int16Array|null;
 profileTopOffset:number;
 /** No profile under the road: keep this many world rows of ground below
  * its lowest point, and start the backdrop layers at this manifest row
  * (smaller = scenery sits lower, more sky and mountains). */
 groundRows?:number;
 layerTop?:number;
 /** Keep the whole road in view: however steep, its highest point in the
  * window stops at the top edge (a climb ends at the top right corner). */
 fitTop?:boolean;
};

/** Rows of grass drawn above the road surface. */
const VERGE_ROWS=6;

// The rider's jersey, helmet and skin, picked in Rider Settings (ride-character.js kit()).
export type RiderKit=[string,string,string,{light:string;shade:string;face:string;arm:string;near:string;far:string}];
const PLAIN_KIT:RiderKit=['#9f7355','#543a27','#f4d17d',{light:'#dcaa78',shade:'#9d7049',face:'#e3ab7c',arm:'#d39a6e',near:'#e0a878',far:'#b98760'}];
export const riderKit=():RiderKit=>(globalThis as unknown as {RideCharacter?:{kit?():RiderKit}}).RideCharacter?.kit?.()??PLAIN_KIT;
export class SpindlkinRoadRenderer{
 readonly canvas:HTMLCanvasElement;
 /** World pixels go straight into a 640x240 canvas that CSS scales 3x
  * (pixelated); the rider and Buddy go on a separate 1920x720 sprite layer. */
 private ctx:CanvasRenderingContext2D;
 private sprites:CanvasRenderingContext2D;
 private image:ImageData;
 private buf:Uint32Array;
 private alt:Uint32Array;
 private ry=new Int16Array(W);
 private rT=new Int16Array(W);
 private el=new Float32Array(W);
 private riderCanvas=canvas(34,32);
 private manifest:Manifest|null=null;
 private art:Partial<Record<BiomeId,BiomeArt>>={};
 private marker:Pix|null=null;
 private ready=false;
 private failed='';
 private time=0;
 private crank=0;
 private wheel=0;
 private camElev:number|null=null;
 private lift=NaN;
 private seed=1;
 /** Lowest screen row the road surface occupied on the last frame. */
 lastRoadBottom=0;
 /** Highest screen row of the road surface on the last frame (negative = off the top). */
 lastRoadTop=0;
 /** Smallest screen-pixel gap between the road's underside and the profile
  * (negative would mean overlap). Infinity when no profile is drawn. */
 lastProfileGap=Infinity;
 /** Ground objects drawn last frame and their worst overlap into the profile (px). */
 lastPropCount=0;
 lastPropOverlap=-Infinity;
 lastBuddyFlipped=false;
 /** The backdrop's biome dissolve on the last frame: `t` of the way from
  * `from` to `to` (t=0 all `from`). Screens tint their frame with the same
  * mix so the colour around the road fades in step with the pixels. */
 lastBackdrop:{from:BiomeId;to:BiomeId;t:number}={from:'forest',to:'forest',t:0};
 /** Degrees, positive = nose up (climbing). Eased toward the road's slope. */
 lastRiderPitch=0;
 lastBuddyPitch=0;
 private riderAngle=0;
 private buddyAngle=0;
 private layerTop=LAYER_TOP;
 /** rows: world rows to draw. 240 fills the road window; more shows extra ground below it. */
 constructor(target:HTMLCanvasElement,spriteLayer:HTMLCanvasElement,private rows=H){
  this.canvas=target;
  target.width=W;target.height=rows;this.alt=new Uint32Array(W*rows);
  spriteLayer.width=ROAD_SCREEN.width;spriteLayer.height=ROAD_SCREEN.height;
  this.ctx=target.getContext('2d')!;
  this.sprites=spriteLayer.getContext('2d')!;
  this.sprites.imageSmoothingEnabled=false;
  this.image=this.ctx.createImageData(W,rows);
  this.buf=new Uint32Array(this.image.data.buffer);
 }
 isReady(){return this.ready;}
 async load():Promise<void>{
  try{
   const response=await fetch(assetUrl('manifest.json'));
   if(!response.ok)throw Error('road manifest '+response.status);
   const manifest=await response.json() as Manifest;
   this.marker=await loadPix(manifest.common.marker).catch(()=>null);
   for(const [biome,spec] of Object.entries(manifest.biomes)){
    const L=manifest.layers,T=manifest.textures;
    const layer=(k:keyof Manifest['layers'])=>loadPix(biome+'/'+L[k].file).catch(()=>null);
    const props=(list:{name:string;weight:number;files:string[];cluster?:[number,number]}[])=>Promise.all(list.map(async p=>({name:p.name,weight:p.weight,
     cluster:Array.isArray(p.cluster)&&p.cluster.length===2?[Math.max(0,p.cluster[0]|0),Math.max(0,p.cluster[1]|0)] as [number,number]:undefined,
     v:await Promise.all(p.files.map(f=>loadPix(biome+'/'+f)))})));
    const [sky,far,mid,near,fg,verge,road,soil,clouds,back,front]=await Promise.all([
     layer('sky'),layer('far'),layer('mid'),layer('near'),layer('fg'),
     loadPix(biome+'/'+T.verge),loadPix(biome+'/'+T.road),loadPix(biome+'/'+T.soil),
     Promise.all(spec.clouds.map(f=>loadPix(biome+'/'+f))),props(spec.back),props(spec.front)]);
    const cycle:Record<string,number[]>={};
    for(const [k,arr] of Object.entries(spec.cycle||{}))cycle[k]=arr.map(packed);
    // An empty placeholder layer (all transparent) is skipped.
    const nearUsed=near&&near.d.some(c=>(c>>>24)>=128)?near:null;
    this.art[biome as BiomeId]={sky,far,mid,near:nearUsed,fg,verge,road,soil,clouds,back,front,cycle};
   }
   this.manifest=manifest;this.ready=true;
  }catch(error){
   this.failed=error instanceof Error?error.message:String(error);
   console.warn('Spindlkin road art could not load:',error);
  }
 }
 /** The road's top row in a column of the road canvas, as last drawn. */
 roadRow(x:number){return this.ry[Math.max(0,Math.min(W-1,Math.round(x)))]||0;}
 setSeed(seed:number){this.seed=Number.isFinite(seed)?seed|0:1;}
 private biomeArt(b:BiomeId):BiomeArt{return this.art[b]||this.art.forest!;}
 private blit(buf:Uint32Array,s:Pix,x:number,y:number){
  x|=0;y|=0;
  for(let j=0;j<s.h;j++){const yy=y+j;if(yy<0||yy>=this.rows)continue;const row=yy*W;
   for(let i=0;i<s.w;i++){const xx=x+i;if(xx<0||xx>=W)continue;const c=s.d[j*s.w+i];if((c>>>24)>=128)buf[row+xx]=c;}}
 }
 private layer(buf:Uint32Array,s:Pix|null,xoff:number,yoff:number,cyc?:number[]){
  if(!s)return;const w=s.w,shift=Math.floor(this.time*5);
  for(let y=Math.max(0,(s.top||0)-yoff);y<this.rows;y++){let sy=y+yoff;if(sy<0)continue;if(sy>=s.h)sy=s.h-1;const row=sy*w;let sx=((Math.floor(xoff)%w)+w)%w;
   for(let x=0;x<W;x++,sx++){if(sx>=w)sx=0;let c=s.d[row+sx];if((c>>>24)<128)continue;
    if(cyc){for(let i=0;i<cyc.length;i++)if(c===cyc[i]){c=cyc[(i+shift)%cyc.length];break;}}
    buf[y*W+x]=c;}}
 }
 private skyCache=new Map<Pix,Uint32Array>();
 /** The sky never scrolls: build it once per biome, then copy it in. */
 private sky(buf:Uint32Array,s:Pix|null,yoff:number){
  if(!s)return;
  let cached=this.skyCache.get(s);
  if(!cached){
   cached=new Uint32Array(W*this.rows);
   for(let y=0;y<this.rows;y++){const sy=Math.max(0,Math.min(s.h-1,y+yoff)),row=sy*s.w;
    for(let x=0;x<W;x++)cached[y*W+x]=s.d[row+(x<s.w?x:s.w-4+(x&3))];}
   this.skyCache.set(s,cached);
  }
  buf.set(cached);
 }
 private background(buf:Uint32Array,b:BiomeId,camPx:number,es:number){
  const a=this.biomeArt(b),L=this.manifest!.layers;
  this.sky(buf,a.sky,this.layerTop);
  for(let i=0;i<5&&a.clouds.length;i++){
   const span=W+120,x=((i*173+hash2(i,9,1)*300-camPx*.06-this.time*4)%span+span)%span-60;
   const y=12+Math.round(hash2(i,3,2)*Math.max(10,(150+es*.12)*.45));
   this.blit(buf,a.clouds[i%a.clouds.length],x,y);
  }
  for(const k of ['far','mid','near'] as const)
   this.layer(buf,a[k],camPx*L[k].speed,this.layerTop-Math.round(es*(L[k].drift||0)),a.cycle[k]);
 }
 /** Between two places: the new one's hills rise from behind the road while the old ones sink. */
 private between(buf:Uint32Array,{from,to,w}:{from:BiomeId;to:BiomeId;w:number},camPx:number,es:number,low:number){
  const A=this.biomeArt(from),B=this.biomeArt(to),L=this.manifest!.layers,t=w*w*(3-2*w);
  this.sky(buf,A.sky,this.layerTop);this.sky(this.alt,B.sky,this.layerTop);
  for(let i=0;i<W*this.rows;i++)buf[i]=blendColor(buf[i],this.alt[i],t);
  for(let i=0;i<5;i++){
   const art=hash2(i,4,7)<t?B:A;if(!art.clouds.length)continue;
   const span=W+120,x=((i*173+hash2(i,9,1)*300-camPx*.06-this.time*4)%span+span)%span-60;
   this.blit(buf,art.clouds[i%art.clouds.length],x,12+Math.round(hash2(i,3,2)*Math.max(10,(150+es*.12)*.45)));
  }
  for(const k of ['far','mid','near'] as const)for(const [a,up] of [[A,1-MIX.sink(w)],[B,MIX.rise(w)]] as const){
   const pix=a[k];if(!pix||up<=0)continue;
   const top=this.layerTop-Math.round(es*(L[k].drift||0)),down=Math.max(0,low+top-firstRow(pix)); // rows until it is out of sight
   this.layer(buf,pix,camPx*L[k].speed,top-Math.round((1-up)*down),a.cycle[k]);
  }
 }
 private pickEntry(list:Prop[],q:number):Prop|null{
  let acc=0;for(const p of list){acc+=p.weight;if(q<acc)return p;}return null;
 }
 private pickProp(list:Prop[],q:number,near:number):Pix|null{
  const p=this.pickEntry(list,q);return p?p.v[Math.floor(near*p.v.length)]||null:null;
 }
 private drawRider(jersey:RiderKit){
  const skin=jersey[3];
  const rg=this.riderCanvas.getContext('2d')!;
  rg.clearRect(0,0,34,32);
  const P=(x:number,y:number,c:string)=>{rg.fillStyle=c;rg.fillRect(Math.round(x),Math.round(y),1,1);};
  const G=29,crank=this.crank,wheel=this.wheel;
  const wheelAt=(cx:number,cy:number)=>{
   for(let a=0;a<64;a++){const t=a/64*Math.PI*2;P(cx+Math.cos(t)*4.6,cy+Math.sin(t)*4.6,'#1b1d22');}
   for(let k=0;k<2;k++){const t=wheel+k*Math.PI/2;line(P,cx-Math.cos(t)*3.4,cy-Math.sin(t)*3.4,cx+Math.cos(t)*3.4,cy+Math.sin(t)*3.4,'#8c919b');}
   P(cx,cy,'#d8dde6');
  };
  const rh=[7,G-5],fh=[25,G-5],bb=[15,G-5],st=[13,G-14],ht=[23,G-13];
  const leg=(a:number,c1:string,c2:string)=>{
   const F=[bb[0]+Math.cos(a)*3,bb[1]+Math.sin(a)*3],Hp=[12.5,G-16];
   let dx=F[0]-Hp[0],dy=F[1]-Hp[1];const dd=Math.hypot(dx,dy),L=6.6,half=Math.min(dd/2,L-.01),hh=Math.sqrt(L*L-half*half);
   dx/=dd;dy/=dd;const K=[Hp[0]+dx*dd/2+dy*hh,Hp[1]+dy*dd/2-dx*hh];
   line(P,bb[0],bb[1],F[0],F[1],'#5d636e');line(P,Hp[0],Hp[1],K[0],K[1],c1);line(P,Hp[0]+1,Hp[1],K[0],K[1],c1);line(P,K[0],K[1],F[0],F[1],c2);
   P(F[0]+1,F[1],'#15161a');P(F[0],F[1],'#15161a');
  };
  leg(crank+Math.PI,'#14161d',skin.far);
  wheelAt(rh[0],rh[1]);wheelAt(fh[0],fh[1]);
  const fr='#e9eef4';
  line(P,rh[0],rh[1],bb[0],bb[1],fr);line(P,rh[0],rh[1],st[0],st[1],fr);line(P,bb[0],bb[1],st[0],st[1],fr);
  line(P,st[0],st[1],ht[0],ht[1],fr);line(P,bb[0],bb[1],ht[0]-1,ht[1]+2,fr);line(P,ht[0],ht[1],fh[0],fh[1],'#c7cdd6');
  line(P,11,G-15,14,G-15,'#15161a');line(P,ht[0],ht[1]-1,ht[0]+2,ht[1]-1,'#2b2f38');P(ht[0]+2,ht[1],'#2b2f38');P(ht[0]+1,ht[1]+1,'#2b2f38');
  const sh=[20,G-21];
  line(P,12,G-16,sh[0],sh[1],jersey[0]);line(P,12,G-17,sh[0],sh[1]-1,jersey[0]);line(P,13,G-15,sh[0]-1,sh[1]+1,jersey[1]);line(P,12,G-18,sh[0]-1,sh[1]-2,jersey[0]);
  // A long sleeve, its pale cuff and a dark glove, as in first person (owner, Dec 26).
  line(P,sh[0],sh[1],ht[0]+2,ht[1]-1,jersey[1]);P(ht[0]+1,ht[1]-2,'#dcc0ae');P(ht[0]+2,ht[1]-1,'#3c2e24');P(sh[0]+1,sh[1],jersey[1]);
  // Two jersey pixels the diagonal lines skip, so the back reads solid (owner, Dec 24).
  P(19,G-22,jersey[0]);P(17,G-21,jersey[0]);
  const hx=22,hy=G-23;
  for(const [x,y,c] of [[0,0,skin.face],[1,0,skin.face],[0,1,skin.arm],[1,1,skin.face],[-1,-1,jersey[2]],[0,-1,jersey[2]],[1,-1,jersey[2]],[-2,0,jersey[2]],[-1,0,jersey[2]],[2,-1,'#20232b'],[-2,-1,jersey[2]],[0,-2,jersey[2]],[-1,-2,jersey[2]]] as [number,number,string][])
   P(hx+x,hy+y,c);
  leg(crank,'#1f2230',skin.near);
 }
 render(f:RoadFrame):void{
  const ctx=this.ctx;
  this.time+=f.dt;
  this.crank+=Math.max(0,f.cadenceRpm)/60*Math.PI*2*f.dt;
  this.wheel+=Math.max(0,f.speedMps)/.34*f.dt;
  if(!this.ready||!this.manifest){
   ctx.fillStyle='#102f36';ctx.fillRect(0,0,W,this.rows);
   if(this.failed){ctx.fillStyle='#fcf0d6';ctx.font='12px monospace';ctx.fillText('ROAD ART UNAVAILABLE',20,30);}
   return;
  }
  const route=f.route,total=Math.max(1,route.totalMeters),riderM=Math.max(0,Math.min(total,f.riderMeters));
  const buf=this.buf,ry=this.ry,rT=this.rT,el=this.el,VEX=f.verticalExaggeration;
  let lo=Infinity,hi=-Infinity;
  this.layerTop=Number.isFinite(f.layerTop)?f.layerTop!:LAYER_TOP;
  const camPx=Math.floor(riderM/MPP)-RX,camM=camPx*MPP;
  const target=elevationAt(route,riderM);
  this.camElev=this.camElev===null||Math.abs(this.camElev-target)>80?target:this.camElev+(target-this.camElev)*Math.min(1,f.dt*3);
  const camElev=this.camElev;
  for(let x=0;x<W;x++){const m=(camPx+x)*MPP;rT[x]=15;el[x]=(elevationAt(route,Math.max(0,m))-camElev)*VEX;lo=Math.min(lo,el[x]);hi=Math.max(hi,el[x]);}
  // Ease the rise into the room there is instead of cutting it off: gentle
  // roads keep their shape, steeper still looks steeper, and nothing passes
  // the top edge. Rows: the lowest road row (as rested below) to VERGE_ROWS.
  const room=H-(f.groundRows||0)-15-2-VERGE_ROWS,rise=hi-lo;
  const fit=f.fitTop&&rise>1?room*Math.tanh(rise/room)/rise:1;
  for(let x=0;x<W;x++)ry[x]=Math.round(BASE_ROW-el[x]*fit);
  // Rest the road's underside just above whatever the profile draws in each
  // column: rise quickly if it would overlap, settle back down slowly.
  {
   const P=f.profileTop;let off=1e9;
   for(let x=0;x<W;x++){
    const pt=P?Math.min(P[2*x]??32767,P[2*x+1]??32767):32767;
    const floor=Number.isFinite(f.groundRows)?(H-f.groundRows!)*S:H*S;
    const limit=pt>=32767?floor:(f.profileTopOffset+pt);
    off=Math.min(off,limit/S-(ry[x]+rT[x])-2);
   }
   if(!Number.isFinite(this.lift))this.lift=off;
   this.lift+=(off-this.lift)*Math.min(1,f.dt*(off<this.lift?8:1.5));
   let sh=Math.floor(Math.min(this.lift,off));
   // While the road is still settling it may ride high; never above the top.
   if(f.fitTop){let top=Infinity;for(let x=0;x<W;x++)top=Math.min(top,ry[x]);sh=Math.max(sh,Math.min(Math.floor(off),VERGE_ROWS-top));}
   if(sh)for(let x=0;x<W;x++)ry[x]+=sh;
  }
  let bottom=0,gap=Infinity,highest=Infinity;
  for(let x=0;x<W;x++){
   bottom=Math.max(bottom,ry[x]+rT[x]);highest=Math.min(highest,ry[x]);
   const P=f.profileTop,pt=P?Math.min(P[2*x]??32767,P[2*x+1]??32767):32767;
   if(pt<32767)gap=Math.min(gap,f.profileTopOffset+pt-(ry[x]+rT[x])*S);
  }
  this.lastRoadBottom=bottom*S;this.lastRoadTop=highest*S;this.lastProfileGap=gap;
  const es=Math.max(-120,Math.min(120,-(camElev-elevationAt(route,0))*VEX*.25));
  // Backdrop: one place's hills rise as the other's sink.
  const now=mixAt(route,camM+W*MPP*.5);
  this.lastBackdrop={from:now.from,to:now.to,t:now.w};
  if(now.from===now.to)this.background(buf,now.from,camPx,es);
  else{let low=0;for(let x=0;x<W;x++)low=Math.max(low,ry[x]);this.between(buf,now,camPx,es,low);}
  // Per-column biome: cb the new place, cbo the old. ctt: how much of what grows here is the new
  // place's; cgt: how much of the ground is (1 = all).
  const cb:BiomeId[]=new Array(W),cbo:BiomeId[]=new Array(W),ctt=new Float32Array(W),cgt=new Float32Array(W);
  for(let x=0;x<W;x++){
   const q=mixAt(route,(camPx+x)*MPP),same=q.from===q.to;
   cb[x]=q.to;cbo[x]=q.from;ctt[x]=same?1:MIX.trees(q.w);cgt[x]=same?1:MIX.ground(q.w);
  }
  // The ground turns in soft patches and single stones that belong to the road, not the screen.
  const fresh=(x:number,k:number)=>cgt[x]>=1||(cgt[x]>0&&patch(camPx+x,k)<cgt[x]);
  const pb=(x:number,k:number)=>fresh(x,k)?cb[x]:cbo[x];
  const colB=(x:number)=>{const xc=Math.max(0,Math.min(W-1,x));return hash2(camPx+xc,0,77)<ctt[xc]?cb[xc]:cbo[xc];};
  // Back verge (6 rows above the road).
  for(let x=0;x<W;x++){const tx=(((camPx+x)%64)+64)%64,y0=ry[x];
   for(let k=0;k<6;k++){const y=y0-6+k;if(y<0||y>=this.rows)continue;const v=this.biomeArt(pb(x,k-6)).verge;buf[y*W+x]=v.d[Math.min(5,k)*v.w+tx];}}
  // Props behind the road every 5 m, chosen by route seed; a marker every half mile.
  for(let k=Math.floor(camM/5)-8;k<=Math.floor((camM+W*MPP)/5)+2;k++){
   const m=k*5+hash2(k,1,this.seed)*3;if(m<0)continue;
   const x=Math.round(m/MPP)-camPx,xc=Math.max(0,Math.min(W-1,x));
   const isMarker=k>0&&this.marker&&Math.floor((k*5)/(MILE/2))!==Math.floor((k*5+5)/(MILE/2));
   const entry=isMarker?null:this.pickEntry(this.biomeArt(colB(x)).back,hash2(k,2,this.seed+11));
   // A clump: extra copies a few pixels either side, drawn first (behind) and a pixel higher.
   if(entry?.cluster){
    const [lo,hi]=entry.cluster,extra=lo+Math.floor(hash2(k,4,this.seed+17)*(hi-lo+1));
    for(let e=0;e<extra;e++){
     const v=entry.v[Math.floor(hash2(k,5+e,this.seed+19)*entry.v.length)];if(!v)continue;
     const dx=Math.round((e%2?1:-1)*(3+hash2(k,7+e,this.seed+23)*Math.max(3,v.w*.45)));
     const ex=Math.max(0,Math.min(W-1,x+dx));
     this.blit(buf,v,x+dx-Math.round(v.w/2),ry[ex]-3-v.h);
    }
   }
   const sp=isMarker?this.marker:entry?entry.v[Math.floor(hash2(k,3,this.seed+13)*entry.v.length)]||null:null;
   if(sp)this.blit(buf,sp,x-Math.round(sp.w/2),ry[xc]-2-sp.h);
  }
  // Road texture with grade-coloured shoulders, grade bars below it.
  for(let x=0;x<W;x++){
   const wx=camPx+x,tx=((wx%64)+64)%64,y0=ry[x];
   const mg=(Math.floor(wx/4)*4+2)*MPP,gg=mg>=0?gradeBucket(gradeAt(route,mg)):1,edge=((wx%4)+4)%4===3;
   // Colours are fixed for a column unless it straddles a biome boundary.
   const mixed=cgt[x]<1,b0=cb[x],b1=cbo[x];
   const sh0=gradeShades(ROAD_GRADE_PALETTES[b0][gg]),sh1=mixed?gradeShades(ROAD_GRADE_PALETTES[b1][gg]):sh0;
   const road0=this.biomeArt(b0).road,road1=mixed?this.biomeArt(b1).road:road0;
   for(let y=Math.max(0,y0);y<this.rows;y++){
    const k=y-y0,useNew=!mixed||fresh(x,k);let c:number;
    if(k>=10){const sh=useNew?sh0:sh1,d=k-10;c=d<2?sh[1]:edge?sh[3]:(bay(x,y)<Math.min(.6,d/260)?sh[2]:sh[0]);}
    else{const r=useNew?road0:road1;c=r.d[k*r.w+tx];}
    buf[y*W+x]=c;
   }
  }
  // Ground objects over the grade bars (nearer = lower = drawn later), and
  // never below the top of the elevation profile so none show through it.
  const items:{sp:Pix;x:number;y:number}[]=[];
  for(let k=Math.floor(camM/4)-4;k<=Math.floor((camM+W*MPP)/4)+2;k++){
   if(hash2(k,21,this.seed)>.34+(this.rows>H?.2:0))continue;
   const m=k*4+hash2(k,22,this.seed)*3,x=Math.round(m/MPP)-camPx,xc=Math.max(0,Math.min(W-1,x)),bio=colB(x);
   const list=this.biomeArt(bio).back.filter(p=>GROUND[bio].includes(p.name));if(!list.length)continue;
   const tot=list.reduce((s,p)=>s+p.weight,0),q=hash2(k,23,this.seed)*tot;let acc=0,pick=list[0];
   for(const p of list){acc+=p.weight;if(q<acc){pick=p;break;}}
   const sp=pick.v[Math.floor(hash2(k,24,this.seed)*pick.v.length)];if(!sp)continue;
   const y=ry[xc]+rT[xc]+4+Math.floor(Math.pow(hash2(k,25,this.seed),1.4)*(70+this.rows-H));
   let limit=1e9;
   if(f.profileTop){for(let i=Math.max(0,x-(sp.w>>1));i<=Math.min(W-1,x+(sp.w>>1));i++)
    limit=Math.min(limit,(f.profileTopOffset+Math.min(f.profileTop[2*i]??32767,f.profileTop[2*i+1]??32767))/S-1);}
   if(y<=limit)items.push({sp,x,y});
  }
  items.sort((p,q)=>p.y-q.y);
  let worst=-Infinity;
  for(const it of items){
   this.blit(buf,it.sp,it.x-(it.sp.w>>1),it.y-it.sp.h);
   if(f.profileTop)for(let i=Math.max(0,it.x-(it.sp.w>>1));i<=Math.min(W-1,it.x+(it.sp.w>>1));i++){
    const pt=Math.min(f.profileTop[2*i]??32767,f.profileTop[2*i+1]??32767);
    if(pt<32767)worst=Math.max(worst,it.y*S-(f.profileTopOffset+pt));
   }
  }
  this.lastPropCount=items.length;this.lastPropOverlap=worst;
  // Roadside tufts and flowers every 7 m.
  for(let k=Math.floor(camM/7)-2;k<=Math.floor((camM+W*MPP)/7)+2;k++){
   const x=Math.round((k*7)/MPP)-camPx,xc=Math.max(0,Math.min(W-1,x));
   const sp=this.pickProp(this.biomeArt(colB(x)).front,hash2(k,6,this.seed),hash2(k,8,this.seed));
   if(sp)this.blit(buf,sp,x-Math.round(sp.w/2),ry[xc]+rT[xc]-sp.h+2+Math.floor(hash2(k,7,1)*5));
  }
  ctx.putImageData(this.image,0,0);
  // Buddy rides behind the rider; rider on top. Sprites at screen resolution.
  // Both pitch with the road under them: the angle comes from the road rows
  // under their front and back (the bike's wheels are 18 world px apart),
  // eased so bumps don't jitter, and they rotate about where they touch.
  const sp=this.sprites,bx=RX-36;
  const slopeAt=(x:number,half:number)=>{
   const a=ry[Math.max(0,Math.min(W-1,x-half))],b=ry[Math.max(0,Math.min(W-1,x+half))];
   return Math.max(-.5,Math.min(.5,Math.atan2(b-a,2*half)));
  };
  const ease=Math.min(1,f.dt*8);
  this.riderAngle+=(slopeAt(RX,9)-this.riderAngle)*ease;
  this.buddyAngle+=(slopeAt(bx,8)-this.buddyAngle)*ease;
  this.lastRiderPitch=-this.riderAngle*180/Math.PI;
  this.lastBuddyPitch=-this.buddyAngle*180/Math.PI;
  sp.clearRect(0,0,ROAD_SCREEN.width,ROAD_SCREEN.height);
  this.lastBuddyFlipped=false;
  if(f.buddy&&f.buddy.complete&&f.buddy.naturalWidth){
   const bob=Math.round(Math.abs(Math.sin(this.time*7))*6*K),size=64*K,gy=(ry[bx]+7)*S;
   sp.save();sp.translate(bx*S,gy);sp.rotate(this.buddyAngle);
   sp.fillStyle='rgba(0,0,0,.22)';sp.fillRect(-14*K,-2*K,28*K,4*K);
   if(f.buddyFlip)sp.scale(-1,1);
   sp.drawImage(f.buddy,-size/2,-62*K-bob,size,size);
   sp.restore();
   this.lastBuddyFlipped=!!f.buddyFlip;
  }
  this.drawRider(riderKit());
  const rgy=(ry[RX]+7)*S;
  sp.save();sp.translate(RX*S,rgy);sp.rotate(this.riderAngle);
  sp.fillStyle='rgba(0,0,0,.25)';sp.fillRect(-22*K,-2*K,44*K,4*K);
  sp.drawImage(this.riderCanvas,-32*K,-58*K,68*K,64*K);
  sp.restore();
 }

}
