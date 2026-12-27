import type {WorkoutSnapshot} from './workout-builder';
import type {ClimbStatus} from './climb-finder';

/**
 * Classic's always-on-top overlay comes in four layouts. "full" is the original
 * dashboard (tiles around the elevation profile); the other three are drawn here
 * in their own container inside the same Picture-in-Picture window.
 */
export type OverlayLayout='banner'|'card'|'minimal'|'full';
export const OVERLAY_LAYOUTS:[OverlayLayout,string][]=[['banner','Bottom banner'],['card','Business card'],['minimal','Minimal'],['full','Full dashboard']];
const KEY='breakaway-overlay-layout';
const ALT=['banner','card','minimal'];

export function savedOverlayLayout():OverlayLayout{
 try{const v=localStorage.getItem(KEY);if(OVERLAY_LAYOUTS.some(([k])=>k===v))return v as OverlayLayout;}catch{/* Storage blocked: use the default. */}
 return 'full';
}
export function saveOverlayLayout(layout:OverlayLayout){try{localStorage.setItem(KEY,layout);}catch{/* Keep it for this session only. */}}

/** Window content size for a layout, in CSS pixels. */
export function overlaySize(layout:OverlayLayout,screenWidth:number):{width:number;height:number}{
 const wide=Math.max(600,Math.min(1600,Math.round(screenWidth*.8)));
 if(layout==='banner')return {width:Math.min(1152,wide),height:92};
 if(layout==='card')return {width:336,height:192};
 if(layout==='minimal')return {width:240,height:64};
 return {width:wide,height:170};
}

