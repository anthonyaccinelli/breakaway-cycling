import type {RiderClimb} from './climb-finder';

/**
 * Which stretch of the route Classic's overlays show.
 *
 * - On a climb: a window as long as the climb. The rider rides in from the left
 *   edge; once a quarter of the way across, the road scrolls past instead.
 * - Between climbs: only what's left, from the rider to the finish. Nothing
 *   already ridden stays on screen.
 *
 * The rider is never more than a quarter of the way across.
 */
export type OverlayView={start:number;stop:number;onClimb:boolean;title:string;sub:string};

const METERS_PER_MILE=1609.344,MAX_AT=.25,MIN_SPAN=400;
const miles=(m:number)=>(Math.max(0,m)/METERS_PER_MILE).toFixed(1);

export function overlayTarget(climbs:RiderClimb[],at:number,routeEnd:number):OverlayView{
 const i=climbs.findIndex(c=>at>=c.start&&at<c.end);
 if(i>=0){
  const c=climbs[i],span=c.end-c.start,start=Math.max(c.start,at-MAX_AT*span);
  return {start,stop:start+span,onClimb:true,title:'Climb '+(i+1)+' of '+climbs.length,sub:c.end-at<.1*METERS_PER_MILE?'Almost at the top':miles(c.end-at)+' mi to the top'};
 }
 const start=Math.min(at,Math.max(0,routeEnd-MIN_SPAN));
 return {start,stop:Math.max(routeEnd,start+MIN_SPAN),onClimb:false,title:'Rest of the route',sub:miles(routeEnd-at)+' mi to the finish'};
}

/**
 * Move the shown window toward the target a little at a time, so a zoom in or
 * out takes about a second, and keep the rider within the left quarter.
 */
export function easeOverlayView(prev:{start:number;stop:number}|null,target:OverlayView,at:number,seconds:number):OverlayView{
 if(!prev||!(prev.stop>prev.start))return target;
 const k=Math.min(1,Math.max(0,seconds)*2.5);
 let start=prev.start+(target.start-prev.start)*k,stop=prev.stop+(target.stop-prev.stop)*k;
 const span=stop-start;
 if(at-start>MAX_AT*span){start=at-MAX_AT*span;stop=start+span;}
 return {...target,start,stop};
}
