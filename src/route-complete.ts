/**
 * The full-screen finish for a catalogue route: "Climb complete!" for a climb,
 * "Route complete!" for a rolling route. Same layout as the owner's mockup,
 * at 1920 × 1080, scaled to the screen.
 *
 * Finished in one ride: the badge fills gold with the chainring spin.
 * Finished over several rides: it fills blue with the stamp.
 */
import '@fontsource/montserrat/300.css';
import '@fontsource/montserrat/400.css';
import {BADGE_ART} from './route-badges';

export type RouteCompleteStats={
 kind:'climb'|'rolling';name:string;miles:number;feet:number;tier:'gold'|'silver';
 seconds:number;rides:number;best:number|null;newBest:boolean;
 completed:{done:number;total:number};
 avgPower:number|null;best20:number|null;avgHr:number|null;
 /** Route elevation in meters, evenly spaced along the route. */
 profile:number[];km:number;
};

const GOLD='#f3b740',BLUE='#cfe6f8';
const BX=960,BY=430,BR=190; // badge centre and radius on the 1920 × 1080 stage
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]!);

/** "1 hour 47 minutes", "47 minutes". */
export function durationWords(seconds:number){
 const m=Math.max(0,Math.round(seconds/60)),h=Math.floor(m/60),r=m%60;
 if(!h)return r+' minute'+(r===1?'':'s');
 return h+' hour'+(h===1?'':'s')+(r?' '+r+' minute'+(r===1?'':'s'):'');
}

/** The best 20-minute average power from one-second samples, or null for a ride under 20 minutes. */
export function bestTwentyMinutes(samples:{seconds:number;power:number;hasPower?:boolean}[]){
 const s=samples.filter(x=>x.hasPower!==false);if(s.length<2||s.at(-1)!.seconds-s[0].seconds<1200)return null;
 let best=0,sum=0,j=0;
 for(let i=0;i<s.length;i++){sum+=s[i].power;while(s[i].seconds-s[j].seconds>=1200){sum-=s[j].power;j++;}if(s[i].seconds-s[j].seconds>=1199)best=Math.max(best,sum/(i-j+1));}
 return best>0?Math.round(best):null;
}

const CSS=`
.rcx{position:fixed!important;inset:0!important;z-index:2147483400!important;background:#0f1a1c!important;overflow:hidden!important}
.rcx[hidden]{display:none!important}
.rcx .rcx-stage{position:absolute!important;left:50%!important;top:50%!important;width:1920px!important;height:1080px!important;transform-origin:center center!important;background:#0f1a1c!important;overflow:hidden!important;color:#f1f5f9!important}
.rcx .rcx-panel{position:absolute!important;inset:28px!important;border-radius:24px!important;background:#172426!important;overflow:hidden!important}
.rcx .rcx-title{position:absolute!important;left:0!important;right:0!important;top:64px!important;margin:0!important;text-align:center!important;font:300 128px/1 Montserrat,system-ui,sans-serif!important;letter-spacing:.02em!important;color:#f1f5f9!important;white-space:nowrap!important;text-transform:uppercase!important}
.rcx .rcx-title span{display:inline-block!important}
.rcx dl{position:absolute!important;top:262px!important;margin:0!important;display:flex!important;flex-direction:column!important;gap:32px!important;text-transform:uppercase!important}
.rcx .rcx-left{left:120px!important}.rcx .rcx-right{right:120px!important;text-align:right!important}
.rcx dt{font:400 38px/1 Montserrat,system-ui,sans-serif!important;color:#7ed6a4!important;letter-spacing:.03em!important}
.rcx dd{margin:6px 0 0!important;font:400 30px/1.1 Montserrat,system-ui,sans-serif!important;letter-spacing:.03em!important;color:#f1f5f9!important}
.rcx .rcx-under{position:absolute!important;left:0!important;right:0!important;top:614px!important;text-align:center!important;font:400 40px/1.25 "Instrument Sans",system-ui,sans-serif!important;color:#f1f5f9!important}
.rcx .rcx-under small{display:block!important;font-size:34px!important;color:#dce6e7!important}
.rcx .rcx-profile{position:absolute!important;left:44px!important;right:44px!important;bottom:44px!important;height:226px!important;border-radius:12px!important;background:#0d1b1d!important;overflow:hidden!important}
.rcx .rcx-profile svg{position:absolute!important;left:0!important;top:0!important;width:100%!important;height:192px!important}
.rcx .rcx-profile p{position:absolute!important;left:22px!important;bottom:9px!important;margin:0!important;font:600 17px "Instrument Sans",system-ui,sans-serif!important;color:#dce6e7!important}
.rcx .rcx-badge{position:absolute!important;left:770px!important;top:240px!important;width:380px!important;height:380px!important}
.rcx .rcx-badge svg{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;overflow:visible!important}
.rcx .rcx-flash{position:absolute!important;inset:0!important;background:#fff!important;opacity:0;pointer-events:none!important}
.rcx canvas{position:absolute!important;left:0!important;top:0!important;width:1920px!important;height:1080px!important;pointer-events:none!important}
.rcx .rcx-done{position:absolute!important;right:72px!important;top:60px!important;min-width:56px!important;min-height:56px!important;padding:0 22px!important;border:1px solid #31585e!important;border-radius:10px!important;background:#0f2629!important;color:#f1f5f9!important;font:600 20px "Instrument Sans",system-ui,sans-serif!important;cursor:pointer!important;box-shadow:none!important;z-index:2!important}
.rcx .rcx-done:focus-visible{outline:3px solid #00e5a3!important;outline-offset:2px!important}
`;

