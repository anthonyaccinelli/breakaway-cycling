import './trainer-calibration.css';

// Spin-down calibration over the standard Bluetooth Fitness Machine Service (FTMS).
// The trainer does the measuring and stores the result itself; this only asks it to start
// (Spin Down Control, opcode 0x13) and relays what it reports (Machine Status 0x14).
export const SPIN_DOWN_START=[0x13,0x01];
export const SPIN_DOWN_IGNORE=[0x13,0x02];
const MPH_PER_KMH=0.621371;
// Used only when the trainer doesn't say how fast to go (23 mph is Kinetic's own figure).
const DEFAULT_TARGET_KMH=37;
const SPEED_UP_LIMIT_MS=180_000;
const COAST_LIMIT_MS=150_000;
const STOPPED_LIMIT_MS=15_000;

// Fitness Machine Feature (0x2ACC): the second 32 bits are target settings; bit 15 is spin-down.
export function supportsSpinDown(v:DataView):boolean|null{
 return v.byteLength>=8?!!(v.getUint32(4,true)&(1<<15)):null;
}
export function parseSpinDownResponse(v:DataView|null):{ok:boolean;result:number|null;targetKmh:number|null}{
 if(!v||v.byteLength<3||v.getUint8(0)!==0x80||v.getUint8(1)!==0x13)return {ok:false,result:null,targetKmh:null};
 const result=v.getUint8(2);
 let targetKmh:number|null=null;
 if(result===1&&v.byteLength>=7){
  const target=Math.max(v.getUint16(3,true),v.getUint16(5,true))/100;
  if(target>=10&&target<=70)targetKmh=target;
 }
 return {ok:result===1,result,targetKmh};
}
export type SpinDownEvent={kind:'requested'|'success'|'error'|'stop';seconds:number|null};
export function parseSpinDownStatus(v:DataView):SpinDownEvent|null{
 if(v.byteLength<2||v.getUint8(0)!==0x14)return null;
 const kind=({1:'requested',2:'success',3:'error',4:'stop'} as const)[v.getUint8(1) as 1|2|3|4];
 if(!kind)return null;
 // Kinetic adds the measured spin-down time in milliseconds to its result.
 const ms=(kind==='success'||kind==='error')&&v.byteLength>=4?v.getUint16(2,true):0;
 return {kind,seconds:ms>0?ms/1000:null};
}

export type CalibrationPhase='speedup'|'coast'|'done'|'failed';
export type CalibrationFailure='rejected'|'no-response'|'trainer-error'|'too-slow'|'no-result'|'disconnected';
export class SpinDownSession{
 phase:CalibrationPhase='speedup';
 failure:CalibrationFailure|null=null;
 seconds:number|null=null;
 speedKmh:number|null=null;
 pedaledWhileCoasting=false;
 readonly goalKmh:number;
 private readonly holdMs:number;
 private phaseAt:number;
 private atGoalSince:number|null=null;
 private lastSpeedAt:number;
 private stoppedSince:number|null=null;
 private peak=0;
 private lowest=Infinity;
 constructor(targetKmh:number|null,now:number){
  this.goalKmh=targetKmh??DEFAULT_TARGET_KMH;
  this.holdMs=targetKmh?1000:4000;
  this.phaseAt=this.lastSpeedAt=now;
 }
 get active(){return this.phase==='speedup'||this.phase==='coast';}
 fail(reason:CalibrationFailure){if(this.active){this.phase='failed';this.failure=reason;}}
 private coast(now:number){this.phase='coast';this.phaseAt=now;this.peak=this.speedKmh??0;this.lowest=Infinity;this.stoppedSince=null;}
 speed(kmh:number,now:number){
  if(!this.active)return;
  this.speedKmh=kmh;this.lastSpeedAt=now;
  if(this.phase==='speedup'){
   // Not every trainer announces "stop pedaling", so reaching its target speed also counts.
   if(kmh<this.goalKmh)this.atGoalSince=null;
   else{this.atGoalSince??=now;if(now-this.atGoalSince>=this.holdMs)this.coast(now);}
   return;
  }
  this.peak=Math.max(this.peak,kmh);
  if(kmh<this.peak-3)this.lowest=Math.min(this.lowest,kmh);
  if(kmh>this.lowest+3)this.pedaledWhileCoasting=true;
 }
 status(event:SpinDownEvent,now:number){
  if(!this.active)return;
  if(event.kind==='stop'){if(this.phase==='speedup')this.coast(now);}
  else if(event.kind==='success'){this.phase='done';this.seconds=event.seconds;}
  else if(event.kind==='error'){this.seconds=event.seconds;this.fail('trainer-error');}
 }
 tick(now:number){
  if(this.phase==='speedup'&&now-this.phaseAt>SPEED_UP_LIMIT_MS)this.fail('too-slow');
  if(this.phase!=='coast')return;
  // Some trainers go quiet once the flywheel stops, so silence counts as stopped.
  const stopped=(this.speedKmh??0)<1||now-this.lastSpeedAt>5000;
  if(!stopped)this.stoppedSince=null;else this.stoppedSince??=now;
  if(now-this.phaseAt>COAST_LIMIT_MS||(this.speedKmh!==null&&this.stoppedSince!==null&&now-this.stoppedSince>STOPPED_LIMIT_MS))this.fail('no-result');
 }
}

