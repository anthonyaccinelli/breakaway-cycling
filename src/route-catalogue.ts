/**
 * The route catalogue: famous climbs from around the world, traced on
 * OpenStreetMap. Pick one and it loads like an uploaded GPX.
 * The list and the GPX files are built by scripts/build-catalogue.mjs.
 */
export type CatalogueRoute={id:string;kind?:'climb'|'rolling';section?:string|null;name:string;from:string;country:string;region:string;continent:string;
 km:number;gain:number;top:number;grade:number;profile:number[];checked:boolean};

import {clearRouteProgress,resumableMeters,routeProgress} from './route-progress';

const MI=1.609344,FT=3.28084;
const CONTINENTS=['Europe','North America','South America','Asia','Africa','Oceania'];
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]!);

const savedOn=(t:number)=>new Date(t).toLocaleDateString(undefined,{month:'short',day:'numeric'});
/** "7.7 mi left · saved Dec 12" for a route with a save point, "Finished" once ridden to the end. */
function progressLine(id:string){
 const p=routeProgress(id),at=resumableMeters(p);
 if(at)return '<span class="rc-progress">'+((p!.total-at)/1609.344).toFixed(1)+' mi left · saved '+savedOn(p!.savedAt)+(p!.finishedAt?' · ✓ finished before':'')+'</span>';
 return p?.finishedAt?'<span class="rc-progress">✓ Finished</span>':'';
}

