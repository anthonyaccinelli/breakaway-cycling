/** One pixel-art scene per biome drives both screens:
 *  - Explore shows the whole 480x290 image in its 1160x700 window.
 *  - Encounter frames a 240x135 window of it (chosen by the artist) at the
 *    same pixel scale as the 64x64 creature sprites.
 *  - A camera zoom moves between the two framings.
 *
 * Files (all optional; missing ones fall back to the legacy art):
 *  public/pedalkin/biomes/<biome>-scene.png   480x290 recommended
 *  public/pedalkin/biomes/scenes.json         {"forest":{"x":120,"y":155},...}
 *    x/y = top-left of the 240x135 encounter frame inside the scene image.
 */
import type {BiomeId} from './spindlkin-biome-journey';

export const SCENE_SIZE={width:480,height:290} as const;
export const ENCOUNTER_FRAME={width:240,height:135} as const;
/** Encounter template inside the 240x135 frame (see docs/NATIVE_BACKDROPS.md). */
export const BACKDROP_TEMPLATE={width:240,height:135,groundRow:89,viewBottomRow:90,
 creature:{x:88,y:25,size:64}} as const;
/** Explore artboard window that shows the landscape (1920x1080 artboard units). */
export const EXPLORE_WINDOW={x:380.6,y:111.3,width:1160,height:700} as const;

export type Crop={x:number;y:number;w:number;h:number};
export type SceneArt={url:string;width:number;height:number;crop:Crop;kind:'scene'|'encounter'};

const BIOMES:readonly BiomeId[]=['forest','coast','desert','mountain'];
const sceneUrl=(biome:BiomeId)=>'pedalkin/biomes/'+biome+'-scene.png';
const encounterUrl=(biome:BiomeId)=>'pedalkin/biomes/'+biome+'-encounter.png';
const appPath=(s:string)=>new URL(s.startsWith('/')?s.slice(1):s,document.baseURI).pathname;

let framesPromise:Promise<Partial<Record<BiomeId,{x:number;y:number}>>>|null=null;
function loadFrames(){
 if(!framesPromise)framesPromise=fetch(appPath('pedalkin/biomes/scenes.json'),{cache:'no-cache'})
  .then(r=>r.ok?r.json():{}).then(v=>v&&typeof v==='object'?v:{}).catch(()=>({}));
 return framesPromise;
}
function probe(url:string):Promise<{url:string;width:number;height:number}|null>{
 return new Promise(resolve=>{
  const img=new Image();
  img.onload=()=>resolve(img.naturalWidth>0&&img.naturalHeight>0?{url,width:img.naturalWidth,height:img.naturalHeight}:null);
  img.onerror=()=>resolve(null);
  img.src=url;
 });
}
const cache=new Map<BiomeId,Promise<SceneArt|null>>();
const settled=new Map<BiomeId,SceneArt|null>();
/** Default frame: bottom-centre of the scene. */
export function defaultFrame(width:number,height:number):{x:number;y:number}{
 return {x:Math.round((width-ENCOUNTER_FRAME.width)/2),y:Math.max(0,height-ENCOUNTER_FRAME.height)};
}
/** The scene for a biome (full explore image + encounter crop), else a
 * standalone 240x135 encounter backdrop, else null. Cached per session. */
export function loadSceneArt(biome:BiomeId):Promise<SceneArt|null>{
 let known=cache.get(biome);
 if(!known){
  known=(async()=>{
   const scene=await probe(appPath(sceneUrl(biome)));
   if(scene&&scene.width>=ENCOUNTER_FRAME.width&&scene.height>=ENCOUNTER_FRAME.height){
    const frames=await loadFrames();
    const wanted=frames[biome]||defaultFrame(scene.width,scene.height);
    const x=Math.max(0,Math.min(scene.width-ENCOUNTER_FRAME.width,Math.round(Number(wanted.x)||0)));
    const y=Math.max(0,Math.min(scene.height-ENCOUNTER_FRAME.height,Math.round(Number(wanted.y)||0)));
    return {...scene,kind:'scene' as const,crop:{x,y,w:ENCOUNTER_FRAME.width,h:ENCOUNTER_FRAME.height}};
   }
   const backdrop=await probe(appPath(encounterUrl(biome)));
   if(backdrop)return {...backdrop,kind:'encounter' as const,crop:{x:0,y:0,w:backdrop.width,h:backdrop.height}};
   return null;
  })().then(art=>{settled.set(biome,art);return art;});
  cache.set(biome,known);
 }
 return known;
}
/** Battlefield scenes for the minimal encounter screen (owner, Dec 31): Pedalborn's battle art
 * for the matching chapter (forest 2, coast 1, desert 3, mountain 4), at least 240x135. The
 * encounter shows 135 rows (from row y, else the bottom ones), starting at column x, which keeps the creature clear of
 * bushes, bones and logs. The owner's 320x120 art is untouched in every file; the ground below it
 * (and the forest above it) is stand-in until the owner's 320x180 versions replace the files (mountain: done, Dec 31). */
