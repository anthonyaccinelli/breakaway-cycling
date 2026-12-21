/** Reads the text in a workout screenshot, on the rider's own computer: the image is never uploaded.
 *  Tesseract (Apache-2.0) and its English data are served from /ocr/ and load only when used
 *  (about 7 MB the first time, then cached). scripts/copy-ocr.mjs puts them there. */
import {readScreenshotLines} from './workout-screenshot-text';
import type {ScreenLine,ScreenWorkout} from './workout-screenshot-text';

const MAX_BYTES=20*1024*1024;

/** Small screenshots lose digits, so enlarge them; huge ones only cost time. */
async function prepare(file:Blob):Promise<HTMLCanvasElement>{
 let image:ImageBitmap;
 try{image=await createImageBitmap(file);}catch{throw Error('I can’t open that image. Try a PNG or JPG screenshot.');}
 const scale=Math.min(3,Math.max(.25,1650/image.width),Math.sqrt(16e6/(image.width*image.height)));
 const canvas=document.createElement('canvas');
 canvas.width=Math.round(image.width*scale);canvas.height=Math.round(image.height*scale);
 const paint=canvas.getContext('2d')!;
 paint.fillStyle='#fff';paint.fillRect(0,0,canvas.width,canvas.height);
 paint.imageSmoothingQuality='high';paint.drawImage(image,0,0,canvas.width,canvas.height);image.close();
 return canvas;
}

export async function readScreenshot(file:Blob):Promise<ScreenWorkout>{
 if(!file.type.startsWith('image/'))throw Error('That isn’t an image. Paste or choose a screenshot.');
 if(file.size>MAX_BYTES)throw Error('That image is too big. Try a screenshot of just the workout.');
 const canvas=await prepare(file);
 const {createWorker,PSM}=await import('tesseract.js');
 const worker=await createWorker('eng',1,{workerPath:'/ocr/worker.min.js',corePath:'/ocr',langPath:'/ocr',workerBlobURL:false});
 try{
  await worker.setParameters({tessedit_pageseg_mode:PSM.SINGLE_BLOCK}); // keeps each row's columns together
  const {data}=await worker.recognize(canvas,{},{text:true,blocks:true});
  const lines:ScreenLine[]=(data.blocks||[]).flatMap(b=>b.paragraphs.flatMap(p=>p.lines)).map(l=>({
   text:l.text,x:(l.words.find(word=>/[a-z]{3}|\d/i.test(word.text))||l).bbox.x0}));
  return readScreenshotLines(lines);
 }finally{void worker.terminate();}
}
