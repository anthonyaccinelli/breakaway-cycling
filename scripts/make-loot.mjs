// Writes src/ride-loot-items.js: the 1,000 loot items (owner, Dec 28 2026). Seeded, so it always writes
// the same list. A rider's save holds item numbers: once this list is live, change an item in place and
// add new ones at the end. Never reorder or remove one.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

let seed = 20261228;
const random = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = list => list[Math.floor(random() * list.length)];

// effect: [Rare from, to], [Epic from, to], [Legendary from, to]
const RANGE = {
  dmg: [4, 8, 9, 14, 16, 25], boss: [5, 9, 10, 16, 18, 30], climb: [8, 14, 16, 24, 28, 45], sprint: [10, 16, 18, 28, 32, 60],
  tempo: [6, 10, 12, 18, 20, 35], crit: [3, 5, 6, 9, 10, 16], critdmg: [15, 30, 35, 60, 75, 150], execute: [10, 18, 20, 32, 40, 80],
  opener: [10, 18, 20, 30, 35, 60], combo: [1, 2, 2.5, 3.5, 4, 7], berserk: [12, 20, 24, 38, 45, 100], burn: [5, 9, 10, 16, 18, 35],
  poison: [5, 9, 10, 16, 18, 32], bleed: [8, 14, 16, 24, 30, 50], shock: [1, 2, 2.5, 4, 5, 9], doom: [5, 8, 9, 14, 16, 30],
  ambush: [3, 5, 6, 10, 12, 25], thorns: [1, 2, 2.5, 4, 5, 10],
  hp: [5, 9, 10, 16, 18, 30], dr: [3, 5, 6, 9, 10, 18], shield: [6, 10, 12, 18, 22, 40], ward: [3, 5, 6, 9, 10, 18],
  dodge: [3, 6, 7, 11, 12, 22], lastdr: [8, 14, 16, 24, 30, 50], steal: [1, 1.5, 2, 3, 4, 7], regen: [0.5, 1, 1.2, 1.8, 2, 4],
  healing: [8, 14, 16, 24, 30, 50], wind: [15, 25, 30, 45, 60, 100], ice: [5, 8, 9, 13, 15, 25], weaken: [10, 16, 18, 26, 30, 50],
  freeze: [1.5, 2.5, 3, 4, 5, 9],
  stam: [6, 10, 12, 18, 20, 40], stamregen: [10, 18, 20, 32, 40, 90], stagger: [6, 10, 12, 18, 22, 40], jobs: [5, 8, 10, 14, 18, 30],
  meter: [8, 14, 16, 24, 30, 60], coins: [8, 14, 16, 24, 30, 60], xp: [3, 5, 6, 9, 10, 20], lure: [20, 30, 40, 60, 100, 150],
  gentle: [10, 15, 20, 30, 40, 70], friend: [20, 30, 40, 60, 80, 150], find: [5, 8, 10, 14, 18, 35]
};
// What each slot is best known for: about half of its items lead with one of these.
const THEME = {
  frame: ['hp', 'dr', 'shield', 'lastdr', 'wind'], wheels: ['dmg', 'boss', 'opener', 'execute', 'combo'],
  saddle: ['stam', 'stamregen', 'regen', 'ward', 'tempo'], tires: ['dr', 'dodge', 'climb', 'thorns', 'ice'],
  handlebars: ['crit', 'critdmg', 'bleed', 'jobs', 'stagger'], helmet: ['healing', 'xp', 'find', 'lure', 'meter'],
  gloves: ['burn', 'shock', 'ice', 'poison', 'bleed'], tunic: ['hp', 'shield', 'climb', 'steal', 'thorns'],
  shoes: ['sprint', 'dodge', 'ambush', 'freeze', 'doom'], socks: ['stamregen', 'regen', 'coins', 'gentle', 'friend']
};
const SLOTS = Object.keys(THEME), ALL = Object.keys(RANGE);
// The two effects that would do nothing for most rides unless something else comes with them.
const DRAW = { dmg: ['hp', 'dr', 'healing'], boss: ['hp', 'dr'], sprint: ['healing', 'hp'], critdmg: ['hp', 'dr'], berserk: ['hp', 'healing'], execute: ['healing', 'dr'], doom: ['dr', 'healing'], hp: ['dmg'], dr: ['dmg'], shield: ['healing'], steal: ['hp', 'dmg'], burn: ['healing', 'dr'] };
const round = (n, small) => (small ? Math.round(n * 10) / 10 : Math.round(n));
const small = e => RANGE[e][0] < 3;
const roll = (e, r, k = 1) => {
  const a = RANGE[e][r * 2], b = RANGE[e][r * 2 + 1];
  return round((a + (b - a) * random()) * k, small(e));
};
// Per slot: 50 Rare, 33 Epic, 17 Legendary. 10 slots x 100 = 1,000.
const COUNT = [50, 33, 17];
const seen = new Set(), items = [];
function make(slot, r, n) {
  const lead = random() < 0.55 ? pick(THEME[slot]) : pick(ALL);
  const bonus = { [lead]: roll(lead, r) };
  const more = count => {
    while (count > 0) { const e = pick(ALL); if (bonus[e] == null) { bonus[e] = roll(e, r, 0.7); count--; } }
  };
  if (r === 0 && n % 4 === 0) more(1);
  if (r === 1) more(1);
  // Epics: every sixth is a gamble, half as strong again with something taken away.
  if (r === 1 && n % 6 === 0) cursed(bonus, r, 1.5);
  if (r === 2) {
    if (n % 4 === 0) cursed(bonus, r, 1.8), more(1); // one in four pushes hardest, at a price
    else if (n % 4 === 1) bonus[lead] = roll(lead, r, 1.5); // one bonus, half as strong again
    else more(2);
  }
  return bonus;
}
function cursed(bonus, r, k) {
  const e = pick(Object.keys(DRAW));
  for (const x of Object.keys(bonus)) delete bonus[x];
  bonus[e] = roll(e, r, k);
  bonus[pick(DRAW[e])] = -(r === 2 ? 15 + Math.round(random() * 15) : 8 + Math.round(random() * 7));
}
for (let r = 0; r < 3; r++)
  for (let n = 0; n < COUNT[r]; n++)
    for (const slot of SLOTS) {
      let b, key;
      do { b = make(slot, r, n); key = slot + JSON.stringify(b); } while (seen.has(key));
      seen.add(key);
      items.push([slot, r, b]);
    }
const lines = items.map(([s, r, b], i) => `  ['${s}', ${r}, {${Object.entries(b).map(([k, v]) => k + ': ' + v).join(', ')}}]${i < items.length - 1 ? ',' : ''} // ${i + 1}`);
writeFileSync(fileURLToPath(new URL('../src/ride-loot-items.js', import.meta.url)),
`/* The 1,000 loot items: [slot, rarity (0 Rare, 1 Epic, 2 Legendary), bonuses]. The number at the end of a
 * line is the item's id, and riders' saves hold those ids: edit an item in place and add new ones at the
 * end, but never reorder or remove one. What each bonus does is in ride-loot.js. First written by
 * scripts/make-loot.mjs. */
globalThis.RIDE_LOOT_ITEMS = [
${lines.join('\n')}
];
`);
console.log(items.length, 'items');
