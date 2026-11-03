/** Display-only estimated cycling energy, not a medical measurement.
 * Measured mechanical power is converted to metabolic kcal at an assumed 24%
 * gross efficiency. Without a power meter, pace/cadence and rider mass are a
 * broad exercise-intensity proxy; wheel speed cannot reveal freewheeling.
 */
export type CalorieSignals={
 seconds:number;moving:boolean;powerWatts?:number;
 cadenceRpm?:number;speedMph?:number;riderMassKg?:number;
};
const clamp=(x:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,x));
export function estimatedCaloriesDelta(input:CalorieSignals):number{
 const dt=Number.isFinite(input.seconds)?clamp(input.seconds,0,2):0;
 if(!input.moving||dt===0)return 0;
 if(input.powerWatts!==undefined&&Number.isFinite(input.powerWatts)){
  return Math.max(0,input.powerWatts)*dt/(4184*.24);
 }
 const mass=clamp(input.riderMassKg||80,35,220);
 let met=0;
 if(input.cadenceRpm!==undefined&&input.cadenceRpm>=20){
  met=clamp(4.5+(input.cadenceRpm-60)*.045,3.5,9);
 }else if(input.speedMph!==undefined&&input.speedMph>=2){
  met=input.speedMph<10?4:input.speedMph<12?6:input.speedMph<14?8:10;
 }
 if(!met)return 0;
 return met*3.5*mass/200*dt/60;
}
