// The test ride: the real games, ridden by a simulated rider, fast. Nobody has to pedal 100 miles
// to see a 100-mile ride. The games are the built ones (../cq-autoplay/ is Pedalborn, ../spindlkin/
// is Spindlkin); this page only tells them where the rider is and asks for the odd fight. What
// they save stays in memory, so a rider's own character is never touched.
import { worldPlan } from '../cq-autoplay/ride-world.js';
import { endlessRoad } from '../cq-autoplay/endless-road.js';

const MILE = 1609.344, FT = 3.28084, CRUISE = 17; // mph, shown in the game at every speed
const $ = id => document.getElementById(id);
const PLACES = {
  coast: ['Coast', '#f5d0a0'], forest: ['Pine forest', '#6fc06d'], desert: ['Red rock', '#e8975a'],
  mountain: ['Mountains', '#dfe9f1'], lair: ['The Lair', '#8a4a6a']
};
const CHAPTERS = Object.keys(PLACES);
const frame = $('frame');
const pressed = id => document.querySelector(`#${id} [aria-pressed=true]`).dataset.v;
let ride = null, meters = 0, seconds = 0, paused = false, fight = null, fought = new Set(), pace = 12, seed = 4821, last = performance.now(), sent = 0;

// ---- The two games -----------------------------------------------------------------------------
// Each: url, set(up a ride), drive (say where the rider is), fight, clear, view.
const inside = () => frame.contentWindow;
const pedalborn = {
  url: '../cq-autoplay/ride.html?quiet=1',
  fightName: 'Start a battle',
  ready: false,
  say: m => inside().postMessage({ source: 'breakaway', ...m }, location.origin),
  act: a => pedalborn.say({ type: 'demo-action', action: a }),
  set(o) {
    const n = CHAPTERS.indexOf(o.start) + 1;
    pedalborn.revision = 0;
    pedalborn.act({ ride: { pick: o.mode === 'epic' ? 'epic' : (o.mode === 'stay' ? 'w' : 'j') + n, miles: o.miles || 5, endless: !o.miles, terrain: o.terrain, seed: o.seed } });
    pedalborn.act({ view: pressed('view'), hour: $('hour').value });
  },
  // The app answers a 'route' from the game; the ride begins with it.
  heard(m) {
    if (m.type !== 'route' || m.route?.name !== 'Test ride') return;
    const r = m.route, want = wanted();
    const made = { ...want, seed: r.seed, story: true, total: r.endless ? Infinity : r.distance };
    if (r.endless) {
      made.road = endlessRoad(r.seed, r.terrain, r.world);
      made.reach = to => (made.points = made.road.reach(to).map(p => [p.distance, p.elevation]));
      made.reach(40 * MILE);
    } else made.points = r.points.map(p => [p.d, p.e]);
    begin(made);
  },
  drive(now) {
    const e = heightAt(meters), m = {
      type: 'telemetry', demoSeconds: now.dt, activityStartTime: pedalborn.began, connected: true, running: !paused,
      power: paused ? 0 : fight ? 250 : 165, displayPower: paused ? 0 : fight ? 250 : 165, cadence: paused ? 0 : 88, heartRate: fight ? 157 : 138,
      sessionSeconds: seconds, sessionDistanceM: meters, distanceM: meters, speed: paused ? 0 : CRUISE, gear: 6, ftp: 280, riderWeightKg: 84,
      grade: gradeAt(meters), elevation: e, ascentFeet: climbTo(meters), climbs: [], routeComplete: false, buttonsReleased: true
    };
    if (ride.road) {
      // The window of road the app keeps: three miles behind, and on to the end of the next five.
      const from = Math.max(0, meters - 3 * MILE), to = Math.ceil((meters + 5 * MILE) / (5 * MILE)) * 5 * MILE;
      if (pedalborn.revision !== to) {
        pedalborn.revision = to;
        const seen = ride.points.filter(p => p[0] >= from && p[0] <= to + 1), start = seen[0][0];
        m.routeProfile = { endless: true, windowStart: start, distance: seen.at(-1)[0] - start, hasElevation: true, gain: 0, points: seen.map(p => ({ d: p[0] - start, e: p[1] })) };
      }
    }
    pedalborn.say(m);
  },
  open: () => pedalborn.say({ type: 'navigate', page: 'ride' }),
  seek: m => { pedalborn.revision = 0; pedalborn.act({ seek: m }); },
  fight: () => pedalborn.act({ fight: true }),
  win: () => pedalborn.act('win'),
  clear: () => pedalborn.act({ clear: true }),
  view: v => pedalborn.act({ view: v }),
  hour: h => pedalborn.act({ hour: h })
};
pedalborn.began = new Date().toISOString();
const spindlkin = {
  url: '../spindlkin/index.html?pedalkinPreview=explore&testRide=1&testInput=power',
  fightName: 'Meet a Spindlkin',
  put(id, v, type = 'change') {
    const e = inside().document.querySelector(id);
    e.value = v;
    e.dispatchEvent(new (inside().Event)(type, { bubbles: true }));
  },
  set(o) {
    const d = inside().document, start = o.start === 'lair' ? 'forest' : o.start;
    if (o.mode === 'epic') spindlkin.put('[data-combined-biome]', 'epic');
    else {
      d.querySelector(`[data-combined-mode="${o.mode === 'stay' ? 'single' : 'journey'}"]`).click();
      spindlkin.put('[data-combined-biome]', start === 'forest' ? 'pine' : start);
    }
    spindlkin.put('#generatedTerrain', o.terrain);
    spindlkin.put('#generatedMiles', String(o.miles || 20), 'input');
    spindlkin.put('#generatedGain', '', 'input');
    // The route screen takes the number of the road it already has as a wish for a new one.
    if (d.getElementById('generatedSeed').value === String(o.seed)) o.seed = seed += 1;
    d.getElementById('generatedSeed').value = String(o.seed);
    spindlkin.waiting = { ...o, start, old: spindlkin.samples };
    d.getElementById(o.miles ? 'generateRoute' : 'endlessRoute').click();
    spindlkin.view(pressed('view'));
    spindlkin.poke(0);
  },
  // The ride screen publishes the route it is showing.
  hud(h) {
    const f = h.frame, w = spindlkin.waiting;
    spindlkin.scene = h.scene;
    spindlkin.samples = f.samples;
    if (w && f.routeSeed === w.seed && f.samples !== w.old) {
      spindlkin.waiting = null;
      spindlkin.look();
      const reach = () => {};
      begin({ ...w, story: false, total: w.miles ? f.totalMeters : Infinity, samples: f.samples, points: listed(f), reach });
    } else if (ride && f.samples !== ride.samples && f.routeSeed === ride.seed) {
      ride.samples = f.samples;
      ride.points = listed(f);
      ride.changed = true;
    }
  },
  poke(speed) {
    const w = inside();
    w.dispatchEvent(new w.CustomEvent('spindlkin:test-drive', { detail: { distanceMeters: meters, elapsedSeconds: seconds, powerWatts: 165, speedMph: speed, running: !paused } }));
  },
  drive: () => spindlkin.poke(paused ? 0 : CRUISE),
  seek: () => spindlkin.clear(),
  fight: () => inside().document.querySelector('[data-pk-control="encounter"]').click(),
  win() {},
  clear: () => inside().dispatchEvent(new (inside().Event)('spindlkin:manual-return-explore')),
  view(v) {
    const now = inside().document.getElementById('pk-fullwidth')?.dataset.roadView || 'side';
    if (now !== v) inside().document.querySelector('#pk-fullwidth [data-fw-view]')?.click();
  },
  // Time of day, and which transition brings an encounter in.
  look: () => inside().dispatchEvent(new (inside().CustomEvent)('spindlkin:test-look', { detail: { day: $('hour').value, transition: $('change').value } })),
  hour: () => spindlkin.look()
};
const listed = f => f.samples.map((e, i) => [(i / (f.samples.length - 1)) * f.totalMeters, e]);
const games = { pedalborn, spindlkin };
let game = pedalborn;

