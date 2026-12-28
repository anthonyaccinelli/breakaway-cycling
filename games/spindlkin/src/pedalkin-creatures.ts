/** Spindlkin encounter catalogues: Pine Forest, Coast, High Desert, Mountains.
 * Only species with uploaded pixel artwork are part of the playable catalogue.
 * Rarity affects *selection weight*, not effort required to capture.
 * Old unillustrated IDs remain in saved data; never erase player progress.
 */
export type SpokemonRarity='common'|'uncommon'|'rare'|'mystic'|'extremely rare';
/** 'extremely rare' is retained as a legacy alias for older callers and saves. */
export const normalizedRarity=(rarity:SpokemonRarity):'common'|'uncommon'|'rare'|'mystic'=>rarity==='extremely rare'?'mystic':rarity;
export const RARITY_WEIGHTS={common:14,uncommon:8,rare:3,mystic:0.6} as const;
export type SpokemonSpecies={
 id:string;name:string;rarity:SpokemonRarity;weight:number;
 kind:'pinecone'|'deer'|'squirrel'|'rabbit'|'mushroom'|'owl'|'bear'|'moth'|'rock'|'fox'|'fungus'|'guardian';
 accent:string;dark:string;personality:'shy'|'curious'|'stubborn'|'gentle'|'playful';
 artSrc?:string;
 variant?:'golden';
};
export const PINE_FOREST_SPOKEMON:readonly SpokemonSpecies[]=[
 {id:'pipcone',name:'Pipcone',rarity:'common',weight:RARITY_WEIGHTS.common,kind:'pinecone',accent:'#b9874e',dark:'#67492f',personality:'curious',artSrc:'pedalkin/creatures/pipcone.png'},
 {id:'dear',name:'Dear',rarity:'common',weight:RARITY_WEIGHTS.common,kind:'deer',accent:'#dfaa73',dark:'#6d492f',personality:'gentle',artSrc:'pedalkin/creatures/dear.png'},
 {id:'peary',name:'Peary',rarity:'common',weight:RARITY_WEIGHTS.common,kind:'moth',accent:'#14e628',dark:'#1554ad',personality:'playful',artSrc:'pedalkin/creatures/peary.png'},
 {id:'fernie',name:'Fernie',rarity:'common',weight:RARITY_WEIGHTS.common,kind:'guardian',accent:'#58bd49',dark:'#2c7735',personality:'gentle',artSrc:'pedalkin/creatures/fernie.png'},
 {id:'hedgie',name:'Hedgie',rarity:'common',weight:RARITY_WEIGHTS.common,kind:'rabbit',accent:'#63b750',dark:'#2e7138',personality:'playful',artSrc:'pedalkin/creatures/hedgie.png'},
 {id:'mossgob',name:'Bob Moss',rarity:'common',weight:RARITY_WEIGHTS.common,kind:'rock',accent:'#78bd61',dark:'#515a54',personality:'stubborn',artSrc:'pedalkin/creatures/bob-moss.png'},
 {id:'barkbud',name:'Barkbud',rarity:'uncommon',weight:RARITY_WEIGHTS.uncommon,kind:'bear',accent:'#b99465',dark:'#6b593b',personality:'gentle',artSrc:'pedalkin/creatures/barkbud.png'},
 {id:'sapsqueak',name:'Sapsqueak',rarity:'common',weight:RARITY_WEIGHTS.common,kind:'squirrel',accent:'#e1b568',dark:'#815f38',personality:'curious',artSrc:'pedalkin/creatures/sapsqueak.png'},
 {id:'fernbro',name:'Fernbro',rarity:'rare',weight:RARITY_WEIGHTS.rare,kind:'guardian',accent:'#71c870',dark:'#358045',personality:'gentle',artSrc:'pedalkin/creatures/fernbro.png'},
 {id:'slowroll',name:'Slowroll',rarity:'common',weight:RARITY_WEIGHTS.common,kind:'rock',accent:'#9db58a',dark:'#507260',personality:'gentle',artSrc:'pedalkin/creatures/slowroll.png'},
 {id:'mr-snake',name:'Mr. Snake',rarity:'rare',weight:RARITY_WEIGHTS.rare,kind:'fox',accent:'#85c879',dark:'#47745e',personality:'curious',artSrc:'pedalkin/creatures/mr-snake.png'},
 {id:'shrewbat',name:'Shrewbat',rarity:'uncommon',weight:RARITY_WEIGHTS.uncommon,kind:'moth',accent:'#ab8d69',dark:'#675343',personality:'shy',artSrc:'pedalkin/creatures/shrewbat.png'},
 {id:'shroomble',name:'Shroomble',rarity:'rare',weight:RARITY_WEIGHTS.rare,kind:'fungus',accent:'#a997d6',dark:'#73629f',personality:'shy',artSrc:'pedalkin/creatures/shroomble.png'},
 {id:'starfern',name:'Starfern',rarity:'mystic',weight:RARITY_WEIGHTS.mystic,kind:'guardian',accent:'#b4d9c2',dark:'#5e8f7a',personality:'stubborn',artSrc:'pedalkin/creatures/starfern.png'},
 {id:'mooncap',name:'Mooncap',rarity:'mystic',weight:RARITY_WEIGHTS.mystic,kind:'fungus',accent:'#bcaedb',dark:'#6d5e9d',personality:'gentle',artSrc:'pedalkin/creatures/mooncap.png'},
 {id:'lumiwing',name:'Lumiwing',rarity:'mystic',weight:RARITY_WEIGHTS.mystic,kind:'moth',accent:'#f4cd66',dark:'#966d5c',personality:'shy',artSrc:'pedalkin/creatures/lumiwing.png'},
 // Nov 18 artist additions (appended so existing indices/epithets stay stable).
 {id:'hushowl',name:'Hushowl',rarity:'rare',weight:RARITY_WEIGHTS.rare,kind:'owl',accent:'#a77b4f',dark:'#5a3d26',personality:'shy',artSrc:'pedalkin/creatures/hushowl.png'},
 {id:'lanternmoth',name:'Lanternmoth',rarity:'mystic',weight:RARITY_WEIGHTS.mystic,kind:'moth',accent:'#e9c25a',dark:'#6e5634',personality:'curious',artSrc:'pedalkin/creatures/lanternmoth.png'},
 {id:'pebblepup',name:'Pebblepup',rarity:'common',weight:RARITY_WEIGHTS.common,kind:'rock',accent:'#a9a9a9',dark:'#5c5c5c',personality:'playful',artSrc:'pedalkin/creatures/pebblepup.png'},
];
/** Illustrated creatures only; egg hatches are deferred until their species art exists. */
export const PINE_FOREST_WILD=PINE_FOREST_SPOKEMON.filter(creature=>creature.weight>0);

