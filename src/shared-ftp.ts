// One FTP for the whole app (patch spec): the shared Spokebound character's FTP.
//  - The rider sets it, up or down, in Classic (its FTP box or the Workout Builder, including the
//    ramp test) or in Pedalborn. Real rides only ever raise it (ride-character.js detects it).
//  - Classic's FTP box always shows it; Pedalborn receives it with its workout list.
//  - When a ride raises it, the rider is told: ERG workouts will feel harder.
type RC={summary():{ftp:number|null;ftpSource:string|null};setFtpFromTest(w:number):unknown;adoptLegacyFtp(w:number):unknown;load():{weightKg:number|null;ftp:unknown};save(c:unknown):unknown;setStartingEstimate(kg:number,type:string):unknown};
const rc=()=>(globalThis as unknown as {RideCharacter?:RC}).RideCharacter||null;

export function sharedFtp():number|null{return rc()?.summary().ftp??null;}

/** The number Classic's FTP box starts with. Nobody chose it, so it never becomes a rider's FTP by itself. */
export const STAND_IN_FTP=250;
/** The rider's own FTP: entered, estimated or ridden. Null until then. Before Dec 25 new riders were
 *  given the stand-in 250 as an old setting ('legacy'); that still needs confirming. */
export function knownFtp():number|null{
  const s=rc()?.summary();
  return s?.ftp&&!(s.ftpSource==='legacy'&&s.ftp===STAND_IN_FTP)?s.ftp:null;
}
/** A starting FTP from weight and rider type, the same estimate Chainring Dungeons uses. */
export function estimateRiderFtp(type:string):boolean{
  const R=rc(),c=R?.load();if(!R||!c?.weightKg)return false;
  R.save({...c,ftp:null});R.setStartingEstimate(c.weightKg,type);return knownFtp()!==null;
}
export function setKnownFtp(value:string):boolean{
  const w=Math.round(Number(value));if(!(w>=60&&w<=700))return false;
  rc()?.setFtpFromTest(w);return knownFtp()===w;
}

/** An FTP the rider set in Breakaway Coach before it was retired, for a character that has none yet. */
export function retiredCoachFtp(storage:Pick<Storage,'getItem'>):number|null{
  try{
    if(JSON.parse(storage.getItem('breakaway.coach.ftp-known.v1')||'false')!==true)return null;
    const watts=Math.round(Number(JSON.parse(storage.getItem('breakaway.coach.profile.v1')||'null')?.ftp));
    return watts>=75&&watts<=550?watts:null;
  }catch{return null;}
}

export function mountSharedFtp(doc:Document,classicInput:HTMLInputElement,status:(m:string)=>void){
  const R=rc();if(!R)return {push(){},afterRide(_up:number,_w:number|null){}};
  let pushing=false;
  if(!sharedFtp()){const old=retiredCoachFtp(localStorage);if(old)R.setFtpFromTest(old);else if(Number(classicInput.value)!==STAND_IN_FTP)R.adoptLegacyFtp(Number(classicInput.value)||0);}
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
    if(w>=60&&w<=700){if(w!==knownFtp())R.setFtpFromTest(w);}
    else{const kept=sharedFtp();if(kept){classicInput.value=String(kept);status('FTP must be 60–700 W. Kept '+kept+' W.');}}
  });
  push();window.setInterval(push,3000);
  return {
    push,
    afterRide(up:number,w:number|null){
      if(!(up>0)||!w)return;
      push();
      status('FTP up '+up+' W to '+w+' W. Every game uses it now, so your workouts will feel harder.');
    }
  };
}
