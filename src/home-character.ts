// Ride Breakaway home (Home C) and character screen (Character 2), approved designs.
// The sidebar shows the shared character: level, XP, FTP, coins, best dungeon, rides and the
// rider's Pedalborne bike gear. "Open character & shop" opens stats on the left and the
// Pedalborne shop on the right. Buying uses Pedalborne's own buyPart() on Pedalborne's saved
// character, so coins and gear stay in one place, and the shared character is synced after.

type Summary={label:string;level:number;paragon:number;into:number;need:number;pct:number;xp:number;atk:number;hp:number;
  ftp:number|null;ftpSource:string|null;coins:number;titles:string[];dungeon:{best:number};name:string};
type RC={summary():Summary;load():{rides:number};syncPedalborne(coins:number,gear:Record<string,number>):unknown;onChange(fn:()=>void):void};
type Market={TIERS:{name:string}[];PARTS:Record<string,{name:string;values:number[]}>;PART_ORDER:string[];
  partPrice(who:string,tier:number):number;partBonus(s:unknown,who:string,part:string):number;
  buyPart(s:unknown,who:string,part:string,tier:number):{ok:boolean;reason?:string;price?:number};marketFor(s:unknown):unknown};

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
  return part==='frame'?'+'+pct+'% health':part==='saddle'?'−'+pct+'% stamina drain · '+(pct/2)+'% shield in Wattbound':
    part==='wheels'?'+'+pct+'% attack':'−'+pct+'% damage taken';
}
const ICON:Record<string,string>={frame:'HP',saddle:'SH',wheels:'AT',tires:'TI'};
const NAME:Record<string,string>={frame:'Frame',saddle:'Saddle',wheels:'Wheels',tires:'Tires'};
const PARTS=['frame','saddle','wheels','tires'];

