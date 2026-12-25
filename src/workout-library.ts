import type {Block,SteadyBlock,RepeatBlock,Workout} from './workouts';

/**
 * Classic's workout library. Every workout here is original to Spokebound: the
 * structures are the standard building blocks of indoor training (sweet spot,
 * threshold, VO2 max, over-unders and so on), the names and write-ups are ours.
 * Power is % of FTP so every workout scales to the rider.
 */
const s=(name:string,minutes:number,pct:number):SteadyBlock=>({kind:'steady',name,minutes,pct});
const r=(name:string,count:number,minutes:number,pct:number,restMinutes:number,restPct:number):RepeatBlock=>
 ({kind:'repeat',name,count,minutes,pct,restMinutes,restPct});
const warm=(minutes=10,pct=56)=>s('Warm up',minutes,pct);
const cool=(minutes=6,pct=46)=>s('Cool down',minutes,pct);
/** Sets of alternating steady efforts, e.g. over-unders, with recovery between sets. */
function sets(count:number,pattern:[string,number,number][],reps:number,restMinutes:number,restPct=50):Block[]{
 const out:Block[]=[];
 for(let set=0;set<count;set++){
  for(let rep=0;rep<reps;rep++)for(const [name,minutes,pct] of pattern)out.push(s(name,minutes,pct));
  if(set<count-1)out.push(s('Recovery',restMinutes,restPct));
 }
 return out;
}
const w=(id:string,name:string,category:string,description:string,blocks:Block[]):Workout=>({id:'lib-'+id,name,category,description,blocks});

export const LIBRARY_CATEGORIES=['Recovery','Endurance','Tempo','Sweet Spot','Threshold','VO2 Max','Anaerobic & Sprints','Climbing','Race & Gravel Prep'] as const;

