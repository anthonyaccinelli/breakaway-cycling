// The ten Adventure chapters: fixed routes that grow from 30 to 60 miles, enemy rosters and chapter bosses.
// Rosters: each chapter has 8 monsters of its own (D&D SRD 5.1): newly introduced ones, plus
// any `returning` from an earlier chapter (Wolf, introduced in Chapter 1, returns in
// Chapter 3). Each roster fits its setting: sea creatures on the coast, desert animals in
// the desert chapters, cold-country beasts in the highlands. From Chapter 2 on, 4 of the previous chapter's own 8 carry over, for 12. Picked at random within
// each chapter's challenge band (seeded), then frozen here. Edit freely.
// Route seeds match the Classic route registry, so each chapter's terrain never changes.

export const CHAPTER_COUNT = 10;

// Chapter lengths in miles: short early chapters give quick wins, later ones a long haul.
// 450 miles in all. Chapter miles always equal real miles ridden.
export const CHAPTER_MILES = Object.freeze([30, 33, 37, 40, 43, 47, 50, 53, 57, 60]);
const clampChapterNumber = chapter => Math.min(CHAPTER_COUNT, Math.max(1, Math.floor(chapter) || 1));
export function chapterMiles(chapter) {
  return CHAPTER_MILES[clampChapterNumber(chapter) - 1];
}
// Miles ridden in Adventure before this chapter starts (0 for Chapter 1).
export function milesBeforeChapter(chapter) {
  return CHAPTER_MILES.slice(0, clampChapterNumber(chapter) - 1).reduce((a, b) => a + b, 0);
}

export const CHAPTERS = Object.freeze([
  {
    chapter: 1,
    title: 'COASTAL BEGINNINGS',
    route: { seed: 829101001, miles: 30, gainFeet: 1500, terrain: 'rolling' },
    newMonsters: ['hawk', 'raven', 'bat', 'wolf', 'giant-shark', 'giant-crab', 'octopus', 'merfolk'],
    carriedOver: [],
    boss: 'bandit',
    bossName: 'ROOK THE BANDIT'
  },
  {
    chapter: 2,
    title: 'CASCADE CROSSING',
    route: { seed: 829101002, miles: 33, gainFeet: 2500, terrain: 'mountain' },
    newMonsters: ['mastiff', 'drow', 'giant-badger', 'boar', 'goat', 'elk', 'giant-owl', 'giant-wolf-spider'],
    carriedOver: ['wolf', 'hawk', 'raven', 'bat'],
    boss: 'draft-horse',
    bossName: 'IRONHOOF'
  },
  {
    chapter: 3,
    title: 'HIGH DESERT',
    route: { seed: 829101003, miles: 37, gainFeet: 1200, terrain: 'rolling' },
    newMonsters: [
      'swarm-of-ravens',
      'violet-fungus',
      'zombie',
      'riding-horse',
      'deep-gnome-svirfneblin',
      'scorpion',
      'jackal'
    ],
    returning: ['wolf'],
    carriedOver: ['mastiff', 'giant-badger', 'boar', 'goat'],
    boss: 'crocodile',
    bossName: 'OLD MOTHER'
  },
  {
    chapter: 4,
    title: 'DESERT DESCENT',
    route: { seed: 829101004, miles: 40, gainFeet: 900, terrain: 'rolling' },
    newMonsters: [
      'swarm-of-wasps',
      'satyr',
      'worg',
      'swarm-of-beetles',
      'rust-monster',
      'shadow',
      'dust-mephit',
      'giant-vulture'
    ],
    carriedOver: ['wolf', 'zombie', 'swarm-of-ravens', 'scorpion'],
    boss: 'animated-armor',
    bossName: 'SIR CALLUM'
  },
  {
    chapter: 5,
    title: 'SNAKE RIVER LOWLANDS',
    route: { seed: 829101005, miles: 43, gainFeet: 750, terrain: 'flat' },
    newMonsters: [
      'hippogriff',
      'harpy',
      'cougar',
      'swarm-of-quippers',
      'ankheg',
      'ghast',
      'gargoyle',
      'giant-boar'
    ],
    carriedOver: ['swarm-of-wasps', 'satyr', 'worg', 'giant-vulture'],
    boss: 'bandit-captain',
    bossName: 'CAPTAIN ROOK'
  },
  {
    chapter: 6,
    title: 'IDAHO FOOTHILLS',
    route: { seed: 829101006, miles: 47, gainFeet: 1950, terrain: 'rolling' },
    newMonsters: [
      'ogre-zombie',
      'swarm-of-poisonous-snakes',
      'grick',
      'griffon',
      'green-dragon-wyrmling',
      'will-o-wisp',
      'giant-elk',
      'green-hag'
    ],
    carriedOver: ['hippogriff', 'giant-boar', 'swarm-of-quippers', 'ghast'],
    boss: 'bearded-devil',
    bossName: 'GORRATH'
  },
  {
    chapter: 7,
    title: 'EASTERN HIGHLANDS',
    route: { seed: 829101007, miles: 50, gainFeet: 1400, terrain: 'rolling' },
    newMonsters: [
      'knight',
      'winter-wolf',
      'phase-spider',
      'mammoth',
      'owlbear',
      'saber-toothed-tiger',
      'wight',
      'air-elemental'
    ],
    carriedOver: ['green-dragon-wyrmling', 'ogre-zombie', 'swarm-of-poisonous-snakes', 'green-hag'],
    boss: 'barbed-devil',
    bossName: 'SKARR'
  },
  {
    chapter: 8,
    title: 'ROCKY MOUNTAIN APPROACH',
    route: { seed: 829101008, miles: 53, gainFeet: 2250, terrain: 'mountain' },
    newMonsters: [
      'hill-giant',
      'unicorn',
      'xorn',
      'wraith',
      'chimera',
      'mage',
      'shield-guardian',
      'assassin'
    ],
    carriedOver: ['mammoth', 'owlbear', 'knight', 'phase-spider'],
    boss: 'stone-giant',
    bossName: 'BRANNOC'
  },
  {
    chapter: 9,
    title: 'DRAGONMIRE ASCENT',
    route: { seed: 829101009, miles: 57, gainFeet: 3150, terrain: 'mountain' },
    newMonsters: [
      'tyrannosaurus-rex',
      'hezrou',
      'frost-giant',
      'bone-devil',
      'aboleth',
      'gynosphinx',
      'archmage',
      'adult-brass-dragon'
    ],
    carriedOver: ['wraith', 'unicorn', 'mage', 'hill-giant'],
    boss: 'nalfeshnee',
    bossName: 'MURROW-OF-DREAMS'
  },
  {
    chapter: 10,
    title: 'THE FINAL DESCENT',
    route: { seed: 829101010, miles: 60, gainFeet: 2350, terrain: 'mountain' },
    newMonsters: [
      'rakshasa',
      'purple-worm',
      'adult-bronze-dragon',
      'adult-silver-dragon',
      'adult-gold-dragon',
      'balor',
      'pit-fiend',
      'ancient-copper-dragon'
    ],
    carriedOver: ['adult-brass-dragon', 'hezrou', 'bone-devil', 'gynosphinx'],
    boss: 'ancient-blue-dragon',
    bossName: 'VHARROK'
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