export function mountHomeCharacter(home:HTMLElement){
  const side=home.querySelector<HTMLElement>('#rbChar')!;
  const screen=document.createElement('section');
  screen.id='rbCharacter';screen.className='rb-character';screen.hidden=true;screen.setAttribute('aria-label','Character and shop');
  document.body.append(screen);
  let filter='all',notice='';
  const tierName=(t:number)=>market&&t>=0?cap(market.TIERS[t].name):t>=0?['Bronze','Silver','Gold','Mithral','Carbon dragonbone'][t]:'None';
  function gear():{part:string;tier:number;pct:number}[]{
    const s=pedalborneSave(),g=s?.gear?.you||{};
    return PARTS.map(part=>{const tier=Number.isInteger(g[part])?g[part]:-1;
      const pct=market&&s?market.partBonus(s,'you',part):tier>=0?[5,10,16,23,30][tier]:0;return {part,tier,pct};});
  }
  const stat=(v:string,l:string)=>'<span class="rb-stat"><b>'+esc(v)+'</b><small>'+esc(l)+'</small></span>';
  const badge=(c:Summary,size:string)=>'<span class="rb-badge '+size+'"><b>'+(c.paragon?'P'+c.paragon:c.level)+'</b><small>'+(c.paragon?'PARAGON':'LEVEL')+'</small></span>';
  const ftpLabel=(c:Summary)=>c.ftpSource==='rides'?'FTP · from rides':c.ftpSource==='test'?'FTP · set in Coach':c.ftp?'FTP · estimate':'FTP · not set';
  function sideHtml(){
    const R=rc();if(!R)return '';
    const c=R.summary(),rides=R.load().rides||0,title=c.titles[c.titles.length-1]||'New rider';
    return '<span class="rb-who">'+badge(c,'big')+'<span><b class="rb-name">'+esc(c.name||'RIDER')+'</b><small>'+esc(title)+' · power ×'+c.atk.toFixed(2)+'</small></span></span>'+
      '<span class="rb-xp"><i style="width:'+Math.round(c.pct*100)+'%"></i></span><small class="rb-xpt">'+fmt(c.into)+' / '+fmt(c.need)+' XP to '+(c.paragon?'paragon '+(c.paragon+1):'level '+(c.level+1))+'</small>'+
      '<span class="rb-stats2">'+stat(c.ftp?c.ftp+' W':'–',ftpLabel(c))+stat(fmt(c.coins),'Coins')+stat(c.dungeon.best?String(c.dungeon.best):'–','Best dungeon')+stat(String(rides),'Rides')+'</span>'+
      '<span class="rb-gearlist"><small>EQUIPPED GEAR</small>'+gear().map(g=>'<span><span>'+NAME[g.part]+'</span><span>'+tierName(g.tier)+'</span></span>').join('')+'</span>'+
      '<button type="button" class="rb-open" data-rb="open">OPEN CHARACTER &amp; SHOP</button>';
  }
  function shopCards(){
    if(!market)return '<p class="rb-empty">The shop could not load. Try again in a moment.</p>';
    const s=pedalborneSave();
    if(!s)return '<p class="rb-empty">Ride Pedalborne to create your character and start earning coins. Its shop opens here after your first ride.</p>';
    const coins=Math.floor(Number(s.coins)||0),out:string[]=[];
    for(const g of gear()){
      if(filter!=='all'&&filter!==g.part)continue;
      const P=market.PARTS[g.part];
      for(let t=g.tier+1;t<market.TIERS.length&&t<=g.tier+2;t++){
        const price=market.partPrice('you',t),ok=coins>=price;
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
        '<span class="rb-stats3">'+stat(c.ftp?c.ftp+' W':'–',ftpLabel(c))+stat(fmt(c.coins),'Coins')+stat(String(rides),'Rides')+stat(c.dungeon.best?String(c.dungeon.best):'–','Best dungeon')+stat(fmt(c.xp),'Total XP')+stat(String(c.titles.length),'Titles')+'</span>'+
        '<small class="rb-label">EQUIPPED GEAR</small><span class="rb-gear">'+gear().map(g=>'<span class="rb-g"><span class="rb-ic">'+ICON[g.part]+'</span><span><b>'+esc((g.tier>=0?tierName(g.tier)+' ':'')+NAME[g.part])+'</b><small>'+esc(gearEffect(g.part,g.pct))+'</small></span></span>').join('')+'</span>'+
      '</section><section class="rb-shop"><span class="rb-shophead"><h3>SHOP</h3><small>Coins come from Pedalborne rides · gear counts in Pedalborne and Wattbound</small></span>'+
        '<span class="rb-chips">'+chip('all','All')+PARTS.map(p=>chip(p,NAME[p])).join('')+'</span>'+(notice?'<p class="rb-notice" role="status">'+esc(notice)+'</p>':'')+
        '<span class="rb-items">'+shopCards()+'</span></section></div>';
  }
  function render(){side.innerHTML=sideHtml();if(!screen.hidden)screen.innerHTML=screenHtml();}
  function open(){screen.hidden=false;notice='';render();loadMarket().then(render);(screen.querySelector('.rb-back') as HTMLElement|null)?.focus();}
  function close(){screen.hidden=true;render();}
  function buy(part:string,tier:number){
    const s=pedalborneSave();if(!s||!market)return;
    const out=market.buyPart(s,'you',part,tier);
    if(!out.ok){notice=out.reason||'Could not buy that.';render();return;}
    try{localStorage.setItem(SAVE_KEY,JSON.stringify(s));}catch{notice='Could not save the purchase.';render();return;}
    const g=Object.fromEntries(PARTS.map(p=>[p,market!.partBonus(s,'you',p)]));
    rc()?.syncPedalborne(Number(s.coins)||0,g);
    notice='Bought! '+cap(market.TIERS[tier].name)+' '+NAME[part].toLowerCase()+' fitted.';render();
  }
  const onClick=(e:Event)=>{const b=(e.target as HTMLElement).closest<HTMLElement>('[data-rb]');if(!b)return;
    const a=b.dataset.rb;if(a==='open')open();else if(a==='close')close();else if(a==='filter'){filter=b.dataset.f||'all';render();}
    else if(a==='buy')buy(b.dataset.part||'',Number(b.dataset.tier));};
  side.addEventListener('click',onClick);screen.addEventListener('click',onClick);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!screen.hidden)close();});
  rc()?.onChange(render);
  window.addEventListener('storage',e=>{if(e.key===SAVE_KEY)render();});
  render();loadMarket().then(render);
  return {render,close};
}
