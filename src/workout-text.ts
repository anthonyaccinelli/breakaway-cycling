/** Reads a workout typed in plain English ("145w for 68 minutes") into builder blocks.
 *  Pure rules, no network. It never guesses a missing length or power for a work interval: the
 *  number is left blank (NaN) for the rider to fill in, with a question. Anything it cannot use
 *  is listed in `unread` instead of being dropped silently.
 */
import type {Block,RepeatBlock,SteadyBlock} from './workouts';

export type ReadWorkout={name:string;blocks:Block[];questions:string[];unread:string[]};
type Power={pct:number;watts?:number;free?:boolean};

const NUMBERS:Record<string,number>={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,fifteen:15,twenty:20,thirty:30,forty:40,sixty:60,ninety:90};
const ZONES=[0,50,65,82,97,110];
const REST=/\brest|\brecover|\bbetween\b|\boff\b/,EASY=/\beasy\b|\bspin|\bfree/;
const FREE=/\bfree\b|\bfreeride\b|\bno target\b|\bopen\b|\bany (?:power|watts)\b/;
const WARM=/\bwarm/,COOL=/\bcool|\bwarm ?down/;
const FILLER=/\b(?:a|an|the|at|for|of|with|and|to|in|on|off|by|is|do|me|my|i|want|then|each|every|between|after|set|sets|rep|reps|interval|intervals|effort|efforts|minute|start|starting|begin|beginning|first|last|finally|workout|ride|riding|please|build|make|create|steady|hold|holding|power|ftp|watts|x|times|repeat|repeated|round|rounds|total|long|from|all|over)\b/g;

