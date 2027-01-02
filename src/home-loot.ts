// Loot on the character screen (owner, Dec 28): the LOOT box under rider weight holds the chests; opening one plays
// on the right, over whichever tab is open, then asks what to do with the piece. The pieces already on the gear show
// in the SADDLEBAG tab, which asks here for each slot's two spaces and the total (ride-loot.js). What a chest gives is called a boost (owner, Dec 28); chests and items have no names of their own yet: slot, rarity and bonuses only.
import './ride-loot-items.js';
import './ride-loot.js';

type Line={text:string;bad:boolean;effect:string};
type Item={id:number;slot:string;slotName:string;rank:number;rarity:string;rarityName:string;p:number;bonus:Record<string,number>;lines:Line[]};
type Chest={id:string;from:string;p:number;e:number;l:number};
type Row={effect:string;name:string;before:number;after:number;rival:Item|null};
type Change={space:number;out:Item|null;rows:Row[];verdict:'up'|'mixed'|'same'|'down'};
type Opened={items:Item[];better:boolean};
type Loot={load():{chests:Chest[];sec:number};SLOTS:string[];SLOT_NAMES:Record<string,string>;CHEST_SECONDS:number;SPACES:number;ITEMS:unknown[];RARITIES:{coins:number}[];
  EFFECTS:Record<string,{t:string;no?:string;n:string}>;fitted():Record<string,Item[]>;bonuses():Record<string,number>;
  open(id?:string):Opened|null;hand():Opened|null;compare(which:number,space?:number):Change|null;amount(effect:string,v:number):string;add(which:number,space?:number):number;sellHand():number;addTestChests(n:number):number;testing():boolean;removeTests():boolean;onChange(f:()=>void):void};
const api=()=>(globalThis as unknown as {RideLoot?:Loot}).RideLoot;
const esc=(t:unknown)=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c] as string));

export type LootPanel={
  /** The LOOT box on the left. */
  box():string;
  /** The chest opening, or the piece in hand and its choices; empty when there is nothing to decide or it was left for later. */
  stage():string;
  /** What all the loot does, the last thing that happened, and the test tools. */
  total():string;
  /** Chests still shut, and a piece still in hand. */
  waiting():number;leave():void;note():string;
  /** The slot to show afterwards: '' for none, null when the screen stays as it is. */
  click(b:HTMLElement):string|null;
  /** The two spaces on a slot's gear: bars colored by rarity, their names for a screen reader, and the full boxes. */
  bars(slot:string):string;says(slot:string):string;spaces(slot:string):string};
/** The test tools show everywhere except on the live sites. */
export const isLiveSite=(host:string):boolean=>/(^|\.)(spokebound\.com|ridebreakaway\.com)$/.test(host);

// The chests (Admurin's, recolored: docs/credits.md and scripts/build-chest-art.py). A shut chest shows
// where it came from; as it opens it turns the color of what is inside.
const ROW:Record<string,number>={ride:0,chainring:1,boss:2,mini:8,summit:8,outdoor:4,gate:5,test:0,rare:3,epic:7,legendary:6};
const chestArt=(row:string,how:string)=>'<span class="rb-chest '+how+'" style="--row:'+(ROW[row]??0)+'" aria-hidden="true"></span>';
const beam='<span class="rb-beam" aria-hidden="true"></span>';
const OPENING_MS=1750;

