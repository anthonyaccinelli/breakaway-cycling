/** A sensor has to report actual forward pedaling/movement before autostart.
 * Never use connection status alone: trainers often emit zero-W telemetry at rest.
 * Cadence takes precedence over power to avoid starting from residual watts while
 * a sensor explicitly reports zero cadence. Speed-only sensors use wheel motion.
 */
export type PedalStartEvidence={
 nowMs:number;
 lastCadenceAtMs:number;cadenceRpm:number;
 lastPowerAtMs:number;powerWatts?:number;
 lastSpeedAtMs:number;speedMps:number;
};
export function hasPedalingEvidence(sample:PedalStartEvidence):boolean{
 const fresh=(at:number)=>at>0&&sample.nowMs>=at&&sample.nowMs-at<4500;
 const valid=(v:number|undefined)=>typeof v==='number'&&Number.isFinite(v);
 if(fresh(sample.lastCadenceAtMs)&&valid(sample.cadenceRpm))
  return sample.cadenceRpm>=20;
 if(fresh(sample.lastPowerAtMs)&&valid(sample.powerWatts))
  return sample.powerWatts!>50;
 if(fresh(sample.lastSpeedAtMs)&&valid(sample.speedMps))
  return sample.speedMps>=2/2.236936;
 return false;
}
/** Small sustained-motion filter so one spurious sensor sample cannot start recording. */
export function advanceAutoStart(
 evidenceSince:number|null,nowMs:number,moving:boolean,settleMs=500
):{since:number|null;ready:boolean}{
 if(!moving)return {since:null,ready:false};
 const since=evidenceSince===null||nowMs<evidenceSince?nowMs:evidenceSince;
 return {since,ready:nowMs-since>=settleMs};
}