function badgeMarkup(kind:'climb'|'rolling'){
 const a=kind==='rolling'?BADGE_ART.wave:BADGE_ART.mountain,cut='cut' in a?(a as typeof BADGE_ART.mountain).cut:'';
 const layer=(gear:string,icon:string,id='')=>'<path'+(id?' class="rcx-g"':'')+' d="'+a.gear+'" fill="'+gear+'" fill-rule="evenodd"/><path d="'+a.icon+'" fill="'+icon+'" fill-rule="evenodd"/>'+(cut?'<path'+(id?' class="rcx-g"':'')+' d="'+cut+'" fill="'+gear+'"/>':'');
 return '<svg viewBox="0 0 357 357" aria-hidden="true"><defs><clipPath id="rcxReveal"><path class="rcx-reveal" d="M0,0Z"/></clipPath>'+
  '<radialGradient id="rcxGlow"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".35" class="rcx-gc" stop-opacity=".55"/><stop offset="1" class="rcx-gc" stop-opacity="0"/></radialGradient></defs>'+
  '<g class="rcx-rays" opacity="0" style="transform-origin:178.5px 178.5px">'+Array.from({length:18},(_,i)=>{const t=i/18*Math.PI*2,w=.09,p=(r:number,b:number)=>(178.5+Math.cos(b)*r).toFixed(1)+','+(178.5+Math.sin(b)*r).toFixed(1);return '<polygon points="178.5,178.5 '+p(2400,t-w)+' '+p(2400,t+w)+'" fill="#ffe08a" opacity="'+(i%2?.1:.2)+'"/>';}).join('')+'</g>'+
  '<circle class="rcx-glow" cx="178.5" cy="178.5" r="300" fill="url(#rcxGlow)" opacity="0"/><g class="rcx-rings"></g>'+
  '<g class="rcx-spin" style="transform-origin:178.5px 178.5px"><g class="rcx-base">'+layer('#000','#13201f')+'</g><g clip-path="url(#rcxReveal)">'+layer(GOLD,'#fff','x')+'</g></g></svg>';
}

function profileSvg(profile:number[],km:number){
 if(profile.length<2)return '';
 const lo=Math.min(...profile),hi=Math.max(...profile),n=profile.length-1,y=(e:number)=>190-(e-lo)/Math.max(1,hi-lo)*170,x=(i:number)=>i/n*1000;
 let s='';for(let i=0;i<n;i++){const g=100*(profile[i+1]-profile[i])/(km*1000/n),c=g<3?'#00E5A3':g<=6?'#FFB800':'#FF5A5F';
  s+='<polygon points="'+x(i).toFixed(1)+',200 '+x(i).toFixed(1)+','+y(profile[i]).toFixed(1)+' '+x(i+1).toFixed(1)+','+y(profile[i+1]).toFixed(1)+' '+x(i+1).toFixed(1)+',200" fill="'+c+'" opacity=".6"/>';}
 return '<svg viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">'+s+'<polyline points="'+profile.map((e,i)=>x(i).toFixed(1)+','+y(e).toFixed(1)).join(' ')+'" fill="none" stroke="#e9f0f2" stroke-width="1.5" opacity=".8" vector-effect="non-scaling-stroke"/></svg>';
}

