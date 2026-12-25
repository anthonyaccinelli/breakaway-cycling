import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {transform} from 'esbuild';

const source=await readFile(new URL('../src/spindlkin-left-metric-reorder.ts',import.meta.url),'utf8');
const {code}=await transform(source,{loader:'ts',format:'esm',target:'es2022'});
const {LEFT_METRIC_IDS,LEFT_METRIC_ROW_Y,LEFT_METRIC_STORAGE_KEY,normalizeLeftMetricOrder,moveLeftMetric}=
 await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));

test('six distinct sensor readouts share a stable persisted key',()=>{
 assert.deepEqual(LEFT_METRIC_IDS,['power','heartrate','cadence','speed','grade','calories']);
 assert.equal(LEFT_METRIC_ROW_Y.length,6);
 assert.equal(LEFT_METRIC_STORAGE_KEY,'spindlkin-left-readout-order-v1');
});
test('dragging first to third slot preserves one of every sensor in new order',()=>{
 const order=moveLeftMetric(LEFT_METRIC_IDS,0,2);
 assert.deepEqual(order,['heartrate','cadence','power','speed','grade','calories']);
 assert.deepEqual(LEFT_METRIC_IDS,['power','heartrate','cadence','speed','grade','calories']);
});
test('moving upward and no-op destinations preserve expected ordering',()=>{
 const fromBottom=moveLeftMetric(LEFT_METRIC_IDS,5,1);
 assert.deepEqual(fromBottom,['power','calories','heartrate','cadence','speed','grade']);
 assert.deepEqual(moveLeftMetric(LEFT_METRIC_IDS,0,0),[...LEFT_METRIC_IDS]);
 assert.deepEqual(moveLeftMetric(LEFT_METRIC_IDS,2,10),[...LEFT_METRIC_IDS]);
});
test('invalid stored data always recovers the original six readout order',()=>{
 for(const saved of [null,{},['power'],['power','power','grade','speed','cadence','calories'],
  ['power','heart','cadence','speed','grade','calories']]){
  assert.deepEqual(normalizeLeftMetricOrder(saved),[...LEFT_METRIC_IDS]);
 }
});
test('valid custom order is preserved when restored',()=>{
 const order=['calories','speed','power','grade','cadence','heartrate'];
 assert.deepEqual(normalizeLeftMetricOrder(order),order);
});
test('SVG source remains immutable and reordering only translates existing authored panels',async()=>{
 assert.match(source,/node\.setAttribute\('transform','translate\(0 /);
 assert.match(source,/findArtPieces\(svg/);
 assert.match(source,/saveLeftMetricOrder\(order\)/);
 assert.ok(!source.includes('innerHTML'));
 assert.ok(!source.includes('replaceChildren'));
});
