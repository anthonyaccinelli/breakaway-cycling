/** Filename only: Strava/Garmin activity titles are not inferred from TCX names. */
export function pedalkinTcxFilename(input:{date:Date;biome:string;mode:string;distanceMeters:number}):string{
 const clean=(v:string)=>v.trim().replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,36)||'Ride';
 const date=input.date;
 const day=[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
 const miles=Number.isFinite(input.distanceMeters)?Math.max(0,input.distanceMeters/1609.344):0;
 return ['Pedalkin',clean(input.biome),clean(input.mode),miles.toFixed(1)+'mi',day].join('_')+'.tcx';
}
