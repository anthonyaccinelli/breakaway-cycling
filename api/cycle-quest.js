import { QUEST_ASSETS } from '../cycle-quest/assets.js';
import { createHmac, createHash, timingSafeEqual } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { handleCloud } from './_quest-cloud.js';
import { handleBoard } from './_quest-board.js';
const COOKIE = 'breakaway_quest_beta';
// PREVIEW ONLY (patch spec): Pedalborne is open without the beta password so it can be
// played in the preview with the other games. Set back to false before release.
export const OPEN_BETA = true;
const safeEqual = (a, b) =>
  timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());
const sign = (value, secret) => createHmac('sha256', secret).update(value).digest('base64url');
export function validSession(cookie, secret, now = Date.now()) {
  if (!cookie || !secret) return false;
  const [expiry, signature, ...extra] = cookie.split('.');
  return (
    !extra.length &&
    /^\d+$/.test(expiry) &&
    Number(expiry) > now &&
    Number(expiry) <= now + 86400000 + 60000 &&
    !!signature &&
    safeEqual(signature, sign(expiry, secret))
  );
}
const readCookie = req =>
  (req.headers.cookie || '')
    .split(';')
    .map(v => v.trim())
    .find(v => v.startsWith(COOKIE + '='))
    ?.slice(COOKIE.length + 1);
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store, max-age=0');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  const password = process.env.CYCLE_QUEST_PASSWORD,
    secret = process.env.CYCLE_QUEST_SESSION_SECRET;
  if (!OPEN_BETA && (!password || !secret))
    return res.status(503).json({ error: 'Pedalborne beta access is not configured.' });
  const url = new URL(req.url, 'https://' + req.headers.host),
    asset = url.searchParams.get('asset') || 'index.html';
  if (req.method === 'POST') {
    const origin = req.headers.origin;
    if (origin && new URL(origin).host !== req.headers.host)
      return res.status(403).json({ error: 'Invalid origin' });
    let body = req.body;
    try {
      if (typeof body === 'string') body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Invalid request' });
    }
    // Cloud saves (?cloud=load|save) need an unlocked beta session, like every asset.
    // The Spire leaderboard: posting a floor needs the beta session and the rider's save code.
    if (url.searchParams.get('board') === 'submit') {
      if (!OPEN_BETA && !validSession(readCookie(req), secret))
        return res.status(401).json({ error: 'Pedalborne requires the beta password.' });
      const [status, payload] = await handleBoard('submit', { body });
      return res.status(status).json(payload);
    }
    const cloudAction = url.searchParams.get('cloud');
    if (cloudAction) {
      if (!OPEN_BETA && !validSession(readCookie(req), secret))
        return res.status(401).json({ error: 'Pedalborne requires the beta password.' });
      const [status, payload] = await handleCloud(cloudAction, body);
      return res.status(status).json(payload);
    }
    if (
      !body ||
      typeof body.password !== 'string' ||
      body.password.length > 200 ||
      !safeEqual(body.password, password)
    )
      return res.status(401).json({ error: 'Incorrect password' });
    const expires = String(Date.now() + 86400000);
    res.setHeader(
      'Set-Cookie',
      `${COOKIE}=${expires}.${sign(expires, secret)}; Path=/api/cycle-quest; HttpOnly; Secure; SameSite=Strict; Max-Age=86400`
    );
    return res.status(200).json({ ok: true });
  }
  if (req.method !== 'GET') return res.status(405).end();
  if (!OPEN_BETA && !validSession(readCookie(req), secret))
    return res.status(401).json({ error: 'Pedalborne requires the beta password.' });
  if (asset === 'status') return res.status(200).json({ ok: true });
  if (url.searchParams.get('board') === 'top') {
    const [status, payload] = await handleBoard('top');
    return res.status(status).json(payload);
  }
  const assets = QUEST_ASSETS;
  if (!Object.hasOwn(assets, asset)) return res.status(404).end();
  try {
    // Images are sent as bytes; everything else is text.
    const binary = assets[asset].startsWith('image/');
    const content = await readFile(path.join(process.cwd(), 'cycle-quest', asset), binary ? null : 'utf8');
    if (binary) res.setHeader('Cache-Control', 'private, max-age=86400');
    res.setHeader('Content-Type', assets[asset]);
    res.setHeader('Content-Security-Policy', "frame-ancestors 'self'");
    return res.status(200).send(content);
  } catch {
    return res.status(500).json({ error: 'Pedalborne could not be loaded.' });
  }
}
