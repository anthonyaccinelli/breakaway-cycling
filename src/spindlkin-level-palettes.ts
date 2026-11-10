/** Pixel-perfect level palettes for three approved Pine Forest sprite masters.
 * Recolor RGB only. The source PNG is never resized or redrawn, and every
 * pixel retains its exact alpha, facial details, outlines and position.
 */
export type ColorMilestone=0|20|50|100;
export const colorMilestone=(level:number):ColorMilestone=>
 level>=100?100:level>=50?50:level>=20?20:0;
export const VARIANT_LEVELS=[20,50,100] as const;
const palette=(pairs:readonly (readonly [string,string])[])=>{
 const result=new Map<number,[number,number,number]>();
 const unpack=(s:string)=>parseInt(s.replace('#',''),16);
 for(const [a,b] of pairs){
  const src=unpack(a),dst=unpack(b);
  result.set(src,[(dst>>16)&255,(dst>>8)&255,dst&255]);
 }
 return result;
};
const DEAR_BASE=['#ff9290','#d99a61','#d89961','#edc6a4','#edc7a4','#e6c09f','#7c6756','#7c6856','#715033'] as const;
const DEAR:Record<20|50|100,readonly string[]>={
 20:['#f18b40','#b56b34','#b46b35','#e3b56f','#e4b671','#d7a865','#704c36','#70503a','#54372d'],
 50:['#b8a0e3','#688899','#688899','#a1c3b4','#a2c4b6','#95b9aa','#536475','#546675','#394b5f'],
 100:['#f4d17d','#e9cf9a','#e8cd98','#fff0c2','#fff0c6','#f6e5b5','#aa895a','#ac8b5d','#7b5e47']
};
const FERNIE:Record<20|50|100,readonly [string,string,string?]>={
 20:['#b6b64f','#687436'],
 50:['#63b3a6','#2b6375'],
 100:['#e8d48c','#8ea94f','#fff2ca']
};
const MOSS:Record<20|50|100,readonly string[]>={
 20:['#b4b14f','#7e7430','#ab6638','#dab276','#6a4a2e'],
 50:['#6ebeb3','#326f7d','#7b858c','#c1cbd0','#52616c'],
 100:['#e4d58c','#9ca85c','#d9ad65','#ffe3a2','#896b48']
};
const MOSS_BASE=['#50cb4e','#2f852e','#a0733c','#cfa572','#624726'] as const;
export function getSpindlkinPalette(speciesId:string,level:number):ReadonlyMap<number,[number,number,number]>|null{
 const tier=colorMilestone(level);
 if(tier===0)return null;
 if(speciesId==='dear')return palette(DEAR_BASE.map((src,i)=>[src,DEAR[tier][i]] as const));
 if(speciesId==='fernie'){
  const [main,shade,cream]=FERNIE[tier];
  const pairs:[string,string][]=[['#71c870',main],['#368135',shade],['#358034',shade]];
  if(cream)for(const v of [240,242,245,246,248,249]){
   const hex='#'+v.toString(16).repeat(3);
   pairs.push([hex,cream]);
  }
  return palette(pairs);
 }
 if(speciesId==='mossgob')return palette(MOSS_BASE.map((src,i)=>[src,MOSS[tier][i]] as const));
 return null;
}
export function recolorSpindlkinPixels(pixels:Uint8ClampedArray,mapping:ReadonlyMap<number,[number,number,number]>):void{
 for(let i=0;i<pixels.length;i+=4){
  if(pixels[i+3]===0)continue;
  const color=(pixels[i]<<16)|(pixels[i+1]<<8)|pixels[i+2];
  const target=mapping.get(color);
  if(!target)continue;
  pixels[i]=target[0];pixels[i+1]=target[1];pixels[i+2]=target[2];
 }
}
