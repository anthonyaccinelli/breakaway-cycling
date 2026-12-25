/** Route altitude at a recorded distance, in METERS.
 * Pure export-only calculation; it never modifies physics, FTMS, stored
 * trackpoints or route sampling. Both normal and recovery TCX share it.
 */
export function tcxAltitudeMeters(samples:readonly number[],totalMeters:number,distanceMeters:number):number|null{
 if(!Array.isArray(samples)||samples.length<2||!Number.isFinite(totalMeters)||
   totalMeters<=0||!Number.isFinite(distanceMeters))return null;
 const fraction=Math.max(0,Math.min(1,distanceMeters/totalMeters))*(samples.length-1);
 const i=Math.min(samples.length-2,Math.floor(fraction));
 const a=samples[i],b=samples[i+1];
 if(!Number.isFinite(a)||!Number.isFinite(b))return null;
 const value=a+(b-a)*(fraction-i);
 return Number.isFinite(value)?value:null;
}
export function tcxAltitudeElement(samples:readonly number[],totalMeters:number,distanceMeters:number):string{
 const value=tcxAltitudeMeters(samples,totalMeters,distanceMeters);
 return value===null?'':'<AltitudeMeters>'+value.toFixed(2)+'</AltitudeMeters>';
}