// ---- The ride ----------------------------------------------------------------------------------
const wanted = () => {
  const miles = Number($('miles').value), mode = $('mode').value;
  return { mode, start: mode === 'epic' ? 'coast' : $('start').value, miles: mode === 'epic' && miles ? Math.max(20, miles) : miles, terrain: $('terrain').value, seed };
};
function set() {
  if (fight) game.clear();
  ride = null;
  meters = seconds = 0;
  fight = null;
  fought = new Set();
  $('start').disabled = $('mode').value === 'epic';
  game.set(wanted());
}
function begin(made) {
  ride = made;
  const plan = worldPlan({ seed: made.seed, start: made.start, mode: made.mode, story: made.story, miles: Number.isFinite(made.total) ? Math.round((made.total / MILE) * 100) / 100 : Infinity });
  made.plan = plan;
  made.changed = true;
  meters = seconds = 0;
  game.open?.();
  setTimeout(() => ($('wait').hidden = !!ride), 900); // the game is turning to its ride screen
  drawMap();
}
// Where the ride has been laid out to: all of it, or the part of an endless one so far.
const laid = () => ride.points.at(-1)[0];
function around(m) {
  const p = ride.points;
  let lo = 0, hi = p.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (p[mid][0] <= m) lo = mid;
    else hi = mid;
  }
  return [p[lo], p[hi]];
}
const heightAt = m => {
  const [a, b] = around(Math.min(m, laid()));
  return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (m - a[0]) / (b[0] - a[0] || 1)));
};
const gradeAt = m => ((heightAt(m + 40) - heightAt(Math.max(0, m - 40))) / (m < 40 ? m + 40 : 80)) * 100;
const climbTo = m => {
  let up = 0;
  for (let i = 1; i < ride.points.length && ride.points[i - 1][0] < m; i++) up += Math.max(0, Math.min(ride.points[i][1], i && ride.points[i][0] > m ? heightAt(m) : Infinity) - ride.points[i - 1][1]);
  return up * FT;
};
const stops = () => ride.plan.stops(laid());
const nextChange = () => stops().find(s => s.from > meters + 30);
function jump(to) {
  if (!ride) return;
  to = Math.max(0, Math.min(to, Number.isFinite(ride.total) ? ride.total - 50 : to));
  if (fight) endFight();
  ride.reach?.(to + 40 * MILE);
  meters = to;
  seconds = meters / (CRUISE * 0.44704);
  ride.changed = true;
  fought.add(ride.plan.stops(meters + 1).length); // arriving is for looking around; the next place has its fight
  game.seek(meters);
}
// How fast, in Auto: a cruise, and a closer look on the way into, through and out of each change.
function wantedPace() {
  const v = pressed('speed');
  if (fight) return 1;
  if (v !== 'auto') return Number(v);
  const near = stops().slice(1).some(s => Math.abs(s.from - meters) < 1350);
  return near ? 12 : 40;
}
function startFight() {
  if (!ride || fight) return;
  if (game === spindlkin && gradeAt(meters) < -2.8) {
    $('hint').textContent = 'Spindlkin stay away on downhills of 3% or more, as in a real ride. Try again in a moment.';
    return;
  }
  fight = { at: performance.now(), won: false };
  fought.add(ride.plan.stops(meters + 1).length);
  game.fight();
}
function endFight() {
  fight = null;
  game.clear();
}
function tick(t) {
  requestAnimationFrame(tick);
  const real = Math.min(0.1, (t - last) / 1000);
  last = t;
  if (!ride) return;
  const want = wantedPace();
  pace = pressed('speed') === 'auto' ? pace + (want - pace) * Math.min(1, real * 2.5) : want;
  const dt = paused ? 0 : real * (fight ? 1 : pace);
  seconds += dt;
  if (!fight) meters += CRUISE * 0.44704 * dt;
  if (meters >= ride.total - 20) {
    meters = ride.total - 20;
    if (!paused) pause(true, 'Ride finished. Pick a new road, or click the elevation to go back.');
  }
  ride.reach && laid() < meters + 20 * MILE && (ride.reach(meters + 40 * MILE), (ride.changed = true));
  ride.due = (ride.due || 0) + dt;
  if (t - sent > 30) {
    sent = t;
    game.drive({ dt: ride.due });
    ride.due = 0;
  }
  if (fight && !paused) {
    fight.for = (fight.for || 0) + real;
    if (fight.for > 16 && !fight.won) { fight.won = true; game.win(); }
    if (fight.for > 20) endFight();
  } else if (!paused && $('fights').value === 'each') {
    // A mile into each place.
    const here = ride.plan.stops(meters + 1);
    if (!fought.has(here.length) && meters - here.at(-1).from > 1.1 * MILE && gradeAt(meters) > -2) startFight();
  }
  if (t - (tick.drawn || 0) > 100) { tick.drawn = t; draw(); }
}
function pause(on, why) {
  paused = on;
  $('go').textContent = on ? 'Ride' : 'Pause';
  $('go').setAttribute('aria-pressed', String(!on));
  $('hint').textContent = why || 'Auto slows down for each biome change. Click the elevation to jump anywhere.';
}

