/** Momentum model for virtual trainer/cadence/power modes.
 * Measured wheel rotation remains the authoritative distance source.
 * This advances ONLY the game's estimated speed/distance; it never sends
 * trainer resistance commands, invents watts, or awards pedaling XP.
 */
export type CoastState={speedMps:number};
export type CoastInput={
 speedMps:number; gradePercent:number; seconds:number; totalMassKg?:number;
};
const clamp=(x:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,x));
export function advanceCoasting(input:CoastInput):number{
 const v=clamp(Number.isFinite(input.speedMps)?input.speedMps:0,0,28);
 const dt=clamp(Number.isFinite(input.seconds)?input.seconds:0,0,1.5);
 const mass=clamp(Number.isFinite(input.totalMassKg)?input.totalMassKg!:100,35,250);
 const grade=clamp(Number.isFinite(input.gradePercent)?input.gradePercent:0,-20,20)/100;
 const theta=Math.atan(grade);
 // Gravity, rolling losses, and quadratic drag (nominal upright road cyclist).
 const acceleration=-9.80665*Math.sin(theta)-0.005*9.80665*Math.cos(theta)
  -(0.5*1.225*0.40*v*v)/mass;
 const next=clamp(v+acceleration*dt,0,28);
 // Avoid an impossible jump to 25 mph in one tick; gradually accelerate downhill.
 return next<0.07?0:next;
}
/** Average velocity over a coast step, including gentle downhill acceleration. */
export function coastStep(input:CoastInput):{speedMps:number;meters:number}{
 const next=advanceCoasting(input);
 const dt=clamp(Number.isFinite(input.seconds)?input.seconds:0,0,1.5);
 return {speedMps:next,meters:Math.max(0,(Math.max(0,input.speedMps)+next)/2*dt)};
}
