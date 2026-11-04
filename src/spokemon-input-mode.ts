/** Pedalkin encounter source selection. Keep legacy preference key for save migration. */
export type SpokemonInputChoice='auto'|'power'|'cadence'|'speed'|'heart-rate';
export type SpokemonInputMode='power'|'cadence'|'speed'|'heart-rate'|'none';
const KEY='spokemon-input-choice-v1';
export function getSpokemonInputChoice():SpokemonInputChoice{
 try{
  const value=localStorage.getItem(KEY);
  return value==='power'||value==='cadence'||value==='speed'||value==='heart-rate'?value:'auto';
 }catch{return 'auto';}
}
export function setSpokemonInputChoice(value:SpokemonInputChoice):void{
 if(!['auto','power','cadence','speed','heart-rate'].includes(value))return;
 try{localStorage.setItem(KEY,value);}catch{}
 window.dispatchEvent(new CustomEvent('spokemon:input-choice',{detail:{choice:value}}));
}
/** Prefer a power meter for targets, cadence for controllable effort, speed as
 * an accessible last resort. A speed-only sensor never invents RPM or watts.
 */
export function resolveSpokemonInput(
 choice:SpokemonInputChoice,hasPower:boolean,hasCadence:boolean,hasSpeed=false,demo=false,hasHeartRate=false
):SpokemonInputMode{
 if(demo)return choice==='heart-rate'?'heart-rate':choice==='power'?'power':choice==='speed'?'speed':'cadence';
 if(choice==='power')return hasPower?'power':'none';
 if(choice==='cadence')return hasCadence?'cadence':'none';
 if(choice==='speed')return hasSpeed?'speed':'none';
 if(choice==='heart-rate')return hasHeartRate?'heart-rate':'none';
 return hasPower?'power':hasCadence?'cadence':hasSpeed?'speed':'none';
}
