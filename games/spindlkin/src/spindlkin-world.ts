/** Generated rides cross the Spokebound world map (owner, Dec 31). The map, its heights and how a
 * ride's road is drawn are in ride-world.js, shared with Pedalborn; this lays a generated profile
 * on it. GPX and catalogue routes never come here: their elevation is their own. */
// @ts-ignore: plain JS shared with the other games
import {layOnLand,WORLD,worldPlan} from './ride-world.js';
import type {Profile} from './standalone-route';
import {biomeAtDistance,normalizedBiome,type BiomeId,type BiomeMode,type BiomeTimeline} from './spindlkin-biome-journey';

const METERS_PER_MILE=1609.344;
/** The land never turns an easy ride into a steep one. */
const STEEPEST:Record<string,number>={flat:5,rolling:9};
/** The epic climb needs this much road to reach the top. */
export const EPIC_MILES=15;
type Trip={mode:BiomeMode;start:BiomeId;endless:boolean};
function planFor(seed:number,totalMeters:number,trip:Trip){
 return worldPlan({seed,start:trip.start,mode:trip.mode==='single'?'stay':trip.mode,
  miles:trip.endless?Infinity:Math.round(totalMeters/METERS_PER_MILE*100)/100});
}
function timelineFor(seed:number,routeMeters:number,laidTo:number,trip:Trip):BiomeTimeline{
 const stops=(planFor(seed,routeMeters,trip).stops(laidTo) as {from:number;place:BiomeId}[])
  .map(stop=>({startMeters:stop.from,biome:stop.place}));
 return {version:1,mode:trip.mode,startBiome:trip.start,stops,seaLevel:WORLD.seaLevel};
}
function measured(profile:Profile,samples:number[]):Profile{
 const segment=profile.totalMeters/(samples.length-1);
 let gainMeters=0,steepestPercent=0;
 for(let i=1;i<samples.length;i++){
  const rise=samples[i]-samples[i-1];
  gainMeters+=Math.max(0,rise);steepestPercent=Math.max(steepestPercent,rise/segment*100);
 }
 return {...profile,samples,gainMeters,steepestPercent};
}
/** A generated profile laid on the land its trip crosses: same length and hills, the map's rise and fall. */
export function layProfile(raw:Profile,trip:Trip,gainMeters?:number):Profile{
 const start=normalizedBiome(trip.mode==='epic'?'coast':trip.start),where={...trip,start};
 const samples=layOnLand({hills:raw.samples,meters:raw.totalMeters,plan:planFor(raw.seed,raw.totalMeters,where),
  flat:raw.terrain==='flat',gain:trip.mode==='epic'||gainMeters===undefined?null:gainMeters,max:STEEPEST[raw.terrain]??12}) as number[];
 return {...measured(raw,samples),biomeTimeline:timelineFor(raw.seed,raw.totalMeters,raw.totalMeters,where)};
}
/** The stops past the road already laid. What the rider has been shown stays as it was. */
function nextStops(prior:BiomeTimeline,all:BiomeTimeline,oldEnd:number){
 const here=biomeAtDistance(all,oldEnd),ahead=all.stops.filter(stop=>stop.startMeters>oldEnd);
 return here===prior.stops[prior.stops.length-1].biome?ahead:[{startMeters:oldEnd,biome:here},...ahead];
}
/** More road for an endless ride: `extra` (its own seed's hills) laid where the ride has got to. */
export function extendEndless(profile:Profile,extra:Profile):Profile{
 const prior=profile.biomeTimeline,oldEnd=profile.totalMeters,total=oldEnd+extra.totalMeters;
 const trip:Trip={mode:prior?.mode||'single',start:normalizedBiome(prior?.startBiome),endless:true};
 const more=layOnLand({hills:extra.samples,meters:extra.totalMeters,plan:planFor(profile.seed,total,trip),from:oldEnd,
  flat:extra.terrain==='flat',max:STEEPEST[extra.terrain]??12}) as number[];
 const offset=profile.samples[profile.samples.length-1]-more[0];
 // Two different spacings never meet here: every endless stretch is 100 miles of the same spacing.
 return {...profile,totalMeters:total,samples:profile.samples.concat(more.slice(1).map(e=>Math.max(WORLD.seaLevel,e+offset))),
  biomeTimeline:prior?{...prior,stops:[...prior.stops,...nextStops(prior,timelineFor(profile.seed,total,total,trip),oldEnd)]}:undefined};
}
/** A route that is not on the map keeps one setting from end to end. */
export const oneBiome=(biome:BiomeId):BiomeTimeline=>({version:1,mode:'single',startBiome:biome,stops:[{startMeters:0,biome}]});
