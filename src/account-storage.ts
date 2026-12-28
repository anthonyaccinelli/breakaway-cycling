import type {SupabaseClient} from '@supabase/supabase-js';
import {RIDE_ROWS} from './account-rides';

/**
 * Every game's saves, kept with the rider's account (owner, Dec 26: sign-in required).
 *
 * This page does all the syncing. Spindlkin, The Chainrings and Pedalborn run inside it and write to the
 * same browser storage, which it watches. SYNC_KEY remembers what the account last held for each save, so
 * on the next visit it is clear which side moved on: a ride whose last save never uploaded (closed laptop,
 * no internet) is uploaded, never replaced by the older copy.
 */
const OWNER_KEY='breakaway.account.owner.v1';
export const SYNC_KEY='spokebound.sync.v1';
const CHARACTER='ride-breakaway.character.v1';
const MAX_SETTING_BYTES=1024*1024;
const SETTLE_MS=4000,UPLOAD_EVERY_MS=20000;
const IGNORE=new Set([
 OWNER_KEY,SYNC_KEY,
 'breakaway-remembered-ble-v1','spokemon-remembered-csc-v1','spokebound-lights-device', // this browser's own device ids
 'wb-uid', // the party id: two computers with one id would clash
 'cycle-quest-share-cards-v1', // pictures, not progress
 'spokebound.ride-stats.v1', // worked out again from the rides on each computer
 'spokebound.ride-queue.v1' // rides this computer still has to send (account-rides.ts)
]);
let accountId='';
let accountClient:SupabaseClient|null=null;
let isReady=false;
let offline=false;
let watching=false;
let lastUpload=0;
let pendingTimer:number|undefined;
let retryTimer:number|undefined;
let writing:Promise<void>|null=null;
/** When the account's copy of each save last changed, as last seen or written here. */
let seen=new Map<string,number>();
let statusCallback:((message:string,error?:boolean)=>void)|null=null;

export function localHistoryDatabase(base:string):string{
 let owner=accountId;
 try{owner ||= localStorage.getItem(OWNER_KEY)||'';}catch{}
 return owner?base+'-'+owner:base;
}
export function getAccountUserId():string{return accountId;}
export function setSyncStatusListener(callback:(message:string,error?:boolean)=>void):void{
 statusCallback=callback;
 if(isReady)callback(offline?OFFLINE:'Saved to your account',offline);
}
const OFFLINE='No connection. Progress is saved on this computer and goes to your account next time.';
function status(message:string,error=false):void{statusCallback?.(message,error);}
export function trackedKey(key:string):boolean{
 if(!key||key.length>160||IGNORE.has(key))return false;
 // A ride in progress belongs to this computer; sign-in tokens never leave it; backups are local.
 if(/^(sb-|breakaway-ride-recovery)/.test(key)||/(backup|build-id|live-recorder|recovered|preimport|biome-preview)/.test(key))return false;
 return /^(breakaway|cycle-quest-|ride-breakaway\.|pedalkin|spindlkin-|spokemon-|spokebound[.-]|wattbound-)/.test(key)||key==='raid-me'||key==='wb-gear';
}
/*
 * Keys that games outside this page also write. Spindlkin (/spindlkin/) and The Chainrings (/wattbound/)
 * award XP and log rides while Spokebound is closed, so at sign-in neither copy may simply win:
 * they are merged, and the result is saved to the account.
 */
