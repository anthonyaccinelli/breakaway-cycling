import './workout-builder.css';
import UI_CSS from './workout-builder-ui.css?inline';
import {readWorkout} from './workout-text';
import {LIBRARY_CATEGORIES,stress,intensity} from './workout-library';
import {COACH_TONES,COACH_TONE_KEY,WorkoutCoach,savedCoachTone,showSeconds,type CoachTone} from './workout-prompts';
import {readScreenshot} from './workout-screenshot';
import {
 LIMITS,READY_MADE,RAMP_ID,WorkoutSession,clock,deleteWorkout,newWorkout,isReadyMade,rampTest,recordFtpTest,savedWorkouts,saveWorkout,
 targetText,targetWatts,toRide,workoutProblem,workoutSeconds
} from './workouts';
import type {Block,Control,RepeatBlock,RideWorkout,Segment,Workout} from './workouts';

/** Workout Builder: Classic's structured workouts. Opened from the 01 Route screen. */
export type WorkoutBridge={
 /** The workout's own road: climbs for hard intervals, descents after, flat warm-up and cool-down (workout-route.ts). */
 makeRoute(durationSeconds:number,structured:boolean,workout?:RideWorkout):void;
 getTrainer():{mode:string;watts:number};
 setMode(mode:string):void;
 setTarget(watts:number):void;
 isRiding():boolean;
 getFtp():number;
 setFtp(watts:number):void;
 openDevices():void;
 /** Smoothed live power in watts, or null with no power meter. */
 getPower?():number|null;
 /** Open the overlay layout picker next to a button on the workout panel. */
 showOverlay?(anchor:HTMLElement):void;
 /** The workout just reached its end (not skipped to the end by Finish). The ride goes on. */
 onDone?():void;
};
export type WorkoutSnapshot={name:string;control:Control;remaining:string;target:number|null;done:boolean;
 /** Share of the current interval already ridden, 0–1. */progress:number;next:string;left:string;
 /** The coach's prompt while it is on screen, else empty; coachShort is its first sentence, for small overlays. */coach:string;coachShort:string;coachKind:string};

const RESTORE_KEY='breakaway.workouts.trainer-restore.v1';
const escape=(value:string)=>value.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const zone=(s:Segment)=>{if(s.free)return 'free';const mid=(s.low+s.high)/2;return mid<.6?'easy':mid<.76?'endurance':mid<.95?'tempo':mid<1.06?'threshold':'hard';};
/** workout-builder-ui.css has the same colours for the panel's chart. */
const ZONE_COLORS:Record<string,string>={easy:'#4a6f78',endurance:'#7db7ff',tempo:'#8f9dff',threshold:'#c08cff',hard:'#ff8fd0',free:'#8aa4a8'};
function chart(segments:Segment[],progress:number|null=null,current=-1):string{
 const total=segments.reduce((sum,s)=>sum+s.minutes,0)||1,top=Math.max(1.2,...segments.map(s=>s.high));
 return '<div class="wb-chart" aria-hidden="true">'+segments.map((s,i)=>
  '<i data-zone="'+zone(s)+'"'+(i===current?' data-now':'')+(progress!==null&&current>=0&&i<current?' data-past':'')+' style="flex:'+s.minutes+' 1 0;height:'+((s.low+s.high)/2/top*100).toFixed(1)+'%"></i>').join('')+
  (progress===null?'':'<b style="left:'+(Math.min(1,progress)*100).toFixed(2)+'%"></b>')+'</div>';
}

/**
 * A shorter prompt for overlays with little room. Up to 70 characters stays whole; longer ones keep the first sentence ("Rep 1 of 3 up next: 2 min at 300 W."),
 * the second too when the first is very short ("Go! 3 min at 300 W."), and the rep count when there is one.
 */
