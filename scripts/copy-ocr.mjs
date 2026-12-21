// Self-hosts the screenshot reader (src/workout-screenshot.ts) in public/ocr. Not committed.
import {copyFile,mkdir} from 'node:fs/promises';
await mkdir('public/ocr',{recursive:true});
const core='node_modules/tesseract.js-core/';
for(const [from,to] of [
 ['node_modules/tesseract.js/dist/worker.min.js','worker.min.js'],
 ...['','simd-','relaxedsimd-'].map(v=>[core+'tesseract-core-'+v+'lstm.wasm.js','tesseract-core-'+v+'lstm.wasm.js']),
 ['node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz','eng.traineddata.gz'],
 [core+'LICENSE','LICENSE.txt']
])await copyFile(from,'public/ocr/'+to);