const parse=(v:string):unknown=>{try{return JSON.parse(v);}catch{return undefined;}};
type Character={xp?:number;rides?:number;updatedAt?:number;stats?:unknown;outdoor?:{s?:number;e?:number}[]};
type LogEntry={at?:number;game?:string};
type RideEntry={id?:string;start?:number;elapsed?:number};
const MERGE:Record<string,(local:string,cloud:string)=>string>={
 // The newer save wins; XP and the ride count only ever go up, so neither copy's gains are lost.
 'ride-breakaway.character.v1':(local,cloud)=>{
  const a=parse(local) as Character|undefined,b=parse(cloud) as Character|undefined;
  if(!a||typeof a!=='object')return cloud;
  if(!b||typeof b!=='object')return local;
  const newer=(Number(a.updatedAt)||0)>=(Number(b.updatedAt)||0)?a:b;
  const merged:Record<string,unknown>={...newer,xp:Math.max(Number(a.xp)||0,Number(b.xp)||0),rides:Math.max(Number(a.rides)||0,Number(b.rides)||0)};
  // Time Played totals only ever go up: keep the larger of each one.
  const maxDeep=(x:unknown,y:unknown):unknown=>{
   if(x&&typeof x==='object'&&y&&typeof y==='object'){const o:Record<string,unknown>={};for(const k of new Set([...Object.keys(x),...Object.keys(y)]))o[k]=maxDeep((x as Record<string,unknown>)[k],(y as Record<string,unknown>)[k]);return o;}
   if(typeof x==='number'||typeof y==='number')return Math.max(Number(x)||0,Number(y)||0);
   return x??y;
  };
  if(a.stats||b.stats)merged.stats=maxDeep(a.stats,b.stats);
  // Outdoor rides already counted on either device stay counted.
  if(a.outdoor||b.outdoor)merged.outdoor=[...new Map([...(b.outdoor||[]),...(a.outdoor||[])].filter(x=>x&&typeof x==='object').map(x=>[x.s+'|'+x.e,x])).values()];
  return JSON.stringify(merged);
 },
 'ride-breakaway.character-log.v1':(local,cloud)=>{
  const a=parse(local),b=parse(cloud);
  if(!Array.isArray(a))return cloud;
  if(!Array.isArray(b))return local;
  const seen=new Map<string,LogEntry>();
  for(const e of [...b,...a] as LogEntry[])if(e&&typeof e==='object')seen.set((e.at??'')+'|'+(e.game??''),e);
  return JSON.stringify([...seen.values()].sort((x,y)=>(Number(y.at)||0)-(Number(x.at)||0)).slice(0,200));
 },
 // Chests and loot: nothing found or opened on either computer is lost.
 'spokebound.loot.v1':(local,cloud)=>{
  const L=(globalThis as unknown as {RideLoot?:{merge(a:unknown,b:unknown):unknown}}).RideLoot;
  return L?JSON.stringify(L.merge(parse(local),parse(cloud))):local;
 },
 'breakaway.ride-log.v1':(local,cloud)=>{
  const a=parse(local),b=parse(cloud);
  if(!Array.isArray(a))return cloud;
  if(!Array.isArray(b))return local;
  const byId=new Map<string,RideEntry>();
  for(const e of [...b,...a] as RideEntry[]){
   if(!e||typeof e!=='object'||!e.id)continue;
   const had=byId.get(e.id);
   if(!had||(Number(e.elapsed)||0)>=(Number(had.elapsed)||0))byId.set(e.id,e);
  }
  const cutoff=Date.now()-60*86400000;
  return JSON.stringify([...byId.values()].filter(e=>(Number(e.start)||0)>=cutoff).sort((x,y)=>(Number(x.start)||0)-(Number(y.start)||0)).slice(-500));
 }
};
export function mergeSetting(key:string,local:string,cloud:string):string{
 const merge=MERGE[key];
 return merge?merge(local,cloud):cloud;
}

/* ---------- what the account last held ---------- */
function hash(text:string):string{
 let a=0xdeadbeef,b=0x41c6ce57;
 for(let i=0;i<text.length;i++){const c=text.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677);}
 a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);
 return (b>>>0).toString(36)+(a>>>0).toString(36)+'.'+text.length.toString(36);
}
const hashes=new Map<string,{value:string;hash:string}>();
function hashOf(key:string,value:string):string{
 const had=hashes.get(key);if(had&&had.value===value)return had.hash;
 const h=hash(value);hashes.set(key,{value,hash:h});return h;
}
// h: the hash the account holds; at: when this browser was first seen to differ from it.
type Known=Record<string,{h:string;at?:number}>;
function readKnown(userId:string):Known|null{
 try{const m=JSON.parse(localStorage.getItem(SYNC_KEY)||'null');return m&&m.u===userId&&m.k&&typeof m.k==='object'?m.k:null;}catch{return null;}
}
function writeKnown(known:Known):void{try{localStorage.setItem(SYNC_KEY,JSON.stringify({u:accountId,k:known}));}catch{/* storage full: the next visit merges instead */}}

function snapshot():Map<string,string>{
 const result=new Map<string,string>();
 for(let i=0;i<localStorage.length;i++){
  const key=localStorage.key(i);
  if(!key||!trackedKey(key))continue;
  const value=localStorage.getItem(key);
  if(value===null)continue;
  if(value.length*3>MAX_SETTING_BYTES&&new Blob([value]).size>MAX_SETTING_BYTES){console.warn('[Account] Too large to sync:',key);continue;}
  result.set(key,value);
 }
 return result;
}
function clearTracked():void{
 const keys:string[]=[];
 for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(key&&trackedKey(key))keys.push(key);}
 for(const key of keys)try{localStorage.removeItem(key);}catch{}
}
async function upload(values:Map<string,string>):Promise<void>{
 if(!accountClient||!values.size)return;
 const rows=[...values].map(([setting_key,setting_value])=>({user_id:accountId,setting_key,setting_value,updated_at:new Date().toISOString()}));
 for(let i=0;i<rows.length;i+=40){
  const {error}=await accountClient.from('account_settings').upsert(rows.slice(i,i+40),{onConflict:'user_id,setting_key'});
  if(error)throw error;
  for(const row of rows.slice(i,i+40))seen.set(row.setting_key,Date.parse(row.updated_at));
 }
}
async function erase(keys:string[]):Promise<void>{
 if(!accountClient||!keys.length)return;
 const {error}=await accountClient.from('account_settings').delete().eq('user_id',accountId).in('setting_key',keys);
 if(error)throw error;
 for(const key of keys)seen.delete(key);
}

