/** Pedalkin – Biome 01 encounter catalogue.
 * Working species names from the original creature catalog.
 * Rarity affects *selection weight*, not effort required to capture.
 * Artwork is provisional until each species has approved 460x370 art.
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
 // Egg-exclusive species; zero weight and a separate egg ID pool make them hatch-only.
 {id:'spriglet',name:'Spriglet',rarity:'common',weight:0,kind:'pinecone',accent:'#9bd866',dark:'#476d3d',personality:'gentle'},
 // Egg-exclusive species: never in the weighted wild encounter pool.
 {id:'acornel',name:'Acornel',rarity:'common',weight:0,kind:'squirrel',accent:'#bfa376',dark:'#6f5535',personality:'curious'},
 {id:'pinelet',name:'Pinelet',rarity:'common',weight:0,kind:'pinecone',accent:'#a2b965',dark:'#556934',personality:'shy'},
 {id:'twiglet',name:'Twiglet',rarity:'common',weight:0,kind:'rabbit',accent:'#be9569',dark:'#735337',personality:'playful'},
 {id:'bramblekin',name:'Bramblekin',rarity:'uncommon',weight:0,kind:'fox',accent:'#7da96c',dark:'#3c6550',personality:'stubborn'},
 {id:'lichenling',name:'Lichenling',rarity:'uncommon',weight:0,kind:'fungus',accent:'#9bb9a5',dark:'#526a61',personality:'gentle'},
 {id:'dewfern',name:'Dewfern',rarity:'uncommon',weight:0,kind:'moth',accent:'#89cbb8',dark:'#467977',personality:'shy'},
 {id:'rootwarden',name:'Rootwarden',rarity:'rare',weight:0,kind:'guardian',accent:'#a18c64',dark:'#61513f',personality:'stubborn'},
 {id:'stonebloom',name:'Stonebloom',rarity:'rare',weight:0,kind:'rock',accent:'#b0b997',dark:'#657367',personality:'gentle'},
 {id:'lumireign',name:'Lumireign',rarity:'mystic',weight:0,kind:'guardian',accent:'#b9a4d8',dark:'#6d568f',personality:'curious'},
 {id:'pipcone',name:'Pipcone',rarity:'common',weight:14,kind:'pinecone',accent:'#b9874e',dark:'#67492f',personality:'curious'},
 {id:'mossprout',name:'Mossprout',rarity:'common',weight:14,kind:'deer',accent:'#96bf74',dark:'#55744a',personality:'shy'},
 {id:'dear',name:'Dear',rarity:'common',weight:14,kind:'deer',accent:'#dfaa73',dark:'#6d492f',personality:'gentle',artSrc:'/pedalkin/creatures/dear.png'},
 {id:'peary',name:'Peary',rarity:'common',weight:14,kind:'moth',accent:'#14e628',dark:'#1554ad',personality:'playful',artSrc:'/pedalkin/creatures/peary.png'},
 {id:'fernie',name:'Fernie',rarity:'common',weight:14,kind:'guardian',accent:'#58bd49',dark:'#2c7735',personality:'gentle',artSrc:'/pedalkin/creatures/fernie.png'},
 {id:'fernbit',name:'Fernbit',rarity:'common',weight:14,kind:'rabbit',accent:'#a4d096',dark:'#5b9277',personality:'shy'},
 {id:'hedgie',name:'Hedgie',rarity:'common',weight:14,kind:'rabbit',accent:'#63b750',dark:'#2e7138',personality:'playful',artSrc:'/pedalkin/creatures/hedgie.png'},
 {id:'hootwig',name:'Hootwig',rarity:'uncommon',weight:8,kind:'owl',accent:'#c4a27a',dark:'#816746',personality:'curious'},
 {id:'bumblebark',name:'Bumblebark',rarity:'uncommon',weight:8,kind:'bear',accent:'#b28b62',dark:'#765a43',personality:'gentle'},
 {id:'glimmoth',name:'Glimmoth',rarity:'uncommon',weight:8,kind:'moth',accent:'#c4c9e9',dark:'#717ba3',personality:'shy'},
 {id:'pebblit',name:'Pebblit',rarity:'uncommon',weight:8,kind:'rock',accent:'#9eac91',dark:'#69776c',personality:'stubborn'},
 {id:'mossgob',name:'Bob Moss',rarity:'common',weight:14,kind:'rock',accent:'#78bd61',dark:'#515a54',personality:'stubborn',artSrc:'/pedalkin/creatures/bob-moss.png'},
 {id:'shroomble',name:'Shroomble',rarity:'rare',weight:3,kind:'fungus',accent:'#a997d6',dark:'#73629f',personality:'shy'},
 {id:'elderoot',name:'Elderoot',rarity:'mystic',weight:0.6,kind:'guardian',accent:'#adbe83',dark:'#6e8b59',personality:'stubborn'},
 // New wild discoveries completing the 30-species Pine Forest biome.
 {id:'barkbud',name:'Barkbud',rarity:'common',weight:14,kind:'bear',accent:'#b99465',dark:'#6b593b',personality:'gentle'},
 {id:'needlefinch',name:'Needlefinch',rarity:'common',weight:14,kind:'owl',accent:'#88a863',dark:'#4d6440',personality:'curious'},
 {id:'cloveroo',name:'Cloveroo',rarity:'common',weight:14,kind:'rabbit',accent:'#a8cb77',dark:'#587c53',personality:'playful'},
 {id:'puddlehop',name:'Puddlehop',rarity:'common',weight:14,kind:'rabbit',accent:'#87bbba',dark:'#447a83',personality:'shy'},
 {id:'tumbletwig',name:'Tumbletwig',rarity:'common',weight:14,kind:'squirrel',accent:'#c4a276',dark:'#786047',personality:'playful'},
 {id:'sapsqueak',name:'Sapsqueak',rarity:'common',weight:14,kind:'squirrel',accent:'#e1b568',dark:'#815f38',personality:'curious'},
 {id:'dewdrop',name:'Dewdrop',rarity:'common',weight:14,kind:'moth',accent:'#a5d2bc',dark:'#5a8f86',personality:'gentle'},
 {id:'hushowl',name:'Hushowl',rarity:'uncommon',weight:8,kind:'owl',accent:'#a5a1c6',dark:'#5b5c86',personality:'shy'},
 {id:'lanternmoth',name:'Lanternmoth',rarity:'uncommon',weight:8,kind:'moth',accent:'#efc376',dark:'#a66b52',personality:'curious'},
 {id:'bristleback',name:'Bristleback',rarity:'uncommon',weight:8,kind:'bear',accent:'#ae977e',dark:'#6f6151',personality:'stubborn'},
 {id:'thistlefox',name:'Thistlefox',rarity:'uncommon',weight:8,kind:'fox',accent:'#c792ba',dark:'#81577c',personality:'playful'},
 {id:'rainroot',name:'Rainroot',rarity:'uncommon',weight:8,kind:'guardian',accent:'#7baba1',dark:'#416e66',personality:'gentle'},
 {id:'pebblepup',name:'Pebblepup',rarity:'uncommon',weight:8,kind:'fox',accent:'#a0a49a',dark:'#62675e',personality:'curious'},
 {id:'starfern',name:'Starfern',rarity:'rare',weight:3,kind:'guardian',accent:'#b4d9c2',dark:'#5e8f7a',personality:'shy'},
 {id:'mooncap',name:'Mooncap',rarity:'rare',weight:3,kind:'fungus',accent:'#bcaedb',dark:'#6d5e9d',personality:'gentle'},
 {id:'emberant',name:'Emberant',rarity:'rare',weight:3,kind:'fox',accent:'#e5a35f',dark:'#915147',personality:'stubborn'},
];
/** Wild encounters only; egg exclusives remain in the Pedaldex but never enter the roll. */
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
 const favorites=['dear','mossgob','hedgie','peary','fernie','mossprout','pipcone','fernbit',
  'hootwig','glimmoth','bumblebark','pebblit','shroomble','elderoot'];
 const order=[...favorites,...PINE_FOREST_WILD.filter(creature=>!favorites.includes(creature.id)).map(creature=>creature.id)];
 const id=order[((index%order.length)+order.length)%order.length];
 return PINE_FOREST_SPOKEMON.find(c=>c.id===id)!;
}
