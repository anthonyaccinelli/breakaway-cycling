// The Bestiary: every creature of the five chapters, the two mini-bosses and the summit bosses.
// A creature's card unlocks the first time it is defeated and keeps how many times, the best
// watts hit while fighting it, and when it was first beaten. Art comes from monsters.js; an
// undrawn creature shows a blank card until its art arrives.
//
// Saved as s.bestiary = { [id]: { n, peak, first } }: n wins, peak watts, first (ms since epoch).
import { CHAPTERS } from '/api/cycle-quest?asset=chapters.js';
import { MONSTERS } from '/api/cycle-quest?asset=monsters.js';
import { SUMMIT_BOSSES } from '/api/cycle-quest?asset=combat.js';

// One line of lore per creature. Edit freely; keep each under about 90 characters.
export const LORE = Object.freeze({
  // Chapter 1 · Coastal Beginnings
  hawk: 'Rides the onshore wind above the Saltmarch and dives on anything slower than it.',
  raven: 'Remembers every face on the road. Holds a grudge longer than the coast holds fog.',
  bat: 'Roosts in the sea caves and comes out when the headlights do.',
  wolf: 'Runs the tree line beside the rider, waiting for the legs to go.',
  crab: 'Sideways, stubborn, and very sure the beach belongs to it.',
  'giant-shark': 'Follows the coast road from just offshore. Nobody knows how it keeps up.',
  octopus: 'Eight arms, one plan: take your bottle cage.',
  merfolk: 'Guards the tide pools and sings the wrong directions to travelers.',
  bandit: 'Captain of the coast road. Flips a stolen crown and hates to lose a race.',
  // Chapter 2 · The Emberwood
  owlbear: 'Half owl, half bear, all bad temper. Hunts by the light of the Emberwood moon.',
  basilisk: 'Basks on warm ash. Do not meet its eyes; meet its pace.',
  boar: 'Charges anything that moves through the ferns. Including you.',
  scorpion: 'Hides under loose bark and strikes at spinning spokes.',
  goat: 'Butts heads with anything on its hill, bikes included.',
  'murder-bear': 'Somebody’s teddy bear, once. Nobody asks about the knife.',
  'giant-eagle': 'Wings wider than a pickup. Rules the treetops and the wind above them.',
  'giant-scorpion': 'The scorpion that ate the other scorpions.',
  ironhoof: "Chained to the King's prison wagon and made to fight. Free now, and he keeps his word.",
  // Chapter 3 · Serpent Canyon
  griffon: 'Nests in the canyon walls and swoops on riders who climb too slow.',
  harpy: 'Shrieks down the river gorge. Earplugs do not help.',
  zombie: 'Shuffles along the old wagon ruts, still headed west.',
  'hill-giant': 'Throws rocks, mostly at nothing. Sometimes at you.',
  cougar: 'Silent on the canyon rim until it is not.',
  hippogriff: 'Griffmane’s gentler cousin. Gentler is relative.',
  ghast: 'A Brainrotter with a hunger it remembers. Smells worse than a long ride.',
  heatgrouch: 'Baked on red rock all day, and it blames you for the weather.',
  'giant-poisonous-snake': 'A rattler as long as your bike. Sleeps on hot red rock and wakes up angry.',
  'bearded-devil': 'Gorrath. Carries a saw-toothed glaive and a scroll it should not have.',
  'animated-armor': 'Sir Callum’s empty armor, still holding the road. Steady blows win long fights.',
  // Chapter 4 · The Frostcrown
  troll: 'Regrows what you take from it. Keep the pressure on.',
  mammoth: 'A walking hillside of fur and tusk. Does not move for bikes.',
  wraith: 'Drifts through the high passes when the light goes thin.',
  'saber-toothed-tiger': 'Older than the mountains it hunts in, and just as hard.',
  'frost-giant': 'Brings the blizzard with it and leaves it behind.',
  'winter-wolf': 'Its breath freezes the road under your tires.',
  'ice-troll': 'A Gruntroll that moved into the glacier. Regrows ice where it loses flesh.',
  'snow-tiger': 'White on white. You see the teeth first.',
  'ice-devil': 'Skarr. Shoots shards of ice and hates warm blood.',
  'stone-giant': 'Brannoc, taller than a church. Lets no one through who has not earned it.',
  // Chapter 5 · Dragonmire
  'green-dragon-wyrmling': 'Small for a dragon. Still a dragon.',
  hydra: 'Cut off one head and two argue about what to do next.',
  gargoyle: 'Sits on the ruins pretending to be a statue. It is a bad actor.',
  'bone-devil': 'All ribs and stinger. Counts your heartbeats.',
  'adult-gold-dragon': 'Proud, old and brilliant. Respects a rider who will not quit.',
  'adult-brass-dragon': 'Talks the whole fight. Loves the sound of its own roar.',
  'adult-silver-dragon': 'Rides the cold air above the mire. Strikes like a hailstorm.',
  'obsidian-gargoyle': 'A Gargrowl carved from volcanic glass. Sharper than it looks.',
  'ancient-blue-dragon': 'Vharrok. Blue scales, a horn like a lightning rod, eyes like wagon wheels.',
  // Summit bosses
  'lifted-dually': 'A pickup with a lift kit and no patience for bikes. Owns the shoulder.',
  oni: 'A mountain ogre with an iron club and a love of steep roads.',
  'silver-dragon-wyrmling': 'A young silver dragon that guards a summit it calls its own.',
  kraken: 'Rose out of the lake at the top of the climb. Nobody expected that.',
  'ancient-green-dragon': 'The oldest thing in the forest, and it knows every way up.',
  'young-bronze-dragon': 'Loves storms, sea cliffs and a fight at the top of a hill.',
  doppelganger: 'Looks exactly like you. Rides exactly like you. Mostly.',
  behir: 'A dozen legs and a lightning breath. Coils around the summit sign.',
  remorhaz: 'Burrows up through the snow, glowing red hot.',
  roc: 'A bird big enough to carry off a team car.',
  'storm-giant': 'Lives in the clouds over the peak. Throws lightning for fun.',
  wyvern: 'A dragon’s angry cousin with a poison tail.'
});

