/** Choose one validated source of route movement per tick.
 * Real wheel data has precedence (including 0 m/s); cadence-only and
 * power-only devices use EXPLICITLY ESTIMATED virtual route speed.
 * No estimated speed is presented as measured sensor speed.
 */
export function advanceCadenceSensorRide(state:{
 nowMs:number; lastSpeedAtMs:number; lastCadenceAtMs:number; lastPowerAtMs?:number;
 speedSensorConnected:boolean; speedMps:number; cadenceRpm:number; powerWatts?:number;
 distanceMeters:number; stepSeconds:number; routeLimitMeters:number;
}):{speedMps:number;distanceMeters:number;source:'wheel'|'cadence'|'power'|'stopped'}{
 const fresh=(timestamp:number|undefined)=>typeof timestamp==='number'&&timestamp>0&&state.nowMs>=timestamp&&state.nowMs-timestamp<4500;
 const wheelFresh=state.speedSensorConnected&&fresh(state.lastSpeedAtMs);
 const cadenceFresh=fresh(state.lastCadenceAtMs);
 const powerFresh=fresh(state.lastPowerAtMs);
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
