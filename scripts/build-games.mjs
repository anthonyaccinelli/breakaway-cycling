// Puts Spindlkin and Chainring Dungeons into dist/ beside the main site, at /spindlkin/ and
// /chainring-dungeons/. Runs after the main Vite build, which empties dist/ first.
import { cpSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const at = path => fileURLToPath(new URL('../' + path, import.meta.url));
const run = (...args) => execFileSync(process.execPath, args, { cwd: at('games/spindlkin'), stdio: 'inherit' });
run(at('node_modules/typescript/bin/tsc'));
run(at('node_modules/vite/bin/vite.js'), 'build', '--outDir', at('dist/spindlkin'), '--emptyOutDir');

const from = at('games/chainring-dungeons/'), leave = new Set(['tests', 'README.md', 'package.json', 'vercel.json', 'node_modules']);
cpSync(from, at('dist/chainring-dungeons'), { recursive: true, filter: path => !leave.has(path.slice(from.length)) });
for (const page of ['spindlkin', 'chainring-dungeons']) if (!existsSync(at('dist/' + page + '/index.html'))) throw Error(page + ' did not build');
