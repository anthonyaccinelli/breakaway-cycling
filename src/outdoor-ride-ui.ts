// "Add outdoor ride" on the home screen (owner, Dec 25): choose or drop ride files, see what each
// one is worth, count them. XP, coins, FTP and Time Played go to the shared character.
import {outdoorTcx,readOutdoorRide,type OutdoorRide} from './outdoor-ride';
// @ts-ignore plain module shared with Pedalborn
import {duplicateOf} from '../cycle-quest/workouts.js';

type Award={error?:'old'|'future'|'counted';xp:number;coins:number;softCapped:boolean;ftpUp:number;ftp:number|null;levelsGained:number};
type RC={awardOutdoor(o:Record<string,unknown>):Award;outdoorCounted(o:Record<string,unknown>):boolean;summary():{label:string}};
export type HistoryRide={id:string;start:string;end:string;name:string;mode:'outdoor';meters:number;elapsed:number;kcal:number;gain:number;avgPower:number|null;tcx:string};
type Row={file:string;ride?:OutdoorRide;why?:string;est?:Award;done?:Award};

const MI=1609.344,FT=0.3048;
const rc=()=>(globalThis as unknown as {RideCharacter?:RC}).RideCharacter||null;
const esc=(t:unknown)=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c] as string));
const clock=(s:number)=>{const h=Math.floor(s/3600),m=Math.round(s%3600/60);return h?h+'h '+m+'m':m+' min';};
const WHY={old:'Ridden more than 30 days ago. Only the last 30 days count.',future:'This ride ends in the future. Check the clock on your device.',counted:'Already counted.'};
const award=(r:OutdoorRide,dry:boolean):Award=>rc()!.awardOutdoor({s:r.start,e:r.end,h:r.hash,samples:r.watts,ftpSamples:r.ftpWatts,seconds:r.moving,meters:r.meters,ascent:r.ascent,dry});
/** Rides Spokebound already paid for: every game's ride log, and Pedalborn's workout list. */
function alreadyRidden(r:OutdoorRide):boolean{
  const read=(key:string):{start?:number;end?:number;family?:string;fileHash?:string}[]=>{try{const a=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(a)?a:[];}catch{return [];}};
  const ledger=[...read('cycle-quest-history-v1'),...read('breakaway.ride-log.v1').map(e=>({...e,family:'cycling'}))].filter(e=>Number(e.end)>Number(e.start));
  return !!duplicateOf({start:r.start,end:r.end,family:'cycling',fileHash:r.hash},ledger);
}

