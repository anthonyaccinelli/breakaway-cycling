/** Next animation step that still arrives when the tab is hidden.
 *
 * requestAnimationFrame stops while the Spindlkin tab is in the background or
 * its window is covered (e.g. a game on the TV, the always-on-top overlay in
 * front). Scene transitions are timed with performance.now(), but if their
 * next frame never comes they never finish: the game stays "transitioning",
 * stops ticking, and the overlay is left on the last creature. A timer races
 * the frame, so a hidden tab completes the transition on its next timer tick.
 */
export type CancelStep=()=>void;
export function nextStep(callback:(now:number)=>void,fallbackMs=100):CancelStep{
 let done=false;
 let frame=0;
 let timer:ReturnType<typeof setTimeout>|undefined;
 const run=()=>{
  if(done)return;
  done=true;
  if(frame)cancelAnimationFrame(frame);
  if(timer!==undefined)clearTimeout(timer);
  callback(performance.now());
 };
 frame=typeof requestAnimationFrame==='function'?requestAnimationFrame(run):0;
 timer=setTimeout(run,fallbackMs);
 return ()=>{
  done=true;
  if(frame)cancelAnimationFrame(frame);
  if(timer!==undefined)clearTimeout(timer);
 };
}
