/** Biome-only visual skin for the player's immutable 1920x1080 SVG artboards.
 * Changes ONLY background fill, clipped landscape and six existing grade hues.
 * Every other author element, location, metric, button and menu stays untouched.
 */
import type {BiomeId} from './spindlkin-biome-journey';
import {PEDALKIN_GRADE_COLORS} from './pedalkin-grade-preview';
import {loadSceneArt,EXPLORE_WINDOW} from './spindlkin-scenes';

export type GradePalette=readonly [string,string,string,string,string,string];
export const BIOME_BACKGROUNDS:Record<BiomeId,string>={
 forest:'#232e22',coast:'#356a7a',mountain:'#bbbdb7',desert:'#ba7a3d'
};
export const BIOME_GRADE_PALETTES:Record<BiomeId,GradePalette>={
 forest:PEDALKIN_GRADE_COLORS,
 coast:['#f2d5a0','#dee1e8','#a7d8d9','#6cb8ca','#356da0','#203e6d'],
 mountain:['#f0f2f7','#d6e6f2','#a5c9e9','#6e9fd0','#4064a2','#293f73'],
 desert:['#f6dda7','#ebc892','#d9a666','#bb7f4a','#925a36','#704c2f']
};
/** Grade colours for the full-width road, map, grade box, encounter HUD and
 * always-on-top overlay (approved Nov 24). One race-profile set for climbs in
 * every biome, while downhill and flat road take the biome's own colour, so a
 * stretch without a climb never looks like another biome.
 * Order: downhill, 0-1%, 1-4%, 4-8%, 8-12%, 12%+.
 * The legacy Illustrator artboards (?layout=artboard) keep BIOME_GRADE_PALETTES. */
const RACE_CLIMB=['#e9d77f','#e9a865','#d8695a','#9a4752'] as const;
export const ROAD_GRADE_PALETTES:Record<BiomeId,GradePalette>={
 forest:['#537532', '#618434',...RACE_CLIMB],
 coast:['#a0814d', '#d3ba83',...RACE_CLIMB],
 mountain:['#e0e0d5', '#eeeadc',...RACE_CLIMB],
 desert:['#c19f6b', '#bd773a',...RACE_CLIMB] // downhill is sand: never a red (owner, Dec 31)
};
/** The route map at the top of the screen (owner, Dec 31: "Downhill should never be red. We need to use
 * the standard gradient colors"): climbs go yellow, orange, red, dark red, as on race profiles, and flat
 * road and descents take the biome's own colours, well clear of those four. Same order as above. */
const PROFILE_CLIMB=['#f7d23e','#f28c28','#dc3b2e','#8e1b2e'] as const;
export const ROUTE_GRADE_PALETTES:Record<BiomeId,GradePalette>={
 forest:['#546532','#618434',...PROFILE_CLIMB],
 coast:['#7898a1','#94b4bd',...PROFILE_CLIMB],
 mountain:['#b4b8b0','#e5e5da',...PROFILE_CLIMB],
 desert:['#a07b4e','#cbad7b',...PROFILE_CLIMB]
};
export const BIOME_LANDSCAPE_URLS:Record<Exclude<BiomeId,'forest'>,string>={
 coast:'pedalkin/biomes/coast-landscape.svg',
 mountain:'pedalkin/biomes/mountain-landscape.svg',
 desert:'pedalkin/biomes/desert-landscape.svg'
};
const NS='http://www.w3.org/2000/svg';
const CROSSFADE_MS=6000;
type BiomeState={from:GradePalette;to:GradePalette;start:number;active:BiomeId};
const state=new WeakMap<SVGSVGElement,BiomeState>();
function mix(from:number,to:number,t:number){return Math.round(from*(1-t)+to*t);}
function lerpHex(from:string,to:string,t:number):string{
 if(t<=0)return from;
 if(t>=1)return to;
 const rgb=(hex:string)=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
 const a=rgb(from),b=rgb(to);
 return '#'+a.map((v,i)=>mix(v,b[i],t).toString(16).padStart(2,'0')).join('');
}
export function interpolateBiomePalette(a:GradePalette,b:GradePalette,t:number):GradePalette{
 return a.map((v,i)=>lerpHex(v,b[i],t)) as unknown as GradePalette;
}
export function transitioningGradePalette(svg:SVGSVGElement):GradePalette{
 const current=state.get(svg);
 if(!current)return BIOME_GRADE_PALETTES.forest;
 const t=Math.min(1,(performance.now()-current.start)/CROSSFADE_MS);
 return interpolateBiomePalette(current.from,current.to,t);
}
export function isBiomeTransitioning(svg:SVGSVGElement):boolean{
 const current=state.get(svg);
 return !!current&&performance.now()-current.start<CROSSFADE_MS;
}
/** Initialize (only once) three overlay image layers. The existing Forest
 * image remains under these layers. Each image has identical authored bounds.
 */
