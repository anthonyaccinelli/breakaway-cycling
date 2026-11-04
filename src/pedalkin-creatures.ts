/** Pedalkin – Biome 01 encounter catalogue.
 * Working species names from the original creature catalog.
 * Rarity affects *selection weight*, not effort required to capture.
 * Artwork is provisional until each species has approved 460x370 art.
 */
export type SpokemonRarity='common'|'uncommon'|'rare'|'extremely rare';
export type SpokemonSpecies={
 id:string;name:string;rarity:SpokemonRarity;weight:number;
 kind:'pinecone'|'deer'|'squirrel'|'rabbit'|'mushroom'|'owl'|'bear'|'moth'|'rock'|'fox'|'fungus'|'guardian';
 accent:string;dark:string;personality:'shy'|'curious'|'stubborn'|'gentle'|'playful';
 artSrc?:string;
 variant?:'golden';
};
export const PINE_FOREST_SPOKEMON:readonly SpokemonSpecies[]=[
 // Egg-exclusive preview hatchling. Weight zero ensures normal wild encounters cannot select it.
 {id:'spriglet',name:'Spriglet',rarity:'rare',weight:0,kind:'pinecone',accent:'#9bd866',dark:'#476d3d',personality:'gentle'},
 // Egg-exclusive species: never in the weighted wild encounter pool.
 {id:'acornel',name:'Acornel',rarity:'rare',weight:0,kind:'squirrel',accent:'#bfa376',dark:'#6f5535',personality:'curious'},
 {id:'pinelet',name:'Pinelet',rarity:'rare',weight:0,kind:'pinecone',accent:'#a2b965',dark:'#556934',personality:'shy'},
 {id:'twiglet',name:'Twiglet',rarity:'rare',weight:0,kind:'rabbit',accent:'#be9569',dark:'#735337',personality:'playful'},
 {id:'bramblekin',name:'Bramblekin',rarity:'rare',weight:0,kind:'fox',accent:'#7da96c',dark:'#3c6550',personality:'stubborn'},
 {id:'lichenling',name:'Lichenling',rarity:'rare',weight:0,kind:'fungus',accent:'#9bb9a5',dark:'#526a61',personality:'gentle'},
 {id:'dewfern',name:'Dewfern',rarity:'rare',weight:0,kind:'moth',accent:'#89cbb8',dark:'#467977',personality:'shy'},
 {id:'rootwarden',name:'Rootwarden',rarity:'extremely rare',weight:0,kind:'guardian',accent:'#a18c64',dark:'#61513f',personality:'stubborn'},
 {id:'stonebloom',name:'Stonebloom',rarity:'extremely rare',weight:0,kind:'rock',accent:'#b0b997',dark:'#657367',personality:'gentle'},
 {id:'lumireign',name:'Lumireign',rarity:'extremely rare',weight:0,kind:'guardian',accent:'#b9a4d8',dark:'#6d568f',personality:'curious'},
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
 {id:'elderoot',name:'Elderoot',rarity:'extremely rare',weight:0.6,kind:'guardian',accent:'#adbe83',dark:'#6e8b59',personality:'stubborn'},
];
export function choosePineForestSpokemon(random= Math.random):SpokemonSpecies{
 const weight=PINE_FOREST_SPOKEMON.reduce((sum,creature)=>sum+creature.weight,0);
 let draw=Math.max(0,Math.min(1-Number.EPSILON,random()))*weight;
 for(const creature of PINE_FOREST_SPOKEMON){draw-=creature.weight;if(draw<0)return creature;}
 return PINE_FOREST_SPOKEMON[0];
}
export function nextPreviewSpokemon(index:number):SpokemonSpecies{
 // Curated showcase order; every Pine Forest species is reachable.
 // Normal encounters use the weighted random picker above.
 const order=['dear','mossgob','hedgie','peary','fernie','mossprout','pipcone','fernbit',
  'hootwig','glimmoth','bumblebark','pebblit','shroomble','elderoot'];
 const id=order[((index%order.length)+order.length)%order.length];
 return PINE_FOREST_SPOKEMON.find(c=>c.id===id)!;
}
