/** Pedalkin – Biome 01 encounter catalogue.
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
 {id:'barkbud',name:'Barkbud',rarity:'common',weight:RARITY_WEIGHTS.common,kind:'bear',accent:'#b99465',dark:'#6b593b',personality:'gentle',artSrc:'pedalkin/creatures/barkbud.png'},
 {id:'sapsqueak',name:'Sapsqueak',rarity:'common',weight:RARITY_WEIGHTS.common,kind:'squirrel',accent:'#e1b568',dark:'#815f38',personality:'curious',artSrc:'pedalkin/creatures/sapsqueak.png'},
 {id:'fernbro',name:'Fernbro',rarity:'common',weight:RARITY_WEIGHTS.common,kind:'guardian',accent:'#71c870',dark:'#358045',personality:'gentle',artSrc:'pedalkin/creatures/fernbro.png'},
 {id:'slowroll',name:'Slowroll',rarity:'common',weight:RARITY_WEIGHTS.common,kind:'rock',accent:'#9db58a',dark:'#507260',personality:'gentle',artSrc:'pedalkin/creatures/slowroll.png'},
 {id:'mr-snake',name:'Mr. Snake',rarity:'uncommon',weight:RARITY_WEIGHTS.uncommon,kind:'fox',accent:'#85c879',dark:'#47745e',personality:'curious',artSrc:'pedalkin/creatures/mr-snake.png'},
 {id:'shrewbat',name:'Shrewbat',rarity:'uncommon',weight:RARITY_WEIGHTS.uncommon,kind:'moth',accent:'#ab8d69',dark:'#675343',personality:'shy',artSrc:'pedalkin/creatures/shrewbat.png'},
 {id:'shroomble',name:'Shroomble',rarity:'rare',weight:RARITY_WEIGHTS.rare,kind:'fungus',accent:'#a997d6',dark:'#73629f',personality:'shy',artSrc:'pedalkin/creatures/shroomble.png'},
 {id:'starfern',name:'Starfern',rarity:'rare',weight:RARITY_WEIGHTS.rare,kind:'guardian',accent:'#b4d9c2',dark:'#5e8f7a',personality:'shy',artSrc:'pedalkin/creatures/starfern.png'},
 {id:'mooncap',name:'Mooncap',rarity:'rare',weight:RARITY_WEIGHTS.rare,kind:'fungus',accent:'#bcaedb',dark:'#6d5e9d',personality:'gentle',artSrc:'pedalkin/creatures/mooncap.png'},
 {id:'lumiwing',name:'Lumiwing',rarity:'mystic',weight:RARITY_WEIGHTS.mystic,kind:'moth',accent:'#f4cd66',dark:'#966d5c',personality:'shy',artSrc:'pedalkin/creatures/lumiwing.png'},
];
/** Illustrated creatures only; egg hatches are deferred until their species art exists. */
export const PINE_FOREST_WILD=PINE_FOREST_SPOKEMON.filter(creature=>creature.weight>0);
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
export function nextPreviewSpokemon(index:number):SpokemonSpecies{
 // Familiar creatures first, then include all newly added wild species.
 // Egg-exclusive species are intentionally absent from the wild preview cycle.
 const favorites=['dear','mossgob','hedgie','peary','fernie','pipcone','barkbud','sapsqueak','shroomble','starfern','mooncap'];
 const order=[...favorites,...PINE_FOREST_WILD.filter(creature=>!favorites.includes(creature.id)).map(creature=>creature.id)];
 const id=order[((index%order.length)+order.length)%order.length];
 return PINE_FOREST_SPOKEMON.find(c=>c.id===id)!;
}
