/** Release boundary for the future Corrupted/Purified expansion.
 *
 * Spindlkin's base release is 40 collectible creatures per biome across
 * Coast, Forest, Mountain and Desert (160 total). The Corruption/Purification
 * modules and existing player saves remain intact, but no public gameplay,
 * preview URL, UI or reward may enable them while this flag is false.
 *
 * Deliberately NOT read from localStorage, URL params or environment values.
 * Reactivation requires a reviewed code change and separate expansion release.
 */
export const CORRUPTION_EXPANSION_ENABLED=false;

/** Inert replacement for the retired live controller.
 *
 * Crucially this never instantiates RealRideCorruption: its constructor
 * reads/mutates legacy persistence (pending encounters and recovery state).
 * We must leave that data untouched while the expansion is dormant.
 * Keep the public shape of the runtime controller for a reversible cutover.
 */
export class DormantCorruption {
 readonly pendingId:string|null=null;
 readonly battle:null=null;
 readonly ambushVisible=false;
 readonly gradeBlocked=false;
 readonly targetWatts:number|null=null;
 readonly phase='idle' as const;
 readonly resumed=false;
 tick():null{return null;}
 accept():false{return false;}
 decline():false{return false;}
 finalize():void{}
 startRide():void{}
 checkpoint():void{}
}
