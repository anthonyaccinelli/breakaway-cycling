// Workout mode: Coach's structured workouts ridden in the Cycle Quest world. No enemies,
// no chapter miles and no story: the road scrolls, the intervals tick by and pedaling earns
// XP as always. The rider picks STRUCTURED (ERG holds each interval's target) or GUIDED
// (SIM; the rider matches the target). Workouts come from the app (Coach's library and
// today's pick); this module checks them and runs the clock. Pure: no DOM, no storage.

export const WORKOUT_CONTROLS = Object.freeze(['structured', 'guided']);
export const MAX_SEGMENTS = 40;

const text = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const finite = (v, lo, hi) => Number.isFinite(v) && v >= lo && v <= hi;

// A segment is { name, minutes, low, high }: low and high are shares of FTP.
export function cleanSegment(seg) {
  if (!seg || typeof seg !== 'object') return null;
  const minutes = Number(seg.minutes),
    low = Number(seg.low),
    high = Number(seg.high);
  if (!finite(minutes, 0.25, 240) || !finite(low, 0.2, 3) || !finite(high, low, 3)) return null;
  return { name: text(seg.name, 40) || 'Interval', minutes, low, high };
}

// One workout from the app, or null if anything about it is off.
export function cleanWorkout(w) {
  if (!w || typeof w !== 'object' || !Array.isArray(w.segments)) return null;
  const id = text(w.id, 60),
    name = text(w.name, 60);
  if (!id || !name || !w.segments.length || w.segments.length > MAX_SEGMENTS) return null;
  const segments = w.segments.map(cleanSegment);
  if (segments.some(seg => !seg)) return null;
  return {
    id,
    name,
    category: text(w.category, 30),
    description: text(w.description, 200),
    segments
  };
}

export function cleanLibrary(list) {
  const seen = new Set();
  return (Array.isArray(list) ? list : [])
    .slice(0, 60)
    .map(cleanWorkout)
    .filter(w => w && !seen.has(w.id) && seen.add(w.id));
}

// Coach's suggestion for today: a workout from the library (maybe shortened), or rest.
export function cleanToday(today) {
  if (!today || typeof today !== 'object') return null;
  const status = ['planned', 'recovery', 'rest', 'completed', 'choice'].includes(today.status)
    ? today.status
    : 'planned';
  return {
    status,
    workout: cleanWorkout(today.workout),
    label: text(today.label, 40),
    reason: text(today.reason, 240)
  };
}

export function workoutSeconds(w) {
  return Math.round((w?.segments || []).reduce((n, seg) => n + seg.minutes * 60, 0));
}

// Where the clock is: the current segment, its time left, and the next one.
export function workoutAt(w, seconds) {
  const total = workoutSeconds(w),
    t = Math.max(0, Math.min(total, Number(seconds) || 0));
  let start = 0;
  for (let index = 0; index < w.segments.length; index++) {
    const segment = w.segments[index],
      end = start + segment.minutes * 60;
    if (t < end || index === w.segments.length - 1)
      return {
        segment,
        index,
        next: w.segments[index + 1] || null,
        remaining: Math.max(0, end - t),
        progress: Math.min(1, Math.max(0, (t - start) / (end - start || 1))),
        left: Math.max(0, total - t),
        total,
        done: (Number(seconds) || 0) >= total
      };
    start = end;
  }
  return null;
}

// Same targets as Coach: the middle of the range, clamped to what a trainer can hold.
// `adjust` is the rider's nudge (Click + / −): 1.05 is every target 5% harder.
export function targetWatts(ftp, segment, adjust = 1) {
  return Math.max(30, Math.min(1000, Math.round(ftp * ((segment.low + segment.high) / 2) * adjust)));
}
export function targetRange(ftp, segment, adjust = 1) {
  return [Math.round(ftp * segment.low * adjust), Math.round(ftp * segment.high * adjust)];
}
// 'in', 'low' or 'high', with Coach's 5% grace either side.
export function targetState(watts, ftp, segment, adjust = 1) {
  if (!(watts > 0)) return 'low';
  if (watts < ftp * segment.low * adjust * 0.95) return 'low';
  if (watts > ftp * segment.high * adjust * 1.05) return 'high';
  return 'in';
}

