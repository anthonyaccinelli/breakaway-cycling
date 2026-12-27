// Sign in to ride (owner, Dec 26). Nothing else on the site starts until the rider is signed in; their
// saves then come from, and go to, their account (account-storage.ts).
import {createClient, type SupabaseClient, type User} from '@supabase/supabase-js';
import {prepareAccountSettings, resumeOffline, setSyncStatusListener, syncAccountSettings, eraseLocalAccountSettings, type Choice, type RiderSummary} from './account-storage';
import classicArt from './account-art/classic.webp';
import spindlkinArt from './account-art/spindlkin.webp';
import pedalbornArt from './account-art/pedalborn.webp';
import chainringsArt from './account-art/chainrings.webp';
import './account.css';

// Each game keeps its own frame and lettering inside the one box (owner, Dec 27: design F4).
const GAMES=[
 ['classic','Classic',classicArt,'An elevation profile with colored climbs'],
 ['spindlkin','Spindlkin',spindlkinArt,'A spotted deer resting in a sunlit meadow'],
 ['pedalborn','Pedalborn',pedalbornArt,'A cyclist facing a dire wolf on a beach'],
 ['chainrings','The Chainrings',chainringsArt,'The Skeleton King, a crowned skeleton in a red hood']
] as const;

let client:SupabaseClient|null=null;
let activeUser:User|null=null;
let signingOut=false;
let syncLabel='Saved to your account';
let syncError=false;
// Email links come back to the address the rider signed up on. Vercel makes a new address for every
// build, so those all use the one fixed test address. Each must be allowed in Supabase → URL Configuration.
const AUTH_ORIGIN=location.hostname.endsWith('.vercel.app')?'https://breakaway-login-preview.vercel.app':location.origin;
const AUTH_REDIRECT=AUTH_ORIGIN+'/',RECOVERY_REDIRECT=AUTH_ORIGIN+'/?account=recovery';
const OWNER_KEY='breakaway.account.owner.v1';

type Screen='login'|'signup'|'forgot'|'reset'|'sent';
const TEXT:Record<Screen,[title:string,line:string,submit:string,other:string]>={
 login:['Sign in to ride','Your level, coins and saves follow you to any computer.','SIGN IN','New here? Create an account'],
 signup:['Create your account','It’s free. One account for all four games.','CREATE ACCOUNT','Already have an account? Sign in'],
 forgot:['Reset your password','We’ll email you a link to choose a new one.','SEND LINK','Back to sign in'],
 reset:['Choose a new password','Use at least 8 characters.','SAVE PASSWORD','Back to sign in'],
 sent:['Check your email','','','Back to sign in']
};
/** Supabase's messages, in words that say what to do. */
export function accountError(error:unknown):string{
 const e=error as {message?:string;code?:string;name?:string;status?:number}|null,m=String(e?.message||''),c=String(e?.code||'');
 if(/invalid login credentials/i.test(m)||c==='invalid_credentials')return 'That email and password don’t match. Try again, or reset your password.';
 if(/email not confirmed/i.test(m)||c==='email_not_confirmed')return 'Confirm your email first: open the link we sent you, then sign in.';
 if(/not authorized/i.test(m)||c==='email_address_not_authorized')return 'Spokebound can’t email that address yet. Ask the person who invited you to finish setting up email.';
 if(c==='over_email_send_rate_limit'||/email rate limit/i.test(m))return 'Too many emails were sent in the last hour. Try again later.';
 if(/rate limit|too many/i.test(m)||e?.status===429)return 'Too many tries. Wait a minute, then try again.';
 if(/already registered/i.test(m)||c==='user_already_exists')return 'That email already has an account. Sign in, or reset your password.';
 if(c==='weak_password'||/password should/i.test(m))return 'Choose a stronger password: at least 8 characters.';
 if(unreachable(error))return 'Can’t reach the sign-in service. Check your connection and try again.';
 return m||'Something went wrong. Please try again.';
}
/** No answer, or the service itself is down: not the same as being turned away. */
export function unreachable(error:unknown):boolean{
 const e=error as {name?:string;message?:string;status?:number;cause?:unknown}|null;
 if(!e)return false;
 return e.name==='AuthRetryableFetchError'||(typeof e.status==='number'&&(e.status===0||e.status>=500))||/failed to fetch|networkerror|load failed|timed out/i.test(String(e.message||''))||(!!e.cause&&unreachable(e.cause));
}
const within=<T>(work:PromiseLike<T>,ms=12000):Promise<T>=>Promise.race([Promise.resolve(work),new Promise<T>((_,reject)=>setTimeout(()=>reject(Error('timed out')),ms))]);

