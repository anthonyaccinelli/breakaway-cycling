/**
 * Everyday climb finder for the ride screen and overlays: "1.3 mi to the top",
 * "Next climb in 2.4 mi". Separate from the categorized-climb detector in main.ts
 * (CAT 4 and up), which drives climb awards and the "Next climb" zoom: this one
 * also catches the short, punchy hills that never earn a category.
 */
export type RiderClimb={start:number;end:number;gain:number;grade:number};
export type ClimbStatus={onClimb:boolean;text:string;short:string;detail:string};

const METERS_PER_MILE=1609.344,FEET_PER_METER=3.28084;
const STEP=50;            // sample spacing, meters
const MIN_GAIN=15;        // about 50 ft
const MIN_LENGTH=250;     // meters
const MIN_GRADE=3;        // percent, averaged over the climb
const FLAT=1.5;           // percent; flatter lead-ins are trimmed off the start

/**
 * Find climbs in an elevation profile. `elevationAt(d)` gives meters at distance d
 * (meters); `end` is how far the profile is known.
 */
export function findClimbs(elevationAt:(d:number)=>number,end:number):RiderClimb[]{
 if(!(end>MIN_LENGTH))return [];
 const d:number[]=[],raw:number[]=[];
 for(let x=0;x<end;x+=STEP){d.push(x);raw.push(elevationAt(x));}
 d.push(end);raw.push(elevationAt(end));
 // Light smoothing so noisy GPX data does not split one hill into several.
 const e=raw.map((_,i)=>{let s=0,n=0;for(let j=Math.max(0,i-2);j<=Math.min(raw.length-1,i+2);j++){s+=raw[j];n++;}return s/n;});
 const out:RiderClimb[]=[];
 let low=0,peak=0;
 const commit=()=>{
  // Smoothing finds the hill; the real low and high points nearby mark its foot and top.
  let a=low,b=peak;
  for(let j=Math.max(0,low-2);j<=Math.min(raw.length-1,low+2);j++)if(raw[j]<raw[a])a=j;
  for(let j=Math.max(0,peak-2);j<=Math.min(raw.length-1,peak+2);j++)if(raw[j]>raw[b])b=j;
  // Trim a flat run-in so the climb starts where the road actually tips up.
  while(a<b-1){const ahead=Math.min(b,a+4);if(100*(raw[ahead]-raw[a])/(d[ahead]-d[a])>=FLAT)break;a++;}
  if(b<=a)return;
  const length=d[b]-d[a],gain=raw[b]-raw[a];
  if(length>=MIN_LENGTH&&gain>=MIN_GAIN&&100*gain/length>=MIN_GRADE)out.push({start:d[a],end:d[b],gain,grade:100*gain/length});
 };
 for(let i=1;i<e.length;i++){
  if(e[i]>e[peak]){peak=i;continue;}
  const sinceLow=e[peak]-e[low],drop=e[peak]-e[i];
  // A climb ends once the road gives back a real share of it, or stays down for a while.
  const ended=drop>Math.max(3,sinceLow*.25)||(peak>low&&d[i]-d[peak]>400);
  if(ended||peak===low){
   if(peak>low)commit();
   low=i;peak=i;
  }
  if(e[i]<e[low]){low=i;peak=i;}
 }
 if(peak>low)commit();
 return out;
}

const miles=(m:number)=>(m/METERS_PER_MILE).toFixed(1);

/** What to tell the rider at distance `at` (meters). `moreRouteComing`: the route is still being generated ahead. */
export function climbStatus(climbs:RiderClimb[],at:number,moreRouteComing=false):ClimbStatus{
 const on=climbs.find(c=>at>=c.start&&at<c.end);
 if(on){
  const left=on.end-at,feet=Math.round(Math.max(0,on.gain*(left/(on.end-on.start)))*FEET_PER_METER);
  if(left<0.1*METERS_PER_MILE)return {onClimb:true,text:'Almost at the top',short:'Almost there',detail:feet+' ft to go'};
  return {onClimb:true,text:miles(left)+' mi to the top',short:miles(left)+' mi to top',detail:on.grade.toFixed(1)+'% avg · '+feet.toLocaleString()+' ft to go'};
 }
 const next=climbs.find(c=>c.start>at);
 if(next){
  const len=next.end-next.start;
  return {onClimb:false,text:'Next climb in '+miles(next.start-at)+' mi',short:'Climb in '+miles(next.start-at)+' mi',
   detail:miles(len)+' mi at '+next.grade.toFixed(1)+'%'};
 }
 if(moreRouteComing)return {onClimb:false,text:'No climbs ahead yet',short:'No climbs yet',detail:''};
 return climbs.some(c=>c.end<=at)
  ?{onClimb:false,text:'No more climbs',short:'No more climbs',detail:''}
  :{onClimb:false,text:'No climbs ahead',short:'No climbs ahead',detail:''};
}
