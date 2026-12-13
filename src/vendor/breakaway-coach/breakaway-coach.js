const Mt = (e) => String(e).padStart(2, "0"), Re = (e) => `${e.getFullYear()}-${Mt(e.getMonth() + 1)}-${Mt(e.getDate())}`, $e = (e) => {
  const [t, n, a] = e.split("-").map(Number);
  return new Date(t, n - 1, a, 12);
}, B = (e, t) => {
  const n = $e(e);
  return n.setDate(n.getDate() + t), Re(n);
}, pe = (e) => ($e(e).getDay() + 6) % 7, z = (e) => B(e, -pe(e)), G = (e, t) => Math.round(($e(t).getTime() - $e(e).getTime()) / 864e5), An = () => Re(/* @__PURE__ */ new Date()), lt = (e) => typeof e == "string" && /^\d{4}-\d{2}-\d{2}$/.test(e), Pn = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], Jt = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], O = (e) => {
  const t = $e(e);
  return `${Pn[t.getMonth()]} ${t.getDate()}`;
}, ne = (e) => Jt[pe(e)], Ln = Jt, Rn = {
  recovery: ["Mirror Pond", "Drake Park", "Shevlin", "Riverbend", "Farewell Bend"],
  endurance: ["Deschutes", "Tumalo", "Skyliners", "Elk Lake", "Sparks Lake", "Todd Lake", "Crane Prairie", "Wickiup"],
  tempo: ["Pilot Butte", "Awbrey", "Phil’s", "Shevlin Loop", "Lava Lands", "Cline Falls"],
  sweetspot: ["Bachelor", "Broken Top", "Tam McArthur", "Tumalo Mountain", "Ball Butte", "Paulina Peak"],
  threshold: ["Smith Rock", "Newberry", "McKenzie Pass", "Santiam", "Sisters", "Dee Wright"],
  vo2: ["Black Butte", "Three Fingered Jack", "Lava Butte", "Mt. Washington", "Belknap"],
  anaerobic: ["Misery Ridge", "Monkey Face", "Asterisk Pass"]
}, oe = {
  recovery: "Recovery",
  endurance: "Endurance",
  tempo: "Tempo",
  sweetspot: "Sweet Spot",
  threshold: "Threshold",
  vo2: "VO2 Max",
  anaerobic: "Anaerobic"
}, In = ["sweetspot", "threshold", "vo2", "anaerobic"], me = (e) => In.includes(e), Qe = (e, t, n) => Math.max(t, Math.min(n, e)), He = (e, t = 2) => Math.round(e * 10 ** t) / 10 ** t;
function ut(e) {
  let t = 0, n = 0;
  for (const r of e) {
    const s = r.start, i = r.end ?? r.start, c = r.end === void 0 ? 1 : 8;
    let p = 0;
    for (let u = 0; u < c; u++) {
      const f = s + (i - s) * ((u + 0.5) / c);
      p += f ** 4;
    }
    n += p / c * r.sec, t += r.sec;
  }
  const a = t ? (n / t) ** 0.25 : 0;
  return { seconds: t, if: He(a), tss: Math.round(t / 3600 * a * a * 100) };
}
function Dn(e, t, n) {
  const a = Qe(t, 1, 10);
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
function Fn(e, t, n, a = 0) {
  const r = Rn[e];
  return r[(Math.round(t / 15) + n + a) % r.length];
}
function j(e, t, n, a = {}) {
  t = Qe(Math.round(t / 5) * 5, 20, 360), n = He(Qe(n, 1, 10), 1);
  const r = a.variant ?? "standard", s = [], i = t >= 45 ? 10 : 5, c = t >= 45 ? 5 : 3;
  let p = t - i - c;
  s.push({ sec: i * 60, start: 0.45, end: 0.7 });
  let u = "";
  if (a.opener) {
    const d = p - 9;
    s.push({ sec: Math.max(0, d) * 60, start: 0.65 });
    for (let w = 0; w < 3; w++)
      s.push({ sec: 60, start: 1.15 }), s.push({ sec: 120, start: 0.55 });
    u = "Easy spin with 3 × 1 min openers to wake the legs up before race day.";
  } else if (e === "recovery")
    s.push({ sec: p * 60, start: 0.5 }), u = "Very easy spinning to help you absorb recent training. Keep it conversational.";
  else if (e === "endurance") {
    const d = 0.63 + n * 7e-3;
    if (n >= 4 && p >= 60) {
      const w = Math.floor(p / 30);
      for (let A = 0; A < w; A++)
        s.push({ sec: 1560, start: d }), s.push({ sec: 240, start: 0.82 });
      const y = p - w * 30;
      y > 0 && s.push({ sec: y * 60, start: d }), u = `Steady aerobic riding at ${Math.round(d * 100)}% with short tempo surges every 30 minutes to build durability.`;
    } else
      s.push({ sec: p * 60, start: d }), u = `Steady aerobic riding at ${Math.round(d * 100)}% FTP. Smooth pedaling, fuel early.`;
  } else {
    const d = Dn(e, n, r);
    d.work = e === "vo2" ? Math.round(d.work * 2) / 2 : e === "anaerobic" ? Math.round(d.work * 4) / 4 : Math.round(d.work), d.rest = e === "vo2" ? d.work : d.rest, d.work > p && (d.work = Math.floor(p));
    const w = d.work + d.rest;
    let y = Math.max(1, Math.floor((p + d.rest) / w));
    y = Math.max(1, Math.min(y, Math.floor(d.maxWork / d.work)));
    for (let F = 0; F < y; F++) {
      if (r === "overunder" && e === "threshold") {
        const P = Math.max(1, Math.round(d.work / 3));
        for (let N = 0; N < P; N++)
          s.push({ sec: 120, start: 0.95 }), s.push({ sec: 60, start: 1.05 });
      } else
        s.push({ sec: Math.round(d.work * 60), start: He(d.on) });
      F < y - 1 && s.push({ sec: Math.round(d.rest * 60), start: d.off });
    }
    const A = s.slice(1).reduce((F, P) => F + P.sec, 0) / 60, M = p - A;
    M >= 1 && s.push({ sec: Math.round(M * 60), start: 0.65 });
    const L = d.work < 1 ? `${Math.round(d.work * 60)} sec` : `${He(d.work, 1)} min`;
    u = `${y} × ${L} ${d.label} at ${Math.round(d.on * 100)}% FTP` + (M >= 5 ? `, finishing with ${Math.round(M)} min endurance.` : ".");
  }
  s.push({ sec: c * 60, start: 0.65, end: 0.45 }), p = 0;
  const f = ut(s), m = a.opener ? "Starting Line" : Fn(e, t, Math.floor(n), r === "standard" ? 0 : 3);
  return {
    id: `${e}-${t}-${n}-${r}${a.opener ? "-op" : ""}`,
    name: m,
    zone: e,
    level: n,
    minutes: Math.round(f.seconds / 60),
    steps: s,
    if: f.if,
    tss: f.tss,
    summary: u
  };
}
function Bn(e, t) {
  const n = [], a = (r) => {
    !n.some((s) => s.id === r.id) && r.id !== e.id && n.push(r);
  };
  return a(j(e.zone, e.minutes, e.level - 1)), a(j(e.zone, e.minutes, e.level + 1)), e.minutes > 45 && a(j(e.zone, e.minutes - 30, e.level)), e.minutes + 30 <= Math.max(t, e.minutes) && a(j(e.zone, e.minutes + 30, e.level)), me(e.zone) && a(j("endurance", e.minutes, 3)), a(j("recovery", Math.min(60, e.minutes), 1)), n;
}
const Wn = (e, t, n) => {
  let a = 0;
  for (const r of e.steps) {
    if (n < a + r.sec) {
      const s = r.end === void 0 ? r.start : r.start + (r.end - r.start) * ((n - a) / r.sec);
      return Math.round(s * t);
    }
    a += r.sec;
  }
  return 0;
}, Nn = {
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
}, Hn = {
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
}, zn = {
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
}, qn = {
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
function On(e, t, n) {
  return e === "event" || e === "taper" || n <= 2 ? 0 : t ? e === "base" ? 1 : 0 : e === "base" ? 2 : 1;
}
function Tt(e, t) {
  return e === "base" ? t % 2 === 0 ? Nn : Hn : e === "build" ? zn : qn;
}
function et(e, t) {
  const a = (e.movingSeconds && e.movingSeconds > 0 ? e.movingSeconds : e.duration) / 3600, r = e.source && e.source !== "CSV", s = e.weightedPower ?? (r && e.avgPower ? e.avgPower * 1.05 : null);
  if (s && s > 30) {
    const i = Math.min(1.2, s / t);
    return { tss: Math.round(a * i * i * 100), estimated: !1 };
  }
  return { tss: Math.round(a * 50), estimated: !0 };
}
function Yn(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const a of e) {
    const r = Re(new Date(a.start));
    n.set(r, (n.get(r) ?? 0) + et(a, t).tss);
  }
  return n;
}
function _n(e, t, n = 365) {
  let a = 0, r = 0;
  const s = 1 - Math.exp(-1 / 42), i = 1 - Math.exp(-1 / 7);
  for (let c = n; c >= 0; c--) {
    const p = e.get(B(t, -c)) ?? 0;
    a += (p - a) * s, r += (p - r) * i;
  }
  return { ctl: Math.round(a), atl: Math.round(r) };
}
function Ue(e, t, n) {
  const a = (/* @__PURE__ */ new Date(B(n, 1) + "T00:00:00")).getTime(), r = e.filter((M) => M.start < a);
  if (!r.length) return null;
  const s = Yn(r, t), { ctl: i, atl: c } = _n(s, n), p = (M) => a - M * 864e5, u = r.filter((M) => M.start >= p(56)), f = r.filter((M) => M.start >= p(42)), m = Math.round(f.reduce((M, L) => M + L.duration, 0) / 3600 / 6 * 10) / 10, d = Math.round(f.reduce((M, L) => M + et(L, t).tss, 0) / 6), w = Math.round(Math.max(0, ...u.map((M) => (M.movingSeconds ?? M.duration) / 60))), y = Math.max(0, ...r.filter((M) => M.start >= p(120)).map((M) => M.best20minWatts ?? 0)), A = u.filter((M) => !et(M, t).estimated).length;
  return {
    asOf: n,
    rides: r.length,
    recentRides: u.length,
    weeklyHours: m,
    weeklyTss: d,
    ctl: i,
    atl: c,
    longestMin: w,
    ftpEstimate: y > 100 ? Math.round(y * 0.95) : null,
    powerShare: u.length ? Math.round(A / u.length * 100) / 100 : 0
  };
}
const jn = (e) => e ? Math.max(-1.5, Math.min(2, (e.ctl - 45) / 15)) : 0;
function Vn(e, t) {
  if (!e || t > 5) return null;
  const n = Math.max(e.weeklyTss, e.ctl * 7, 150);
  return Math.round(n * 1.08 ** (t + 1));
}
function Un(e, t) {
  return !e || t > 5 ? null : Math.round(Math.max(90, e.longestMin) * 1.12 ** (t + 1) / 5) * 5;
}
function fe(e) {
  var n;
  return ((n = e.events) != null && n.length ? e.events : e.event ? [e.event] : []).map((a, r) => ({ ...a, id: a.id || `ev-${r + 1}-${a.start}`, priority: a.priority ?? "A", end: a.end && a.end >= a.start ? a.end : a.start })).sort((a, r) => a.start.localeCompare(r.start));
}
const Gn = (e) => fe(e).filter((t) => t.priority === "A");
function tt(e, t) {
  const n = Gn(e);
  return n.find((a) => a.end >= t) ?? n.at(-1) ?? fe(e)[0];
}
const Xn = (e, t) => fe(e).find((n) => n.end >= t);
function Zn(e, t = !1) {
  const n = e >= 1 ? 1 : 0;
  let a = e - n;
  if (t) {
    const i = Math.min(5, Math.ceil(a * 0.4));
    let c = a - i, p = 0;
    return c > 8 && (p = c - 8, c = 8), [["base", p], ["build", c], ["specialty", i], ["taper", n]];
  }
  const r = Math.min(5, Math.max(0, Math.ceil(a * 0.25)));
  a -= r;
  const s = Math.min(8, Math.max(0, Math.ceil(a * 0.45)));
  return a -= s, [["base", a], ["build", s], ["specialty", r], ["taper", n]];
}
function Kn(e, t) {
  const n = [];
  let a = z(e);
  const r = t.filter((s) => s.priority === "A" && s.end >= e);
  return r.forEach((s, i) => {
    const c = z(s.start), p = Math.max(0, Math.round(G(a, c) / 7));
    for (const [f, m] of Zn(p, i > 0))
      for (let d = 1; d <= m; d++) {
        const w = f !== "taper" && d % 4 === 0 && !(f === "specialty" && d === m);
        n.push({ start: a, phase: f, phaseWeek: d, phaseWeeks: m, recovery: w, label: Qn(f, d, m, w), eventId: s.id }), a = B(a, 7);
      }
    for (let f = c; f <= z(s.end); f = B(f, 7))
      n.some((m) => m.start === f) || n.push({ start: f, phase: "event", phaseWeek: 1, phaseWeeks: 1, recovery: !1, label: `${s.name} week`, eventId: s.id });
    a = B(z(s.end), 7);
    const u = r[i + 1];
    u && G(a, z(u.start)) >= 14 && (n.push({ start: a, phase: "base", phaseWeek: 1, phaseWeeks: 1, recovery: !0, label: `Recovery after ${s.name}`, eventId: u.id }), a = B(a, 7));
  }), n;
}
const Qt = { base: "Base", build: "Build", specialty: "Specialty", taper: "Taper", event: "Race" }, Jn = (e) => Qt[e];
function Qn(e, t, n, a) {
  return e === "taper" ? "Taper week" : `${Qt[e]} ${t} of ${n}${a ? ", recovery" : ""}`;
}
const de = (e, t) => e.weekOverrides[t] ?? e.availability;
function es(e) {
  if (e.phase === "taper" || e.phase === "event") return 3;
  const t = e.phaseWeek - 1 - Math.floor((e.phaseWeek - 1) / 4), a = (e.phase === "base" ? 1.5 : e.phase === "build" ? 3 : 4.5) + t * (e.phase === "base" ? 0.6 : 0.8);
  return Math.min(9.5, e.recovery ? a - 1.5 : a);
}
function ts(e) {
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
const en = (e) => e.includes("overunder") ? { variant: "overunder" } : e.includes("climb") ? { variant: "climb" } : void 0;
let ns = 0;
const pt = (e, t) => `${t}-${e}-${(++ns).toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
function we(e, t, n, a, r, s) {
  return { id: pt(e, "ride"), date: e, plannedDate: e, kind: "ride", role: t, plannedRole: t, workout: j(n, a, r, s), status: "planned", locked: !1 };
}
function ss(e, t, n) {
  var Q;
  const a = de(t, e.start), r = [0, 1, 2, 3, 4, 5, 6].map((x) => B(e.start, x));
  if (e.phase === "event") return as(e, t, r, a, fe(t).find((x) => x.id === e.eventId) ?? tt(t, e.start));
  let s = [0, 1, 2, 3, 4, 5, 6].filter((x) => a[x] >= 30);
  if (s.length === 7) {
    const x = s.reduce((I, Y) => a[Y] < a[I] ? Y : I, 0);
    s = s.filter((I) => I !== x);
  }
  if (!s.length) return [];
  const i = e.recovery ? 0.65 : e.phase === "taper" ? 0.6 : 1, c = Math.max(1, Math.min(9.5, es(e) + (e.phase === "taper" ? 0 : jn(t.baseline)))), p = s.reduce((x, I) => x + a[I], 0), u = s.filter((x) => x >= 5), f = u.length ? u : s, m = s.length >= 3 && Math.max(...f.map((x) => a[x])) >= 90 ? f.reduce((x, I) => a[I] > a[x] ? I : x) : -1;
  let d = e.recovery ? 0 : e.phase === "taper" ? 1 : 2;
  !e.recovery && (e.phase === "build" || e.phase === "specialty") && s.length >= 5 && p >= 420 && (d = 3), d = Math.min(d, s.filter((x) => x !== m).length);
  const w = [], y = s.filter((x) => x !== m && a[x] >= 45).sort((x, I) => A(I) - A(x));
  function A(x) {
    return a[x] - (m >= 0 && x === m + 1 ? 60 : 0) - (x === 0 ? 10 : 0);
  }
  for (const x of y) {
    if (w.length >= d) break;
    w.some((I) => Math.abs(I - x) === 1) || w.push(x);
  }
  w.sort((x, I) => x - I);
  const M = ts(e), L = [], F = /* @__PURE__ */ new Map();
  if (w.forEach((x, I) => {
    var De;
    const Y = M[I % M.length], Z = e.phase === "taper" ? 0 : ((De = t.progress) == null ? void 0 : De[Y.zone]) ?? 0, ee = we(r[x], "key", Y.zone, Math.min(a[x], Y.cap) * i, Math.max(1, Math.min(10, c + Z)), Y.opts);
    F.set(x, ee);
  }), m >= 0) {
    const x = "endurance", I = e.phase === "base" ? 3 : e.phase === "build" ? 5 : 6;
    F.set(m, we(r[m], "long", x, Math.min(a[m], 300) * i, e.recovery ? 2 : Math.max(1, Math.min(10, I + (((Q = t.progress) == null ? void 0 : Q.endurance) ?? 0)))));
  }
  for (const x of s) {
    if (F.has(x)) continue;
    const I = w.includes(x - 1), Y = (e.recovery || I) && I ? "recovery" : "endurance";
    F.set(x, we(r[x], Y === "recovery" ? "recovery" : "easy", Y, Math.min(a[x], 75) * i, 2));
  }
  const P = On(e.phase, e.recovery, n), N = [], H = Tt(e.phase, e.phaseWeek % 2), q = (x) => {
    const I = F.get(x), Y = a[x] - H.minutes;
    return w.includes(x) || x === m ? Y >= 60 : Y >= 0 || I !== void 0 && Y >= -15;
  }, ue = [...w, ...s.filter((x) => !w.includes(x) && x !== m), m];
  for (const x of ue) {
    if (N.length >= P) break;
    x < 0 || !q(x) || w.includes(x + 1) || N.some((I) => Math.abs(I - x) <= 1) || N.push(x);
  }
  return N.forEach((x, I) => {
    const Y = Tt(e.phase, I + e.phaseWeek % 2);
    L.push({ id: pt(r[x], "str"), date: r[x], plannedDate: r[x], kind: "strength", role: "easy", strength: Y, status: "planned", locked: !1 });
    const Z = F.get(x);
    if (Z != null && Z.workout) {
      const ee = a[x] - Y.minutes;
      ee < 30 ? F.delete(x) : ee < Z.workout.minutes && (Z.workout = j(Z.workout.zone, ee, Z.workout.level, en(Z.workout.id)));
    }
  }), [...F.values(), ...L].sort((x, I) => x.date.localeCompare(I.date));
}
function as(e, t, n, a, r) {
  const s = [], { start: i, end: c } = r, p = (m) => a[m] >= 30, u = (m) => G(m, i), f = [1, 2].map((m) => n.findIndex((d) => u(d) === m)).find((m) => m >= 0 && p(m)) ?? -1;
  return n.forEach((m, d) => {
    if (m >= i && m <= c) {
      s.push(tn(r, m));
      return;
    }
    if (m > c || !p(d)) return;
    const w = Math.min(a[d], 60);
    d === f ? s.push(we(m, "opener", "endurance", 40, 2, { opener: !0 })) : u(m) === 3 && f !== d + 1 ? s.push(we(m, "key", "vo2", Math.min(w, 50), 2)) : u(m) >= 4 && s.push(we(m, "easy", "endurance", Math.min(w, 45), 2));
  }), s;
}
function tn(e, t) {
  const a = G(e.start, e.end) + 1 > 1 ? `${e.name}, day ${G(e.start, t) + 1}` : e.name;
  return { id: pt(t, "evt"), date: t, plannedDate: t, kind: "event", role: "key", eventLabel: a, eventId: e.id, priority: e.priority, status: "planned", locked: !0 };
}
function rs(e, t, n) {
  let a = e;
  const r = (p) => p.kind === "ride" && !!p.workout && ["sweetspot", "threshold", "vo2", "anaerobic"].includes(p.workout.zone), s = (p) => a.filter((u) => u.date === p && u.kind === "ride"), i = (p, u, f, m) => {
    for (const d of s(p))
      m && !r(d) || (d.workout = j(u, Math.min(f, d.workout.minutes), u === "recovery" ? 1 : 2), d.role = u === "recovery" ? "recovery" : "easy");
  }, c = (p) => {
    a = a.filter((u) => !(u.date === p && u.kind === "strength"));
  };
  for (const p of fe(t).filter((u) => u.priority !== "A" && u.end >= n)) {
    for (let m = p.start; m <= p.end; m = B(m, 1))
      m < n || a.some((d) => d.date === m && d.kind === "event") || (a = a.filter((d) => !(d.date === m && (d.kind === "ride" || d.kind === "strength"))), a.push(tn(p, m)));
    const u = B(p.start, -1), f = B(p.end, 1);
    if (c(u), c(f), p.priority === "B") {
      for (const m of s(u))
        m.workout = j("endurance", 40, 2, { opener: !0 }), m.role = "opener";
      i(B(p.start, -2), "endurance", 60, !0);
    } else
      i(u, "endurance", 60, !0);
    i(f, "recovery", 45, !1);
  }
  return a.sort((p, u) => p.date.localeCompare(u.date));
}
function os(e, t, n) {
  if (n < 0) return;
  const a = e.filter((p) => p.kind === "ride" && p.workout && p.role !== "opener"), r = Un(t.baseline, n), s = (p, u) => {
    const f = p.workout;
    u < f.minutes && (p.workout = j(f.zone, u, f.level, en(f.id)));
  };
  if (r)
    for (const p of a) p.role === "long" && s(p, r);
  const i = Vn(t.baseline, n);
  if (!i) return;
  const c = () => a.reduce((p, u) => p + u.workout.tss, 0);
  for (const p of [["easy", "recovery", "long"], ["key"]]) {
    const u = c() - i;
    if (u <= 0) return;
    const f = a.filter((w) => p.includes(w.role)), m = f.reduce((w, y) => w + y.workout.tss, 0);
    if (!m) continue;
    const d = Math.max(0.45, 1 - u / m);
    for (const w of f) s(w, Math.max(w.role === "key" ? 45 : 30, Math.round(w.workout.minutes * d / 5) * 5));
  }
}
function nn(e, t) {
  const n = fe(e), a = Kn(e.planStart, n), r = z(t);
  let s = [];
  for (const i of a) {
    if (i.start < r) continue;
    const c = n.find((f) => f.id === i.eventId), p = c ? Math.round(G(i.start, z(c.start)) / 7) : 99, u = ss(i, e, p).filter((f) => f.date >= t || f.kind === "event");
    e.baseline && i.phase !== "event" && os(u, e, Math.round(G(z(e.baseline.asOf), i.start) / 7)), s.push(...u);
  }
  return s = rs(s, e, t), { weeks: a, items: s };
}
function is(e, t) {
  const { weeks: n, items: a } = nn(e, e.planStart > t ? e.planStart : t);
  return { version: 5, settings: e, weeks: n, items: a, checkIns: [], changes: [] };
}
function Pe(e, t) {
  const n = e.items.filter((i) => i.date < t || i.kind !== "event" && (i.locked || i.status === "done" || i.kind === "outside")), { weeks: a, items: r } = nn(e.settings, t), s = r.filter((i) => i.kind === "event" ? !n.some((c) => c.kind === "event" && c.date === i.date) : !n.some((c) => c.date === i.date && c.locked && (c.kind === i.kind || c.kind === "outside" && i.kind === "ride")));
  return { ...e, weeks: a, items: [...n, ...s].sort((i, c) => i.date.localeCompare(c.date)) };
}
const cs = { id: "ev-otgg-2027", name: "Oregon Trail Gravel Grinder", start: "2027-07-07", end: "2027-07-11", miles: 300, climbPerDayFt: 4e3, priority: "A" }, xt = { name: "Stage race", start: "2027-06-11" }, Et = (e) => ({
  ftp: 280,
  // Mon off, Tue 75, Wed 60, Thu 75, Fri off, Sat 150, Sun 120 → 8 h max
  availability: [0, 75, 60, 75, 0, 150, 120],
  weekOverrides: {},
  // A neutral starting goal; first-time setup asks for the real one.
  events: [{ id: "ev-goal", name: "My goal event", start: B(e, 112), end: B(e, 112), miles: 0, climbPerDayFt: 0, priority: "A" }],
  planStart: e
}), ae = { classic: "Classic", cyclequest: "Pedalborne", pedalkin: "Spindlkin" };
function nt(e) {
  const t = e.workout;
  if (!t) return { mode: "classic", why: "Structured ride." };
  const n = t.summary.replace(/\.$/, "").replace(/, finishing with .*$/, "");
  if (t.id.startsWith("ramp")) return { mode: "classic", why: "The ramp test needs exact watts. Ride it in Classic so ERG sets each step." };
  if (e.role === "opener") return { mode: "cyclequest", why: "Race-week openers: an easy spin with three 1-minute efforts to wake up your legs." };
  switch (t.zone) {
    case "vo2":
      return { mode: "cyclequest", why: `VO2 intervals suit Pedalborne’s battles. Aim for ${n}.` };
    case "anaerobic":
      return { mode: "cyclequest", why: `Short, very hard efforts suit Pedalborne’s battles. Aim for ${n}.` };
    case "threshold":
      return { mode: "cyclequest", why: `Threshold intervals in Pedalborne. Aim for ${n}.` };
    case "sweetspot":
    case "tempo":
      return { mode: "cyclequest", why: `Interval day in Pedalborne. Aim for ${n}.` };
    case "recovery":
      return { mode: "pedalkin", why: "Easy spin. Keep it light and let Spindlkin keep you company." };
  }
  return t.minutes >= 90 ? { mode: "pedalkin", why: `${Math.floor(t.minutes / 60)}h${t.minutes % 60 ? ` ${t.minutes % 60}m` : ""} of steady endurance. Spindlkin keeps you company for the long ones.` } : { mode: "pedalkin", why: "Steady endurance riding. A relaxed Spindlkin session." };
}
const We = (e, t) => e.mode ?? nt(e).mode, V = (e) => {
  if (e.kind === "strength") return e.strength.name;
  if (e.kind === "event") return e.eventLabel ?? "Event";
  if (e.kind === "outside") return `${e.actual.name} (${e.actual.minutes} min)`;
  const t = e.workout;
  return `${t.name} (${oe[t.zone]}, ${t.minutes} min)`;
};
function Se(e) {
  if (e.status === "skipped" || e.status === "missed") return !1;
  if (e.kind === "event") return !0;
  if (e.kind === "outside") {
    const t = e.actual;
    return Math.sqrt(t.tss / (t.minutes / 60) / 100) >= 0.85 || t.tss >= 150;
  }
  return e.kind === "ride" && !!e.workout && me(e.workout.zone);
}
const Me = (e, t) => e.items.filter((n) => n.date === t && (n.kind === "ride" || n.kind === "outside" || n.kind === "event") && n.status !== "skipped"), ce = (e, t) => Me(e, t).some(Se), Ct = (e, t) => !e.locked && e.status === "planned" && e.date >= t && e.kind === "ride";
function le(e, t, n, a) {
  const r = { itemId: t.id, date: t.date, before: n, after: V(t), reason: a, at: Date.now() };
  return e.changes.unshift(r), e.changes.splice(60), r;
}
function At(e, t, n) {
  const a = V(t);
  return t.workout = j("endurance", t.workout.minutes, 3), t.role = "easy", le(e, t, a, n);
}
function Pt(e, t, n, a) {
  const r = e.items.find((f) => f.id === t);
  if (!r || r.date === n || r.status !== "planned" || r.kind === "event" || r.kind === "outside") return [];
  if (n < a) return [];
  const s = r.date, i = [], c = `${V(r)} on ${O(s)}`, p = e.items.find((f) => f.date === n && f.kind === r.kind && f.status === "planned" && f.id !== t);
  if (p) {
    const f = `${V(p)} on ${O(n)}`;
    p.date = s, i.push(le(e, p, f, `Swapped to ${O(s)} to make room for your move.`));
  }
  r.date = n, r.locked = !0, i.push(le(e, r, c, `You moved this to ${O(n)}.`)), de(e.settings, z(n))[pe(n)] === 0 && i.push(le(e, r, V(r), `Heads-up: ${O(n)} is one of your rest days. Coach kept it there because you chose it.`));
  const u = /* @__PURE__ */ new Set([z(s), z(n)]);
  return i.push(...Ee(e, [...u], a)), i;
}
function Lt(e, t, n, a, r = "You swapped this workout.") {
  const s = e.items.find((c) => c.id === t);
  if (!s || s.kind !== "ride" || s.status !== "planned") return [];
  const i = V(s);
  return s.workout = n, s.role = me(n.zone) ? "key" : "easy", s.locked = !0, [le(e, s, i, r), ...Ee(e, [z(s.date)], a)];
}
function ds(e, t, n, a) {
  const r = e.items.find((s) => s.id === t);
  return r ? (r.status = n, n === "skipped" ? Ee(e, [z(r.date)], a) : []) : [];
}
function Ee(e, t, n) {
  const a = [];
  for (const r of t.sort()) {
    const s = [0, 1, 2, 3, 4, 5, 6].map((f) => B(r, f)), i = e.items.filter((f) => f.date >= r && f.date <= s[6]), c = e.items.filter((f) => f.plannedDate >= r && f.plannedDate <= s[6] && f.kind === "ride" && f.plannedRole === "key").length, p = i.filter((f) => f.kind !== "strength" && Se(f)), u = Math.max(c, p.filter((f) => f.locked || f.kind === "event" || f.kind === "outside" || f.status === "done").length);
    if (p.length > u) {
      const f = p.filter((m) => Ct(m, n)).sort((m, d) => d.date.localeCompare(m.date)).slice(0, p.length - u);
      for (const m of f) a.push(At(e, m, `This week already had ${u} hard session${u === 1 ? "" : "s"}, so this one became endurance.`));
    }
    for (let f = -1; f < 7; f++) {
      const m = B(r, f), d = B(m, 1);
      if (d < n || !ce(e, m) || !ce(e, d)) continue;
      const w = [...Me(e, d), ...Me(e, m)].find((A) => Se(A) && Ct(A, n));
      if (!w) continue;
      const y = ls(e, w, s, n);
      a.push(y ?? At(e, w, "Changed to endurance so you don’t have two hard days in a row."));
    }
    for (const f of i.filter((m) => m.kind === "strength" && m.status === "planned" && m.date >= n))
      if (ce(e, B(f.date, 1))) {
        const m = "Heads-up: lifting the day before a hard ride can blunt it. Consider moving one of them.";
        e.changes.some((d) => d.itemId === f.id && d.reason === m && d.date === f.date) || a.push(le(e, f, V(f), m));
      }
  }
  return a;
}
function ls(e, t, n, a) {
  const r = de(e.settings, n[0]), s = t.workout.minutes, i = t.date;
  for (const c of n) {
    if (c < a || c === i || r[pe(c)] < Math.min(s, 60)) continue;
    const p = Me(e, c);
    if (p.some((d) => Se(d) || d.locked || d.status !== "planned" || d.kind !== "ride" || d.role === "long")) continue;
    const u = de(e.settings, z(i))[pe(i)];
    if (p.some((d) => {
      var w;
      return (((w = d.workout) == null ? void 0 : w.minutes) ?? 0) > u + 5;
    })) continue;
    t.date = c;
    const f = !ce(e, B(c, -1)) && !ce(e, B(c, 1));
    if (t.date = i, !f) continue;
    const m = `${V(t)} on ${O(i)}`;
    for (const d of p)
      d.date = i;
    return t.date = c, le(e, t, m, `Moved to ${O(c)} so there’s an easy day between hard sessions${p.length ? " (swapped with the easy ride)" : ""}.`);
  }
  return null;
}
function us(e, t, n) {
  var i, c;
  const a = e.items.find((p) => p.id === t);
  if (!a || a.status !== "missed" || a.kind === "event" || a.kind === "outside") return [];
  const r = a.kind === "ride" && Se({ ...a, status: "planned" }), s = ((i = a.workout) == null ? void 0 : i.minutes) ?? ((c = a.strength) == null ? void 0 : c.minutes) ?? 45;
  for (let p = 0; p < 7; p++) {
    const u = B(n, p);
    if (de(e.settings, z(u))[pe(u)] < Math.min(s, 45)) continue;
    if (a.kind === "strength") {
      if (e.items.some((d) => d.date === u && d.kind === "strength" && d.status === "planned") || ce(e, B(u, 1))) continue;
    } else if (ce(e, u) || Me(e, u).some((d) => d.locked || d.status !== "planned") || r && (ce(e, B(u, -1)) || ce(e, B(u, 1)))) continue;
    const f = `${V(a)} on ${O(a.date)} (missed)`, m = [];
    if (a.kind === "ride") for (const d of Me(e, u)) {
      const w = V(d);
      d.status = "skipped", m.push(le(e, d, w, `Replaced by your rescheduled ${a.workout.name}.`));
    }
    return a.date = u, a.status = "planned", a.locked = !0, m.push(le(e, a, f, `Rescheduled to ${O(u)}.`)), [...m, ...Ee(e, [z(u)], n)];
  }
  return [];
}
function ps(e, t) {
  const n = e.filter((a) => a.date < t && a.restingHr).slice(-14).map((a) => a.restingHr);
  return n.length >= 3 ? n.reduce((a, r) => a + r, 0) / n.length : void 0;
}
function Rt(e, t = []) {
  let n = 0;
  const a = [], r = (c, p) => {
    n += c, a.push(p);
  };
  e.bodyBattery < 25 ? r(3, `Body Battery is very low (${e.bodyBattery})`) : e.bodyBattery < 45 && r(1, `Body Battery is low (${e.bodyBattery})`), e.sleepScore < 50 ? r(2, `Sleep score is poor (${e.sleepScore})`) : e.sleepScore < 65 && r(1, `Sleep score is fair (${e.sleepScore})`), e.hrvStatus === "poor" ? r(3, "HRV status is Poor") : e.hrvStatus === "low" ? r(2, "HRV status is Low") : e.hrvStatus === "unbalanced" && r(1, "HRV status is Unbalanced");
  const s = ps(t, e.date);
  s && e.restingHr && e.restingHr - s >= 7 ? r(2, `Resting HR is ${Math.round(e.restingHr - s)} bpm above your usual`) : s && e.restingHr && e.restingHr - s >= 4 && r(1, `Resting HR is a little high (+${Math.round(e.restingHr - s)})`), e.feel <= 1 ? r(3, "You feel awful") : e.feel === 2 && r(1, "You feel below par");
  const i = n >= 4 ? "red" : n >= 2 ? "yellow" : "green";
  return a.length || a.push("Everything looks normal"), { level: i, reasons: a, score: n };
}
function It(e, t) {
  if (!(e != null && e.workout) || e.status !== "planned" || t.level === "green" || e.locked) return null;
  const n = e.workout;
  return t.level === "red" ? n.zone === "recovery" ? null : { workout: j("recovery", Math.min(45, n.minutes), 1), why: "Several recovery signals are off. Swap to an easy spin today; Coach will keep the week balanced." } : me(n.zone) ? { workout: j(n.zone, n.minutes, Math.max(1, n.level - 1.5)), why: "Some signals are a bit low. Same workout type, easier version." } : n.minutes > 60 ? { workout: j(n.zone, Math.max(45, n.minutes - 30), n.level), why: "Some signals are a bit low. Shorter ride today." } : null;
}
const fs = { 1: 0.5, 2: 0.6, 3: 0.68, 4: 0.75, 5: 0.82, 6: 0.88, 7: 0.93, 8: 0.98, 9: 1.03, 10: 1.08 };
function sn(e, t, n, a, r) {
  const s = r ? Math.min(1.2, r / t) : n ? Math.min(1.2, n * 1.06 / t) : fs[Math.round(a ?? 4)] ?? 0.75;
  return Math.round(e / 60 * s * s * 100);
}
function ft(e, t, n) {
  const a = sn(t.minutes, e.settings.ftp, t.avgPower, t.rpe, t.normalizedPower), r = {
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
  const s = [], i = e.items.find((u) => u.date === t.date && u.kind === "ride" && (u.status === "planned" || u.status === "missed")) ?? e.items.find((u) => u.date === t.date && u.kind === "ride" && u.status === "skipped" && e.changes.some((f) => f.itemId === u.id && /Your riding counts instead/.test(f.reason)));
  if (i != null && i.workout) {
    const u = V(i), f = e.items.filter((w) => w.date === t.date && w.kind === "outside").reduce((w, y) => {
      var A;
      return w + (((A = y.actual) == null ? void 0 : A.tss) ?? 0);
    }, 0), m = f >= i.workout.tss * 0.7, d = !m && t.date >= n;
    d || (i.status = m ? "done" : "skipped"), m && (i.completedByRides = !0), s.push({
      itemId: i.id,
      date: t.date,
      before: u,
      after: m ? "Completed by your ride" : d ? u : "Replaced by your ride",
      reason: m ? `Your riding (${f} TSS) covered the planned ${i.workout.tss} TSS.` : d ? `Your ${Math.round(t.minutes)}-minute ride counts toward this week. Today’s workout is still on if you have time.` : `Your riding counts instead (${f} TSS vs ${i.workout.tss} planned).`,
      at: Date.now()
    });
  }
  const c = B(t.date, 1);
  if ((Se(r) || (i != null && i.workout ? a >= i.workout.tss * 1.4 && a >= 100 : a >= 120)) && c >= n) {
    const u = e.items.find((f) => f.date === c && f.kind === "ride" && f.status === "planned" && !f.locked && f.workout && me(f.workout.zone));
    if (u) {
      const f = V(u);
      u.workout = j("endurance", Math.min(u.workout.minutes, 75), 2), u.role = "easy", s.push({ itemId: u.id, date: c, before: f, after: V(u), reason: `Your ride on the ${t.date.slice(8)} was a big day (${a} TSS), so tomorrow is easier.`, at: Date.now() });
    }
  }
  return e.changes.unshift(...s), s.push(...an(e, t.date, n)), s.push(...Ee(e, [z(t.date), z(c)], n)), s;
}
function an(e, t, n) {
  const a = z(t), r = B(a, 6);
  if (r < n) return [];
  const s = e.items.filter((m) => m.date >= a && m.date <= r), i = e.items.filter((m) => m.plannedDate >= a && m.plannedDate <= r && m.kind === "ride" && m.workout && m.plannedRole).reduce((m, d) => m + d.workout.tss, 0);
  if (i < 60) return [];
  const c = s.filter((m) => m.status === "done").reduce((m, d) => {
    var w, y;
    return m + (((w = d.actual) == null ? void 0 : w.tss) ?? ((y = d.workout) == null ? void 0 : y.tss) ?? 0);
  }, 0), p = () => s.filter((m) => m.kind === "ride" && m.status === "planned" && m.date >= n).reduce((m, d) => {
    var w;
    return m + (((w = d.workout) == null ? void 0 : w.tss) ?? 0);
  }, 0), u = [], f = s.filter((m) => m.kind === "ride" && m.status === "planned" && !m.locked && m.date > n && m.workout && me(m.workout.zone)).sort((m, d) => m.date.localeCompare(d.date));
  for (const m of f) {
    if (c + p() - i * 1.2 <= 0) break;
    const w = V(m);
    m.workout = j("endurance", Math.min(m.workout.minutes, 60), 2), m.role = "easy";
    const y = {
      itemId: m.id,
      date: m.date,
      before: w,
      after: V(m),
      reason: `You’ve ridden more than planned this week (${Math.round(c)} TSS done), so Coach eased this to keep the week manageable.`,
      at: Date.now()
    };
    e.changes.unshift(y), u.push(y);
  }
  return u;
}
const ms = ["classic", "survival", "cyclequest", "pedalkin", "wattbound"], hs = { classic: "Classic ride", survival: "Survival ride", cyclequest: "Pedalborne ride", pedalkin: "Spindlkin ride", wattbound: "Wattbound raid" };
function gs(e, t, n) {
  const a = [], r = B(n, -21), s = [...t].filter(Boolean).sort((i, c) => i.start - c.start || c.elapsed - i.elapsed);
  for (const i of s) {
    if (!i || !Number.isFinite(i.start) || !(i.elapsed >= 600)) continue;
    const c = Re(new Date(i.start));
    if (c < r || c > n) continue;
    const p = ms.includes(i.mode) ? i.mode : "classic", u = i.elapsed / 60, f = e.items.find((m) => {
      var d;
      return ((d = m.actual) == null ? void 0 : d.startedAt) && Math.abs(m.actual.startedAt - i.start) < 15 * 6e4;
    });
    if (f) {
      f.kind === "outside" && f.actual && u > f.actual.minutes + 1 && a.push(...vs(e, f, u, i, n));
      continue;
    }
    a.push(...ft(e, {
      date: c,
      minutes: u,
      avgPower: i.avgPower ?? void 0,
      normalizedPower: i.np ?? void 0,
      rpe: i.avgPower || i.np ? void 0 : 4,
      name: i.name || hs[p] || "Ride Breakaway ride",
      source: p,
      startedAt: i.start
    }, n));
  }
  return a;
}
function vs(e, t, n, a, r) {
  const s = t.actual, i = sn(n, e.settings.ftp, a.avgPower ?? void 0, a.avgPower || a.np ? void 0 : 4, a.np ?? void 0);
  s.minutes = Math.round(n), s.tss = i, a.avgPower && (s.avgPower = Math.round(a.avgPower));
  const c = [], p = e.items.filter((f) => f.date === t.date && f.kind === "outside").reduce((f, m) => {
    var d;
    return f + (((d = m.actual) == null ? void 0 : d.tss) ?? 0);
  }, 0), u = e.items.find((f) => f.date === t.date && f.kind === "ride" && ["skipped", "planned", "missed"].includes(f.status) && f.workout && p >= f.workout.tss * 0.7);
  if (u) {
    u.status = "done", u.completedByRides = !0;
    const f = { itemId: u.id, date: t.date, before: V(u), after: "Completed by your ride", reason: `Your riding (${p} TSS) covered the planned ${u.workout.tss} TSS.`, at: Date.now() };
    e.changes.unshift(f), c.push(f);
  }
  return c.push(...an(e, t.date, r)), c;
}
const ys = "breakaway.ride-log.v1";
function bs(e) {
  try {
    const t = JSON.parse(e || "[]");
    return Array.isArray(t) ? t.filter((n) => n && Number.isFinite(n.start) && Number.isFinite(n.elapsed) && n.elapsed > 0 && n.elapsed < 86400).map((n) => ({
      start: n.start,
      elapsed: n.elapsed,
      avgPower: Number.isFinite(n.avgPower) && n.avgPower > 0 ? n.avgPower : null,
      np: Number.isFinite(n.np) && n.np > 0 ? n.np : null,
      mode: typeof n.mode == "string" ? n.mode : null,
      name: typeof n.name == "string" ? n.name.slice(0, 80) : ""
    })) : [];
  } catch {
    return [];
  }
}
function ws(e, t, n) {
  const a = [], r = B(n, -21);
  for (const s of t) {
    if (!s || s.moving < 600 || !Number.isFinite(s.start)) continue;
    const i = Re(new Date(s.start));
    i < r || i > n || e.items.some((c) => {
      var p;
      return ((p = c.actual) == null ? void 0 : p.startedAt) && Math.abs(c.actual.startedAt - s.start) < 15 * 6e4;
    }) || a.push(...ft(e, {
      date: i,
      minutes: s.moving / 60,
      avgPower: s.avgWatts ?? void 0,
      normalizedPower: s.weightedWatts ?? void 0,
      rpe: s.avgWatts || s.weightedWatts ? void 0 : 3,
      name: s.name || "Strava ride",
      source: "strava",
      startedAt: s.start
    }, n));
  }
  return a;
}
function ks(e, t) {
  const n = [];
  for (const a of e.items)
    a.status === "planned" && a.date < t && (a.kind === "ride" || a.kind === "strength") && (a.status = "missed", n.push(a));
  return n;
}
const rn = { recovery: 1.5, endurance: 2, tempo: 2.5, sweetspot: 3, threshold: 3.5, vo2: 4, anaerobic: 4 }, $s = {
  recovery: [],
  endurance: ["tempo"],
  tempo: ["sweetspot", "endurance"],
  sweetspot: ["tempo", "threshold"],
  threshold: ["sweetspot", "vo2"],
  vo2: ["threshold", "anaerobic"],
  anaerobic: ["vo2"]
}, ze = 3, Ss = 28, Ms = 2, ie = (e) => {
  var t;
  return !!((t = e.workout) != null && t.id.startsWith("ramp"));
}, qe = (e, t, n) => Math.max(t, Math.min(n, e));
function st(e, t, n, a) {
  const r = { itemId: t.id, date: t.date, before: n, after: V(t), reason: a, at: Date.now() };
  return e.changes.unshift(r), e.changes.splice(60), r;
}
function Dt(e, t, n, a, r = 0.4) {
  var p;
  const s = (p = e.settings).progress ?? (p.progress = {}), i = {}, c = (u, f) => {
    const m = s[u] ?? 0, d = qe(Math.round((m + f) * 100) / 100, -ze, ze);
    d !== m && (s[u] = d, i[u] = d - m);
  };
  if (n) {
    c(t, n);
    for (const u of $s[t]) c(u, n * r);
  }
  return on(e, i, a), i;
}
function on(e, t, n) {
  for (const a of e.items) {
    if (a.kind !== "ride" || !a.workout || a.locked || a.status !== "planned" || a.date <= n || ie(a) || a.role === "opener") continue;
    const r = t[a.workout.zone];
    if (!r) continue;
    const s = a.workout, i = s.id.includes("overunder") ? "overunder" : s.id.includes("climb") ? "climb" : "standard";
    a.workout = j(s.zone, s.minutes, qe(s.level + r, 1, 10), { variant: i });
  }
}
function at(e, t, n, a, r, s = "endurance") {
  const i = [];
  for (const c of e.items) {
    if (c.kind !== "ride" || !c.workout || c.locked || c.status !== "planned" || ie(c) || c.date <= t || c.date < a || G(t, c.date) > n || !me(c.workout.zone)) continue;
    const p = V(c);
    c.workout = j(s, Math.min(c.workout.minutes, s === "recovery" ? 45 : 60), s === "recovery" ? 1 : 2), c.role = s === "recovery" ? "recovery" : "easy", i.push(st(e, c, p, r));
  }
  return i;
}
function Ts(e, t) {
  return e.items.filter((n) => {
    var a;
    return ((a = n.feedback) == null ? void 0 : a.rating) === "failed" && n.feedback.reason !== "other" && n.date <= t && G(n.date, t) < Ss;
  });
}
function xs(e, t, n, a) {
  const r = e.items.find((M) => M.id === t), s = { changes: [], levels: {}, reassessed: !1, message: "" };
  if (!r || !r.workout) return s;
  r.feedback = { ...n, at: Date.now() };
  const i = r.workout.zone, c = oe[i];
  if (ie(r)) return { ...s, message: "Thanks. Your ramp test is saved." };
  if (n.rating !== "failed") {
    const M = rn[i];
    if (!me(i) && i !== "tempo" && n.rating >= 4) {
      const N = at(e, r.date, 2, a, `Your ${c.toLowerCase()} ride felt ${n.rating === 5 ? "all out" : "very hard"}, a sign of fatigue. Coach eased your next hard day.`);
      return { changes: N, levels: {}, reassessed: !1, message: N.length ? "That should have felt easy, so Coach eased your next hard day." : "Noted. If easy rides keep feeling hard, take an extra rest day." };
    }
    const L = qe((M - n.rating) * 0.35, -0.7, 0.7), F = Dt(e, i, Math.round(L * 100) / 100, a), P = L > 0.05 ? `Your ${c} workouts will get a little harder.` : L < -0.05 ? `Your ${c} workouts will ease back a little.` : `Right on target. Your ${c} workouts stay on track.`;
    return { changes: [], levels: F, reassessed: !1, message: P };
  }
  const p = n.reason ?? "too-hard", f = Dt(e, i, p === "too-hard" ? -1 : p === "other" ? 0 : -0.3, a, 0.5), m = at(e, r.date, 2, a, `After a missed ${c.toLowerCase()} workout, Coach gave you an easier day to recover.`, p === "too-hard" ? "endurance" : "recovery");
  let d = !1;
  const w = Ts(e, a), y = e.settings.reassess && G(e.settings.reassess.since, a) < 14;
  w.length >= Ms && !y && (m.push(...Es(e, a)), d = !0);
  const A = d ? `That's ${w.length} workouts you couldn't finish in the last four weeks, so Coach is reassessing: easier days first, lower levels, then a ramp test to check your FTP.` : p === "too-hard" ? `Coach lowered your ${c} level so the next one is achievable.` : p === "other" ? "Noted. Nothing changes for one-off problems." : "Rest up. Coach eased the next couple of days.";
  return { changes: m, levels: f, reassessed: d, message: A };
}
function Es(e, t) {
  var i, c;
  const n = at(e, B(t, -1), 3, t, "Coach is reassessing after repeated missed workouts: three easier days first.", "recovery"), a = (i = e.settings).progress ?? (i.progress = {}), r = {};
  for (const p of Object.keys(rn)) {
    const u = a[p] ?? 0;
    a[p] = qe(u - 0.7, -ze, ze), r[p] = a[p] - u;
  }
  on(e, r, t);
  const s = cn(e, B(t, 3), t, "Coach scheduled a ramp test to re-check your FTP after repeated missed workouts.");
  return e.settings.reassess = { since: t, rampId: (c = s.item) == null ? void 0 : c.id }, n.push(...s.changes), n;
}
function Cs() {
  const e = [{ sec: 300, start: 0.4, end: 0.5 }];
  for (let n = 0.5; n <= 1.62; n += 0.06) e.push({ sec: 60, start: Math.round(n * 100) / 100 });
  e.push({ sec: 300, start: 0.45, end: 0.35 });
  const t = ut(e);
  return {
    id: "ramp-test",
    name: "Ramp test",
    zone: "threshold",
    level: 5,
    minutes: Math.round(t.seconds / 60),
    steps: e,
    if: t.if,
    tss: 50,
    summary: "Five easy minutes, then 1-minute steps that get harder until you can’t hold the target. Most riders stop after 18–25 minutes. Coach sets your FTP at 75% of your best minute."
  };
}
function cn(e, t, n, a = "You scheduled a ramp test.") {
  const r = [];
  for (let s = 0; s < 10; s++) {
    const i = B(t < n ? n : t, s);
    if (de(e.settings, z(i))[pe(i)] < 30) continue;
    const c = e.items.filter((u) => u.date === i && u.status === "planned");
    if (c.some((u) => u.kind === "event" || u.locked) || e.items.some((u) => u.kind === "event" && Math.abs(G(u.date, i)) <= 1)) continue;
    for (const u of c.filter((f) => f.kind === "ride")) {
      const f = V(u);
      u.status = "skipped", r.push(st(e, u, f, `Replaced by a ramp test on ${O(i)}.`));
    }
    const p = {
      id: `ramp-${i}-${Math.random().toString(36).slice(2, 6)}`,
      date: i,
      plannedDate: i,
      kind: "ride",
      role: "key",
      workout: Cs(),
      status: "planned",
      locked: !0
    };
    return e.items.push(p), e.items.sort((u, f) => u.date.localeCompare(f.date)), r.push(st(e, p, "Ramp test", a)), r.push(...Ee(e, [z(i)], n)), { item: p, changes: r };
  }
  return { changes: r };
}
const Ft = (e) => Math.round(e * 0.75);
function As(e, t) {
  return e.items.filter((n) => n.kind === "ride" && n.workout && n.status === "done" && !n.feedback && n.date <= t && G(n.date, t) <= 3);
}
const dn = "breakaway.coach5.state", Ps = "breakaway.coach.profile.v1", ln = (e) => {
  try {
    return JSON.parse(localStorage.getItem(e) || "null");
  } catch {
    return null;
  }
};
function Ls(e) {
  var n;
  const t = ln(dn);
  if (!(t && t.version === 5 && Array.isArray(t.items) && t.settings && lt(t.settings.planStart))) return null;
  if (t.checkIns ?? (t.checkIns = []), t.changes ?? (t.changes = []), (n = t.settings).weekOverrides ?? (n.weekOverrides = {}), !Array.isArray(t.settings.events)) {
    const a = t.settings.event, r = (a == null ? void 0 : a.name) === xt.name && a.start === xt.start;
    if (t.settings.events = a ? [r ? { ...cs } : { ...a, id: a.id ?? "ev-1", priority: a.priority ?? "A" }] : [], delete t.settings.event, r) return Pe(t, e);
  }
  return t;
}
function Rs() {
  const e = ln(Ps);
  return e && typeof e.ftp == "number" && e.ftp >= 80 && e.ftp <= 550 ? Math.round(e.ftp) : void 0;
}
function Bt(e, t) {
  return is({ ...e, planStart: t }, t);
}
function Is(e) {
  try {
    return localStorage.setItem(dn, JSON.stringify(e)), !0;
  } catch {
    return !1;
  }
}
const Te = (e) => typeof e == "number" && Number.isFinite(e), Ie = (e) => {
  if (e == null || e === "") return null;
  const t = Number(e);
  return Te(t) ? t : null;
}, _ = (e, t = 1e8) => {
  const n = Ie(e);
  return n !== null && n >= 0 && n <= t ? n : null;
}, J = (e, t = 1e8) => {
  const n = Ie(e);
  return n !== null && n > 0 && n <= t ? n : null;
}, Oe = (e) => {
  if (e instanceof Date) return Number.isFinite(e.getTime()) ? e.getTime() : null;
  if (typeof e == "number") return Number.isFinite(e) && e > 1e11 ? e : null;
  if (typeof e != "string" || !e.trim()) return null;
  const t = Date.parse(e);
  return Number.isFinite(t) ? t : null;
};
function Wt(...e) {
  for (const t of e) {
    const n = Ie(t);
    if (n !== null) return n;
  }
  return null;
}
function mt(e) {
  const t = String(e ?? "").trim().toLowerCase().replace(/[\s_-]/g, "");
  return ["ride", "cycling", "biking", "2", "virtualride", "virtualcycling", "ebikeride", "mountainbikeride", "gravelride", "handcycle", "velomobile", "e-mountainbikeride", "emtbride"].includes(t);
}
function Ds(e) {
  return typeof e == "string" && e.trim() ? e.trim().slice(0, 120) : "Cycling activity";
}
function Fs(e) {
  const t = _(e.weightedPower, 2500), n = J(e.duration, 7 * 86400), a = Oe(e.start);
  if (a === null || a < 9466848e5 || a > Date.now() + 864e5 || n === null || n < 60) throw Error("Invalid ride date or duration.");
  if (!["FIT", "TCX", "GPX", "CSV", "API"].includes(e.source)) throw Error("Unknown recording format.");
  const r = _(e.avgPower, 2500), s = _(e.avgHeartRate, 240), i = _(e.avgCadence, 250), c = _(e.best20minWatts, 2e3), p = _(e.distanceMeters, 1e7), u = _(e.elevationMeters, 1e5), f = J(e.movingSeconds, 7 * 86400);
  return {
    key: e.stravaId ? "strava:" + e.stravaId : "ride:" + Math.round(a / 1e3) + ":" + Math.round(n),
    stravaId: e.stravaId ? String(e.stravaId).slice(0, 30) : null,
    name: Ds(e.name),
    start: a,
    duration: Math.round(n),
    movingSeconds: f === null ? null : Math.round(Math.min(n, f)),
    distanceMeters: p,
    elevationMeters: u,
    avgPower: r,
    avgHeartRate: s,
    avgCadence: i,
    best20minWatts: c,
    source: e.source,
    indoor: !!e.indoor,
    weightedPower: t && t > 0 ? t : null
  };
}
function Ye(e, t) {
  return Fs({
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
function be(e, ...t) {
  for (const n of t) {
    const a = Oe(e[n]);
    if (a !== null) return a;
  }
  return null;
}
function un(e) {
  let t = [], n = 0, a = 0, r = 0, s = 0;
  for (let i = 1; i < e.length; i++) {
    const c = e[i - 1], p = e[i], u = (p.t - c.t) / 1e3;
    if (!(!Te(u) || u <= 0)) {
      if (u > 10) {
        t = [], n = 0, a = 0, r = 0;
        continue;
      }
      if (!(!Te(c.power) || c.power < 0 || c.power > 2e3)) {
        for (t.push({ duration: u, power: c.power }), a += u, r += u * c.power; a > 1200 && n < t.length; ) {
          const f = t[n], m = a - 1200;
          f.duration <= m + 1e-8 ? (a -= f.duration, r -= f.duration * f.power, n++) : (f.duration -= m, a -= m, r -= m * f.power);
        }
        n > 200 && (t = t.slice(n), n = 0), a >= 1199.9 && (s = Math.max(s, r / a));
      }
    }
  }
  return s > 0 ? Math.round(s) : null;
}
function Bs(e, t = "Activity.fit", n, a = null) {
  var H;
  const r = e.sessions || e.sessionMesgs || (e.session ? [e.session] : []), s = Array.isArray(r) ? r[0] : null;
  if (!s) throw Error("FIT activity has no session.");
  const i = s.sport ?? e.sport ?? ((H = e.file_id) == null ? void 0 : H.sport);
  if (!mt(i)) throw Error("Not a cycling activity.");
  const c = e.records || e.recordMesgs || [], p = Array.isArray(c) ? c : [];
  if (p.length > 16e4) throw Error("FIT activity has too many samples.");
  const u = be(s, "start_time", "startTime") ?? be(e, "start_time", "startTime") ?? (p.length ? be(p[0], "timestamp") : null), f = be(s, "timestamp") ?? (p.length ? be(p[p.length - 1], "timestamp") : null), m = Wt(s.total_elapsed_time, s.totalElapsedTime, s.total_timer_time, s.totalTimerTime), d = m && m > 0 ? m : u !== null && f !== null ? (f - u) / 1e3 : 0, w = p.map((q) => ({ t: be(q, "timestamp") ?? NaN, power: Wt(q.power, q.watts) ?? NaN })).filter((q) => Te(q.t));
  let y = 0, A = 0, M = 0, L = 0, F = 0, P = 0;
  for (const q of p) {
    const ue = _(q.power ?? q.watts, 2500);
    ue !== null && (y += ue, A++);
    const Q = J(q.heart_rate ?? q.heartRate, 240);
    Q !== null && (M += Q, L++);
    const x = J(q.cadence, 250);
    x !== null && (F += x, P++);
  }
  const N = String(s.sub_sport ?? s.subSport ?? "").toLowerCase();
  return Ye("FIT", {
    name: n || t,
    start: u ?? 0,
    duration: d,
    stravaId: a,
    indoor: /indoor|virtual|trainer/.test(N),
    movingSeconds: J(s.total_timer_time ?? s.totalTimerTime, 7 * 86400),
    distanceMeters: _(s.total_distance ?? s.totalDistance, 1e7),
    elevationMeters: _(s.total_ascent ?? s.totalAscent, 1e5),
    avgPower: _(s.avg_power ?? s.avgPower, 2500) ?? (A ? y / A : null),
    avgHeartRate: J(s.avg_heart_rate ?? s.avgHeartRate, 240) ?? (L ? M / L : null),
    avgCadence: J(s.avg_cadence ?? s.avgCadence, 250) ?? (P ? F / P : null),
    best20minWatts: un(w)
  });
}
const Ne = (e, t) => Array.from(e.getElementsByTagNameNS("*", t));
function re(e, ...t) {
  var n;
  for (const a of t) {
    const r = e.getElementsByTagNameNS("*", a)[0];
    if ((n = r == null ? void 0 : r.textContent) != null && n.trim()) return r.textContent.trim();
  }
  return null;
}
function Ws(e, ...t) {
  const n = re(e, ...t);
  return n ? Oe(n) : null;
}
const Nt = (e) => e === null ? null : Ie(e);
function Ns(e, t) {
  if (e.lat === null || e.lon === null || t.lat === null || t.lon === null) return 0;
  const n = Math.PI / 180, a = (t.lat - e.lat) * n, r = (t.lon - e.lon) * n, s = Math.sin(a / 2) ** 2 + Math.cos(e.lat * n) * Math.cos(t.lat * n) * Math.sin(r / 2) ** 2;
  return 12742e3 * Math.asin(Math.min(1, Math.sqrt(s)));
}
function Hs(e, t = "Activity.gpx", n, a = null) {
  var F;
  if (/<!DOCTYPE|<!ENTITY/i.test(e)) throw Error("XML DTD or entity declarations are not supported.");
  const r = new DOMParser().parseFromString(e, "application/xml");
  if (!r.documentElement || Ne(r.documentElement, "parsererror").length) throw Error("Invalid activity XML.");
  const s = /\.tcx$/i.test(t), i = Ne(r.documentElement, s ? "Trackpoint" : "trkpt");
  if (i.length < 2 || i.length > 16e4) throw Error("Activity needs timestamped ride samples.");
  if (s) {
    const P = Ne(r.documentElement, "Activity");
    if (P.length !== 1 || !mt(P[0].getAttribute("Sport"))) throw Error("Not a single cycling TCX activity.");
  }
  const c = [];
  for (const P of i) {
    const N = Ws(P, s ? "Time" : "time");
    if (N === null) continue;
    const H = s ? Ne(P, "Position")[0] : null;
    c.push({
      t: N,
      hr: J(re(P, "HeartRateBpm", "Value", "hr"), 240),
      power: _(re(P, "Watts", "watts", "PowerInWatts", "power"), 2500) ?? NaN,
      cad: J(re(P, "Cadence", "cad", "RunCadence"), 250),
      ele: Ie(re(P, "AltitudeMeters", "ele")),
      distance: _(re(P, "DistanceMeters", "distance"), 1e7),
      lat: Nt(s ? H ? re(H, "LatitudeDegrees") : null : P.getAttribute("lat")),
      lon: Nt(s ? H ? re(H, "LongitudeDegrees") : null : P.getAttribute("lon"))
    });
  }
  if (c.length < 2) throw Error("No timestamped GPS/trackpoint data.");
  c.sort((P, N) => P.t - N.t);
  let p = 0, u = 0;
  for (let P = 1; P < c.length; P++) {
    const N = c[P - 1], H = c[P], q = H.distance !== null && N.distance !== null && H.distance >= N.distance ? H.distance - N.distance : Ns(N, H);
    q >= 0 && q < 5e3 && (p += q), N.ele !== null && H.ele !== null && H.ele > N.ele && H.ele - N.ele < 200 && (u += H.ele - N.ele);
  }
  const f = (c[c.length - 1].t - c[0].t) / 1e3;
  let m = 0, d = 0, w = 0, y = 0, A = 0, M = 0;
  for (const P of c)
    Te(P.power) && (m += P.power, d++), P.hr !== null && (w += P.hr, y++), P.cad !== null && (A += P.cad, M++);
  const L = re(r.documentElement, "name");
  return Ye(s ? "TCX" : "GPX", {
    name: n || L || t,
    start: c[0].t,
    duration: f,
    stravaId: a,
    distanceMeters: p || ((F = c.at(-1)) == null ? void 0 : F.distance) || null,
    elevationMeters: u || null,
    movingSeconds: null,
    avgPower: d ? m / d : null,
    avgHeartRate: y ? w / y : null,
    avgCadence: M ? A / M : null,
    best20minWatts: un(c.filter((P) => Te(P.power)).map((P) => ({ t: P.t, power: P.power })))
  });
}
function zs(e, t = 1e5) {
  var i;
  if (e.length > 32 * 1024 * 1024) throw Error("CSV index is too large.");
  const n = [];
  let a = [], r = "", s = !1;
  for (let c = 0; c < e.length; c++) {
    const p = e[c];
    if (p === '"')
      s && e[c + 1] === '"' ? (r += '"', c++) : s = !s;
    else if (p === "," && !s)
      a.push(r), r = "";
    else if ((p === `
` || p === "\r") && !s) {
      if (p === "\r" && e[c + 1] === `
` && c++, a.push(r), r = "", a.some((u) => u.trim()) && n.push(a), a = [], n.length > t) throw Error("Too many activities in CSV.");
    } else r += p;
  }
  if (s) throw Error("Unclosed quoted field in CSV.");
  return a.push(r), a.some((c) => c.trim()) && n.push(a), (i = n[0]) != null && i[0] && (n[0][0] = n[0][0].replace(/^\uFEFF/, "")), n;
}
function qs(e) {
  const t = zs(e), n = (t.shift() || []).map((s) => s.toLowerCase().replace(/\s/g, "").replace(/[^a-z0-9]/g, "")), a = (s, ...i) => {
    for (const c of i) {
      const p = n.indexOf(c);
      if (p >= 0) return s[p] || "";
    }
    return "";
  }, r = [];
  for (const s of t) {
    if (!mt(a(s, "activitytype", "type", "sporttype"))) continue;
    const i = Oe(a(s, "activitydate", "startdate", "startdatetime"));
    if (i === null) continue;
    const c = J(a(s, "elapsedtime", "movingtime"), 7 * 86400);
    if (c !== null)
      try {
        const p = a(s, "activityid") || null, u = a(s, "filename") || null, f = Ye("CSV", {
          name: a(s, "activityname", "name") || "Ride",
          start: i,
          duration: c,
          stravaId: p,
          indoor: /virtual/.test(a(s, "activitytype", "type").toLowerCase()),
          movingSeconds: J(a(s, "movingtime"), 7 * 86400),
          distanceMeters: _(a(s, "distance"), 1e7),
          elevationMeters: _(a(s, "elevationgain"), 1e5),
          avgPower: _(a(s, "averagewatts", "avgpower"), 2500),
          avgHeartRate: _(a(s, "averageheartrate"), 240),
          avgCadence: _(a(s, "averagecadence"), 250),
          // Strava may calculate Average Watts without a power meter; Weighted Average Power is only present with measured power.
          weightedPower: _(a(s, "weightedaveragepower"), 2500)
        });
        r.push({ ride: f, file: u });
      } catch {
      }
  }
  return r;
}
function Os(e, t) {
  if (e.stravaId && t.stravaId && e.stravaId === t.stravaId) return !0;
  const n = Math.min(300, Math.max(90, Math.min(e.duration, t.duration) * 0.07));
  return Math.abs(e.start - t.start) > 12e4 || Math.abs(e.duration - t.duration) > n ? !1 : e.distanceMeters !== null && t.distanceMeters !== null ? Math.abs(e.distanceMeters - t.distanceMeters) <= Math.max(500, Math.min(e.distanceMeters, t.distanceMeters) * 0.08) : !0;
}
const Ht = (e) => ({ FIT: 4, TCX: 3, API: 2.5, GPX: 2, CSV: 1 })[e];
function Ys(e, t) {
  const n = (i) => [i.avgPower, i.best20minWatts, i.avgHeartRate, i.avgCadence, i.distanceMeters, i.elevationMeters].filter((c) => c !== null).length, a = n(t) > n(e) || n(t) === n(e) && Ht(t.source) > Ht(e.source), r = a ? t : e, s = a ? e : t;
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
function rt(e, t) {
  const n = [...e];
  let a = 0, r = 0, s = 0;
  for (const i of t) {
    const c = n.findIndex((p) => Os(p, i));
    if (c >= 0) {
      s++;
      const p = Ys(n[c], i);
      JSON.stringify(p) !== JSON.stringify(n[c]) && (n[c] = p, r++);
    } else
      n.push(i), a++;
  }
  return n.sort((i, c) => c.start - i.start), { rides: n, added: a, updated: r, duplicates: s };
}
let _s = "/coach-fit-decoder.js";
const js = "breakaway-coach5-history", xe = "rides", Vs = 1, pn = 600 * 1024 * 1024, ke = 32 * 1024 * 1024, zt = 32 * 1024 * 1024, ot = 1e4, it = new TextDecoder("utf-8", { fatal: !1 });
function fn() {
  return new Promise((e, t) => {
    if (!("indexedDB" in window)) {
      t(Error("This browser does not support local history storage."));
      return;
    }
    const n = indexedDB.open(js, Vs);
    n.onupgradeneeded = () => {
      n.result.objectStoreNames.contains(xe) || n.result.createObjectStore(xe, { keyPath: "key" });
    }, n.onsuccess = () => e(n.result), n.onerror = () => t(n.error || Error("Could not open local history database."));
  });
}
async function Ge() {
  const e = await fn();
  try {
    return await new Promise((t, n) => {
      const a = e.transaction(xe, "readonly"), r = a.objectStore(xe).getAll();
      r.onsuccess = () => t(r.result.sort((s, i) => i.start - s.start)), r.onerror = () => n(r.error || Error("Could not read history."));
    });
  } finally {
    e.close();
  }
}
async function qt(e) {
  if (!e.length) return;
  if (e.length > 15e3) throw Error("Local activity limit reached. Contact support before importing more rides.");
  const t = await fn();
  try {
    return await new Promise((n, a) => {
      const r = t.transaction(xe, "readwrite"), s = r.objectStore(xe);
      s.clear();
      for (const i of e) s.put(i);
      r.oncomplete = () => n(), r.onerror = () => a(r.error || Error("Could not save imported activities.")), r.onabort = () => a(r.error || Error("Activity import was rolled back."));
    });
  } finally {
    t.close();
  }
}
function te(e, t) {
  if (t < 0 || t + 2 > e.byteLength) throw Error("Truncated ZIP file.");
  return e.getUint16(t, !0);
}
function se(e, t) {
  if (t < 0 || t + 4 > e.byteLength) throw Error("Truncated ZIP file.");
  return e.getUint32(t, !0);
}
function Us(e) {
  if (e.byteLength > pn) throw Error("This archive exceeds the 600 MB preview limit. Import smaller batches of FIT, TCX, or GPX files.");
  const t = new DataView(e.buffer, e.byteOffset, e.byteLength);
  let n = -1;
  for (let p = e.length - 22; p >= Math.max(0, e.length - 22 - 65535); p--)
    if (se(t, p) === 101010256 && p + 22 + te(t, p + 20) <= e.length) {
      n = p;
      break;
    }
  if (n < 0) throw Error("Not a valid ZIP archive or its directory is missing.");
  const a = te(t, n + 10), r = se(t, n + 12), s = se(t, n + 16);
  if (a === 65535 || s === 4294967295 || r === 4294967295 || te(t, n + 4) !== 0) throw Error("Multi-disk or ZIP64 archives are not supported in this preview.");
  if (a > ot || s + r > e.length) throw Error("ZIP directory exceeds safe limits.");
  const i = [];
  let c = s;
  for (let p = 0; p < a; p++) {
    if (se(t, c) !== 33639248) throw Error("Invalid ZIP directory entry.");
    const u = te(t, c + 8), f = te(t, c + 10), m = se(t, c + 16), d = se(t, c + 20), w = se(t, c + 24), y = te(t, c + 28), A = te(t, c + 30), M = te(t, c + 32), L = se(t, c + 42), F = c + 46 + y + A + M;
    if (F > e.length) throw Error("Truncated ZIP entry.");
    const P = it.decode(e.subarray(c + 46, c + 46 + y));
    if (c = F, L === 4294967295) continue;
    if (se(t, L) !== 67324752) throw Error("Invalid ZIP member offset.");
    const N = L + 30 + te(t, L + 26) + te(t, L + 28);
    if (N + d > e.length) throw Error("Truncated ZIP member data.");
    i.push({ name: P, compressed: d, expanded: w, method: f, crc: m, start: N, encrypted: !!(u & 1) });
  }
  return i;
}
const Gs = (() => {
  const e = new Uint32Array(256);
  for (let t = 0; t < 256; t++) {
    let n = t;
    for (let a = 0; a < 8; a++) n = n & 1 ? 3988292384 ^ n >>> 1 : n >>> 1;
    e[t] = n >>> 0;
  }
  return e;
})();
function Xs(e) {
  let t = 4294967295;
  for (const n of e) t = Gs[(t ^ n) & 255] ^ t >>> 8;
  return (t ^ 4294967295) >>> 0;
}
async function mn(e, t, n) {
  if (typeof DecompressionStream > "u") throw Error("Compressed archives require a current Chrome or Edge browser.");
  let a;
  try {
    a = new Blob([new Uint8Array(e)]).stream().pipeThrough(new DecompressionStream(t));
  } catch {
    throw Error("This browser cannot expand " + t + " files. Try a recent Chrome or Edge.");
  }
  const r = a.getReader(), s = [];
  let i = 0;
  try {
    for (; ; ) {
      const { value: u, done: f } = await r.read();
      if (f) break;
      if (u) {
        if (i += u.byteLength, i > n)
          throw await r.cancel(), Error("Decompressed activity exceeds the safe file size limit.");
        s.push(u);
      }
    }
  } finally {
    r.releaseLock();
  }
  const c = new Uint8Array(i);
  let p = 0;
  for (const u of s)
    c.set(u, p), p += u.length;
  return c;
}
async function Ot(e, t) {
  if (t.encrypted) throw Error("Encrypted archive entries are unsupported.");
  if (t.expanded > ke) throw Error("Activity is larger than the 32 MB per-file limit.");
  if (t.method !== 0 && t.method !== 8) throw Error("Unsupported ZIP compression method: " + t.method);
  const n = e.subarray(t.start, t.start + t.compressed), a = t.method === 0 ? new Uint8Array(n) : await mn(n, "deflate-raw", ke);
  if (a.length !== t.expanded || Xs(a) !== t.crc) throw Error("ZIP member failed integrity verification.");
  return a;
}
const Yt = (e) => /\.(fit|tcx|gpx)(\.gz)?$/i.test(e), _t = (e) => /(^|\/)activities\.csv$/i.test(e), Ae = (e) => e.trim().replace(/\\/g, "/").replace(/^\.?\//, "").toLowerCase(), Zs = () => new Promise((e) => setTimeout(e, 0));
async function Ks(e, t) {
  return /\.gz$/i.test(e) ? mn(t, "gzip", ke) : t;
}
async function Js(e, t = () => {
}) {
  if (!e.length) throw Error("Choose an activity archive or individual ride files.");
  if (e.length > ot) throw Error("Select fewer than 10,000 files at a time.");
  const n = [], a = [];
  let r = 0;
  for (const y of e)
    if (/\.zip$/i.test(y.name)) {
      if (r++, y.size > pn) throw Error("This ZIP archive exceeds the 600 MB preview limit.");
      const A = new Uint8Array(await y.arrayBuffer());
      for (const M of Us(A)) {
        const L = Ae(M.name);
        _t(L) && M.expanded <= zt ? a.push({ name: M.name, bytes: () => Ot(A, M) }) : Yt(L) && /(^|\/)activities\//i.test(L) && M.expanded <= ke && n.push({ name: M.name, bytes: () => Ot(A, M) });
      }
    } else _t(y.name) && y.size <= zt ? a.push({ name: y.name, bytes: async () => new Uint8Array(await y.arrayBuffer()) }) : Yt(y.name) && y.size <= ke && n.push({ name: y.name, bytes: async () => new Uint8Array(await y.arrayBuffer()) });
  if (!n.length && !a.length) throw Error("No supported cycling recordings or activities.csv were found.");
  if (n.length > ot) throw Error("There are too many activity files in this archive.");
  const s = [], i = [];
  let c = 0, p = 0, u = 0;
  for (const y of a)
    try {
      s.push(...qs(it.decode(await y.bytes())));
    } catch (A) {
      i.push("activities.csv: " + String(A instanceof Error ? A.message : A));
    }
  const f = /* @__PURE__ */ new Map();
  for (const y of s) y.file && (f.set(Ae(y.file), y), f.set(Ae(y.file).split("/").pop() || "", y));
  const m = [], d = n.length;
  t({ done: u, total: d, current: "Reading activity files", accepted: 0, skipped: c });
  for (const y of n) {
    try {
      const A = await Ks(y.name, await y.bytes());
      if (A.byteLength > ke) throw Error("Activity exceeds 32 MB.");
      const M = f.get(Ae(y.name)) || f.get(Ae(y.name).split("/").pop() || ""), L = y.name.replace(/^.*\//, "").replace(/\.(fit|gpx|tcx)(\.gz)?$/i, "");
      let F;
      if (/\.fit(\.gz)?$/i.test(y.name)) {
        const { decodeFIT: P } = await import(
          /* @vite-ignore */
          _s
        );
        F = Bs(await P(A), L, M == null ? void 0 : M.ride.name, (M == null ? void 0 : M.ride.stravaId) ?? null);
      } else {
        const P = y.name.replace(/^.*\//, "").replace(/\.gz$/i, "");
        F = Hs(it.decode(A), P, (M == null ? void 0 : M.ride.name) ?? L, (M == null ? void 0 : M.ride.stravaId) ?? null);
      }
      m.push(F), p++;
    } catch (A) {
      c++, i.length < 15 && i.push(y.name.slice(-80) + ": " + String(A instanceof Error ? A.message : A));
    }
    u++, (u % 5 === 0 || u === d) && (t({ done: u, total: d, current: y.name.slice(-70), accepted: p, skipped: c }), await Zs());
  }
  return { rides: rt([], m.concat(s.map((y) => y.ride))).rides, read: p, skipped: c, errors: i, csvRides: s.length, archives: r };
}
function Qs(e) {
  return Ye("API", {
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
async function jt(e) {
  try {
    const t = await fetch(`${e}?action=status`, { credentials: "same-origin", cache: "no-store" });
    return t.ok ? await t.json() : { configured: !1, connected: !1 };
  } catch {
    return { configured: !1, connected: !1 };
  }
}
async function ea(e, t) {
  const n = await fetch(`${e}?action=activities&after=${Math.max(0, Math.floor(t))}`, { credentials: "same-origin", cache: "no-store" }), a = await n.json().catch(() => ({}));
  if (!n.ok) throw Object.assign(new Error(a.error || "Strava sync failed."), { status: n.status, partial: a.activities ?? [] });
  return { activities: a.activities ?? [], more: !!a.more };
}
async function ta(e) {
  await fetch(`${e}?action=disconnect`, { method: "POST", credentials: "same-origin" });
}
const na = (e) => `${e}?action=start&return=${encodeURIComponent(location.pathname + location.search.replace(/([?&])strava=[^&]*&?/, "$1").replace(/[?&]$/, ""))}`;
function hn(e) {
  return e < 0.56 ? "recovery" : e < 0.76 ? "endurance" : e < 0.88 ? "tempo" : e < 0.95 ? "sweetspot" : e < 1.06 ? "threshold" : e < 1.2 ? "vo2" : "anaerobic";
}
const Vt = (e) => e >= 3600 ? `${Math.floor(e / 3600)}:${String(Math.floor(e % 3600 / 60)).padStart(2, "0")}:${String(e % 60).padStart(2, "0")}` : `${Math.floor(e / 60)}:${String(e % 60).padStart(2, "0")}`;
function gn(e, t) {
  const n = Math.round(e.start * t), a = Math.round(e.start * 100);
  if (e.end === void 0) return `${n} W for ${Vt(e.sec)} (${a}% FTP)`;
  const r = Math.round(e.end * t), s = Math.round(e.end * 100);
  return `${n} to ${r} W over ${Vt(e.sec)} (${a}–${s}% FTP)`;
}
function Le(e, t = {}) {
  const n = t.height ?? 40, a = 300, r = 1.5, s = e.steps.reduce((u, f) => u + f.sec, 0) || 1;
  let i = 0, c = "";
  for (const u of e.steps) {
    const f = u.sec / s * a, m = n - Math.min(u.start, r) / r * n, d = n - Math.min(u.end ?? u.start, r) / r * n, w = Math.max(u.start, u.end ?? u.start), y = t.ftp ? ` data-tip="${gn(u, t.ftp)}"` : "";
    c += `<path class="z-${hn(w)}"${y} d="M${i.toFixed(2)} ${n}L${i.toFixed(2)} ${m.toFixed(2)}L${(i + f).toFixed(2)} ${d.toFixed(2)}L${(i + f).toFixed(2)} ${n}Z"/>`, i += f;
  }
  const p = t.ftpLine ? `<line class="ftp" x1="0" x2="${a}" y1="${n - n / r}" y2="${n - n / r}"/>` : "";
  return `<svg class="graph ${t.cls ?? ""}" viewBox="0 0 ${a} ${n}" preserveAspectRatio="none" role="img" aria-label="${e.name} interval profile">${c}${p}</svg>`;
}
function sa(e) {
  const t = document.createElement("div");
  t.className = "bc5-tip", t.setAttribute("role", "tooltip"), t.hidden = !0, e.append(t);
  let n = null;
  const a = (s, i, c) => {
    const p = s.closest("dialog") ?? e;
    t.parentElement !== p && p.append(t), t.textContent = s.getAttribute("data-tip"), t.hidden = !1, n == null || n.classList.remove("hot"), s.classList.add("hot"), n = s;
    const u = t.getBoundingClientRect(), f = Math.min(window.innerWidth - u.width - 8, Math.max(8, i - u.width / 2)), m = c - u.height - 14 < 8 ? c + 18 : c - u.height - 14;
    t.style.left = `${f}px`, t.style.top = `${m}px`;
  }, r = () => {
    t.hidden = !0, n == null || n.classList.remove("hot"), n = null;
  };
  e.addEventListener("pointermove", (s) => {
    if (s.pointerType !== "mouse") return;
    const i = s.target.closest(".graph path[data-tip]");
    i ? a(i, s.clientX, s.clientY) : n && r();
  }), e.addEventListener("pointerleave", (s) => {
    s.pointerType === "mouse" && r();
  }), e.addEventListener("pointerdown", (s) => {
    if (s.pointerType === "mouse") return;
    const i = s.target.closest(".graph.big path[data-tip], .alt .graph path[data-tip]");
    i ? a(i, s.clientX, s.clientY) : r();
  }), e.addEventListener("click", (s) => {
    s.pointerType && s.pointerType !== "mouse" && s.target.closest(".alt .graph") && (s.stopImmediatePropagation(), s.preventDefault());
  }, !0), e.addEventListener("scroll", r, !0);
}
const Xe = (e) => (e = Math.max(0, Math.floor(e)), `${Math.floor(e / 60)}:${String(e % 60).padStart(2, "0")}`);
function Ut(e, t, n) {
  let a = 0;
  for (let r = 0; r < e.steps.length; r++) {
    const s = e.steps[r];
    if (n < a + s.sec) {
      const i = e.steps[r + 1];
      return {
        index: r,
        target: Wn(e, t, n),
        blockLeft: a + s.sec - n,
        zone: hn(Math.max(s.start, s.end ?? s.start)),
        next: i ? gn(i, t) : null
      };
    }
    a += s.sec;
  }
  return { index: e.steps.length - 1, target: 0, blockLeft: 0, zone: "recovery", next: null };
}
const Gt = (e, t) => `
  <div class="rv">
    <div class="rv-top"><b class="rv-name">${e.name.replace(/[<>&]/g, "")}</b><span class="rv-left" data-k="left"></span></div>
    <div class="rv-main"><div><span class="rv-lbl">Target</span><b class="rv-target" data-k="w">—</b><span class="rv-unit">W</span></div>
      <div class="rv-live" data-k="livebox" hidden><span class="rv-lbl">You</span><b data-k="live">—</b><span class="rv-unit">W</span></div>
      <div><span class="rv-lbl">This block</span><b class="rv-block" data-k="block">—</b></div></div>
    <div class="rv-graph">${Le(e, { height: 40, ftpLine: !0, ftp: t })}<span class="rv-cursor" data-k="cur"></span></div>
    <div class="rv-next" data-k="next"></div>
    <div class="rv-actions"><span class="rv-paused" data-k="paused" hidden>Paused. Start pedaling to resume.</span>
      <button type="button" data-k="float" hidden>Float on top</button><button type="button" data-k="end">End workout</button></div>
  </div>`, aa = `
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
  button:hover{border-color:#fff}`, vn = () => window.documentPictureInPicture, ct = () => !!vn();
function ra(e, t, n = {}) {
  let a = null, r = !1;
  const s = (d, w) => a == null ? void 0 : a.views.forEach((y) => y.querySelectorAll(`[data-k="${d}"]`).forEach(w));
  function i(d) {
    let w = 0;
    const y = [];
    for (const M of d.w.steps) {
      if (w >= d.t) break;
      y.push({ ...M, sec: Math.min(M.sec, d.t - w) }), w += M.sec;
    }
    const A = ut(y);
    return d.t >= 300 ? { minutes: Math.round(d.t / 60), tss: A.tss, avgTarget: Math.round(A.if * d.ftp), startedAt: d.startedAt, itemId: d.itemId, best60: d.best60 > 0 ? Math.round(d.best60) : null } : null;
  }
  function c(d) {
    var A;
    const w = a;
    if (!w) return null;
    a = null, w.hud.remove(), (A = w.pip) == null || A.close();
    const y = d ? i(w) : null;
    return y ? w.onFinish(y) : d && t("Ride ended before 5 minutes, so it wasn’t saved."), y;
  }
  function p() {
    var M;
    const d = a;
    if (!d) return;
    const w = e.isRiding(), y = Ut(d.w, d.ftp, d.t);
    y.target !== d.lastTarget && y.target > 0 && (e.setTarget(y.target), d.lastTarget = y.target);
    const A = d.live ?? ((M = e.getLivePower) == null ? void 0 : M.call(e)) ?? null;
    for (; w && A !== null && d.sampledTo < Math.floor(d.t); )
      d.sampledTo++, d.samples.push(A), d.sum60 += A, d.samples.length > 60 && (d.sum60 -= d.samples.shift()), d.samples.length === 60 && (d.best60 = Math.max(d.best60, d.sum60 / 60));
    s("w", (L) => {
      L.textContent = String(y.target);
    }), s("left", (L) => {
      L.textContent = `${Xe(d.total - d.t)} left`;
    }), s("block", (L) => {
      L.textContent = Xe(y.blockLeft);
    }), s("next", (L) => {
      L.textContent = y.next ? `Next: ${y.next}` : "Last block";
    }), s("paused", (L) => {
      L.hidden = w, L.textContent = d.t === 0 ? "Start pedaling to begin." : "Paused. Start pedaling to resume.";
    }), s("livebox", (L) => {
      L.hidden = A === null;
    }), s("live", (L) => {
      L.textContent = A === null ? "—" : String(Math.round(A));
    }), s("cur", (L) => {
      L.style.left = `${d.t / d.total * 100}%`;
    }), d.views.forEach((L) => L.querySelectorAll(".graph path").forEach((F, P) => F.classList.toggle("done", P < y.index))), d.t >= d.total && c(!0);
  }
  async function u() {
    var y, A;
    const d = a, w = vn();
    if (!(!d || !w || d.pip)) {
      if (w.window) {
        t("Your Ride Breakaway overlay is already floating and shows the Coach target.");
        return;
      }
      try {
        const M = await w.requestWindow({ width: 340, height: 240 });
        if (a !== d) {
          M.close();
          return;
        }
        d.pip = M;
        const L = M.document.createElement("style");
        L.textContent = aa, M.document.head.append(L), M.document.title = `${d.w.name}, Breakaway Coach`, M.document.body.innerHTML = Gt(d.w, d.ftp);
        const F = M.document.body.firstElementChild;
        (y = F.querySelector('[data-k="float"]')) == null || y.remove(), (A = F.querySelector('[data-k="end"]')) == null || A.addEventListener("click", () => c(!0)), d.views.push(F), d.hud.classList.add("floated"), M.addEventListener("pagehide", () => {
          const P = d.views.indexOf(F);
          P > 0 && d.views.splice(P, 1), d.pip = null, d.hud.classList.remove("floated");
        }), p();
      } catch {
        t("Your browser didn’t allow the floating window. The ride panel stays on this page.");
      }
    }
  }
  window.setInterval(() => {
    !a || r || (e.isRiding() && a.t++, p());
  }, 1e3);
  function f(d, w, y, A, M = {}) {
    var H;
    const L = d.workout;
    if (w !== "classic") {
      e.startWorkout ? e.startWorkout({ name: L.name, minutes: L.minutes, ftp: y, mode: w, steps: L.steps }) : e.launchMode(w), t(`${L.name} is paired with ${ae[w]}. Ride as long as the workout says; it counts toward today when you finish.`);
      return;
    }
    c(!1);
    const F = L.steps.reduce((q, ue) => q + ue.sec, 0);
    e.launchMode("classic"), e.makeRoute(F, !0), e.setMode("target");
    const P = document.createElement("div");
    P.className = "bc5-hud", P.innerHTML = Gt(L, y), document.body.append(P), a = {
      w: L,
      ftp: y,
      total: F,
      t: 0,
      startedAt: Date.now(),
      lastTarget: -1,
      live: null,
      hud: P,
      views: [P],
      pip: null,
      onFinish: A,
      itemId: d.id,
      samples: [],
      sum60: 0,
      best60: 0,
      sampledTo: 0
    }, (H = P.querySelector('[data-k="end"]')) == null || H.addEventListener("click", () => c(!0));
    const N = P.querySelector('[data-k="float"]');
    N && ct() && (N.hidden = !1, N.addEventListener("click", () => void u())), p(), M.float && ct() && u();
  }
  return { start: f, runtime: {
    tick(d, w, y, A) {
      r = !0, a && (a.t = Math.min(a.total, a.t + Math.max(0, d)), a.live = A ? w : null, p());
    },
    finish() {
      var M;
      const d = a == null ? void 0 : a.w.name, w = c(!0);
      if (!w || !d) return null;
      const y = document.createElement("section");
      y.className = "bc5-review", y.innerHTML = `<h3>Breakaway Coach</h3><p>${d.replace(/[<>&]/g, "")} saved to today: ${w.minutes} min, ${w.tss} TSS.</p>`;
      const A = (M = n.review) == null ? void 0 : M.call(n, w.itemId);
      return A && y.append(A), y;
    },
    endCoaching() {
      c(!1);
    },
    snapshot() {
      if (!a) return null;
      const d = Ut(a.w, a.ftp, a.t);
      return { name: a.w.name, mode: "classic", control: "structured", remaining: Xe(a.total - a.t), target: d.target, done: a.t >= a.total };
    },
    get mode() {
      return a ? "classic" : null;
    },
    get active() {
      return !!a;
    }
  } };
}
const W = (e) => String(e ?? "").replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]), K = (e) => e >= 60 ? `${Math.floor(e / 60)}h${e % 60 ? ` ${String(e % 60).padStart(2, "0")}m` : ""}` : `${e}m`, oa = ["classic", "cyclequest", "pedalkin"];
function ia(e, t) {
  const n = t.today ?? An, a = Ls(n());
  let r = !a, s = a ?? Bt(Et(n()), n()), i = /* @__PURE__ */ new Set();
  const c = () => {
    r || Is(s);
  }, p = ra(t.bridge, (l) => X(l), { review: (l) => kn(l) });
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
  const f = (l) => e.querySelector(`[data-r="${l}"]`), m = f("dialog");
  function d() {
    const l = n();
    if (e.classList.toggle("in-setup", r), f("setup").hidden = !r, r) {
      yn(l), w(l);
      return;
    }
    w(l), L(l), P(l), N(l);
  }
  function w(l) {
    if (r) {
      f("goal").innerHTML = "<span>Let’s build your plan</span>";
      return;
    }
    const o = tt(s.settings, l), h = Xn(s.settings, l), b = y(l), $ = (v) => {
      const E = G(l, v);
      return E > 1 ? `in ${E} days` : E === 1 ? "tomorrow" : "today";
    }, S = o ? G(l, o.start) : 0;
    f("goal").innerHTML = o ? `<b>${W(o.name)}</b><span>${S > 0 ? `${S} days to go` : o.end >= l ? "Race day" : "Event complete"}</span>
      ${h && h.id !== o.id ? `<span class="nextev">Next: <span class="pri p-${h.priority}">${h.priority}</span> ${W(h.name)} ${$(h.start)}</span>` : ""}
      <span>${b ? W(b.label) : ""}</span><span>FTP ${s.settings.ftp} W</span>` : `<span>FTP ${s.settings.ftp} W</span>`;
  }
  const y = (l) => s.weeks.find((o) => o.start === z(l)), A = (l) => s.items.filter((o) => o.date === l), M = (l) => {
    const o = s.items.filter((S) => S.date >= l && S.date <= B(l, 6) && S.status !== "skipped" && S.status !== "missed"), h = o.reduce((S, v) => {
      var E, C;
      return S + (v.kind === "outside" ? v.actual.minutes : (((E = v.workout) == null ? void 0 : E.minutes) ?? 0) + (((C = v.strength) == null ? void 0 : C.minutes) ?? 0));
    }, 0), b = o.reduce((S, v) => {
      var E;
      return S + (v.kind === "outside" ? v.actual.tss : ((E = v.workout) == null ? void 0 : E.tss) ?? 0);
    }, 0), $ = o.filter((S) => S.status === "done").reduce((S, v) => {
      var E, C;
      return S + (((E = v.actual) == null ? void 0 : E.tss) ?? ((C = v.workout) == null ? void 0 : C.tss) ?? 0);
    }, 0);
    return { min: h, tss: b, doneTss: $ };
  };
  function L(l) {
    const o = s.weeks, h = o.map((R) => M(R.start).tss), b = Math.max(1, ...h), $ = z(l), S = o.map((R, T) => {
      const k = R.phase === "event" ? 100 : Math.max(8, Math.round(h[T] / b * 100)), g = R.start === $ ? " current" : "";
      return `<button type="button" class="wk p-${R.phase}${R.recovery ? " rec" : ""}${g}" style="--h:${k}%" data-week="${R.start}"
        title="${W(R.label)}, week of ${O(R.start)}: ${h[T]} TSS"><span class="sr">${W(R.label)}</span></button>`;
    }).join(""), v = [];
    let E = 0;
    for (; E < o.length; ) {
      const R = (g) => g.label.startsWith("Recovery after");
      let T = E;
      for (; !R(o[E]) && T + 1 < o.length && o[T + 1].phase === o[E].phase && !R(o[T + 1]); ) T++;
      const k = o[E].label.startsWith("Recovery after") ? "Recover" : Jn(o[E].phase);
      v.push(`<span class="ph p-${o[E].label.startsWith("Recovery after") ? "taper" : o[E].phase}" style="grid-column:${E + 1} / ${T + 2}" title="${W(o[E].label)}">${k}</span>`), E = T + 1;
    }
    const C = fe(s.settings).map((R) => {
      const T = o.findIndex((k) => k.start === z(R.start));
      return T < 0 ? "" : `<span class="evmark p-${R.priority}" style="grid-column:${T + 1}" title="${W(R.name)} (${R.priority}), ${O(R.start)}">${R.priority}</span>`;
    }).join("");
    f("season").innerHTML = `<div class="marks" style="--n:${o.length}">${C}</div><div class="profile" style="--n:${o.length}">${S}</div><div class="phases" style="--n:${o.length}">${v.join("")}</div>`;
  }
  function F(l, o) {
    const h = l.date < o, b = l.status === "planned" && !h && l.kind !== "event" && l.kind !== "outside", $ = l.status !== "planned" ? ` is-${l.status}` : "", S = i.has(l.id) ? " flash" : "", v = l.locked && l.kind !== "event" && l.kind !== "outside" && !ie(l) ? '<span class="pin" title="You placed this. Coach won’t change it.">Yours</span>' : "", E = l.status === "done" ? '<span class="tick" aria-label="Done">✓</span>' : l.status === "missed" ? '<span class="miss">Missed</span>' : l.status === "skipped" ? '<span class="miss">Skipped</span>' : "", C = `data-item="${l.id}" ${b ? 'draggable="true"' : ""} tabindex="0"`;
    if (l.kind === "event") return `<div class="card k-event pr-${l.priority ?? "A"}" ${C}><span class="pri p-${l.priority ?? "A"}" title="${dt[l.priority ?? "A"]}">${l.priority ?? "A"}</span><b>${W(l.eventLabel)}</b></div>`;
    if (l.kind === "outside") {
      const k = l.actual;
      return `<div class="card k-outside${S}" ${C}><b>${W(k.name)}</b><span class="meta">${K(k.minutes)}, ${k.tss} TSS</span><span class="src">${k.source === "manual" ? "Outside" : k.source === "strava" ? "Strava" : k.source === "wattbound" ? "Wattbound" : k.source === "survival" ? "Survival" : ae[k.source] ?? "Ride Breakaway"}</span></div>`;
    }
    if (l.kind === "strength") {
      const k = l.strength;
      return `<div class="card k-strength${$}${S}" ${C}><b>Lift: ${W((k.name.split("— ")[1] ?? k.name).toLowerCase())}</b><span class="meta">${k.minutes}m, ${k.exercises.length} exercises</span>${v}${E}</div>`;
    }
    const R = l.workout, T = We(l, s.settings);
    return `<div class="card k-ride z-${R.zone}${$}${S}" ${C}>
      <b>${W(R.name)}</b><span class="meta">${oe[R.zone]}, ${K(R.minutes)}, ${R.tss} TSS</span>
      ${Le(R, { height: 22, ftp: s.settings.ftp })}
      <span class="foot"><span class="mode m-${T}">${ae[T]}</span>${v}${E}</span></div>`;
  }
  function P(l) {
    var T, k;
    const o = f("cal"), h = o.scrollTop, b = !o.childElementCount, $ = z(l), S = ((T = s.weeks[0]) == null ? void 0 : T.start) ?? $, v = [];
    for (let g = B($, -14); g < S; g = B(g, 7)) v.push({ start: g, phase: "base", phaseWeek: 0, phaseWeeks: 0, recovery: !1, label: "Before your plan" });
    const E = [...v, ...s.weeks.filter((g) => g.start >= B($, -14))], C = '<div class="row head"><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div><div>Sun</div><div>Week</div></div>', R = E.map((g) => {
      const D = de(s.settings, g.start), ge = [0, 1, 2, 3, 4, 5, 6].map((Ve) => {
        const ye = B(g.start, Ve), St = $e(ye), En = St.getDate() === 1 || Ve === 0 ? O(ye) : String(St.getDate());
        return `<div class="day ${[ye === l ? "today" : "", ye < l ? "past" : "", D[Ve] === 0 ? "off" : ""].join(" ")}" data-date="${ye}"><span class="num">${En}</span>${A(ye).map((Cn) => F(Cn, l)).join("")}</div>`;
      }).join(""), ve = M(g.start);
      return `<div class="row wk-${g.phaseWeek ? g.phase : "pre"}${g.start === $ ? " cur" : ""}" data-week-row="${g.start}">${ge}
        <div class="sum"><b>${W(g.label)}</b><span>${K(ve.min)}</span><span>${ve.tss} TSS</span>${ve.doneTss ? `<span class="done">${ve.doneTss} done</span>` : ""}
        ${g.phaseWeek && g.start >= $ ? `<button type="button" class="link" data-a="week" data-week="${g.start}">Edit this week</button>` : ""}</div></div>`;
    }).join("");
    o.innerHTML = C + R, b ? (k = o.querySelector(".row.cur")) == null || k.scrollIntoView({ block: "start" }) : o.scrollTop = h;
  }
  function N(l) {
    const o = A(l), h = o.find((g) => g.kind === "ride" && g.status === "planned") ?? o.find((g) => g.kind === "ride" && g.status === "done") ?? o.find((g) => g.kind === "ride"), b = o.find((g) => g.kind === "strength"), $ = s.checkIns.find((g) => g.date === l), S = $ ? Rt($, s.checkIns) : null, v = S && !($ != null && $.kept) ? It(h, S) : null, E = s.items.filter((g) => g.status === "missed" && g.date >= B(l, -7) && g.kind !== "strength");
    let C = `<section class="today"><h2>Today, ${ne(l)} ${O(l)}</h2>`;
    if (h != null && h.workout) {
      const g = h.workout, D = We(h, s.settings);
      C += `<div class="tw z-${g.zone}"><h3>${W(g.name)}</h3><p class="meta">${oe[g.zone]}, ${K(g.minutes)}, ${g.tss} TSS, IF ${g.if.toFixed(2)}</p>
        ${Le(g, { height: 70, ftpLine: !0, cls: "big", ftp: s.settings.ftp })}<p>${W(g.summary)}</p>
        ${h.status === "planned" ? `<div class="go">${gt(h)}
        <button type="button" class="primary" data-a="ride" data-item="${h.id}">Ride in ${ae[D]}</button>
        ${D === "classic" && ct() ? `<label class="chk"><input type="checkbox" data-a="float"${s.settings.floatRide !== !1 ? " checked" : ""}> Float the ride panel on top of other windows</label>` : ""}</div>` : `<p class="state">${h.status === "done" ? "Done. Nice work." : "Skipped"}</p>`}</div>`;
    } else o.some((g) => g.kind === "event") ? C += '<p class="rest">Race day. Eat early, start easy, ride your own pace on the climbs.</p>' : o.some((g) => g.kind === "outside") || (C += '<p class="rest">Rest day. Recovery is where the fitness shows up.</p>');
    b != null && b.strength && (C += `<button type="button" class="liftline" data-item="${b.id}">${W(b.strength.name)}, ${b.strength.minutes} min${b.status === "done" ? " ✓" : ""}</button>`), C += "</section>";
    const R = s.settings.reassess;
    if (R && !R.dismissed) {
      const g = s.items.find((D) => D.id === R.rampId);
      C += `<section class="reassess"><h2>Coach is reassessing</h2><p>You couldn’t finish several workouts recently, so the plan didn’t fit. Coach eased the next few days and lowered your workout levels${g ? `, and scheduled a ramp test on ${ne(g.date)} ${O(g.date)} to re-check your FTP` : ""}.</p>
        <button type="button" class="link" data-a="reassess-ok">Got it</button></section>`;
    }
    const T = As(s, l).slice(0, 2);
    T.length && (C += `<section class="surveys"><h2>How did it feel?</h2>${T.map(Be).join("")}</section>`), C += '<section class="checkin"><h2>Morning check-in</h2>', S && $ ? (C += `<p class="ready r-${S.level}"><b>${S.level === "green" ? "Good to go" : S.level === "yellow" ? "Take it a bit easier" : "Back off today"}</b></p>
        <ul class="why">${S.reasons.map((g) => `<li>${W(g)}</li>`).join("")}</ul>`, v && h && (C += `<div class="sug"><p>${W(v.why)}</p><p>Suggested: <b>${W(v.workout.name)}</b>, ${oe[v.workout.zone]} ${K(v.workout.minutes)}</p>
        <button type="button" class="primary" data-a="accept-sug" data-item="${h.id}">Use the easier ride</button> <button type="button" data-a="dismiss-sug">Keep the plan</button></div>`), C += '<button type="button" class="link" data-a="checkin-edit">Edit today’s numbers</button>') : C += wt(), C += "</section>", E.length && (C += `<section class="missed"><h2>Missed this week</h2>${E.map((g) => {
      var D;
      return `<div class="mrow"><span>${W(((D = g.workout) == null ? void 0 : D.name) ?? "")} <small>${ne(g.date)}</small></span><button type="button" data-a="resched" data-item="${g.id}">Reschedule</button></div>`;
    }).join("")}</section>`);
    const k = s.changes.slice(0, 8);
    C += `<section class="changes"><h2>Plan changes</h2>${k.length ? `<ol>${k.map((g) => `<li><span class="when">${O(g.date)}</span> ${W(g.reason)}${g.before !== g.after ? `<span class="ba">${W(g.before)} <span aria-hidden="true">to</span><span class="sr"> became </span> ${W(g.after)}</span>` : ""}</li>`).join("")}</ol>` : '<p class="empty">Drag a workout to another day. Coach rebalances the week and explains every change here.</p>'}</section>`, f("side").innerHTML = C;
  }
  let H = !1, q = null;
  const ue = "On strava.com: Settings, then My Account, then Download or Delete Your Account, then Request your archive. Strava emails you a link to a ZIP file; drop it here as is.";
  function Q(l) {
    const o = l === "setup" ? q : s.settings.baseline;
    return `<div class="hist" data-r="hist-${l}">
      <p class="note">${ue} You can also add FIT, GPX or TCX ride files. Everything is read on this computer and never uploaded.</p>
      <label class="drop" data-drop="${l}"><input type="file" data-a="hist-files" data-where="${l}" multiple accept=".zip,.csv,.fit,.gpx,.tcx,.gz">
        <b>Choose your Strava ZIP or ride files</b><span>or drop them here</span></label>
      <p class="hist-status" data-r="hist-status-${l}" role="status">${o ? _e(o) : ""}</p>
      ${o != null && o.ftpEstimate ? `<button type="button" class="link" data-a="use-ftp" data-where="${l}" data-ftp="${o.ftpEstimate}">Use ${o.ftpEstimate} W as my FTP</button>` : ""}
      ${l === "settings" ? Z() : ""}
    </div>`;
  }
  const x = t.bridge.stravaEndpoint;
  let I = null, Y = !1;
  function Z() {
    var o, h;
    if (!x) return '<p class="note strava-row">Connect Strava works inside Ride Breakaway.</p>';
    if (!I) return '<p class="note strava-row">Checking Strava…</p>';
    if (!I.configured) return '<p class="note strava-row">Strava connection isn’t set up on this site yet.</p>';
    if (!I.connected) return `<div class="strava-row"><a class="strava-btn" href="${na(x)}">Connect Strava</a><span class="note">New rides then come in automatically whenever you open Coach.</span></div>`;
    const l = (o = s.settings.strava) == null ? void 0 : o.lastSyncAt;
    return `<div class="strava-row"><span><b>Strava connected${(h = I.athlete) != null && h.firstname ? ` as ${W(I.athlete.firstname)}` : ""}.</b> ${Y ? "Syncing…" : l ? `Last synced ${new Date(l).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}.` : "Not synced yet."}</span>
      <button type="button" class="link" data-a="strava-sync">Sync now</button><button type="button" class="link" data-a="strava-off">Disconnect</button></div>`;
  }
  function ee() {
    const l = m.open ? m.querySelector('[data-r="hist-settings"]') : null;
    l && (l.outerHTML = Q("settings"));
  }
  async function De() {
    x && (I = await jt(x), ee());
  }
  async function Fe(l = !1) {
    if (!x || Y || r || (I || (I = await jt(x)), !I.connected)) return;
    const o = s.settings.strava ?? {};
    if (!l && o.lastSyncAt && Date.now() - o.lastSyncAt < 30 * 6e4) return;
    Y = !0, ee();
    const h = n();
    try {
      const b = o.lastActivity ? o.lastActivity - 3600 : Date.now() / 1e3 - 10368e3, { activities: $, more: S } = await ea(x, b), v = $.map((D) => {
        try {
          return Qs(D);
        } catch {
          return null;
        }
      }).filter(Boolean);
      let E = [];
      try {
        E = await Ge();
      } catch {
      }
      const C = rt(E, v);
      (C.added || C.updated) && await qt(C.rides), s.settings.baseline = Ue(C.rides, s.settings.ftp, h) ?? s.settings.baseline;
      const R = s.items.filter((D) => D.kind === "outside").length, T = ws(s, $.map((D) => ({ id: D.id, name: D.name, start: Date.parse(D.start), moving: D.moving, avgWatts: D.avgWatts, weightedWatts: D.weightedWatts })), h), k = Math.max(o.lastActivity ?? 0, ...v.map((D) => Math.floor(D.start / 1e3)));
      s.settings.strava = { lastActivity: k || o.lastActivity, lastSyncAt: S ? 0 : Date.now() }, Y = !1;
      const g = s.items.filter((D) => D.kind === "outside").length - R;
      C.added || g ? U(T, `Strava: ${C.added} new ride${C.added === 1 ? "" : "s"}${g ? `, ${g} added to your calendar` : ""}.`) : (c(), l && X("Strava is up to date."), d()), S && Fe(!0);
    } catch (b) {
      Y = !1, b.status === 401 ? (I = { configured: !0, connected: !1 }, X("Strava access ended. Connect again in Plan settings.")) : l && X(b instanceof Error ? b.message : "Strava sync failed.");
    }
    ee();
  }
  function _e(l) {
    return [
      `${l.rides.toLocaleString()} rides on file. Last 6 weeks: ${l.weeklyHours} h a week, about ${l.weeklyTss} TSS.`,
      `Fitness (CTL) ${l.ctl}.`,
      l.longestMin ? `Longest recent ride ${K(l.longestMin)}.` : "",
      l.ftpEstimate ? `Your best 20 minutes suggests an FTP of about ${l.ftpEstimate} W.` : "",
      l.powerShare < 0.5 ? "Most recent rides have no power data, so their load is estimated from time." : ""
    ].filter(Boolean).join(" ");
  }
  async function ht(l, o) {
    var $;
    const h = () => e.querySelector(`[data-r="hist-status-${o}"]`), b = (S) => {
      const v = h();
      v && (v.textContent = S);
    };
    if (l.length)
      try {
        b("Reading your files…");
        const S = await Js(l, (D) => b(`Reading rides: ${D.done} of ${D.total} files…`));
        let v = [];
        try {
          v = await Ge();
        } catch {
        }
        const E = rt(v, S.rides);
        await qt(E.rides);
        const C = n(), R = o === "setup" ? Number(($ = e.querySelector('form[data-form="setup"] input[name="ftp"]')) == null ? void 0 : $.value) || 250 : s.settings.ftp, T = Ue(E.rides, R, C);
        if (!T) {
          b("No cycling rides were found in those files.");
          return;
        }
        const k = S.errors[0] ? `: ${S.errors[0].replace(/^.*?: /, "")}` : "", g = `${E.added ? `Added ${E.added} ride${E.added === 1 ? "" : "s"}` : "No new rides"}${S.skipped ? ` (${S.skipped} file${S.skipped === 1 ? "" : "s"} skipped${k})` : ""}. `;
        if (o === "setup") {
          q = T;
          const D = e.querySelector('[data-r="hist-setup"]');
          D && (D.outerHTML = Q("setup")), b(g + _e(T));
          const ge = e.querySelector('form[data-form="setup"] input[name="ftp"]');
          ge && !ge.value && T.ftpEstimate && (ge.value = String(T.ftpEstimate));
        } else
          s.settings.baseline = T, s = Pe(s, C), m.open && kt(), U([], `${g}Your plan now builds from your recent training.`), b(g + _e(T));
      } catch (S) {
        b(S instanceof Error ? S.message : "Those files couldn’t be read.");
      }
  }
  function yn(l) {
    const o = s.settings, h = !H, b = h ? Rs() : o.ftp, $ = (h ? null : tt(o, l)) ?? { name: "", start: "", end: "" }, S = B(l, 7);
    f("setup").innerHTML = `<form class="setup" data-form="setup" novalidate>
      <h2 id="bc5SetupTitle">${H ? "Start a new plan" : "Welcome to Breakaway Coach"}</h2>
      <p class="lede">A few quick questions and Coach builds a training plan that fits your week. You can change any of it later in Plan settings.</p>
      <fieldset><legend>1. What are you training for?</legend>
        <label class="wide">Event name <input name="ename" maxlength="60" placeholder="Your race or big ride" value="${W($.name)}"></label>
        <label>First day <input type="date" name="estart" min="${S}" value="${$.start}"></label>
        <label>Last day <span class="opt">(if it’s more than one day)</span><input type="date" name="eend" min="${S}" value="${$.end !== $.start ? $.end : ""}"></label>
        <label class="chk wide"><input type="checkbox" name="noevent"> No event yet. Build fitness over the next 16 weeks.</label>
        <p class="note">This is your A event: the plan is built around it. You can add more events (B and C) later in Plan settings.</p>
      </fieldset>
      <fieldset><legend>2. Your FTP</legend>
        <label>FTP in watts <input type="number" name="ftp" min="80" max="550" placeholder="e.g. 250" value="${b ?? ""}"></label>
        <p class="note">Your functional threshold power. Not sure? Use your best recent estimate and update it later.</p>
      </fieldset>
      <fieldset><legend>3. Time you can train</legend>
        <p class="note">Minutes you can ride each day in a normal week, and which days are rest days.</p>
        ${Ze(o.availability)}
        <p class="total" data-r="setup-total"></p>
      </fieldset>
      <fieldset><legend>4. Bring your ride history <span class="opt">(optional)</span></legend>
        <p class="note">With your past rides, Coach starts the plan from your current fitness instead of guessing.</p>
        ${Q("setup")}
      </fieldset>
      <p class="err" data-r="setup-err" role="alert"></p>
      <div class="btns"><button type="submit" class="primary">Build my plan</button>${H ? '<button type="button" data-a="setup-cancel">Keep my current plan</button>' : ""}</div>
    </form>`, Ce();
  }
  function Ce() {
    const l = e.querySelector('form[data-form="setup"]');
    if (!l) return;
    const o = [0, 1, 2, 3, 4, 5, 6].reduce((b, $) => b + Math.max(0, Number(l.elements.namedItem(`a${$}`).value) || 0), 0);
    f("setup-total").textContent = `${K(o)} a week`, f("setup-err").textContent = "";
    const h = l.elements.namedItem("noevent").checked;
    for (const b of ["ename", "estart", "eend"]) l.elements.namedItem(b).disabled = h;
  }
  function gt(l) {
    const o = nt(l), h = We(l), b = oa.filter((S) => S !== h);
    return `${l.mode && l.mode !== o.mode ? `<p class="pick"><b>You chose ${ae[h]}.</b> Coach’s pick is ${ae[o.mode]}: ${W(o.why)}</p>` : `<p class="pick"><b>Coach’s pick: ${ae[o.mode]}.</b> ${W(o.why)}</p>`}<p class="alts-modes">${b.map((S) => `<button type="button" class="link" data-a="mode" data-mode="${S}" data-item="${l.id}">${S === o.mode ? `Back to ${ae[S]}` : `Ride in ${ae[S]} instead`}</button>`).join(" ")}</p>`;
  }
  const bn = [[1, "Easy"], [2, "Moderate"], [3, "Hard"], [4, "Very hard"], [5, "All out"]], wn = [["too-hard", "The workout was too hard"], ["tired", "Tired, sick or short on sleep"], ["fuel", "Fueling or hydration"], ["other", "Equipment, time or something else"]];
  function Be(l) {
    var $, S;
    const o = l.workout, h = ie(l), b = h ? ($ = l.ramp) != null && $.applied ? `<p class="ramp-res">FTP set to ${s.settings.ftp} W from this test.</p>` : (S = l.ramp) != null && S.ftp ? `<p class="ramp-res">Best minute: <b>${l.ramp.best60} W</b>. New FTP: <b>${l.ramp.ftp} W</b> (now ${s.settings.ftp} W).</p>
        <button type="button" class="primary" data-a="ramp-use" data-item="${l.id}">Use ${l.ramp.ftp} W as my FTP</button>` : `<p class="ramp-res">No power data reached Coach. Enter your best 1-minute power from the test:</p>
        <div class="ramp-manual"><input type="number" min="100" max="1500" placeholder="Watts" data-ramp-input="${l.id}" aria-label="Best 1-minute power in watts"><button type="button" data-a="ramp-manual" data-item="${l.id}">Set FTP</button></div>` : "";
    return `<div class="survey" data-survey="${l.id}">
      <p class="q">${l.completedByRides ? `How did your riding on <b>${ne(l.date)} ${O(l.date)}</b> feel?` : `How did <b>${W(o.name)}</b> feel?`}</p>
      ${b}
      <div class="scale" role="group" aria-label="How hard it felt, 1 easiest to 5 hardest">${bn.map(([v, E]) => `<button type="button" data-a="feel" data-item="${l.id}" data-rating="${v}"><b>${v}</b><span>${E}</span></button>`).join("")}</div>
      ${h ? "" : `<button type="button" class="link failed" data-a="feel-failed" data-item="${l.id}">I couldn’t finish it</button>
      <div class="why" hidden><p>What got in the way?</p>${wn.map(([v, E]) => `<button type="button" data-a="feel" data-item="${l.id}" data-rating="failed" data-reason="${v}">${E}</button>`).join("")}</div>`}
    </div>`;
  }
  function vt(l) {
    var E, C, R, T, k;
    const o = l.dataset.a, h = l.dataset.item ?? "", b = n(), $ = s.items.find((g) => g.id === h);
    if (!$ || !o) return !1;
    if (o === "feel-failed") {
      const g = (E = l.closest(".survey")) == null ? void 0 : E.querySelector(".why");
      return g && (g.hidden = !1, (C = g.querySelector("button")) == null || C.focus()), !0;
    }
    if (o === "ramp-use" || o === "ramp-manual") {
      let g = ((R = $.ramp) == null ? void 0 : R.ftp) ?? null;
      if (o === "ramp-manual") {
        const D = Number((k = (T = l.closest(".survey")) == null ? void 0 : T.querySelector("[data-ramp-input]")) == null ? void 0 : k.value);
        if (!(D >= 100 && D <= 1500))
          return X("Enter your best 1-minute power in watts."), !0;
        $.ramp = { best60: Math.round(D), ftp: Ft(D) }, g = $.ramp.ftp;
      }
      return !g || g < 80 || g > 550 ? (X("That FTP looks off. Set it in Plan settings instead."), !0) : (s.settings.ftp = g, $.ramp = { ...$.ramp ?? { best60: null, ftp: g }, applied: !0 }, s.settings.reassess && (s.settings.reassess.dismissed = !0), U([], `FTP set to ${g} W. Every workout target now uses it.`), yt(), !0);
    }
    if (o !== "feel") return !1;
    const S = l.dataset.rating === "failed" ? "failed" : Number(l.dataset.rating), v = xs(s, h, { rating: S, reason: l.dataset.reason }, b);
    return m.open && m.querySelector(`[data-survey="${h}"]`) && m.close(), U(v.changes, v.message || "Thanks."), yt(), !0;
  }
  function yt() {
    document.querySelectorAll(".bc5-review [data-survey]").forEach((l) => {
      var h, b;
      const o = s.items.find(($) => $.id === l.dataset.survey);
      o && (l.outerHTML = o.feedback && (!ie(o) || (h = o.ramp) != null && h.applied || !o.ramp) ? `<p class="survey-done">Thanks. ${ie(o) && ((b = o.ramp) != null && b.applied) ? `FTP is now ${s.settings.ftp} W.` : "Coach will use that for your next workouts."}</p>` : Be(o));
    });
  }
  function kn(l) {
    const o = s.items.find((b) => b.id === l);
    if (!(o != null && o.workout)) return null;
    const h = document.createElement("div");
    return h.className = "bc5-survey-host", h.innerHTML = Be(o), h.addEventListener("click", (b) => {
      const $ = b.target.closest("[data-a]");
      $ && vt($) && b.preventDefault();
    }), h;
  }
  function bt(l) {
    !l.workout || e.hidden || he(`<h2>Nice work</h2><p class="meta">${W(l.workout.name)}, ${ne(l.date)} ${O(l.date)}</p>${Be(l)}
      <p class="note">Coach uses your answer to shape your next workouts. You can also answer later from the sidebar.</p>`);
  }
  function wt(l, o) {
    const h = o ?? { bodyBattery: 70, sleepScore: 75, hrvStatus: "balanced", feel: 3 };
    return `<form class="ci" data-form="checkin">
      <label>Body Battery <input name="bb" type="number" min="0" max="100" required value="${h.bodyBattery}"></label>
      <label>Sleep score <input name="sleep" type="number" min="0" max="100" required value="${h.sleepScore}"></label>
      <label>HRV status <select name="hrv">${["balanced", "unbalanced", "low", "poor"].map((b) => `<option value="${b}"${b === h.hrvStatus ? " selected" : ""}>${b[0].toUpperCase() + b.slice(1)}</option>`).join("")}</select></label>
      <label>Overnight HRV <input name="hrvms" type="number" min="5" max="250" placeholder="ms" value="${h.hrvMs ?? ""}"></label>
      <label>Resting HR <input name="rhr" type="number" min="25" max="120" placeholder="bpm" value="${h.restingHr ?? ""}"></label>
      <label>How do you feel? <select name="feel">${[[5, "Great"], [4, "Good"], [3, "Normal"], [2, "Below par"], [1, "Awful"]].map(([b, $]) => `<option value="${b}"${b === h.feel ? " selected" : ""}>${$}</option>`).join("")}</select></label>
      <button type="submit" class="primary">Save check-in</button></form>`;
  }
  function he(l) {
    m.innerHTML = `<form method="dialog" class="x"><button aria-label="Close">Close</button></form>${l}`, m.open || m.showModal();
  }
  function je(l) {
    const o = s.items.find((k) => k.id === l);
    if (!o) return;
    const h = n(), b = o.status === "planned" && o.date >= h, $ = b && o.kind !== "event" ? `<label class="move">Move to <input type="date" data-a="move-date" data-item="${o.id}" min="${h}" value="${o.date}"></label>` : "", S = o.kind === "ride" || o.kind === "strength" ? `<div class="btns">${o.status === "planned" ? `${o.date <= h ? `<button type="button" data-a="done" data-item="${o.id}">Mark done</button>` : ""}<button type="button" data-a="skip" data-item="${o.id}">Skip</button>` : ""}
         ${o.status === "missed" ? `<button type="button" data-a="resched" data-item="${o.id}">Reschedule</button>` : ""}
         ${o.status !== "planned" && o.status !== "missed" ? `<button type="button" data-a="undo" data-item="${o.id}">Set back to planned</button>` : ""}</div>` : "";
    if (o.kind === "strength") {
      const k = o.strength;
      he(`<h2>${W(k.name)}</h2><p class="meta">${ne(o.date)} ${O(o.date)}, ${k.minutes} min. ${W(k.focus)}.</p>
        <table class="ex"><thead><tr><th>Exercise</th><th>Sets</th><th>Reps</th><th>No gym?</th></tr></thead><tbody>
        ${k.exercises.map((g) => `<tr><td>${W(g.name)}${g.note ? `<small>${W(g.note)}</small>` : ""}</td><td>${g.sets}</td><td>${W(g.reps)}</td><td>${W(g.alt)}</td></tr>`).join("")}</tbody></table>
        <p class="note">Lift after your ride on the same day when you can, and keep 2 reps in reserve. Coach won’t move lifting sessions for you.</p>${$}${S}`);
      return;
    }
    if (o.kind !== "ride") {
      const k = o.actual;
      he(`<h2>${W(o.eventLabel ?? (k == null ? void 0 : k.name))}</h2><p class="meta">${ne(o.date)} ${O(o.date)}${k ? `, ${K(k.minutes)}, ${k.tss} TSS${k.avgPower ? `, ${k.avgPower} W average` : ""}` : ""}</p>
        ${o.kind === "event" ? `<p><span class="pri p-${o.priority ?? "A"}">${o.priority ?? "A"}</span> ${dt[o.priority ?? "A"]}. ${o.priority === "C" ? "Coach trains through it: no hard ride the day before, an easy day after." : o.priority === "B" ? "Coach eases off for two days before it, with openers the day before, and keeps the day after easy." : "The plan builds toward this event and tapers for it."}</p><p class="note">Change or add events in Plan settings.</p>` : ""}
        ${o.kind === "outside" ? `<div class="btns"><button type="button" data-a="delete" data-item="${o.id}">Remove this ride</button></div>` : ""}`);
      return;
    }
    const v = o.workout, E = de(s.settings, z(o.date))[pe(o.date)], C = b ? Bn(v, E) : [];
    let R = 0;
    const T = v.steps.map((k) => {
      const g = `<tr><td>${Math.floor(R / 60)}:${String(R % 60).padStart(2, "0")}</td><td>${K(Math.round(k.sec / 60)) || `${k.sec}s`}</td><td>${k.end !== void 0 ? `${Math.round(k.start * s.settings.ftp)}–${Math.round(k.end * s.settings.ftp)}` : Math.round(k.start * s.settings.ftp)} W</td></tr>`;
      return R += k.sec, g;
    }).join("");
    he(`<h2>${W(v.name)}</h2><p class="meta">${ne(o.date)} ${O(o.date)}. ${oe[v.zone]}, level ${v.level.toFixed(1)}, ${K(v.minutes)}, ${v.tss} TSS, IF ${v.if.toFixed(2)}${o.locked ? ". You placed this; Coach won’t change it." : ""}</p>
      ${Le(v, { height: 90, ftpLine: !0, cls: "big", ftp: s.settings.ftp })}<p>${W(v.summary)}</p>
      <div class="row2">${$}${b ? `<div class="pick-wrap">${gt(o)}</div>` : ""}</div>
      ${S}
      ${C.length ? `<h3>Swap for</h3><div class="alts">${C.map((k, g) => `<button type="button" class="alt z-${k.zone}" data-a="swap" data-item="${o.id}" data-alt="${g}"><em>${da(v, k)}</em><b>${W(k.name)}</b><span>${oe[k.zone]}, ${K(k.minutes)}, ${k.tss} TSS</span>${Le(k, { height: 18, ftp: s.settings.ftp })}</button>`).join("")}</div>` : ""}
      <details><summary>Every block</summary><table class="steps"><thead><tr><th>Starts</th><th>Length</th><th>Target</th></tr></thead><tbody>${T}</tbody></table></details>`), m.dataset.alts = JSON.stringify(C);
  }
  function kt() {
    const l = s.settings;
    he(`<h2>Plan settings</h2><form data-form="settings" class="settings">
      <fieldset><legend>Your usual week</legend><p class="note">Minutes you can train each day. Leave 0 for days you can’t ride.</p>
      ${Ze(l.availability)}
      <p class="total" data-r="avail-total"></p></fieldset>
      <fieldset><legend>Fitness</legend><label>FTP (watts) <input type="number" name="ftp" min="80" max="550" value="${l.ftp}" required></label>
        <div class="ramp-row"><button type="button" data-a="ramp">Schedule a ramp test</button><span class="note">About 25 minutes in Classic. Coach sets your FTP from it.</span></div>
        ${$n()}</fieldset>
      <fieldset><legend>Ride history</legend>${Q("settings")}</fieldset>
      <fieldset class="events"><legend>Events</legend>
        <p class="note">A: your main goals. The plan builds toward them with a full taper. B: important. A short taper with openers the day before. C: just for fun. Train through it, with an easy day after.</p>
        <div class="evlist" data-r="evlist">${fe(l).map(Zt).join("")}</div>
        <button type="button" data-a="add-event">Add an event</button>
      </fieldset>
      <p class="note">Saving rebuilds the plan from today. Workouts you moved or chose, and completed rides, stay as they are.</p>
      <div class="btns"><button type="submit" class="primary">Save and rebuild plan</button></div></form>
      <div class="restart"><h3>Start over</h3><p class="note">Set up a brand-new plan from scratch. Your current plan, check-ins and history on this browser are replaced.</p>
      <button type="button" data-a="restart">Start over with a new plan</button></div>`);
  }
  function $n() {
    const l = n(), h = ["endurance", "tempo", "sweetspot", "threshold", "vo2", "anaerobic"].map((b) => {
      var v;
      const $ = s.items.find((E) => {
        var C;
        return E.kind === "ride" && ((C = E.workout) == null ? void 0 : C.zone) === b && E.status === "planned" && E.date >= l && !ie(E);
      }), S = ((v = s.settings.progress) == null ? void 0 : v[b]) ?? 0;
      return !$ && !S ? "" : `<li><span>${oe[b]}</span><b>${$ ? $.workout.level.toFixed(1) : "—"}</b>${S ? `<small class="${S > 0 ? "up" : "down"}" title="Change from your feedback">${S > 0 ? "+" : ""}${S.toFixed(1)}</small>` : ""}</li>`;
    }).join("");
    return h ? `<div class="levels"><p class="note">Workout levels (1 to 10). Your answers to “How did that feel?” move them; the small number is the change so far.</p><ul>${h}</ul></div>` : "";
  }
  function Sn(l) {
    const o = de(s.settings, l), h = !!s.settings.weekOverrides[l];
    he(`<h2>Week of ${O(l)}</h2><p class="note">Busy week? Set the time you actually have and Coach re-plans just this week.</p>
      <form data-form="week" data-week="${l}" class="settings">${Ze(o)}
      <div class="btns"><button type="submit" class="primary">Re-plan this week</button>${h ? '<button type="button" data-a="week-reset" data-week="' + l + '">Use my usual week</button>' : ""}</div></form>`);
  }
  function Mn() {
    const l = n();
    he(`<h2>Log a ride</h2><p class="note">Outside rides count toward your plan. Rides in Classic, Pedalborne, Spindlkin and Wattbound are added automatically.</p>
      <form data-form="log" class="settings">
        <label>Date <input type="date" name="date" value="${l}" max="${l}" required></label>
        <label>Name <input name="name" placeholder="Saturday group ride" maxlength="60"></label>
        <label>Duration (minutes) <input type="number" name="min" min="10" max="900" required></label>
        <label>Average power (W) <input type="number" name="pw" min="30" max="600" placeholder="optional"></label>
        <label>How hard was it? <select name="rpe">${[[3, "Easy"], [5, "Moderate"], [7, "Hard"], [9, "Very hard"]].map(([o, h]) => `<option value="${o}"${o === 5 ? " selected" : ""}>${h}</option>`).join("")}</select></label>
        <button type="submit" class="primary">Save ride</button></form>`);
  }
  function U(l, o) {
    i = new Set(l.map((b) => b.itemId)), c(), d();
    const h = l.filter((b) => !b.reason.startsWith("You ")).length;
    X(o ?? (l.length ? h ? `Plan updated. Coach made ${h} adjustment${h === 1 ? "" : "s"} to keep the week balanced.` : "Plan updated." : "No change.")), window.setTimeout(() => {
      i.clear(), e.querySelectorAll(".flash").forEach((b) => b.classList.remove("flash"));
    }, 2400);
  }
  let $t = 0;
  function X(l) {
    const o = u;
    o.textContent = l, o.classList.add("on"), clearTimeout($t), $t = window.setTimeout(() => o.classList.remove("on"), 4200);
  }
  e.addEventListener("click", (l) => {
    var S, v, E, C, R;
    const o = l.target.closest("[data-a],[data-item],[data-week]");
    if (!o) return;
    const h = o.dataset.a, b = o.dataset.item ?? "", $ = n();
    if (!(h && vt(o))) {
      switch (h) {
        case "close":
          (S = t.onClose) == null || S.call(t);
          return;
        case "settings":
          r || (kt(), De());
          return;
        case "restart": {
          if (o.dataset.armed !== "1") {
            o.dataset.armed = "1", o.textContent = "Click again to replace your plan";
            return;
          }
          H = !0, r = !0, m.close(), d();
          return;
        }
        case "use-ftp": {
          const T = o.dataset.ftp ?? "", k = o.dataset.where === "setup" ? 'form[data-form="setup"]' : 'form[data-form="settings"]', g = e.querySelector(`${k} input[name="ftp"]`);
          g && (g.value = T, g.focus()), X(o.dataset.where === "setup" ? `FTP set to ${T} W.` : `FTP set to ${T} W. Save to rebuild your plan with it.`);
          return;
        }
        case "strava-sync":
          Fe(!0);
          return;
        case "strava-off": {
          if (!x) return;
          if (o.dataset.armed !== "1") {
            o.dataset.armed = "1", o.textContent = "Click again to disconnect";
            return;
          }
          ta(x).then(() => {
            I = { configured: !0, connected: !1 }, s.settings.strava = {}, c(), ee(), X("Strava disconnected. Rides already imported stay in your history.");
          });
          return;
        }
        case "add-event": {
          const T = e.querySelector('[data-r="evlist"]');
          T && (T.insertAdjacentHTML("beforeend", Zt()), (v = T.querySelector('[data-ev-row]:last-child [data-f="name"]')) == null || v.focus());
          return;
        }
        case "remove-event":
          (E = o.closest("[data-ev-row]")) == null || E.remove();
          return;
        case "reassess-ok":
          s.settings.reassess && (s.settings.reassess.dismissed = !0), c(), d();
          return;
        case "ramp": {
          const T = cn(s, B($, 1), $);
          m.close(), U(T.changes, T.item ? `Ramp test scheduled for ${ne(T.item.date)} ${O(T.item.date)}. Ride it in Classic.` : "No free day in the next 10 days. Free up a day and try again.");
          return;
        }
        case "setup-cancel":
          H = !1, r = !1, d();
          return;
        case "log":
          r || Mn();
          return;
        case "week":
          Sn(o.dataset.week);
          return;
        case "week-reset":
          delete s.settings.weekOverrides[o.dataset.week], s = Pe(s, Xt($, o.dataset.week)), m.close(), U([], "This week is back to your usual schedule.");
          return;
        case "ride": {
          const T = s.items.find((k) => k.id === b);
          if (!T) return;
          (C = t.onRideStart) == null || C.call(t), p.start(T, We(T, s.settings), s.settings.ftp, (k) => {
            T.status = "done", T.actual = { minutes: k.minutes, tss: k.tss, avgPower: k.avgTarget, source: "classic", name: T.workout.name, startedAt: k.startedAt }, ie(T) && (T.ramp = { best60: k.best60, ftp: k.best60 ? Ft(k.best60) : null }), U([], `${T.workout.name} saved: ${k.minutes} min, ${k.tss} TSS.`), bt(T);
          }, { float: s.settings.floatRide !== !1 });
          return;
        }
        case "done":
        case "skip":
        case "undo": {
          const T = ds(s, b, h === "done" ? "done" : h === "skip" ? "skipped" : s.items.find((g) => g.id === b).date < $ ? "missed" : "planned", $);
          m.close(), U(T, h === "done" ? "Marked done." : h === "skip" ? "Skipped. The rest of the week is unchanged unless it needed balancing." : "Set back.");
          const k = s.items.find((g) => g.id === b);
          h === "done" && (k != null && k.workout) && !k.feedback && bt(k);
          return;
        }
        case "resched": {
          const T = us(s, b, $);
          m.open && m.close(), U(T, T.length ? void 0 : "No open day in the next week has room for it. Try moving it yourself.");
          return;
        }
        case "swap": {
          const k = JSON.parse(m.dataset.alts || "[]")[Number(o.dataset.alt)];
          if (!k) return;
          const g = Lt(s, b, k, $);
          m.close(), U(g);
          return;
        }
        case "accept-sug": {
          const T = s.items.find((D) => D.id === b), k = s.checkIns.find((D) => D.date === $);
          if (!T || !k) return;
          const g = It(T, Rt(k, s.checkIns));
          if (!g) return;
          U(Lt(s, b, g.workout, $, "Eased today based on your morning check-in."));
          return;
        }
        case "dismiss-sug": {
          const T = s.checkIns.find((k) => k.date === $);
          T && (T.kept = !0), c(), d();
          return;
        }
        case "checkin-edit": {
          const T = e.querySelector(".checkin");
          T && (T.innerHTML = `<h2>Morning check-in</h2>${wt($, s.checkIns.find((k) => k.date === $))}`);
          return;
        }
        case "delete":
          s.items = s.items.filter((T) => T.id !== b), m.close(), U([], "Ride removed.");
          return;
        case "mode": {
          const T = s.items.find((g) => g.id === b);
          if (!T) return;
          const k = o.dataset.mode;
          T.mode = k === nt(T).mode ? void 0 : k, c(), d(), m.open && je(T.id);
          return;
        }
        case "move-date":
        case "float":
          return;
      }
      if (o.dataset.week && o.classList.contains("wk")) {
        (R = e.querySelector(`[data-week-row="${o.dataset.week}"]`)) == null || R.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
        return;
      }
      b && !h && je(b);
    }
  }), e.addEventListener("keydown", (l) => {
    const o = l.target;
    (l.key === "Enter" || l.key === " ") && o.matches(".card[data-item]") && (l.preventDefault(), je(o.dataset.item));
  }), e.addEventListener("input", (l) => {
    l.target.closest('form[data-form="setup"]') && Ce();
  }), e.addEventListener("change", (l) => {
    var b, $;
    const o = l.target;
    if (o.dataset.a === "dayoff") {
      const S = o.closest(".dayslot"), v = S == null ? void 0 : S.querySelector('input[type="number"]');
      S && v && (o.checked ? (Number(v.value) > 0 && (v.dataset.prev = v.value), v.value = "0", v.disabled = !0) : (v.disabled = !1, v.value = v.dataset.prev && Number(v.dataset.prev) > 0 ? v.dataset.prev : "60", v.focus()), S.classList.toggle("is-off", o.checked)), Ce();
      return;
    }
    if (o.matches('.dayslot input[type="number"]') && !(Number(o.value) > 0)) {
      const S = (b = o.closest(".dayslot")) == null ? void 0 : b.querySelector('[data-a="dayoff"]');
      S && (S.checked = !0, o.value = "0", o.disabled = !0, ($ = o.closest(".dayslot")) == null || $.classList.add("is-off")), Ce();
      return;
    }
    if (o.dataset.a === "hist-files") {
      ht(Array.from(o.files ?? []), o.dataset.where), o.value = "";
      return;
    }
    if (o.closest('form[data-form="setup"]')) {
      Ce();
      return;
    }
    const h = n();
    if (o.dataset.a === "float") {
      s.settings.floatRide = o.checked, c();
      return;
    }
    if (o.dataset.a === "move-date" && o.value) {
      const S = Pt(s, o.dataset.item, o.value, h);
      m.close(), U(S);
    }
  }), e.addEventListener("submit", async (l) => {
    const o = l.target;
    if (!o.dataset.form) return;
    l.preventDefault();
    const h = new FormData(o), b = (v) => Number(h.get(v)), $ = n(), S = (v) => h.get(v) === "" || h.get(v) === null ? void 0 : Number(h.get(v));
    if (o.dataset.form === "setup") {
      const v = (ve) => {
        f("setup-err").textContent = ve;
      }, E = h.get("noevent") === "on";
      let C = String(h.get("estart") ?? ""), R = String(h.get("eend") ?? "") || C;
      const T = E ? "Fitness block" : String(h.get("ename") ?? "").trim();
      if (E)
        C = B($, 112), R = C;
      else {
        if (!T) return v("Give your event a name.");
        if (!lt(C)) return v("Pick the first day of your event.");
        if (C < B($, 7)) return v("Pick an event at least a week away, or choose “No event yet”.");
        if (R < C) return v("The last day can’t be before the first day.");
        if (G(C, R) > 21) return v("Coach plans events up to three weeks long.");
      }
      const k = b("ftp");
      if (!(k >= 80 && k <= 550)) return v("Enter an FTP between 80 and 550 watts.");
      const g = Ke(h), D = Je(g);
      if (D) return v(D);
      const ge = { ...Et($), ftp: k, availability: g, events: [{ id: `ev-${Date.now().toString(36)}`, name: T, start: C, end: R, miles: 0, climbPerDayFt: 0, priority: "A" }], baseline: q };
      s = Bt(ge, $), r = !1, H = !1, q = null, c(), f("cal").innerHTML = "", d(), X(`Your plan is ready: ${s.weeks.length} weeks to ${T}.`);
      return;
    }
    if (o.dataset.form === "checkin") {
      const v = { date: $, bodyBattery: b("bb"), sleepScore: b("sleep"), hrvStatus: h.get("hrv"), hrvMs: S("hrvms"), restingHr: S("rhr"), feel: b("feel") };
      s.checkIns = [...s.checkIns.filter((E) => E.date !== $), v].slice(-120), c(), d();
      return;
    }
    if (o.dataset.form === "settings") {
      const v = s.settings, E = ca(o);
      if (typeof E == "string") {
        X(E);
        return;
      }
      const C = Ke(h), R = Je(C);
      if (R) {
        X(R);
        return;
      }
      if (v.availability = C, v.ftp = Math.min(550, Math.max(80, b("ftp"))), v.events = E, v.baseline)
        try {
          v.baseline = Ue(await Ge(), v.ftp, $) ?? v.baseline;
        } catch {
        }
      s = Pe(s, $), m.close(), U([], "Plan rebuilt from today. Your moved and completed workouts were kept.");
      return;
    }
    if (o.dataset.form === "week") {
      const v = o.dataset.week, E = Ke(h), C = Je(E);
      if (C) {
        X(C);
        return;
      }
      s.settings.weekOverrides[v] = E, s = Pe(s, Xt($, v)), m.close(), U([], `Week of ${O(v)} re-planned around your time.`);
      return;
    }
    if (o.dataset.form === "log") {
      const v = ft(s, { date: String(h.get("date")), minutes: b("min"), avgPower: S("pw"), rpe: b("rpe"), name: String(h.get("name") || "").trim() || void 0 }, $);
      m.close(), U(v, v.length > 1 ? void 0 : "Ride saved.");
      return;
    }
  }), e.addEventListener("dragstart", (l) => {
    const o = l.target.closest('.card[draggable="true"]');
    !o || !l.dataTransfer || (l.dataTransfer.setData("text/plain", o.dataset.item), l.dataTransfer.effectAllowed = "move", o.classList.add("dragging"), e.classList.add("is-dragging"));
  }), e.addEventListener("dragend", () => {
    e.classList.remove("is-dragging"), e.querySelectorAll(".dragging,.drop").forEach((l) => l.classList.remove("dragging", "drop"));
  }), e.addEventListener("dragover", (l) => {
    var b;
    const o = l.target.closest(".drop");
    if (o && ((b = l.dataTransfer) != null && b.types.includes("Files"))) {
      l.preventDefault(), o.classList.add("over");
      return;
    }
    const h = l.target.closest(".day");
    !h || h.dataset.date < n() || (l.preventDefault(), e.querySelectorAll(".drop").forEach(($) => $ !== h && $.classList.remove("drop")), h.classList.add("drop"));
  }), e.addEventListener("drop", (l) => {
    var $, S;
    const o = l.target.closest(".drop");
    if (o && (($ = l.dataTransfer) != null && $.files.length)) {
      l.preventDefault(), o.classList.remove("over"), ht(Array.from(l.dataTransfer.files), o.dataset.drop);
      return;
    }
    const h = l.target.closest(".day"), b = (S = l.dataTransfer) == null ? void 0 : S.getData("text/plain");
    !h || !b || (l.preventDefault(), U(Pt(s, b, h.dataset.date, n())));
  });
  async function Tn() {
    const l = n();
    if (r) {
      d();
      return;
    }
    ks(s, l);
    try {
      let o = [];
      try {
        o = await t.bridge.getPlatformRides();
      } catch {
      }
      let h = [];
      try {
        h = bs(localStorage.getItem(ys));
      } catch {
      }
      const b = s.items.filter((v) => v.kind === "outside").length, $ = gs(s, [...o, ...h], l), S = s.items.filter((v) => v.kind === "outside").length - b;
      (S || $.length) && (c(), X(S ? `Added ${S} ride${S === 1 ? "" : "s"} to your calendar.` : "Updated your rides from Ride Breakaway."));
    } catch {
    }
    c(), d(), Fe();
  }
  function xn(l) {
    X({
      connected: "Strava connected. Bringing in your rides…",
      denied: "Strava wasn’t connected: access was declined.",
      noactivities: "Strava needs permission to read your activities. Connect again and leave “View data about your activities” checked.",
      expired: "The Strava sign-in took too long. Try Connect Strava again.",
      failed: "Strava didn’t finish connecting. Try again in a minute."
    }[l] ?? "Strava sign-in finished."), l === "connected" && (I = null, s.settings.strava && (s.settings.strava.lastSyncAt = 0), Fe(!0));
  }
  return sa(e), d(), { refresh: Tn, render: d, stravaReturn: xn, runtime: p.runtime, get state() {
    return s;
  } };
}
const Xt = (e, t) => e > t ? e : t, dt = { A: "A: main goal", B: "B: important", C: "C: just for fun" };
function Zt(e = {}) {
  const t = e.priority ?? "B";
  return `<div class="evrow" data-ev-row data-id="${W(e.id ?? "")}" data-miles="${e.miles ?? 0}" data-climb="${e.climbPerDayFt ?? 0}">
    <label class="evname">Event <input data-f="name" maxlength="60" placeholder="Race or big ride" value="${W(e.name ?? "")}"></label>
    <label>First day <input type="date" data-f="start" value="${e.start ?? ""}"></label>
    <label>Last day <input type="date" data-f="end" value="${e.end && e.end !== e.start ? e.end : ""}"></label>
    <label>Priority <select data-f="pri">${["A", "B", "C"].map((n) => `<option value="${n}"${n === t ? " selected" : ""}>${dt[n]}</option>`).join("")}</select></label>
    <button type="button" class="link" data-a="remove-event">Remove</button>
  </div>`;
}
function ca(e) {
  const t = [];
  for (const a of Array.from(e.querySelectorAll("[data-ev-row]"))) {
    const r = (u) => {
      var f;
      return (((f = a.querySelector(`[data-f="${u}"]`)) == null ? void 0 : f.value) ?? "").trim();
    }, s = r("name"), i = r("start"), c = r("end") || i, p = r("pri");
    if (!(!s && !i)) {
      if (!s) return "Give every event a name.";
      if (!lt(i)) return `Pick the first day for ${s}.`;
      if (c < i) return `${s}: the last day can’t be before the first day.`;
      if (G(i, c) > 21) return `${s}: Coach plans events up to three weeks long.`;
      t.push({
        id: a.dataset.id || `ev-${Date.now().toString(36)}-${t.length}`,
        name: s,
        start: i,
        end: c,
        priority: p,
        miles: Number(a.dataset.miles) || 0,
        climbPerDayFt: Number(a.dataset.climb) || 0
      });
    }
  }
  if (!t.some((a) => a.priority === "A")) return "Mark at least one event as A, your main goal. The plan is built around it.";
  const n = t.filter((a) => a.priority === "A").sort((a, r) => a.start.localeCompare(r.start));
  for (let a = 1; a < n.length; a++) if (n[a].start <= n[a - 1].end) return `${n[a - 1].name} and ${n[a].name} overlap. Make one of them B.`;
  return t.sort((a, r) => a.start.localeCompare(r.start));
}
function Ze(e) {
  return `<div class="avail">${Ln.map((t, n) => {
    const a = !(e[n] > 0);
    return `<div class="dayslot${a ? " is-off" : ""}"><label>${t}<input type="number" name="a${n}" min="0" max="480" step="15" value="${a ? 0 : e[n]}"${a ? " disabled" : ""} data-prev="${a ? 60 : e[n]}" aria-label="${t} minutes"></label>
      <label class="off" title="Rest day: no rides or lifting"><input type="checkbox" data-a="dayoff" data-day="${n}"${a ? " checked" : ""} aria-label="${t} is a rest day"> Off</label></div>`;
  }).join("")}</div><p class="note rest-rule">Tick Off for your rest days (at least one a week). Coach never schedules rides or lifting on them.</p>`;
}
const Ke = (e) => [0, 1, 2, 3, 4, 5, 6].map((t) => Math.max(0, Math.min(480, Number(e.get(`a${t}`)) || 0)));
function Je(e) {
  return e.some((t) => t < 30) ? e.filter((t) => t >= 30).length < 2 ? "Coach needs at least two days with 30 minutes or more." : "" : "Pick at least one rest day. No one should train seven days a week.";
}
function da(e, t) {
  return t.zone !== e.zone ? t.zone === "recovery" ? "Recovery spin" : `${oe[t.zone]} instead` : t.minutes < e.minutes ? `${e.minutes - t.minutes} min shorter` : t.minutes > e.minutes ? `${t.minutes - e.minutes} min longer` : t.level < e.level ? "Easier" : "Harder";
}
const Kt = "https://fonts.googleapis.com/css2?family=Barlow+Semi+Condensed:wght@500;600;700&family=Barlow:wght@400;500;600&display=swap";
function ua(e, t = {}) {
  if (!document.querySelector(`link[href="${Kt}"]`)) {
    const u = document.createElement("link");
    u.rel = "stylesheet", u.href = Kt, document.head.append(u);
  }
  const n = document.createElement("div");
  n.id = "breakawayCoachScreen", n.hidden = !0, n.setAttribute("role", "region"), n.setAttribute("aria-label", "Breakaway Coach"), document.body.append(n);
  const a = () => {
    n.hidden = !0, document.body.classList.remove("coach-planning");
  }, r = ia(n, { bridge: e, onClose: t.openOnMount ? void 0 : a, onRideStart: t.openOnMount ? void 0 : a }), s = () => {
    n.hidden = !1, document.body.classList.add("coach-planning"), r.refresh();
  };
  document.addEventListener("click", (u) => {
    u.target instanceof Element && u.target.closest("#openBreakawayCoach") && s();
  }), document.addEventListener("keydown", (u) => {
    u.key === "Escape" && !n.hidden && !n.querySelector("dialog[open]") && !t.openOnMount && a();
  }), t.openOnMount && s();
  const i = new URLSearchParams(location.search), c = i.get("strava");
  c && (i.delete("strava"), history.replaceState(history.state, "", location.pathname + (i.toString() ? `?${i}` : "") + location.hash), t.openOnMount || s(), r.stravaReturn(c));
  const p = r.runtime;
  return {
    tick: p.tick,
    finish: p.finish,
    endCoaching: p.endCoaching,
    snapshot: p.snapshot,
    get mode() {
      return p.mode;
    },
    get active() {
      return p.active;
    },
    open: s,
    close: a
  };
}
export {
  ua as mountCoach
};
