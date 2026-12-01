const Se = (e) => String(e).padStart(2, "0"), ke = (e) => `${e.getFullYear()}-${Se(e.getMonth() + 1)}-${Se(e.getDate())}`, ee = (e) => {
  const [n, s, t] = e.split("-").map(Number);
  return new Date(n, s - 1, t, 12);
}, P = (e, n) => {
  const s = ee(e);
  return s.setDate(s.getDate() + n), ke(s);
}, te = (e) => (ee(e).getDay() + 6) % 7, W = (e) => P(e, -te(e)), de = (e, n) => Math.round((ee(n).getTime() - ee(e).getTime()) / 864e5), Qe = () => ke(/* @__PURE__ */ new Date()), Xe = (e) => typeof e == "string" && /^\d{4}-\d{2}-\d{2}$/.test(e), et = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], Ie = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], H = (e) => {
  const n = ee(e);
  return `${et[n.getMonth()]} ${n.getDate()}`;
}, re = (e) => Ie[te(e)], Me = Ie, tt = {
  recovery: ["Mirror Pond", "Drake Park", "Shevlin", "Riverbend", "Farewell Bend"],
  endurance: ["Deschutes", "Tumalo", "Skyliners", "Elk Lake", "Sparks Lake", "Todd Lake", "Crane Prairie", "Wickiup"],
  tempo: ["Pilot Butte", "Awbrey", "Phil’s", "Shevlin Loop", "Lava Lands", "Cline Falls"],
  sweetspot: ["Bachelor", "Broken Top", "Tam McArthur", "Tumalo Mountain", "Ball Butte", "Paulina Peak"],
  threshold: ["Smith Rock", "Newberry", "McKenzie Pass", "Santiam", "Sisters", "Dee Wright"],
  vo2: ["Black Butte", "Three Fingered Jack", "Lava Butte", "Mt. Washington", "Belknap"],
  anaerobic: ["Misery Ridge", "Monkey Face", "Asterisk Pass"]
}, V = {
  recovery: "Recovery",
  endurance: "Endurance",
  tempo: "Tempo",
  sweetspot: "Sweet Spot",
  threshold: "Threshold",
  vo2: "VO2 Max",
  anaerobic: "Anaerobic"
}, nt = ["sweetspot", "threshold", "vo2", "anaerobic"], le = (e) => nt.includes(e), ve = (e, n, s) => Math.max(n, Math.min(s, e)), pe = (e, n = 2) => Math.round(e * 10 ** n) / 10 ** n;
function Ne(e) {
  let n = 0, s = 0;
  for (const o of e) {
    const a = o.start, d = o.end ?? o.start, h = o.end === void 0 ? 1 : 8;
    let f = 0;
    for (let u = 0; u < h; u++) {
      const p = a + (d - a) * ((u + 0.5) / h);
      f += p ** 4;
    }
    s += f / h * o.sec, n += o.sec;
  }
  const t = n ? (s / n) ** 0.25 : 0;
  return { seconds: n, if: pe(t), tss: Math.round(n / 3600 * t * t * 100) };
}
function st(e, n, s) {
  const t = ve(n, 1, 10);
  switch (e) {
    case "tempo":
      return { work: 10 + 2 * t, rest: 4, on: 0.8 + t * 5e-3, off: 0.6, maxWork: 100, label: "tempo" };
    case "sweetspot":
      return s === "climb" ? { work: 12 + 2 * t, rest: 6, on: 0.88 + t * 4e-3, off: 0.55, maxWork: 90, label: "sweet spot climbs at 70–75 rpm" } : { work: 8 + 2 * t, rest: 5, on: 0.88 + t * 4e-3, off: 0.55, maxWork: 90, label: "sweet spot" };
    case "threshold":
      return s === "overunder" ? { work: 3 * Math.max(2, Math.round((6 + t) / 3)), rest: 5, on: 0.95, off: 0.55, maxWork: 60, label: "over-unders (2 min 95% / 1 min 105%)" } : { work: 6 + t, rest: 5, on: 0.95 + t * 5e-3, off: 0.55, maxWork: 60, label: "threshold" };
    case "vo2":
      return { work: 2 + t * 0.2, rest: 2 + t * 0.2, on: 1.1 + t * 0.01, off: 0.5, maxWork: 24, label: "VO2 max" };
    case "anaerobic":
      return { work: 0.5 + t * 0.05, rest: 3, on: 1.35 + t * 0.015, off: 0.5, maxWork: 10, label: "anaerobic" };
    default:
      return { work: 0, rest: 0, on: 0, off: 0, maxWork: 0, label: e };
  }
}
function at(e, n, s, t = 0) {
  const o = tt[e];
  return o[(Math.round(n / 15) + s + t) % o.length];
}
function O(e, n, s, t = {}) {
  n = ve(Math.round(n / 5) * 5, 20, 360), s = pe(ve(s, 1, 10), 1);
  const o = t.variant ?? "standard", a = [], d = n >= 45 ? 10 : 5, h = n >= 45 ? 5 : 3;
  let f = n - d - h;
  a.push({ sec: d * 60, start: 0.45, end: 0.7 });
  let u = "";
  if (t.opener) {
    const l = f - 9;
    a.push({ sec: Math.max(0, l) * 60, start: 0.65 });
    for (let b = 0; b < 3; b++)
      a.push({ sec: 60, start: 1.15 }), a.push({ sec: 120, start: 0.55 });
    u = "Easy spin with 3 × 1 min openers to wake the legs up before race day.";
  } else if (e === "recovery")
    a.push({ sec: f * 60, start: 0.5 }), u = "Very easy spinning to help you absorb recent training. Keep it conversational.";
  else if (e === "endurance") {
    const l = 0.63 + s * 7e-3;
    if (s >= 4 && f >= 60) {
      const b = Math.floor(f / 30);
      for (let R = 0; R < b; R++)
        a.push({ sec: 1560, start: l }), a.push({ sec: 240, start: 0.82 });
      const x = f - b * 30;
      x > 0 && a.push({ sec: x * 60, start: l }), u = `Steady aerobic riding at ${Math.round(l * 100)}% with short tempo surges every 30 minutes to build durability.`;
    } else
      a.push({ sec: f * 60, start: l }), u = `Steady aerobic riding at ${Math.round(l * 100)}% FTP. Smooth pedaling, fuel early.`;
  } else {
    const l = st(e, s, o);
    l.work = e === "vo2" ? Math.round(l.work * 2) / 2 : e === "anaerobic" ? Math.round(l.work * 4) / 4 : Math.round(l.work), l.rest = e === "vo2" ? l.work : l.rest, l.work > f && (l.work = Math.floor(f));
    const b = l.work + l.rest;
    let x = Math.max(1, Math.floor((f + l.rest) / b));
    x = Math.max(1, Math.min(x, Math.floor(l.maxWork / l.work)));
    for (let A = 0; A < x; A++) {
      if (o === "overunder" && e === "threshold") {
        const j = Math.max(1, Math.round(l.work / 3));
        for (let z = 0; z < j; z++)
          a.push({ sec: 120, start: 0.95 }), a.push({ sec: 60, start: 1.05 });
      } else
        a.push({ sec: Math.round(l.work * 60), start: pe(l.on) });
      A < x - 1 && a.push({ sec: Math.round(l.rest * 60), start: l.off });
    }
    const R = a.slice(1).reduce((A, j) => A + j.sec, 0) / 60, S = f - R;
    S >= 1 && a.push({ sec: Math.round(S * 60), start: 0.65 });
    const F = l.work < 1 ? `${Math.round(l.work * 60)} sec` : `${pe(l.work, 1)} min`;
    u = `${x} × ${F} ${l.label} at ${Math.round(l.on * 100)}% FTP` + (S >= 5 ? `, finishing with ${Math.round(S)} min endurance.` : ".");
  }
  a.push({ sec: h * 60, start: 0.65, end: 0.45 }), f = 0;
  const p = Ne(a), c = t.opener ? "Starting Line" : at(e, n, Math.floor(s), o === "standard" ? 0 : 3);
  return {
    id: `${e}-${n}-${s}-${o}${t.opener ? "-op" : ""}`,
    name: c,
    zone: e,
    level: s,
    minutes: Math.round(p.seconds / 60),
    steps: a,
    if: p.if,
    tss: p.tss,
    summary: u
  };
}
function ot(e, n) {
  const s = [], t = (o) => {
    !s.some((a) => a.id === o.id) && o.id !== e.id && s.push(o);
  };
  return t(O(e.zone, e.minutes, e.level - 1)), t(O(e.zone, e.minutes, e.level + 1)), e.minutes > 45 && t(O(e.zone, e.minutes - 30, e.level)), e.minutes + 30 <= Math.max(n, e.minutes) && t(O(e.zone, e.minutes + 30, e.level)), le(e.zone) && t(O("endurance", e.minutes, 3)), t(O("recovery", Math.min(60, e.minutes), 1)), s;
}
const rt = (e, n, s) => {
  let t = 0;
  for (const o of e.steps) {
    if (s < t + o.sec) {
      const a = o.end === void 0 ? o.start : o.start + (o.end - o.start) * ((s - t) / o.sec);
      return Math.round(a * n);
    }
    t += o.sec;
  }
  return 0;
}, it = {
  id: "base-a",
  name: "Strength A — Squat focus",
  minutes: 45,
  focus: "Build leg strength and hip stability",
  exercises: [
    { name: "Back squat", sets: 4, reps: "6", alt: "Goblet squat", note: "Leave 2 reps in reserve" },
    { name: "Romanian deadlift", sets: 3, reps: "8", alt: "Dumbbell RDL" },
    { name: "Bulgarian split squat", sets: 3, reps: "8 / leg", alt: "Reverse lunge" },
    { name: "Single-leg calf raise", sets: 3, reps: "12 / leg", alt: "Bodyweight on a step" },
    { name: "Dead bug", sets: 3, reps: "10 / side", alt: "—" },
    { name: "Pallof press", sets: 3, reps: "10 / side", alt: "Band anti-rotation hold" }
  ]
}, dt = {
  id: "base-b",
  name: "Strength B — Hinge focus",
  minutes: 45,
  focus: "Posterior chain and single-leg power",
  exercises: [
    { name: "Trap-bar deadlift", sets: 4, reps: "5", alt: "Dumbbell deadlift", note: "Leave 2 reps in reserve" },
    { name: "Step-up (knee height)", sets: 3, reps: "8 / leg", alt: "Bodyweight step-up" },
    { name: "Single-leg RDL", sets: 3, reps: "8 / leg", alt: "Kickstand RDL" },
    { name: "Hip thrust", sets: 3, reps: "10", alt: "Glute bridge" },
    { name: "Side plank", sets: 3, reps: "30 s / side", alt: "—" },
    { name: "Bird dog", sets: 3, reps: "8 / side", alt: "—" }
  ]
}, lt = {
  id: "maintain",
  name: "Strength — Maintenance",
  minutes: 35,
  focus: "Keep strength while bike intensity rises",
  exercises: [
    { name: "Back squat", sets: 3, reps: "4", alt: "Goblet squat", note: "Heavy but crisp — no grinding" },
    { name: "Romanian deadlift", sets: 3, reps: "5", alt: "Dumbbell RDL" },
    { name: "Split squat", sets: 2, reps: "6 / leg", alt: "Reverse lunge" },
    { name: "Plank", sets: 3, reps: "40 s", alt: "—" }
  ]
}, ct = {
  id: "activate",
  name: "Strength — Activation",
  minutes: 25,
  focus: "Stay strong without adding fatigue",
  exercises: [
    { name: "Goblet squat", sets: 2, reps: "5 (light, fast)", alt: "Bodyweight squat" },
    { name: "Glute bridge", sets: 2, reps: "10", alt: "—" },
    { name: "Lateral band walk", sets: 2, reps: "12 / side", alt: "—" },
    { name: "Dead bug", sets: 2, reps: "8 / side", alt: "—" }
  ]
};
function ut(e, n, s) {
  return e === "event" || e === "taper" || s <= 2 ? 0 : n ? e === "base" ? 1 : 0 : e === "base" ? 2 : 1;
}
function xe(e, n) {
  return e === "base" ? n % 2 === 0 ? it : dt : e === "build" ? lt : ct;
}
function pt(e, n, s) {
  const t = W(e), o = W(n), a = Math.max(0, Math.round(de(t, o) / 7)), d = a >= 1 ? 1 : 0;
  let h = a - d;
  const f = Math.min(5, Math.max(0, Math.ceil(h * 0.25)));
  h -= f;
  const u = Math.min(8, Math.max(0, Math.ceil(h * 0.45)));
  h -= u;
  const c = [["base", h], ["build", u], ["specialty", f], ["taper", d]], l = [];
  let b = t;
  for (const [x, R] of c)
    for (let S = 1; S <= R; S++) {
      const F = x !== "taper" && S % 4 === 0;
      l.push({ start: b, phase: x, phaseWeek: S, phaseWeeks: R, recovery: F, label: mt(x, S, R, F) }), b = P(b, 7);
    }
  for (let x = o; x <= W(s); x = P(x, 7))
    l.push({ start: x, phase: "event", phaseWeek: 1, phaseWeeks: 1, recovery: !1, label: "Race week" });
  return l;
}
const Oe = { base: "Base", build: "Build", specialty: "Specialty", taper: "Taper", event: "Race" }, ht = (e) => Oe[e];
function mt(e, n, s, t) {
  return e === "taper" ? "Taper week" : `${Oe[e]} ${n} of ${s}${t ? ", recovery" : ""}`;
}
const Z = (e, n) => e.weekOverrides[n] ?? e.availability;
function ft(e) {
  if (e.phase === "taper" || e.phase === "event") return 3;
  const n = e.phaseWeek - 1 - Math.floor((e.phaseWeek - 1) / 4), t = (e.phase === "base" ? 1.5 : e.phase === "build" ? 3 : 4.5) + n * (e.phase === "base" ? 0.6 : 0.8);
  return Math.min(9.5, e.recovery ? t - 1.5 : t);
}
function gt(e) {
  const n = e.phase === "base" && e.phaseWeek > e.phaseWeeks / 2;
  switch (e.phase) {
    case "base":
      return [{ zone: "sweetspot", cap: 90 }, n ? { zone: "threshold", cap: 90 } : { zone: "sweetspot", opts: { variant: "climb" }, cap: 90 }, { zone: "tempo", cap: 90 }];
    case "build":
      return [{ zone: "threshold", cap: 90 }, { zone: "vo2", cap: 75 }, { zone: "sweetspot", cap: 90 }];
    case "specialty":
      return [{ zone: "threshold", opts: { variant: "overunder" }, cap: 90 }, { zone: "vo2", cap: 75 }, { zone: "sweetspot", cap: 90 }];
    case "taper":
      return [{ zone: "vo2", cap: 60 }];
    default:
      return [];
  }
}
const vt = (e) => e.includes("overunder") ? { variant: "overunder" } : e.includes("climb") ? { variant: "climb" } : void 0;
let bt = 0;
const $e = (e, n) => `${n}-${e}-${(++bt).toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
function X(e, n, s, t, o, a) {
  return { id: $e(e, "ride"), date: e, plannedDate: e, kind: "ride", role: n, plannedRole: n, workout: O(s, t, o, a), status: "planned", locked: !1 };
}
function kt(e, n, s) {
  const t = Z(n, e.start), o = [0, 1, 2, 3, 4, 5, 6].map((k) => P(e.start, k));
  if (e.phase === "event") return $t(e, n, o, t);
  const a = [0, 1, 2, 3, 4, 5, 6].filter((k) => t[k] >= 30);
  if (!a.length) return [];
  const d = e.recovery ? 0.65 : e.phase === "taper" ? 0.6 : 1, h = ft(e), f = a.reduce((k, T) => k + t[T], 0), u = a.filter((k) => k >= 5), p = u.length ? u : a, c = a.length >= 3 && Math.max(...p.map((k) => t[k])) >= 90 ? p.reduce((k, T) => t[T] > t[k] ? T : k) : -1;
  let l = e.recovery ? 0 : e.phase === "taper" ? 1 : 2;
  !e.recovery && (e.phase === "build" || e.phase === "specialty") && a.length >= 5 && f >= 420 && (l = 3), l = Math.min(l, a.filter((k) => k !== c).length);
  const b = [], x = a.filter((k) => k !== c && t[k] >= 45).sort((k, T) => R(T) - R(k));
  function R(k) {
    return t[k] - (c >= 0 && k === c + 1 ? 60 : 0) - (k === 0 ? 10 : 0);
  }
  for (const k of x) {
    if (b.length >= l) break;
    b.some((T) => Math.abs(T - k) === 1) || b.push(k);
  }
  b.sort((k, T) => k - T);
  const S = gt(e), F = [], A = /* @__PURE__ */ new Map();
  if (b.forEach((k, T) => {
    const q = S[T % S.length], I = X(o[k], "key", q.zone, Math.min(t[k], q.cap) * d, h, q.opts);
    A.set(k, I);
  }), c >= 0) {
    const k = "endurance", T = e.phase === "base" ? 3 : e.phase === "build" ? 5 : 6;
    A.set(c, X(o[c], "long", k, Math.min(t[c], 300) * d, e.recovery ? 2 : T));
  }
  for (const k of a) {
    if (A.has(k)) continue;
    const T = b.includes(k - 1), q = (e.recovery || T) && T ? "recovery" : "endurance";
    A.set(k, X(o[k], q === "recovery" ? "recovery" : "easy", q, Math.min(t[k], 75) * d, 2));
  }
  const j = ut(e.phase, e.recovery, s), z = [], J = xe(e.phase, e.phaseWeek % 2), ae = (k) => {
    const T = A.get(k), q = t[k] - J.minutes;
    return b.includes(k) || k === c ? q >= 60 : q >= 0 || T !== void 0 && q >= -15;
  }, me = [...b, ...a.filter((k) => !b.includes(k) && k !== c), c];
  for (const k of me) {
    if (z.length >= j) break;
    k < 0 || !ae(k) || b.includes(k + 1) || z.some((T) => Math.abs(T - k) <= 1) || z.push(k);
  }
  return z.forEach((k, T) => {
    const q = xe(e.phase, T + e.phaseWeek % 2);
    F.push({ id: $e(o[k], "str"), date: o[k], plannedDate: o[k], kind: "strength", role: "easy", strength: q, status: "planned", locked: !1 });
    const I = A.get(k);
    if (I != null && I.workout) {
      const oe = t[k] - q.minutes;
      oe < 30 ? A.delete(k) : oe < I.workout.minutes && (I.workout = O(I.workout.zone, oe, I.workout.level, vt(I.workout.id)));
    }
  }), [...A.values(), ...F].sort((k, T) => k.date.localeCompare(T.date));
}
function $t(e, n, s, t) {
  const o = [], { start: a, end: d, name: h } = n.event;
  return s.forEach((f, u) => {
    if (f >= a && f <= d) {
      const l = de(a, f) + 1;
      o.push({ id: $e(f, "evt"), date: f, plannedDate: f, kind: "event", role: "key", eventLabel: `${h}, day ${l}`, status: "planned", locked: !0 });
      return;
    }
    if (f > d) return;
    const p = de(f, a), c = Math.max(30, Math.min(t[u] || 45, 60));
    p === 1 ? o.push(X(f, "opener", "endurance", 40, 2, { opener: !0 })) : p === 3 ? o.push(X(f, "key", "vo2", Math.min(c, 50), 2)) : p >= 4 && t[u] >= 30 && o.push(X(f, "easy", "endurance", Math.min(c, 45), 2));
  }), o;
}
function je(e, n) {
  const s = pt(e.planStart, e.event.start, e.event.end), t = W(n), o = W(e.event.start), a = [];
  for (const d of s) {
    if (d.start < t) continue;
    const h = Math.round(de(d.start, o) / 7);
    a.push(...kt(d, e, h).filter((f) => f.date >= n || f.kind === "event"));
  }
  return { weeks: s, items: a };
}
function yt(e, n) {
  const { weeks: s, items: t } = je(e, e.planStart > n ? e.planStart : n);
  return { version: 5, settings: e, weeks: s, items: t, checkIns: [], changes: [] };
}
function he(e, n) {
  const s = e.items.filter((d) => d.date < n || d.locked || d.status === "done" || d.kind === "outside"), { weeks: t, items: o } = je(e.settings, n), a = o.filter((d) => d.kind === "event" ? !s.some((h) => h.kind === "event" && h.date === d.date) : !s.some((h) => h.date === d.date && h.locked && (h.kind === d.kind || h.kind === "outside" && d.kind === "ride")));
  return { ...e, weeks: t, items: [...s, ...a].sort((d, h) => d.date.localeCompare(h.date)) };
}
const Ye = { name: "Oregon Trail Gravel Grinder", start: "2027-07-07", end: "2027-07-11", miles: 300, climbPerDayFt: 4e3 }, Le = { name: "Stage race", start: "2027-06-11" }, wt = (e) => ({
  ftp: 280,
  // Mon off, Tue 75, Wed 60, Thu 75, Fri off, Sat 150, Sun 120 → 8 h max
  availability: [0, 75, 60, 75, 0, 150, 120],
  weekOverrides: {},
  event: { ...Ye },
  planStart: e,
  modePrefs: { ...ye }
}), ye = {
  recovery: "pedalkin",
  endurance: "pedalkin",
  tempo: "pedalkin",
  sweetspot: "pedalkin",
  threshold: "cyclequest",
  vo2: "cyclequest",
  anaerobic: "cyclequest"
}, U = { classic: "Classic", cyclequest: "Cycle Quest", pedalkin: "Spindlkin" }, ue = (e, n) => e.mode ?? (e.workout ? (n.modePrefs ?? ye)[e.workout.zone] : "classic"), Y = (e) => {
  if (e.kind === "strength") return e.strength.name;
  if (e.kind === "event") return e.eventLabel ?? "Event";
  if (e.kind === "outside") return `${e.actual.name} (${e.actual.minutes} min)`;
  const n = e.workout;
  return `${n.name} (${V[n.zone]}, ${n.minutes} min)`;
};
function ne(e) {
  if (e.status === "skipped" || e.status === "missed") return !1;
  if (e.kind === "event") return !0;
  if (e.kind === "outside") {
    const n = e.actual;
    return Math.sqrt(n.tss / (n.minutes / 60) / 100) >= 0.85 || n.tss >= 150;
  }
  return e.kind === "ride" && !!e.workout && le(e.workout.zone);
}
const se = (e, n) => e.items.filter((s) => s.date === n && (s.kind === "ride" || s.kind === "outside" || s.kind === "event") && s.status !== "skipped"), G = (e, n) => se(e, n).some(ne), Te = (e, n) => !e.locked && e.status === "planned" && e.date >= n && e.kind === "ride";
function K(e, n, s, t) {
  const o = { itemId: n.id, date: n.date, before: s, after: Y(n), reason: t, at: Date.now() };
  return e.changes.unshift(o), e.changes.splice(60), o;
}
function Ee(e, n, s) {
  const t = Y(n);
  return n.workout = O("endurance", n.workout.minutes, 3), n.role = "easy", K(e, n, t, s);
}
function De(e, n, s, t) {
  const o = e.items.find((p) => p.id === n);
  if (!o || o.date === s || o.status !== "planned" || o.kind === "event" || o.kind === "outside") return [];
  if (s < t) return [];
  const a = o.date, d = [], h = `${Y(o)} on ${H(a)}`, f = e.items.find((p) => p.date === s && p.kind === o.kind && p.status === "planned" && p.id !== n);
  if (f) {
    const p = `${Y(f)} on ${H(s)}`;
    f.date = a, d.push(K(e, f, p, `Swapped to ${H(a)} to make room for your move.`));
  }
  o.date = s, o.locked = !0, d.push(K(e, o, h, `You moved this to ${H(s)}.`));
  const u = /* @__PURE__ */ new Set([W(a), W(s)]);
  return d.push(...ce(e, [...u], t)), d;
}
function Re(e, n, s, t, o = "You swapped this workout.") {
  const a = e.items.find((h) => h.id === n);
  if (!a || a.kind !== "ride" || a.status !== "planned") return [];
  const d = Y(a);
  return a.workout = s, a.role = le(s.zone) ? "key" : "easy", a.locked = !0, [K(e, a, d, o), ...ce(e, [W(a.date)], t)];
}
function St(e, n, s, t) {
  const o = e.items.find((a) => a.id === n);
  return o ? (o.status = s, s === "skipped" ? ce(e, [W(o.date)], t) : []) : [];
}
function ce(e, n, s) {
  const t = [];
  for (const o of n.sort()) {
    const a = [0, 1, 2, 3, 4, 5, 6].map((p) => P(o, p)), d = e.items.filter((p) => p.date >= o && p.date <= a[6]), h = e.items.filter((p) => p.plannedDate >= o && p.plannedDate <= a[6] && p.kind === "ride" && p.plannedRole === "key").length, f = d.filter((p) => p.kind !== "strength" && ne(p)), u = Math.max(h, f.filter((p) => p.locked || p.kind === "event" || p.kind === "outside" || p.status === "done").length);
    if (f.length > u) {
      const p = f.filter((c) => Te(c, s)).sort((c, l) => l.date.localeCompare(c.date)).slice(0, f.length - u);
      for (const c of p) t.push(Ee(e, c, `This week already had ${u} hard session${u === 1 ? "" : "s"}, so this one became endurance.`));
    }
    for (let p = -1; p < 7; p++) {
      const c = P(o, p), l = P(c, 1);
      if (l < s || !G(e, c) || !G(e, l)) continue;
      const b = [...se(e, l), ...se(e, c)].find((R) => ne(R) && Te(R, s));
      if (!b) continue;
      const x = Mt(e, b, a, s);
      t.push(x ?? Ee(e, b, "Changed to endurance so you don’t have two hard days in a row."));
    }
    for (const p of d.filter((c) => c.kind === "strength" && c.status === "planned" && c.date >= s))
      if (G(e, P(p.date, 1))) {
        const c = "Heads-up: lifting the day before a hard ride can blunt it. Consider moving one of them.";
        e.changes.some((l) => l.itemId === p.id && l.reason === c && l.date === p.date) || t.push(K(e, p, Y(p), c));
      }
  }
  return t;
}
function Mt(e, n, s, t) {
  const o = Z(e.settings, s[0]), a = n.workout.minutes, d = n.date;
  for (const h of s) {
    if (h < t || h === d || o[te(h)] < Math.min(a, 60)) continue;
    const f = se(e, h);
    if (f.some((l) => ne(l) || l.locked || l.status !== "planned" || l.kind !== "ride" || l.role === "long")) continue;
    const u = Z(e.settings, W(d))[te(d)];
    if (f.some((l) => {
      var b;
      return (((b = l.workout) == null ? void 0 : b.minutes) ?? 0) > u + 5;
    })) continue;
    n.date = h;
    const p = !G(e, P(h, -1)) && !G(e, P(h, 1));
    if (n.date = d, !p) continue;
    const c = `${Y(n)} on ${H(d)}`;
    for (const l of f)
      l.date = d;
    return n.date = h, K(e, n, c, `Moved to ${H(h)} so there’s an easy day between hard sessions${f.length ? " (swapped with the easy ride)" : ""}.`);
  }
  return null;
}
function xt(e, n, s) {
  var d, h;
  const t = e.items.find((f) => f.id === n);
  if (!t || t.status !== "missed" || t.kind === "event" || t.kind === "outside") return [];
  const o = t.kind === "ride" && ne({ ...t, status: "planned" }), a = ((d = t.workout) == null ? void 0 : d.minutes) ?? ((h = t.strength) == null ? void 0 : h.minutes) ?? 45;
  for (let f = 0; f < 7; f++) {
    const u = P(s, f);
    if (Z(e.settings, W(u))[te(u)] < Math.min(a, 45)) continue;
    if (t.kind === "strength") {
      if (e.items.some((l) => l.date === u && l.kind === "strength" && l.status === "planned") || G(e, P(u, 1))) continue;
    } else if (G(e, u) || se(e, u).some((l) => l.locked || l.status !== "planned") || o && (G(e, P(u, -1)) || G(e, P(u, 1)))) continue;
    const p = `${Y(t)} on ${H(t.date)} (missed)`, c = [];
    if (t.kind === "ride") for (const l of se(e, u)) {
      const b = Y(l);
      l.status = "skipped", c.push(K(e, l, b, `Replaced by your rescheduled ${t.workout.name}.`));
    }
    return t.date = u, t.status = "planned", t.locked = !0, c.push(K(e, t, p, `Rescheduled to ${H(u)}.`)), [...c, ...ce(e, [W(u)], s)];
  }
  return [];
}
function Lt(e, n) {
  const s = e.filter((t) => t.date < n && t.restingHr).slice(-14).map((t) => t.restingHr);
  return s.length >= 3 ? s.reduce((t, o) => t + o, 0) / s.length : void 0;
}
function Ce(e, n = []) {
  let s = 0;
  const t = [], o = (h, f) => {
    s += h, t.push(f);
  };
  e.bodyBattery < 25 ? o(3, `Body Battery is very low (${e.bodyBattery})`) : e.bodyBattery < 45 && o(1, `Body Battery is low (${e.bodyBattery})`), e.sleepScore < 50 ? o(2, `Sleep score is poor (${e.sleepScore})`) : e.sleepScore < 65 && o(1, `Sleep score is fair (${e.sleepScore})`), e.hrvStatus === "poor" ? o(3, "HRV status is Poor") : e.hrvStatus === "low" ? o(2, "HRV status is Low") : e.hrvStatus === "unbalanced" && o(1, "HRV status is Unbalanced");
  const a = Lt(n, e.date);
  a && e.restingHr && e.restingHr - a >= 7 ? o(2, `Resting HR is ${Math.round(e.restingHr - a)} bpm above your usual`) : a && e.restingHr && e.restingHr - a >= 4 && o(1, `Resting HR is a little high (+${Math.round(e.restingHr - a)})`), e.feel <= 1 ? o(3, "You feel awful") : e.feel === 2 && o(1, "You feel below par");
  const d = s >= 4 ? "red" : s >= 2 ? "yellow" : "green";
  return t.length || t.push("Everything looks normal"), { level: d, reasons: t, score: s };
}
function Ae(e, n) {
  if (!(e != null && e.workout) || e.status !== "planned" || n.level === "green" || e.locked) return null;
  const s = e.workout;
  return n.level === "red" ? s.zone === "recovery" ? null : { workout: O("recovery", Math.min(45, s.minutes), 1), why: "Several recovery signals are off. Swap to an easy spin today; Coach will keep the week balanced." } : le(s.zone) ? { workout: O(s.zone, s.minutes, Math.max(1, s.level - 1.5)), why: "Some signals are a bit low. Same workout type, easier version." } : s.minutes > 60 ? { workout: O(s.zone, Math.max(45, s.minutes - 30), s.level), why: "Some signals are a bit low. Shorter ride today." } : null;
}
const Tt = { 1: 0.5, 2: 0.6, 3: 0.68, 4: 0.75, 5: 0.82, 6: 0.88, 7: 0.93, 8: 0.98, 9: 1.03, 10: 1.08 };
function Et(e, n, s, t) {
  const o = s ? Math.min(1.2, s * 1.06 / n) : Tt[Math.round(t ?? 4)] ?? 0.75;
  return Math.round(e / 60 * o * o * 100);
}
function _e(e, n, s) {
  const t = Et(n.minutes, e.settings.ftp, n.avgPower, n.rpe), o = {
    id: `out-${n.startedAt ?? Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    date: n.date,
    plannedDate: n.date,
    kind: "outside",
    role: "easy",
    status: "done",
    locked: !0,
    actual: { minutes: Math.round(n.minutes), tss: t, avgPower: n.avgPower, source: n.source ?? "manual", name: n.name || "Outside ride", startedAt: n.startedAt }
  };
  e.items.push(o);
  const a = [], d = e.items.find((u) => u.date === n.date && u.kind === "ride" && u.status === "planned");
  if (d != null && d.workout) {
    const u = Y(d), p = t >= d.workout.tss * 0.7;
    d.status = p ? "done" : "skipped", a.push({
      itemId: d.id,
      date: n.date,
      before: u,
      after: p ? "Completed by your ride" : "Replaced by your ride",
      reason: p ? `Your ride (${t} TSS) covered the planned ${d.workout.tss} TSS.` : `Your ride counts instead (${t} TSS vs ${d.workout.tss} planned).`,
      at: Date.now()
    });
  }
  const h = P(n.date, 1);
  if ((ne(o) || (d != null && d.workout ? t >= d.workout.tss * 1.4 && t >= 100 : t >= 120)) && h >= s) {
    const u = e.items.find((p) => p.date === h && p.kind === "ride" && p.status === "planned" && !p.locked && p.workout && le(p.workout.zone));
    if (u) {
      const p = Y(u);
      u.workout = O("endurance", Math.min(u.workout.minutes, 75), 2), u.role = "easy", a.push({ itemId: u.id, date: h, before: p, after: Y(u), reason: `Your ride on the ${n.date.slice(8)} was a big day (${t} TSS), so tomorrow is easier.`, at: Date.now() });
    }
  }
  return e.changes.unshift(...a), a.push(...ce(e, [W(n.date), W(h)], s)), a;
}
function Dt(e, n, s) {
  const t = [], o = P(s, -21);
  for (const a of n) {
    if (!a || a.elapsed < 600) continue;
    const d = ke(new Date(a.start));
    d < o || d > s || e.items.some((f) => {
      var u;
      return ((u = f.actual) == null ? void 0 : u.startedAt) && Math.abs(f.actual.startedAt - a.start) < 15 * 6e4;
    }) || t.push(..._e(e, { date: d, minutes: a.elapsed / 60, avgPower: a.avgPower ?? void 0, name: a.name || "Ride Breakaway ride", source: a.mode ?? "classic", startedAt: a.start }, s));
  }
  return t;
}
function Rt(e, n) {
  const s = [];
  for (const t of e.items)
    t.status === "planned" && t.date < n && (t.kind === "ride" || t.kind === "strength") && (t.status = "missed", s.push(t));
  return s;
}
const Ge = "breakaway.coach5.state", Ct = "breakaway.coach.profile.v1", Be = (e) => {
  try {
    return JSON.parse(localStorage.getItem(e) || "null");
  } catch {
    return null;
  }
};
function At(e) {
  var o, a;
  const n = Be(Ge);
  if (n && n.version === 5 && Array.isArray(n.items) && n.settings && Xe(n.settings.planStart)) {
    n.checkIns ?? (n.checkIns = []), n.changes ?? (n.changes = []), (o = n.settings).weekOverrides ?? (o.weekOverrides = {}), (a = n.settings).modePrefs ?? (a.modePrefs = { ...ye });
    const d = n.settings.event;
    return (d == null ? void 0 : d.name) === Le.name && d.start === Le.start ? (n.settings.event = { ...Ye }, he(n, e)) : n;
  }
  const s = wt(e), t = Be(Ct);
  return t && typeof t.ftp == "number" && t.ftp >= 80 && t.ftp <= 550 && (s.ftp = Math.round(t.ftp)), yt(s, e);
}
function Bt(e) {
  try {
    return localStorage.setItem(Ge, JSON.stringify(e)), !0;
  } catch {
    return !1;
  }
}
function Ve(e) {
  return e < 0.56 ? "recovery" : e < 0.76 ? "endurance" : e < 0.88 ? "tempo" : e < 0.95 ? "sweetspot" : e < 1.06 ? "threshold" : e < 1.2 ? "vo2" : "anaerobic";
}
const Pe = (e) => e >= 3600 ? `${Math.floor(e / 3600)}:${String(Math.floor(e % 3600 / 60)).padStart(2, "0")}:${String(e % 60).padStart(2, "0")}` : `${Math.floor(e / 60)}:${String(e % 60).padStart(2, "0")}`;
function Ke(e, n) {
  const s = Math.round(e.start * n), t = Math.round(e.start * 100);
  if (e.end === void 0) return `${s} W for ${Pe(e.sec)} (${t}% FTP)`;
  const o = Math.round(e.end * n), a = Math.round(e.end * 100);
  return `${s} to ${o} W over ${Pe(e.sec)} (${t}–${a}% FTP)`;
}
function ie(e, n = {}) {
  const s = n.height ?? 40, t = 300, o = 1.5, a = e.steps.reduce((u, p) => u + p.sec, 0) || 1;
  let d = 0, h = "";
  for (const u of e.steps) {
    const p = u.sec / a * t, c = s - Math.min(u.start, o) / o * s, l = s - Math.min(u.end ?? u.start, o) / o * s, b = Math.max(u.start, u.end ?? u.start), x = n.ftp ? ` data-tip="${Ke(u, n.ftp)}"` : "";
    h += `<path class="z-${Ve(b)}"${x} d="M${d.toFixed(2)} ${s}L${d.toFixed(2)} ${c.toFixed(2)}L${(d + p).toFixed(2)} ${l.toFixed(2)}L${(d + p).toFixed(2)} ${s}Z"/>`, d += p;
  }
  const f = n.ftpLine ? `<line class="ftp" x1="0" x2="${t}" y1="${s - s / o}" y2="${s - s / o}"/>` : "";
  return `<svg class="graph ${n.cls ?? ""}" viewBox="0 0 ${t} ${s}" preserveAspectRatio="none" role="img" aria-label="${e.name} interval profile">${h}${f}</svg>`;
}
function Pt(e) {
  const n = document.createElement("div");
  n.className = "bc5-tip", n.setAttribute("role", "tooltip"), n.hidden = !0, e.append(n);
  let s = null;
  const t = (a, d, h) => {
    const f = a.closest("dialog") ?? e;
    n.parentElement !== f && f.append(n), n.textContent = a.getAttribute("data-tip"), n.hidden = !1, s == null || s.classList.remove("hot"), a.classList.add("hot"), s = a;
    const u = n.getBoundingClientRect(), p = Math.min(window.innerWidth - u.width - 8, Math.max(8, d - u.width / 2)), c = h - u.height - 14 < 8 ? h + 18 : h - u.height - 14;
    n.style.left = `${p}px`, n.style.top = `${c}px`;
  }, o = () => {
    n.hidden = !0, s == null || s.classList.remove("hot"), s = null;
  };
  e.addEventListener("pointermove", (a) => {
    if (a.pointerType !== "mouse") return;
    const d = a.target.closest(".graph path[data-tip]");
    d ? t(d, a.clientX, a.clientY) : s && o();
  }), e.addEventListener("pointerleave", (a) => {
    a.pointerType === "mouse" && o();
  }), e.addEventListener("pointerdown", (a) => {
    if (a.pointerType === "mouse") return;
    const d = a.target.closest(".graph.big path[data-tip], .alt .graph path[data-tip]");
    d ? t(d, a.clientX, a.clientY) : o();
  }), e.addEventListener("click", (a) => {
    a.pointerType && a.pointerType !== "mouse" && a.target.closest(".alt .graph") && (a.stopImmediatePropagation(), a.preventDefault());
  }, !0), e.addEventListener("scroll", o, !0);
}
const fe = (e) => (e = Math.max(0, Math.floor(e)), `${Math.floor(e / 60)}:${String(e % 60).padStart(2, "0")}`);
function Fe(e, n, s) {
  let t = 0;
  for (let o = 0; o < e.steps.length; o++) {
    const a = e.steps[o];
    if (s < t + a.sec) {
      const d = e.steps[o + 1];
      return {
        index: o,
        target: rt(e, n, s),
        blockLeft: t + a.sec - s,
        zone: Ve(Math.max(a.start, a.end ?? a.start)),
        next: d ? Ke(d, n) : null
      };
    }
    t += a.sec;
  }
  return { index: e.steps.length - 1, target: 0, blockLeft: 0, zone: "recovery", next: null };
}
const We = (e, n) => `
  <div class="rv">
    <div class="rv-top"><b class="rv-name">${e.name.replace(/[<>&]/g, "")}</b><span class="rv-left" data-k="left"></span></div>
    <div class="rv-main"><div><span class="rv-lbl">Target</span><b class="rv-target" data-k="w">—</b><span class="rv-unit">W</span></div>
      <div class="rv-live" data-k="livebox" hidden><span class="rv-lbl">You</span><b data-k="live">—</b><span class="rv-unit">W</span></div>
      <div><span class="rv-lbl">This block</span><b class="rv-block" data-k="block">—</b></div></div>
    <div class="rv-graph">${ie(e, { height: 40, ftpLine: !0, ftp: n })}<span class="rv-cursor" data-k="cur"></span></div>
    <div class="rv-next" data-k="next"></div>
    <div class="rv-actions"><span class="rv-paused" data-k="paused" hidden>Paused. Start pedaling to resume.</span>
      <button type="button" data-k="float" hidden>Float on top</button><button type="button" data-k="end">End workout</button></div>
  </div>`, Ft = `
  :root{color-scheme:dark}*{box-sizing:border-box}
  body{margin:0;background:#17302e;color:#fff;font:14px/1.3 Barlow,system-ui,sans-serif}
  .rv{padding:10px 12px;display:flex;flex-direction:column;gap:6px;height:100vh}
  .rv-top{display:flex;justify-content:space-between;gap:8px;color:#c9d6d3}.rv-name{color:#fff;font-weight:600}
  .rv-main{display:flex;gap:18px;align-items:flex-end}.rv-main>div{display:flex;flex-direction:column}
  .rv-lbl{font-size:12px;color:#c9d6d3}.rv-target{font:700 clamp(34px,15vw,64px)/1 'Barlow Semi Condensed',system-ui,sans-serif}
  .rv-live b{font:600 clamp(22px,9vw,40px)/1 'Barlow Semi Condensed',system-ui,sans-serif;color:#9fd3b4}
  .rv-unit{font-size:12px;color:#c9d6d3}.rv-block{font:600 22px/1 'Barlow Semi Condensed',system-ui,sans-serif}
  .rv-graph{position:relative;flex:1;min-height:30px}.rv-graph .graph{width:100%;height:100%;display:block}
  .graph path.z-recovery{fill:#8dbfa0}.graph path.z-endurance{fill:#4a90c2}.graph path.z-tempo{fill:#e8b83c}.graph path.z-sweetspot{fill:#ee8a3a}
  .graph path.z-threshold{fill:#dd5a35}.graph path.z-vo2{fill:#b83a6a}.graph path.z-anaerobic{fill:#6c3fa8}
  .graph .ftp{stroke:#fff;stroke-width:1;stroke-dasharray:3 3;vector-effect:non-scaling-stroke}
  .graph path.done{opacity:.35}
  .rv-cursor{position:absolute;top:0;bottom:0;width:2px;background:#fff;left:0}
  .rv-next{font-size:13px;color:#c9d6d3}.rv-actions{display:flex;gap:8px;align-items:center;justify-content:flex-end}
  .rv-paused{margin-right:auto;color:#e8b83c;font-size:13px}
  button{font:inherit;color:#fff;background:transparent;border:1px solid #48605d;border-radius:6px;padding:4px 10px;cursor:pointer}
  button:hover{border-color:#fff}`, Je = () => window.documentPictureInPicture, be = () => !!Je();
