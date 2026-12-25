import {getSpindlkinPalette,colorMilestone,recolorSpindlkinPixels} from './spindlkin-level-palettes';
/** Embeds verified pixel-art PNG bytes into rendered SVGs.
 * External URLs referenced from a nested Illustrator SVG document can be
 * blocked, while data URLs are self-contained within the document.
 * Cache each fetch across creature/egg rerenders and only update connected
 * nodes, so art survives telemetry updates and scene transitions.
 */
const pixelArtCache=new Map<string,Promise<string>>();
export function pixelArtDataUri(assetPath:string):Promise<string>{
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

const recolorCache=new Map<string,Promise<string>>();
/** Generate a variant *from* the original PNG bytes, never by editing assets.
 * Only original approved palette colors change. Transparent/outline pixels
 * retain exact positions, alphas and image dimensions.
 */
export function levelColorArtDataUri(assetPath:string,speciesId:string,level:number):Promise<string>{
 const tier=colorMilestone(level),palette=getSpindlkinPalette(speciesId,level);
 if(tier===0||!palette)return pixelArtDataUri(assetPath);
 const key=assetPath+'|'+speciesId+'|'+tier;
 let pending=recolorCache.get(key);
 if(!pending){
  pending=pixelArtDataUri(assetPath).then(uri=>new Promise<string>((resolve,reject)=>{
   const image=new Image();
   image.onload=()=>{
    try{
     const canvas=document.createElement('canvas');
     canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
     const context=canvas.getContext('2d',{willReadFrequently:true});
     if(!context)throw Error('Canvas unavailable for approved color variant');
     context.drawImage(image,0,0);
     const pixels=context.getImageData(0,0,canvas.width,canvas.height);
     recolorSpindlkinPixels(pixels.data,palette);
     context.putImageData(pixels,0,0);
     resolve(canvas.toDataURL('image/png'));
    }catch(error){reject(error);}
   };
   image.onerror=()=>reject(Error('Cannot decode sprite '+assetPath));
   image.src=uri;
  })).catch(error=>{recolorCache.delete(key);throw error;});
  recolorCache.set(key,pending);
 }
 return pending;
}

export function attachPixelArt(image:SVGImageElement,assetPath:string,speciesId?:string,level=1):void{
 // Don't rely on remote resources being permitted inside an SVG <object>.
 // Keep a stable PNG marker for browser and accessibility regression checks.
 image.setAttribute('data-pk-art-source',assetPath);
 image.setAttribute('data-pk-art-state','loading');
 if(speciesId){
  image.setAttribute('data-pk-color-level',String(colorMilestone(level)));
  image.setAttribute('data-pk-species-id',speciesId);
 }
 void (speciesId?levelColorArtDataUri(assetPath,speciesId,level):pixelArtDataUri(assetPath)).then(uri=>{
  if(!image.isConnected)return;
  image.setAttribute('href',uri);
  image.setAttributeNS('http://www.w3.org/1999/xlink','href',uri);
  image.setAttribute('data-pk-art-state','ready');
 }).catch(()=>{
  if(image.isConnected)image.setAttribute('data-pk-art-state','error');
 });
}