export function firstSentence(text:string):string{
 if(text.length<=70)return text; // short prompts stay whole
 const parts=(text.replace(/\b(\d)\.(\d)/g,'$1\u2024$2').match(/[^.!?]+[.!?]+(?=\s|$)|[^.!?]+$/g)||[text]).map(p=>p.trim().replace(/\u2024/g,'.'));
 let out=parts[0];
 if(out.length<25&&parts[1])out+=' '+parts[1];
 const count=parts.slice(1).find(p=>/^(That’s \d+ of \d+|Both done|All \d+ done)\.$/.test(p));
 if(count&&!out.includes(count))out+=' '+count;
 return out;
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
 dialog.innerHTML='<div class="wb-shell"><header class="wb-head"><div><h2 id="wbTitle">Workout Builder</h2><p>Type a workout, build one block by block, or start from a ready-made one.</p></div>'+
  '<label class="wb-ftp">Your FTP <input type="number" inputmode="numeric" min="50" max="1000" step="1" data-ftp> W</label>'+
  '<button type="button" class="wb-close" data-close>Close</button></header>'+
  '<div class="wb-body"><nav class="wb-list" aria-label="Workouts"></nav><div class="wb-main"><form class="wb-describe"><label for="wbDescribe">Describe your workout, or paste a screenshot of one</label><div class="wb-describe-row">'+
  '<textarea id="wbDescribe" rows="2" maxlength="1500" placeholder="10 min warm up at 130w, then 3x 8 min at 250w with 5 min free rest, 10 min free cooldown"></textarea><div class="wb-describe-buttons"><button type="submit">Build it</button><button type="button" data-shot>Add screenshot</button></div></div>'+
  '<input type="file" accept="image/*" data-shotfile hidden>'+
  '<div class="wb-read" role="status" hidden></div></form><section class="wb-editor" aria-label="Selected workout"></section>'+
  '<section class="wb-library" aria-labelledby="wbLibTitle" hidden><div class="wb-lib-head"><h3 id="wbLibTitle">Workout library</h3>'+
  '<input type="search" data-lib-search placeholder="Search workouts" aria-label="Search workouts"></div>'+
  '<div class="wb-chips" role="group" aria-label="Type of workout" data-lib-cats></div><div class="wb-chips" role="group" aria-label="Length" data-lib-lens></div>'+
  '<p class="wb-lib-count" role="status"></p><div class="wb-lib-grid"></div></section></div></div>'+
  '<footer class="wb-foot"><div class="wb-control" role="group" aria-label="Trainer control">'+
  '<button type="button" data-control="structured">Trainer holds the target</button><button type="button" data-control="guided">I’ll match the target</button></div>'+
  '<label class="wb-coach">Coach prompts <select data-coach>'+COACH_TONES.map(([k,label])=>'<option value="'+k+'">'+label+'</option>').join('')+'</select></label>'+
  '<p class="wb-message" role="status"></p><button type="button" class="wb-start" data-start>Start workout →</button></footer></div>';
 const builder=isolate('workoutBuilder',dialog);
 // Typing in the builder must not reach the ride's keyboard shortcuts.
 for(const type of ['keydown','keyup','keypress'])builder.host.addEventListener(type,event=>event.stopPropagation());
 document.body.append(builder.host);
 const part=<T extends HTMLElement>(selector:string)=>dialog.querySelector<T>(selector)!;
 const list=part('.wb-list'),editor=part('.wb-editor'),note=part('.wb-message'),describe=part<HTMLTextAreaElement>('#wbDescribe'),readNote=part('.wb-read'),ftpInput=part<HTMLInputElement>('[data-ftp]');
 const segments=()=>ramp?rampTest().segments:workoutProblem(draft)?[]:toRide(draft,bridge.getFtp()).segments;

 function item(id:string,name:string,category:string,parts:Segment[]){
  return '<button type="button" class="wb-item" data-pick="'+escape(id)+'" aria-pressed="'+(selected===id)+'"><strong>'+escape(name)+'</strong><span>'+
   escape(category)+', '+Math.round(parts.reduce((sum,s)=>sum+s.minutes,0))+' min</span>'+chart(parts)+'</button>';
 }
 // ---- Workout library
 let library=false,libCat='All',libLen='any',libQuery='';
 const LENGTHS:[string,string,(m:number)=>boolean][]=[['any','Any length',()=>true],['short','Under 45 min',m=>m<45],['mid','45–75 min',m=>m>=45&&m<=75],['long','Over 75 min',m=>m>75]];
 const libPart=part('.wb-library'),libGrid=part('.wb-lib-grid'),libCount=part('.wb-lib-count'),libSearch=part<HTMLInputElement>('[data-lib-search]');
 const chip=(attr:string,value:string,label:string,on:boolean)=>'<button type="button" '+attr+'="'+escape(value)+'" aria-pressed="'+on+'">'+escape(label)+'</button>';
 function renderLibrary(){
  const ftp=bridge.getFtp(),q=libQuery.trim().toLowerCase(),len=LENGTHS.find(l=>l[0]===libLen)!;
  part('[data-lib-cats]').innerHTML=['All',...LIBRARY_CATEGORIES].map(c=>chip('data-lib-cat',c,c,c===libCat)).join('');
  part('[data-lib-lens]').innerHTML=LENGTHS.map(([k,label])=>chip('data-lib-len',k,label,k===libLen)).join('');
  const found=READY_MADE.map(w=>({w,seg:toRide(w,ftp).segments})).map(x=>({...x,min:Math.round(x.seg.reduce((sum,s)=>sum+s.minutes,0))}))
   .filter(x=>(libCat==='All'||x.w.category===libCat)&&len[2](x.min)&&(!q||(x.w.name+' '+x.w.category+' '+x.w.description).toLowerCase().includes(q)));
  libCount.textContent=found.length?found.length+' workout'+(found.length===1?'':'s'):'No workouts match. Try another type or length.';
  libGrid.innerHTML=found.map(({w,seg,min})=>'<article class="wb-card"><div class="wb-card-chart">'+chart(seg)+'</div><h4>'+escape(w.name)+'</h4>'+
   '<p class="wb-card-meta">'+escape(w.category)+' · '+min+' min · TSS '+stress(seg)+' · IF '+intensity(seg).toFixed(2)+'</p><p>'+escape(w.description)+'</p>'+
   '<button type="button" data-pick="'+escape(w.id)+'" aria-label="Choose '+escape(w.name)+'">Choose</button></article>').join('');
 }
 function showLibrary(on:boolean){
  library=on;libPart.hidden=!on;editor.hidden=on;part('.wb-describe').hidden=on;
  list.querySelector('[data-library]')?.setAttribute('aria-pressed',String(on));
  if(on)renderLibrary();
 }
 libSearch.addEventListener('input',()=>{libQuery=libSearch.value;renderLibrary();});
 function renderList(){
  const mine=savedWorkouts(localStorage),test=rampTest();
  list.innerHTML='<button type="button" class="wb-new" data-new>+ New workout</button><h3>Your workouts</h3>'+
   (mine.map(w=>item(w.id,w.name,w.category,toRide(w,bridge.getFtp()).segments)).join('')||'<p class="wb-empty">Workouts you save appear here.</p>')+
   '<h3>Ready-made</h3><button type="button" class="wb-libbtn" data-library aria-pressed="'+library+'"><strong>Workout library</strong><span>'+READY_MADE.length+' workouts</span></button>'+
   item(test.id,test.name,test.category,test.segments);
 }
 const shown=(value:number|undefined)=>value===undefined||Number.isNaN(value)?'':String(value);
 const field=(label:string,key:string,value:string,index:number,attrs:string)=>
  '<label class="wb-f-'+key+'">'+label+'<input required data-block="'+index+'" data-key="'+key+'" value="'+escape(value)+'" '+attrs+'></label>';
 const mins='type="number" inputmode="decimal" min="'+LIMITS.minMinutes+'" max="'+LIMITS.maxMinutes+'" step="any"';
 const pct='type="number" inputmode="numeric" min="'+LIMITS.minPct+'" max="'+LIMITS.maxPct+'" step="any"';
 const watt='type="number" inputmode="numeric" min="'+LIMITS.minWatts+'" max="'+LIMITS.maxWatts+'" step="1"';
 /** % of FTP and watts sit side by side: type in either and the other follows. */
 function powerFields(b:Block,i:number,rest:boolean){
  const free=rest?(b as RepeatBlock).restFree:b.free,off=free?' disabled':'',key=rest?'rest':'';
  return field('% FTP',rest?'restPct':'pct','',i,pct+off)+field('Watts',rest?'restWatts':'watts','',i,watt+off)+
   '<label class="wb-check wb-f-free"><input type="checkbox" data-block="'+i+'" data-flag="'+(key?'restFree':'free')+'"'+(free?' checked':'')+'>Free</label>';
 }
 function blockRow(b:Block,i:number){
  const label=escape(b.name||'block'),repeats=b.kind==='repeat';
  return '<li class="wb-block"><div class="wb-fields">'+field('Name','name',b.name,i,'type="text" maxlength="40"')+
   (repeats?field('Repeats','count',shown(b.count),i,'type="number" inputmode="numeric" min="1" max="'+LIMITS.maxCount+'" step="1"'):'')+
   field('Minutes','minutes',shown(b.minutes),i,mins)+powerFields(b,i,false)+
   (repeats?'<div class="wb-resthead"><strong>Rest</strong><label class="wb-check"><input type="checkbox" data-block="'+i+'" data-flag="after"'+(b.between?'':' checked')+'>Also after the last one</label></div>'+
    field('Minutes','restMinutes',shown(b.restMinutes),i,mins)+powerFields(b,i,true):'')+
   '</div><div class="wb-rowtools">'+
   '<button type="button" data-move="-1" data-index="'+i+'" aria-label="Move '+label+' up"'+(i?'':' disabled')+'>↑</button>'+
   '<button type="button" data-move="1" data-index="'+i+'" aria-label="Move '+label+' down"'+(i<draft.blocks.length-1?'':' disabled')+'>↓</button>'+
   '<button type="button" data-remove="'+i+'" aria-label="Remove '+label+'">Remove</button></div></li>';
 }
 /** Keep each % / watts pair in step. The one the rider set is exact; the other is worked out from FTP. */
 function syncPower(ftp:number){
  editor.querySelectorAll<HTMLInputElement>('[data-key=pct],[data-key=watts],[data-key=restPct],[data-key=restWatts]').forEach(input=>{
   const b=draft.blocks[Number(input.dataset.block)] as RepeatBlock,rest=input.dataset.key!.startsWith('rest'),isWatts=/watts/i.test(input.dataset.key!);
   const watts=rest?b.restWatts:b.watts,share=rest?b.restPct:b.pct,free=rest?b.restFree:b.free,derived=!free&&isWatts===(watts===undefined);
   input.toggleAttribute('data-derived',derived);input.required=!derived;
   if(builder.root.activeElement===input)return;
   const value=free?NaN:isWatts?watts??ftp*share/100:watts===undefined?share:watts/ftp*100;
   input.value=Number.isFinite(value)?String(derived?Math.round(value):value):'';
  });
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
    '<p class="wb-hint">Type % FTP to follow your fitness, or watts for a number that stays put. Free means no target: ride how you like.</p>'+
    '<div class="wb-tools"><button type="button" data-add="steady">+ Steady block</button><button type="button" data-add="repeat">+ Intervals</button><span></span>'+
    (own&&draft.id?'<button type="button" class="wb-delete" data-delete>Delete</button>':'')+
    '<button type="button" data-save>'+(own&&draft.id?'Save changes':'Save to your workouts')+'</button></div>';
  }
  renderPreview();
 }
 function renderPreview(){
  const ftp=bridge.getFtp(),parts=segments(),problem=ramp?'':workoutProblem(draft);
  const preview=editor.querySelector<HTMLElement>('[data-preview]');
  if(preview)preview.innerHTML=!parts.length?'':chart(parts)+'<p class="wb-stats"><b>'+clock(parts.reduce((sum,s)=>sum+s.minutes*60,0))+'</b> total, <b>'+
   parts.length+'</b> interval'+(parts.length===1?'':'s')+(parts.some(s=>!s.free)?', up to <b>'+Math.max(...parts.filter(s=>!s.free).map(s=>targetWatts(ftp,s)))+' W</b>':'')+'</p>';
  if(!ramp)syncPower(ftp);
  if(builder.root.activeElement!==ftpInput)ftpInput.value=String(ftp);
  dialog.querySelectorAll<HTMLButtonElement>('[data-control]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.control===control)));
  const riding=bridge.isRiding();
  note.textContent=problem||(riding?'Finish your current ride before starting a workout.':message||'Starting replaces your route with one long enough for the workout.');
  note.classList.toggle('wb-problem',!!problem);
  part<HTMLButtonElement>('[data-start]').disabled=!!problem||riding;
 }
 function render(){renderList();renderEditor();}
 function pick(id:string){
  message='';selected=id;ramp=id===RAMP_ID;readNote.hidden=true;
  const found=[...savedWorkouts(localStorage),...READY_MADE].find(w=>w.id===id);
  if(found)draft=structuredClone(found) as Workout;
  render();showLibrary(false);
 }
 dialog.addEventListener('input',event=>{
  const input=event.target as HTMLInputElement;
  if(input===ftpInput){
   const value=Number(input.value);
   if(value>=50&&value<=1000){bridge.setFtp(Math.round(value));renderPreview();}
   return;
  }
  if(input.id==='wbDescribe'||input===shotFile||input===libSearch)return;
  message='';
  if('name' in input.dataset)draft.name=input.value;
  else if(input.dataset.block!==undefined){
   const at=input.dataset.block,block=draft.blocks[Number(at)] as unknown as Record<string,unknown>,key=input.dataset.key,flag=input.dataset.flag;
   if(flag){
    const name=flag==='after'?'between':flag,on=flag==='after'?!input.checked:input.checked;
    if(on)block[name]=true;else delete block[name];
    renderEditor();editor.querySelector<HTMLInputElement>('[data-block="'+at+'"][data-flag="'+flag+'"]')?.focus();
    return;
   }
   block[key!]=key==='name'?input.value:input.value.trim()===''?NaN:Number(input.value);
   if(key==='pct')delete block.watts;
   if(key==='restPct')delete block.restWatts;
  }
  renderPreview();
 });
 // Typed workouts
 let undo:{draft:Workout;selected:string;ramp:boolean}|null=null;
 function buildFromText(from:string[]=[],check=false){
  if(!describe.value.trim())return;
  const read=readWorkout(describe.value),skipped=read.unread.length?'I skipped “'+read.unread.join('”, “')+'”. ':'';
  readNote.hidden=false;
  if(!read.blocks.length){readNote.dataset.kind='ask';readNote.textContent='I couldn’t find any intervals in that. Try something like “10 min warm up, then 3 x 8 min at 250w with 4 min rest”.';return;}
  undo={draft,selected,ramp};
  draft={id:'',name:read.name,category:'Custom',description:'',blocks:read.blocks};selected='';ramp=false;message='';
  readNote.dataset.kind=read.questions.length||skipped||check?'ask':'ok';
  readNote.innerHTML='<span>'+escape((from.length?from.join(' ')+' ':'')+(read.questions.length?read.questions.join(' ')+' Fill in the highlighted '+(read.questions.length>1?'boxes':'box')+' below. ':'')+skipped)+
   (read.questions.length||skipped||check?'':'Built. Check it below, then save or start it.')+'</span><button type="button" data-undo>Undo</button>';
  render();
  const blank=editor.querySelector<HTMLInputElement>('.wb-fields input:invalid:not([data-derived])');
  if(blank){blank.scrollIntoView({block:'nearest'});blank.focus();}
 }
 // Screenshots: pasted anywhere in the builder, dropped on it, or chosen from a file.
 let reading=false;
 async function buildFromScreenshot(file:File|null|undefined){
  if(!file||reading)return;
  reading=true;readNote.hidden=false;readNote.dataset.kind='ok';readNote.textContent='Reading your screenshot… The first one takes a few seconds.';
  try{
   const shot=await readScreenshot(file);
   if(!dialog.open)return;
   if(!shot.text)throw Error('I couldn’t find a workout in that screenshot. Crop it to the list of steps, or type the workout above.');
   describe.value=shot.text;
   const doubt=shot.notes.some(n=>/check/i.test(n));
   buildFromText(['Read from your screenshot.',...shot.notes,...(shot.kind==='garmin'?[]:['Check the numbers below.'])],shot.kind!=='garmin'||doubt);
  }catch(error){readNote.dataset.kind='ask';readNote.textContent=error instanceof Error?error.message:'I couldn’t read that screenshot. Try again, or type the workout.';}
  finally{reading=false;}
 }
 const imageIn=(data:DataTransfer|null)=>Array.from(data?.files||[]).find(f=>f.type.startsWith('image/'));
 document.addEventListener('paste',event=>{const file=dialog.open?imageIn(event.clipboardData):null;if(file){event.preventDefault();void buildFromScreenshot(file);}});
 dialog.addEventListener('dragover',event=>{if(Array.from(event.dataTransfer?.types||[]).includes('Files'))event.preventDefault();});
 dialog.addEventListener('drop',event=>{if(!event.dataTransfer?.files.length)return;event.preventDefault();void buildFromScreenshot(imageIn(event.dataTransfer)||event.dataTransfer.files[0]);});
 const shotFile=part<HTMLInputElement>('[data-shotfile]');
 shotFile.addEventListener('change',()=>{const file=shotFile.files?.[0];shotFile.value='';void buildFromScreenshot(file);});
 part<HTMLFormElement>('.wb-describe').addEventListener('submit',event=>{event.preventDefault();buildFromText();});
 describe.addEventListener('keydown',event=>{if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){event.preventDefault();buildFromText();}});
 ftpInput.addEventListener('blur',()=>{ftpInput.value=String(bridge.getFtp());});
 // ---- Coach prompts
 let coachTone:CoachTone=savedCoachTone(localStorage);
 const coachSelect=part<HTMLSelectElement>('[data-coach]');coachSelect.value=coachTone;
 function setCoachTone(tone:CoachTone){coachTone=tone;coachSelect.value=tone;try{localStorage.setItem(COACH_TONE_KEY,tone);}catch{/* This session only. */}}
 coachSelect.addEventListener('change',()=>setCoachTone(coachSelect.value as CoachTone));
 dialog.addEventListener('click',event=>{
  const b=(event.target as HTMLElement).closest('button');if(!b)return;
  const d=b.dataset;
  if('undo' in d&&undo){({draft,selected,ramp}=undo);undo=null;message='';readNote.hidden=true;render();describe.focus();}
  else if('shot' in d)shotFile.click();
  else if('library' in d){showLibrary(!library);if(library)libSearch.focus();}
  else if(d.libCat!==undefined){libCat=d.libCat;renderLibrary();}
  else if(d.libLen!==undefined){libLen=d.libLen;renderLibrary();}
  else if('close' in d)dialog.close();
  else if('new' in d){showLibrary(false);draft=newWorkout();selected='';ramp=false;readNote.hidden=true;message='';render();editor.querySelector<HTMLInputElement>('[data-name]')?.select();}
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
 hud.innerHTML='<p class="wb-hud-coach" data-h="coach" aria-live="polite"></p><div class="wb-hud-power"><strong><b data-h="power">–</b><small>W</small></strong><span data-h="target"></span></div>'+
  '<div class="wb-hud-now"><strong data-h="left"></strong><span data-h="name"></span></div>'+
  '<div class="wb-hud-plan"><div class="wb-hud-chart" data-h="chart"></div><div class="wb-hud-next"><span data-h="next"></span><span data-h="total"></span></div></div>'+
  '<div class="wb-hud-tools"><button type="button" data-act="down" aria-label="Make targets 5% easier">−5%</button><button type="button" data-act="up" aria-label="Make targets 5% harder">+5%</button>'+
  '<button type="button" data-act="coach" data-h="coachbtn"></button><button type="button" data-act="overlay">Overlay</button><button type="button" data-act="skip">Skip</button><button type="button" data-act="end">End workout</button></div>';
 const hudHost=isolate('workoutHud',hud).host;hudHost.hidden=true;document.body.append(hudHost);
 const show=(key:string,value:string)=>{const el=hud.querySelector<HTMLElement>('[data-h="'+key+'"]')!;if(el.textContent!==value)el.textContent=value;};
 let drawn='',coach:WorkoutCoach|null=null,prompt:{text:string;kind:string;until:number}|null=null;
 /** Run the coach on the workout clock; prompts stay up for a set time on the wall clock (so a paused ride doesn't freeze one). */
 function listen(power:number|null){
  if(!session||!coach)return;
  const cue=coach.update(session.elapsed,{adjust:session.adjust,power});
  if(cue)prompt={text:cue.text,kind:cue.kind,until:performance.now()+showSeconds(cue)*1000};
 }
 function renderHud(){
  hudHost.hidden=!session;
  // Classic swaps the elevation profile for the workout while one is on.
  if(session)document.body.dataset.workout='on';else delete document.body.dataset.workout;
  // The ride screen's time left is the workout's, not the extra-long road under it.
  if(session&&!session.done&&!session.ended)document.body.dataset.workoutLeft=String(Math.max(0,Math.ceil(session.total-session.elapsed)));else delete document.body.dataset.workoutLeft;
  if(!session)return;
  hud.dataset.place='over'; // The coach's prompt sits right over the workout chart.
  const s=session,now=s.at(),over=s.done||s.ended,test=over?s.review().test:null;
  hud.classList.toggle('wb-hud-over',over);
  show('name',over?s.workout.name:now.segment.name);
  show('left',over?(s.done?'Workout complete':'Workout ended'):clock(now.remaining));
  show('target',over?'Workout over':now.target===null?'Free interval':'Target '+now.target+' W'+(s.adjust===1?'':' ('+(s.adjust>1?'+':'−')+Math.round(Math.abs(s.adjust-1)*100)+'%)'));
  const watts=bridge.getPower?.()??null;
  show('power',watts===null?'–':String(Math.round(watts)));
  // Mint within 5% of the target, amber when off it; plain white with no target.
  hud.dataset.near=over||now.target===null||watts===null?'none':Math.abs(watts-now.target)<=now.target*.05?'on':'off';
  show('next',over?(test?'Your new FTP: '+test.ftp+' W':'Keep riding, or finish your ride.'):now.next?'Next: '+now.next.name+', '+targetText(s.ftp,now.next,s.adjust):'Last interval');
  show('total',over?'':clock(s.total-s.elapsed)+' left in workout');
  const said=coachTone!=='off'&&prompt&&performance.now()<prompt.until?prompt.text:'';
  show('coach',said);hud.dataset.coach=said?prompt!.kind:'';
  show('coachbtn','Coach: '+COACH_TONES.find(t=>t[0]===coachTone)![1]);
  hud.querySelector<HTMLElement>('[data-act=overlay]')!.hidden=!bridge.showOverlay;
  const key=s.workout.id+Math.floor(s.elapsed/s.total*800)+':'+now.index;
  if(key!==drawn){drawn=key;hud.querySelector('[data-h="chart"]')!.innerHTML=chart(s.workout.segments,s.elapsed/s.total,over?-1:now.index);}
 }
 /** Trainer holds the interval's watts, or lets go (normal road feel) in a free interval. */
 function sendTarget(){
  if(!session||session.ended||session.done||session.control!=='structured')return;
  const target=session.at().target;
  if(target===null)bridge.setMode('sim');else{bridge.setTarget(target);bridge.setMode('target');}
 }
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
  const workout=ramp?rampTest():toRide(draft,bridge.getFtp());
  session=new WorkoutSession(workout,control,bridge.getFtp());drawn='';prompt=null;
  coach=new WorkoutCoach(workout,bridge.getFtp(),()=>coachTone);readyMade=!ramp&&isReadyMade(draft);
  try{localStorage.setItem(RESTORE_KEY,JSON.stringify(bridge.getTrainer()));}catch{/* Restoring the old mode is a convenience. */}
  bridge.makeRoute(workoutSeconds(workout),control==='structured',workout);
  if(control==='structured')sendTarget();else bridge.setMode('sim');
  dialog.close();renderHud();bridge.openDevices();
 }
 function clear(){if(session){session=null;renderHud();}restoreTrainer();}
 hud.addEventListener('click',event=>{
  const act=(event.target as HTMLElement).closest('button')?.dataset.act;if(!act||!session)return;
  if(act==='overlay'){bridge.showOverlay?.((event.target as HTMLElement).closest('button')!);return;}
  else if(act==='coach'){const i=COACH_TONES.findIndex(t=>t[0]===coachTone);setCoachTone(COACH_TONES[(i+1)%COACH_TONES.length][0]);}
  else if(act==='end')stop();
  else if(act==='skip'){session.skip();if(session.done){release();record();queueMicrotask(()=>bridge.onDone?.());}else sendTarget();}
  else{session.nudge(act==='up'?1:-1);sendTarget();}
  renderHud();
 });
 restoreTrainer(); // The page was closed during a workout: give the rider their own trainer mode back.

 return {
  open(options:{library?:boolean}={}){message='';readNote.hidden=true;render();showLibrary(!!options.library);if(!dialog.open)dialog.showModal();if(options.library)libSearch.focus();},
  get active(){return !!session;},
  tick(dt:number,watts:number,hasPower:boolean){
   if(!session||session.ended||session.done)return;
   if(session.tick(dt,watts,hasPower)){if(session.done){release();record();queueMicrotask(()=>bridge.onDone?.());}else sendTarget();}
   listen(hasPower?bridge.getPower?.()??watts:null);
   renderHud();
  },
  /** The ride ended: returns a card for the ride summary and hands the trainer back. */
  finish():HTMLElement|null{
   if(!session)return null;
   stop();
   const s=session,r=s.review(),card=document.createElement('section');
   card.className='wb-review';
   card.innerHTML='<h3>'+escape(s.workout.name)+(r.complete?' complete':'')+'</h3><p>'+'Rode '+clock(s.elapsed)+' of '+clock(s.total)+
    (r.averageWatts===null?'':', '+r.averageWatts+' W average'+(r.inRangePercent===null?'':', '+r.inRangePercent+'% of the time on target'))+'.</p>'+
    (r.test?'<p>Your best minute was '+r.test.bestMinute+' W, so your FTP is <strong>'+r.test.ftp+' W</strong>.</p><button type="button">Use '+r.test.ftp+' W as my FTP</button>'
     :s.isRamp?'<p>The test ended too early for a result. It needs at least five steps after the warm-up.</p>':'');
   const test=r.test;
   if(test)card.querySelector('button')!.addEventListener('click',event=>{bridge.setFtp(test.ftp);const b=event.currentTarget as HTMLButtonElement;b.disabled=true;b.textContent='FTP set to '+test.ftp+' W';});
   const host=isolate('',card).host;
   host.dataset.bonus=readyMade&&r.complete&&!s.skipped?'1':'0';
   host.dataset.test=r.test?'1':'0';
   host.dataset.result=JSON.stringify({name:s.workout.name,elapsed:Math.round(s.elapsed),total:Math.round(s.total),avg:r.averageWatts,onTarget:r.inRangePercent,complete:r.complete});
   clear();
   return host;
  },
  end(){clear();},
  /** The workout as blocks, for the HUD in first person (classic-first-person.ts). */
  plan():{segments:{minutes:number;low:number;high:number;color:string}[];progress:number;index:number}|null{
   if(!session||session.ended)return null;
   return {segments:session.workout.segments.map(s=>({minutes:s.minutes,low:s.free?.5:s.low,high:s.free?.5:s.high,color:ZONE_COLORS[zone(s)]})),
    progress:session.done?1:session.elapsed/session.total,index:session.done?-1:session.at().index};
  },
  /** Easier, harder, skip or end, from another screen's buttons. */
  act(name:'down'|'up'|'skip'|'end'){hud.querySelector<HTMLButtonElement>('[data-act="'+name+'"]')?.click();},
  snapshot():WorkoutSnapshot|null{
   if(!session||session.ended)return null;
   const now=session.at();
   const length=now.segment.minutes*60;
   return {name:session.done?session.workout.name:now.segment.name,control:session.control,remaining:clock(session.done?0:now.remaining),target:now.target,done:session.done,
    progress:session.done?1:Math.min(1,Math.max(0,1-now.remaining/length)),next:now.next?'Next: '+now.next.name+', '+targetText(session.ftp,now.next,session.adjust):'Last interval',
    left:clock(session.total-session.elapsed),...(()=>{
     const on=coachTone!=='off'&&prompt&&performance.now()<prompt.until?prompt:null;
     return {coach:on?.text||'',coachShort:on?firstSentence(on.text):'',coachKind:on?.kind||''};
    })()};
  }
 };
}
