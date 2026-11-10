import {PREVIEW_UPLOADED_PIXEL_ART} from './pedalkin-preview-uploaded-art';
import {PREVIEW_UPLOADED_EGG_ART} from './pedalkin-preview-uploaded-eggs';

/** Embeds verified pixel-art PNG bytes into rendered SVGs.
 * External URLs referenced from a nested Illustrator SVG document can be
 * blocked, while data URLs are self-contained within the document.
 * Cache each fetch across creature/egg rerenders and only update connected
 * nodes, so art survives telemetry updates and scene transitions.
 */
const pixelArtCache=new Map<string,Promise<string>>();
export function pixelArtDataUri(assetPath:string):Promise<string>{
 const key=assetPath.replace(/^\//,'');
 const uploaded=PREVIEW_UPLOADED_PIXEL_ART[key]||PREVIEW_UPLOADED_EGG_ART[key];
 if(uploaded)return Promise.resolve('data:image/png;base64,'+uploaded);
 const url=new URL(assetPath,document.baseURI).href;
 let task=pixelArtCache.get(url);
 if(!task){
  task=fetch(url).then(async response=>{
   if(!response.ok)throw new Error('Missing pixel art: '+url+' ('+response.status+')');
   const blob=await response.blob();
   if(!blob.type.includes('png'))throw new Error('Expected PNG pixel art: '+url);
   return new Promise<string>((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>typeof reader.result==='string'&&reader.result.startsWith('data:image/png;base64,')
     ?resolve(reader.result):reject(new Error('Invalid pixel art data URL: '+url));
    reader.onerror=()=>reject(reader.error||new Error('Cannot read pixel art '+url));
    reader.readAsDataURL(blob);
   });
  }).catch(error=>{pixelArtCache.delete(url);throw error;});
  pixelArtCache.set(url,task);
 }
 return task;
}
export function attachPixelArt(image:SVGImageElement,assetPath:string):void{
 // Don't rely on remote resources being permitted inside an SVG <object>.
 // Keep a stable PNG marker for browser and accessibility regression checks.
 image.setAttribute('data-pk-art-source',assetPath);
 image.setAttribute('data-pk-art-state','loading');
 void pixelArtDataUri(assetPath).then(uri=>{
  if(!image.isConnected)return;
  image.setAttribute('href',uri);
  image.setAttributeNS('http://www.w3.org/1999/xlink','href',uri);
  image.setAttribute('data-pk-art-state','ready');
 }).catch(()=>{
  if(image.isConnected)image.setAttribute('data-pk-art-state','error');
 });
}
