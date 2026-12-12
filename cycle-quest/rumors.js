// Rumors and secrets. Each rumor hints at a secret found by how you ride. Rumors arrive as a
// note at the start of a ride, on signposts along the road, and as tavern talk at inns.
// Finding a secret grants XP and a line in the Bestiary's Secrets page.
//
// Saved as s.rumors = { heard: [id], found: { id: ms }, days: ['YYYY-MM-DD'], nextSign }.
// The per-ride counters live in memory (track) and reset each ride.

export const RUMORS = Object.freeze([
  {
    id: 'steady-days',
    text: 'Secrets lie hidden for those who ride consistently.',
    secret: 'The Pilgrim’s Mark',
    hint: 'Ride five days in a row.'
  },
  {
    id: 'brave-minute',
    power: true, // asks for watts: never told on a descent, where the gears can't give them
    text: 'Great treasure waits for the brave who ride 150% FTP for 60 seconds.',
    secret: 'The Lionheart Medal',
    hint: 'Hold 150% of FTP for a full minute.'
  },
  {
    id: 'silver-wolf',
    text: 'The old wolf flees from those who spin past 110 rpm.',
    secret: 'The Silver Wolf’s Fang',
    hint: 'Spin above 110 rpm for a full minute.'
  },
  {
    id: 'endless-road',
    text: 'There is a cave that opens only to riders who never stop for an hour.',
    secret: 'The Cave of Echoes',
    hint: 'Pedal for an hour without stopping.'
  },
  {
    id: 'redds-crown',
    text: 'Redd’s lost crown lies where the coast road climbs steepest.',
    secret: 'Redd’s Lost Crown',
    hint: 'Ride Chapter 1’s steepest climb.'
  },
  {
    id: 'glass-sea',
    power: true, // asks for watts: never told on a descent, where the gears can't give them
    text: 'The Glass Sea glows for riders who reach 300% FTP, even for 10 seconds.',
    secret: 'The Glowing Shell',
    hint: 'Hold 300% of FTP for 10 seconds.'
  },
  {
    id: 'early-bird',
    text: 'The first light of morning blesses riders already on the road.',
    secret: 'The Dawn Feather',
    hint: 'Ride 20 minutes, starting before 7 a.m.'
  }
]);

// How a rumor reaches you.
export const RUMOR_FRAMES = Object.freeze({
  note: text => 'A note outside your door reads: “' + text + '”',
  sign: text => 'You pass a signpost. Someone has written: “' + text + '”',
  tavern: text => 'Tavern talk: “' + text + '”'
});
export const SIGN_EVERY_MILES = 8;
export const SECRET_XP_SHARE = 0.5; // of the current level's XP cost

export function rumorsFor(state) {
  const r = state.rumors && typeof state.rumors === 'object' ? state.rumors : {};
  r.heard = Array.isArray(r.heard) ? r.heard.filter(id => RUMORS.some(x => x.id === id)) : [];
  r.found = r.found && typeof r.found === 'object' && !Array.isArray(r.found) ? r.found : {};
  r.days = Array.isArray(r.days) ? r.days.filter(d => typeof d === 'string').slice(-14) : [];
  state.rumors = r;
  return r;
}

// The next rumor to tell: one not heard yet, else one heard but not yet found (so it keeps
// being whispered until found), else null.
// With { descending: true } a rumor that asks for power is left for later.
export function nextRumor(r, { descending = false } = {}) {
  const fits = x => !(descending && x.power);
  const fresh = RUMORS.find(x => fits(x) && !r.heard.includes(x.id) && !r.found[x.id]);
  if (fresh) return fresh;
  const open = RUMORS.filter(x => fits(x) && !r.found[x.id]);
  if (!open.length) return null;
  return open[(r.told = (r.told || 0) + 1) % open.length];
}
export function tellRumor(r, frame, options) {
  const rumor = nextRumor(r, options);
  if (!rumor) return null;
  if (!r.heard.includes(rumor.id)) r.heard.push(rumor.id);
  return RUMOR_FRAMES[frame](rumor.text);
}

const dayKey = date =>
  date.getFullYear() +
  '-' +
  String(date.getMonth() + 1).padStart(2, '0') +
  '-' +
  String(date.getDate()).padStart(2, '0');

// Marks today as a ride day; returns how many days in a row (ending today) have a ride.
export function markRideDay(r, now = new Date()) {
  const today = dayKey(now);
  if (r.days.at(-1) !== today) r.days = [...r.days, today].slice(-14);
  let streak = 0;
  for (let d = new Date(now); r.days.includes(dayKey(d)); d.setDate(d.getDate() - 1)) streak++;
  return streak;
}

// One second-ish step of the ride. track holds this ride's counters (reset each ride).
// input: { dt, effort, cadence, grade, chapter, adventure, steepest, streak, startHour,
//          rideSeconds }. Returns the rumors whose secrets were just found.
export function tickSecrets(r, track, input) {
  const { dt = 0, effort = 0, cadence = 0, grade = 0 } = input;
  if (!(dt > 0)) return [];
  const hold = (key, ok) => (track[key] = ok ? (track[key] || 0) + dt : 0);
  const pedaling = effort > 0 && cadence > 0;
  hold('brave', effort >= 1.5);
  hold('spin', cadence >= 110);
  hold('glass', effort >= 3);
  // An hour without stopping: a pause of up to 5 s is forgiven.
  track.gap = pedaling ? 0 : (track.gap || 0) + dt;
  track.nonstop = track.gap > 5 ? 0 : (track.nonstop || 0) + (pedaling ? dt : 0);
  hold(
    'crown',
    input.adventure && input.chapter === 1 && input.steepest >= 2 && grade >= input.steepest * 0.85
  );
  const found = [];
  const check = (id, ok) => {
    if (ok && !r.found[id]) {
      r.found[id] = Date.now();
      found.push(RUMORS.find(x => x.id === id));
    }
  };
  check('steady-days', (input.streak || 0) >= 5);
  check('brave-minute', track.brave >= 60);
  check('silver-wolf', track.spin >= 60);
  check('endless-road', track.nonstop >= 3600);
  check('redds-crown', track.crown >= 10);
  check('glass-sea', track.glass >= 10);
  check('early-bird', input.startHour < 7 && (input.rideSeconds || 0) >= 1200);
  return found;
}

// The steepest grade on a route (percent), from its points [{ d, e }].
export function steepestGrade(route) {
  const pts = Array.isArray(route?.points) ? route.points : [];
  let max = 0;
  for (let i = 1; i < pts.length; i++) {
    const run = pts[i].d - pts[i - 1].d;
    if (run >= 50) max = Math.max(max, ((pts[i].e - pts[i - 1].e) / run) * 100);
  }
  return max;
}
