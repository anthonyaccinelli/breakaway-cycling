import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
async function routeView(){
 const result=await build({entryPoints:[new URL('../src/spindlkin-route-view.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'));
}
const MILE=1609.344;
/** 20 km route sampled every 50 m: flat, a 1.2 km 6% climb at 8 km, flat. */
function climbRoute(){
 const step=50,n=20000/step+1,samples=[];let e=100;
 for(let i=0;i<n;i++){const m=i*step;if(m>8000&&m<=9200)e+=step*.06;samples.push(e);}
 return {samples,totalMeters:20000};
}
test('finds a 6% climb with its start, end and average grade',async()=>{
 const v=await routeView();
 const climbs=v.findClimbs(climbRoute());
 assert.equal(climbs.length,1);
 const [c]=climbs;
 assert.ok(Math.abs(c.startMeters-8000)<=150,'start '+c.startMeters);
 assert.ok(Math.abs(c.endMeters-9200)<=150,'end '+c.endMeters);
 assert.ok(c.averageGrade>=5&&c.averageGrade<=7,'grade '+c.averageGrade);
});
test('short or gentle rises are not climbs',async()=>{
 const v=await routeView();
 const step=50,samples=[];let e=0;
 for(let i=0;i<=400;i++){const m=i*step;if(m>2000&&m<=2200)e+=step*.08;if(m>6000&&m<=9000)e+=step*.02;samples.push(e);}
 assert.deepEqual(v.findClimbs({samples,totalMeters:20000}),[]);
});
test('5-mile window: 0.5 mi behind to 4.5 mi ahead, clamped at the route end',async()=>{
 const v=await routeView();
 const w=v.profileWindow(40000,2*MILE,null,true);
 assert.equal(w.zoomed,false);
 assert.ok(Math.abs(w.start-1.5*MILE)<1e-6&&Math.abs(w.end-6.5*MILE)<1e-6);
 const end=v.profileWindow(40000,39900,null,true);
 assert.ok(Math.abs(end.end-40000)<1e-6&&Math.abs(end.end-end.start-5*MILE)<1e-6);
});
test('auto climb zoom tightens to the climb ahead and keeps the rider in view',async()=>{
 const v=await routeView();
 const route=climbRoute(),climbs=v.findClimbs(route);
 const far=v.climbInFocus(climbs,2000);
 assert.equal(far.climb,null,'climb more than 1.5 mi ahead is not in focus');
 const near=v.climbInFocus(climbs,7000);
 assert.ok(near.climb&&!near.onClimb);
 const w=v.profileWindow(route.totalMeters,7000,near.climb,true);
 assert.equal(w.zoomed,true);
 assert.ok(w.start<=7000&&w.end>=near.climb.endMeters,'rider and climb both in the window');
 assert.ok(w.end-w.start<5*MILE&&w.end-w.start>=MILE);
 const on=v.climbInFocus(climbs,8600);
 assert.equal(on.onClimb,true);
 const off=v.profileWindow(route.totalMeters,7000,near.climb,false);
 assert.equal(off.zoomed,false,'switching auto zoom off restores the 5-mile window');
});
test('ascent counts only climbing up to the rider',async()=>{
 const v=await routeView();
 const route=climbRoute();
 assert.equal(Math.round(v.ascentTo(route,7000)),0);
 assert.equal(Math.round(v.ascentTo(route,8600)),36);
 assert.equal(Math.round(v.ascentTo(route,20000)),72);
});

test('climb categories follow length x grade, and the map zooms only for categorized climbs',async()=>{
 const rv=await routeView();
 const c=(len,g,start=1000)=>({startMeters:start,endMeters:start+len,lengthMeters:len,averageGrade:g});
 assert.equal(rv.climbCategory(c(300,3)),null);          // 900: uncategorized
 assert.equal(rv.climbCategory(c(1600,6)),'4');          // 9,600
 assert.equal(rv.climbCategory(c(3000,6)),'3');          // 18,000
 assert.equal(rv.climbCategory(c(5000,7)),'2');          // 35,000
 assert.equal(rv.climbCategory(c(9000,7.5)),'1');        // 67,500
 assert.equal(rv.climbCategory(c(12000,7)),'HC');        // 84,000
 assert.equal(rv.climbCategoryLabel('HC'),'HC CLIMB');
 assert.equal(rv.climbCategoryLabel('3'),'CAT 3 CLIMB');
 const climbs=[c(400,4,2000),c(1600,6,6000)];
 assert.equal(rv.categorizedClimbInFocus(climbs,1500),null);            // small climb ahead: no zoom
 assert.deepEqual(rv.categorizedClimbInFocus(climbs,5000)?.category,'4'); // Cat 4 within 1.5 mi
 assert.equal(rv.categorizedClimbInFocus(climbs,6800)?.onClimb,true);
 assert.equal(rv.categorizedClimbInFocus(climbs,9000),null);
 const w=rv.climbMapWindow(climbs[1],5000,20000);
 assert.ok(w.start<=5000-100&&w.end>=7600,'window covers rider and climb: '+JSON.stringify(w));
});
