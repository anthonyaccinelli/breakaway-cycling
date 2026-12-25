// The YOU FELL screen after a lost fight (owner, Dec 24): centered card, no rider, pedal to get up.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const game = await readFile(new URL('../cycle-quest/game.js', import.meta.url), 'utf8');
const css = await readFile(new URL('../cycle-quest/ride-hud.css', import.meta.url), 'utf8');
const cut = (from, to) => game.slice(game.indexOf(from), game.indexOf(to, game.indexOf(from)));
const fellStats = new Function(cut('function fellStats(b, seconds)', 'const fellShare') + 'return fellStats;')();

test('the card names what beat you and how much HP it had left', () => {
  const one = fellStats({ name: 'Octopus', level: 3, hp: 34, max: 100 }, 71.6);
  assert.deepEqual([one.title, one.foe, one.left, one.seconds], ['YOU FELL', 'OCTOPUS LV 3', 34, 72]);
  const pack = fellStats({ enemies: [{ name: 'Crab', hp: 0, max: 50, level: 1 }, { name: 'Raven', hp: 25, max: 50, level: 2 }] }, 9);
  assert.deepEqual([pack.foe, pack.left], ['RAVEN LV 2', 25]);
  assert.equal(fellStats({ enemies: [{ hp: 5, max: 9 }, { hp: 5, max: 9 }] }, 1).foe, '2 ENEMIES');
  assert.equal(fellStats({ name: 'Boss', hp: 0.2, max: 900 }, 1).left, 1, 'never says 0% left for an enemy that won');
});

test('no rider on it, centered in the scene, and pedaling closes it', () => {
  assert.doesNotMatch(cut('function hudFellField(f)', 'function riseButton'), /cyclist|cq-fld-rider/);
  assert.match(css, /\.cq-fell \{[^}]*inset: 0;[^}]*place-items: center;/);
  assert.match(game, /if \(running && \(power >= 10 \|\| live\.cadence > 0\)\) fell\.risen \+= tickSeconds;/);
  assert.match(game, /if \(b\.dataset\.rise\) return getUp\(\);/);
});

test('nothing else starts while you are down, and the screen is never saved', () => {
  assert.match(game, /const holding = !!s\.battle \|\| s\.reward \|\| !!fell/);
  assert.match(game, /if \(!s\.battle && !s\.reward && !fell && !levelUp && running\)/);
  assert.doesNotMatch(game, /s\.fell\b/);
});