/* ---------- signing in ---------- */
export type RiderSummary={name:string;xp:number;coins:number};
export type Choice='account'|'browser';
/** A rider worth asking about: null when there is nothing but settings. */
function riderIn(values:Map<string,string>):RiderSummary|null{
 const c=parse(values.get(CHARACTER)||'') as {name?:unknown;xp?:unknown;coins?:unknown}|undefined;
 const played=['cycle-quest-character-v1','spokemon-caught-v1','raid-me'].some(k=>values.has(k));
 const xp=Number(c?.xp)||0;
 return xp>0||played?{name:String(c?.name||''),xp,coins:Number(c?.coins)||0}:null;
}
/**
 * Brings this browser and the account together. `choose` is asked when the account has a rider and this
 * browser has a different one that belongs to nobody. changed: saves here were replaced, so the page must
 * start again from them.
 */
export async function prepareAccountSettings(client:SupabaseClient,userId:string,choose?:(browser:RiderSummary,account:RiderSummary)=>Promise<Choice>):Promise<{adoptLegacy:boolean;changed:boolean}>{
 const {data,error}=await client.from('account_settings').select('setting_key,setting_value,updated_at').eq('user_id',userId).not('setting_key','like',RIDE_ROWS).limit(1000);
 if(error)throw Object.assign(Error('Could not load your cloud settings: '+error.message),{cause:error});
 const cloud=new Map<string,string>(),updated=new Map<string,number>();
 for(const row of data||[]){
  if(row&&typeof row.setting_key==='string'&&typeof row.setting_value==='string'&&trackedKey(row.setting_key)){
   cloud.set(row.setting_key,row.setting_value);updated.set(row.setting_key,Date.parse(row.updated_at)||0);
  }
 }
 const owner=localStorage.getItem(OWNER_KEY),guest=!owner,local=!owner||owner===userId?snapshot():new Map<string,string>();
 let choice:Choice|null=null;
 if(guest&&choose){
  const mine=riderIn(local),theirs=riderIn(cloud);
  if(mine&&theirs&&JSON.stringify(mine)!==JSON.stringify(theirs))choice=await choose(mine,theirs);
 }
 accountClient=client;accountId=userId;isReady=false;offline=false;seen=updated;
 // An account that is suddenly empty has lost its saves; nobody removed them all. Fill it from here.
 const known:Known=owner===userId&&cloud.size?readKnown(userId)||{}:{};
 const keep=new Map<string,string>(),remove:string[]=[];
 for(const key of new Set([...cloud.keys(),...local.keys()])){
  const l=local.get(key),c=cloud.get(key),base=known[key]?.h;
  if(choice){const pick=choice==='browser'?l:c;if(pick!==undefined)keep.set(key,pick);else if(choice==='browser')remove.push(key);continue;}
  if(l===undefined){
   if(base&&base===hash(c!))remove.push(key); // removed here, and the account hasn't moved on since
   else keep.set(key,c!);
  }else if(c===undefined){
   if(!base||base!==hash(l))keep.set(key,l); // new or changed here; otherwise removed on another computer
  }else if(l===c||base===hash(l))keep.set(key,c);
  else if(base===hash(c))keep.set(key,l); // only this computer moved on
  else if(key in MERGE)keep.set(key,mergeSetting(key,l,c));
  else keep.set(key,(known[key]?.at||0)>(updated.get(key)||0)?l:c); // both moved on: the later one
 }
 let changed=false;
 const before=snapshot();
 for(const key of before.keys())if(!keep.has(key)){localStorage.removeItem(key);changed=true;}
 for(const [key,value] of keep)if(before.get(key)!==value){localStorage.setItem(key,value);changed=true;}
 localStorage.setItem(OWNER_KEY,userId);
 // Note only what the account is known to hold: anything still to upload stays marked as different.
 const next:Known={};
 for(const [key,value] of keep){
  if(cloud.get(key)===value)next[key]={h:hashOf(key,value)};
  else next[key]={h:cloud.has(key)?hash(cloud.get(key)!):'',at:known[key]?.at||Date.now()};
 }
 for(const key of remove)if(cloud.has(key))next[key]={h:hash(cloud.get(key)!)};
 writeKnown(next);
 isReady=true;
 installWatchers();
 try{await syncAccountSettings();}catch{/* it tries again by itself; the saves are safe here */}
 return {adoptLegacy:guest,changed};
}
/** The account can't be reached, but this browser's saves are this rider's: ride, and sync next time. */
export function resumeOffline(client:SupabaseClient,userId:string):boolean{
 if(localStorage.getItem(OWNER_KEY)!==userId||!readKnown(userId))return false;
 accountClient=client;accountId=userId;isReady=true;offline=true;installWatchers();markChanges();status(OFFLINE,true);
 return true;
}

