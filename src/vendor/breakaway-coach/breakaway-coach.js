const it = (e) => String(e).padStart(2, "0"), Te = (e) => `${e.getFullYear()}-${it(e.getMonth() + 1)}-${it(e.getDate())}`, me = (e) => {
  const [t, n, s] = e.split("-").map(Number);
  return new Date(t, n - 1, s, 12);
}, W = (e, t) => {
  const n = me(e);
  return n.setDate(n.getDate() + t), Te(n);
}, he = (e) => (me(e).getDay() + 6) % 7, _ = (e) => W(e, -he(e)), ie = (e, t) => Math.round((me(t).getTime() - me(e).getTime()) / 864e5), tn = () => Te(/* @__PURE__ */ new Date()), At = (e) => typeof e == "string" && /^\d{4}-\d{2}-\d{2}$/.test(e), nn = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], Dt = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], Y = (e) => {
  const t = me(e);
  return `${nn[t.getMonth()]} ${t.getDate()}`;
}, ke = (e) => Dt[he(e)], qe = Dt, an = {
  recovery: ["Mirror Pond", "Drake Park", "Shevlin", "Riverbend", "Farewell Bend"],
  endurance: ["Deschutes", "Tumalo", "Skyliners", "Elk Lake", "Sparks Lake", "Todd Lake", "Crane Prairie", "Wickiup"],
  tempo: ["Pilot Butte", "Awbrey", "Phil’s", "Shevlin Loop", "Lava Lands", "Cline Falls"],
  sweetspot: ["Bachelor", "Broken Top", "Tam McArthur", "Tumalo Mountain", "Ball Butte", "Paulina Peak"],
  threshold: ["Smith Rock", "Newberry", "McKenzie Pass", "Santiam", "Sisters", "Dee Wright"],
  vo2: ["Black Butte", "Three Fingered Jack", "Lava Butte", "Mt. Washington", "Belknap"],
  anaerobic: ["Misery Ridge", "Monkey Face", "Asterisk Pass"]
}, re = {
  recovery: "Recovery",
  endurance: "Endurance",
  tempo: "Tempo",
  sweetspot: "Sweet Spot",
  threshold: "Threshold",
  vo2: "VO2 Max",
  anaerobic: "Anaerobic"
}, sn = ["sweetspot", "threshold", "vo2", "anaerobic"], xe = (e) => sn.includes(e), je = (e, t, n) => Math.max(t, Math.min(n, e)), Ie = (e, t = 2) => Math.round(e * 10 ** t) / 10 ** t;
function It(e) {
  let t = 0, n = 0;
  for (const r of e) {
    const a = r.start, i = r.end ?? r.start, l = r.end === void 0 ? 1 : 8;
    let d = 0;
    for (let u = 0; u < l; u++) {
      const m = a + (i - a) * ((u + 0.5) / l);
      d += m ** 4;
    }
    n += d / l * r.sec, t += r.sec;
  }
  const s = t ? (n / t) ** 0.25 : 0;
  return { seconds: t, if: Ie(s), tss: Math.round(t / 3600 * s * s * 100) };
}
function rn(e, t, n) {
  const s = je(t, 1, 10);
  switch (e) {
    case "tempo":
      return { work: 10 + 2 * s, rest: 4, on: 0.8 + s * 5e-3, off: 0.6, maxWork: 100, label: "tempo" };
    case "sweetspot":
      return n === "climb" ? { work: 12 + 2 * s, rest: 6, on: 0.88 + s * 4e-3, off: 0.55, maxWork: 90, label: "sweet spot climbs at 70–75 rpm" } : { work: 8 + 2 * s, rest: 5, on: 0.88 + s * 4e-3, off: 0.55, maxWork: 90, label: "sweet spot" };
    case "threshold":
      return n === "overunder" ? { work: 3 * Math.max(2, Math.round((6 + s) / 3)), rest: 5, on: 0.95, off: 0.55, maxWork: 60, label: "over-unders (2 min 95% / 1 min 105%)" } : { work: 6 + s, rest: 5, on: 0.95 + s * 5e-3, off: 0.55, maxWork: 60, label: "threshold" };
    case "vo2":
      return { work: 2 + s * 0.2, rest: 2 + s * 0.2, on: 1.1 + s * 0.01, off: 0.5, maxWork: 24, label: "VO2 max" };
    case "anaerobic":
      return { work: 0.5 + s * 0.05, rest: 3, on: 1.35 + s * 0.015, off: 0.5, maxWork: 10, label: "anaerobic" };
    default:
      return { work: 0, rest: 0, on: 0, off: 0, maxWork: 0, label: e };
  }
}
function on(e, t, n, s = 0) {
  const r = an[e];
  return r[(Math.round(t / 15) + n + s) % r.length];
}
function U(e, t, n, s = {}) {
  t = je(Math.round(t / 5) * 5, 20, 360), n = Ie(je(n, 1, 10), 1);
  const r = s.variant ?? "standard", a = [], i = t >= 45 ? 10 : 5, l = t >= 45 ? 5 : 3;
  let d = t - i - l;
  a.push({ sec: i * 60, start: 0.45, end: 0.7 });
  let u = "";
  if (s.opener) {
    const f = d - 9;
    a.push({ sec: Math.max(0, f) * 60, start: 0.65 });
    for (let w = 0; w < 3; w++)
      a.push({ sec: 60, start: 1.15 }), a.push({ sec: 120, start: 0.55 });
    u = "Easy spin with 3 × 1 min openers to wake the legs up before race day.";
  } else if (e === "recovery")
    a.push({ sec: d * 60, start: 0.5 }), u = "Very easy spinning to help you absorb recent training. Keep it conversational.";
  else if (e === "endurance") {
    const f = 0.63 + n * 7e-3;
    if (n >= 4 && d >= 60) {
      const w = Math.floor(d / 30);
      for (let E = 0; E < w; E++)
        a.push({ sec: 1560, start: f }), a.push({ sec: 240, start: 0.82 });
      const b = d - w * 30;
      b > 0 && a.push({ sec: b * 60, start: f }), u = `Steady aerobic riding at ${Math.round(f * 100)}% with short tempo surges every 30 minutes to build durability.`;
    } else
      a.push({ sec: d * 60, start: f }), u = `Steady aerobic riding at ${Math.round(f * 100)}% FTP. Smooth pedaling, fuel early.`;
  } else {
    const f = rn(e, n, r);
    f.work = e === "vo2" ? Math.round(f.work * 2) / 2 : e === "anaerobic" ? Math.round(f.work * 4) / 4 : Math.round(f.work), f.rest = e === "vo2" ? f.work : f.rest, f.work > d && (f.work = Math.floor(d));
    const w = f.work + f.rest;
    let b = Math.max(1, Math.floor((d + f.rest) / w));
    b = Math.max(1, Math.min(b, Math.floor(f.maxWork / f.work)));
    for (let A = 0; A < b; A++) {
      if (r === "overunder" && e === "threshold") {
        const L = Math.max(1, Math.round(f.work / 3));
        for (let F = 0; F < L; F++)
          a.push({ sec: 120, start: 0.95 }), a.push({ sec: 60, start: 1.05 });
      } else
        a.push({ sec: Math.round(f.work * 60), start: Ie(f.on) });
      A < b - 1 && a.push({ sec: Math.round(f.rest * 60), start: f.off });
    }
    const E = a.slice(1).reduce((A, L) => A + L.sec, 0) / 60, v = d - E;
    v >= 1 && a.push({ sec: Math.round(v * 60), start: 0.65 });
    const R = f.work < 1 ? `${Math.round(f.work * 60)} sec` : `${Ie(f.work, 1)} min`;
    u = `${b} × ${R} ${f.label} at ${Math.round(f.on * 100)}% FTP` + (v >= 5 ? `, finishing with ${Math.round(v)} min endurance.` : ".");
  }
  a.push({ sec: l * 60, start: 0.65, end: 0.45 }), d = 0;
  const m = It(a), p = s.opener ? "Starting Line" : on(e, t, Math.floor(n), r === "standard" ? 0 : 3);
  return {
    id: `${e}-${t}-${n}-${r}${s.opener ? "-op" : ""}`,
    name: p,
    zone: e,
    level: n,
    minutes: Math.round(m.seconds / 60),
    steps: a,
    if: m.if,
    tss: m.tss,
    summary: u
  };
}
function cn(e, t) {
  const n = [], s = (r) => {
    !n.some((a) => a.id === r.id) && r.id !== e.id && n.push(r);
  };
  return s(U(e.zone, e.minutes, e.level - 1)), s(U(e.zone, e.minutes, e.level + 1)), e.minutes > 45 && s(U(e.zone, e.minutes - 30, e.level)), e.minutes + 30 <= Math.max(t, e.minutes) && s(U(e.zone, e.minutes + 30, e.level)), xe(e.zone) && s(U("endurance", e.minutes, 3)), s(U("recovery", Math.min(60, e.minutes), 1)), n;
}
const ln = (e, t, n) => {
  let s = 0;
  for (const r of e.steps) {
    if (n < s + r.sec) {
      const a = r.end === void 0 ? r.start : r.start + (r.end - r.start) * ((n - s) / r.sec);
      return Math.round(a * t);
    }
    s += r.sec;
  }
  return 0;
}, dn = {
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
}, un = {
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
}, pn = {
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
}, fn = {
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
function mn(e, t, n) {
  return e === "event" || e === "taper" || n <= 2 ? 0 : t ? e === "base" ? 1 : 0 : e === "base" ? 2 : 1;
}
function ct(e, t) {
  return e === "base" ? t % 2 === 0 ? dn : un : e === "build" ? pn : fn;
}
function Ve(e, t) {
  const s = (e.movingSeconds && e.movingSeconds > 0 ? e.movingSeconds : e.duration) / 3600, r = e.source && e.source !== "CSV", a = e.weightedPower ?? (r && e.avgPower ? e.avgPower * 1.05 : null);
  if (a && a > 30) {
    const i = Math.min(1.2, a / t);
    return { tss: Math.round(s * i * i * 100), estimated: !1 };
  }
  return { tss: Math.round(s * 50), estimated: !0 };
}
function hn(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const s of e) {
    const r = Te(new Date(s.start));
    n.set(r, (n.get(r) ?? 0) + Ve(s, t).tss);
  }
  return n;
}
function gn(e, t, n = 365) {
  let s = 0, r = 0;
  const a = 1 - Math.exp(-1 / 42), i = 1 - Math.exp(-1 / 7);
  for (let l = n; l >= 0; l--) {
    const d = e.get(W(t, -l)) ?? 0;
    s += (d - s) * a, r += (d - r) * i;
  }
  return { ctl: Math.round(s), atl: Math.round(r) };
}
function Oe(e, t, n) {
  const s = (/* @__PURE__ */ new Date(W(n, 1) + "T00:00:00")).getTime(), r = e.filter((v) => v.start < s);
  if (!r.length) return null;
  const a = hn(r, t), { ctl: i, atl: l } = gn(a, n), d = (v) => s - v * 864e5, u = r.filter((v) => v.start >= d(56)), m = r.filter((v) => v.start >= d(42)), p = Math.round(m.reduce((v, R) => v + R.duration, 0) / 3600 / 6 * 10) / 10, f = Math.round(m.reduce((v, R) => v + Ve(R, t).tss, 0) / 6), w = Math.round(Math.max(0, ...u.map((v) => (v.movingSeconds ?? v.duration) / 60))), b = Math.max(0, ...r.filter((v) => v.start >= d(120)).map((v) => v.best20minWatts ?? 0)), E = u.filter((v) => !Ve(v, t).estimated).length;
  return {
    asOf: n,
    rides: r.length,
    recentRides: u.length,
    weeklyHours: p,
    weeklyTss: f,
    ctl: i,
    atl: l,
    longestMin: w,
    ftpEstimate: b > 100 ? Math.round(b * 0.95) : null,
    powerShare: u.length ? Math.round(E / u.length * 100) / 100 : 0
  };
}
const vn = (e) => e ? Math.max(-1.5, Math.min(2, (e.ctl - 45) / 15)) : 0;
function yn(e, t) {
  if (!e || t > 5) return null;
  const n = Math.max(e.weeklyTss, e.ctl * 7, 150);
  return Math.round(n * 1.08 ** (t + 1));
}
function bn(e, t) {
  return !e || t > 5 ? null : Math.round(Math.max(90, e.longestMin) * 1.12 ** (t + 1) / 5) * 5;
}
function wn(e, t, n) {
  const s = _(e), r = _(t), a = Math.max(0, Math.round(ie(s, r) / 7)), i = a >= 1 ? 1 : 0;
  let l = a - i;
  const d = Math.min(5, Math.max(0, Math.ceil(l * 0.25)));
  l -= d;
  const u = Math.min(8, Math.max(0, Math.ceil(l * 0.45)));
  l -= u;
  const p = [["base", l], ["build", u], ["specialty", d], ["taper", i]], f = [];
  let w = s;
  for (const [b, E] of p)
    for (let v = 1; v <= E; v++) {
      const R = b !== "taper" && v % 4 === 0;
      f.push({ start: w, phase: b, phaseWeek: v, phaseWeeks: E, recovery: R, label: $n(b, v, E, R) }), w = W(w, 7);
    }
  for (let b = r; b <= _(n); b = W(b, 7))
    f.push({ start: b, phase: "event", phaseWeek: 1, phaseWeeks: 1, recovery: !1, label: "Race week" });
  return f;
}
const Bt = { base: "Base", build: "Build", specialty: "Specialty", taper: "Taper", event: "Race" }, kn = (e) => Bt[e];
function $n(e, t, n, s) {
  return e === "taper" ? "Taper week" : `${Bt[e]} ${t} of ${n}${s ? ", recovery" : ""}`;
}
const oe = (e, t) => e.weekOverrides[t] ?? e.availability;
function Sn(e) {
  if (e.phase === "taper" || e.phase === "event") return 3;
  const t = e.phaseWeek - 1 - Math.floor((e.phaseWeek - 1) / 4), s = (e.phase === "base" ? 1.5 : e.phase === "build" ? 3 : 4.5) + t * (e.phase === "base" ? 0.6 : 0.8);
  return Math.min(9.5, e.recovery ? s - 1.5 : s);
}
function Mn(e) {
  const t = e.phase === "base" && e.phaseWeek > e.phaseWeeks / 2;
  switch (e.phase) {
    case "base":
      return [{ zone: "sweetspot", cap: 90 }, t ? { zone: "threshold", cap: 90 } : { zone: "sweetspot", opts: { variant: "climb" }, cap: 90 }, { zone: "tempo", cap: 90 }];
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
const Ft = (e) => e.includes("overunder") ? { variant: "overunder" } : e.includes("climb") ? { variant: "climb" } : void 0;
let Tn = 0;
const Je = (e, t) => `${t}-${e}-${(++Tn).toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
function pe(e, t, n, s, r, a) {
  return { id: Je(e, "ride"), date: e, plannedDate: e, kind: "ride", role: t, plannedRole: t, workout: U(n, s, r, a), status: "planned", locked: !1 };
}
function xn(e, t, n) {
  const s = oe(t, e.start), r = [0, 1, 2, 3, 4, 5, 6].map(($) => W(e.start, $));
  if (e.phase === "event") return En(e, t, r, s);
  const a = [0, 1, 2, 3, 4, 5, 6].filter(($) => s[$] >= 30);
  if (!a.length) return [];
  const i = e.recovery ? 0.65 : e.phase === "taper" ? 0.6 : 1, l = Math.max(1, Math.min(9.5, Sn(e) + (e.phase === "taper" ? 0 : vn(t.baseline)))), d = a.reduce(($, I) => $ + s[I], 0), u = a.filter(($) => $ >= 5), m = u.length ? u : a, p = a.length >= 3 && Math.max(...m.map(($) => s[$])) >= 90 ? m.reduce(($, I) => s[I] > s[$] ? I : $) : -1;
  let f = e.recovery ? 0 : e.phase === "taper" ? 1 : 2;
  !e.recovery && (e.phase === "build" || e.phase === "specialty") && a.length >= 5 && d >= 420 && (f = 3), f = Math.min(f, a.filter(($) => $ !== p).length);
  const w = [], b = a.filter(($) => $ !== p && s[$] >= 45).sort(($, I) => E(I) - E($));
  function E($) {
    return s[$] - (p >= 0 && $ === p + 1 ? 60 : 0) - ($ === 0 ? 10 : 0);
  }
  for (const $ of b) {
    if (w.length >= f) break;
    w.some((I) => Math.abs(I - $) === 1) || w.push($);
  }
  w.sort(($, I) => $ - I);
  const v = Mn(e), R = [], A = /* @__PURE__ */ new Map();
  if (w.forEach(($, I) => {
    const z = v[I % v.length], j = pe(r[$], "key", z.zone, Math.min(s[$], z.cap) * i, l, z.opts);
    A.set($, j);
  }), p >= 0) {
    const $ = "endurance", I = e.phase === "base" ? 3 : e.phase === "build" ? 5 : 6;
    A.set(p, pe(r[p], "long", $, Math.min(s[p], 300) * i, e.recovery ? 2 : I));
  }
  for (const $ of a) {
    if (A.has($)) continue;
    const I = w.includes($ - 1), z = (e.recovery || I) && I ? "recovery" : "endurance";
    A.set($, pe(r[$], z === "recovery" ? "recovery" : "easy", z, Math.min(s[$], 75) * i, 2));
  }
  const L = mn(e.phase, e.recovery, n), F = [], N = ct(e.phase, e.phaseWeek % 2), H = ($) => {
    const I = A.get($), z = s[$] - N.minutes;
    return w.includes($) || $ === p ? z >= 60 : z >= 0 || I !== void 0 && z >= -15;
  }, ce = [...w, ...a.filter(($) => !w.includes($) && $ !== p), p];
  for (const $ of ce) {
    if (F.length >= L) break;
    $ < 0 || !H($) || w.includes($ + 1) || F.some((I) => Math.abs(I - $) <= 1) || F.push($);
  }
  return F.forEach(($, I) => {
    const z = ct(e.phase, I + e.phaseWeek % 2);
    R.push({ id: Je(r[$], "str"), date: r[$], plannedDate: r[$], kind: "strength", role: "easy", strength: z, status: "planned", locked: !1 });
    const j = A.get($);
    if (j != null && j.workout) {
      const we = s[$] - z.minutes;
      we < 30 ? A.delete($) : we < j.workout.minutes && (j.workout = U(j.workout.zone, we, j.workout.level, Ft(j.workout.id)));
    }
  }), [...A.values(), ...R].sort(($, I) => $.date.localeCompare(I.date));
}
function En(e, t, n, s) {
  const r = [], { start: a, end: i, name: l } = t.event;
  return n.forEach((d, u) => {
    if (d >= a && d <= i) {
      const f = ie(a, d) + 1;
      r.push({ id: Je(d, "evt"), date: d, plannedDate: d, kind: "event", role: "key", eventLabel: `${l}, day ${f}`, status: "planned", locked: !0 });
      return;
    }
    if (d > i) return;
    const m = ie(d, a), p = Math.max(30, Math.min(s[u] || 45, 60));
    m === 1 ? r.push(pe(d, "opener", "endurance", 40, 2, { opener: !0 })) : m === 3 ? r.push(pe(d, "key", "vo2", Math.min(p, 50), 2)) : m >= 4 && s[u] >= 30 && r.push(pe(d, "easy", "endurance", Math.min(p, 45), 2));
  }), r;
}
function Cn(e, t, n) {
  if (n < 0) return;
  const s = e.filter((d) => d.kind === "ride" && d.workout && d.role !== "opener"), r = bn(t.baseline, n), a = (d, u) => {
    const m = d.workout;
    u < m.minutes && (d.workout = U(m.zone, u, m.level, Ft(m.id)));
  };
  if (r)
    for (const d of s) d.role === "long" && a(d, r);
  const i = yn(t.baseline, n);
  if (!i) return;
  const l = () => s.reduce((d, u) => d + u.workout.tss, 0);
  for (const d of [["easy", "recovery", "long"], ["key"]]) {
    const u = l() - i;
    if (u <= 0) return;
    const m = s.filter((w) => d.includes(w.role)), p = m.reduce((w, b) => w + b.workout.tss, 0);
    if (!p) continue;
    const f = Math.max(0.45, 1 - u / p);
    for (const w of m) a(w, Math.max(w.role === "key" ? 45 : 30, Math.round(w.workout.minutes * f / 5) * 5));
  }
}
function Wt(e, t) {
  const n = wn(e.planStart, e.event.start, e.event.end), s = _(t), r = _(e.event.start), a = [];
  for (const i of n) {
    if (i.start < s) continue;
    const l = Math.round(ie(i.start, r) / 7), d = xn(i, e, l).filter((u) => u.date >= t || u.kind === "event");
    e.baseline && i.phase !== "event" && Cn(d, e, Math.round(ie(_(e.baseline.asOf), i.start) / 7)), a.push(...d);
  }
  return { weeks: n, items: a };
}
function Ln(e, t) {
  const { weeks: n, items: s } = Wt(e, e.planStart > t ? e.planStart : t);
  return { version: 5, settings: e, weeks: n, items: s, checkIns: [], changes: [] };
}
function Se(e, t) {
  const n = e.items.filter((i) => i.date < t || i.locked || i.status === "done" || i.kind === "outside"), { weeks: s, items: r } = Wt(e.settings, t), a = r.filter((i) => i.kind === "event" ? !n.some((l) => l.kind === "event" && l.date === i.date) : !n.some((l) => l.date === i.date && l.locked && (l.kind === i.kind || l.kind === "outside" && i.kind === "ride")));
  return { ...e, weeks: s, items: [...n, ...a].sort((i, l) => i.date.localeCompare(l.date)) };
}
const Pn = { name: "Oregon Trail Gravel Grinder", start: "2027-07-07", end: "2027-07-11", miles: 300, climbPerDayFt: 4e3 }, lt = { name: "Stage race", start: "2027-06-11" }, dt = (e) => ({
  ftp: 280,
  // Mon off, Tue 75, Wed 60, Thu 75, Fri off, Sat 150, Sun 120 → 8 h max
  availability: [0, 75, 60, 75, 0, 150, 120],
  weekOverrides: {},
  // A neutral starting goal; first-time setup asks for the real one.
  event: { name: "My goal event", start: W(e, 112), end: W(e, 112), miles: 0, climbPerDayFt: 0 },
  planStart: e
}), te = { classic: "Classic", cyclequest: "Cycle Quest", pedalkin: "Spindlkin" };
function Ue(e) {
  const t = e.workout;
  if (!t) return { mode: "classic", why: "Structured ride." };
  const n = t.summary.replace(/\.$/, "").replace(/, finishing with .*$/, "");
  if (e.role === "opener") return { mode: "cyclequest", why: "Race-week openers: an easy spin with three 1-minute efforts to wake up your legs." };
  switch (t.zone) {
    case "vo2":
      return { mode: "cyclequest", why: `VO2 intervals suit Cycle Quest’s battles. Aim for ${n}.` };
    case "anaerobic":
      return { mode: "cyclequest", why: `Short, very hard efforts suit Cycle Quest’s battles. Aim for ${n}.` };
    case "threshold":
      return { mode: "cyclequest", why: `Threshold intervals in Cycle Quest. Aim for ${n}.` };
    case "sweetspot":
    case "tempo":
      return { mode: "cyclequest", why: `Interval day in Cycle Quest. Aim for ${n}.` };
    case "recovery":
      return { mode: "pedalkin", why: "Easy spin. Keep it light and let Spindlkin keep you company." };
  }
  return t.minutes >= 90 ? { mode: "pedalkin", why: `${Math.floor(t.minutes / 60)}h${t.minutes % 60 ? ` ${t.minutes % 60}m` : ""} of steady endurance. Spindlkin keeps you company for the long ones.` } : { mode: "pedalkin", why: "Steady endurance riding. A relaxed Spindlkin session." };
}
const Ae = (e, t) => e.mode ?? Ue(e).mode, G = (e) => {
  if (e.kind === "strength") return e.strength.name;
  if (e.kind === "event") return e.eventLabel ?? "Event";
  if (e.kind === "outside") return `${e.actual.name} (${e.actual.minutes} min)`;
  const t = e.workout;
  return `${t.name} (${re[t.zone]}, ${t.minutes} min)`;
};
function ge(e) {
  if (e.status === "skipped" || e.status === "missed") return !1;
  if (e.kind === "event") return !0;
  if (e.kind === "outside") {
    const t = e.actual;
    return Math.sqrt(t.tss / (t.minutes / 60) / 100) >= 0.85 || t.tss >= 150;
  }
  return e.kind === "ride" && !!e.workout && xe(e.workout.zone);
}
const ve = (e, t) => e.items.filter((n) => n.date === t && (n.kind === "ride" || n.kind === "outside" || n.kind === "event") && n.status !== "skipped"), ae = (e, t) => ve(e, t).some(ge), ut = (e, t) => !e.locked && e.status === "planned" && e.date >= t && e.kind === "ride";
function se(e, t, n, s) {
  const r = { itemId: t.id, date: t.date, before: n, after: G(t), reason: s, at: Date.now() };
  return e.changes.unshift(r), e.changes.splice(60), r;
}
function pt(e, t, n) {
  const s = G(t);
  return t.workout = U("endurance", t.workout.minutes, 3), t.role = "easy", se(e, t, s, n);
}
function ft(e, t, n, s) {
  const r = e.items.find((m) => m.id === t);
  if (!r || r.date === n || r.status !== "planned" || r.kind === "event" || r.kind === "outside") return [];
  if (n < s) return [];
  const a = r.date, i = [], l = `${G(r)} on ${Y(a)}`, d = e.items.find((m) => m.date === n && m.kind === r.kind && m.status === "planned" && m.id !== t);
  if (d) {
    const m = `${G(d)} on ${Y(n)}`;
    d.date = a, i.push(se(e, d, m, `Swapped to ${Y(a)} to make room for your move.`));
  }
  r.date = n, r.locked = !0, i.push(se(e, r, l, `You moved this to ${Y(n)}.`));
  const u = /* @__PURE__ */ new Set([_(a), _(n)]);
  return i.push(...Ee(e, [...u], s)), i;
}
function mt(e, t, n, s, r = "You swapped this workout.") {
  const a = e.items.find((l) => l.id === t);
  if (!a || a.kind !== "ride" || a.status !== "planned") return [];
  const i = G(a);
  return a.workout = n, a.role = xe(n.zone) ? "key" : "easy", a.locked = !0, [se(e, a, i, r), ...Ee(e, [_(a.date)], s)];
}
function Rn(e, t, n, s) {
  const r = e.items.find((a) => a.id === t);
  return r ? (r.status = n, n === "skipped" ? Ee(e, [_(r.date)], s) : []) : [];
}
function Ee(e, t, n) {
  const s = [];
  for (const r of t.sort()) {
    const a = [0, 1, 2, 3, 4, 5, 6].map((m) => W(r, m)), i = e.items.filter((m) => m.date >= r && m.date <= a[6]), l = e.items.filter((m) => m.plannedDate >= r && m.plannedDate <= a[6] && m.kind === "ride" && m.plannedRole === "key").length, d = i.filter((m) => m.kind !== "strength" && ge(m)), u = Math.max(l, d.filter((m) => m.locked || m.kind === "event" || m.kind === "outside" || m.status === "done").length);
    if (d.length > u) {
      const m = d.filter((p) => ut(p, n)).sort((p, f) => f.date.localeCompare(p.date)).slice(0, d.length - u);
      for (const p of m) s.push(pt(e, p, `This week already had ${u} hard session${u === 1 ? "" : "s"}, so this one became endurance.`));
    }
    for (let m = -1; m < 7; m++) {
      const p = W(r, m), f = W(p, 1);
      if (f < n || !ae(e, p) || !ae(e, f)) continue;
      const w = [...ve(e, f), ...ve(e, p)].find((E) => ge(E) && ut(E, n));
      if (!w) continue;
      const b = An(e, w, a, n);
      s.push(b ?? pt(e, w, "Changed to endurance so you don’t have two hard days in a row."));
    }
    for (const m of i.filter((p) => p.kind === "strength" && p.status === "planned" && p.date >= n))
      if (ae(e, W(m.date, 1))) {
        const p = "Heads-up: lifting the day before a hard ride can blunt it. Consider moving one of them.";
        e.changes.some((f) => f.itemId === m.id && f.reason === p && f.date === m.date) || s.push(se(e, m, G(m), p));
      }
  }
  return s;
}
function An(e, t, n, s) {
  const r = oe(e.settings, n[0]), a = t.workout.minutes, i = t.date;
  for (const l of n) {
    if (l < s || l === i || r[he(l)] < Math.min(a, 60)) continue;
    const d = ve(e, l);
    if (d.some((f) => ge(f) || f.locked || f.status !== "planned" || f.kind !== "ride" || f.role === "long")) continue;
    const u = oe(e.settings, _(i))[he(i)];
    if (d.some((f) => {
      var w;
      return (((w = f.workout) == null ? void 0 : w.minutes) ?? 0) > u + 5;
    })) continue;
    t.date = l;
    const m = !ae(e, W(l, -1)) && !ae(e, W(l, 1));
    if (t.date = i, !m) continue;
    const p = `${G(t)} on ${Y(i)}`;
    for (const f of d)
      f.date = i;
    return t.date = l, se(e, t, p, `Moved to ${Y(l)} so there’s an easy day between hard sessions${d.length ? " (swapped with the easy ride)" : ""}.`);
  }
  return null;
}
function Dn(e, t, n) {
  var i, l;
  const s = e.items.find((d) => d.id === t);
  if (!s || s.status !== "missed" || s.kind === "event" || s.kind === "outside") return [];
  const r = s.kind === "ride" && ge({ ...s, status: "planned" }), a = ((i = s.workout) == null ? void 0 : i.minutes) ?? ((l = s.strength) == null ? void 0 : l.minutes) ?? 45;
  for (let d = 0; d < 7; d++) {
    const u = W(n, d);
    if (oe(e.settings, _(u))[he(u)] < Math.min(a, 45)) continue;
    if (s.kind === "strength") {
      if (e.items.some((f) => f.date === u && f.kind === "strength" && f.status === "planned") || ae(e, W(u, 1))) continue;
    } else if (ae(e, u) || ve(e, u).some((f) => f.locked || f.status !== "planned") || r && (ae(e, W(u, -1)) || ae(e, W(u, 1)))) continue;
    const m = `${G(s)} on ${Y(s.date)} (missed)`, p = [];
    if (s.kind === "ride") for (const f of ve(e, u)) {
      const w = G(f);
      f.status = "skipped", p.push(se(e, f, w, `Replaced by your rescheduled ${s.workout.name}.`));
    }
    return s.date = u, s.status = "planned", s.locked = !0, p.push(se(e, s, m, `Rescheduled to ${Y(u)}.`)), [...p, ...Ee(e, [_(u)], n)];
  }
  return [];
}
function In(e, t) {
  const n = e.filter((s) => s.date < t && s.restingHr).slice(-14).map((s) => s.restingHr);
  return n.length >= 3 ? n.reduce((s, r) => s + r, 0) / n.length : void 0;
}
function ht(e, t = []) {
  let n = 0;
  const s = [], r = (l, d) => {
    n += l, s.push(d);
  };
  e.bodyBattery < 25 ? r(3, `Body Battery is very low (${e.bodyBattery})`) : e.bodyBattery < 45 && r(1, `Body Battery is low (${e.bodyBattery})`), e.sleepScore < 50 ? r(2, `Sleep score is poor (${e.sleepScore})`) : e.sleepScore < 65 && r(1, `Sleep score is fair (${e.sleepScore})`), e.hrvStatus === "poor" ? r(3, "HRV status is Poor") : e.hrvStatus === "low" ? r(2, "HRV status is Low") : e.hrvStatus === "unbalanced" && r(1, "HRV status is Unbalanced");
  const a = In(t, e.date);
  a && e.restingHr && e.restingHr - a >= 7 ? r(2, `Resting HR is ${Math.round(e.restingHr - a)} bpm above your usual`) : a && e.restingHr && e.restingHr - a >= 4 && r(1, `Resting HR is a little high (+${Math.round(e.restingHr - a)})`), e.feel <= 1 ? r(3, "You feel awful") : e.feel === 2 && r(1, "You feel below par");
  const i = n >= 4 ? "red" : n >= 2 ? "yellow" : "green";
  return s.length || s.push("Everything looks normal"), { level: i, reasons: s, score: n };
}
function gt(e, t) {
  if (!(e != null && e.workout) || e.status !== "planned" || t.level === "green" || e.locked) return null;
  const n = e.workout;
  return t.level === "red" ? n.zone === "recovery" ? null : { workout: U("recovery", Math.min(45, n.minutes), 1), why: "Several recovery signals are off. Swap to an easy spin today; Coach will keep the week balanced." } : xe(n.zone) ? { workout: U(n.zone, n.minutes, Math.max(1, n.level - 1.5)), why: "Some signals are a bit low. Same workout type, easier version." } : n.minutes > 60 ? { workout: U(n.zone, Math.max(45, n.minutes - 30), n.level), why: "Some signals are a bit low. Shorter ride today." } : null;
}
const Bn = { 1: 0.5, 2: 0.6, 3: 0.68, 4: 0.75, 5: 0.82, 6: 0.88, 7: 0.93, 8: 0.98, 9: 1.03, 10: 1.08 };
function Fn(e, t, n, s, r) {
  const a = r ? Math.min(1.2, r / t) : n ? Math.min(1.2, n * 1.06 / t) : Bn[Math.round(s ?? 4)] ?? 0.75;
  return Math.round(e / 60 * a * a * 100);
}
function Qe(e, t, n) {
  const s = Fn(t.minutes, e.settings.ftp, t.avgPower, t.rpe, t.normalizedPower), r = {
    id: `out-${t.startedAt ?? Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    date: t.date,
    plannedDate: t.date,
    kind: "outside",
    role: "easy",
    status: "done",
    locked: !0,
    actual: { minutes: Math.round(t.minutes), tss: s, avgPower: t.avgPower, source: t.source ?? "manual", name: t.name || "Outside ride", startedAt: t.startedAt }
  };
  e.items.push(r);
  const a = [], i = e.items.find((u) => u.date === t.date && u.kind === "ride" && u.status === "planned");
  if (i != null && i.workout) {
    const u = G(i), m = s >= i.workout.tss * 0.7;
    i.status = m ? "done" : "skipped", a.push({
      itemId: i.id,
      date: t.date,
      before: u,
      after: m ? "Completed by your ride" : "Replaced by your ride",
      reason: m ? `Your ride (${s} TSS) covered the planned ${i.workout.tss} TSS.` : `Your ride counts instead (${s} TSS vs ${i.workout.tss} planned).`,
      at: Date.now()
    });
  }
  const l = W(t.date, 1);
  if ((ge(r) || (i != null && i.workout ? s >= i.workout.tss * 1.4 && s >= 100 : s >= 120)) && l >= n) {
    const u = e.items.find((m) => m.date === l && m.kind === "ride" && m.status === "planned" && !m.locked && m.workout && xe(m.workout.zone));
    if (u) {
      const m = G(u);
      u.workout = U("endurance", Math.min(u.workout.minutes, 75), 2), u.role = "easy", a.push({ itemId: u.id, date: l, before: m, after: G(u), reason: `Your ride on the ${t.date.slice(8)} was a big day (${s} TSS), so tomorrow is easier.`, at: Date.now() });
    }
  }
  return e.changes.unshift(...a), a.push(...Ee(e, [_(t.date), _(l)], n)), a;
}
function Wn(e, t, n) {
  const s = [], r = W(n, -21);
  for (const a of t) {
    if (!a || a.elapsed < 600) continue;
    const i = Te(new Date(a.start));
    i < r || i > n || e.items.some((d) => {
      var u;
      return ((u = d.actual) == null ? void 0 : u.startedAt) && Math.abs(d.actual.startedAt - a.start) < 15 * 6e4;
    }) || s.push(...Qe(e, { date: i, minutes: a.elapsed / 60, avgPower: a.avgPower ?? void 0, name: a.name || "Ride Breakaway ride", source: a.mode ?? "classic", startedAt: a.start }, n));
  }
  return s;
}
function Nn(e, t, n) {
  const s = [], r = W(n, -21);
  for (const a of t) {
    if (!a || a.moving < 600 || !Number.isFinite(a.start)) continue;
    const i = Te(new Date(a.start));
    i < r || i > n || e.items.some((l) => {
      var d;
      return ((d = l.actual) == null ? void 0 : d.startedAt) && Math.abs(l.actual.startedAt - a.start) < 15 * 6e4;
    }) || s.push(...Qe(e, {
      date: i,
      minutes: a.moving / 60,
      avgPower: a.avgWatts ?? void 0,
      normalizedPower: a.weightedWatts ?? void 0,
      rpe: a.avgWatts || a.weightedWatts ? void 0 : 3,
      name: a.name || "Strava ride",
      source: "strava",
      startedAt: a.start
    }, n));
  }
  return s;
}
function zn(e, t) {
  const n = [];
  for (const s of e.items)
    s.status === "planned" && s.date < t && (s.kind === "ride" || s.kind === "strength") && (s.status = "missed", n.push(s));
  return n;
}
const Nt = "breakaway.coach5.state", Hn = "breakaway.coach.profile.v1", zt = (e) => {
  try {
    return JSON.parse(localStorage.getItem(e) || "null");
  } catch {
    return null;
  }
};
function qn(e) {
  var s;
  const t = zt(Nt);
  if (!(t && t.version === 5 && Array.isArray(t.items) && t.settings && At(t.settings.planStart))) return null;
  t.checkIns ?? (t.checkIns = []), t.changes ?? (t.changes = []), (s = t.settings).weekOverrides ?? (s.weekOverrides = {});
  const n = t.settings.event;
  return (n == null ? void 0 : n.name) === lt.name && n.start === lt.start ? (t.settings.event = { ...Pn }, Se(t, e)) : t;
}
function On() {
  const e = zt(Hn);
  return e && typeof e.ftp == "number" && e.ftp >= 80 && e.ftp <= 550 ? Math.round(e.ftp) : void 0;
}
function vt(e, t) {
  return Ln({ ...e, planStart: t }, t);
}
function _n(e) {
  try {
    return localStorage.setItem(Nt, JSON.stringify(e)), !0;
  } catch {
    return !1;
  }
}
const ye = (e) => typeof e == "number" && Number.isFinite(e), Ce = (e) => {
  if (e == null || e === "") return null;
  const t = Number(e);
  return ye(t) ? t : null;
}, O = (e, t = 1e8) => {
  const n = Ce(e);
  return n !== null && n >= 0 && n <= t ? n : null;
}, J = (e, t = 1e8) => {
  const n = Ce(e);
  return n !== null && n > 0 && n <= t ? n : null;
}, Be = (e) => {
  if (e instanceof Date) return Number.isFinite(e.getTime()) ? e.getTime() : null;
  if (typeof e == "number") return Number.isFinite(e) && e > 1e11 ? e : null;
  if (typeof e != "string" || !e.trim()) return null;
  const t = Date.parse(e);
  return Number.isFinite(t) ? t : null;
};
function yt(...e) {
  for (const t of e) {
    const n = Ce(t);
    if (n !== null) return n;
  }
  return null;
}
function et(e) {
  const t = String(e ?? "").trim().toLowerCase().replace(/[\s_-]/g, "");
  return ["ride", "cycling", "biking", "2", "virtualride", "virtualcycling", "ebikeride", "mountainbikeride", "gravelride", "handcycle", "velomobile", "e-mountainbikeride", "emtbride"].includes(t);
}
function Yn(e) {
  return typeof e == "string" && e.trim() ? e.trim().slice(0, 120) : "Cycling activity";
}
function jn(e) {
  const t = O(e.weightedPower, 2500), n = J(e.duration, 7 * 86400), s = Be(e.start);
  if (s === null || s < 9466848e5 || s > Date.now() + 864e5 || n === null || n < 60) throw Error("Invalid ride date or duration.");
  if (!["FIT", "TCX", "GPX", "CSV", "API"].includes(e.source)) throw Error("Unknown recording format.");
  const r = O(e.avgPower, 2500), a = O(e.avgHeartRate, 240), i = O(e.avgCadence, 250), l = O(e.best20minWatts, 2e3), d = O(e.distanceMeters, 1e7), u = O(e.elevationMeters, 1e5), m = J(e.movingSeconds, 7 * 86400);
  return {
    key: e.stravaId ? "strava:" + e.stravaId : "ride:" + Math.round(s / 1e3) + ":" + Math.round(n),
    stravaId: e.stravaId ? String(e.stravaId).slice(0, 30) : null,
    name: Yn(e.name),
    start: s,
    duration: Math.round(n),
    movingSeconds: m === null ? null : Math.round(Math.min(n, m)),
    distanceMeters: d,
    elevationMeters: u,
    avgPower: r,
    avgHeartRate: a,
    avgCadence: i,
    best20minWatts: l,
    source: e.source,
    indoor: !!e.indoor,
    weightedPower: t && t > 0 ? t : null
  };
}
function Fe(e, t) {
  return jn({
    name: t.name || "Cycling activity",
    start: t.start || 0,
    duration: t.duration || 0,
    movingSeconds: t.movingSeconds ?? null,
    distanceMeters: t.distanceMeters ?? null,
    elevationMeters: t.elevationMeters ?? null,
    avgPower: t.avgPower ?? null,
    avgHeartRate: t.avgHeartRate ?? null,
    avgCadence: t.avgCadence ?? null,
    best20minWatts: t.best20minWatts ?? null,
    source: e,
    indoor: !!t.indoor,
    stravaId: t.stravaId ?? null,
    weightedPower: t.weightedPower ?? null
  });
}
function ue(e, ...t) {
  for (const n of t) {
    const s = Be(e[n]);
    if (s !== null) return s;
  }
  return null;
}
function Ht(e) {
  let t = [], n = 0, s = 0, r = 0, a = 0;
  for (let i = 1; i < e.length; i++) {
    const l = e[i - 1], d = e[i], u = (d.t - l.t) / 1e3;
    if (!(!ye(u) || u <= 0)) {
      if (u > 10) {
        t = [], n = 0, s = 0, r = 0;
        continue;
      }
      if (!(!ye(l.power) || l.power < 0 || l.power > 2e3)) {
        for (t.push({ duration: u, power: l.power }), s += u, r += u * l.power; s > 1200 && n < t.length; ) {
          const m = t[n], p = s - 1200;
          m.duration <= p + 1e-8 ? (s -= m.duration, r -= m.duration * m.power, n++) : (m.duration -= p, s -= p, r -= p * m.power);
        }
        n > 200 && (t = t.slice(n), n = 0), s >= 1199.9 && (a = Math.max(a, r / s));
      }
    }
  }
  return a > 0 ? Math.round(a) : null;
}
function Vn(e, t = "Activity.fit", n, s = null) {
  var N;
  const r = e.sessions || e.sessionMesgs || (e.session ? [e.session] : []), a = Array.isArray(r) ? r[0] : null;
  if (!a) throw Error("FIT activity has no session.");
  const i = a.sport ?? e.sport ?? ((N = e.file_id) == null ? void 0 : N.sport);
  if (!et(i)) throw Error("Not a cycling activity.");
  const l = e.records || e.recordMesgs || [], d = Array.isArray(l) ? l : [];
  if (d.length > 16e4) throw Error("FIT activity has too many samples.");
  const u = ue(a, "start_time", "startTime") ?? ue(e, "start_time", "startTime") ?? (d.length ? ue(d[0], "timestamp") : null), m = ue(a, "timestamp") ?? (d.length ? ue(d[d.length - 1], "timestamp") : null), p = yt(a.total_elapsed_time, a.totalElapsedTime, a.total_timer_time, a.totalTimerTime), f = p && p > 0 ? p : u !== null && m !== null ? (m - u) / 1e3 : 0, w = d.map((H) => ({ t: ue(H, "timestamp") ?? NaN, power: yt(H.power, H.watts) ?? NaN })).filter((H) => ye(H.t));
  let b = 0, E = 0, v = 0, R = 0, A = 0, L = 0;
  for (const H of d) {
    const ce = O(H.power ?? H.watts, 2500);
    ce !== null && (b += ce, E++);
    const $ = J(H.heart_rate ?? H.heartRate, 240);
    $ !== null && (v += $, R++);
    const I = J(H.cadence, 250);
    I !== null && (A += I, L++);
  }
  const F = String(a.sub_sport ?? a.subSport ?? "").toLowerCase();
  return Fe("FIT", {
    name: n || t,
    start: u ?? 0,
    duration: f,
    stravaId: s,
    indoor: /indoor|virtual|trainer/.test(F),
    movingSeconds: J(a.total_timer_time ?? a.totalTimerTime, 7 * 86400),
    distanceMeters: O(a.total_distance ?? a.totalDistance, 1e7),
    elevationMeters: O(a.total_ascent ?? a.totalAscent, 1e5),
    avgPower: O(a.avg_power ?? a.avgPower, 2500) ?? (E ? b / E : null),
    avgHeartRate: J(a.avg_heart_rate ?? a.avgHeartRate, 240) ?? (R ? v / R : null),
    avgCadence: J(a.avg_cadence ?? a.avgCadence, 250) ?? (L ? A / L : null),
    best20minWatts: Ht(w)
  });
}
const De = (e, t) => Array.from(e.getElementsByTagNameNS("*", t));
function ne(e, ...t) {
  var n;
  for (const s of t) {
    const r = e.getElementsByTagNameNS("*", s)[0];
    if ((n = r == null ? void 0 : r.textContent) != null && n.trim()) return r.textContent.trim();
  }
  return null;
}
function Un(e, ...t) {
  const n = ne(e, ...t);
  return n ? Be(n) : null;
}
const bt = (e) => e === null ? null : Ce(e);
function Gn(e, t) {
  if (e.lat === null || e.lon === null || t.lat === null || t.lon === null) return 0;
  const n = Math.PI / 180, s = (t.lat - e.lat) * n, r = (t.lon - e.lon) * n, a = Math.sin(s / 2) ** 2 + Math.cos(e.lat * n) * Math.cos(t.lat * n) * Math.sin(r / 2) ** 2;
  return 12742e3 * Math.asin(Math.min(1, Math.sqrt(a)));
}
function Zn(e, t = "Activity.gpx", n, s = null) {
  var A;
  if (/<!DOCTYPE|<!ENTITY/i.test(e)) throw Error("XML DTD or entity declarations are not supported.");
  const r = new DOMParser().parseFromString(e, "application/xml");
  if (!r.documentElement || De(r.documentElement, "parsererror").length) throw Error("Invalid activity XML.");
  const a = /\.tcx$/i.test(t), i = De(r.documentElement, a ? "Trackpoint" : "trkpt");
  if (i.length < 2 || i.length > 16e4) throw Error("Activity needs timestamped ride samples.");
  if (a) {
    const L = De(r.documentElement, "Activity");
    if (L.length !== 1 || !et(L[0].getAttribute("Sport"))) throw Error("Not a single cycling TCX activity.");
  }
  const l = [];
  for (const L of i) {
    const F = Un(L, a ? "Time" : "time");
    if (F === null) continue;
    const N = a ? De(L, "Position")[0] : null;
    l.push({
      t: F,
      hr: J(ne(L, "HeartRateBpm", "Value", "hr"), 240),
      power: O(ne(L, "Watts", "watts", "PowerInWatts", "power"), 2500) ?? NaN,
      cad: J(ne(L, "Cadence", "cad", "RunCadence"), 250),
      ele: Ce(ne(L, "AltitudeMeters", "ele")),
      distance: O(ne(L, "DistanceMeters", "distance"), 1e7),
      lat: bt(a ? N ? ne(N, "LatitudeDegrees") : null : L.getAttribute("lat")),
      lon: bt(a ? N ? ne(N, "LongitudeDegrees") : null : L.getAttribute("lon"))
    });
  }
  if (l.length < 2) throw Error("No timestamped GPS/trackpoint data.");
  l.sort((L, F) => L.t - F.t);
  let d = 0, u = 0;
  for (let L = 1; L < l.length; L++) {
    const F = l[L - 1], N = l[L], H = N.distance !== null && F.distance !== null && N.distance >= F.distance ? N.distance - F.distance : Gn(F, N);
    H >= 0 && H < 5e3 && (d += H), F.ele !== null && N.ele !== null && N.ele > F.ele && N.ele - F.ele < 200 && (u += N.ele - F.ele);
  }
  const m = (l[l.length - 1].t - l[0].t) / 1e3;
  let p = 0, f = 0, w = 0, b = 0, E = 0, v = 0;
  for (const L of l)
    ye(L.power) && (p += L.power, f++), L.hr !== null && (w += L.hr, b++), L.cad !== null && (E += L.cad, v++);
  const R = ne(r.documentElement, "name");
  return Fe(a ? "TCX" : "GPX", {
    name: n || R || t,
    start: l[0].t,
    duration: m,
    stravaId: s,
    distanceMeters: d || ((A = l.at(-1)) == null ? void 0 : A.distance) || null,
    elevationMeters: u || null,
    movingSeconds: null,
    avgPower: f ? p / f : null,
    avgHeartRate: b ? w / b : null,
    avgCadence: v ? E / v : null,
    best20minWatts: Ht(l.filter((L) => ye(L.power)).map((L) => ({ t: L.t, power: L.power })))
  });
}
function Xn(e, t = 1e5) {
  var i;
  if (e.length > 32 * 1024 * 1024) throw Error("CSV index is too large.");
  const n = [];
  let s = [], r = "", a = !1;
  for (let l = 0; l < e.length; l++) {
    const d = e[l];
    if (d === '"')
      a && e[l + 1] === '"' ? (r += '"', l++) : a = !a;
    else if (d === "," && !a)
      s.push(r), r = "";
    else if ((d === `
` || d === "\r") && !a) {
      if (d === "\r" && e[l + 1] === `
` && l++, s.push(r), r = "", s.some((u) => u.trim()) && n.push(s), s = [], n.length > t) throw Error("Too many activities in CSV.");
    } else r += d;
  }
  if (a) throw Error("Unclosed quoted field in CSV.");
  return s.push(r), s.some((l) => l.trim()) && n.push(s), (i = n[0]) != null && i[0] && (n[0][0] = n[0][0].replace(/^\uFEFF/, "")), n;
}
function Kn(e) {
  const t = Xn(e), n = (t.shift() || []).map((a) => a.toLowerCase().replace(/\s/g, "").replace(/[^a-z0-9]/g, "")), s = (a, ...i) => {
    for (const l of i) {
      const d = n.indexOf(l);
      if (d >= 0) return a[d] || "";
    }
    return "";
  }, r = [];
  for (const a of t) {
    if (!et(s(a, "activitytype", "type", "sporttype"))) continue;
    const i = Be(s(a, "activitydate", "startdate", "startdatetime"));
    if (i === null) continue;
    const l = J(s(a, "elapsedtime", "movingtime"), 7 * 86400);
    if (l !== null)
      try {
        const d = s(a, "activityid") || null, u = s(a, "filename") || null, m = Fe("CSV", {
          name: s(a, "activityname", "name") || "Ride",
          start: i,
          duration: l,
          stravaId: d,
          indoor: /virtual/.test(s(a, "activitytype", "type").toLowerCase()),
          movingSeconds: J(s(a, "movingtime"), 7 * 86400),
          distanceMeters: O(s(a, "distance"), 1e7),
          elevationMeters: O(s(a, "elevationgain"), 1e5),
          avgPower: O(s(a, "averagewatts", "avgpower"), 2500),
          avgHeartRate: O(s(a, "averageheartrate"), 240),
          avgCadence: O(s(a, "averagecadence"), 250),
          // Strava may calculate Average Watts without a power meter; Weighted Average Power is only present with measured power.
          weightedPower: O(s(a, "weightedaveragepower"), 2500)
        });
        r.push({ ride: m, file: u });
      } catch {
      }
  }
  return r;
}
function Jn(e, t) {
  if (e.stravaId && t.stravaId && e.stravaId === t.stravaId) return !0;
  const n = Math.min(300, Math.max(90, Math.min(e.duration, t.duration) * 0.07));
  return Math.abs(e.start - t.start) > 12e4 || Math.abs(e.duration - t.duration) > n ? !1 : e.distanceMeters !== null && t.distanceMeters !== null ? Math.abs(e.distanceMeters - t.distanceMeters) <= Math.max(500, Math.min(e.distanceMeters, t.distanceMeters) * 0.08) : !0;
}
const wt = (e) => ({ FIT: 4, TCX: 3, API: 2.5, GPX: 2, CSV: 1 })[e];
function Qn(e, t) {
  const n = (i) => [i.avgPower, i.best20minWatts, i.avgHeartRate, i.avgCadence, i.distanceMeters, i.elevationMeters].filter((l) => l !== null).length, s = n(t) > n(e) || n(t) === n(e) && wt(t.source) > wt(e.source), r = s ? t : e, a = s ? e : t;
  return {
    ...r,
    key: e.key,
    stravaId: e.stravaId ?? t.stravaId,
    name: e.source === "CSV" && e.name !== "Ride" ? e.name : r.name,
    avgPower: r.avgPower ?? a.avgPower,
    avgHeartRate: r.avgHeartRate ?? a.avgHeartRate,
    avgCadence: r.avgCadence ?? a.avgCadence,
    best20minWatts: r.best20minWatts ?? a.best20minWatts,
    distanceMeters: r.distanceMeters ?? a.distanceMeters,
    elevationMeters: r.elevationMeters ?? a.elevationMeters,
    movingSeconds: r.movingSeconds ?? a.movingSeconds,
    weightedPower: r.weightedPower ?? a.weightedPower ?? null
  };
}
function Ge(e, t) {
  const n = [...e];
  let s = 0, r = 0, a = 0;
  for (const i of t) {
    const l = n.findIndex((d) => Jn(d, i));
    if (l >= 0) {
      a++;
      const d = Qn(n[l], i);
      JSON.stringify(d) !== JSON.stringify(n[l]) && (n[l] = d, r++);
    } else
      n.push(i), s++;
  }
  return n.sort((i, l) => l.start - i.start), { rides: n, added: s, updated: r, duplicates: a };
}
let ea = "/coach-fit-decoder.js";
const ta = "breakaway-coach5-history", be = "rides", na = 1, qt = 600 * 1024 * 1024, fe = 32 * 1024 * 1024, kt = 32 * 1024 * 1024, Ze = 1e4, Xe = new TextDecoder("utf-8", { fatal: !1 });
function Ot() {
  return new Promise((e, t) => {
    if (!("indexedDB" in window)) {
      t(Error("This browser does not support local history storage."));
      return;
    }
    const n = indexedDB.open(ta, na);
    n.onupgradeneeded = () => {
      n.result.objectStoreNames.contains(be) || n.result.createObjectStore(be, { keyPath: "key" });
    }, n.onsuccess = () => e(n.result), n.onerror = () => t(n.error || Error("Could not open local history database."));
  });
}
async function _e() {
  const e = await Ot();
  try {
    return await new Promise((t, n) => {
      const s = e.transaction(be, "readonly"), r = s.objectStore(be).getAll();
      r.onsuccess = () => t(r.result.sort((a, i) => i.start - a.start)), r.onerror = () => n(r.error || Error("Could not read history."));
    });
  } finally {
    e.close();
  }
}
async function $t(e) {
  if (!e.length) return;
  if (e.length > 15e3) throw Error("Local activity limit reached. Contact support before importing more rides.");
  const t = await Ot();
  try {
    return await new Promise((n, s) => {
      const r = t.transaction(be, "readwrite"), a = r.objectStore(be);
      a.clear();
      for (const i of e) a.put(i);
      r.oncomplete = () => n(), r.onerror = () => s(r.error || Error("Could not save imported activities.")), r.onabort = () => s(r.error || Error("Activity import was rolled back."));
    });
  } finally {
    t.close();
  }
}
function Q(e, t) {
  if (t < 0 || t + 2 > e.byteLength) throw Error("Truncated ZIP file.");
  return e.getUint16(t, !0);
}
function ee(e, t) {
  if (t < 0 || t + 4 > e.byteLength) throw Error("Truncated ZIP file.");
  return e.getUint32(t, !0);
}
function aa(e) {
  if (e.byteLength > qt) throw Error("This archive exceeds the 600 MB preview limit. Import smaller batches of FIT, TCX, or GPX files.");
  const t = new DataView(e.buffer, e.byteOffset, e.byteLength);
  let n = -1;
  for (let d = e.length - 22; d >= Math.max(0, e.length - 22 - 65535); d--)
    if (ee(t, d) === 101010256 && d + 22 + Q(t, d + 20) <= e.length) {
      n = d;
      break;
    }
  if (n < 0) throw Error("Not a valid ZIP archive or its directory is missing.");
  const s = Q(t, n + 10), r = ee(t, n + 12), a = ee(t, n + 16);
  if (s === 65535 || a === 4294967295 || r === 4294967295 || Q(t, n + 4) !== 0) throw Error("Multi-disk or ZIP64 archives are not supported in this preview.");
  if (s > Ze || a + r > e.length) throw Error("ZIP directory exceeds safe limits.");
  const i = [];
  let l = a;
  for (let d = 0; d < s; d++) {
    if (ee(t, l) !== 33639248) throw Error("Invalid ZIP directory entry.");
    const u = Q(t, l + 8), m = Q(t, l + 10), p = ee(t, l + 16), f = ee(t, l + 20), w = ee(t, l + 24), b = Q(t, l + 28), E = Q(t, l + 30), v = Q(t, l + 32), R = ee(t, l + 42), A = l + 46 + b + E + v;
    if (A > e.length) throw Error("Truncated ZIP entry.");
    const L = Xe.decode(e.subarray(l + 46, l + 46 + b));
    if (l = A, R === 4294967295) continue;
    if (ee(t, R) !== 67324752) throw Error("Invalid ZIP member offset.");
    const F = R + 30 + Q(t, R + 26) + Q(t, R + 28);
    if (F + f > e.length) throw Error("Truncated ZIP member data.");
    i.push({ name: L, compressed: f, expanded: w, method: m, crc: p, start: F, encrypted: !!(u & 1) });
  }
  return i;
}
const sa = (() => {
  const e = new Uint32Array(256);
  for (let t = 0; t < 256; t++) {
    let n = t;
    for (let s = 0; s < 8; s++) n = n & 1 ? 3988292384 ^ n >>> 1 : n >>> 1;
    e[t] = n >>> 0;
  }
  return e;
})();
function ra(e) {
  let t = 4294967295;
  for (const n of e) t = sa[(t ^ n) & 255] ^ t >>> 8;
  return (t ^ 4294967295) >>> 0;
}
async function _t(e, t, n) {
  if (typeof DecompressionStream > "u") throw Error("Compressed archives require a current Chrome or Edge browser.");
  let s;
  try {
    s = new Blob([new Uint8Array(e)]).stream().pipeThrough(new DecompressionStream(t));
  } catch {
    throw Error("This browser cannot expand " + t + " files. Try a recent Chrome or Edge.");
  }
  const r = s.getReader(), a = [];
  let i = 0;
  try {
    for (; ; ) {
      const { value: u, done: m } = await r.read();
      if (m) break;
      if (u) {
        if (i += u.byteLength, i > n)
          throw await r.cancel(), Error("Decompressed activity exceeds the safe file size limit.");
        a.push(u);
      }
    }
  } finally {
    r.releaseLock();
  }
  const l = new Uint8Array(i);
  let d = 0;
  for (const u of a)
    l.set(u, d), d += u.length;
  return l;
}
async function St(e, t) {
  if (t.encrypted) throw Error("Encrypted archive entries are unsupported.");
  if (t.expanded > fe) throw Error("Activity is larger than the 32 MB per-file limit.");
  if (t.method !== 0 && t.method !== 8) throw Error("Unsupported ZIP compression method: " + t.method);
  const n = e.subarray(t.start, t.start + t.compressed), s = t.method === 0 ? new Uint8Array(n) : await _t(n, "deflate-raw", fe);
  if (s.length !== t.expanded || ra(s) !== t.crc) throw Error("ZIP member failed integrity verification.");
  return s;
}
const Mt = (e) => /\.(fit|tcx|gpx)(\.gz)?$/i.test(e), Tt = (e) => /(^|\/)activities\.csv$/i.test(e), $e = (e) => e.trim().replace(/\\/g, "/").replace(/^\.?\//, "").toLowerCase(), oa = () => new Promise((e) => setTimeout(e, 0));
async function ia(e, t) {
  return /\.gz$/i.test(e) ? _t(t, "gzip", fe) : t;
}
async function ca(e, t = () => {
}) {
  if (!e.length) throw Error("Choose an activity archive or individual ride files.");
  if (e.length > Ze) throw Error("Select fewer than 10,000 files at a time.");
  const n = [], s = [];
  let r = 0;
  for (const b of e)
    if (/\.zip$/i.test(b.name)) {
      if (r++, b.size > qt) throw Error("This ZIP archive exceeds the 600 MB preview limit.");
      const E = new Uint8Array(await b.arrayBuffer());
      for (const v of aa(E)) {
        const R = $e(v.name);
        Tt(R) && v.expanded <= kt ? s.push({ name: v.name, bytes: () => St(E, v) }) : Mt(R) && /(^|\/)activities\//i.test(R) && v.expanded <= fe && n.push({ name: v.name, bytes: () => St(E, v) });
      }
    } else Tt(b.name) && b.size <= kt ? s.push({ name: b.name, bytes: async () => new Uint8Array(await b.arrayBuffer()) }) : Mt(b.name) && b.size <= fe && n.push({ name: b.name, bytes: async () => new Uint8Array(await b.arrayBuffer()) });
  if (!n.length && !s.length) throw Error("No supported cycling recordings or activities.csv were found.");
  if (n.length > Ze) throw Error("There are too many activity files in this archive.");
  const a = [], i = [];
  let l = 0, d = 0, u = 0;
  for (const b of s)
    try {
      a.push(...Kn(Xe.decode(await b.bytes())));
    } catch (E) {
      i.push("activities.csv: " + String(E instanceof Error ? E.message : E));
    }
  const m = /* @__PURE__ */ new Map();
  for (const b of a) b.file && (m.set($e(b.file), b), m.set($e(b.file).split("/").pop() || "", b));
  const p = [], f = n.length;
  t({ done: u, total: f, current: "Reading activity files", accepted: 0, skipped: l });
  for (const b of n) {
    try {
      const E = await ia(b.name, await b.bytes());
      if (E.byteLength > fe) throw Error("Activity exceeds 32 MB.");
      const v = m.get($e(b.name)) || m.get($e(b.name).split("/").pop() || ""), R = b.name.replace(/^.*\//, "").replace(/\.(fit|gpx|tcx)(\.gz)?$/i, "");
      let A;
      if (/\.fit(\.gz)?$/i.test(b.name)) {
        const { decodeFIT: L } = await import(
          /* @vite-ignore */
          ea
        );
        A = Vn(await L(E), R, v == null ? void 0 : v.ride.name, (v == null ? void 0 : v.ride.stravaId) ?? null);
      } else {
        const L = b.name.replace(/^.*\//, "").replace(/\.gz$/i, "");
        A = Zn(Xe.decode(E), L, (v == null ? void 0 : v.ride.name) ?? R, (v == null ? void 0 : v.ride.stravaId) ?? null);
      }
      p.push(A), d++;
    } catch (E) {
      l++, i.length < 15 && i.push(b.name.slice(-80) + ": " + String(E instanceof Error ? E.message : E));
    }
    u++, (u % 5 === 0 || u === f) && (t({ done: u, total: f, current: b.name.slice(-70), accepted: d, skipped: l }), await oa());
  }
  return { rides: Ge([], p.concat(a.map((b) => b.ride))).rides, read: d, skipped: l, errors: i, csvRides: a.length, archives: r };
}
function la(e) {
  return Fe("API", {
    name: e.name,
    start: Date.parse(e.start),
    duration: e.elapsed,
    movingSeconds: e.moving,
    stravaId: e.id,
    indoor: e.trainer || e.sportType === "VirtualRide",
    distanceMeters: e.distance,
    elevationMeters: e.elevation,
    avgPower: e.avgWatts,
    weightedPower: e.weightedWatts,
    avgHeartRate: e.avgHr,
    avgCadence: null,
    best20minWatts: null
  });
}
async function xt(e) {
  try {
    const t = await fetch(`${e}?action=status`, { credentials: "same-origin", cache: "no-store" });
    return t.ok ? await t.json() : { configured: !1, connected: !1 };
  } catch {
    return { configured: !1, connected: !1 };
  }
}
async function da(e, t) {
  const n = await fetch(`${e}?action=activities&after=${Math.max(0, Math.floor(t))}`, { credentials: "same-origin", cache: "no-store" }), s = await n.json().catch(() => ({}));
  if (!n.ok) throw Object.assign(new Error(s.error || "Strava sync failed."), { status: n.status, partial: s.activities ?? [] });
  return { activities: s.activities ?? [], more: !!s.more };
}
async function ua(e) {
  await fetch(`${e}?action=disconnect`, { method: "POST", credentials: "same-origin" });
}
const pa = (e) => `${e}?action=start&return=${encodeURIComponent(location.pathname + location.search.replace(/([?&])strava=[^&]*&?/, "$1").replace(/[?&]$/, ""))}`;
function Yt(e) {
  return e < 0.56 ? "recovery" : e < 0.76 ? "endurance" : e < 0.88 ? "tempo" : e < 0.95 ? "sweetspot" : e < 1.06 ? "threshold" : e < 1.2 ? "vo2" : "anaerobic";
}
const Et = (e) => e >= 3600 ? `${Math.floor(e / 3600)}:${String(Math.floor(e % 3600 / 60)).padStart(2, "0")}:${String(e % 60).padStart(2, "0")}` : `${Math.floor(e / 60)}:${String(e % 60).padStart(2, "0")}`;
function jt(e, t) {
  const n = Math.round(e.start * t), s = Math.round(e.start * 100);
  if (e.end === void 0) return `${n} W for ${Et(e.sec)} (${s}% FTP)`;
  const r = Math.round(e.end * t), a = Math.round(e.end * 100);
  return `${n} to ${r} W over ${Et(e.sec)} (${s}–${a}% FTP)`;
}
function Me(e, t = {}) {
  const n = t.height ?? 40, s = 300, r = 1.5, a = e.steps.reduce((u, m) => u + m.sec, 0) || 1;
  let i = 0, l = "";
  for (const u of e.steps) {
    const m = u.sec / a * s, p = n - Math.min(u.start, r) / r * n, f = n - Math.min(u.end ?? u.start, r) / r * n, w = Math.max(u.start, u.end ?? u.start), b = t.ftp ? ` data-tip="${jt(u, t.ftp)}"` : "";
    l += `<path class="z-${Yt(w)}"${b} d="M${i.toFixed(2)} ${n}L${i.toFixed(2)} ${p.toFixed(2)}L${(i + m).toFixed(2)} ${f.toFixed(2)}L${(i + m).toFixed(2)} ${n}Z"/>`, i += m;
  }
  const d = t.ftpLine ? `<line class="ftp" x1="0" x2="${s}" y1="${n - n / r}" y2="${n - n / r}"/>` : "";
  return `<svg class="graph ${t.cls ?? ""}" viewBox="0 0 ${s} ${n}" preserveAspectRatio="none" role="img" aria-label="${e.name} interval profile">${l}${d}</svg>`;
}
function fa(e) {
  const t = document.createElement("div");
  t.className = "bc5-tip", t.setAttribute("role", "tooltip"), t.hidden = !0, e.append(t);
  let n = null;
  const s = (a, i, l) => {
    const d = a.closest("dialog") ?? e;
    t.parentElement !== d && d.append(t), t.textContent = a.getAttribute("data-tip"), t.hidden = !1, n == null || n.classList.remove("hot"), a.classList.add("hot"), n = a;
    const u = t.getBoundingClientRect(), m = Math.min(window.innerWidth - u.width - 8, Math.max(8, i - u.width / 2)), p = l - u.height - 14 < 8 ? l + 18 : l - u.height - 14;
    t.style.left = `${m}px`, t.style.top = `${p}px`;
  }, r = () => {
    t.hidden = !0, n == null || n.classList.remove("hot"), n = null;
  };
  e.addEventListener("pointermove", (a) => {
    if (a.pointerType !== "mouse") return;
    const i = a.target.closest(".graph path[data-tip]");
    i ? s(i, a.clientX, a.clientY) : n && r();
  }), e.addEventListener("pointerleave", (a) => {
    a.pointerType === "mouse" && r();
  }), e.addEventListener("pointerdown", (a) => {
    if (a.pointerType === "mouse") return;
    const i = a.target.closest(".graph.big path[data-tip], .alt .graph path[data-tip]");
    i ? s(i, a.clientX, a.clientY) : r();
  }), e.addEventListener("click", (a) => {
    a.pointerType && a.pointerType !== "mouse" && a.target.closest(".alt .graph") && (a.stopImmediatePropagation(), a.preventDefault());
  }, !0), e.addEventListener("scroll", r, !0);
}
const Ye = (e) => (e = Math.max(0, Math.floor(e)), `${Math.floor(e / 60)}:${String(e % 60).padStart(2, "0")}`);
function Ct(e, t, n) {
  let s = 0;
  for (let r = 0; r < e.steps.length; r++) {
    const a = e.steps[r];
    if (n < s + a.sec) {
      const i = e.steps[r + 1];
      return {
        index: r,
        target: ln(e, t, n),
        blockLeft: s + a.sec - n,
        zone: Yt(Math.max(a.start, a.end ?? a.start)),
        next: i ? jt(i, t) : null
      };
    }
    s += a.sec;
  }
  return { index: e.steps.length - 1, target: 0, blockLeft: 0, zone: "recovery", next: null };
}
const Lt = (e, t) => `
  <div class="rv">
    <div class="rv-top"><b class="rv-name">${e.name.replace(/[<>&]/g, "")}</b><span class="rv-left" data-k="left"></span></div>
    <div class="rv-main"><div><span class="rv-lbl">Target</span><b class="rv-target" data-k="w">—</b><span class="rv-unit">W</span></div>
      <div class="rv-live" data-k="livebox" hidden><span class="rv-lbl">You</span><b data-k="live">—</b><span class="rv-unit">W</span></div>
      <div><span class="rv-lbl">This block</span><b class="rv-block" data-k="block">—</b></div></div>
    <div class="rv-graph">${Me(e, { height: 40, ftpLine: !0, ftp: t })}<span class="rv-cursor" data-k="cur"></span></div>
    <div class="rv-next" data-k="next"></div>
    <div class="rv-actions"><span class="rv-paused" data-k="paused" hidden>Paused. Start pedaling to resume.</span>
      <button type="button" data-k="float" hidden>Float on top</button><button type="button" data-k="end">End workout</button></div>
  </div>`, ma = `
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
  button:hover{border-color:#fff}`, Vt = () => window.documentPictureInPicture, Ke = () => !!Vt();
function ha(e, t) {
  let n = null, s = !1;
  const r = (p, f) => n == null ? void 0 : n.views.forEach((w) => w.querySelectorAll(`[data-k="${p}"]`).forEach(f));
  function a(p) {
    let f = 0;
    const w = [];
    for (const E of p.w.steps) {
      if (f >= p.t) break;
      w.push({ ...E, sec: Math.min(E.sec, p.t - f) }), f += E.sec;
    }
    const b = It(w);
    return p.t >= 300 ? { minutes: Math.round(p.t / 60), tss: b.tss, avgTarget: Math.round(b.if * p.ftp), startedAt: p.startedAt } : null;
  }
  function i(p) {
    var b;
    const f = n;
    if (!f) return null;
    n = null, f.hud.remove(), (b = f.pip) == null || b.close();
    const w = p ? a(f) : null;
    return w ? f.onFinish(w) : p && t("Ride ended before 5 minutes, so it wasn’t saved."), w;
  }
  function l() {
    var E;
    const p = n;
    if (!p) return;
    const f = e.isRiding(), w = Ct(p.w, p.ftp, p.t);
    w.target !== p.lastTarget && w.target > 0 && (e.setTarget(w.target), p.lastTarget = w.target);
    const b = p.live ?? ((E = e.getLivePower) == null ? void 0 : E.call(e)) ?? null;
    r("w", (v) => {
      v.textContent = String(w.target);
    }), r("left", (v) => {
      v.textContent = `${Ye(p.total - p.t)} left`;
    }), r("block", (v) => {
      v.textContent = Ye(w.blockLeft);
    }), r("next", (v) => {
      v.textContent = w.next ? `Next: ${w.next}` : "Last block";
    }), r("paused", (v) => {
      v.hidden = f, v.textContent = p.t === 0 ? "Start pedaling to begin." : "Paused. Start pedaling to resume.";
    }), r("livebox", (v) => {
      v.hidden = b === null;
    }), r("live", (v) => {
      v.textContent = b === null ? "—" : String(Math.round(b));
    }), r("cur", (v) => {
      v.style.left = `${p.t / p.total * 100}%`;
    }), p.views.forEach((v) => v.querySelectorAll(".graph path").forEach((R, A) => R.classList.toggle("done", A < w.index))), p.t >= p.total && i(!0);
  }
  async function d() {
    var w, b;
    const p = n, f = Vt();
    if (!(!p || !f || p.pip)) {
      if (f.window) {
        t("Your Ride Breakaway overlay is already floating and shows the Coach target.");
        return;
      }
      try {
        const E = await f.requestWindow({ width: 340, height: 240 });
        if (n !== p) {
          E.close();
          return;
        }
        p.pip = E;
        const v = E.document.createElement("style");
        v.textContent = ma, E.document.head.append(v), E.document.title = `${p.w.name}, Breakaway Coach`, E.document.body.innerHTML = Lt(p.w, p.ftp);
        const R = E.document.body.firstElementChild;
        (w = R.querySelector('[data-k="float"]')) == null || w.remove(), (b = R.querySelector('[data-k="end"]')) == null || b.addEventListener("click", () => i(!0)), p.views.push(R), p.hud.classList.add("floated"), E.addEventListener("pagehide", () => {
          const A = p.views.indexOf(R);
          A > 0 && p.views.splice(A, 1), p.pip = null, p.hud.classList.remove("floated");
        }), l();
      } catch {
        t("Your browser didn’t allow the floating window. The ride panel stays on this page.");
      }
    }
  }
  window.setInterval(() => {
    !n || s || (e.isRiding() && n.t++, l());
  }, 1e3);
  function u(p, f, w, b, E = {}) {
    var F;
    const v = p.workout;
    if (f !== "classic") {
      e.startWorkout ? e.startWorkout({ name: v.name, minutes: v.minutes, ftp: w, mode: f, steps: v.steps }) : e.launchMode(f), t(`${v.name} is paired with ${te[f]}. Ride as long as the workout says; it counts toward today when you finish.`);
      return;
    }
    i(!1);
    const R = v.steps.reduce((N, H) => N + H.sec, 0);
    e.launchMode("classic"), e.makeRoute(R, !0), e.setMode("target");
    const A = document.createElement("div");
    A.className = "bc5-hud", A.innerHTML = Lt(v, w), document.body.append(A), n = { w: v, ftp: w, total: R, t: 0, startedAt: Date.now(), lastTarget: -1, live: null, hud: A, views: [A], pip: null, onFinish: b }, (F = A.querySelector('[data-k="end"]')) == null || F.addEventListener("click", () => i(!0));
    const L = A.querySelector('[data-k="float"]');
    L && Ke() && (L.hidden = !1, L.addEventListener("click", () => void d())), l(), E.float && Ke() && d();
  }
  return { start: u, runtime: {
    tick(p, f, w, b) {
      s = !0, n && (n.t = Math.min(n.total, n.t + Math.max(0, p)), n.live = b ? f : null, l());
    },
    finish() {
      const p = n == null ? void 0 : n.w.name, f = i(!0);
      if (!f || !p) return null;
      const w = document.createElement("section");
      return w.className = "bc5-review", w.innerHTML = `<h3>Breakaway Coach</h3><p>${p.replace(/[<>&]/g, "")} saved to today: ${f.minutes} min, ${f.tss} TSS.</p>`, w;
    },
    endCoaching() {
      i(!1);
    },
    snapshot() {
      if (!n) return null;
      const p = Ct(n.w, n.ftp, n.t);
      return { name: n.w.name, mode: "classic", control: "structured", remaining: Ye(n.total - n.t), target: p.target, done: n.t >= n.total };
    },
    get mode() {
      return n ? "classic" : null;
    },
    get active() {
      return !!n;
    }
  } };
}
const B = (e) => String(e ?? "").replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]), K = (e) => e >= 60 ? `${Math.floor(e / 60)}h${e % 60 ? ` ${String(e % 60).padStart(2, "0")}m` : ""}` : `${e}m`, ga = ["classic", "cyclequest", "pedalkin"];
function va(e, t) {
  const n = t.today ?? tn, s = qn(n());
  let r = !s, a = s ?? vt(dt(n()), n()), i = /* @__PURE__ */ new Set();
  const l = () => {
    r || _n(a);
  }, d = ha(t.bridge, (c) => Z(c));
  e.classList.add("bc5"), e.innerHTML = `
  <header class="bc5-bar">
    <div class="brand"><span class="mark" aria-hidden="true"></span>Breakaway Coach</div>
    <div class="goal" data-r="goal"></div>
    <nav class="actions">
      <button type="button" data-a="log">Log a ride</button>
      <button type="button" data-a="settings">Plan settings</button>
      ${t.onClose ? '<button type="button" class="close" data-a="close" aria-label="Close Coach">Close</button>' : ""}
    </nav>
  </header>
  <section class="bc5-season" data-r="season" aria-label="Season plan"></section>
  <div class="bc5-body">
    <main class="bc5-cal" data-r="cal" aria-label="Training calendar"></main>
    <aside class="bc5-side" data-r="side"></aside>
  </div>
  <section class="bc5-setup" data-r="setup" hidden aria-labelledby="bc5SetupTitle"></section>
  <dialog class="bc5-dialog" data-r="dialog"></dialog>
`;
  const u = document.createElement("div");
  u.className = "bc5-toast", u.setAttribute("role", "status"), u.setAttribute("aria-live", "polite"), document.body.append(u);
  const m = (c) => e.querySelector(`[data-r="${c}"]`), p = m("dialog");
  function f() {
    const c = n();
    if (e.classList.toggle("in-setup", r), m("setup").hidden = !r, r) {
      Gt(c), w(c);
      return;
    }
    w(c), R(c), L(c), F(c);
  }
  function w(c) {
    const o = a.settings.event, g = ie(c, o.start), y = b(c);
    if (r) {
      m("goal").innerHTML = "<span>Let’s build your plan</span>";
      return;
    }
    m("goal").innerHTML = `<b>${B(o.name)}</b><span>${g > 0 ? `${g} days to go` : g === 0 ? "Race day" : "Event complete"}</span>
      <span>${y ? B(y.label) : ""}</span><span>FTP ${a.settings.ftp} W</span>`;
  }
  const b = (c) => a.weeks.find((o) => o.start === _(c)), E = (c) => a.items.filter((o) => o.date === c), v = (c) => {
    const o = a.items.filter((T) => T.date >= c && T.date <= W(c, 6) && T.status !== "skipped" && T.status !== "missed"), g = o.reduce((T, k) => {
      var P, h;
      return T + (k.kind === "outside" ? k.actual.minutes : (((P = k.workout) == null ? void 0 : P.minutes) ?? 0) + (((h = k.strength) == null ? void 0 : h.minutes) ?? 0));
    }, 0), y = o.reduce((T, k) => {
      var P;
      return T + (k.kind === "outside" ? k.actual.tss : ((P = k.workout) == null ? void 0 : P.tss) ?? 0);
    }, 0), S = o.filter((T) => T.status === "done").reduce((T, k) => {
      var P, h;
      return T + (((P = k.actual) == null ? void 0 : P.tss) ?? ((h = k.workout) == null ? void 0 : h.tss) ?? 0);
    }, 0);
    return { min: g, tss: y, doneTss: S };
  };
  function R(c) {
    const o = a.weeks, g = o.map((h) => v(h.start).tss), y = Math.max(1, ...g), S = _(c), T = o.map((h, C) => {
      const M = h.phase === "event" ? 100 : Math.max(8, Math.round(g[C] / y * 100)), x = h.start === S ? " current" : "";
      return `<button type="button" class="wk p-${h.phase}${h.recovery ? " rec" : ""}${x}" style="--h:${M}%" data-week="${h.start}"
        title="${B(h.label)}, week of ${Y(h.start)}: ${g[C]} TSS"><span class="sr">${B(h.label)}</span></button>`;
    }).join(""), k = [];
    let P = 0;
    for (; P < o.length; ) {
      let h = P;
      for (; h + 1 < o.length && o[h + 1].phase === o[P].phase; ) h++;
      k.push(`<span class="ph p-${o[P].phase}" style="grid-column:${P + 1} / ${h + 2}">${kn(o[P].phase)}</span>`), P = h + 1;
    }
    m("season").innerHTML = `<div class="profile" style="--n:${o.length}">${T}</div><div class="phases" style="--n:${o.length}">${k.join("")}</div>`;
  }
  function A(c, o) {
    const g = c.date < o, y = c.status === "planned" && !g && c.kind !== "event" && c.kind !== "outside", S = c.status !== "planned" ? ` is-${c.status}` : "", T = i.has(c.id) ? " flash" : "", k = c.locked && c.kind !== "event" && c.kind !== "outside" ? '<span class="pin" title="You placed this. Coach won’t change it.">Yours</span>' : "", P = c.status === "done" ? '<span class="tick" aria-label="Done">✓</span>' : c.status === "missed" ? '<span class="miss">Missed</span>' : c.status === "skipped" ? '<span class="miss">Skipped</span>' : "", h = `data-item="${c.id}" ${y ? 'draggable="true"' : ""} tabindex="0"`;
    if (c.kind === "event") return `<div class="card k-event" ${h}><span class="flag" aria-hidden="true"></span><b>${B(c.eventLabel)}</b></div>`;
    if (c.kind === "outside") {
      const x = c.actual;
      return `<div class="card k-outside${T}" ${h}><b>${B(x.name)}</b><span class="meta">${K(x.minutes)}, ${x.tss} TSS</span><span class="src">${x.source === "manual" ? "Outside" : x.source === "strava" ? "Strava" : te[x.source] ?? "Ride Breakaway"}</span></div>`;
    }
    if (c.kind === "strength") {
      const x = c.strength;
      return `<div class="card k-strength${S}${T}" ${h}><b>Lift: ${B((x.name.split("— ")[1] ?? x.name).toLowerCase())}</b><span class="meta">${x.minutes}m, ${x.exercises.length} exercises</span>${k}${P}</div>`;
    }
    const C = c.workout, M = Ae(c, a.settings);
    return `<div class="card k-ride z-${C.zone}${S}${T}" ${h}>
      <b>${B(C.name)}</b><span class="meta">${re[C.zone]}, ${K(C.minutes)}, ${C.tss} TSS</span>
      ${Me(C, { height: 22, ftp: a.settings.ftp })}
      <span class="foot"><span class="mode m-${M}">${te[M]}</span>${k}${P}</span></div>`;
  }
  function L(c) {
    var M, x;
    const o = m("cal"), g = o.scrollTop, y = !o.childElementCount, S = _(c), T = ((M = a.weeks[0]) == null ? void 0 : M.start) ?? S, k = [];
    for (let D = W(S, -14); D < T; D = W(D, 7)) k.push({ start: D, phase: "base", phaseWeek: 0, phaseWeeks: 0, recovery: !1, label: "Before your plan" });
    const P = [...k, ...a.weeks.filter((D) => D.start >= W(S, -14))], h = '<div class="row head"><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div><div>Sun</div><div>Week</div></div>', C = P.map((D) => {
      const q = oe(a.settings, D.start), X = [0, 1, 2, 3, 4, 5, 6].map((He) => {
        const de = W(D.start, He), ot = me(de), Qt = ot.getDate() === 1 || He === 0 ? Y(de) : String(ot.getDate());
        return `<div class="day ${[de === c ? "today" : "", de < c ? "past" : "", q[He] === 0 ? "off" : ""].join(" ")}" data-date="${de}"><span class="num">${Qt}</span>${E(de).map((en) => A(en, c)).join("")}</div>`;
      }).join(""), Re = v(D.start);
      return `<div class="row wk-${D.phaseWeek ? D.phase : "pre"}${D.start === S ? " cur" : ""}" data-week-row="${D.start}">${X}
        <div class="sum"><b>${B(D.label)}</b><span>${K(Re.min)}</span><span>${Re.tss} TSS</span>${Re.doneTss ? `<span class="done">${Re.doneTss} done</span>` : ""}
        ${D.phaseWeek && D.start >= S ? `<button type="button" class="link" data-a="week" data-week="${D.start}">Edit this week</button>` : ""}</div></div>`;
    }).join("");
    o.innerHTML = h + C, y ? (x = o.querySelector(".row.cur")) == null || x.scrollIntoView({ block: "start" }) : o.scrollTop = g;
  }
  function F(c) {
    const o = E(c), g = o.find((M) => M.kind === "ride"), y = o.find((M) => M.kind === "strength"), S = a.checkIns.find((M) => M.date === c), T = S ? ht(S, a.checkIns) : null, k = T && !(S != null && S.kept) ? gt(g, T) : null, P = a.items.filter((M) => M.status === "missed" && M.date >= W(c, -7) && M.kind !== "strength");
    let h = `<section class="today"><h2>Today, ${ke(c)} ${Y(c)}</h2>`;
    if (g != null && g.workout) {
      const M = g.workout, x = Ae(g, a.settings);
      h += `<div class="tw z-${M.zone}"><h3>${B(M.name)}</h3><p class="meta">${re[M.zone]}, ${K(M.minutes)}, ${M.tss} TSS, IF ${M.if.toFixed(2)}</p>
        ${Me(M, { height: 70, ftpLine: !0, cls: "big", ftp: a.settings.ftp })}<p>${B(M.summary)}</p>
        ${g.status === "planned" ? `<div class="go">${nt(g)}
        <button type="button" class="primary" data-a="ride" data-item="${g.id}">Ride in ${te[x]}</button>
        ${x === "classic" && Ke() ? `<label class="chk"><input type="checkbox" data-a="float"${a.settings.floatRide !== !1 ? " checked" : ""}> Float the ride panel on top of other windows</label>` : ""}</div>` : `<p class="state">${g.status === "done" ? "Done. Nice work." : "Skipped"}</p>`}</div>`;
    } else o.some((M) => M.kind === "event") ? h += '<p class="rest">Race day. Eat early, start easy, ride your own pace on the climbs.</p>' : o.some((M) => M.kind === "outside") || (h += '<p class="rest">Rest day. Recovery is where the fitness shows up.</p>');
    y != null && y.strength && (h += `<button type="button" class="liftline" data-item="${y.id}">${B(y.strength.name)}, ${y.strength.minutes} min${y.status === "done" ? " ✓" : ""}</button>`), h += "</section>", h += '<section class="checkin"><h2>Morning check-in</h2>', T && S ? (h += `<p class="ready r-${T.level}"><b>${T.level === "green" ? "Good to go" : T.level === "yellow" ? "Take it a bit easier" : "Back off today"}</b></p>
        <ul class="why">${T.reasons.map((M) => `<li>${B(M)}</li>`).join("")}</ul>`, k && g && (h += `<div class="sug"><p>${B(k.why)}</p><p>Suggested: <b>${B(k.workout.name)}</b>, ${re[k.workout.zone]} ${K(k.workout.minutes)}</p>
        <button type="button" class="primary" data-a="accept-sug" data-item="${g.id}">Use the easier ride</button> <button type="button" data-a="dismiss-sug">Keep the plan</button></div>`), h += '<button type="button" class="link" data-a="checkin-edit">Edit today’s numbers</button>') : h += at(), h += "</section>", P.length && (h += `<section class="missed"><h2>Missed this week</h2>${P.map((M) => {
      var x;
      return `<div class="mrow"><span>${B(((x = M.workout) == null ? void 0 : x.name) ?? "")} <small>${ke(M.date)}</small></span><button type="button" data-a="resched" data-item="${M.id}">Reschedule</button></div>`;
    }).join("")}</section>`);
    const C = a.changes.slice(0, 8);
    h += `<section class="changes"><h2>Plan changes</h2>${C.length ? `<ol>${C.map((M) => `<li><span class="when">${Y(M.date)}</span> ${B(M.reason)}${M.before !== M.after ? `<span class="ba">${B(M.before)} <span aria-hidden="true">to</span><span class="sr"> became </span> ${B(M.after)}</span>` : ""}</li>`).join("")}</ol>` : '<p class="empty">Drag a workout to another day. Coach rebalances the week and explains every change here.</p>'}</section>`, m("side").innerHTML = h;
  }
  let N = !1, H = null;
  const ce = "On strava.com: Settings, then My Account, then Download or Delete Your Account, then Request your archive. Strava emails you a link to a ZIP file; drop it here as is.";
  function $(c) {
    const o = c === "setup" ? H : a.settings.baseline;
    return `<div class="hist" data-r="hist-${c}">
      <p class="note">${ce} You can also add FIT, GPX or TCX ride files. Everything is read on this computer and never uploaded.</p>
      <label class="drop" data-drop="${c}"><input type="file" data-a="hist-files" data-where="${c}" multiple accept=".zip,.csv,.fit,.gpx,.tcx,.gz">
        <b>Choose your Strava ZIP or ride files</b><span>or drop them here</span></label>
      <p class="hist-status" data-r="hist-status-${c}" role="status">${o ? We(o) : ""}</p>
      ${o != null && o.ftpEstimate ? `<button type="button" class="link" data-a="use-ftp" data-where="${c}" data-ftp="${o.ftpEstimate}">Use ${o.ftpEstimate} W as my FTP</button>` : ""}
      ${c === "settings" ? we() : ""}
    </div>`;
  }
  const I = t.bridge.stravaEndpoint;
  let z = null, j = !1;
  function we() {
    var o, g;
    if (!I) return '<p class="note strava-row">Connect Strava works inside Ride Breakaway.</p>';
    if (!z) return '<p class="note strava-row">Checking Strava…</p>';
    if (!z.configured) return '<p class="note strava-row">Strava connection isn’t set up on this site yet.</p>';
    if (!z.connected) return `<div class="strava-row"><a class="strava-btn" href="${pa(I)}">Connect Strava</a><span class="note">New rides then come in automatically whenever you open Coach.</span></div>`;
    const c = (o = a.settings.strava) == null ? void 0 : o.lastSyncAt;
    return `<div class="strava-row"><span><b>Strava connected${(g = z.athlete) != null && g.firstname ? ` as ${B(z.athlete.firstname)}` : ""}.</b> ${j ? "Syncing…" : c ? `Last synced ${new Date(c).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}.` : "Not synced yet."}</span>
      <button type="button" class="link" data-a="strava-sync">Sync now</button><button type="button" class="link" data-a="strava-off">Disconnect</button></div>`;
  }
  function Le() {
    const c = p.open ? p.querySelector('[data-r="hist-settings"]') : null;
    c && (c.outerHTML = $("settings"));
  }
  async function Ut() {
    I && (z = await xt(I), Le());
  }
  async function Pe(c = !1) {
    if (!I || j || r || (z || (z = await xt(I)), !z.connected)) return;
    const o = a.settings.strava ?? {};
    if (!c && o.lastSyncAt && Date.now() - o.lastSyncAt < 30 * 6e4) return;
    j = !0, Le();
    const g = n();
    try {
      const y = o.lastActivity ? o.lastActivity - 3600 : Date.now() / 1e3 - 10368e3, { activities: S, more: T } = await da(I, y), k = S.map((q) => {
        try {
          return la(q);
        } catch {
          return null;
        }
      }).filter(Boolean);
      let P = [];
      try {
        P = await _e();
      } catch {
      }
      const h = Ge(P, k);
      (h.added || h.updated) && await $t(h.rides), a.settings.baseline = Oe(h.rides, a.settings.ftp, g) ?? a.settings.baseline;
      const C = a.items.filter((q) => q.kind === "outside").length, M = Nn(a, S.map((q) => ({ id: q.id, name: q.name, start: Date.parse(q.start), moving: q.moving, avgWatts: q.avgWatts, weightedWatts: q.weightedWatts })), g), x = Math.max(o.lastActivity ?? 0, ...k.map((q) => Math.floor(q.start / 1e3)));
      a.settings.strava = { lastActivity: x || o.lastActivity, lastSyncAt: T ? 0 : Date.now() }, j = !1;
      const D = a.items.filter((q) => q.kind === "outside").length - C;
      h.added || D ? V(M, `Strava: ${h.added} new ride${h.added === 1 ? "" : "s"}${D ? `, ${D} added to your calendar` : ""}.`) : (l(), c && Z("Strava is up to date."), f()), T && Pe(!0);
    } catch (y) {
      j = !1, y.status === 401 ? (z = { configured: !0, connected: !1 }, Z("Strava access ended. Connect again in Plan settings.")) : c && Z(y instanceof Error ? y.message : "Strava sync failed.");
    }
    Le();
  }
  function We(c) {
    return [
      `${c.rides.toLocaleString()} rides on file. Last 6 weeks: ${c.weeklyHours} h a week, about ${c.weeklyTss} TSS.`,
      `Fitness (CTL) ${c.ctl}.`,
      c.longestMin ? `Longest recent ride ${K(c.longestMin)}.` : "",
      c.ftpEstimate ? `Your best 20 minutes suggests an FTP of about ${c.ftpEstimate} W.` : "",
      c.powerShare < 0.5 ? "Most recent rides have no power data, so their load is estimated from time." : ""
    ].filter(Boolean).join(" ");
  }
  async function tt(c, o) {
    var S;
    const g = () => e.querySelector(`[data-r="hist-status-${o}"]`), y = (T) => {
      const k = g();
      k && (k.textContent = T);
    };
    if (c.length)
      try {
        y("Reading your files…");
        const T = await ca(c, (q) => y(`Reading rides: ${q.done} of ${q.total} files…`));
        let k = [];
        try {
          k = await _e();
        } catch {
        }
        const P = Ge(k, T.rides);
        await $t(P.rides);
        const h = n(), C = o === "setup" ? Number((S = e.querySelector('form[data-form="setup"] input[name="ftp"]')) == null ? void 0 : S.value) || 250 : a.settings.ftp, M = Oe(P.rides, C, h);
        if (!M) {
          y("No cycling rides were found in those files.");
          return;
        }
        const x = T.errors[0] ? `: ${T.errors[0].replace(/^.*?: /, "")}` : "", D = `${P.added ? `Added ${P.added} ride${P.added === 1 ? "" : "s"}` : "No new rides"}${T.skipped ? ` (${T.skipped} file${T.skipped === 1 ? "" : "s"} skipped${x})` : ""}. `;
        if (o === "setup") {
          H = M;
          const q = e.querySelector('[data-r="hist-setup"]');
          q && (q.outerHTML = $("setup")), y(D + We(M));
          const X = e.querySelector('form[data-form="setup"] input[name="ftp"]');
          X && !X.value && M.ftpEstimate && (X.value = String(M.ftpEstimate));
        } else
          a.settings.baseline = M, a = Se(a, h), p.open && st(), V([], `${D}Your plan now builds from your recent training.`), y(D + We(M));
      } catch (T) {
        y(T instanceof Error ? T.message : "Those files couldn’t be read.");
      }
  }
  function Gt(c) {
    const o = a.settings, g = !N, y = g ? On() : o.ftp, S = g ? { name: "", start: "", end: "" } : o.event, T = W(c, 7);
    m("setup").innerHTML = `<form class="setup" data-form="setup" novalidate>
      <h2 id="bc5SetupTitle">${N ? "Start a new plan" : "Welcome to Breakaway Coach"}</h2>
      <p class="lede">A few quick questions and Coach builds a training plan that fits your week. You can change any of it later in Plan settings.</p>
      <fieldset><legend>1. What are you training for?</legend>
        <label class="wide">Event name <input name="ename" maxlength="60" placeholder="Your race or big ride" value="${B(S.name)}"></label>
        <label>First day <input type="date" name="estart" min="${T}" value="${S.start}"></label>
        <label>Last day <span class="opt">(if it’s more than one day)</span><input type="date" name="eend" min="${T}" value="${S.end !== S.start ? S.end : ""}"></label>
        <label class="chk wide"><input type="checkbox" name="noevent"> No event yet. Build fitness over the next 16 weeks.</label>
      </fieldset>
      <fieldset><legend>2. Your FTP</legend>
        <label>FTP in watts <input type="number" name="ftp" min="80" max="550" placeholder="e.g. 250" value="${y ?? ""}"></label>
        <p class="note">Your functional threshold power. Not sure? Use your best recent estimate and update it later.</p>
      </fieldset>
      <fieldset><legend>3. Time you can train</legend>
        <p class="note">Minutes you can ride each day in a normal week. Use 0 for days you can’t train.</p>
        <div class="avail">${qe.map((k, P) => `<label>${k}<input type="number" name="a${P}" min="0" max="480" step="15" value="${o.availability[P]}"></label>`).join("")}</div>
        <p class="total" data-r="setup-total"></p>
      </fieldset>
      <fieldset><legend>4. Bring your ride history <span class="opt">(optional)</span></legend>
        <p class="note">With your past rides, Coach starts the plan from your current fitness instead of guessing.</p>
        ${$("setup")}
      </fieldset>
      <p class="err" data-r="setup-err" role="alert"></p>
      <div class="btns"><button type="submit" class="primary">Build my plan</button>${N ? '<button type="button" data-a="setup-cancel">Keep my current plan</button>' : ""}</div>
    </form>`, Ne();
  }
  function Ne() {
    const c = e.querySelector('form[data-form="setup"]');
    if (!c) return;
    const o = [0, 1, 2, 3, 4, 5, 6].reduce((y, S) => y + Math.max(0, Number(c.elements.namedItem(`a${S}`).value) || 0), 0);
    m("setup-total").textContent = `${K(o)} a week`;
    const g = c.elements.namedItem("noevent").checked;
    for (const y of ["ename", "estart", "eend"]) c.elements.namedItem(y).disabled = g;
  }
  function nt(c) {
    const o = Ue(c), g = Ae(c), y = ga.filter((T) => T !== g);
    return `${c.mode && c.mode !== o.mode ? `<p class="pick"><b>You chose ${te[g]}.</b> Coach’s pick is ${te[o.mode]}: ${B(o.why)}</p>` : `<p class="pick"><b>Coach’s pick: ${te[o.mode]}.</b> ${B(o.why)}</p>`}<p class="alts-modes">${y.map((T) => `<button type="button" class="link" data-a="mode" data-mode="${T}" data-item="${c.id}">${T === o.mode ? `Back to ${te[T]}` : `Ride in ${te[T]} instead`}</button>`).join(" ")}</p>`;
  }
  function at(c, o) {
    const g = o ?? { bodyBattery: 70, sleepScore: 75, hrvStatus: "balanced", feel: 3 };
    return `<form class="ci" data-form="checkin">
      <label>Body Battery <input name="bb" type="number" min="0" max="100" required value="${g.bodyBattery}"></label>
      <label>Sleep score <input name="sleep" type="number" min="0" max="100" required value="${g.sleepScore}"></label>
      <label>HRV status <select name="hrv">${["balanced", "unbalanced", "low", "poor"].map((y) => `<option value="${y}"${y === g.hrvStatus ? " selected" : ""}>${y[0].toUpperCase() + y.slice(1)}</option>`).join("")}</select></label>
      <label>Overnight HRV <input name="hrvms" type="number" min="5" max="250" placeholder="ms" value="${g.hrvMs ?? ""}"></label>
      <label>Resting HR <input name="rhr" type="number" min="25" max="120" placeholder="bpm" value="${g.restingHr ?? ""}"></label>
      <label>How do you feel? <select name="feel">${[[5, "Great"], [4, "Good"], [3, "Normal"], [2, "Below par"], [1, "Awful"]].map(([y, S]) => `<option value="${y}"${y === g.feel ? " selected" : ""}>${S}</option>`).join("")}</select></label>
      <button type="submit" class="primary">Save check-in</button></form>`;
  }
  function le(c) {
    p.innerHTML = `<form method="dialog" class="x"><button aria-label="Close">Close</button></form>${c}`, p.open || p.showModal();
  }
  function ze(c) {
    const o = a.items.find((x) => x.id === c);
    if (!o) return;
    const g = n(), y = o.status === "planned" && o.date >= g, S = y && o.kind !== "event" ? `<label class="move">Move to <input type="date" data-a="move-date" data-item="${o.id}" min="${g}" value="${o.date}"></label>` : "", T = o.kind === "ride" || o.kind === "strength" ? `<div class="btns">${o.status === "planned" ? `<button type="button" data-a="done" data-item="${o.id}">Mark done</button><button type="button" data-a="skip" data-item="${o.id}">Skip</button>` : ""}
         ${o.status === "missed" ? `<button type="button" data-a="resched" data-item="${o.id}">Reschedule</button>` : ""}
         ${o.status !== "planned" && o.status !== "missed" ? `<button type="button" data-a="undo" data-item="${o.id}">Set back to planned</button>` : ""}</div>` : "";
    if (o.kind === "strength") {
      const x = o.strength;
      le(`<h2>${B(x.name)}</h2><p class="meta">${ke(o.date)} ${Y(o.date)}, ${x.minutes} min. ${B(x.focus)}.</p>
        <table class="ex"><thead><tr><th>Exercise</th><th>Sets</th><th>Reps</th><th>No gym?</th></tr></thead><tbody>
        ${x.exercises.map((D) => `<tr><td>${B(D.name)}${D.note ? `<small>${B(D.note)}</small>` : ""}</td><td>${D.sets}</td><td>${B(D.reps)}</td><td>${B(D.alt)}</td></tr>`).join("")}</tbody></table>
        <p class="note">Lift after your ride on the same day when you can, and keep 2 reps in reserve. Coach won’t move lifting sessions for you.</p>${S}${T}`);
      return;
    }
    if (o.kind !== "ride") {
      const x = o.actual;
      le(`<h2>${B(o.eventLabel ?? (x == null ? void 0 : x.name))}</h2><p class="meta">${ke(o.date)} ${Y(o.date)}${x ? `, ${K(x.minutes)}, ${x.tss} TSS${x.avgPower ? `, ${x.avgPower} W average` : ""}` : ""}</p>
        ${o.kind === "outside" ? `<div class="btns"><button type="button" data-a="delete" data-item="${o.id}">Remove this ride</button></div>` : ""}`);
      return;
    }
    const k = o.workout, P = oe(a.settings, _(o.date))[he(o.date)], h = y ? cn(k, P) : [];
    let C = 0;
    const M = k.steps.map((x) => {
      const D = `<tr><td>${Math.floor(C / 60)}:${String(C % 60).padStart(2, "0")}</td><td>${K(Math.round(x.sec / 60)) || `${x.sec}s`}</td><td>${x.end !== void 0 ? `${Math.round(x.start * a.settings.ftp)}–${Math.round(x.end * a.settings.ftp)}` : Math.round(x.start * a.settings.ftp)} W</td></tr>`;
      return C += x.sec, D;
    }).join("");
    le(`<h2>${B(k.name)}</h2><p class="meta">${ke(o.date)} ${Y(o.date)}. ${re[k.zone]}, level ${k.level.toFixed(1)}, ${K(k.minutes)}, ${k.tss} TSS, IF ${k.if.toFixed(2)}${o.locked ? ". You placed this; Coach won’t change it." : ""}</p>
      ${Me(k, { height: 90, ftpLine: !0, cls: "big", ftp: a.settings.ftp })}<p>${B(k.summary)}</p>
      <div class="row2">${S}${y ? `<div class="pick-wrap">${nt(o)}</div>` : ""}</div>
      ${T}
      ${h.length ? `<h3>Swap for</h3><div class="alts">${h.map((x, D) => `<button type="button" class="alt z-${x.zone}" data-a="swap" data-item="${o.id}" data-alt="${D}"><em>${ya(k, x)}</em><b>${B(x.name)}</b><span>${re[x.zone]}, ${K(x.minutes)}, ${x.tss} TSS</span>${Me(x, { height: 18, ftp: a.settings.ftp })}</button>`).join("")}</div>` : ""}
      <details><summary>Every block</summary><table class="steps"><thead><tr><th>Starts</th><th>Length</th><th>Target</th></tr></thead><tbody>${M}</tbody></table></details>`), p.dataset.alts = JSON.stringify(h);
  }
  function st() {
    const c = a.settings;
    le(`<h2>Plan settings</h2><form data-form="settings" class="settings">
      <fieldset><legend>Your usual week</legend><p class="note">Minutes you can train each day. Leave 0 for days you can’t ride.</p>
      <div class="avail">${qe.map((o, g) => `<label>${o}<input type="number" name="a${g}" min="0" max="480" step="15" value="${c.availability[g]}"></label>`).join("")}</div>
      <p class="total" data-r="avail-total"></p></fieldset>
      <fieldset><legend>Fitness</legend><label>FTP (watts) <input type="number" name="ftp" min="80" max="550" value="${c.ftp}" required></label></fieldset>
      <fieldset><legend>Ride history</legend>${$("settings")}</fieldset>
      <fieldset><legend>Goal event</legend>
        <label>Name <input name="ename" value="${B(c.event.name)}" required maxlength="60"></label>
        <label>First day <input type="date" name="estart" value="${c.event.start}" required></label>
        <label>Last day <input type="date" name="eend" value="${c.event.end}" required></label>
        <label>Total miles <input type="number" name="emiles" value="${c.event.miles}" min="0"></label>
        <label>Climbing per day (ft) <input type="number" name="eclimb" value="${c.event.climbPerDayFt}" min="0" step="100"></label></fieldset>
      <p class="note">Saving rebuilds the plan from today. Workouts you moved or chose, and completed rides, stay as they are.</p>
      <div class="btns"><button type="submit" class="primary">Save and rebuild plan</button></div></form>
      <div class="restart"><h3>Start over</h3><p class="note">Set up a brand-new plan from scratch. Your current plan, check-ins and history on this browser are replaced.</p>
      <button type="button" data-a="restart">Start over with a new plan</button></div>`);
  }
  function Zt(c) {
    const o = oe(a.settings, c), g = !!a.settings.weekOverrides[c];
    le(`<h2>Week of ${Y(c)}</h2><p class="note">Busy week? Set the time you actually have and Coach re-plans just this week.</p>
      <form data-form="week" data-week="${c}" class="settings"><div class="avail">${qe.map((y, S) => `<label>${y}<input type="number" name="a${S}" min="0" max="480" step="15" value="${o[S]}"></label>`).join("")}</div>
      <div class="btns"><button type="submit" class="primary">Re-plan this week</button>${g ? '<button type="button" data-a="week-reset" data-week="' + c + '">Use my usual week</button>' : ""}</div></form>`);
  }
  function Xt() {
    const c = n();
    le(`<h2>Log a ride</h2><p class="note">Outside rides count toward your plan. Rides in Spindlkin, Cycle Quest and Classic are added automatically.</p>
      <form data-form="log" class="settings">
        <label>Date <input type="date" name="date" value="${c}" max="${c}" required></label>
        <label>Name <input name="name" placeholder="Saturday group ride" maxlength="60"></label>
        <label>Duration (minutes) <input type="number" name="min" min="10" max="900" required></label>
        <label>Average power (W) <input type="number" name="pw" min="30" max="600" placeholder="optional"></label>
        <label>How hard was it? <select name="rpe">${[[3, "Easy"], [5, "Moderate"], [7, "Hard"], [9, "Very hard"]].map(([o, g]) => `<option value="${o}"${o === 5 ? " selected" : ""}>${g}</option>`).join("")}</select></label>
        <button type="submit" class="primary">Save ride</button></form>`);
  }
  function V(c, o) {
    i = new Set(c.map((y) => y.itemId)), l(), f();
    const g = c.filter((y) => !y.reason.startsWith("You ")).length;
    Z(o ?? (c.length ? g ? `Plan updated. Coach made ${g} adjustment${g === 1 ? "" : "s"} to keep the week balanced.` : "Plan updated." : "No change.")), window.setTimeout(() => {
      i.clear(), e.querySelectorAll(".flash").forEach((y) => y.classList.remove("flash"));
    }, 2400);
  }
  let rt = 0;
  function Z(c) {
    const o = u;
    o.textContent = c, o.classList.add("on"), clearTimeout(rt), rt = window.setTimeout(() => o.classList.remove("on"), 4200);
  }
  e.addEventListener("click", (c) => {
    var T, k, P;
    const o = c.target.closest("[data-a],[data-item],[data-week]");
    if (!o) return;
    const g = o.dataset.a, y = o.dataset.item ?? "", S = n();
    switch (g) {
      case "close":
        (T = t.onClose) == null || T.call(t);
        return;
      case "settings":
        r || (st(), Ut());
        return;
      case "restart": {
        if (o.dataset.armed !== "1") {
          o.dataset.armed = "1", o.textContent = "Click again to replace your plan";
          return;
        }
        N = !0, r = !0, p.close(), f();
        return;
      }
      case "use-ftp": {
        const h = o.dataset.ftp ?? "", C = o.dataset.where === "setup" ? 'form[data-form="setup"]' : 'form[data-form="settings"]', M = e.querySelector(`${C} input[name="ftp"]`);
        M && (M.value = h, M.focus()), Z(o.dataset.where === "setup" ? `FTP set to ${h} W.` : `FTP set to ${h} W. Save to rebuild your plan with it.`);
        return;
      }
      case "strava-sync":
        Pe(!0);
        return;
      case "strava-off": {
        if (!I) return;
        if (o.dataset.armed !== "1") {
          o.dataset.armed = "1", o.textContent = "Click again to disconnect";
          return;
        }
        ua(I).then(() => {
          z = { configured: !0, connected: !1 }, a.settings.strava = {}, l(), Le(), Z("Strava disconnected. Rides already imported stay in your history.");
        });
        return;
      }
      case "setup-cancel":
        N = !1, r = !1, f();
        return;
      case "log":
        r || Xt();
        return;
      case "week":
        Zt(o.dataset.week);
        return;
      case "week-reset":
        delete a.settings.weekOverrides[o.dataset.week], a = Se(a, Pt(S, o.dataset.week)), p.close(), V([], "This week is back to your usual schedule.");
        return;
      case "ride": {
        const h = a.items.find((C) => C.id === y);
        if (!h) return;
        (k = t.onRideStart) == null || k.call(t), d.start(h, Ae(h, a.settings), a.settings.ftp, (C) => {
          h.status = "done", h.actual = { minutes: C.minutes, tss: C.tss, avgPower: C.avgTarget, source: "classic", name: h.workout.name, startedAt: C.startedAt }, V([], `${h.workout.name} saved: ${C.minutes} min, ${C.tss} TSS.`);
        }, { float: a.settings.floatRide !== !1 });
        return;
      }
      case "done":
      case "skip":
      case "undo": {
        const h = Rn(a, y, g === "done" ? "done" : g === "skip" ? "skipped" : a.items.find((C) => C.id === y).date < S ? "missed" : "planned", S);
        p.close(), V(h, g === "done" ? "Marked done." : g === "skip" ? "Skipped. The rest of the week is unchanged unless it needed balancing." : "Set back.");
        return;
      }
      case "resched": {
        const h = Dn(a, y, S);
        p.open && p.close(), V(h, h.length ? void 0 : "No open day in the next week has room for it. Try moving it yourself.");
        return;
      }
      case "swap": {
        const C = JSON.parse(p.dataset.alts || "[]")[Number(o.dataset.alt)];
        if (!C) return;
        const M = mt(a, y, C, S);
        p.close(), V(M);
        return;
      }
      case "accept-sug": {
        const h = a.items.find((x) => x.id === y), C = a.checkIns.find((x) => x.date === S);
        if (!h || !C) return;
        const M = gt(h, ht(C, a.checkIns));
        if (!M) return;
        V(mt(a, y, M.workout, S, "Eased today based on your morning check-in."));
        return;
      }
      case "dismiss-sug": {
        const h = a.checkIns.find((C) => C.date === S);
        h && (h.kept = !0), l(), f();
        return;
      }
      case "checkin-edit": {
        const h = e.querySelector(".checkin");
        h && (h.innerHTML = `<h2>Morning check-in</h2>${at(S, a.checkIns.find((C) => C.date === S))}`);
        return;
      }
      case "delete":
        a.items = a.items.filter((h) => h.id !== y), p.close(), V([], "Ride removed.");
        return;
      case "mode": {
        const h = a.items.find((M) => M.id === y);
        if (!h) return;
        const C = o.dataset.mode;
        h.mode = C === Ue(h).mode ? void 0 : C, l(), f(), p.open && ze(h.id);
        return;
      }
      case "move-date":
      case "float":
        return;
    }
    if (o.dataset.week && o.classList.contains("wk")) {
      (P = e.querySelector(`[data-week-row="${o.dataset.week}"]`)) == null || P.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
      return;
    }
    y && !g && ze(y);
  }), e.addEventListener("keydown", (c) => {
    const o = c.target;
    (c.key === "Enter" || c.key === " ") && o.matches(".card[data-item]") && (c.preventDefault(), ze(o.dataset.item));
  }), e.addEventListener("input", (c) => {
    c.target.closest('form[data-form="setup"]') && Ne();
  }), e.addEventListener("change", (c) => {
    const o = c.target;
    if (o.dataset.a === "hist-files") {
      tt(Array.from(o.files ?? []), o.dataset.where), o.value = "";
      return;
    }
    if (o.closest('form[data-form="setup"]')) {
      Ne();
      return;
    }
    const g = n();
    if (o.dataset.a === "float") {
      a.settings.floatRide = o.checked, l();
      return;
    }
    if (o.dataset.a === "move-date" && o.value) {
      const y = ft(a, o.dataset.item, o.value, g);
      p.close(), V(y);
    }
  }), e.addEventListener("submit", async (c) => {
    const o = c.target;
    if (!o.dataset.form) return;
    c.preventDefault();
    const g = new FormData(o), y = (k) => Number(g.get(k)), S = n(), T = (k) => g.get(k) === "" || g.get(k) === null ? void 0 : Number(g.get(k));
    if (o.dataset.form === "setup") {
      const k = (X) => {
        m("setup-err").textContent = X;
      }, P = g.get("noevent") === "on";
      let h = String(g.get("estart") ?? ""), C = String(g.get("eend") ?? "") || h;
      const M = P ? "Fitness block" : String(g.get("ename") ?? "").trim();
      if (P)
        h = W(S, 112), C = h;
      else {
        if (!M) return k("Give your event a name.");
        if (!At(h)) return k("Pick the first day of your event.");
        if (h < W(S, 7)) return k("Pick an event at least a week away, or choose “No event yet”.");
        if (C < h) return k("The last day can’t be before the first day.");
        if (ie(h, C) > 21) return k("Coach plans events up to three weeks long.");
      }
      const x = y("ftp");
      if (!(x >= 80 && x <= 550)) return k("Enter an FTP between 80 and 550 watts.");
      const D = [0, 1, 2, 3, 4, 5, 6].map((X) => Math.max(0, Math.min(480, y(`a${X}`) || 0)));
      if (D.filter((X) => X >= 30).length < 2) return k("Coach needs at least two days with 30 minutes or more.");
      const q = { ...dt(S), ftp: x, availability: D, event: { name: M, start: h, end: C, miles: 0, climbPerDayFt: 0 }, baseline: H };
      a = vt(q, S), r = !1, N = !1, H = null, l(), m("cal").innerHTML = "", f(), Z(`Your plan is ready: ${a.weeks.length} weeks to ${M}.`);
      return;
    }
    if (o.dataset.form === "checkin") {
      const k = { date: S, bodyBattery: y("bb"), sleepScore: y("sleep"), hrvStatus: g.get("hrv"), hrvMs: T("hrvms"), restingHr: T("rhr"), feel: y("feel") };
      a.checkIns = [...a.checkIns.filter((P) => P.date !== S), k].slice(-120), l(), f();
      return;
    }
    if (o.dataset.form === "settings") {
      const k = a.settings, P = String(g.get("estart")), h = String(g.get("eend"));
      if (h < P) {
        Z("The last day of the event has to be on or after the first day.");
        return;
      }
      if (k.availability = [0, 1, 2, 3, 4, 5, 6].map((C) => Math.max(0, y(`a${C}`))), k.ftp = Math.min(550, Math.max(80, y("ftp"))), k.event = { name: String(g.get("ename")).trim() || "Goal event", start: P, end: h, miles: y("emiles"), climbPerDayFt: y("eclimb") }, k.baseline)
        try {
          k.baseline = Oe(await _e(), k.ftp, S) ?? k.baseline;
        } catch {
        }
      a = Se(a, S), p.close(), V([], "Plan rebuilt from today. Your moved and completed workouts were kept.");
      return;
    }
    if (o.dataset.form === "week") {
      const k = o.dataset.week;
      a.settings.weekOverrides[k] = [0, 1, 2, 3, 4, 5, 6].map((P) => Math.max(0, y(`a${P}`))), a = Se(a, Pt(S, k)), p.close(), V([], `Week of ${Y(k)} re-planned around your time.`);
      return;
    }
    if (o.dataset.form === "log") {
      const k = Qe(a, { date: String(g.get("date")), minutes: y("min"), avgPower: T("pw"), rpe: y("rpe"), name: String(g.get("name") || "").trim() || void 0 }, S);
      p.close(), V(k, k.length > 1 ? void 0 : "Ride saved.");
      return;
    }
  }), e.addEventListener("dragstart", (c) => {
    const o = c.target.closest('.card[draggable="true"]');
    !o || !c.dataTransfer || (c.dataTransfer.setData("text/plain", o.dataset.item), c.dataTransfer.effectAllowed = "move", o.classList.add("dragging"), e.classList.add("is-dragging"));
  }), e.addEventListener("dragend", () => {
    e.classList.remove("is-dragging"), e.querySelectorAll(".dragging,.drop").forEach((c) => c.classList.remove("dragging", "drop"));
  }), e.addEventListener("dragover", (c) => {
    var y;
    const o = c.target.closest(".drop");
    if (o && ((y = c.dataTransfer) != null && y.types.includes("Files"))) {
      c.preventDefault(), o.classList.add("over");
      return;
    }
    const g = c.target.closest(".day");
    !g || g.dataset.date < n() || (c.preventDefault(), e.querySelectorAll(".drop").forEach((S) => S !== g && S.classList.remove("drop")), g.classList.add("drop"));
  }), e.addEventListener("drop", (c) => {
    var S, T;
    const o = c.target.closest(".drop");
    if (o && ((S = c.dataTransfer) != null && S.files.length)) {
      c.preventDefault(), o.classList.remove("over"), tt(Array.from(c.dataTransfer.files), o.dataset.drop);
      return;
    }
    const g = c.target.closest(".day"), y = (T = c.dataTransfer) == null ? void 0 : T.getData("text/plain");
    !g || !y || (c.preventDefault(), V(ft(a, y, g.dataset.date, n())));
  });
  async function Kt() {
    const c = n();
    if (r) {
      f();
      return;
    }
    zn(a, c);
    try {
      const o = await t.bridge.getPlatformRides(), g = Wn(a, o, c);
      g.length && (l(), Z(`Added ${g.filter((y) => /ride/i.test(y.reason)).length || "new"} Ride Breakaway ride(s) to your calendar.`));
    } catch {
    }
    l(), f(), Pe();
  }
  function Jt(c) {
    Z({
      connected: "Strava connected. Bringing in your rides…",
      denied: "Strava wasn’t connected: access was declined.",
      noactivities: "Strava needs permission to read your activities. Connect again and leave “View data about your activities” checked.",
      expired: "The Strava sign-in took too long. Try Connect Strava again.",
      failed: "Strava didn’t finish connecting. Try again in a minute."
    }[c] ?? "Strava sign-in finished."), c === "connected" && (z = null, a.settings.strava && (a.settings.strava.lastSyncAt = 0), Pe(!0));
  }
  return fa(e), f(), { refresh: Kt, render: f, stravaReturn: Jt, runtime: d.runtime, get state() {
    return a;
  } };
}
const Pt = (e, t) => e > t ? e : t;
function ya(e, t) {
  return t.zone !== e.zone ? t.zone === "recovery" ? "Recovery spin" : `${re[t.zone]} instead` : t.minutes < e.minutes ? `${e.minutes - t.minutes} min shorter` : t.minutes > e.minutes ? `${t.minutes - e.minutes} min longer` : t.level < e.level ? "Easier" : "Harder";
}
const Rt = "https://fonts.googleapis.com/css2?family=Barlow+Semi+Condensed:wght@500;600;700&family=Barlow:wght@400;500;600&display=swap";
function wa(e, t = {}) {
  if (!document.querySelector(`link[href="${Rt}"]`)) {
    const u = document.createElement("link");
    u.rel = "stylesheet", u.href = Rt, document.head.append(u);
  }
  const n = document.createElement("div");
  n.id = "breakawayCoachScreen", n.hidden = !0, n.setAttribute("role", "region"), n.setAttribute("aria-label", "Breakaway Coach"), document.body.append(n);
  const s = () => {
    n.hidden = !0, document.body.classList.remove("coach-planning");
  }, r = va(n, { bridge: e, onClose: t.openOnMount ? void 0 : s, onRideStart: t.openOnMount ? void 0 : s }), a = () => {
    n.hidden = !1, document.body.classList.add("coach-planning"), r.refresh();
  };
  document.addEventListener("click", (u) => {
    u.target instanceof Element && u.target.closest("#openBreakawayCoach") && a();
  }), document.addEventListener("keydown", (u) => {
    u.key === "Escape" && !n.hidden && !n.querySelector("dialog[open]") && !t.openOnMount && s();
  }), t.openOnMount && a();
  const i = new URLSearchParams(location.search), l = i.get("strava");
  l && (i.delete("strava"), history.replaceState(history.state, "", location.pathname + (i.toString() ? `?${i}` : "") + location.hash), t.openOnMount || a(), r.stravaReturn(l));
  const d = r.runtime;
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
    close: s
  };
}
export {
  wa as mountCoach
};
