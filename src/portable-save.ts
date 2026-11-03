/** Portable save format intentionally retains legacy spokemon-* keys.
 * Old Breakaway export files remain importable after the Pedalkin rename.
 */
export const PORTABLE_FORMAT='spokemon-portable-save';
export const SAVE_KEYS=['spokemon-caught-v1','spokemon-buddy-v1','spokemon-input-choice-v1'] as const;
export type SaveValues=Record<(typeof SAVE_KEYS)[number],string|null>;
export function exportPortableSave(data:SaveValues,exportedAt=new Date().toISOString()):string{
 return JSON.stringify({format:PORTABLE_FORMAT,version:1,exportedAt,data},null,2);
}
export function parsePortableSave(contents:string):SaveValues{
 if(contents.length>1024*1024)throw Error('Save exceeds 1 MB');
 const doc=JSON.parse(contents) as Record<string,unknown>;
 if(!doc||typeof doc!=='object'||doc.format!==PORTABLE_FORMAT||doc.version!==1||!doc.data||typeof doc.data!=='object'||Array.isArray(doc.data))
  throw Error('Not a compatible Pedalkin save (legacy Breakaway exports are supported)');
 const values=doc.data as Record<string,unknown>;
 const out={} as SaveValues;
 for(const key of SAVE_KEYS){
  if(!Object.prototype.hasOwnProperty.call(values,key))throw Error('Missing '+key);
  const value=values[key];
  if(value!==null&&typeof value!=='string')throw Error('Invalid '+key);
  if(typeof value==='string'&&value.length>512000)throw Error('Oversized '+key);
  out[key]=value as string|null;
 }
 const raw=out['spokemon-caught-v1'];
 if(raw!==null){
  let caught:unknown;
  try{caught=JSON.parse(raw);}catch{throw Error('Invalid collection JSON');}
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
 if(out['spokemon-input-choice-v1']!==null&&!['auto','power','cadence','speed'].includes(out['spokemon-input-choice-v1']!))
  throw Error('Invalid input preference');
 return out;
}