const CSS=`
#ovAlt{display:none}
body.ov-alt #overlayContent{display:none!important}
body.ov-alt{padding:0!important;background:#0a1c1e!important}
body.ov-alt #ovAlt{all:unset;box-sizing:border-box;width:100%;height:100%;display:grid;align-items:center;cursor:pointer;
 color:#f1f5f9;font-family:"Instrument Sans",system-ui,sans-serif;font-variant-numeric:tabular-nums;overflow:hidden}
#ovAlt:focus-visible{outline:2px solid #00e5a3;outline-offset:-2px}
#ovAlt>div{min-width:0;display:flex;flex-direction:column;justify-content:center;gap:4px}
#ovAlt b{display:block;font:700 30px/1 "Host Grotesk",system-ui,sans-serif;letter-spacing:-.02em;white-space:nowrap}
#ovAlt i{font-style:normal;margin-left:3px;font:500 .36em/1 "Instrument Sans",system-ui,sans-serif;color:#a9bec1;letter-spacing:0}
#ovAlt span{display:block;font-size:12px;line-height:1.3;color:#a9bec1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ovAlt[data-near=on] .ov-power b{color:#00e5a3}#ovAlt[data-near=off] .ov-power b{color:#ffb800}
#ovAlt .ov-rule{width:1px;height:52px;background:#23464b}
#ovAlt .ov-chart{position:relative;height:64px;background:#0f2629;border-radius:6px;overflow:hidden;display:block}
#ovAlt .ov-chart .overlay-profile-grade{display:none!important}
#ovAlt .ov-chart .overlay-profile-graphic{height:100%!important}
#ovAlt .ov-chart svg{width:100%!important;height:100%!important;display:block}
#ovAlt .ov-prog{display:block;height:6px;background:#23464b;border-radius:3px;overflow:hidden}
#ovAlt .ov-prog>div{height:100%;background:#00e5a3}
body.ov-banner #ovAlt{grid-template-columns:minmax(110px,auto) minmax(120px,auto) 1px auto auto auto minmax(80px,1fr) minmax(90px,auto);gap:24px;padding:0 20px}
body.ov-banner #ovAlt :is(.ov-power,.ov-big) b{font-size:44px}
body.ov-banner #ovAlt :is(.ov-end2,.ov-prog){display:none}
body.ov-card #ovAlt{grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:auto 6px auto;align-content:space-between;gap:0 10px;padding:16px 18px}
body.ov-card #ovAlt .ov-power{grid-column:1 / 3;grid-row:1}
body.ov-card #ovAlt .ov-power b{font-size:52px}
body.ov-card #ovAlt .ov-big{grid-column:3;grid-row:1;align-items:flex-end;text-align:right}
body.ov-card #ovAlt .ov-big b{font-size:clamp(26px,12vw,40px)}
body.ov-card #ovAlt .ov-prog{grid-column:1 / -1;grid-row:2}
body.ov-card #ovAlt :is(.ov-cad,.ov-hr,.ov-end2){grid-row:3}
body.ov-card #ovAlt .ov-end2{align-items:flex-end;text-align:right}
body.ov-card #ovAlt :is(.ov-cad,.ov-hr,.ov-end2) b{font-size:24px}
body.ov-card #ovAlt :is(.ov-rule,.ov-spd,.ov-chart,.ov-end){display:none}
body.ov-card.ov-free #ovAlt .ov-prog{visibility:hidden}
body.ov-minimal #ovAlt{grid-template-columns:auto auto;justify-content:space-between;padding:0 16px}
body.ov-minimal #ovAlt .ov-power b{font-size:36px}
body.ov-minimal #ovAlt .ov-power span{display:none}
body.ov-minimal #ovAlt .ov-big{align-items:flex-end;gap:2px}
body.ov-minimal #ovAlt .ov-big b{font-size:24px}
body.ov-minimal #ovAlt :is(.ov-rule,.ov-cad,.ov-hr,.ov-spd,.ov-chart,.ov-end,.ov-end2,.ov-prog){display:none}
@media(max-width:900px){body.ov-banner #ovAlt .ov-spd{display:none}body.ov-banner #ovAlt{grid-template-columns:minmax(110px,auto) minmax(120px,auto) 1px auto auto minmax(80px,1fr) minmax(90px,auto)}}
#overlayLayoutNext{white-space:nowrap}
#ovCoach{display:none;position:fixed;z-index:50;left:0;right:0;bottom:0;box-sizing:border-box;padding:10px 16px;background:#0f3a40;border:0 solid #3f7a80;border-top-width:2px;
 color:#f1f5f9;font:700 17px/1.25 "Instrument Sans",system-ui,sans-serif;overflow:hidden}
body.ov-coach #ovCoach{display:flex;align-items:center}
/* Same colors as the ride screen: blue for what's next, green for done, amber for under target. */
body[data-coach-kind=preview] #ovCoach,body[data-coach-kind=intro] #ovCoach{background:#173a52;border-color:#3e6e92}
body[data-coach-kind=done] #ovCoach,body[data-coach-kind=complete] #ovCoach{background:#0d4a3c;border-color:#2f8a6f}
body[data-coach-kind=nudge] #ovCoach{background:#4a3a12;border-color:#9b7b2a}
body.ov-coach.ov-banner #ovCoach{left:auto;top:0;width:min(48%,560px);border-top-width:0;border-left-width:2px;font-size:19px}
body.ov-coach.ov-card #ovCoach{height:72px;font-size:16px}
body.ov-coach:not(.ov-alt) #ovCoach{height:76px;font-size:18px}
body.ov-minimal #ovCoach{display:none!important}
`;

const MARKUP='<div class="ov-power"><b><span data-o="power" style="display:inline;font:inherit;color:inherit">–</span><i>W</i></b><span data-o="sub"></span></div>'+
 '<div class="ov-big"><b data-o="big"></b><span data-o="bigLab"></span></div><div class="ov-rule" aria-hidden="true"></div>'+
 '<div class="ov-cad"><b data-o="cad"></b><span>Cadence</span></div><div class="ov-hr"><b data-o="hr"></b><span>Heart rate</span></div>'+
 '<div class="ov-spd"><b data-o="spd"></b><span>Speed, mph</span></div><div class="ov-chart" data-o="chart" aria-hidden="true"></div>'+
 '<div class="ov-end"><b data-o="end"></b><span data-o="endLab"></span></div><div class="ov-end2"><b data-o="end2"></b><span data-o="end2Lab"></span></div>'+
 '<div class="ov-prog" aria-hidden="true"><div data-o="prog"></div></div>';

const current=(doc:Document):OverlayLayout=>(['banner','card','minimal'].find(k=>doc.body.classList.contains('ov-'+k)) as OverlayLayout)||'full';
export function overlayUsesAltLayout(doc:Document){return doc.body.classList.contains('ov-alt');}

/**
 * Add the compact layouts to a freshly opened Classic overlay window. Clicking a
 * compact layout, or the "Layout" button on the full dashboard, moves to the next
 * one and resizes the window; the click inside the window allows the resize.
 */
