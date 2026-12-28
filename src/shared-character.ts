import {STAND_IN_FTP} from './shared-ftp';
// Pays each finished host ride (Classic, Survival, Pedalborn, the sensor ride) into the shared
// Spokebound character from ride-character.js. XP = training stress x 10; a ready-made
// workout ridden to the end earns x1.25 (a workout the rider built themselves earns the normal rate). Rides only ever raise the auto-detected FTP.

type Sample={seconds:number;power:number;hasPower?:boolean;distance?:number;odometer?:number;elevation?:number};
type RideCharacterApi={
  summary():{label:string;pct:number;into:number;need:number;ftp:number|null};
  adoptLegacyFtp(w:number):unknown;
  awardRide(o:{game:string;samples?:number[]|null;tss?:number;seconds?:number;coach?:boolean;elapsed?:number;meters?:number;ascent?:number}):{xp:number;coins?:number;rideXp:number;tss:number;coach:boolean;softCapped:boolean;levelsGained:number;ftpUp:number;ftp:number|null;breakthroughXp:number;chests?:number};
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
  if(o.legacyFtp>=80&&o.legacyFtp!==STAND_IN_FTP)RC.adoptLegacyFtp(o.legacyFtp);
  const hasPower=o.samples.some(s=>s.hasPower!==false&&s.power>0);
  const watts=wattsPerSecond(o.samples);
  const coach=o.workoutBonus; // ride-character.js's name for the finished-workout bonus
  // Speed/cadence-only rides have no power: count them as easy endurance (IF 0.6 = 36 TSS an hour);
  // coins pay for the time ridden either way.
  // Time Played: how long, how far (odometer, else route distance) and how much climbing.
  const first=o.samples[0],last=o.samples[o.samples.length-1];
  const elapsed=Math.max(watts.length,(last.seconds||0)-(first.seconds||0));
  const meters=Number.isFinite(last.odometer)&&Number.isFinite(first.odometer)?last.odometer!-first.odometer!:Math.max(0,(last.distance||0)-(first.distance||0));
  let ascent=0;for(let i=1;i<o.samples.length;i++){const d=(o.samples[i].elevation??NaN)-(o.samples[i-1].elevation??NaN);if(d>0&&d<50)ascent+=d;}
  const trip={elapsed,meters:Math.max(0,meters),ascent};
  const res=hasPower?RC.awardRide({game:GAME[o.mode]||o.mode,samples:watts,coach,...trip})
    :RC.awardRide({game:GAME[o.mode]||o.mode,tss:watts.length/3600*36,seconds:watts.length,coach,...trip});
  const c=RC.summary();
  const card=document.createElement('section');card.className='shared-character-card';
  // Pedalborn pays XP as you play, so its ride card leads with the level instead of +0 XP.
  const xpPart=res.xp>0||GAME[o.mode]!=='pedalborne'?'<strong>+'+res.xp.toLocaleString()+' XP</strong>':'XP earned in Pedalborn';
  card.innerHTML='<h3>Spokebound character</h3><p>'+xpPart+(res.coins?' · <strong>+'+res.coins.toLocaleString()+' coins</strong>':'')+
    (res.chests?' · <strong>'+(res.chests===1?'A chest is':res.chests+' chests are')+' waiting</strong> on your character screen':'')+
    (res.coach?' · Workout bonus':'')+(res.breakthroughXp?' · FTP breakthrough +'+res.breakthroughXp.toLocaleString():'')+
    (res.softCapped?' · daily soft cap reached':'')+'</p><p>'+(res.levelsGained>0?'<strong>LEVEL UP!</strong> ':'')+c.label+
    (res.ftpUp?' · <strong>FTP up '+res.ftpUp+' W to '+res.ftp+' W</strong>. Every game uses it now, so your workouts will feel harder.':'')+'</p><div class="shared-character-xp"><i style="width:'+Math.round(c.pct*100)+'%"></i></div>'+
    '<p class="note">'+Math.round(c.into).toLocaleString()+' / '+Math.round(c.need).toLocaleString()+' XP to the next level · shared with Spindlkin, Pedalborn and The Chainrings.</p>';
  return {card,ftpUp:res.ftpUp,ftp:res.ftp};
}
