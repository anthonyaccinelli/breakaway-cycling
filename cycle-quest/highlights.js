// Ride highlights: real screenshots of the ride display at the ride's big moments (summit
// bosses, braces, victories, level-ups, story scenes, the road), kept per ride in IndexedDB
// and shown in a gallery with the ride summary, ready to download for sharing.
//
// Capturing redraws the display with html2canvas (summary-capture.js), which takes about half a
// second, so shots are rare: each kind has a cooldown and a ride keeps at most MAX_PER_RIDE.
import { flattenLight } from '/api/cycle-quest?asset=day-cycle.js';

export const MAX_PER_RIDE = 24;
const DB_NAME = 'cycle-quest-highlights',
  STORE = 'shots',
  KEEP_RIDES = 3,
  WIDTH = 1920;

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const store = req.result.createObjectStore(STORE, { keyPath: 'id', autoIncrement: true });
      store.createIndex('ride', 'ride');
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
function done(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = tx.onabort = () => reject(tx.error);
  });
}
function all(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

// getElement: the ride display to capture; getRide: the current ride's id (or null);
// loadCapture: resolves to html2canvas.
export function createHighlights({ getElement, getRide, loadCapture }) {
  let db = null,
    busy = false;
  const memory = [], // fallback when IndexedDB is unavailable
    lastAt = new Map(),
    taken = new Map(), // ride -> count
    once = new Set(),
    timers = new Set();
  const database = async () => {
    if (db) return db;
    try {
      db = await openDb();
    } catch {
      db = false;
    }
    return db;
  };

  async function store(record) {
    const d = await database();
    if (!d) {
      memory.push(record);
      return;
    }
    const tx = d.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).add(record);
    await done(tx);
  }

  // Keep only the last few rides' shots.
  async function prune() {
    const d = await database();
    if (!d) return;
    const rows = await all(d.transaction(STORE).objectStore(STORE).getAll());
    const rides = [...new Set(rows.map(r => r.ride))].sort((a, b) => {
      const at = id => Math.max(...rows.filter(r => r.ride === id).map(r => r.at));
      return at(b) - at(a);
    });
    const drop = rides.slice(KEEP_RIDES);
    if (!drop.length) return;
    const tx = d.transaction(STORE, 'readwrite');
    for (const r of rows) if (drop.includes(r.ride)) tx.objectStore(STORE).delete(r.id);
    await done(tx);
  }

  async function shoot(kind, label) {
    const el = getElement(),
      ride = getRide();
    if (!el || !ride || busy || el.hidden || document.hidden) return false;
    if ((taken.get(ride) || 0) >= MAX_PER_RIDE) return false;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    busy = true;
    try {
      const capture = await loadCapture();
      const canvas = await capture(el, {
        backgroundColor: '#07132f',
        scale: WIDTH / r.width,
        logging: false,
        useCORS: true,
        width: r.width,
        height: r.height,
        // Only the display and the page's styles: much faster than cloning every screen.
        ignoreElements: n =>
          n.nodeType === 1 &&
          !n.closest('head') &&
          !['HEAD', 'STYLE', 'LINK', 'META', 'TITLE'].includes(n.tagName) &&
          !(n.contains(el) || el.contains(n)),
        onclone: doc => {
          // Animations show their resting frame; buttons are left out of marketing shots.
          const st = doc.createElement('style');
          st.textContent =
            // html2canvas draws inset shadows as dark slabs, so shadows are left out too.
            '*,*::before,*::after{animation:none!important;transition:none!important;box-shadow:none!important}' +
            '.cq-hud-buttons,.cq-hud-small,.cq-hud-iconbutton{visibility:hidden!important}' +
            // A hit's flash is a masked shape, which html2canvas draws as a solid box.
            '.cq-hud-flash{display:none!important}';
          doc.head.append(st);
          for (const c of doc.querySelectorAll('.cq-day-light')) flattenLight(c);
        }
      });
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      if (!blob) return false;
      taken.set(ride, (taken.get(ride) || 0) + 1);
      await store({ ride, at: Date.now(), kind, label, blob });
      if ((taken.get(ride) || 0) === 1) prune().catch(() => {});
      return true;
    } catch (error) {
      console.warn('Highlight capture failed', error);
      return false;
    } finally {
      busy = false;
    }
  }

  return {
    // Take a shot after `delay` ms if `still()` is then true. `key` makes it once-only (e.g. one
    // victory per fight); `cooldown` (ms) spaces shots of the same kind.
    moment(kind, label, { delay = 0, key = '', cooldown = 0, still = () => true } = {}) {
      if (key && once.has(key)) return;
      const now = Date.now();
      if (cooldown && now - (lastAt.get(kind) || 0) < cooldown) return;
      if (key) once.add(key);
      lastAt.set(kind, now);
      const t = setTimeout(() => {
        timers.delete(t);
        if (still()) shoot(kind, label);
      }, delay);
      timers.add(t);
    },
    // A ride's shots, oldest first, with object URLs for <img> and downloads.
    async list(ride) {
      const d = await database();
      const rows = d ? await all(d.transaction(STORE).objectStore(STORE).index('ride').getAll(ride)) : [];
      return [...rows, ...memory.filter(r => r.ride === ride)]
        .sort((a, b) => a.at - b.at)
        .map(r => ({ kind: r.kind, label: r.label, at: r.at, url: URL.createObjectURL(r.blob) }));
    },
    // The most recent ride that has shots.
    async latestRide() {
      const d = await database();
      const rows = d ? await all(d.transaction(STORE).objectStore(STORE).getAll()) : memory;
      return rows.reduce((best, r) => (!best || r.at > best.at ? r : best), null)?.ride ?? null;
    }
  };
}

// The gallery: a grid of shots, each opening full size and downloadable, plus DOWNLOAD ALL.
export function galleryElement(doc, shots, rideDate = new Date()) {
  const box = doc.createElement('section');
  box.className = 'cq-highlights';
  const head = doc.createElement('h3');
  head.textContent = 'RIDE HIGHLIGHTS';
  box.append(head);
  if (!shots.length) {
    const p = doc.createElement('p');
    p.textContent =
      'No screenshots from this ride yet. They are taken at summit bosses, victories, level-ups, story scenes and along the road.';
    box.append(p);
    return box;
  }
  const stamp = rideDate.toISOString().slice(0, 10);
  const grid = doc.createElement('div');
  grid.className = 'cq-highlights-grid';
  const links = shots.map((shot, i) => {
    const a = doc.createElement('a');
    a.href = shot.url;
    a.download = 'cycle-quest-' + stamp + '-' + String(i + 1).padStart(2, '0') + '-' + shot.kind + '.png';
    a.title = shot.label + ' \xB7 download';
    const img = doc.createElement('img');
    img.src = shot.url;
    img.alt = shot.label;
    img.loading = 'lazy';
    const cap = doc.createElement('span');
    cap.textContent = shot.label;
    a.append(img, cap);
    grid.append(a);
    return a;
  });
  const all = doc.createElement('button');
  all.type = 'button';
  all.textContent = 'DOWNLOAD ALL (' + shots.length + ')';
  all.onclick = () => links.forEach((a, i) => setTimeout(() => a.click(), i * 350));
  box.append(grid, all);
  return box;
}
