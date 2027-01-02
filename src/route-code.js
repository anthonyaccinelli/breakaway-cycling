// The route seed a ride ends with (owner, Jan 1: "at the end of a ride, give a route seed that can be
// shared"). One short text holds everything a generated route is made from - the game, the hills'
// seed, distance, terrain, climbing, and where on the world map it goes - so whoever pastes it into
// the same game gets the same road, with nothing to look up. Letters and digits that are easy to
// mistake are read as each other (O as 0, I and L as 1), and a mistyped one is caught.
// Classic's own 9-digit numbers still work in its seed box.

const DIGITS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const GAMES = ['classic', 'spindlkin', 'pedalborn'];
const GAME_NAMES = { classic: 'Classic', spindlkin: 'Spindlkin', pedalborn: 'Pedalborn' };
const TERRAINS = ['flat', 'rolling', 'mountain', 'punchy'];
const EFFORTS = [0.55, 1, 1.35];
const MODES = ['stay', 'journey', 'epic'];
const PLACES = ['coast', 'forest', 'desert', 'mountain', 'lair'];
// Goes up if the way a game draws its hills ever changes, so an old seed says so instead of
// drawing a different road.
const VERSION = 1;

const whole = (n, most) => Number.isInteger(n) && n >= 0 && n <= most;
const check = bits => {
  let h = 0x811c9dc5;
  for (const b of bits) h = Math.imul(h ^ (b === '1' ? 49 : 48), 0x01000193);
  return ((h ^ (h >>> 13)) >>> 0) & 255;
};

/** The route's seed to share, like "1K7R-Q2MF-9XT4-1P", or null for a route that was not generated. */
export function routeCode(r) {
  if (!r) return null;
  const miles = r.endless ? 0 : Math.round(Number(r.miles) * 100),
    gain = r.gainFeet === null || r.gainFeet === undefined ? null : Math.round(Number(r.gainFeet)),
    fields = [
      [VERSION, 2],
      [GAMES.indexOf(r.game), 2],
      [TERRAINS.indexOf(r.terrain), 2],
      [EFFORTS.indexOf(r.effort ?? 1), 2],
      [MODES.indexOf(r.mode ?? 'stay'), 2],
      [PLACES.indexOf(r.place ?? 'forest'), 3],
      [r.endless ? 1 : 0, 1],
      [gain === null ? 0 : 1, 1],
      [r.seed, 30],
      ...(r.endless ? [] : [[miles, 17]]),
      ...(gain === null ? [] : [[gain, 18]])
    ];
  if (!r.endless && !(miles > 0)) return null;
  if (!fields.every(([n, size]) => whole(n, 2 ** size - 1))) return null;
  let bits = fields.map(([n, size]) => n.toString(2).padStart(size, '0')).join('');
  bits += check(bits).toString(2).padStart(8, '0');
  bits = bits.padEnd(Math.ceil(bits.length / 5) * 5, '0');
  return bits
    .match(/.{5}/g)
    .map(b => DIGITS[parseInt(b, 2)])
    .join('')
    .replace(/(.{4})(?=.)/g, '$1-');
}

/** A Pedalborn route's seed: what it was made from, and where on the map it was laid. Story, GPX and
 *  catalogue routes have none. */
export function questRouteCode(r) {
  if (!r?.recipe || !r.world || r.storyChapter || r.catalogueId) return null;
  return routeCode({
    game: 'pedalborn',
    terrain: r.terrain,
    seed: r.seed,
    miles: r.recipe.miles,
    gainFeet: r.endless ? null : r.recipe.gainFeet,
    endless: !!r.endless,
    mode: r.world.mode,
    place: PLACES[r.world.start - 1]
  });
}

const tidy = text =>
  String(text ?? '')
    .toUpperCase()
    .replace(/[\s\u2010-\u2015-]/g, '')
    .replace(/O/g, '0')
    .replace(/[IL]/g, '1');
/** Long enough to be one of these, rather than one of Classic's numbers (10 digits at most). */
export const looksLikeRouteCode = text => tidy(text).length > 10;

/** What a shared seed holds, or { error } in words for the rider. `game`: the game it is pasted in. */
export function readRouteCode(text, game) {
  const bad = { error: 'That route seed is not right. Check it and paste it again.' },
    code = tidy(text);
  if (!/^[0-9A-HJKMNP-TV-Z]{11,18}$/.test(code)) return bad;
  const bits = [...code].map(c => DIGITS.indexOf(c).toString(2).padStart(5, '0')).join('');
  let at = 0;
  const take = size => parseInt(bits.slice(at, (at += size)), 2);
  const version = take(2),
    from = GAMES[take(2)],
    terrain = TERRAINS[take(2)],
    effort = EFFORTS[take(2)],
    mode = MODES[take(2)],
    place = PLACES[take(3)],
    endless = take(1) === 1,
    climbs = take(1) === 1,
    seed = take(30),
    miles = endless ? null : take(17) / 100,
    gainFeet = climbs ? take(18) : null,
    sum = check(bits.slice(0, at));
  if (at + 8 > bits.length || bits.length - at - 8 > 4 || take(8) !== sum || /1/.test(bits.slice(at))) return bad;
  if (version !== VERSION) return { error: 'That route seed is from another version of Spokebound.' };
  if (!from || !effort || !mode || !place || (!endless && !(miles > 0))) return bad;
  if (game && from !== game)
    return { error: 'That seed is a ' + GAME_NAMES[from] + ' route. Paste it in ' + GAME_NAMES[from] + '.' };
  return { game: from, terrain, effort, mode, place, endless, seed, miles, gainFeet };
}

/** Puts text on the clipboard. False if the browser would not. */
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const box = document.createElement('textarea');
    box.value = text;
    box.style.cssText = 'position:fixed;opacity:0';
    document.body.append(box);
    box.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      /* no clipboard here: the seed is on screen to copy by hand */
    }
    box.remove();
    return ok;
  }
}
