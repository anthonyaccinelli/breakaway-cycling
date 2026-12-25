/** The Buddy sprite that follows the rider on the Explore road, shared by the
 * full-width Explore screen and the handheld always-on-top overlay so both
 * draw the same art the same way.
 *
 * Standard Buddies use their level colours; golden ones keep the original art.
 * Spindlkin drawn facing left would walk backwards behind the rider, so the
 * artist lists the ones to mirror in creatures/follow-flip.json. Only the
 * following sprite is mirrored, never the original file. ?flipBuddy=all|none
 * previews every Buddy either way. */
import {levelColorArtDataUri} from './pedalkin-pixel-art-loader';

export type SpriteBuddy={name:string;speciesId:string|null;artSrc:string|null;level:number;egg:boolean;golden:boolean}|null|undefined;

const imagePath=(s:string)=>new URL(s.startsWith('/')?s.slice(1):s,document.baseURI).pathname;

let flipList:Promise<Set<string>>|null=null;
function followFlipList():Promise<Set<string>>{
 if(!flipList)flipList=fetch(imagePath('pedalkin/creatures/follow-flip.json'),{cache:'no-cache'})
  .then(r=>r.ok?r.json():null)
  .then(j=>new Set<string>(Array.isArray(j?.flipWhenFollowing)?
   j.flipWhenFollowing.filter((x:unknown)=>typeof x==='string').map((x:string)=>x.trim().split(/\s/)[0]):[]))
  .catch(()=>new Set<string>());
 return flipList;
}

export function createBuddySprite(){
 const flipParam=new URLSearchParams(location.search).get('flipBuddy');
 let followFlip=new Set<string>();
 void followFlipList().then(set=>{followFlip=set;});
 let key='',image:HTMLImageElement|null=null,flip=false;
 return {
  get image(){return image;},
  get flip(){return flip;},
  sync(b:SpriteBuddy){
   flip=flipParam==='all'?true:flipParam==='none'?false:!!b?.speciesId&&followFlip.has(b.speciesId);
   const want=b&&!b.egg&&b.artSrc?b.artSrc+'|'+(b.golden?'golden':'level-'+b.level):'';
   if(want===key)return;
   key=want;image=null;
   if(!want||!b?.artSrc)return;
   const img=new Image();img.decoding='async';
   const src=b.golden||!b.speciesId?Promise.resolve(imagePath(b.artSrc)):
    levelColorArtDataUri(b.artSrc,b.speciesId,b.level).catch(()=>imagePath(b.artSrc!));
   void src.then(s=>{if(key===want){img.src=s;image=img;}});
  },
 };
}
