import {PINE_FOREST_SPOKEMON,BIOME_SPOKEMON,normalizedRarity} from './pedalkin-creatures';
import type {SpindlkinBiome} from './pedalkin-creatures';
import type {SpokemonSpecies} from './pedalkin-creatures';
import {friendshipProgress} from './pedalkin-friendship';
import {loadEggs} from './pedalkin-eggs';
import {purifiedVisual} from './spindlkin-corruption-art';
import {CORRUPTION_EXPANSION_ENABLED} from './spindlkin-expansion-flags';
import {addWorkingCreatureSilhouette} from './pedalkin-creature-art';
import {pixelArtDataUri} from './pedalkin-pixel-art-loader';
import {rarityOutlineDataUri} from './spindlkin-rarity-outline';
import './pedaldex.css';

type CollectedCreature={id:string;name:string;count:number;xp?:number;variantCount?:number;purified?:boolean;purifiedTitle?:string};
const NS='http://www.w3.org/2000/svg';
const TOTAL_PINE_FOREST=40;
const aliases:Record<string,string>={'bob-moss':'mossgob'};
// Keep the approved Mossgob artwork in the first slot, as in the Illustrator layout.
const orderedSpecies=[...PINE_FOREST_SPOKEMON].sort((a,b)=>
 a.id==='mossgob'?-1:b.id==='mossgob'?1:0);
