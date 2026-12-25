/** Small standalone route engine. No Breakaway, Cycle Quest or Coach dependencies. */
import type {BiomeTimeline} from './spindlkin-biome-journey';
export type Profile={totalMeters:number;samples:number[];terrain:string;seed:number;gainMeters:number;steepestPercent:number;biomeTimeline?:BiomeTimeline};
export const metersForMiles=(miles:number)=>miles*1609.344;
const terrainStrength:Record<string,number>={flat:.35,rolling:1.1,mountain:3.0,punchy:2.2};
function rng(seed:number){
 // Avalanche nearby seed values before stepping the generator. Without this,
 // consecutive seeds start in almost identical states and yield similar hills.
 let state=seed>>>0;
 state=Math.imul(state^(state>>>16),0x7feb352d);
 state=Math.imul(state^(state>>>15),0x846ca68b);
 state=(state^(state>>>16))>>>0;
 return ()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296;};
}
/** Build a deterministic landscape from variable-length terrain sections instead of
 * a small set of fixed-frequency sine waves. Adjacent seeds now have different
 * climb counts, climb locations, plateau lengths, and descent patterns.
 * Route profiles remain bounded by 12% and are reproducible when seed-locked.
 */
export function generateProfile(miles:number,terrain:string,seed:number,targetGain?:number):Profile{
 const totalMeters=metersForMiles(miles);
 const count=Math.min(8192,Math.max(256,Math.ceil(miles*32)));
 const rand=rng(seed);
 const strength=terrainStrength[terrain]??1.1;
 const segment=totalMeters/(count-1);
 const maxGrade=Math.min(.12,.014*strength*3.1);
 // Each section is a climb, descent, false-flat or gentle rolling grade.
 // Section widths vary: seed controls the order, extent and elevation balance.
 const archetype=Math.floor(rand()*5);
 const anchors:[number,number][]=[[0,0]];
 let distance=0,previous=0,section=0;
 const typicalMiles=terrain==='mountain'?2.0:terrain==='flat'?1.8:1.15;
 while(distance<totalMeters){
  const widthMiles=typicalMiles*(.35+rand()*2.35);
  distance=Math.min(totalMeters,distance+metersForMiles(widthMiles));
  const roll=rand();
  let magnitude=maxGrade*(.12+.88*rand());
  let direction=roll<.47?1:roll<.94?-1:0;
  // Profiles vary by family: mountain passes, staircase climbs, rollers,
  // ridge/valley, and mixed terrain, without any identical repeating wave.
  if(archetype===0&&section%5<3)direction=1;
  if(archetype===1&&section%6<4)direction=-1;
  if(archetype===2&&section%4===3)direction=0;
  if(archetype===3&&rand()<.6)direction=-Math.sign(previous)||1;
  if(archetype===4&&section%7===4)magnitude*=.2;
  const grade=direction*magnitude;
  anchors.push([distance,grade]);
  previous=grade;section++;
 }
 const samples:number[]=[120+rand()*180];
 let anchor=0;
 for(let i=1;i<count;i++){
  const midpoint=(i-.5)*segment;
  while(anchor+1<anchors.length-1&&midpoint>anchors[anchor+1][0])anchor++;
  const [aPos,aGrade]=anchors[anchor];
  const [bPos,bGrade]=anchors[anchor+1];
  const t=Math.max(0,Math.min(1,(midpoint-aPos)/Math.max(1,bPos-aPos)));
  const eased=t*t*(3-2*t);
  const grade=aGrade+(bGrade-aGrade)*eased;
  samples.push(samples[i-1]+grade*segment);
 }
 let gainMeters=0,steepestPercent=0;
 for(let i=1;i<samples.length;i++){
  const rise=samples[i]-samples[i-1];
  gainMeters+=Math.max(0,rise);
  steepestPercent=Math.max(steepestPercent,rise/segment*100);
 }
 if(targetGain!==undefined&&Number.isFinite(targetGain)&&gainMeters>0){
  const multiplier=Math.max(0,Math.min(12/Math.max(.01,steepestPercent),targetGain/gainMeters));
  const origin=samples[0];
  for(let i=1;i<samples.length;i++)samples[i]=origin+(samples[i]-origin)*multiplier;
 }
 // Shift the profile above sea level without altering gradients.
 const minimum=Math.min(...samples);
 if(minimum<15){const offset=15-minimum;for(let i=0;i<samples.length;i++)samples[i]+=offset;}
 gainMeters=0;steepestPercent=0;
 for(let i=1;i<samples.length;i++){
  const rise=samples[i]-samples[i-1];
  gainMeters+=Math.max(0,rise);
  steepestPercent=Math.max(steepestPercent,rise/segment*100);
 }
 return {totalMeters,samples,terrain,seed,gainMeters,steepestPercent};
}
export function parseGpxRoute(xml:string):Profile{
 const doc=new DOMParser().parseFromString(xml,'application/xml');
 if(doc.querySelector('parsererror'))throw Error('Invalid XML');
 const points=Array.from(doc.querySelectorAll('trkpt,rtept'));
 if(points.length<2)throw Error('GPX route needs at least two points');
 const coords=points.map(p=>({lat:Number(p.getAttribute('lat')),lon:Number(p.getAttribute('lon')),e:Number(p.querySelector('ele')?.textContent||0)}));
 if(coords.some(x=>!Number.isFinite(x.lat)||!Number.isFinite(x.lon)||Math.abs(x.lat)>90||Math.abs(x.lon)>180))throw Error('Invalid coordinates');
 let distance=0,gain=0;
 for(let i=1;i<coords.length;i++){
  const a=coords[i-1],b=coords[i],toRad=Math.PI/180;
  const dLat=(b.lat-a.lat)*toRad,dLon=(b.lon-a.lon)*toRad;
  const h=Math.sin(dLat/2)**2+Math.cos(a.lat*toRad)*Math.cos(b.lat*toRad)*Math.sin(dLon/2)**2;
  distance+=2*6371000*Math.atan2(Math.sqrt(h),Math.sqrt(Math.max(0,1-h)));
  gain+=Math.max(0,b.e-a.e);
 }
 if(distance<1)throw Error('Route contains no usable distance');
 const samples=coords.map(p=>p.e);
 let steepest=0;for(let i=1;i<samples.length;i++)steepest=Math.max(steepest,Math.max(0,samples[i]-samples[i-1])/Math.max(1,distance/(samples.length-1))*100);
 return {totalMeters:distance,samples,terrain:'GPX',seed:0,gainMeters:gain,steepestPercent:steepest};
}
