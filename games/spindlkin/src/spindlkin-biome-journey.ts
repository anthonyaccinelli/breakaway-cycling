/** The places a ride passes through, and where each begins. Generated rides get theirs from the
 * world map (spindlkin-world.ts). */
export const METERS_PER_MILE=1609.344;
export const BIOMES=['forest','coast','desert','mountain'] as const;
export type BiomeId=typeof BIOMES[number];
export type BiomeMode='single'|'journey'|'epic';
export type BiomeStop={startMeters:number;biome:BiomeId};
export type BiomeTimeline={version:1;mode:BiomeMode;startBiome:BiomeId;stops:BiomeStop[];
 /** Height of the sea in metres on a route that crosses the world map; others use their lowest point. */
 seaLevel?:number};
export const BIOME_LABEL:Record<BiomeId,string>={
 forest:'PINE FOREST',coast:'COAST',desert:'HIGH DESERT',mountain:'MOUNTAINS'
};
export const BIOME_COLOR:Record<BiomeId,string>={
 forest:'#667b40',coast:'#6a9aa8',desert:'#b5915d',mountain:'#a9aba5'
};
export function isBiomeId(input:unknown):input is BiomeId{
 return typeof input==='string'&&(BIOMES as readonly string[]).includes(input);
}
export function normalizedBiome(value:unknown):BiomeId{return isBiomeId(value)?value:'forest';}
export function normalizedMode(value:unknown):BiomeMode{return value==='journey'||value==='epic'?value:'single';}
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
