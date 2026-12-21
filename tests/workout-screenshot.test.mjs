import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {build} from 'esbuild';

const r=await build({stdin:{contents:"export * from './src/workout-screenshot-text';export * from './src/workout-text';export * from './src/workouts';",resolveDir:new URL('..',import.meta.url).pathname,loader:'ts'},bundle:true,format:'esm',write:false});
const app=await import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].contents).toString('base64'));
const lines=text=>text.trim().split('\n').map(l=>{const [,x,t]=/^\s*(\d+) (.*)$/.exec(l);return {x:Number(x),text:t};});
const TT='Total Time Intensity Target';
// Exactly what the reader returned for a real Garmin Connect screenshot, stray marks included.
const GARMIN=`
20 December 23, 2026 - 47 Minutes
20 Notes
19 6x2:00@295W
19 3.5 1.8
18 Aerobic Training Effect Anaerobic Training Effect
52 Warm up
64 15:00 143-196 W
62 ${TT}
142 << 6Times
76 Bike
85 2:00 274-313 W
84 ${TT}
76 Recover
86 1:00 117-170 W
84 ${TT}
53 Cool down
64 15:00 117-170 W
62 ${TT}`;
const minutes=text=>app.toSegments(app.readWorkout(text).blocks,280).reduce((n,s)=>n+s.minutes,0);

test('a Garmin Connect plan becomes the same workout, with the exact watts from its note',()=>{
 const shot=app.readScreenshotLines(lines(GARMIN));
 assert.equal(shot.kind,'garmin');
 assert.equal(shot.text,'15 min warm up at 170w, 6x 2 min at 295w with 1 min rest at 144w between, 15 min cool down at 144w');
 assert.deepEqual(shot.notes,['It adds up to the 47 minutes in your screenshot.']);
 const read=app.readWorkout(shot.text);
 assert.deepEqual([read.questions,read.unread],[[],[]]);
 assert.equal(minutes(shot.text),47,'the last recovery is left out, as Garmin does');
});
test('the total time decides whether the last recovery is ridden',()=>{
 const text=app.readScreenshotLines(lines(GARMIN.replace('47 Minutes','48 Minutes'))).text;
 assert.match(text,/after each/);assert.equal(minutes(text),48);
});
test('without the note, the target is the middle of the range',()=>{
 assert.match(app.readScreenshotLines(lines(GARMIN.replace('19 6x2:00@295W','19 Hard one'))).text,/6x 2 min at 294w/);
 assert.match(app.readScreenshotLines(lines(GARMIN.replace('@295W','@200W'))).text,/at 294w/,'a note outside the range is ignored');
});
test('misread numbers are flagged, not ridden',()=>{
 const lost=app.readScreenshotLines(lines(GARMIN.replace('85 2:00 274-313 W','85 2:00 74-313 W')));
 assert.match(lost.notes.join(' '),/couldn’t read the power for “Bike”/);
 assert.match(app.readWorkout(lost.text).questions.join(' '),/What power/);
 assert.match(app.readScreenshotLines(lines(GARMIN.replace('64 15:00 143','64 5:00 143'))).notes.join(' '),/says 47 minutes, but/);
});
test('several repeats, no-target recoveries and three-step sets',()=>{
 const two=app.readScreenshotLines(lines(`
20 January 5, 2027 - 1 Hour 12 Minutes
52 Warm up
64 15:00 143-196 W
62 ${TT}
90 3 Times
76 Bike
85 10:00 246-263 W
84 ${TT}
76 Recover
86 5:00 117-170 W
84 ${TT}
90 4 Times
76 Bike
85 0:30 340-400 W
84 ${TT}
76 Recover
86 0:30 No Target
84 ${TT}
53 Cool down
64 8:00 117-170 W
62 ${TT}`));
 assert.equal(minutes(two.text),72);assert.match(two.notes[0],/72 minutes/);
 assert.equal(app.readWorkout(two.text).blocks[2].restFree,true);
 const three=app.readScreenshotLines(lines(`
52 Warm up
64 10:00 143-196 W
62 ${TT}
90 2 Times
76 Bike
85 2:00 255-270 W
84 ${TT}
76 Bike
85 1:00 290-310 W
84 ${TT}
76 Recover
86 7:00 117-170 W
84 ${TT}`));
 assert.equal(app.readWorkout(three.text).blocks.length,7);assert.equal(minutes(three.text),30);
});
test('other lists of steps are read line by line; anything else is refused',()=>{
 const list=app.readScreenshotLines(lines('10 Threshold Tuesday\n10 December 22, 2026\n10 TSS 68\n12 * 10 min warm up at 55%\n12 • 4 x 8 min at 250w with 4 min easy\n12 * 10 min cool down'));
 assert.equal(list.text,'10 min warm up at 55%, 4 x 8 min at 250w with 4 min easy, 10 min cool down');
 assert.equal(app.readScreenshotLines(lines('10 Lunch menu\n10 Soup of the day')).kind,'none');
});
test('the image stays on the rider’s computer and the reader is self-hosted',()=>{
 const src=readFileSync(new URL('../src/workout-screenshot.ts',import.meta.url),'utf8');
 assert.match(src,/workerPath:'\/ocr\/worker\.min\.js',corePath:'\/ocr',langPath:'\/ocr'/);
 assert.doesNotMatch(src,/fetch\(|https?:\/\//);
});
