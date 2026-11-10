import {defineConfig} from 'vite';
import {execFileSync} from 'node:child_process';

// Print the actual source revision in an opt-in diagnostic overlay. This is
// build-time metadata, not a new UI element in any approved Illustrator SVG.
function gitValue(...args:string[]):string {
 try{return execFileSync('git',args,{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();}
 catch{return '';}
}
const buildSha=process.env.VERCEL_GIT_COMMIT_SHA||process.env.GITHUB_SHA||gitValue('rev-parse','HEAD')||'local';
const buildBranch=process.env.VERCEL_GIT_COMMIT_REF||process.env.GITHUB_HEAD_REF||
 process.env.GITHUB_REF_NAME||gitValue('branch','--show-current')||'local';

export default defineConfig({
 base:'./',
 define:{
  __SPINDLKIN_BUILD_SHA__:JSON.stringify(buildSha),
  __SPINDLKIN_BUILD_BRANCH__:JSON.stringify(buildBranch)
 }
});
