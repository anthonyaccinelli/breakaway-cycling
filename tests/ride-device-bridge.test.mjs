// Connect once (owner, Dec 24): the device bridge is one file, identical in every repo, and the
// home page shares its devices with the games it opens.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const bridge=fs.readFileSync(new URL('../src/ride-device-bridge.js',import.meta.url),'utf8');
const main=fs.readFileSync(new URL('../src/main.ts',import.meta.url),'utf8');
test('a game can never disconnect the home page devices or stop their notifications',()=>{
 assert.match(bridge,/disconnect\(\) \{ lease\.releaseDevice\(real\); \}/);
 assert.match(bridge,/async stopNotifications\(\) \{ return c; \}/);
 assert.doesNotMatch(bridge,/real\.gatt\.disconnect\(/);
});
test('the picker opens only when the home page has no matching device',()=>{
 assert.match(bridge,/const found = lease\.match\(options\);\n\s+if \(found\) return Promise\.resolve\(lease\.wrap\(found\)\);\n\s+if \(real && real\.requestDevice\) return real\.requestDevice\(options\);/);
});
test('home stops its own trainer commands while a game drives the trainer',()=>{
 assert.match(main,/if\(deviceHub\(\)\?\.trainerLeased\(\)\) return false;/);
 assert.match(main,/hub\.register\('trainer',device\)/);
 assert.match(main,/frame\.allow='bluetooth; fullscreen; autoplay; screen-wake-lock'/);
});
test('each visit starts on the devices screen, then Choose your game',()=>{
 assert.match(main,/if\(!deepLink&&\(!seen\|\|riderWeight\.get\(\)===null\|\|knownFtp\(\)===null\)\)openDeviceStart\(\);/);
 assert.match(main,/fromHome\?'Choose your game →'/);
});
test('the bridge loads in Node without a window',async()=>{
 await import('../src/ride-device-bridge.js');
});
