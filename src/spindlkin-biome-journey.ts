/** Seeded, route-aware biome geography for GENERATED routes only.
 * Does not alter elevation samples, grade, FTMS, recording or GPX imports.
 * Artwork/encounters outside Pine Forest remain a later content milestone.
 */
export const METERS_PER_MILE=1609.344;
export const BIOMES=['forest','coast','desert','mountain'] as const;
export type BiomeId=typeof BIOMES[number];
export type BiomeMode='single'|'journey';
export type BiomeStop={startMeters:number;biome:BiomeId};
export type BiomeTimeline={version:1;mode:BiomeMode;startBiome:BiomeId;stops:BiomeStop[]};
export const BIOME_LABEL:Record<BiomeId,string>={
 forest:'PINE FOREST',coast:'COAST',desert:'HIGH DESERT',mountain:'MOUNTAINS'
};
export const BIOME_COLOR:Record<BiomeId,string>={
 forest:'#6eac77',coast:'#6ba5d1',desert:'#d6a35e',mountain:'#7e92ba'
};
const neighbors:Record<BiomeId,readonly BiomeId[]>={
 forest:['coast','mountain','desert'],coast:['forest'],desert:['forest','mountain'],mountain:['forest','desert']
};
export function isBiomeId(input:unknown):input is BiomeId{
 return typeof input==='string'&&(BIOMES as readonly string[]).includes(input);
}
export function normalizedBiome(value:unknown):BiomeId{return isBiomeId(value)?value:'forest';}
export function normalizedMode(value:unknown):BiomeMode{return value==='journey'?'journey':'single';}
function seededRandom(seed:number){
 let s=(seed^0x5f13a4cb)>>>0;
 return ()=>{
  s^=s<<13;s^=s>>>17;s^=s<<5;
  return (s>>>0)/4294967296;
 };
}
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
function riseAround(samples:readonly number[],meters:number,totalMeters:number){
 if(samples.length<2)return 0;
 const at=(m:number)=>{
  const p=clamp(m/totalMeters,0,1)*(samples.length-1),i=Math.min(samples.length-2,Math.floor(p));
  return samples[i]+(samples[i+1]-samples[i])*(p-i);
 };
 return at(Math.min(totalMeters,meters+METERS_PER_MILE))-at(Math.max(0,meters-METERS_PER_MILE));
}
function changesForLength(miles:number,rng:()=>number){
 if(miles<5)return 0;
 if(miles<15)return 1;
 if(miles<30)return 1+Math.floor(rng()*2);
 if(miles<60)return 2+Math.floor(rng()*3);
 return 3+Math.floor(rng()*4);
}
export function generateBiomeTimeline(
 samples:readonly number[],totalMeters:number,seed:number,mode:BiomeMode,startBiome:BiomeId='forest'
):BiomeTimeline{
 const initial=normalizedBiome(startBiome);
 const result:BiomeTimeline={version:1,mode:normalizedMode(mode),startBiome:initial,stops:[{startMeters:0,biome:initial}]};
 if(mode!=='journey'||!Number.isFinite(totalMeters)||totalMeters<=0||samples.length<2)return result;
 const miles=totalMeters/METERS_PER_MILE,rng=seededRandom(seed);
 const count=changesForLength(miles,rng);
 if(count===0)return result;
 let current=initial;
 const minGap=Math.min(4.5,miles/(count+1)*.58)*METERS_PER_MILE;
 for(let i=0;i<count;i++){
  const expected=(i+1)/(count+1)*totalMeters;
  // Modest deterministic variation, with gaps to prevent abrupt backtracking.
  const raw=expected+(rng()-.5)*Math.min(minGap*.9,totalMeters/(count+1)*.38);
  const earliest=result.stops.at(-1)!.startMeters+minGap;
  const latest=totalMeters-(count-i)*minGap;
  const at=clamp(raw,earliest,latest);
  const options=neighbors[current];
  const rise=riseAround(samples,at,totalMeters);
  const weights=options.map(b=>{
   if(b==='mountain')return rise>70?5:rise>10?2.5:.55;
   if(b==='coast')return rise< -50?4:rise<0?2.2:.65;
   if(b==='desert')return Math.abs(rise)<110?2.5:1;
   return rise<0?3.3:2.3;
  });
  const sum=weights.reduce((a,b)=>a+b,0);
  let roll=rng()*sum,next:BiomeId=options[options.length-1];
  for(let j=0;j<options.length;j++){roll-=weights[j];if(roll<=0){next=options[j];break;}}
  result.stops.push({startMeters:Math.round(at),biome:next});
  current=next;
 }
 return result;
}
export function biomeAtDistance(timeline:BiomeTimeline|undefined,distanceMeters:number):BiomeId{
 if(!timeline?.stops?.length||!Number.isFinite(distanceMeters))return 'forest';
 let active=normalizedBiome(timeline.stops[0].biome);
 for(const stop of timeline.stops){
  if(stop.startMeters>distanceMeters)break;
  active=normalizedBiome(stop.biome);
 }
 return active;
}
export function describeJourney(timeline:BiomeTimeline|undefined):string{
 if(!timeline)return 'PINE FOREST';
 return timeline.stops.map(x=>BIOME_LABEL[x.biome]).join(' → ');
}
