import test from 'node:test';
import assert from 'node:assert/strict';

const SECRET = 'x'.repeat(40);
process.env.STRAVA_CLIENT_ID = '12345';
process.env.STRAVA_CLIENT_SECRET = 'client-secret';
process.env.STRAVA_SESSION_SECRET = SECRET;
process.env.STRAVA_WEBHOOK_VERIFY_TOKEN = 'verify-me';
const mod = await import('../api/strava.js');
const handler = mod.default;

function call({url, method = 'GET', cookie = '', origin, body}) {
  const headers = {host: 'ride.example', cookie};
  if (origin) headers.origin = origin;
  const out = {status: 0, headers: {}, body: undefined};
  const res = {
    setHeader(k, v) { out.headers[k.toLowerCase()] = v; return res; },
    status(n) { out.status = n; return res; },
    json(b) { out.body = b; return res; },
    end() { return res; },
    send(b) { out.body = b; return res; },
  };
  return Promise.resolve(handler({url, method, headers, body}, res)).then(() => out);
}
const cookiesOf = out => [].concat(out.headers['set-cookie'] || []);
const valueOf = (out, name) => cookiesOf(out).map(c => c.split(';')[0]).find(c => c.startsWith(name + '='))?.slice(name.length + 1);

test('session cookie is encrypted, tamper-proof and needs the right secret', () => {
  const sealed = mod.seal({r: 'refresh', n: 'Anthony'}, SECRET);
  assert.ok(!sealed.includes('refresh'));
  assert.deepEqual(mod.unseal(sealed, SECRET), {r: 'refresh', n: 'Anthony'});
  assert.equal(mod.unseal(sealed, 'y'.repeat(40)), null);
  assert.equal(mod.unseal(sealed.slice(0, -2) + 'AA', SECRET), null);
});

test('only same-site paths are allowed as the return destination', () => {
  assert.equal(mod.safeReturn('/?mode=classic'), '/?mode=classic');
  for (const bad of ['https://evil.example', '//evil.example', '/\\evil.example', 'javascript:alert(1)', 42]) assert.equal(mod.safeReturn(bad), '/');
});

test('status reports not connected without a session', async () => {
  const out = await call({url: '/api/strava?action=status'});
  assert.deepEqual(out.body, {configured: true, connected: false, canUpload: false, athlete: null});
});

test('connect: start redirects to Strava with state, callback exchanges the code and sets the session', async () => {
  const start = await call({url: '/api/strava?action=start&return=/%3Fmode%3Dclassic'});
  assert.equal(start.status, 302);
  const auth = new URL(start.headers.location);
  assert.equal(auth.origin + auth.pathname, 'https://www.strava.com/oauth/authorize');
  assert.equal(auth.searchParams.get('client_id'), '12345');
  assert.equal(auth.searchParams.get('scope'), 'read,activity:read_all,activity:write');
  assert.equal(auth.searchParams.get('redirect_uri'), 'https://ride.example/api/strava?action=callback');
  const state = auth.searchParams.get('state');
  const stateCookie = valueOf(start, 'breakaway_strava_state');
  assert.match(cookiesOf(start)[0], /HttpOnly; Secure; SameSite=Lax/);

  const realFetch = globalThis.fetch;
  globalThis.fetch = async (u, init) => {
    assert.equal(String(u), 'https://www.strava.com/oauth/token');
    assert.equal(new URLSearchParams(init.body).get('grant_type'), 'authorization_code');
    return new Response(JSON.stringify({access_token: 'A1', refresh_token: 'R1', expires_at: Date.now() / 1000 + 21600, athlete: {id: 7, firstname: 'Anthony'}}));
  };
  try {
    const cb = await call({url: `/api/strava?action=callback&code=abc&scope=read,activity:read_all&state=${state}`, cookie: `breakaway_strava_state=${stateCookie}`});
    assert.equal(cb.status, 302);
    assert.equal(cb.headers.location, '/?mode=classic&strava=connected');
    const session = mod.unseal(valueOf(cb, 'breakaway_strava'), SECRET);
    assert.equal(session.r, 'R1');
    assert.equal(session.n, 'Anthony');
    const status = await call({url: '/api/strava?action=status', cookie: `breakaway_strava=${valueOf(cb, 'breakaway_strava')}`});
    assert.deepEqual(status.body, {configured: true, connected: true, canUpload: false, athlete: {firstname: 'Anthony'}});
  } finally { globalThis.fetch = realFetch; }
});