// ---- The picture beside the game ------------------------------------------------------------------
const LAND = `<path d="M0 0H207C193 53 220 107 200 200 147 187 80 220 0 207Z" fill="#f5d0a0"/><path d="M0 0H32C22 66 42 130 22 209L0 207Z" fill="#378add"/>
<path d="M200 200C253 213 333 187 400 203V400H200C187 347 213 267 200 200Z" fill="#e8975a"/><path d="M207 0H400V203C333 187 253 213 200 200 220 107 193 53 207 0Z" fill="#dfe9f1"/>
<path d="M0 207C80 220 147 187 200 200 213 267 187 347 200 400H0Z" fill="#6fc06d"/><circle cx="200" cy="200" r="88" fill="#6fc06d"/>`;
const at = m => ride.plan.pointAt(m).map(v => v * 10);
function drawMap() {
  const lair = ride.story, words = [['Coast', 112, 30], ['Mountains', 305, 30], ['Pine forest', 92, 388], ['Red rock', 305, 388]];
  $('map').innerHTML = LAND + (lair ? '<circle cx="200" cy="200" r="44" fill="#501313"/><text x="200" y="207" fill="#fcebeb">The Lair</text>' : '') +
    words.map(([w, x, y]) => `<text x="${x}" y="${y}" fill="#10262b">${w}</text>`).join('') +
    '<path id="ahead" fill="none" stroke="#10262b" stroke-opacity=".45" stroke-width="3" stroke-dasharray="5 5"/><path id="ridden" fill="none" stroke="#10262b" stroke-width="5" stroke-linejoin="round"/><circle id="dot" r="9" fill="#ffd84d" stroke="#10262b" stroke-width="3"/>';
}
const line = (a, b) => {
  const n = Math.max(2, Math.ceil((b - a) / 500)), out = [];
  for (let i = 0; i <= n; i++) out.push(at(a + ((b - a) * i) / n).map(v => v.toFixed(1)).join(' '));
  return 'M' + out.join('L');
};
// The stretch of road the elevation shows: all of it, or fifty miles of an endless one.
const span = () => (Number.isFinite(ride.total) ? [0, ride.total] : [Math.max(0, meters - 10 * MILE), Math.max(40 * MILE, meters + 30 * MILE)]);
function drawProfile() {
  const svg = $('profile'), W = svg.clientWidth, H = svg.clientHeight, [a, b] = span(), x = m => ((m - a) / (b - a)) * W;
  const seen = ride.points.filter(p => p[0] >= a && p[0] <= b), step = Math.max(1, Math.floor(seen.length / W)), pick = seen.filter((_, i) => i % step === 0 || i === seen.length - 1);
  const hi = Math.max(...pick.map(p => p[1]), 60), lo = Math.min(...pick.map(p => p[1]), hi - 60), y = e => H - 26 - ((e - lo) / (hi - lo)) * (H - 58);
  const top = pick.map(p => x(p[0]).toFixed(1) + ' ' + y(p[1]).toFixed(1)).join('L'), list = ride.plan.stops(b);
  let html = `<defs><clipPath id="hill"><path d="M${x(pick[0][0])} ${H}L${top}L${x(pick.at(-1)[0])} ${H}Z"/></clipPath></defs><g clip-path="url(#hill)">`;
  list.forEach((s, i) => {
    const from = Math.max(0, x(s.from)), to = Math.min(W, x(list[i + 1]?.from ?? b));
    if (to > from) html += `<rect x="${from}" width="${to - from + 0.5}" height="${H}" fill="${PLACES[s.place][1]}"/>`;
  });
  html += `</g><text x="8" y="20" fill="#a9c6c2" font-size="14">${Math.round(hi * FT).toLocaleString()} ft</text>`;
  const every = (b - a) / MILE > 60 ? 20 : 5;
  for (let m = Math.ceil(a / MILE / every) * every; m * MILE < b; m += every) if (m) html += `<text x="${x(m * MILE)}" y="${H - 7}" fill="#10262b" font-size="13" text-anchor="middle">${m}</text>`;
  svg.innerHTML = html + `<line id="here" y1="0" y2="${H}" stroke="#ffd84d" stroke-width="3"/>`;
  ride.shown = [a, b];
}
function report() {
  const p = ride.points;
  let up = 0, down = 0, longest = 0, top = 0, low = p[0][1], high = low;
  for (let i = 1; i < p.length; i++) {
    const g = ((p[i][1] - p[i - 1][1]) / (p[i][0] - p[i - 1][0])) * 100;
    up = Math.max(up, g);
    down = Math.min(down, g);
    low = Math.min(low, p[i][1]);
    if (p[i][1] - low > 3) { top = p[i][0]; low = high = p[i][1]; }
    if ((high - low) / (p[i][0] - top || 1) > 0.005) longest = Math.max(longest, p[i][0] - top);
  }
  const rows = [['Total climb', Math.round(climbTo(laid())).toLocaleString() + ' ft'], ['Steepest', '+' + up.toFixed(0) + ' / ' + down.toFixed(0) + '%'], ['Longest descent', (longest / MILE).toFixed(1) + ' mi']];
  if (!Number.isFinite(ride.total)) rows[0][0] = 'Climb in ' + Math.round(laid() / MILE) + ' mi';
  $('report').innerHTML = rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  const list = stops();
  $('places').innerHTML = list.map((s, i) => `<li><button data-m="${s.from}"><i style="background:${PLACES[s.place][1]}"></i>${PLACES[s.place][0]}<span>${i ? 'mile ' + (s.from / MILE).toFixed(1) : 'start'}</span></button></li>`).join('');
}
function draw() {
  const [a, b] = ride.shown || [1, 0];
  if (ride.changed || (ride.road || !Number.isFinite(ride.total)) && (meters < a || meters > b - 8 * MILE)) {
    ride.changed = false;
    drawProfile();
    report();
    $('ahead').setAttribute('d', line(0, Math.min(laid(), meters + 120 * MILE)));
  }
  const [c, d] = ride.shown, x = ((meters - c) / (d - c)) * $('profile').clientWidth;
  $('here').setAttribute('x1', x);
  $('here').setAttribute('x2', x);
  $('ridden').setAttribute('d', line(Math.max(0, meters - 120 * MILE), Math.max(50, meters)));
  const [mx, my] = at(meters);
  $('dot').setAttribute('cx', mx);
  $('dot').setAttribute('cy', my);
  const next = nextChange(), here = ride.plan.stops(meters + 1);
  document.querySelectorAll('#places button').forEach((e, i) => e.setAttribute('aria-current', String(i === here.length - 1)));
  const clock = Math.floor(seconds / 3600) + ':' + String(Math.floor(seconds / 60) % 60).padStart(2, '0'), g = gradeAt(meters);
  $('now').innerHTML = [['Mile', (meters / MILE).toFixed(1)], ['Elevation', Math.round(heightAt(meters) * FT).toLocaleString() + ' ft'], ['Trainer grade', g.toFixed(1) + '%'],
    ['Ride time', clock], ['Speed', fight ? (game === pedalborn ? 'Battle' : 'Meeting') : Math.round(pace) + '×'], ['Next change', next ? ((next.from - meters) / MILE).toFixed(1) + ' mi' : 'None']].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
}

