// One original, used by every game. These files live in src/; the games load them from their own
// folders, so each build, test and dev run puts fresh copies there. The copies are not in git:
// edit the one in src/ and run any npm script (or `node scripts/copy-shared.mjs`).
import { copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const CQ = 'cycle-quest/', CD = 'games/chainring-dungeons/', SK = 'games/spindlkin/src/';
export const SHARED = {
  'ride-character.js': [CQ, CD, SK], // XP, level, coins, FTP, gear, outdoor rides
  'ride-loot-items.js': [CQ, CD, SK], // the 1,000 loot items
  'ride-loot.js': [CQ, CD, SK], // chests, worn loot and what it does in a fight
  'level-ring.js': [CQ, SK], // the level ring on ride screens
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
