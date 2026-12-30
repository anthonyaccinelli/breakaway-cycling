import test from 'node:test';
import assert from 'node:assert/strict';
import { loadQuestModule } from './quest-loader.mjs';

const story = await loadQuestModule('story.js');
const { STORY_SCENES, STORY_LINES } = await loadQuestModule('story-text.js');
const { CHAPTER_COUNT, chapterMiles, chapterMiniBoss } = await loadQuestModule('chapters.js');
const T = story.STORY_TIMING;

test('every chapter has an opening, scenes through both halves, a boss scene and an after scene', () => {
  for (let ch = 1; ch <= CHAPTER_COUNT; ch++) {
    const L = chapterMiles(ch),
      road = story.roadScenes(ch, L),
      at = road.map(s => story.sceneMile(s, L) / L);
    assert.equal(at[0], 0, 'chapter ' + ch + ' opens at mile 0');
    assert.ok(road.length >= 4, 'chapter ' + ch + ' has at least 4 road scenes');
    assert.ok(
      at.some(x => x > 0 && x < 0.5) && at.some(x => x >= 0.5),
      'chapter ' + ch + ' scenes in both halves'
    );
    assert.equal(!!story.chapterScene(ch, 'mini'), !!chapterMiniBoss(ch), 'mini-boss scene ' + ch);
    assert.equal(!!story.chapterScene(ch, 'mini-after'), !!chapterMiniBoss(ch), 'after the mini-boss ' + ch);
    assert.ok(story.chapterScene(ch, 'boss'), 'boss scene ' + ch);
    assert.ok(story.chapterScene(ch, 'after'), 'after scene ' + ch);
    assert.equal(STORY_LINES[ch].quiet.length, 4);
    assert.ok(STORY_LINES[ch].downhill.length >= 6);
  }
  assert.ok(story.chapterScene(CHAPTER_COUNT, 'end'));
  assert.equal(STORY_SCENES.filter(s => s.chapter > CHAPTER_COUNT).length, 0);
  assert.equal(new Set(STORY_SCENES.map(s => s.id)).size, STORY_SCENES.length, 'scene ids are unique');
  assert.equal(story.sceneMile(story.sceneById('2-spindle'), 40), 12, 'Spindle joins at Chapter 2, mile 12');
  // Story text matches the five-chapter game: no cut bosses, Skarr is an ice devil.
  const words = JSON.stringify([STORY_SCENES, STORY_LINES]);
  for (const gone of ['Old Mother', 'Captain Redd', 'Murrow', 'nalfeshnee', 'ten regions'])
    assert.ok(!words.includes(gone), gone + ' is gone');
  assert.match(JSON.stringify(story.chapterScene(4, 'mini')), /ice/);
});

test('scenes play in order as the rider reaches them, each once', () => {
  const st = story.freshStory();
  const L = chapterMiles(1);
  const seen = [];
  for (let mile = 0; mile <= L; mile += 0.5) {
    let due;
    while ((due = story.dueScene(st, 1, mile, L))) {
      st.seen[due.id] = true;
      seen.push(due.id);
    }
  }
  assert.deepEqual(
    seen,
    story.roadScenes(1, L).map(s => s.id)
  );
});

test('an old save part-way through a chapter skips the scenes already passed', () => {
  const st = story.freshStory();
  story.skipPastScenes(st, 3, 20, chapterMiles(3));
  assert.equal(story.dueScene(st, 3, 20, chapterMiles(3)), null, 'nothing replays');
  const next = story.roadScenes(3, chapterMiles(3)).find(s => story.sceneMile(s, chapterMiles(3)) >= 20);
  assert.equal(story.dueScene(st, 3, 28, chapterMiles(3)).id, next.id, 'the next scene still plays');
});

