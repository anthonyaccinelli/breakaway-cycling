/** One active companion: either a collected Pedalkin or an incubating egg.
 * The initial preview grants one Woodland Egg; full egg discovery is a later milestone.
 */
export type OwnedEgg={id:string;speciesId:string;name:string;xp:number;requiredXp:number;artVariant?:number};
export const EGG_STORAGE='pedalkin-eggs-v1';
export const ACTIVE_EGG_STORAGE='pedalkin-active-egg-v1';
export const SAMPLE_WOODLAND_EGG:OwnedEgg={id:'woodland-preview-1',speciesId:'spriglet',name:'Woodland Egg',xp:0,requiredXp:900};
export function loadEggs():OwnedEgg[]{
 try{
  const items=JSON.parse(localStorage.getItem(EGG_STORAGE)||'[]');
  if(!Array.isArray(items))return [];
  return items.filter(x=>x&&typeof x.id==='string'&&typeof x.speciesId==='string'
   &&Number.isFinite(x.xp)&&Number.isFinite(x.requiredXp)&&x.requiredXp>0)
   .map(x=>({id:x.id,speciesId:x.speciesId,name:String(x.name||'Egg'),xp:Math.max(0,x.xp),requiredXp:x.requiredXp,artVariant:Number.isInteger(x.artVariant)?Math.max(0,x.artVariant):undefined}));
 }catch{return [];}
}
export function incubate(egg:OwnedEgg,seconds:number):{egg:OwnedEgg;hatched:boolean}{
 const xp=Math.max(0,egg.xp)+Math.max(0,Number.isFinite(seconds)?seconds:0);
 return {egg:{...egg,xp:Math.min(xp,egg.requiredXp)},hatched:xp>=egg.requiredXp};
}

export type EggTier='woodland'|'mossy'|'ancient'|'mystic';
export const EGG_TIERS:Readonly<Record<EggTier,{name:string;seconds:number;species:readonly string[]}>>={
 woodland:{name:'Woodland Egg',seconds:900,species:['spriglet','acornel','pinelet','twiglet']},
 mossy:{name:'Mossy Egg',seconds:2700,species:['bramblekin','lichenling','dewfern']},
 ancient:{name:'Ancient Egg',seconds:5400,species:['rootwarden','stonebloom']},
 mystic:{name:'Mystic Egg',seconds:10800,species:['lumireign']}
};
export const EGG_EXCLUSIVE_IDS=new Set(Object.values(EGG_TIERS).flatMap(t=>t.species));
export const EGG_DROP_FIRST_METERS=2*1609.344;
export function nextEggDiscoveryDistance(currentMeters:number,random:()=>number=Math.random):number{
 return currentMeters+(3+Math.min(1,Math.max(0,random()))*3)*1609.344;
}
/** A nest is encountered roughly once every 3–6 miles; 40% contain eggs. */
export function discoverEgg(random:()=>number=Math.random,id?:string):OwnedEgg|null{
 const chance=Math.min(1,Math.max(0,random()));
 if(chance>=0.40)return null;
 const tierDraw=Math.min(1,Math.max(0,random()));
 const tier:EggTier=tierDraw<.55?'woodland':tierDraw<.83?'mossy':tierDraw<.96?'ancient':'mystic';
 const data=EGG_TIERS[tier];
 const speciesId=data.species[Math.min(data.species.length-1,Math.floor(Math.min(1,Math.max(0,random()))*data.species.length))];
 return {id:id||'egg-'+Date.now()+'-'+Math.random().toString(36).slice(2),speciesId,name:data.name,xp:0,requiredXp:data.seconds};
}

/** Only uploaded, illustrated Pine Forest species hatch in public preview.
 * Preserve original reserved egg-exclusive IDs in historical saved eggs;
 * this reversible mapping does not alter their stored speciesId.
 */
export const PREVIEW_HATCH_SUBSTITUTES:Readonly<Record<string,string>>={
 spriglet:'pipcone',acornel:'dear',pinelet:'peary',twiglet:'hedgie',
 bramblekin:'mr-snake',lichenling:'shrewbat',dewfern:'mr-snake',
 rootwarden:'shroomble',stonebloom:'starfern',lumireign:'lumiwing'
};
export function previewHatchSpeciesId(speciesId:string):string{
 return PREVIEW_HATCH_SUBSTITUTES[speciesId]||speciesId;
}

/** Use only the ten original uploaded Pine Forest egg sprites. Existing saves
 * with no artVariant continue to show the first art in their rarity tier. */
export function eggArtworkSource(egg:OwnedEgg):string{
 const text=egg.name.toLowerCase();
 const rarity:'common'|'uncommon'|'rare'|'mystic'=
  text.includes('mystic')?'mystic':
  text.includes('ancient')||text.includes('rare')?'rare':
  text.includes('mossy')||text.includes('uncommon')?'uncommon':'common';
 const tier:EggTier=rarity==='common'?'woodland':rarity==='uncommon'?'mossy':rarity==='rare'?'ancient':'mystic';
 const reserved=EGG_TIERS[tier].species.indexOf(egg.speciesId);
 const n=Math.min(EGG_TIERS[tier].species.length-1,Math.max(0,egg.artVariant??reserved));
 return 'pedalkin/eggs/'+rarity+(n?'-'+(n+1):'')+'.png';
}
