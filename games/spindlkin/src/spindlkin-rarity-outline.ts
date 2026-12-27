/** Rarity outline around a Spindlkin. Owner, Dec 27: it shows only while taming
 * (the wild Spindlkin in an encounter) and in the Spindldex, never on the Buddy
 * that follows the rider. */
export type Rarity='common'|'uncommon'|'rare'|'mystic';

/** Rarity colours, as on the Buddy box and encounter card. */
export const RARITY_OUTLINE:Record<Rarity,string>={common:'#8e9298',uncommon:'#3c7fd6',rare:'#e5b52a',mystic:'#9152d6'};

/** The art with a 1-pixel outline in the rarity colour (owner, Dec 27): every
 * clear pixel touching the creature edge-on is filled, inside the art's own
 * bounds so it draws at exactly the same size and place. The original file is
 * never changed. Resolves to the input if the art cannot be read. */
export function rarityOutlineDataUri(src:string,rarity:Rarity|null|undefined):Promise<string>{
 const color=rarity?RARITY_OUTLINE[rarity]:null;
 if(!color)return Promise.resolve(src);
 return new Promise(resolve=>{
  const img=new Image();img.decoding='async';
  img.onload=()=>{
   try{
    const w=img.naturalWidth,h=img.naturalHeight;if(!w||!h){resolve(src);return;}
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const g=c.getContext('2d')!;g.imageSmoothingEnabled=false;g.drawImage(img,0,0);
    const d=g.getImageData(0,0,w,h),a=d.data,solid=(x:number,y:number)=>x>=0&&y>=0&&x<w&&y<h&&a[(y*w+x)*4+3]>=128;
    const rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)),out=new Uint8ClampedArray(a);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
     if(solid(x,y))continue;
     if(solid(x-1,y)||solid(x+1,y)||solid(x,y-1)||solid(x,y+1)){const i=(y*w+x)*4;out[i]=rgb[0];out[i+1]=rgb[1];out[i+2]=rgb[2];out[i+3]=255;}
    }
    g.putImageData(new ImageData(out,w,h),0,0);
    resolve(c.toDataURL('image/png'));
   }catch{resolve(src);}
  };
  img.onerror=()=>resolve(src);
  img.src=src;
 });
}
