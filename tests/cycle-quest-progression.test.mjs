import test from 'node:test';
import assert from 'node:assert/strict';
import {loadQuestModule} from './quest-loader.mjs';
const {levelCost,xpForLevel,levelFromXP,staminaEfficiency,staminaBonusPercent,RIDING_XP_PER_SECOND}=await loadQuestModule('progression.js');

test('levelFromXP is the inverse of xpForLevel at every boundary',()=>{
 for(let level=1;level<1000;level++){
  const start=xpForLevel(level);
  assert.equal(levelFromXP(start),level);
  if(start>0)assert.equal(levelFromXP(start-1),level-1);
  assert.equal(xpForLevel(level+1)-start,levelCost(level));
 }
});
test('each level adds 2% stamina efficiency, and riding pays 1.5 XP a second',()=>{
 assert.equal(staminaEfficiency(1),1);
 assert(Math.abs(staminaEfficiency(11)-1.2)<1e-9);
 assert.equal(staminaBonusPercent(11),20);
 assert.equal(RIDING_XP_PER_SECOND,1.5);
});
test('bad XP values fall back to level 1',()=>{
 for(const xp of [undefined,null,NaN,-5,'x'])assert.equal(levelFromXP(xp),1);
});
