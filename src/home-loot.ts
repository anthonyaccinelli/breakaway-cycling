// The LOOT tab of the character screen: chests to open and what to do with the loot inside. The pieces already
// on the gear show in the INVENTORY tab, which asks here for each slot's two spaces (ride-loot.js). Chests and items have no names yet (owner, Dec 28): slot, rarity and bonuses only.
import './ride-loot-items.js';
import './ride-loot.js';

type Line={text:string;bad:boolean;effect:string};
type Item={id:number;slot:string;slotName:string;rank:number;rarity:string;rarityName:string;p:number;bonus:Record<string,number>;lines:Line[]};
type Chest={id:string;from:string;p:number;e:number;l:number};
type Opened={item:Item;better:boolean};
type Loot={load():{chests:Chest[];sec:number};SLOTS:string[];SLOT_NAMES:Record<string,string>;CHEST_SECONDS:number;SPACES:number;ITEMS:unknown[];RARITIES:{coins:number}[];
  EFFECTS:Record<string,{t:string;no?:string}>;fitted():Record<string,Item[]>;bonuses():Record<string,number>;
  open(id?:string):Opened|null;hand():Opened|null;add(space?:number):number;sellHand():number;addTestChests(n:number):number;reset():void;onChange(f:()=>void):void};
const api=()=>(globalThis as unknown as {RideLoot?:Loot}).RideLoot;
const esc=(t:unknown)=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c] as string));

export type LootPanel={html():string;waiting():number;
  /** Chests still shut. */
  unopened():number;toChests():void;click(b:HTMLElement):boolean;
  /** The two spaces on a slot's gear: bars colored by rarity, their names for a screen reader, and the full boxes. */
  bars(slot:string):string;says(slot:string):string;spaces(slot:string):string};
/** The test tools show everywhere except on the live sites. */
export const isLiveSite=(host:string):boolean=>/(^|\.)(spokebound\.com|ridebreakaway\.com)$/.test(host);

const FROM:Record<string,string>={ride:'From 20 minutes of riding',outdoor:'From an outdoor ride',chainring:'From a completed chainring',boss:'From a chapter boss',gate:'From a World Tier guardian',
  mini:'From a mini-boss',summit:'From a summit boss',test:'A test chest'};
// The chests (Admurin's, recolored: docs/credits.md and scripts/build-chest-art.py). A shut chest shows
// where it came from; as it opens it turns the color of what is inside.
const ROW:Record<string,number>={ride:0,chainring:1,boss:2,mini:3,summit:3,outdoor:4,gate:5,test:0,rare:6,epic:7,legendary:8};
const chestArt=(row:string,how:string)=>'<span class="rb-chest '+how+'" style="--row:'+(ROW[row]??0)+'" aria-hidden="true"></span>';
const lightArt=(rank:number)=>'<span class="rb-light" style="--row:'+rank+'" aria-hidden="true"></span>';
const OPENING_MS=1750;