/** The signed-in rider, for the ride recordings (account-rides.ts). */
export function accountSession():{client:SupabaseClient;userId:string}|null{return client&&activeUser&&!signingOut?{client,userId:activeUser.id}:null;}

/* ---------- the account menu ---------- */
function updateMenu():void{
 document.querySelectorAll<HTMLElement>('.acct-email').forEach(n=>{n.textContent=activeUser?.email||'Rider';});
 document.querySelectorAll<HTMLElement>('.acct-sync').forEach(n=>{n.textContent=syncLabel;n.dataset.error=String(syncError);});
}
async function signOut():Promise<void>{
 if(!client||signingOut)return;
 signingOut=true;
 try{
  await syncAccountSettings(); // nothing leaves this computer until the account has it
  const {error}=await client.auth.signOut({scope:'local'});
  if(error)throw error;
  eraseLocalAccountSettings();
  location.replace('/');
 }catch(error){
  signingOut=false;syncLabel='Couldn’t sign out: your latest progress isn’t saved to your account yet. Check your connection.';syncError=true;updateMenu();
  console.warn('[Account] Sign-out cancelled',error);
 }
}
async function deleteAccount():Promise<void>{
 if(!client||signingOut)return;
 if(!window.confirm('Delete your Spokebound account? Its saved progress is erased for good. This can’t be undone.'))return;
 signingOut=true;
 try{
  const {error}=await client.rpc('delete_my_account');
  if(error)throw error;
  await client.auth.signOut({scope:'local'});
  eraseLocalAccountSettings();
  location.replace('/');
 }catch(error){
  signingOut=false;syncLabel='Couldn’t delete the account. Try again.';syncError=true;updateMenu();
  console.warn('[Account] Delete failed',error);
 }
}
/** The Account button on the home screen. */
export function mountAccountControls():void{
 const home=document.querySelector<HTMLElement>('#modeLanding .mode-landing-meta');
 if(!activeUser||!home||home.querySelector('.acct-menu'))return;
 const menu=document.createElement('details');menu.className='acct-menu';
 menu.innerHTML='<summary>Account</summary><div class="acct-sheet"><small>Signed in as</small><b class="acct-email"></b><span class="acct-sync" role="status"></span>'+
  '<button type="button" class="acct-out">Sign out</button><p>We keep your email, settings, game saves and ride recordings (time, power, heart rate, cadence) so they follow you between computers. They’re never sold or shared.</p>'+
  '<button type="button" class="acct-delete">Delete account</button></div>';
 menu.querySelector('.acct-out')!.addEventListener('click',()=>{void signOut();});
 menu.querySelector('.acct-delete')!.addEventListener('click',()=>{void deleteAccount();});
 document.addEventListener('pointerdown',e=>{if(menu.open&&!menu.contains(e.target as Node))menu.open=false;});
 menu.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary')!.focus();}});
 home.append(menu);
 setSyncStatusListener((message,isError)=>{syncLabel=message;syncError=!!isError;updateMenu();});
 updateMenu();
}

