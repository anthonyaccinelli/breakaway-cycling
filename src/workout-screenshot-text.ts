/** Turns the text read from a workout screenshot into a sentence for readWorkout().
 *  Knows Garmin Connect's step cards ("Warm up / 15:00 143-196 W / Total Time  Intensity Target",
 *  "6 Times"). Anything else is passed on line by line. Pure: no DOM, no image work.
 */
export type ScreenLine={text:string;x:number}; // x: where the first word starts, in pixels
export type ScreenWorkout={text:string;kind:'garmin'|'text'|'none';notes:string[]};
type Step={label:string;x:number;minutes:number|null;power:string;low?:number;high?:number;rest:boolean};
type Item=Step|{count:number;steps:Step[]};

const VALUES=/total time|intensity target|lap button|distance/i,TIMES=/(\d{1,2})\s*times\b/i,CLOCK=/\b(\d{1,3}(?::\d{2}){1,2})\b/;
const minutesOf=(clock:string)=>{const p=clock.split(':').map(Number);return p.length===3?p[0]*60+p[1]+p[2]/60:p[0]+p[1]/60;};
const say=(minutes:number)=>Number.isInteger(minutes)?minutes+' min':Math.floor(minutes)+':'+String(Math.round(minutes%1*60)).padStart(2,'0');

export function readScreenshotLines(lines:ScreenLine[]):ScreenWorkout{
 const clean=lines.map(l=>({...l,text:l.text.replace(/[–—]/g,'-').replace(/\s+/g,' ').trim()})).filter(l=>l.text);
 return clean.some(l=>/total time|intensity target/i.test(l.text))?garmin(clean):plain(clean);
}

