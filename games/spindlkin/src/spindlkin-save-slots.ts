/** Three browser-local GAME progress slots.
 *
 * Compatibility contract: the game still reads/writes its original legacy
 * localStorage keys, and one selected slot mirrors those keys. We never
 * rewrite them to slot-prefixed names or change recording/IndexedDB schemas.
 *
 * A slot contains collection, friendship XP, Buddy, eggs/incubation, golden
 * variant, input/HR settings, metric ordering and parked expansion state.
 * Actual ride history, route library and live recorder checkpoints are global
 * archives, not mutable save slots. Switches must be prohibited while a
 * real ride or a recovery checkpoint is pending.
 */
import {PORTABLE_SAVE_KEYS,exportPortableSave,parsePortableSave} from './portable-save';
import type {SaveValues} from './portable-save';

export const SAVE_SLOTS_KEY='spindlkin-save-slots-v1';
export const SAVE_SWITCH_BACKUP_KEY='spindlkin-save-switch-backup-v1';
export const SAVE_OVERWRITE_BACKUP_KEY='spindlkin-save-slot-overwrite-backup-v1';
export const LEGACY_SAVE_BACKUP_KEY='spindlkin-save-legacy-backup-v1';
export const SLOT_IDS=[1,2,3] as const;
export type SlotId=typeof SLOT_IDS[number];
export interface SlotStorage {
 getItem(key:string):string|null;
 setItem(key:string,value:string):void;
 removeItem(key:string):void;
}
export interface SlotData {
 id:SlotId;
 createdAt:string;
 savedAt:string;
 values:SaveValues;
}
export interface SlotSummary {
 id:SlotId;
 occupied:boolean;
 active:boolean;
 lastPlayed:boolean;
 createdAt:string|null;
 savedAt:string|null;
 discoveredSpecies:number;
 ownedEggs:number;
 buddyId:string|null;
}
export interface SaveSlotState {
 format:'spindlkin-local-save-slots';
 version:1;
 activeSlot:SlotId|null;
 lastPlayedSlot:SlotId|null;
 slots:[SlotData|null,SlotData|null,SlotData|null];
}
type PendingSwitch={
 version:1;
 previousManifest:string|null;
 previousValues:SaveValues;
};
type OverwriteBackup={version:1;when:string;slot:SlotData};
const active=(id:unknown):id is SlotId=>id===1||id===2||id===3;
const emptyValues=():SaveValues=>{
 const values={} as SaveValues;
 for(const key of PORTABLE_SAVE_KEYS)values[key]=null;
 return values;
};
function readValues(storage:SlotStorage):SaveValues{
 const values=emptyValues();
 for(const key of PORTABLE_SAVE_KEYS)values[key]=storage.getItem(key);
 return values;
}
function validateValues(value:unknown):SaveValues{
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Invalid save slot data');
 const raw=value as Record<string,unknown>,values=emptyValues();
 for(const key of PORTABLE_SAVE_KEYS){
  if(!Object.prototype.hasOwnProperty.call(raw,key))throw Error('Missing slot key '+key);
  const entry=raw[key];
  if(entry!==null&&typeof entry!=='string')throw Error('Invalid slot key '+key);
  values[key]=entry as string|null;
 }
 // The existing V3 backup parser validates eggs, Buddy, collection and
 // dormant Corruption keys without opening or modifying the actual game.
 return parsePortableSave(exportPortableSave(values));
}
const now=()=>new Date().toISOString();
function newSlot(id:SlotId,values:SaveValues=emptyValues()):SlotData{
 const timestamp=now();
 return {id,createdAt:timestamp,savedAt:timestamp,values:validateValues(values)};
}
function validateManifest(data:unknown):SaveSlotState{
 if(!data||typeof data!=='object')throw Error('Invalid local save-slot manifest');
 const raw=data as Partial<SaveSlotState>;
 if(raw.format!=='spindlkin-local-save-slots'||raw.version!==1||
  !Array.isArray(raw.slots)||raw.slots.length!==3||
  (raw.activeSlot!==null&&!active(raw.activeSlot))||
  (raw.lastPlayedSlot!==null&&!active(raw.lastPlayedSlot)))
  throw Error('Unsupported or damaged local save-slot manifest');
 const slots=raw.slots.map((slot,i)=>{
  if(slot===null)return null;
  if(!slot||slot.id!==i+1||typeof slot.createdAt!=='string'||typeof slot.savedAt!=='string')
   throw Error('Invalid local save slot '+(i+1));
  return {...slot,values:validateValues(slot.values)};
 }) as SaveSlotState['slots'];
 if(raw.activeSlot!==null&&!slots[raw.activeSlot!-1])
  throw Error('Active save slot missing from manifest');
 if(raw.lastPlayedSlot!==null&&!slots[raw.lastPlayedSlot!-1])
  throw Error('Last played save slot missing from manifest');
 return {format:'spindlkin-local-save-slots',version:1,
  activeSlot:raw.activeSlot!,lastPlayedSlot:raw.lastPlayedSlot!,slots};
}
function makeManifest():SaveSlotState{
 return {format:'spindlkin-local-save-slots',version:1,
  activeSlot:null,lastPlayedSlot:null,slots:[null,null,null]};
}
function applyValues(storage:SlotStorage,values:SaveValues):void{
 for(const key of PORTABLE_SAVE_KEYS){
  const next=values[key]??null;
  if(next===null)storage.removeItem(key);
  else storage.setItem(key,next);
 }
}
const clone=(manifest:SaveSlotState):SaveSlotState=>JSON.parse(JSON.stringify(manifest)) as SaveSlotState;
const equal=(a:SaveValues,b:SaveValues):boolean=>PORTABLE_SAVE_KEYS.every(key=>a[key]===b[key]);
function countRecords(text:string|null|undefined):number{
 if(!text)return 0;
 try{const parsed=JSON.parse(text);return Array.isArray(parsed)?parsed.length:0;}catch{return 0;}
}

