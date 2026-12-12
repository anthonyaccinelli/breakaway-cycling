// Real parties (Dec 12): the rules for riding with friends over the network, kept apart from
// game.js so they can be tested. party-transport.js carries the messages; game.js plays them.
//
// Who decides what:
// - Each rider's own game: their watts, cadence, HP outside fights, and where they are on the
//   route. Sent to the others 4 times a second ('rider').
// - The host's game: the story and the route (chapter, miles, scenes, choices), every fight
//   (enemy HP, who is hit, who is down) and the segment jerseys. Sent as 'place' (once a
//   second, and the route on join) and 'fight' (4 times a second in a fight, once at its end).
// - A guest's game follows the host's: it rides the host's route, shows the host's scenes and
//   fights, and keeps everything it earns (XP, coins, items, Bestiary). Its own story place
//   (chapter, miles, route, scenes seen) is set aside on join and put back on leave.

export const PARTY_SEND_MS = 250;
export const PLACE_SEND_MS = 1000;
export const RIDER_STALE_MS = 6000;
// The two teammate slots on the field and the road (their colours are the preview's).
export const MATE_SLOTS = Object.freeze(['a', 'b']);

// A guest's own story place: kept out of the party ride and saved untouched.
export const PLACE_KEYS = Object.freeze([
  'mode',
  'chapter',
  'miles',
  'route',
  'routeMiles',
  'story',
  'chapterEncounter',
  'nextEncounter',
  'battle',
  'boss',
  'bossWarmupReady',
  'summitsDone',
  'pendingSummit',
  'summitDoneEnd',
  'spireRun',
  'inn',
  'minis',
  'freeroamChapter',
  'freeroamTier',
  'workoutRun'
]);
const copy = v => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
export function pickPlace(state) {
  const place = {};
  for (const k of PLACE_KEYS) place[k] = copy(state[k]);
  return place;
}
// The save with the guest's own place in it (what goes to storage while in a party).
export function withPlace(state, place) {
  const out = { ...state };
  for (const k of PLACE_KEYS) {
    if (place[k] === undefined) delete out[k];
    else out[k] = copy(place[k]);
  }
  return out;
}

const num = (v, lo, hi, d = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d;
};
// A teammate's report, trusted only for shape: names and numbers within sane bounds.
export function cleanRider(d, at = Date.now()) {
  if (!d || typeof d !== 'object') return null;
  return {
    name:
      String(d.name || 'RIDER')
        .replace(/[<>&"]/g, '')
        .slice(0, 16) || 'RIDER',
    level: Math.round(num(d.level, 1, 99, 1)),
    ftp: Math.round(num(d.ftp, 50, 600, 200)),
    watts: Math.round(num(d.watts, 0, 3000)),
    cadence: Math.round(num(d.cadence, 0, 250)),
    hp: num(d.hp, 0, 100000, 100),
    hpMax: num(d.hpMax, 1, 100000, 100),
    routeM: num(d.routeM, 0, 1e7),
    speed: num(d.speed, 0, 40),
    running: !!d.running,
    down: !!d.down,
    at
  };
}
export const riderFresh = (r, now = Date.now()) => !!r && now - r.at < RIDER_STALE_MS;
// Where a teammate is now: their last report moved on by their speed (at most 2 s).
export function riderMeters(r, now = Date.now()) {
  if (!r) return 0;
  const ahead = r.running ? r.speed * Math.min(2, Math.max(0, (now - r.at) / 1000)) : 0;
  return r.routeM + ahead;
}

// The band, for the rider behind: free up to band.free metres behind the leader, then 1% faster
// per 10 m over, up to +30% (three times as strong, plus 5%, while regrouping after a segment).
// Past band.stretch they bridge: jump up to band.free behind. Off inside segments.
export function bandFor(behindLeader, band, { segment = false, regrouping = false } = {}) {
  if (segment || !(behindLeader > band.free)) return { factor: 1, bridge: false };
  if (behindLeader > band.stretch) return { factor: 1, bridge: true };
  let boost = Math.min(band.maxBoost, ((behindLeader - band.free) / 10) * band.per10m);
  if (regrouping) boost = Math.min(band.maxBoost, boost * 3 + 0.05);
  return { factor: 1 + boost, bridge: false };
}

// A fight as sent to guests: the battle as the host has it (no tech bookkeeping), each
// rider's HP and who is down.
export function fightMessage(battle, hp, down) {
  if (!battle) return null;
  const { tech, ...rest } = battle;
  return { battle: copy(rest), hp: { ...hp }, down: { ...down } };
}
