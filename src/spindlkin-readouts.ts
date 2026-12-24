/** Swappable Explore readouts (Nov 25, 2026 play test). The rider picks what
 * each of the five tiles shows (six until the map and grade box moved into
 * the readout band; ascent now lives in the grade box); the choice is saved under its own new storage
 * key and comes back on the next ride. Short titles leave room for big type. */
export type ReadoutKey='time'|'distance'|'ascent'|'gear'|'heart'|'power'|'cadence'|'speed';
export const READOUT_TITLES:Record<ReadoutKey,string>={
 time:'TIME',distance:'DISTANCE',ascent:'ASCENT',gear:'GEAR',heart:'HR',power:'POWER',cadence:'CADENCE',speed:'SPEED',
};
export const READOUT_KEYS=Object.keys(READOUT_TITLES) as ReadoutKey[];
// Six tiles since the Dec 24 "trail" band (POWER and HR big, then two small
// columns). Older bands show the first five. A saved five-tile choice keeps
// its order and gains the next readout it lacks.
export const DEFAULT_READOUTS:ReadoutKey[]=['power','heart','cadence','gear','time','distance'];
export const READOUT_SLOTS=DEFAULT_READOUTS.length;
/** New key; no existing storage key is read or changed. */
export const READOUT_STORAGE='spindlkin-explore-readouts-v1';

const isKey=(k:unknown):k is ReadoutKey=>typeof k==='string'&&k in READOUT_TITLES;

/** Six distinct readouts; anything missing or repeated falls back to the
 * defaults. A choice saved when there were six tiles drops ASCENT first (it is
 * in the grade box now), then the last tile. */
export function normalizeReadouts(value:unknown):ReadoutKey[]{
 let out:ReadoutKey[]=[];
 if(Array.isArray(value))for(const k of value)if(isKey(k)&&!out.includes(k))out.push(k);
 if(out.length>READOUT_SLOTS&&out.includes('ascent'))out=out.filter(k=>k!=='ascent');
 out=out.slice(0,READOUT_SLOTS);
 for(const k of DEFAULT_READOUTS)if(out.length<READOUT_SLOTS&&!out.includes(k))out.push(k);
 for(const k of READOUT_KEYS)if(out.length<READOUT_SLOTS&&!out.includes(k))out.push(k);
 return out;
}
export function loadReadouts(storage:Pick<Storage,'getItem'>|null|undefined):ReadoutKey[]{
 try{const raw=storage?.getItem(READOUT_STORAGE);return normalizeReadouts(raw?JSON.parse(raw):null);}catch{return [...DEFAULT_READOUTS];}
}
export function saveReadouts(storage:Pick<Storage,'setItem'>|null|undefined,keys:ReadoutKey[]):void{
 try{storage?.setItem(READOUT_STORAGE,JSON.stringify(normalizeReadouts(keys)));}catch{}
}
/** Put `key` in `slot`. If it is already shown elsewhere, the two tiles swap. */
export function assignReadout(keys:ReadoutKey[],slot:number,key:ReadoutKey):ReadoutKey[]{
 const next=normalizeReadouts(keys);
 if(slot<0||slot>=next.length)return next;
 const other=next.indexOf(key);
 if(other>=0)next[other]=next[slot];
 next[slot]=key;
 return next;
}
/** The metric the ride is played by is always on screen: if the rider has not
 * picked it, it takes the GEAR tile (or the last tile) for this ride only. */
export function displayedReadouts(keys:ReadoutKey[],play:ReadoutKey|null):ReadoutKey[]{
 const shown=normalizeReadouts(keys);
 if(!play||shown.includes(play))return shown;
 const slot=shown.indexOf('gear');
 shown[slot>=0?slot:shown.length-1]=play;
 return shown;
}