/** One 40-slot page per biome, using the same approved artboard. */
const PAGES:readonly {biome:SpindlkinBiome;label:string;species:readonly SpokemonSpecies[]}[]=[
 {biome:'forest',label:'PINE FOREST',species:orderedSpecies},
 {biome:'coast',label:'COAST',species:BIOME_SPOKEMON.coast},
 {biome:'desert',label:'HIGH DESERT',species:BIOME_SPOKEMON.desert},
 {biome:'mountain',label:'MOUNTAINS',species:BIOME_SPOKEMON.mountain}
];
const el=(name:string,attributes:Record<string,string>={})=>{
 const node=document.createElementNS(NS,name);
 for(const [key,value] of Object.entries(attributes))node.setAttribute(key,value);
 return node;
};
export function openPedaldex(getCollection:()=>readonly CollectedCreature[]):void{
 document.querySelector('.pk-pedaldex')?.remove();
 const overlay=document.createElement('section');
 overlay.className='pk-pedaldex';
 overlay.setAttribute('role','dialog');
 overlay.setAttribute('aria-modal','true');
 overlay.setAttribute('aria-label','Spindldex — Pine Forest');
 const screen=document.createElement('div');
 screen.className='pk-pedaldex-screen';
 const close=document.createElement('button');
 close.type='button';close.className='pk-pedaldex-back';
 close.textContent='← BACK TO RIDE';
 close.setAttribute('aria-label','Close Spindldex and return to ride');
 const eggs=loadEggs();
 const eggButton=document.createElement('button');
 eggButton.type='button';eggButton.className='pk-pedaldex-egg-button';
 eggButton.textContent='EGGS '+eggs.length;
 eggButton.setAttribute('aria-expanded','false');
 eggButton.setAttribute('aria-controls','pk-pedaldex-egg-drawer');
 const eggDrawer=document.createElement('section');
 eggDrawer.id='pk-pedaldex-egg-drawer';
 eggDrawer.className='pk-pedaldex-egg-drawer';
 eggDrawer.hidden=true;
 eggDrawer.setAttribute('aria-label','Saved eggs in the Spindldex');
 const title=document.createElement('h2');
 title.textContent='YOUR DISCOVERED EGGS';
 eggDrawer.append(title);
 if(!eggs.length){
  const p=document.createElement('p');p.textContent='No eggs discovered yet.';eggDrawer.append(p);
 }else for(const egg of eggs){
  const line=document.createElement('p');
  const percent=Math.min(100,Math.round(100*egg.xp/Math.max(1,egg.requiredXp)));
  line.textContent=egg.name+' — '+percent+'% incubated';
  eggDrawer.append(line);
 }
 eggButton.addEventListener('click',()=>{
  eggDrawer.hidden=!eggDrawer.hidden;
  eggButton.setAttribute('aria-expanded',String(!eggDrawer.hidden));
 });
 const message=document.createElement('div');
 message.className='pk-pedaldex-message';
 message.hidden=true;
 message.setAttribute('role','status');
 const dismiss=()=>{
  overlay.remove();
  window.removeEventListener('keydown',onKey);
 };
 const onKey=(event:KeyboardEvent)=>{if(event.key==='Escape')dismiss();};
 close.addEventListener('click',dismiss);
 overlay.append(screen,close,eggButton,eggDrawer,message);
 document.body.append(overlay);
 window.addEventListener('keydown',onKey);
 close.focus();
 void fetch('pedalkin/pedaldex-pineforest.svg')
  .then(response=>{if(!response.ok)throw new Error('Artboard missing');return response.text();})
  .then(source=>{
   let page=0;
   const render=()=>{
   if(!overlay.isConnected)return;
   const {label:biomeLabel,species:pageSpecies}=PAGES[page];
   const doc=new DOMParser().parseFromString(source,'image/svg+xml');
   if(doc.querySelector('parsererror'))throw new Error('Invalid artboard');
   const svg=document.importNode(doc.documentElement,true) as unknown as SVGSVGElement;
   svg.classList.add('pk-pedaldex-artboard');
   svg.setAttribute('role','img');
   svg.setAttribute('aria-label',biomeLabel+' Spindldex with forty creature spaces');
   svg.dataset.pkPedaldexBiome=PAGES[page].biome;
   for(const t of Array.from(svg.querySelectorAll('text'))){
    const words=(t.textContent||'').trim();
    if(words.startsWith('BIOME:'))t.textContent='BIOME: '+biomeLabel;
    // The artboard file keeps its original title; the screen says SPINDLDEX
    // (owner, Dec 27), centred in the same pill since it is a letter longer.
    if(words==='PEDALDEX'){t.textContent='SPINDLDEX';t.dataset.dexTitle='true';t.setAttribute('text-anchor','middle');t.setAttribute('transform','translate(960 77.5)');}
   }
   overlay.setAttribute('aria-label','Spindldex — '+biomeLabel);
   const existing=new Map(getCollection().map(creature=>[aliases[creature.id]||creature.id,creature] as const));
   let count=0;
   for(let i=0;i<TOTAL_PINE_FOREST;i++){
    const species:SpokemonSpecies|undefined=pageSpecies[i];
    if(!species||!existing.has(species.id))continue;
    const caught=existing.get(species.id)!;
    // Preserve saved purification metadata; conceal DLC cosmetics and titles
    // until the separate expansion release is intentionally enabled.
    const showPurified=CORRUPTION_EXPANSION_ENABLED&&!!caught.purified;
    const progress=friendshipProgress(caught.xp||0);
    count++;
    const rect=svg.querySelector<SVGRectElement>('[data-pedaldex-slot="'+i+'"]');
    if(!rect)continue;
    const x=Number(rect.getAttribute('x')),y=Number(rect.getAttribute('y'));
    // Override the SVG's class-based fill:none rule for a collected creature.
    rect.style.setProperty('fill','#fcf0d6');
    rect.style.setProperty('stroke','none');
    const image=el('image',{
     x:String(x+10),y:String(y+22),width:'143.8',height:'103',
     href:'','data-pk-art-source':species.artSrc||'',preserveAspectRatio:'xMidYMid meet',
     'image-rendering':'pixelated'
    });
    if(species.artSrc){
     if(showPurified)image.style.filter=purifiedVisual(species.id).filter;
     svg.append(image);
     // Self-contained artwork also works when Pedaldex is rendered off-DOM.
     // Outlined in its rarity colour (owner, Dec 27).
     const rarity=normalizedRarity(species.rarity);image.dataset.rarityOutline=rarity;
     void pixelArtDataUri(species.artSrc).then(uri=>rarityOutlineDataUri(uri,rarity)).then(uri=>{
      image.setAttribute('href',uri);
      image.setAttributeNS('http://www.w3.org/1999/xlink','href',uri);
     }).catch(()=>image.setAttribute('data-pk-art-state','error'));
    }
    else{
     // The same original silhouette used by Encounter fills empty collected
     // Pedaldex slots; artwork remains transparent and free of UI animation.
     const fallback=el('svg',{
      x:String(x+10),y:String(y+22),width:'143.8',height:'103',
      viewBox:'730 355 460 370',preserveAspectRatio:'xMidYMid meet',
      'data-pk-fallback-creature':species.id,role:'img',
      'aria-label':species.name+' collected creature illustration'
     }) as SVGSVGElement;
     addWorkingCreatureSilhouette(fallback,species);
     if(showPurified){
      const sprite=fallback.querySelector<SVGGElement>('#pk-working-creature');
      if(sprite)sprite.style.filter=purifiedVisual(species.id).filter;
     }
     fallback.querySelector('#pk-working-creature > text')?.remove();
     svg.append(fallback);
    }
    const label=el('text',{
     x:String(x+81.9),y:String(y+135),fill:'#214f55',
     'font-family':'Minecraft, monospace','font-size':'16',
     'text-anchor':'middle'
    });
    label.textContent=showPurified?'PURIFIED '+species.name.toUpperCase():species.name.toUpperCase();
    if(showPurified){label.style.fill='#ad7927';label.setAttribute('font-size','13');}
    svg.append(label);
    // Small species-specific badges fit inside the existing 163.8-unit slot.
    // A single record keeps all duplicate captures and Friendship XP.
    const countLabel=el('text',{
     x:String(x+9),y:String(y+18),fill:'#214f55',
     'font-family':'Minecraft, monospace','font-size':'15'
    });
    countLabel.textContent=showPurified?'✦ FOREVER PURIFIED':
     'CAUGHT ×'+caught.count+(caught.variantCount?' · GOLD ×'+caught.variantCount:'');
    svg.append(countLabel);
    const levelLabel=el('text',{
     x:String(x+81.9),y:String(y+150),fill:'#214f55',
     'font-family':'Minecraft, monospace','font-size':'12','text-anchor':'middle'
    });
    levelLabel.textContent='FRIENDSHIP LV. '+progress.level;
    svg.append(levelLabel);
    const base=el('rect',{
     x:String(x+9),y:String(y+155),width:'145.8',height:'5',rx:'2',
     fill:'#9fb8ae'
    });
    svg.append(base);
    if(progress.ratio>0)svg.append(el('rect',{
     x:String(x+9),y:String(y+155),width:String(145.8*progress.ratio),
     height:'5',rx:'2',fill:'#6aad38'
    }));
    const description=el('title');
    description.textContent=species.name+(showPurified?' — '+(caught.purifiedTitle||purifiedVisual(species.id).title)+' (permanently purified and immune)':'')+
     ', caught '+caught.count+' times, alternate colors '+(caught.variantCount||0)+', Friendship level '+progress.level+', '+progress.earned+' of '+progress.required+' XP';
    rect.appendChild(description);
   }
   const counter=svg.querySelector('[data-pedaldex-count]');
   if(counter)counter.textContent='SPINDLKIN COLLECTED '+count+' / '+TOTAL_PINE_FOREST;
   const next=document.createElement('button');
   next.className='pk-pedaldex-next';
   next.type='button';
   const upcoming=PAGES[(page+1)%PAGES.length].label;
   next.setAttribute('aria-label','Next biome: '+upcoming);
   next.addEventListener('click',()=>{
    page=(page+1)%PAGES.length;
    message.hidden=true;
    render();
    screen.querySelector<HTMLButtonElement>('.pk-pedaldex-next')?.focus();
   });
   screen.replaceChildren(svg,next);
   };
   render();
  }).catch(()=>{
   message.hidden=false;
   message.textContent='Unable to load Spindldex artwork. Please reload the game.';
  });
}
