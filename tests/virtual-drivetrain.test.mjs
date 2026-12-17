import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';
import vm from 'node:vm';
const text=await readFile(new URL('../src/virtual-drivetrain.ts',import.meta.url),'utf8');
const transpile=s=>ts.transpile(s,{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext});
const {ZWIFT_GEAR_RATIOS,virtualGearTarget,advanceRoadSpeed,roadForce,virtualGearSimParams,simParamsCommand,learnPhysicalRatio,AIR_DRAG_COEFF}=await import('data:text/javascript;base64,'+Buffer.from(transpile(text)).toString('base64'));
const road={massKg:227*.45359237,gradePercent:4,crr:.004};
const main=await readFile(new URL('../src/main.ts',import.meta.url),'utf8');
const writer=main.slice(main.indexOf('async function setVirtualGearResistance('),main.indexOf('// True constant-wattage ERG'));
function writerHarness(mode='sim'){
 let clock=1000;const sent=[];
 const c={performance:{now:()=>clock},drivetrainMode:'virtual',connected:true,controlGranted:true,running:true,realTelemetry:true,trainerMode:mode,virtualPowerBusy:false,virtualPowerLastTime:-Infinity,cadenceReceivedAt:1000,cadence:90,gear:1,questParked:()=>false,questParkedGrade:()=>0,lastTarget:-1,distance:0,at:()=>({grade:4}),num:id=>id==='difficulty'?100:.004,weightKg:id=>(id==='weight'?205:22)*.45359237,virtualGearTarget,virtualGearSimParams,simParamsCommand,physicalRatio:2.4,lastVirtualSimKey:'',command:async bytes=>{sent.push(bytes);return true;}};
 vm.createContext(c);vm.runInContext(transpile(writer),c);return {c,sent,clock:n=>clock=n};
}
test('exact Zwift ratios; gear 1 at 4% is roughly 100–115W at 80–90rpm for 205lb rider + 22lb bike',()=>{
 assert.deepEqual(ZWIFT_GEAR_RATIOS,[.75,.87,.99,1.11,1.23,1.38,1.53,1.68,1.86,2.04,2.22,2.40,2.61,2.82,3.03,3.24,3.49,3.74,3.99,4.24,4.54,4.84,5.14,5.49]);
 for(const rpm of [80,90]){const result=virtualGearTarget(1,rpm,road);assert(result.watts>95&&result.watts<115);assert.equal(result.speedMps,rpm/60*.75*2.105);}
});
test('every gear gets harder at fixed cadence; torque eases when cadence falls instead of ERG lock',()=>{
 for(const slope of [0,4,10,16])for(const rpm of [40,60,90,110]){
  const r={...road,gradePercent:slope};let previous=-1;
  for(let gear=1;gear<=24;gear++){const p=virtualGearTarget(gear,rpm,r).watts;assert(p>=previous);previous=p;}
 }
 for(const rpm of [0,10,20,40,60,80])assert(virtualGearTarget(1,rpm,road).watts<virtualGearTarget(1,90,road).watts);
 assert.equal(virtualGearTarget(1,0,road).watts,0);
});
test('grade, mass and cadence affect pedal load; difficulty zero still has rolling/aero load',()=>{
 assert(virtualGearTarget(1,90,{...road,massKg:120}).watts>virtualGearTarget(1,90,road).watts);
 assert(virtualGearTarget(1,90,{...road,gradePercent:10}).watts>virtualGearTarget(1,90,road).watts);
 assert(virtualGearTarget(12,90,{...road,gradePercent:0}).watts>0);
 assert.equal(virtualGearTarget(1,90,{...road,gradePercent:-10}).watts,0);
});
test('virtual SIM sends simulation settings, experimental ERG sends the physical target; fixed ERG is untouched',async()=>{
 {const {c,sent}=writerHarness('sim');await c.setVirtualGearResistance();assert.equal(sent.length,1);assert.equal(sent[0][0],0x11,'SIM never streams a target power');}
 {const {c,sent}=writerHarness('erg');await c.setVirtualGearResistance();assert.equal(sent.length,1);assert.equal(sent[0][0],5);assert.equal(sent[0][1]+256*sent[0][2],Math.round(virtualGearTarget(1,90,road).watts));}
 const {c,sent}=writerHarness('target');await c.setVirtualGearResistance();assert.equal(sent.length,0);
});
test('ERG virtual, parked at the route end: flat road, and downshifts and cadence reductions still lower resistance',async()=>{
 const {c,sent,clock}=writerHarness('erg');c.questParked=()=>true;c.gear=12;await c.setVirtualGearResistance();const initial=c.lastTarget;
 c.at=()=>({grade:16});clock(1300);await c.setVirtualGearResistance();assert.equal(c.lastTarget,initial,'the route grade no longer applies');
 assert.equal(initial,Math.round(virtualGearTarget(12,90,{...road,gradePercent:0}).watts));
 c.gear=1;clock(1600);await c.setVirtualGearResistance();assert(c.lastTarget<initial/2);
 const low=c.lastTarget;c.cadence=30;clock(1900);await c.setVirtualGearResistance();assert(c.lastTarget<low/2);assert(sent.length>=3);
});
test('ERG virtual: stopped or stale cadence unloads the trainer and concurrent updates do not queue stale gear targets',async()=>{
 const {c,sent,clock}=writerHarness('erg');await c.setVirtualGearResistance();clock(4100);await c.setVirtualGearResistance();assert.equal(c.lastTarget,0);
 c.cadenceReceivedAt=4100;c.cadence=90;let release;c.command=()=>new Promise(r=>release=r);clock(4400);const pending=c.setVirtualGearResistance();
 c.gear=24;await c.setVirtualGearResistance(true);assert.equal(sent.length,2);release(true);await pending;
 c.command=async bytes=>{sent.push(bytes);return true;};clock(4700);await c.setVirtualGearResistance();assert(c.lastTarget>1000);
});
test('avatar launches at low power on 4% and converges to the gear/cadence equilibrium without free speed',()=>{
 for(const power of [20,40,60,100]){let v=0;for(let i=0;i<1200;i++)v=advanceRoadSpeed(v,power,.05,road);assert(v>0);assert(Math.abs(roadForce(v,road)*v/.975-power)<.1);}
 const expected=virtualGearTarget(1,90,road);let v=0;for(let i=0;i<1200;i++)v=advanceRoadSpeed(v,expected.watts,.05,road);assert(Math.abs(v-expected.speedMps)<.01);
 assert.equal(advanceRoadSpeed(0,0,.05,road),0);assert(advanceRoadSpeed(0,0,.05,{...road,gradePercent:-4})>0);
});
test('live virtual SIM dispatches power control and never sends the old gradient-offset command',async()=>{
 const fn=main.slice(main.indexOf('async function updateSimResistance('),main.indexOf('// Standard FTMS fallback'));
 const calls=[],c={drivetrainMode:'virtual',trainerMode:'sim',setVirtualGearResistance:async immediate=>calls.push(immediate),setGrade:()=>assert.fail('virtual SIM must not write grade')};
 vm.createContext(c);vm.runInContext(transpile(fn),c);await c.updateSimResistance(1000,true);assert.deepEqual(calls,[true]);
});