export function mountOutdoorRides(o:{save(ride:HistoryRide):Promise<void>;added():void}){
  const el=document.createElement('dialog');el.id='outdoorRides';el.className='od';el.setAttribute('aria-labelledby','odTitle');
  let rows:Row[]=[],busy=false,counted=false;
  document.body.append(el);
  const fact=(v:string,l:string)=>'<span><b>'+esc(v)+'</b><small>'+l+'</small></span>';
  function rowHtml(x:Row):string{
    const r=x.ride,pay=x.done||x.est;
    const head=r?'<b class="od-when">'+esc(new Date(r.start).toLocaleString(undefined,{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}))+'</b>':'<b class="od-when">'+esc(x.file)+'</b>';
    const facts=r?'<span class="od-facts">'+fact((r.meters/MI).toFixed(1)+' mi','Distance')+fact(clock(r.moving),'Moving')+fact(Math.round(r.ascent/FT).toLocaleString()+' ft','Climbed')+(r.avgPower!==null?fact(Math.round(r.avgPower)+' W','Avg power'):r.avgHr!==null?fact(Math.round(r.avgHr)+' bpm','Avg heart rate'):'')+'</span>':'';
    const right=x.why?'<span class="od-no">'+esc(x.why)+'</span>':pay?'<span class="od-pay"><b>+'+pay.xp.toLocaleString()+' XP</b><b>+'+pay.coins.toLocaleString()+' coins</b>'+(pay.ftpUp?'<small>FTP up '+pay.ftpUp+' W to '+pay.ftp+' W</small>':'')+(pay.softCapped?'<small>Past the daily cap: extra effort pays half</small>':'')+(x.done?'<small class="od-ok">Counted</small>':'')+'</span>':'';
    return '<li class="'+(x.why?'no':x.done?'done':'')+'"><span class="od-ride">'+head+facts+'</span>'+right+'</li>';
  }
  function render(){
    const ready=rows.filter(x=>x.ride&&!x.why&&!x.done),done=rows.filter(x=>x.done);
    const sum=(k:'xp'|'coins',a:Row[])=>a.reduce((n,x)=>n+((x.done||x.est)?.[k]||0),0),levels=done.reduce((n,x)=>n+(x.done!.levelsGained||0),0);
    el.innerHTML='<header><h2 id="odTitle">ADD OUTDOOR RIDE</h2><button type="button" class="od-x" data-od="close" aria-label="Close">✕</button></header>'+
      '<p class="od-lead">Rides outside earn XP and coins just like rides on the trainer, and count in every game.</p>'+
      '<button type="button" class="od-drop" data-od="pick"><b>'+(busy?'READING…':rows.length?'ADD MORE RIDES':'CHOOSE RIDE FILES')+'</b><small>or drop them here · .fit, .tcx, .gpx or .zip</small></button><input type="file" multiple hidden accept=".fit,.tcx,.gpx,.zip,.gz">'+
      (rows.length?'<ul class="od-list">'+rows.map(rowHtml).join('')+'</ul>':'<div class="od-help"><b>Where do I get the file?</b><p>Garmin Connect on a computer: open the ride, click the gear at the top right, then Export File (some accounts say Export Original). Or plug in your watch and look in its GARMIN/Activity folder.</p><p>Wahoo, Hammerhead, Coros and most ride apps can export a .fit or .gpx file too.</p></div>')+
      (counted&&done.length?'<p class="od-total" role="status"><b>+'+sum('xp',done).toLocaleString()+' XP</b> and <b>+'+sum('coins',done).toLocaleString()+' coins</b> added. '+(levels>0?'<b>Level up!</b> ':'')+esc(rc()?.summary().label||'')+'.</p>':'')+
      '<footer><small>Rides from the last 30 days count, once each. Files stay on this device.</small>'+
      (ready.length?'<button type="button" class="od-go" data-od="count"'+(busy?' disabled':'')+'>COUNT '+(ready.length===1?'THIS RIDE':ready.length+' RIDES')+'</button>':'<button type="button" class="od-go" data-od="close">'+(done.length?'DONE':'CLOSE')+'</button>')+'</footer>';
  }
  function check(x:Row){
    if(!x.ride||x.done)return;
    const a=award(x.ride,true);
    x.why=a.error?WHY[a.error]:alreadyRidden(x.ride)?WHY.counted:undefined;x.est=x.why?undefined:a;
  }
  async function add(files:File[]){
    if(busy||!files.length||!rc())return;
    busy=true;counted=false;render();
    const decode=async(b:ArrayBuffer)=>{const url='/api/cycle-quest?asset=fit-decoder.js';return (await import(/* @vite-ignore */ url) as {decodeFIT(b:ArrayBuffer):Promise<unknown>}).decodeFIT(b);};
    for(const f of files.slice(0,40)){
      const x:Row={file:f.name};
      try{
        if(f.size>30*1024*1024)throw Error('That file is too large to read.');
        x.ride=await readOutdoorRide(f.name,await f.arrayBuffer(),decode);
        if(rows.some(y=>y.ride&&(y.ride.hash===x.ride!.hash||Math.abs(y.ride.start-x.ride!.start)<120000)))x.why='This ride is already in the list.';else check(x);
      }catch(e){x.why=e instanceof Error?e.message:'That file could not be read.';}
      rows.push(x);
    }
    rows.sort((a,b)=>(b.ride?.start||0)-(a.ride?.start||0));busy=false;render();
  }
  async function count(){
    if(busy)return;busy=true;render();
    // Oldest first, so an FTP found on one ride applies to the ones after it.
    for(const x of rows.filter(x=>x.ride&&!x.why&&!x.done).sort((a,b)=>a.ride!.start-b.ride!.start)){
      const r=x.ride!;
      if(alreadyRidden(r)){x.why=WHY.counted;continue;}
      const a=award(r,false);
      if(a.error){x.why=WHY[a.error];continue;}
      x.done=a;counted=true;
      const start=new Date(r.start).toISOString();
      try{await o.save({id:'outdoor:'+start,start,end:new Date(r.end).toISOString(),name:r.name,mode:'outdoor',meters:r.meters,elapsed:r.moving,kcal:r.kcal,gain:r.ascent/FT,avgPower:r.avgPower,tcx:outdoorTcx(r)});}
      catch(e){console.warn('Outdoor ride counted but not kept in the ride history',e);}
    }
    busy=false;render();o.added();(el.querySelector('.od-go') as HTMLElement|null)?.focus();
  }
  function open(){if(!busy){rows=[];counted=false;}render();if(!el.open)el.showModal();}
  el.addEventListener('click',e=>{
    if(e.target===el){el.close();return;}
    const a=(e.target as HTMLElement).closest<HTMLElement>('[data-od]')?.dataset.od;
    if(a==='close')el.close();else if(a==='pick')el.querySelector<HTMLInputElement>('input[type=file]')!.click();else if(a==='count')void count();
  });
  el.addEventListener('change',e=>{const input=e.target as HTMLInputElement;if(input.type==='file')void add(Array.from(input.files||[]));});
  el.addEventListener('dragover',e=>{e.preventDefault();el.classList.add('over');});
  el.addEventListener('dragleave',()=>el.classList.remove('over'));
  el.addEventListener('drop',e=>{e.preventDefault();el.classList.remove('over');void add(Array.from(e.dataTransfer?.files||[]));});
  return {open};
}
