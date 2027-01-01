// Inns: the Adventure's rest stops. Each chapter has one every 10–15 miles and one a mile
// before the chapter boss. Riding past an inn rests you to full HP and opens its market.
// Falling to 0 HP never costs miles: you ride on from where you fell.
//
// Saved as s.inn = { chapter, mile }: the last inn reached (mile 0 = the chapter's start).
import { chapterMiles } from '/api/cycle-quest?asset=chapters.js';

// Inn names per chapter, in road order; the last is the inn before the boss. Edit freely.
export const INN_NAMES = Object.freeze({
  1: ['The Gull & Anchor', 'Saltwind House', 'The Last Lantern'],
  2: ['The Pinecone', 'Emberwood Lodge', 'The Hollow Tree'],
  3: ['The Ferryman', 'Canyon Rest', 'The Serpent’s Coil', 'The Bridge Inn'],
  4: ['The Shepherd’s Fire', 'Highland Hearth', 'The Frozen Flagon', 'Crown Pass Inn'],
  5: ['The Bog Lamp', 'The Sunken Bell', 'Mirewatch', 'The Ember & Ash', 'The Dragon’s Doorstep']
});

const half = mile => Math.round(mile * 2) / 2;

// The chapter's inns: [{ mile, name }], in road order. About every 12 miles, then one a mile
// before the boss.
export function chapterInns(chapter) {
  const length = chapterMiles(chapter);
  if (!length) return [];
  const legs = Math.max(1, Math.round(length / 12)),
    names = INN_NAMES[chapter] || [];
  const miles = [];
  for (let k = 1; k < legs; k++) miles.push(half((length * k) / legs));
  miles.push(length - 1);
  return miles.map((mile, i) => ({
    mile,
    name: names[i] || (i === miles.length - 1 ? 'The Last Inn' : 'Roadside Inn')
  }));
}

// The inn ridden past between two mile marks (the furthest one if several), or null.
export function innPassed(chapter, from, to) {
  if (!(to > from)) return null;
  return (
    chapterInns(chapter)
      .filter(inn => inn.mile > from && inn.mile <= to)
      .at(-1) || null
  );
}

// The next inn ahead, for the HUD: { mile, name } or null.
export function nextInn(chapter, miles) {
  return chapterInns(chapter).find(inn => inn.mile > miles) || null;
}
