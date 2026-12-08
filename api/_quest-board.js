// The Spire leaderboard (Cycle Quest endgame). Riders post their best Spire floor; the board
// only takes riders with a tested FTP, and checks every run against it:
// - a ramp test in Coach in the last 8 weeks (Coach syncs it to the account), and
// - the board FTP is the higher of that test and 95% of the rider's best 20 minutes, also
//   synced by Coach, so an easy test loses to the rider's own ride history;
// - the run's Cycle Quest FTP may not be below the board FTP (enemy HP is set by it);
// - a 20-minute run averaging over 115% of the board FTP means the FTP is stale or low:
//   it is kept off the board until the rider tests again;
// - a new best can be at most three floors above the last posted one (one run's best climb).
// Nothing stops a determined cheater in a browser game; this stops the easy ways.
//
// Riders are known by their Cycle Quest cloud-save code (stored only as its hash, like cloud
// saves), since Ride Breakaway has no sign-in. Coach's ramp tests and 20-minute estimate are
// read by the game from the same browser and sent with the run.
//
// Setup (once): run database/cycle-quest-leaderboard.sql in Supabase. Uses the same
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY as cloud saves.
import { cloudConfig, hashCode, validCode } from './_quest-cloud.js';

const TABLE = 'cycle_quest_leaderboard';
export const BOARD = Object.freeze({
  testDays: 56,
  maxEffort: 1.15,
  minRunShare: 0.95,
  maxClimb: 3,
  top: 50,
  nameMax: 20
});
const DAY = 86400000;

export function cleanName(name) {
  const text = String(name ?? '')
    .normalize('NFKC')
    .replace(/[^\p{L}\p{N} ._\-']/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, BOARD.nameMax);
  return text.length >= 2 ? text : '';
}

// The FTP a run is judged against: the latest ramp test from the last 8 weeks, or the
// rider's 20-minute estimate if that is higher.
export function boardFTP(tests, estimate, now = Date.now()) {
  const recent = (Array.isArray(tests) ? tests : [])
    .filter(
      t =>
        t &&
        t.protocol === 'ramp' &&
        Number.isInteger(t.ftp) &&
        t.ftp >= 50 &&
        t.ftp <= 700 &&
        now - Date.parse(t.date) <= BOARD.testDays * DAY &&
        Date.parse(t.date) <= now + DAY
    )
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  if (!recent.length) return null;
  const est = Number.isFinite(estimate?.ftp) && estimate.ftp <= 700 ? Math.round(estimate.ftp) : 0;
  const test = recent[0];
  return { ftp: Math.max(test.ftp, est), tested: test.ftp, testedAt: test.date, estimate: est || null };
}

// Checks one run; returns null when it may go on the board, else the reason.
export function judgeRun(run, board, previous) {
  if (!board) return 'Take the ramp FTP test in Coach first (it counts for 8 weeks).';
  if (!Number.isInteger(run.floor) || run.floor < 1 || run.floor > 100000) return 'That floor is not valid.';
  if (!(run.seconds >= 60 && run.seconds <= 1260)) return 'That run is not a Spire run.';
  if (!(run.ftp >= board.ftp * BOARD.minRunShare))
    return (
      'Your Cycle Quest FTP (' +
      Math.round(run.ftp) +
      ' W) is below your tested FTP (' +
      board.ftp +
      ' W). Set it in Cycle Quest and climb again.'
    );
  if (!(run.watts > 0) || run.watts > board.ftp * BOARD.maxEffort)
    return (
      'That run averaged ' +
      Math.round((run.watts / board.ftp) * 100) +
      '% of your FTP for the whole climb, so your FTP looks out of date. Retest in Coach to post it.'
    );
  if (previous && run.floor > previous.floor + BOARD.maxClimb)
    return 'A run climbs at most ' + BOARD.maxClimb + ' floors past your posted best.';
  return null;
}

function headersFor(config) {
  return {
    apikey: config.key,
    ...(config.key.startsWith('sb_') ? {} : { Authorization: 'Bearer ' + config.key }),
    'Content-Type': 'application/json'
  };
}

// action: 'top' (GET) or 'submit' (POST with the rider's save code and run).
export async function handleBoard(action, { body } = {}, { config = cloudConfig(), fetchImpl = fetch } = {}) {
  if (!config) return [503, { error: 'The leaderboard is not set up on this server yet.' }];
  const headers = headersFor(config),
    rows = config.url + '/rest/v1/' + TABLE;
  try {
    if (action === 'top') {
      const r = await fetchImpl(
        rows +
          '?select=name,floor,ftp,tested_at,cleared_at&order=floor.desc,cleared_at.asc&limit=' +
          BOARD.top,
        { headers }
      );
      if (!r.ok) throw Error('read ' + r.status);
      return [200, { entries: await r.json() }];
    }
    if (action !== 'submit') return [400, { error: 'Unknown leaderboard action.' }];
    if (!validCode(body?.code))
      return [400, { error: 'Turn on cloud save (Character → Cloud save) to post Spire floors.' }];
    const hash = hashCode(body.code);
    const name = cleanName(body?.name);
    if (!name) return [400, { error: 'Pick a leaderboard name (2–20 letters or numbers).' }];
    const run = {
      floor: Number(body?.floor),
      watts: Number(body?.watts),
      seconds: Number(body?.seconds),
      ftp: Number(body?.ftp)
    };
    const board = boardFTP(
      Array.isArray(body?.tests) ? body.tests.slice(-24) : [],
      body?.estimate && typeof body.estimate === 'object' ? body.estimate : null
    );
    const current = await fetchImpl(rows + '?select=floor&code_hash=eq.' + hash, { headers });
    if (!current.ok) throw Error('read ' + current.status);
    const previous = (await current.json())[0] || null;
    const why = judgeRun(run, board, previous);
    if (why) return [422, { error: why }];
    if (previous && run.floor <= previous.floor) {
      // Not a new best: only the name may change.
      await fetchImpl(rows + '?code_hash=eq.' + hash, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ name })
      });
      return [200, { ok: true, best: previous.floor, improved: false }];
    }
    const written = await fetchImpl(rows + '?on_conflict=code_hash', {
      method: 'POST',
      headers: { ...headers, Prefer: 'resolution=merge-duplicates,return=representation' },
      body: JSON.stringify({
        code_hash: hash,
        name,
        floor: run.floor,
        ftp: board.ftp,
        tested_at: board.testedAt,
        watts: Math.round(run.watts),
        cleared_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
    });
    if (!written.ok) throw Error('write ' + written.status);
    const rank = await fetchImpl(rows + '?select=code_hash&floor=gt.' + run.floor, {
      headers: { ...headers, Prefer: 'count=exact', Range: '0-0' }
    });
    const total = Number(/\/(\d+)$/.exec(rank.headers?.get?.('content-range') || '')?.[1]);
    return [
      200,
      { ok: true, best: run.floor, improved: true, rank: Number.isFinite(total) ? total + 1 : null }
    ];
  } catch (error) {
    console.error('Cycle Quest leaderboard failed', error);
    return [502, { error: 'The leaderboard did not respond. Your floor is still saved in your game.' }];
  }
}
