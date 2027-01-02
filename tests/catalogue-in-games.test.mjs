import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const main=read('src/main.ts'),game=read('cycle-quest/game.js'),ui=read('cycle-quest/shared-ui.js'),html=read('cycle-quest/index.html');

test('Pedalborn has a CATALOGUE pill that asks the app to open the route catalogue', ()=>{
 assert.match(ui,/data-cq-action="catalogue"/);
 assert.match(ui,/case 'catalogue':\n\s+oldAction\('route-catalogue'\);/);
 assert.match(html,/<button id="route-catalogue" type="button">/);
 assert.match(game,/\$\('#route-catalogue'\)\.onclick = \(\) => \{\n\s+if \(canPlan\(\)\) parentSend\(\{ type: 'open-catalogue' \}\);/);
 assert.match(main,/else if\(data\.type==='open-catalogue'\)\{routeCatalogue\.open\(\);\}/);
});

test('a route picked while in Pedalborn goes to the game, comes back marked as a catalogue route, and keeps its save point', ()=>{
 assert.match(main,/if\(rideExperience==='cyclequest'\)\{questSend\(\{type:'catalogue-route',gpx,name,id,kind,startMeters\}\);return;\}/);
 assert.match(game,/if \(m\.type === 'catalogue-route'\) \{\n\s+useCatalogueRoute\(m\);/);
 assert.match(game,/route\.catalogueId = String\(m\.id \|\| ''\);/);
 assert.match(main,/catalogueRoute=catalogueId\?\{id:catalogueId,kind:r\.catalogueKind==='climb'\?'climb':'rolling',points,resumed:false\}:null;/);
 assert.match(main,/if\(catalogueRoute&&catalogueStart>0&&catalogueStart<points\.at\(-1\)!\.distance\)\{distance=catalogueStart;catalogueRoute\.resumed=true;resetRideMetrics\(\);\}/);
});

test('the Climb complete screen sits above Spindlkin’s lifted ride summary', ()=>{
 const css=read('games/spindlkin/src/pedalkin-ride.css'),screen=read('src/route-complete.ts');
 const summary=Math.max(...[...css.matchAll(/z-index:(\d+)!important/g)].map(m=>Number(m[1])));
 const finish=Number(/\.rcx\{[^}]*z-index:(\d+)/.exec(screen)[1]);
 assert(finish>summary,`finish ${finish} should be above ${summary}`);
});

test('Spindlkin: UPLOAD GPX asks for a file or the catalogue, without changing the Illustrator art', ()=>{
 const standalone=read('games/spindlkin/src/standalone.ts'),combined=read('games/spindlkin/src/pedalkin-combined.ts'),handheld=read('games/spindlkin/src/pedalkin-handheld-route.ts');
 assert.match(combined,/gpx:'routeSource'\}/);
 assert.match(handheld,/gpx:\(get\('routeSource'\)\|\|get\('gpx'\)\)/);
 assert.match(standalone,/get\('routeSource'\)\.onclick=\(\)=>void spindlkinCatalogue\.chooseSource\(\(\)=>get\('gpx'\)\.click\(\)\);/);
 const shared=read('scripts/copy-shared.mjs');
 for(const f of ['route-catalogue.ts','route-progress.ts','route-badges.ts','route-complete.ts'])assert.match(shared,new RegExp("'"+f.replace('.','\\.')+"': \\[SK\\]"));
});

test('Spindlkin: a ride continued from a save point counts only its own miles, and keeps its place through a recovery', ()=>{
 const s=read('games/spindlkin/src/standalone.ts');
 assert.match(s,/'<DistanceMeters>'\+Math\.max\(0,p\.distance-rideOrigin\)\.toFixed\(2\)/);
 assert.match(s,/distanceMeters:Math\.max\(0,distance-rideOrigin\)/);
 assert.match(s,/climbingFeet:Math\.max\(0,routeClimbFeetUntil\(distance\)-routeClimbFeetUntil\(rideOrigin\)\)/);
 assert.equal((s.match(/endless:isEndless,catalogue:catalogueRide,recipe,points:/g)||[]).length,2);
 assert.match(s,/catalogueRide=pendingRecovery\.catalogue\|\|null;rideOrigin=catalogueRide\?\.origin\|\|0;/);
 assert.match(s,/profile=next;isEndless=endless;lastViewportTenth=-1;distance=0;catalogueRide=null;rideOrigin=0;/);
});

test('Spindlkin: after a catalogue ride is archived, the end of the route earns the badge; stopping short asks to save', async ()=>{
 const s=read('games/spindlkin/src/standalone.ts'),c=read('games/spindlkin/src/spindlkin-catalogue.ts');
 assert.match(s,/void endCatalogueRide\(catalogueEnd\.ride,/);
 assert(s.indexOf('await detail.historyWrite;')<s.indexOf('void endCatalogueRide('),'only after the ride is safely archived');
 assert.match(c,/if\(o\.at>=o\.total-50\)\{\n  const finish=finishRoute\(/);
 assert.match(c,/'SAVE PROGRESS',primary:true\},\{label:'DON’T SAVE'\}/);
 assert.match(read('src/route-complete.ts'),/Math\.round\(stats\.best20\)\+' watts'/);
});
