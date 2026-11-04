/** View-only 5-mile rolling elevation window for Endless mode.
 * Never pass the transformed window to the resistance controller, TCX recorder,
 * or encounter route progress calculation.
 */
export type TerrainViewport={samples:number[];distanceMeters:number;totalMeters:number;startMeters:number;endMeters:number;windowed:boolean};
export function terrainViewport(samples:readonly number[],routeMeters:number,riderMeters:number,endless:boolean,windowMiles=5):TerrainViewport{
 const fallback={samples:Array.from(samples),distanceMeters:Math.max(0,riderMeters),totalMeters:routeMeters,startMeters:0,endMeters:routeMeters,windowed:false};
 if(!endless||samples.length<2||!Number.isFinite(routeMeters)||routeMeters<=0||!Number.isFinite(riderMeters))return fallback;
 const visible=Math.min(routeMeters,windowMiles*1609.344);
 if(visible<=0)return fallback;
 const behind=.2*visible;
 const start=Math.max(0,Math.min(routeMeters-visible,riderMeters-behind));
 const end=start+visible;
 const at=(meters:number)=>{
  const coordinate=Math.max(0,Math.min(samples.length-1,meters/routeMeters*(samples.length-1)));
  const lo=Math.min(samples.length-2,Math.floor(coordinate));
  return samples[lo]+(samples[lo+1]-samples[lo])*(coordinate-lo);
 };
 return {samples:Array.from({length:121},(_,i)=>at(start+visible*i/120)),
  distanceMeters:Math.max(0,Math.min(visible,riderMeters-start)),
  totalMeters:visible,startMeters:start,endMeters:end,windowed:true};
}