export function installBiomeLayers(svg:SVGSVGElement):void{
 if(svg.querySelector('#pk-biome-landscape-layers'))return;
 const source=svg.querySelector<SVGImageElement>('image');
 if(!source)return;
 const group=svg.ownerDocument.createElementNS(NS,'g');
 group.id='pk-biome-landscape-layers';
 group.setAttribute('pointer-events','none');
 for(const id of ['coast','mountain','desert'] as const){
  const image=svg.ownerDocument.createElementNS(NS,'image');
  image.id='pk-biome-landscape-'+id;
  image.setAttribute('x','380.6');
  image.setAttribute('y','111.3');
  image.setAttribute('width','1160');
  image.setAttribute('height','700');
  image.setAttribute('preserveAspectRatio','none');
  image.setAttribute('clip-path','url(#pk-submitted-landscape-clip)');
  image.setAttribute('href',new URL(BIOME_LANDSCAPE_URLS[id],document.baseURI).pathname);
  image.style.opacity='0';
  image.style.transition='opacity '+CROSSFADE_MS+'ms linear';
  group.appendChild(image);
 }
 source.after(group);
 // Native pixel-art scenes (one per biome) sit above the legacy landscapes and
 // only appear once a <biome>-scene.png exists. Same window, crisp pixels.
 const scenes=svg.ownerDocument.createElementNS(NS,'g');
 scenes.id='pk-biome-scene-layers';
 scenes.setAttribute('pointer-events','none');
 for(const id of ['forest','coast','mountain','desert'] as const){
  const image=svg.ownerDocument.createElementNS(NS,'image');
  image.id='pk-biome-scene-'+id;
  image.setAttribute('x',String(EXPLORE_WINDOW.x));
  image.setAttribute('y',String(EXPLORE_WINDOW.y));
  image.setAttribute('width',String(EXPLORE_WINDOW.width));
  image.setAttribute('height',String(EXPLORE_WINDOW.height));
  image.setAttribute('preserveAspectRatio','xMidYMid slice');
  image.setAttribute('clip-path','url(#pk-submitted-landscape-clip)');
  image.style.imageRendering='pixelated';
  image.style.opacity='0';
  image.style.transition='opacity '+CROSSFADE_MS+'ms linear';
  scenes.appendChild(image);
  void loadSceneArt(id).then(art=>{
   if(!art||art.kind!=='scene')return;
   image.setAttribute('href',art.url);
   image.dataset.ready='true';
   syncSceneLayers(svg,true);
  });
 }
 group.after(scenes);
 state.set(svg,{from:BIOME_GRADE_PALETTES.forest,to:BIOME_GRADE_PALETTES.forest,
  start:performance.now()-CROSSFADE_MS,active:'forest'});
}
/** Apply the only three biome differences. All changes are runtime only. */
export function applyBiomeVisuals(svg:SVGSVGElement,id:BiomeId,instant=false):void{
 installBiomeLayers(svg);
 const previous=state.get(svg);
 if(previous?.active===id)return;
 const from=previous?transitioningGradePalette(svg):BIOME_GRADE_PALETTES.forest;
 state.set(svg,{from,to:BIOME_GRADE_PALETTES[id],
  start:performance.now()-(instant?CROSSFADE_MS:0),active:id});
 const background=Array.from(svg.children).find(node=>node.localName==='polygon'
  &&(node.getAttribute('points')||'').startsWith('0 0 0 80')) as SVGPolygonElement|undefined;
 if(background){
  background.style.transition=instant?'none':'fill '+CROSSFADE_MS+'ms linear';
  background.style.fill=BIOME_BACKGROUNDS[id];
 }
 for(const biome of ['coast','mountain','desert'] as const){
  const image=svg.querySelector<SVGImageElement>('#pk-biome-landscape-'+biome);
  if(!image)continue;
  image.style.transition=instant?'none':'opacity '+CROSSFADE_MS+'ms linear';
  image.style.opacity=id===biome?'1':'0';
 }
 svg.dataset.pkActiveBiome=id;
 syncSceneLayers(svg,instant);
}
function syncSceneLayers(svg:SVGSVGElement,instant:boolean):void{
 const active=svg.dataset.pkActiveBiome||'forest';
 for(const biome of ['forest','coast','mountain','desert'] as const){
  const image=svg.querySelector<SVGImageElement>('#pk-biome-scene-'+biome);
  if(!image)continue;
  image.style.transition=instant?'none':'opacity '+CROSSFADE_MS+'ms linear';
  image.style.opacity=active===biome&&image.dataset.ready==='true'?'1':'0';
 }
}
export function activeBiomeForPreview(actual:BiomeId|undefined):BiomeId{
 const override=new URLSearchParams(location.search).get('biomePreview');
 const selected=document.body.dataset.spindlkinPreviewBiome;
 if(override==='1' && (selected==='coast'||selected==='forest'||selected==='mountain'||selected==='desert'))return selected;
 return actual||'forest';
}
