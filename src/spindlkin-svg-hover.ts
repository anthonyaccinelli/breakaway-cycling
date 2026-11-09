/** Recolor original Illustrator button backgrounds on hover/focus.
 *
 * This deliberately changes ONLY the runtime SVG rect fill in the same-origin
 * <object>. An HTML hover layer would cover the authored labels and bleed
 * across the rounded panel edges. Exact rectangles already have the right
 * corner radius and preserve the artist's stroke/border.
 *
 * The source SVG is never rewritten. Legacy (img-backed) view stays untouched.
 */
export const HOVER_GREEN='#9eca96';
type AuthoredRect={x:string;y:string};
const actionRects:Record<string,readonly AuthoredRect[]>={
 generate:[{x:'487.5',y:'422.2'},{x:'496.4',y:'431.2'}],
 surprise:[{x:'487.5',y:'570.3'}],
 endless:[{x:'487.5',y:'675.7'}],
 gpx:[{x:'718.4',y:'675.7'}],
 single:[{x:'487.5',y:'781'}],
 journey:[{x:'718.4',y:'781'}],
 devices:[{x:'27.4',y:'894.2'}],
 start:[{x:'987.1',y:'892.2'}]
};
const deviceRects:Record<string,readonly AuthoredRect[]>={
 trainer:[{x:'987.1',y:'128.4'}],
 hr:[{x:'1279.1',y:'128.4'}],
 cadence:[{x:'987.1',y:'422.3'}],
 power:[{x:'1279.1',y:'422.3'}],
 shifting:[{x:'987.1',y:'716.2'}]
};
export function getAuthoredHoverRects(kind:'action'|'device',id:string):readonly AuthoredRect[]{
 return (kind==='action'?actionRects:deviceRects)[id]||[];
}

/** Call when the submitted Route/Devices SVG object fires load.
 * Interactions use the existing real HTML buttons, retaining Bluetooth and
 * route handlers; only the exact SVG rectangle behind each button recolors.
 */
export function bindAuthoredPanelHover(shell:HTMLElement,svg:SVGSVGElement):void{
 const controls=shell.querySelectorAll<HTMLButtonElement>(
  '[data-combined-action], [data-combined-device], [data-combined-mode]'
 );
 controls.forEach(control=>{
  const kind=control.hasAttribute('data-combined-device')?'device':'action';
  const id=control.dataset.combinedAction||control.dataset.combinedDevice||control.dataset.combinedMode||'';
  const targets=getAuthoredHoverRects(kind,id).map(({x,y})=>
   svg.querySelector<SVGRectElement>('rect[x="'+x+'"][y="'+y+'"]')).filter(
    (node):node is SVGRectElement=>!!node);
  if(!targets.length)return;
  const previous=targets.map(node=>node.style.getPropertyValue('fill'));
  const paint=(active:boolean)=>targets.forEach((node,index)=>{
   if(active)node.style.setProperty('fill',HOVER_GREEN);
   else if(previous[index])node.style.setProperty('fill',previous[index]);
   else node.style.removeProperty('fill');
  });
  const update=()=>paint(control.matches(':hover, :focus-visible')||control.getAttribute('aria-pressed')==='true');
  control.addEventListener('pointerenter',update);
  control.addEventListener('pointerleave',update);
  control.addEventListener('focus',update);
  control.addEventListener('blur',update);
  control.addEventListener('spindlkin:mode-sync',update);
  // Rebuilds/reloads don't leave accidental persistent SVG recoloring.
  update();
 });
}
