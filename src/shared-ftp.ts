// One FTP for the whole app (patch spec): the shared Ride Breakaway character's FTP.
//  - The rider sets it, up or down, in Classic (its FTP box or the Workout Builder, including the
//    ramp test) or in Pedalborn. Real rides only ever raise it (ride-character.js detects it).
//  - Classic's FTP box always shows it; Pedalborn receives it with its workout list.
//  - When a ride raises it, the rider is told: ERG workouts will feel harder.
type RC={summary():{ftp:number|null;ftpSource:string|null};setFtpFromTest(w:number):unknown;adoptLegacyFtp(w:number):unknown};
const rc=()=>(globalThis as unknown as {RideCharacter?:RC}).RideCharacter||null;

export function sharedFtp():number|null{return rc()?.summary().ftp??null;}

/** An FTP the rider set in Breakaway Coach before it was retired, for a character that has none yet. */
export function retiredCoachFtp(storage:Pick<Storage,'getItem'>):number|null{
  try{
    if(JSON.parse(storage.getItem('breakaway.coach.ftp-known.v1')||'false')!==true)return null;
    const watts=Math.round(Number(JSON.parse(storage.getItem('breakaway.coach.profile.v1')||'null')?.ftp));
    return watts>=75&&watts<=550?watts:null;
  }catch{return null;}
}

export function mountSharedFtp(doc:Document,classicInput:HTMLInputElement,status:(m:string)=>void){
  const R=rc();if(!R)return {afterRide(_up:number,_w:number|null){}};
  let pushing=false;
  if(!sharedFtp()){const old=retiredCoachFtp(localStorage);if(old)R.setFtpFromTest(old);else R.adoptLegacyFtp(Number(classicInput.value)||0);}
  const hint=doc.createElement('small');hint.className='shared-ftp-note';
  hint.textContent='One FTP for every game. Change it here or in the Workout Builder; rides raise it automatically.';
  classicInput.title=hint.textContent;classicInput.after(hint);
  /** Show the shared FTP in Classic's box (another game or a ride may have changed it). */
  function push(){
    const w=sharedFtp();if(!w||doc.activeElement===classicInput||classicInput.value===String(w))return;
    pushing=true;try{classicInput.value=String(w);classicInput.dispatchEvent(new Event('change',{bubbles:true}));}finally{pushing=false;}
  }
  classicInput.addEventListener('change',()=>{
    if(pushing)return;
    const w=Math.round(Number(classicInput.value));
    if(w>=60&&w<=700){if(w!==sharedFtp())R.setFtpFromTest(w);}
    else{const kept=sharedFtp();if(kept){classicInput.value=String(kept);status('FTP must be 60–700 W. Kept '+kept+' W.');}}
  });
  push();window.setInterval(push,3000);
  return {
    afterRide(up:number,w:number|null){
      if(!(up>0)||!w)return;
      push();
      status('FTP up '+up+' W to '+w+' W. Every game uses it now, so your workouts will feel harder.');
    }
  };
}
