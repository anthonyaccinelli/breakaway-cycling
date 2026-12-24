import { QUEST_ASSETS } from '../cycle-quest/assets.js';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { handleCloud } from './_quest-cloud.js';
import { handleBoard } from './_quest-board.js';
// Pedalborn is open to everyone (owner, Dec 24): no beta password, no session cookie.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store, max-age=0');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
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
    // Cloud saves (?cloud=load|save) and the Spire leaderboard (posting a floor needs the rider's save code).
    if (url.searchParams.get('board') === 'submit') {
      const [status, payload] = await handleBoard('submit', { body });
      return res.status(status).json(payload);
    }
    const cloudAction = url.searchParams.get('cloud');
    if (cloudAction) {
      const [status, payload] = await handleCloud(cloudAction, body);
      return res.status(status).json(payload);
    }
    return res.status(400).json({ error: 'Invalid request' });
  }
  if (req.method !== 'GET') return res.status(405).end();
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
    return res.status(500).json({ error: 'Pedalborn could not be loaded.' });
  }
}
