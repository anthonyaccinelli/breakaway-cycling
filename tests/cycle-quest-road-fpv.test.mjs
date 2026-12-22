import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = f => readFileSync(new URL('../cycle-quest/' + f, import.meta.url), 'utf8');

test('Pedalborn serves the first-person road and the rider art', () => {
  const assets = read('assets.js');
  assert.match(assets, /'road-fpv',/);
  assert.match(assets, /'rider-fpv-art',/);
  const fpv = read('road-fpv.js');
  assert.match(fpv, /export class FirstPersonRoad/);
  assert.match(fpv, /from '\/api\/cycle-quest\?asset=road-view\.js'/, 'same road-view module instance as the game');
  assert.doesNotMatch(fpv, /fetch\(/, 'uses ROAD_MANIFEST, not a manifest.json fetch');
  assert.match(read('rider-fpv-art.js'), /export const RIDER_ART = \{\s*bars:/);
});

test('the ride HUD switches between side view and first person; the choice stays on the device', () => {
  assert.match(read('ride-hud.js'), /data-hud-view/);
  assert.match(read('ride-hud.js'), /class="cq-hud-roadfpv" width="480" height="180" hidden/);
  const game = read('game.js');
  assert.match(game, /ROAD_VIEW_KEY = 'pedalborn-road-view-v1'/);
  assert.match(game, /get\('roadView'\)/);
  // first person draws instead of the side view, never on top of it
  assert.match(game, /if \(roadView === 'first' && roadFpv\) \{[\s\S]*?return;\s*\}\s*road\.render\(/);
  // presentation only: the view is not part of the save
  assert.doesNotMatch(read('save-state.js'), /roadView/);
});
