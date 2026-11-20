import {advanceRoadSpeed} from './virtual-drivetrain';
/** Choose one validated source of route movement per tick.
 * Real wheel data has precedence (including 0 m/s); cadence-only and
 * power-only devices use EXPLICITLY ESTIMATED virtual route speed.
 * No estimated speed is presented as measured sensor speed.
 */
export type RoadPhysics={gradePercent:number;totalMassKg:number;previousSpeedMps:number};
export function advanceCadenceSensorRide(state:{
 nowMs:number; lastSpeedAtMs:number; lastCadenceAtMs:number; lastPowerAtMs?:number;
 speedSensorConnected:boolean; speedMps:number; cadenceRpm:number; powerWatts?:number;
 distanceMeters:number; stepSeconds:number; routeLimitMeters:number;
 /** Power riders without a separate wheel sensor: speed comes from watts,
  * route grade and total mass (with momentum), not the trainer flywheel. */
 roadPhysics?:RoadPhysics;
}):{speedMps:number;distanceMeters:number;source:'wheel'|'cadence'|'power'|'stopped'}{
 const fresh=(timestamp:number|undefined)=>typeof timestamp==='number'&&timestamp>0&&state.nowMs>=timestamp&&state.nowMs-timestamp<4500;
 const wheelFresh=state.speedSensorConnected&&fresh(state.lastSpeedAtMs);
 const cadenceFresh=fresh(state.lastCadenceAtMs);
 const powerFresh=fresh(state.lastPowerAtMs);
 const physics=state.roadPhysics;
 if(physics&&powerFresh&&Number.isFinite(state.powerWatts)&&Number.isFinite(physics.gradePercent)){
  const seconds=Number.isFinite(state.stepSeconds)?Math.max(0,Math.min(1.5,state.stepSeconds)):0;
  const limit=Number.isFinite(state.routeLimitMeters)?Math.max(0,state.routeLimitMeters):Infinity;
  const distance=Math.max(0,state.distanceMeters);
  // A measured stopped flywheel still means stopped (P0: never move on stale watts).
  if(wheelFresh&&Number.isFinite(state.speedMps)&&state.speedMps<=0)
   return {speedMps:0,distanceMeters:Math.min(limit,distance),source:'stopped'};
  const previous=Number.isFinite(physics.previousSpeedMps)?Math.max(0,physics.previousSpeedMps):0;
  const massKg=Math.max(40,Math.min(250,Number.isFinite(physics.totalMassKg)?physics.totalMassKg:100));
  const gradePercent=Math.max(-20,Math.min(20,physics.gradePercent));
  const next=advanceRoadSpeed(previous,Math.max(0,state.powerWatts!),seconds,{massKg,gradePercent,crr:.004});
  return {speedMps:next,distanceMeters:Math.min(limit,distance+(previous+next)/2*seconds),
   source:next>0?'power':'stopped'};
 }
 const cadenceSpeed=cadenceFresh&&Number.isFinite(state.cadenceRpm)&&state.cadenceRpm>=20
  ?Math.min(160,state.cadenceRpm)/80*5.36448:0;
 // Lightweight, bounded virtual speed estimate for power-only riders; not
 // a road speed prediction. 150 W => ~5 m/s; 0 W means stopped.
 const powerSpeed=powerFresh&&Number.isFinite(state.powerWatts)&&state.powerWatts!>=30
  ?Math.min(12,5*Math.cbrt(Math.min(1500,state.powerWatts!)/150)):0;
 const speedMps=wheelFresh&&Number.isFinite(state.speedMps)?Math.max(0,state.speedMps)
  :cadenceSpeed>0?cadenceSpeed:powerSpeed;
 const source=wheelFresh?'wheel':cadenceSpeed>0?'cadence':powerSpeed>0?'power':'stopped';
 const seconds=Number.isFinite(state.stepSeconds)?Math.max(0,Math.min(1.5,state.stepSeconds)):0;
 const limit=Number.isFinite(state.routeLimitMeters)?Math.max(0,state.routeLimitMeters):Infinity;
 return {speedMps,distanceMeters:Math.min(limit,Math.max(0,state.distanceMeters)+speedMps*seconds),source};
}
