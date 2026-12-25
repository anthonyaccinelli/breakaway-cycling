/** Browser-local portable progress backups.
 * V2 adds eggs, companion colors, HR zone and metric layout; old V1 files
 * are intentionally still importable without erasing newer unrelated keys.
 * Ride history remains a separately downloadable IndexedDB archive.
 */
export const PORTABLE_FORMAT='spokemon-portable-save';
export const SAVE_KEYS=['spokemon-caught-v1','spokemon-buddy-v1','spokemon-input-choice-v1'] as const;
export const EXTRA_SAVE_KEYS=[
 'pedalkin-eggs-v1','pedalkin-active-egg-v1','pedalkin-buddy-variant-v1',
 'pedalkin-heart-rate-zone-v1','spindlkin-left-readout-order-v1'
] as const;
export const CORRUPTION_SAVE_KEYS=[
 'pedalkin-corruption-v1','pedalkin-purification-recovery-v1'
] as const;
export const PORTABLE_SAVE_KEYS=[...SAVE_KEYS,...EXTRA_SAVE_KEYS,...CORRUPTION_SAVE_KEYS] as const;
type BaseKey=(typeof SAVE_KEYS)[number];
type ExtraKey=(typeof EXTRA_SAVE_KEYS)[number];
type CorruptionKey=(typeof CORRUPTION_SAVE_KEYS)[number];
export type SaveValues=Record<BaseKey,string|null> & Partial<Record<ExtraKey|CorruptionKey,string|null>>;
const own=(obj:Record<string,unknown>,key:string)=>Object.prototype.hasOwnProperty.call(obj,key);
const parseData=(value:string,label:string):unknown=>{
 try{return JSON.parse(value);}catch{throw Error('Invalid '+label+' JSON');}
};

export function exportPortableSave(data:SaveValues,exportedAt=new Date().toISOString()):string{
 const raw=data as Record<string,unknown>;
 const extraCount=EXTRA_SAVE_KEYS.filter(key=>own(raw,key)).length;
 if(extraCount!==0&&extraCount!==EXTRA_SAVE_KEYS.length)
  throw Error('Incomplete extended portable save');
 const corruptionCount=CORRUPTION_SAVE_KEYS.filter(key=>own(raw,key)).length;
 if(corruptionCount!==0&&corruptionCount!==CORRUPTION_SAVE_KEYS.length)
  throw Error('Incomplete corruption progress backup');
 if(corruptionCount&&extraCount!==EXTRA_SAVE_KEYS.length)
  throw Error('Corruption backup requires complete V2 progress');
 const version=corruptionCount===CORRUPTION_SAVE_KEYS.length?3:
  extraCount===EXTRA_SAVE_KEYS.length?2:1;
 return JSON.stringify({format:PORTABLE_FORMAT,version,exportedAt,data},null,2);
}