type Part={x:number;y:number;vx:number;vy:number;life:number;age:number;size:number;color:string;g:number;drag:number;kind:string;spin:number;vs:number};

/** Show the finish screen. Resolves when the rider closes it. */
export function showRouteComplete(stats:RouteCompleteStats):Promise<void>{
 if(!document.getElementById('rcxStyle')){const st=document.createElement('style');st.id='rcxStyle';st.textContent=CSS;document.head.append(st);}
 const title=stats.kind==='rolling'?'Route complete!':'Climb complete!',gold=stats.tier==='gold',color=gold?GOLD:BLUE;
 const root=document.createElement('div');root.className='rcx';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label',title+' '+stats.name);
 const time=durationWords(stats.seconds)+(stats.rides>1?' · '+stats.rides+' rides':'');
 const pr=stats.newBest?'New! '+durationWords(stats.best!):stats.best?durationWords(stats.best):'Finish in one ride to set one';
 const what=stats.kind==='rolling'?'Routes completed':'Climbs completed';
 root.innerHTML='<div class="rcx-stage"><div class="rcx-panel">'+
  '<p class="rcx-title" role="heading" aria-level="1" aria-label="'+title+'">'+[...title].map(ch=>'<span>'+(ch===' '?'&nbsp;':esc(ch))+'</span>').join('')+'</p>'+
  '<dl class="rcx-left"><div><dt>Time to complete</dt><dd>'+esc(time)+'</dd></div><div><dt>Personal record</dt><dd>'+esc(pr)+'</dd></div><div><dt>'+what+'</dt><dd>'+stats.completed.done+' of '+stats.completed.total+'</dd></div></dl>'+
  '<dl class="rcx-right"><div><dt>Average power</dt><dd>'+(stats.avgPower===null?'—':Math.round(stats.avgPower)+' watts')+'</dd></div><div><dt>Best 20 min. power</dt><dd>'+(stats.best20===null?'Ride was under 20 min.':Math.round(stats.best20)+' watts')+'</dd></div><div><dt>Average heartrate</dt><dd>'+(stats.avgHr===null?'—':Math.round(stats.avgHr)+' bpm')+'</dd></div></dl>'+
  '<div class="rcx-under">'+esc(stats.name)+'<small>'+stats.miles.toFixed(1)+' mi – '+Math.round(stats.feet).toLocaleString()+' ft</small></div>'+
  '<div class="rcx-profile">'+profileSvg(stats.profile,stats.km)+'<p>'+esc(stats.name)+' · '+stats.miles.toFixed(1)+' mi · '+Math.round(stats.feet).toLocaleString()+' ft · '+title.toLowerCase().replace('!','')+'</p></div>'+
  '</div><div class="rcx-badge" role="img" aria-label="'+esc(stats.name)+' badge, '+(gold?'gold: finished in one ride':'blue: finished over several rides')+'">'+badgeMarkup(stats.kind)+'</div>'+
  '<div class="rcx-flash"></div><canvas width="1920" height="1080"></canvas><button type="button" class="rcx-done">Continue</button></div>';
 document.body.append(root);
 const q=<T extends Element>(s:string)=>root.querySelector<T>(s)!,stage=q<HTMLElement>('.rcx-stage'),badge=q<HTMLElement>('.rcx-badge'),spinner=q<SVGGElement>('.rcx-spin'),base=q<SVGGElement>('.rcx-base');
 const reveal=q<SVGPathElement>('.rcx-reveal'),rays=q<SVGGElement>('.rcx-rays'),glow=q<SVGCircleElement>('.rcx-glow'),rings=q<SVGGElement>('.rcx-rings'),flash=q<HTMLElement>('.rcx-flash');
 root.querySelectorAll('.rcx-g').forEach(el=>el.setAttribute('fill',color));root.querySelectorAll('.rcx-gc').forEach(el=>el.setAttribute('stop-color',color));
 const fit=()=>{const k=Math.min(innerWidth/1920,innerHeight/1080);stage.style.setProperty('transform','translate(-50%,-50%) scale('+k+')','important');};
 fit();addEventListener('resize',fit);

 // ---- particles ----
 const ctx=q<HTMLCanvasElement>('canvas').getContext('2d')!;let parts:Part[]=[];
 const add=(x:number,y:number,vx:number,vy:number,o:Partial<Part>)=>parts.push({x,y,vx,vy,life:o.life||1,age:0,size:o.size||4,color:o.color||'#fff',g:o.g??600,drag:o.drag??.985,kind:o.kind||'spark',spin:Math.random()*6,vs:(Math.random()-.5)*14});
 const burst=(x:number,y:number,n:number,o:Partial<Part>&{dir?:number;spread?:number;speed?:number;colors?:string[]})=>{for(let i=0;i<n;i++){const a=(o.dir??0)+(Math.random()-.5)*(o.spread??Math.PI*2),v=(o.speed??600)*(.35+Math.random()*.9);add(x,y,Math.cos(a)*v,Math.sin(a)*v,{...o,color:o.colors?o.colors[i%o.colors.length]:o.color,life:(o.life||1.4)*(.6+Math.random()*.6)});}};
 const cannon=(x:number,y:number,dir:number,n:number,colors:string[])=>burst(x,y,n,{dir,spread:.7,speed:1500,g:900,drag:.99,kind:'confetti',colors,life:3.6,size:9});
 const draw=(dt:number)=>{ctx.clearRect(0,0,1920,1080);parts=parts.filter(p=>(p.age+=dt)<p.life);
  for(const p of parts){p.vx*=p.drag;p.vy=p.vy*p.drag+p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.spin+=p.vs*dt;const a=1-p.age/p.life;ctx.globalAlpha=Math.min(1,a*1.6);ctx.fillStyle=p.color;
   if(p.kind==='confetti'){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.spin);ctx.scale(1,Math.cos(p.spin*1.7));ctx.fillRect(-5,-3,10,6);ctx.restore();}
   else if(p.kind==='star'){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.spin);const s=p.size*(.6+.4*Math.sin(p.age*20));ctx.beginPath();for(let k=0;k<8;k++){const r=k%2?s*.35:s*1.4,an=k*Math.PI/4;ctx.lineTo(Math.cos(an)*r,Math.sin(an)*r);}ctx.fill();ctx.restore();}
   else{ctx.beginPath();ctx.arc(p.x,p.y,p.size*a+1,0,7);ctx.fill();}}
  ctx.globalAlpha=1;};

 // ---- badge helpers ----
 const full='M-200,-200H600V600H-200Z';
 const wedge=(f:number)=>{if(f<=0)return 'M0,0Z';if(f>=1)return full;const r=400,a0=-Math.PI/2,a1=a0+f*Math.PI*2;return 'M178.5,178.5L'+(178.5+r*Math.cos(a0))+','+(178.5+r*Math.sin(a0))+'A'+r+','+r+' 0 '+(f>.5?1:0)+' 1 '+(178.5+r*Math.cos(a1))+','+(178.5+r*Math.sin(a1))+'Z';};
 const setRings=(list:[number,number,number,string][])=>{rings.innerHTML=list.map(([r,o,w,c])=>'<circle cx="178.5" cy="178.5" r="'+r.toFixed(1)+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o.toFixed(3)+'"/>').join('');};
 const clamp=(x:number)=>Math.max(0,Math.min(1,x)),seg=(t:number,a:number,b:number)=>clamp((t-a)/(b-a)),out=(t:number)=>1-Math.pow(1-t,3),inOut=(t:number)=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
 const fired:Record<string,boolean>={};
 const shake=(amount:number)=>stage.style.translate=amount?((Math.random()-.5)*amount).toFixed(1)+'px '+((Math.random()-.5)*amount).toFixed(1)+'px':'';

 // Gold, finished in one ride: the chainring spins up four turns throwing sparks, colour sweeping round, then clunks to a stop.
 const spin=(t:number)=>{
  const sp=out(seg(t,0,2.8));spinner.style.transform='rotate('+(sp*4*360).toFixed(1)+'deg)';reveal.setAttribute('d',wedge(inOut(seg(t,.3,2.6))));
  if(t<2.6&&Math.random()<.9){const omega=(1-sp)*8*Math.PI,a=Math.random()*Math.PI*2,x=BX+Math.cos(a)*BR,y=BY+Math.sin(a)*BR,v=200+omega*90;add(x,y,-Math.sin(a)*v,Math.cos(a)*v,{color:Math.random()<.5?'#fff':'#ffd36b',size:3,life:.6,g:300});}
  if(t>2.8&&!fired.clunk){fired.clunk=true;flash.style.opacity='.5';burst(BX,BY,180,{speed:1100,colors:['#fff','#ffe08a',GOLD],kind:'star',size:7,life:1.6,g:200});}
  if(fired.clunk){const u=t-2.8;shake(u<.35?18*(1-u/.35):0);flash.style.opacity=String(Math.max(0,+flash.style.opacity-.04));
   const r1=seg(u,0,.9),r2=seg(u,.15,1.2);setRings([[190+r1*520,1-r1,10,GOLD],[190+r2*700,(1-r2)*.7,5,'#fff']]);
   glow.setAttribute('opacity',(.85*Math.sin(Math.PI*seg(u,0,3.2))).toFixed(2));
   rays.setAttribute('opacity',(seg(u,0,.4)*(1-seg(u,2.4,3.2))).toFixed(2));rays.style.transform='rotate('+(u*20)+'deg)';
   if(u>.5&&!fired.c){fired.c=true;cannon(140,1060,-1.2,150,[GOLD,'#fff','#ffe08a']);cannon(1780,1060,-1.94,150,[GOLD,'#fff','#ffe08a']);}}
 };
 // Blue, finished over several rides: the badge drops in from above and stamps down.
 const stamp=(t:number)=>{
  const fall=seg(t,.15,.75);
  if(t<.75){badge.style.transform='scale('+(1+1.6*(1-inOut(fall))).toFixed(3)+') rotate('+((1-fall)*-10).toFixed(1)+'deg)';badge.style.opacity=String(Math.min(1,fall*3));reveal.setAttribute('d',full);base.style.opacity='0';return;}
  if(!fired.hit){fired.hit=true;base.style.opacity='1';badge.style.opacity='1';burst(BX,BY+BR*.7,40,{dir:-Math.PI/2,spread:3,speed:420,color:'rgba(220,230,231,.7)',size:4,life:.7,g:900});}
  const u=t-.75;badge.style.transform='scale('+(1-.06*Math.sin(Math.PI*seg(u,0,.25))).toFixed(3)+')';shake(u<.4?8*(1-u/.4):0);
  const r1=seg(u,0,.8);setRings([[190+r1*320,1-r1,7,BLUE]]);glow.setAttribute('opacity',(.35*Math.sin(Math.PI*seg(u,0,1.4))).toFixed(2));
 };

 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,len=gold?6:3.4;let raf=0;
 if(reduce)reveal.setAttribute('d',full);
 else{const start=performance.now();let last=start;
  const step=(now:number)=>{const t=(now-start)/1000,dt=Math.min(.05,(now-last)/1000);last=now;(gold?spin:stamp)(Math.min(t,len));draw(dt);if(t<len+3.5||parts.length)raf=requestAnimationFrame(step);else shake(0);};
  raf=requestAnimationFrame(step);}
 return new Promise(resolve=>{
  const done=q<HTMLButtonElement>('.rcx-done'),back=document.activeElement as HTMLElement|null;
  const close=()=>{cancelAnimationFrame(raf);removeEventListener('resize',fit);root.remove();back?.focus?.();resolve();};
  done.addEventListener('click',close);root.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close();}});
  done.focus();
 });
}
