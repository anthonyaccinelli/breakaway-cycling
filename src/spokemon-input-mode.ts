/** Pedalkin encounter source selection. Keep legacy preference key for save migration. */
export type SpokemonInputChoice='auto'|'power'|'cadence'|'speed';
export type SpokemonInputMode='power'|'cadence'|'speed'|'none';
const KEY='spokemon-input-choice-v1';
export function getSpokemonInputChoice():SpokemonInputChoice{
 try{
  const value=localStorage.getItem(KEY);
  return value==='power'||value==='cadence'||value==='speed'?value:'auto';
 }catch{return 'auto';}
}
export function setSpokemonInputChoice(value:SpokemonInputChoice):void{
 if(!['auto','power','cadence','speed'].includes(value))return;
 try{localStorage.setItem(KEY,value);}catch{}
 window.dispatchEvent(new CustomEvent('spokemon:input-choice',{detail:{choice:value}}));
}
/** Prefer a power meter for targets, cadence for controllable effort, speed as
 * an accessible last resort. A speed-only sensor never invents RPM or watts.
 */
export function resolveSpokemonInput(
 choice:SpokemonInputChoice,hasPower:boolean,hasCadence:boolean,hasSpeed=false,demo=false
):SpokemonInputMode{
 if(demo)return choice==='power'?'power':choice==='speed'?'speed':'cadence';
 if(choice==='power')return hasPower?'power':'none';
 if(choice==='cadence')return hasCadence?'cadence':'none';
 if(choice==='speed')return hasSpeed?'speed':'none';
 return hasPower?'power':hasCadence?'cadence':hasSpeed?'speed':'none';
}