function garmin(lines:ScreenLine[]):ScreenWorkout{
 const notes:string[]=[],items:(Step|{times:number})[]=[];
 let total:number|null=null;
 lines.forEach((line,i)=>{
  const stated=/(?:-|^)\s*(?:(\d+)\s*(?:hours?|hrs?|h)\b)?\s*(\d+)\s*min(?:ute)?s?\b/i.exec(line.text);
  if(total===null&&stated&&!items.length)total=Number(stated[1]||0)*60+Number(stated[2]);
  const times=TIMES.exec(line.text);
  if(times){items.push({times:Number(times[1])});return;}
  // The numbers sit on the row above "Total Time   Intensity Target", and the step's name above them.
  if(!VALUES.test(line.text)||i<2||VALUES.test(lines[i-1].text))return;
  const value=lines[i-1].text,name=lines[i-2],label=name.text.replace(/[^a-z ]/gi,' ').replace(/\s+/g,' ').trim()||'Step';
  const clock=CLOCK.exec(value),range=/(\d+)\s*-\s*(\d+)\s*(w|%)/i.exec(value),single=/(\d+)\s*(w\b|%)/i.exec(value);
  const step:Step={label,x:name.x,minutes:clock?minutesOf(clock[1]):null,power:'',rest:/recover|rest/i.test(label)};
  if(range){
   const low=Number(range[1]),high=Number(range[2]);
   // A lost digit ("17-170 W") makes a range no plan would use: ask instead of training on it.
   if(high>low&&high<=low*2&&high<=2000){step.low=low;step.high=high;step.power=Math.round((low+high)/2)+(range[3]==='%'?'%':'w');}
  }else if(single&&Number(single[1])<=2000)step.power=single[1]+(single[2]==='%'?'%':'w');
  else if(/no target/i.test(value))step.power='free';
  else{const zone=/zone\s*([1-5])/i.exec(value);if(zone)step.power='zone '+zone[1];}
  if(!step.power)notes.push('I couldn’t read the power for “'+label+'”, so check that one.');
  items.push(step);
 });
 const steps=items.filter((x):x is Step=>'label' in x);
 if(!steps.length)return plain(lines);
 // A repeat holds the steps indented under it, or if nothing is indented, up to the first recovery.
 const outer=Math.min(...steps.map(s=>s.x)),indented=(s:Step)=>s.x>outer+Math.max(8,outer*.15);
 const tree:Item[]=[];
 for(let i=0;i<items.length;i++){
  const it=items[i];
  if('label' in it){tree.push(it);continue;}
  const group:Step[]=[];
  while(i+1<items.length&&'label' in items[i+1]){
   const next=items[i+1] as Step;
   if(steps.some(indented)?!indented(next):/warm|cool/i.test(next.label))break;
   group.push(next);i++;
   if(!steps.some(indented)&&next.rest)break;
  }
  if(group.length)tree.push({count:it.times,steps:group});
 }
 // Garmin's note ("6x2:00@295W") gives the exact watts inside the range it shows.
 for(const line of lines)for(const m of line.text.matchAll(/(\d+)\s*x\s*(\d+:\d{2}|\d+)\D{0,8}?@\s*(\d+)\s*w/gi))
  for(const g of tree)if('count' in g&&g.count===Number(m[1])){const work=g.steps[0],watts=Number(m[3]);if(work.low&&work.high&&work.power.endsWith('w')&&watts>=work.low&&watts<=work.high)work.power=watts+'w';}
 // Garmin leaves out the last recovery in some plans; the total time says which.
 const sum=(skipLast:boolean)=>tree.reduce((n,t)=>n+('count' in t
  ?t.count*t.steps.reduce((a,s)=>a+(s.minutes||0),0)-(skipLast&&t.steps.at(-1)!.rest?t.steps.at(-1)!.minutes||0:0):t.minutes||0),0);
 const near=(n:number)=>total!==null&&Math.abs(n-total)<.75,known=steps.every(s=>s.minutes!==null);
 const skipLast=!near(sum(false))&&near(sum(true));
 if(known&&total!==null){
  if(near(sum(skipLast)))notes.push('It adds up to the '+total+' minutes in your screenshot.');
  else notes.push('Your screenshot says '+total+' minutes, but these steps add up to '+Math.round(sum(false))+'. Check the numbers.');
 }
 const phrase=(s:Step)=>{
  const cue=/warm/i.test(s.label)?' warm up':/cool/i.test(s.label)?' cool down':s.rest?' rest':'',power=s.power==='free'?' free':s.power?' at '+s.power:'';
  return ((s.minutes===null?'':say(s.minutes))+cue+power).trim()||'steady';
 };
 const out=tree.flatMap(t=>{
  if(!('count' in t))return [phrase(t)];
  const [work,rest]=t.steps;
  if(t.count>1&&t.steps.length===2&&rest.rest)return [t.count+'x '+phrase(work)+' with '+phrase(rest)+(skipLast?' between':' after each')];
  return Array.from({length:t.count},(_,i)=>t.steps.filter((s,j)=>!(skipLast&&i===t.count-1&&j===t.steps.length-1&&s.rest)).map(phrase)).flat();
 });
 return {text:out.join(', ').slice(0,1500),kind:'garmin',notes};
}

/** Any other list of steps: keep the lines that describe one, drop dates, totals and scores. */
function plain(lines:ScreenLine[]):ScreenWorkout{
 const noise=/\b(?:mon|tues|wednes|thurs|fri|satur|sun)day\b|\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.? \d|\b20\d\d\b|training effect|\btss\b|\bkj\b|\bkcal\b|calorie|\bscore\b|\btotal\b|\bbpm\b|\d\s*(?:km|mi|miles)\b/i;
 const keep=lines.map(l=>l.text.replace(/^[^a-z0-9(]+/i,'')).filter(t=>!noise.test(t)&&(/\d\s*(?:w\b|watts?|%|min|sec|h\b|m\b|s\b|x\b)|\d:\d\d|\d\s*x\s*\d/i.test(t)));
 return keep.length?{text:keep.join(', ').slice(0,1500),kind:'text',notes:[]}:{text:'',kind:'none',notes:[]};
}
