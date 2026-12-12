// Pedalborne story pacing. Scenes play at fixed places in each chapter; between battles,
// quiet-stretch lines fill the road every few minutes, and descents (where no battles happen)
// get downhill lines. Nothing here ever pauses the trainer or the ride: a scene is read while
// riding, and its choices only change words, never difficulty.
import { STORY_SCENES, STORY_LINES } from '/api/cycle-quest?asset=story-text.js';
import { chapterMiles, chapterMiniBoss } from '/api/cycle-quest?asset=chapters.js';

export const STORY_TIMING = Object.freeze({
  // Seconds of pedaling between quiet-stretch lines while exploring.
  quietEvery: [150, 240],
  // Seconds between downhill lines while the road drops at -3% or steeper.
  downhillEvery: 40,
  downhillGrade: -3,
  // Every third quiet line is Spindle's once the raven has joined.
  spindleEvery: 3,
  // How long a scene stays on screen: at least this, plus time to read.
  sceneMinSeconds: 25,
  wordsPerSecond: 3,
  // A chosen answer stays up this long.
  resultSeconds: 10,
  // Seconds a quiet or downhill line stays on screen.
  lineSeconds: 12
});

export function freshStory() {
  return {
    seen: {},
    choices: {},
    quiet: 0,
    nextQuiet: STORY_TIMING.quietEvery[0],
    downhill: 0,
    said: 0,
    used: {}
  };
}
// Old saves have no story; a rider part-way through a chapter does not replay its earlier scenes.
export function storyFor(state) {
  state.story ||= freshStory();
  const st = state.story;
  st.seen ||= {};
  st.choices ||= {};
  st.used ||= {};
  st.quiet = Number(st.quiet) || 0;
  st.nextQuiet = Number(st.nextQuiet) || STORY_TIMING.quietEvery[0];
  st.downhill = Number(st.downhill) || 0;
  st.said = Number(st.said) || 0;
  return st;
}

export function sceneById(id) {
  return STORY_SCENES.find(s => s.id === id) || null;
}
export function sceneMile(scene, chapterLength) {
  if (Number.isFinite(scene.mile)) return scene.mile;
  if (Number.isFinite(scene.share)) return scene.share * chapterLength;
  return Infinity;
}
// Scenes for the road, in the order they play.
export function roadScenes(chapter, chapterLength) {
  return STORY_SCENES.filter(s => s.chapter === chapter && !s.at).sort(
    (a, b) => sceneMile(a, chapterLength) - sceneMile(b, chapterLength)
  );
}
// The next unseen road scene the rider has reached, or null.
export function dueScene(story, chapter, miles, chapterLength) {
  return (
    roadScenes(chapter, chapterLength).find(s => !story.seen[s.id] && sceneMile(s, chapterLength) <= miles) ||
    null
  );
}
// The boss, after-boss or ending scene for a chapter.
export function chapterScene(chapter, at) {
  return STORY_SCENES.find(s => s.chapter === chapter && s.at === at) || null;
}
// Mark every road scene before `miles` as seen, so an old save part-way through a chapter
// starts with the next scene instead of replaying the whole chapter.
export function skipPastScenes(story, chapter, miles, chapterLength) {
  for (const s of roadScenes(chapter, chapterLength))
    if (sceneMile(s, chapterLength) < miles) story.seen[s.id] = true;
}

export function sceneSeconds(scene) {
  const words = [...(scene.overlay || []), ...(scene.text || [])].join(' ').split(/\s+/).length;
  return Math.max(STORY_TIMING.sceneMinSeconds, Math.round(words / STORY_TIMING.wordsPerSecond));
}

// Lines are used in order through each list before any repeats, so a long chapter cycles
// through all of them. The order is fixed (no random), so the same ride reads the same way.
function take(story, key, list) {
  if (!list?.length) return null;
  const n = story.used[key] || 0;
  story.used[key] = n + 1;
  // Step through with a stride that is coprime with the list length: varied but complete.
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const stride = [5, 7, 3, 1].find(k => gcd(k, list.length) === 1);
  return list[(n * stride) % list.length];
}
const band = (miles, chapterLength) =>
  Math.min(3, Math.max(0, Math.floor((miles / Math.max(1, chapterLength)) * 4)));

// Advance the quiet/downhill clocks while exploring. Returns a line to show, or null.
// `pedaling` counts time only while the rider pedals; `grade` is the current road grade.
export function advanceStoryLines(
  story,
  { chapter, miles, chapterLength, grade, dt, pedaling, spindle = false }
) {
  const lines = STORY_LINES[chapter];
  if (!lines || !pedaling) return null;
  const t = STORY_TIMING;
  if (Number(grade) <= t.downhillGrade) {
    story.downhill += dt;
    if (story.downhill >= t.downhillEvery) {
      story.downhill = 0;
      story.quiet = 0;
      return { kind: 'downhill', text: take(story, chapter + 'd', lines.downhill) };
    }
    return null;
  }
  story.downhill = Math.min(story.downhill, t.downhillEvery - 10);
  story.quiet += dt;
  if (story.quiet < story.nextQuiet) return null;
  story.quiet = 0;
  story.said++;
  // A fixed spread over 150–240 s.
  story.nextQuiet = t.quietEvery[0] + ((story.said * 37) % (t.quietEvery[1] - t.quietEvery[0] + 1));
  const b = band(miles, chapterLength);
  if (spindle && story.said % t.spindleEvery === 0) {
    const text = take(story, chapter + 's' + b, lines.spindle?.[b]);
    if (text) return { kind: 'spindle', text };
  }
  const text = take(story, chapter + 'q' + b, lines.quiet?.[b]);
  return text ? { kind: 'quiet', text } : null;
}

// Record a choice; returns its result text.
export function chooseInScene(story, scene, choiceId) {
  const choice = scene?.choices?.find(c => c.id === choiceId);
  if (!choice) return null;
  story.choices[scene.id] = choice.id;
  return choice.result;
}

// The Journal: every scene the rider has reached, in the order the story tells them, with the
// choice they made. The ride screen shows each scene's two short lines; this keeps the full text
// to read off the bike.
const AT_ORDER = { boss: 2, rescue: 3, after: 4, end: 5 };
function scenePlace(scene) {
  if (Number.isFinite(scene.mile)) return scene.mile / chapterMiles(scene.chapter);
  if (Number.isFinite(scene.share)) return scene.share;
  const mini = chapterMiniBoss(scene.chapter)?.share ?? 0.5;
  if (scene.at === 'mini') return mini - 1e-4;
  if (scene.at === 'mini-after') return mini + 1e-4;
  return AT_ORDER[scene.at] ?? 6;
}
export function journalEntries(story) {
  return STORY_SCENES.filter(scene => story?.seen?.[scene.id])
    .map(scene => ({ scene, place: scenePlace(scene) }))
    .sort((a, b) => a.scene.chapter - b.scene.chapter || a.place - b.place)
    .map(({ scene }) => {
      const choice = scene.choices?.find(c => c.id === story.choices?.[scene.id]);
      return { scene, choice: choice || null };
    });
}