test('virtual SIM: cadence swings never send a command; a shift sends at once and makes it harder',async()=>{
 const {c,sent,clock}=writerHarness('sim');c.gear=12;await c.setVirtualGearResistance();assert.equal(sent.length,1);
 for(const [t,rpm] of [[1250,76],[1500,72],[1750,110],[2000,60],[2250,95]]){c.cadence=rpm;clock(t);await c.setVirtualGearResistance();}
 assert.equal(sent.length,1,'cadence is not part of the command, so nothing is resent');
 c.gear=13;clock(2300);await c.setVirtualGearResistance(true);assert.equal(sent.length,2);
 const crr=b=>b[5],cw=b=>b[6];assert(crr(sent[1])>crr(sent[0])&&cw(sent[1])>cw(sent[0]));
 clock(2400);await c.setVirtualGearResistance();assert.equal(sent.length,2,'no repeat of the same settings');
});
test('virtual SIM settings: route grade scales with the gear, parked is flat, encoding is FTMS 0x11',()=>{
 const p12=virtualGearSimParams(12,2.4,{gradePercent:4,crr:.004});
 assert.equal(p12.gradeHundredths,400);assert.equal(p12.crrE4,40);assert.equal(p12.cwE2,Math.round(AIR_DRAG_COEFF*100));assert.equal(p12.windMmps,0);
 const p24=virtualGearSimParams(24,2.4,{gradePercent:4,crr:.004});assert(p24.gradeHundredths>p12.gradeHundredths);assert.equal(p24.cwE2,254);assert(p24.windMmps>0,'past the drag limit a headwind makes up the rest');
 assert.equal(virtualGearSimParams(12,2.4,{gradePercent:0,crr:.004}).gradeHundredths,0);
 const neg=virtualGearSimParams(12,2.4,{gradePercent:-3,crr:.004});assert.deepEqual(simParamsCommand(neg).slice(0,5),[0x11,0,0,(-300)&255,((-300)&0xffff)>>8]);
});
test('virtual SIM feel: what the trainer would apply stays close to the gear model at 60–120 rpm',()=>{
 const flat={massKg:84,gradePercent:0,crr:.004};
 for(const rp of [1.9,2.4,3.0])for(let gear=3;gear<=24;gear++){const p=virtualGearSimParams(gear,rp,flat);
  for(const rpm of [60,90,120]){const v=rpm/60*rp*2.105,wind=p.windMmps/1000,crr=p.crrE4/1e4,cw=p.cwE2/100;
   const trainer=(84*9.80665*crr+cw*(v+wind)*(v+wind))*v/.975,want=virtualGearTarget(gear,rpm,flat).watts;
   if(want>=1999)continue;/* the target model caps at 2000 W */
   assert(Math.abs(trainer/want-1)<(rp<2?.25:.2),`gear ${gear} at ${rpm} rpm in a ${rp} cog: ${Math.round(trainer)} vs ${Math.round(want)} W`);}}
});
test('the physical cog is learned from trainer speed per crank turn and ignores nonsense samples',()=>{
 let r=2.4;for(let i=0;i<60;i++)r=learnPhysicalRatio(r,90/60*2.0*2.105,90);assert(Math.abs(r-2)<.01);
 assert.equal(learnPhysicalRatio(2.2,0,90),2.2);assert.equal(learnPhysicalRatio(2.2,10,40),2.2);assert.equal(learnPhysicalRatio(2.2,90,90),2.2);
});
