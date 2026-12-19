// One FTP for the whole app (patch spec): the shared Ride Breakaway character's FTP.
//  - Coach is where FTP is set: a Coach FTP test or an edit in Coach's My Setup sets the shared FTP,
//    up or down. Pedalborne's own FTP changes already go through Coach, so they land here too.
//  - Real rides only ever raise it (ride-character.js auto-detects from power).
//  - Classic's FTP box and Coach (and through Coach, Pedalborne) always show the shared FTP.
//  - When a ride raises it, the rider is told: ERG workouts will feel harder.
import {coachFTPFromStorage,saveCoachFTP} from './quest-coach-bridge';

type RC={summary():{ftp:number|null;ftpSource:string|null};setFtpFromTest(w:number):unknown;adoptLegacyFtp(w:number):unknown};
const rc=()=>(globalThis as unknown as {RideCharacter?:RC}).RideCharacter||null;

export function sharedFtp():number|null{return rc()?.summary().ftp??null;}

/** Decide what the shared FTP should be after Coach's FTP changed. Pure, for tests. */
export function ftpAfterCoachChange(shared:number|null,coach:{watts:number;known:boolean},lastCoach:number|null):number|null{
  if(!coach.known||!(coach.watts>=75))return null;
  if(lastCoach===null)return shared===null?coach.watts:null; // first look: only fill an empty character
  return coach.watts!==lastCoach&&coach.watts!==shared?coach.watts:null;
}

export function mountSharedFtp(doc:Document,classicInput:HTMLInputElement,status:(m:string)=>void){
  const R=rc();if(!R)return {afterRide(_up:number,_w:number|null){}};
  let lastCoach:number|null=null,pushing=false;
  const coachNow=()=>coachFTPFromStorage(localStorage);
  // Seed an empty character: Coach's FTP first, else Classic's box.
  {const c=coachNow();if(!sharedFtp()){if(c.known)R.setFtpFromTest(c.watts);else R.adoptLegacyFtp(Number(classicInput.value)||0);}}
  const hint=doc.createElement('small');hint.className='shared-ftp-note';
  hint.textContent='Shared FTP for every game. Set it with a Coach FTP test or in Coach → My Setup; rides raise it automatically.';
  classicInput.readOnly=true;classicInput.title=hint.textContent;classicInput.after(hint);
  function push(){
    const w=sharedFtp();if(!w)return;
    if(classicInput.value!==String(w)){classicInput.value=String(w);try{localStorage.setItem('breakaway-rider-ftp',String(w));}catch{}classicInput.dispatchEvent(new Event('change'));}
    const c=coachNow();
    if((!c.known||c.watts!==w)&&w>=75&&w<=550&&!pushing){pushing=true;try{const r=saveCoachFTP(doc,w);if(r.ok)lastCoach=w;}finally{pushing=false;}}
  }
  function watchCoach(){
    if(pushing)return;
    const c=coachNow(),next=ftpAfterCoachChange(sharedFtp(),c,lastCoach);
    if(c.known)lastCoach=c.watts;
    if(next!==null){R!.setFtpFromTest(next);status('FTP set to '+next+' W from Coach. Every game uses it now.');}
    push();
  }
  // Coach mounts after this; give it a moment, then keep everything in step.
  setTimeout(watchCoach,1500);window.setInterval(watchCoach,3000);
  return {
    afterRide(up:number,w:number|null){
      if(!(up>0)||!w)return;
      push();
      status('FTP up '+up+' W to '+w+' W. Coach, Classic, Pedalborne and Wattbound use it now, so your workouts will feel harder.');
    }
  };
}