/** Biome catalogues (Nov 18). Each biome spawns only its own illustrated
 * species. Temperaments were chosen from each sprite's pose and character. */
export type SpindlkinBiome='forest'|'coast'|'desert'|'mountain';
const art=(id:string)=>'pedalkin/creatures/'+id+'.png';
export const COAST_SPOKEMON:readonly SpokemonSpecies[]=[
 {id:'krablegs',name:'Krablegs',rarity:'uncommon',weight:RARITY_WEIGHTS.uncommon,kind:'squirrel',accent:'#d8402e',dark:'#7a1f16',personality:'playful',artSrc:art('krablegs')},
 {id:'pb-jelly',name:'PB Jelly',rarity:'common',weight:RARITY_WEIGHTS.common,kind:'fungus',accent:'#c06ad0',dark:'#6b3a73',personality:'gentle',artSrc:art('pb-jelly')},
 {id:'sealine',name:'Sealine',rarity:'uncommon',weight:RARITY_WEIGHTS.uncommon,kind:'fox',accent:'#d6a46b',dark:'#7b5734',personality:'curious',artSrc:art('sealine')},
 {id:'oktokin',name:'Oktokin',rarity:'rare',weight:RARITY_WEIGHTS.rare,kind:'fungus',accent:'#a873c8',dark:'#5a3473',personality:'playful',artSrc:art('oktokin')},
 {id:'seaswole',name:'Seaswole',rarity:'common',weight:RARITY_WEIGHTS.common,kind:'owl',accent:'#e8e8e8',dark:'#4a4a4a',personality:'stubborn',artSrc:art('seaswole')},
 {id:'germwhale',name:'Germwhale',rarity:'rare',weight:RARITY_WEIGHTS.rare,kind:'rock',accent:'#9ccf9a',dark:'#4f7c5c',personality:'stubborn',artSrc:art('germwhale')}
];
export const DESERT_SPOKEMON:readonly SpokemonSpecies[]=[
 {id:'sandsneak',name:'Sandsneak',rarity:'common',weight:RARITY_WEIGHTS.common,kind:'fox',accent:'#d99a52',dark:'#6e4524',personality:'shy',artSrc:art('sandsneak')},
 {id:'scorpiyo',name:'ScorpiYo',rarity:'common',weight:RARITY_WEIGHTS.common,kind:'squirrel',accent:'#e0c27a',dark:'#7a6332',personality:'curious',artSrc:art('scorpiyo')},
 {id:'volcamel',name:'Volcamel',rarity:'uncommon',weight:RARITY_WEIGHTS.uncommon,kind:'deer',accent:'#e0874a',dark:'#7c3b1c',personality:'stubborn',artSrc:art('volcamel')}
];
export const MOUNTAIN_SPOKEMON:readonly SpokemonSpecies[]=[
 {id:'sketi',name:'Sketi',rarity:'mystic',weight:RARITY_WEIGHTS.mystic,kind:'bear',accent:'#cfe3f2',dark:'#4f6f8a',personality:'playful',artSrc:art('sketi')}
];
export const BIOME_SPOKEMON:Readonly<Record<SpindlkinBiome,readonly SpokemonSpecies[]>>={
 forest:PINE_FOREST_SPOKEMON,coast:COAST_SPOKEMON,desert:DESERT_SPOKEMON,mountain:MOUNTAIN_SPOKEMON
};
/** Every illustrated species, Pine Forest first so existing indices are stable.
 * Use this for lookups by id (collection, buddy, Pedaldex, overlays). */
