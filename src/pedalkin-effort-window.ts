/** Trailing time-weighted average for Pedalkin encounter effort only.
 * This intentionally does not modify recorded telemetry or FTMS commands.
 * Samples are discarded on source/pause change; stale gaps are not averaged.
 */
export class EffortWindow {
 private samples:{at:number;value:number;duration:number}[]=[];
 private source='';
 reset(){this.samples=[];this.source='';}
 push(mode:string,value:number,nowMs:number,stepSeconds:number){
  if(mode!==this.source){this.reset();this.source=mode;}
  if(!Number.isFinite(value)||!Number.isFinite(nowMs)||stepSeconds<=0)return this.value(value);
  const duration=Math.min(0.5,Math.max(0,stepSeconds));
  this.samples.push({at:nowMs,value:Math.max(0,value),duration});
  // Responsive gameplay: 2-second power, 0.5-second cadence. Speed-only
  // uses the same short window so its feedback does not lag behind pedaling.
  const horizon=mode==='power'?2000:500;
  // Strict bound avoids retaining an extra sample exactly at the boundary.
  this.samples=this.samples.filter(s=>s.at>nowMs-horizon);
  return this.value(value);
 }
 value(fallback=0){
  const weight=this.samples.reduce((n,s)=>n+s.duration,0);
  return weight>0?this.samples.reduce((n,s)=>n+s.value*s.duration,0)/weight:fallback;
 }
}
