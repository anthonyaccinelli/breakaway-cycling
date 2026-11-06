/** Consume only *new* virtual distance from live ride telemetry.
 * Source meters are ride-local and may reset to zero or resume after reload.
 * A first sample establishes a baseline; it must never replay past distance.
 */
export type CorruptionDistanceCursor={lastRideMeters:number|null};
export const newCorruptionDistanceCursor=():CorruptionDistanceCursor=>({lastRideMeters:null});
export function corruptionDistanceDelta(cursor:CorruptionDistanceCursor,rideMeters:number,running:boolean):{cursor:CorruptionDistanceCursor;deltaMeters:number}{
 if(!Number.isFinite(rideMeters)||rideMeters<0)return {cursor,deltaMeters:0};
 // Take a new baseline even while stopped, so resuming never counts stale distance.
 if(cursor.lastRideMeters===null||rideMeters<cursor.lastRideMeters)
  return {cursor:{lastRideMeters:rideMeters},deltaMeters:0};
 const deltaMeters=running?Math.max(0,rideMeters-cursor.lastRideMeters):0;
 return {cursor:{lastRideMeters:rideMeters},deltaMeters};
}
