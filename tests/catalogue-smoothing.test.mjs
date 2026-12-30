import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const L=await import('../scripts/catalogue-lib.mjs');
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
// A straight 5 km road at 8%, points every 25 m (about 0.000225° of latitude).
const road=(fn)=>Array.from({length:201},(_,i)=>({lat:45+i*0.000225,lon:6,ele:fn(i*25)}));

test('smoothing keeps a steady climb and its total height', ()=>{
 const pts=road(d=>500+d*.08),s=L.stats(L.smoothElevation(pts));
 assert.ok(Math.abs(s.top-s.start-400)<8,'height kept: '+(s.top-s.start));
 assert.ok(Math.abs(s.steepest-8)<1,'grade kept: '+s.steepest);
});

test('small steps in the height data stop showing up as false flats and spikes', ()=>{
 // 8% road whose data comes in 6 m steps: raw it reads 0% then 24% over and over.
 const pts=road(d=>500+Math.floor(d*.08/6)*6),raw=L.stats(pts),s=L.stats(L.smoothElevation(pts));
 assert.ok(raw.steepest>11,'raw is spiky: '+raw.steepest);
 assert.ok(s.steepest<10,'smoothed: '+s.steepest);
});

test('a bad point that rises and falls back is removed', ()=>{
 // Narrow bumps go in the median; wider ones are caught by the grade limit.
 const narrow=road(d=>500+d*.05+(Math.abs(d-2500)<40?55:0)); // a few bad points
 assert.ok(L.stats(L.smoothElevation(narrow)).steepest<10); // a 55 m spike would read over 50%
 const wide=road(d=>500+d*.05+(Math.abs(d-2500)<120?55:0));
 assert.ok(L.stats(L.limitGrade(L.smoothElevation(wide),16)).steepest<=16.5);
});

test('a cliff drop in the data is straightened, and a real steep pitch under the limit is kept', ()=>{
 const cliff=road(d=>500+d*.07+(d>2400&&d<2900?(d-2400)*.3*(d<2650?1:0)+(d>=2650?75-(d-2650)*.3:0):0));
 assert.ok(L.stats(cliff).steepest>25);
 assert.ok(L.stats(L.limitGrade(cliff,16)).steepest<=16.5);
 const steep=road(d=>500+d*.14);
 assert.equal(L.limitGrade(steep,16),steep,'14% road left alone');
});

test('every catalogue route is smoothed, and none is steeper than its road', ()=>{
 const {climbs}=JSON.parse(read('data/catalogue-climbs.json'));
 const index=JSON.parse(read('public/catalogue/index.json')).routes;
 for(const c of climbs){
  assert.match(read('public/catalogue/'+c.id+'.gpx'),/Elevation smoothed over 200 m/,c.id);
  const r=index.find(x=>x.id===c.id);
  assert.ok(r.steepest<=(c.maxGrade||16)+.5,c.id+' '+r.steepest);
 }
 const t=index.find(r=>r.id==='col-du-tourmalet');
 assert.ok(Math.abs(t.gain-1404)/1404<.05,'Tourmalet climbing '+t.gain);
});