type Host={
 trainer():{id:string;name:string}|null;
 connected():boolean;
 controlGranted():boolean;
 riding():boolean;
 supported():boolean|null;
 send(bytes:number[]):Promise<DataView|null>;
 prepare():Promise<unknown>;
 finished():Promise<unknown>;
};
const STORE='breakaway-trainer-calibration-v1';
type Saved=Record<string,{at:number;seconds:number|null}>;
function readSaved():Saved{try{const x=JSON.parse(localStorage.getItem(STORE)||'{}');return x&&typeof x==='object'?x:{};}catch{return {};}}
const isKinetic=(name:string)=>/kinetic|\br1\b/i.test(name);
const day=(at:number)=>new Date(at).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});

export function mountTrainerCalibration(card:HTMLElement,host:Host){
 const button=document.createElement('button');
 button.type='button';button.id='calibrateTrainer';button.className='trainer-calibrate-button';
 card.append(button);
 const dialog=document.createElement('dialog');
 dialog.className='trainer-calibration';dialog.setAttribute('aria-labelledby','trainerCalibrationTitle');
 dialog.innerHTML='<p class="tc-device"></p><h2 id="trainerCalibrationTitle" aria-live="assertive"></h2><p class="tc-text"></p><ol class="tc-steps" hidden></ol><div class="tc-speed" hidden><strong></strong><span></span><div class="tc-bar"><i></i></div></div><p class="tc-note" role="status"></p><div class="tc-actions"><button type="button" class="tc-go"></button><button type="button" class="tc-close"></button></div>';
 document.body.append(dialog);
 const q=<T extends HTMLElement=HTMLElement>(s:string)=>dialog.querySelector<T>(s)!;
 const go=q<HTMLButtonElement>('.tc-go'),close=q<HTMLButtonElement>('.tc-close');
 let session:SpinDownSession|null=null,starting=false,run=0,timer=0;
 let warmMs=0,warmAt=0,recorded=false;

 const mph=(kmh:number)=>(kmh*MPH_PER_KMH).toFixed(1);
 const set=(s:string,text:string)=>{const el=q(s);if(el.textContent!==text)el.textContent=text;el.hidden=!text;};
 function failureText():[string,string]{
  const name=host.trainer()?.name||'The trainer';
  switch(session?.failure){
   case 'rejected':return ['This trainer said no',name+' turned down the calibration request. It may calibrate itself, or only accept calibration from its maker’s app. Close other trainer apps and try once more.'];
   case 'no-response':return ['No answer from the trainer','Close any other app using '+name+', unplug it for 30 seconds, reconnect, and try again.'];
   case 'trainer-error':return ['Calibration didn’t take',(session.pedaledWhileCoasting?'It looks like the pedals were still turning during the coast. ':'')+(session.seconds?'The trainer measured '+session.seconds.toFixed(2)+' s and rejected it. ':'The trainer rejected that coast-down. ')+'Warm up a little longer, then try again without touching the pedals or brakes.'];
   case 'too-slow':return ['Didn’t reach the target speed','Shift to a harder gear and build up to '+mph(session.goalKmh)+' mph.'];
   case 'disconnected':return ['Trainer disconnected','Reconnect it, then start calibration again.'];
   default:return ['No result from the trainer','It coasted down but never reported a result, so treat it as not calibrated. Try again.'];
  }
 }
 function refreshButton(){
  const on=host.connected()&&host.controlGranted();
  const saved=on?readSaved()[host.trainer()?.id||'']:undefined;
  button.disabled=!on||host.riding();
  const text=!on?'Connect trainer to calibrate':host.riding()?'Finish ride to calibrate':saved?'Recalibrate · last '+day(saved.at):'Calibrate trainer';
  if(button.textContent!==text)button.textContent=text;
 }
 function render(){
  refreshButton();
  if(!dialog.open)return;
  const trainer=host.trainer(),name=trainer?.name||'Trainer',kinetic=isKinetic(name);
  const phase=session?.phase??(starting?'starting':'intro');
  dialog.dataset.phase=phase;
  set('.tc-device',name);
  const speedBox=q('.tc-speed');speedBox.hidden=phase!=='speedup'&&phase!=='coast';
  const steps=q('.tc-steps');steps.hidden=phase!=='intro';
  go.hidden=phase!=='intro'&&phase!=='failed'&&phase!=='done';
  go.disabled=!host.connected()||!host.controlGranted();
  close.textContent=phase==='starting'||session?.active?'Cancel':'Close';
  close.hidden=phase==='done';
  let title='',text='',note='';
  if(phase==='intro'||phase==='starting'){
   const first=kinetic&&!readSaved()[trainer?.id||''];
   const need=first?20:10,ridden=Math.floor(warmMs/60_000);
   title=phase==='starting'?'Starting…':'Calibrate your trainer';
   text='A cold trainer calibrates wrong, so warm up first.';
   const list=[
    'Pedal for '+need+' minutes'+(first?': 10 easy, then 10 brisk.':'.'),
    'Press Start, then speed up until the screen says stop.',
    'Stop pedaling and let it coast to a full stop. Don’t brake.'
   ];
   if(steps.childElementCount!==list.length||steps.firstElementChild?.textContent!==list[0])steps.replaceChildren(...list.map(x=>{const li=document.createElement('li');li.textContent=x;return li;}));
   note=host.supported()===false?'This trainer doesn’t list calibration as a feature. Many newer trainers calibrate themselves. You can still try.':ridden>=need?'✓ Warmed up: '+ridden+' min pedaled':'Pedaled since this page opened: '+ridden+' of '+need+' min';
   go.textContent=ridden>=need?'Start':'Start now';
  }else if(phase==='speedup'){
   title='Speed up to '+mph(session!.goalKmh)+' mph';text='Build up smoothly. Shift harder if you spin out.';
  }else if(phase==='coast'){
   title='STOP PEDALING';text='Feet still, no brakes. Wait for the full stop.';
   note=session!.pedaledWhileCoasting?'Speed went back up. Keep your feet still.':'';
  }else if(phase==='done'){
   title='✓ Trainer calibrated';
   text=(session!.seconds?'Spin-down time: '+session!.seconds.toFixed(2)+' s. ':'')+'The trainer confirmed it.';
   note=kinetic?'The R1 remembers this for other apps too. Redo it every few months.':'Redo it if you move the trainer or power readings look off.';
   go.textContent='Done';
  }else{[title,text]=failureText();go.textContent='Try again';}
  if(session?.active){
   const kmh=session.speedKmh;
   q('.tc-speed strong').textContent=kmh===null?'—':mph(kmh);
   q('.tc-speed span').textContent='mph';
   q<HTMLElement>('.tc-bar i').style.width=Math.min(100,100*(kmh??0)/session.goalKmh)+'%';
  }
  set('#trainerCalibrationTitle',title);set('.tc-text',text);set('.tc-note',note);
  if(phase==='done'&&!recorded&&trainer){
   recorded=true;
   try{localStorage.setItem(STORE,JSON.stringify({...readSaved(),[trainer.id]:{at:Date.now(),seconds:session!.seconds}}));}catch{}
   refreshButton();
  }
 }
 function update(){
  const was=session?.active;
  session?.tick(performance.now());
  settle(was);
  render();
 }
 // When a run ends by itself, hand normal resistance control back to the app.
 function settle(was:boolean|undefined){if(was&&!session?.active&&host.connected())void host.finished();}
 async function begin(){
  const mine=++run;
  session=null;starting=true;recorded=false;render();
  await host.prepare();
  if(mine!==run)return;
  // Listen before asking: a status can arrive ahead of the reply.
  const early=session=new SpinDownSession(null,performance.now());
  const reply=parseSpinDownResponse(await host.send(SPIN_DOWN_START));
  if(mine!==run)return;
  starting=false;
  if(!host.connected())early.fail('disconnected');
  else if(!reply.ok)early.fail(reply.result===null?'no-response':'rejected');
  else if(early.phase==='speedup'&&reply.targetKmh){
   const speed=early.speedKmh;
   session=new SpinDownSession(reply.targetKmh,performance.now());
   if(speed!==null)session.speed(speed,performance.now());
  }
  settle(true);
  render();
 }
 function cancel(){
  const abort=starting||session?.active;
  run++;starting=false;session=null;
  window.clearInterval(timer);
  if(dialog.open)dialog.close();
  if(abort&&host.connected())void host.send(SPIN_DOWN_IGNORE).then(()=>host.finished());
  refreshButton();
 }
 button.addEventListener('click',()=>{
  if(button.disabled)return;
  session=null;dialog.showModal();render();
  window.clearInterval(timer);timer=window.setInterval(update,250);
 });
 go.addEventListener('click',()=>{if(session?.phase==='done')cancel();else void begin();});
 close.addEventListener('click',cancel);
 dialog.addEventListener('cancel',e=>{e.preventDefault();cancel();});
 refreshButton();window.setInterval(refreshButton,1000);
 return {
  busy:()=>dialog.open,
  telemetry(kmh:number|null,cadence:number){
   const now=performance.now();
   if(cadence>=30||(kmh??0)>8){if(warmAt)warmMs+=Math.min(3000,now-warmAt);warmAt=now;}else warmAt=0;
   if(kmh!==null&&session?.active){const was=true;session.speed(kmh,now);settle(was);render();}
  },
  status(v:DataView){
   const event=parseSpinDownStatus(v);
   if(!event||!session?.active)return;
   session.status(event,performance.now());settle(true);render();
  },
  disconnected(){if(starting||session?.active){starting=false;run++;session??=new SpinDownSession(null,performance.now());session.fail('disconnected');}render();}
 };
}