test('callback rejects a forged state and a missing activity scope', async () => {
  const start = await call({url: '/api/strava?action=start'});
  const stateCookie = valueOf(start, 'breakaway_strava_state');
  const forged = await call({url: '/api/strava?action=callback&code=abc&scope=activity:read&state=wrong', cookie: `breakaway_strava_state=${stateCookie}`});
  assert.equal(forged.headers.location, '/?strava=expired');
  const state = new URL(start.headers.location).searchParams.get('state');
  const noScope = await call({url: `/api/strava?action=callback&code=abc&scope=read&state=${state}`, cookie: `breakaway_strava_state=${stateCookie}`});
  assert.equal(noScope.headers.location, '/?strava=noactivities');
});

test('activities: refreshes an expired token, keeps only cycling, and trusts power only from a power meter', async () => {
  const cookie = 'breakaway_strava=' + mod.seal({r: 'R1', a: 'old', x: 1, n: 'A'}, SECRET);
  const realFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (u, init) => {
    calls.push(String(u));
    if (String(u).includes('/oauth/token')) return new Response(JSON.stringify({access_token: 'A2', refresh_token: 'R2', expires_at: Date.now() / 1000 + 21600}));
    assert.equal(init.headers.Authorization, 'Bearer A2');
    return new Response(JSON.stringify([
      {id: 1, name: 'Gravel', sport_type: 'GravelRide', start_date: '2026-11-30T15:00:00Z', elapsed_time: 7200, moving_time: 7000, device_watts: true, average_watts: 180, weighted_average_watts: 196},
      {id: 2, name: 'Estimated', sport_type: 'Ride', start_date: '2026-11-29T15:00:00Z', elapsed_time: 3600, moving_time: 3500, device_watts: false, average_watts: 150},
      {id: 3, name: 'Run', sport_type: 'Run', start_date: '2026-11-28T15:00:00Z', elapsed_time: 1800, moving_time: 1800},
    ]));
  };
  try {
    const out = await call({url: '/api/strava?action=activities&after=1700000000', cookie});
    assert.equal(out.status, 200);
    assert.equal(out.body.activities.length, 2);
    assert.equal(out.body.activities[0].weightedWatts, 196);
    assert.equal(out.body.activities[1].avgWatts, null);
    assert.match(calls[1], /after=1700000000&per_page=100&page=1/);
    assert.equal(mod.unseal(valueOf(out, 'breakaway_strava'), SECRET).r, 'R2', 'newest refresh token is kept');
  } finally { globalThis.fetch = realFetch; }
});

test('a revoked Strava connection clears the cookie', async () => {
  const cookie = 'breakaway_strava=' + mod.seal({r: 'R1', a: 'A1', x: Date.now() / 1000 + 9999, n: 'A'}, SECRET);
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response('{}', {status: 401});
  try {
    const out = await call({url: '/api/strava?action=activities', cookie});
    assert.equal(out.status, 401);
    assert.match(cookiesOf(out).join(';'), /breakaway_strava=; .*Max-Age=0/);
  } finally { globalThis.fetch = realFetch; }
});

test('disconnect revokes with Strava, rejects other origins and clears the cookie', async () => {
  const cookie = 'breakaway_strava=' + mod.seal({r: 'R1', a: 'A1', x: 1, n: 'A'}, SECRET);
  const bad = await call({url: '/api/strava?action=disconnect', method: 'POST', cookie, origin: 'https://evil.example'});
  assert.equal(bad.status, 403);
  const realFetch = globalThis.fetch;
  let revoked = null;
  globalThis.fetch = async (u, init) => { revoked = {u: String(u), auth: init.headers.Authorization, body: String(init.body)}; return new Response('', {status: 200}); };
  try {
    const out = await call({url: '/api/strava?action=disconnect', method: 'POST', cookie, origin: 'https://ride.example'});
    assert.equal(out.status, 200);
    assert.equal(revoked.u, 'https://www.strava.com/oauth/revoke');
    assert.equal(revoked.auth, 'Basic ' + Buffer.from('12345:client-secret').toString('base64'));
    assert.match(revoked.body, /token=R1/);
    assert.match(cookiesOf(out).join(';'), /breakaway_strava=; .*Max-Age=0/);
  } finally { globalThis.fetch = realFetch; }
});

