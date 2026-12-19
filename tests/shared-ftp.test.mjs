import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
async function load(){
 const r=await build({entryPoints:[new URL('../src/shared-ftp.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].contents).toString('base64'));
}
test('Coach sets the shared FTP, up or down, only when Coach changes it',async()=>{
 const {ftpAfterCoachChange:f}=await load();
 assert.equal(f(null,{watts:260,known:true},null),260);     // empty character takes Coach's FTP
 assert.equal(f(280,{watts:260,known:true},null),null);     // first look never overrides an existing FTP
 assert.equal(f(280,{watts:280,known:true},280),null);      // unchanged
 assert.equal(f(280,{watts:250,known:true},280),250);       // Coach test or My Setup lowers it
 assert.equal(f(280,{watts:300,known:true},280),300);       // or raises it
 assert.equal(f(280,{watts:200,known:false},280),null);     // Coach's unset default is ignored
});