export const FIELD_SCENES:Partial<Record<BiomeId,{file:string;x:number;y?:number}>>={
 forest:{file:'forest-field.png',x:78},coast:{file:'coast-field.png',x:40},
 desert:{file:'desert-field.png',x:63},mountain:{file:'mountain-field.png',x:40,y:20}};
const fieldCache=new Map<BiomeId,Promise<SceneArt|null>>();
export function loadFieldArt(biome:BiomeId):Promise<SceneArt|null>{
 const field=FIELD_SCENES[biome];
 if(!field)return loadSceneArt(biome);
 let known=fieldCache.get(biome);
 if(!known){
  known=probe(appPath('pedalkin/biomes/'+field.file)).then(art=>art&&art.width>=field.x+ENCOUNTER_FRAME.width&&art.height>=ENCOUNTER_FRAME.height
   ?{...art,kind:'scene' as const,crop:{x:field.x,y:field.y??art.height-ENCOUNTER_FRAME.height,w:ENCOUNTER_FRAME.width,h:ENCOUNTER_FRAME.height}}:loadSceneArt(biome));
  fieldCache.set(biome,known);
 }
 return known;
}
/** Synchronous view of an already-loaded scene (undefined = not loaded yet). */
export function sceneArtNow(biome:BiomeId):SceneArt|null|undefined{return settled.get(biome);}
export function preloadSceneArt():void{for(const biome of BIOMES)void loadSceneArt(biome);}

export type Framing={scale:number;imgLeft:number;imgTop:number;imgWidth:number;imgHeight:number;
 spriteSize:number;feetFromBottom:number};
/** Encounter framing inside a scene box of landW x landH. The crop is scaled
 * like a 240x135 backdrop: covering the scene with row 90 at the HUD edge,
 * creature feet on row 89, and (on very wide/short screens) fitted so rows
 * 23-90 always show. The full scene image is positioned around the crop. */
export function encounterFraming(landW:number,landH:number,art:SceneArt,spriteNative=64):Framing{
 const {crop}=art,T=BACKDROP_TEMPLATE;
 const rowScale=crop.h/T.height;
 const viewBottom=T.viewBottomRow*rowScale,ground=T.groundRow*rowScale;
 const mustShow=viewBottom-(T.creature.y-2)*rowScale;
 const scale=Math.min(Math.max(landW/crop.w,landH/crop.h),landH/mustShow);
 const cropTop=Math.min(0,Math.max(landH-crop.h*scale,landH-viewBottom*scale));
 const cropLeft=(landW-crop.w*scale)/2;
 return {scale,imgLeft:cropLeft-crop.x*scale,imgTop:cropTop-crop.y*scale,
  imgWidth:art.width*scale,imgHeight:art.height*scale,spriteSize:spriteNative*scale,
  feetFromBottom:landH-(cropTop+ground*scale)};
}
/** Explore framing: the whole image covering the 1160x700 window (centred). */
export function exploreFraming(win:{left:number;top:number;width:number;height:number},art:SceneArt){
 const scale=Math.max(win.width/art.width,win.height/art.height);
 const w=art.width*scale,h=art.height*scale;
 return {scale,imgLeft:win.left+(win.width-w)/2,imgTop:win.top+(win.height-h)/2,imgWidth:w,imgHeight:h};
}
