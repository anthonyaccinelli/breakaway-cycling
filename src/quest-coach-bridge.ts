/** Cycle Quest's Workout mode rides Coach's workouts. This builds what the game needs: Coach's
 *  library (the same workouts Coach shows, sized to the rider's Coach profile) and today's pick.
 *  Today's pick is read from the Coach panel itself, so Cycle Quest always agrees with Coach
 *  (adaptive week, moved and skipped days, morning check-in), including a shortened session.
 */
import {COACH_PROFILE_KEY,shortenWorkout,validProfile,workoutDuration,workoutLibrary} from './coach-engine';
import {COACH_FTP_KNOWN_KEY} from './coach-readiness';
import type {CoachWorkout} from './coach-engine';

export type QuestCoachToday={
  status:'planned'|'recovery'|'rest'|'completed'|'choice';
  workout:CoachWorkout|null;
  label:string;
  reason:string;
};
/** What the Coach panel shows. `null` when an element is missing. */
export type CoachPanelReader=(id:string)=>{text:string;hidden:boolean}|null;

/** Every workout Coach can show, sized to the rider's Coach profile (defaults if not set up). */
export function coachLibraryFromStorage(storage:Pick<Storage,'getItem'>|null):CoachWorkout[]{
  let raw:unknown=null;
  try{raw=JSON.parse(storage?.getItem(COACH_PROFILE_KEY)||'null');}catch{raw=null;}
  // The ramp test lives in Coach, where its result is recorded; not in Cycle Quest's library.
  return workoutLibrary(validProfile(raw)).filter(w=>w.id!=='ramp-test');
}

const clean=(text:string|undefined)=>(text||'').replace(/\s+/g,' ').trim();

export function coachTodayFromPanel(read:CoachPanelReader,library:CoachWorkout[]):QuestCoachToday|null{
  const name=read('coachRecommendedName'),label=read('coachRecommendationLabel');
  if(!name||!label)return null;
  const labelText=clean(label.text).toUpperCase();
  const why=clean(read('coachWhy')?.text).replace(/^Why Coach chose this:\s*/i,'');
  const resting=read('coachRestState')?.hidden===false;
  if(resting){
    return {
      status:/COMPLETED|ALREADY/i.test(name.text)?'completed':'rest',
      workout:null,
      label:clean(name.text).toUpperCase(),
      reason:clean(read('coachRestReason')?.text)||why
    };
  }
  const shown=clean(name.text);
  const base=library.find(w=>w.name===shown.replace(/\s*·\s*Short$/,''));
  if(!base)return null;
  // Coach shortens a session to fit the day; match the minutes it shows.
  const minutes=Number(/(\d+)\s*MINUTES/i.exec(read('coachWorkoutInfo')?.text||'')?.[1]);
  const workout=Number.isFinite(minutes)&&minutes>=12&&minutes*60<workoutDuration(base)?shortenWorkout(base,minutes):base;
  return {
    status:labelText==='YOUR CHOICE'?'choice':labelText.includes('RECOVERY')?'recovery':'planned',
    workout,
    label:labelText,
    reason:why
  };
}

/** Coach's FTP, and whether the rider has actually set one (Coach defaults to 200 W otherwise). */
export function coachFTPFromStorage(storage:Pick<Storage,'getItem'>|null){
  let raw:unknown=null,known=false;
  try{raw=JSON.parse(storage?.getItem(COACH_PROFILE_KEY)||'null');}catch{raw=null;}
  try{known=JSON.parse(storage?.getItem(COACH_FTP_KNOWN_KEY)||'false')===true;}catch{known=false;}
  return {watts:validProfile(raw).ftp,known:known&&!!raw};
}

/** Save a new FTP through Coach's own My Setup form, so Coach's plan, its stored profile and
 *  its in-memory state all agree. Returns Coach's feedback line. */
export function saveCoachFTP(doc:Document,watts:number):{ok:boolean;message:string}{
  const known=doc.getElementById('coachFtpKnown') as HTMLSelectElement|null;
  const input=doc.getElementById('coachFtp') as HTMLInputElement|null;
  const save=doc.getElementById('coachSaveProfile') as HTMLButtonElement|null;
  if(!known||!input||!save)return {ok:false,message:'Coach is not available, so the FTP was not saved.'};
  if(!Number.isFinite(watts)||watts<75||watts>550)return {ok:false,message:'Enter an FTP between 75 and 550 W.'};
  known.value='yes';known.dispatchEvent(new Event('change',{bubbles:true}));
  input.disabled=false;input.value=String(Math.round(watts));
  save.click();
  const feedback=(doc.getElementById('coachSettingsFeedback')?.textContent||'').trim();
  const ok=feedback.startsWith('✓');
  return {ok,message:ok?'Saved: Coach FTP is now '+Math.round(watts)+' W.':feedback||'Coach could not save the FTP.'};
}

export function questCoachWorkouts(doc:Document,storage:Pick<Storage,'getItem'>|null){
  const all=coachLibraryFromStorage(storage);
  // The library leaves out Coach's test ride (for trying trainer control, not training).
  const library=all.filter(w=>w.id!=='preview');
  const read:CoachPanelReader=id=>{
    const el=doc.getElementById(id);
    return el?{text:el.textContent||'',hidden:el.hidden}:null;
  };
  let today:QuestCoachToday|null=null;
  try{today=coachTodayFromPanel(read,all);}catch{today=null;}
  return {library,today,ftp:coachFTPFromStorage(storage)};
}
