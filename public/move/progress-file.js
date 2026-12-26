// Move my progress (owner, Dec 26): everything Spokebound keeps in this browser, in one file.
//
// Browsers keep saves per web address, so spokebound.com starts empty. This page saves a file at
// the old address and loads it at the new one. It has no game code on it, so nothing else is
// writing saves while it works.
//
// The file is gzipped text, one JSON value per line, so years of rides never sit in memory at once:
//   {"spokebound":"progress","version":1,"made":…,"from":…,"summary":{…}}
//   {"k":"key","v":"value"}                      one saved setting or game
//   {"db":"name","r":{…}}                        one saved ride or highlight
//   {"end":true,"keys":n,"records":n}            missing = the file was cut short

export const VERSION = 1;
const RIDES = 'breakaway-local-rides-v1',
  OWNER = 'breakaway.account.owner.v1',
  CHARACTER = 'ride-breakaway.character.v1';

// Every ride database, with how the games create it. A name ending in -<account id> is the same kind.
export const DATABASES = {
  [RIDES]: { store: 'rides', options: { keyPath: 'id' } },
  'breakaway-coach-training-history-v1': { store: 'rides', options: { keyPath: 'key' } },
  'ride-breakaway-outbox-v1': { store: 'rides', options: { keyPath: 'id' } },
  'pedalkin-activity-history-v1': { store: 'rides', options: { keyPath: 'id' } },
  'cycle-quest-highlights': { store: 'shots', options: { keyPath: 'id', autoIncrement: true }, index: 'ride' }
};
// A ride in progress stays where it is: moved, it could be finished and paid twice.
export const LEFT_BEHIND_DATABASES = ['pedalkin-live-recorder-v1'];

// What must not move: sign-in tokens, what the account last held, ids of paired devices (each address has its own), the party id
// (two copies of one rider would clash) and an unfinished ride.
const STAYS = new Set(['breakaway-remembered-ble-v1', 'spokemon-remembered-csc-v1', 'spokebound-lights-device', 'wb-uid', 'spokebound.sync.v1']);
export const moves = key =>
  !!key && !STAYS.has(key) && !/^(sb-|breakaway-ride-recovery|__|vercel)/i.test(key);

const UUID = /-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const shapeOf = name => {
  const base = String(name).replace(UUID, '');
  return Object.hasOwn(DATABASES, base) ? DATABASES[base] : null;
};

const wait = req =>
  new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
const finished = tx =>
  new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = tx.onabort = () => reject(tx.error || new Error('Could not write the rides.'));
  });
function openDb(name) {
  const { store, options, index } = shapeOf(name),
    req = indexedDB.open(name, 1);
  req.onupgradeneeded = () => {
    if (req.result.objectStoreNames.contains(store)) return;
    const made = req.result.createObjectStore(store, options);
    if (index) made.createIndex(index, index);
  };
  return wait(req);
}
async function databasesHere() {
  return (await indexedDB.databases()).map(d => d.name).filter(shapeOf);
}

// Highlights hold pictures, which JSON can't.
async function pack(value) {
  if (value instanceof Blob) {
    const bytes = new Uint8Array(await value.arrayBuffer());
    let text = '';
    for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768));
    return { $blob: btoa(text), type: value.type };
  }
  if (value instanceof Date) return { $date: value.getTime() };
  if (Array.isArray(value)) return value.some(v => v && typeof v === 'object') ? Promise.all(value.map(pack)) : value;
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = v && typeof v === 'object' ? await pack(v) : v;
    return out;
  }
  return value;
}
function unpack(value) {
  if (!value || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(unpack);
  if (typeof value.$blob === 'string')
    return new Blob([Uint8Array.from(atob(value.$blob), c => c.charCodeAt(0))], { type: String(value.type || '') });
  if (typeof value.$date === 'number') return new Date(value.$date);
  const out = {};
  for (const [k, v] of Object.entries(value)) if (k !== '__proto__') out[k] = unpack(v);
  return out;
}

const savedKeys = () => Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)).filter(moves);

/** What this browser holds at this address, for the rider to compare. */
export async function summary() {
  let c = {};
  try {
    c = JSON.parse(localStorage.getItem(CHARACTER) || '{}') || {};
  } catch {
    /* unreadable: shown as a new rider */
  }
  const owner = localStorage.getItem(OWNER),
    name = owner ? RIDES + '-' + owner : RIDES;
  let rides = 0;
  if ((await databasesHere()).includes(name)) {
    const db = await openDb(name);
    rides = await wait(db.transaction('rides').objectStore('rides').count());
    db.close();
  }
  return { name: String(c.name || ''), xp: Number(c.xp) || 0, coins: Number(c.coins) || 0, rides, keys: savedKeys().length };
}
/** A ride that hasn't been finished yet, which the file leaves out. */
export async function unfinishedRide() {
  if (Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)).some(k => /^breakaway-ride-recovery/.test(k))) return true;
  const [name] = LEFT_BEHIND_DATABASES;
  if (!(await indexedDB.databases()).some(d => d.name === name)) return false;
  const db = await wait(indexedDB.open(name));
  try {
    return db.objectStoreNames.contains('checkpoint') && (await wait(db.transaction('checkpoint').objectStore('checkpoint').count())) > 0;
  } finally {
    db.close();
  }
}

