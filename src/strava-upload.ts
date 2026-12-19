// Automatic Strava uploads (same connection Coach uses to read ride history).
// After a ride is saved on this device, it is sent to Strava as a TCX trainer ride through
// /api/strava, which keeps the tokens in an encrypted HttpOnly cookie. Each ride is uploaded
// once (remembered by its id); riders can turn automatic uploads off or upload by hand.
const ENDPOINT='/api/strava';
const AUTO_KEY='breakaway-strava-autoupload';
const DONE_KEY='breakaway-strava-uploaded';
type Status={configured:boolean;connected:boolean;canUpload?:boolean;athlete?:{firstname?:string}|null};
type Ride={id:string;name:string;tcx:string};

export const autoUploadOn=()=>{try{return localStorage.getItem(AUTO_KEY)!=='0';}catch{return true;}};
export const setAutoUpload=(on:boolean)=>{try{localStorage.setItem(AUTO_KEY,on?'1':'0');}catch{}};
function done():Record<string,string>{try{return JSON.parse(localStorage.getItem(DONE_KEY)||'{}')||{};}catch{return {};}}
export const uploadedActivity=(id:string)=>done()[id]||null;
function remember(id:string,activity:string){try{const d=done();d[id]=activity;const keys=Object.keys(d);for(const k of keys.slice(0,Math.max(0,keys.length-500)))delete d[k];localStorage.setItem(DONE_KEY,JSON.stringify(d));}catch{}}
export const connectUrl=()=>ENDPOINT+'?action=start&return='+encodeURIComponent(location.pathname+location.search.replace(/([?&])strava=[^&]*&?/,'$1').replace(/[?&]$/,''));
export async function stravaStatus():Promise<Status>{
  try{const r=await fetch(ENDPOINT+'?action=status',{credentials:'same-origin',cache:'no-store'});return r.ok?await r.json():{configured:false,connected:false};}
  catch{return {configured:false,connected:false};}
}
const wait=(ms:number)=>new Promise(r=>setTimeout(r,ms));
const link=(id:string)=>'<a href="https://www.strava.com/activities/'+encodeURIComponent(id)+'" target="_blank" rel="noopener">View on Strava</a>';

/** Upload one ride, reporting progress into `el`. Resolves to the Strava activity id, or null. */
export async function uploadRide(ride:Ride,el:HTMLElement):Promise<string|null>{
  const known=uploadedActivity(ride.id);
  if(known){el.innerHTML='Already on Strava. '+link(known);return known;}
  el.textContent='Uploading to Strava…';
  try{
    const r=await fetch(ENDPOINT+'?action=upload',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({tcx:ride.tcx,name:ride.name||'Ride Breakaway ride',externalId:ride.id,trainer:true})});
    const u=await r.json().catch(()=>({}));
    if(!r.ok){
      if(u.reconnect){el.innerHTML='Strava needs permission to upload. <a href="'+connectUrl()+'">Reconnect Strava</a>';return null;}
      el.textContent='Strava upload failed: '+(u.error||'try again later')+'.';return null;
    }
    for(let i=0;i<12;i++){
      const s=i?await (await fetch(ENDPOINT+'?action=upload-status&id='+encodeURIComponent(u.id),{credentials:'same-origin',cache:'no-store'})).json().catch(()=>({})):u;
      if(s.activityId){remember(ride.id,s.activityId);el.innerHTML='Uploaded to Strava. '+link(s.activityId);return s.activityId;}
      if(s.error){
        const dup=/duplicate of (?:<a href='\/activities\/)?(\d+)/i.exec(String(s.error));
        if(dup){remember(ride.id,dup[1]);el.innerHTML='Already on Strava. '+link(dup[1]);return dup[1];}
        el.textContent='Strava could not process the ride: '+String(s.error).replace(/<[^>]*>/g,'')+'.';return null;
      }
      await wait(2500);
    }
    el.textContent='Strava is still processing the ride. It will appear in your feed shortly.';return null;
  }catch{el.textContent='Strava upload failed: check your connection and try again.';return null;}
}

/** The Strava card on the ride summary: uploads automatically when connected and switched on. */
export function stravaSummaryCard(ride:Ride|null):HTMLElement{
  const card=document.createElement('section');card.className='strava-upload-card';
  card.innerHTML='<h3>Strava</h3><p class="strava-upload-status" role="status">Checking Strava…</p><label class="strava-auto"><input type="checkbox"> Upload rides to Strava automatically</label>';
  const st=card.querySelector<HTMLElement>('.strava-upload-status')!,box=card.querySelector<HTMLInputElement>('input')!;
  box.checked=autoUploadOn();
  const manual=()=>{if(!ride)return;const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent='Upload this ride';b.onclick=()=>{b.remove();void uploadRide(ride,st);};st.after(b);};
  box.onchange=()=>{setAutoUpload(box.checked);};
  void stravaStatus().then(s=>{
    if(!s.configured){st.textContent='Strava isn’t set up on this site yet.';box.closest('label')!.hidden=true;return;}
    if(!s.connected){st.innerHTML='<a class="strava-connect" href="'+connectUrl()+'">Connect Strava</a> to upload rides automatically and let Coach plan from your ride history.';return;}
    if(!s.canUpload){st.innerHTML='Strava is connected for Coach, but uploads need permission. <a href="'+connectUrl()+'">Reconnect Strava</a>';return;}
    if(!ride){st.textContent='Strava connected'+(s.athlete?.firstname?' as '+s.athlete.firstname:'')+'.';return;}
    if(box.checked)void uploadRide(ride,st);
    else{st.textContent='Automatic uploads are off.';manual();}
  });
  return card;
}
