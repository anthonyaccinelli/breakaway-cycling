// Spokebound home (Home C) and character screen (Character 2), approved designs.
// The sidebar shows the shared character: level, XP, FTP, coins, best dungeon, rides and the
// rider's Pedalborn bike gear. "Open character & shop" opens stats on the left and, on the right,
// the Saddlebag (gear and its boosts), Shop, Buddy, Customization and Time Played tabs. Buying uses Pedalborn's own buyPart() on Pedalborn's saved
// character, so coins and gear stay in one place, and the shared character is synced after.
// Every game pays coins now: coins earned outside Pedalborn wait on the shared character
// (coinsBank) and go into Pedalborn's wallet at the next purchase or the next time Pedalborn
// opens. Before a Pedalborn save exists, the shop buys from that bank and Pedalborn fits the
// parts when it first opens.

type Summary={label:string;level:number;paragon:number;into:number;need:number;pct:number;xp:number;atk:number;hp:number;
  ftp:number|null;ftpSource:string|null;coins:number;coinsBank:number;hubGear:Record<string,number>|null;titles:string[];dungeon:{best:number};name:string};
type Played={stats:{seconds:number;meters:number;ascent:number;coins:number;wb:{tank:{blocked:number;seconds:number};healer:{healed:number;seconds:number};dps:{dmg:number;seconds:number};clears:number}};xp:number;rides:number;dungeon:{best:number;cleared:number}};
type RC={summary():Summary;load():{rides:number};stats?():Played;syncPedalborne(coins:number,gear:Record<string,number>):unknown;onChange(fn:()=>void):void;
  takeBank():number;takeHubGear():Record<string,number>|null;buyFromBank(part:string,tier:number,price:number,percent:number):{ok:boolean;reason?:string}};
type Market={TIERS:{name:string}[];PARTS:Record<string,{name:string;values:number[]}>;PART_ORDER:string[];
  partPrice(who:string,tier:number,part?:string):number;partBonus(s:unknown,who:string,part:string):number;
  buyPart(s:unknown,who:string,part:string,tier:number):{ok:boolean;reason?:string;price?:number};marketFor(s:unknown):unknown};

// Buddy: a captured Spindlkin creature chosen as the rider's pet (ride-pets.js reads Spindlkin's
// collection and never writes it).
import './ride-pets.js';
import {mountLoot,type LootPanel} from './home-loot';
import {mountRiderLook} from './rider-look-ui';
type Pet={id:string;name:string;rarity:string;temperament:string;temperamentName:string;ride:string;role:string;accent:string;art:string;
  level:number;boon:number;boonLabel:string;move:string;moveText:string;caught?:boolean;count?:number};
type Pets={roster():Pet[];current():Pet|null;choose(id:string|null):boolean;ORDER:string[];TEMPERAMENTS:Record<string,{name:string}>};
const pets=()=>(globalThis as unknown as {RidePets?:Pets}).RidePets||null;

import {loadStatRides,type RideSource,type StatRide,type Range} from './ride-stats';
import {recordsHtml,totalsHtml,type Metric,type TotalsView} from './time-played-ui';

