import './workout-builder.css';
import UI_CSS from './workout-builder-ui.css?inline';
import {
 LIMITS,READY_MADE,RAMP_ID,WorkoutSession,clock,deleteWorkout,newWorkout,isReadyMade,rampTest,recordFtpTest,savedWorkouts,saveWorkout,
 targetWatts,toRide,workoutProblem,workoutSeconds
} from './workouts';
import type {Block,Control,RepeatBlock,Segment,Workout} from './workouts';

/** Workout Builder: Classic's structured workouts. Opened from the 01 Route screen. */
export type WorkoutBridge={
 makeRoute(durationSeconds:number,structured:boolean):void;
 getTrainer():{mode:string;watts:number};
 setMode(mode:string):void;
 setTarget(watts:number):void;
 isRiding():boolean;
 getFtp():number;
 setFtp(watts:number):void;
 openDevices():void;
};
export type WorkoutSnapshot={name:string;control:Control;remaining:string;target:number;done:boolean};

const RESTORE_KEY='breakaway.workouts.trainer-restore.v1';
const escape=(value:string)=>value.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const zone=(s:Segment)=>{const mid=(s.low+s.high)/2;return mid<.6?'easy':mid<.76?'endurance':mid<.95?'tempo':mid<1.06?'threshold':'hard';};
function chart(segments:Segment[],progress:number|null=null):string{
 const total=segments.reduce((sum,s)=>sum+s.minutes,0)||1,top=Math.max(1.2,...segments.map(s=>s.high));
 return '<div class="wb-chart" aria-hidden="true">'+segments.map(s=>
  '<i data-zone="'+zone(s)+'" style="flex:'+s.minutes+' 1 0;height:'+((s.low+s.high)/2/top*100).toFixed(1)+'%"></i>').join('')+
  (progress===null?'':'<b style="left:'+(Math.min(1,progress)*100).toFixed(2)+'%"></b>')+'</div>';
}

/** The site's global rules are full of !important, so each piece lives in its own shadow root. */
function isolate(id:string,...content:HTMLElement[]):{host:HTMLElement;root:ShadowRoot}{
 const host=document.createElement('div');if(id)host.id=id;
 const root=host.attachShadow({mode:'open'}),style=document.createElement('style');
 style.textContent=UI_CSS;root.append(style,...content);
 return {host,root};
}

