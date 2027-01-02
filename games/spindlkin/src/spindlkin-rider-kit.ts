// What the rider wears: the tunic and gloves in the color of the gear bought (ride-character.js kit()).
export type RiderKit=[string,string,string,{light:string;shade:string;face:string;arm:string;near:string;far:string},{light:string;dark:string}?];
const PLAIN_KIT:RiderKit=['#9f7355','#543a27','#f4d17d',{light:'#dcaa78',shade:'#9d7049',face:'#e3ab7c',arm:'#d39a6e',near:'#e0a878',far:'#b98760'}];
export const riderKit=():RiderKit=>(globalThis as unknown as {RideCharacter?:{kit?():RiderKit}}).RideCharacter?.kit?.()??PLAIN_KIT;
