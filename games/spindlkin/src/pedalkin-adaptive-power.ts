/** A trailing, time-weighted power baseline for *exploration* only.
 * Does not modify trainer control, ride recording, XP or other sensor modes.
 * Invalid/stale or paused samples are never treated as zero-watt riding.
 */
export const POWER_BASELINE_WINDOW_MS=30_000;
// A 30 W window (owner, Dec 31: 60 W was too easy) centred on the last 30 s of real exploration power.
export const POWER_TARGET_HALF_WIDTH_W=15;
type Sample={at:number;watts:number;seconds:number};
export class RecentPowerBaseline{
 private samples:Sample[]=[];
 reset(){this.samples=[];}
 add(watts:number,nowMs:number,stepSeconds:number,valid:boolean){
  if(!valid||!Number.isFinite(watts)||watts<=0||!Number.isFinite(nowMs)||!Number.isFinite(stepSeconds)||stepSeconds<=0){
   this.reset();return;
  }
  if(this.samples.length&&nowMs-this.samples[this.samples.length-1].at>2000)this.reset();
  this.samples.push({at:nowMs,watts,seconds:Math.min(1.5,stepSeconds)});
  this.samples=this.samples.filter(s=>s.at>nowMs-POWER_BASELINE_WINDOW_MS);
 }
 getAverage():number|null{
  const time=this.samples.reduce((n,s)=>n+s.seconds,0);
  if(time<5)return null;
  return this.samples.reduce((n,s)=>n+s.seconds*s.watts,0)/time;
 }
 getSampleSeconds():number{return this.samples.reduce((n,s)=>n+s.seconds,0);}
}
export type AdaptivePowerTarget={center:number;min:number;max:number};
export function lockAdaptivePowerTarget(recentWatts:number):AdaptivePowerTarget{
 const center=Math.round(Math.max(25,Math.min(1500,Number.isFinite(recentWatts)?recentWatts:150)));
 return {center,min:Math.max(0,center-POWER_TARGET_HALF_WIDTH_W),max:center+POWER_TARGET_HALF_WIDTH_W};
}