export function mountWorkoutBuilder(bridge:WorkoutBridge){
 let draft:Workout=structuredClone(READY_MADE[3]) as Workout;
 let selected=draft.id,ramp=false,control:Control='structured',message='';
 let session:WorkoutSession|null=null,readyMade=false;

 // ---- Builder dialog
 const dialog=document.createElement('dialog');
 dialog.className='wb-dialog';dialog.setAttribute('aria-labelledby','wbTitle');
 dialog.innerHTML='<div class="wb-shell"><header class="wb-head"><div><h2 id="wbTitle">Workout Builder</h2><p>Build your own intervals, or start from a ready-made workout.</p></div>'+
  '<label class="wb-ftp">Your FTP <input type="number" inputmode="numeric" min="50" max="1000" step="1" data-ftp> W</label>'+
  '<button type="button" class="wb-close" data-close>Close</button></header>'+
  '<div class="wb-body"><nav class="wb-list" aria-label="Workouts"></nav><section class="wb-editor" aria-label="Selected workout"></section></div>'+
  '<footer class="wb-foot"><div class="wb-control" role="group" aria-label="Trainer control">'+
  '<button type="button" data-control="structured">Trainer holds the target</button><button type="button" data-control="guided">I’ll match the target</button></div>'+
  '<p class="wb-message" role="status"></p><button type="button" class="wb-start" data-start>Start workout →</button></footer></div>';
 const builder=isolate('workoutBuilder',dialog);
 // Typing in the builder must not reach the ride's keyboard shortcuts.
 for(const type of ['keydown','keyup','keypress'])builder.host.addEventListener(type,event=>event.stopPropagation());
 document.body.append(builder.host);
 const part=<T extends HTMLElement>(selector:string)=>dialog.querySelector<T>(selector)!;
 const list=part('.wb-list'),editor=part('.wb-editor'),note=part('.wb-message'),ftpInput=part<HTMLInputElement>('[data-ftp]');
 const segments=()=>ramp?rampTest().segments:workoutProblem(draft)?[]:toRide(draft).segments;

 function item(id:string,name:string,category:string,parts:Segment[]){
  return '<button type="button" class="wb-item" data-pick="'+escape(id)+'" aria-pressed="'+(selected===id)+'"><strong>'+escape(name)+'</strong><span>'+
   escape(category)+', '+Math.round(parts.reduce((sum,s)=>sum+s.minutes,0))+' min</span>'+chart(parts)+'</button>';
 }
 function renderList(){
  const mine=savedWorkouts(localStorage),test=rampTest();
  list.innerHTML='<button type="button" class="wb-new" data-new>+ New workout</button><h3>Your workouts</h3>'+
   (mine.map(w=>item(w.id,w.name,w.category,toRide(w).segments)).join('')||'<p class="wb-empty">Workouts you save appear here.</p>')+
   '<h3>Ready-made</h3>'+READY_MADE.map(w=>item(w.id,w.name,w.category,toRide(w).segments)).join('')+
   item(test.id,test.name,test.category,test.segments);
 }
 const field=(label:string,key:string,value:number|string,index:number,attrs:string)=>
  '<label>'+label+'<input data-block="'+index+'" data-key="'+key+'" value="'+escape(String(Number.isNaN(value)?'':value))+'" '+attrs+'></label>';
 const mins='type="number" inputmode="decimal" min="'+LIMITS.minMinutes+'" max="'+LIMITS.maxMinutes+'" step="any"';
 const pct='type="number" inputmode="numeric" min="'+LIMITS.minPct+'" max="'+LIMITS.maxPct+'" step="1"';
 function blockRow(b:Block,i:number){
  const label=escape(b.name||'block');
  return '<li class="wb-block"><div class="wb-fields">'+field('Name','name',b.name,i,'type="text" maxlength="40"')+
   (b.kind==='repeat'?field('Repeats','count',b.count,i,'type="number" inputmode="numeric" min="1" max="'+LIMITS.maxCount+'" step="1"'):'')+
   field(b.kind==='repeat'?'Work min':'Minutes','minutes',b.minutes,i,mins)+field('% FTP','pct',b.pct,i,pct)+
   (b.kind==='repeat'?field('Rest min','restMinutes',b.restMinutes,i,mins)+field('Rest %','restPct',b.restPct,i,pct):'')+
   '<output data-watts="'+i+'"></output></div><div class="wb-rowtools">'+
   '<button type="button" data-move="-1" data-index="'+i+'" aria-label="Move '+label+' up"'+(i?'':' disabled')+'>↑</button>'+
   '<button type="button" data-move="1" data-index="'+i+'" aria-label="Move '+label+' down"'+(i<draft.blocks.length-1?'':' disabled')+'>↓</button>'+
   '<button type="button" data-remove="'+i+'" aria-label="Remove '+label+'">Remove</button></div></li>';
 }
 function renderEditor(){
  if(ramp){
   const test=rampTest();
   editor.innerHTML='<h3 class="wb-name">'+test.name+'</h3><div data-preview></div><p>'+test.description+'</p>'+
    '<p>Your result needs at least five steps after the warm-up. A test also counts toward Pedalborn’s Spire leaderboard for 8 weeks.</p>';
  }else{
   const own=draft.category==='Custom';
   editor.innerHTML='<label class="wb-namefield">Workout name<input type="text" maxlength="60" data-name value="'+escape(draft.name)+'"></label>'+
    '<div data-preview></div>'+(draft.description?'<p>'+escape(draft.description)+'</p>':'')+
    '<ol class="wb-blocks">'+draft.blocks.map(blockRow).join('')+'</ol>'+
    '<div class="wb-tools"><button type="button" data-add="steady">+ Steady block</button><button type="button" data-add="repeat">+ Intervals</button><span></span>'+
    (own&&draft.id?'<button type="button" class="wb-delete" data-delete>Delete</button>':'')+
    '<button type="button" data-save>'+(own&&draft.id?'Save changes':'Save to your workouts')+'</button></div>';
  }
  renderPreview();
 }
 function renderPreview(){
  const ftp=bridge.getFtp(),parts=segments(),problem=ramp?'':workoutProblem(draft);
  const preview=editor.querySelector<HTMLElement>('[data-preview]');
  if(preview&&parts.length)preview.innerHTML=chart(parts)+'<p class="wb-stats"><b>'+clock(parts.reduce((sum,s)=>sum+s.minutes*60,0))+'</b> total, <b>'+
   parts.length+'</b> intervals, up to <b>'+Math.max(...parts.map(s=>targetWatts(ftp,s)))+' W</b></p>';
  editor.querySelectorAll<HTMLElement>('[data-watts]').forEach(output=>{
   const b=draft.blocks[Number(output.dataset.watts)];
   const watts=(value:number)=>Number.isFinite(value)?Math.round(ftp*value/100)+' W':'–';
   output.textContent=b.kind==='repeat'?watts(b.pct)+' / '+watts(b.restPct):watts(b.pct);
  });
  if(builder.root.activeElement!==ftpInput)ftpInput.value=String(ftp);
  dialog.querySelectorAll<HTMLButtonElement>('[data-control]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.control===control)));
  const riding=bridge.isRiding();
  note.textContent=problem||(riding?'Finish your current ride before starting a workout.':message||'Starting replaces your route with one long enough for the workout.');
  note.classList.toggle('wb-problem',!!problem);
  part<HTMLButtonElement>('[data-start]').disabled=!!problem||riding;
 }
 function render(){renderList();renderEditor();}
 function pick(id:string){
  message='';selected=id;ramp=id===RAMP_ID;
  const found=[...savedWorkouts(localStorage),...READY_MADE].find(w=>w.id===id);
  if(found)draft=structuredClone(found) as Workout;
  render();
 }
 dialog.addEventListener('input',event=>{
  const input=event.target as HTMLInputElement;
  if(input===ftpInput){
   const value=Number(input.value);
   if(value>=50&&value<=1000){bridge.setFtp(Math.round(value));renderPreview();}
   return;
  }
  message='';
  if('name' in input.dataset)draft.name=input.value;
  else if(input.dataset.block!==undefined){
   const block=draft.blocks[Number(input.dataset.block)] as unknown as Record<string,unknown>,key=input.dataset.key!;
   block[key]=key==='name'?input.value:input.value.trim()===''?NaN:Number(input.value);
  }
  renderPreview();
 });
 ftpInput.addEventListener('blur',()=>{ftpInput.value=String(bridge.getFtp());});
 dialog.addEventListener('click',event=>{
  const b=(event.target as HTMLElement).closest('button');if(!b)return;
  const d=b.dataset;
  if('close' in d)dialog.close();
  else if('new' in d){draft=newWorkout();selected='';ramp=false;message='';render();editor.querySelector<HTMLInputElement>('[data-name]')?.select();}
  else if(d.pick)pick(d.pick);
  else if(d.control){control=d.control as Control;renderPreview();}
  else if(d.add){
   draft.blocks.push(d.add==='repeat'?{kind:'repeat',name:'Intervals',count:4,minutes:3,pct:105,restMinutes:3,restPct:50}:{kind:'steady',name:'Steady',minutes:10,pct:65});
   renderEditor();editor.querySelector<HTMLInputElement>('.wb-block:last-child input')?.focus();
  }
  else if(d.move){
   const from=Number(d.index),to=from+Number(d.move);
   [draft.blocks[from],draft.blocks[to]]=[draft.blocks[to],draft.blocks[from]];renderEditor();
   (editor.querySelector<HTMLButtonElement>('[data-move="'+d.move+'"][data-index="'+to+'"]:not(:disabled)')||editor.querySelector<HTMLButtonElement>('[data-index="'+to+'"]:not(:disabled)'))?.focus();
  }
  else if(d.remove){draft.blocks.splice(Number(d.remove),1);renderEditor();editor.querySelector<HTMLButtonElement>('[data-add]')?.focus();}
  else if('save' in d){
   try{
    draft=structuredClone(saveWorkout(localStorage,draft.category==='Custom'?draft:{...draft,id:'',category:'Custom'}));
    selected=draft.id;message='Saved.';
   }catch(error){message=error instanceof Error?error.message:'Could not save this workout.';}
   render();
  }
  else if('delete' in d){
   if(!window.confirm('Delete “'+draft.name+'”? This can’t be undone.'))return;
   deleteWorkout(localStorage,draft.id);pick(READY_MADE[0].id);
  }
  else if('start' in d)start();
 });

 // ---- Riding
 const hud=document.createElement('section');
 hud.className='wb-hud';hud.setAttribute('aria-label','Workout');
 hud.innerHTML='<div class="wb-hud-now"><span data-h="name"></span><strong data-h="left"></strong></div>'+
  '<div class="wb-hud-target"><span>Target</span><strong data-h="target"></strong></div><div class="wb-hud-chart" data-h="chart"></div>'+
  '<div class="wb-hud-next"><span data-h="next"></span><span data-h="total"></span></div>'+
  '<div class="wb-hud-tools"><button type="button" data-act="down" aria-label="Make targets 5% easier">−5%</button><button type="button" data-act="up" aria-label="Make targets 5% harder">+5%</button>'+
  '<button type="button" data-act="skip">Skip</button><button type="button" data-act="end">End workout</button></div>';
 const hudHost=isolate('workoutHud',hud).host;hudHost.hidden=true;document.body.append(hudHost);
 const show=(key:string,value:string)=>{const el=hud.querySelector<HTMLElement>('[data-h="'+key+'"]')!;if(el.textContent!==value)el.textContent=value;};
 let drawn='';
 function renderHud(){
  hudHost.hidden=!session;if(!session)return;
  const s=session,now=s.at(),over=s.done||s.ended,test=over?s.review().test:null;
  hud.classList.toggle('wb-hud-over',over);
  show('name',over?s.workout.name:now.segment.name);
  show('left',over?(s.done?'Workout complete':'Workout ended'):clock(now.remaining));
  show('target',over?'–':now.target+' W'+(s.adjust===1?'':' ('+(s.adjust>1?'+':'−')+Math.round(Math.abs(s.adjust-1)*100)+'%)'));
  show('next',over?(test?'Your new FTP: '+test.ftp+' W':'Keep riding, or finish your ride.'):now.next?'Next: '+now.next.name+', '+targetWatts(s.ftp,now.next,s.adjust)+' W':'Last interval');
  show('total',over?'':clock(s.total-s.elapsed)+' left');
  const key=s.workout.id+Math.floor(s.elapsed/s.total*400);
  if(key!==drawn){drawn=key;hud.querySelector('[data-h="chart"]')!.innerHTML=chart(s.workout.segments,s.elapsed/s.total);}
 }
 function sendTarget(){if(session&&!session.ended&&!session.done&&session.control==='structured')bridge.setTarget(session.at().target);}
 /** Stop holding watts the moment the workout is over, so the rider is never stuck in ERG. */
 function release(){if(session?.control==='structured')bridge.setMode('sim');}
 function restoreTrainer(){
  try{
   const before=JSON.parse(localStorage.getItem(RESTORE_KEY)||'null');
   if(!before)return;
   localStorage.removeItem(RESTORE_KEY);
   if(Number(before.watts)>=30)bridge.setTarget(Number(before.watts));
   if(['sim','erg','target'].includes(before.mode))bridge.setMode(before.mode);
  }catch{/* Keep the trainer in its current mode. */}
 }
 function record(){const test=session?.review().test;if(test)try{recordFtpTest(localStorage,test);}catch{/* Storage is full or blocked; the result still shows. */}}
 function stop(){if(!session||session.ended)return;const wasDone=session.done;session.ended=true;if(!wasDone){release();record();}renderHud();}
 function start(){
  if(bridge.isRiding()||(!ramp&&workoutProblem(draft)))return;
  clear();
  const workout=ramp?rampTest():toRide(draft);
  session=new WorkoutSession(workout,control,bridge.getFtp());drawn='';readyMade=!ramp&&isReadyMade(draft);
  try{localStorage.setItem(RESTORE_KEY,JSON.stringify(bridge.getTrainer()));}catch{/* Restoring the old mode is a convenience. */}
  bridge.makeRoute(workoutSeconds(workout),control==='structured');
  sendTarget();bridge.setMode(control==='structured'?'target':'sim');
  dialog.close();renderHud();bridge.openDevices();
 }
 function clear(){if(session){session=null;renderHud();}restoreTrainer();}
 hud.addEventListener('click',event=>{
  const act=(event.target as HTMLElement).closest('button')?.dataset.act;if(!act||!session)return;
  if(act==='end')stop();
  else if(act==='skip'){session.skip();if(session.done){release();record();}else sendTarget();}
  else{session.nudge(act==='up'?1:-1);sendTarget();}
  renderHud();
 });
 restoreTrainer(); // The page was closed during a workout: give the rider their own trainer mode back.

 return {
  open(){message='';render();if(!dialog.open)dialog.showModal();},
  get active(){return !!session;},
  tick(dt:number,watts:number,hasPower:boolean){
   if(!session||session.ended||session.done)return;
   if(session.tick(dt,watts,hasPower)){if(session.done){release();record();}else sendTarget();}
   renderHud();
  },
  /** The ride ended: returns a card for the ride summary and hands the trainer back. */
  finish():HTMLElement|null{
   if(!session)return null;
   stop();
   const s=session,r=s.review(),card=document.createElement('section');
   card.className='wb-review';
   card.innerHTML='<h3>'+escape(s.workout.name)+(r.complete?' complete':'')+'</h3><p>'+'Rode '+clock(s.elapsed)+' of '+clock(s.total)+
    (r.averageWatts===null?'':', '+r.averageWatts+' W average, '+r.inRangePercent+'% of the time on target')+'.</p>'+
    (r.test?'<p>Your best minute was '+r.test.bestMinute+' W, so your FTP is <strong>'+r.test.ftp+' W</strong>.</p><button type="button">Use '+r.test.ftp+' W as my FTP</button>'
     :s.isRamp?'<p>The test ended too early for a result. It needs at least five steps after the warm-up.</p>':'');
   const test=r.test;
   if(test)card.querySelector('button')!.addEventListener('click',event=>{bridge.setFtp(test.ftp);const b=event.currentTarget as HTMLButtonElement;b.disabled=true;b.textContent='FTP set to '+test.ftp+' W';});
   const host=isolate('',card).host;
   host.dataset.bonus=readyMade&&r.complete&&!s.skipped?'1':'0';
   clear();
   return host;
  },
  end(){clear();},
  snapshot():WorkoutSnapshot|null{
   if(!session||session.ended)return null;
   const now=session.at();
   return {name:session.done?session.workout.name:now.segment.name,control:session.control,remaining:clock(session.done?0:now.remaining),target:now.target,done:session.done};
  }
 };
}