test('quiet lines every 150-240 s of pedaling, Spindle every third line once he has joined', () => {
  const st = story.freshStory();
  const said = [];
  let gap = 0;
  for (let t = 0; t < 3600; t++) {
    gap++;
    const line = story.advanceStoryLines(st, {
      chapter: 3,
      miles: 2,
      chapterLength: 37,
      grade: 1,
      dt: 1,
      pedaling: true,
      spindle: true
    });
    if (line) {
      assert.ok(gap >= T.quietEvery[0] && gap <= T.quietEvery[1] + 1, 'gap ' + gap);
      gap = 0;
      said.push(line);
    }
  }
  assert.ok(said.length >= 15);
  assert.ok(said.filter(l => l.kind === 'spindle').length >= 4);
  // No line repeats until its band has been used up.
  const quiet = said.filter(l => l.kind === 'quiet').map(l => l.text);
  assert.equal(
    new Set(quiet.slice(0, STORY_LINES[3].quiet[0].length)).size,
    Math.min(quiet.length, STORY_LINES[3].quiet[0].length)
  );
  // Coasting does not count.
  const idle = story.freshStory();
  for (let t = 0; t < 600; t++)
    assert.equal(
      story.advanceStoryLines(idle, {
        chapter: 3,
        miles: 2,
        chapterLength: 37,
        grade: 1,
        dt: 1,
        pedaling: false
      }),
      null
    );
});

test('descents get downhill lines every 40 s', () => {
  const st = story.freshStory();
  const lines = [];
  for (let t = 0; t < 200; t++) {
    const line = story.advanceStoryLines(st, {
      chapter: 5,
      miles: 30,
      chapterLength: 43,
      grade: -5,
      dt: 1,
      pedaling: true
    });
    if (line) lines.push(line);
  }
  assert.equal(lines.length, 5);
  assert.ok(lines.every(l => l.kind === 'downhill' && STORY_LINES[5].downhill.includes(l.text)));
});

test('Pedalborn has no story choices: scenes are read while riding, and old saves keep working (owner, Dec 24)', async () => {
  assert.ok(STORY_SCENES.every(scene => !scene.choices));
  assert.equal(story.chooseInScene, undefined);
  // An old save's answers are ignored, never needed.
  assert.doesNotThrow(() =>
    story.storyFor({
      story: { seen: { '1-fallen-courier': true }, choices: { '1-fallen-courier': 'conceal' } }
    })
  );
  const fs = await import('node:fs');
  for (const f of ['game.js', 'handheld-overlay.js', 'guide-text.js', 'game.css', 'ride-hud.css'])
    assert.doesNotMatch(
      fs.readFileSync(new URL('../cycle-quest/' + f, import.meta.url), 'utf8'),
      /story-?choice|pickStory|mini-choices/i,
      f
    );
  // Later chapters rely on these: they are part of the scenes now.
  assert.match(story.sceneById('4-the-last-pages').text.at(-1), /The wax holds/);
  assert.match(story.sceneById('2-the-apprentice').text.at(-1), /rides out ahead of you/);
});

test('the Journal lists reached scenes in story order', () => {
  const list = story.journalEntries({ seen: { '1-fog-bells': true, '1-fallen-courier': true } });
  assert.deepEqual(
    list.map(e => e.scene.id),
    ['1-fallen-courier', '1-fog-bells']
  );
  assert.deepEqual(story.journalEntries({ seen: {} }), []);
});

test('each chapter keeps to its one place', () => {
  const said = ch =>
    JSON.stringify([
      STORY_SCENES.filter(s => s.chapter === ch).map(({ id, ...words }) => words),
      STORY_LINES[ch]
    ]);
  assert.doesNotMatch(said(1), /desert|snow|canyon|lava/i);
  assert.doesNotMatch(said(2), /desert|snow|frozen|\bice\b|\bsage\b|juniper|lava|canyon|Ashfall|switchback/i);
  assert.doesNotMatch(said(3), /orchard|willow|farm|lowland|foothill|marsh|\bsnow/i);
  assert.doesNotMatch(said(4), /meadow|wildflower|desert|highland|canyon/i);
});
