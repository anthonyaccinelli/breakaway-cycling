// Pays each finished host ride (Classic, Survival, Pedalborn, the sensor ride) into the shared
// Ride Breakaway character from ride-character.js. XP = training stress x 10; a ready-made
// workout ridden to the end earns x1.25 (a workout the rider built themselves earns the normal rate). Rides only ever raise the auto-detected FTP.

type Sample={seconds:number;power:number;hasPower?:boolean};
type RideCharacterApi={
  summary():{label:string;pct:number;into:number;need:number;ftp:number|null};
  adoptLegacyFtp(w:number):unknown;
  awardRide(o:{game:string;samples?:number[]|null;tss?:number;seconds?:number;coach?:boolean}):{xp:number;coins?:number;rideXp:number;tss:number;coach:boolean;softCapped:boolean;levelsGained:number;ftpUp:number;ftp:number|null;breakthroughXp:number};
};
const GAME:Record<string,string>={classic:'classic',survival:'classic',cyclequest:'pedalborne',pedalkin:'spindlkin'};

/** One watt value per second of riding (gaps filled with 0). */
export function wattsPerSecond(samples:Sample[]):number[]{
  const out:number[]=[];
  for(const s of samples){if(!Number.isFinite(s.seconds)||s.seconds<0)continue;while(out.length<s.seconds)out.push(0);out[s.seconds]=Math.max(0,s.power||0);}
  return out;
}

export function awardSharedRide(o:{mode:string;samples:Sample[];workoutBonus:boolean;legacyFtp:number}):{card:HTMLElement;ftpUp:number;ftp:number|null}|null{
  const RC=(globalThis as unknown as {RideCharacter?:RideCharacterApi}).RideCharacter;
  if(!RC||!o.samples.length)return null;
  if(o.legacyFtp>=80)RC.adoptLegacyFtp(o.legacyFtp);
  const hasPower=o.samples.some(s=>s.hasPower!==false&&s.power>0);
  const watts=wattsPerSecond(o.samples);
  const coach=o.workoutBonus; // ride-character.js's name for the finished-workout bonus
  // Speed/cadence-only rides have no power: count them as easy endurance (IF 0.6 = 36 TSS an hour);
  // coins pay for the time ridden either way.
  const res=hasPower?RC.awardRide({game:GAME[o.mode]||o.mode,samples:watts,coach})
    :RC.awardRide({game:GAME[o.mode]||o.mode,tss:watts.length/3600*36,seconds:watts.length,coach});
  const c=RC.summary();
  const card=document.createElement('section');card.className='shared-character-card';
  // Pedalborn pays XP as you play, so its ride card leads with the level instead of +0 XP.
  const xpPart=res.xp>0||GAME[o.mode]!=='pedalborne'?'<strong>+'+res.xp.toLocaleString()+' XP</strong>':'XP earned in Pedalborn';
  card.innerHTML='<h3>Ride Breakaway character</h3><p>'+xpPart+(res.coins?' · <strong>+'+res.coins.toLocaleString()+' coins</strong>':'')+
    (res.coach?' · Workout bonus':'')+(res.breakthroughXp?' · FTP breakthrough +'+res.breakthroughXp.toLocaleString():'')+
    (res.softCapped?' · daily soft cap reached':'')+'</p><p>'+(res.levelsGained>0?'<strong>LEVEL UP!</strong> ':'')+c.label+
    (res.ftpUp?' · <strong>FTP up '+res.ftpUp+' W to '+res.ftp+' W</strong>. Every game uses it now, so your workouts will feel harder.':'')+'</p><div class="shared-character-xp"><i style="width:'+Math.round(c.pct*100)+'%"></i></div>'+
    '<p class="note">'+Math.round(c.into).toLocaleString()+' / '+Math.round(c.need).toLocaleString()+' XP to the next level · shared with Spindlkin, Pedalborn and Wattbound.</p>';
  return {card,ftpUp:res.ftpUp,ftp:res.ftp};
}