/** gearName: what is equipped in a slot, such as "Gold frame". */
export function mountLoot(changed:()=>void,gearName:(slot:string)=>string):LootPanel{
  let note='',opening:{from:string;got:Opened}|null=null,timer=0;
  const L=api();
  L?.onChange(changed);
  const lines=(it:Item)=>'<ul>'+it.lines.map(l=>'<li'+(l.bad?' class="bad"':'')+'>'+esc(l.text)+'</li>').join('')+'</ul>';
  const tag=(it:Item)=>'<i class="rb-lootrank '+it.rarity+'">'+esc(it.rarityName)+'</i>';
  const strength=(it:Item)=>it.p>100?'<small class="rb-lootp">Strength '+Math.round(it.p)+'%</small>':'';
  const coins=(it:Item)=>L!.RARITIES[it.rank].coins.toLocaleString()+' coins';
  const button=(act:string,label:string,main=false,space='')=>'<button type="button" class="'+(main?'rb-lootgo':'rb-lootalt')+'" data-rb="loot" data-do="'+act+'"'+(space?' data-space="'+space+'"':'')+'>'+label+'</button>';
  const paid=(n:number)=>{note=n>0?'+'+n.toLocaleString()+' coins.':'';};
  function reveal(){clearTimeout(timer);opening=null;}
  function chestHtml(d:{chests:Chest[];sec:number}):string{
    const n=d.chests.length,next=d.chests[0],left=Math.max(1,Math.ceil((L!.CHEST_SECONDS-d.sec)/60)),hand=L!.hand();
    if(opening)return '<section class="rb-opening" role="status" aria-label="Opening the chest">'+lightArt(opening.got.item.rank)+chestArt(opening.from,'hop')+chestArt(opening.got.item.rarity,'opens')+'<button type="button" class="rb-lootskip" data-rb="loot" data-do="skip">Skip</button></section>';
    if(hand){
      const it=hand.item,have=L!.fitted()[it.slot],full=have.length>=L!.SPACES,are=/s$/.test(it.slot),gear=esc(gearName(it.slot).toLowerCase());
      return '<section class="rb-reveal '+it.rarity+'" role="status"><span class="rb-openchest">'+lightArt(it.rank)+chestArt(it.rarity,'open')+'</span>'+
        '<span class="rb-lootbox"><span class="rb-loottop">'+tag(it)+'<b>For your '+esc(it.slotName.toLowerCase())+'</b>'+strength(it)+'</span>'+lines(it)+
        (hand.better?'<small>Your loot made this chest one rarity better.</small>':'')+'</span>'+
        '<span class="rb-lootchoice"><small>'+(full?'Both spaces on your '+gear+' are taken. The piece you replace turns into coins.':'Your '+gear+(are?' have ':' has ')+(have.length?'one space':'two spaces')+' free.')+'</small>'+
        (full?have.map((h,i)=>'<span class="rb-swap '+h.rarity+'"><span class="rb-loottop">'+tag(h)+strength(h)+'</span>'+lines(h)+button('add','Replace this · +'+coins(h),true,String(i))+'</span>').join(''):'')+
        '<span class="rb-lootbtns">'+(full?'':button('add','ADD IT',true))+button('sell','Turn it into '+coins(it))+'</span></span></section>';
    }
    return '<section class="rb-chestrow">'+chestArt(next?.from||'ride',n?'waits':'')+'<span><b>'+(n?(n===1?'1 chest':n+' chests')+' waiting':'No chests waiting')+'</b><small>'+(n?esc(FROM[next.from]||'')+' · Rare or better':'')+'</small>'+
      '<small>'+left+' more minute'+(left===1?'':'s')+' of riding with power brings the next one</small></span>'+(n?button('open','OPEN',true):'')+'</section>';
  }
  function html():string{
    if(!L||!L.ITEMS.length)return '<p class="rb-empty">Loot could not load. Try again in a moment.</p>';
    const d=L.load(),fit=L.fitted(),sum=L.bonuses(),used=L.SLOTS.reduce((n,s)=>n+fit[s].length,0);
    const total=Object.entries(sum).filter(([,v])=>v).map(([e,v])=>'<li'+(v<0?' class="bad"':'')+'>'+esc((v<0&&L.EFFECTS[e].no||L.EFFECTS[e].t).replace('#',String(Math.round(Math.abs(v)*10)/10)))+'</li>').join('');
    return '<div class="rb-loot">'+chestHtml(d)+(note?'<p class="rb-notice" role="status">'+esc(note)+'</p>':'')+
      (total?'<details class="rb-loottotal"><summary>Everything your loot does</summary><ul>'+total+'</ul><small>Two pieces with the same bonus: only the stronger counts. Loot works on top of your shop gear.</small></details>':'')+
      '<span class="rb-shophead"><small>Your gear holds two pieces of loot in each slot · '+used+' of '+L.SLOTS.length*L.SPACES+' spaces used · see them in Inventory</small></span>'+
      (isLiveSite(location.hostname)?'':'<div class="rb-loottest"><small>TEST BUILD ONLY</small><button type="button" class="rb-chip" data-rb="loot" data-do="test">Add 10 test chests</button><button type="button" class="rb-chip" data-rb="loot" data-do="reset">Clear all loot</button></div>')+'</div>';
  }
  const each=(slot:string,f:(it:Item|undefined)=>string)=>L?Array.from({length:L.SPACES},(_,i)=>f(L.fitted()[slot]?.[i])):[];
  const bars=(slot:string)=>each(slot,it=>'<i class="'+(it?it.rarity:'free')+'"></i>').join('');
  const says=(slot:string)=>'Loot: '+each(slot,it=>it?it.rarityName:'free space').join(', ');
  const spaces=(slot:string)=>each(slot,it=>it?'<span class="rb-space '+it.rarity+'"><span class="rb-loottop">'+tag(it)+strength(it)+'</span>'+lines(it)+'</span>':'<span class="rb-space free"><small>Free space · open chests to find loot for it</small></span>').join('');
  // What is in hand from last time still needs a place, so it counts as waiting.
  return {html,bars,says,spaces,unopened:()=>L?L.load().chests.length:0,waiting:()=>L?L.load().chests.length+(L.hand()?1:0):0,toChests(){reveal();note='';},
    // Returns whether the list keeps its place.
    click(b){
      const a=b.dataset.do||'';
      if(!L)return true;
      if(a==='open'){
        if(opening)return true;
        const from=L.load().chests[0]?.from||'ride',got=L.open();note='';
        if(got&&!matchMedia('(prefers-reduced-motion: reduce)').matches){opening={from,got};timer=window.setTimeout(()=>{reveal();changed();},OPENING_MS);}
        return false;}
      reveal();
      if(a==='add')paid(L.add(b.dataset.space?Number(b.dataset.space):undefined));
      else if(a==='sell')paid(L.sellHand());
      else if(a==='test'&&!isLiveSite(location.hostname)){L.addTestChests(10);note='10 test chests added, from the weakest to the strongest.';return false;}
      else if(a==='reset'&&!isLiveSite(location.hostname)){L.reset();note='All loot and chests cleared.';return false;}
      return true;
    }};
}
