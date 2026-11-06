import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
async function load(){
 const x=await build({entryPoints:[new URL('../src/portable-save.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(x.outputFiles[0].contents).toString('base64'));
}
test('heart-rate input preference survives legacy portable backup round-trip',async()=>{
 const {exportPortableSave,parsePortableSave}=await load();
 const values={'spokemon-caught-v1':'[]','spokemon-buddy-v1':null,'spokemon-input-choice-v1':'heart-rate'};
 assert.deepEqual(parsePortableSave(exportPortableSave(values)),values);
});
test('unrecognized input modes are still rejected',async()=>{
 const {parsePortableSave}=await load();
 const values={'spokemon-caught-v1':'[]','spokemon-buddy-v1':null,'spokemon-input-choice-v1':'unsafe'};
 assert.throws(()=>parsePortableSave(JSON.stringify({format:'spokemon-portable-save',version:1,data:values})));
});
