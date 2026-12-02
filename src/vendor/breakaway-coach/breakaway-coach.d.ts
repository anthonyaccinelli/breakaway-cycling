/** Typed host contract for the versioned Breakaway Coach 5 bundle.
 *  Keep aligned with breakaway-coach/src/ui/session.ts and src/index.ts.
 */
export type CoachMode = 'classic'|'cyclequest'|'pedalkin';
export type CoachRideMode = 'classic'|'survival'|'cyclequest'|'pedalkin'|null;
export interface CoachBridge {
  launchMode:(mode:CoachMode)=>void;
  makeRoute:(durationSeconds:number,structured:boolean)=>void;
  setMode:(mode:'target'|'sim')=>void;
  setTarget:(watts:number)=>void;
  isRiding:()=>boolean;
  getPlatformRides:()=>Promise<Array<{
    start:number;elapsed:number;avgPower:number|null;mode:CoachRideMode;name:string;
  }>>;
  /** Optional: start a Coach workout inside a game mode with its targets. */
  startWorkout?:(w:{name:string;minutes:number;ftp:number;mode:CoachMode;steps:{sec:number;start:number;end?:number}[]})=>void;
  /** Optional: Strava connection endpoint served by Ride Breakaway (api/strava.js). */
  stravaEndpoint?:string;
  /** Optional: live trainer power for the Coach ride panel. */
  getLivePower?:()=>number|null;
}
export interface CoachSnapshot {
  name:string;
  mode:'classic';
  control:'structured'|'guided';
  remaining:string;
  target:number;
  done:boolean;
}
export interface CoachRuntime {
  tick(dt:number,watts:number,cadence:number,hasTelemetry:boolean):void;
  finish():HTMLElement|null;
  endCoaching():void;
  snapshot():CoachSnapshot|null;
  readonly mode:'classic'|null;
  readonly active:boolean;
  open():void;
  close():void;
}
export declare function mountCoach(bridge:CoachBridge,opts?:{openOnMount?:boolean}):CoachRuntime;