function Wt(e, n) {
  let s = null, t = !1;
  const o = (c, l) => s == null ? void 0 : s.views.forEach((b) => b.querySelectorAll(`[data-k="${c}"]`).forEach(l));
  function a(c) {
    let l = 0;
    const b = [];
    for (const R of c.w.steps) {
      if (l >= c.t) break;
      b.push({ ...R, sec: Math.min(R.sec, c.t - l) }), l += R.sec;
    }
    const x = Ne(b);
    return c.t >= 300 ? { minutes: Math.round(c.t / 60), tss: x.tss, avgTarget: Math.round(x.if * c.ftp), startedAt: c.startedAt } : null;
  }
  function d(c) {
    var x;
    const l = s;
    if (!l) return null;
    s = null, l.hud.remove(), (x = l.pip) == null || x.close();
    const b = c ? a(l) : null;
    return b ? l.onFinish(b) : c && n("Ride ended before 5 minutes, so it wasn’t saved."), b;
  }
  function h() {
    var R;
    const c = s;
    if (!c) return;
    const l = e.isRiding(), b = Fe(c.w, c.ftp, c.t);
    b.target !== c.lastTarget && b.target > 0 && (e.setTarget(b.target), c.lastTarget = b.target);
    const x = c.live ?? ((R = e.getLivePower) == null ? void 0 : R.call(e)) ?? null;
    o("w", (S) => {
      S.textContent = String(b.target);
    }), o("left", (S) => {
      S.textContent = `${fe(c.total - c.t)} left`;
    }), o("block", (S) => {
      S.textContent = fe(b.blockLeft);
    }), o("next", (S) => {
      S.textContent = b.next ? `Next: ${b.next}` : "Last block";
    }), o("paused", (S) => {
      S.hidden = l, S.textContent = c.t === 0 ? "Start pedaling to begin." : "Paused. Start pedaling to resume.";
    }), o("livebox", (S) => {
      S.hidden = x === null;
    }), o("live", (S) => {
      S.textContent = x === null ? "—" : String(Math.round(x));
    }), o("cur", (S) => {
      S.style.left = `${c.t / c.total * 100}%`;
    }), c.views.forEach((S) => S.querySelectorAll(".graph path").forEach((F, A) => F.classList.toggle("done", A < b.index))), c.t >= c.total && d(!0);
  }
  async function f() {
    var b, x;
    const c = s, l = Je();
    if (!(!c || !l || c.pip)) {
      if (l.window) {
        n("Your Ride Breakaway overlay is already floating and shows the Coach target.");
        return;
      }
      try {
        const R = await l.requestWindow({ width: 340, height: 240 });
        if (s !== c) {
          R.close();
          return;
        }
        c.pip = R;
        const S = R.document.createElement("style");
        S.textContent = Ft, R.document.head.append(S), R.document.title = `${c.w.name}, Breakaway Coach`, R.document.body.innerHTML = We(c.w, c.ftp);
        const F = R.document.body.firstElementChild;
        (b = F.querySelector('[data-k="float"]')) == null || b.remove(), (x = F.querySelector('[data-k="end"]')) == null || x.addEventListener("click", () => d(!0)), c.views.push(F), c.hud.classList.add("floated"), R.addEventListener("pagehide", () => {
          const A = c.views.indexOf(F);
          A > 0 && c.views.splice(A, 1), c.pip = null, c.hud.classList.remove("floated");
        }), h();
      } catch {
        n("Your browser didn’t allow the floating window. The ride panel stays on this page.");
      }
    }
  }
  window.setInterval(() => {
    !s || t || (e.isRiding() && s.t++, h());
  }, 1e3);
  function u(c, l, b, x, R = {}) {
    var z;
    const S = c.workout;
    if (l !== "classic") {
      e.startWorkout ? e.startWorkout({ name: S.name, minutes: S.minutes, ftp: b, mode: l, steps: S.steps }) : e.launchMode(l), n(`${S.name} is paired with ${U[l]}. Ride as long as the workout says; it counts toward today when you finish.`);
      return;
    }
    d(!1);
    const F = S.steps.reduce((J, ae) => J + ae.sec, 0);
    e.launchMode("classic"), e.makeRoute(F, !0), e.setMode("target");
    const A = document.createElement("div");
    A.className = "bc5-hud", A.innerHTML = We(S, b), document.body.append(A), s = { w: S, ftp: b, total: F, t: 0, startedAt: Date.now(), lastTarget: -1, live: null, hud: A, views: [A], pip: null, onFinish: x }, (z = A.querySelector('[data-k="end"]')) == null || z.addEventListener("click", () => d(!0));
    const j = A.querySelector('[data-k="float"]');
    j && be() && (j.hidden = !1, j.addEventListener("click", () => void f())), h(), R.float && be() && f();
  }
  return { start: u, runtime: {
    tick(c, l, b, x) {
      t = !0, s && (s.t = Math.min(s.total, s.t + Math.max(0, c)), s.live = x ? l : null, h());
    },
    finish() {
      const c = s == null ? void 0 : s.w.name, l = d(!0);
      if (!l || !c) return null;
      const b = document.createElement("section");
      return b.className = "bc5-review", b.innerHTML = `<h3>Breakaway Coach</h3><p>${c.replace(/[<>&]/g, "")} saved to today: ${l.minutes} min, ${l.tss} TSS.</p>`, b;
    },
    endCoaching() {
      d(!1);
    },
    snapshot() {
      if (!s) return null;
      const c = Fe(s.w, s.ftp, s.t);
      return { name: s.w.name, mode: "classic", control: "structured", remaining: fe(s.total - s.t), target: c.target, done: s.t >= s.total };
    },
    get mode() {
      return s ? "classic" : null;
    },
    get active() {
      return !!s;
    }
  } };
}
const C = (e) => String(e ?? "").replace(/[&<>"']/g, (n) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[n]), _ = (e) => e >= 60 ? `${Math.floor(e / 60)}h${e % 60 ? ` ${String(e % 60).padStart(2, "0")}m` : ""}` : `${e}m`, ge = ["pedalkin", "cyclequest", "classic"], ze = ["recovery", "endurance", "tempo", "sweetspot", "threshold", "vo2", "anaerobic"];
function zt(e, n) {
  const s = n.today ?? Qe;
  let t = At(s()), o = /* @__PURE__ */ new Set();
  const a = () => Bt(t), d = Wt(n.bridge, (i) => I(i));
  e.classList.add("bc5"), e.innerHTML = `
  <header class="bc5-bar">
    <div class="brand"><span class="mark" aria-hidden="true"></span>Breakaway Coach</div>
    <div class="goal" data-r="goal"></div>
    <nav class="actions">
      <button type="button" data-a="log">Log a ride</button>
      <button type="button" data-a="settings">Plan settings</button>
      ${n.onClose ? '<button type="button" class="close" data-a="close" aria-label="Close Coach">Close</button>' : ""}
    </nav>
  </header>
  <section class="bc5-season" data-r="season" aria-label="Season plan"></section>
  <div class="bc5-body">
    <main class="bc5-cal" data-r="cal" aria-label="Training calendar"></main>
    <aside class="bc5-side" data-r="side"></aside>
  </div>
  <dialog class="bc5-dialog" data-r="dialog"></dialog>
`;
  const h = document.createElement("div");
  h.className = "bc5-toast", h.setAttribute("role", "status"), h.setAttribute("aria-live", "polite"), document.body.append(h);
  const f = (i) => e.querySelector(`[data-r="${i}"]`), u = f("dialog");
  function p() {
    const i = s();
    c(i), R(i), F(i), A(i);
  }
  function c(i) {
    const r = t.settings.event, m = de(i, r.start), v = l(i);
    f("goal").innerHTML = `<b>${C(r.name)}</b><span>${m > 0 ? `${m} days to go` : m === 0 ? "Race day" : "Event complete"}</span>
      <span>${v ? C(v.label) : ""}</span><span>FTP ${t.settings.ftp} W</span>`;
  }
  const l = (i) => t.weeks.find((r) => r.start === W(i)), b = (i) => t.items.filter((r) => r.date === i), x = (i) => {
    const r = t.items.filter((E) => E.date >= i && E.date <= P(i, 6) && E.status !== "skipped" && E.status !== "missed"), m = r.reduce((E, $) => {
      var D, g;
      return E + ($.kind === "outside" ? $.actual.minutes : (((D = $.workout) == null ? void 0 : D.minutes) ?? 0) + (((g = $.strength) == null ? void 0 : g.minutes) ?? 0));
    }, 0), v = r.reduce((E, $) => {
      var D;
      return E + ($.kind === "outside" ? $.actual.tss : ((D = $.workout) == null ? void 0 : D.tss) ?? 0);
    }, 0), L = r.filter((E) => E.status === "done").reduce((E, $) => {
      var D, g;
      return E + (((D = $.actual) == null ? void 0 : D.tss) ?? ((g = $.workout) == null ? void 0 : g.tss) ?? 0);
    }, 0);
    return { min: m, tss: v, doneTss: L };
  };
  function R(i) {
    const r = t.weeks, m = r.map((g) => x(g.start).tss), v = Math.max(1, ...m), L = W(i), E = r.map((g, y) => {
      const w = g.phase === "event" ? 100 : Math.max(8, Math.round(m[y] / v * 100)), B = g.start === L ? " current" : "";
      return `<button type="button" class="wk p-${g.phase}${g.recovery ? " rec" : ""}${B}" style="--h:${w}%" data-week="${g.start}"
        title="${C(g.label)}, week of ${H(g.start)}: ${m[y]} TSS"><span class="sr">${C(g.label)}</span></button>`;
    }).join(""), $ = [];
    let D = 0;
    for (; D < r.length; ) {
      let g = D;
      for (; g + 1 < r.length && r[g + 1].phase === r[D].phase; ) g++;
      $.push(`<span class="ph p-${r[D].phase}" style="grid-column:${D + 1} / ${g + 2}">${ht(r[D].phase)}</span>`), D = g + 1;
    }
    f("season").innerHTML = `<div class="profile" style="--n:${r.length}">${E}</div><div class="phases" style="--n:${r.length}">${$.join("")}</div>`;
  }
  function S(i, r) {
    const m = i.date < r, v = i.status === "planned" && !m && i.kind !== "event" && i.kind !== "outside", L = i.status !== "planned" ? ` is-${i.status}` : "", E = o.has(i.id) ? " flash" : "", $ = i.locked && i.kind !== "event" && i.kind !== "outside" ? '<span class="pin" title="You placed this. Coach won’t change it.">Yours</span>' : "", D = i.status === "done" ? '<span class="tick" aria-label="Done">✓</span>' : i.status === "missed" ? '<span class="miss">Missed</span>' : i.status === "skipped" ? '<span class="miss">Skipped</span>' : "", g = `data-item="${i.id}" ${v ? 'draggable="true"' : ""} tabindex="0"`;
    if (i.kind === "event") return `<div class="card k-event" ${g}><span class="flag" aria-hidden="true"></span><b>${C(i.eventLabel)}</b></div>`;
    if (i.kind === "outside") {
      const B = i.actual;
      return `<div class="card k-outside${E}" ${g}><b>${C(B.name)}</b><span class="meta">${_(B.minutes)}, ${B.tss} TSS</span><span class="src">${B.source === "manual" ? "Outside" : U[B.source] ?? "Ride Breakaway"}</span></div>`;
    }
    if (i.kind === "strength") {
      const B = i.strength;
      return `<div class="card k-strength${L}${E}" ${g}><b>Lift: ${C((B.name.split("— ")[1] ?? B.name).toLowerCase())}</b><span class="meta">${B.minutes}m, ${B.exercises.length} exercises</span>${$}${D}</div>`;
    }
    const y = i.workout, w = ue(i, t.settings);
    return `<div class="card k-ride z-${y.zone}${L}${E}" ${g}>
      <b>${C(y.name)}</b><span class="meta">${V[y.zone]}, ${_(y.minutes)}, ${y.tss} TSS</span>
      ${ie(y, { height: 22, ftp: t.settings.ftp })}
      <span class="foot"><span class="mode m-${w}">${U[w]}</span>${$}${D}</span></div>`;
  }
  function F(i) {
    var g;
    const r = f("cal"), m = r.scrollTop, v = !r.childElementCount, L = W(i), E = t.weeks.filter((y) => y.start >= P(L, -14)), $ = '<div class="row head"><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div><div>Sun</div><div>Week</div></div>', D = E.map((y) => {
      const w = Z(t.settings, y.start), B = [0, 1, 2, 3, 4, 5, 6].map((N) => {
        const Q = P(y.start, N), we = ee(Q), Ue = we.getDate() === 1 || N === 0 ? H(Q) : String(we.getDate());
        return `<div class="day ${[Q === i ? "today" : "", Q < i ? "past" : "", w[N] === 0 ? "off" : ""].join(" ")}" data-date="${Q}"><span class="num">${Ue}</span>${b(Q).map((Ze) => S(Ze, i)).join("")}</div>`;
      }).join(""), M = x(y.start);
      return `<div class="row wk-${y.phase}${y.start === L ? " cur" : ""}" data-week-row="${y.start}">${B}
        <div class="sum"><b>${C(y.label)}</b><span>${_(M.min)}</span><span>${M.tss} TSS</span>${M.doneTss ? `<span class="done">${M.doneTss} done</span>` : ""}
        <button type="button" class="link" data-a="week" data-week="${y.start}">Edit this week</button></div></div>`;
    }).join("");
    r.innerHTML = $ + D, v ? (g = r.querySelector(".row.cur")) == null || g.scrollIntoView({ block: "start" }) : r.scrollTop = m;
  }
  function A(i) {
    const r = b(i), m = r.find((w) => w.kind === "ride"), v = r.find((w) => w.kind === "strength"), L = t.checkIns.find((w) => w.date === i), E = L ? Ce(L, t.checkIns) : null, $ = E && !(L != null && L.kept) ? Ae(m, E) : null, D = t.items.filter((w) => w.status === "missed" && w.date >= P(i, -7) && w.kind !== "strength");
    let g = `<section class="today"><h2>Today, ${re(i)} ${H(i)}</h2>`;
    if (m != null && m.workout) {
      const w = m.workout, B = ue(m, t.settings);
      g += `<div class="tw z-${w.zone}"><h3>${C(w.name)}</h3><p class="meta">${V[w.zone]}, ${_(w.minutes)}, ${w.tss} TSS, IF ${w.if.toFixed(2)}</p>
        ${ie(w, { height: 70, ftpLine: !0, cls: "big", ftp: t.settings.ftp })}<p>${C(w.summary)}</p>
        ${m.status === "planned" ? `<div class="go"><label>Ride it in <select data-a="mode" data-item="${m.id}">${ge.map((M) => `<option value="${M}"${M === B ? " selected" : ""}>${U[M]}</option>`).join("")}</select></label>
        <button type="button" class="primary" data-a="ride" data-item="${m.id}">Ride in ${U[B]}</button>
        ${B === "classic" && be() ? `<label class="chk"><input type="checkbox" data-a="float"${t.settings.floatRide !== !1 ? " checked" : ""}> Float the ride panel on top of other windows</label>` : ""}</div>` : `<p class="state">${m.status === "done" ? "Done. Nice work." : "Skipped"}</p>`}</div>`;
    } else r.some((w) => w.kind === "event") ? g += '<p class="rest">Race day. Eat early, start easy, ride your own pace on the climbs.</p>' : r.some((w) => w.kind === "outside") || (g += '<p class="rest">Rest day. Recovery is where the fitness shows up.</p>');
    v != null && v.strength && (g += `<button type="button" class="liftline" data-item="${v.id}">${C(v.strength.name)}, ${v.strength.minutes} min${v.status === "done" ? " ✓" : ""}</button>`), g += "</section>", g += '<section class="checkin"><h2>Morning check-in</h2>', E && L ? (g += `<p class="ready r-${E.level}"><b>${E.level === "green" ? "Good to go" : E.level === "yellow" ? "Take it a bit easier" : "Back off today"}</b></p>
        <ul class="why">${E.reasons.map((w) => `<li>${C(w)}</li>`).join("")}</ul>`, $ && m && (g += `<div class="sug"><p>${C($.why)}</p><p>Suggested: <b>${C($.workout.name)}</b>, ${V[$.workout.zone]} ${_($.workout.minutes)}</p>
        <button type="button" class="primary" data-a="accept-sug" data-item="${m.id}">Use the easier ride</button> <button type="button" data-a="dismiss-sug">Keep the plan</button></div>`), g += '<button type="button" class="link" data-a="checkin-edit">Edit today’s numbers</button>') : g += j(), g += "</section>", D.length && (g += `<section class="missed"><h2>Missed this week</h2>${D.map((w) => {
      var B;
      return `<div class="mrow"><span>${C(((B = w.workout) == null ? void 0 : B.name) ?? "")} <small>${re(w.date)}</small></span><button type="button" data-a="resched" data-item="${w.id}">Reschedule</button></div>`;
    }).join("")}</section>`);
    const y = t.changes.slice(0, 8);
    g += `<section class="changes"><h2>Plan changes</h2>${y.length ? `<ol>${y.map((w) => `<li><span class="when">${H(w.date)}</span> ${C(w.reason)}${w.before !== w.after ? `<span class="ba">${C(w.before)} <span aria-hidden="true">to</span><span class="sr"> became </span> ${C(w.after)}</span>` : ""}</li>`).join("")}</ol>` : '<p class="empty">Drag a workout to another day. Coach rebalances the week and explains every change here.</p>'}</section>`, f("side").innerHTML = g;
  }
  function j(i, r) {
    const m = r ?? { bodyBattery: 70, sleepScore: 75, hrvStatus: "balanced", feel: 3 };
    return `<form class="ci" data-form="checkin">
      <label>Body Battery <input name="bb" type="number" min="0" max="100" required value="${m.bodyBattery}"></label>
      <label>Sleep score <input name="sleep" type="number" min="0" max="100" required value="${m.sleepScore}"></label>
      <label>HRV status <select name="hrv">${["balanced", "unbalanced", "low", "poor"].map((v) => `<option value="${v}"${v === m.hrvStatus ? " selected" : ""}>${v[0].toUpperCase() + v.slice(1)}</option>`).join("")}</select></label>
      <label>Overnight HRV <input name="hrvms" type="number" min="5" max="250" placeholder="ms" value="${m.hrvMs ?? ""}"></label>
      <label>Resting HR <input name="rhr" type="number" min="25" max="120" placeholder="bpm" value="${m.restingHr ?? ""}"></label>
      <label>How do you feel? <select name="feel">${[[5, "Great"], [4, "Good"], [3, "Normal"], [2, "Below par"], [1, "Awful"]].map(([v, L]) => `<option value="${v}"${v === m.feel ? " selected" : ""}>${L}</option>`).join("")}</select></label>
      <button type="submit" class="primary">Save check-in</button></form>`;
  }
  function z(i) {
    u.innerHTML = `<form method="dialog" class="x"><button aria-label="Close">Close</button></form>${i}`, u.open || u.showModal();
  }
  function J(i) {
    const r = t.items.find((M) => M.id === i);
    if (!r) return;
    const m = s(), v = r.status === "planned" && r.date >= m, L = v && r.kind !== "event" ? `<label class="move">Move to <input type="date" data-a="move-date" data-item="${r.id}" min="${m}" value="${r.date}"></label>` : "", E = r.kind === "ride" || r.kind === "strength" ? `<div class="btns">${r.status === "planned" ? `<button type="button" data-a="done" data-item="${r.id}">Mark done</button><button type="button" data-a="skip" data-item="${r.id}">Skip</button>` : ""}
         ${r.status === "missed" ? `<button type="button" data-a="resched" data-item="${r.id}">Reschedule</button>` : ""}
         ${r.status !== "planned" && r.status !== "missed" ? `<button type="button" data-a="undo" data-item="${r.id}">Set back to planned</button>` : ""}</div>` : "";
    if (r.kind === "strength") {
      const M = r.strength;
      z(`<h2>${C(M.name)}</h2><p class="meta">${re(r.date)} ${H(r.date)}, ${M.minutes} min. ${C(M.focus)}.</p>
        <table class="ex"><thead><tr><th>Exercise</th><th>Sets</th><th>Reps</th><th>No gym?</th></tr></thead><tbody>
        ${M.exercises.map((N) => `<tr><td>${C(N.name)}${N.note ? `<small>${C(N.note)}</small>` : ""}</td><td>${N.sets}</td><td>${C(N.reps)}</td><td>${C(N.alt)}</td></tr>`).join("")}</tbody></table>
        <p class="note">Lift after your ride on the same day when you can, and keep 2 reps in reserve. Coach won’t move lifting sessions for you.</p>${L}${E}`);
      return;
    }
    if (r.kind !== "ride") {
      const M = r.actual;
      z(`<h2>${C(r.eventLabel ?? (M == null ? void 0 : M.name))}</h2><p class="meta">${re(r.date)} ${H(r.date)}${M ? `, ${_(M.minutes)}, ${M.tss} TSS${M.avgPower ? `, ${M.avgPower} W average` : ""}` : ""}</p>
        ${r.kind === "outside" ? `<div class="btns"><button type="button" data-a="delete" data-item="${r.id}">Remove this ride</button></div>` : ""}`);
      return;
    }
    const $ = r.workout, D = ue(r, t.settings), g = Z(t.settings, W(r.date))[te(r.date)], y = v ? ot($, g) : [];
    let w = 0;
    const B = $.steps.map((M) => {
      const N = `<tr><td>${Math.floor(w / 60)}:${String(w % 60).padStart(2, "0")}</td><td>${_(Math.round(M.sec / 60)) || `${M.sec}s`}</td><td>${M.end !== void 0 ? `${Math.round(M.start * t.settings.ftp)}–${Math.round(M.end * t.settings.ftp)}` : Math.round(M.start * t.settings.ftp)} W</td></tr>`;
      return w += M.sec, N;
    }).join("");
    z(`<h2>${C($.name)}</h2><p class="meta">${re(r.date)} ${H(r.date)}. ${V[$.zone]}, level ${$.level.toFixed(1)}, ${_($.minutes)}, ${$.tss} TSS, IF ${$.if.toFixed(2)}${r.locked ? ". You placed this; Coach won’t change it." : ""}</p>
      ${ie($, { height: 90, ftpLine: !0, cls: "big", ftp: t.settings.ftp })}<p>${C($.summary)}</p>
      <div class="row2">${L}${v ? `<label>Ride it in <select data-a="mode" data-item="${r.id}">${ge.map((M) => `<option value="${M}"${M === D ? " selected" : ""}>${U[M]}</option>`).join("")}</select></label>` : ""}</div>
      ${E}
      ${y.length ? `<h3>Swap for</h3><div class="alts">${y.map((M, N) => `<button type="button" class="alt z-${M.zone}" data-a="swap" data-item="${r.id}" data-alt="${N}"><em>${Ht($, M)}</em><b>${C(M.name)}</b><span>${V[M.zone]}, ${_(M.minutes)}, ${M.tss} TSS</span>${ie(M, { height: 18, ftp: t.settings.ftp })}</button>`).join("")}</div>` : ""}
      <details><summary>Every block</summary><table class="steps"><thead><tr><th>Starts</th><th>Length</th><th>Target</th></tr></thead><tbody>${B}</tbody></table></details>`), u.dataset.alts = JSON.stringify(y);
  }
  function ae() {
    const i = t.settings;
    z(`<h2>Plan settings</h2><form data-form="settings" class="settings">
      <fieldset><legend>Your usual week</legend><p class="note">Minutes you can train each day. Leave 0 for days you can’t ride.</p>
      <div class="avail">${Me.map((r, m) => `<label>${r}<input type="number" name="a${m}" min="0" max="480" step="15" value="${i.availability[m]}"></label>`).join("")}</div>
      <p class="total" data-r="avail-total"></p></fieldset>
      <fieldset><legend>Fitness</legend><label>FTP (watts) <input type="number" name="ftp" min="80" max="550" value="${i.ftp}" required></label></fieldset>
      <fieldset><legend>Goal event</legend>
        <label>Name <input name="ename" value="${C(i.event.name)}" required maxlength="60"></label>
        <label>First day <input type="date" name="estart" value="${i.event.start}" required></label>
        <label>Last day <input type="date" name="eend" value="${i.event.end}" required></label>
        <label>Total miles <input type="number" name="emiles" value="${i.event.miles}" min="0"></label>
        <label>Climbing per day (ft) <input type="number" name="eclimb" value="${i.event.climbPerDayFt}" min="0" step="100"></label></fieldset>
      <fieldset><legend>Which mode to ride each workout in</legend><div class="modeprefs">${ze.map((r) => `<label>${V[r]}<select name="m-${r}">${ge.map((m) => `<option value="${m}"${i.modePrefs[r] === m ? " selected" : ""}>${U[m]}</option>`).join("")}</select></label>`).join("")}</div></fieldset>
      <p class="note">Saving rebuilds the plan from today. Workouts you moved or chose, and completed rides, stay as they are.</p>
      <button type="submit" class="primary">Save and rebuild plan</button></form>`);
  }
  function me(i) {
    const r = Z(t.settings, i), m = !!t.settings.weekOverrides[i];
    z(`<h2>Week of ${H(i)}</h2><p class="note">Busy week? Set the time you actually have and Coach re-plans just this week.</p>
      <form data-form="week" data-week="${i}" class="settings"><div class="avail">${Me.map((v, L) => `<label>${v}<input type="number" name="a${L}" min="0" max="480" step="15" value="${r[L]}"></label>`).join("")}</div>
      <div class="btns"><button type="submit" class="primary">Re-plan this week</button>${m ? '<button type="button" data-a="week-reset" data-week="' + i + '">Use my usual week</button>' : ""}</div></form>`);
  }
  function k() {
    const i = s();
    z(`<h2>Log a ride</h2><p class="note">Outside rides count toward your plan. Rides in Spindlkin, Cycle Quest and Classic are added automatically.</p>
      <form data-form="log" class="settings">
        <label>Date <input type="date" name="date" value="${i}" max="${i}" required></label>
        <label>Name <input name="name" placeholder="Saturday group ride" maxlength="60"></label>
        <label>Duration (minutes) <input type="number" name="min" min="10" max="900" required></label>
        <label>Average power (W) <input type="number" name="pw" min="30" max="600" placeholder="optional"></label>
        <label>How hard was it? <select name="rpe">${[[3, "Easy"], [5, "Moderate"], [7, "Hard"], [9, "Very hard"]].map(([r, m]) => `<option value="${r}"${r === 5 ? " selected" : ""}>${m}</option>`).join("")}</select></label>
        <button type="submit" class="primary">Save ride</button></form>`);
  }
  function T(i, r) {
    o = new Set(i.map((v) => v.itemId)), a(), p();
    const m = i.filter((v) => !v.reason.startsWith("You ")).length;
    I(r ?? (i.length ? m ? `Plan updated. Coach made ${m} adjustment${m === 1 ? "" : "s"} to keep the week balanced.` : "Plan updated." : "No change.")), window.setTimeout(() => {
      o.clear(), e.querySelectorAll(".flash").forEach((v) => v.classList.remove("flash"));
    }, 2400);
  }
  let q = 0;
  function I(i) {
    const r = h;
    r.textContent = i, r.classList.add("on"), clearTimeout(q), q = window.setTimeout(() => r.classList.remove("on"), 4200);
  }
  e.addEventListener("click", (i) => {
    var E, $, D;
    const r = i.target.closest("[data-a],[data-item],[data-week]");
    if (!r) return;
    const m = r.dataset.a, v = r.dataset.item ?? "", L = s();
    switch (m) {
      case "close":
        (E = n.onClose) == null || E.call(n);
        return;
      case "settings":
        ae();
        return;
      case "log":
        k();
        return;
      case "week":
        me(r.dataset.week);
        return;
      case "week-reset":
        delete t.settings.weekOverrides[r.dataset.week], t = he(t, He(L, r.dataset.week)), u.close(), T([], "This week is back to your usual schedule.");
        return;
      case "ride": {
        const g = t.items.find((y) => y.id === v);
        if (!g) return;
        ($ = n.onRideStart) == null || $.call(n), d.start(g, ue(g, t.settings), t.settings.ftp, (y) => {
          g.status = "done", g.actual = { minutes: y.minutes, tss: y.tss, avgPower: y.avgTarget, source: "classic", name: g.workout.name, startedAt: y.startedAt }, T([], `${g.workout.name} saved: ${y.minutes} min, ${y.tss} TSS.`);
        }, { float: t.settings.floatRide !== !1 });
        return;
      }
      case "done":
      case "skip":
      case "undo": {
        const g = St(t, v, m === "done" ? "done" : m === "skip" ? "skipped" : t.items.find((y) => y.id === v).date < L ? "missed" : "planned", L);
        u.close(), T(g, m === "done" ? "Marked done." : m === "skip" ? "Skipped. The rest of the week is unchanged unless it needed balancing." : "Set back.");
        return;
      }
      case "resched": {
        const g = xt(t, v, L);
        u.open && u.close(), T(g, g.length ? void 0 : "No open day in the next week has room for it. Try moving it yourself.");
        return;
      }
      case "swap": {
        const y = JSON.parse(u.dataset.alts || "[]")[Number(r.dataset.alt)];
        if (!y) return;
        const w = Re(t, v, y, L);
        u.close(), T(w);
        return;
      }
      case "accept-sug": {
        const g = t.items.find((B) => B.id === v), y = t.checkIns.find((B) => B.date === L);
        if (!g || !y) return;
        const w = Ae(g, Ce(y, t.checkIns));
        if (!w) return;
        T(Re(t, v, w.workout, L, "Eased today based on your morning check-in."));
        return;
      }
      case "dismiss-sug": {
        const g = t.checkIns.find((y) => y.date === L);
        g && (g.kept = !0), a(), p();
        return;
      }
      case "checkin-edit": {
        const g = e.querySelector(".checkin");
        g && (g.innerHTML = `<h2>Morning check-in</h2>${j(L, t.checkIns.find((y) => y.date === L))}`);
        return;
      }
      case "delete":
        t.items = t.items.filter((g) => g.id !== v), u.close(), T([], "Ride removed.");
        return;
      case "mode":
      case "move-date":
      case "float":
        return;
    }
    if (r.dataset.week && r.classList.contains("wk")) {
      (D = e.querySelector(`[data-week-row="${r.dataset.week}"]`)) == null || D.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
      return;
    }
    v && !m && J(v);
  }), e.addEventListener("keydown", (i) => {
    const r = i.target;
    (i.key === "Enter" || i.key === " ") && r.matches(".card[data-item]") && (i.preventDefault(), J(r.dataset.item));
  }), e.addEventListener("change", (i) => {
    const r = i.target, m = s();
    if (r.dataset.a === "mode") {
      const v = t.items.find((L) => L.id === r.dataset.item);
      if (!v) return;
      v.mode = r.value, a(), p(), u.open && J(v.id);
      return;
    }
    if (r.dataset.a === "float") {
      t.settings.floatRide = r.checked, a();
      return;
    }
    if (r.dataset.a === "move-date" && r.value) {
      const v = De(t, r.dataset.item, r.value, m);
      u.close(), T(v);
    }
  }), e.addEventListener("submit", (i) => {
    const r = i.target;
    if (!r.dataset.form) return;
    i.preventDefault();
    const m = new FormData(r), v = ($) => Number(m.get($)), L = s(), E = ($) => m.get($) === "" || m.get($) === null ? void 0 : Number(m.get($));
    if (r.dataset.form === "checkin") {
      const $ = { date: L, bodyBattery: v("bb"), sleepScore: v("sleep"), hrvStatus: m.get("hrv"), hrvMs: E("hrvms"), restingHr: E("rhr"), feel: v("feel") };
      t.checkIns = [...t.checkIns.filter((D) => D.date !== L), $].slice(-120), a(), p();
      return;
    }
    if (r.dataset.form === "settings") {
      const $ = t.settings, D = String(m.get("estart")), g = String(m.get("eend"));
      if (g < D) {
        I("The last day of the event has to be on or after the first day.");
        return;
      }
      $.availability = [0, 1, 2, 3, 4, 5, 6].map((y) => Math.max(0, v(`a${y}`))), $.ftp = Math.min(550, Math.max(80, v("ftp"))), $.event = { name: String(m.get("ename")).trim() || "Goal event", start: D, end: g, miles: v("emiles"), climbPerDayFt: v("eclimb") };
      for (const y of ze) $.modePrefs[y] = m.get(`m-${y}`);
      t = he(t, L), u.close(), T([], "Plan rebuilt from today. Your moved and completed workouts were kept.");
      return;
    }
    if (r.dataset.form === "week") {
      const $ = r.dataset.week;
      t.settings.weekOverrides[$] = [0, 1, 2, 3, 4, 5, 6].map((D) => Math.max(0, v(`a${D}`))), t = he(t, He(L, $)), u.close(), T([], `Week of ${H($)} re-planned around your time.`);
      return;
    }
    if (r.dataset.form === "log") {
      const $ = _e(t, { date: String(m.get("date")), minutes: v("min"), avgPower: E("pw"), rpe: v("rpe"), name: String(m.get("name") || "").trim() || void 0 }, L);
      u.close(), T($, $.length > 1 ? void 0 : "Ride saved.");
      return;
    }
  }), e.addEventListener("dragstart", (i) => {
    const r = i.target.closest('.card[draggable="true"]');
    !r || !i.dataTransfer || (i.dataTransfer.setData("text/plain", r.dataset.item), i.dataTransfer.effectAllowed = "move", r.classList.add("dragging"), e.classList.add("is-dragging"));
  }), e.addEventListener("dragend", () => {
    e.classList.remove("is-dragging"), e.querySelectorAll(".dragging,.drop").forEach((i) => i.classList.remove("dragging", "drop"));
  }), e.addEventListener("dragover", (i) => {
    const r = i.target.closest(".day");
    !r || r.dataset.date < s() || (i.preventDefault(), e.querySelectorAll(".drop").forEach((m) => m !== r && m.classList.remove("drop")), r.classList.add("drop"));
  }), e.addEventListener("drop", (i) => {
    var v;
    const r = i.target.closest(".day"), m = (v = i.dataTransfer) == null ? void 0 : v.getData("text/plain");
    !r || !m || (i.preventDefault(), T(De(t, m, r.dataset.date, s())));
  });
  async function oe() {
    const i = s();
    Rt(t, i);
    try {
      const r = await n.bridge.getPlatformRides(), m = Dt(t, r, i);
      m.length && (a(), I(`Added ${m.filter((v) => /ride/i.test(v.reason)).length || "new"} Ride Breakaway ride(s) to your calendar.`));
    } catch {
    }
    a(), p();
  }
  return Pt(e), p(), { refresh: oe, render: p, runtime: d.runtime, get state() {
    return t;
  } };
}
const He = (e, n) => e > n ? e : n;
function Ht(e, n) {
  return n.zone !== e.zone ? n.zone === "recovery" ? "Recovery spin" : `${V[n.zone]} instead` : n.minutes < e.minutes ? `${e.minutes - n.minutes} min shorter` : n.minutes > e.minutes ? `${n.minutes - e.minutes} min longer` : n.level < e.level ? "Easier" : "Harder";
}
const qe = "https://fonts.googleapis.com/css2?family=Barlow+Semi+Condensed:wght@500;600;700&family=Barlow:wght@400;500;600&display=swap";
function It(e, n = {}) {
  if (!document.querySelector(`link[href="${qe}"]`)) {
    const h = document.createElement("link");
    h.rel = "stylesheet", h.href = qe, document.head.append(h);
  }
  const s = document.createElement("div");
  s.id = "breakawayCoachScreen", s.hidden = !0, s.setAttribute("role", "region"), s.setAttribute("aria-label", "Breakaway Coach"), document.body.append(s);
  const t = () => {
    s.hidden = !0, document.body.classList.remove("coach-planning");
  }, o = zt(s, { bridge: e, onClose: n.openOnMount ? void 0 : t, onRideStart: n.openOnMount ? void 0 : t }), a = () => {
    s.hidden = !1, document.body.classList.add("coach-planning"), o.refresh();
  };
  document.addEventListener("click", (h) => {
    h.target instanceof Element && h.target.closest("#openBreakawayCoach") && a();
  }), document.addEventListener("keydown", (h) => {
    h.key === "Escape" && !s.hidden && !s.querySelector("dialog[open]") && !n.openOnMount && t();
  }), n.openOnMount && a();
  const d = o.runtime;
  return {
    tick: d.tick,
    finish: d.finish,
    endCoaching: d.endCoaching,
    snapshot: d.snapshot,
    get mode() {
      return d.mode;
    },
    get active() {
      return d.active;
    },
    open: a,
    close: t
  };
}
export {
  It as mountCoach
};