export class LocalSaveSlots{
 private state:SaveSlotState|null=null;
 constructor(private readonly storage:SlotStorage,private readonly isUnsafe:()=>boolean=()=>false){}
 /** Initialize BEFORE mounting the game, so its legacy loaders see the
  * original in-progress state. Never overwrite the legacy keys on launch. */
 initialize():void{
  const pending=this.storage.getItem(SAVE_SWITCH_BACKUP_KEY);
  if(pending){
   const parsed=JSON.parse(pending) as PendingSwitch;
   if(!parsed||parsed.version!==1||!parsed.previousValues)
    throw Error('Damaged save-switch backup; refusing to overwrite progress');
   const original=validateValues(parsed.previousValues);
   // A terminated tab can leave half-applied legacy keys. Restore the exact
   // prior snapshot before allowing any game module to read those keys.
   applyValues(this.storage,original);
   if(parsed.previousManifest===null)this.storage.removeItem(SAVE_SLOTS_KEY);
   else this.storage.setItem(SAVE_SLOTS_KEY,parsed.previousManifest);
   this.storage.removeItem(SAVE_SWITCH_BACKUP_KEY);
  }
  const stored=this.storage.getItem(SAVE_SLOTS_KEY);
  if(stored){
   this.state=validateManifest(JSON.parse(stored));
   // Legacy keys are authoritative for the active slot on same-origin reload:
   // a browser close may happen between periodic slot mirror writes.
   this.syncActive();
   return;
  }
  const original=readValues(this.storage);
  const backup=exportPortableSave(validateValues(original));
  const hasProgress=Boolean(
   countRecords(original['spokemon-caught-v1'])||
   countRecords(original['pedalkin-eggs-v1'])||
   original['spokemon-buddy-v1']||
   original['pedalkin-active-egg-v1']||
   original['pedalkin-corruption-v1']||
   original['pedalkin-purification-recovery-v1']
  );
  // Existing users retain an independently inspectable pre-migration file.
  // A failed backup/manifest write leaves all live legacy keys untouched.
  if(hasProgress)this.storage.setItem(LEGACY_SAVE_BACKUP_KEY,backup);
  const initial=makeManifest();
  initial.slots[0]=newSlot(1,original);
  initial.activeSlot=1;initial.lastPlayedSlot=1;
  this.storage.setItem(SAVE_SLOTS_KEY,JSON.stringify(initial));
  this.state=initial;
 }
 private requireState():SaveSlotState{
  if(!this.state)throw Error('Save slots have not been initialized');
  return this.state;
 }
 private ensureSafe():void{
  if(this.isUnsafe())throw Error('Finish or recover your current recorded ride before changing save files');
 }
 /** Existing creature code remains unchanged. Reflect its updates into the
  * currently active slot only; caller invokes periodically and on pagehide.
  */
 syncActive():boolean{
  const current=this.requireState();
  const id=current.activeSlot;
  if(id===null)return false;
  const slot=current.slots[id-1];
  if(!slot)throw Error('Active slot missing');
  const latest=readValues(this.storage);
  if(equal(slot.values,latest))return false;
  const next=clone(current);
  next.slots[id-1]={...slot,values:validateValues(latest),savedAt:now()};
  this.storage.setItem(SAVE_SLOTS_KEY,JSON.stringify(next));
  this.state=next;
  return true;
 }
 listSlots():SlotSummary[]{
  const state=this.requireState();
  return SLOT_IDS.map(id=>{
   const slot=state.slots[id-1];
   return {id,occupied:slot!==null,active:id===state.activeSlot,
    lastPlayed:id===state.lastPlayedSlot,
    createdAt:slot?.createdAt||null,savedAt:slot?.savedAt||null,
    discoveredSpecies:countRecords(slot?.values['spokemon-caught-v1']||null),
    ownedEggs:countRecords(slot?.values['pedalkin-eggs-v1']||null),
    buddyId:slot?.values['spokemon-buddy-v1']||null};
  });
 }
 currentSlot():SlotId|null{return this.requireState().activeSlot;}
 private activate(next:SaveSlotState,values:SaveValues):void{
  const oldState=this.requireState();
  const before=readValues(this.storage);
  const previousManifest=JSON.stringify(oldState);
  // Write rollback record before changing ANY live game key.
  this.storage.setItem(SAVE_SWITCH_BACKUP_KEY,JSON.stringify({
   version:1,previousManifest,previousValues:before
  } satisfies PendingSwitch));
  try{
   applyValues(this.storage,validateValues(values));
   this.storage.setItem(SAVE_SLOTS_KEY,JSON.stringify(next));
   this.storage.removeItem(SAVE_SWITCH_BACKUP_KEY);
   this.state=next;
  }catch(error){
   // If this fails (e.g. full/locked storage), keep the rollback record
   // for automatic recovery on next startup. No silent data loss.
   try{
    applyValues(this.storage,before);
    this.storage.setItem(SAVE_SLOTS_KEY,previousManifest);
    this.storage.removeItem(SAVE_SWITCH_BACKUP_KEY);
   }catch{}
   throw error;
  }
 }
 loadGame(id:SlotId):boolean{
  if(!active(id))throw Error('Save slot must be 1, 2 or 3');
  this.ensureSafe();
  this.syncActive();
  const state=this.requireState();
  const destination=state.slots[id-1];
  if(!destination)throw Error('Save slot '+id+' is empty');
  if(state.activeSlot===id)return false;
  const next=clone(state);
  next.activeSlot=id;next.lastPlayedSlot=id;
  this.activate(next,destination.values);
  return true;
 }
 continueGame():boolean{
  const state=this.requireState();
  const id=state.lastPlayedSlot??state.activeSlot??SLOT_IDS.find(x=>state.slots[x-1]);
  if(!id)throw Error('No game has been saved yet');
  return this.loadGame(id);
 }
 newGame(id?:SlotId,overwrite=false):SlotId{
  this.ensureSafe();
  this.syncActive();
  const state=this.requireState();
  const selected=id??SLOT_IDS.find(x=>state.slots[x-1]===null);
  if(!active(selected))throw Error('All three save slots are occupied. Choose a slot to replace');
  const existing=state.slots[selected-1];
  if(existing&&!overwrite)throw Error('Slot '+selected+' already contains progress; confirm overwrite first');
  if(existing){
   // Never destroy the replaced slot without an independent local backup.
   this.storage.setItem(SAVE_OVERWRITE_BACKUP_KEY,JSON.stringify({
    version:1,when:now(),slot:existing
   } satisfies OverwriteBackup));
  }
  const next=clone(state);
  next.slots[selected-1]=newSlot(selected);
  next.activeSlot=selected;next.lastPlayedSlot=selected;
  this.activate(next,next.slots[selected-1]!.values);
  return selected;
 }
 /** Full V3-compatible backup for a selected game, for future Load Game UI. */
 exportSlot(id:SlotId):string{
  if(!active(id))throw Error('Invalid save slot');
  this.syncActive();
  const slot=this.requireState().slots[id-1];
  if(!slot)throw Error('Save slot '+id+' is empty');
  return exportPortableSave(slot.values);
 }
 importSlot(id:SlotId,contents:string,overwrite=false):SlotId{
  if(!active(id))throw Error('Invalid save slot');
  this.ensureSafe();
  this.syncActive();
  const state=this.requireState();
  const current=state.slots[id-1];
  if(current&&!overwrite)throw Error('Slot '+id+' already contains progress; confirm overwrite first');
  const parsed=parsePortableSave(contents);
  const nextValues=emptyValues();
  // V1 and V2 imports have no corruption fields. Treat missing keys as empty
  // in the NEW slot, not as an instruction to mutate another save slot.
  for(const key of PORTABLE_SAVE_KEYS)nextValues[key]=parsed[key]??null;
  if(current)this.storage.setItem(SAVE_OVERWRITE_BACKUP_KEY,JSON.stringify({
   version:1,when:now(),slot:current
  } satisfies OverwriteBackup));
  const next=clone(state);
  next.slots[id-1]=newSlot(id,nextValues);
  next.activeSlot=id;next.lastPlayedSlot=id;
  this.activate(next,nextValues);
  return id;
 }
}

/** Public binder for the owner's future Illustrator home screen. */
export const SAVE_ROUTE_AFTER_SLOT_CHANGE_KEY='spindlkin-open-route-after-slot-change-v1';
export interface SpindlkinSaveSlotActions {
 list():SlotSummary[];
 active():SlotId|null;
 continueGame():void;
 newGame(id?:SlotId,overwrite?:boolean):SlotId;
 loadGame(id:SlotId):void;
 exportSlot(id:SlotId):string;
 importSlot(id:SlotId,contents:string,overwrite?:boolean):void;
 flush():boolean;
}
declare global {
 interface Window {spindlkinSaveSlots?:SpindlkinSaveSlotActions;}
}
