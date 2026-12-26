import test from 'node:test';import assert from 'node:assert/strict';import {createLevelUpQueue,levelUpMarkup,levelSheet,levelSheetTall,levelSheetWide} from '../cycle-quest/level-up.js';
const stats={hp:L=>100+10*(L-1),stamina:L=>2*(L-1)};
test('celebration lasts ten wall-clock seconds',()=>{const q=createLevelUpQueue();q.enqueue(12,13);assert.equal(q.update(100).until,10100);assert(q.update(10099));assert.equal(q.update(10100),null);});
test('levels wait for battle and rewards and queue in order',()=>{const q=createLevelUpQueue();q.enqueue(3,4);assert.equal(q.update(0,true),null);q.enqueue(4,5);assert.deepEqual(q.update(12000,false),{before:3,after:5,until:22000});q.enqueue(5,6);assert.deepEqual(q.update(22000,false),{before:5,after:6,until:32000});});
test('celebration displays gains and confirms full healing',()=>{const markup=levelUpMarkup({before:12,after:13,until:10000},stats,0);assert(markup.includes('+10'));assert(markup.includes('+2%'));assert(markup.includes('+22%'));assert(markup.includes('+24%'));assert(markup.includes('HP FULLY RESTORED'));assert(markup.includes('RETURNING IN 10s'));});

// Owner, Dec 25: both overlays show a level-up as an RPG stat sheet (design B).
test('the overlay stat sheet shows each stat old to new, the new tech and a countdown',()=>{
 const techs=()=>[{name:'SPIN SLASH',how:'Spin above 100 rpm for 10 s'}];
 const sheet=levelSheet({before:5,after:6,until:10000},{...stats,techs},10000,2500);
 assert.deepEqual(sheet.rows.map(r=>[r.label,r.from,r.to]),[['LEVEL','5','6'],['MAX HP','140','150'],['STAMINA','+8%','+10%']]);
 assert.equal(sheet.seconds,8);assert.equal(sheet.pct,75);
 for(const html of [levelSheetTall(sheet),levelSheetWide(sheet)]){assert.match(html,/LEVEL UP!/);assert.match(html,/SPIN SLASH/);assert.match(html,/<b>150<\/b>/);}
 const plain=levelSheet({before:4,after:5,until:10000},stats,10000,0);
 assert.equal(plain.tech,null);assert.doesNotMatch(levelSheetTall(plain),/NEW TECH/);assert.match(levelSheetWide(plain),/no-tech/);
});