// Click + / − in a structured workout: every target 5% harder or easier, from 50% to 150%.
export const NUDGE_STEP = 0.05;
export function nudgeWorkout(run, direction) {
  const next = Math.round(((run.adjust ?? 1) + Math.sign(direction) * NUDGE_STEP) * 100) / 100;
  run.adjust = Math.max(0.5, Math.min(1.5, next));
  return run.adjust;
}
export function nudgeText(adjust = 1) {
  const pct = Math.round((adjust - 1) * 100);
  return pct ? (pct > 0 ? '+' : '\u2212') + Math.abs(pct) + '%' : '';
}

// Targets use Coach's FTP when Coach has one; otherwise the rider's Cycle Quest FTP.
export function cleanFTP(value) {
  const n = Math.round(Number(value));
  return Number.isFinite(n) && n >= 50 && n <= 2000 ? n : null;
}

// The ride's workout: the plan plus its clock. Saved with the character.
export function startWorkout(w, { control = 'structured', from = 'library', ftp = null } = {}) {
  const plan = cleanWorkout(w);
  if (!plan) throw Error('That workout could not be loaded.');
  return {
    ...plan,
    control: WORKOUT_CONTROLS.includes(control) ? control : 'structured',
    from: from === 'coach' ? 'coach' : 'library',
    ftp: cleanFTP(ftp),
    adjust: 1,
    elapsed: 0,
    inRange: 0,
    measured: 0,
    done: false
  };
}

// Advance the clock while the ride is running. Returns { segmentChanged, finished }.
export function advanceWorkout(run, dt, watts, ftp) {
  if (!run || run.done || !(dt > 0)) return { segmentChanged: false, finished: false };
  const before = workoutAt(run, run.elapsed);
  run.elapsed = Math.min(workoutSeconds(run), run.elapsed + dt);
  if (Number.isFinite(watts)) {
    run.measured += dt;
    if (targetState(watts, ftp, before.segment, run.adjust ?? 1) === 'in') run.inRange += dt;
  }
  const after = workoutAt(run, run.elapsed);
  run.done = after.done;
  return { segmentChanged: after.index !== before.index, finished: run.done };
}

export function validWorkoutRun(run) {
  if (run === undefined || run === null) return true;
  const plan = cleanWorkout(run);
  return (
    !!plan &&
    WORKOUT_CONTROLS.includes(run.control) &&
    finite(run.elapsed, 0, workoutSeconds(plan)) &&
    finite(run.inRange ?? 0, 0, 1e6) &&
    finite(run.measured ?? 0, 0, 1e6) &&
    finite(run.adjust ?? 1, 0.5, 1.5) &&
    (run.ftp === undefined || run.ftp === null || cleanFTP(run.ftp) === run.ftp) &&
    typeof run.done === 'boolean'
  );
}

// The interval chart: one bar per segment, width by time, height by intensity, coloured by
// zone like Coach. `at` (0–1) draws the progress marker. Returns an SVG string.
export function zoneColor(seg) {
  return seg.low < 0.6 ? '#86b5da' : seg.low < 0.8 ? '#63d8bd' : seg.low < 1 ? '#f9be70' : '#fb7489';
}
export function intervalChart(w, { at = null, current = -1 } = {}) {
  const total = workoutSeconds(w) || 1,
    top = Math.max(1.2, ...w.segments.map(seg => seg.high));
  let x = 0;
  const bars = w.segments
    .map((seg, i) => {
      const width = ((seg.minutes * 60) / total) * 1000,
        height = (seg.high / top) * 96;
      const bar =
        '<rect x="' +
        x.toFixed(1) +
        '" y="' +
        (100 - height).toFixed(1) +
        '" width="' +
        Math.max(1, width - 3).toFixed(1) +
        '" height="' +
        height.toFixed(1) +
        '" fill="' +
        zoneColor(seg) +
        '"' +
        (current >= 0 && i < current ? ' opacity="0.45"' : '') +
        '/>';
      x += width;
      return bar;
    })
    .join('');
  const marker =
    at === null
      ? ''
      : '<rect x="' +
        Math.max(0, Math.min(996, at * 1000 - 2)).toFixed(1) +
        '" y="0" width="4" height="100" fill="#fff"/>';
  return (
    '<svg class="cq-workout-chart" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">' +
    bars +
    marker +
    '</svg>'
  );
}

export function clockText(seconds) {
  const t = Math.max(0, Math.ceil(Number(seconds) || 0)),
    h = Math.floor(t / 3600),
    m = Math.floor((t % 3600) / 60),
    s = t % 60;
  return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0');
}
