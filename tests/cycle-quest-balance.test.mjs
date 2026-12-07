import test from 'node:test';
import assert from 'node:assert/strict';
import {simulate,RIDERS} from '../scripts/simulate-balance.mjs';
import {CHAPTER_COUNT} from '../cycle-quest/chapters.js';

test('casual, typical and strong riders can all finish all five chapters and both mini-bosses',()=>{
 for(const [id,rider] of Object.entries(RIDERS)){
  const rows=simulate(rider);
  assert.equal(rows.length,CHAPTER_COUNT,id);
  for(const row of rows){
   assert.notEqual(row.bossTries,'FAILED',id+' chapter '+row.chapter);
   assert(parseInt(row.winRate)>=80,id+' chapter '+row.chapter+' win rate '+row.winRate);
   if(row.chapter===3||row.chapter===4)assert.match(row.miniBoss,/W /,id+' beats the chapter '+row.chapter+' mini-boss');
  }
 }
});
test('casual riders are never weaker than strong riders when they reach a chapter',()=>{
 const casual=simulate(RIDERS.casual),strong=simulate(RIDERS.strong);
 for(let i=0;i<CHAPTER_COUNT;i++)assert(parseInt(casual[i].level)>=parseInt(strong[i].level),'chapter '+(i+1));
});