/** gearName: what is equipped in a slot, such as "Gold frame". */
export function mountLoot(changed:()=>void,gearName:(slot:string)=>string):LootPanel{
  let note='',deciding=false,swap:number[]=[],fresh:{slot:string;space:number}|null=null,opening:{from:string;got:Opened}|null=null,timer=0;
  const L=api();
  L?.onChange(changed);
  const lines=(it:Item)=>'<ul>'+it.lines.map(l=>'<li'+(l.bad?' class="bad"':'')+'>'+esc(l.text)+'</li>').join('')+'</ul>';
  const coins=(it:Item)=>L!.RARITIES[it.rank].coins.toLocaleString()+' coins';
  const button=(act:string,label:string,main=false,space='')=>'<button type="button" class="'+(main?'rb-lootgo':'rb-lootalt')+'" data-rb="loot" data-do="'+act+'"'+(space?' data-space="'+space+'"':'')+'>'+label+'</button>';
  const paid=(what:string,n:number)=>{note=n>0?what+': +'+n.toLocaleString()+' coins':'';};
  function reveal(){clearTimeout(timer);opening=null;}
  const best=(got:Opened)=>got.items.reduce((a,b)=>b.rank>a.rank?b:a);
  function stage():string{
    if(!L||!deciding)return '';
    const hand=L.hand();
    // The chest and its beam take the color of the best piece inside; each piece's own box takes its own.
    if(opening){const top=best(opening.got).rarity;return '<div class="rb-loot"><section class="rb-opening '+top+'" role="status" aria-label="Opening the chest">'+beam+chestArt(opening.from,'hop')+chestArt(top,'opens')+'<button type="button" class="rb-lootskip" data-rb="loot" data-do="skip">Skip</button></section></div>';}
    if(!hand)return '';
    const top=best(hand);
    return '<div class="rb-loot"><section class="rb-opening done '+top.rarity+'">'+beam+chestArt(top.rarity,'open')+choicesHtml(hand,top)+'</section></div>';
  }
  const VERDICT={up:'Upgrade',mixed:'Trade-off',same:'No gain',down:'Worse'};
  const brief=(it:Item)=>Object.entries(it.bonus).map(([e,v])=>esc(L!.amount(e,v))+' '+esc(L!.EFFECTS[e].n.replace(/^[A-Z](?=[a-z])/,c=>c.toLowerCase()))).join(', ');
  const plural=(it:Item)=>/s$/.test(it.slotName);
  /** One bonus, now and with the boost; why not, when something worn already gives as much. */
  function rowHtml(r:Row):string{
    const how=r.after>r.before+.001?'up':r.after<r.before-.001?'down':'same',say=(v:number)=>v?esc(L!.amount(r.effect,v)):'none';
    return '<span class="rb-change '+how+'"><span>'+esc(r.name)+'</span><b>'+say(r.before)+'<i aria-label="to">→</i>'+say(r.after)+'</b>'+
      (r.rival?'<small>Your '+esc(r.rival.slotName.toLowerCase())+' already give'+(plural(r.rival)?'':'s')+' '+esc(L!.amount(r.effect,r.rival.bonus[r.effect]))+'. Only the stronger one counts.</small>':'')+'</span>';
  }
  /** The pieces in the chest, one to keep. Each card says what it would change for the rider over everything worn, and
      which of its gear's two spaces it takes (owner, Jan 1: layout A). Both taken: the cheaper swap is picked, and
      the other can be tapped instead. */
  function choicesHtml(hand:Opened,top:Item):string{
    const fit=L!.fitted();
    return '<div class="rb-choices"><span class="rb-choicehead"><b>'+(hand.items.length>1?'Choose a boost':'Your boost')+'</b>'+(hand.better?'<small>Your boosts made one of these a rarity better</small>':'')+button('sell','Take '+coins(top)+' instead')+'</span><span class="rb-choicerow">'+
      hand.items.map((it,i)=>{
        const c=L!.compare(i,swap[i])!,have=fit[it.slot],full=have.length>=L!.SPACES;
        const spaces=Array.from({length:L!.SPACES},(_,k)=>{const x=have[k],on=k===c.space,say=(x?brief(x):'Free space')+(on?'<em>'+(x?'Gets replaced':'Goes here')+'</em>':'');
          return full?'<button type="button" class="rb-spot'+(on?' on':'')+'" aria-pressed="'+on+'" data-rb="loot" data-do="swap" data-item="'+i+'" data-space="'+k+'">'+say+'</button>':'<span class="rb-spot'+(on?' on':'')+(x?'':' free')+'">'+say+'</span>';}).join('');
        return '<article class="rb-choice '+it.rarity+(i===1?' best':'')+'"><span class="rb-choiceband"><b>'+esc(it.rarityName)+'</b><em class="rb-verdict '+c.verdict+'">'+VERDICT[c.verdict]+'</em></span>'+
          '<span class="rb-choicefor"><b>'+esc(it.slotName)+'</b><small>'+esc(gearName(it.slot))+' · Strength '+Math.round(it.p)+'%</small></span>'+lines(it)+
          '<span class="rb-changes"><b>What changes</b>'+c.rows.map(rowHtml).join('')+'</span>'+
          '<span class="rb-spots"><b>Your '+esc(it.slotName.toLowerCase())+' now</b>'+spaces+'</span>'+
          button('pick',c.out?'REPLACE · +'+coins(c.out).toUpperCase():'TAKE IT',true,String(i)).replace('rb-lootgo','rb-lootgo'+(c.verdict==='same'||c.verdict==='down'?' quiet':''))+'</article>';}).join('')+'</span></div>';
  }
  function box():string{
    if(!L)return '';
    const d=L.load(),n=d.chests.length,next=d.chests[0],hand=!!L.hand(),left=Math.max(1,Math.ceil((L.CHEST_SECONDS-d.sec)/60)),busy=deciding&&(hand||!!opening);
    return '<section class="rb-lootbox2'+(n||hand?' has':'')+'" aria-label="Chests">'+chestArt(next?.from||'ride',n&&!busy?'waits':'')+'<span><b>CHESTS'+(n?' ('+n+')':'')+'</b><small>'+
        esc(hand&&!busy?'A boost is waiting for you to choose':n?'Boosts for your gear':'None to open')+'</small></span>'+
      (hand&&!busy?button('choose','CHOOSE',true):n||busy?button('open','OPEN',true).replace('<button ',busy?'<button disabled ':'<button '):'')+
      '<small class="rb-lootnext">'+left+' more minute'+(left===1?'':'s')+' of riding with power brings the next one</small></section>';
  }
  function total():string{
    if(!L||!L.ITEMS.length)return '<p class="rb-empty">Boosts could not load. Try again in a moment.</p>';
    const sum=L.bonuses();
    const total=Object.entries(sum).filter(([,v])=>v).map(([e,v])=>'<li'+(v<0?' class="bad"':'')+'>'+esc((v<0&&L.EFFECTS[e].no||L.EFFECTS[e].t).replace('#',String(Math.round(Math.abs(v)*10)/10)))+'</li>').join('');
    return (total?'<details class="rb-loottotal"><summary>Everything your boosts do</summary><ul>'+total+'</ul><small>Two boosts of the same kind: only the stronger counts. Boosts work on top of your shop gear.</small></details>':'')+
      (isLiveSite(location.hostname)?'':'<div class="rb-loottest"><small>TEST BUILD ONLY</small><button type="button" class="rb-chip" data-rb="loot" data-do="test">Add 10 test chests</button>'+(L.testing()?'<button type="button" class="rb-chip" data-rb="loot" data-do="reset">Remove test chests and their boosts</button>':'')+'</div>');
  }
  const each=(slot:string,f:(it:Item|undefined,i:number)=>string)=>L?Array.from({length:L.SPACES},(_,i)=>f(L.fitted()[slot]?.[i],i)):[];
  const bars=(slot:string)=>each(slot,it=>'<i class="'+(it?it.rarity:'free')+'"></i>').join('');
  const says=(slot:string)=>'Boosts: '+each(slot,it=>it?it.rarityName:'free space').join(', ');
  const spaces=(slot:string)=>each(slot,(it,i)=>it?'<article class="rb-boon '+it.rarity+'"><span class="rb-choiceband"><b>'+esc(it.rarityName)+'</b>'+(fresh?.slot===slot&&fresh.space===i?'<i class="rb-new">NEW</i>':'')+'<small>Strength '+Math.round(it.p)+'%</small></span>'+lines(it)+'</article>':'<article class="rb-boon free"><b>Free space</b><small>Open chests to find boosts for it</small></article>').join('');
  // What is in hand from last time still needs a place, so it counts as waiting.
  return {box,stage,total,bars,says,spaces,waiting:()=>L?L.load().chests.length+(L.hand()?1:0):0,
    leave(){reveal();deciding=false;swap=[];fresh=null;note='';},
    note:()=>note?'<p class="rb-notice" role="status">'+esc(note)+'</p>':'',
    click(b){
      const a=b.dataset.do||'';
      if(!L)return null;
      if(a==='open'){
        if(opening)return null;
        const from=L.load().chests[0]?.from||'ride',got=L.open();note='';deciding=!!got;swap=[];fresh=null;
        if(got&&!matchMedia('(prefers-reduced-motion: reduce)').matches){opening={from,got};timer=window.setTimeout(()=>{reveal();changed();},OPENING_MS);}
        return null;}
      reveal();
      if(a==='choose'){deciding=true;note='';return null;}
      if(a==='swap'){swap[Number(b.dataset.item)]=Number(b.dataset.space);return null;}
      if(a==='pick'||a==='sell'){
        const which=Number(b.dataset.space),it=L.hand()?.items[which];
        if(a==='pick'&&!it)return null;
        if(a==='sell')paid('Boosts turned into coins',L.sellHand());
        else{
          const {space,out}=L.compare(which,swap[which])!;
          paid(out?out.rarityName+' '+it!.slotName.toLowerCase()+' boost replaced':'',out?L.add(which,space):L.add(which));fresh={slot:it!.slot,space};
        }
        deciding=false;swap=[];
        return a==='sell'?'':it!.slot;}
      if(a==='test'&&!isLiveSite(location.hostname)){L.addTestChests(10);note='10 test chests added, from the weakest to the strongest.';}
      else if(a==='reset'&&!isLiveSite(location.hostname)&&L.removeTests()){deciding=false;swap=[];fresh=null;note='Test chests and their boosts removed. Your own are back.';}
      return null;
    }};
}