// ---- Controls ------------------------------------------------------------------------------------
function load(name) {
  game = games[name];
  ride = null;
  fight = null;
  $('wait').hidden = false;
  $('fight').textContent = game.fightName;
  $('fights').options[0].textContent = name === 'pedalborn' ? 'One battle per biome' : 'One Spindlkin per biome';
  $('fights').options[1].textContent = name === 'pedalborn' ? 'No battles' : 'No encounters';
  $('change').hidden = name !== 'spindlkin';
  const lair = $('start').querySelector('[value=lair]');
  lair.hidden = lair.disabled = name !== 'pedalborn';
  if (name !== 'pedalborn' && $('start').value === 'lair') $('start').value = 'coast';
  frame.src = new URL(game.url, import.meta.url).href;
}
frame.addEventListener('load', async () => {
  const mine = game;
  if (!frame.getAttribute('src')) return;
  if (mine === spindlkin) {
    inside().addEventListener('spindlkin:fullwidth-hud', e => game === spindlkin && spindlkin.hud(e.detail));
    for (let i = 0; i < 100 && !inside().document.querySelector('#pk-fullwidth'); i++) await new Promise(r => setTimeout(r, 100));
  } else for (let i = 0; i < 100 && !pedalborn.ready; i++) await new Promise(r => setTimeout(r, 100));
  await new Promise(r => setTimeout(r, 600));
  if (game === mine) set();
});
window.addEventListener('message', e => {
  if (e.source !== frame.contentWindow || e.data?.source !== 'cycle-quest') return;
  if (e.data.type === 'ready') { pedalborn.ready = true; pedalborn.say({ type: 'resume' }); }
  else if (game === pedalborn) pedalborn.heard(e.data);
});
const choose = (id, then) => $(id).addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  for (const o of $(id).children) o.setAttribute('aria-pressed', String(o === b));
  then(b.dataset.v);
});
choose('game', load);
choose('view', v => game.view(v));
choose('speed', () => pause(false));
$('go').onclick = () => pause(!paused);
$('next').onclick = () => {
  if (!ride) return;
  const n = stops().find(s => s.from - 0.8 * MILE > meters + 30) || (Number.isFinite(ride.total) ? null : (ride.reach(meters + 80 * MILE), stops().find(s => s.from - 0.8 * MILE > meters + 30)));
  if (n) { pause(false); jump(n.from - 0.8 * MILE); }
  else $('hint').textContent = 'No more biome changes ahead on this ride.';
};
$('fight').onclick = () => { pause(false); startFight(); };
$('hour').onchange = () => game.hour($('hour').value);
$('change').onchange = () => spindlkin.look();
for (const id of ['mode', 'start', 'miles', 'terrain']) $(id).onchange = () => { pause(false); set(); };
$('again').onclick = () => { seed = 1 + Math.floor(Math.random() * 999999999); pause(false); set(); };
$('places').onclick = e => { const b = e.target.closest('button'); if (b) jump(Math.max(0, Number(b.dataset.m) - (Number(b.dataset.m) ? 0.8 * MILE : 0))); };
$('profile').onclick = e => {
  if (!ride) return;
  const r = $('profile').getBoundingClientRect(), [a, b] = ride.shown;
  if (paused) pause(false);
  jump(a + ((e.clientX - r.left) / r.width) * (b - a));
};
// The game is laid out for a full-size window and scaled to fit.
const fit = new ResizeObserver(() => {
  frame.style.transform = `scale(${frame.parentElement.clientWidth / 1440})`;
  if (ride) ride.changed = true;
});
fit.observe(frame.parentElement);
load('pedalborn');
requestAnimationFrame(tick);
