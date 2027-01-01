import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { transform } from 'esbuild';
import { QUEST_ASSETS } from '../cycle-quest/assets.js';
const out = 'public/cq-autoplay';
await mkdir(out, { recursive: true });
const scenes = await readFile('scripts/quest-demo-scenes.js', 'utf8');
function replaceOnce(source, before, after) {
  if (source.split(before).length !== 2) throw Error('Autoplay source hook changed: ' + before);
  return source.replace(before, after);
}
for (const name of Object.keys(QUEST_ASSETS)) {
  if (QUEST_ASSETS[name].startsWith('image/')) {
    await mkdir(out + '/' + name.split('/').slice(0, -1).join('/'), { recursive: true });
    await writeFile(out + '/' + name, await readFile('cycle-quest/' + name));
    continue;
  }
  let source = (await readFile('cycle-quest/' + name, 'utf8')).replace(
    /\/api\/cycle-quest\?asset=([A-Za-z0-9.-]+)/g,
    './$1'
  );
  if (name === 'index.html')
    // Everything the demo saves (levels, coins, chests) stays in this page's memory: it can't
    // touch the rider's own character.
    source = source
      .replace('Pedalborn | Spokebound', 'Pedalborn — Autoplay Preview')
      .replace('<head>', '<head><script src="./demo-storage.js"></script>');
  if (name === 'game.js') {
    for (const [before, after] of [
      ["key = 'cycle-quest-character-v1'", "key = 'cycle-quest-autoplay-preview-v1'"],
      ['  xp: 0,\n  hp: 100,', '  xp: 570,\n  hp: 100,'],
      ['nextEncounter: 260', 'nextEncounter: 8'],
      [
        '  if (!invalidStoredSave && !s.rider) riderProfile.open();',
        '  // Autoplay demo: the simulated rider skips the profile prompt.'
      ],
      // The demo never touches the real save slots, and skips the title screen.
      ['  migrateToSlots(localStorage);', '  // Autoplay demo: no save slots.'],
      ['      mirrorActive(localStorage);', '      // Autoplay demo: no save slots.'],
      ['  skip: false,', '  skip: true,'],
      [
        'dt = lastLiveTime ? Math.min(3, (now - lastLiveTime) / 1000) : 0',
        'dt = Number.isFinite(m.demoSeconds) ? Math.min(30, m.demoSeconds) : lastLiveTime ? Math.min(3, (now - lastLiveTime) / 1000) : 0'
      ],
      ['s.nextEncounter = encounterDelay();', 's.nextEncounter = 35 + Math.random() * 20;'],
      ["window.addEventListener('message', e =>", scenes + "\nwindow.addEventListener('message', e =>"],
      // The test ride (public/test-ride/) says exactly where the rider is, many times a second,
      // and asks for a fight when it wants one.
      [
        'else roadShown += speed * dt + (actual - roadShown) * Math.min(1, dt * 0.8);',
        'else roadShown = demoQuiet ? actual : roadShown + speed * dt + (actual - roadShown) * Math.min(1, dt * 0.8);'
      ],
      ['if (m.running && next !== undefined && !s.pendingSummit)', 'if (!demoQuiet && m.running && next !== undefined && !s.pendingSummit)'],
      ['          summitChoices.get(id) &&\n', '          !demoQuiet &&\n          summitChoices.get(id) &&\n'],
      ['            s.nextEncounter <= 0 &&\n', '            !demoQuiet &&\n            s.nextEncounter <= 0 &&\n'],
      ["  if (tipView || introView || !tipsEnabled() || hud.element.hidden) return;", "  if (demoQuiet || tipView || introView || !tipsEnabled() || hud.element.hidden) return;"],
      [
        "if (m.type === 'telemetry')",
        "if (m.type === 'demo-action') {\n    handleDemoAction(m.action);\n    return;\n  }\n  if (m.type === 'telemetry')"
      ]
    ])
      source = replaceOnce(source, before, after);
  }
  await writeFile(out + '/' + (name === 'index.html' ? 'ride.html' : name), source);
}

await writeFile(
  out + '/demo-storage.js',
  `// Storage for a preview page: in memory only, gone when the page closes.
for (const name of ['localStorage', 'sessionStorage']) {
  const kept = new Map();
  Object.defineProperty(window, name, {
    configurable: true,
    value: {
      getItem: k => (kept.has(String(k)) ? kept.get(String(k)) : null),
      setItem: (k, v) => void kept.set(String(k), String(v)),
      removeItem: k => void kept.delete(String(k)),
      clear: () => kept.clear(),
      key: i => [...kept.keys()][i] ?? null,
      get length() { return kept.size; }
    }
  });
}
// The test ride is silent.
if (/[?&]quiet=1/.test(location.search)) localStorage.setItem('cycle-quest-music-enabled', 'false');
`
);

// The app's own endless road (main.ts), for the test ride: the same code, lifted out at build time.
const main = await readFile('src/main.ts', 'utf8');
const from = main.indexOf('const CHUNK='), to = main.indexOf('function prepareProcedural(');
if (from < 0 || to < from) throw Error('The endless road has moved in main.ts');
const engine = await transform(
  `import {worldPlan} from './ride-world.js';
type Point={distance:number;elevation:number;grade:number};type Terrain='flat'|'rolling'|'mountain'|'punchy';
export function endlessRoad(seed:number,terrain:Terrain,world:unknown){
let procedural=true,endless=true,proceduralSeed=seed,proceduralTerrain=terrain,proceduralIntensity=1,routeLimit=Infinity,gainScale=1,points:Point[]=[],generatedThrough=0,distance=0;
function accumulateRetiredTerrain(_:number){}
${main.slice(from, to)}
questWorld=readQuestWorld(world);
return {points:()=>points,through:()=>generatedThrough,reach:(meters:number)=>{while(generatedThrough<meters)appendTerrain(generatedThrough+CHUNK);return points;}};
}`,
  { loader: 'ts', format: 'esm', target: 'es2022' }
);
await writeFile(out + '/endless-road.js', '// Generated from src/main.ts by scripts/build-quest-demo.mjs.\n' + engine.code);
