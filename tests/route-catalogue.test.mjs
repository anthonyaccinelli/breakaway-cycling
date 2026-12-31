import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildSync} from 'esbuild';
const bundle=entry=>import('data:text/javascript;base64,'+Buffer.from(buildSync({entryPoints:[entry],bundle:true,format:'esm',write:false,platform:'node',logLevel:'silent'}).outputFiles[0].text).toString('base64'));
const C=await bundle('src/route-catalogue.ts');
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const r=(name,from,region,country,continent)=>({id:name,name,from,region,country,continent,km:1,gain:1,top:1,grade:1,profile:[],checked:true});
const list=[r('Alpe d\'Huez','Le Bourg-d\'Oisans','Isère','France','Europe'),r('Haleakalā','Pā‘ia','Hawaii','United States','North America'),r('Mount Diablo','Danville','California','United States','North America')];

test('search matches names, places and countries, ignores accents, and needs every word', ()=>{
 const names=(q,c='')=>list.filter(x=>C.matchesRoute(x,q,c)).map(x=>x.name);
 assert.deepEqual(names('france'),['Alpe d\'Huez']);
 assert.deepEqual(names('haleakala'),['Haleakalā']);
 assert.deepEqual(names('isere'),['Alpe d\'Huez']);
 assert.deepEqual(names('united california'),['Mount Diablo']);
 assert.deepEqual(names('',`North America`),['Haleakalā','Mount Diablo']);
 assert.deepEqual(names('france','North America'),[]);
 const rolling={...list[0],id:'r',name:'Loire à Vélo',kind:'rolling'};
 assert.ok(C.matchesRoute(rolling,'loire','','rolling'));
 assert.ok(!C.matchesRoute(rolling,'loire','','climb'));
 assert.ok(C.matchesRoute(list[0],'','','climb'));
});

test('every route in the list has a start, a top, published figures and a known continent', ()=>{
 const {climbs}=JSON.parse(read('data/catalogue-climbs.json'));
 const continents=['Europe','North America','South America','Asia','Africa','Oceania'],ids=new Set();
 for(const c of climbs){
  assert.match(c.id,/^[a-z0-9-]+$/,c.id);assert.ok(!ids.has(c.id),'duplicate '+c.id);ids.add(c.id);
  assert.ok(continents.includes(c.continent),c.id);
  assert.ok(c.points.length>=2&&c.points.every(([lat,lon])=>Math.abs(lat)<=90&&Math.abs(lon)<=180),c.id);
  assert.ok(c.km>0,c.id);
  assert.ok(c.kind==='rolling'?c.gain===null||c.gain>0:c.gain>0,c.id);
  assert.ok(['climb','rolling'].includes(c.kind),c.id);
 }
 assert.ok(climbs.length>=80);
 const index=JSON.parse(read('public/catalogue/index.json')).routes;
 for(const c of climbs)assert.ok(index.some(r=>r.id===c.id&&r.kind===c.kind),'not traced: '+c.id);
});

test('the Classic route screen opens the catalogue, and picks load like an upload', ()=>{
 assert.match(read('src/classic-route-reference.ts'),/class="cr-catalogue"/);
 const main=read('src/main.ts');
 assert.match(main,/mountRouteCatalogue\(\(gpx,name,id,startMeters,kind\)=>\{try\{\n(?: \/\/[^\n]*\n if\(rideExperience==='cyclequest'\)\{[^\n]*\n)? loadRouteText\(gpx,name\)/);
 assert.match(main,/loadRouteText\(await file\.text\(\),file\.name\)/);
 assert.match(read('src/route-catalogue.ts'),/OpenStreetMap contributors/);
});