/* ---------- the way in ---------- */
export async function bootAccount():Promise<void>{
 // Design previews show made-up riders on this project's own preview address, never a real account.
 if(location.hostname.startsWith('breakaway-cycling-web-v409-ride-recovery-autosave-')&&location.hostname.endsWith('.vercel.app')
  &&['route','setup','ride','explore','encounter','playing','encounters'].includes(new URLSearchParams(location.search).get('pedalkinPreview')||''))return;
 const url=import.meta.env.VITE_SUPABASE_URL as string|undefined,key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string|undefined;
 if(!url||!key)return; // a local copy with no account service
 // Read before Supabase tidies the address bar.
 const query=new URLSearchParams(location.search),fragment=new URLSearchParams(location.hash.replace(/^#/,''));
 const linkFailed=!!(fragment.get('error')||query.get('error')),recovery=query.get('account')==='recovery'||fragment.get('type')==='recovery';
 const fromEmail=fragment.has('access_token')||query.has('code');
 client=createClient(url,key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
 const supabase=client;

 const gate=document.createElement('div');gate.id='accountGate';
 gate.innerHTML='<div class="acct-page" role="main"><div class="acct-top"><span class="acct-brand">SPOKEBOUND</span><a href="/move/">Move progress from another address</a></div>'+
  '<div class="acct-box"><div class="acct-side"><h1>Four games.<br>One connected experience.</h1><div class="acct-games">'+
  GAMES.map(([id,name,src,alt])=>'<div class="acct-game" data-game="'+id+'"><div class="acct-frame"><img src="'+src+'" alt="'+alt+'"></div><b>'+name+'</b></div>').join('')+'</div></div>'+
  '<div class="acct-card"><h2 id="acctTitle"></h2><p id="acctLine"></p><form id="acctForm"><label id="acctEmailRow">Email<input id="acctEmail" type="email" name="email" autocomplete="email" required maxlength="254"></label>'+
  '<label id="acctPasswordRow">Password<input id="acctPassword" type="password" name="password" required minlength="8" maxlength="72"></label><p id="acctSay" role="alert" hidden></p><button type="submit" id="acctGo"></button></form>'+
  '<div class="acct-links"><button type="button" id="acctOther"></button><button type="button" id="acctForgot">Forgot your password?</button></div><div id="acctChoice" hidden></div></div></div></div>';
 const $=<T extends HTMLElement>(id:string)=>gate.querySelector<T>('#'+id)!;
 const form=$<HTMLFormElement>('acctForm'),email=$<HTMLInputElement>('acctEmail'),password=$<HTMLInputElement>('acctPassword'),go=$<HTMLButtonElement>('acctGo'),say=$('acctSay');
 let screen:Screen='login',busy=false,letIn:()=>void=()=>{};
 const inside=new Promise<void>(resolve=>{letIn=resolve;});
 const tell=(text:string,good=false)=>{say.textContent=text;say.hidden=!text;say.toggleAttribute('data-good',good);};
 function show(next:Screen):void{
  screen=next;tell('');
  const [title,line,submit,other]=TEXT[next];
  $('acctTitle').textContent=title;$('acctLine').textContent=line;go.textContent=submit;$('acctOther').textContent=other;
  form.hidden=next==='sent';$('acctEmailRow').hidden=next==='reset';email.required=next!=='reset';
  $('acctPasswordRow').hidden=next==='forgot';password.required=next!=='forgot';
  password.autocomplete=next==='login'?'current-password':'new-password';password.placeholder=next==='login'?'':'At least 8 characters';
  if(next!=='login')password.value='';
  $('acctForgot').hidden=next!=='login';
  // The page is kept hidden until a screen is chosen (index.html); this is one.
  if(!gate.isConnected)document.body.append(gate);
  document.documentElement.dataset.accountGate='locked';document.body.dataset.breakawayScreen='account';
  (next==='reset'?password:next==='sent'?$('acctOther'):email.value?password:email).focus();
 }
 function hide():void{
  gate.remove();delete document.documentElement.dataset.accountGate;
  if(document.body.dataset.breakawayScreen==='account')delete document.body.dataset.breakawayScreen;
 }
 /** Two different riders: ask, never guess. */
 function choose(browser:RiderSummary,account:RiderSummary):Promise<Choice>{
  show('sent');$('acctTitle').textContent='Which rider do you want?';$('acctLine').textContent='This computer and your account each have one. The other one is replaced, so choose carefully.';
  gate.querySelector<HTMLElement>('.acct-links')!.hidden=true;
  const box=$('acctChoice');box.hidden=false;
  return new Promise(resolve=>{
   const level=(xp:number)=>{const L=(globalThis as unknown as {RideCharacter?:{levelInfo(xp:number):{level:number;paragon?:number}}}).RideCharacter?.levelInfo(xp);return L?(L.paragon?'Paragon '+L.paragon:'Level '+L.level):xp.toLocaleString()+' XP';};
   box.replaceChildren(...([['account','In your account',account],['browser','On this computer',browser]] as const).map(([id,label,r])=>{
    const b=document.createElement('button'),t=document.createElement('small'),n=document.createElement('b'),i=document.createElement('span');b.type='button';b.dataset.choice=id;
    t.textContent=label;n.textContent=(r.name?r.name+' · ':'')+level(r.xp);i.textContent=r.coins.toLocaleString()+' coins';b.append(t,n,i);
    b.addEventListener('click',()=>{box.hidden=true;gate.querySelector<HTMLElement>('.acct-links')!.hidden=false;resolve(id);});return b;}));
   box.querySelector('button')!.focus();
  });
 }
 async function enter(user:User):Promise<void>{
  let result;
  try{result=await prepareAccountSettings(supabase,user.id,choose);}
  catch(error){if(unreachable(error)&&resumeOffline(supabase,user.id)){activeUser=user;hide();letIn();return;}throw error;}
  activeUser=user;
  if(result.adoptLegacy)try{await migrateLegacyHistory(user.id);}catch(error){console.warn('[Account] Ride history was not copied',error);}
  // The games' code has already read the old saves: start again from the account's. Once is enough.
  const again='spokebound.account.reloaded';
  if(result.changed&&!sessionStorage.getItem(again)){sessionStorage.setItem(again,'1');location.reload();return;}
  sessionStorage.removeItem(again);
  hide();letIn();
 }
 supabase.auth.onAuthStateChange(event=>{
  if(event==='PASSWORD_RECOVERY'&&!activeUser)show('reset');
  // Signed out from elsewhere, or the sign-in ran out. Never mid-ride: the saves stay here and sync at the next sign-in.
  if(event==='SIGNED_OUT'&&activeUser&&!signingOut){syncLabel='You’re signed out. Progress is saved on this computer; reload to sign in again.';syncError=true;updateMenu();}
 });
 $('acctOther').addEventListener('click',()=>{if(!busy)show(screen==='login'?'signup':'login');});
 $('acctForgot').addEventListener('click',()=>{if(!busy)show('forgot');});
 form.addEventListener('submit',event=>{
  event.preventDefault();if(busy)return;
  busy=true;go.disabled=true;tell('');
  void (async()=>{
   try{
    const address=email.value.trim().toLowerCase();
    if(screen==='login'){
     const {data,error}=await within(supabase.auth.signInWithPassword({email:address,password:password.value}));
     if(error)throw error;
     go.textContent='LOADING YOUR RIDER…';await enter(data.user!);
    }else if(screen==='signup'){
     const {data,error}=await within(supabase.auth.signUp({email:address,password:password.value,options:{emailRedirectTo:AUTH_REDIRECT}}));
     if(error)throw error;
     if(data.session&&data.user){go.textContent='SETTING UP…';await enter(data.user);}
     else{show('sent');$('acctLine').textContent='We sent a link to '+address+'. Open it to finish, then sign in here. Not there? Check your spam folder. If you already have an account, no email comes: just sign in.';}
    }else if(screen==='forgot'){
     const {error}=await within(supabase.auth.resetPasswordForEmail(address,{redirectTo:RECOVERY_REDIRECT}));
     if(error)throw error;
     show('sent');$('acctLine').textContent='If '+address+' has an account, a link to choose a new password is on its way.';
    }else if(screen==='reset'){
     const {data,error}=await within(supabase.auth.updateUser({password:password.value}));
     if(error)throw error;
     history.replaceState(null,'','/');await enter(data.user);
    }
   }catch(error){
    console.warn('[Account]',error);
    if(screen!=='sent')go.textContent=TEXT[screen][2];
    tell(accountError(error));
   }finally{busy=false;go.disabled=false;}
  })();
 });

 try{
  // getSession reads this browser (and renews an old sign-in); getUser checks it is still good.
  const {data:{session},error:expired}=await within(supabase.auth.getSession());
  if(!session&&unreachable(expired))throw expired;
  if(linkFailed){show(recovery?'forgot':'login');tell(recovery?'That link has expired. Enter your email for a new one.':'That link has expired or was already used. Try signing in.');}
  else if(!session){
   show(recovery?'forgot':'login');if(recovery)tell('That link didn’t work. Enter your email for a new one.');
  }else if(recovery)show('reset');
  else{
   const {data,error}=await within(supabase.auth.getUser());
   if(error)throw error;
   if(fromEmail)history.replaceState(null,'','/');
   await enter(data.user!);
  }
 }catch(error){
  console.warn('[Account] Sign-in check failed',error);
  const user=storedUser();
  // The service is down, but this browser already belongs to this rider: let them ride.
  if(unreachable(error)&&user&&resumeOffline(supabase,user.id)){activeUser=user;hide();return;}
  show('login');if(unreachable(error))tell(accountError(error));else if((error as Error)?.name!=='AuthSessionMissingError')tell('Please sign in again.');
 }
 return inside;
}
/** The rider this browser last signed in, if its saves are theirs. */
function storedUser():User|null{
 try{
  const owner=localStorage.getItem(OWNER_KEY);
  for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i)||'';if(!/^sb-.*-auth-token$/.test(k))continue;
   const user=JSON.parse(localStorage.getItem(k)||'null')?.user;if(user?.id&&user.id===owner)return user as User;}
 }catch{/* unreadable: sign in again */}
 return null;
}
/** Never merge two users' local ride histories. Legacy migration is first login only.
 * One ride at a time: a year of them is too much to hold at once. */
async function migrateLegacyHistory(userId:string):Promise<void>{
 if(!('indexedDB' in window))return;
 const names=[
  ['breakaway-local-rides-v1','rides','id'],
  // Breakaway Coach is retired; its history is still carried over so it is not lost.
  ['breakaway-coach-training-history-v1','rides','key']
 ] as const;
 for(const [name,store,keyPath] of names){
  try{
   const open=(db:string)=>new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open(db,1);
    r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(store))r.result.createObjectStore(store,{keyPath});};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
   const done=<T>(r:IDBRequest<T>)=>new Promise<T>((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
   const from=await open(name),ids=await done(from.transaction(store).objectStore(store).getAllKeys());
   if(ids.length){
    const to=await open(name+'-'+userId);
    for(const id of ids){
     const ride=await done(from.transaction(store).objectStore(store).get(id)),tx=to.transaction(store,'readwrite');
     tx.objectStore(store).put(ride);
     await new Promise<void>((resolve,reject)=>{tx.oncomplete=()=>resolve();tx.onerror=tx.onabort=()=>reject(tx.error);});
    }
    to.close();
   }
   from.close();
  }catch(error){console.warn('[Account] Could not copy local history',name,error);}
 }
}
