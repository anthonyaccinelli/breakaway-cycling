/**
 * Strava connection for Breakaway Coach.
 *
 * Stateless by design: the rider's Strava tokens live only in an encrypted, HttpOnly cookie on
 * their own browser (AES-256-GCM, key from STRAVA_SESSION_SECRET). Nothing is stored server-side.
 *
 * GET  ?action=status                 -> {configured, connected, athlete}
 * GET  ?action=start&return=/path     -> redirect to Strava authorization
 * GET  ?action=callback               -> Strava redirects here; sets the session cookie
 * GET  ?action=activities&after=SECS  -> recent cycling activities (trimmed)
 * POST ?action=disconnect             -> revoke access and clear the cookie
 * GET/POST ?action=webhook            -> Strava webhook (subscription check + events)
 *
 * Env: STRAVA_CLIENT_ID, STRAVA_CLIENT_SECRET, STRAVA_SESSION_SECRET (32+ random characters),
 *      STRAVA_WEBHOOK_VERIFY_TOKEN (only needed when creating the webhook subscription).
 */
import {createCipheriv, createDecipheriv, createHash, randomBytes, timingSafeEqual} from 'node:crypto';

const SESSION = 'breakaway_strava';
const STATE = 'breakaway_strava_state';
const API = 'https://www.strava.com/api/v3';
const CYCLING = new Set(['Ride', 'VirtualRide', 'GravelRide', 'MountainBikeRide', 'EBikeRide', 'EMountainBikeRide', 'Velomobile', 'Handcycle']);
const MAX_PAGES = 10; // 1,000 activities per sync at most; Coach asks again for the rest.

const env = () => ({id: process.env.STRAVA_CLIENT_ID, secret: process.env.STRAVA_CLIENT_SECRET, session: process.env.STRAVA_SESSION_SECRET, verify: process.env.STRAVA_WEBHOOK_VERIFY_TOKEN});
const key = secret => createHash('sha256').update('breakaway-strava:' + secret).digest();

export function seal(data, secret) {
  const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', key(secret), iv);
  const body = Buffer.concat([c.update(JSON.stringify(data), 'utf8'), c.final()]);
  return [iv, c.getAuthTag(), body].map(b => b.toString('base64url')).join('.');
}
export function unseal(value, secret) {
  try {
    const [iv, tag, body] = String(value || '').split('.').map(s => Buffer.from(s, 'base64url'));
    if (!iv || !tag || !body || iv.length !== 12 || tag.length !== 16) return null;
    const d = createDecipheriv('aes-256-gcm', key(secret), iv);
    d.setAuthTag(tag);
    return JSON.parse(Buffer.concat([d.update(body), d.final()]).toString('utf8'));
  } catch { return null; }
}

/** Only same-site paths may be used as the post-connect destination. */
export function safeReturn(value) {
  const v = typeof value === 'string' ? value : '/';
  return /^\/(?![\/\\])[^\s]*$/.test(v) && v.length <= 300 ? v : '/';
}

