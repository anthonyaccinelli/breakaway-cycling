/** Preview-only Experiment C: the main branch retains its original pacing.
 * Distance multiplier 5/3 yields ~40% fewer triggers per exploration mile.
 */
export const ENCOUNTER_DISTANCE_MULTIPLIER=5/3;
export const FIRST_ENCOUNTER_METERS=350*ENCOUNTER_DISTANCE_MULTIPLIER;
export const MIN_ENCOUNTER_SPACING_METERS=650*ENCOUNTER_DISTANCE_MULTIPLIER;
export const RANDOM_ENCOUNTER_SPACING_METERS=950*ENCOUNTER_DISTANCE_MULTIPLIER;
export const TRUST_GAIN_MULTIPLIER=0.5;
export const ENCOUNTER_PATIENCE_SECONDS=90;

/** Signed grade: -3.0 means a 3% downhill. Block that grade and anything steeper. */
export const MIN_SAFE_ENCOUNTER_GRADE_PERCENT=-3;
export function isEncounterGradeSafe(gradePercent:number):boolean{
 return Number.isFinite(gradePercent)&&gradePercent>MIN_SAFE_ENCOUNTER_GRADE_PERCENT;
}
export function nextEncounterDistance(progressMeters:number,rng:()=>number=Math.random):number{
 return progressMeters+MIN_ENCOUNTER_SPACING_METERS+
  Math.min(1,Math.max(0,rng()))*RANDOM_ENCOUNTER_SPACING_METERS;
}
export function adjustTrustGain(normalGain:number):number{
 return Math.max(0,normalGain)*TRUST_GAIN_MULTIPLIER;
}

/** Adaptive encounter pacing: short routes feel lively while endurance routes
 * have increasingly spacious stretches. Expected starts (at steady progress)
 * are approximately 4 / 10 / 18 for 5 / 20 / 40 miles.
 * Endless uses an ongoing 20-mile pacing window.
 */
export function nextAdaptiveEncounterDistance(progressMeters:number,totalMeters:number,endless=false,rng:()=>number=Math.random):number{
 const effectiveMeters=endless?20*1609.344:Math.max(1609.344,totalMeters);
 const miles=effectiveMeters/1609.344;
 const target=Math.max(2,Math.round(2+0.4*miles));
 const spacing=effectiveMeters/target;
 const jitter=0.8+Math.min(1,Math.max(0,rng()))*0.4;
 return progressMeters+spacing*jitter;
}
