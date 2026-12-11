import test from 'node:test';
import assert from 'node:assert/strict';
import { BOARD, boardFTP, cleanName, handleBoard, judgeRun } from '../api/_quest-board.js';
import { hashCode } from '../api/_quest-cloud.js';

const NOW = Date.parse('2026-12-08T12:00:00Z');
const daysAgo = n => new Date(NOW - n * 864e5).toISOString();
const test280 = { date: daysAgo(3), ftp: 280, bestMinute: 373, protocol: 'ramp' };

test('the board FTP is the latest ramp test from the last 8 weeks, or a higher 20-min estimate', () => {
  assert.equal(boardFTP([], null, NOW), null);
  assert.equal(boardFTP([{ ...test280, date: daysAgo(60) }], null, NOW), null, 'tests expire after 8 weeks');
  assert.equal(boardFTP([test280], null, NOW).ftp, 280);
  const older = { ...test280, date: daysAgo(30), ftp: 300 };
  assert.equal(boardFTP([older, test280], null, NOW).ftp, 280, 'the latest test counts');
  const withEstimate = boardFTP([test280], { ftp: 295 }, NOW);
  assert.deepEqual([withEstimate.ftp, withEstimate.tested], [295, 280], 'an easy test loses to ride history');
});

test('runs are judged against the tested FTP', () => {
  const board = boardFTP([test280], null, NOW);
  const run = { floor: 12, watts: 260, seconds: 900, ftp: 280 };
  assert.equal(judgeRun(run, board, null), null);
  assert.match(judgeRun(run, null, null), /ramp FTP test/);
  assert.match(judgeRun({ ...run, ftp: 200 }, board, null), /below your tested FTP/);
  assert.match(judgeRun({ ...run, watts: 280 * BOARD.maxEffort + 1 }, board, null), /out of date/);
  assert.match(judgeRun({ ...run, floor: 20 }, board, { floor: 12 }), /at most 3 floors/);
  assert.equal(judgeRun({ ...run, floor: 15 }, board, { floor: 12 }), null);
  assert.match(judgeRun({ ...run, seconds: 3000 }, board, null), /not a Spire run/);
});

test('names are cleaned', () => {
  assert.equal(cleanName('  Anthony <script>  '), 'Anthony script');
  assert.equal(cleanName('x'), '');
  assert.equal(cleanName('A'.repeat(40)).length, 20);
});

// A small stand-in for Supabase's REST API with the leaderboard table.
function fakeBoard() {
  const rows = new Map();
  const fetchImpl = async (url, { method = 'GET', body } = {}) => {
    const u = new URL(url),
      hash = (u.searchParams.get('code_hash') || '').replace('eq.', '');
    const json = (status, data, headers = {}) => ({
      ok: status < 300,
      status,
      json: async () => data,
      headers: { get: k => headers[k] }
    });
    if (method === 'GET' && u.searchParams.get('floor'))
      return json(200, [], {
        'content-range':
          '0-0/' +
          [...rows.values()].filter(r => r.floor > Number(u.searchParams.get('floor').slice(3))).length
      });
    if (method === 'GET' && hash) return json(200, rows.has(hash) ? [rows.get(hash)] : []);
    if (method === 'GET')
      return json(
        200,
        [...rows.values()].sort((a, b) => b.floor - a.floor)
      );
    if (method === 'PATCH') {
      Object.assign(rows.get(hash), JSON.parse(body));
      return json(204, null);
    }
    const row = JSON.parse(body);
    rows.set(row.code_hash, row);
    return json(201, [row]);
  };
  return { rows, fetchImpl, config: { url: 'https://example.supabase.co', key: 'sb_secret_test' } };
}

test('posting a floor: needs a save code and a test, keeps the best, ranks it', async () => {
  const db = fakeBoard();
  const code = 'ABCD-EFGH-JKLM';
  const body = {
    code,
    name: 'Anthony',
    floor: 3,
    watts: 250,
    seconds: 700,
    ftp: 280,
    tests: [{ ...test280, date: new Date().toISOString() }]
  };
  assert.equal((await handleBoard('submit', { body: { ...body, code: 'nope' } }, db))[0], 400);
  assert.equal((await handleBoard('submit', { body: { ...body, tests: [] } }, db))[0], 422);
  const [status, out] = await handleBoard('submit', { body }, db);
  assert.equal(status, 200);
  assert.deepEqual([out.best, out.improved, out.rank], [3, true, 1]);
  assert.equal(db.rows.get(hashCode(code)).ftp, 280);
  assert.ok(!JSON.stringify([...db.rows.values()]).includes(code), 'the code itself is never stored');
  const [, again] = await handleBoard('submit', { body: { ...body, floor: 2 } }, db);
  assert.deepEqual([again.best, again.improved], [3, false]);
  const [, top] = await handleBoard('top', {}, db);
  assert.equal(top.entries[0].floor, 3);
});