export function installOverlayLayouts(pip:Window,onChange:()=>void){
 const doc=pip.document;
 const style=doc.createElement('style');style.textContent=CSS;doc.head.append(style);
 const alt=doc.createElement('button');alt.id='ovAlt';alt.type='button';alt.title='Click for the next layout';
 alt.setAttribute('aria-label','Ride overlay. Click for the next layout.');alt.innerHTML=MARKUP;doc.body.append(alt);
 const next=doc.createElement('button');next.id='overlayLayoutNext';next.type='button';next.textContent='Layout';
 next.setAttribute('aria-label','Next overlay layout');
 doc.getElementById('overlayActions')?.prepend(next);
 const coach=doc.createElement('div');coach.id='ovCoach';coach.setAttribute('aria-live','polite');doc.body.append(coach);
 const cycle=()=>{
  const list=OVERLAY_LAYOUTS.map(([k])=>k),layout=list[(list.indexOf(current(doc))+1)%list.length];
  saveOverlayLayout(layout);applyOverlayLayout(pip,layout,true);onChange();
 };
 alt.addEventListener('click',cycle);next.addEventListener('click',cycle);
}

/** Switch the window to a layout. Resizing needs a click inside the window, so it is optional. */
export function applyOverlayLayout(pip:Window,layout:OverlayLayout,resize:boolean){
 const body=pip.document.body,classic=body.dataset.rideExperience!=='survival'&&body.dataset.rideExperience!=='pedalkin';
 const use=classic?layout:'full';
 for(const k of ALT)body.classList.toggle('ov-'+k,use===k);
 body.classList.toggle('ov-alt',use!=='full');
 // Inline !important so the full dashboard's own !important styles can't show through.
 const content=pip.document.getElementById('overlayContent'),alt=pip.document.getElementById('ovAlt');
 if(content){if(use==='full')content.style.removeProperty('display');else content.style.setProperty('display','none','important');}
 if(alt)alt.style.setProperty('display',use==='full'?'none':'grid','important');
 if(use==='full')body.style.removeProperty('padding');else body.style.setProperty('padding','0','important');
 if(!resize)return;
 const size=overlaySize(use,pip.screen.availWidth);
 const height=use==='full'&&body.classList.contains('expanded')?315:size.height;
 try{pip.resizeTo(size.width+(pip.outerWidth-pip.innerWidth),height+(pip.outerHeight-pip.innerHeight));}catch{/* The window keeps its size; the layout still fits it. */}
}

export type OverlayData={power:number|null;workout:WorkoutSnapshot|null;cadence:string;heartRate:string;speed:string;
 grade:number;gradeColor:string;remaining:string;chart:string;climb:ClimbStatus};

