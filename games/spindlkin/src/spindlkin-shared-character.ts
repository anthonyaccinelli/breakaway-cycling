// Shared Spokebound character (patch spec). Spindlkin is the rest-day game: every finished
// ride pays XP (training stress x 10) and coins (a flat 0.5 a second ridden) into the one
// character that Classic, Pedalborn and The Chainrings also use. Spindlkin ignores gear. Rides only
// ever raise the auto-detected FTP; nothing here lowers it. Spindlkin's own saves are untouched.
import './ride-character.js';
import './ride-loot-items.js';
import './ride-loot.js';

type Point={t:number;power?:number};
type Award={xp:number;coins?:number;rideXp:number;tss:number;levelsGained:number;ftpUp:number;ftp:number|null};
type RideCharacterApi={
  summary():{label:string;ftp:number|null};
  awardRide(o:{game:string;samples?:number[]|null;ftpSamples?:number[];tss?:number;seconds?:number;elapsed?:number;meters?:number;ascent?:number}):Award;
};

/** The recorder saves a point a little less than once a second (about every 1.1 s), so some
 * seconds have none. A gap this short keeps the last watts; a longer one is a stop (0 W). */
const HOLD_SECONDS=3;
/** One watt value per second since the first trackpoint. */
export function rideWattsPerSecond(points:Point[]):number[]{
  if(!points.length)return [];
  const t0=points[0].t,out:number[]=[];
  let last=-1;
  for(const p of points){
    const i=Math.max(0,Math.floor((p.t-t0)/1000));
    if(i>24*3600)break; // a clock that jumped, not a ride
    // Counting the skipped seconds as 0 W cost riders about 10% of their XP, coins and watts (Dec 27).
    const fill=last>=0&&i-last<=HOLD_SECONDS?out[last]:0;
    while(out.length<=i)out.push(fill);
    out[i]=Math.max(0,Number(p.power)||0);
    if(i>last)last=i;
  }
  return out;
}

/** The same without the pauses, for pay. A break used to count as riding at 0 W, which made it worth more:
 * an hour with a three-hour stop paid twice the XP of the same hour ridden through. */
export function riddenWattsPerSecond(points:Point[]):number[]{
  let shift=0,last=NaN;
  return rideWattsPerSecond(points.map(p=>{
    if(p.t-last>(HOLD_SECONDS+1)*1000)shift+=p.t-last-1000;
    last=p.t;
    return {...p,t:p.t-shift};
  }));
}

const character=()=>(globalThis as unknown as {RideCharacter?:RideCharacterApi}).RideCharacter||null;

/** The one FTP shared by every Spokebound game (set in Coach, raised by rides), or null. */
export function sharedFtp():number|null{return character()?.summary().ftp??null;}

/** Pays the ride into the shared character. Returns null if the character script is missing. */
export function awardSpindlkinRide(points:Point[],trip?:{seconds:number;meters:number;climbingFeet:number}):(Award&{label:string})|null{
  const RC=character();
  if(!RC||!points.length)return null;
  const watts=riddenWattsPerSecond(points);
  // A ride with power is judged on its power, even before the rider has an FTP: the shared
  // character estimates one from the ride. Coins pay for the time ridden either way.
  const hasPower=points.some(p=>(Number(p.power)||0)>0);
  // Speed/cadence-only rides: count as easy endurance (IF 0.6 = 36 TSS an hour).
  // Time Played: the archived ride's time, distance and climbing (feet to metres).
  const t=trip?{elapsed:Math.max(0,trip.seconds||0),meters:Math.max(0,trip.meters||0),ascent:Math.max(0,(trip.climbingFeet||0)*0.3048)}:{};
  const res=hasPower?RC.awardRide({game:'spindlkin',samples:watts,ftpSamples:rideWattsPerSecond(points),...t}):RC.awardRide({game:'spindlkin',tss:watts.length/3600*36,seconds:watts.length,...t});
  return {...res,label:RC.summary().label};
}

// Every finished ride goes to Coach (Spokebound's ride history) through the shared outbox;
// Spokebound adds it to the ride history.
import './ride-outbox.js';
type Outbox={add(ride:Record<string,unknown>):Promise<void>};
export type CoachRide={id:string;start:string;end:string;name:string;mode:'spindlkin';meters:number;elapsed:number;kcal:number;gain:number;avgPower:number|null;tcx:string};

/** The ride record Coach stores, from Spindlkin's validated TCX and trackpoints. */
export function coachRide(o:{tcx:string;points:Point[];seconds:number;meters:number;climbingFeet:number}):CoachRide|null{
  if(!o.tcx||o.points.length<2)return null;
  const watts=riddenWattsPerSecond(o.points),powered=o.points.some(p=>(Number(p.power)||0)>0);
  const start=new Date(o.points[0].t).toISOString(),end=new Date(o.points[o.points.length-1].t).toISOString();
  const kj=watts.reduce((a,w)=>a+w,0)/1000;
  return {id:'spindlkin:'+start,start,end,name:'Spindlkin ride',mode:'spindlkin',meters:Math.max(0,o.meters||0),elapsed:Math.max(0,Math.round(o.seconds||0)),
    kcal:Math.round(kj),gain:Math.max(0,o.climbingFeet||0),avgPower:powered&&watts.length?watts.reduce((a,w)=>a+w,0)/watts.length:null,tcx:o.tcx};
}
/** Hands the ride to Coach. Resolves true once it is waiting in the outbox. */
export async function sendSpindlkinRideToCoach(o:{tcx:string;points:Point[];seconds:number;meters:number;climbingFeet:number}):Promise<boolean>{
  const box=(globalThis as unknown as {RideOutbox?:Outbox}).RideOutbox,ride=coachRide(o);
  if(!box||!ride)return false;
  await box.add(ride);return true;
}