const SAVE_KEY='cycle-quest-character-v1';
const rc=()=>(globalThis as unknown as {RideCharacter?:RC}).RideCharacter||null;
const esc=(t:unknown)=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c] as string));
const fmt=(n:number)=>Math.round(n||0).toLocaleString();
const cap=(t:string)=>t.charAt(0)+t.slice(1).toLowerCase();
let market:Market|null=null;
async function loadMarket():Promise<Market|null>{
  if(market)return market;
  try{const url='/api/cycle-quest?asset=market.js';market=await import(/* @vite-ignore */ url) as Market;}catch(error){console.warn('Shop unavailable',error);}
  return market;
}
function pedalborneSave():{gear?:{you?:Record<string,number>};coins?:number}|null{
  try{const raw=localStorage.getItem(SAVE_KEY);return raw?JSON.parse(raw):null;}catch{return null;}
}
/** What a part does in the games, from its percent. */
export function gearEffect(part:string,pct:number):string{
  if(!(pct>0))return 'Not fitted';
  return part==='frame'?'+'+pct+'% health':part==='saddle'?'−'+pct+'% stamina drain · '+(pct/2)+'% shield in The Chainrings':
    part==='wheels'?'+'+pct+'% attack':part==='tires'?'−'+pct+'% damage taken':
    part==='helmet'?'+'+pct+'% healing':part==='gloves'?'Critical hits land '+pct+'% harder':part==='tunic'?'+'+pct+'% health':
    part==='shoes'?'+'+pct+'% damage above 120% FTP':part==='socks'?'+'+pct+'% stamina recovery in Pedalborn · back up '+pct+'% sooner in The Chainrings':'+'+pct+'% crit chance in The Chainrings · '+(pct*5)+'% bigger crits in Pedalborn';
}
/** The same in a few words, for the inventory tiles; the panel under them has the whole of it. */
export function gearShort(part:string,pct:number):string{
  if(!(pct>0))return 'Not bought yet';
  return part==='gloves'?pct+'% harder crits':part==='shoes'?'+'+pct+'% sprint damage':gearEffect(part,pct).split(' · ')[0].replace(/ in (The Chainrings|Pedalborn)$/,'');
}
const ICON:Record<string,string>={frame:'HP',saddle:'SH',wheels:'AT',tires:'TI',helmet:'HE',handlebars:'CR',gloves:'GL',tunic:'TU',shoes:'SP',socks:'SO'};
const NAME:Record<string,string>={frame:'Frame',saddle:'Saddle',wheels:'Wheels',tires:'Tires',helmet:'Helmet',handlebars:'Handlebars',gloves:'Gloves',tunic:'Tunic',shoes:'Shoes',socks:'Socks'};
/** Gear boxes take the color of what is fitted: bronze, silver, gold, mithral, dragonbone (owner, Dec 28). */
const tierClass=(tier:number)=>tier>=0?' rb-tier t'+tier:'';
const PARTS=['frame','saddle','wheels','tires','helmet','handlebars','gloves','tunic','shoes','socks'];

/* ---------- Time Played ---------- */
type Bestiary={bestiaryEntries():{id:string;kind:string}[]};
let bestiary:Bestiary|null=null;
async function loadBestiary():Promise<Bestiary|null>{
  if(bestiary)return bestiary;
  try{const url='/api/cycle-quest?asset=bestiary.js';bestiary=await import(/* @vite-ignore */ url) as Bestiary;}catch(error){console.warn('Bestiary unavailable',error);}
  return bestiary;
}
/** Pedalborn wins from its save's bestiary: ordinary enemies, and bosses (mini-bosses and summit bosses too). */
export function pedalbornKills(book:Record<string,{n?:number}>|null|undefined,entries:{id:string;kind:string}[]|null):{enemies:number;bosses:number}|null{
  if(!entries)return null;
  const kind=new Map(entries.map(e=>[e.id,e.kind]));let enemies=0,bosses=0;
  for(const [id,v] of Object.entries(book||{})){const n=Math.max(0,Number(v?.n)||0),k=kind.get(id);if(!k)continue;if(k==='monster')enemies+=n;else bosses+=n;}
  return {enemies,bosses};
}
export function playedTime(sec:number):string{
  sec=Math.max(0,Math.round(sec||0));const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60);
  return h?h.toLocaleString()+'h '+m+'m':m?m+'m':sec+'s';
}
const MI=1609.344,FT=0.3048;