export function parsePortableSave(contents:string):SaveValues{
 if(contents.length>1024*1024)throw Error('Save exceeds 1 MB');
 const doc=JSON.parse(contents) as Record<string,unknown>;
 if(!doc||typeof doc!=='object'||doc.format!==PORTABLE_FORMAT||
  (doc.version!==1&&doc.version!==2&&doc.version!==3)||!doc.data||typeof doc.data!=='object'||Array.isArray(doc.data))
  throw Error('Not a compatible Spindlkin save (Pedalkin/Spokemon V1 exports are supported)');
 const values=doc.data as Record<string,unknown>;
 const keys=doc.version===3?PORTABLE_SAVE_KEYS:doc.version===2?[...SAVE_KEYS,...EXTRA_SAVE_KEYS]:SAVE_KEYS;
 const out={} as SaveValues;
 for(const key of keys){
  if(!own(values,key))throw Error('Missing '+key);
  const value=values[key];
  if(value!==null&&typeof value!=='string')throw Error('Invalid '+key);
  if(typeof value==='string'&&value.length>512000)throw Error('Oversized '+key);
  (out as Record<string,string|null>)[key]=value as string|null;
 }
 const raw=out['spokemon-caught-v1'];
 if(raw!==null){
  const caught=parseData(raw,'collection');
  if(!Array.isArray(caught)||caught.length>1000)throw Error('Invalid collection');
  for(const item of caught){
   if(!item||typeof item!=='object')throw Error('Invalid captured creature');
   const creature=item as Record<string,unknown>;
   if(typeof creature.id!=='string'||creature.id.length>128||
      typeof creature.count!=='number'||!Number.isInteger(creature.count)||
      creature.count<1||creature.count>100000)
    throw Error('Invalid captured creature');
  }
 }
 if(out['spokemon-buddy-v1']!==null&&out['spokemon-buddy-v1']!.length>128)throw Error('Invalid buddy');
 if(out['spokemon-input-choice-v1']!==null&&
   !['auto','power','cadence','speed','heart-rate'].includes(out['spokemon-input-choice-v1']!))
   throw Error('Invalid input preference');

 if(doc.version===2||doc.version===3){
  const rawEggs=out['pedalkin-eggs-v1'];
  const eggs=rawEggs===null?[]:parseData(rawEggs!,'egg collection');
  if(!Array.isArray(eggs)||eggs.length>200)throw Error('Invalid eggs');
  const ids=new Set<string>();
  for(const item of eggs){
   if(!item||typeof item!=='object')throw Error('Invalid egg');
   const egg=item as Record<string,unknown>;
   if(typeof egg.id!=='string'||egg.id.length>128||!egg.id||
    typeof egg.speciesId!=='string'||!egg.speciesId||egg.speciesId.length>128||
    typeof egg.name!=='string'||egg.name.length>128||
    typeof egg.xp!=='number'||!Number.isFinite(egg.xp)||egg.xp<0||
    typeof egg.requiredXp!=='number'||!Number.isFinite(egg.requiredXp)||egg.requiredXp<=0||
    egg.xp>egg.requiredXp||ids.has(egg.id))throw Error('Invalid egg');
   ids.add(egg.id);
  }
  const active=out['pedalkin-active-egg-v1'];
  if(active!==null&&(!ids.has(active!)||active!.length>128))throw Error('Selected egg not in saved eggs');
  const variant=out['pedalkin-buddy-variant-v1'];
  if(variant!==null&&variant!=='standard'&&variant!=='golden')throw Error('Invalid buddy color');
  const heart=out['pedalkin-heart-rate-zone-v1'];
  if(heart!==null){
   const zone=parseData(heart!,'HR zone') as {min?:unknown;max?:unknown};
   if(!zone||typeof zone.min!=='number'||typeof zone.max!=='number'||
    !Number.isInteger(zone.min)||!Number.isInteger(zone.max)||
    (zone.min as number)<50||(zone.max as number)>220||
    (zone.max as number)-(zone.min as number)<5)throw Error('Invalid HR zone');
  }
  const order=out['spindlkin-left-readout-order-v1'];
  if(order!==null){
   const ids=['power','heartrate','cadence','speed','grade','calories'];
   const metrics=parseData(order!,'metric layout');
   if(!Array.isArray(metrics)||metrics.length!==6||
    new Set(metrics).size!==6||metrics.some(id=>!ids.includes(id)))
     throw Error('Invalid metric layout');
  }
 }
 if(doc.version===3){
  const corruptionRaw=out['pedalkin-corruption-v1'];
  let pendingId:string|null=null;
  if(corruptionRaw!==null){
   const raw=parseData(corruptionRaw!,'corruption state') as Record<string,unknown>;
   if(!raw||typeof raw!=='object'||typeof raw.cumulativeMeters!=='number'||
     typeof raw.rolledMiles!=='number'||typeof raw.totalCorruptions!=='number'||
     !Number.isFinite(raw.cumulativeMeters)||!Number.isFinite(raw.rolledMiles)||
     !Number.isFinite(raw.totalCorruptions)||
     (raw.cumulativeMeters as number)<0||(raw.rolledMiles as number)<0||
     (raw.totalCorruptions as number)<0||
     (raw.pendingSpeciesId!==null&&typeof raw.pendingSpeciesId!=='string')||
     (typeof raw.pendingSpeciesId==='string'&&raw.pendingSpeciesId.length>128))
     throw Error('Invalid corruption state');
   pendingId=raw.pendingSpeciesId as string|null;
   if(pendingId){
    const creatures=out['spokemon-caught-v1']===null?[]:
     parseData(out['spokemon-caught-v1']!,'collection') as Array<{id:string;purified?:boolean}>;
    if(!creatures.some(creature=>creature.id===pendingId&&!creature.purified))
     throw Error('Corruption is not linked to an eligible collected creature');
   }
  }
  const battleRaw=out['pedalkin-purification-recovery-v1'];
  if(battleRaw!==null){
   // Reject a mismatched or malformed interrupted challenge instead of
   // importing an invalid recovery into the real game.
   if(!pendingId)throw Error('Purification recovery without a pending species');
   const recovery=parseData(battleRaw!,'purification recovery') as Record<string,unknown>;
   const battle=recovery?.battle as Record<string,unknown>|undefined;
   if(recovery.version!==1||recovery.speciesId!==pendingId||
    !battle||!['warmup','battle','paused'].includes(String(battle.phase))||
    battle.outcome!==null||!Number.isFinite(battle.remainingSeconds)||
    !Number.isFinite(battle.qualifyingSeconds)||!Number.isFinite(battle.warmupRemaining)||
    (battle.remainingSeconds as number)<0||(battle.remainingSeconds as number)>180||
    (battle.qualifyingSeconds as number)<0||(battle.qualifyingSeconds as number)>180||
    (battle.warmupRemaining as number)<0||(battle.warmupRemaining as number)>600)
    throw Error('Invalid interrupted purification');
  }
 }
 return out;
}