export async function exportProgress() {
  const zip = new CompressionStream('gzip'),
    out = new Response(zip.readable).blob(),
    writer = zip.writable.getWriter(),
    encoder = new TextEncoder(),
    line = value => writer.write(encoder.encode(JSON.stringify(value) + '\n'));
  out.catch(() => {}); // the write below reports it
  await line({ spokebound: 'progress', version: VERSION, made: Date.now(), from: location.origin, summary: await summary() });
  let keys = 0,
    records = 0;
  for (const k of savedKeys()) {
    await line({ k, v: localStorage.getItem(k) });
    keys++;
  }
  for (const db of await databasesHere()) {
    const { store } = shapeOf(db),
      conn = await openDb(db);
    for (const id of await wait(conn.transaction(store).objectStore(store).getAllKeys())) {
      const r = await wait(conn.transaction(store).objectStore(store).get(id));
      if (r === undefined) continue;
      await line({ db, r: await pack(r) });
      records++;
    }
    conn.close();
  }
  await line({ end: true, keys, records });
  await writer.close();
  return out;
}

async function* lines(file) {
  const reader = file.stream().pipeThrough(new DecompressionStream('gzip')).pipeThrough(new TextDecoderStream()).getReader();
  let parts = [];
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    const pieces = value.split('\n');
    parts.push(pieces[0]);
    for (let i = 1; i < pieces.length; i++) {
      const text = parts.join('');
      if (text) yield JSON.parse(text);
      parts = [pieces[i]];
    }
  }
  const rest = parts.join('');
  if (rest) yield JSON.parse(rest);
}

const NOT_OURS = 'This isn’t a Spokebound progress file.',
  DAMAGED = 'This file is incomplete or damaged. Save it again at the old address.';
const known = e => (e instanceof Problem ? e : null);
export class Problem extends Error {}

/** Reads the whole file without changing anything. Returns its first line, or throws a Problem. */
export async function checkFile(file) {
  let head = null,
    end = null,
    keys = 0,
    records = 0;
  try {
    for await (const x of lines(file)) {
      if (!head) {
        if (x?.spokebound !== 'progress') throw new Problem(NOT_OURS);
        if (!(x.version <= VERSION)) throw new Problem('This file was made by a newer Spokebound. Reload this page and try again.');
        head = x;
      } else if (end) throw new Problem(DAMAGED);
      else if (x?.end) end = x;
      else if (typeof x?.k === 'string' && typeof x.v === 'string' && moves(x.k)) keys++;
      else if (shapeOf(x?.db) && x.r && typeof x.r === 'object') records++;
      else throw new Problem(DAMAGED);
    }
  } catch (e) {
    throw known(e) || new Problem(head ? DAMAGED : NOT_OURS);
  }
  if (!head) throw new Problem(NOT_OURS);
  if (!end || end.keys !== keys || end.records !== records) throw new Problem(DAMAGED);
  return head;
}

async function write(file) {
  for (const name of await databasesHere()) {
    const db = await openDb(name),
      tx = db.transaction(shapeOf(name).store, 'readwrite');
    tx.objectStore(shapeOf(name).store).clear();
    await finished(tx);
    db.close();
  }
  const settings = [];
  let batch = [],
    into = '';
  const flush = async () => {
    if (!batch.length) return;
    const db = await openDb(into),
      { store } = shapeOf(into),
      tx = db.transaction(store, 'readwrite');
    for (const r of batch) tx.objectStore(store).put(r);
    await finished(tx);
    db.close();
    batch = [];
  };
  for await (const x of lines(file)) {
    if (typeof x.k === 'string') settings.push([x.k, x.v]);
    else if (x.db) {
      if (x.db !== into || batch.length >= 25) await flush();
      into = x.db;
      batch.push(unpack(x.r));
    }
  }
  await flush();
  for (const k of savedKeys()) localStorage.removeItem(k);
  for (const [k, v] of settings) localStorage.setItem(k, v);
}

/** Replaces what is here with the file. If anything fails, what was here comes back. Returns the undo. */
export async function importProgress(file) {
  await checkFile(file);
  const before = await exportProgress();
  await checkFile(before);
  try {
    await write(file);
  } catch (e) {
    await write(before);
    throw new Problem('That didn’t work, so nothing here was changed. ' + (/quota/i.test(e?.name) ? 'This computer is out of storage space for the site.' : 'Please try again.'));
  }
  return () => write(before);
}