const byId = new Map(MONSTERS.map(m => [m.id, m]));
// Foes made in combat.js rather than listed in monsters.js.
const EXTRA_NAMES = { 'lifted-dually': 'Lifted Dually' };
const title = text =>
  String(text)
    .toLowerCase()
    .replace(/(^|[\s-])\S/g, c => c.toUpperCase());

// Every card in order: chapter by chapter (roster, mini-boss, chapter boss), then the summit
// bosses. { id, name, section, kind: 'monster' | 'mini' | 'boss' | 'summit', lore }.
export function bestiaryEntries() {
  const out = [],
    seen = new Set();
  const add = (id, section, kind, name) => {
    name ||= byId.get(id)?.name || EXTRA_NAMES[id];
    if (seen.has(id) || !name) return;
    seen.add(id);
    out.push({ id, name, section, kind, lore: LORE[id] || '' });
  };
  for (const c of CHAPTERS) {
    const section = 'CHAPTER ' + c.chapter + ' \xB7 ' + c.title;
    for (const id of c.newMonsters) add(id, section, 'monster');
    if (c.miniBoss) add(c.miniBoss.id, section, 'mini', title(c.miniBoss.name));
    add(c.boss, section, 'boss', title(c.bossName));
  }
  for (const id of SUMMIT_BOSSES) add(id, 'SUMMIT BOSSES', 'summit');
  return out;
}

// The creatures a finished fight defeated: [{ id, kind }]. A group fight counts the ones at
// 0 HP (all of them on a win); any other fight counts its one foe on a win.
export function defeatedFoes(battle, win) {
  if (!battle) return [];
  const kind = battle.kind === 'boss' && battle.mini ? 'mini' : battle.kind;
  if (Array.isArray(battle.enemies) && battle.enemies.length)
    return battle.enemies.filter(e => e && (win || e.hp <= 0) && e.id).map(e => ({ id: e.id, kind }));
  return win && battle.monsterId ? [{ id: battle.monsterId, kind }] : [];
}

// Adds the defeated foes to the book (in place) and returns the ids seen for the first time.
export function recordDefeats(book, foes, { peak = 0, when = Date.now() } = {}) {
  const fresh = [];
  const watts = Math.max(0, Math.round(Number(peak) || 0));
  for (const { id } of foes) {
    if (!LORE[id]) continue;
    const entry = book[id];
    if (!entry) {
      book[id] = { n: 1, peak: watts, first: when };
      fresh.push(id);
    } else {
      entry.n = Math.min(1e6, (entry.n || 0) + 1);
      entry.peak = Math.max(entry.peak || 0, watts);
    }
  }
  return [...new Set(fresh)];
}

export function bestiaryCount(book) {
  const all = bestiaryEntries();
  return { found: all.filter(e => book?.[e.id]).length, total: all.length };
}

export function validBestiary(book) {
  return (
    !!book &&
    typeof book === 'object' &&
    !Array.isArray(book) &&
    Object.keys(book).length <= 500 &&
    Object.values(book).every(
      e =>
        e &&
        typeof e === 'object' &&
        Number.isInteger(e.n) &&
        e.n >= 1 &&
        Number.isFinite(e.peak) &&
        e.peak >= 0 &&
        Number.isFinite(e.first)
    )
  );
}

// How big a win is, for picking a ride's headline: chapter boss > mini-boss > summit boss >
// monster, then the tougher monster.
export function defeatRank(foe) {
  const base = { boss: 4000, mini: 3000, summit: 2000 }[foe.kind] || 1000;
  return base + (byId.get(foe.id)?.tier || 0);
}
