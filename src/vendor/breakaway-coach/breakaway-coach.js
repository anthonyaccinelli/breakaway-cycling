const we = (e) => String(e).padStart(2, "0"), ke = (e) => `${e.getFullYear()}-${we(e.getMonth() + 1)}-${we(e.getDate())}`, te = (e) => {
  const [n, s, t] = e.split("-").map(Number);
  return new Date(n, s - 1, t, 12);
}, z = (e, n) => {
  const s = te(e);
  return s.setDate(s.getDate() + n), ke(s);
}, ne = (e) => (te(e).getDay() + 6) % 7, P = (e) => z(e, -ne(e)), ie = (e, n) => Math.round((te(n).getTime() - te(e).getTime()) / 864e5), Ze = () => ke(/* @__PURE__ */ new Date()), Qe = (e) => typeof e == "string" && /^\d{4}-\d{2}-\d{2}$/.test(e), Xe = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], He = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], W = (e) => {
  const n = te(e);
  return `${Xe[n.getMonth()]} ${n.getDate()}`;
}, oe = (e) => He[ne(e)], Se = He, et = {
  recovery: ["Mirror Pond", "Drake Park", "Shevlin", "Riverbend", "Farewell Bend"],
  endurance: ["Deschutes", "Tumalo", "Skyliners", "Elk Lake", "Sparks Lake", "Todd Lake", "Crane Prairie", "Wickiup"],
  tempo: ["Pilot Butte", "Awbrey", "Phil’s", "Shevlin Loop", "Lava Lands", "Cline Falls"],
  sweetspot: ["Bachelor", "Broken Top", "Tam McArthur", "Tumalo Mountain", "Ball Butte", "Paulina Peak"],
  threshold: ["Smith Rock", "Newberry", "McKenzie Pass", "Santiam", "Sisters", "Dee Wright"],
  vo2: ["Black Butte", "Three Fingered Jack", "Lava Butte", "Mt. Washington", "Belknap"],
  anaerobic: ["Misery Ridge", "Monkey Face", "Asterisk Pass"]
}, Z = {
  recovery: "Recovery",
  endurance: "Endurance",
  tempo: "Tempo",
  sweetspot: "Sweet Spot",
  threshold: "Threshold",
  vo2: "VO2 Max",
  anaerobic: "Anaerobic"
}, tt = ["sweetspot", "threshold", "vo2", "anaerobic"], de = (e) => tt.includes(e), ge = (e, n, s) => Math.max(n, Math.min(s, e)), ue = (e, n = 2) => Math.round(e * 10 ** n) / 10 ** n;
function qe(e) {
  let n = 0, s = 0;
  for (const o of e) {
    const a = o.start, l = o.end ?? o.start, h = o.end === void 0 ? 1 : 8;
    let g = 0;
    for (let u = 0; u < h; u++) {
      const p = a + (l - a) * ((u + 0.5) / h);
      g += p ** 4;
    }
    s += g / h * o.sec, n += o.sec;
  }
  const t = n ? (s / n) ** 0.25 : 0;
  return { seconds: n, if: ue(t), tss: Math.round(n / 3600 * t * t * 100) };
}
function nt(e, n, s) {
  const t = ge(n, 1, 10);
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
function st(e, n, s, t = 0) {
  const o = et[e];
  return o[(Math.round(n / 15) + s + t) % o.length];
}
function N(e, n, s, t = {}) {
  n = ge(Math.round(n / 5) * 5, 20, 360), s = ue(ge(s, 1, 10), 1);
  const o = t.variant ?? "standard", a = [], l = n >= 45 ? 10 : 5, h = n >= 45 ? 5 : 3;
  let g = n - l - h;
  a.push({ sec: l * 60, start: 0.45, end: 0.7 });
  let u = "";
  if (t.opener) {
    const d = g - 9;
    a.push({ sec: Math.max(0, d) * 60, start: 0.65 });
    for (let b = 0; b < 3; b++)
      a.push({ sec: 60, start: 1.15 }), a.push({ sec: 120, start: 0.55 });
    u = "Easy spin with 3 × 1 min openers to wake the legs up before race day.";
  } else if (e === "recovery")
    a.push({ sec: g * 60, start: 0.5 }), u = "Very easy spinning to help you absorb recent training. Keep it conversational.";
  else if (e === "endurance") {
    const d = 0.63 + s * 7e-3;
    if (s >= 4 && g >= 60) {
      const b = Math.floor(g / 30);
      for (let R = 0; R < b; R++)
        a.push({ sec: 1560, start: d }), a.push({ sec: 240, start: 0.82 });
      const T = g - b * 30;
      T > 0 && a.push({ sec: T * 60, start: d }), u = `Steady aerobic riding at ${Math.round(d * 100)}% with short tempo surges every 30 minutes to build durability.`;
    } else
      a.push({ sec: g * 60, start: d }), u = `Steady aerobic riding at ${Math.round(d * 100)}% FTP. Smooth pedaling, fuel early.`;
  } else {
    const d = nt(e, s, o);
    d.work = e === "vo2" ? Math.round(d.work * 2) / 2 : e === "anaerobic" ? Math.round(d.work * 4) / 4 : Math.round(d.work), d.rest = e === "vo2" ? d.work : d.rest, d.work > g && (d.work = Math.floor(g));
    const b = d.work + d.rest;
    let T = Math.max(1, Math.floor((g + d.rest) / b));
    T = Math.max(1, Math.min(T, Math.floor(d.maxWork / d.work)));
    for (let C = 0; C < T; C++) {
      if (o === "overunder" && e === "threshold") {
        const O = Math.max(1, Math.round(d.work / 3));
        for (let q = 0; q < O; q++)
          a.push({ sec: 120, start: 0.95 }), a.push({ sec: 60, start: 1.05 });
      } else
        a.push({ sec: Math.round(d.work * 60), start: ue(d.on) });
      C < T - 1 && a.push({ sec: Math.round(d.rest * 60), start: d.off });
    }
    const R = a.slice(1).reduce((C, O) => C + O.sec, 0) / 60, M = g - R;
    M >= 1 && a.push({ sec: Math.round(M * 60), start: 0.65 });
    const F = d.work < 1 ? `${Math.round(d.work * 60)} sec` : `${ue(d.work, 1)} min`;
    u = `${T} × ${F} ${d.label} at ${Math.round(d.on * 100)}% FTP` + (M >= 5 ? `, finishing with ${Math.round(M)} min endurance.` : ".");
  }
  a.push({ sec: h * 60, start: 0.65, end: 0.45 }), g = 0;
  const p = qe(a), c = t.opener ? "Starting Line" : st(e, n, Math.floor(s), o === "standard" ? 0 : 3);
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
function at(e, n) {
  const s = [], t = (o) => {
    !s.some((a) => a.id === o.id) && o.id !== e.id && s.push(o);
  };
  return t(N(e.zone, e.minutes, e.level - 1)), t(N(e.zone, e.minutes, e.level + 1)), e.minutes > 45 && t(N(e.zone, e.minutes - 30, e.level)), e.minutes + 30 <= Math.max(n, e.minutes) && t(N(e.zone, e.minutes + 30, e.level)), de(e.zone) && t(N("endurance", e.minutes, 3)), t(N("recovery", Math.min(60, e.minutes), 1)), s;
}
const ot = (e, n, s) => {
  let t = 0;
  for (const o of e.steps) {
    if (s < t + o.sec) {
      const a = o.end === void 0 ? o.start : o.start + (o.end - o.start) * ((s - t) / o.sec);
      return Math.round(a * n);
    }
    t += o.sec;
  }
  return 0;
}, rt = {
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
}, it = {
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
}, dt = {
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
}, lt = {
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
function ct(e, n, s) {
  return e === "event" || e === "taper" || s <= 2 ? 0 : n ? e === "base" ? 1 : 0 : e === "base" ? 2 : 1;
}
function Me(e, n) {
  return e === "base" ? n % 2 === 0 ? rt : it : e === "build" ? dt : lt;
}
function ut(e, n, s) {
  const t = P(e), o = P(n), a = Math.max(0, Math.round(ie(t, o) / 7)), l = a >= 1 ? 1 : 0;
  let h = a - l;
  const g = Math.min(5, Math.max(0, Math.ceil(h * 0.25)));
  h -= g;
  const u = Math.min(8, Math.max(0, Math.ceil(h * 0.45)));
  h -= u;
  const c = [["base", h], ["build", u], ["specialty", g], ["taper", l]], d = [];
  let b = t;
  for (const [T, R] of c)
    for (let M = 1; M <= R; M++) {
      const F = T !== "taper" && M % 4 === 0;
      d.push({ start: b, phase: T, phaseWeek: M, phaseWeeks: R, recovery: F, label: ht(T, M, R, F) }), b = z(b, 7);
    }
  for (let T = o; T <= P(s); T = z(T, 7))
    d.push({ start: T, phase: "event", phaseWeek: 1, phaseWeeks: 1, recovery: !1, label: "Race week" });
  return d;
}
const Ie = { base: "Base", build: "Build", specialty: "Specialty", taper: "Taper", event: "Race" }, pt = (e) => Ie[e];
function ht(e, n, s, t) {
  return e === "taper" ? "Taper week" : `${Ie[e]} ${n} of ${s}${t ? ", recovery" : ""}`;
}
const Q = (e, n) => e.weekOverrides[n] ?? e.availability;
function mt(e) {
  if (e.phase === "taper" || e.phase === "event") return 3;
  const n = e.phaseWeek - 1 - Math.floor((e.phaseWeek - 1) / 4), t = (e.phase === "base" ? 1.5 : e.phase === "build" ? 3 : 4.5) + n * (e.phase === "base" ? 0.6 : 0.8);
  return Math.min(9.5, e.recovery ? t - 1.5 : t);
}
function ft(e) {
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
const gt = (e) => e.includes("overunder") ? { variant: "overunder" } : e.includes("climb") ? { variant: "climb" } : void 0;
let vt = 0;
const ye = (e, n) => `${n}-${e}-${(++vt).toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
function ee(e, n, s, t, o, a) {
  return { id: ye(e, "ride"), date: e, plannedDate: e, kind: "ride", role: n, plannedRole: n, workout: N(s, t, o, a), status: "planned", locked: !1 };
}
function bt(e, n, s) {
  const t = Q(n, e.start), o = [0, 1, 2, 3, 4, 5, 6].map((k) => z(e.start, k));
  if (e.phase === "event") return kt(e, n, o, t);
  const a = [0, 1, 2, 3, 4, 5, 6].filter((k) => t[k] >= 30);
  if (!a.length) return [];
  const l = e.recovery ? 0.65 : e.phase === "taper" ? 0.6 : 1, h = mt(e), g = a.reduce((k, B) => k + t[B], 0), u = a.filter((k) => k >= 5), p = u.length ? u : a, c = a.length >= 3 && Math.max(...p.map((k) => t[k])) >= 90 ? p.reduce((k, B) => t[B] > t[k] ? B : k) : -1;
  let d = e.recovery ? 0 : e.phase === "taper" ? 1 : 2;
  !e.recovery && (e.phase === "build" || e.phase === "specialty") && a.length >= 5 && g >= 420 && (d = 3), d = Math.min(d, a.filter((k) => k !== c).length);
  const b = [], T = a.filter((k) => k !== c && t[k] >= 45).sort((k, B) => R(B) - R(k));
  function R(k) {
    return t[k] - (c >= 0 && k === c + 1 ? 60 : 0) - (k === 0 ? 10 : 0);
  }
  for (const k of T) {
    if (b.length >= d) break;
    b.some((B) => Math.abs(B - k) === 1) || b.push(k);
  }
  b.sort((k, B) => k - B);
  const M = ft(e), F = [], C = /* @__PURE__ */ new Map();
  if (b.forEach((k, B) => {
    const A = M[B % M.length], I = ee(o[k], "key", A.zone, Math.min(t[k], A.cap) * l, h, A.opts);
    C.set(k, I);
  }), c >= 0) {
    const k = "endurance", B = e.phase === "base" ? 3 : e.phase === "build" ? 5 : 6;
    C.set(c, ee(o[c], "long", k, Math.min(t[c], 300) * l, e.recovery ? 2 : B));
  }
  for (const k of a) {
    if (C.has(k)) continue;
    const B = b.includes(k - 1), A = (e.recovery || B) && B ? "recovery" : "endurance";
    C.set(k, ee(o[k], A === "recovery" ? "recovery" : "easy", A, Math.min(t[k], 75) * l, 2));
  }
  const O = ct(e.phase, e.recovery, s), q = [], j = Me(e.phase, e.phaseWeek % 2), U = (k) => {
    const B = C.get(k), A = t[k] - j.minutes;
    return b.includes(k) || k === c ? A >= 60 : A >= 0 || B !== void 0 && A >= -15;
  }, he = [...b, ...a.filter((k) => !b.includes(k) && k !== c), c];
  for (const k of he) {
    if (q.length >= O) break;
    k < 0 || !U(k) || b.includes(k + 1) || q.some((B) => Math.abs(B - k) <= 1) || q.push(k);
  }
  return q.forEach((k, B) => {
    const A = Me(e.phase, B + e.phaseWeek % 2);
    F.push({ id: ye(o[k], "str"), date: o[k], plannedDate: o[k], kind: "strength", role: "easy", strength: A, status: "planned", locked: !1 });
    const I = C.get(k);
    if (I != null && I.workout) {
      const K = t[k] - A.minutes;
      K < 30 ? C.delete(k) : K < I.workout.minutes && (I.workout = N(I.workout.zone, K, I.workout.level, gt(I.workout.id)));
    }
  }), [...C.values(), ...F].sort((k, B) => k.date.localeCompare(B.date));
}
function kt(e, n, s, t) {
  const o = [], { start: a, end: l, name: h } = n.event;
  return s.forEach((g, u) => {
    if (g >= a && g <= l) {
      const d = ie(a, g) + 1;
      o.push({ id: ye(g, "evt"), date: g, plannedDate: g, kind: "event", role: "key", eventLabel: `${h}, day ${d}`, status: "planned", locked: !0 });
      return;
    }
    if (g > l) return;
    const p = ie(g, a), c = Math.max(30, Math.min(t[u] || 45, 60));
    p === 1 ? o.push(ee(g, "opener", "endurance", 40, 2, { opener: !0 })) : p === 3 ? o.push(ee(g, "key", "vo2", Math.min(c, 50), 2)) : p >= 4 && t[u] >= 30 && o.push(ee(g, "easy", "endurance", Math.min(c, 45), 2));
  }), o;
}
function Ne(e, n) {
  const s = ut(e.planStart, e.event.start, e.event.end), t = P(n), o = P(e.event.start), a = [];
  for (const l of s) {
    if (l.start < t) continue;
    const h = Math.round(ie(l.start, o) / 7);
    a.push(...bt(l, e, h).filter((g) => g.date >= n || g.kind === "event"));
  }
  return { weeks: s, items: a };
}
function yt(e, n) {
  const { weeks: s, items: t } = Ne(e, e.planStart > n ? e.planStart : n);
  return { version: 5, settings: e, weeks: s, items: t, checkIns: [], changes: [] };
}
function pe(e, n) {
  const s = e.items.filter((l) => l.date < n || l.locked || l.status === "done" || l.kind === "outside"), { weeks: t, items: o } = Ne(e.settings, n), a = o.filter((l) => l.kind === "event" ? !s.some((h) => h.kind === "event" && h.date === l.date) : !s.some((h) => h.date === l.date && h.locked && (h.kind === l.kind || h.kind === "outside" && l.kind === "ride")));
  return { ...e, weeks: t, items: [...s, ...a].sort((l, h) => l.date.localeCompare(h.date)) };
}
const Oe = { name: "Oregon Trail Gravel Grinder", start: "2027-07-07", end: "2027-07-11", miles: 300, climbPerDayFt: 4e3 }, xe = { name: "Stage race", start: "2027-06-11" }, $t = (e) => ({
  ftp: 280,
  // Mon off, Tue 75, Wed 60, Thu 75, Fri off, Sat 150, Sun 120 → 8 h max
  availability: [0, 75, 60, 75, 0, 150, 120],
  weekOverrides: {},
  event: { ...Oe },
  planStart: e
}), _ = { classic: "Classic", cyclequest: "Cycle Quest", pedalkin: "Spindlkin" };
function ve(e) {
  var s;
  const n = e.workout;
  if (!n) return { mode: "classic", why: "Structured ride." };
  if (e.role === "opener") return { mode: "classic", why: "Short, exact openers. ERG holds each effort for you." };
  switch (n.zone) {
    case "threshold":
      return { mode: "classic", why: "Threshold work needs exact watts. ERG holds the target so you can focus on breathing." };
    case "vo2":
      return { mode: "classic", why: "VO2 intervals need exact watts. ERG holds each effort so you don’t go out too hard." };
    case "anaerobic":
      return { mode: "classic", why: "Short, very hard efforts need exact watts. ERG holds the target." };
  }
  return n.minutes >= 90 ? { mode: "cyclequest", why: `${Math.floor(n.minutes / 60)}h${n.minutes % 60 ? ` ${n.minutes % 60}m` : ""} of steady riding. A quest makes the long ones go by.` } : n.zone === "recovery" ? { mode: "pedalkin", why: "Easy spin. Keep it light and let Spindlkin keep you company." } : n.zone === "endurance" ? { mode: "pedalkin", why: "Steady aerobic riding you can pace yourself." } : { mode: "pedalkin", why: `${n.zone === "tempo" ? "Tempo" : "Sweet spot"} blocks you can pace yourself. Hold about ${Math.round((((s = n.steps.find((t) => t.sec >= 300 && t.start >= 0.76)) == null ? void 0 : s.start) ?? 0.85) * 100)}% FTP on the efforts.` };
}
const ce = (e, n) => e.mode ?? ve(e).mode, Y = (e) => {
  if (e.kind === "strength") return e.strength.name;
  if (e.kind === "event") return e.eventLabel ?? "Event";
  if (e.kind === "outside") return `${e.actual.name} (${e.actual.minutes} min)`;
  const n = e.workout;
  return `${n.name} (${Z[n.zone]}, ${n.minutes} min)`;
};
function se(e) {
  if (e.status === "skipped" || e.status === "missed") return !1;
  if (e.kind === "event") return !0;
  if (e.kind === "outside") {
    const n = e.actual;
    return Math.sqrt(n.tss / (n.minutes / 60) / 100) >= 0.85 || n.tss >= 150;
  }
  return e.kind === "ride" && !!e.workout && de(e.workout.zone);
}
const ae = (e, n) => e.items.filter((s) => s.date === n && (s.kind === "ride" || s.kind === "outside" || s.kind === "event") && s.status !== "skipped"), V = (e, n) => ae(e, n).some(se), Te = (e, n) => !e.locked && e.status === "planned" && e.date >= n && e.kind === "ride";
function J(e, n, s, t) {
  const o = { itemId: n.id, date: n.date, before: s, after: Y(n), reason: t, at: Date.now() };
  return e.changes.unshift(o), e.changes.splice(60), o;
}
function Le(e, n, s) {
  const t = Y(n);
  return n.workout = N("endurance", n.workout.minutes, 3), n.role = "easy", J(e, n, t, s);
}
function Ee(e, n, s, t) {
  const o = e.items.find((p) => p.id === n);
  if (!o || o.date === s || o.status !== "planned" || o.kind === "event" || o.kind === "outside") return [];
  if (s < t) return [];
  const a = o.date, l = [], h = `${Y(o)} on ${W(a)}`, g = e.items.find((p) => p.date === s && p.kind === o.kind && p.status === "planned" && p.id !== n);
  if (g) {
    const p = `${Y(g)} on ${W(s)}`;
    g.date = a, l.push(J(e, g, p, `Swapped to ${W(a)} to make room for your move.`));
  }
  o.date = s, o.locked = !0, l.push(J(e, o, h, `You moved this to ${W(s)}.`));
  const u = /* @__PURE__ */ new Set([P(a), P(s)]);
  return l.push(...le(e, [...u], t)), l;
}
function Re(e, n, s, t, o = "You swapped this workout.") {
  const a = e.items.find((h) => h.id === n);
  if (!a || a.kind !== "ride" || a.status !== "planned") return [];
  const l = Y(a);
  return a.workout = s, a.role = de(s.zone) ? "key" : "easy", a.locked = !0, [J(e, a, l, o), ...le(e, [P(a.date)], t)];
}
function wt(e, n, s, t) {
  const o = e.items.find((a) => a.id === n);
  return o ? (o.status = s, s === "skipped" ? le(e, [P(o.date)], t) : []) : [];
}
function le(e, n, s) {
  const t = [];
  for (const o of n.sort()) {
    const a = [0, 1, 2, 3, 4, 5, 6].map((p) => z(o, p)), l = e.items.filter((p) => p.date >= o && p.date <= a[6]), h = e.items.filter((p) => p.plannedDate >= o && p.plannedDate <= a[6] && p.kind === "ride" && p.plannedRole === "key").length, g = l.filter((p) => p.kind !== "strength" && se(p)), u = Math.max(h, g.filter((p) => p.locked || p.kind === "event" || p.kind === "outside" || p.status === "done").length);
    if (g.length > u) {
      const p = g.filter((c) => Te(c, s)).sort((c, d) => d.date.localeCompare(c.date)).slice(0, g.length - u);
      for (const c of p) t.push(Le(e, c, `This week already had ${u} hard session${u === 1 ? "" : "s"}, so this one became endurance.`));
    }
    for (let p = -1; p < 7; p++) {
      const c = z(o, p), d = z(c, 1);
      if (d < s || !V(e, c) || !V(e, d)) continue;
      const b = [...ae(e, d), ...ae(e, c)].find((R) => se(R) && Te(R, s));
      if (!b) continue;
      const T = St(e, b, a, s);
      t.push(T ?? Le(e, b, "Changed to endurance so you don’t have two hard days in a row."));
    }
    for (const p of l.filter((c) => c.kind === "strength" && c.status === "planned" && c.date >= s))
      if (V(e, z(p.date, 1))) {
        const c = "Heads-up: lifting the day before a hard ride can blunt it. Consider moving one of them.";
        e.changes.some((d) => d.itemId === p.id && d.reason === c && d.date === p.date) || t.push(J(e, p, Y(p), c));
      }
  }
  return t;
}
function St(e, n, s, t) {
  const o = Q(e.settings, s[0]), a = n.workout.minutes, l = n.date;
  for (const h of s) {
    if (h < t || h === l || o[ne(h)] < Math.min(a, 60)) continue;
    const g = ae(e, h);
    if (g.some((d) => se(d) || d.locked || d.status !== "planned" || d.kind !== "ride" || d.role === "long")) continue;
    const u = Q(e.settings, P(l))[ne(l)];
    if (g.some((d) => {
      var b;
      return (((b = d.workout) == null ? void 0 : b.minutes) ?? 0) > u + 5;
    })) continue;
    n.date = h;
    const p = !V(e, z(h, -1)) && !V(e, z(h, 1));
    if (n.date = l, !p) continue;
    const c = `${Y(n)} on ${W(l)}`;
    for (const d of g)
      d.date = l;
    return n.date = h, J(e, n, c, `Moved to ${W(h)} so there’s an easy day between hard sessions${g.length ? " (swapped with the easy ride)" : ""}.`);
  }
  return null;
}
function Mt(e, n, s) {
  var l, h;
  const t = e.items.find((g) => g.id === n);
  if (!t || t.status !== "missed" || t.kind === "event" || t.kind === "outside") return [];
  const o = t.kind === "ride" && se({ ...t, status: "planned" }), a = ((l = t.workout) == null ? void 0 : l.minutes) ?? ((h = t.strength) == null ? void 0 : h.minutes) ?? 45;
  for (let g = 0; g < 7; g++) {
    const u = z(s, g);
    if (Q(e.settings, P(u))[ne(u)] < Math.min(a, 45)) continue;
    if (t.kind === "strength") {
      if (e.items.some((d) => d.date === u && d.kind === "strength" && d.status === "planned") || V(e, z(u, 1))) continue;
    } else if (V(e, u) || ae(e, u).some((d) => d.locked || d.status !== "planned") || o && (V(e, z(u, -1)) || V(e, z(u, 1)))) continue;
    const p = `${Y(t)} on ${W(t.date)} (missed)`, c = [];
    if (t.kind === "ride") for (const d of ae(e, u)) {
      const b = Y(d);
      d.status = "skipped", c.push(J(e, d, b, `Replaced by your rescheduled ${t.workout.name}.`));
    }
    return t.date = u, t.status = "planned", t.locked = !0, c.push(J(e, t, p, `Rescheduled to ${W(u)}.`)), [...c, ...le(e, [P(u)], s)];
  }
  return [];
}
function xt(e, n) {
  const s = e.filter((t) => t.date < n && t.restingHr).slice(-14).map((t) => t.restingHr);
  return s.length >= 3 ? s.reduce((t, o) => t + o, 0) / s.length : void 0;
}
function De(e, n = []) {
  let s = 0;
  const t = [], o = (h, g) => {
    s += h, t.push(g);
  };
  e.bodyBattery < 25 ? o(3, `Body Battery is very low (${e.bodyBattery})`) : e.bodyBattery < 45 && o(1, `Body Battery is low (${e.bodyBattery})`), e.sleepScore < 50 ? o(2, `Sleep score is poor (${e.sleepScore})`) : e.sleepScore < 65 && o(1, `Sleep score is fair (${e.sleepScore})`), e.hrvStatus === "poor" ? o(3, "HRV status is Poor") : e.hrvStatus === "low" ? o(2, "HRV status is Low") : e.hrvStatus === "unbalanced" && o(1, "HRV status is Unbalanced");
  const a = xt(n, e.date);
  a && e.restingHr && e.restingHr - a >= 7 ? o(2, `Resting HR is ${Math.round(e.restingHr - a)} bpm above your usual`) : a && e.restingHr && e.restingHr - a >= 4 && o(1, `Resting HR is a little high (+${Math.round(e.restingHr - a)})`), e.feel <= 1 ? o(3, "You feel awful") : e.feel === 2 && o(1, "You feel below par");
  const l = s >= 4 ? "red" : s >= 2 ? "yellow" : "green";
  return t.length || t.push("Everything looks normal"), { level: l, reasons: t, score: s };
}
function Ce(e, n) {
  if (!(e != null && e.workout) || e.status !== "planned" || n.level === "green" || e.locked) return null;
  const s = e.workout;
  return n.level === "red" ? s.zone === "recovery" ? null : { workout: N("recovery", Math.min(45, s.minutes), 1), why: "Several recovery signals are off. Swap to an easy spin today; Coach will keep the week balanced." } : de(s.zone) ? { workout: N(s.zone, s.minutes, Math.max(1, s.level - 1.5)), why: "Some signals are a bit low. Same workout type, easier version." } : s.minutes > 60 ? { workout: N(s.zone, Math.max(45, s.minutes - 30), s.level), why: "Some signals are a bit low. Shorter ride today." } : null;
}
const Tt = { 1: 0.5, 2: 0.6, 3: 0.68, 4: 0.75, 5: 0.82, 6: 0.88, 7: 0.93, 8: 0.98, 9: 1.03, 10: 1.08 };
function Lt(e, n, s, t) {
  const o = s ? Math.min(1.2, s * 1.06 / n) : Tt[Math.round(t ?? 4)] ?? 0.75;
  return Math.round(e / 60 * o * o * 100);
}
function Ye(e, n, s) {
  const t = Lt(n.minutes, e.settings.ftp, n.avgPower, n.rpe), o = {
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
  const a = [], l = e.items.find((u) => u.date === n.date && u.kind === "ride" && u.status === "planned");
  if (l != null && l.workout) {
    const u = Y(l), p = t >= l.workout.tss * 0.7;
    l.status = p ? "done" : "skipped", a.push({
      itemId: l.id,
      date: n.date,
      before: u,
      after: p ? "Completed by your ride" : "Replaced by your ride",
      reason: p ? `Your ride (${t} TSS) covered the planned ${l.workout.tss} TSS.` : `Your ride counts instead (${t} TSS vs ${l.workout.tss} planned).`,
      at: Date.now()
    });
  }
  const h = z(n.date, 1);
  if ((se(o) || (l != null && l.workout ? t >= l.workout.tss * 1.4 && t >= 100 : t >= 120)) && h >= s) {
    const u = e.items.find((p) => p.date === h && p.kind === "ride" && p.status === "planned" && !p.locked && p.workout && de(p.workout.zone));
    if (u) {
      const p = Y(u);
      u.workout = N("endurance", Math.min(u.workout.minutes, 75), 2), u.role = "easy", a.push({ itemId: u.id, date: h, before: p, after: Y(u), reason: `Your ride on the ${n.date.slice(8)} was a big day (${t} TSS), so tomorrow is easier.`, at: Date.now() });
    }
  }
  return e.changes.unshift(...a), a.push(...le(e, [P(n.date), P(h)], s)), a;
}
function Et(e, n, s) {
  const t = [], o = z(s, -21);
  for (const a of n) {
    if (!a || a.elapsed < 600) continue;
    const l = ke(new Date(a.start));
    l < o || l > s || e.items.some((g) => {
      var u;
      return ((u = g.actual) == null ? void 0 : u.startedAt) && Math.abs(g.actual.startedAt - a.start) < 15 * 6e4;
    }) || t.push(...Ye(e, { date: l, minutes: a.elapsed / 60, avgPower: a.avgPower ?? void 0, name: a.name || "Ride Breakaway ride", source: a.mode ?? "classic", startedAt: a.start }, s));
  }
  return t;
}
function Rt(e, n) {
  const s = [];
  for (const t of e.items)
    t.status === "planned" && t.date < n && (t.kind === "ride" || t.kind === "strength") && (t.status = "missed", s.push(t));
  return s;
}
const je = "breakaway.coach5.state", Dt = "breakaway.coach.profile.v1", Be = (e) => {
  try {
    return JSON.parse(localStorage.getItem(e) || "null");
  } catch {
    return null;
  }
};
function Ct(e) {
  var o;
  const n = Be(je);
  if (n && n.version === 5 && Array.isArray(n.items) && n.settings && Qe(n.settings.planStart)) {
    n.checkIns ?? (n.checkIns = []), n.changes ?? (n.changes = []), (o = n.settings).weekOverrides ?? (o.weekOverrides = {});
    const a = n.settings.event;
    return (a == null ? void 0 : a.name) === xe.name && a.start === xe.start ? (n.settings.event = { ...Oe }, pe(n, e)) : n;
  }
  const s = $t(e), t = Be(Dt);
  return t && typeof t.ftp == "number" && t.ftp >= 80 && t.ftp <= 550 && (s.ftp = Math.round(t.ftp)), yt(s, e);
}
function Bt(e) {
  try {
    return localStorage.setItem(je, JSON.stringify(e)), !0;
  } catch {
    return !1;
  }
}
function Ge(e) {
  return e < 0.56 ? "recovery" : e < 0.76 ? "endurance" : e < 0.88 ? "tempo" : e < 0.95 ? "sweetspot" : e < 1.06 ? "threshold" : e < 1.2 ? "vo2" : "anaerobic";
}
const Ae = (e) => e >= 3600 ? `${Math.floor(e / 3600)}:${String(Math.floor(e % 3600 / 60)).padStart(2, "0")}:${String(e % 60).padStart(2, "0")}` : `${Math.floor(e / 60)}:${String(e % 60).padStart(2, "0")}`;
function _e(e, n) {
  const s = Math.round(e.start * n), t = Math.round(e.start * 100);
  if (e.end === void 0) return `${s} W for ${Ae(e.sec)} (${t}% FTP)`;
  const o = Math.round(e.end * n), a = Math.round(e.end * 100);
  return `${s} to ${o} W over ${Ae(e.sec)} (${t}–${a}% FTP)`;
}
function re(e, n = {}) {
  const s = n.height ?? 40, t = 300, o = 1.5, a = e.steps.reduce((u, p) => u + p.sec, 0) || 1;
  let l = 0, h = "";
  for (const u of e.steps) {
    const p = u.sec / a * t, c = s - Math.min(u.start, o) / o * s, d = s - Math.min(u.end ?? u.start, o) / o * s, b = Math.max(u.start, u.end ?? u.start), T = n.ftp ? ` data-tip="${_e(u, n.ftp)}"` : "";
    h += `<path class="z-${Ge(b)}"${T} d="M${l.toFixed(2)} ${s}L${l.toFixed(2)} ${c.toFixed(2)}L${(l + p).toFixed(2)} ${d.toFixed(2)}L${(l + p).toFixed(2)} ${s}Z"/>`, l += p;
  }
  const g = n.ftpLine ? `<line class="ftp" x1="0" x2="${t}" y1="${s - s / o}" y2="${s - s / o}"/>` : "";
  return `<svg class="graph ${n.cls ?? ""}" viewBox="0 0 ${t} ${s}" preserveAspectRatio="none" role="img" aria-label="${e.name} interval profile">${h}${g}</svg>`;
}
function At(e) {
  const n = document.createElement("div");
  n.className = "bc5-tip", n.setAttribute("role", "tooltip"), n.hidden = !0, e.append(n);
  let s = null;
  const t = (a, l, h) => {
    const g = a.closest("dialog") ?? e;
    n.parentElement !== g && g.append(n), n.textContent = a.getAttribute("data-tip"), n.hidden = !1, s == null || s.classList.remove("hot"), a.classList.add("hot"), s = a;
    const u = n.getBoundingClientRect(), p = Math.min(window.innerWidth - u.width - 8, Math.max(8, l - u.width / 2)), c = h - u.height - 14 < 8 ? h + 18 : h - u.height - 14;
    n.style.left = `${p}px`, n.style.top = `${c}px`;
  }, o = () => {
    n.hidden = !0, s == null || s.classList.remove("hot"), s = null;
  };
  e.addEventListener("pointermove", (a) => {
    if (a.pointerType !== "mouse") return;
    const l = a.target.closest(".graph path[data-tip]");
    l ? t(l, a.clientX, a.clientY) : s && o();
  }), e.addEventListener("pointerleave", (a) => {
    a.pointerType === "mouse" && o();
  }), e.addEventListener("pointerdown", (a) => {
    if (a.pointerType === "mouse") return;
    const l = a.target.closest(".graph.big path[data-tip], .alt .graph path[data-tip]");
    l ? t(l, a.clientX, a.clientY) : o();
  }), e.addEventListener("click", (a) => {
    a.pointerType && a.pointerType !== "mouse" && a.target.closest(".alt .graph") && (a.stopImmediatePropagation(), a.preventDefault());
  }, !0), e.addEventListener("scroll", o, !0);
}
const fe = (e) => (e = Math.max(0, Math.floor(e)), `${Math.floor(e / 60)}:${String(e % 60).padStart(2, "0")}`);
function ze(e, n, s) {
  let t = 0;
  for (let o = 0; o < e.steps.length; o++) {
    const a = e.steps[o];
    if (s < t + a.sec) {
      const l = e.steps[o + 1];
      return {
        index: o,
        target: ot(e, n, s),
        blockLeft: t + a.sec - s,
        zone: Ge(Math.max(a.start, a.end ?? a.start)),
        next: l ? _e(l, n) : null
      };
    }
    t += a.sec;
  }
  return { index: e.steps.length - 1, target: 0, blockLeft: 0, zone: "recovery", next: null };
}
const Fe = (e, n) => `
  <div class="rv">
    <div class="rv-top"><b class="rv-name">${e.name.replace(/[<>&]/g, "")}</b><span class="rv-left" data-k="left"></span></div>
    <div class="rv-main"><div><span class="rv-lbl">Target</span><b class="rv-target" data-k="w">—</b><span class="rv-unit">W</span></div>
      <div class="rv-live" data-k="livebox" hidden><span class="rv-lbl">You</span><b data-k="live">—</b><span class="rv-unit">W</span></div>
      <div><span class="rv-lbl">This block</span><b class="rv-block" data-k="block">—</b></div></div>
    <div class="rv-graph">${re(e, { height: 40, ftpLine: !0, ftp: n })}<span class="rv-cursor" data-k="cur"></span></div>
    <div class="rv-next" data-k="next"></div>
    <div class="rv-actions"><span class="rv-paused" data-k="paused" hidden>Paused. Start pedaling to resume.</span>
      <button type="button" data-k="float" hidden>Float on top</button><button type="button" data-k="end">End workout</button></div>
  </div>`, zt = `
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
  button:hover{border-color:#fff}`, Ve = () => window.documentPictureInPicture, be = () => !!Ve();
function Ft(e, n) {
  let s = null, t = !1;
  const o = (c, d) => s == null ? void 0 : s.views.forEach((b) => b.querySelectorAll(`[data-k="${c}"]`).forEach(d));
  function a(c) {
    let d = 0;
    const b = [];
    for (const R of c.w.steps) {
      if (d >= c.t) break;
      b.push({ ...R, sec: Math.min(R.sec, c.t - d) }), d += R.sec;
    }
    const T = qe(b);
    return c.t >= 300 ? { minutes: Math.round(c.t / 60), tss: T.tss, avgTarget: Math.round(T.if * c.ftp), startedAt: c.startedAt } : null;
  }
  function l(c) {
    var T;
    const d = s;
    if (!d) return null;
    s = null, d.hud.remove(), (T = d.pip) == null || T.close();
    const b = c ? a(d) : null;
    return b ? d.onFinish(b) : c && n("Ride ended before 5 minutes, so it wasn’t saved."), b;
  }
  function h() {
    var R;
    const c = s;
    if (!c) return;
    const d = e.isRiding(), b = ze(c.w, c.ftp, c.t);
    b.target !== c.lastTarget && b.target > 0 && (e.setTarget(b.target), c.lastTarget = b.target);
    const T = c.live ?? ((R = e.getLivePower) == null ? void 0 : R.call(e)) ?? null;
    o("w", (M) => {
      M.textContent = String(b.target);
    }), o("left", (M) => {
      M.textContent = `${fe(c.total - c.t)} left`;
    }), o("block", (M) => {
      M.textContent = fe(b.blockLeft);
    }), o("next", (M) => {
      M.textContent = b.next ? `Next: ${b.next}` : "Last block";
    }), o("paused", (M) => {
      M.hidden = d, M.textContent = c.t === 0 ? "Start pedaling to begin." : "Paused. Start pedaling to resume.";
    }), o("livebox", (M) => {
      M.hidden = T === null;
    }), o("live", (M) => {
      M.textContent = T === null ? "—" : String(Math.round(T));
    }), o("cur", (M) => {
      M.style.left = `${c.t / c.total * 100}%`;
    }), c.views.forEach((M) => M.querySelectorAll(".graph path").forEach((F, C) => F.classList.toggle("done", C < b.index))), c.t >= c.total && l(!0);
  }
  async function g() {
    var b, T;
    const c = s, d = Ve();
    if (!(!c || !d || c.pip)) {
      if (d.window) {
        n("Your Ride Breakaway overlay is already floating and shows the Coach target.");
        return;
      }
      try {
        const R = await d.requestWindow({ width: 340, height: 240 });
        if (s !== c) {
          R.close();
          return;
        }
        c.pip = R;
        const M = R.document.createElement("style");
        M.textContent = zt, R.document.head.append(M), R.document.title = `${c.w.name}, Breakaway Coach`, R.document.body.innerHTML = Fe(c.w, c.ftp);
        const F = R.document.body.firstElementChild;
        (b = F.querySelector('[data-k="float"]')) == null || b.remove(), (T = F.querySelector('[data-k="end"]')) == null || T.addEventListener("click", () => l(!0)), c.views.push(F), c.hud.classList.add("floated"), R.addEventListener("pagehide", () => {
          const C = c.views.indexOf(F);
          C > 0 && c.views.splice(C, 1), c.pip = null, c.hud.classList.remove("floated");
        }), h();
      } catch {
        n("Your browser didn’t allow the floating window. The ride panel stays on this page.");
      }
    }
  }
  window.setInterval(() => {
    !s || t || (e.isRiding() && s.t++, h());
  }, 1e3);
  function u(c, d, b, T, R = {}) {
    var q;
    const M = c.workout;
    if (d !== "classic") {
      e.startWorkout ? e.startWorkout({ name: M.name, minutes: M.minutes, ftp: b, mode: d, steps: M.steps }) : e.launchMode(d), n(`${M.name} is paired with ${_[d]}. Ride as long as the workout says; it counts toward today when you finish.`);
      return;
    }
    l(!1);
    const F = M.steps.reduce((j, U) => j + U.sec, 0);
    e.launchMode("classic"), e.makeRoute(F, !0), e.setMode("target");
    const C = document.createElement("div");
    C.className = "bc5-hud", C.innerHTML = Fe(M, b), document.body.append(C), s = { w: M, ftp: b, total: F, t: 0, startedAt: Date.now(), lastTarget: -1, live: null, hud: C, views: [C], pip: null, onFinish: T }, (q = C.querySelector('[data-k="end"]')) == null || q.addEventListener("click", () => l(!0));
    const O = C.querySelector('[data-k="float"]');
    O && be() && (O.hidden = !1, O.addEventListener("click", () => void g())), h(), R.float && be() && g();
  }
  return { start: u, runtime: {
    tick(c, d, b, T) {
      t = !0, s && (s.t = Math.min(s.total, s.t + Math.max(0, c)), s.live = T ? d : null, h());
    },
    finish() {
      const c = s == null ? void 0 : s.w.name, d = l(!0);
      if (!d || !c) return null;
      const b = document.createElement("section");
      return b.className = "bc5-review", b.innerHTML = `<h3>Breakaway Coach</h3><p>${c.replace(/[<>&]/g, "")} saved to today: ${d.minutes} min, ${d.tss} TSS.</p>`, b;
    },
    endCoaching() {
      l(!1);
    },
    snapshot() {
      if (!s) return null;
      const c = ze(s.w, s.ftp, s.t);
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
const D = (e) => String(e ?? "").replace(/[&<>"']/g, (n) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[n]), G = (e) => e >= 60 ? `${Math.floor(e / 60)}h${e % 60 ? ` ${String(e % 60).padStart(2, "0")}m` : ""}` : `${e}m`, Pt = ["classic", "cyclequest", "pedalkin"];
function Wt(e, n) {
  const s = n.today ?? Ze;
  let t = Ct(s()), o = /* @__PURE__ */ new Set();
  const a = () => Bt(t), l = Ft(n.bridge, (i) => K(i));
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
  const g = (i) => e.querySelector(`[data-r="${i}"]`), u = g("dialog");
  function p() {
    const i = s();
    c(i), R(i), F(i), C(i);
  }
  function c(i) {
    const r = t.settings.event, f = ie(i, r.start), v = d(i);
    g("goal").innerHTML = `<b>${D(r.name)}</b><span>${f > 0 ? `${f} days to go` : f === 0 ? "Race day" : "Event complete"}</span>
      <span>${v ? D(v.label) : ""}</span><span>FTP ${t.settings.ftp} W</span>`;
  }
  const d = (i) => t.weeks.find((r) => r.start === P(i)), b = (i) => t.items.filter((r) => r.date === i), T = (i) => {
    const r = t.items.filter((x) => x.date >= i && x.date <= z(i, 6) && x.status !== "skipped" && x.status !== "missed"), f = r.reduce((x, y) => {
      var E, m;
      return x + (y.kind === "outside" ? y.actual.minutes : (((E = y.workout) == null ? void 0 : E.minutes) ?? 0) + (((m = y.strength) == null ? void 0 : m.minutes) ?? 0));
    }, 0), v = r.reduce((x, y) => {
      var E;
      return x + (y.kind === "outside" ? y.actual.tss : ((E = y.workout) == null ? void 0 : E.tss) ?? 0);
    }, 0), L = r.filter((x) => x.status === "done").reduce((x, y) => {
      var E, m;
      return x + (((E = y.actual) == null ? void 0 : E.tss) ?? ((m = y.workout) == null ? void 0 : m.tss) ?? 0);
    }, 0);
    return { min: f, tss: v, doneTss: L };
  };
  function R(i) {
    const r = t.weeks, f = r.map((m) => T(m.start).tss), v = Math.max(1, ...f), L = P(i), x = r.map((m, w) => {
      const S = m.phase === "event" ? 100 : Math.max(8, Math.round(f[w] / v * 100)), $ = m.start === L ? " current" : "";
      return `<button type="button" class="wk p-${m.phase}${m.recovery ? " rec" : ""}${$}" style="--h:${S}%" data-week="${m.start}"
        title="${D(m.label)}, week of ${W(m.start)}: ${f[w]} TSS"><span class="sr">${D(m.label)}</span></button>`;
    }).join(""), y = [];
    let E = 0;
    for (; E < r.length; ) {
      let m = E;
      for (; m + 1 < r.length && r[m + 1].phase === r[E].phase; ) m++;
      y.push(`<span class="ph p-${r[E].phase}" style="grid-column:${E + 1} / ${m + 2}">${pt(r[E].phase)}</span>`), E = m + 1;
    }
    g("season").innerHTML = `<div class="profile" style="--n:${r.length}">${x}</div><div class="phases" style="--n:${r.length}">${y.join("")}</div>`;
  }
  function M(i, r) {
    const f = i.date < r, v = i.status === "planned" && !f && i.kind !== "event" && i.kind !== "outside", L = i.status !== "planned" ? ` is-${i.status}` : "", x = o.has(i.id) ? " flash" : "", y = i.locked && i.kind !== "event" && i.kind !== "outside" ? '<span class="pin" title="You placed this. Coach won’t change it.">Yours</span>' : "", E = i.status === "done" ? '<span class="tick" aria-label="Done">✓</span>' : i.status === "missed" ? '<span class="miss">Missed</span>' : i.status === "skipped" ? '<span class="miss">Skipped</span>' : "", m = `data-item="${i.id}" ${v ? 'draggable="true"' : ""} tabindex="0"`;
    if (i.kind === "event") return `<div class="card k-event" ${m}><span class="flag" aria-hidden="true"></span><b>${D(i.eventLabel)}</b></div>`;
    if (i.kind === "outside") {
      const $ = i.actual;
      return `<div class="card k-outside${x}" ${m}><b>${D($.name)}</b><span class="meta">${G($.minutes)}, ${$.tss} TSS</span><span class="src">${$.source === "manual" ? "Outside" : _[$.source] ?? "Ride Breakaway"}</span></div>`;
    }
    if (i.kind === "strength") {
      const $ = i.strength;
      return `<div class="card k-strength${L}${x}" ${m}><b>Lift: ${D(($.name.split("— ")[1] ?? $.name).toLowerCase())}</b><span class="meta">${$.minutes}m, ${$.exercises.length} exercises</span>${y}${E}</div>`;
    }
    const w = i.workout, S = ce(i, t.settings);
    return `<div class="card k-ride z-${w.zone}${L}${x}" ${m}>
      <b>${D(w.name)}</b><span class="meta">${Z[w.zone]}, ${G(w.minutes)}, ${w.tss} TSS</span>
      ${re(w, { height: 22, ftp: t.settings.ftp })}
      <span class="foot"><span class="mode m-${S}">${_[S]}</span>${y}${E}</span></div>`;
  }
  function F(i) {
    var m;
    const r = g("cal"), f = r.scrollTop, v = !r.childElementCount, L = P(i), x = t.weeks.filter((w) => w.start >= z(L, -14)), y = '<div class="row head"><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div><div>Sun</div><div>Week</div></div>', E = x.map((w) => {
      const S = Q(t.settings, w.start), $ = [0, 1, 2, 3, 4, 5, 6].map((me) => {
        const X = z(w.start, me), $e = te(X), Je = $e.getDate() === 1 || me === 0 ? W(X) : String($e.getDate());
        return `<div class="day ${[X === i ? "today" : "", X < i ? "past" : "", S[me] === 0 ? "off" : ""].join(" ")}" data-date="${X}"><span class="num">${Je}</span>${b(X).map((Ue) => M(Ue, i)).join("")}</div>`;
      }).join(""), H = T(w.start);
      return `<div class="row wk-${w.phase}${w.start === L ? " cur" : ""}" data-week-row="${w.start}">${$}
        <div class="sum"><b>${D(w.label)}</b><span>${G(H.min)}</span><span>${H.tss} TSS</span>${H.doneTss ? `<span class="done">${H.doneTss} done</span>` : ""}
        <button type="button" class="link" data-a="week" data-week="${w.start}">Edit this week</button></div></div>`;
    }).join("");
    r.innerHTML = y + E, v ? (m = r.querySelector(".row.cur")) == null || m.scrollIntoView({ block: "start" }) : r.scrollTop = f;
  }
  function C(i) {
    const r = b(i), f = r.find((S) => S.kind === "ride"), v = r.find((S) => S.kind === "strength"), L = t.checkIns.find((S) => S.date === i), x = L ? De(L, t.checkIns) : null, y = x && !(L != null && L.kept) ? Ce(f, x) : null, E = t.items.filter((S) => S.status === "missed" && S.date >= z(i, -7) && S.kind !== "strength");
    let m = `<section class="today"><h2>Today, ${oe(i)} ${W(i)}</h2>`;
    if (f != null && f.workout) {
      const S = f.workout, $ = ce(f, t.settings);
      m += `<div class="tw z-${S.zone}"><h3>${D(S.name)}</h3><p class="meta">${Z[S.zone]}, ${G(S.minutes)}, ${S.tss} TSS, IF ${S.if.toFixed(2)}</p>
        ${re(S, { height: 70, ftpLine: !0, cls: "big", ftp: t.settings.ftp })}<p>${D(S.summary)}</p>
        ${f.status === "planned" ? `<div class="go">${O(f)}
        <button type="button" class="primary" data-a="ride" data-item="${f.id}">Ride in ${_[$]}</button>
        ${$ === "classic" && be() ? `<label class="chk"><input type="checkbox" data-a="float"${t.settings.floatRide !== !1 ? " checked" : ""}> Float the ride panel on top of other windows</label>` : ""}</div>` : `<p class="state">${f.status === "done" ? "Done. Nice work." : "Skipped"}</p>`}</div>`;
    } else r.some((S) => S.kind === "event") ? m += '<p class="rest">Race day. Eat early, start easy, ride your own pace on the climbs.</p>' : r.some((S) => S.kind === "outside") || (m += '<p class="rest">Rest day. Recovery is where the fitness shows up.</p>');
    v != null && v.strength && (m += `<button type="button" class="liftline" data-item="${v.id}">${D(v.strength.name)}, ${v.strength.minutes} min${v.status === "done" ? " ✓" : ""}</button>`), m += "</section>", m += '<section class="checkin"><h2>Morning check-in</h2>', x && L ? (m += `<p class="ready r-${x.level}"><b>${x.level === "green" ? "Good to go" : x.level === "yellow" ? "Take it a bit easier" : "Back off today"}</b></p>
        <ul class="why">${x.reasons.map((S) => `<li>${D(S)}</li>`).join("")}</ul>`, y && f && (m += `<div class="sug"><p>${D(y.why)}</p><p>Suggested: <b>${D(y.workout.name)}</b>, ${Z[y.workout.zone]} ${G(y.workout.minutes)}</p>
        <button type="button" class="primary" data-a="accept-sug" data-item="${f.id}">Use the easier ride</button> <button type="button" data-a="dismiss-sug">Keep the plan</button></div>`), m += '<button type="button" class="link" data-a="checkin-edit">Edit today’s numbers</button>') : m += q(), m += "</section>", E.length && (m += `<section class="missed"><h2>Missed this week</h2>${E.map((S) => {
      var $;
      return `<div class="mrow"><span>${D((($ = S.workout) == null ? void 0 : $.name) ?? "")} <small>${oe(S.date)}</small></span><button type="button" data-a="resched" data-item="${S.id}">Reschedule</button></div>`;
    }).join("")}</section>`);
    const w = t.changes.slice(0, 8);
    m += `<section class="changes"><h2>Plan changes</h2>${w.length ? `<ol>${w.map((S) => `<li><span class="when">${W(S.date)}</span> ${D(S.reason)}${S.before !== S.after ? `<span class="ba">${D(S.before)} <span aria-hidden="true">to</span><span class="sr"> became </span> ${D(S.after)}</span>` : ""}</li>`).join("")}</ol>` : '<p class="empty">Drag a workout to another day. Coach rebalances the week and explains every change here.</p>'}</section>`, g("side").innerHTML = m;
  }
  function O(i) {
    const r = ve(i), f = ce(i), v = Pt.filter((x) => x !== f);
    return `${i.mode && i.mode !== r.mode ? `<p class="pick"><b>You chose ${_[f]}.</b> Coach’s pick is ${_[r.mode]}: ${D(r.why)}</p>` : `<p class="pick"><b>Coach’s pick: ${_[r.mode]}.</b> ${D(r.why)}</p>`}<p class="alts-modes">${v.map((x) => `<button type="button" class="link" data-a="mode" data-mode="${x}" data-item="${i.id}">${x === r.mode ? `Back to ${_[x]}` : `Ride in ${_[x]} instead`}</button>`).join(" ")}</p>`;
  }
  function q(i, r) {
    const f = r ?? { bodyBattery: 70, sleepScore: 75, hrvStatus: "balanced", feel: 3 };
    return `<form class="ci" data-form="checkin">
      <label>Body Battery <input name="bb" type="number" min="0" max="100" required value="${f.bodyBattery}"></label>
      <label>Sleep score <input name="sleep" type="number" min="0" max="100" required value="${f.sleepScore}"></label>
      <label>HRV status <select name="hrv">${["balanced", "unbalanced", "low", "poor"].map((v) => `<option value="${v}"${v === f.hrvStatus ? " selected" : ""}>${v[0].toUpperCase() + v.slice(1)}</option>`).join("")}</select></label>
      <label>Overnight HRV <input name="hrvms" type="number" min="5" max="250" placeholder="ms" value="${f.hrvMs ?? ""}"></label>
      <label>Resting HR <input name="rhr" type="number" min="25" max="120" placeholder="bpm" value="${f.restingHr ?? ""}"></label>
      <label>How do you feel? <select name="feel">${[[5, "Great"], [4, "Good"], [3, "Normal"], [2, "Below par"], [1, "Awful"]].map(([v, L]) => `<option value="${v}"${v === f.feel ? " selected" : ""}>${L}</option>`).join("")}</select></label>
      <button type="submit" class="primary">Save check-in</button></form>`;
  }
  function j(i) {
    u.innerHTML = `<form method="dialog" class="x"><button aria-label="Close">Close</button></form>${i}`, u.open || u.showModal();
  }
  function U(i) {
    const r = t.items.find(($) => $.id === i);
    if (!r) return;
    const f = s(), v = r.status === "planned" && r.date >= f, L = v && r.kind !== "event" ? `<label class="move">Move to <input type="date" data-a="move-date" data-item="${r.id}" min="${f}" value="${r.date}"></label>` : "", x = r.kind === "ride" || r.kind === "strength" ? `<div class="btns">${r.status === "planned" ? `<button type="button" data-a="done" data-item="${r.id}">Mark done</button><button type="button" data-a="skip" data-item="${r.id}">Skip</button>` : ""}
         ${r.status === "missed" ? `<button type="button" data-a="resched" data-item="${r.id}">Reschedule</button>` : ""}
         ${r.status !== "planned" && r.status !== "missed" ? `<button type="button" data-a="undo" data-item="${r.id}">Set back to planned</button>` : ""}</div>` : "";
    if (r.kind === "strength") {
      const $ = r.strength;
      j(`<h2>${D($.name)}</h2><p class="meta">${oe(r.date)} ${W(r.date)}, ${$.minutes} min. ${D($.focus)}.</p>
        <table class="ex"><thead><tr><th>Exercise</th><th>Sets</th><th>Reps</th><th>No gym?</th></tr></thead><tbody>
        ${$.exercises.map((H) => `<tr><td>${D(H.name)}${H.note ? `<small>${D(H.note)}</small>` : ""}</td><td>${H.sets}</td><td>${D(H.reps)}</td><td>${D(H.alt)}</td></tr>`).join("")}</tbody></table>
        <p class="note">Lift after your ride on the same day when you can, and keep 2 reps in reserve. Coach won’t move lifting sessions for you.</p>${L}${x}`);
      return;
    }
    if (r.kind !== "ride") {
      const $ = r.actual;
      j(`<h2>${D(r.eventLabel ?? ($ == null ? void 0 : $.name))}</h2><p class="meta">${oe(r.date)} ${W(r.date)}${$ ? `, ${G($.minutes)}, ${$.tss} TSS${$.avgPower ? `, ${$.avgPower} W average` : ""}` : ""}</p>
        ${r.kind === "outside" ? `<div class="btns"><button type="button" data-a="delete" data-item="${r.id}">Remove this ride</button></div>` : ""}`);
      return;
    }
    const y = r.workout, E = Q(t.settings, P(r.date))[ne(r.date)], m = v ? at(y, E) : [];
    let w = 0;
    const S = y.steps.map(($) => {
      const H = `<tr><td>${Math.floor(w / 60)}:${String(w % 60).padStart(2, "0")}</td><td>${G(Math.round($.sec / 60)) || `${$.sec}s`}</td><td>${$.end !== void 0 ? `${Math.round($.start * t.settings.ftp)}–${Math.round($.end * t.settings.ftp)}` : Math.round($.start * t.settings.ftp)} W</td></tr>`;
      return w += $.sec, H;
    }).join("");
    j(`<h2>${D(y.name)}</h2><p class="meta">${oe(r.date)} ${W(r.date)}. ${Z[y.zone]}, level ${y.level.toFixed(1)}, ${G(y.minutes)}, ${y.tss} TSS, IF ${y.if.toFixed(2)}${r.locked ? ". You placed this; Coach won’t change it." : ""}</p>
      ${re(y, { height: 90, ftpLine: !0, cls: "big", ftp: t.settings.ftp })}<p>${D(y.summary)}</p>
      <div class="row2">${L}${v ? `<div class="pick-wrap">${O(r)}</div>` : ""}</div>
      ${x}
      ${m.length ? `<h3>Swap for</h3><div class="alts">${m.map(($, H) => `<button type="button" class="alt z-${$.zone}" data-a="swap" data-item="${r.id}" data-alt="${H}"><em>${Ht(y, $)}</em><b>${D($.name)}</b><span>${Z[$.zone]}, ${G($.minutes)}, ${$.tss} TSS</span>${re($, { height: 18, ftp: t.settings.ftp })}</button>`).join("")}</div>` : ""}
      <details><summary>Every block</summary><table class="steps"><thead><tr><th>Starts</th><th>Length</th><th>Target</th></tr></thead><tbody>${S}</tbody></table></details>`), u.dataset.alts = JSON.stringify(m);
  }
  function he() {
    const i = t.settings;
    j(`<h2>Plan settings</h2><form data-form="settings" class="settings">
      <fieldset><legend>Your usual week</legend><p class="note">Minutes you can train each day. Leave 0 for days you can’t ride.</p>
      <div class="avail">${Se.map((r, f) => `<label>${r}<input type="number" name="a${f}" min="0" max="480" step="15" value="${i.availability[f]}"></label>`).join("")}</div>
      <p class="total" data-r="avail-total"></p></fieldset>
      <fieldset><legend>Fitness</legend><label>FTP (watts) <input type="number" name="ftp" min="80" max="550" value="${i.ftp}" required></label></fieldset>
      <fieldset><legend>Goal event</legend>
        <label>Name <input name="ename" value="${D(i.event.name)}" required maxlength="60"></label>
        <label>First day <input type="date" name="estart" value="${i.event.start}" required></label>
        <label>Last day <input type="date" name="eend" value="${i.event.end}" required></label>
        <label>Total miles <input type="number" name="emiles" value="${i.event.miles}" min="0"></label>
        <label>Climbing per day (ft) <input type="number" name="eclimb" value="${i.event.climbPerDayFt}" min="0" step="100"></label></fieldset>
      <p class="note">Saving rebuilds the plan from today. Workouts you moved or chose, and completed rides, stay as they are.</p>
      <button type="submit" class="primary">Save and rebuild plan</button></form>`);
  }
  function k(i) {
    const r = Q(t.settings, i), f = !!t.settings.weekOverrides[i];
    j(`<h2>Week of ${W(i)}</h2><p class="note">Busy week? Set the time you actually have and Coach re-plans just this week.</p>
      <form data-form="week" data-week="${i}" class="settings"><div class="avail">${Se.map((v, L) => `<label>${v}<input type="number" name="a${L}" min="0" max="480" step="15" value="${r[L]}"></label>`).join("")}</div>
      <div class="btns"><button type="submit" class="primary">Re-plan this week</button>${f ? '<button type="button" data-a="week-reset" data-week="' + i + '">Use my usual week</button>' : ""}</div></form>`);
  }
  function B() {
    const i = s();
    j(`<h2>Log a ride</h2><p class="note">Outside rides count toward your plan. Rides in Spindlkin, Cycle Quest and Classic are added automatically.</p>
      <form data-form="log" class="settings">
        <label>Date <input type="date" name="date" value="${i}" max="${i}" required></label>
        <label>Name <input name="name" placeholder="Saturday group ride" maxlength="60"></label>
        <label>Duration (minutes) <input type="number" name="min" min="10" max="900" required></label>
        <label>Average power (W) <input type="number" name="pw" min="30" max="600" placeholder="optional"></label>
        <label>How hard was it? <select name="rpe">${[[3, "Easy"], [5, "Moderate"], [7, "Hard"], [9, "Very hard"]].map(([r, f]) => `<option value="${r}"${r === 5 ? " selected" : ""}>${f}</option>`).join("")}</select></label>
        <button type="submit" class="primary">Save ride</button></form>`);
  }
  function A(i, r) {
    o = new Set(i.map((v) => v.itemId)), a(), p();
    const f = i.filter((v) => !v.reason.startsWith("You ")).length;
    K(r ?? (i.length ? f ? `Plan updated. Coach made ${f} adjustment${f === 1 ? "" : "s"} to keep the week balanced.` : "Plan updated." : "No change.")), window.setTimeout(() => {
      o.clear(), e.querySelectorAll(".flash").forEach((v) => v.classList.remove("flash"));
    }, 2400);
  }
  let I = 0;
  function K(i) {
    const r = h;
    r.textContent = i, r.classList.add("on"), clearTimeout(I), I = window.setTimeout(() => r.classList.remove("on"), 4200);
  }
  e.addEventListener("click", (i) => {
    var x, y, E;
    const r = i.target.closest("[data-a],[data-item],[data-week]");
    if (!r) return;
    const f = r.dataset.a, v = r.dataset.item ?? "", L = s();
    switch (f) {
      case "close":
        (x = n.onClose) == null || x.call(n);
        return;
      case "settings":
        he();
        return;
      case "log":
        B();
        return;
      case "week":
        k(r.dataset.week);
        return;
      case "week-reset":
        delete t.settings.weekOverrides[r.dataset.week], t = pe(t, Pe(L, r.dataset.week)), u.close(), A([], "This week is back to your usual schedule.");
        return;
      case "ride": {
        const m = t.items.find((w) => w.id === v);
        if (!m) return;
        (y = n.onRideStart) == null || y.call(n), l.start(m, ce(m, t.settings), t.settings.ftp, (w) => {
          m.status = "done", m.actual = { minutes: w.minutes, tss: w.tss, avgPower: w.avgTarget, source: "classic", name: m.workout.name, startedAt: w.startedAt }, A([], `${m.workout.name} saved: ${w.minutes} min, ${w.tss} TSS.`);
        }, { float: t.settings.floatRide !== !1 });
        return;
      }
      case "done":
      case "skip":
      case "undo": {
        const m = wt(t, v, f === "done" ? "done" : f === "skip" ? "skipped" : t.items.find((w) => w.id === v).date < L ? "missed" : "planned", L);
        u.close(), A(m, f === "done" ? "Marked done." : f === "skip" ? "Skipped. The rest of the week is unchanged unless it needed balancing." : "Set back.");
        return;
      }
      case "resched": {
        const m = Mt(t, v, L);
        u.open && u.close(), A(m, m.length ? void 0 : "No open day in the next week has room for it. Try moving it yourself.");
        return;
      }
      case "swap": {
        const w = JSON.parse(u.dataset.alts || "[]")[Number(r.dataset.alt)];
        if (!w) return;
        const S = Re(t, v, w, L);
        u.close(), A(S);
        return;
      }
      case "accept-sug": {
        const m = t.items.find(($) => $.id === v), w = t.checkIns.find(($) => $.date === L);
        if (!m || !w) return;
        const S = Ce(m, De(w, t.checkIns));
        if (!S) return;
        A(Re(t, v, S.workout, L, "Eased today based on your morning check-in."));
        return;
      }
      case "dismiss-sug": {
        const m = t.checkIns.find((w) => w.date === L);
        m && (m.kept = !0), a(), p();
        return;
      }
      case "checkin-edit": {
        const m = e.querySelector(".checkin");
        m && (m.innerHTML = `<h2>Morning check-in</h2>${q(L, t.checkIns.find((w) => w.date === L))}`);
        return;
      }
      case "delete":
        t.items = t.items.filter((m) => m.id !== v), u.close(), A([], "Ride removed.");
        return;
      case "mode": {
        const m = t.items.find((S) => S.id === v);
        if (!m) return;
        const w = r.dataset.mode;
        m.mode = w === ve(m).mode ? void 0 : w, a(), p(), u.open && U(m.id);
        return;
      }
      case "move-date":
      case "float":
        return;
    }
    if (r.dataset.week && r.classList.contains("wk")) {
      (E = e.querySelector(`[data-week-row="${r.dataset.week}"]`)) == null || E.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
      return;
    }
    v && !f && U(v);
  }), e.addEventListener("keydown", (i) => {
    const r = i.target;
    (i.key === "Enter" || i.key === " ") && r.matches(".card[data-item]") && (i.preventDefault(), U(r.dataset.item));
  }), e.addEventListener("change", (i) => {
    const r = i.target, f = s();
    if (r.dataset.a === "float") {
      t.settings.floatRide = r.checked, a();
      return;
    }
    if (r.dataset.a === "move-date" && r.value) {
      const v = Ee(t, r.dataset.item, r.value, f);
      u.close(), A(v);
    }
  }), e.addEventListener("submit", (i) => {
    const r = i.target;
    if (!r.dataset.form) return;
    i.preventDefault();
    const f = new FormData(r), v = (y) => Number(f.get(y)), L = s(), x = (y) => f.get(y) === "" || f.get(y) === null ? void 0 : Number(f.get(y));
    if (r.dataset.form === "checkin") {
      const y = { date: L, bodyBattery: v("bb"), sleepScore: v("sleep"), hrvStatus: f.get("hrv"), hrvMs: x("hrvms"), restingHr: x("rhr"), feel: v("feel") };
      t.checkIns = [...t.checkIns.filter((E) => E.date !== L), y].slice(-120), a(), p();
      return;
    }
    if (r.dataset.form === "settings") {
      const y = t.settings, E = String(f.get("estart")), m = String(f.get("eend"));
      if (m < E) {
        K("The last day of the event has to be on or after the first day.");
        return;
      }
      y.availability = [0, 1, 2, 3, 4, 5, 6].map((w) => Math.max(0, v(`a${w}`))), y.ftp = Math.min(550, Math.max(80, v("ftp"))), y.event = { name: String(f.get("ename")).trim() || "Goal event", start: E, end: m, miles: v("emiles"), climbPerDayFt: v("eclimb") }, t = pe(t, L), u.close(), A([], "Plan rebuilt from today. Your moved and completed workouts were kept.");
      return;
    }
    if (r.dataset.form === "week") {
      const y = r.dataset.week;
      t.settings.weekOverrides[y] = [0, 1, 2, 3, 4, 5, 6].map((E) => Math.max(0, v(`a${E}`))), t = pe(t, Pe(L, y)), u.close(), A([], `Week of ${W(y)} re-planned around your time.`);
      return;
    }
    if (r.dataset.form === "log") {
      const y = Ye(t, { date: String(f.get("date")), minutes: v("min"), avgPower: x("pw"), rpe: v("rpe"), name: String(f.get("name") || "").trim() || void 0 }, L);
      u.close(), A(y, y.length > 1 ? void 0 : "Ride saved.");
      return;
    }
  }), e.addEventListener("dragstart", (i) => {
    const r = i.target.closest('.card[draggable="true"]');
    !r || !i.dataTransfer || (i.dataTransfer.setData("text/plain", r.dataset.item), i.dataTransfer.effectAllowed = "move", r.classList.add("dragging"), e.classList.add("is-dragging"));
  }), e.addEventListener("dragend", () => {
    e.classList.remove("is-dragging"), e.querySelectorAll(".dragging,.drop").forEach((i) => i.classList.remove("dragging", "drop"));
  }), e.addEventListener("dragover", (i) => {
    const r = i.target.closest(".day");
    !r || r.dataset.date < s() || (i.preventDefault(), e.querySelectorAll(".drop").forEach((f) => f !== r && f.classList.remove("drop")), r.classList.add("drop"));
  }), e.addEventListener("drop", (i) => {
    var v;
    const r = i.target.closest(".day"), f = (v = i.dataTransfer) == null ? void 0 : v.getData("text/plain");
    !r || !f || (i.preventDefault(), A(Ee(t, f, r.dataset.date, s())));
  });
  async function Ke() {
    const i = s();
    Rt(t, i);
    try {
      const r = await n.bridge.getPlatformRides(), f = Et(t, r, i);
      f.length && (a(), K(`Added ${f.filter((v) => /ride/i.test(v.reason)).length || "new"} Ride Breakaway ride(s) to your calendar.`));
    } catch {
    }
    a(), p();
  }
  return At(e), p(), { refresh: Ke, render: p, runtime: l.runtime, get state() {
    return t;
  } };
}
const Pe = (e, n) => e > n ? e : n;
function Ht(e, n) {
  return n.zone !== e.zone ? n.zone === "recovery" ? "Recovery spin" : `${Z[n.zone]} instead` : n.minutes < e.minutes ? `${e.minutes - n.minutes} min shorter` : n.minutes > e.minutes ? `${n.minutes - e.minutes} min longer` : n.level < e.level ? "Easier" : "Harder";
}
const We = "https://fonts.googleapis.com/css2?family=Barlow+Semi+Condensed:wght@500;600;700&family=Barlow:wght@400;500;600&display=swap";
function It(e, n = {}) {
  if (!document.querySelector(`link[href="${We}"]`)) {
    const h = document.createElement("link");
    h.rel = "stylesheet", h.href = We, document.head.append(h);
  }
  const s = document.createElement("div");
  s.id = "breakawayCoachScreen", s.hidden = !0, s.setAttribute("role", "region"), s.setAttribute("aria-label", "Breakaway Coach"), document.body.append(s);
  const t = () => {
    s.hidden = !0, document.body.classList.remove("coach-planning");
  }, o = Wt(s, { bridge: e, onClose: n.openOnMount ? void 0 : t, onRideStart: n.openOnMount ? void 0 : t }), a = () => {
    s.hidden = !1, document.body.classList.add("coach-planning"), o.refresh();
  };
  document.addEventListener("click", (h) => {
    h.target instanceof Element && h.target.closest("#openBreakawayCoach") && a();
  }), document.addEventListener("keydown", (h) => {
    h.key === "Escape" && !s.hidden && !s.querySelector("dialog[open]") && !n.openOnMount && t();
  }), n.openOnMount && a();
  const l = o.runtime;
  return {
    tick: l.tick,
    finish: l.finish,
    endCoaching: l.endCoaching,
    snapshot: l.snapshot,
    get mode() {
      return l.mode;
    },
    get active() {
      return l.active;
    },
    open: a,
    close: t
  };
}
export {
  It as mountCoach
};
