import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
async function load(){
 const built=await build({entryPoints:[new URL('../src/spindlkin-buddy-click.ts',import.meta.url).pathname],
  bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(built.outputFiles[0].contents).toString('base64'));
}
function env(create){
 let game=true,menu=false,id=0;
 const tasks=new Map(),events=[],gears=[];
 const router=create({
  isGame:()=>game,isBuddyOpen:()=>menu,
  command:action=>{
   events.push(action);
   if(action==='open'){menu=true;return true;}
   if(!menu)return false;
   if(action==='select')menu=false;
   return true;
  },
  shortPress:button=>gears.push(button),
  schedule:fn=>{const key=++id;tasks.set(key,fn);return key;},
  cancel:key=>tasks.delete(key)
 });
 return {router,events,gears,tasks,fire:()=>{
  const pending=[...tasks.values()];tasks.clear();
  for(const fn of pending)fn();
 },setGame:v=>game=v};
}
test('Zwift Click short + and minus preserve native gear shifting',async()=>{
 const {createSpindlkinBuddyClickControls}=await load(),v=env(createSpindlkinBuddyClickControls);
 v.router.handle({plus:true,minus:false});v.router.handle({plus:false,minus:false});
 v.router.handle({plus:false,minus:true});v.router.handle({plus:false,minus:false});
 assert.deepEqual(v.gears,['plus','minus']);assert.deepEqual(v.events,[]);
});
test('3-second hold + opens Buddy without virtual shifting; +/- short moves; hold minus selects',async()=>{
 const {createSpindlkinBuddyClickControls}=await load(),v=env(createSpindlkinBuddyClickControls);
 v.router.handle({plus:true,minus:false});assert.equal(v.tasks.size,1);
 v.fire();assert.deepEqual(v.events,['open']);
 v.router.handle({plus:false,minus:false});assert.deepEqual(v.gears,[]);
 v.router.handle({plus:true,minus:false});v.router.handle({plus:false,minus:false});
 v.router.handle({plus:false,minus:true});v.router.handle({plus:false,minus:false});
 assert.deepEqual(v.events,['open','up','down']);
 v.router.handle({plus:false,minus:true});v.fire();
 v.router.handle({plus:false,minus:false});
 assert.deepEqual(v.events,['open','up','down','select']);
 assert.deepEqual(v.gears,[]);
});
test('held button disconnect reset cancels long gesture and returns to gears',async()=>{
 const {createSpindlkinBuddyClickControls}=await load(),v=env(createSpindlkinBuddyClickControls);
 v.router.handle({plus:true,minus:false});v.router.reset();
 v.fire();assert.deepEqual(v.events,[]);
 v.router.handle({plus:false,minus:true});v.router.handle({plus:false,minus:false});
 assert.deepEqual(v.gears,['minus']);
});
test('outside Spindlkin, + never opens Buddy even after 3s',async()=>{
 const {createSpindlkinBuddyClickControls}=await load(),v=env(createSpindlkinBuddyClickControls);
 v.setGame(false);
 v.router.handle({plus:true,minus:false});
 assert.equal(v.tasks.size,0);
 v.router.handle({plus:false,minus:false});
 assert.deepEqual(v.gears,['plus']);assert.deepEqual(v.events,[]);
});
