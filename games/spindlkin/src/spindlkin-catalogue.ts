/**
 * The route catalogue in Spindlkin (owner, Dec 30): reached from UPLOAD GPX, which now asks
 * "upload a file, or choose from the catalogue". The Illustrator art is not changed.
 *
 * The catalogue, saved places, badges and the Climb complete screen are Spokebound's own
 * (route-catalogue.ts, route-progress.ts, route-badges.ts, route-complete.ts, copied here from the
 * root src/ by scripts/copy-shared.mjs), so a route saved or finished here shows the same in Classic
 * and Pedalborn.
 */
import {mountRouteCatalogue} from './route-catalogue';
import {finishRoute,resumableMeters,routeProgress,saveRouteProgress} from './route-progress';
import {isFinished,mountRouteBadges} from './route-badges';
import {showRouteComplete} from './route-complete';

export type CatalogueRide={id:string;kind:'climb'|'rolling';name:string;origin:number;resumed:boolean};
type Pick=(gpx:string,name:string,id:string,startMeters:number,kind:'climb'|'rolling')=>void;

const MI=1609.344,FT=3.28084;
const CARD='max-width:560px;width:100%;padding:24px;background:#fcf0d6;border:5px solid #102f36;border-radius:12px;color:#102f36;font:700 18px var(--pedalkin-game-font,"Pedalkin Minecraft",monospace);display:grid;gap:16px;max-height:90vh;overflow:auto;text-align:left';
const BUTTON='padding:14px 16px;background:#102f36;color:#fff1d7;border:0;border-radius:6px;cursor:pointer;font:inherit;text-align:left';
const SECONDARY='padding:14px 16px;background:#fcf0d6;color:#102f36;border:3px solid #102f36;border-radius:6px;cursor:pointer;font:inherit;text-align:left';

/** A Spindlkin-style box over the game. Resolves with the label of the button pressed, or null on Escape. */
function ask(label:string,title:string,text:string,choices:{label:string;primary?:boolean}[]):Promise<string|null>{
 return new Promise(resolve=>{
  const panel=document.createElement('section');
  panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label',label);panel.className='sk-catalogue-ask';
  panel.style.cssText='position:fixed;z-index:2147483300;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(6,24,29,.85);padding:20px;';
  const card=document.createElement('div');card.style.cssText=CARD;
  const h=document.createElement('h2');h.textContent=title;h.style.margin='0';
  const p=document.createElement('p');p.textContent=text;p.style.cssText='margin:0;font-size:16px;line-height:1.4';
  const row=document.createElement('div');row.style.cssText='display:grid;gap:10px';
  const close=(value:string|null)=>{document.removeEventListener('keydown',key,true);panel.remove();resolve(value);};
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.stopPropagation();close(null);}};
  for(const c of choices){const b=document.createElement('button');b.type='button';b.textContent=c.label;b.style.cssText=c.primary?BUTTON:SECONDARY;b.onclick=()=>close(c.label);row.append(b);}
  card.append(h);if(text)card.append(p);card.append(row);panel.append(card);document.body.append(panel);
  document.addEventListener('keydown',key,true);
  row.querySelector('button')?.focus();
 });
}

export function mountSpindlkinCatalogue(pick:Pick){
 const catalogue=mountRouteCatalogue(pick),badges=mountRouteBadges();
 return {
  /** UPLOAD GPX: a file, or the catalogue. `upload` opens the file picker inside the same tap. */
  async chooseSource(upload:()=>void){
   const choice=await ask('Choose a route','CHOOSE A ROUTE','Ride one of your own GPX or TCX files, or one of the world’s famous climbs and rolling routes.',
    [{label:'UPLOAD A FILE',primary:true},{label:'ROUTE CATALOGUE',primary:true},{label:'ROUTE BADGES'},{label:'CANCEL'}]);
   if(choice==='UPLOAD A FILE')upload();
   else if(choice==='ROUTE CATALOGUE')catalogue.open();
   else if(choice==='ROUTE BADGES')void badges.open();
  },
  openBadges(){void badges.open();}
 };
}

/** Average power, best 20 minutes and average heart rate from Spindlkin's recorder. */
export function rideNumbers(points:{t:number;power?:number;hr?:number}[]){
 const pw=points.filter(p=>typeof p.power==='number') as {t:number;power:number}[];
 const hr=points.map(p=>p.hr).filter((h):h is number=>typeof h==='number'&&h>0);
 let best20:number|null=null;
 if(pw.length>1&&pw[pw.length-1].t-pw[0].t>=1200000){
  let sum=0,j=0,best=0;
  for(let i=0;i<pw.length;i++){sum+=pw[i].power;while(pw[i].t-pw[j].t>=1200000){sum-=pw[j].power;j++;}if(pw[i].t-pw[j].t>=1199000)best=Math.max(best,sum/(i-j+1));}
  best20=best?Math.round(best):null;
 }
 // Whole watts and beats, as the finish screen shows them.
 return {
  avgPower:pw.length?Math.round(pw.reduce((a,p)=>a+p.power,0)/pw.length):null,
  best20,
  avgHr:hr.length?Math.round(hr.reduce((a,b)=>a+b,0)/hr.length):null
 };
}

/**
 * After a catalogue ride is safely archived: ridden to the end earns the badge and the Climb or
 * Route complete screen; stopping short asks whether to keep this spot. Nothing is saved without that choice.
 */
export async function endCatalogueRide(ride:CatalogueRide,o:{at:number;total:number;seconds:number;points:{t:number;power?:number;hr?:number}[];elevationAt:(meters:number)=>number}){
 const mi=(m:number)=>(m/MI).toFixed(1);
 if(o.at>=o.total-50){
  const finish=finishRoute(ride.id,o.total,{seconds:o.seconds,resumed:ride.resumed});
  let done=0,total=0,feet=0;
  for(let i=1;i<=240;i++)feet+=Math.max(0,o.elevationAt(o.total*i/240)-o.elevationAt(o.total*(i-1)/240))*FT;
  try{
   const routes:{id:string;kind?:string;gain:number}[]=(await (await fetch('/catalogue/index.json')).json()).routes||[];
   const same=routes.filter(r=>(r.kind||'climb')===ride.kind);total=same.length;done=same.filter(r=>isFinished(r.id)).length;
   const me=routes.find(r=>r.id===ride.id);if(me)feet=me.gain*FT;
  }catch{/* offline: counts from what this browser knows */}
  await showRouteComplete({kind:ride.kind,name:ride.name,miles:o.total/MI,feet,tier:finish.finishedHow==='one'?'gold':'silver',
   seconds:finish.seconds,rides:finish.rides,best:finish.best,newBest:finish.newBest,completed:{done,total},
   ...rideNumbers(o.points),profile:Array.from({length:241},(_,i)=>o.elevationAt(o.total*i/240)),km:o.total/1000});
  return 'finished' as const;
 }
 const before=resumableMeters(routeProgress(ride.id));
 const choice=await ask('Save your place','SAVE YOUR PLACE ON '+ride.name.toUpperCase()+'?',
  'You stopped at mile '+mi(o.at)+', with '+mi(o.total-o.at)+' mi to go.'+
  (before?' Your last save is at mile '+mi(before)+'; not saving keeps that one.':' If you don’t save, this route starts from the beginning next time.'),
  [{label:'SAVE PROGRESS',primary:true},{label:'DON’T SAVE'}]);
 if(choice==='SAVE PROGRESS'){saveRouteProgress(ride.id,o.at,o.total,undefined,undefined,{seconds:o.seconds,resumed:ride.resumed});return 'saved' as const;}
 return 'not-saved' as const;
}
