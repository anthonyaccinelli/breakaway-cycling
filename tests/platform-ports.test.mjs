import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {readFile} from 'node:fs/promises';

async function loadPorts(){
 const result=await build({
  entryPoints:[new URL('../src/platform-ports.ts',import.meta.url).pathname],
  bundle:true,platform:'node',format:'esm',write:false
 });
 return import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'));
}

test('browser platform ports use live Bluetooth device selector without changing request options',async()=>{
 const {createBrowserPlatformPorts}=await loadPorts();
 let received;
 const device={id:'test-trainer'};
 const selector={requestDevice:async(options)=>{received=options;return device;}};
 const environment={navigator:{bluetooth:selector}};
 const ports=createBrowserPlatformPorts(environment);
 assert.equal(ports.bluetooth(),selector);
 const options={filters:[{services:[0x1826]}],optionalServices:[0x180d]};
 assert.equal(await ports.bluetooth().requestDevice(options),device);
 assert.equal(received,options,'preserve FTMS filters, no Bluetooth request rewriting');
 environment.navigator.bluetooth=undefined;
 assert.equal(ports.bluetooth(),undefined,'do not cache or invent devices when Bluetooth is unavailable');
});

test('browser progress storage port preserves legacy keys and mutations',async()=>{
 const {createBrowserPlatformPorts}=await loadPorts();
 const values=new Map();
 const storage={
  getItem:key=>values.has(key)?values.get(key):null,
  setItem:(key,value)=>{values.set(key,String(value));},
  removeItem:key=>{values.delete(key);}
 };
 const ports=createBrowserPlatformPorts({localStorage:storage});
 const saved=ports.progressStorage();
 saved.setItem('spokemon-caught-v1','[{"id":"dear","count":1}]');
 saved.setItem('pedalkin-corruption-v1','{"totalCorruptions":1}');
 assert.equal(saved.getItem('spokemon-caught-v1'),'[{"id":"dear","count":1}]');
 assert.equal(saved.getItem('pedalkin-corruption-v1'),'{"totalCorruptions":1}');
 saved.removeItem('spokemon-caught-v1');
 assert.equal(saved.getItem('spokemon-caught-v1'),null);
 assert.equal(ports.progressStorage(),storage,'port delegates to the same storage instance');
});

test('ports import without DOM and fail explicitly if progress storage is unavailable',async()=>{
 const {createBrowserPlatformPorts}=await loadPorts();
 const ports=createBrowserPlatformPorts({});
 assert.equal(ports.bluetooth(),undefined);
 assert.throws(()=>ports.progressStorage(),/storage unavailable/);
});

test('web standalone consumes platform ports and retains all existing browser flows',async()=>{
 const standalone=await readFile(new URL('../src/standalone.ts',import.meta.url),'utf8');
 assert.match(standalone,/createBrowserPlatformPorts\(\)/);
 assert.match(standalone,/const \{bluetooth,progressStorage\}=createBrowserPlatformPorts\(\)/);
 assert.doesNotMatch(standalone,/navigator\s*as\s*Navigator\s*&\s*\{bluetooth/);
 assert.doesNotMatch(standalone,/\blocalStorage\.(?:getItem|setItem|removeItem)\(/);
 for(const expression of [
  /deviceSelector\.requestDevice\(/,
  /progressStorage\(\)\.getItem\(/,
  /progressStorage\(\)\.setItem\(/,
  /saveLiveCheckpoint\(/,
  /readLiveCheckpoint\(/,
  /recoveredTcx\(/
 ])assert.match(standalone,expression);
});
