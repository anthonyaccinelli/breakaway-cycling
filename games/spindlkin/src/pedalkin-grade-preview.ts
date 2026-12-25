/** Grade coloring shared with the in-ride elevation profile.
 * The coloring is view-only and never modifies terrain, resistance or TCX.
 * Ride buckets: downhill, 0–1%, 1–4%, 4–8%, 8–12%, >=12%.
 */
export const PEDALKIN_GRADE_COLORS=['#f6d58c','#9eca96','#6aad38','#989141','#c6744a','#f45853'] as const;
export function gradeColor(grade:number):string{
 return PEDALKIN_GRADE_COLORS[grade<0?0:grade<1?1:grade<4?2:grade<8?3:grade<12?4:5];
}

/** Create an isolated SVG chart with full-height grade-colored terrain bands.
 * Independent polygons avoid repeated clipPath IDs when the chart is cloned
 * into the combined Ride/Devices screen.
 */
export function gradeColoredElevationSvg(samples:readonly number[],totalMeters:number,palette:readonly string[]=PEDALKIN_GRADE_COLORS):string{
 if(samples.length<2||!Number.isFinite(totalMeters)||totalMeters<=0)return '<svg viewBox="0 0 1000 200" role="img" aria-label="No elevation profile available"></svg>';
 const valid=samples.map(e=>Number.isFinite(e)?e:0);
 const low=Math.min(...valid),high=Math.max(...valid),range=Math.max(1,high-low);
 const segments=160;
 const y=(e:number)=>190-(e-low)/range*166;
 const at=(fraction:number)=>{
  const coordinate=Math.min(valid.length-1,Math.max(0,fraction*(valid.length-1)));
  const index=Math.min(valid.length-2,Math.floor(coordinate));
  return valid[index]+(valid[index+1]-valid[index])*(coordinate-index);
 };
 const bands:string[]=[];
 const contour:string[]=[];
 for(let i=0;i<=segments;i++){
  const x=1000*i/segments;
  const elev=at(i/segments);
  contour.push((i?'L':'M')+x.toFixed(2)+' '+y(elev).toFixed(2));
  if(i===segments)break;
  const x2=1000*(i+1)/segments;
  const next=at((i+1)/segments);
  const mid=(i+.5)/segments;
  const before=at(Math.max(0,mid-.5/segments));
  const after=at(Math.min(1,mid+.5/segments));
  const grade=(after-before)/((totalMeters/segments))*100;
  const color=palette[grade<0?0:grade<1?1:grade<4?2:grade<8?3:grade<12?4:5]||gradeColor(grade);
  bands.push('<path d="M'+x.toFixed(2)+' 190 L'+x.toFixed(2)+' '+y(elev).toFixed(2)+' L'+x2.toFixed(2)+' '+y(next).toFixed(2)+' L'+x2.toFixed(2)+' 190 Z" fill="'+color+'"/>');
 }
 const scanlines=Array.from({length:27},(_,i)=>{
  const yline=(30+i*6).toFixed(2);
  return '<line x1="0" x2="1000" y1="'+yline+'" y2="'+yline+'" stroke="#17343b" stroke-opacity=".16" stroke-width="1"/>';
 }).join('');
 return '<svg viewBox="0 0 1000 200" preserveAspectRatio="none" role="img" aria-label="Elevation profile colored by gradient: yellow downhill, light green flat, green easy climbs, olive moderate climbs, orange steep climbs, red very steep climbs">'+bands.join('')+'<path d="'+contour.join(' ')+'" fill="none" stroke="#fcf0d6" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>'+scanlines+'</svg>';
}
