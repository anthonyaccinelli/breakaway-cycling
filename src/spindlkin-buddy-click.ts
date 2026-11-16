/** Zwift Click V1 Buddy gesture router.
 * + hold 3s opens full-screen Buddy; while open short +/- navigate,
 * - hold 3s selects. Short presses OUTSIDE Buddy continue virtual shifting.
 * Edge events come from existing hardware decoder. Timer makes long presses
 * work without repeated Bluetooth notifications. NO trainer control here.
 */
import type {ClickState} from './zwift-click';
export type BuddyClickAction='open'|'up'|'down'|'select';
export function createSpindlkinBuddyClickControls(options:{
 isGame:()=>boolean;
 isBuddyOpen:()=>boolean;
 command:(action:BuddyClickAction)=>boolean;
 shortPress:(button:'plus'|'minus')=>void;
 holdMs?:number;
 schedule?:(fn:()=>void,ms:number)=>ReturnType<typeof setTimeout>;
 cancel?:(id:ReturnType<typeof setTimeout>)=>void;
}){
 const schedule=options.schedule||((fn:()=>void,ms:number)=>setTimeout(fn,ms));
 const cancel=options.cancel||((id:ReturnType<typeof setTimeout>)=>clearTimeout(id));
 const hold=options.holdMs||3000;
 let last:ClickState={plus:false,minus:false};
 const timers:{plus:ReturnType<typeof setTimeout>|null;minus:ReturnType<typeof setTimeout>|null}={plus:null,minus:null};
 const held={plus:false,minus:false};
 function clear(button:'plus'|'minus'){
  const timer=timers[button];if(timer!==null)cancel(timer);
  timers[button]=null;
 }
 function handle(next:ClickState){
  for(const button of ['plus','minus'] as const){
   const pressed=next[button],before=last[button];
   if(pressed&&!before){
    held[button]=false;
    if(button==='plus'&&options.isGame()&&!options.isBuddyOpen()){
     timers.plus=schedule(()=>{
      timers.plus=null;
      if(!last.plus||!options.isGame()||options.isBuddyOpen())return;
      held.plus=options.command('open');
     },hold);
    }else if(button==='minus'&&options.isGame()&&options.isBuddyOpen()){
     timers.minus=schedule(()=>{
      timers.minus=null;
      if(!last.minus||!options.isBuddyOpen())return;
      held.minus=options.command('select');
     },hold);
    }
   }else if(!pressed&&before){
    clear(button);
    if(!held[button]){
     if(options.isGame()&&options.isBuddyOpen()){
      options.command(button==='plus'?'up':'down');
     }else options.shortPress(button);
    }
    held[button]=false;
   }
  }
  last={...next};
 }
 function reset(){
  clear('plus');clear('minus');
  last={plus:false,minus:false};
  held.plus=false;held.minus=false;
 }
 return {handle,reset};
}
