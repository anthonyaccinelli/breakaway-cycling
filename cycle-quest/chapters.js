// The five Adventure chapters: fixed routes from 30 to 55 miles, enemy rosters, two mid-chapter
// mini-bosses and five chapter bosses (each drawn on its own, never a recolor).
// Rosters: each chapter has 8 monsters of its own, drawn on their own except a few close
// cousins shown as recolors (RECOLORS in monsters.js).
// No human enemies. From Chapter 2 on, 4 of the previous chapter's own 8 carry over, for 12. Each
// roster fits its setting. Edit freely.
// Route seeds keep each chapter's terrain the same every time.

export const CHAPTER_COUNT = 5;

// Chapter lengths in miles: a short first chapter for a quick win, longer ones after.
// 220 miles in all. Chapter miles always equal real miles ridden.
export const CHAPTER_MILES = Object.freeze([30, 40, 45, 50, 55]);
const clampChapterNumber = chapter => Math.min(CHAPTER_COUNT, Math.max(1, Math.floor(chapter) || 1));
export function chapterMiles(chapter) {
  return CHAPTER_MILES[clampChapterNumber(chapter) - 1];
}
// Miles ridden in Adventure before this chapter starts (0 for Chapter 1).
export function milesBeforeChapter(chapter) {
  return CHAPTER_MILES.slice(0, clampChapterNumber(chapter) - 1).reduce((a, b) => a + b, 0);
}

// `bossRule` names the chapter boss's win mechanic (boss-mechanics.js). A `miniBoss` waits at
// `share` of the chapter (0.5 = halfway): a shorter fight with its own mechanic that never
// blocks the road (lose, and it waits a little further on).
export const CHAPTERS = Object.freeze([
  {
    chapter: 1,
    title: 'COASTAL BEGINNINGS',
    route: { seed: 829101001, miles: 30, gainFeet: 1500, terrain: 'rolling' },
    newMonsters: ['hawk', 'raven', 'bat', 'wolf', 'giant-shark', 'crab', 'octopus', 'merfolk'],
    carriedOver: [],
    boss: 'bandit',
    bossName: 'REDD THE BANDIT',
    bossRule: 1
  },
  {
    chapter: 2,
    title: 'THE EMBERWOOD',
    route: { seed: 829101002, miles: 40, gainFeet: 3000, terrain: 'mountain' },
    newMonsters: [
      'owlbear',
      'basilisk',
      'boar',
      'scorpion',
      'goat',
      'murder-bear',
      'giant-eagle',
      'giant-scorpion'
    ],
    carriedOver: ['wolf', 'hawk', 'raven', 'bat'],
    boss: 'ironhoof',
    bossName: 'IRONHOOF',
    bossRule: 2
  },
  {
    chapter: 3,
    title: 'SERPENT CANYON',
    route: { seed: 829101005, miles: 45, gainFeet: 1800, terrain: 'rolling' },
    newMonsters: [
      'griffon',
      'harpy',
      'zombie',
      'hill-giant',
      'cougar',
      'hippogriff',
      'ghast',
      'ogre-zombie',
      'giant-poisonous-snake'
    ],
    carriedOver: ['owlbear', 'basilisk', 'boar', 'giant-eagle'],
    miniBoss: { id: 'bearded-devil', name: 'GORRATH', rule: 6, share: 0.5 },
    boss: 'animated-armor',
    bossName: 'SIR CALLUM',
    bossRule: 4
  },
  {
    chapter: 4,
    title: 'THE FROSTCROWN',
    route: { seed: 829101008, miles: 50, gainFeet: 3500, terrain: 'mountain' },
    newMonsters: [
      'troll',
      'mammoth',
      'wraith',
      'saber-toothed-tiger',
      'frost-giant',
      'winter-wolf',
      'ice-troll',
      'snow-tiger'
    ],
    carriedOver: ['griffon', 'harpy', 'hill-giant', 'ghast'],
    miniBoss: { id: 'ice-devil', name: 'SKARR', rule: 7, share: 0.5 },
    boss: 'stone-giant',
    bossName: 'BRANNOC',
    bossRule: 8
  },
  {
    chapter: 5,
    title: 'DRAGONMIRE',
    route: { seed: 829101010, miles: 55, gainFeet: 4000, terrain: 'mountain' },
    newMonsters: [
      'green-dragon-wyrmling',
      'hydra',
      'gargoyle',
      'bone-devil',
      'adult-brass-dragon',
      'adult-silver-dragon',
      'adult-gold-dragon',
      'obsidian-gargoyle'
    ],
    carriedOver: ['troll', 'mammoth', 'wraith', 'saber-toothed-tiger'],
    boss: 'ancient-blue-dragon',
    bossName: 'VHARROK',
    bossRule: 10
  }
]);

export function chapterInfo(chapter) {
  return CHAPTERS[chapter - 1] || null;
}

// Monster ids a chapter's random encounters draw from (8 in Chapter 1, 12 after).
export function chapterRoster(chapter) {
  const info = chapterInfo(Math.min(CHAPTER_COUNT, Math.max(1, Math.floor(chapter) || 1)));
  return [...info.newMonsters, ...(info.returning || []), ...info.carriedOver];
}

export function chapterRoute(chapter, generateRoute) {
  const info = chapterInfo(chapter);
  if (!info) return null;
  const { miles, terrain, gainFeet, seed } = info.route;
  const route = generateRoute(miles, terrain, gainFeet, seed);
  // `storyChapter` is the saved field name from earlier versions; kept so old saves resume.
  return { ...route, name: 'CHAPTER ' + chapter + ' · ' + info.title, storyChapter: chapter };
}

// The mid-chapter mini-boss for a chapter, or null.
export function chapterMiniBoss(chapter) {
  return chapterInfo(clampChapterNumber(chapter))?.miniBoss || null;
}

// Saves from the ten-chapter game: which five-chapter chapter each old one now belongs to
// (a finished game, old Chapter 11, stays finished).
export const OLD_CHAPTER_MAP = Object.freeze({
  1: 1,
  2: 2,
  3: 2,
  4: 3,
  5: 3,
  6: 3,
  7: 4,
  8: 4,
  9: 5,
  10: 5,
  11: 6
});
