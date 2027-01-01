/** Day and night in Spindlkin (owner, Dec 31). The light itself is Pedalborn's (src/day-cycle.js):
 * a colour wash and the bike's headlight laid over the finished picture, so no art is changed.
 * One day is 40 minutes of riding, counted from the rider's Time Played, so each ride picks up
 * about where the last one ended, in any of the games. Looks only: nothing is saved.
 * For one time of day: ?dayLight=day|dusk|night|dawn. For a fast day: ?dayMinutes=2. */
// @ts-expect-error a plain script shared with Pedalborn
import {dayLight,fighterFilter,gradeFilter,paintLight} from './day-cycle.js';

const LAMP={x:12,y:7,reach:72};
/** A road pixel is 4.5 design units on the minimal screen, and the picture starts this far into the road canvas. */
const CELL={w:427,h:240,x:285/4.5,y:204/4.5};
const same=(l:readonly number[])=>l[0]===1&&l[1]===1&&l[2]===1&&l[3]>254&&l[21]<.01&&l[38]<.01;

export function createSpindlkinDay(root:HTMLElement,canvases:{side:HTMLCanvasElement;field:HTMLCanvasElement}){
 const ask=new URLSearchParams(location.search),fast=Number(ask.get('dayMinutes'));
 let hold=ask.get('dayLight')||'',light:number[]|null=null,key='',due=0,base=0,last=-1,ready=false;
 const drawn=new WeakMap<HTMLCanvasElement,string>();
 const played=()=>{try{return Number((globalThis as unknown as {RideCharacter?:{stats():{stats:{seconds:number}}}}).RideCharacter?.stats().stats.seconds)||0;}catch{return 0;}};
 return {
  /** The light for this moment, worked out every second and a half; a jump eases over. */
  step(now:number,elapsed:number){
   // Time Played grows only when a ride is saved, so it is read once as each ride begins.
   if(!ready||elapsed<last-1){base=played();ready=true;}
   last=elapsed;
   if(light&&now<due)return;
   const want=dayLight({rideSeconds:base+elapsed,hold,...(fast>=.5?{minutes:fast}:{})}) as number[];
   const gap=light?Math.max(...want.map((v,i)=>Math.abs(v-light![i]))):0;
   light=light&&gap>6&&!fast?light.map((v,i)=>v+(want[i]-v)*.18):want;
   due=now+(fast?100:gap>6?120:1500);
   key=light.map(v=>v.toFixed(2)).join();
   root.style.setProperty('--day-grade',gradeFilter(light));
   root.style.setProperty('--day-creature',fighterFilter(light));
   root.dataset.day=same(light)?'day':'changed';
  },
  hold(part:string){hold=part;due=0;light=null;},
  headlight:()=>light?.[38]||0,
  grade:()=>light?gradeFilter(light):'none',
  isDay:()=>!light||same(light),
  /** The side view: rider and ahead are the road's rows under the wheels and where the beam lands. */
  side(riderX:number,rider:number,ahead:number){
   if(!light||same(light))return;
   const k=key+'|'+Math.round(rider)+'|'+Math.round(ahead),c=canvases.side;if(drawn.get(c)===k)return;drawn.set(c,k);
   if(c.width!==CELL.w)c.width=CELL.w;if(c.height!==CELL.h)c.height=CELL.h;
   const y=rider-CELL.y;
   paintLight(c,light,{view:'side',w:CELL.w,h:CELL.h,lamp:LAMP,x:riderX-CELL.x,y:y-10,road:{y,slope:Math.round(ahead-rider)/LAMP.reach}} as never);
  },
  /** First person: composed for 180 of its 270 rows; the road's own headlight is drawn by road-fpv. */
  first(){
   if(!light||same(light))return;
   const k=key+'|first',c=canvases.side;if(drawn.get(c)===k)return;drawn.set(c,k);
   if(c.width!==480)c.width=480;if(c.height!==270)c.height=270;
   paintLight(c,light,{view:'first',w:480,h:270,vh:180,x:240,y:108} as never);
  },
  /** Encounters: lit wide, around the creature in the middle. */
  field(){
   if(!light||same(light))return;
   const k=key,c=canvases.field;if(drawn.get(c)===k)return;drawn.set(c,k);
   if(c.width!==240)c.width=240;if(c.height!==135)c.height=135;
   paintLight(c,light,{view:'field',w:240,h:135,x:120,y:80} as never);
  }
 };
}
export const LAMP_REACH=LAMP.x+LAMP.reach;