// «m:minutes» «w:watts» «p:percent» «z:percent from a word» «n:count» «r:count after the interval, as in "… x3"»
const tok=(kind:string,value:number)=>' «'+kind+':'+Math.round(value*1000)/1000+'» ';
function tokenize(input:string,unread:string[]):string{
 let t=' '+input.toLowerCase()+' ';
 t=t.replace(/[«»¦]/g,' ').replace(/×/g,'x').replace(/[‘’′]/g,"'").replace(/[“”″]/g,'"').replace(/[–—]/g,'-').replace(/@/g,' at ').replace(/[\n;]/g,' , ')
  .replace(/\b(?:about|around|approximately|roughly)\b/g,' ').replace(/\b(each|every|last|first) one\b/g,'$1')
  .replace(/\ban hour and a half\b/g,'90 min').replace(/\bhalf (?:an |a )?hour\b/g,'30 min').replace(/\b(?:an|one) hour\b/g,'1 hour').replace(/\ba minute\b/g,'1 min')
  .replace(/\bforty[ -]five\b/g,'45').replace(new RegExp('\\b('+Object.keys(NUMBERS).join('|')+')\\b','g'),word=>String(NUMBERS[word]))
  .replace(/(\d)\s*-\s*(?=(?:min|sec|hour|hr|watt))/g,'$1 ').replace(/(\d)\s*x\s*(?=\d)/g,'$1 x ').replace(/\bx(?=\d)/g,'x ');
 t=t.replace(/\b(?:at |@ )?\d+(?:\s*-\s*\d+)?\s*rpm\b/g,found=>{unread.push(found.trim());return ' ';});
 // Lengths
 t=t.replace(/\b(\d{1,3}):(\d{2})\b/g,(_,m,s)=>tok('m',+m+ +s/60))
  .replace(/\b(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|h)(?![a-z])(?:\s*(?:and\s*)?(\d+)\s*(?:minutes?|mins?|m)(?![a-z])|(\d{1,2})(?![\d.]|\s*(?:w|%)))?/g,(_,h,m,bare)=>tok('m',+h*60+ +(m||bare||0)))
  .replace(/\b(\d+(?:\.\d+)?)\s*(?:minutes?|mins?|m|')(?![a-z])(?:\s*(?:and\s*)?(\d+)\s*(?:seconds?|secs?|s|")(?![a-z]))?/g,(_,m,s)=>tok('m',+m+ +(s||0)/60))
  .replace(/\b(\d+)\s*(?:seconds?|secs?|s|")(?![a-z])/g,(_,s)=>tok('m',+s/60));
 // Power
 t=t.replace(/\b(?:between\s+)?(\d+)\s*(?:-|to|and)\s*(\d+)\s*(?:watts?|w)(?![a-z])/g,(_,a,b)=>tok('w',Math.round((+a+ +b)/2)))
  .replace(/\b(\d+)\s*(?:watts?|w)(?![a-z])/g,(_,w)=>tok('w',+w))
  .replace(/\b(?:between\s+)?(\d+)\s*%?\s*(?:-|to|and)\s*(\d+)\s*(?:%|percent)(?:\s*(?:of\s+)?(?:my\s+)?ftp\b)?/g,(_,a,b)=>tok('p',Math.round((+a+ +b)/2)))
  .replace(/\b(\d+(?:\.\d+)?)\s*(?:%|percent)(?:\s*(?:of\s+)?(?:my\s+)?ftp\b)?/g,(_,p)=>tok('p',+p))
  .replace(/\b(?:zone|z)\s*([1-5])\b/g,(_,z)=>tok('z',ZONES[+z]))
  .replace(/\bsweet ?spot\b/g,tok('z',90)).replace(/\btempo\b/g,tok('z',82)).replace(/\bat (?:my )?ftp\b|\bthreshold\b/g,tok('z',100)).replace(/\bvo2(?: ?max)?\b/g,tok('z',110)).replace(/\bendurance\b/g,tok('z',65))
  .replace(/\bat (\d{3,4})\b(?!\s*[:.]?\d)/g,(_,w)=>tok('w',+w));
 // Repeats
 t=t.replace(/\b(\d+)\s*(?:x|times|(?:sets?|reps?|rounds?|intervals?|efforts?|repeats?)\b)(?:\s*of\b)?(?![a-z])/g,(_,n)=>tok('n',+n)).replace(/\bx\s*(\d+)\b/g,(_,n)=>tok('r',+n))
  .replace(/(«n:\d+»)\s*(\d+(?:\.\d+)?)(?=[\s,)])/g,(all,n,m)=>+m<=60?n+tok('m',+m):all);
 return t;
}
const all=(t:string,kind:string)=>[...t.matchAll(new RegExp('«'+kind+':([\\d.]+)»','g'))];
const plain=(t:string)=>t.replace(/«m:([\d.]+)»/g,'$1 min').replace(/«w:([\d.]+)»/g,'$1 W').replace(/«[pz]:([\d.]+)»/g,'$1%').replace(/«[nr]:([\d.]+)»/g,'$1 x').replace(/¦/g,',').replace(/\s+/g,' ').trim();

/** Clauses: one per step. Separators inside (…) belong to the repeat, so they are kept as ¦. */
function clauses(t:string):string[]{
 t=t.replace(/\(([^()]*)\)/g,(_,inner)=>' '+inner.replace(/,|\bthen\b|\band\b|\bfollowed by\b|\+/g,' ¦ ')+' ');
 const parts=t.split(/,|\band then\b|\bthen\b|\bfollowed by\b|\bafter that\b|\b(?:and )?finish(?:ing|ed)?(?: off| up)?(?: with| by)?\b|\b(?:and )?end(?:ing)?(?: with| by)\b|\bbefore\b|\+|\.(?=\s|$)/);
 const out:string[]=[];
 for(const part of parts){
  // "and" separates steps only when both sides carry a number.
  const pieces:string[]=[];
  for(const piece of part.split(/\band\b/)){if(pieces.length&&(!piece.includes('«')||!pieces.at(-1)!.includes('«')))pieces[pieces.length-1]+=' '+piece;else pieces.push(piece);}
  for(let piece of pieces){
   // "10 min warm up 3x8 min": a repeat starting after a finished step is its own step.
   const n=piece.search(/«n:/),m=piece.search(/«m:/);
   if(n>0&&m>=0&&m<n&&/«[mwpz]:/.test(piece.slice(n))){out.push(piece.slice(0,n));piece=piece.slice(n);}
   out.push(...(/«[nr]:/.test(piece)?[piece]:splitSteady(piece)));
  }
 }
 return out.filter(c=>c.trim());
}
/** "10 min at 130w 20 min at 200w" without a separator: a second length starts a second step. */
function splitSteady(t:string):string[]{
 const lengths=all(t,'m'),powers=[...all(t,'w'),...all(t,'p')].sort((a,b)=>a.index!-b.index!);
 if(lengths.length<2)return [t];
 const powerFirst=powers.length>1&&powers[0].index!<lengths[0].index!;
 const cut=powerFirst?powers[1].index!:lengths[1].index!;
 return [t.slice(0,cut),...splitSteady(t.slice(cut))];
}

/** Reads one length and one power, and reports numbers left over. */
function readPart(t:string,fallback:number,unread:string[]):{minutes:number;power:Power}{
 const m=all(t,'m')[0],w=all(t,'w')[0],p=all(t,'p')[0],z=all(t,'z')[0],used=w||p||z;
 const power:Power=w?{pct:50,watts:+w[1]}:p?{pct:+p[1]}:FREE.test(t)?{pct:50,free:true}:z?{pct:+z[1]}:{pct:fallback};
 let left=t.replace(/«[nr]:[\d.]+»/,' ');
 for(const found of [m,used])if(found)left=left.replace(found[0],' ');
 left=left.replace(/«z:[\d.]+»/g,' '); // "sweet spot at 250w": the watts win
 if(/\d/.test(left))unread.push(plain(left.replace(FILLER,' ')));
 return {minutes:m?+m[1]:NaN,power};
}
const says=(p:Power)=>p.free?'free':p.watts!==undefined?p.watts+' W':Number.isFinite(p.pct)?p.pct+'%':'';

export function readWorkout(input:string):ReadWorkout{
 const questions:string[]=[],unread:string[]=[],blocks:Block[]=[];
 let open:RepeatBlock|null=null; // the last repeat, while its rest is still unknown
 const setRest=(block:RepeatBlock,t:string)=>{
  const rest=readPart(t,50,unread);
  block.restMinutes=rest.minutes;block.restPct=rest.power.pct;
  if(rest.power.watts!==undefined)block.restWatts=rest.power.watts;
  if(rest.power.free)block.restFree=true;
  if(/\bafter (?:each|every)\b/.test(t))delete block.between;
 };
 for(const clause of clauses(tokenize(input.slice(0,1500),unread))){
  const count=all(clause,'n')[0]||all(clause,'r')[0],warm=WARM.test(clause)&&!COOL.test(clause),cool=COOL.test(clause);
  if(!clause.includes('«')&&!warm&&!cool){
   const words=clause.replace(FILLER,' ').replace(/[^a-z0-9]+/g,' ').trim();
   if(words)unread.push(plain(clause));
   continue;
  }
  if(!count&&open&&REST.test(clause)&&all(clause,'m').length){setRest(open,clause);open=null;continue;}
  if(count&&+count[1]>1){
   const pieces=clause.split(/\bwith\b|\bw\/|¦|\/|\bon\b|\bseparated by\b/).flatMap(splitSteady).filter(x=>x.replace(FILLER,' ').trim());
   let rests=pieces.filter(x=>REST.test(x));
   // "30s on 30s off at 350w": the watts belong to the work.
   if(/\boff\b/.test(clause)&&rests.length===1&&!pieces.some(x=>x!==rests[0]&&/«[wpz]:/.test(x))){
    const power=/«[wpz]:[\d.]+»/.exec(rests[0]);
    if(power){const at=pieces.indexOf(rests[0]);rests=[rests[0].replace(power[0],' ')];pieces[at]=rests[0];pieces.unshift(power[0]);}
   }
   if(!rests.length&&all(clause,'m').length>1)rests=pieces.filter((x,i)=>i>0&&EASY.test(x));
   if(!rests.length&&pieces.filter(x=>all(x,'m').length).length>1)rests=[pieces.filter(x=>all(x,'m').length)[1]];
   const work=readPart(pieces.filter(x=>!rests.includes(x)).join(' '),NaN,unread);
   const block:RepeatBlock={kind:'repeat',name:'Work',count:+count[1],minutes:work.minutes,pct:work.power.pct,restMinutes:NaN,restPct:50,between:true};
   if(work.power.watts!==undefined)block.watts=work.power.watts;
   if(work.power.free)block.free=true;
   open=block;
   if(rests.length){setRest(block,rests.join(' '));if(Number.isFinite(block.restMinutes))open=null;}
   blocks.push(block);
   continue;
  }
  open=null;
  const easy=REST.test(clause)||EASY.test(clause),step=readPart(clause,warm?55:cool?45:easy?50:NaN,unread);
  const block:SteadyBlock={kind:'steady',name:warm?'Warm up':cool?'Cool down':step.power.free?'Free ride':easy?'Easy':'Steady',minutes:step.minutes,pct:step.power.pct};
  if(step.power.watts!==undefined)block.watts=step.power.watts;
  if(step.power.free)block.free=true;
  blocks.push(block);
 }
 for(const b of blocks){
  const power=says(b),what=b.kind==='repeat'?'each '+(power?power+' ':'')+'interval':'the '+(b.name==='Steady'?(power?power+' ':'')+'steady part':b.name.toLowerCase());
  if(Number.isNaN(b.minutes))questions.push('How long is '+what+'?');
  if(!power)questions.push('What power for '+what+'?');
  if(b.kind==='repeat'&&Number.isNaN(b.restMinutes))questions.push('How long is the rest between intervals?');
 }
 return {name:nameFor(blocks),blocks,questions,unread:[...new Set(unread.filter(Boolean))]};
}
function nameFor(blocks:Block[]):string{
 const main=blocks.find(b=>b.kind==='repeat')||[...blocks].sort((a,b)=>(b.minutes||0)-(a.minutes||0))[0];
 if(!main)return 'My workout';
 const length=Number.isFinite(main.minutes)?(main.minutes<1?Math.round(main.minutes*60)+' sec':main.minutes+' min'):'',power=says(main);
 return ((main.kind==='repeat'?main.count+' x ':'')+(length&&power?length+' at '+power:length||power||'intervals')).replace('at free','free').slice(0,60);
}