const readCookie = (req, name) => (req.headers.cookie || '').split(';').map(v => v.trim()).find(v => v.startsWith(name + '='))?.slice(name.length + 1);
const cookie = (name, value, maxAge) => `${name}=${value}; Path=/api/strava; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
const sameEq = (a, b) => timingSafeEqual(createHash('sha256').update(String(a)).digest(), createHash('sha256').update(String(b)).digest());
const withFlag = (path, flag) => path + (path.includes('?') ? '&' : '?') + 'strava=' + flag;

async function token(e, params) {
  const r = await fetch('https://www.strava.com/oauth/token', {method: 'POST', headers: {'Content-Type': 'application/x-www-form-urlencoded'},
    body: new URLSearchParams({client_id: e.id, client_secret: e.secret, ...params})});
  if (!r.ok) throw Object.assign(new Error('Strava token request failed'), {status: r.status});
  return r.json();
}

/** Trim a Strava activity to what Coach uses. Power only counts when a power meter recorded it. */
export function trimActivity(a) {
  const measured = !!a.device_watts;
  return {
    id: String(a.id), name: String(a.name || 'Ride').slice(0, 120), start: a.start_date,
    elapsed: a.elapsed_time, moving: a.moving_time, sportType: a.sport_type || a.type, trainer: !!a.trainer,
    distance: a.distance ?? null, elevation: a.total_elevation_gain ?? null,
    avgWatts: measured ? a.average_watts ?? null : null,
    weightedWatts: measured ? a.weighted_average_watts ?? null : null,
    avgHr: a.average_heartrate ?? null,
  };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store, max-age=0');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  const e = env();
  const url = new URL(req.url, 'https://' + req.headers.host);
  const action = url.searchParams.get('action') || 'status';
  const configured = !!(e.id && e.secret && e.session && e.session.length >= 32);

  if (action === 'webhook') {
    // Strava's subscription check: echo the challenge when our verify token matches.
    if (req.method === 'GET') {
      const mode = url.searchParams.get('hub.mode'), challenge = url.searchParams.get('hub.challenge'), vt = url.searchParams.get('hub.verify_token');
      if (mode === 'subscribe' && e.verify && vt && sameEq(vt, e.verify) && challenge) return res.status(200).json({'hub.challenge': challenge});
      return res.status(403).end();
    }
    // Events (including athlete deauthorization) need no server action: we keep no athlete data.
    // A deauthorized rider's tokens stop working and their next sync clears the cookie.
    return res.status(200).json({ok: true});
  }

  if (!configured) return action === 'status' ? res.status(200).json({configured: false, connected: false}) : res.status(503).json({error: 'Strava is not set up on this site yet.'});

  const session = unseal(readCookie(req, SESSION), e.session);

  if (action === 'status') return res.status(200).json({configured: true, connected: !!session, athlete: session ? {firstname: session.n || ''} : null});

  if (action === 'start') {
    const state = randomBytes(18).toString('base64url');
    const back = safeReturn(url.searchParams.get('return'));
    res.setHeader('Set-Cookie', cookie(STATE, seal({s: state, r: back, t: Date.now()}, e.session), 600));
    const auth = new URL('https://www.strava.com/oauth/authorize');
    auth.search = new URLSearchParams({client_id: e.id, redirect_uri: `https://${req.headers.host}/api/strava?action=callback`,
      response_type: 'code', approval_prompt: 'auto', scope: 'read,activity:read_all', state}).toString();
    res.setHeader('Location', auth.toString());
    return res.status(302).end();
  }

  if (action === 'callback') {
    const st = unseal(readCookie(req, STATE), e.session);
    const clear = cookie(STATE, '', 0);
    const back = st?.r ? safeReturn(st.r) : '/';
    const go = flag => { res.setHeader('Location', withFlag(back, flag)); return res.status(302).end(); };
    if (!st || Date.now() - st.t > 600000 || !sameEq(url.searchParams.get('state') || '', st.s)) { res.setHeader('Set-Cookie', clear); return go('expired'); }
    if (url.searchParams.get('error')) { res.setHeader('Set-Cookie', clear); return go('denied'); }
    const scope = url.searchParams.get('scope') || '';
    if (!/activity:read/.test(scope)) { res.setHeader('Set-Cookie', clear); return go('noactivities'); }
    try {
      const t = await token(e, {code: url.searchParams.get('code') || '', grant_type: 'authorization_code'});
      const s = {r: t.refresh_token, a: t.access_token, x: t.expires_at, id: t.athlete?.id ?? null, n: t.athlete?.firstname ?? ''};
      res.setHeader('Set-Cookie', [clear, cookie(SESSION, seal(s, e.session), 60 * 60 * 24 * 365)]);
      return go('connected');
    } catch { res.setHeader('Set-Cookie', clear); return go('failed'); }
  }

  if (!session) return res.status(401).json({error: 'Strava is not connected.'});

  if (action === 'activities') {
    if (req.method !== 'GET') return res.status(405).end();
    let s = session;
    try {
      // Refresh when the access token is within 5 minutes of expiring; keep the newest refresh token.
      if (!s.a || !s.x || s.x - 300 < Date.now() / 1000) {
        const t = await token(e, {refresh_token: s.r, grant_type: 'refresh_token'});
        s = {...s, r: t.refresh_token, a: t.access_token, x: t.expires_at};
        res.setHeader('Set-Cookie', cookie(SESSION, seal(s, e.session), 60 * 60 * 24 * 365));
      }
      const after = Math.max(0, Math.floor(Number(url.searchParams.get('after')) || 0));
      const out = [];
      let more = false;
      for (let page = 1; page <= MAX_PAGES; page++) {
        const r = await fetch(`${API}/athlete/activities?after=${after}&per_page=100&page=${page}`, {headers: {Authorization: 'Bearer ' + s.a}});
        if (r.status === 401) { res.setHeader('Set-Cookie', cookie(SESSION, '', 0)); return res.status(401).json({error: 'Strava access was removed. Connect again.'}); }
        if (r.status === 429) return res.status(429).json({error: 'Strava is busy. Coach will try again later.', activities: out});
        if (!r.ok) return res.status(502).json({error: 'Strava did not respond.'});
        const list = await r.json();
        for (const a of list) if (CYCLING.has(a.sport_type || a.type)) out.push(trimActivity(a));
        if (list.length < 100) break;
        if (page === MAX_PAGES) more = true;
      }
      return res.status(200).json({activities: out, more});
    } catch (err) {
      if (err?.status === 400 || err?.status === 401) { res.setHeader('Set-Cookie', cookie(SESSION, '', 0)); return res.status(401).json({error: 'Strava access expired. Connect again.'}); }
      return res.status(502).json({error: 'Strava did not respond.'});
    }
  }

  if (action === 'disconnect') {
    if (req.method !== 'POST') return res.status(405).end();
    const origin = req.headers.origin;
    if (origin && new URL(origin).host !== req.headers.host) return res.status(403).json({error: 'Invalid origin'});
    try {
      await fetch('https://www.strava.com/oauth/revoke', {method: 'POST',
        headers: {Authorization: 'Basic ' + Buffer.from(`${e.id}:${e.secret}`).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded'},
        body: new URLSearchParams({token: session.r, token_type_hint: 'refresh_token'})});
    } catch { /* Clearing the cookie still disconnects this browser. */ }
    res.setHeader('Set-Cookie', cookie(SESSION, '', 0));
    return res.status(200).json({ok: true});
  }

  return res.status(400).json({error: 'Unknown action'});
}
