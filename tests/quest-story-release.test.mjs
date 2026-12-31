import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {CHAPTERS,chapterRoute as storyRoute} from '../cycle-quest/chapters.js';
const STORY_CHAPTERS=CHAPTERS.map(c=>({chapter:c.chapter,...c.route}));
import {generateRoute,METERS_PER_MILE} from '../cycle-quest/routes.js';
const game=await readFile(new URL('../cycle-quest/game.js',import.meta.url),'utf8');
function fn(name){const start=game.indexOf('function '+name+'('),end=game.indexOf('\nfunction ',start+1);assert(start>=0&&end>start);return game.slice(start,end);}
test('all five fixed chapter seeds reproduce their terrain, chapter length and target ascent',()=>{
 assert.equal(STORY_CHAPTERS.length,5);
 for(const chapter of STORY_CHAPTERS){const route=storyRoute(chapter.chapter,generateRoute);assert.equal(route.storyChapter,chapter.chapter);assert.equal(route.seed,chapter.seed);assert.equal(route.distance,chapter.miles*METERS_PER_MILE);assert.ok(Math.abs(route.gain/.3048-chapter.gainFeet)<.001);assert.deepEqual(storyRoute(chapter.chapter,generateRoute),route);}
 assert.equal(storyRoute(6,generateRoute),null);
});
test('returning from Freeroam restores Story chapter mileage on the same fixed route',()=>{
 const sent=[],c={s:{chapter:2,mode:'training',miles:21,route:generateRoute(15),routeMiles:3},chapterLength:()=>33,chapterRoute:storyRoute,generateRoute,METERS_PER_MILE,message:'',summitChoices:new Map(),summitSeen:new Set(),lastLiveDistance:0,parentSend:m=>sent.push(m),save(){},render(){}};
 vm.createContext(c);vm.runInContext(fn('loadStoryRoute'),c);vm.runInContext('loadStoryRoute()',c);
 assert.equal(c.s.mode,'adventure');assert.equal(c.s.route.storyChapter,2);assert.equal(c.s.routeMiles,21);assert.equal(c.lastLiveDistance,21*METERS_PER_MILE);assert.equal(sent[0].restoreMiles,21);
 vm.runInContext('loadStoryRoute()',c);assert.equal(c.s.routeMiles,21);
});
test('Story route endpoint waits for its boss; Freeroam endpoints finish once any fight is over, even at a summit',async()=>{
 const main=await readFile(new URL('../src/main.ts',import.meta.url),'utf8');
 // Pedalborn never puts a summit boss in a route's last mile, so a climb that ends at its top must not wait for one.
 assert(!main.includes('waitForSummit'));
 const line=main.split('\n').find(line=>line.includes("if(!(rideExperience==='cyclequest'&&(questStoryChapter>0||cycleQuestHold))){finishRide();"));assert(line);
 for(const [mode,chapter,expected,hold=false] of [['cyclequest',1,0],['cyclequest',0,1],['classic',0,1],['cyclequest',0,0,true]]){
  let finishes=0;const c={rideExperience:mode,questStoryChapter:chapter,cycleQuestHold:hold,finishRide(){finishes++;},status(){}};vm.createContext(c);vm.runInContext(line,c);assert.equal(finishes,expected);
 }
});
