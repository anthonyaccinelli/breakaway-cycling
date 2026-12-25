// What color the room lights should be right now (owner, Dec 25). Pure: no Bluetooth, no clock.
// Colors are for LED strips, not screens: a screen's gold looks white on a strip, so these are
// deeper. Flash safety: nothing here changes faster than about once a second, and "calm" drops
// the quick moments altogether.
export type Rgb=[number,number,number];
export type LightInput={now:number;watts:number;ftp:number;riding:boolean;grade:number;calm:boolean;level:number};
export const ZONES:{to:number;rgb:Rgb;name:string}[]=[
 {to:.55,rgb:[150,130,170],name:'Z1 easy'},{to:.75,rgb:[0,70,255],name:'Z2 blue'},{to:.90,rgb:[0,255,30],name:'Z3 green'},
 {to:1.05,rgb:[255,70,0],name:'Z4 orange'},{to:1.20,rgb:[255,0,0],name:'Z5 red'},{to:Infinity,rgb:[150,0,255],name:'Z6 purple'}];
export const PLACES:Record<string,Rgb>={forest:[20,220,20],coast:[0,170,200],desert:[255,90,0],mountain:[90,90,255]};
// Spindlkin's taming gauge (#dcb35b, #6bc983, #c96958 on screen), deepened for a strip.
export const GAUGE:Record<string,Rgb>={below:[255,150,0],in:[0,255,40],above:[255,20,0]};
const HOME:Rgb=[20,40,200],GOLD:Rgb=[255,120,0],YELLOW:Rgb=[255,190,0],ORANGE:Rgb=[255,45,0],RED:Rgb=[255,0,0],DARK:Rgb=[70,0,0],WHITE:Rgb=[255,220,170],PINK:Rgb=[255,30,90];
const MOMENTS:Record<string,{rgb:Rgb;ms:number;gap:number;quick:boolean;beats?:number;flash?:boolean}>={
 // A fight starts in Pedalborn (owner, Dec 25): red to off, five times. 600 ms each keeps it under
 // two a second; three a second is the general safety limit. Calm lights leaves it out.
 ambush:{rgb:RED,ms:3000,gap:6000,quick:false,beats:5,flash:true},
 crit:{rgb:WHITE,ms:900,gap:6000,quick:true},hurt:{rgb:RED,ms:900,gap:3000,quick:true},kill:{rgb:GOLD,ms:1200,gap:3000,quick:true},
 encounter:{rgb:WHITE,ms:2400,gap:4000,quick:false},levelup:{rgb:GOLD,ms:6000,gap:6000,quick:false,beats:3},catch:{rgb:PINK,ms:5000,gap:5000,quick:false,beats:2}};
const mix=(a:Rgb,b:Rgb,t:number):Rgb=>[0,1,2].map(i=>a[i]+(b[i]-a[i])*t) as Rgb;
const scale=(c:Rgb,k:number):Rgb=>c.map(v=>v*k) as Rgb;
export const zoneRgb=(share:number)=>(ZONES.find(z=>share<z.to)||ZONES[ZONES.length-1]).rgb;

export function createLightMix(){
 let state='',stateAt=0,place='',gauge='',game='',shown:Rgb=[0,0,0],lastAt=0,moment:{name:string;at:number}|null=null;const seen:Record<string,number>={};
 function hear(m:{kind?:string;game?:string;value?:string},now:number){
  const value=String(m?.value||'');
  if(m?.kind==='state'){state=value;stateAt=now;game=String(m.game||'');}
  else if(m?.kind==='place')place=value;
  else if(m?.kind==='gauge')gauge=value;
  else if(m?.kind==='moment'&&Object.hasOwn(MOMENTS,value)&&now-(seen[value]??-1e9)>=MOMENTS[value].gap){
   // A level-up or a catch is never cut short by a hit.
   const live=moment&&now-moment.at<MOMENTS[moment.name].ms?MOMENTS[moment.name]:null;
   if(live&&!live.quick&&MOMENTS[value].quick)return;
   seen[value]=now;moment={name:value,at:now};
  }
 }
 const clear=()=>{state='';place='';gauge='';game='';moment=null;};
 function base(o:LightInput):Rgb{
  if(Object.hasOwn(GAUGE,gauge))return scale(GAUGE[gauge],.85);
  if(Object.hasOwn(PLACES,place))return scale(PLACES[place],.75);
  if(!o.riding||!(o.ftp>0))return scale(HOME,.55);
  // Zone color; brighter as the road tilts up, full at 6%.
  return scale(zoneRgb(o.watts/o.ftp),Math.min(1,.55+Math.max(0,o.grade)*.075));
 }
 function color(o:LightInput):Rgb{
  const dt=lastAt?Math.min(1,(o.now-lastAt)/1000):1;lastAt=o.now;
  let want=base(o),speed=1.6; // share of the way to the new color, per second
  const age=(o.now-stateAt)/1000;
  if(state==='warn'&&age<30){want=mix(YELLOW,ORANGE,.5-.5*Math.cos(age*Math.PI*2/1.4));speed=9;}
  else if(state==='down'){want=age<1.2?RED:DARK;speed=2.2;}
  else if(state==='wipe'){want=scale(RED,.4);speed=2.2;}
  else if(state==='victory'&&age<8){want=mix(GOLD,scale(GOLD,.45),.5-.5*Math.cos(age*Math.PI*2/2.6));speed=5;}
  shown=lastAt===o.now&&dt===1?want:mix(shown,want,Math.min(1,dt*speed));
  let out=shown;
  if(moment&&!(o.calm&&(MOMENTS[moment.name].quick||MOMENTS[moment.name].flash))){
   const m=MOMENTS[moment.name],t=(o.now-moment.at)/m.ms;
   if(t>=1)moment=null;
   else if(m.flash){const beat=(t*m.beats!)%1;out=scale(m.rgb,beat<.35?1:Math.max(0,1-(beat-.35)/.3));}
   else out=mix(shown,m.rgb,m.quick?Math.pow(1-t,1.6):Math.pow(Math.sin(Math.PI*((t*(m.beats||1))%1)),.7));
  }
  const k=Math.max(0,Math.min(1,o.level));
  return out.map(v=>Math.max(0,Math.min(255,Math.round(v*k)))) as Rgb;
 }
 return {hear,clear,color,game:()=>game};
}