/* ---------- while riding ---------- */
function differences(known:Known):{changes:Map<string,string>;removals:string[]}{
 const current=snapshot();
 return {changes:new Map([...current].filter(([key,value])=>known[key]?.h!==hashOf(key,value))),
  removals:Object.keys(known).filter(key=>!current.has(key)&&localStorage.getItem(key)===null)};
}
// Signed out in another tab, or the browser's data cleared: stop, and above all delete nothing.
const mine=():Known|null=>isReady&&localStorage.getItem(OWNER_KEY)===accountId?readKnown(accountId):null;
/** Notes when each save first moved on from the account's copy. True if any has. */
function markChanges():boolean{
 const known=mine();if(!known)return false;
 const {changes,removals}=differences(known);let noted=false;
 for(const key of changes.keys())if(!known[key]?.at){known[key]={h:known[key]?.h||'',at:Date.now()};noted=true;}
 if(noted)writeKnown(known);
 return changes.size>0||removals.length>0;
}
function schedule():void{
 if(!isReady||pendingTimer!==undefined)return;
 pendingTimer=window.setTimeout(()=>{pendingTimer=undefined;if(markChanges()&&!offline)void syncAccountSettings().catch(()=>{});},Math.max(SETTLE_MS,lastUpload+UPLOAD_EVERY_MS-Date.now()));
}
function installWatchers():void{
 if(watching)return;watching=true;
 // The games write from their own frames, which this page hears as storage events; its own writes it finds by looking.
 window.addEventListener('storage',event=>{
  if(event.storageArea!==localStorage)return;
  if(event.key===OWNER_KEY&&event.newValue&&accountId&&event.newValue!==accountId){location.reload();return;}
  if(event.key===null||trackedKey(event.key))schedule();
 });
 const now=()=>{if(markChanges()&&!offline)void syncAccountSettings().catch(()=>{});};
 document.addEventListener?.('visibilitychange',()=>{if(document.hidden)now();});
 window.addEventListener('pagehide',now);
 window.setInterval(()=>{if(isReady)schedule();},5000);
}
export async function syncAccountSettings():Promise<void>{
 if(offline)throw Error(OFFLINE);
 if(writing){await writing.catch(()=>{});}
 const known=mine();if(!known||!accountClient)return;
 const {changes,removals}=differences(known);
 if(!changes.size&&!removals.length){status('Saved to your account');return;}
 const work=(async()=>{
  status('Saving…');
  try{
   lastUpload=Date.now();
   await upload(changes);await erase(removals);
   const latest=mine();
   if(latest){
    for(const [key,value] of changes)latest[key]={h:hash(value)};
    for(const key of removals)delete latest[key];
    writeKnown(latest);
   }
   status('Saved to your account');
  }catch(error){
   status('Couldn’t reach your account. Trying again…',true);
   console.warn('[Account] Sync failed',error);
   if(retryTimer!==undefined)clearTimeout(retryTimer);
   retryTimer=window.setTimeout(()=>{retryTimer=undefined;void syncAccountSettings().catch(()=>{});},15000);
   throw error;
  }
 })();
 writing=work;
 try{await work;}finally{writing=null;}
}
/**
 * Picks up what another device saved while this page was open (owner, Dec 27). True if saves here were
 * replaced: the page must start again from them. Only call it on the home screen: a game keeps its save in memory.
 */
export async function pullAccountSettings():Promise<boolean>{
 if(!accountClient||!mine())return false;
 if(writing)await writing.catch(()=>{});
 const client=accountClient,userId=accountId;
 const {data,error}=await client.from('account_settings').select('setting_key,updated_at').eq('user_id',userId).not('setting_key','like',RIDE_ROWS).limit(1000);
 if(error)throw error;
 const rows=(data||[]).filter(r=>trackedKey(String(r.setting_key)));
 const same=rows.length===seen.size&&rows.every(r=>seen.get(r.setting_key)===Date.parse(r.updated_at));
 if((same&&!offline)||!mine())return false;
 return (await prepareAccountSettings(client,userId)).changed;
}
export function eraseLocalAccountSettings():void{
 isReady=false;accountId='';
 if(pendingTimer!==undefined)clearTimeout(pendingTimer);
 if(retryTimer!==undefined)clearTimeout(retryTimer);
 // First, so that another open tab stops syncing before the saves disappear.
 localStorage.removeItem(SYNC_KEY);
 clearTracked();
 // Leave the ownership marker intact: prevents importing another person's data.
}