export function mountHomeCharacter(home:HTMLElement,riderWeight?:{get():number|null;set(value:unknown):boolean},openOutdoor?:()=>void,rideSource?:RideSource){
  const side=home.querySelector<HTMLElement>('#rbChar')!;
  const screen=document.createElement('section');
  screen.id='rbCharacter';screen.className='rb-character';screen.hidden=true;screen.setAttribute('aria-label','Character and shop');
  document.body.append(screen);
  let filter='all',notice='',panel:'inventory'|'shop'|'buddy'|'look'|'played'='inventory',openSlot='',petFilter='all',keepScroll=true;
  // Time Played: every ride boiled down, read when the panel opens.
  let playedTab:'totals'|'power'|'heart'|'lifetime'='totals',rides:StatRide[]|null=null;const totals:TotalsView={range:'week',back:0,metric:'sec'};
  async function loadRides(){if(!rideSource)return;const got=await loadStatRides(rideSource);rides=got;if(!screen.hidden&&panel==='played')render();}
  const lootPanel:LootPanel=mountLoot(()=>render(),slot=>{const g=gear().find(x=>x.part===slot),name=slot.charAt(0).toUpperCase()+slot.slice(1);return g&&g.tier>=0?tierName(g.tier)+' '+slot:'Plain '+name.toLowerCase();});
  // The rider's look: one piece that is put back after each drawing of the screen, so its previews and focus stay.
  const lookRoot=document.createElement('div');lookRoot.className='rb-look';const riderLook=mountRiderLook(lookRoot);
  const tierName=(t:number)=>market&&t>=0?cap(market.TIERS[t].name):t>=0?['Bronze','Silver','Gold','Mithral','Carbon dragonbone'][t]:'None';
  function gear():{part:string;tier:number;pct:number}[]{
    const s=pedalborneSave(),g=s?.gear?.you||{},hub=rc()?.summary().hubGear||{};
    return PARTS.map(part=>{
      const own=Number.isInteger(g[part])?g[part]:-1,bought=Number.isInteger(hub[part])?hub[part]:-1,tier=Math.max(own,bought);
      const pct=market&&s&&own>=bought?market.partBonus(s,'you',part):tier>=0&&market?.PARTS[part]?market.PARTS[part].values[tier]:0;
      return {part,tier,pct};});
  }
  const gearTitle=(g:{part:string;tier:number})=>(g.tier>=0?tierName(g.tier):'Plain')+' '+NAME[g.part].toLowerCase();
  const stat=(v:string,l:string)=>'<span class="rb-stat"><b>'+esc(v)+'</b><small>'+esc(l)+'</small></span>';
  const badge=(c:Summary,size:string)=>'<span class="rb-badge '+size+'"><b>'+(c.paragon?'P'+c.paragon:c.level)+'</b><small>'+(c.paragon?'PARAGON':'LEVEL')+'</small></span>';
  const ftpLabel=(c:Summary)=>c.ftpSource==='rides'?'FTP · from rides':c.ftpSource==='test'?'FTP · set by you':c.ftp?'FTP · estimate':'FTP · not set';
  function sideHtml(){
    const R=rc();if(!R)return '';
    const c=R.summary(),rides=R.load().rides||0,title=c.titles[c.titles.length-1]||'New rider';
    return '<span class="rb-who">'+badge(c,'big')+'<span><b class="rb-name">'+esc(c.name||'RIDER')+'</b><small>'+esc(title)+' · power ×'+c.atk.toFixed(2)+'</small></span></span>'+
      '<span class="rb-xp"><i style="width:'+Math.round(c.pct*100)+'%"></i></span><small class="rb-xpt">'+fmt(c.into)+' / '+fmt(c.need)+' XP to '+(c.paragon?'paragon '+(c.paragon+1):'level '+(c.level+1))+'</small>'+
      '<span class="rb-stats2">'+stat(c.ftp?c.ftp+' W':'–',ftpLabel(c))+stat(fmt(c.coins),'Coins')+stat(c.dungeon.best?c.dungeon.best+'T':'–','Best chainring')+stat(String(rides),'Rides')+'</span>'+
      '<span class="rb-gearlist"><small>EQUIPPED GEAR</small>'+gear().map(g=>'<span><span>'+NAME[g.part]+'</span><span>'+tierName(g.tier)+'</span></span>').join('')+
      '<span><span>Buddy</span><span>'+esc(pets()?.current()?.name||'None')+'</span></span></span>'+
      '<button type="button" class="rb-open" data-rb="open">'+(lootPanel.waiting()?(lootPanel.waiting()===1?'OPEN YOUR CHEST':'OPEN YOUR '+lootPanel.waiting()+' CHESTS'):'OPEN CHARACTER &amp; SHOP')+'</button>'+(openOutdoor?'<button type="button" class="rb-outdoor" data-rb="outdoor">ADD OUTDOOR RIDE</button>':'');
  }
  // Rider weight, editable here too (owner, Dec 24): the same value as the front page and Classic.
  let weightNote='';
  function weightHtml(){
    if(!riderWeight)return '';
    const lb=riderWeight.get();
    return '<label class="rb-weight'+(lb===null?' empty':'')+'"><span><b>Rider weight</b><small>'+esc(weightNote||(lb===null?'Enter your weight so climbs feel right':'Used in every game'))+'</small></span><span class="rb-weightfield"><input type="number" inputmode="decimal" data-rb-weight min="66" max="551" step="0.1" placeholder="Enter" value="'+esc(lb??'')+'"/> lb</span></label>';
  }
  function shopCards(){
    if(!market)return '<p class="rb-empty">The shop could not load. Try again in a moment.</p>';
    const coins=Math.floor(rc()?.summary().coins||0),out:string[]=[];
    for(const g of gear()){
      if(filter!=='all'&&filter!==g.part)continue;
      const P=market.PARTS[g.part];
      if(!P)continue;
      for(let t=g.tier+1;t<market.TIERS.length;t++){
        const price=market.partPrice('you',t,g.part),ok=coins>=price;
        out.push('<span class="rb-item"><small>'+esc(market.TIERS[t].name+' '+P.name)+'</small><span>'+esc(gearEffect(g.part,P.values[t]))+'</span><button type="button" data-rb="buy" data-part="'+g.part+'" data-tier="'+t+'"'+(ok?'':' disabled')+'>'+fmt(price)+' coins</button></span>');
      }
    }
    return out.length?out.join(''):'<p class="rb-empty">Nothing left to buy here: every part is at the top tier.</p>';
  }
  function screenHtml(){
    const R=rc();if(!R)return '';
    const c=R.summary(),rides=R.load().rides||0;
    const chip=(id:string,label:string)=>'<button type="button" class="rb-chip'+(filter===id?' on':'')+'" data-rb="filter" data-f="'+id+'" aria-pressed="'+(filter===id)+'">'+label+'</button>';
    return '<header class="rb-chead"><button type="button" class="rb-back" data-rb="close">← Home</button><h2>CHARACTER</h2><span></span></header>'+
      '<div class="rb-cbody"><section class="rb-left">'+
        '<span class="rb-card">'+badge(c,'big')+'<span class="rb-cardtext"><b class="rb-name">'+esc(c.name||'RIDER')+'</b><small>'+esc(c.titles[c.titles.length-1]||'New rider')+' · power ×'+c.atk.toFixed(2)+' · health ×'+c.hp.toFixed(2)+'</small><span class="rb-xp"><i style="width:'+Math.round(c.pct*100)+'%"></i></span><small>'+fmt(c.into)+' / '+fmt(c.need)+' XP to '+(c.paragon?'paragon '+(c.paragon+1):'level '+(c.level+1))+'</small></span></span>'+
        '<span class="rb-stats3">'+stat(c.ftp?c.ftp+' W':'–',ftpLabel(c))+stat(fmt(c.coins),'Coins')+stat(String(rides),'Rides')+stat(c.dungeon.best?c.dungeon.best+'T':'–','Best chainring')+stat(fmt(c.xp),'Total XP')+stat(String(c.titles.length),'Titles')+'</span>'+
        weightHtml()+lootPanel.box()+'</section><section class="rb-shop">'+tabs()+(lootPanel.stage()||(panel==='inventory'?inventoryPanel():panel==='buddy'?buddyPanel():panel==='look'?'<div data-rb-look></div>':panel==='played'?playedPanel():
        '<span class="rb-shophead"><small>Every ride earns coins · Pedalborn pays the most · gear counts in Pedalborn and The Chainrings</small></span>'+
        '<span class="rb-chips">'+chip('all','All')+PARTS.map(p=>chip(p,NAME[p])).join('')+'</span>'+(notice?'<p class="rb-notice" role="status">'+esc(notice)+'</p>':'')+
        '<span class="rb-items">'+shopCards()+'</span>'))+'</section></div>';
  }
  function tabs(){
    const t=(id:string,label:string)=>'<button type="button" role="tab" class="rb-tab'+(panel===id?' on':'')+'" aria-selected="'+(panel===id)+'" data-rb="panel" data-p="'+id+'">'+label+'</button>';
    return '<span class="rb-tabs" role="tablist">'+t('inventory','SADDLEBAG')+t('shop','SHOP')+t('buddy','BUDDY')+t('look','CUSTOMIZATION')+t('played','TIME PLAYED')+'</span>';
  }
  /** Saddlebag, first called Inventory (owner, Dec 28, layout C): a tile per slot in the color of its gear; one opens at a time, in a panel under its row, to show its loot.
      Only gear wears the metal colors: the panel is plain and the loot boxes are filled with their rarity (owner, Dec 28). */
  function inventoryPanel(){
    const all=gear();
    const row=(label:string,parts:string[])=>{
      const slots=parts.map(p=>all.find(g=>g.part===p)!),on=slots.find(g=>g.part===openSlot);
      return '<section class="rb-invrow"><small class="rb-label">'+label+'</small><span class="rb-tiles">'+slots.map(g=>'<button type="button" class="rb-tile'+tierClass(g.tier)+(g===on?' on':'')+'" data-rb="slot" data-part="'+g.part+'" aria-expanded="'+(g===on)+'"'+(g===on?' aria-controls="rbSlot"':'')+'>'+
          '<span class="rb-tiletop"><span class="rb-ic" aria-hidden="true">'+ICON[g.part]+'</span><i class="rb-chev" aria-hidden="true"></i></span>'+
          '<span class="rb-tiletext"><b>'+NAME[g.part]+'</b><small>'+esc(g.tier>=0?tierName(g.tier):'Plain')+'</small><small>'+esc(gearShort(g.part,g.pct))+'</small></span>'+
          '<span class="rb-lootbars" role="img" aria-label="'+esc(lootPanel.says(g.part))+'">'+lootPanel.bars(g.part)+'</span></button>').join('')+'</span>'+
        (on?'<div class="rb-drawer" id="rbSlot" style="--at:'+slots.indexOf(on)+'"><span class="rb-drawertop"><b>Boosts on your '+esc(gearTitle(on).toLowerCase())+'</b><small>'+esc(on.pct>0?'Gear bonus: '+gearEffect(on.part,on.pct):'Buy an upgrade in the shop')+'</small></span><span class="rb-spaces">'+lootPanel.spaces(on.part)+'</span></div>':'')+'</section>';};
    return '<div class="rb-inv">'+lootPanel.note()+row('BIKE',['frame','wheels','saddle','tires','handlebars'])+row('RIDER',['helmet','gloves','tunic','shoes','socks'])+lootPanel.total()+'</div>';
  }
  const petArt=(p:Pet,size:string)=>'<span class="rb-petart '+size+(p.caught===false?' locked':'')+'" style="--pet:'+esc(p.accent)+'"><img src="'+esc(p.art)+'" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'"></span>';
  function buddyPanel(){
    const P=pets();if(!P)return '<p class="rb-empty">Buddies could not load. Try again in a moment.</p>';
    const cur=P.current(),all=P.roster(),have=all.filter(p=>p.caught).length;
    const chipP=(id:string,label:string)=>'<button type="button" class="rb-chip'+(petFilter===id?' on':'')+'" data-rb="petfilter" data-f="'+id+'" aria-pressed="'+(petFilter===id)+'">'+label+'</button>';
    const top=cur?'<span class="rb-buddy">'+petArt(cur,'big')+'<span class="rb-buddytext"><small>YOUR BUDDY</small><b>'+esc(cur.name)+'</b>'+
        '<span class="rb-petmeta"><i class="rb-rarity '+cur.rarity+'">'+cap(cur.rarity.toUpperCase())+'</i> '+esc(cur.temperamentName)+' · buddy level '+cur.level+' · best with '+esc(cur.role.toLowerCase())+'</span>'+
        '<span class="rb-boon"><b>'+esc(cur.boonLabel)+'</b> in The Chainrings</span><span class="rb-move"><b>'+esc(cur.move)+'</b> once per boss phase: '+esc(cur.moveText)+'</span>'+
        '<button type="button" class="rb-clear" data-rb="pet" data-id="">Leave buddy at home</button></span></span>'
      :'<span class="rb-buddy none"><span class="rb-buddytext"><small>YOUR BUDDY</small><b>No buddy yet</b><span class="rb-petmeta">'+(have?'Pick one of the creatures you caught in Spindlkin. It rides with you in The Chainrings.':'Catch creatures in Spindlkin, then pick one here to ride with you in The Chainrings.')+'</span></span></span>';
    const list=all.filter(p=>petFilter==='all'||p.temperament===petFilter).map(p=>{
      const on=cur?.id===p.id;
      return '<button type="button" class="rb-pet'+(on?' on':'')+(p.caught?'':' locked')+'" data-rb="pet" data-id="'+esc(p.id)+'"'+(p.caught?'':' disabled')+' aria-pressed="'+on+'" title="'+esc(p.caught?p.move+': '+p.moveText:'Not caught yet: find it in Spindlkin')+'">'+
        petArt(p,'')+'<b>'+esc(p.caught?p.name:'???')+'</b><i class="rb-rarity '+p.rarity+'">'+cap(p.rarity.toUpperCase())+'</i>'+
        '<small>'+(p.caught?esc(p.boonLabel)+(p.level>1?' · Lv '+p.level:''):'Not caught')+'</small></button>';
    }).join('');
    return '<span class="rb-shophead"><small>Caught '+have+' of '+all.length+' · a buddy\'s temperament sets its boon; rarity and buddy level make it stronger</small></span>'+top+
      '<span class="rb-chips">'+chipP('all','All')+P.ORDER.map(t=>chipP(t,P.TEMPERAMENTS[t].name)).join('')+'</span>'+(notice?'<p class="rb-notice" role="status">'+esc(notice)+'</p>':'')+
      '<span class="rb-pets">'+list+'</span>';
  }
  function choosePet(id:string){
    const P=pets();if(!P)return;
    if(!id){P.choose(null);notice='';render();return;}
    notice=P.choose(id)?'':'Catch that creature in Spindlkin first.';render();
  }
  function playedPanel(){
    const tab=(id:string,label:string)=>'<button type="button" class="rb-chip'+(playedTab===id?' on':'')+'" data-rb="ptab" data-f="'+id+'" aria-pressed="'+(playedTab===id)+'">'+label+'</button>';
    const kg=(rc()?.summary() as {weightKg?:number|null}|undefined)?.weightKg??null;
    const body=playedTab==='lifetime'?lifetimePanel():!rides?'<p class="rb-empty" role="status">Reading your rides…</p>':playedTab==='totals'?totalsHtml(rides,totals,Date.now()):recordsHtml(rides,playedTab==='power'?'w':'h',Date.now(),kg);
    return '<span class="tp-tabs">'+tab('totals','TOTALS')+tab('power','POWER PRs')+tab('heart','HEART RATE PRs')+tab('lifetime','GAME STATS')+(openOutdoor?'<button type="button" class="tp-add" data-rb="outdoor">+ OUTDOOR RIDE</button>':'')+'</span><span class="rb-played">'+body+'</span>';
  }
  function lifetimePanel(){
    const R=rc(),P=R?.stats?.();
    if(!P)return '<p class="rb-empty">Time Played could not load.</p>';
    const t=P.stats,w=t.wb,big=(v:string,l:string)=>'<span class="rb-pstat"><b>'+esc(v)+'</b><small>'+esc(l)+'</small></span>';
    const roster=pets()?.roster()||[],caught=roster.filter(p=>p.caught).length;
    const kills=pedalbornKills((pedalborneSave() as {bestiary?:Record<string,{n?:number}>}|null)?.bestiary,bestiary?bestiary.bestiaryEntries():null);
    const role=(cls:string,name:string,v:number,l:string,sec:number)=>'<span class="rb-prole '+cls+'"><small>'+name+'</small><b>'+fmt(v)+'</b><span>'+l+'</span><b>'+esc(playedTime(sec))+'</b><span>Time played</span></span>';
    return '<small class="rb-label">ALL GAMES</small><span class="rb-pgrid">'+
        big(playedTime(t.seconds),'Time ridden')+big((t.meters/MI).toLocaleString(undefined,{maximumFractionDigits:1})+' mi','Distance ridden')+big(fmt(t.ascent/FT)+' ft','Ascent ridden')+
        big(fmt(P.xp),'Experience earned')+big(fmt(t.coins),'Coins earned')+big(String(P.rides),'Rides')+'</span>'+
      '<small class="rb-label">SPINDLKIN &amp; PEDALBORN</small><span class="rb-pgrid">'+
        big(caught+' / '+roster.length,'Spindlkin collected')+big(kills?fmt(kills.enemies):'…','Pedalborn enemies killed')+big(kills?fmt(kills.bosses):'…','Pedalborn bosses beaten')+'</span>'+
      '<span class="rb-plabel"><small class="rb-label">THE CHAINRINGS</small><span class="rb-pchip"><b>'+fmt(w.clears)+'</b> chainrings cleared</span><span class="rb-pchip"><b>'+(P.dungeon.best?P.dungeon.best+'T':'–')+'</b> biggest chainring cleared</span></span><span class="rb-proles">'+
        role('tank','TANK',w.tank.blocked,'Damage blocked',w.tank.seconds)+role('healer','HEALER',w.healer.healed,'Total healing',w.healer.seconds)+role('dps','DPS',w.dps.dmg,'Damage done',w.dps.seconds)+'</span>'+
      '<small class="rb-pnote">Time, distance, ascent, coins and class totals in The Chainrings count from Dec 22, 2026 on. Experience, Spindlkin, Pedalborn wins and your biggest chainring include everything before.</small>';
  }
  function render(){
    side.innerHTML=sideHtml();
    if(screen.hidden||(document.activeElement as HTMLElement|null)?.matches?.('[data-rb-weight]'))return;
    const list=screen.querySelector('.rb-pets,.rb-items,.rb-played,.rb-loot,.rb-inv'),top=list?list.scrollTop:0,totalOpen=screen.querySelector<HTMLDetailsElement>('.rb-loottotal')?.open,kind=list?.className;
    const at=lookRoot.contains(document.activeElement)?document.activeElement as HTMLElement:null;
    screen.innerHTML=screenHtml();
    const spot=screen.querySelector('[data-rb-look]');if(spot){spot.replaceWith(lookRoot);riderLook.paint();at?.focus({preventScroll:true});}
    const again=screen.querySelector('.rb-pets,.rb-items,.rb-played,.rb-loot,.rb-inv');if(again&&again.className===kind&&keepScroll)again.scrollTop=top;
    const sum=screen.querySelector<HTMLDetailsElement>('.rb-loottotal');if(sum&&totalOpen)sum.open=true;
    keepScroll=true;
  }
  function open(){panel='inventory';openSlot='';lootPanel.leave();screen.hidden=false;notice='';weightNote='';render();loadMarket().then(render);(screen.querySelector('.rb-back') as HTMLElement|null)?.focus();}
  function showSlot(part=openSlot){if(!part)return;screen.querySelector<HTMLElement>('.rb-tile[data-part="'+part+'"]')?.focus({preventScroll:true});screen.querySelector('.rb-drawer')?.scrollIntoView({block:'nearest'});}
  function close(){lootPanel.leave();screen.hidden=true;render();}
  function buy(part:string,tier:number){
    const R=rc(),s=pedalborneSave();if(!R||!market)return;
    if(!s){
      // No Pedalborn character yet: buy from the coins earned in the other games.
      const out=R.buyFromBank(part,tier,market.partPrice('you',tier,part),market.PARTS[part].values[tier]);
      notice=out.ok?'Bought! '+cap(market.TIERS[tier].name)+' '+NAME[part].toLowerCase()+' fitted.':out.reason||'Could not buy that.';render();return;
    }
    // Move the coins (and any parts) waiting on the shared character into Pedalborn's wallet first.
    market.marketFor(s);
    const you=(s.gear as {you:Record<string,number>}).you,hub=R.takeHubGear();
    if(hub)for(const [p,t] of Object.entries(hub))if(Number.isInteger(t)&&p in you&&t>you[p])you[p]=t;
    const banked=R.takeBank();s.coins=(Number(s.coins)||0)+banked;
    const out=market.buyPart(s,'you',part,tier);
    if(!out.ok&&(banked||hub)){try{localStorage.setItem(SAVE_KEY,JSON.stringify(s));}catch{}}
    if(!out.ok){notice=out.reason||'Could not buy that.';render();return;}
    try{localStorage.setItem(SAVE_KEY,JSON.stringify(s));}catch{notice='Could not save the purchase.';render();return;}
    const g=Object.fromEntries(PARTS.map(p=>[p,market!.partBonus(s,'you',p)]));
    rc()?.syncPedalborne(Number(s.coins)||0,g);
    notice='Bought! '+cap(market.TIERS[tier].name)+' '+NAME[part].toLowerCase()+' fitted.';render();
  }
  const onClick=(e:Event)=>{const b=(e.target as HTMLElement).closest<HTMLElement>('[data-rb]');if(!b)return;
    const a=b.dataset.rb;if(a==='open')open();else if(a==='close')close();else if(a==='filter'){filter=b.dataset.f||'all';keepScroll=false;render();}
    else if(a==='panel'){panel=(b.dataset.p||'inventory') as typeof panel;lootPanel.leave();notice='';keepScroll=false;render();if(panel==='played'){if(!bestiary)loadBestiary().then(render);void loadRides();}}
    else if(a==='slot'){const part=b.dataset.part||'';openSlot=openSlot===part?'':part;render();showSlot(part);}
    else if(a==='ptab'){playedTab=b.dataset.f as typeof playedTab;keepScroll=false;render();}
    else if(a==='range'){totals.range=b.dataset.f as Range;totals.back=0;render();}
    else if(a==='metric'){totals.metric=b.dataset.f as Metric;render();}
    else if(a==='back'){totals.back=Math.max(0,totals.back+Number(b.dataset.f));render();}
    else if(a==='loot'){
      const slot=lootPanel.click(b);keepScroll=false;
      if(slot===null){if(b.dataset.do==='test'||b.dataset.do==='reset')panel='inventory';render();return;}
      // The choice is made: back to the inventory, with the slot that changed open.
      panel='inventory';openSlot=slot;render();showSlot();}
    else if(a==='outdoor')openOutdoor?.();
    else if(a==='petfilter'){petFilter=b.dataset.f||'all';keepScroll=false;render();}
    else if(a==='pet')choosePet(b.dataset.id||'');
    else if(a==='buy')buy(b.dataset.part||'',Number(b.dataset.tier));};
  screen.addEventListener('change',e=>{const input=e.target as HTMLInputElement;if(!input.matches('[data-rb-weight]'))return;
    weightNote=riderWeight?.set(input.value)?'Saved for every game':'Enter a weight from 66 to 551 lb';input.blur();render();});
  screen.addEventListener('keydown',e=>{const t=e.target as HTMLInputElement;if(e.key==='Enter'&&t.matches('[data-rb-weight]'))t.blur();});
  side.addEventListener('click',onClick);screen.addEventListener('click',onClick);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!screen.hidden)close();});
  rc()?.onChange(render);
  window.addEventListener('storage',e=>{if(e.key===SAVE_KEY||e.key==='spokemon-caught-v1')render();});
  render();loadMarket().then(render);
  /** A ride was added or deleted: read it if Time Played is showing. */
  function ridesChanged(){if(!screen.hidden&&panel==='played')void loadRides();}
  return {render,close,ridesChanged};
}
