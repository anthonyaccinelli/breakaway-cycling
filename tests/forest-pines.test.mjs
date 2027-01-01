// Pine Forest's trees are the owner's three (Jan 1 2027), and the only trees there.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const bytes = f => fs.readFileSync(new URL('../' + f, import.meta.url));
const ENGINES = ['cycle-quest/road-fpv.js', 'games/spindlkin/src/spindlkin-road-fpv.ts'];

test('both road engines use the three pines, each at its own height, and no drawn forest trees', () => {
  for (const f of ENGINES) {
    const t = read(f);
    for (const n of ['a', 'b', 'c']) assert.ok(t.includes(`forest/fpv/pine-${n}.png`), f + ' pine-' + n);
    assert.match(t, /metres: \[12\.2, 9\.8, 14\]/);
    assert.doesNotMatch(t, /oldTree|trunk: \(\) =>|\n {2}pine: \(\) =>/);
  }
});
test('the pine files are served and are the same picture in both games', () => {
  const served = read('cycle-quest/assets.js');
  for (const n of ['a', 'b', 'c']) {
    const f = `road/forest/fpv/pine-${n}.png`;
    assert.ok(served.includes(`'${f}'`), f);
    assert.deepEqual(bytes('cycle-quest/' + f), bytes(`games/spindlkin/public/pedalkin/biomes/side/forest/fpv/pine-${n}.png`));
  }
});
