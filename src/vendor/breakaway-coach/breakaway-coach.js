const Ze = (e) => String(e).padStart(2, "0"), Pe = (e) => `${e.getFullYear()}-${Ze(e.getMonth() + 1)}-${Ze(e.getDate())}`, me = (e) => {
  const [t, n, a] = e.split("-").map(Number);
  return new Date(t, n - 1, a, 12);
}, N = (e, t) => {
  const n = me(e);
  return n.setDate(n.getDate() + t), Pe(n);
}, he = (e) => (me(e).getDay() + 6) % 7, q = (e) => N(e, -he(e)), ie = (e, t) => Math.round((me(t).getTime() - me(e).getTime()) / 864e5), Ot = () => Pe(/* @__PURE__ */ new Date()), wt = (e) => typeof e == "string" && /^\d{4}-\d{2}-\d{2}$/.test(e), _t = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], kt = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], O = (e) => {
  const t = me(e);
  return `${_t[t.getMonth()]} ${t.getDate()}`;
}, we = (e) => kt[he(e)], De = kt, Yt = {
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
}, jt = ["sweetspot", "threshold", "vo2", "anaerobic"], Se = (e) => jt.includes(e), Be = (e, t, n) => Math.max(t, Math.min(n, e)), Le = (e, t = 2) => Math.round(e * 10 ** t) / 10 ** t;
function $t(e) {
  let t = 0, n = 0;
  for (const r of e) {
    const s = r.start, o = r.end ?? r.start, i = r.end === void 0 ? 1 : 8;
    let d = 0;
    for (let p = 0; p < i; p++) {
      const m = s + (o - s) * ((p + 0.5) / i);
      d += m ** 4;
    }
    n += d / i * r.sec, t += r.sec;
  }
  const a = t ? (n / t) ** 0.25 : 0;
  return { seconds: t, if: Le(a), tss: Math.round(t / 3600 * a * a * 100) };
}
function Vt(e, t, n) {
  const a = Be(t, 1, 10);
  switch (e) {
    case "tempo":
      return { work: 10 + 2 * a, rest: 4, on: 0.8 + a * 5e-3, off: 0.6, maxWork: 100, label: "tempo" };
    case "sweetspot":
      return n === "climb" ? { work: 12 + 2 * a, rest: 6, on: 0.88 + a * 4e-3, off: 0.55, maxWork: 90, label: "sweet spot climbs at 70–75 rpm" } : { work: 8 + 2 * a, rest: 5, on: 0.88 + a * 4e-3, off: 0.55, maxWork: 90, label: "sweet spot" };
    case "threshold":
      return n === "overunder" ? { work: 3 * Math.max(2, Math.round((6 + a) / 3)), rest: 5, on: 0.95, off: 0.55, maxWork: 60, label: "over-unders (2 min 95% / 1 min 105%)" } : { work: 6 + a, rest: 5, on: 0.95 + a * 5e-3, off: 0.55, maxWork: 60, label: "threshold" };
    case "vo2":
      return { work: 2 + a * 0.2, rest: 2 + a * 0.2, on: 1.1 + a * 0.01, off: 0.5, maxWork: 24, label: "VO2 max" };
    case "anaerobic":
      return { work: 0.5 + a * 0.05, rest: 3, on: 1.35 + a * 0.015, off: 0.5, maxWork: 10, label: "anaerobic" };
    default:
      return { work: 0, rest: 0, on: 0, off: 0, maxWork: 0, label: e };
  }
}
function Gt(e, t, n, a = 0) {
  const r = Yt[e];
  return r[(Math.round(t / 15) + n + a) % r.length];
}
function j(e, t, n, a = {}) {
  t = Be(Math.round(t / 5) * 5, 20, 360), n = Le(Be(n, 1, 10), 1);
  const r = a.variant ?? "standard", s = [], o = t >= 45 ? 10 : 5, i = t >= 45 ? 5 : 3;
  let d = t - o - i;
  s.push({ sec: o * 60, start: 0.45, end: 0.7 });
  let p = "";
  if (a.opener) {
    const f = d - 9;
    s.push({ sec: Math.max(0, f) * 60, start: 0.65 });
    for (let w = 0; w < 3; w++)
      s.push({ sec: 60, start: 1.15 }), s.push({ sec: 120, start: 0.55 });
    p = "Easy spin with 3 × 1 min openers to wake the legs up before race day.";
  } else if (e === "recovery")
    s.push({ sec: d * 60, start: 0.5 }), p = "Very easy spinning to help you absorb recent training. Keep it conversational.";
  else if (e === "endurance") {
    const f = 0.63 + n * 7e-3;
    if (n >= 4 && d >= 60) {
      const w = Math.floor(d / 30);
      for (let x = 0; x < w; x++)
        s.push({ sec: 1560, start: f }), s.push({ sec: 240, start: 0.82 });
      const y = d - w * 30;
      y > 0 && s.push({ sec: y * 60, start: f }), p = `Steady aerobic riding at ${Math.round(f * 100)}% with short tempo surges every 30 minutes to build durability.`;
    } else
      s.push({ sec: d * 60, start: f }), p = `Steady aerobic riding at ${Math.round(f * 100)}% FTP. Smooth pedaling, fuel early.`;
  } else {
    const f = Vt(e, n, r);
    f.work = e === "vo2" ? Math.round(f.work * 2) / 2 : e === "anaerobic" ? Math.round(f.work * 4) / 4 : Math.round(f.work), f.rest = e === "vo2" ? f.work : f.rest, f.work > d && (f.work = Math.floor(d));
    const w = f.work + f.rest;
    let y = Math.max(1, Math.floor((d + f.rest) / w));
    y = Math.max(1, Math.min(y, Math.floor(f.maxWork / f.work)));
    for (let A = 0; A < y; A++) {
      if (r === "overunder" && e === "threshold") {
        const L = Math.max(1, Math.round(f.work / 3));
        for (let B = 0; B < L; B++)
          s.push({ sec: 120, start: 0.95 }), s.push({ sec: 60, start: 1.05 });
      } else
        s.push({ sec: Math.round(f.work * 60), start: Le(f.on) });
      A < y - 1 && s.push({ sec: Math.round(f.rest * 60), start: f.off });
    }
    const x = s.slice(1).reduce((A, L) => A + L.sec, 0) / 60, g = d - x;
    g >= 1 && s.push({ sec: Math.round(g * 60), start: 0.65 });
    const R = f.work < 1 ? `${Math.round(f.work * 60)} sec` : `${Le(f.work, 1)} min`;
    p = `${y} × ${R} ${f.label} at ${Math.round(f.on * 100)}% FTP` + (g >= 5 ? `, finishing with ${Math.round(g)} min endurance.` : ".");
  }
  s.push({ sec: i * 60, start: 0.65, end: 0.45 }), d = 0;
  const m = $t(s), u = a.opener ? "Starting Line" : Gt(e, t, Math.floor(n), r === "standard" ? 0 : 3);
  return {
    id: `${e}-${t}-${n}-${r}${a.opener ? "-op" : ""}`,
    name: u,
    zone: e,
    level: n,
    minutes: Math.round(m.seconds / 60),
    steps: s,
    if: m.if,
    tss: m.tss,
    summary: p
  };
}
function Ut(e, t) {
  const n = [], a = (r) => {
    !n.some((s) => s.id === r.id) && r.id !== e.id && n.push(r);
  };
  return a(j(e.zone, e.minutes, e.level - 1)), a(j(e.zone, e.minutes, e.level + 1)), e.minutes > 45 && a(j(e.zone, e.minutes - 30, e.level)), e.minutes + 30 <= Math.max(t, e.minutes) && a(j(e.zone, e.minutes + 30, e.level)), Se(e.zone) && a(j("endurance", e.minutes, 3)), a(j("recovery", Math.min(60, e.minutes), 1)), n;
}
const Zt = (e, t, n) => {
  let a = 0;
  for (const r of e.steps) {
    if (n < a + r.sec) {
      const s = r.end === void 0 ? r.start : r.start + (r.end - r.start) * ((n - a) / r.sec);
      return Math.round(s * t);
    }
    a += r.sec;
  }
  return 0;
}, Xt = {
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
}, Kt = {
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
}, Jt = {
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
}, Qt = {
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
function en(e, t, n) {
  return e === "event" || e === "taper" || n <= 2 ? 0 : t ? e === "base" ? 1 : 0 : e === "base" ? 2 : 1;
}
function Xe(e, t) {
  return e === "base" ? t % 2 === 0 ? Xt : Kt : e === "build" ? Jt : Qt;
}
function Fe(e, t) {
  const a = (e.movingSeconds && e.movingSeconds > 0 ? e.movingSeconds : e.duration) / 3600, r = e.source && e.source !== "CSV", s = e.weightedPower ?? (r && e.avgPower ? e.avgPower * 1.05 : null);
  if (s && s > 30) {
    const o = Math.min(1.2, s / t);
    return { tss: Math.round(a * o * o * 100), estimated: !1 };
  }
  return { tss: Math.round(a * 50), estimated: !0 };
}
function tn(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const a of e) {
    const r = Pe(new Date(a.start));
    n.set(r, (n.get(r) ?? 0) + Fe(a, t).tss);
  }
  return n;
}
function nn(e, t, n = 365) {
  let a = 0, r = 0;
  const s = 1 - Math.exp(-1 / 42), o = 1 - Math.exp(-1 / 7);
  for (let i = n; i >= 0; i--) {
    const d = e.get(N(t, -i)) ?? 0;
    a += (d - a) * s, r += (d - r) * o;
  }
  return { ctl: Math.round(a), atl: Math.round(r) };
}
function Ke(e, t, n) {
  const a = (/* @__PURE__ */ new Date(N(n, 1) + "T00:00:00")).getTime(), r = e.filter((g) => g.start < a);
  if (!r.length) return null;
  const s = tn(r, t), { ctl: o, atl: i } = nn(s, n), d = (g) => a - g * 864e5, p = r.filter((g) => g.start >= d(56)), m = r.filter((g) => g.start >= d(42)), u = Math.round(m.reduce((g, R) => g + R.duration, 0) / 3600 / 6 * 10) / 10, f = Math.round(m.reduce((g, R) => g + Fe(R, t).tss, 0) / 6), w = Math.round(Math.max(0, ...p.map((g) => (g.movingSeconds ?? g.duration) / 60))), y = Math.max(0, ...r.filter((g) => g.start >= d(120)).map((g) => g.best20minWatts ?? 0)), x = p.filter((g) => !Fe(g, t).estimated).length;
  return {
    asOf: n,
    rides: r.length,
    recentRides: p.length,
    weeklyHours: u,
    weeklyTss: f,
    ctl: o,
    atl: i,
    longestMin: w,
    ftpEstimate: y > 100 ? Math.round(y * 0.95) : null,
    powerShare: p.length ? Math.round(x / p.length * 100) / 100 : 0
  };
}
const sn = (e) => e ? Math.max(-1.5, Math.min(2, (e.ctl - 45) / 15)) : 0;
function an(e, t) {
  if (!e || t > 5) return null;
  const n = Math.max(e.weeklyTss, e.ctl * 7, 150);
  return Math.round(n * 1.08 ** (t + 1));
}
function rn(e, t) {
  return !e || t > 5 ? null : Math.round(Math.max(90, e.longestMin) * 1.12 ** (t + 1) / 5) * 5;
}
function on(e, t, n) {
  const a = q(e), r = q(t), s = Math.max(0, Math.round(ie(a, r) / 7)), o = s >= 1 ? 1 : 0;
  let i = s - o;
  const d = Math.min(5, Math.max(0, Math.ceil(i * 0.25)));
  i -= d;
  const p = Math.min(8, Math.max(0, Math.ceil(i * 0.45)));
  i -= p;
  const u = [["base", i], ["build", p], ["specialty", d], ["taper", o]], f = [];
  let w = a;
  for (const [y, x] of u)
    for (let g = 1; g <= x; g++) {
      const R = y !== "taper" && g % 4 === 0;
      f.push({ start: w, phase: y, phaseWeek: g, phaseWeeks: x, recovery: R, label: cn(y, g, x, R) }), w = N(w, 7);
    }
  for (let y = r; y <= q(n); y = N(y, 7))
    f.push({ start: y, phase: "event", phaseWeek: 1, phaseWeeks: 1, recovery: !1, label: "Race week" });
  return f;
}
const Mt = { base: "Base", build: "Build", specialty: "Specialty", taper: "Taper", event: "Race" }, ln = (e) => Mt[e];
function cn(e, t, n, a) {
  return e === "taper" ? "Taper week" : `${Mt[e]} ${t} of ${n}${a ? ", recovery" : ""}`;
}
const oe = (e, t) => e.weekOverrides[t] ?? e.availability;
function dn(e) {
  if (e.phase === "taper" || e.phase === "event") return 3;
  const t = e.phaseWeek - 1 - Math.floor((e.phaseWeek - 1) / 4), a = (e.phase === "base" ? 1.5 : e.phase === "build" ? 3 : 4.5) + t * (e.phase === "base" ? 0.6 : 0.8);
  return Math.min(9.5, e.recovery ? a - 1.5 : a);
}
function un(e) {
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
const St = (e) => e.includes("overunder") ? { variant: "overunder" } : e.includes("climb") ? { variant: "climb" } : void 0;
let pn = 0;
const qe = (e, t) => `${t}-${e}-${(++pn).toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
function pe(e, t, n, a, r, s) {
  return { id: qe(e, "ride"), date: e, plannedDate: e, kind: "ride", role: t, plannedRole: t, workout: j(n, a, r, s), status: "planned", locked: !1 };
}
function fn(e, t, n) {
  const a = oe(t, e.start), r = [0, 1, 2, 3, 4, 5, 6].map(($) => N(e.start, $));
  if (e.phase === "event") return mn(e, t, r, a);
  const s = [0, 1, 2, 3, 4, 5, 6].filter(($) => a[$] >= 30);
  if (!s.length) return [];
  const o = e.recovery ? 0.65 : e.phase === "taper" ? 0.6 : 1, i = Math.max(1, Math.min(9.5, dn(e) + (e.phase === "taper" ? 0 : sn(t.baseline)))), d = s.reduce(($, I) => $ + a[I], 0), p = s.filter(($) => $ >= 5), m = p.length ? p : s, u = s.length >= 3 && Math.max(...m.map(($) => a[$])) >= 90 ? m.reduce(($, I) => a[I] > a[$] ? I : $) : -1;
  let f = e.recovery ? 0 : e.phase === "taper" ? 1 : 2;
  !e.recovery && (e.phase === "build" || e.phase === "specialty") && s.length >= 5 && d >= 420 && (f = 3), f = Math.min(f, s.filter(($) => $ !== u).length);
  const w = [], y = s.filter(($) => $ !== u && a[$] >= 45).sort(($, I) => x(I) - x($));
  function x($) {
    return a[$] - (u >= 0 && $ === u + 1 ? 60 : 0) - ($ === 0 ? 10 : 0);
  }
  for (const $ of y) {
    if (w.length >= f) break;
    w.some((I) => Math.abs(I - $) === 1) || w.push($);
  }
  w.sort(($, I) => $ - I);
  const g = un(e), R = [], A = /* @__PURE__ */ new Map();
  if (w.forEach(($, I) => {
    const _ = g[I % g.length], G = pe(r[$], "key", _.zone, Math.min(a[$], _.cap) * o, i, _.opts);
    A.set($, G);
  }), u >= 0) {
    const $ = "endurance", I = e.phase === "base" ? 3 : e.phase === "build" ? 5 : 6;
    A.set(u, pe(r[u], "long", $, Math.min(a[u], 300) * o, e.recovery ? 2 : I));
  }
  for (const $ of s) {
    if (A.has($)) continue;
    const I = w.includes($ - 1), _ = (e.recovery || I) && I ? "recovery" : "endurance";
    A.set($, pe(r[$], _ === "recovery" ? "recovery" : "easy", _, Math.min(a[$], 75) * o, 2));
  }
  const L = en(e.phase, e.recovery, n), B = [], F = Xe(e.phase, e.phaseWeek % 2), W = ($) => {
    const I = A.get($), _ = a[$] - F.minutes;
    return w.includes($) || $ === u ? _ >= 60 : _ >= 0 || I !== void 0 && _ >= -15;
  }, le = [...w, ...s.filter(($) => !w.includes($) && $ !== u), u];
  for (const $ of le) {
    if (B.length >= L) break;
    $ < 0 || !W($) || w.includes($ + 1) || B.some((I) => Math.abs(I - $) <= 1) || B.push($);
  }
  return B.forEach(($, I) => {
    const _ = Xe(e.phase, I + e.phaseWeek % 2);
    R.push({ id: qe(r[$], "str"), date: r[$], plannedDate: r[$], kind: "strength", role: "easy", strength: _, status: "planned", locked: !1 });
    const G = A.get($);
    if (G != null && G.workout) {
      const ae = a[$] - _.minutes;
      ae < 30 ? A.delete($) : ae < G.workout.minutes && (G.workout = j(G.workout.zone, ae, G.workout.level, St(G.workout.id)));
    }
  }), [...A.values(), ...R].sort(($, I) => $.date.localeCompare(I.date));
}
function mn(e, t, n, a) {
  const r = [], { start: s, end: o, name: i } = t.event;
  return n.forEach((d, p) => {
    if (d >= s && d <= o) {
      const f = ie(s, d) + 1;
      r.push({ id: qe(d, "evt"), date: d, plannedDate: d, kind: "event", role: "key", eventLabel: `${i}, day ${f}`, status: "planned", locked: !0 });
      return;
    }
    if (d > o) return;
    const m = ie(d, s), u = Math.max(30, Math.min(a[p] || 45, 60));
    m === 1 ? r.push(pe(d, "opener", "endurance", 40, 2, { opener: !0 })) : m === 3 ? r.push(pe(d, "key", "vo2", Math.min(u, 50), 2)) : m >= 4 && a[p] >= 30 && r.push(pe(d, "easy", "endurance", Math.min(u, 45), 2));
  }), r;
}
function hn(e, t, n) {
  if (n < 0) return;
  const a = e.filter((d) => d.kind === "ride" && d.workout && d.role !== "opener"), r = rn(t.baseline, n), s = (d, p) => {
    const m = d.workout;
    p < m.minutes && (d.workout = j(m.zone, p, m.level, St(m.id)));
  };
  if (r)
    for (const d of a) d.role === "long" && s(d, r);
  const o = an(t.baseline, n);
  if (!o) return;
  const i = () => a.reduce((d, p) => d + p.workout.tss, 0);
  for (const d of [["easy", "recovery", "long"], ["key"]]) {
    const p = i() - o;
    if (p <= 0) return;
    const m = a.filter((w) => d.includes(w.role)), u = m.reduce((w, y) => w + y.workout.tss, 0);
    if (!u) continue;
    const f = Math.max(0.45, 1 - p / u);
    for (const w of m) s(w, Math.max(w.role === "key" ? 45 : 30, Math.round(w.workout.minutes * f / 5) * 5));
  }
}
function Tt(e, t) {
  const n = on(e.planStart, e.event.start, e.event.end), a = q(t), r = q(e.event.start), s = [];
  for (const o of n) {
    if (o.start < a) continue;
    const i = Math.round(ie(o.start, r) / 7), d = fn(o, e, i).filter((p) => p.date >= t || p.kind === "event");
    e.baseline && o.phase !== "event" && hn(d, e, Math.round(ie(q(e.baseline.asOf), o.start) / 7)), s.push(...d);
  }
  return { weeks: n, items: s };
}
function gn(e, t) {
  const { weeks: n, items: a } = Tt(e, e.planStart > t ? e.planStart : t);
  return { version: 5, settings: e, weeks: n, items: a, checkIns: [], changes: [] };
}
function $e(e, t) {
  const n = e.items.filter((o) => o.date < t || o.locked || o.status === "done" || o.kind === "outside"), { weeks: a, items: r } = Tt(e.settings, t), s = r.filter((o) => o.kind === "event" ? !n.some((i) => i.kind === "event" && i.date === o.date) : !n.some((i) => i.date === o.date && i.locked && (i.kind === o.kind || i.kind === "outside" && o.kind === "ride")));
  return { ...e, weeks: a, items: [...n, ...s].sort((o, i) => o.date.localeCompare(i.date)) };
}
const vn = { name: "Oregon Trail Gravel Grinder", start: "2027-07-07", end: "2027-07-11", miles: 300, climbPerDayFt: 4e3 }, Je = { name: "Stage race", start: "2027-06-11" }, Qe = (e) => ({
  ftp: 280,
  // Mon off, Tue 75, Wed 60, Thu 75, Fri off, Sat 150, Sun 120 → 8 h max
  availability: [0, 75, 60, 75, 0, 150, 120],
  weekOverrides: {},
  // A neutral starting goal; first-time setup asks for the real one.
  event: { name: "My goal event", start: N(e, 112), end: N(e, 112), miles: 0, climbPerDayFt: 0 },
  planStart: e
}), ee = { classic: "Classic", cyclequest: "Cycle Quest", pedalkin: "Spindlkin" };
function Ne(e) {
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
const Ee = (e, t) => e.mode ?? Ne(e).mode, U = (e) => {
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
  return e.kind === "ride" && !!e.workout && Se(e.workout.zone);
}
const ve = (e, t) => e.items.filter((n) => n.date === t && (n.kind === "ride" || n.kind === "outside" || n.kind === "event") && n.status !== "skipped"), ne = (e, t) => ve(e, t).some(ge), et = (e, t) => !e.locked && e.status === "planned" && e.date >= t && e.kind === "ride";
function se(e, t, n, a) {
  const r = { itemId: t.id, date: t.date, before: n, after: U(t), reason: a, at: Date.now() };
  return e.changes.unshift(r), e.changes.splice(60), r;
}
function tt(e, t, n) {
  const a = U(t);
  return t.workout = j("endurance", t.workout.minutes, 3), t.role = "easy", se(e, t, a, n);
}
function nt(e, t, n, a) {
  const r = e.items.find((m) => m.id === t);
  if (!r || r.date === n || r.status !== "planned" || r.kind === "event" || r.kind === "outside") return [];
  if (n < a) return [];
  const s = r.date, o = [], i = `${U(r)} on ${O(s)}`, d = e.items.find((m) => m.date === n && m.kind === r.kind && m.status === "planned" && m.id !== t);
  if (d) {
    const m = `${U(d)} on ${O(n)}`;
    d.date = s, o.push(se(e, d, m, `Swapped to ${O(s)} to make room for your move.`));
  }
  r.date = n, r.locked = !0, o.push(se(e, r, i, `You moved this to ${O(n)}.`));
  const p = /* @__PURE__ */ new Set([q(s), q(n)]);
  return o.push(...Te(e, [...p], a)), o;
}
function st(e, t, n, a, r = "You swapped this workout.") {
  const s = e.items.find((i) => i.id === t);
  if (!s || s.kind !== "ride" || s.status !== "planned") return [];
  const o = U(s);
  return s.workout = n, s.role = Se(n.zone) ? "key" : "easy", s.locked = !0, [se(e, s, o, r), ...Te(e, [q(s.date)], a)];
}
function yn(e, t, n, a) {
  const r = e.items.find((s) => s.id === t);
  return r ? (r.status = n, n === "skipped" ? Te(e, [q(r.date)], a) : []) : [];
}
function Te(e, t, n) {
  const a = [];
  for (const r of t.sort()) {
    const s = [0, 1, 2, 3, 4, 5, 6].map((m) => N(r, m)), o = e.items.filter((m) => m.date >= r && m.date <= s[6]), i = e.items.filter((m) => m.plannedDate >= r && m.plannedDate <= s[6] && m.kind === "ride" && m.plannedRole === "key").length, d = o.filter((m) => m.kind !== "strength" && ge(m)), p = Math.max(i, d.filter((m) => m.locked || m.kind === "event" || m.kind === "outside" || m.status === "done").length);
    if (d.length > p) {
      const m = d.filter((u) => et(u, n)).sort((u, f) => f.date.localeCompare(u.date)).slice(0, d.length - p);
      for (const u of m) a.push(tt(e, u, `This week already had ${p} hard session${p === 1 ? "" : "s"}, so this one became endurance.`));
    }
    for (let m = -1; m < 7; m++) {
      const u = N(r, m), f = N(u, 1);
      if (f < n || !ne(e, u) || !ne(e, f)) continue;
      const w = [...ve(e, f), ...ve(e, u)].find((x) => ge(x) && et(x, n));
      if (!w) continue;
      const y = bn(e, w, s, n);
      a.push(y ?? tt(e, w, "Changed to endurance so you don’t have two hard days in a row."));
    }
    for (const m of o.filter((u) => u.kind === "strength" && u.status === "planned" && u.date >= n))
      if (ne(e, N(m.date, 1))) {
        const u = "Heads-up: lifting the day before a hard ride can blunt it. Consider moving one of them.";
        e.changes.some((f) => f.itemId === m.id && f.reason === u && f.date === m.date) || a.push(se(e, m, U(m), u));
      }
  }
  return a;
}
function bn(e, t, n, a) {
  const r = oe(e.settings, n[0]), s = t.workout.minutes, o = t.date;
  for (const i of n) {
    if (i < a || i === o || r[he(i)] < Math.min(s, 60)) continue;
    const d = ve(e, i);
    if (d.some((f) => ge(f) || f.locked || f.status !== "planned" || f.kind !== "ride" || f.role === "long")) continue;
    const p = oe(e.settings, q(o))[he(o)];
    if (d.some((f) => {
      var w;
      return (((w = f.workout) == null ? void 0 : w.minutes) ?? 0) > p + 5;
    })) continue;
    t.date = i;
    const m = !ne(e, N(i, -1)) && !ne(e, N(i, 1));
    if (t.date = o, !m) continue;
    const u = `${U(t)} on ${O(o)}`;
    for (const f of d)
      f.date = o;
    return t.date = i, se(e, t, u, `Moved to ${O(i)} so there’s an easy day between hard sessions${d.length ? " (swapped with the easy ride)" : ""}.`);
  }
  return null;
}
function wn(e, t, n) {
  var o, i;
  const a = e.items.find((d) => d.id === t);
  if (!a || a.status !== "missed" || a.kind === "event" || a.kind === "outside") return [];
  const r = a.kind === "ride" && ge({ ...a, status: "planned" }), s = ((o = a.workout) == null ? void 0 : o.minutes) ?? ((i = a.strength) == null ? void 0 : i.minutes) ?? 45;
  for (let d = 0; d < 7; d++) {
    const p = N(n, d);
    if (oe(e.settings, q(p))[he(p)] < Math.min(s, 45)) continue;
    if (a.kind === "strength") {
      if (e.items.some((f) => f.date === p && f.kind === "strength" && f.status === "planned") || ne(e, N(p, 1))) continue;
    } else if (ne(e, p) || ve(e, p).some((f) => f.locked || f.status !== "planned") || r && (ne(e, N(p, -1)) || ne(e, N(p, 1)))) continue;
    const m = `${U(a)} on ${O(a.date)} (missed)`, u = [];
    if (a.kind === "ride") for (const f of ve(e, p)) {
      const w = U(f);
      f.status = "skipped", u.push(se(e, f, w, `Replaced by your rescheduled ${a.workout.name}.`));
    }
    return a.date = p, a.status = "planned", a.locked = !0, u.push(se(e, a, m, `Rescheduled to ${O(p)}.`)), [...u, ...Te(e, [q(p)], n)];
  }
  return [];
}
function kn(e, t) {
  const n = e.filter((a) => a.date < t && a.restingHr).slice(-14).map((a) => a.restingHr);
  return n.length >= 3 ? n.reduce((a, r) => a + r, 0) / n.length : void 0;
}
function at(e, t = []) {
  let n = 0;
  const a = [], r = (i, d) => {
    n += i, a.push(d);
  };
  e.bodyBattery < 25 ? r(3, `Body Battery is very low (${e.bodyBattery})`) : e.bodyBattery < 45 && r(1, `Body Battery is low (${e.bodyBattery})`), e.sleepScore < 50 ? r(2, `Sleep score is poor (${e.sleepScore})`) : e.sleepScore < 65 && r(1, `Sleep score is fair (${e.sleepScore})`), e.hrvStatus === "poor" ? r(3, "HRV status is Poor") : e.hrvStatus === "low" ? r(2, "HRV status is Low") : e.hrvStatus === "unbalanced" && r(1, "HRV status is Unbalanced");
  const s = kn(t, e.date);
  s && e.restingHr && e.restingHr - s >= 7 ? r(2, `Resting HR is ${Math.round(e.restingHr - s)} bpm above your usual`) : s && e.restingHr && e.restingHr - s >= 4 && r(1, `Resting HR is a little high (+${Math.round(e.restingHr - s)})`), e.feel <= 1 ? r(3, "You feel awful") : e.feel === 2 && r(1, "You feel below par");
  const o = n >= 4 ? "red" : n >= 2 ? "yellow" : "green";
  return a.length || a.push("Everything looks normal"), { level: o, reasons: a, score: n };
}
function rt(e, t) {
  if (!(e != null && e.workout) || e.status !== "planned" || t.level === "green" || e.locked) return null;
  const n = e.workout;
  return t.level === "red" ? n.zone === "recovery" ? null : { workout: j("recovery", Math.min(45, n.minutes), 1), why: "Several recovery signals are off. Swap to an easy spin today; Coach will keep the week balanced." } : Se(n.zone) ? { workout: j(n.zone, n.minutes, Math.max(1, n.level - 1.5)), why: "Some signals are a bit low. Same workout type, easier version." } : n.minutes > 60 ? { workout: j(n.zone, Math.max(45, n.minutes - 30), n.level), why: "Some signals are a bit low. Shorter ride today." } : null;
}
const $n = { 1: 0.5, 2: 0.6, 3: 0.68, 4: 0.75, 5: 0.82, 6: 0.88, 7: 0.93, 8: 0.98, 9: 1.03, 10: 1.08 };
function Mn(e, t, n, a) {
  const r = n ? Math.min(1.2, n * 1.06 / t) : $n[Math.round(a ?? 4)] ?? 0.75;
  return Math.round(e / 60 * r * r * 100);
}
function xt(e, t, n) {
  const a = Mn(t.minutes, e.settings.ftp, t.avgPower, t.rpe), r = {
    id: `out-${t.startedAt ?? Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    date: t.date,
    plannedDate: t.date,
    kind: "outside",
    role: "easy",
    status: "done",
    locked: !0,
    actual: { minutes: Math.round(t.minutes), tss: a, avgPower: t.avgPower, source: t.source ?? "manual", name: t.name || "Outside ride", startedAt: t.startedAt }
  };
  e.items.push(r);
  const s = [], o = e.items.find((p) => p.date === t.date && p.kind === "ride" && p.status === "planned");
  if (o != null && o.workout) {
    const p = U(o), m = a >= o.workout.tss * 0.7;
    o.status = m ? "done" : "skipped", s.push({
      itemId: o.id,
      date: t.date,
      before: p,
      after: m ? "Completed by your ride" : "Replaced by your ride",
      reason: m ? `Your ride (${a} TSS) covered the planned ${o.workout.tss} TSS.` : `Your ride counts instead (${a} TSS vs ${o.workout.tss} planned).`,
      at: Date.now()
    });
  }
  const i = N(t.date, 1);
  if ((ge(r) || (o != null && o.workout ? a >= o.workout.tss * 1.4 && a >= 100 : a >= 120)) && i >= n) {
    const p = e.items.find((m) => m.date === i && m.kind === "ride" && m.status === "planned" && !m.locked && m.workout && Se(m.workout.zone));
    if (p) {
      const m = U(p);
      p.workout = j("endurance", Math.min(p.workout.minutes, 75), 2), p.role = "easy", s.push({ itemId: p.id, date: i, before: m, after: U(p), reason: `Your ride on the ${t.date.slice(8)} was a big day (${a} TSS), so tomorrow is easier.`, at: Date.now() });
    }
  }
  return e.changes.unshift(...s), s.push(...Te(e, [q(t.date), q(i)], n)), s;
}
function Sn(e, t, n) {
  const a = [], r = N(n, -21);
  for (const s of t) {
    if (!s || s.elapsed < 600) continue;
    const o = Pe(new Date(s.start));
    o < r || o > n || e.items.some((d) => {
      var p;
      return ((p = d.actual) == null ? void 0 : p.startedAt) && Math.abs(d.actual.startedAt - s.start) < 15 * 6e4;
    }) || a.push(...xt(e, { date: o, minutes: s.elapsed / 60, avgPower: s.avgPower ?? void 0, name: s.name || "Ride Breakaway ride", source: s.mode ?? "classic", startedAt: s.start }, n));
  }
  return a;
}
function Tn(e, t) {
  const n = [];
  for (const a of e.items)
    a.status === "planned" && a.date < t && (a.kind === "ride" || a.kind === "strength") && (a.status = "missed", n.push(a));
  return n;
}
const Et = "breakaway.coach5.state", xn = "breakaway.coach.profile.v1", Ct = (e) => {
  try {
    return JSON.parse(localStorage.getItem(e) || "null");
  } catch {
    return null;
  }
};
function En(e) {
  var a;
  const t = Ct(Et);
  if (!(t && t.version === 5 && Array.isArray(t.items) && t.settings && wt(t.settings.planStart))) return null;
  t.checkIns ?? (t.checkIns = []), t.changes ?? (t.changes = []), (a = t.settings).weekOverrides ?? (a.weekOverrides = {});
  const n = t.settings.event;
  return (n == null ? void 0 : n.name) === Je.name && n.start === Je.start ? (t.settings.event = { ...vn }, $e(t, e)) : t;
}
function Cn() {
  const e = Ct(xn);
  return e && typeof e.ftp == "number" && e.ftp >= 80 && e.ftp <= 550 ? Math.round(e.ftp) : void 0;
}
function ot(e, t) {
  return gn({ ...e, planStart: t }, t);
}
function Ln(e) {
  try {
    return localStorage.setItem(Et, JSON.stringify(e)), !0;
  } catch {
    return !1;
  }
}
const ye = (e) => typeof e == "number" && Number.isFinite(e), xe = (e) => {
  if (e == null || e === "") return null;
  const t = Number(e);
  return ye(t) ? t : null;
}, H = (e, t = 1e8) => {
  const n = xe(e);
  return n !== null && n >= 0 && n <= t ? n : null;
}, K = (e, t = 1e8) => {
  const n = xe(e);
  return n !== null && n > 0 && n <= t ? n : null;
}, Re = (e) => {
  if (e instanceof Date) return Number.isFinite(e.getTime()) ? e.getTime() : null;
  if (typeof e == "number") return Number.isFinite(e) && e > 1e11 ? e : null;
  if (typeof e != "string" || !e.trim()) return null;
  const t = Date.parse(e);
  return Number.isFinite(t) ? t : null;
};
function it(...e) {
  for (const t of e) {
    const n = xe(t);
    if (n !== null) return n;
  }
  return null;
}
function Oe(e) {
  const t = String(e ?? "").trim().toLowerCase().replace(/[\s_-]/g, "");
  return ["ride", "cycling", "biking", "2", "virtualride", "virtualcycling", "ebikeride", "mountainbikeride", "gravelride", "handcycle", "velomobile", "e-mountainbikeride", "emtbride"].includes(t);
}
function Pn(e) {
  return typeof e == "string" && e.trim() ? e.trim().slice(0, 120) : "Cycling activity";
}
function Rn(e) {
  const t = H(e.weightedPower, 2500), n = K(e.duration, 7 * 86400), a = Re(e.start);
  if (a === null || a < 9466848e5 || a > Date.now() + 864e5 || n === null || n < 60) throw Error("Invalid ride date or duration.");
  if (!["FIT", "TCX", "GPX", "CSV"].includes(e.source)) throw Error("Unknown recording format.");
  const r = H(e.avgPower, 2500), s = H(e.avgHeartRate, 240), o = H(e.avgCadence, 250), i = H(e.best20minWatts, 2e3), d = H(e.distanceMeters, 1e7), p = H(e.elevationMeters, 1e5), m = K(e.movingSeconds, 7 * 86400);
  return {
    key: e.stravaId ? "strava:" + e.stravaId : "ride:" + Math.round(a / 1e3) + ":" + Math.round(n),
    stravaId: e.stravaId ? String(e.stravaId).slice(0, 30) : null,
    name: Pn(e.name),
    start: a,
    duration: Math.round(n),
    movingSeconds: m === null ? null : Math.round(Math.min(n, m)),
    distanceMeters: d,
    elevationMeters: p,
    avgPower: r,
    avgHeartRate: s,
    avgCadence: o,
    best20minWatts: i,
    source: e.source,
    indoor: !!e.indoor,
    weightedPower: t && t > 0 ? t : null
  };
}
function _e(e, t) {
  return Rn({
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
    const a = Re(e[n]);
    if (a !== null) return a;
  }
  return null;
}
function Lt(e) {
  let t = [], n = 0, a = 0, r = 0, s = 0;
  for (let o = 1; o < e.length; o++) {
    const i = e[o - 1], d = e[o], p = (d.t - i.t) / 1e3;
    if (!(!ye(p) || p <= 0)) {
      if (p > 10) {
        t = [], n = 0, a = 0, r = 0;
        continue;
      }
      if (!(!ye(i.power) || i.power < 0 || i.power > 2e3)) {
        for (t.push({ duration: p, power: i.power }), a += p, r += p * i.power; a > 1200 && n < t.length; ) {
          const m = t[n], u = a - 1200;
          m.duration <= u + 1e-8 ? (a -= m.duration, r -= m.duration * m.power, n++) : (m.duration -= u, a -= u, r -= u * m.power);
        }
        n > 200 && (t = t.slice(n), n = 0), a >= 1199.9 && (s = Math.max(s, r / a));
      }
    }
  }
  return s > 0 ? Math.round(s) : null;
}
function An(e, t = "Activity.fit", n, a = null) {
  var F;
  const r = e.sessions || e.sessionMesgs || (e.session ? [e.session] : []), s = Array.isArray(r) ? r[0] : null;
  if (!s) throw Error("FIT activity has no session.");
  const o = s.sport ?? e.sport ?? ((F = e.file_id) == null ? void 0 : F.sport);
  if (!Oe(o)) throw Error("Not a cycling activity.");
  const i = e.records || e.recordMesgs || [], d = Array.isArray(i) ? i : [];
  if (d.length > 16e4) throw Error("FIT activity has too many samples.");
  const p = ue(s, "start_time", "startTime") ?? ue(e, "start_time", "startTime") ?? (d.length ? ue(d[0], "timestamp") : null), m = ue(s, "timestamp") ?? (d.length ? ue(d[d.length - 1], "timestamp") : null), u = it(s.total_elapsed_time, s.totalElapsedTime, s.total_timer_time, s.totalTimerTime), f = u && u > 0 ? u : p !== null && m !== null ? (m - p) / 1e3 : 0, w = d.map((W) => ({ t: ue(W, "timestamp") ?? NaN, power: it(W.power, W.watts) ?? NaN })).filter((W) => ye(W.t));
  let y = 0, x = 0, g = 0, R = 0, A = 0, L = 0;
  for (const W of d) {
    const le = H(W.power ?? W.watts, 2500);
    le !== null && (y += le, x++);
    const $ = K(W.heart_rate ?? W.heartRate, 240);
    $ !== null && (g += $, R++);
    const I = K(W.cadence, 250);
    I !== null && (A += I, L++);
  }
  const B = String(s.sub_sport ?? s.subSport ?? "").toLowerCase();
  return _e("FIT", {
    name: n || t,
    start: p ?? 0,
    duration: f,
    stravaId: a,
    indoor: /indoor|virtual|trainer/.test(B),
    movingSeconds: K(s.total_timer_time ?? s.totalTimerTime, 7 * 86400),
    distanceMeters: H(s.total_distance ?? s.totalDistance, 1e7),
    elevationMeters: H(s.total_ascent ?? s.totalAscent, 1e5),
    avgPower: H(s.avg_power ?? s.avgPower, 2500) ?? (x ? y / x : null),
    avgHeartRate: K(s.avg_heart_rate ?? s.avgHeartRate, 240) ?? (R ? g / R : null),
    avgCadence: K(s.avg_cadence ?? s.avgCadence, 250) ?? (L ? A / L : null),
    best20minWatts: Lt(w)
  });
}
const Ce = (e, t) => Array.from(e.getElementsByTagNameNS("*", t));
function te(e, ...t) {
  var n;
  for (const a of t) {
    const r = e.getElementsByTagNameNS("*", a)[0];
    if ((n = r == null ? void 0 : r.textContent) != null && n.trim()) return r.textContent.trim();
  }
  return null;
}
function Dn(e, ...t) {
  const n = te(e, ...t);
  return n ? Re(n) : null;
}
const lt = (e) => e === null ? null : xe(e);
function In(e, t) {
  if (e.lat === null || e.lon === null || t.lat === null || t.lon === null) return 0;
  const n = Math.PI / 180, a = (t.lat - e.lat) * n, r = (t.lon - e.lon) * n, s = Math.sin(a / 2) ** 2 + Math.cos(e.lat * n) * Math.cos(t.lat * n) * Math.sin(r / 2) ** 2;
  return 12742e3 * Math.asin(Math.min(1, Math.sqrt(s)));
}
function Bn(e, t = "Activity.gpx", n, a = null) {
  var A;
  if (/<!DOCTYPE|<!ENTITY/i.test(e)) throw Error("XML DTD or entity declarations are not supported.");
  const r = new DOMParser().parseFromString(e, "application/xml");
  if (!r.documentElement || Ce(r.documentElement, "parsererror").length) throw Error("Invalid activity XML.");
  const s = /\.tcx$/i.test(t), o = Ce(r.documentElement, s ? "Trackpoint" : "trkpt");
  if (o.length < 2 || o.length > 16e4) throw Error("Activity needs timestamped ride samples.");
  if (s) {
    const L = Ce(r.documentElement, "Activity");
    if (L.length !== 1 || !Oe(L[0].getAttribute("Sport"))) throw Error("Not a single cycling TCX activity.");
  }
  const i = [];
  for (const L of o) {
    const B = Dn(L, s ? "Time" : "time");
    if (B === null) continue;
    const F = s ? Ce(L, "Position")[0] : null;
    i.push({
      t: B,
      hr: K(te(L, "HeartRateBpm", "Value", "hr"), 240),
      power: H(te(L, "Watts", "watts", "PowerInWatts", "power"), 2500) ?? NaN,
      cad: K(te(L, "Cadence", "cad", "RunCadence"), 250),
      ele: xe(te(L, "AltitudeMeters", "ele")),
      distance: H(te(L, "DistanceMeters", "distance"), 1e7),
      lat: lt(s ? F ? te(F, "LatitudeDegrees") : null : L.getAttribute("lat")),
      lon: lt(s ? F ? te(F, "LongitudeDegrees") : null : L.getAttribute("lon"))
    });
  }
  if (i.length < 2) throw Error("No timestamped GPS/trackpoint data.");
  i.sort((L, B) => L.t - B.t);
  let d = 0, p = 0;
  for (let L = 1; L < i.length; L++) {
    const B = i[L - 1], F = i[L], W = F.distance !== null && B.distance !== null && F.distance >= B.distance ? F.distance - B.distance : In(B, F);
    W >= 0 && W < 5e3 && (d += W), B.ele !== null && F.ele !== null && F.ele > B.ele && F.ele - B.ele < 200 && (p += F.ele - B.ele);
  }
  const m = (i[i.length - 1].t - i[0].t) / 1e3;
  let u = 0, f = 0, w = 0, y = 0, x = 0, g = 0;
  for (const L of i)
    ye(L.power) && (u += L.power, f++), L.hr !== null && (w += L.hr, y++), L.cad !== null && (x += L.cad, g++);
  const R = te(r.documentElement, "name");
  return _e(s ? "TCX" : "GPX", {
    name: n || R || t,
    start: i[0].t,
    duration: m,
    stravaId: a,
    distanceMeters: d || ((A = i.at(-1)) == null ? void 0 : A.distance) || null,
    elevationMeters: p || null,
    movingSeconds: null,
    avgPower: f ? u / f : null,
    avgHeartRate: y ? w / y : null,
    avgCadence: g ? x / g : null,
    best20minWatts: Lt(i.filter((L) => ye(L.power)).map((L) => ({ t: L.t, power: L.power })))
  });
}
function Fn(e, t = 1e5) {
  var o;
  if (e.length > 32 * 1024 * 1024) throw Error("CSV index is too large.");
  const n = [];
  let a = [], r = "", s = !1;
  for (let i = 0; i < e.length; i++) {
    const d = e[i];
    if (d === '"')
      s && e[i + 1] === '"' ? (r += '"', i++) : s = !s;
    else if (d === "," && !s)
      a.push(r), r = "";
    else if ((d === `
` || d === "\r") && !s) {
      if (d === "\r" && e[i + 1] === `
` && i++, a.push(r), r = "", a.some((p) => p.trim()) && n.push(a), a = [], n.length > t) throw Error("Too many activities in CSV.");
    } else r += d;
  }
  if (s) throw Error("Unclosed quoted field in CSV.");
  return a.push(r), a.some((i) => i.trim()) && n.push(a), (o = n[0]) != null && o[0] && (n[0][0] = n[0][0].replace(/^\uFEFF/, "")), n;
}
function Nn(e) {
  const t = Fn(e), n = (t.shift() || []).map((s) => s.toLowerCase().replace(/\s/g, "").replace(/[^a-z0-9]/g, "")), a = (s, ...o) => {
    for (const i of o) {
      const d = n.indexOf(i);
      if (d >= 0) return s[d] || "";
    }
    return "";
  }, r = [];
  for (const s of t) {
    if (!Oe(a(s, "activitytype", "type", "sporttype"))) continue;
    const o = Re(a(s, "activitydate", "startdate", "startdatetime"));
    if (o === null) continue;
    const i = K(a(s, "elapsedtime", "movingtime"), 7 * 86400);
    if (i !== null)
      try {
        const d = a(s, "activityid") || null, p = a(s, "filename") || null, m = _e("CSV", {
          name: a(s, "activityname", "name") || "Ride",
          start: o,
          duration: i,
          stravaId: d,
          indoor: /virtual/.test(a(s, "activitytype", "type").toLowerCase()),
          movingSeconds: K(a(s, "movingtime"), 7 * 86400),
          distanceMeters: H(a(s, "distance"), 1e7),
          elevationMeters: H(a(s, "elevationgain"), 1e5),
          avgPower: H(a(s, "averagewatts", "avgpower"), 2500),
          avgHeartRate: H(a(s, "averageheartrate"), 240),
          avgCadence: H(a(s, "averagecadence"), 250),
          // Strava may calculate Average Watts without a power meter; Weighted Average Power is only present with measured power.
          weightedPower: H(a(s, "weightedaveragepower"), 2500)
        });
        r.push({ ride: m, file: p });
      } catch {
      }
  }
  return r;
}
function Wn(e, t) {
  if (e.stravaId && t.stravaId && e.stravaId === t.stravaId) return !0;
  const n = Math.min(300, Math.max(90, Math.min(e.duration, t.duration) * 0.07));
  return Math.abs(e.start - t.start) > 12e4 || Math.abs(e.duration - t.duration) > n ? !1 : e.distanceMeters !== null && t.distanceMeters !== null ? Math.abs(e.distanceMeters - t.distanceMeters) <= Math.max(500, Math.min(e.distanceMeters, t.distanceMeters) * 0.08) : !0;
}
const ct = (e) => ({ FIT: 4, TCX: 3, GPX: 2, CSV: 1 })[e];
function zn(e, t) {
  const n = (o) => [o.avgPower, o.best20minWatts, o.avgHeartRate, o.avgCadence, o.distanceMeters, o.elevationMeters].filter((i) => i !== null).length, a = n(t) > n(e) || n(t) === n(e) && ct(t.source) > ct(e.source), r = a ? t : e, s = a ? e : t;
  return {
    ...r,
    key: e.key,
    stravaId: e.stravaId ?? t.stravaId,
    name: e.source === "CSV" && e.name !== "Ride" ? e.name : r.name,
    avgPower: r.avgPower ?? s.avgPower,
    avgHeartRate: r.avgHeartRate ?? s.avgHeartRate,
    avgCadence: r.avgCadence ?? s.avgCadence,
    best20minWatts: r.best20minWatts ?? s.best20minWatts,
    distanceMeters: r.distanceMeters ?? s.distanceMeters,
    elevationMeters: r.elevationMeters ?? s.elevationMeters,
    movingSeconds: r.movingSeconds ?? s.movingSeconds,
    weightedPower: r.weightedPower ?? s.weightedPower ?? null
  };
}
function Pt(e, t) {
  const n = [...e];
  let a = 0, r = 0, s = 0;
  for (const o of t) {
    const i = n.findIndex((d) => Wn(d, o));
    if (i >= 0) {
      s++;
      const d = zn(n[i], o);
      JSON.stringify(d) !== JSON.stringify(n[i]) && (n[i] = d, r++);
    } else
      n.push(o), a++;
  }
  return n.sort((o, i) => i.start - o.start), { rides: n, added: a, updated: r, duplicates: s };
}
let Hn = "/coach-fit-decoder.js";
const qn = "breakaway-coach5-history", be = "rides", On = 1, Rt = 600 * 1024 * 1024, fe = 32 * 1024 * 1024, dt = 32 * 1024 * 1024, We = 1e4, ze = new TextDecoder("utf-8", { fatal: !1 });
function At() {
  return new Promise((e, t) => {
    if (!("indexedDB" in window)) {
      t(Error("This browser does not support local history storage."));
      return;
    }
    const n = indexedDB.open(qn, On);
    n.onupgradeneeded = () => {
      n.result.objectStoreNames.contains(be) || n.result.createObjectStore(be, { keyPath: "key" });
    }, n.onsuccess = () => e(n.result), n.onerror = () => t(n.error || Error("Could not open local history database."));
  });
}
async function ut() {
  const e = await At();
  try {
    return await new Promise((t, n) => {
      const a = e.transaction(be, "readonly"), r = a.objectStore(be).getAll();
      r.onsuccess = () => t(r.result.sort((s, o) => o.start - s.start)), r.onerror = () => n(r.error || Error("Could not read history."));
    });
  } finally {
    e.close();
  }
}
async function _n(e) {
  if (!e.length) return;
  if (e.length > 15e3) throw Error("Local activity limit reached. Contact support before importing more rides.");
  const t = await At();
  try {
    return await new Promise((n, a) => {
      const r = t.transaction(be, "readwrite"), s = r.objectStore(be);
      s.clear();
      for (const o of e) s.put(o);
      r.oncomplete = () => n(), r.onerror = () => a(r.error || Error("Could not save imported activities.")), r.onabort = () => a(r.error || Error("Activity import was rolled back."));
    });
  } finally {
    t.close();
  }
}
function J(e, t) {
  if (t < 0 || t + 2 > e.byteLength) throw Error("Truncated ZIP file.");
  return e.getUint16(t, !0);
}
function Q(e, t) {
  if (t < 0 || t + 4 > e.byteLength) throw Error("Truncated ZIP file.");
  return e.getUint32(t, !0);
}
function Yn(e) {
  if (e.byteLength > Rt) throw Error("This archive exceeds the 600 MB preview limit. Import smaller batches of FIT, TCX, or GPX files.");
  const t = new DataView(e.buffer, e.byteOffset, e.byteLength);
  let n = -1;
  for (let d = e.length - 22; d >= Math.max(0, e.length - 22 - 65535); d--)
    if (Q(t, d) === 101010256 && d + 22 + J(t, d + 20) <= e.length) {
      n = d;
      break;
    }
  if (n < 0) throw Error("Not a valid ZIP archive or its directory is missing.");
  const a = J(t, n + 10), r = Q(t, n + 12), s = Q(t, n + 16);
  if (a === 65535 || s === 4294967295 || r === 4294967295 || J(t, n + 4) !== 0) throw Error("Multi-disk or ZIP64 archives are not supported in this preview.");
  if (a > We || s + r > e.length) throw Error("ZIP directory exceeds safe limits.");
  const o = [];
  let i = s;
  for (let d = 0; d < a; d++) {
    if (Q(t, i) !== 33639248) throw Error("Invalid ZIP directory entry.");
    const p = J(t, i + 8), m = J(t, i + 10), u = Q(t, i + 16), f = Q(t, i + 20), w = Q(t, i + 24), y = J(t, i + 28), x = J(t, i + 30), g = J(t, i + 32), R = Q(t, i + 42), A = i + 46 + y + x + g;
    if (A > e.length) throw Error("Truncated ZIP entry.");
    const L = ze.decode(e.subarray(i + 46, i + 46 + y));
    if (i = A, R === 4294967295) continue;
    if (Q(t, R) !== 67324752) throw Error("Invalid ZIP member offset.");
    const B = R + 30 + J(t, R + 26) + J(t, R + 28);
    if (B + f > e.length) throw Error("Truncated ZIP member data.");
    o.push({ name: L, compressed: f, expanded: w, method: m, crc: u, start: B, encrypted: !!(p & 1) });
  }
  return o;
}
const jn = (() => {
  const e = new Uint32Array(256);
  for (let t = 0; t < 256; t++) {
    let n = t;
    for (let a = 0; a < 8; a++) n = n & 1 ? 3988292384 ^ n >>> 1 : n >>> 1;
    e[t] = n >>> 0;
  }
  return e;
})();
function Vn(e) {
  let t = 4294967295;
  for (const n of e) t = jn[(t ^ n) & 255] ^ t >>> 8;
  return (t ^ 4294967295) >>> 0;
}
async function Dt(e, t, n) {
  if (typeof DecompressionStream > "u") throw Error("Compressed archives require a current Chrome or Edge browser.");
  let a;
  try {
    a = new Blob([new Uint8Array(e)]).stream().pipeThrough(new DecompressionStream(t));
  } catch {
    throw Error("This browser cannot expand " + t + " files. Try a recent Chrome or Edge.");
  }
  const r = a.getReader(), s = [];
  let o = 0;
  try {
    for (; ; ) {
      const { value: p, done: m } = await r.read();
      if (m) break;
      if (p) {
        if (o += p.byteLength, o > n)
          throw await r.cancel(), Error("Decompressed activity exceeds the safe file size limit.");
        s.push(p);
      }
    }
  } finally {
    r.releaseLock();
  }
  const i = new Uint8Array(o);
  let d = 0;
  for (const p of s)
    i.set(p, d), d += p.length;
  return i;
}
async function pt(e, t) {
  if (t.encrypted) throw Error("Encrypted archive entries are unsupported.");
  if (t.expanded > fe) throw Error("Activity is larger than the 32 MB per-file limit.");
  if (t.method !== 0 && t.method !== 8) throw Error("Unsupported ZIP compression method: " + t.method);
  const n = e.subarray(t.start, t.start + t.compressed), a = t.method === 0 ? new Uint8Array(n) : await Dt(n, "deflate-raw", fe);
  if (a.length !== t.expanded || Vn(a) !== t.crc) throw Error("ZIP member failed integrity verification.");
  return a;
}
const ft = (e) => /\.(fit|tcx|gpx)(\.gz)?$/i.test(e), mt = (e) => /(^|\/)activities\.csv$/i.test(e), ke = (e) => e.trim().replace(/\\/g, "/").replace(/^\.?\//, "").toLowerCase(), Gn = () => new Promise((e) => setTimeout(e, 0));
async function Un(e, t) {
  return /\.gz$/i.test(e) ? Dt(t, "gzip", fe) : t;
}
async function Zn(e, t = () => {
}) {
  if (!e.length) throw Error("Choose an activity archive or individual ride files.");
  if (e.length > We) throw Error("Select fewer than 10,000 files at a time.");
  const n = [], a = [];
  let r = 0;
  for (const y of e)
    if (/\.zip$/i.test(y.name)) {
      if (r++, y.size > Rt) throw Error("This ZIP archive exceeds the 600 MB preview limit.");
      const x = new Uint8Array(await y.arrayBuffer());
      for (const g of Yn(x)) {
        const R = ke(g.name);
        mt(R) && g.expanded <= dt ? a.push({ name: g.name, bytes: () => pt(x, g) }) : ft(R) && /(^|\/)activities\//i.test(R) && g.expanded <= fe && n.push({ name: g.name, bytes: () => pt(x, g) });
      }
    } else mt(y.name) && y.size <= dt ? a.push({ name: y.name, bytes: async () => new Uint8Array(await y.arrayBuffer()) }) : ft(y.name) && y.size <= fe && n.push({ name: y.name, bytes: async () => new Uint8Array(await y.arrayBuffer()) });
  if (!n.length && !a.length) throw Error("No supported cycling recordings or activities.csv were found.");
  if (n.length > We) throw Error("There are too many activity files in this archive.");
  const s = [], o = [];
  let i = 0, d = 0, p = 0;
  for (const y of a)
    try {
      s.push(...Nn(ze.decode(await y.bytes())));
    } catch (x) {
      o.push("activities.csv: " + String(x instanceof Error ? x.message : x));
    }
  const m = /* @__PURE__ */ new Map();
  for (const y of s) y.file && (m.set(ke(y.file), y), m.set(ke(y.file).split("/").pop() || "", y));
  const u = [], f = n.length;
  t({ done: p, total: f, current: "Reading activity files", accepted: 0, skipped: i });
  for (const y of n) {
    try {
      const x = await Un(y.name, await y.bytes());
      if (x.byteLength > fe) throw Error("Activity exceeds 32 MB.");
      const g = m.get(ke(y.name)) || m.get(ke(y.name).split("/").pop() || ""), R = y.name.replace(/^.*\//, "").replace(/\.(fit|gpx|tcx)(\.gz)?$/i, "");
      let A;
      if (/\.fit(\.gz)?$/i.test(y.name)) {
        const { decodeFIT: L } = await import(
          /* @vite-ignore */
          Hn
        );
        A = An(await L(x), R, g == null ? void 0 : g.ride.name, (g == null ? void 0 : g.ride.stravaId) ?? null);
      } else {
        const L = y.name.replace(/^.*\//, "").replace(/\.gz$/i, "");
        A = Bn(ze.decode(x), L, (g == null ? void 0 : g.ride.name) ?? R, (g == null ? void 0 : g.ride.stravaId) ?? null);
      }
      u.push(A), d++;
    } catch (x) {
      i++, o.length < 15 && o.push(y.name.slice(-80) + ": " + String(x instanceof Error ? x.message : x));
    }
    p++, (p % 5 === 0 || p === f) && (t({ done: p, total: f, current: y.name.slice(-70), accepted: d, skipped: i }), await Gn());
  }
  return { rides: Pt([], u.concat(s.map((y) => y.ride))).rides, read: d, skipped: i, errors: o, csvRides: s.length, archives: r };
}
function It(e) {
  return e < 0.56 ? "recovery" : e < 0.76 ? "endurance" : e < 0.88 ? "tempo" : e < 0.95 ? "sweetspot" : e < 1.06 ? "threshold" : e < 1.2 ? "vo2" : "anaerobic";
}
const ht = (e) => e >= 3600 ? `${Math.floor(e / 3600)}:${String(Math.floor(e % 3600 / 60)).padStart(2, "0")}:${String(e % 60).padStart(2, "0")}` : `${Math.floor(e / 60)}:${String(e % 60).padStart(2, "0")}`;
function Bt(e, t) {
  const n = Math.round(e.start * t), a = Math.round(e.start * 100);
  if (e.end === void 0) return `${n} W for ${ht(e.sec)} (${a}% FTP)`;
  const r = Math.round(e.end * t), s = Math.round(e.end * 100);
  return `${n} to ${r} W over ${ht(e.sec)} (${a}–${s}% FTP)`;
}
function Me(e, t = {}) {
  const n = t.height ?? 40, a = 300, r = 1.5, s = e.steps.reduce((p, m) => p + m.sec, 0) || 1;
  let o = 0, i = "";
  for (const p of e.steps) {
    const m = p.sec / s * a, u = n - Math.min(p.start, r) / r * n, f = n - Math.min(p.end ?? p.start, r) / r * n, w = Math.max(p.start, p.end ?? p.start), y = t.ftp ? ` data-tip="${Bt(p, t.ftp)}"` : "";
    i += `<path class="z-${It(w)}"${y} d="M${o.toFixed(2)} ${n}L${o.toFixed(2)} ${u.toFixed(2)}L${(o + m).toFixed(2)} ${f.toFixed(2)}L${(o + m).toFixed(2)} ${n}Z"/>`, o += m;
  }
  const d = t.ftpLine ? `<line class="ftp" x1="0" x2="${a}" y1="${n - n / r}" y2="${n - n / r}"/>` : "";
  return `<svg class="graph ${t.cls ?? ""}" viewBox="0 0 ${a} ${n}" preserveAspectRatio="none" role="img" aria-label="${e.name} interval profile">${i}${d}</svg>`;
}
function Xn(e) {
  const t = document.createElement("div");
  t.className = "bc5-tip", t.setAttribute("role", "tooltip"), t.hidden = !0, e.append(t);
  let n = null;
  const a = (s, o, i) => {
    const d = s.closest("dialog") ?? e;
    t.parentElement !== d && d.append(t), t.textContent = s.getAttribute("data-tip"), t.hidden = !1, n == null || n.classList.remove("hot"), s.classList.add("hot"), n = s;
    const p = t.getBoundingClientRect(), m = Math.min(window.innerWidth - p.width - 8, Math.max(8, o - p.width / 2)), u = i - p.height - 14 < 8 ? i + 18 : i - p.height - 14;
    t.style.left = `${m}px`, t.style.top = `${u}px`;
  }, r = () => {
    t.hidden = !0, n == null || n.classList.remove("hot"), n = null;
  };
  e.addEventListener("pointermove", (s) => {
    if (s.pointerType !== "mouse") return;
    const o = s.target.closest(".graph path[data-tip]");
    o ? a(o, s.clientX, s.clientY) : n && r();
  }), e.addEventListener("pointerleave", (s) => {
    s.pointerType === "mouse" && r();
  }), e.addEventListener("pointerdown", (s) => {
    if (s.pointerType === "mouse") return;
    const o = s.target.closest(".graph.big path[data-tip], .alt .graph path[data-tip]");
    o ? a(o, s.clientX, s.clientY) : r();
  }), e.addEventListener("click", (s) => {
    s.pointerType && s.pointerType !== "mouse" && s.target.closest(".alt .graph") && (s.stopImmediatePropagation(), s.preventDefault());
  }, !0), e.addEventListener("scroll", r, !0);
}
const Ie = (e) => (e = Math.max(0, Math.floor(e)), `${Math.floor(e / 60)}:${String(e % 60).padStart(2, "0")}`);
function gt(e, t, n) {
  let a = 0;
  for (let r = 0; r < e.steps.length; r++) {
    const s = e.steps[r];
    if (n < a + s.sec) {
      const o = e.steps[r + 1];
      return {
        index: r,
        target: Zt(e, t, n),
        blockLeft: a + s.sec - n,
        zone: It(Math.max(s.start, s.end ?? s.start)),
        next: o ? Bt(o, t) : null
      };
    }
    a += s.sec;
  }
  return { index: e.steps.length - 1, target: 0, blockLeft: 0, zone: "recovery", next: null };
}
const vt = (e, t) => `
  <div class="rv">
    <div class="rv-top"><b class="rv-name">${e.name.replace(/[<>&]/g, "")}</b><span class="rv-left" data-k="left"></span></div>
    <div class="rv-main"><div><span class="rv-lbl">Target</span><b class="rv-target" data-k="w">—</b><span class="rv-unit">W</span></div>
      <div class="rv-live" data-k="livebox" hidden><span class="rv-lbl">You</span><b data-k="live">—</b><span class="rv-unit">W</span></div>
      <div><span class="rv-lbl">This block</span><b class="rv-block" data-k="block">—</b></div></div>
    <div class="rv-graph">${Me(e, { height: 40, ftpLine: !0, ftp: t })}<span class="rv-cursor" data-k="cur"></span></div>
    <div class="rv-next" data-k="next"></div>
    <div class="rv-actions"><span class="rv-paused" data-k="paused" hidden>Paused. Start pedaling to resume.</span>
      <button type="button" data-k="float" hidden>Float on top</button><button type="button" data-k="end">End workout</button></div>
  </div>`, Kn = `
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
  button:hover{border-color:#fff}`, Ft = () => window.documentPictureInPicture, He = () => !!Ft();
function Jn(e, t) {
  let n = null, a = !1;
  const r = (u, f) => n == null ? void 0 : n.views.forEach((w) => w.querySelectorAll(`[data-k="${u}"]`).forEach(f));
  function s(u) {
    let f = 0;
    const w = [];
    for (const x of u.w.steps) {
      if (f >= u.t) break;
      w.push({ ...x, sec: Math.min(x.sec, u.t - f) }), f += x.sec;
    }
    const y = $t(w);
    return u.t >= 300 ? { minutes: Math.round(u.t / 60), tss: y.tss, avgTarget: Math.round(y.if * u.ftp), startedAt: u.startedAt } : null;
  }
  function o(u) {
    var y;
    const f = n;
    if (!f) return null;
    n = null, f.hud.remove(), (y = f.pip) == null || y.close();
    const w = u ? s(f) : null;
    return w ? f.onFinish(w) : u && t("Ride ended before 5 minutes, so it wasn’t saved."), w;
  }
  function i() {
    var x;
    const u = n;
    if (!u) return;
    const f = e.isRiding(), w = gt(u.w, u.ftp, u.t);
    w.target !== u.lastTarget && w.target > 0 && (e.setTarget(w.target), u.lastTarget = w.target);
    const y = u.live ?? ((x = e.getLivePower) == null ? void 0 : x.call(e)) ?? null;
    r("w", (g) => {
      g.textContent = String(w.target);
    }), r("left", (g) => {
      g.textContent = `${Ie(u.total - u.t)} left`;
    }), r("block", (g) => {
      g.textContent = Ie(w.blockLeft);
    }), r("next", (g) => {
      g.textContent = w.next ? `Next: ${w.next}` : "Last block";
    }), r("paused", (g) => {
      g.hidden = f, g.textContent = u.t === 0 ? "Start pedaling to begin." : "Paused. Start pedaling to resume.";
    }), r("livebox", (g) => {
      g.hidden = y === null;
    }), r("live", (g) => {
      g.textContent = y === null ? "—" : String(Math.round(y));
    }), r("cur", (g) => {
      g.style.left = `${u.t / u.total * 100}%`;
    }), u.views.forEach((g) => g.querySelectorAll(".graph path").forEach((R, A) => R.classList.toggle("done", A < w.index))), u.t >= u.total && o(!0);
  }
  async function d() {
    var w, y;
    const u = n, f = Ft();
    if (!(!u || !f || u.pip)) {
      if (f.window) {
        t("Your Ride Breakaway overlay is already floating and shows the Coach target.");
        return;
      }
      try {
        const x = await f.requestWindow({ width: 340, height: 240 });
        if (n !== u) {
          x.close();
          return;
        }
        u.pip = x;
        const g = x.document.createElement("style");
        g.textContent = Kn, x.document.head.append(g), x.document.title = `${u.w.name}, Breakaway Coach`, x.document.body.innerHTML = vt(u.w, u.ftp);
        const R = x.document.body.firstElementChild;
        (w = R.querySelector('[data-k="float"]')) == null || w.remove(), (y = R.querySelector('[data-k="end"]')) == null || y.addEventListener("click", () => o(!0)), u.views.push(R), u.hud.classList.add("floated"), x.addEventListener("pagehide", () => {
          const A = u.views.indexOf(R);
          A > 0 && u.views.splice(A, 1), u.pip = null, u.hud.classList.remove("floated");
        }), i();
      } catch {
        t("Your browser didn’t allow the floating window. The ride panel stays on this page.");
      }
    }
  }
  window.setInterval(() => {
    !n || a || (e.isRiding() && n.t++, i());
  }, 1e3);
  function p(u, f, w, y, x = {}) {
    var B;
    const g = u.workout;
    if (f !== "classic") {
      e.startWorkout ? e.startWorkout({ name: g.name, minutes: g.minutes, ftp: w, mode: f, steps: g.steps }) : e.launchMode(f), t(`${g.name} is paired with ${ee[f]}. Ride as long as the workout says; it counts toward today when you finish.`);
      return;
    }
    o(!1);
    const R = g.steps.reduce((F, W) => F + W.sec, 0);
    e.launchMode("classic"), e.makeRoute(R, !0), e.setMode("target");
    const A = document.createElement("div");
    A.className = "bc5-hud", A.innerHTML = vt(g, w), document.body.append(A), n = { w: g, ftp: w, total: R, t: 0, startedAt: Date.now(), lastTarget: -1, live: null, hud: A, views: [A], pip: null, onFinish: y }, (B = A.querySelector('[data-k="end"]')) == null || B.addEventListener("click", () => o(!0));
    const L = A.querySelector('[data-k="float"]');
    L && He() && (L.hidden = !1, L.addEventListener("click", () => void d())), i(), x.float && He() && d();
  }
  return { start: p, runtime: {
    tick(u, f, w, y) {
      a = !0, n && (n.t = Math.min(n.total, n.t + Math.max(0, u)), n.live = y ? f : null, i());
    },
    finish() {
      const u = n == null ? void 0 : n.w.name, f = o(!0);
      if (!f || !u) return null;
      const w = document.createElement("section");
      return w.className = "bc5-review", w.innerHTML = `<h3>Breakaway Coach</h3><p>${u.replace(/[<>&]/g, "")} saved to today: ${f.minutes} min, ${f.tss} TSS.</p>`, w;
    },
    endCoaching() {
      o(!1);
    },
    snapshot() {
      if (!n) return null;
      const u = gt(n.w, n.ftp, n.t);
      return { name: n.w.name, mode: "classic", control: "structured", remaining: Ie(n.total - n.t), target: u.target, done: n.t >= n.total };
    },
    get mode() {
      return n ? "classic" : null;
    },
    get active() {
      return !!n;
    }
  } };
}
const D = (e) => String(e ?? "").replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]), X = (e) => e >= 60 ? `${Math.floor(e / 60)}h${e % 60 ? ` ${String(e % 60).padStart(2, "0")}m` : ""}` : `${e}m`, Qn = ["classic", "cyclequest", "pedalkin"];
function es(e, t) {
  const n = t.today ?? Ot, a = En(n());
  let r = !a, s = a ?? ot(Qe(n()), n()), o = /* @__PURE__ */ new Set();
  const i = () => {
    r || Ln(s);
  }, d = Jn(t.bridge, (c) => de(c));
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
  const p = document.createElement("div");
  p.className = "bc5-toast", p.setAttribute("role", "status"), p.setAttribute("aria-live", "polite"), document.body.append(p);
  const m = (c) => e.querySelector(`[data-r="${c}"]`), u = m("dialog");
  function f() {
    const c = n();
    if (e.classList.toggle("in-setup", r), m("setup").hidden = !r, r) {
      G(c), w(c);
      return;
    }
    w(c), R(c), L(c), B(c);
  }
  function w(c) {
    const l = s.settings.event, v = ie(c, l.start), b = y(c);
    if (r) {
      m("goal").innerHTML = "<span>Let’s build your plan</span>";
      return;
    }
    m("goal").innerHTML = `<b>${D(l.name)}</b><span>${v > 0 ? `${v} days to go` : v === 0 ? "Race day" : "Event complete"}</span>
      <span>${b ? D(b.label) : ""}</span><span>FTP ${s.settings.ftp} W</span>`;
  }
  const y = (c) => s.weeks.find((l) => l.start === q(c)), x = (c) => s.items.filter((l) => l.date === c), g = (c) => {
    const l = s.items.filter((T) => T.date >= c && T.date <= N(c, 6) && T.status !== "skipped" && T.status !== "missed"), v = l.reduce((T, k) => {
      var P, h;
      return T + (k.kind === "outside" ? k.actual.minutes : (((P = k.workout) == null ? void 0 : P.minutes) ?? 0) + (((h = k.strength) == null ? void 0 : h.minutes) ?? 0));
    }, 0), b = l.reduce((T, k) => {
      var P;
      return T + (k.kind === "outside" ? k.actual.tss : ((P = k.workout) == null ? void 0 : P.tss) ?? 0);
    }, 0), S = l.filter((T) => T.status === "done").reduce((T, k) => {
      var P, h;
      return T + (((P = k.actual) == null ? void 0 : P.tss) ?? ((h = k.workout) == null ? void 0 : h.tss) ?? 0);
    }, 0);
    return { min: v, tss: b, doneTss: S };
  };
  function R(c) {
    const l = s.weeks, v = l.map((h) => g(h.start).tss), b = Math.max(1, ...v), S = q(c), T = l.map((h, E) => {
      const M = h.phase === "event" ? 100 : Math.max(8, Math.round(v[E] / b * 100)), C = h.start === S ? " current" : "";
      return `<button type="button" class="wk p-${h.phase}${h.recovery ? " rec" : ""}${C}" style="--h:${M}%" data-week="${h.start}"
        title="${D(h.label)}, week of ${O(h.start)}: ${v[E]} TSS"><span class="sr">${D(h.label)}</span></button>`;
    }).join(""), k = [];
    let P = 0;
    for (; P < l.length; ) {
      let h = P;
      for (; h + 1 < l.length && l[h + 1].phase === l[P].phase; ) h++;
      k.push(`<span class="ph p-${l[P].phase}" style="grid-column:${P + 1} / ${h + 2}">${ln(l[P].phase)}</span>`), P = h + 1;
    }
    m("season").innerHTML = `<div class="profile" style="--n:${l.length}">${T}</div><div class="phases" style="--n:${l.length}">${k.join("")}</div>`;
  }
  function A(c, l) {
    const v = c.date < l, b = c.status === "planned" && !v && c.kind !== "event" && c.kind !== "outside", S = c.status !== "planned" ? ` is-${c.status}` : "", T = o.has(c.id) ? " flash" : "", k = c.locked && c.kind !== "event" && c.kind !== "outside" ? '<span class="pin" title="You placed this. Coach won’t change it.">Yours</span>' : "", P = c.status === "done" ? '<span class="tick" aria-label="Done">✓</span>' : c.status === "missed" ? '<span class="miss">Missed</span>' : c.status === "skipped" ? '<span class="miss">Skipped</span>' : "", h = `data-item="${c.id}" ${b ? 'draggable="true"' : ""} tabindex="0"`;
    if (c.kind === "event") return `<div class="card k-event" ${h}><span class="flag" aria-hidden="true"></span><b>${D(c.eventLabel)}</b></div>`;
    if (c.kind === "outside") {
      const C = c.actual;
      return `<div class="card k-outside${T}" ${h}><b>${D(C.name)}</b><span class="meta">${X(C.minutes)}, ${C.tss} TSS</span><span class="src">${C.source === "manual" ? "Outside" : ee[C.source] ?? "Ride Breakaway"}</span></div>`;
    }
    if (c.kind === "strength") {
      const C = c.strength;
      return `<div class="card k-strength${S}${T}" ${h}><b>Lift: ${D((C.name.split("— ")[1] ?? C.name).toLowerCase())}</b><span class="meta">${C.minutes}m, ${C.exercises.length} exercises</span>${k}${P}</div>`;
    }
    const E = c.workout, M = Ee(c, s.settings);
    return `<div class="card k-ride z-${E.zone}${S}${T}" ${h}>
      <b>${D(E.name)}</b><span class="meta">${re[E.zone]}, ${X(E.minutes)}, ${E.tss} TSS</span>
      ${Me(E, { height: 22, ftp: s.settings.ftp })}
      <span class="foot"><span class="mode m-${M}">${ee[M]}</span>${k}${P}</span></div>`;
  }
  function L(c) {
    var h;
    const l = m("cal"), v = l.scrollTop, b = !l.childElementCount, S = q(c), T = s.weeks.filter((E) => E.start >= N(S, -14)), k = '<div class="row head"><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div><div>Sun</div><div>Week</div></div>', P = T.map((E) => {
      const M = oe(s.settings, E.start), C = [0, 1, 2, 3, 4, 5, 6].map((Z) => {
        const Y = N(E.start, Z), Ue = me(Y), Ht = Ue.getDate() === 1 || Z === 0 ? O(Y) : String(Ue.getDate());
        return `<div class="day ${[Y === c ? "today" : "", Y < c ? "past" : "", M[Z] === 0 ? "off" : ""].join(" ")}" data-date="${Y}"><span class="num">${Ht}</span>${x(Y).map((qt) => A(qt, c)).join("")}</div>`;
      }).join(""), z = g(E.start);
      return `<div class="row wk-${E.phase}${E.start === S ? " cur" : ""}" data-week-row="${E.start}">${C}
        <div class="sum"><b>${D(E.label)}</b><span>${X(z.min)}</span><span>${z.tss} TSS</span>${z.doneTss ? `<span class="done">${z.doneTss} done</span>` : ""}
        <button type="button" class="link" data-a="week" data-week="${E.start}">Edit this week</button></div></div>`;
    }).join("");
    l.innerHTML = k + P, b ? (h = l.querySelector(".row.cur")) == null || h.scrollIntoView({ block: "start" }) : l.scrollTop = v;
  }
  function B(c) {
    const l = x(c), v = l.find((M) => M.kind === "ride"), b = l.find((M) => M.kind === "strength"), S = s.checkIns.find((M) => M.date === c), T = S ? at(S, s.checkIns) : null, k = T && !(S != null && S.kept) ? rt(v, T) : null, P = s.items.filter((M) => M.status === "missed" && M.date >= N(c, -7) && M.kind !== "strength");
    let h = `<section class="today"><h2>Today, ${we(c)} ${O(c)}</h2>`;
    if (v != null && v.workout) {
      const M = v.workout, C = Ee(v, s.settings);
      h += `<div class="tw z-${M.zone}"><h3>${D(M.name)}</h3><p class="meta">${re[M.zone]}, ${X(M.minutes)}, ${M.tss} TSS, IF ${M.if.toFixed(2)}</p>
        ${Me(M, { height: 70, ftpLine: !0, cls: "big", ftp: s.settings.ftp })}<p>${D(M.summary)}</p>
        ${v.status === "planned" ? `<div class="go">${Ye(v)}
        <button type="button" class="primary" data-a="ride" data-item="${v.id}">Ride in ${ee[C]}</button>
        ${C === "classic" && He() ? `<label class="chk"><input type="checkbox" data-a="float"${s.settings.floatRide !== !1 ? " checked" : ""}> Float the ride panel on top of other windows</label>` : ""}</div>` : `<p class="state">${v.status === "done" ? "Done. Nice work." : "Skipped"}</p>`}</div>`;
    } else l.some((M) => M.kind === "event") ? h += '<p class="rest">Race day. Eat early, start easy, ride your own pace on the climbs.</p>' : l.some((M) => M.kind === "outside") || (h += '<p class="rest">Rest day. Recovery is where the fitness shows up.</p>');
    b != null && b.strength && (h += `<button type="button" class="liftline" data-item="${b.id}">${D(b.strength.name)}, ${b.strength.minutes} min${b.status === "done" ? " ✓" : ""}</button>`), h += "</section>", h += '<section class="checkin"><h2>Morning check-in</h2>', T && S ? (h += `<p class="ready r-${T.level}"><b>${T.level === "green" ? "Good to go" : T.level === "yellow" ? "Take it a bit easier" : "Back off today"}</b></p>
        <ul class="why">${T.reasons.map((M) => `<li>${D(M)}</li>`).join("")}</ul>`, k && v && (h += `<div class="sug"><p>${D(k.why)}</p><p>Suggested: <b>${D(k.workout.name)}</b>, ${re[k.workout.zone]} ${X(k.workout.minutes)}</p>
        <button type="button" class="primary" data-a="accept-sug" data-item="${v.id}">Use the easier ride</button> <button type="button" data-a="dismiss-sug">Keep the plan</button></div>`), h += '<button type="button" class="link" data-a="checkin-edit">Edit today’s numbers</button>') : h += je(), h += "</section>", P.length && (h += `<section class="missed"><h2>Missed this week</h2>${P.map((M) => {
      var C;
      return `<div class="mrow"><span>${D(((C = M.workout) == null ? void 0 : C.name) ?? "")} <small>${we(M.date)}</small></span><button type="button" data-a="resched" data-item="${M.id}">Reschedule</button></div>`;
    }).join("")}</section>`);
    const E = s.changes.slice(0, 8);
    h += `<section class="changes"><h2>Plan changes</h2>${E.length ? `<ol>${E.map((M) => `<li><span class="when">${O(M.date)}</span> ${D(M.reason)}${M.before !== M.after ? `<span class="ba">${D(M.before)} <span aria-hidden="true">to</span><span class="sr"> became </span> ${D(M.after)}</span>` : ""}</li>`).join("")}</ol>` : '<p class="empty">Drag a workout to another day. Coach rebalances the week and explains every change here.</p>'}</section>`, m("side").innerHTML = h;
  }
  let F = !1, W = null;
  const le = "On strava.com: Settings, then My Account, then Download or Delete Your Account, then Request your archive. Strava emails you a link to a ZIP file; drop it here as is.";
  function $(c) {
    const l = c === "setup" ? W : s.settings.baseline;
    return `<div class="hist" data-r="hist-${c}">
      <p class="note">${le} You can also add FIT, GPX or TCX ride files. Everything is read on this computer and never uploaded.</p>
      <label class="drop" data-drop="${c}"><input type="file" data-a="hist-files" data-where="${c}" multiple accept=".zip,.csv,.fit,.gpx,.tcx,.gz">
        <b>Choose your Strava ZIP or ride files</b><span>or drop them here</span></label>
      <p class="hist-status" data-r="hist-status-${c}" role="status">${l ? I(l) : ""}</p>
      ${l != null && l.ftpEstimate ? `<button type="button" class="link" data-a="use-ftp" data-where="${c}" data-ftp="${l.ftpEstimate}">Use ${l.ftpEstimate} W as my FTP</button>` : ""}
    </div>`;
  }
  function I(c) {
    return [
      `${c.rides.toLocaleString()} rides on file. Last 6 weeks: ${c.weeklyHours} h a week, about ${c.weeklyTss} TSS.`,
      `Fitness (CTL) ${c.ctl}.`,
      c.longestMin ? `Longest recent ride ${X(c.longestMin)}.` : "",
      c.ftpEstimate ? `Your best 20 minutes suggests an FTP of about ${c.ftpEstimate} W.` : "",
      c.powerShare < 0.5 ? "Most recent rides have no power data, so their load is estimated from time." : ""
    ].filter(Boolean).join(" ");
  }
  async function _(c, l) {
    var S;
    const v = () => e.querySelector(`[data-r="hist-status-${l}"]`), b = (T) => {
      const k = v();
      k && (k.textContent = T);
    };
    if (c.length)
      try {
        b("Reading your files…");
        const T = await Zn(c, (Z) => b(`Reading rides: ${Z.done} of ${Z.total} files…`));
        let k = [];
        try {
          k = await ut();
        } catch {
        }
        const P = Pt(k, T.rides);
        await _n(P.rides);
        const h = n(), E = l === "setup" ? Number((S = e.querySelector('form[data-form="setup"] input[name="ftp"]')) == null ? void 0 : S.value) || 250 : s.settings.ftp, M = Ke(P.rides, E, h);
        if (!M) {
          b("No cycling rides were found in those files.");
          return;
        }
        const C = T.errors[0] ? `: ${T.errors[0].replace(/^.*?: /, "")}` : "", z = `${P.added ? `Added ${P.added} ride${P.added === 1 ? "" : "s"}` : "No new rides"}${T.skipped ? ` (${T.skipped} file${T.skipped === 1 ? "" : "s"} skipped${C})` : ""}. `;
        if (l === "setup") {
          W = M;
          const Z = e.querySelector('[data-r="hist-setup"]');
          Z && (Z.outerHTML = $("setup")), b(z + I(M));
          const Y = e.querySelector('form[data-form="setup"] input[name="ftp"]');
          Y && !Y.value && M.ftpEstimate && (Y.value = String(M.ftpEstimate));
        } else
          s.settings.baseline = M, s = $e(s, h), u.open && Ve(), V([], `${z}Your plan now builds from your recent training.`), b(z + I(M));
      } catch (T) {
        b(T instanceof Error ? T.message : "Those files couldn’t be read.");
      }
  }
  function G(c) {
    const l = s.settings, v = !F, b = v ? Cn() : l.ftp, S = v ? { name: "", start: "", end: "" } : l.event, T = N(c, 7);
    m("setup").innerHTML = `<form class="setup" data-form="setup" novalidate>
      <h2 id="bc5SetupTitle">${F ? "Start a new plan" : "Welcome to Breakaway Coach"}</h2>
      <p class="lede">A few quick questions and Coach builds a training plan that fits your week. You can change any of it later in Plan settings.</p>
      <fieldset><legend>1. What are you training for?</legend>
        <label class="wide">Event name <input name="ename" maxlength="60" placeholder="Your race or big ride" value="${D(S.name)}"></label>
        <label>First day <input type="date" name="estart" min="${T}" value="${S.start}"></label>
        <label>Last day <span class="opt">(if it’s more than one day)</span><input type="date" name="eend" min="${T}" value="${S.end !== S.start ? S.end : ""}"></label>
        <label class="chk wide"><input type="checkbox" name="noevent"> No event yet. Build fitness over the next 16 weeks.</label>
      </fieldset>
      <fieldset><legend>2. Your FTP</legend>
        <label>FTP in watts <input type="number" name="ftp" min="80" max="550" placeholder="e.g. 250" value="${b ?? ""}"></label>
        <p class="note">Your functional threshold power. Not sure? Use your best recent estimate and update it later.</p>
      </fieldset>
      <fieldset><legend>3. Time you can train</legend>
        <p class="note">Minutes you can ride each day in a normal week. Use 0 for days you can’t train.</p>
        <div class="avail">${De.map((k, P) => `<label>${k}<input type="number" name="a${P}" min="0" max="480" step="15" value="${l.availability[P]}"></label>`).join("")}</div>
        <p class="total" data-r="setup-total"></p>
      </fieldset>
      <fieldset><legend>4. Bring your ride history <span class="opt">(optional)</span></legend>
        <p class="note">With your past rides, Coach starts the plan from your current fitness instead of guessing.</p>
        ${$("setup")}
      </fieldset>
      <p class="err" data-r="setup-err" role="alert"></p>
      <div class="btns"><button type="submit" class="primary">Build my plan</button>${F ? '<button type="button" data-a="setup-cancel">Keep my current plan</button>' : ""}</div>
    </form>`, ae();
  }
  function ae() {
    const c = e.querySelector('form[data-form="setup"]');
    if (!c) return;
    const l = [0, 1, 2, 3, 4, 5, 6].reduce((b, S) => b + Math.max(0, Number(c.elements.namedItem(`a${S}`).value) || 0), 0);
    m("setup-total").textContent = `${X(l)} a week`;
    const v = c.elements.namedItem("noevent").checked;
    for (const b of ["ename", "estart", "eend"]) c.elements.namedItem(b).disabled = v;
  }
  function Ye(c) {
    const l = Ne(c), v = Ee(c), b = Qn.filter((T) => T !== v);
    return `${c.mode && c.mode !== l.mode ? `<p class="pick"><b>You chose ${ee[v]}.</b> Coach’s pick is ${ee[l.mode]}: ${D(l.why)}</p>` : `<p class="pick"><b>Coach’s pick: ${ee[l.mode]}.</b> ${D(l.why)}</p>`}<p class="alts-modes">${b.map((T) => `<button type="button" class="link" data-a="mode" data-mode="${T}" data-item="${c.id}">${T === l.mode ? `Back to ${ee[T]}` : `Ride in ${ee[T]} instead`}</button>`).join(" ")}</p>`;
  }
  function je(c, l) {
    const v = l ?? { bodyBattery: 70, sleepScore: 75, hrvStatus: "balanced", feel: 3 };
    return `<form class="ci" data-form="checkin">
      <label>Body Battery <input name="bb" type="number" min="0" max="100" required value="${v.bodyBattery}"></label>
      <label>Sleep score <input name="sleep" type="number" min="0" max="100" required value="${v.sleepScore}"></label>
      <label>HRV status <select name="hrv">${["balanced", "unbalanced", "low", "poor"].map((b) => `<option value="${b}"${b === v.hrvStatus ? " selected" : ""}>${b[0].toUpperCase() + b.slice(1)}</option>`).join("")}</select></label>
      <label>Overnight HRV <input name="hrvms" type="number" min="5" max="250" placeholder="ms" value="${v.hrvMs ?? ""}"></label>
      <label>Resting HR <input name="rhr" type="number" min="25" max="120" placeholder="bpm" value="${v.restingHr ?? ""}"></label>
      <label>How do you feel? <select name="feel">${[[5, "Great"], [4, "Good"], [3, "Normal"], [2, "Below par"], [1, "Awful"]].map(([b, S]) => `<option value="${b}"${b === v.feel ? " selected" : ""}>${S}</option>`).join("")}</select></label>
      <button type="submit" class="primary">Save check-in</button></form>`;
  }
  function ce(c) {
    u.innerHTML = `<form method="dialog" class="x"><button aria-label="Close">Close</button></form>${c}`, u.open || u.showModal();
  }
  function Ae(c) {
    const l = s.items.find((C) => C.id === c);
    if (!l) return;
    const v = n(), b = l.status === "planned" && l.date >= v, S = b && l.kind !== "event" ? `<label class="move">Move to <input type="date" data-a="move-date" data-item="${l.id}" min="${v}" value="${l.date}"></label>` : "", T = l.kind === "ride" || l.kind === "strength" ? `<div class="btns">${l.status === "planned" ? `<button type="button" data-a="done" data-item="${l.id}">Mark done</button><button type="button" data-a="skip" data-item="${l.id}">Skip</button>` : ""}
         ${l.status === "missed" ? `<button type="button" data-a="resched" data-item="${l.id}">Reschedule</button>` : ""}
         ${l.status !== "planned" && l.status !== "missed" ? `<button type="button" data-a="undo" data-item="${l.id}">Set back to planned</button>` : ""}</div>` : "";
    if (l.kind === "strength") {
      const C = l.strength;
      ce(`<h2>${D(C.name)}</h2><p class="meta">${we(l.date)} ${O(l.date)}, ${C.minutes} min. ${D(C.focus)}.</p>
        <table class="ex"><thead><tr><th>Exercise</th><th>Sets</th><th>Reps</th><th>No gym?</th></tr></thead><tbody>
        ${C.exercises.map((z) => `<tr><td>${D(z.name)}${z.note ? `<small>${D(z.note)}</small>` : ""}</td><td>${z.sets}</td><td>${D(z.reps)}</td><td>${D(z.alt)}</td></tr>`).join("")}</tbody></table>
        <p class="note">Lift after your ride on the same day when you can, and keep 2 reps in reserve. Coach won’t move lifting sessions for you.</p>${S}${T}`);
      return;
    }
    if (l.kind !== "ride") {
      const C = l.actual;
      ce(`<h2>${D(l.eventLabel ?? (C == null ? void 0 : C.name))}</h2><p class="meta">${we(l.date)} ${O(l.date)}${C ? `, ${X(C.minutes)}, ${C.tss} TSS${C.avgPower ? `, ${C.avgPower} W average` : ""}` : ""}</p>
        ${l.kind === "outside" ? `<div class="btns"><button type="button" data-a="delete" data-item="${l.id}">Remove this ride</button></div>` : ""}`);
      return;
    }
    const k = l.workout, P = oe(s.settings, q(l.date))[he(l.date)], h = b ? Ut(k, P) : [];
    let E = 0;
    const M = k.steps.map((C) => {
      const z = `<tr><td>${Math.floor(E / 60)}:${String(E % 60).padStart(2, "0")}</td><td>${X(Math.round(C.sec / 60)) || `${C.sec}s`}</td><td>${C.end !== void 0 ? `${Math.round(C.start * s.settings.ftp)}–${Math.round(C.end * s.settings.ftp)}` : Math.round(C.start * s.settings.ftp)} W</td></tr>`;
      return E += C.sec, z;
    }).join("");
    ce(`<h2>${D(k.name)}</h2><p class="meta">${we(l.date)} ${O(l.date)}. ${re[k.zone]}, level ${k.level.toFixed(1)}, ${X(k.minutes)}, ${k.tss} TSS, IF ${k.if.toFixed(2)}${l.locked ? ". You placed this; Coach won’t change it." : ""}</p>
      ${Me(k, { height: 90, ftpLine: !0, cls: "big", ftp: s.settings.ftp })}<p>${D(k.summary)}</p>
      <div class="row2">${S}${b ? `<div class="pick-wrap">${Ye(l)}</div>` : ""}</div>
      ${T}
      ${h.length ? `<h3>Swap for</h3><div class="alts">${h.map((C, z) => `<button type="button" class="alt z-${C.zone}" data-a="swap" data-item="${l.id}" data-alt="${z}"><em>${ts(k, C)}</em><b>${D(C.name)}</b><span>${re[C.zone]}, ${X(C.minutes)}, ${C.tss} TSS</span>${Me(C, { height: 18, ftp: s.settings.ftp })}</button>`).join("")}</div>` : ""}
      <details><summary>Every block</summary><table class="steps"><thead><tr><th>Starts</th><th>Length</th><th>Target</th></tr></thead><tbody>${M}</tbody></table></details>`), u.dataset.alts = JSON.stringify(h);
  }
  function Ve() {
    const c = s.settings;
    ce(`<h2>Plan settings</h2><form data-form="settings" class="settings">
      <fieldset><legend>Your usual week</legend><p class="note">Minutes you can train each day. Leave 0 for days you can’t ride.</p>
      <div class="avail">${De.map((l, v) => `<label>${l}<input type="number" name="a${v}" min="0" max="480" step="15" value="${c.availability[v]}"></label>`).join("")}</div>
      <p class="total" data-r="avail-total"></p></fieldset>
      <fieldset><legend>Fitness</legend><label>FTP (watts) <input type="number" name="ftp" min="80" max="550" value="${c.ftp}" required></label></fieldset>
      <fieldset><legend>Ride history</legend>${$("settings")}</fieldset>
      <fieldset><legend>Goal event</legend>
        <label>Name <input name="ename" value="${D(c.event.name)}" required maxlength="60"></label>
        <label>First day <input type="date" name="estart" value="${c.event.start}" required></label>
        <label>Last day <input type="date" name="eend" value="${c.event.end}" required></label>
        <label>Total miles <input type="number" name="emiles" value="${c.event.miles}" min="0"></label>
        <label>Climbing per day (ft) <input type="number" name="eclimb" value="${c.event.climbPerDayFt}" min="0" step="100"></label></fieldset>
      <p class="note">Saving rebuilds the plan from today. Workouts you moved or chose, and completed rides, stay as they are.</p>
      <div class="btns"><button type="submit" class="primary">Save and rebuild plan</button></div></form>
      <div class="restart"><h3>Start over</h3><p class="note">Set up a brand-new plan from scratch. Your current plan, check-ins and history on this browser are replaced.</p>
      <button type="button" data-a="restart">Start over with a new plan</button></div>`);
  }
  function Nt(c) {
    const l = oe(s.settings, c), v = !!s.settings.weekOverrides[c];
    ce(`<h2>Week of ${O(c)}</h2><p class="note">Busy week? Set the time you actually have and Coach re-plans just this week.</p>
      <form data-form="week" data-week="${c}" class="settings"><div class="avail">${De.map((b, S) => `<label>${b}<input type="number" name="a${S}" min="0" max="480" step="15" value="${l[S]}"></label>`).join("")}</div>
      <div class="btns"><button type="submit" class="primary">Re-plan this week</button>${v ? '<button type="button" data-a="week-reset" data-week="' + c + '">Use my usual week</button>' : ""}</div></form>`);
  }
  function Wt() {
    const c = n();
    ce(`<h2>Log a ride</h2><p class="note">Outside rides count toward your plan. Rides in Spindlkin, Cycle Quest and Classic are added automatically.</p>
      <form data-form="log" class="settings">
        <label>Date <input type="date" name="date" value="${c}" max="${c}" required></label>
        <label>Name <input name="name" placeholder="Saturday group ride" maxlength="60"></label>
        <label>Duration (minutes) <input type="number" name="min" min="10" max="900" required></label>
        <label>Average power (W) <input type="number" name="pw" min="30" max="600" placeholder="optional"></label>
        <label>How hard was it? <select name="rpe">${[[3, "Easy"], [5, "Moderate"], [7, "Hard"], [9, "Very hard"]].map(([l, v]) => `<option value="${l}"${l === 5 ? " selected" : ""}>${v}</option>`).join("")}</select></label>
        <button type="submit" class="primary">Save ride</button></form>`);
  }
  function V(c, l) {
    o = new Set(c.map((b) => b.itemId)), i(), f();
    const v = c.filter((b) => !b.reason.startsWith("You ")).length;
    de(l ?? (c.length ? v ? `Plan updated. Coach made ${v} adjustment${v === 1 ? "" : "s"} to keep the week balanced.` : "Plan updated." : "No change.")), window.setTimeout(() => {
      o.clear(), e.querySelectorAll(".flash").forEach((b) => b.classList.remove("flash"));
    }, 2400);
  }
  let Ge = 0;
  function de(c) {
    const l = p;
    l.textContent = c, l.classList.add("on"), clearTimeout(Ge), Ge = window.setTimeout(() => l.classList.remove("on"), 4200);
  }
  e.addEventListener("click", (c) => {
    var T, k, P;
    const l = c.target.closest("[data-a],[data-item],[data-week]");
    if (!l) return;
    const v = l.dataset.a, b = l.dataset.item ?? "", S = n();
    switch (v) {
      case "close":
        (T = t.onClose) == null || T.call(t);
        return;
      case "settings":
        r || Ve();
        return;
      case "restart": {
        if (l.dataset.armed !== "1") {
          l.dataset.armed = "1", l.textContent = "Click again to replace your plan";
          return;
        }
        F = !0, r = !0, u.close(), f();
        return;
      }
      case "use-ftp": {
        const h = l.dataset.ftp ?? "", E = l.dataset.where === "setup" ? 'form[data-form="setup"]' : 'form[data-form="settings"]', M = e.querySelector(`${E} input[name="ftp"]`);
        M && (M.value = h, M.focus()), de(l.dataset.where === "setup" ? `FTP set to ${h} W.` : `FTP set to ${h} W. Save to rebuild your plan with it.`);
        return;
      }
      case "setup-cancel":
        F = !1, r = !1, f();
        return;
      case "log":
        r || Wt();
        return;
      case "week":
        Nt(l.dataset.week);
        return;
      case "week-reset":
        delete s.settings.weekOverrides[l.dataset.week], s = $e(s, yt(S, l.dataset.week)), u.close(), V([], "This week is back to your usual schedule.");
        return;
      case "ride": {
        const h = s.items.find((E) => E.id === b);
        if (!h) return;
        (k = t.onRideStart) == null || k.call(t), d.start(h, Ee(h, s.settings), s.settings.ftp, (E) => {
          h.status = "done", h.actual = { minutes: E.minutes, tss: E.tss, avgPower: E.avgTarget, source: "classic", name: h.workout.name, startedAt: E.startedAt }, V([], `${h.workout.name} saved: ${E.minutes} min, ${E.tss} TSS.`);
        }, { float: s.settings.floatRide !== !1 });
        return;
      }
      case "done":
      case "skip":
      case "undo": {
        const h = yn(s, b, v === "done" ? "done" : v === "skip" ? "skipped" : s.items.find((E) => E.id === b).date < S ? "missed" : "planned", S);
        u.close(), V(h, v === "done" ? "Marked done." : v === "skip" ? "Skipped. The rest of the week is unchanged unless it needed balancing." : "Set back.");
        return;
      }
      case "resched": {
        const h = wn(s, b, S);
        u.open && u.close(), V(h, h.length ? void 0 : "No open day in the next week has room for it. Try moving it yourself.");
        return;
      }
      case "swap": {
        const E = JSON.parse(u.dataset.alts || "[]")[Number(l.dataset.alt)];
        if (!E) return;
        const M = st(s, b, E, S);
        u.close(), V(M);
        return;
      }
      case "accept-sug": {
        const h = s.items.find((C) => C.id === b), E = s.checkIns.find((C) => C.date === S);
        if (!h || !E) return;
        const M = rt(h, at(E, s.checkIns));
        if (!M) return;
        V(st(s, b, M.workout, S, "Eased today based on your morning check-in."));
        return;
      }
      case "dismiss-sug": {
        const h = s.checkIns.find((E) => E.date === S);
        h && (h.kept = !0), i(), f();
        return;
      }
      case "checkin-edit": {
        const h = e.querySelector(".checkin");
        h && (h.innerHTML = `<h2>Morning check-in</h2>${je(S, s.checkIns.find((E) => E.date === S))}`);
        return;
      }
      case "delete":
        s.items = s.items.filter((h) => h.id !== b), u.close(), V([], "Ride removed.");
        return;
      case "mode": {
        const h = s.items.find((M) => M.id === b);
        if (!h) return;
        const E = l.dataset.mode;
        h.mode = E === Ne(h).mode ? void 0 : E, i(), f(), u.open && Ae(h.id);
        return;
      }
      case "move-date":
      case "float":
        return;
    }
    if (l.dataset.week && l.classList.contains("wk")) {
      (P = e.querySelector(`[data-week-row="${l.dataset.week}"]`)) == null || P.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
      return;
    }
    b && !v && Ae(b);
  }), e.addEventListener("keydown", (c) => {
    const l = c.target;
    (c.key === "Enter" || c.key === " ") && l.matches(".card[data-item]") && (c.preventDefault(), Ae(l.dataset.item));
  }), e.addEventListener("input", (c) => {
    c.target.closest('form[data-form="setup"]') && ae();
  }), e.addEventListener("change", (c) => {
    const l = c.target;
    if (l.dataset.a === "hist-files") {
      _(Array.from(l.files ?? []), l.dataset.where), l.value = "";
      return;
    }
    if (l.closest('form[data-form="setup"]')) {
      ae();
      return;
    }
    const v = n();
    if (l.dataset.a === "float") {
      s.settings.floatRide = l.checked, i();
      return;
    }
    if (l.dataset.a === "move-date" && l.value) {
      const b = nt(s, l.dataset.item, l.value, v);
      u.close(), V(b);
    }
  }), e.addEventListener("submit", async (c) => {
    const l = c.target;
    if (!l.dataset.form) return;
    c.preventDefault();
    const v = new FormData(l), b = (k) => Number(v.get(k)), S = n(), T = (k) => v.get(k) === "" || v.get(k) === null ? void 0 : Number(v.get(k));
    if (l.dataset.form === "setup") {
      const k = (Y) => {
        m("setup-err").textContent = Y;
      }, P = v.get("noevent") === "on";
      let h = String(v.get("estart") ?? ""), E = String(v.get("eend") ?? "") || h;
      const M = P ? "Fitness block" : String(v.get("ename") ?? "").trim();
      if (P)
        h = N(S, 112), E = h;
      else {
        if (!M) return k("Give your event a name.");
        if (!wt(h)) return k("Pick the first day of your event.");
        if (h < N(S, 7)) return k("Pick an event at least a week away, or choose “No event yet”.");
        if (E < h) return k("The last day can’t be before the first day.");
        if (ie(h, E) > 21) return k("Coach plans events up to three weeks long.");
      }
      const C = b("ftp");
      if (!(C >= 80 && C <= 550)) return k("Enter an FTP between 80 and 550 watts.");
      const z = [0, 1, 2, 3, 4, 5, 6].map((Y) => Math.max(0, Math.min(480, b(`a${Y}`) || 0)));
      if (z.filter((Y) => Y >= 30).length < 2) return k("Coach needs at least two days with 30 minutes or more.");
      const Z = { ...Qe(S), ftp: C, availability: z, event: { name: M, start: h, end: E, miles: 0, climbPerDayFt: 0 }, baseline: W };
      s = ot(Z, S), r = !1, F = !1, W = null, i(), m("cal").innerHTML = "", f(), de(`Your plan is ready: ${s.weeks.length} weeks to ${M}.`);
      return;
    }
    if (l.dataset.form === "checkin") {
      const k = { date: S, bodyBattery: b("bb"), sleepScore: b("sleep"), hrvStatus: v.get("hrv"), hrvMs: T("hrvms"), restingHr: T("rhr"), feel: b("feel") };
      s.checkIns = [...s.checkIns.filter((P) => P.date !== S), k].slice(-120), i(), f();
      return;
    }
    if (l.dataset.form === "settings") {
      const k = s.settings, P = String(v.get("estart")), h = String(v.get("eend"));
      if (h < P) {
        de("The last day of the event has to be on or after the first day.");
        return;
      }
      if (k.availability = [0, 1, 2, 3, 4, 5, 6].map((E) => Math.max(0, b(`a${E}`))), k.ftp = Math.min(550, Math.max(80, b("ftp"))), k.event = { name: String(v.get("ename")).trim() || "Goal event", start: P, end: h, miles: b("emiles"), climbPerDayFt: b("eclimb") }, k.baseline)
        try {
          k.baseline = Ke(await ut(), k.ftp, S) ?? k.baseline;
        } catch {
        }
      s = $e(s, S), u.close(), V([], "Plan rebuilt from today. Your moved and completed workouts were kept.");
      return;
    }
    if (l.dataset.form === "week") {
      const k = l.dataset.week;
      s.settings.weekOverrides[k] = [0, 1, 2, 3, 4, 5, 6].map((P) => Math.max(0, b(`a${P}`))), s = $e(s, yt(S, k)), u.close(), V([], `Week of ${O(k)} re-planned around your time.`);
      return;
    }
    if (l.dataset.form === "log") {
      const k = xt(s, { date: String(v.get("date")), minutes: b("min"), avgPower: T("pw"), rpe: b("rpe"), name: String(v.get("name") || "").trim() || void 0 }, S);
      u.close(), V(k, k.length > 1 ? void 0 : "Ride saved.");
      return;
    }
  }), e.addEventListener("dragstart", (c) => {
    const l = c.target.closest('.card[draggable="true"]');
    !l || !c.dataTransfer || (c.dataTransfer.setData("text/plain", l.dataset.item), c.dataTransfer.effectAllowed = "move", l.classList.add("dragging"), e.classList.add("is-dragging"));
  }), e.addEventListener("dragend", () => {
    e.classList.remove("is-dragging"), e.querySelectorAll(".dragging,.drop").forEach((c) => c.classList.remove("dragging", "drop"));
  }), e.addEventListener("dragover", (c) => {
    var b;
    const l = c.target.closest(".drop");
    if (l && ((b = c.dataTransfer) != null && b.types.includes("Files"))) {
      c.preventDefault(), l.classList.add("over");
      return;
    }
    const v = c.target.closest(".day");
    !v || v.dataset.date < n() || (c.preventDefault(), e.querySelectorAll(".drop").forEach((S) => S !== v && S.classList.remove("drop")), v.classList.add("drop"));
  }), e.addEventListener("drop", (c) => {
    var S, T;
    const l = c.target.closest(".drop");
    if (l && ((S = c.dataTransfer) != null && S.files.length)) {
      c.preventDefault(), l.classList.remove("over"), _(Array.from(c.dataTransfer.files), l.dataset.drop);
      return;
    }
    const v = c.target.closest(".day"), b = (T = c.dataTransfer) == null ? void 0 : T.getData("text/plain");
    !v || !b || (c.preventDefault(), V(nt(s, b, v.dataset.date, n())));
  });
  async function zt() {
    const c = n();
    if (r) {
      f();
      return;
    }
    Tn(s, c);
    try {
      const l = await t.bridge.getPlatformRides(), v = Sn(s, l, c);
      v.length && (i(), de(`Added ${v.filter((b) => /ride/i.test(b.reason)).length || "new"} Ride Breakaway ride(s) to your calendar.`));
    } catch {
    }
    i(), f();
  }
  return Xn(e), f(), { refresh: zt, render: f, runtime: d.runtime, get state() {
    return s;
  } };
}
const yt = (e, t) => e > t ? e : t;
function ts(e, t) {
  return t.zone !== e.zone ? t.zone === "recovery" ? "Recovery spin" : `${re[t.zone]} instead` : t.minutes < e.minutes ? `${e.minutes - t.minutes} min shorter` : t.minutes > e.minutes ? `${t.minutes - e.minutes} min longer` : t.level < e.level ? "Easier" : "Harder";
}
const bt = "https://fonts.googleapis.com/css2?family=Barlow+Semi+Condensed:wght@500;600;700&family=Barlow:wght@400;500;600&display=swap";
function ss(e, t = {}) {
  if (!document.querySelector(`link[href="${bt}"]`)) {
    const i = document.createElement("link");
    i.rel = "stylesheet", i.href = bt, document.head.append(i);
  }
  const n = document.createElement("div");
  n.id = "breakawayCoachScreen", n.hidden = !0, n.setAttribute("role", "region"), n.setAttribute("aria-label", "Breakaway Coach"), document.body.append(n);
  const a = () => {
    n.hidden = !0, document.body.classList.remove("coach-planning");
  }, r = es(n, { bridge: e, onClose: t.openOnMount ? void 0 : a, onRideStart: t.openOnMount ? void 0 : a }), s = () => {
    n.hidden = !1, document.body.classList.add("coach-planning"), r.refresh();
  };
  document.addEventListener("click", (i) => {
    i.target instanceof Element && i.target.closest("#openBreakawayCoach") && s();
  }), document.addEventListener("keydown", (i) => {
    i.key === "Escape" && !n.hidden && !n.querySelector("dialog[open]") && !t.openOnMount && a();
  }), t.openOnMount && s();
  const o = r.runtime;
  return {
    tick: o.tick,
    finish: o.finish,
    endCoaching: o.endCoaching,
    snapshot: o.snapshot,
    get mode() {
      return o.mode;
    },
    get active() {
      return o.active;
    },
    open: s,
    close: a
  };
}
export {
  ss as mountCoach
};
