// The CUSTOMIZATION tab of the character screen (owner, Jan 1; first in Rider Settings, Dec 26): skin tone, jacket and
// helmet, with the rider as the games draw them from the side and in first person. The choices live on the shared character
// (ride-character.js), so Pedalborn and Spindlkin both use them.
type Kind='skin'|'jersey'|'helmet';
type Kit=[string,string,string,{light:string;shade:string}];
type RC={LOOKS:Record<Kind,{id:string;name:string;c:string[]}[]>;look():Record<Kind,string>;setLook(kind:Kind,id:string):boolean;kit():Kit;gearTier?(part:string):number};
type Art=Record<'bars'|'hoods',{src:string}>;
const ROWS:[Kind,string][]=[['skin','Skin tone'],['jersey','Jacket'],['helmet','Helmet']];
const rc=()=>(globalThis as unknown as {RideCharacter?:RC}).RideCharacter||null;
const rgb=(h:string)=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));

export function mountRiderLook(root:HTMLElement):{paint():void}{
 const R=rc();if(!R?.LOOKS){root.hidden=true;return {paint(){}};}
 root.innerHTML='<span class="rl2-views"><canvas class="rl2-first" width="300" height="150" role="img" aria-label="Your arms in first person"></canvas><canvas class="rl2-side" width="34" height="32" role="img" aria-label="Your rider from the side"></canvas></span><span class="rl2-rows">'+
  ROWS.map(([kind,label])=>'<div class="rl2-row" role="radiogroup" aria-label="'+label+'"><span>'+label+' <i data-name="'+kind+'"></i></span><span class="rl2-swatches">'+R.LOOKS[kind].map(o=>
   '<button type="button" role="radio" data-look="'+kind+'" data-id="'+o.id+'" aria-label="'+o.name+'" title="'+o.name+'"><i style="background:linear-gradient(135deg,'+o.c[0]+' 0 50%,'+(o.c[1]||o.c[0])+' 50%)"></i></button>').join('')+'</span></div>').join('')+
  '<p>Your skin tone and jacket show in Classic, Spindlkin and Pedalborn. The helmet shows in Pedalborn\u2019s battles.</p></span>';
 const side=root.querySelector<HTMLCanvasElement>('.rl2-side')!,first=root.querySelector<HTMLCanvasElement>('.rl2-first')!;
 let draw:((c:HTMLCanvasElement,crank:number,wheel:number,kit:Kit)=>void)|null=null,arms:ImageData|null=null,bars:HTMLImageElement|null=null,asked=false,fitted=-2;
 async function load(){
  // Again after new handlebars are bought.
  const tier=rc()?.gearTier?.('handlebars')??-1;if(asked&&tier===fitted)return;asked=true;fitted=tier;
  try{
   const [road,art]=['road-view.js','rider-fpv-art.js'].map(f=>'/api/cycle-quest?asset='+f);
   draw=(await import(/* @vite-ignore */ road)).drawCyclist;paint();
   const mod=await import(/* @vite-ignore */ art) as {RIDER_ART:Art;TIER_BARS?:{src:string}[]},A=mod.RIDER_ART;
   // The handlebars the rider owns (a tier not drawn yet shows the best one below it).
   const sets=mod.TIER_BARS||[],own=Math.min(sets.length-1,tier);
   const image=async(src:string)=>{const i=new Image();i.src=src;await i.decode();return i;};
   const hoods=await image(A.hoods.src);bars=await image(own>=0?sets[own].src:A.bars.src);
   const c=document.createElement('canvas');c.width=hoods.width;c.height=hoods.height;const g=c.getContext('2d')!;g.drawImage(hoods,0,0);
   arms=g.getImageData(0,0,c.width,c.height);paint();
  }catch(error){asked=false;console.warn('Rider preview unavailable',error);}
 }
 function paint(){
  const now=rc();if(!now)return;
  const look=now.look(),kit=now.kit();
  root.querySelectorAll<HTMLButtonElement>('[data-look]').forEach(b=>{const on=look[b.dataset.look as Kind]===b.dataset.id;b.setAttribute('aria-checked',String(on));b.tabIndex=on?0:-1;});
  for(const [kind] of ROWS)root.querySelector('[data-name='+kind+']')!.textContent=now.LOOKS[kind].find(o=>o.id===look[kind])!.name;
  draw?.(side,.6,0,kit);
  if(arms&&bars){
   // The drawing's own colours (see DRAWN in road-fpv.js) swapped for the rider's.
   const lit=rgb(kit[0]),fold=rgb(kit[1]),mix=(a:number[],b:number[],t:number)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
   const to=new Map<string,number[]>([['191,151,124',mix(lit,[255,255,255],.28)],['159,115,85',lit],['107,78,57',mix(lit,fold,.67)],['84,58,39',fold],['151,127,67',rgb(kit[3].shade)],['234,196,104',rgb(kit[3].light)]]);
   const c=document.createElement('canvas');c.width=arms.width;c.height=arms.height;const out=new ImageData(new Uint8ClampedArray(arms.data),arms.width,arms.height),d=out.data;
   for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const n=to.get(d[i]+','+d[i+1]+','+d[i+2]);if(n){d[i]=n[0];d[i+1]=n[1];d[i+2]=n[2];}}
   c.getContext('2d')!.putImageData(out,0,0);
   const g=first.getContext('2d')!;g.clearRect(0,0,300,150);g.imageSmoothingEnabled=false;
   for(const layer of [bars,c])g.drawImage(layer,0,30,600,300,0,0,300,150);
  }
 }
 root.addEventListener('click',e=>{const b=(e.target as Element).closest<HTMLElement>('[data-look]');if(b&&rc()!.setLook(b.dataset.look as Kind,b.dataset.id!))paint();});
 root.addEventListener('keydown',e=>{
  const b=(e.target as Element).closest<HTMLElement>('[data-look]'),step=({ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1} as Record<string,number>)[e.key];if(!b||!step)return;
  const all=Array.from(b.parentElement!.querySelectorAll<HTMLElement>('[data-look]')),next=all[(all.indexOf(b)+step+all.length)%all.length];
  e.preventDefault();next.click();next.focus();
 });
 paint();
 return {paint(){paint();void load();}};
}
