import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';

const src=readFileSync(new URL('../src/climb-finder.ts',import.meta.url),'utf8');
const js=ts.transpileModule(src,{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022}}).outputText;
const {findClimbs,climbStatus}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
const MI=1609.344;

/** Piecewise-linear profile from [length m, grade %] pieces, with optional noise. */
function profile(pieces,noise=0){
 const pts=[[0,500]];
 for(const [len,g] of pieces){const [d,e]=pts.at(-1);pts.push([d+len,e+len*g/100]);}
 const at=x=>{
  let i=pts.findIndex(p=>p[0]>=x);if(i<=0)return pts[Math.max(0,i)][1];
  const [d0,e0]=pts[i-1],[d1,e1]=pts[i];return e0+(e1-e0)*(x-d0)/(d1-d0)+noise*Math.sin(x*0.37);
 };
 return {at,end:pts.at(-1)[0]};
}

test('finds a short steep hill that never earns a category',()=>{
 const p=profile([[2000,0],[800,7],[2000,-1],[1000,0]]);
 const c=findClimbs(p.at,p.end);
 assert.equal(c.length,1);
 assert.ok(Math.abs(c[0].start-2000)<=100,'starts near the foot: '+c[0].start);
 assert.ok(Math.abs(c[0].end-2800)<=100,'ends near the top: '+c[0].end);
 assert.ok(c[0].grade>5.5&&c[0].grade<8,'grade '+c[0].grade);
});

test('ignores gentle rollers and tiny bumps',()=>{
 const p=profile([[1000,0],[600,2],[600,-2],[150,6],[150,-6],[1000,0]]);
 assert.deepEqual(findClimbs(p.at,p.end),[]);
});

test('a brief dip mid-climb does not split one hill into two',()=>{
 const p=profile([[1000,0],[1200,5],[150,-1],[1200,5],[1500,-3]]);
 const c=findClimbs(p.at,p.end);
 assert.equal(c.length,1);
 assert.ok(c[0].end-c[0].start>2300);
});

test('noisy elevation data still gives one climb per hill',()=>{
 const p=profile([[1500,0],[1600,4.5],[1500,-3],[1500,0],[1000,6],[2000,-2]],0.8);
 assert.equal(findClimbs(p.at,p.end).length,2);
});

test('tells the rider how far to the top, or how far to the next climb',()=>{
 const climbs=[{start:2*MI,end:3.3*MI,gain:100,grade:4.8}];
 const on=climbStatus(climbs,2*MI);
 assert.equal(on.onClimb,true);assert.equal(on.text,'1.3 mi to the top');assert.equal(on.short,'1.3 mi to top');
 assert.match(on.detail,/^4\.8% avg · 328 ft to go$/);
 assert.equal(climbStatus(climbs,3.25*MI).text,'Almost at the top');
 const before=climbStatus(climbs,0.6*MI);
 assert.equal(before.onClimb,false);assert.equal(before.text,'Next climb in 1.4 mi');assert.equal(before.detail,'1.3 mi at 4.8%');
 assert.equal(climbStatus(climbs,4*MI).text,'No more climbs');
 assert.equal(climbStatus(climbs,4*MI,true).text,'No climbs ahead yet');
 assert.equal(climbStatus([],1*MI).text,'No climbs ahead');
});
