/** Runtime-only Corruption/Purification art treatment. The author-supplied
 * 1920x1080 Illustrator files and each creature's source PNG remain unchanged.
 */
import {PINE_FOREST_SPOKEMON} from './pedalkin-creatures';
const NS='http://www.w3.org/2000/svg';
const EPITHETS=[
 'Keeper of First Light','Dawnleaf Wanderer','Lantern of Morning','Amberwind Guardian',
 'Promise of the Glade','Light in the Roots','Star of Dewfall','Stoneheart Sentinel',
 'Moonlit Bloom','Beacon of the High Grove','Verdant Pathmaker','Sunlit Trailblazer',
 'Guardian of Gentle Rain','Brightsong Companion','Kindred of the Meadow','Whisper of Spring',
 'Bringer of Small Wonders','Oath of Wildwood','Goldenbranch Guide','Silverwing Herald',
 'Watchful Pebble','Heart of the Old Forest','Cloudblossom Friend','Evergreen Crown',
 'Starlit Trailkeeper','Watcher of Fernlight','Friend of New Beginnings','Hearth of the Grove',
 'Seed of Tomorrow','Song of Warm Earth','Keeper of Falling Light','Twilight Redeemer',
 'Radiant Wayfarer','Sunburst Companion','Promise of Moonrise','Spirit of Starlight',
 'Gladeheart Protector','Bloom of Quiet Skies','Light of Deep Roots','Ember of the Dawn'
];
export type PurifiedVisual={title:string;accent:string;filter:string};
export function purifiedVisual(speciesId:string):PurifiedVisual{
 const index=PINE_FOREST_SPOKEMON.findIndex(x=>x.id===speciesId);
 const n=Math.max(0,index);
 // A species-specific but consistent ivory/gold colorway; never randomizes
 // an already-purified collectible on a subsequent visit.
 const hue=31+n%11;
 return {title:EPITHETS[n]||'Protector of the Light',
  accent:`hsl(${hue} 80% ${79+n%9}%)`,
  filter:`grayscale(.75) sepia(.85) saturate(${(1.15+(n%7)*.08).toFixed(2)}) hue-rotate(${n%17-8}deg) brightness(1.17)`};
}
export function paintCorruptionTint(svg:SVGSVGElement,active:boolean):void{
 const old=svg.querySelector('#pk-corruption-forest-veil');
 if(!active){old?.remove();return;}
 if(old)return;
 const overlay=svg.ownerDocument.createElementNS(NS,'rect');
 overlay.id='pk-corruption-forest-veil';
 overlay.setAttribute('x','380.6');overlay.setAttribute('y','111.3');
 overlay.setAttribute('width','1160');overlay.setAttribute('height','700');
 overlay.setAttribute('fill','#44235d');overlay.setAttribute('opacity','0.45');
 overlay.setAttribute('pointer-events','none');
 overlay.setAttribute('clip-path','url(#pk-submitted-landscape-clip)');
 const forest=svg.querySelector('image');
 if(forest?.parentNode)forest.parentNode.insertBefore(overlay,forest.nextSibling);
 else svg.insertBefore(overlay,svg.firstChild);
}
export function paintCorruptedCreature(svg:SVGSVGElement,active:boolean):void{
 const sprite=svg.querySelector<SVGGElement>('#pk-working-creature');
 if(!sprite)return;
 if(active){
  sprite.style.filter='grayscale(.65) sepia(.6) saturate(2.3) hue-rotate(215deg) brightness(.85) drop-shadow(0 0 14px #ad6ed4)';
  sprite.dataset.pkCorrupted='true';
  const name=sprite.getAttribute('aria-label')||'Creature';
  if(!name.includes(' — corrupted'))sprite.setAttribute('aria-label',name+' — corrupted');
 }else if(sprite.dataset.pkCorrupted==='true'){
  sprite.style.removeProperty('filter');delete sprite.dataset.pkCorrupted;
 }
}
