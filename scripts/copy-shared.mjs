// One original, used by every game. These files live in src/; the games load them from their own
// folders, so each build, test and dev run puts fresh copies there. The copies are not in git:
// edit the one in src/ and run any npm script (or `node scripts/copy-shared.mjs`).
import { copyFileSync, mkdirSync, readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const CQ = 'cycle-quest/', CD = 'games/chainring-dungeons/', SK = 'games/spindlkin/src/';
export const SHARED = {
  'ride-character.js': [CQ, CD, SK], // XP, level, coins, FTP, gear, outdoor rides
  'ride-loot-items.js': [CQ, CD, SK], // the 1,000 loot items
  'ride-loot.js': [CQ, CD, SK], // chests, worn loot and what it does in a fight
  'ride-world.js': [CQ, SK], // the world map: where generated rides go and how high the land is
  'pixel-change.js': [CQ, SK], // into a fight or an encounter: pixel spin, pixel fade
  'day-cycle.js': [CQ, SK], // day and night: the light over the road and battles
  'level-ring.js': [CQ, SK], // the level ring on ride screens
  'corner-hud.js': [CQ, SK], // the ride HUD: route, readouts, time, distance and ascent
  'corner-hud.d.ts': [SK],
  'route-code.js': [CQ, SK], // the route seed a ride ends with, to share
  'route-code.d.ts': [SK],
  'ride-device-bridge.js': [CD, SK], // the connect-once trainer, heart rate and shifters
  'zwift-controllers.js': [CD, SK], // Zwift Click, Click v2, Play and Ride buttons
  'ride-lights.js': [CQ, CD, SK], // what the room lights should show
  'ride-outbox.js': [CD, SK], // finished rides, on their way to the ride history
  'ride-pets.js': [CD], // Spindlkin buddies
  'route-catalogue.ts': [SK], // the famous routes catalogue (Classic and Pedalborn use it from src/)
  'route-progress.ts': [SK], // a rider's saved place and finishes on each catalogue route
  'route-badges.ts': [SK], // the route badges board
  'route-complete.ts': [SK] // the Climb complete / Route complete screen
};
const at = path => fileURLToPath(new URL('../' + path, import.meta.url));
for (const [file, places] of Object.entries(SHARED)) for (const place of places) copyFileSync(at('src/' + file), at(place + file));

// One world (owner, Dec 30): Pedalborn's road and scenery art is also Spindlkin's. Draw or upload
// a file once in cycle-quest/road/<set>/ and each build copies it to Spindlkin's
// public/pedalkin/biomes/side/<set>/. The dragon's lair (chapter 5) stays Pedalborn's alone.
// Only changed files are written. These copies are kept in git, as Spindlkin's art always was.
export const SHARED_ART_SETS = ['coast', 'common', 'desert', 'forest', 'mountain'];
const ART_FROM = 'cycle-quest/road/', ART_TO = 'games/spindlkin/public/pedalkin/biomes/side/';
function* pngs(dir) {
  for (const e of readdirSync(at(dir), { withFileTypes: true }))
    if (e.isDirectory()) yield* pngs(dir + e.name + '/');
    else if (e.name.endsWith('.png')) yield dir + e.name;
}
for (const set of SHARED_ART_SETS)
  for (const file of pngs(ART_FROM + set + '/')) {
    const to = ART_TO + file.slice(ART_FROM.length);
    if (existsSync(at(to)) && readFileSync(at(to)).equals(readFileSync(at(file)))) continue;
    mkdirSync(dirname(at(to)), { recursive: true });
    copyFileSync(at(file), at(to));
  }