/** Fill the compact layouts with the latest ride numbers. */
export function renderOverlayLayouts(doc:Document,d:OverlayData){
 const alt=doc.getElementById('ovAlt');if(!alt)return;
 if(doc.body.dataset.rideExperience!=='classic'){if(doc.body.classList.contains('ov-alt')&&doc.defaultView)applyOverlayLayout(doc.defaultView,'full',false);return;}
 if(!doc.body.classList.contains('ov-alt')&&savedOverlayLayout()!=='full'&&doc.defaultView)applyOverlayLayout(doc.defaultView,savedOverlayLayout(),false); // Back in Classic after another mode.
 // Full sentence on the full dashboard; just the first one on the banner and card.
 const full=!doc.body.classList.contains('ov-alt'),said=doc.body.dataset.rideExperience==='classic'?(full?d.workout?.coach:d.workout?.coachShort)||'':'',toast=doc.getElementById('ovCoach');
 if(said)doc.body.dataset.coachKind=d.workout?.coachKind||'';else delete doc.body.dataset.coachKind;
 if(toast&&toast.textContent!==said)toast.textContent=said;
 doc.body.classList.toggle('ov-coach',!!said);
 if(!doc.body.classList.contains('ov-alt'))return;
 const set=(key:string,value:string,color?:string)=>{const el=alt.querySelector<HTMLElement>('[data-o="'+key+'"]');if(!el)return;if(el.textContent!==value)el.textContent=value;if(color!==undefined)el.style.color=color;};
 const w=d.workout,watts=d.power===null?null:Math.round(d.power),target=w&&!w.done?w.target:null;
 alt.dataset.near=target===null||watts===null?'none':Math.abs(watts-target)<=target*.05?'on':'off';
 doc.body.classList.toggle('ov-free',!w);
 const grade=d.grade.toFixed(1)+'%';
 set('power',watts===null?'–':String(watts));
 set('sub',w?(w.done?'Workout complete':target===null?'Free interval':'Target '+target+' W'):'Power');
 if(w){set('big',w.done?'Done':w.remaining,'#f1f5f9');set('bigLab',w.name);}
 else{set('big',grade,d.gradeColor);set('bigLab',doc.body.classList.contains('ov-banner')?d.climb.text:d.climb.short);}
 set('cad',d.cadence);set('hr',d.heartRate||'–');set('spd',d.speed);
 if(w){set('end',grade,d.gradeColor);set('endLab',d.climb.text);set('end2',grade,d.gradeColor);set('end2Lab',d.climb.short);}
 else{set('end',d.remaining,'#f1f5f9');set('endLab','Miles left');set('end2',d.speed,'#f1f5f9');set('end2Lab','Speed, mph');}
 const prog=alt.querySelector<HTMLElement>('[data-o="prog"]');if(prog)prog.style.width=Math.round((w?.progress??0)*100)+'%';
 const chart=alt.querySelector<HTMLElement>('[data-o="chart"]');
 if(chart&&doc.body.classList.contains('ov-banner')&&chart.dataset.src!==d.chart){chart.dataset.src=d.chart;chart.innerHTML=d.chart;}
 alt.setAttribute('aria-label','Ride overlay: '+(watts===null?'no power':watts+' watts')+', '+(w?w.remaining+' left in '+w.name:'grade '+grade)+', '+d.climb.text+'. Click for the next layout.');
}

/** The picker under Classic's Overlay button on the ride screen. */
export function mountOverlayPicker(button:HTMLElement,open:()=>void){
 const panel=document.createElement('div');panel.className='overlay-picker';panel.hidden=true;
 panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Always-on-top overlay');
 panel.innerHTML='<h3>Always-on-top overlay</h3><div class="overlay-picker-grid">'+OVERLAY_LAYOUTS.map(([k,name])=>
  '<button type="button" data-layout="'+k+'" aria-pressed="false"><span class="op-thumb op-'+k+'" aria-hidden="true"><span></span></span>'+name+'</button>').join('')+
  '</div><p>Pick a layout to open the overlay. Click the overlay itself to switch layouts while you ride.</p>';
 document.body.append(panel);
 // Fixed to the page so the profile panel's clipping never cuts it off.
 let anchor:HTMLElement=button;
 // Below the button, or above it when there isn't room below.
 const place=()=>{const b=anchor.getBoundingClientRect(),h=panel.offsetHeight||330,up=b.bottom+8+h>window.innerHeight&&b.top-8-h>=0;
  panel.style.top=Math.round(up?b.top-8-h:b.bottom+8)+'px';panel.style.right=Math.max(8,Math.round(window.innerWidth-b.right))+'px';};
 const refresh=()=>{const saved=savedOverlayLayout();panel.querySelectorAll<HTMLButtonElement>('[data-layout]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.layout===saved)));};
 const close=()=>{panel.hidden=true;button.setAttribute('aria-expanded','false');};
 panel.addEventListener('click',event=>{
  const pick=(event.target as HTMLElement).closest<HTMLButtonElement>('[data-layout]');
  // One click: remember the layout and open the overlay in it (the click allows the new window).
  if(pick){saveOverlayLayout(pick.dataset.layout as OverlayLayout);refresh();close();open();}
 });
 // composedPath sees through the workout panel's shadow root, where the second Overlay button lives.
 document.addEventListener('click',event=>{const path=event.composedPath();if(!panel.hidden&&!path.includes(panel)&&!path.includes(button)&&!path.includes(anchor))close();});
 window.addEventListener('resize',()=>{if(!panel.hidden)place();});
 document.addEventListener('scroll',()=>{if(!panel.hidden)place();},true);
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!panel.hidden){close();anchor.focus();}});
 button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-expanded','false');
 return {
  toggle(from?:HTMLElement){const next=from||button,moved=!panel.hidden&&next!==anchor;anchor=next;refresh();panel.hidden=moved?false:!panel.hidden;place();button.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)panel.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus();},
  close
 };
}