export const LIBRARY:readonly Workout[]=[
 // Recovery
 w('coffee-spin','Coffee Spin','Recovery','The easiest ride you’ll do all week. Gentle pedaling the day after a hard session moves blood through tired legs, so you recover faster than you would on the couch.',
  [s('Ease in',5,45),s('Easy spin',20,50),s('Cool down',5,42)]),
 w('spin-ups','Easy Spin-Ups','Recovery','Recovery with a little leg speed: a few short, light spin-ups keep your pedal stroke smooth without adding fatigue. Cadence high, effort low.',
  [warm(10,50),r('Spin-up',6,.5,62,2.5,48),cool(6,45)]),
 // Endurance
 w('steady-hour','Steady Hour','Endurance','One long, conversational effort. Endurance riding builds the aerobic base everything else sits on: more capillaries, better fat burning, and legs that last.',
  [warm(8,55),s('Endurance',46,68),cool(6,50)]),
 w('long-haul','Long Haul 90','Endurance','Ninety minutes of steady Zone 2. Long, easy time in the saddle is how you build the engine for long rides and multi-day events.',
  [warm(10,55),s('Endurance',72,67),cool(8,50)]),
 w('two-hour-base','Two-Hour Base','Endurance','A big aerobic day broken into two halves with a high-cadence stretch in the middle. Practice eating and drinking on the bike while you ride this one.',
  [warm(10,55),s('Endurance',50,68),s('High cadence',5,62),s('Endurance',45,70),cool(10,50)]),
 w('cadence-ladder','Cadence Ladder','Endurance','Endurance power with six high-cadence stretches. Spinning faster at the same power teaches a smoother, more efficient pedal stroke that saves your legs late in a ride.',
  [warm(10,55),r('High cadence',6,2,66,4,64),cool(8,50)]),
 w('endurance-surges','Endurance with Surges','Endurance','Steady endurance with a short surge every eight minutes, like jumping onto a wheel in a group ride. You practice changing pace without blowing up.',
  [warm(10,55),r('Surge',6,.5,120,7.5,68),cool(8,50)]),
 // Tempo
 w('tempo-2x20','Tempo 2×20','Tempo','Two 20-minute blocks at a strong, steady pace. Tempo trains you to hold power for hours: it’s the gear you live in on long climbs and fast group rides.',
  [warm(10,55),r('Tempo',2,20,83,5,55),cool(5,45)]),
 w('tempo-triple','Tempo Triple','Tempo','Three 15-minute tempo efforts with short recoveries. Steady, controlled, and harder than it looks by the third one.',
  [warm(10,55),r('Tempo',3,15,85,5,55),cool(5,45)]),
 w('long-tempo','Long Tempo','Tempo','Forty-five unbroken minutes of tempo. Mental as much as physical: settle in, stay smooth, and don’t let the power drift.',
  [warm(10,55),s('Tempo',45,80),cool(5,45)]),
 w('tempo-progression','Tempo Progression','Tempo','Three steps that climb from low tempo to the edge of sweet spot. Each step should feel only a little harder than the last.',
  [warm(10,55),s('Tempo low',15,78),s('Tempo mid',15,83),s('Tempo high',15,87),cool(5,45)]),
 // Sweet spot
 w('ss-3x12','Sweet Spot 3×12','Sweet Spot','Three 12-minute blocks just under threshold. Sweet spot builds the power you can hold for an hour with far less fatigue than all-out threshold work.',
  [warm(10,58),r('Sweet spot',3,12,90,4,52),cool(5,45)]),
 w('ss-2x20','Sweet Spot 2×20','Sweet Spot','The classic: two 20-minute sweet spot efforts. Long enough to really move your FTP, short enough to recover from by tomorrow.',
  [warm(10,58),r('Sweet spot',2,20,90,5,52),cool(5,45)]),
 w('ss-4x10','Sweet Spot 4×10','Sweet Spot','Four 10-minute efforts at the high end of sweet spot. A step up in total work from three intervals, with recoveries to keep the quality high.',
  [warm(10,58),r('Sweet spot',4,10,92,4,52),cool(5,45)]),
 w('ss-over-unders','Sweet Spot Over-Unders','Sweet Spot','Under, then a minute over threshold, on repeat. The overs flood your legs with lactate; the unders teach your body to clear it while still riding hard.',
  [warm(10,58),...sets(3,[['Under',2,88],['Over',1,103]],3,5,52),cool(6,45)]),
 w('ss-45','Sweet Spot Endurance','Sweet Spot','One long, unbroken sweet spot effort. Big aerobic stimulus and great practice at staying focused for the length of a long climb.',
  [warm(10,58),s('Sweet spot',45,88),cool(5,45)]),
 w('lunch-ss','Lunch Break Sweet Spot','Sweet Spot','Real training in 45 minutes: three short sweet spot efforts with a quick warm-up. For days when time is tight.',
  [warm(8,58),r('Sweet spot',3,9,91,3,52),cool(4,45)]),
 // Threshold
 w('th-3x10','Threshold 3×10','Threshold','Three 10-minute efforts right at FTP. Threshold work raises the ceiling on what you can sustain before your legs start to burn out.',
  [warm(12,58),r('Threshold',3,10,98,5,50),cool(6,45)]),
 w('th-2x20','Threshold 2×20','Threshold','Two 20-minute efforts at FTP. A serious session: pace the first five minutes carefully and the rest will follow.',
  [warm(12,58),r('Threshold',2,20,96,8,50),cool(6,45)]),
 w('th-over-unders','Classic Over-Unders','Threshold','Two minutes just below FTP, one minute above, four times through, three sets. Teaches you to recover while still riding hard, which is exactly what attacks and surges demand.',
  [warm(12,58),...sets(3,[['Under',2,95],['Over',1,108]],4,5,50),cool(6,45)]),
 w('th-sixes','Threshold Sixes','Threshold','Five 6-minute efforts a touch above FTP. Shorter than classic threshold intervals, so you can push a little harder each time.',
  [warm(12,58),r('Threshold',5,6,102,3,50),cool(6,45)]),
 w('th-ladder','Ladder to Threshold','Threshold','Two ladders that climb from sweet spot to just over FTP in five-minute steps. A gradual way to spend real time at threshold.',
  [warm(10,58),s('Step 1',5,88),s('Step 2',5,93),s('Step 3',5,98),s('Step 4',5,103),s('Recovery',6,50),
   s('Step 1',5,88),s('Step 2',5,93),s('Step 3',5,98),s('Step 4',5,103),cool(6,45)]),
 // VO2 max
 w('vo2-5x3','VO2 5×3','VO2 Max','Five 3-minute efforts well above FTP. VO2 max work stretches the top of your aerobic engine. It should feel hard by the second minute: that’s the point.',
  [warm(12,58),r('VO2',5,3,115,3,50),cool(8,45)]),
 w('vo2-4x4','Four by Four','VO2 Max','Four 4-minute efforts with equal recovery. Long enough to max out your breathing, with full recoveries so every rep is high quality.',
  [warm(12,58),r('VO2',4,4,112,4,50),cool(8,45)]),
 w('vo2-30-30','Thirty-Thirties','VO2 Max','Thirty seconds hard, thirty easy, in two sets. Short bursts let you pile up lots of time near your VO2 max without one long, crushing effort.',
  [warm(12,58),r('On',8,.5,130,.5,50),s('Recovery',5,50),r('On',8,.5,130,.5,50),cool(8,45)]),
 w('vo2-40-20','Forty-Twenties','VO2 Max','Forty seconds on, twenty off. The short rests barely let you recover, so your breathing stays pinned: one of the most effective VO2 sessions there is.',
  [warm(12,58),r('On',8,2/3,125,1/3,50),s('Recovery',5,50),r('On',8,2/3,125,1/3,50),cool(8,45)]),
 w('vo2-pyramid','VO2 Pyramid','VO2 Max','One, two, three, two, one minute hard with equal rest. The middle rep is the crux; the way down feels easier than it should.',
  [warm(12,58),s('VO2 1 min',1,122),s('Recovery',1,50),s('VO2 2 min',2,120),s('Recovery',2,50),s('VO2 3 min',3,118),s('Recovery',3,50),
   s('VO2 2 min',2,120),s('Recovery',2,50),s('VO2 1 min',1,122),cool(10,45)]),
 w('vo2-6x2','Two-Minute Repeats','VO2 Max','Six 2-minute efforts at 120%. Hard enough to hurt, short enough to keep the power high from the first rep to the last.',
  [warm(12,58),r('VO2',6,2,120,2,50),cool(8,45)]),
 // Anaerobic and sprints
 w('one-minute-fire','One-Minute Fire','Anaerobic & Sprints','Eight one-minute efforts far above FTP. Anaerobic capacity is the punch for short hills, attacks and closing gaps.',
  [warm(12,58),r('Anaerobic',8,1,135,3,48),cool(8,45)]),
 w('sprint-starts','Sprint Starts','Anaerobic & Sprints','Eight 15-second sprints with long recoveries. Pure top-end power: go all out, seated or standing, and spin it up fast.',
  [warm(15,58),r('Sprint',8,.25,180,4.75,50),cool(8,45)]),
 w('short-rest-blitz','Short-Rest Blitz','Anaerobic & Sprints','Twenty seconds very hard, fifteen seconds easy, eight times through, twice. Short and brutal: the burn builds with every rep.',
  [warm(12,58),r('Blitz',8,1/3,160,.25,40),s('Recovery',6,50),r('Blitz',8,1/3,160,.25,40),cool(8,45)]),
 w('attack-and-hold','Attack and Hold','Anaerobic & Sprints','Thirty seconds of attack, then hold just under threshold. Like breaking away and staying away: the hold is where it gets hard.',
  [warm(12,58),...sets(5,[['Attack',.5,150],['Hold',3.5,95]],1,4,50),cool(6,45)]),
 // Climbing
 w('big-climb','Big Climb','Climbing','One 30-minute climb at the top of tempo. The steady, grinding effort of a long mountain road: smooth pedaling and patience.',
  [warm(10,58),s('Climb',30,85),cool(8,45)]),
 w('switchbacks','Switchbacks','Climbing','Three climbs with a hard minute in the middle of each, like a steep switchback. You practice surging and settling back into your climbing rhythm.',
  [warm(10,58),...sets(3,[['Climb',7,88],['Switchback',1,112],['Climb',7,88]],1,6,52),cool(6,45)]),
 w('mountain-day','Mountain Day','Climbing','Three 20-minute climbs with easy descents between. Built for days with several long climbs back to back, where staying even is everything.',
  [warm(10,56),s('Climb 1',20,84),s('Descent',10,58),s('Climb 2',20,85),s('Descent',10,58),s('Climb 3',20,86),cool(10,48)]),
 w('seated-standing','Seated and Standing','Climbing','Four minutes seated, one minute standing, four times through, twice. Standing steals a bit of extra power on steep pitches; this teaches you when to use it.',
  [warm(10,58),...sets(2,[['Seated',4,88],['Standing',1,102]],4,6,52),cool(6,45)]),
 // Race and gravel prep
 w('late-ride-power','Late-Ride Power','Race & Gravel Prep','Seventy-five minutes of endurance, then threshold efforts on tired legs. Durability is what wins long gravel races and stage races: power when it counts, not just when you’re fresh.',
  [warm(10,55),s('Endurance',65,68),r('Threshold',3,8,100,4,55),cool(8,50)]),
 w('openers','Race Openers','Race & Gravel Prep','Short and sharp, for the day before an event. A few efforts wake your legs up without tiring them.',
  [warm(15,55),r('Opener',3,1,110,2,50),r('Sprint',3,.25,150,1.75,50),cool(5,45)]),
 w('gravel-rollers','Gravel Rollers','Race & Gravel Prep','Twelve short, punchy rises over endurance pace, like rolling gravel roads. Hit each roller hard, then recover while still riding steady.',
  [warm(10,55),r('Roller',12,1.5,108,3.5,72),cool(8,50)]),
 w('group-ride','Punchy Group Ride','Race & Gravel Prep','Ten hard 20-second accelerations out of a fast cruise. Simulates the constant surges of a fast group ride or race.',
  [warm(12,58),r('Surge',10,1/3,140,5/3,75),cool(8,45)]),
 w('back-to-back','Back-to-Back Day','Race & Gravel Prep','Endurance, then threshold work, for the second day of a hard weekend. Riding well on day two is a skill: this builds it.',
  [warm(10,55),s('Endurance',40,75),r('Threshold',3,6,95,3,55),cool(8,50)])
];

/** Normalized-power estimate of a workout as a share of FTP (intensity factor). */
export function intensity(segments:readonly {minutes:number;low:number;high:number;free?:boolean}[]):number{
 let total=0,fourth=0;
 for(const s of segments){const p=s.free?.5:(s.low+s.high)/2,t=s.minutes*60;total+=t;fourth+=t*p**4;}
 return total?(fourth/total)**.25:0;
}
/** Training Stress Score: one hour at FTP is 100. */
export const stress=(segments:readonly {minutes:number;low:number;high:number;free?:boolean}[])=>
 Math.round(segments.reduce((sum,s)=>sum+s.minutes,0)/60*intensity(segments)**2*100);