test('webhook: answers Strava’s subscription check only with the right verify token, and accepts events', async () => {
  const ok = await call({url: '/api/strava?action=webhook&hub.mode=subscribe&hub.challenge=xyz&hub.verify_token=verify-me'});
  assert.deepEqual(ok.body, {'hub.challenge': 'xyz'});
  const bad = await call({url: '/api/strava?action=webhook&hub.mode=subscribe&hub.challenge=xyz&hub.verify_token=nope'});
  assert.equal(bad.status, 403);
  const evt = await call({url: '/api/strava?action=webhook', method: 'POST'});
  assert.equal(evt.status, 200);
});

const TCX = '<?xml version="1.0"?><TrainingCenterDatabase><Activities/></TrainingCenterDatabase>';
test('upload: needs the write scope, a same-site request and a TCX ride file', async () => {
  const readOnly = 'breakaway_strava=' + mod.seal({r: 'R', a: 'A', x: Date.now() / 1000 + 9999, n: 'A'}, SECRET);
  assert.equal((await call({url: '/api/strava?action=upload', method: 'POST', cookie: readOnly, body: {tcx: TCX}})).body.reconnect, true);
  const write = 'breakaway_strava=' + mod.seal({r: 'R', a: 'A', x: Date.now() / 1000 + 9999, n: 'A', w: true}, SECRET);
  assert.equal((await call({url: '/api/strava?action=upload', method: 'POST', cookie: write, origin: 'https://evil.example', body: {tcx: TCX}})).status, 403);
  assert.equal((await call({url: '/api/strava?action=upload', method: 'POST', cookie: write, body: {tcx: 'hello'}})).status, 400);
  assert.equal((await call({url: '/api/strava?action=upload', method: 'GET', cookie: write})).status, 405);
});

test('upload: sends the TCX to Strava as a trainer ride and reports its status', async () => {
  const write = 'breakaway_strava=' + mod.seal({r: 'R', a: 'A', x: Date.now() / 1000 + 9999, n: 'A', w: true}, SECRET);
  const realFetch = globalThis.fetch;
  const seen = [];
  globalThis.fetch = async (u, init) => {
    seen.push(String(u));
    if (String(u).endsWith('/uploads')) {
      assert.equal(init.headers.Authorization, 'Bearer A');
      assert.equal(init.body.get('data_type'), 'tcx');
      assert.equal(init.body.get('trainer'), '1');
      assert.equal(init.body.get('external_id'), '2026-12-19T08:00:00.000Z');
      assert.equal(await init.body.get('file').text(), TCX);
      return new Response(JSON.stringify({id: 99, id_str: '99', status: 'Your activity is still being processed.'}), {status: 201});
    }
    return new Response(JSON.stringify({id: 99, status: 'Your activity is ready.', activity_id: 1234}));
  };
  try {
    const up = await call({url: '/api/strava?action=upload', method: 'POST', cookie: write, origin: 'https://ride.example', body: {tcx: TCX, name: 'Wattbound', externalId: '2026-12-19T08:00:00.000Z'}});
    assert.equal(up.status, 200);
    assert.equal(up.body.id, '99');
    const st = await call({url: '/api/strava?action=upload-status&id=99', cookie: write});
    assert.deepEqual(st.body, {id: '99', status: 'Your activity is ready.', error: null, activityId: '1234'});
    assert.equal((await call({url: '/api/strava?action=upload-status&id=abc', cookie: write})).status, 400);
    assert.deepEqual(seen, ['https://www.strava.com/api/v3/uploads', 'https://www.strava.com/api/v3/uploads/99']);
  } finally { globalThis.fetch = realFetch; }
});