export const ALL_SPINDLKIN:readonly SpokemonSpecies[]=[
 ...PINE_FOREST_SPOKEMON,...COAST_SPOKEMON,...DESERT_SPOKEMON,...MOUNTAIN_SPOKEMON
];
export function findSpindlkin(id:string|undefined|null):SpokemonSpecies|undefined{
 if(!id)return undefined;
 const key=id==='bob-moss'?'mossgob':id;
 return ALL_SPINDLKIN.find(creature=>creature.id===key);
}
export function biomeOfSpindlkin(id:string):SpindlkinBiome{
 for(const [biome,list] of Object.entries(BIOME_SPOKEMON) as [SpindlkinBiome,readonly SpokemonSpecies[]][])
  if(list.some(creature=>creature.id===id))return biome;
 return 'forest';
}
const isBiome=(value:unknown):value is SpindlkinBiome=>value==='forest'||value==='coast'||value==='desert'||value==='mountain';
/** Wild pool for a biome. Unknown/empty biomes fall back to Pine Forest. */
export function biomeWild(biome:unknown):readonly SpokemonSpecies[]{
 const list=(isBiome(biome)?BIOME_SPOKEMON[biome]:PINE_FOREST_SPOKEMON).filter(creature=>creature.weight>0);
 return list.length?list:PINE_FOREST_WILD;
}
/** Rarity-weighted encounter pick from the rider's current biome. */
/** `lure`: worn loot that brings Rare and Mystic creatures out more often (0.5 = half as often again). */
export function chooseBiomeSpokemon(biome:unknown,random:()=>number=Math.random,lure=0):SpokemonSpecies{
 const pool=lure>0?biomeWild(biome).map(creature=>creature.rarity==='rare'||creature.rarity==='mystic'?{...creature,weight:creature.weight*(1+lure)}:creature):biomeWild(biome);
 const total=pool.reduce((sum,creature)=>sum+creature.weight,0);
 const value=random();
 let draw=Math.min(1-Number.EPSILON,Math.max(0,Number.isFinite(value)?value:0))*total;
 for(const creature of pool){
  draw-=creature.weight;
  if(draw<0)return creature;
 }
 return pool[pool.length-1];
}
export function choosePineForestSpokemon(random:()=>number=Math.random):SpokemonSpecies{
 const total=PINE_FOREST_WILD.reduce((sum,creature)=>sum+creature.weight,0);
 const value=random();
 let draw=Math.min(1-Number.EPSILON,Math.max(0,Number.isFinite(value)?value:0))*total;
 for(const creature of PINE_FOREST_WILD){
  draw-=creature.weight;
  if(draw<0)return creature;
 }
 return PINE_FOREST_WILD[PINE_FOREST_WILD.length-1];
}
export function nextPreviewSpokemon(index:number,biome?:unknown):SpokemonSpecies{
 // Biome previews show that biome's own creatures; Pine Forest keeps the
 // established favourites-first order below.
 if(isBiome(biome)&&biome!=='forest'){
  const pool=biomeWild(biome);
  return pool[((index%pool.length)+pool.length)%pool.length];
 }
 // Familiar creatures first, then include all newly added wild species.
 // Egg-exclusive species are intentionally absent from the wild preview cycle.
 const favorites=['dear','mossgob','hedgie','peary','fernie','pipcone','barkbud','sapsqueak','shroomble','starfern','mooncap'];
 const order=[...favorites,...PINE_FOREST_WILD.filter(creature=>!favorites.includes(creature.id)).map(creature=>creature.id)];
 const id=order[((index%order.length)+order.length)%order.length];
 return PINE_FOREST_SPOKEMON.find(c=>c.id===id)!;
}