/** Matches a search against the name, start, region, country and continent. */
export function matchesRoute(r:CatalogueRoute,query:string,continent:string,kind=''){
 if(continent&&r.continent!==continent)return false;
 if(kind&&(r.kind||'climb')!==kind)return false;
 const words=query.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').split(/\s+/).filter(Boolean);
 const hay=[r.name,r.from,r.region,r.country,r.continent].join(' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 return words.every(w=>hay.includes(w));
}

function sparkline(profile:number[]){
 if(profile.length<2)return '';
 const lo=Math.min(...profile),hi=Math.max(...profile),span=Math.max(1,hi-lo);
 const pts=profile.map((e,i)=>(i/(profile.length-1)*100).toFixed(1)+','+(30-(e-lo)/span*26).toFixed(1)).join(' ');
 return '<svg viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true"><polygon points="0,32 '+pts+' 100,32" fill="#00e5a3" opacity=".85"/></svg>';
}

const CSS=`
dialog.rc-dialog{width:min(960px,94vw)!important;max-height:88vh!important;padding:0!important;border:1px solid #23464b!important;border-radius:12px!important;background:#0f2629!important;color:#f1f5f9!important;font-family:"Instrument Sans",system-ui,sans-serif!important;box-shadow:0 24px 60px #000a!important}
.rc-dialog::backdrop{background:#0008}
dialog.rc-dialog[open]{display:flex!important;flex-direction:column!important}
dialog.rc-dialog .rc-head{display:flex!important;align-items:center!important;gap:12px!important;padding:18px 20px 10px!important}
dialog.rc-dialog .rc-head h2{margin:0!important;flex:1!important;font:750 22px/1.2 "Host Grotesk",system-ui,sans-serif!important;color:#f1f5f9!important}
dialog.rc-dialog .rc-close{min-width:44px!important;min-height:44px!important;border:1px solid #31585e!important;border-radius:8px!important;background:transparent!important;color:#f1f5f9!important;font-size:18px!important;cursor:pointer!important}
dialog.rc-dialog .rc-tools{display:flex!important;flex-wrap:wrap!important;gap:8px!important;padding:0 20px 12px!important}
dialog.rc-dialog .rc-search{flex:1 1 260px!important;min-height:44px!important;box-sizing:border-box!important;padding:0 12px!important;border:1px solid #31585e!important;border-radius:8px!important;background:#0a1c1e!important;color:#f1f5f9!important;font-size:15px!important}
dialog.rc-dialog .rc-chip{min-height:44px!important;padding:0 14px!important;border:1px solid #31585e!important;border-radius:22px!important;background:transparent!important;color:#dce6e7!important;font-size:14px!important;cursor:pointer!important}
dialog.rc-dialog .rc-chip[aria-pressed=true]{background:#00e5a3!important;border-color:#00e5a3!important;color:#0a1c1e!important;font-weight:700!important}
dialog.rc-dialog .rc-list{list-style:none!important;margin:0!important;padding:0 12px 12px!important;overflow:auto!important}
dialog.rc-dialog .rc-group{margin:10px 8px 4px!important;font:700 12px/1.2 system-ui!important;letter-spacing:.06em!important;text-transform:uppercase!important;color:#8aa4a8!important}
dialog.rc-dialog .rc-route{display:grid!important;grid-template-columns:minmax(0,1fr) 140px auto!important;align-items:center!important;gap:16px!important;width:100%!important;min-height:64px!important;padding:10px 12px!important;border:0!important;border-radius:8px!important;background:transparent!important;color:inherit!important;text-align:left!important;cursor:pointer!important;font:inherit!important}
dialog.rc-dialog .rc-route:hover,dialog.rc-dialog .rc-route:focus-visible{background:#132e32!important}
dialog.rc-dialog .rc-route:focus-visible{outline:2px solid #00e5a3!important;outline-offset:-2px!important}
dialog.rc-dialog .rc-name{display:block!important;font:700 16px/1.25 system-ui!important;color:#f1f5f9!important}
dialog.rc-dialog .rc-where{display:block!important;font-size:13px!important;color:#a9bec1!important}
dialog.rc-dialog .rc-route svg{width:140px!important;height:32px!important;display:block!important}
dialog.rc-dialog .rc-stats{font-size:13px!important;color:#c5d4d6!important;white-space:nowrap!important;text-align:right!important;font-variant-numeric:tabular-nums!important}
dialog.rc-dialog .rc-stats b{display:block!important;font-size:15px!important;color:#f1f5f9!important}
dialog.rc-dialog .rc-empty,dialog.rc-dialog .rc-status{padding:12px 20px!important;color:#a9bec1!important}
dialog.rc-dialog .rc-status:empty{display:none!important}
dialog.rc-dialog .rc-progress{display:block!important;margin-top:2px!important;font:700 13px/1.3 system-ui!important;color:#00e5a3!important}
dialog.rc-dialog .rc-resume{display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:10px!important;margin:0 20px 12px!important;padding:14px 16px!important;border:1px solid #00e5a3!important;border-radius:10px!important;background:#0d3b38!important}
dialog.rc-dialog .rc-resume[hidden]{display:none!important}
dialog.rc-dialog .rc-resume p{flex:1 1 260px!important;margin:0!important;color:#f1f5f9!important;font-size:15px!important}
dialog.rc-dialog .rc-resume button{min-height:44px!important;padding:0 16px!important;border-radius:8px!important;font:700 14px system-ui!important;cursor:pointer!important;border:1px solid #00e5a3!important}
dialog.rc-dialog .rc-resume .rc-go{background:#00e5a3!important;color:#0a1c1e!important}
dialog.rc-dialog .rc-resume .rc-over{background:transparent!important;color:#f1f5f9!important;border-color:#31585e!important}
dialog.rc-dialog .rc-foot{padding:10px 20px 14px!important;border-top:1px solid #23464b!important;font-size:12px!important;color:#8aa4a8!important}
@media(max-width:640px){dialog.rc-dialog .rc-route{grid-template-columns:minmax(0,1fr) auto!important}dialog.rc-dialog .rc-route svg{display:none!important}}
`;

export function mountRouteCatalogue(load:(gpx:string,name:string,id:string,startMeters:number,kind:'climb'|'rolling')=>void){
 const style=document.createElement('style');style.textContent=CSS;document.head.append(style);
 const dialog=document.createElement('dialog');dialog.className='rc-dialog';dialog.setAttribute('aria-labelledby','rcTitle');
 dialog.innerHTML='<div class="rc-head"><h2 id="rcTitle">Route catalogue</h2><button type="button" class="rc-close" aria-label="Close">✕</button></div>'+
  '<div class="rc-tools"><input class="rc-search" type="search" placeholder="Search routes, places or countries" aria-label="Search the catalogue"/>'+
  '<div role="group" aria-label="Kind of route" style="display:contents"><button type="button" class="rc-chip rc-kind" data-kind="" aria-pressed="true">All routes</button><button type="button" class="rc-chip rc-kind" data-kind="climb" aria-pressed="false">Climbs</button><button type="button" class="rc-chip rc-kind" data-kind="rolling" aria-pressed="false">Rolling</button></div>'+
  '<div role="group" aria-label="Continent" style="display:contents"><button type="button" class="rc-chip rc-cont" data-continent="" aria-pressed="true">Everywhere</button>'+
  CONTINENTS.map(c=>'<button type="button" class="rc-chip rc-cont" data-continent="'+c+'" aria-pressed="false">'+c+'</button>').join('')+'</div></div>'+
  '<p class="rc-status" aria-live="polite"></p><div class="rc-resume" role="group" aria-label="Continue where you left off" hidden></div><ul class="rc-list"></ul><div class="rc-foot">Routes © OpenStreetMap contributors, traced with BRouter.</div>';
 document.body.append(dialog);
 const resume=dialog.querySelector<HTMLElement>('.rc-resume')!;resume.hidden=true;
 const list=dialog.querySelector<HTMLUListElement>('.rc-list')!,search=dialog.querySelector<HTMLInputElement>('.rc-search')!,note=dialog.querySelector<HTMLElement>('.rc-status')!;
 let routes:CatalogueRoute[]|null=null,continent='',kind='';
 const render=()=>{
  if(!routes)return;
  const shown=routes.filter(r=>matchesRoute(r,search.value,continent,kind));
  const groups=CONTINENTS.map(c=>[c,shown.filter(r=>r.continent===c)] as const).filter(([,rs])=>rs.length);
  list.innerHTML=groups.map(([c,rs])=>'<li class="rc-group">'+c+'</li>'+rs.map(r=>
   '<li><button type="button" class="rc-route" data-id="'+esc(r.id)+'"><span><span class="rc-name">'+esc(r.name)+'</span><span class="rc-where">from '+esc(r.from)+' · '+esc(r.region)+', '+esc(r.country)+'</span>'+(r.section?'<span class="rc-where">Rides '+esc(r.section)+'</span>':'')+progressLine(r.id)+'</span>'+
   sparkline(r.profile)+'<span class="rc-stats"><b>'+(r.km/MI).toFixed(1)+' mi</b>'+Math.round(r.gain*FT).toLocaleString()+' ft'+((r.kind||'climb')==='climb'?' · '+r.grade.toFixed(1)+'%':' · rolling')+'</span></button></li>').join('')).join('')
   ||'<li class="rc-empty">No routes match. Try a country or a route’s name.</li>';
 };
 const open=async()=>{
  resume.hidden=true;dialog.showModal();search.focus();
  if(routes)return render();
  note.textContent='Loading the catalogue…';
  try{
   const r=await fetch('/catalogue/index.json');if(!r.ok)throw new Error();
   routes=((await r.json()).routes||[]) as CatalogueRoute[];note.textContent='';render();
  }catch{note.textContent='The catalogue couldn’t load. Check your connection and try again.';}
 };
 dialog.querySelector('.rc-close')!.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
 search.addEventListener('input',render);
 dialog.querySelectorAll<HTMLButtonElement>('.rc-cont').forEach(chip=>chip.addEventListener('click',()=>{
  continent=chip.dataset.continent||'';dialog.querySelectorAll('.rc-cont').forEach(c=>c.setAttribute('aria-pressed',String(c===chip)));render();
 }));
 dialog.querySelectorAll<HTMLButtonElement>('.rc-kind').forEach(chip=>chip.addEventListener('click',()=>{
  kind=chip.dataset.kind||'';dialog.querySelectorAll('.rc-kind').forEach(c=>c.setAttribute('aria-pressed',String(c===chip)));render();
 }));
 list.addEventListener('click',async e=>{
  const pick=(e.target as HTMLElement).closest<HTMLButtonElement>('.rc-route');if(!pick||!routes)return;
  const route=routes.find(r=>r.id===pick.dataset.id);if(!route)return;
  const at=resumableMeters(routeProgress(route.id));
  if(!at)return void start(route,0);
  // Part-way through this route: carry on, or start again from the beginning.
  const p=routeProgress(route.id)!,left=Math.max(0,p.total-at);
  resume.innerHTML='<p>You saved '+esc(route.name)+' on '+savedOn(p.savedAt)+' at mile <strong>'+(at/1609.344).toFixed(1)+'</strong>, with <strong>'+(left/1609.344).toFixed(1)+' mi</strong> to go. Continue from there?</p>'+
   '<button type="button" class="rc-go">Continue from mile '+(at/1609.344).toFixed(1)+'</button><button type="button" class="rc-over">Start over</button>';
  resume.hidden=false;
  resume.querySelector<HTMLButtonElement>('.rc-go')!.onclick=()=>void start(route,at);
  resume.querySelector<HTMLButtonElement>('.rc-over')!.onclick=()=>{clearRouteProgress(route.id);void start(route,0);};
  resume.querySelector<HTMLButtonElement>('.rc-go')!.focus();
 });
 async function start(route:CatalogueRoute,at:number){
  note.textContent='Loading '+route.name+'…';
  try{
   const r=await fetch('/catalogue/'+encodeURIComponent(route.id)+'.gpx');if(!r.ok)throw new Error();
   load(await r.text(),route.name,route.id,at,(route.kind||'climb'));note.textContent='';resume.hidden=true;dialog.close();
  }catch{note.textContent=route.name+' couldn’t load. Try again.';}
 }
 return {open};
}
