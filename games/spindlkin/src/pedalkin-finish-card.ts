import {findSpindlkin} from './pedalkin-creatures';
import './pedalkin-finish-card.css';
import {openHistoricalRideList} from './pedalkin-history';
import {copyText} from './route-code';

export type RideTame={id:string;name:string;count:number;newDiscovery:boolean};
export type FinishedRide={date:string;distanceMeters:number;seconds:number;climbingFeet?:number;avgPower?:number|null;avgHeartRate?:number|null;avgCadence?:number|null;captures:RideTame[];preview?:boolean;
 /** The route's seed to share (route-code.js); none for a GPX or catalogue route. */
 routeSeed?:string|null};
const mi=1609.344;
const COLORS={ink:'#102f36',deep:'#214f55',cream:'#fcf0d6',mint:'#9eca96',green:'#6aad38',gold:'#f6d58c'};
const safe=(n:number)=>Number.isFinite(n)?Math.max(0,n):0;
const speciesFor=(id:string)=>findSpindlkin(id);
const hours=(n:number)=>{const s=Math.round(safe(n));return Math.floor(s/3600)+':'+String(Math.floor(s%3600/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');};
const formattedDate=(date:string)=>{const d=new Date(date);return Number.isFinite(d.getTime())?d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):'TODAY';};
const label=(ctx:CanvasRenderingContext2D,t:string,x:number,y:number,size=24,color=COLORS.ink,align:CanvasTextAlign='left')=>{
 ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.font=`bold ${size}px "Pedalkin Minecraft",Minecraft,monospace`;ctx.fillText(t,x,y);
};
function rounded(ctx:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,r:number,fill:string,stroke?:string){
 ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=5;ctx.stroke();}
}
async function loadArt(url:string):Promise<HTMLImageElement|null>{
 return new Promise(resolve=>{
  const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src=url;
 });
}
export async function drawFinishedRide(canvas:HTMLCanvasElement,ride:FinishedRide){
 const captures=ride.captures.filter(c=>c&&typeof c.id==='string'&&c.count>0);
 const cols=captures.length<=1?1:captures.length<=4?2:captures.length<=9?3:4;
 const rows=Math.ceil(captures.length/cols);
 const size=captures.length<=4?230:captures.length<=9?192:164;
 const gap=18;
 const header=486;
 const panelHeight=captures.length?Math.max(330,rows*(size+gap)+72):300;
 const height=Math.max(1220,header+panelHeight+185);
 canvas.width=1080;canvas.height=height;
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('Cannot create image');
 ctx.fillStyle=COLORS.deep;ctx.fillRect(0,0,1080,height);
 ctx.strokeStyle=COLORS.ink;ctx.lineWidth=12;ctx.strokeRect(13,13,1054,height-26);
 rounded(ctx,42,40,996,100,20,COLORS.cream,COLORS.ink);
 label(ctx,'SPINDLKIN TAMED',540,95,55,COLORS.ink,'center');
 label(ctx,ride.preview?'DESIGN PREVIEW — SAMPLE CATCHES':'PINE FOREST  /  RIDE COMPLETE',540,174,24,COLORS.cream,'center');
 label(ctx,formattedDate(ride.date).toUpperCase()+(ride.climbingFeet!==undefined?'  ·  '+Math.round(safe(ride.climbingFeet))+' FT CLIMBED':''),540,212,20,COLORS.mint,'center');
 const stats=[
  ['DISTANCE',(safe(ride.distanceMeters)/mi).toFixed(2)+' MI'],
  ['RIDE TIME',hours(ride.seconds)],
  ['CLIMBED',Math.round(safe(ride.climbingFeet||0))+' FT'],
  ['AVG POWER',ride.avgPower==null?'—':Math.round(ride.avgPower)+' W'],
  ['AVG HR',ride.avgHeartRate==null?'—':Math.round(ride.avgHeartRate)+' BPM'],
  ['TAMED',String(captures.reduce((n,c)=>n+c.count,0))]
 ];
 stats.forEach(([name,value],i)=>{
  const x=42+(i%3)*339,y=244+Math.floor(i/3)*110;
  rounded(ctx,x,y,318,103,12,COLORS.cream,COLORS.ink);
  label(ctx,name,x+159,y+29,19,COLORS.deep,'center');
  label(ctx,value,x+159,y+71,33,COLORS.ink,'center');
 });
 rounded(ctx,42,header,996,panelHeight,16,COLORS.cream,COLORS.ink);
 label(ctx,captures.length?'THIS RIDE\'S SPINDLKIN':'NO SPINDLKIN TAMED THIS RIDE',540,526,30,COLORS.ink,'center');
 if(!captures.length){
  label(ctx,'EVERY RIDE IS AN ADVENTURE.',540,636,27,COLORS.deep,'center');
  label(ctx,'KEEP PEDALING TO DISCOVER MORE!',540,691,21,COLORS.deep,'center');
 }
 const arts=await Promise.all(captures.map(c=>{const src=speciesFor(c.id)?.artSrc;return src?loadArt(src):Promise.resolve(null);}));
 const areaWidth=900;const cardW=Math.min(size,(areaWidth-(cols-1)*gap)/cols);
 const groupWidth=cols*cardW+(cols-1)*gap;
 const startX=540-groupWidth/2;
 captures.forEach((c,i)=>{
  const col=i%cols,row=Math.floor(i/cols),x=startX+col*(cardW+gap),y=568+row*(size+gap);
  rounded(ctx,x,y,cardW,size,12,'#e0f7e9','#b1dec7');
  rounded(ctx,x+10,y+10,cardW-20,size-65,7,'#f9faf6');
  const img=arts[i];const boxW=cardW-32,boxH=size-81;
  if(img){const scale=Math.min(boxW/img.width,boxH/img.height);ctx.imageSmoothingEnabled=false;
   ctx.drawImage(img,x+(cardW-img.width*scale)/2,y+17+(boxH-img.height*scale)/2,img.width*scale,img.height*scale);}
  else{rounded(ctx,x+cardW/2-32,y+33,64,64,32,COLORS.mint,COLORS.deep);label(ctx,c.name.slice(0,1),x+cardW/2,y+69,33,COLORS.ink,'center');}
  label(ctx,c.name.toUpperCase().slice(0,19),x+cardW/2,y+size-37,cardW<185?16:19,COLORS.ink,'center');
  const suffix=c.count>1?' x'+c.count:c.newDiscovery?'  NEW!':'';
  if(suffix)label(ctx,suffix.trim(),x+cardW/2,y+size-15,14,c.newDiscovery?COLORS.green:COLORS.deep,'center');
 });
 const footerY=header+panelHeight+52;
 label(ctx,'SPINDLKIN  ·  SPOKEBOUND',540,footerY,29,COLORS.cream,'center');
 label(ctx,'EXPLORE  •  PEDAL  •  TAME',540,footerY+48,22,COLORS.mint,'center');
}
export function openPedalkinFinishCard(ride:FinishedRide){
 document.querySelector('.pk-finish-overlay')?.remove();
 const overlay=document.createElement('section');
 overlay.className='pk-finish-overlay';
 overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');
 overlay.setAttribute('aria-label','Spindlkin Tamed — finished ride');
 overlay.innerHTML=`<div class="pk-finish-toolbar">
 <strong>RIDE COMPLETE</strong><span data-pk-finish-status role="status">Preparing your ride card…</span>
 <button type="button" data-pk-finish="download" disabled>DOWNLOAD PNG</button>
 <button type="button" data-pk-finish="share" disabled>SHARE IMAGE</button>
 <button type="button" data-pk-finish="history">RIDE HISTORY</button>
 <button type="button" data-pk-finish="close">CLOSE</button></div>
 <div class="pk-finish-seed" role="group" aria-label="Route seed" hidden><span>ROUTE SEED</span><b></b><button type="button">COPY</button><small role="status">Send it to a friend. Pasted in Spindlkin's Seed box, it gives them this same route.</small></div>
 <div class="pk-finish-scroll"><canvas class="pk-finish-image" aria-label="Ride recap and creatures tamed during this ride"></canvas></div>`;
 const seedRow=overlay.querySelector<HTMLElement>('.pk-finish-seed')!,seedCopy=seedRow.querySelector('button')!;
 if(ride.routeSeed){
  seedRow.hidden=false;seedRow.querySelector('b')!.textContent=ride.routeSeed;
  seedCopy.onclick=async()=>{const ok=await copyText(ride.routeSeed!);seedCopy.textContent=ok?'COPIED':'COPY';
   if(!ok)seedRow.querySelector('small')!.textContent='Your browser blocked copying. Select the seed and copy it.';else setTimeout(()=>{seedCopy.textContent='COPY';},2000);};
 }
 document.body.append(overlay);
 const canvas=overlay.querySelector<HTMLCanvasElement>('canvas')!;
 const message=overlay.querySelector<HTMLElement>('[data-pk-finish-status]')!;
 const download=overlay.querySelector<HTMLButtonElement>('[data-pk-finish="download"]')!;
 const share=overlay.querySelector<HTMLButtonElement>('[data-pk-finish="share"]')!;
 const close=()=>{
  overlay.remove();document.removeEventListener('keydown',onKey);
  // A completed real ride returns home; preview closing never alters route.
  if(!ride.preview)(document.getElementById('stepRoute') as HTMLButtonElement|null)?.click();
 };
 const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape')close();};
 document.addEventListener('keydown',onKey);
 overlay.querySelector<HTMLButtonElement>('[data-pk-finish="close"]')!.onclick=close;
 overlay.querySelector<HTMLButtonElement>('[data-pk-finish="history"]')!.onclick=()=>{void openHistoricalRideList();};
 const png=()=>new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('PNG could not be generated')),'image/png'));
 download.onclick=async()=>{try{
  const blob=await png();const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download='Spindlkin-Tamed-'+new Date(ride.date).toISOString().slice(0,10)+'.png';
  a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
 }catch(e){message.textContent=String(e);}};
 share.onclick=async()=>{
  try{const blob=await png();const file=new File([blob],'Spindlkin-Tamed.png',{type:'image/png'});
   const nav=navigator as Navigator&{canShare?:(options:{files:File[]})=>boolean;share?:(data:{files:File[];title:string})=>Promise<void>};
   if(nav.canShare?.({files:[file]})&&nav.share)await nav.share({files:[file],title:'Spindlkin Tamed'});
   else download.click();
  }catch(e){message.textContent=String(e);}
 };
 void (async()=>{try{
  await document.fonts.ready;
  await drawFinishedRide(canvas,ride);
  download.disabled=false;share.disabled=false;
  message.textContent=ride.preview?'PREVIEW DATA — NOT A RECORDED RIDE':ride.captures.length+' species shown from this ride';
 }catch(e){message.textContent='Unable to render share card: '+String(e);}})();
 overlay.querySelector<HTMLButtonElement>('[data-pk-finish="close"]')?.focus();
}
