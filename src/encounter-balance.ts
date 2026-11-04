/** Preview-only Experiment C: the main branch retains its original pacing.
 * Distance multiplier 5/3 yields ~40% fewer triggers per exploration mile.
 */
export const ENCOUNTER_DISTANCE_MULTIPLIER=5/3;
export const FIRST_ENCOUNTER_METERS=350*ENCOUNTER_DISTANCE_MULTIPLIER;
export const MIN_ENCOUNTER_SPACING_METERS=650*ENCOUNTER_DISTANCE_MULTIPLIER;
export const RANDOM_ENCOUNTER_SPACING_METERS=950*ENCOUNTER_DISTANCE_MULTIPLIER;
export const TRUST_GAIN_MULTIPLIER=0.5;
export const ENCOUNTER_PATIENCE_SECONDS=90;
export function nextEncounterDistance(progressMeters:number,rng:()=>number=Math.random):number{
 return progressMeters+MIN_ENCOUNTER_SPACING_METERS+
  Math.min(1,Math.max(0,rng()))*RANDOM_ENCOUNTER_SPACING_METERS;
}
export function adjustTrustGain(normalGain:number):number{
 return Math.max(0,normalGain)*TRUST_GAIN_MULTIPLIER;
}
