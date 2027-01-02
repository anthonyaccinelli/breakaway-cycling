// Pine Forest's trees are the owner's tree pack (Jan 1 2027), and the only trees there.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const bytes = f => fs.readFileSync(new URL('../' + f, import.meta.url));
const TREES = ['green', 'dark'].flatMap(c => [1, 2, 3, 4, 5].map(n => `pine-${c}-${n}.png`));

test('both road engines use the ten trees, each at its own height, and no drawn forest trees', () => {
  const block = f => read(f).match(/ {2}pine: \{[^]*?\n {2}\}/)[0];
  const pine = new Function('return {' + block('cycle-quest/road-fpv.js') + '}')().pine;
  assert.deepEqual(pine.files, TREES.map(n => 'forest/fpv/' + n));
  assert.equal(pine.metres.length, TREES.length);
  assert.equal(block('games/spindlkin/src/spindlkin-road-fpv.ts'), block('cycle-quest/road-fpv.js'));
  for (const f of ['cycle-quest/road-fpv.js', 'games/spindlkin/src/spindlkin-road-fpv.ts'])
    assert.doesNotMatch(read(f), /oldTree|trunk: \(\) =>|\n {2}pine: \(\) =>/);
});
test('the tree files are served and are the same picture in both games', () => {
  const served = read('cycle-quest/assets.js');
  for (const n of TREES) {
    const f = `road/forest/fpv/${n}`;
    assert.ok(served.includes(`'${f}'`), f);
    assert.deepEqual(bytes('cycle-quest/' + f), bytes('games/spindlkin/public/pedalkin/biomes/side/forest/fpv/' + n));
  }
});

// Owner, Jan 1: his grass pack beside the forest road, mix B.
test('the forest ground is the grass pack, the same in both games', () => {
  const t = 'road/forest/fpv/turf.png';
  assert.ok(read('cycle-quest/assets.js').includes(`'${t}'`));
  assert.deepEqual(bytes('cycle-quest/' + t), bytes('games/spindlkin/public/pedalkin/biomes/side/forest/fpv/turf.png'));
  const turf = f => read(f).match(/const TURF = [^]*?\/\/ A pixel of the road's art/)[0];
  assert.equal(turf('games/spindlkin/src/spindlkin-road-fpv.ts'), turf('cycle-quest/road-fpv.js'));
  for (const g of ['grass-1', 'grass-2', 'grass-yellowish-1']) assert.ok(bytes(`art-originals/grass/${g}.png`).length);
});
