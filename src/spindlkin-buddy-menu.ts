import './spindlkin-buddy-menu.css';
export type FullscreenBuddyEntry={
 id:string;name:string;subtitle:string;artSrc?:string;
 variant?:'standard'|'golden';egg?:boolean;selected?:boolean;
};
export function mountSpindlkinFullscreenBuddyMenu(options:{
 entries:()=>FullscreenBuddyEntry[];
 onSelect:(item:FullscreenBuddyEntry)=>boolean;
}){
 const root=document.createElement('section');
 root.id='pk-buddy-fullscreen';
 root.className='pk-buddy-fullscreen';
 root.hidden=true;
 root.setAttribute('role','dialog');
 root.setAttribute('aria-modal','true');
 root.setAttribute('aria-label','Select a Spindlkin Buddy');
 root.innerHTML=[
  '<div class="pk-buddy-screen">',
   '<header class="pk-buddy-screen-head">',
    '<div><span class="pk-buddy-eyebrow">YOUR FRIENDS</span>',
    '<h1>CHOOSE YOUR BUDDY</h1>',
    '<p class="pk-buddy-instructions">ZWIFT CLICK: + / − MOVE · HOLD − 3S TO SELECT</p></div>',
    '<button type="button" class="pk-buddy-screen-close" aria-label="Close Buddy menu">×</button>',
   '</header>',
   '<div class="pk-buddy-screen-list" role="listbox" aria-label="Available Buddies"></div>',
   '<footer><span class="pk-buddy-screen-position"></span>',
   '<button type="button" class="pk-buddy-screen-confirm">SELECT BUDDY</button>',
   '<span>HOLD + 3S TO OPEN · ESC TO CLOSE</span></footer>',
  '</div>'
 ].join('');
 document.body.append(root);
 const list=root.querySelector<HTMLElement>('.pk-buddy-screen-list')!;
 const counter=root.querySelector<HTMLElement>('.pk-buddy-screen-position')!;
 let entries:FullscreenBuddyEntry[]=[],index=0;
 const isOpen=()=>!root.hidden;
 function focusChoice(){
  const children=Array.from(list.querySelectorAll<HTMLButtonElement>('.pk-buddy-screen-choice'));
  children.forEach((el,i)=>{
   el.dataset.focused=String(i===index);
   el.setAttribute('aria-selected',String(i===index));
   el.tabIndex=i===index?0:-1;
  });
  children[index]?.scrollIntoView({block:'nearest'});
  counter.textContent=entries.length?(index+1)+' / '+entries.length+' FRIENDS':'NO FRIENDS YET';
 }
 function render(){
  entries=options.entries();
  const active=entries.findIndex(e=>e.selected);
  index=active>=0?active:0;
  list.replaceChildren();
  if(!entries.length){
   const msg=document.createElement('p');msg.className='pk-buddy-screen-empty';
   msg.textContent='Explore and befriend your first Spindlkin to choose a Buddy.';
   list.append(msg);
  }
  entries.forEach((entry,i)=>{
   const card=document.createElement('button');
   card.className='pk-buddy-screen-choice';
   card.type='button';card.setAttribute('role','option');
   card.dataset.entryId=entry.id;
   const art=document.createElement('div');art.className='pk-buddy-screen-art';
   if(entry.artSrc){
    const img=document.createElement('img');img.src=entry.artSrc;
    img.alt=entry.name+' pixel art';art.append(img);
   }else art.textContent=entry.egg?'🥚':'✦';
   const words=document.createElement('div');
   const heading=document.createElement('strong');heading.textContent=entry.name;
   const subtitle=document.createElement('span');subtitle.textContent=entry.subtitle;
   words.append(heading,subtitle);card.append(art,words);
   if(entry.selected){
    const tag=document.createElement('em');tag.textContent='ACTIVE';
    card.append(tag);
   }
   card.addEventListener('click',()=>{
    if(index!==i){index=i;focusChoice();}
    else select();
   });
   list.append(card);
  });
  focusChoice();
 }
 function open():boolean{
  if(isOpen())return true;
  root.hidden=false;document.body.dataset.spindlkinBuddyMenu='open';
  render();
  root.querySelector<HTMLButtonElement>('.pk-buddy-screen-close')?.focus();
  return true;
 }
 function close(){
  root.hidden=true;
  delete document.body.dataset.spindlkinBuddyMenu;
 }
 function move(delta:number):boolean{
  if(!isOpen())return false;
  if(entries.length){index=(index+delta+entries.length)%entries.length;focusChoice();}
  return true;
 }
 function select():boolean{
  if(!isOpen())return false;
  const entry=entries[index];if(!entry)return true;
  if(options.onSelect(entry))close();
  return true;
 }
 root.querySelector('.pk-buddy-screen-close')?.addEventListener('click',close);
 root.querySelector('.pk-buddy-screen-confirm')?.addEventListener('click',select);
 const keys=(event:KeyboardEvent)=>{
  if(!isOpen())return;
  if(['ArrowUp','ArrowDown','Enter','Escape'].includes(event.key)){
   event.preventDefault();event.stopPropagation();
   if(event.key==='ArrowUp')move(-1);
   else if(event.key==='ArrowDown')move(1);
   else if(event.key==='Enter')select();
   else close();
  }
 };
 window.addEventListener('keydown',keys,true);
 return {open,close,move,select,isOpen,element:root,
  destroy:()=>{window.removeEventListener('keydown',keys,true);close();root.remove();}};
}
