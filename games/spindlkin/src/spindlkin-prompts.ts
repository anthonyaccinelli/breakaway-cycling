/** Short Explore prompts (Nov 25, 2026 play test): the rider reads the message
 * box from about 6 feet away on a 13-inch screen, so the game's sentences are
 * shown as one or two big words. Presentation only: the game's own messages,
 * timing and decisions are unchanged.
 *
 * The idle prompt counts down to the next natural encounter, which now follows
 * time ridden: CRUISING, then RUSTLING (last minute), MOVEMENT (last 30 s),
 * INCOMING (last 10 s). */
export const DEFAULT_GAME_MESSAGE='Cruising through Pinepath Trail. Stay steady to attract nearby Pedalkin.';

const RULES:[RegExp,string][]=[
 [/is now your Buddy/i,'NEW BUDDY!'],
 [/stowed in your Journal/i,'STOWED'],
 [/wandered away|wandered off/i,'GOT AWAY'],
 [/joined your collection/i,'TAMED!'],
 [/appeared/i,'WILD SPINDLKIN!'],
 [/DOWNHILL CLEARED/i,'RESUMING'],
 [/ENCOUNTER PAUSED/i,'PAUSED: DOWNHILL'],
 [/ENCOUNTERS PAUSED ON DOWNHILLS/i,'DOWNHILL'],
 [/^START RIDING/i,'START RIDING'],
 [/Trainer connected/i,'CONNECTED'],
 [/EGG DISCOVERED/i,'EGG FOUND!'],
 [/EGG READY/i,'EGG READY'],
 [/hatched/i,'HATCHED!'],
 [/selected for incubation/i,'INCUBATING'],
 [/saved to your egg collection/i,'EGG SAVED'],
 [/CORRUPTION PAUSED/i,'PAUSED'],
 [/CORRUPTION RESUMING/i,'RESUMING'],
 [/IS CORRUPTED/i,'CORRUPTED!'],
 [/PURIFICATION STARTED/i,'PURIFY!'],
 [/^PURIFIED/i,'PURIFIED!'],
 [/CORRUPTION FADES/i,'CLEANSED'],
 [/WARMUP/i,'WARM UP'],
 [/SAVE ERROR/i,'SAVE ERROR'],
];

export function shortPrompt(message:string,encounterInSeconds:number|null|undefined):string{
 const m=(message||'').trim();
 if(!m||m===DEFAULT_GAME_MESSAGE){
  const left=typeof encounterInSeconds==='number'&&Number.isFinite(encounterInSeconds)?encounterInSeconds:Infinity;
  return left<=10?'INCOMING!':left<=30?'MOVEMENT!':left<=60?'RUSTLING...':'CRUISING';
 }
 for(const [pattern,label] of RULES)if(pattern.test(m))return label;
 // Anything new: its first few words, upper case.
 const words=m.replace(/[.!?·—].*$/,'').trim().toUpperCase().split(/\s+/);
 let out='';
 for(const w of words){if((out+' '+w).trim().length>14)break;out=(out+' '+w).trim();}
 return out||words[0].slice(0,14);
}

export function isAlertPrompt(prompt:string):boolean{
 return /^(RUSTLING|MOVEMENT|INCOMING|WILD)/.test(prompt);
}
