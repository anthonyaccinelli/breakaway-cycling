const Bt = (e) => String(e).padStart(2, "0"), qe = (e) => `${e.getFullYear()}-${Bt(e.getMonth() + 1)}-${Bt(e.getDate())}`, Re = (e) => {
  const [t, n, a] = e.split("-").map(Number);
  return new Date(t, n - 1, a, 12);
}, O = (e, t) => {
  const n = Re(e);
  return n.setDate(n.getDate() + t), qe(n);
}, be = (e) => (Re(e).getDay() + 6) % 7, U = (e) => O(e, -be(e)), te = (e, t) => Math.round((Re(t).getTime() - Re(e).getTime()) / 864e5), zn = () => qe(/* @__PURE__ */ new Date()), xe = (e) => typeof e == "string" && /^\d{4}-\d{2}-\d{2}$/.test(e), On = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], un = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], G = (e) => {
  const t = Re(e);
  return `${On[t.getMonth()]} ${t.getDate()}`;
}, se = (e) => un[be(e)], Yn = un, _n = {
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
}, jn = ["sweetspot", "threshold", "vo2", "anaerobic"], ye = (e) => jn.includes(e), lt = (e, t, n) => Math.max(t, Math.min(n, e)), je = (e, t = 2) => Math.round(e * 10 ** t) / 10 ** t;
function Ge(e) {
  let t = 0, n = 0;
  for (const r of e) {
    const s = r.start, o = r.end ?? r.start, i = r.end === void 0 ? 1 : 8;
    let p = 0;
    for (let d = 0; d < i; d++) {
      const f = s + (o - s) * ((d + 0.5) / i);
      p += f ** 4;
    }
    n += p / i * r.sec, t += r.sec;
  }
  const a = t ? (n / t) ** 0.25 : 0;
  return { seconds: t, if: je(a), tss: Math.round(t / 3600 * a * a * 100) };
}
function Un(e, t, n) {
  const a = lt(t, 1, 10);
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
function Vn(e, t, n, a = 0) {
  const r = _n[e];
  return r[(Math.round(t / 15) + n + a) % r.length];
}
function J(e, t, n, a = {}) {
  t = lt(Math.round(t / 5) * 5, 20, 360), n = je(lt(n, 1, 10), 1);
  const r = a.variant ?? "standard", s = [], o = t >= 45 ? 10 : 5, i = t >= 45 ? 5 : 3;
  let p = t - o - i;
  s.push({ sec: o * 60, start: 0.45, end: 0.7 });
  let d = "";
  if (a.opener) {
    const u = p - 9;
    s.push({ sec: Math.max(0, u) * 60, start: 0.65 });
    for (let v = 0; v < 3; v++)
      s.push({ sec: 60, start: 1.15 }), s.push({ sec: 120, start: 0.55 });
    d = "Easy spin with 3 × 1 min openers to wake the legs up before race day.";
  } else if (e === "recovery")
    s.push({ sec: p * 60, start: 0.5 }), d = "Very easy spinning to help you absorb recent training. Keep it conversational.";
  else if (e === "endurance") {
    const u = 0.63 + n * 7e-3;
    if (n >= 4 && p >= 60) {
      const v = Math.floor(p / 30);
      for (let x = 0; x < v; x++)
        s.push({ sec: 1560, start: u }), s.push({ sec: 240, start: 0.82 });
      const w = p - v * 30;
      w > 0 && s.push({ sec: w * 60, start: u }), d = `Steady aerobic riding at ${Math.round(u * 100)}% with short tempo surges every 30 minutes to build durability.`;
    } else
      s.push({ sec: p * 60, start: u }), d = `Steady aerobic riding at ${Math.round(u * 100)}% FTP. Smooth pedaling, fuel early.`;
  } else {
    const u = Un(e, n, r);
    u.work = e === "vo2" ? Math.round(u.work * 2) / 2 : e === "anaerobic" ? Math.round(u.work * 4) / 4 : Math.round(u.work), u.rest = e === "vo2" ? u.work : u.rest, u.work > p && (u.work = Math.floor(p));
    const v = u.work + u.rest;
    let w = Math.max(1, Math.floor((p + u.rest) / v));
    w = Math.max(1, Math.min(w, Math.floor(u.maxWork / u.work)));
    for (let z = 0; z < w; z++) {
      if (r === "overunder" && e === "threshold") {
        const I = Math.max(1, Math.round(u.work / 3));
        for (let j = 0; j < I; j++)
          s.push({ sec: 120, start: 0.95 }), s.push({ sec: 60, start: 1.05 });
      } else
        s.push({ sec: Math.round(u.work * 60), start: je(u.on) });
      z < w - 1 && s.push({ sec: Math.round(u.rest * 60), start: u.off });
    }
    const x = s.slice(1).reduce((z, I) => z + I.sec, 0) / 60, T = p - x;
    T >= 1 && s.push({ sec: Math.round(T * 60), start: 0.65 });
    const L = u.work < 1 ? `${Math.round(u.work * 60)} sec` : `${je(u.work, 1)} min`;
    d = `${w} × ${L} ${u.label} at ${Math.round(u.on * 100)}% FTP` + (T >= 5 ? `, finishing with ${Math.round(T)} min endurance.` : ".");
  }
  s.push({ sec: i * 60, start: 0.65, end: 0.45 }), p = 0;
  const f = Ge(s), m = a.opener ? "Starting Line" : Vn(e, t, Math.floor(n), r === "standard" ? 0 : 3);
  return {
    id: `${e}-${t}-${n}-${r}${a.opener ? "-op" : ""}`,
    name: m,
    zone: e,
    level: n,
    minutes: Math.round(f.seconds / 60),
    steps: s,
    if: f.if,
    tss: f.tss,
    summary: d
  };
}
function Gn(e, t) {
  const n = [], a = (r) => {
    !n.some((s) => s.id === r.id) && r.id !== e.id && n.push(r);
  };
  return a(J(e.zone, e.minutes, e.level - 1)), a(J(e.zone, e.minutes, e.level + 1)), e.minutes > 45 && a(J(e.zone, e.minutes - 30, e.level)), e.minutes + 30 <= Math.max(t, e.minutes) && a(J(e.zone, e.minutes + 30, e.level)), ye(e.zone) && a(J("endurance", e.minutes, 3)), a(J("recovery", Math.min(60, e.minutes), 1)), n;
}
const Xn = (e, t, n) => {
  let a = 0;
  for (const r of e.steps) {
    if (n < a + r.sec) {
      const s = r.end === void 0 ? r.start : r.start + (r.end - r.start) * ((n - a) / r.sec);
      return Math.round(s * t);
    }
    a += r.sec;
  }
  return 0;
}, Zn = {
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
}, Kn = {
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
}, Jn = {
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
}, Qn = {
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
function ea(e, t, n) {
  return e === "event" || e === "taper" || n <= 2 ? 0 : t ? e === "base" ? 1 : 0 : e === "base" ? 2 : 1;
}
function Wt(e, t) {
  return e === "base" ? t % 2 === 0 ? Zn : Kn : e === "build" ? Jn : Qn;
}
function dt(e, t) {
  const a = (e.movingSeconds && e.movingSeconds > 0 ? e.movingSeconds : e.duration) / 3600, r = e.source && e.source !== "CSV", s = e.weightedPower ?? (r && e.avgPower ? e.avgPower * 1.05 : null);
  if (s && s > 30) {
    const o = Math.min(1.2, s / t);
    return { tss: Math.round(a * o * o * 100), estimated: !1 };
  }
  return { tss: Math.round(a * 50), estimated: !0 };
}
function ta(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const a of e) {
    const r = qe(new Date(a.start));
    n.set(r, (n.get(r) ?? 0) + dt(a, t).tss);
  }
  return n;
}
function na(e, t, n = 365) {
  let a = 0, r = 0;
  const s = 1 - Math.exp(-1 / 42), o = 1 - Math.exp(-1 / 7);
  for (let i = n; i >= 0; i--) {
    const p = e.get(O(t, -i)) ?? 0;
    a += (p - a) * s, r += (p - r) * o;
  }
  return { ctl: Math.round(a), atl: Math.round(r) };
}
function Qe(e, t, n) {
  const a = (/* @__PURE__ */ new Date(O(n, 1) + "T00:00:00")).getTime(), r = e.filter((T) => T.start < a);
  if (!r.length) return null;
  const s = ta(r, t), { ctl: o, atl: i } = na(s, n), p = (T) => a - T * 864e5, d = r.filter((T) => T.start >= p(56)), f = r.filter((T) => T.start >= p(42)), m = Math.round(f.reduce((T, L) => T + L.duration, 0) / 3600 / 6 * 10) / 10, u = Math.round(f.reduce((T, L) => T + dt(L, t).tss, 0) / 6), v = Math.round(Math.max(0, ...d.map((T) => (T.movingSeconds ?? T.duration) / 60))), w = Math.max(0, ...r.filter((T) => T.start >= p(120)).map((T) => T.best20minWatts ?? 0)), x = d.filter((T) => !dt(T, t).estimated).length;
  return {
    asOf: n,
    rides: r.length,
    recentRides: d.length,
    weeklyHours: m,
    weeklyTss: u,
    ctl: o,
    atl: i,
    longestMin: v,
    ftpEstimate: w > 100 ? Math.round(w * 0.95) : null,
    powerShare: d.length ? Math.round(x / d.length * 100) / 100 : 0
  };
}
const aa = (e) => e ? Math.max(-1.5, Math.min(2, (e.ctl - 45) / 15)) : 0;
function sa(e, t) {
  if (!e || t > 5) return null;
  const n = Math.max(e.weeklyTss, e.ctl * 7, 150);
  return Math.round(n * 1.08 ** (t + 1));
}
function ra(e, t) {
  return !e || t > 5 ? null : Math.round(Math.max(90, e.longestMin) * 1.12 ** (t + 1) / 5) * 5;
}
function ke(e) {
  var n;
  return ((n = e.events) != null && n.length ? e.events : e.event ? [e.event] : []).map((a, r) => ({ ...a, id: a.id || `ev-${r + 1}-${a.start}`, priority: a.priority ?? "A", end: a.end && a.end >= a.start ? a.end : a.start })).sort((a, r) => a.start.localeCompare(r.start));
}
const oa = (e) => ke(e).filter((t) => t.priority === "A");
function ct(e, t) {
  const n = oa(e);
  return n.find((a) => a.end >= t) ?? n.at(-1) ?? ke(e)[0];
}
const ia = (e, t) => ke(e).find((n) => n.end >= t);
function la(e, t = !1) {
  const n = e >= 1 ? 1 : 0;
  let a = e - n;
  if (t) {
    const o = Math.min(5, Math.ceil(a * 0.4));
    let i = a - o, p = 0;
    return i > 8 && (p = i - 8, i = 8), [["base", p], ["build", i], ["specialty", o], ["taper", n]];
  }
  const r = Math.min(5, Math.max(0, Math.ceil(a * 0.25)));
  a -= r;
  const s = Math.min(8, Math.max(0, Math.ceil(a * 0.45)));
  return a -= s, [["base", a], ["build", s], ["specialty", r], ["taper", n]];
}
function da(e, t) {
  const n = [];
  let a = U(e);
  const r = t.filter((s) => s.priority === "A" && s.end >= e);
  return r.forEach((s, o) => {
    const i = U(s.start), p = Math.max(0, Math.round(te(a, i) / 7));
    for (const [f, m] of la(p, o > 0))
      for (let u = 1; u <= m; u++) {
        const v = f !== "taper" && u % 4 === 0 && !(f === "specialty" && u === m);
        n.push({ start: a, phase: f, phaseWeek: u, phaseWeeks: m, recovery: v, label: ua(f, u, m, v), eventId: s.id }), a = O(a, 7);
      }
    for (let f = i; f <= U(s.end); f = O(f, 7))
      n.some((m) => m.start === f) || n.push({ start: f, phase: "event", phaseWeek: 1, phaseWeeks: 1, recovery: !1, label: `${s.name} week`, eventId: s.id });
    a = O(U(s.end), 7);
    const d = r[o + 1];
    d && te(a, U(d.start)) >= 14 && (n.push({ start: a, phase: "base", phaseWeek: 1, phaseWeeks: 1, recovery: !0, label: `Recovery after ${s.name}`, eventId: d.id }), a = O(a, 7));
  }), n;
}
const pn = { base: "Base", build: "Build", specialty: "Specialty", taper: "Taper", event: "Race" }, ca = (e) => pn[e];
function ua(e, t, n, a) {
  return e === "taper" ? "Taper week" : `${pn[e]} ${t} of ${n}${a ? ", recovery" : ""}`;
}
const ue = (e, t) => e.weekOverrides[t] ?? e.availability;
function pa(e) {
  if (e.phase === "taper" || e.phase === "event") return 3;
  const t = e.phaseWeek - 1 - Math.floor((e.phaseWeek - 1) / 4), a = (e.phase === "base" ? 1.5 : e.phase === "build" ? 3 : 4.5) + t * (e.phase === "base" ? 0.6 : 0.8);
  return Math.min(9.5, e.recovery ? a - 1.5 : a);
}
function fa(e) {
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
const fn = (e) => e.includes("overunder") ? { variant: "overunder" } : e.includes("climb") ? { variant: "climb" } : void 0;
let ma = 0;
const St = (e, t) => `${t}-${e}-${(++ma).toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
function Pe(e, t, n, a, r, s) {
  return { id: St(e, "ride"), date: e, plannedDate: e, kind: "ride", role: t, plannedRole: t, workout: J(n, a, r, s), status: "planned", locked: !1 };
}
function ha(e, t, n) {
  var W;
  const a = ue(t, e.start), r = [0, 1, 2, 3, 4, 5, 6].map((b) => O(e.start, b));
  if (e.phase === "event") return ga(e, t, r, a, ke(t).find((b) => b.id === e.eventId) ?? ct(t, e.start));
  let s = [0, 1, 2, 3, 4, 5, 6].filter((b) => a[b] >= 30);
  if (s.length === 7) {
    const b = s.reduce((D, F) => a[F] < a[D] ? F : D, 0);
    s = s.filter((D) => D !== b);
  }
  if (!s.length) return [];
  const o = e.recovery ? 0.65 : e.phase === "taper" ? 0.6 : 1, i = Math.max(1, Math.min(9.5, pa(e) + (e.phase === "taper" ? 0 : aa(t.baseline)))), p = s.reduce((b, D) => b + a[D], 0), d = s.filter((b) => b >= 5), f = d.length ? d : s, m = s.length >= 3 && Math.max(...f.map((b) => a[b])) >= 90 ? f.reduce((b, D) => a[D] > a[b] ? D : b) : -1;
  let u = e.recovery ? 0 : e.phase === "taper" ? 1 : 2;
  !e.recovery && (e.phase === "build" || e.phase === "specialty") && s.length >= 5 && p >= 420 && (u = 3), u = Math.min(u, s.filter((b) => b !== m).length);
  const v = [], w = s.filter((b) => b !== m && a[b] >= 45).sort((b, D) => x(D) - x(b));
  function x(b) {
    return a[b] - (m >= 0 && b === m + 1 ? 60 : 0) - (b === 0 ? 10 : 0);
  }
  for (const b of w) {
    if (v.length >= u) break;
    v.some((D) => Math.abs(D - b) === 1) || v.push(b);
  }
  v.sort((b, D) => b - D);
  const T = fa(e), L = [], z = /* @__PURE__ */ new Map();
  if (v.forEach((b, D) => {
    var ae;
    const F = T[D % T.length], _ = e.phase === "taper" ? 0 : ((ae = t.progress) == null ? void 0 : ae[F.zone]) ?? 0, V = Pe(r[b], "key", F.zone, Math.min(a[b], F.cap) * o, Math.max(1, Math.min(10, i + _)), F.opts);
    z.set(b, V);
  }), m >= 0) {
    const b = "endurance", D = e.phase === "base" ? 3 : e.phase === "build" ? 5 : 6;
    z.set(m, Pe(r[m], "long", b, Math.min(a[m], 300) * o, e.recovery ? 2 : Math.max(1, Math.min(10, D + (((W = t.progress) == null ? void 0 : W.endurance) ?? 0)))));
  }
  for (const b of s) {
    if (z.has(b)) continue;
    const D = v.includes(b - 1), F = (e.recovery || D) && D ? "recovery" : "endurance";
    z.set(b, Pe(r[b], F === "recovery" ? "recovery" : "easy", F, Math.min(a[b], 75) * o, 2));
  }
  const I = ea(e.phase, e.recovery, n), j = [], $ = Wt(e.phase, e.phaseWeek % 2), E = (b) => {
    const D = z.get(b), F = a[b] - $.minutes;
    return v.includes(b) || b === m ? F >= 60 : F >= 0 || D !== void 0 && F >= -15;
  }, N = [...v, ...s.filter((b) => !v.includes(b) && b !== m), m];
  for (const b of N) {
    if (j.length >= I) break;
    b < 0 || !E(b) || v.includes(b + 1) || j.some((D) => Math.abs(D - b) <= 1) || j.push(b);
  }
  return j.forEach((b, D) => {
    const F = Wt(e.phase, D + e.phaseWeek % 2);
    L.push({ id: St(r[b], "str"), date: r[b], plannedDate: r[b], kind: "strength", role: "easy", strength: F, status: "planned", locked: !1 });
    const _ = z.get(b);
    if (_ != null && _.workout) {
      const V = a[b] - F.minutes;
      V < 30 ? z.delete(b) : V < _.workout.minutes && (_.workout = J(_.workout.zone, V, _.workout.level, fn(_.workout.id)));
    }
  }), [...z.values(), ...L].sort((b, D) => b.date.localeCompare(D.date));
}
function ga(e, t, n, a, r) {
  const s = [], { start: o, end: i } = r, p = (m) => a[m] >= 30, d = (m) => te(m, o), f = [1, 2].map((m) => n.findIndex((u) => d(u) === m)).find((m) => m >= 0 && p(m)) ?? -1;
  return n.forEach((m, u) => {
    if (m >= o && m <= i) {
      s.push(mn(r, m));
      return;
    }
    if (m > i || !p(u)) return;
    const v = Math.min(a[u], 60);
    u === f ? s.push(Pe(m, "opener", "endurance", 40, 2, { opener: !0 })) : d(m) === 3 && f !== u + 1 ? s.push(Pe(m, "key", "vo2", Math.min(v, 50), 2)) : d(m) >= 4 && s.push(Pe(m, "easy", "endurance", Math.min(v, 45), 2));
  }), s;
}
function mn(e, t) {
  const a = te(e.start, e.end) + 1 > 1 ? `${e.name}, day ${te(e.start, t) + 1}` : e.name;
  return { id: St(t, "evt"), date: t, plannedDate: t, kind: "event", role: "key", eventLabel: a, eventId: e.id, priority: e.priority, status: "planned", locked: !0 };
}
function va(e, t, n) {
  let a = e;
  const r = (p) => p.kind === "ride" && !!p.workout && ["sweetspot", "threshold", "vo2", "anaerobic"].includes(p.workout.zone), s = (p) => a.filter((d) => d.date === p && d.kind === "ride"), o = (p, d, f, m) => {
    for (const u of s(p))
      m && !r(u) || (u.workout = J(d, Math.min(f, u.workout.minutes), d === "recovery" ? 1 : 2), u.role = d === "recovery" ? "recovery" : "easy");
  }, i = (p) => {
    a = a.filter((d) => !(d.date === p && d.kind === "strength"));
  };
  for (const p of ke(t).filter((d) => d.priority !== "A" && d.end >= n)) {
    for (let m = p.start; m <= p.end; m = O(m, 1))
      m < n || a.some((u) => u.date === m && u.kind === "event") || (a = a.filter((u) => !(u.date === m && (u.kind === "ride" || u.kind === "strength"))), a.push(mn(p, m)));
    const d = O(p.start, -1), f = O(p.end, 1);
    if (i(d), i(f), p.priority === "B") {
      for (const m of s(d))
        m.workout = J("endurance", 40, 2, { opener: !0 }), m.role = "opener";
      o(O(p.start, -2), "endurance", 60, !0);
    } else
      o(d, "endurance", 60, !0);
    o(f, "recovery", 45, !1);
  }
  return a.sort((p, d) => p.date.localeCompare(d.date));
}
function ba(e, t, n) {
  if (n < 0) return;
  const a = e.filter((p) => p.kind === "ride" && p.workout && p.role !== "opener"), r = ra(t.baseline, n), s = (p, d) => {
    const f = p.workout;
    d < f.minutes && (p.workout = J(f.zone, d, f.level, fn(f.id)));
  };
  if (r)
    for (const p of a) p.role === "long" && s(p, r);
  const o = sa(t.baseline, n);
  if (!o) return;
  const i = () => a.reduce((p, d) => p + d.workout.tss, 0);
  for (const p of [["easy", "recovery", "long"], ["key"]]) {
    const d = i() - o;
    if (d <= 0) return;
    const f = a.filter((v) => p.includes(v.role)), m = f.reduce((v, w) => v + w.workout.tss, 0);
    if (!m) continue;
    const u = Math.max(0.45, 1 - d / m);
    for (const v of f) s(v, Math.max(v.role === "key" ? 45 : 30, Math.round(v.workout.minutes * u / 5) * 5));
  }
}
function hn(e, t) {
  const n = ke(e), a = da(e.planStart, n), r = U(t);
  let s = [];
  for (const o of a) {
    if (o.start < r) continue;
    const i = n.find((f) => f.id === o.eventId), p = i ? Math.round(te(o.start, U(i.start)) / 7) : 99, d = ha(o, e, p).filter((f) => f.date >= t || f.kind === "event");
    e.baseline && o.phase !== "event" && ba(d, e, Math.round(te(U(e.baseline.asOf), o.start) / 7)), s.push(...d);
  }
  return s = va(s, e, t), { weeks: a, items: s };
}
function ya(e, t) {
  const { weeks: n, items: a } = hn(e, e.planStart > t ? e.planStart : t);
  return { version: 5, settings: e, weeks: n, items: a, checkIns: [], changes: [] };
}
function He(e, t) {
  const n = e.items.filter((o) => o.date < t || o.kind !== "event" && (o.locked || o.status === "done" || o.kind === "outside")), { weeks: a, items: r } = hn(e.settings, t), s = r.filter((o) => o.kind === "event" ? !n.some((i) => i.kind === "event" && i.date === o.date) : !n.some((i) => i.date === o.date && i.locked && (i.kind === o.kind || i.kind === "outside" && o.kind === "ride")));
  return { ...e, weeks: a, items: [...n, ...s].sort((o, i) => o.date.localeCompare(i.date)) };
}
const wa = { id: "ev-otgg-2027", name: "Oregon Trail Gravel Grinder", start: "2027-07-07", end: "2027-07-11", miles: 300, climbPerDayFt: 4e3, priority: "A" }, Ht = { name: "Stage race", start: "2027-06-11" }, qt = (e) => ({
  ftp: 280,
  // Mon off, Tue 75, Wed 60, Thu 75, Fri off, Sat 150, Sun 120 → 8 h max
  availability: [0, 75, 60, 75, 0, 150, 120],
  weekOverrides: {},
  // A neutral starting goal; first-time setup asks for the real one.
  events: [{ id: "ev-goal", name: "My goal event", start: O(e, 112), end: O(e, 112), miles: 0, climbPerDayFt: 0, priority: "A" }],
  planStart: e
}), fe = { classic: "Classic", cyclequest: "Pedalborne", pedalkin: "Spindlkin" };
function ut(e) {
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
const Ye = (e, t) => e.mode ?? ut(e).mode, Z = (e) => {
  if (e.kind === "strength") return e.strength.name;
  if (e.kind === "event") return e.eventLabel ?? "Event";
  if (e.kind === "outside") return `${e.actual.name} (${e.actual.minutes} min)`;
  const t = e.workout;
  return `${t.name} (${re[t.zone]}, ${t.minutes} min)`;
};
function Le(e) {
  if (e.status === "skipped" || e.status === "missed") return !1;
  if (e.kind === "event") return !0;
  if (e.kind === "outside") {
    const t = e.actual;
    return Math.sqrt(t.tss / (t.minutes / 60) / 100) >= 0.85 || t.tss >= 150;
  }
  return e.kind === "ride" && !!e.workout && ye(e.workout.zone);
}
const De = (e, t) => e.items.filter((n) => n.date === t && (n.kind === "ride" || n.kind === "outside" || n.kind === "event") && n.status !== "skipped"), ge = (e, t) => De(e, t).some(Le), zt = (e, t) => !e.locked && e.status === "planned" && e.date >= t && e.kind === "ride";
function ve(e, t, n, a) {
  const r = { itemId: t.id, date: t.date, before: n, after: Z(t), reason: a, at: Date.now() };
  return e.changes.unshift(r), e.changes.splice(60), r;
}
function Ot(e, t, n) {
  const a = Z(t);
  return t.workout = J("endurance", t.workout.minutes, 3), t.role = "easy", ve(e, t, a, n);
}
function Yt(e, t, n, a) {
  const r = e.items.find((f) => f.id === t);
  if (!r || r.date === n || r.status !== "planned" || r.kind === "event" || r.kind === "outside") return [];
  if (n < a) return [];
  const s = r.date, o = [], i = `${Z(r)} on ${G(s)}`, p = e.items.find((f) => f.date === n && f.kind === r.kind && f.status === "planned" && f.id !== t);
  if (p) {
    const f = `${Z(p)} on ${G(n)}`;
    p.date = s, o.push(ve(e, p, f, `Swapped to ${G(s)} to make room for your move.`));
  }
  r.date = n, r.locked = !0, o.push(ve(e, r, i, `You moved this to ${G(n)}.`)), ue(e.settings, U(n))[be(n)] === 0 && o.push(ve(e, r, Z(r), `Heads-up: ${G(n)} is one of your rest days. Coach kept it there because you chose it.`));
  const d = /* @__PURE__ */ new Set([U(s), U(n)]);
  return o.push(...Se(e, [...d], a)), o;
}
function pt(e, t, n, a, r = "You swapped this workout.") {
  const s = e.items.find((i) => i.id === t);
  if (!s || s.kind !== "ride" || s.status !== "planned") return [];
  const o = Z(s);
  return s.workout = n, s.role = ye(n.zone) ? "key" : "easy", s.locked = !0, [ve(e, s, o, r), ...Se(e, [U(s.date)], a)];
}
function ka(e, t, n, a) {
  const r = e.items.find((s) => s.id === t);
  return r ? (r.status = n, n === "skipped" ? Se(e, [U(r.date)], a) : []) : [];
}
function Se(e, t, n) {
  const a = [];
  for (const r of t.sort()) {
    const s = [0, 1, 2, 3, 4, 5, 6].map((f) => O(r, f)), o = e.items.filter((f) => f.date >= r && f.date <= s[6]), i = e.items.filter((f) => f.plannedDate >= r && f.plannedDate <= s[6] && f.kind === "ride" && f.plannedRole === "key").length, p = o.filter((f) => f.kind !== "strength" && Le(f)), d = Math.max(i, p.filter((f) => f.locked || f.kind === "event" || f.kind === "outside" || f.status === "done").length);
    if (p.length > d) {
      const f = p.filter((m) => zt(m, n)).sort((m, u) => u.date.localeCompare(m.date)).slice(0, p.length - d);
      for (const m of f) a.push(Ot(e, m, `This week already had ${d} hard session${d === 1 ? "" : "s"}, so this one became endurance.`));
    }
    for (let f = -1; f < 7; f++) {
      const m = O(r, f), u = O(m, 1);
      if (u < n || !ge(e, m) || !ge(e, u)) continue;
      const v = [...De(e, u), ...De(e, m)].find((x) => Le(x) && zt(x, n));
      if (!v) continue;
      const w = $a(e, v, s, n);
      a.push(w ?? Ot(e, v, "Changed to endurance so you don’t have two hard days in a row."));
    }
    for (const f of o.filter((m) => m.kind === "strength" && m.status === "planned" && m.date >= n))
      if (ge(e, O(f.date, 1))) {
        const m = "Heads-up: lifting the day before a hard ride can blunt it. Consider moving one of them.";
        e.changes.some((u) => u.itemId === f.id && u.reason === m && u.date === f.date) || a.push(ve(e, f, Z(f), m));
      }
  }
  return a;
}
function $a(e, t, n, a) {
  const r = ue(e.settings, n[0]), s = t.workout.minutes, o = t.date;
  for (const i of n) {
    if (i < a || i === o || r[be(i)] < Math.min(s, 60)) continue;
    const p = De(e, i);
    if (p.some((u) => Le(u) || u.locked || u.status !== "planned" || u.kind !== "ride" || u.role === "long")) continue;
    const d = ue(e.settings, U(o))[be(o)];
    if (p.some((u) => {
      var v;
      return (((v = u.workout) == null ? void 0 : v.minutes) ?? 0) > d + 5;
    })) continue;
    t.date = i;
    const f = !ge(e, O(i, -1)) && !ge(e, O(i, 1));
    if (t.date = o, !f) continue;
    const m = `${Z(t)} on ${G(o)}`;
    for (const u of p)
      u.date = o;
    return t.date = i, ve(e, t, m, `Moved to ${G(i)} so there’s an easy day between hard sessions${p.length ? " (swapped with the easy ride)" : ""}.`);
  }
  return null;
}
function Sa(e, t, n) {
  var o, i;
  const a = e.items.find((p) => p.id === t);
  if (!a || a.status !== "missed" || a.kind === "event" || a.kind === "outside") return [];
  const r = a.kind === "ride" && Le({ ...a, status: "planned" }), s = ((o = a.workout) == null ? void 0 : o.minutes) ?? ((i = a.strength) == null ? void 0 : i.minutes) ?? 45;
  for (let p = 0; p < 7; p++) {
    const d = O(n, p);
    if (ue(e.settings, U(d))[be(d)] < Math.min(s, 45)) continue;
    if (a.kind === "strength") {
      if (e.items.some((u) => u.date === d && u.kind === "strength" && u.status === "planned") || ge(e, O(d, 1))) continue;
    } else if (ge(e, d) || De(e, d).some((u) => u.locked || u.status !== "planned") || r && (ge(e, O(d, -1)) || ge(e, O(d, 1)))) continue;
    const f = `${Z(a)} on ${G(a.date)} (missed)`, m = [];
    if (a.kind === "ride") for (const u of De(e, d)) {
      const v = Z(u);
      u.status = "skipped", m.push(ve(e, u, v, `Replaced by your rescheduled ${a.workout.name}.`));
    }
    return a.date = d, a.status = "planned", a.locked = !0, m.push(ve(e, a, f, `Rescheduled to ${G(d)}.`)), [...m, ...Se(e, [U(d)], n)];
  }
  return [];
}
function Ma(e, t) {
  const n = e.filter((a) => a.date < t && a.restingHr).slice(-14).map((a) => a.restingHr);
  return n.length >= 3 ? n.reduce((a, r) => a + r, 0) / n.length : void 0;
}
function _t(e, t = []) {
  let n = 0;
  const a = [], r = (i, p) => {
    n += i, a.push(p);
  };
  e.bodyBattery < 25 ? r(3, `Body Battery is very low (${e.bodyBattery})`) : e.bodyBattery < 45 && r(1, `Body Battery is low (${e.bodyBattery})`), e.sleepScore < 50 ? r(2, `Sleep score is poor (${e.sleepScore})`) : e.sleepScore < 65 && r(1, `Sleep score is fair (${e.sleepScore})`), e.hrvStatus === "poor" ? r(3, "HRV status is Poor") : e.hrvStatus === "low" ? r(2, "HRV status is Low") : e.hrvStatus === "unbalanced" && r(1, "HRV status is Unbalanced");
  const s = Ma(t, e.date);
  s && e.restingHr && e.restingHr - s >= 7 ? r(2, `Resting HR is ${Math.round(e.restingHr - s)} bpm above your usual`) : s && e.restingHr && e.restingHr - s >= 4 && r(1, `Resting HR is a little high (+${Math.round(e.restingHr - s)})`), e.feel <= 1 ? r(3, "You feel awful") : e.feel === 2 && r(1, "You feel below par");
  const o = n >= 4 ? "red" : n >= 2 ? "yellow" : "green";
  return a.length || a.push("Everything looks normal"), { level: o, reasons: a, score: n };
}
function jt(e, t) {
  if (!(e != null && e.workout) || e.status !== "planned" || t.level === "green" || e.locked) return null;
  const n = e.workout;
  return t.level === "red" ? n.zone === "recovery" ? null : { workout: J("recovery", Math.min(45, n.minutes), 1), why: "Several recovery signals are off. Swap to an easy spin today; Coach will keep the week balanced." } : ye(n.zone) ? { workout: J(n.zone, n.minutes, Math.max(1, n.level - 1.5)), why: "Some signals are a bit low. Same workout type, easier version." } : n.minutes > 60 ? { workout: J(n.zone, Math.max(45, n.minutes - 30), n.level), why: "Some signals are a bit low. Shorter ride today." } : null;
}
const Ta = { 1: 0.5, 2: 0.6, 3: 0.68, 4: 0.75, 5: 0.82, 6: 0.88, 7: 0.93, 8: 0.98, 9: 1.03, 10: 1.08 };
function gn(e, t, n, a, r) {
  const s = r ? Math.min(1.2, r / t) : n ? Math.min(1.2, n * 1.06 / t) : Ta[Math.round(a ?? 4)] ?? 0.75;
  return Math.round(e / 60 * s * s * 100);
}
function Mt(e, t, n) {
  const a = gn(t.minutes, e.settings.ftp, t.avgPower, t.rpe, t.normalizedPower), r = {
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
  const s = [], o = e.items.find((d) => d.date === t.date && d.kind === "ride" && (d.status === "planned" || d.status === "missed")) ?? e.items.find((d) => d.date === t.date && d.kind === "ride" && d.status === "skipped" && e.changes.some((f) => f.itemId === d.id && /Your riding counts instead/.test(f.reason)));
  if (o != null && o.workout) {
    const d = Z(o), f = e.items.filter((v) => v.date === t.date && v.kind === "outside").reduce((v, w) => {
      var x;
      return v + (((x = w.actual) == null ? void 0 : x.tss) ?? 0);
    }, 0), m = f >= o.workout.tss * 0.7, u = !m && t.date >= n;
    u || (o.status = m ? "done" : "skipped"), m && (o.completedByRides = !0), s.push({
      itemId: o.id,
      date: t.date,
      before: d,
      after: m ? "Completed by your ride" : u ? d : "Replaced by your ride",
      reason: m ? `Your riding (${f} TSS) covered the planned ${o.workout.tss} TSS.` : u ? `Your ${Math.round(t.minutes)}-minute ride counts toward this week. Today’s workout is still on if you have time.` : `Your riding counts instead (${f} TSS vs ${o.workout.tss} planned).`,
      at: Date.now()
    });
  }
  const i = O(t.date, 1);
  if ((Le(r) || (o != null && o.workout ? a >= o.workout.tss * 1.4 && a >= 100 : a >= 120)) && i >= n) {
    const d = e.items.find((f) => f.date === i && f.kind === "ride" && f.status === "planned" && !f.locked && f.workout && ye(f.workout.zone));
    if (d) {
      const f = Z(d);
      d.workout = J("endurance", Math.min(d.workout.minutes, 75), 2), d.role = "easy", s.push({ itemId: d.id, date: i, before: f, after: Z(d), reason: `Your ride on the ${t.date.slice(8)} was a big day (${a} TSS), so tomorrow is easier.`, at: Date.now() });
    }
  }
  return e.changes.unshift(...s), s.push(...vn(e, t.date, n)), s.push(...Se(e, [U(t.date), U(i)], n)), s;
}
function vn(e, t, n) {
  const a = U(t), r = O(a, 6);
  if (r < n) return [];
  const s = e.items.filter((m) => m.date >= a && m.date <= r), o = e.items.filter((m) => m.plannedDate >= a && m.plannedDate <= r && m.kind === "ride" && m.workout && m.plannedRole).reduce((m, u) => m + u.workout.tss, 0);
  if (o < 60) return [];
  const i = s.filter((m) => m.status === "done").reduce((m, u) => {
    var v, w;
    return m + (((v = u.actual) == null ? void 0 : v.tss) ?? ((w = u.workout) == null ? void 0 : w.tss) ?? 0);
  }, 0), p = () => s.filter((m) => m.kind === "ride" && m.status === "planned" && m.date >= n).reduce((m, u) => {
    var v;
    return m + (((v = u.workout) == null ? void 0 : v.tss) ?? 0);
  }, 0), d = [], f = s.filter((m) => m.kind === "ride" && m.status === "planned" && !m.locked && m.date > n && m.workout && ye(m.workout.zone)).sort((m, u) => m.date.localeCompare(u.date));
  for (const m of f) {
    if (i + p() - o * 1.2 <= 0) break;
    const v = Z(m);
    m.workout = J("endurance", Math.min(m.workout.minutes, 60), 2), m.role = "easy";
    const w = {
      itemId: m.id,
      date: m.date,
      before: v,
      after: Z(m),
      reason: `You’ve ridden more than planned this week (${Math.round(i)} TSS done), so Coach eased this to keep the week manageable.`,
      at: Date.now()
    };
    e.changes.unshift(w), d.push(w);
  }
  return d;
}
const Ea = ["classic", "survival", "cyclequest", "pedalkin", "wattbound"], Ca = { classic: "Classic ride", survival: "Survival ride", cyclequest: "Pedalborne ride", pedalkin: "Spindlkin ride", wattbound: "Wattbound raid" };
function xa(e, t, n) {
  const a = [], r = O(n, -21), s = [...t].filter(Boolean).sort((o, i) => o.start - i.start || i.elapsed - o.elapsed);
  for (const o of s) {
    if (!o || !Number.isFinite(o.start) || !(o.elapsed >= 600)) continue;
    const i = qe(new Date(o.start));
    if (i < r || i > n) continue;
    const p = Ea.includes(o.mode) ? o.mode : "classic", d = o.elapsed / 60, f = e.items.find((m) => {
      var u;
      return ((u = m.actual) == null ? void 0 : u.startedAt) && Math.abs(m.actual.startedAt - o.start) < 15 * 6e4;
    });
    if (f) {
      f.kind === "outside" && f.actual && d > f.actual.minutes + 1 && a.push(...Pa(e, f, d, o, n));
      continue;
    }
    a.push(...Mt(e, {
      date: i,
      minutes: d,
      avgPower: o.avgPower ?? void 0,
      normalizedPower: o.np ?? void 0,
      rpe: o.avgPower || o.np ? void 0 : 4,
      name: o.name || Ca[p] || "Ride Breakaway ride",
      source: p,
      startedAt: o.start
    }, n));
  }
  return a;
}
function Pa(e, t, n, a, r) {
  const s = t.actual, o = gn(n, e.settings.ftp, a.avgPower ?? void 0, a.avgPower || a.np ? void 0 : 4, a.np ?? void 0);
  s.minutes = Math.round(n), s.tss = o, a.avgPower && (s.avgPower = Math.round(a.avgPower));
  const i = [], p = e.items.filter((f) => f.date === t.date && f.kind === "outside").reduce((f, m) => {
    var u;
    return f + (((u = m.actual) == null ? void 0 : u.tss) ?? 0);
  }, 0), d = e.items.find((f) => f.date === t.date && f.kind === "ride" && ["skipped", "planned", "missed"].includes(f.status) && f.workout && p >= f.workout.tss * 0.7);
  if (d) {
    d.status = "done", d.completedByRides = !0;
    const f = { itemId: d.id, date: t.date, before: Z(d), after: "Completed by your ride", reason: `Your riding (${p} TSS) covered the planned ${d.workout.tss} TSS.`, at: Date.now() };
    e.changes.unshift(f), i.push(f);
  }
  return i.push(...vn(e, t.date, r)), i;
}
const Aa = "breakaway.ride-log.v1";
function Ra(e) {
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
function La(e, t, n) {
  const a = [], r = O(n, -21);
  for (const s of t) {
    if (!s || s.moving < 600 || !Number.isFinite(s.start)) continue;
    const o = qe(new Date(s.start));
    o < r || o > n || e.items.some((i) => {
      var p;
      return ((p = i.actual) == null ? void 0 : p.startedAt) && Math.abs(i.actual.startedAt - s.start) < 15 * 6e4;
    }) || a.push(...Mt(e, {
      date: o,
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
function Da(e, t) {
  const n = [];
  for (const a of e.items)
    a.status === "planned" && a.date < t && (a.kind === "ride" || a.kind === "strength") && (a.status = "missed", n.push(a));
  return n;
}
const bn = { recovery: 1.5, endurance: 2, tempo: 2.5, sweetspot: 3, threshold: 3.5, vo2: 4, anaerobic: 4 }, Ia = {
  recovery: [],
  endurance: ["tempo"],
  tempo: ["sweetspot", "endurance"],
  sweetspot: ["tempo", "threshold"],
  threshold: ["sweetspot", "vo2"],
  vo2: ["threshold", "anaerobic"],
  anaerobic: ["vo2"]
}, Ue = 3, Na = 28, Fa = 2, he = (e) => {
  var t;
  return !!((t = e.workout) != null && t.id.startsWith("ramp"));
}, Xe = (e, t, n) => Math.max(t, Math.min(n, e));
function ft(e, t, n, a) {
  const r = { itemId: t.id, date: t.date, before: n, after: Z(t), reason: a, at: Date.now() };
  return e.changes.unshift(r), e.changes.splice(60), r;
}
function Ut(e, t, n, a, r = 0.4) {
  var p;
  const s = (p = e.settings).progress ?? (p.progress = {}), o = {}, i = (d, f) => {
    const m = s[d] ?? 0, u = Xe(Math.round((m + f) * 100) / 100, -Ue, Ue);
    u !== m && (s[d] = u, o[d] = u - m);
  };
  if (n) {
    i(t, n);
    for (const d of Ia[t]) i(d, n * r);
  }
  return yn(e, o, a), o;
}
function yn(e, t, n) {
  for (const a of e.items) {
    if (a.kind !== "ride" || !a.workout || a.locked || a.status !== "planned" || a.date <= n || he(a) || a.role === "opener") continue;
    const r = t[a.workout.zone];
    if (!r) continue;
    const s = a.workout, o = s.id.includes("overunder") ? "overunder" : s.id.includes("climb") ? "climb" : "standard";
    a.workout = J(s.zone, s.minutes, Xe(s.level + r, 1, 10), { variant: o });
  }
}
function mt(e, t, n, a, r, s = "endurance") {
  const o = [];
  for (const i of e.items) {
    if (i.kind !== "ride" || !i.workout || i.locked || i.status !== "planned" || he(i) || i.date <= t || i.date < a || te(t, i.date) > n || !ye(i.workout.zone)) continue;
    const p = Z(i);
    i.workout = J(s, Math.min(i.workout.minutes, s === "recovery" ? 45 : 60), s === "recovery" ? 1 : 2), i.role = s === "recovery" ? "recovery" : "easy", o.push(ft(e, i, p, r));
  }
  return o;
}
function Ba(e, t) {
  return e.items.filter((n) => {
    var a;
    return ((a = n.feedback) == null ? void 0 : a.rating) === "failed" && n.feedback.reason !== "other" && n.date <= t && te(n.date, t) < Na;
  });
}
function Wa(e, t, n, a) {
  const r = e.items.find((T) => T.id === t), s = { changes: [], levels: {}, reassessed: !1, message: "" };
  if (!r || !r.workout) return s;
  r.feedback = { ...n, at: Date.now() };
  const o = r.workout.zone, i = re[o];
  if (he(r)) return { ...s, message: "Thanks. Your ramp test is saved." };
  if (n.rating !== "failed") {
    const T = bn[o];
    if (!ye(o) && o !== "tempo" && n.rating >= 4) {
      const j = mt(e, r.date, 2, a, `Your ${i.toLowerCase()} ride felt ${n.rating === 5 ? "all out" : "very hard"}, a sign of fatigue. Coach eased your next hard day.`);
      return { changes: j, levels: {}, reassessed: !1, message: j.length ? "That should have felt easy, so Coach eased your next hard day." : "Noted. If easy rides keep feeling hard, take an extra rest day." };
    }
    const L = Xe((T - n.rating) * 0.35, -0.7, 0.7), z = Ut(e, o, Math.round(L * 100) / 100, a), I = L > 0.05 ? `Your ${i} workouts will get a little harder.` : L < -0.05 ? `Your ${i} workouts will ease back a little.` : `Right on target. Your ${i} workouts stay on track.`;
    return { changes: [], levels: z, reassessed: !1, message: I };
  }
  const p = n.reason ?? "too-hard", f = Ut(e, o, p === "too-hard" ? -1 : p === "other" ? 0 : -0.3, a, 0.5), m = mt(e, r.date, 2, a, `After a missed ${i.toLowerCase()} workout, Coach gave you an easier day to recover.`, p === "too-hard" ? "endurance" : "recovery");
  let u = !1;
  const v = Ba(e, a), w = e.settings.reassess && te(e.settings.reassess.since, a) < 14;
  v.length >= Fa && !w && (m.push(...Ha(e, a)), u = !0);
  const x = u ? `That's ${v.length} workouts you couldn't finish in the last four weeks, so Coach is reassessing: easier days first, lower levels, then a ramp test to check your FTP.` : p === "too-hard" ? `Coach lowered your ${i} level so the next one is achievable.` : p === "other" ? "Noted. Nothing changes for one-off problems." : "Rest up. Coach eased the next couple of days.";
  return { changes: m, levels: f, reassessed: u, message: x };
}
function Ha(e, t) {
  var o, i;
  const n = mt(e, O(t, -1), 3, t, "Coach is reassessing after repeated missed workouts: three easier days first.", "recovery"), a = (o = e.settings).progress ?? (o.progress = {}), r = {};
  for (const p of Object.keys(bn)) {
    const d = a[p] ?? 0;
    a[p] = Xe(d - 0.7, -Ue, Ue), r[p] = a[p] - d;
  }
  yn(e, r, t);
  const s = wn(e, O(t, 3), t, "Coach scheduled a ramp test to re-check your FTP after repeated missed workouts.");
  return e.settings.reassess = { since: t, rampId: (i = s.item) == null ? void 0 : i.id }, n.push(...s.changes), n;
}
function qa() {
  const e = [{ sec: 300, start: 0.4, end: 0.5 }];
  for (let n = 0.5; n <= 1.62; n += 0.06) e.push({ sec: 60, start: Math.round(n * 100) / 100 });
  e.push({ sec: 300, start: 0.45, end: 0.35 });
  const t = Ge(e);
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
function wn(e, t, n, a = "You scheduled a ramp test.") {
  const r = [];
  for (let s = 0; s < 10; s++) {
    const o = O(t < n ? n : t, s);
    if (ue(e.settings, U(o))[be(o)] < 30) continue;
    const i = e.items.filter((d) => d.date === o && d.status === "planned");
    if (i.some((d) => d.kind === "event" || d.locked) || e.items.some((d) => d.kind === "event" && Math.abs(te(d.date, o)) <= 1)) continue;
    for (const d of i.filter((f) => f.kind === "ride")) {
      const f = Z(d);
      d.status = "skipped", r.push(ft(e, d, f, `Replaced by a ramp test on ${G(o)}.`));
    }
    const p = {
      id: `ramp-${o}-${Math.random().toString(36).slice(2, 6)}`,
      date: o,
      plannedDate: o,
      kind: "ride",
      role: "key",
      workout: qa(),
      status: "planned",
      locked: !0
    };
    return e.items.push(p), e.items.sort((d, f) => d.date.localeCompare(f.date)), r.push(ft(e, p, "Ramp test", a)), r.push(...Se(e, [U(o)], n)), { item: p, changes: r };
  }
  return { changes: r };
}
const Vt = (e) => Math.round(e * 0.75);
function za(e, t) {
  return e.items.filter((n) => n.kind === "ride" && n.workout && n.status === "done" && !n.feedback && n.date <= t && te(n.date, t) <= 3);
}
const Tt = (e) => "repeat" in e;
function Oa(e) {
  const t = e.trim().toLowerCase().replace(/\s+/g, " ");
  if (!t) return null;
  let n = null;
  if (/^\d+(:\d{1,2}){1,2}$/.test(t)) {
    const a = t.split(":").map(Number);
    if (a.slice(1).some((r) => r > 59)) return null;
    n = a.length === 3 ? a[0] * 3600 + a[1] * 60 + a[2] : a[0] * 60 + a[1];
  } else if (/^\d+(\.\d+)?$/.test(t)) n = Math.round(Number(t) * 60);
  else if (/^\d+ ?h ?\d{1,2}$/.test(t)) {
    const [a, r] = t.split("h").map((s) => Number(s.trim()));
    n = r < 60 ? a * 3600 + r * 60 : null;
  } else {
    const a = t.match(/^(?:(\d+(?:\.\d+)?) ?h(?:rs?|ours?)?)? ?(?:(\d+(?:\.\d+)?) ?m(?:in(?:s|utes?)?)?)? ?(?:(\d+) ?s(?:ec(?:s|onds?)?)?)?$/);
    a && (a[1] || a[2] || a[3]) && (n = Math.round(Number(a[1] ?? 0) * 3600 + Number(a[2] ?? 0) * 60 + Number(a[3] ?? 0)));
  }
  return n && n >= 5 && n <= 8 * 3600 ? n : null;
}
function Ya(e) {
  const t = e.trim().toLowerCase().replace(/watts?|w\b/g, "").replace(/ftp/g, "").trim(), n = t.match(/^(\d+(?:\.\d+)?) ?%?(?: ?(?:-|–|—|to) ?(\d+(?:\.\d+)?) ?%?)?$/);
  if (!n) return null;
  const a = t.includes("%") ? "pct" : "w", r = Number(n[1]), s = n[2] !== void 0 ? Number(n[2]) : void 0, [o, i] = s === void 0 ? [r, void 0] : [Math.min(r, s), Math.max(r, s)], p = a === "pct" ? 300 : 2e3;
  return !(o > 0) || o > p || i !== void 0 && i > p ? null : i === void 0 || i === o ? { lo: o, unit: a } : { lo: o, hi: i, unit: a };
}
const ht = (e) => {
  const t = Math.floor(e / 3600), n = Math.floor(e % 3600 / 60), a = e % 60;
  return t ? `${t}:${String(n).padStart(2, "0")}:${String(a).padStart(2, "0")}` : `${n}:${String(a).padStart(2, "0")}`;
}, gt = (e) => {
  const t = e.unit === "pct" ? "%" : " W";
  return e.hi !== void 0 ? `${e.lo}–${e.hi}${t}` : `${e.lo}${t}`;
};
function Et(e) {
  const t = [];
  for (const n of e)
    if (Tt(n)) for (let a = 0; a < Math.max(1, Math.min(50, Math.round(n.repeat))); a++) t.push(...n.steps);
    else t.push(n);
  return t;
}
function _a(e, t, n) {
  const a = e.filter((s) => s.sec >= 60).reduce((s, o) => Math.max(s, o.start, o.end ?? 0), 0) || t, r = a < 0.56 ? "recovery" : a < 0.76 ? "endurance" : a < 0.88 ? "tempo" : a < 0.95 ? "sweetspot" : a < 1.06 ? "threshold" : a < 1.2 ? "vo2" : "anaerobic";
  return r === "recovery" && n >= 75 ? "endurance" : r;
}
function Ve(e, t) {
  const n = (d, f) => Math.round((f === "pct" ? d / 100 : d / t) * 1e3) / 1e3, a = Et(e.blocks).map((d) => {
    const f = n(d.lo, d.unit);
    if (d.hi === void 0) return { sec: d.sec, start: f };
    const m = n(d.hi, d.unit);
    return d.ramp ? { sec: d.sec, start: f, end: m } : { sec: d.sec, start: Math.round((f + m) / 2 * 1e3) / 1e3, range: [f, m] };
  }), r = Ge(a), s = Math.round(r.seconds / 60), o = _a(a, r.if, s), i = e.blocks.filter(Tt), p = i.length ? i.map((d) => `${d.repeat} × (${d.steps.map((f) => `${ht(f.sec)} at ${gt(f)}`).join(", ")})`).join(", then ") : e.blocks.length === 1 ? `${ht(e.blocks[0].sec)} at ${gt(e.blocks[0])}` : `${e.blocks.length} blocks`;
  return {
    id: `custom-${e.id}`,
    name: e.name,
    zone: o,
    level: 1,
    minutes: s,
    steps: a,
    if: r.if,
    tss: r.tss,
    summary: `${e.notes ? `${e.notes} ` : ""}Your workout: ${p}.`.trim(),
    custom: !0,
    sourceId: e.id
  };
}
function ja(e) {
  if (!e.name.trim()) return "Give your workout a name.";
  const t = Et(e.blocks);
  if (!t.length) return "Add at least one step.";
  const n = t.reduce((a, r) => a + r.sec, 0);
  return n < 300 ? "Make the workout at least 5 minutes long." : n > 8 * 3600 ? "Keep the workout under 8 hours." : "";
}
const vt = (e, t) => e.items.find((n) => n.date === t && n.kind === "ride" && n.status === "planned");
function Ua(e, t, n, a, r) {
  const s = Ve(t, e.settings.ftp), o = vt(e, n);
  if (r === "replace" && o) return pt(e, o.id, s, a, "You put your own workout on this day.");
  const i = ye(s.zone) ? "key" : s.minutes >= 150 ? "long" : "easy", p = { id: `${n}-custom-${Date.now().toString(36)}`, date: n, plannedDate: n, kind: "ride", role: i, workout: s, status: "planned", locked: !0 };
  e.items.push(p);
  const d = { itemId: p.id, date: n, before: "Nothing planned", after: Z(p), reason: "You added your own workout.", at: Date.now() };
  return e.changes.unshift(d), e.changes.splice(60), [d, ...Se(e, [U(n)], a)];
}
function Va(e, t, n) {
  var r;
  let a = 0;
  for (const s of e.items)
    s.kind === "ride" && s.status === "planned" && s.date >= n && ((r = s.workout) == null ? void 0 : r.sourceId) === t.id && (s.workout = Ve(t, e.settings.ftp), a++);
  return a;
}
const kn = "breakaway.coach5.state", Ga = "breakaway.coach.profile.v1", $n = (e) => {
  try {
    return JSON.parse(localStorage.getItem(e) || "null");
  } catch {
    return null;
  }
};
function Xa(e) {
  var n;
  const t = $n(kn);
  if (!(t && t.version === 5 && Array.isArray(t.items) && t.settings && xe(t.settings.planStart))) return null;
  if (t.checkIns ?? (t.checkIns = []), t.changes ?? (t.changes = []), (n = t.settings).weekOverrides ?? (n.weekOverrides = {}), !Array.isArray(t.settings.events)) {
    const a = t.settings.event, r = (a == null ? void 0 : a.name) === Ht.name && a.start === Ht.start;
    if (t.settings.events = a ? [r ? { ...wa } : { ...a, id: a.id ?? "ev-1", priority: a.priority ?? "A" }] : [], delete t.settings.event, r) return He(t, e);
  }
  return t;
}
function Za() {
  const e = $n(Ga);
  return e && typeof e.ftp == "number" && e.ftp >= 80 && e.ftp <= 550 ? Math.round(e.ftp) : void 0;
}
function Gt(e, t) {
  return ya({ ...e, planStart: t }, t);
}
function Ka(e) {
  try {
    return localStorage.setItem(kn, JSON.stringify(e)), !0;
  } catch {
    return !1;
  }
}
const Ie = (e) => typeof e == "number" && Number.isFinite(e), ze = (e) => {
  if (e == null || e === "") return null;
  const t = Number(e);
  return Ie(t) ? t : null;
}, K = (e, t = 1e8) => {
  const n = ze(e);
  return n !== null && n >= 0 && n <= t ? n : null;
}, ie = (e, t = 1e8) => {
  const n = ze(e);
  return n !== null && n > 0 && n <= t ? n : null;
}, Ze = (e) => {
  if (e instanceof Date) return Number.isFinite(e.getTime()) ? e.getTime() : null;
  if (typeof e == "number") return Number.isFinite(e) && e > 1e11 ? e : null;
  if (typeof e != "string" || !e.trim()) return null;
  const t = Date.parse(e);
  return Number.isFinite(t) ? t : null;
};
function Xt(...e) {
  for (const t of e) {
    const n = ze(t);
    if (n !== null) return n;
  }
  return null;
}
function Ct(e) {
  const t = String(e ?? "").trim().toLowerCase().replace(/[\s_-]/g, "");
  return ["ride", "cycling", "biking", "2", "virtualride", "virtualcycling", "ebikeride", "mountainbikeride", "gravelride", "handcycle", "velomobile", "e-mountainbikeride", "emtbride"].includes(t);
}
function Ja(e) {
  return typeof e == "string" && e.trim() ? e.trim().slice(0, 120) : "Cycling activity";
}
function Qa(e) {
  const t = K(e.weightedPower, 2500), n = ie(e.duration, 7 * 86400), a = Ze(e.start);
  if (a === null || a < 9466848e5 || a > Date.now() + 864e5 || n === null || n < 60) throw Error("Invalid ride date or duration.");
  if (!["FIT", "TCX", "GPX", "CSV", "API"].includes(e.source)) throw Error("Unknown recording format.");
  const r = K(e.avgPower, 2500), s = K(e.avgHeartRate, 240), o = K(e.avgCadence, 250), i = K(e.best20minWatts, 2e3), p = K(e.distanceMeters, 1e7), d = K(e.elevationMeters, 1e5), f = ie(e.movingSeconds, 7 * 86400);
  return {
    key: e.stravaId ? "strava:" + e.stravaId : "ride:" + Math.round(a / 1e3) + ":" + Math.round(n),
    stravaId: e.stravaId ? String(e.stravaId).slice(0, 30) : null,
    name: Ja(e.name),
    start: a,
    duration: Math.round(n),
    movingSeconds: f === null ? null : Math.round(Math.min(n, f)),
    distanceMeters: p,
    elevationMeters: d,
    avgPower: r,
    avgHeartRate: s,
    avgCadence: o,
    best20minWatts: i,
    source: e.source,
    indoor: !!e.indoor,
    weightedPower: t && t > 0 ? t : null
  };
}
function Ke(e, t) {
  return Qa({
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
function Ee(e, ...t) {
  for (const n of t) {
    const a = Ze(e[n]);
    if (a !== null) return a;
  }
  return null;
}
function Sn(e) {
  let t = [], n = 0, a = 0, r = 0, s = 0;
  for (let o = 1; o < e.length; o++) {
    const i = e[o - 1], p = e[o], d = (p.t - i.t) / 1e3;
    if (!(!Ie(d) || d <= 0)) {
      if (d > 10) {
        t = [], n = 0, a = 0, r = 0;
        continue;
      }
      if (!(!Ie(i.power) || i.power < 0 || i.power > 2e3)) {
        for (t.push({ duration: d, power: i.power }), a += d, r += d * i.power; a > 1200 && n < t.length; ) {
          const f = t[n], m = a - 1200;
          f.duration <= m + 1e-8 ? (a -= f.duration, r -= f.duration * f.power, n++) : (f.duration -= m, a -= m, r -= m * f.power);
        }
        n > 200 && (t = t.slice(n), n = 0), a >= 1199.9 && (s = Math.max(s, r / a));
      }
    }
  }
  return s > 0 ? Math.round(s) : null;
}
function es(e, t = "Activity.fit", n, a = null) {
  var $;
  const r = e.sessions || e.sessionMesgs || (e.session ? [e.session] : []), s = Array.isArray(r) ? r[0] : null;
  if (!s) throw Error("FIT activity has no session.");
  const o = s.sport ?? e.sport ?? (($ = e.file_id) == null ? void 0 : $.sport);
  if (!Ct(o)) throw Error("Not a cycling activity.");
  const i = e.records || e.recordMesgs || [], p = Array.isArray(i) ? i : [];
  if (p.length > 16e4) throw Error("FIT activity has too many samples.");
  const d = Ee(s, "start_time", "startTime") ?? Ee(e, "start_time", "startTime") ?? (p.length ? Ee(p[0], "timestamp") : null), f = Ee(s, "timestamp") ?? (p.length ? Ee(p[p.length - 1], "timestamp") : null), m = Xt(s.total_elapsed_time, s.totalElapsedTime, s.total_timer_time, s.totalTimerTime), u = m && m > 0 ? m : d !== null && f !== null ? (f - d) / 1e3 : 0, v = p.map((E) => ({ t: Ee(E, "timestamp") ?? NaN, power: Xt(E.power, E.watts) ?? NaN })).filter((E) => Ie(E.t));
  let w = 0, x = 0, T = 0, L = 0, z = 0, I = 0;
  for (const E of p) {
    const N = K(E.power ?? E.watts, 2500);
    N !== null && (w += N, x++);
    const W = ie(E.heart_rate ?? E.heartRate, 240);
    W !== null && (T += W, L++);
    const b = ie(E.cadence, 250);
    b !== null && (z += b, I++);
  }
  const j = String(s.sub_sport ?? s.subSport ?? "").toLowerCase();
  return Ke("FIT", {
    name: n || t,
    start: d ?? 0,
    duration: u,
    stravaId: a,
    indoor: /indoor|virtual|trainer/.test(j),
    movingSeconds: ie(s.total_timer_time ?? s.totalTimerTime, 7 * 86400),
    distanceMeters: K(s.total_distance ?? s.totalDistance, 1e7),
    elevationMeters: K(s.total_ascent ?? s.totalAscent, 1e5),
    avgPower: K(s.avg_power ?? s.avgPower, 2500) ?? (x ? w / x : null),
    avgHeartRate: ie(s.avg_heart_rate ?? s.avgHeartRate, 240) ?? (L ? T / L : null),
    avgCadence: ie(s.avg_cadence ?? s.avgCadence, 250) ?? (I ? z / I : null),
    best20minWatts: Sn(v)
  });
}
const _e = (e, t) => Array.from(e.getElementsByTagNameNS("*", t));
function me(e, ...t) {
  var n;
  for (const a of t) {
    const r = e.getElementsByTagNameNS("*", a)[0];
    if ((n = r == null ? void 0 : r.textContent) != null && n.trim()) return r.textContent.trim();
  }
  return null;
}
function ts(e, ...t) {
  const n = me(e, ...t);
  return n ? Ze(n) : null;
}
const Zt = (e) => e === null ? null : ze(e);
function ns(e, t) {
  if (e.lat === null || e.lon === null || t.lat === null || t.lon === null) return 0;
  const n = Math.PI / 180, a = (t.lat - e.lat) * n, r = (t.lon - e.lon) * n, s = Math.sin(a / 2) ** 2 + Math.cos(e.lat * n) * Math.cos(t.lat * n) * Math.sin(r / 2) ** 2;
  return 12742e3 * Math.asin(Math.min(1, Math.sqrt(s)));
}
function as(e, t = "Activity.gpx", n, a = null) {
  var z;
  if (/<!DOCTYPE|<!ENTITY/i.test(e)) throw Error("XML DTD or entity declarations are not supported.");
  const r = new DOMParser().parseFromString(e, "application/xml");
  if (!r.documentElement || _e(r.documentElement, "parsererror").length) throw Error("Invalid activity XML.");
  const s = /\.tcx$/i.test(t), o = _e(r.documentElement, s ? "Trackpoint" : "trkpt");
  if (o.length < 2 || o.length > 16e4) throw Error("Activity needs timestamped ride samples.");
  if (s) {
    const I = _e(r.documentElement, "Activity");
    if (I.length !== 1 || !Ct(I[0].getAttribute("Sport"))) throw Error("Not a single cycling TCX activity.");
  }
  const i = [];
  for (const I of o) {
    const j = ts(I, s ? "Time" : "time");
    if (j === null) continue;
    const $ = s ? _e(I, "Position")[0] : null;
    i.push({
      t: j,
      hr: ie(me(I, "HeartRateBpm", "Value", "hr"), 240),
      power: K(me(I, "Watts", "watts", "PowerInWatts", "power"), 2500) ?? NaN,
      cad: ie(me(I, "Cadence", "cad", "RunCadence"), 250),
      ele: ze(me(I, "AltitudeMeters", "ele")),
      distance: K(me(I, "DistanceMeters", "distance"), 1e7),
      lat: Zt(s ? $ ? me($, "LatitudeDegrees") : null : I.getAttribute("lat")),
      lon: Zt(s ? $ ? me($, "LongitudeDegrees") : null : I.getAttribute("lon"))
    });
  }
  if (i.length < 2) throw Error("No timestamped GPS/trackpoint data.");
  i.sort((I, j) => I.t - j.t);
  let p = 0, d = 0;
  for (let I = 1; I < i.length; I++) {
    const j = i[I - 1], $ = i[I], E = $.distance !== null && j.distance !== null && $.distance >= j.distance ? $.distance - j.distance : ns(j, $);
    E >= 0 && E < 5e3 && (p += E), j.ele !== null && $.ele !== null && $.ele > j.ele && $.ele - j.ele < 200 && (d += $.ele - j.ele);
  }
  const f = (i[i.length - 1].t - i[0].t) / 1e3;
  let m = 0, u = 0, v = 0, w = 0, x = 0, T = 0;
  for (const I of i)
    Ie(I.power) && (m += I.power, u++), I.hr !== null && (v += I.hr, w++), I.cad !== null && (x += I.cad, T++);
  const L = me(r.documentElement, "name");
  return Ke(s ? "TCX" : "GPX", {
    name: n || L || t,
    start: i[0].t,
    duration: f,
    stravaId: a,
    distanceMeters: p || ((z = i.at(-1)) == null ? void 0 : z.distance) || null,
    elevationMeters: d || null,
    movingSeconds: null,
    avgPower: u ? m / u : null,
    avgHeartRate: w ? v / w : null,
    avgCadence: T ? x / T : null,
    best20minWatts: Sn(i.filter((I) => Ie(I.power)).map((I) => ({ t: I.t, power: I.power })))
  });
}
function ss(e, t = 1e5) {
  var o;
  if (e.length > 32 * 1024 * 1024) throw Error("CSV index is too large.");
  const n = [];
  let a = [], r = "", s = !1;
  for (let i = 0; i < e.length; i++) {
    const p = e[i];
    if (p === '"')
      s && e[i + 1] === '"' ? (r += '"', i++) : s = !s;
    else if (p === "," && !s)
      a.push(r), r = "";
    else if ((p === `
` || p === "\r") && !s) {
      if (p === "\r" && e[i + 1] === `
` && i++, a.push(r), r = "", a.some((d) => d.trim()) && n.push(a), a = [], n.length > t) throw Error("Too many activities in CSV.");
    } else r += p;
  }
  if (s) throw Error("Unclosed quoted field in CSV.");
  return a.push(r), a.some((i) => i.trim()) && n.push(a), (o = n[0]) != null && o[0] && (n[0][0] = n[0][0].replace(/^\uFEFF/, "")), n;
}
function rs(e) {
  const t = ss(e), n = (t.shift() || []).map((s) => s.toLowerCase().replace(/\s/g, "").replace(/[^a-z0-9]/g, "")), a = (s, ...o) => {
    for (const i of o) {
      const p = n.indexOf(i);
      if (p >= 0) return s[p] || "";
    }
    return "";
  }, r = [];
  for (const s of t) {
    if (!Ct(a(s, "activitytype", "type", "sporttype"))) continue;
    const o = Ze(a(s, "activitydate", "startdate", "startdatetime"));
    if (o === null) continue;
    const i = ie(a(s, "elapsedtime", "movingtime"), 7 * 86400);
    if (i !== null)
      try {
        const p = a(s, "activityid") || null, d = a(s, "filename") || null, f = Ke("CSV", {
          name: a(s, "activityname", "name") || "Ride",
          start: o,
          duration: i,
          stravaId: p,
          indoor: /virtual/.test(a(s, "activitytype", "type").toLowerCase()),
          movingSeconds: ie(a(s, "movingtime"), 7 * 86400),
          distanceMeters: K(a(s, "distance"), 1e7),
          elevationMeters: K(a(s, "elevationgain"), 1e5),
          avgPower: K(a(s, "averagewatts", "avgpower"), 2500),
          avgHeartRate: K(a(s, "averageheartrate"), 240),
          avgCadence: K(a(s, "averagecadence"), 250),
          // Strava may calculate Average Watts without a power meter; Weighted Average Power is only present with measured power.
          weightedPower: K(a(s, "weightedaveragepower"), 2500)
        });
        r.push({ ride: f, file: d });
      } catch {
      }
  }
  return r;
}
function os(e, t) {
  if (e.stravaId && t.stravaId && e.stravaId === t.stravaId) return !0;
  const n = Math.min(300, Math.max(90, Math.min(e.duration, t.duration) * 0.07));
  return Math.abs(e.start - t.start) > 12e4 || Math.abs(e.duration - t.duration) > n ? !1 : e.distanceMeters !== null && t.distanceMeters !== null ? Math.abs(e.distanceMeters - t.distanceMeters) <= Math.max(500, Math.min(e.distanceMeters, t.distanceMeters) * 0.08) : !0;
}
const Kt = (e) => ({ FIT: 4, TCX: 3, API: 2.5, GPX: 2, CSV: 1 })[e];
function is(e, t) {
  const n = (o) => [o.avgPower, o.best20minWatts, o.avgHeartRate, o.avgCadence, o.distanceMeters, o.elevationMeters].filter((i) => i !== null).length, a = n(t) > n(e) || n(t) === n(e) && Kt(t.source) > Kt(e.source), r = a ? t : e, s = a ? e : t;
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
function bt(e, t) {
  const n = [...e];
  let a = 0, r = 0, s = 0;
  for (const o of t) {
    const i = n.findIndex((p) => os(p, o));
    if (i >= 0) {
      s++;
      const p = is(n[i], o);
      JSON.stringify(p) !== JSON.stringify(n[i]) && (n[i] = p, r++);
    } else
      n.push(o), a++;
  }
  return n.sort((o, i) => i.start - o.start), { rides: n, added: a, updated: r, duplicates: s };
}
let ls = "/coach-fit-decoder.js";
const ds = "breakaway-coach5-history", Ne = "rides", cs = 1, Mn = 600 * 1024 * 1024, Ae = 32 * 1024 * 1024, Jt = 32 * 1024 * 1024, yt = 1e4, wt = new TextDecoder("utf-8", { fatal: !1 });
function Tn() {
  return new Promise((e, t) => {
    if (!("indexedDB" in window)) {
      t(Error("This browser does not support local history storage."));
      return;
    }
    const n = indexedDB.open(ds, cs);
    n.onupgradeneeded = () => {
      n.result.objectStoreNames.contains(Ne) || n.result.createObjectStore(Ne, { keyPath: "key" });
    }, n.onsuccess = () => e(n.result), n.onerror = () => t(n.error || Error("Could not open local history database."));
  });
}
async function et() {
  const e = await Tn();
  try {
    return await new Promise((t, n) => {
      const a = e.transaction(Ne, "readonly"), r = a.objectStore(Ne).getAll();
      r.onsuccess = () => t(r.result.sort((s, o) => o.start - s.start)), r.onerror = () => n(r.error || Error("Could not read history."));
    });
  } finally {
    e.close();
  }
}
async function Qt(e) {
  if (!e.length) return;
  if (e.length > 15e3) throw Error("Local activity limit reached. Contact support before importing more rides.");
  const t = await Tn();
  try {
    return await new Promise((n, a) => {
      const r = t.transaction(Ne, "readwrite"), s = r.objectStore(Ne);
      s.clear();
      for (const o of e) s.put(o);
      r.oncomplete = () => n(), r.onerror = () => a(r.error || Error("Could not save imported activities.")), r.onabort = () => a(r.error || Error("Activity import was rolled back."));
    });
  } finally {
    t.close();
  }
}
function de(e, t) {
  if (t < 0 || t + 2 > e.byteLength) throw Error("Truncated ZIP file.");
  return e.getUint16(t, !0);
}
function pe(e, t) {
  if (t < 0 || t + 4 > e.byteLength) throw Error("Truncated ZIP file.");
  return e.getUint32(t, !0);
}
function us(e) {
  if (e.byteLength > Mn) throw Error("This archive exceeds the 600 MB preview limit. Import smaller batches of FIT, TCX, or GPX files.");
  const t = new DataView(e.buffer, e.byteOffset, e.byteLength);
  let n = -1;
  for (let p = e.length - 22; p >= Math.max(0, e.length - 22 - 65535); p--)
    if (pe(t, p) === 101010256 && p + 22 + de(t, p + 20) <= e.length) {
      n = p;
      break;
    }
  if (n < 0) throw Error("Not a valid ZIP archive or its directory is missing.");
  const a = de(t, n + 10), r = pe(t, n + 12), s = pe(t, n + 16);
  if (a === 65535 || s === 4294967295 || r === 4294967295 || de(t, n + 4) !== 0) throw Error("Multi-disk or ZIP64 archives are not supported in this preview.");
  if (a > yt || s + r > e.length) throw Error("ZIP directory exceeds safe limits.");
  const o = [];
  let i = s;
  for (let p = 0; p < a; p++) {
    if (pe(t, i) !== 33639248) throw Error("Invalid ZIP directory entry.");
    const d = de(t, i + 8), f = de(t, i + 10), m = pe(t, i + 16), u = pe(t, i + 20), v = pe(t, i + 24), w = de(t, i + 28), x = de(t, i + 30), T = de(t, i + 32), L = pe(t, i + 42), z = i + 46 + w + x + T;
    if (z > e.length) throw Error("Truncated ZIP entry.");
    const I = wt.decode(e.subarray(i + 46, i + 46 + w));
    if (i = z, L === 4294967295) continue;
    if (pe(t, L) !== 67324752) throw Error("Invalid ZIP member offset.");
    const j = L + 30 + de(t, L + 26) + de(t, L + 28);
    if (j + u > e.length) throw Error("Truncated ZIP member data.");
    o.push({ name: I, compressed: u, expanded: v, method: f, crc: m, start: j, encrypted: !!(d & 1) });
  }
  return o;
}
const ps = (() => {
  const e = new Uint32Array(256);
  for (let t = 0; t < 256; t++) {
    let n = t;
    for (let a = 0; a < 8; a++) n = n & 1 ? 3988292384 ^ n >>> 1 : n >>> 1;
    e[t] = n >>> 0;
  }
  return e;
})();
function fs(e) {
  let t = 4294967295;
  for (const n of e) t = ps[(t ^ n) & 255] ^ t >>> 8;
  return (t ^ 4294967295) >>> 0;
}
async function En(e, t, n) {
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
      const { value: d, done: f } = await r.read();
      if (f) break;
      if (d) {
        if (o += d.byteLength, o > n)
          throw await r.cancel(), Error("Decompressed activity exceeds the safe file size limit.");
        s.push(d);
      }
    }
  } finally {
    r.releaseLock();
  }
  const i = new Uint8Array(o);
  let p = 0;
  for (const d of s)
    i.set(d, p), p += d.length;
  return i;
}
async function en(e, t) {
  if (t.encrypted) throw Error("Encrypted archive entries are unsupported.");
  if (t.expanded > Ae) throw Error("Activity is larger than the 32 MB per-file limit.");
  if (t.method !== 0 && t.method !== 8) throw Error("Unsupported ZIP compression method: " + t.method);
  const n = e.subarray(t.start, t.start + t.compressed), a = t.method === 0 ? new Uint8Array(n) : await En(n, "deflate-raw", Ae);
  if (a.length !== t.expanded || fs(a) !== t.crc) throw Error("ZIP member failed integrity verification.");
  return a;
}
const tn = (e) => /\.(fit|tcx|gpx)(\.gz)?$/i.test(e), nn = (e) => /(^|\/)activities\.csv$/i.test(e), We = (e) => e.trim().replace(/\\/g, "/").replace(/^\.?\//, "").toLowerCase(), ms = () => new Promise((e) => setTimeout(e, 0));
async function hs(e, t) {
  return /\.gz$/i.test(e) ? En(t, "gzip", Ae) : t;
}
async function gs(e, t = () => {
}) {
  if (!e.length) throw Error("Choose an activity archive or individual ride files.");
  if (e.length > yt) throw Error("Select fewer than 10,000 files at a time.");
  const n = [], a = [];
  let r = 0;
  for (const w of e)
    if (/\.zip$/i.test(w.name)) {
      if (r++, w.size > Mn) throw Error("This ZIP archive exceeds the 600 MB preview limit.");
      const x = new Uint8Array(await w.arrayBuffer());
      for (const T of us(x)) {
        const L = We(T.name);
        nn(L) && T.expanded <= Jt ? a.push({ name: T.name, bytes: () => en(x, T) }) : tn(L) && /(^|\/)activities\//i.test(L) && T.expanded <= Ae && n.push({ name: T.name, bytes: () => en(x, T) });
      }
    } else nn(w.name) && w.size <= Jt ? a.push({ name: w.name, bytes: async () => new Uint8Array(await w.arrayBuffer()) }) : tn(w.name) && w.size <= Ae && n.push({ name: w.name, bytes: async () => new Uint8Array(await w.arrayBuffer()) });
  if (!n.length && !a.length) throw Error("No supported cycling recordings or activities.csv were found.");
  if (n.length > yt) throw Error("There are too many activity files in this archive.");
  const s = [], o = [];
  let i = 0, p = 0, d = 0;
  for (const w of a)
    try {
      s.push(...rs(wt.decode(await w.bytes())));
    } catch (x) {
      o.push("activities.csv: " + String(x instanceof Error ? x.message : x));
    }
  const f = /* @__PURE__ */ new Map();
  for (const w of s) w.file && (f.set(We(w.file), w), f.set(We(w.file).split("/").pop() || "", w));
  const m = [], u = n.length;
  t({ done: d, total: u, current: "Reading activity files", accepted: 0, skipped: i });
  for (const w of n) {
    try {
      const x = await hs(w.name, await w.bytes());
      if (x.byteLength > Ae) throw Error("Activity exceeds 32 MB.");
      const T = f.get(We(w.name)) || f.get(We(w.name).split("/").pop() || ""), L = w.name.replace(/^.*\//, "").replace(/\.(fit|gpx|tcx)(\.gz)?$/i, "");
      let z;
      if (/\.fit(\.gz)?$/i.test(w.name)) {
        const { decodeFIT: I } = await import(
          /* @vite-ignore */
          ls
        );
        z = es(await I(x), L, T == null ? void 0 : T.ride.name, (T == null ? void 0 : T.ride.stravaId) ?? null);
      } else {
        const I = w.name.replace(/^.*\//, "").replace(/\.gz$/i, "");
        z = as(wt.decode(x), I, (T == null ? void 0 : T.ride.name) ?? L, (T == null ? void 0 : T.ride.stravaId) ?? null);
      }
      m.push(z), p++;
    } catch (x) {
      i++, o.length < 15 && o.push(w.name.slice(-80) + ": " + String(x instanceof Error ? x.message : x));
    }
    d++, (d % 5 === 0 || d === u) && (t({ done: d, total: u, current: w.name.slice(-70), accepted: p, skipped: i }), await ms());
  }
  return { rides: bt([], m.concat(s.map((w) => w.ride))).rides, read: p, skipped: i, errors: o, csvRides: s.length, archives: r };
}
function Cn(e) {
  return e < 0.56 ? "recovery" : e < 0.76 ? "endurance" : e < 0.88 ? "tempo" : e < 0.95 ? "sweetspot" : e < 1.06 ? "threshold" : e < 1.2 ? "vo2" : "anaerobic";
}
const tt = (e) => e >= 3600 ? `${Math.floor(e / 3600)}:${String(Math.floor(e % 3600 / 60)).padStart(2, "0")}:${String(e % 60).padStart(2, "0")}` : `${Math.floor(e / 60)}:${String(e % 60).padStart(2, "0")}`;
function xn(e, t) {
  const n = Math.round(e.start * t), a = Math.round(e.start * 100);
  if (e.range) return `${Math.round(e.range[0] * t)}–${Math.round(e.range[1] * t)} W for ${tt(e.sec)} (aim ${n} W, ${a}% FTP)`;
  if (e.end === void 0) return `${n} W for ${tt(e.sec)} (${a}% FTP)`;
  const r = Math.round(e.end * t), s = Math.round(e.end * 100);
  return `${n} to ${r} W over ${tt(e.sec)} (${a}–${s}% FTP)`;
}
function $e(e, t = {}) {
  const n = t.height ?? 40, a = 300, r = 1.5, s = e.steps.reduce((d, f) => d + f.sec, 0) || 1;
  let o = 0, i = "";
  for (const d of e.steps) {
    const f = d.sec / s * a, m = n - Math.min(d.start, r) / r * n, u = n - Math.min(d.end ?? d.start, r) / r * n, v = Math.max(d.start, d.end ?? d.start), w = t.ftp ? ` data-tip="${xn(d, t.ftp)}"` : "";
    i += `<path class="z-${Cn(v)}"${w} d="M${o.toFixed(2)} ${n}L${o.toFixed(2)} ${m.toFixed(2)}L${(o + f).toFixed(2)} ${u.toFixed(2)}L${(o + f).toFixed(2)} ${n}Z"/>`, o += f;
  }
  const p = t.ftpLine ? `<line class="ftp" x1="0" x2="${a}" y1="${n - n / r}" y2="${n - n / r}"/>` : "";
  return `<svg class="graph ${t.cls ?? ""}" viewBox="0 0 ${a} ${n}" preserveAspectRatio="none" role="img" aria-label="${e.name} interval profile">${i}${p}</svg>`;
}
const Ce = (e) => "steps" in e, ce = (e) => String(e ?? "").replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]), nt = (e) => {
  const t = Math.floor(e / 60), n = Math.round(e % 60);
  return t ? `${t}h${n ? ` ${n}m` : ""}` : `${n}m`;
}, at = () => ({ dur: "", pow: "", ramp: !1 });
function vs(e) {
  const t = (n) => ({ dur: ht(n.sec), pow: gt(n), ramp: !!n.ramp });
  return { id: e.id, name: e.name, notes: e.notes ?? "", blocks: e.blocks.map((n) => Tt(n) ? { repeat: String(n.repeat), steps: n.steps.map(t) } : t(n)) };
}
function an(e) {
  const t = {}, n = (r, s) => {
    if (!r.dur.trim() && !r.pow.trim())
      return t[s] = "Enter a duration and a power.", null;
    const o = Oa(r.dur), i = Ya(r.pow);
    return o ? i ? r.ramp && i.hi === void 0 ? (t[s] = "A ramp needs a start and end, like 120-200.", null) : { sec: o, ...i, ...r.ramp ? { ramp: !0 } : {} } : (t[s] = "Power like 145, 118-170 W or 65%.", null) : (t[s] = "Duration like 2:04:00, 45:00, 10 (minutes) or 30s.", null);
  }, a = [];
  return e.blocks.forEach((r, s) => {
    if (Ce(r)) {
      const o = Math.round(Number(r.repeat));
      o >= 1 && o <= 50 || (t[`${s}`] = "Repeat 1 to 50 times.");
      const i = r.steps.map((p, d) => n(p, `${s}.${d}`)).filter(Boolean);
      i.length && o >= 1 && o <= 50 && a.push({ repeat: o, steps: i });
    } else {
      const o = n(r, `${s}`);
      o && a.push(o);
    }
  }), { cw: { id: e.id ?? `w${Date.now().toString(36)}`, name: e.name.trim(), notes: e.notes.trim() || void 0, blocks: a, updatedAt: Date.now() }, errors: t };
}
function bs(e) {
  let t = null, n = null;
  const a = () => {
    var $;
    return ($ = e.state().settings).library ?? ($.library = []);
  }, r = () => O(e.today(), 1);
  function s($ = null) {
    n = $, t = null;
    const E = e.state(), N = E.settings.ftp, W = [...a()].sort((_, V) => V.updatedAt - _.updatedAt), b = $ ? vt(E, $) : void 0, D = $ ? `<p class="note">Pick a workout for ${se($)} ${G($)}${b ? `. It replaces ${ce(b.workout.name)}` : ""}.</p>` : '<p class="note">Build a workout yourself, or copy one from Garmin, a coach or a training plan. Put it on any day and ride it like a Coach workout: Classic holds the watts for you, or ride it in Pedalborne or Spindlkin to earn XP.</p>', F = W.length ? `<ul class="wb-lib">${W.map((_) => {
      const V = Ve(_, N);
      return `<li><div class="wb-lib-main"><b>${ce(_.name)}</b><span class="meta">${re[V.zone]}, ${nt(V.minutes)}, ${V.tss} TSS</span>${$e(V, { height: 26, ftp: N })}</div>
        <div class="wb-lib-btns">${$ ? `<button type="button" class="primary" data-a="wb-pick" data-w="${_.id}">Put on ${se($)}</button>` : `<button type="button" class="primary" data-a="wb-place" data-w="${_.id}">Put on calendar</button>`}
          <button type="button" data-a="wb-edit" data-w="${_.id}">Edit</button>
          <button type="button" class="link" data-a="wb-del" data-w="${_.id}">Delete</button></div></li>`;
    }).join("")}</ul>` : '<p class="wb-empty">No workouts yet. Build your first one: it takes a minute.</p>';
    e.openDialog(`<h2>My workouts</h2>${D}${F}<div class="btns"><button type="button" class="${W.length ? "" : "primary"}" data-a="wb-new">Build a workout</button></div>`);
  }
  function o($) {
    t = $;
    const E = n ?? r();
    e.openDialog(`<h2>${$.id ? "Edit workout" : "Build a workout"}</h2>
      <form data-form="wb" class="wb" novalidate>
        <div class="wb-head"><label>Name <input data-f="name" value="${ce($.name)}" maxlength="60" placeholder="Garmin endurance ride" required></label>
          <label>Notes <input data-f="notes" value="${ce($.notes)}" maxlength="140" placeholder="optional, e.g. aim for 145 W"></label></div>
        <p class="note wb-help">Duration: <b>2:04:00</b>, <b>45:00</b> or <b>10</b> (minutes). Power: <b>145</b>, a range like <b>118-170</b> (Classic holds the middle) or <b>% FTP</b> like <b>65%</b>. Tick Ramp to climb from the first number to the second.</p>
        <div class="wb-blocks" data-r="wb-blocks">${p($)}</div>
        <div class="btns wb-add"><button type="button" data-a="wb-add">Add a step</button><button type="button" data-a="wb-addset">Add an interval set</button></div>
        <div class="wb-preview" data-r="wb-preview" aria-live="polite"></div>
        <fieldset class="wb-place"><legend>Ride it</legend>
          <label>Day <input type="date" name="date" data-f="date" min="${e.today()}" value="${E}"></label>
          <div class="wb-how" data-r="wb-how">${d(E)}</div>
        </fieldset>
        <p class="wb-err" data-r="wb-err" role="alert"></p>
        <div class="btns"><button type="submit" class="primary" value="place">Save and put on calendar</button><button type="submit" value="save">Save to My workouts</button><button type="button" class="link" data-a="wb-back">Back to My workouts</button></div>
      </form>`), u();
  }
  function i($, E, N, W) {
    return `<div class="wb-row" data-path="${E}">
      <label>Duration <input data-f="dur" value="${ce($.dur)}" inputmode="numeric" placeholder="2:04:00" autocomplete="off"></label>
      <label>Power <input data-f="pow" value="${ce($.pow)}" placeholder="118-170 W" autocomplete="off"></label>
      <label class="wb-chk"><input type="checkbox" data-f="ramp"${$.ramp ? " checked" : ""}> Ramp</label>
      <div class="wb-rowbtns"><button type="button" class="link" data-a="wb-up" ${N === 0 ? "disabled" : ""} aria-label="Move step up">Up</button><button type="button" class="link" data-a="wb-down" ${N === W - 1 ? "disabled" : ""} aria-label="Move step down">Down</button><button type="button" class="link" data-a="wb-rm" aria-label="Remove step">Remove</button></div>
      <p class="wb-rowerr" data-err="${E}"></p></div>`;
  }
  function p($) {
    return $.blocks.length ? $.blocks.map((E, N) => Ce(E) ? `<fieldset class="wb-set" data-path="${N}"><div class="wb-sethead"><label class="wb-rep">Repeat <input type="number" data-f="repeat" min="1" max="50" value="${ce(E.repeat)}"> times</label>
          <div class="wb-rowbtns"><button type="button" class="link" data-a="wb-up" ${N === 0 ? "disabled" : ""}>Up</button><button type="button" class="link" data-a="wb-down" ${N === $.blocks.length - 1 ? "disabled" : ""}>Down</button><button type="button" class="link" data-a="wb-rm">Remove set</button></div></div>
          <p class="wb-rowerr" data-err="${N}"></p>
          ${E.steps.map((W, b) => i(W, `${N}.${b}`, b, E.steps.length)).join("")}
          <button type="button" class="link" data-a="wb-addin">Add a step to this set</button></fieldset>` : i(E, `${N}`, N, $.blocks.length)).join("") : '<p class="note">No steps yet.</p>';
  }
  function d($) {
    if (!xe($)) return "";
    const E = e.state(), N = vt(E, $), W = ue(E.settings, U($))[be($)] === 0;
    return N ? `<label class="wb-radio"><input type="radio" name="how" value="replace" checked> Replace ${ce(N.workout.name)} (${ce(re[N.workout.zone])}, ${nt(N.workout.minutes)})</label>
      <label class="wb-radio"><input type="radio" name="how" value="add"> Keep it and add mine as a second ride</label>` : `<p class="note">${W ? "That’s one of your rest days. You can still ride; Coach keeps the rest of the week balanced." : "Nothing is planned that day, so it’s added as a ride."}</p>`;
  }
  const f = () => e.dialog.querySelector('[data-r="wb-blocks"]');
  function m() {
    const $ = f();
    $ && t && ($.innerHTML = p(t), u());
  }
  function u() {
    const $ = e.dialog.querySelector('[data-r="wb-preview"]');
    if (!$ || !t) return;
    const { cw: E, errors: N } = an(t);
    if (e.dialog.querySelectorAll("[data-err]").forEach((F) => {
      const _ = F.dataset.err, V = v(_), ae = !V || V.dur.trim() || V.pow.trim();
      F.textContent = ae ? N[_] ?? "" : "";
    }), !Et(E.blocks).length) {
      $.innerHTML = '<p class="note">Your workout appears here as you type.</p>';
      return;
    }
    const W = e.state().settings.ftp, b = Ve(E, W), D = b.steps.filter((F) => F.range);
    $.innerHTML = `${$e(b, { height: 70, ftpLine: !0, cls: "big", ftp: W })}
      <p class="wb-stats"><b>${nt(b.minutes)}</b><span>${b.tss} TSS</span><span>IF ${b.if.toFixed(2)}</span><span>${re[b.zone]}</span><span>at FTP ${W} W</span></p>
      ${D.length ? `<p class="note">In Classic, ERG holds the middle of each range (${[...new Set(D.map((F) => Math.round(F.start * W)))].slice(0, 4).join(", ")} W). In Pedalborne and Spindlkin, ride anywhere in the range.</p>` : ""}`;
  }
  function v($) {
    if (!t) return null;
    const [E, N] = $.split(".").map(Number), W = t.blocks[E];
    return W ? N === void 0 ? Ce(W) ? null : W : Ce(W) ? W.steps[N] ?? null : null : null;
  }
  function w($, E, N) {
    const W = E + N;
    W < 0 || W >= $.length || ([$[E], $[W]] = [$[W], $[E]]);
  }
  function x() {
    if (!t) return null;
    const $ = e.dialog.querySelector('[data-r="wb-err"]'), { cw: E, errors: N } = an(t), W = Object.values(N)[0], b = W ? `Fix the highlighted step: ${W}` : ja(E);
    if (b)
      return $ && ($.textContent = b), e.dialog.querySelectorAll("[data-err]").forEach((_) => {
        _.textContent = N[_.dataset.err] ?? "";
      }), null;
    const D = a(), F = D.findIndex((_) => _.id === E.id);
    return F >= 0 ? D[F] = E : D.push(E), t.id = E.id, E;
  }
  function T($, E, N) {
    const W = e.state(), b = Ua(W, $, E, e.today(), N);
    e.dialog.close();
    const D = b.filter((F) => !F.reason.startsWith("You ")).length;
    e.commit(b, `${$.name} is on ${se(E)} ${G(E)}.${D ? ` Coach adjusted ${D} other day${D === 1 ? "" : "s"} to keep the week balanced.` : ""}`);
  }
  function L($) {
    const E = n ?? r();
    e.openDialog(`<h2>Put ${ce($.name)} on the calendar</h2>
      <form data-form="wb-place" data-w="${$.id}" class="wb">
        <fieldset class="wb-place"><legend>Ride it</legend><label>Day <input type="date" name="date" data-f="date" min="${e.today()}" value="${E}" required></label>
        <div class="wb-how" data-r="wb-how">${d(E)}</div></fieldset>
        <div class="btns"><button type="submit" class="primary">Put on calendar</button><button type="button" class="link" data-a="wb-back">Back to My workouts</button></div></form>`);
  }
  function z($) {
    var ae;
    const E = $.dataset.a ?? "";
    if (!E.startsWith("wb-")) return !1;
    const N = () => a().find((X) => X.id === $.dataset.w);
    switch (E) {
      case "wb-new":
        return o({ id: null, name: "", notes: "", blocks: [at()] }), !0;
      case "wb-edit": {
        const X = N();
        return X && o(vs(X)), !0;
      }
      case "wb-back":
        return s(n), !0;
      case "wb-del": {
        const X = N();
        if (!X) return !0;
        const Me = e.state();
        return Me.settings.library = a().filter((Fe) => Fe.id !== X.id), e.persist(), e.toast(`${X.name} deleted. Days you already put it on keep it.`), s(n), !0;
      }
      case "wb-place": {
        const X = N();
        return X && L(X), !0;
      }
      case "wb-pick": {
        const X = N();
        return X && n && T(X, n, "replace"), !0;
      }
    }
    if (!t) return !0;
    const W = $.closest("[data-path]"), b = (W == null ? void 0 : W.dataset.path) ?? "", [D, F] = b.split(".").map(Number), _ = F !== void 0 && !Number.isNaN(F), V = !Number.isNaN(D) && t.blocks[D] && Ce(t.blocks[D]) ? t.blocks[D] : null;
    switch (E) {
      case "wb-add":
        t.blocks.push(at());
        break;
      case "wb-addset":
        t.blocks.push({ repeat: "4", steps: [{ dur: "", pow: "", ramp: !1 }, { dur: "", pow: "", ramp: !1 }] });
        break;
      case "wb-addin":
        V && V.steps.push(at());
        break;
      case "wb-rm":
        _ && V ? (V.steps.splice(F, 1), V.steps.length || t.blocks.splice(D, 1)) : t.blocks.splice(D, 1);
        break;
      case "wb-up":
      case "wb-down": {
        const X = E === "wb-up" ? -1 : 1;
        _ && V ? w(V.steps, F, X) : w(t.blocks, D, X);
        break;
      }
      default:
        return !0;
    }
    if (m(), E === "wb-add" || E === "wb-addset" || E === "wb-addin") {
      const X = e.dialog.querySelectorAll(E === "wb-addin" ? `[data-path^="${D}."] [data-f="dur"]` : '[data-r="wb-blocks"] > :last-child [data-f="dur"]');
      (ae = X[X.length - 1]) == null || ae.focus();
    }
    return !0;
  }
  function I($) {
    var N;
    const E = $.dataset.f;
    if (!E || !$.closest("form.wb")) return !1;
    if (E === "date") {
      const W = e.dialog.querySelector('[data-r="wb-how"]');
      return W && (W.innerHTML = d($.value)), !0;
    }
    if (!t) return !0;
    if (E === "name") t.name = $.value;
    else if (E === "notes") t.notes = $.value;
    else {
      const W = ((N = $.closest("[data-path]")) == null ? void 0 : N.dataset.path) ?? "";
      if (E === "repeat") {
        const b = t.blocks[Number(W)];
        b && Ce(b) && (b.repeat = $.value);
      } else {
        const b = v(W);
        if (!b) return !0;
        E === "dur" ? b.dur = $.value : E === "pow" ? b.pow = $.value : E === "ramp" && (b.ramp = $.checked);
      }
    }
    return u(), !0;
  }
  function j($, E) {
    if ($.dataset.form === "wb-place") {
      const b = a().find((_) => _.id === $.dataset.w);
      if (!b) return !0;
      const D = new FormData($), F = String(D.get("date") ?? "");
      return !xe(F) || F < e.today() ? (e.toast("Pick today or a later day."), !0) : (T(b, F, D.get("how") === "add" ? "add" : "replace"), !0);
    }
    if ($.dataset.form !== "wb") return !1;
    const N = x();
    if (!N) return !0;
    const W = Va(e.state(), N, e.today());
    if ((E == null ? void 0 : E.value) === "place") {
      const b = new FormData($), D = String(b.get("date") ?? "");
      if (!xe(D) || D < e.today()) {
        e.persist();
        const F = e.dialog.querySelector('[data-r="wb-err"]');
        return F && (F.textContent = "Saved. Pick today or a later day to put it on the calendar."), !0;
      }
      return T(N, D, b.get("how") === "add" ? "add" : "replace"), !0;
    }
    return e.persist(), W ? e.commit([], `${N.name} saved. Updated ${W} planned day${W === 1 ? "" : "s"} that use it.`) : e.toast(`${N.name} saved to My workouts.`), s(n), !0;
  }
  return { library: s, click: z, input: I, submit: j };
}
function ys(e) {
  return Ke("API", {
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
async function sn(e) {
  try {
    const t = await fetch(`${e}?action=status`, { credentials: "same-origin", cache: "no-store" });
    return t.ok ? await t.json() : { configured: !1, connected: !1 };
  } catch {
    return { configured: !1, connected: !1 };
  }
}
async function ws(e, t) {
  const n = await fetch(`${e}?action=activities&after=${Math.max(0, Math.floor(t))}`, { credentials: "same-origin", cache: "no-store" }), a = await n.json().catch(() => ({}));
  if (!n.ok) throw Object.assign(new Error(a.error || "Strava sync failed."), { status: n.status, partial: a.activities ?? [] });
  return { activities: a.activities ?? [], more: !!a.more };
}
async function ks(e) {
  await fetch(`${e}?action=disconnect`, { method: "POST", credentials: "same-origin" });
}
const $s = (e) => `${e}?action=start&return=${encodeURIComponent(location.pathname + location.search.replace(/([?&])strava=[^&]*&?/, "$1").replace(/[?&]$/, ""))}`;
function Ss(e) {
  const t = document.createElement("div");
  t.className = "bc5-tip", t.setAttribute("role", "tooltip"), t.hidden = !0, e.append(t);
  let n = null;
  const a = (s, o, i) => {
    const p = s.closest("dialog") ?? e;
    t.parentElement !== p && p.append(t), t.textContent = s.getAttribute("data-tip"), t.hidden = !1, n == null || n.classList.remove("hot"), s.classList.add("hot"), n = s;
    const d = t.getBoundingClientRect(), f = Math.min(window.innerWidth - d.width - 8, Math.max(8, o - d.width / 2)), m = i - d.height - 14 < 8 ? i + 18 : i - d.height - 14;
    t.style.left = `${f}px`, t.style.top = `${m}px`;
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
const st = (e) => (e = Math.max(0, Math.floor(e)), `${Math.floor(e / 60)}:${String(e % 60).padStart(2, "0")}`);
function rn(e, t, n) {
  let a = 0;
  for (let r = 0; r < e.steps.length; r++) {
    const s = e.steps[r];
    if (n < a + s.sec) {
      const o = e.steps[r + 1];
      return {
        index: r,
        target: Xn(e, t, n),
        blockLeft: a + s.sec - n,
        zone: Cn(Math.max(s.start, s.end ?? s.start)),
        next: o ? xn(o, t) : null
      };
    }
    a += s.sec;
  }
  return { index: e.steps.length - 1, target: 0, blockLeft: 0, zone: "recovery", next: null };
}
const on = (e, t) => `
  <div class="rv">
    <div class="rv-top"><b class="rv-name">${e.name.replace(/[<>&]/g, "")}</b><span class="rv-left" data-k="left"></span></div>
    <div class="rv-main"><div><span class="rv-lbl">Target</span><b class="rv-target" data-k="w">—</b><span class="rv-unit">W</span></div>
      <div class="rv-live" data-k="livebox" hidden><span class="rv-lbl">You</span><b data-k="live">—</b><span class="rv-unit">W</span></div>
      <div><span class="rv-lbl">This block</span><b class="rv-block" data-k="block">—</b></div></div>
    <div class="rv-graph">${$e(e, { height: 40, ftpLine: !0, ftp: t })}<span class="rv-cursor" data-k="cur"></span></div>
    <div class="rv-next" data-k="next"></div>
    <div class="rv-actions"><span class="rv-paused" data-k="paused" hidden>Paused. Start pedaling to resume.</span>
      <button type="button" data-k="float" hidden>Float on top</button><button type="button" data-k="end">End workout</button></div>
  </div>`, Ms = `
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
  button:hover{border-color:#fff}`, Pn = () => window.documentPictureInPicture, kt = () => !!Pn();
function Ts(e, t, n = {}) {
  let a = null, r = !1;
  const s = (u, v) => a == null ? void 0 : a.views.forEach((w) => w.querySelectorAll(`[data-k="${u}"]`).forEach(v));
  function o(u) {
    let v = 0;
    const w = [];
    for (const T of u.w.steps) {
      if (v >= u.t) break;
      w.push({ ...T, sec: Math.min(T.sec, u.t - v) }), v += T.sec;
    }
    const x = Ge(w);
    return u.t >= 300 ? { minutes: Math.round(u.t / 60), tss: x.tss, avgTarget: Math.round(x.if * u.ftp), startedAt: u.startedAt, itemId: u.itemId, best60: u.best60 > 0 ? Math.round(u.best60) : null, complete: u.t >= u.total * 0.95 } : null;
  }
  function i(u) {
    var x;
    const v = a;
    if (!v) return null;
    a = null, v.hud.remove(), (x = v.pip) == null || x.close();
    const w = u ? o(v) : null;
    return w ? v.onFinish(w) : u && t("Ride ended before 5 minutes, so it wasn’t saved."), w;
  }
  function p() {
    var T;
    const u = a;
    if (!u) return;
    const v = e.isRiding(), w = rn(u.w, u.ftp, u.t);
    w.target !== u.lastTarget && w.target > 0 && (e.setTarget(w.target), u.lastTarget = w.target);
    const x = u.live ?? ((T = e.getLivePower) == null ? void 0 : T.call(e)) ?? null;
    for (; v && x !== null && u.sampledTo < Math.floor(u.t); )
      u.sampledTo++, u.samples.push(x), u.sum60 += x, u.samples.length > 60 && (u.sum60 -= u.samples.shift()), u.samples.length === 60 && (u.best60 = Math.max(u.best60, u.sum60 / 60));
    s("w", (L) => {
      L.textContent = String(w.target);
    }), s("left", (L) => {
      L.textContent = `${st(u.total - u.t)} left`;
    }), s("block", (L) => {
      L.textContent = st(w.blockLeft);
    }), s("next", (L) => {
      L.textContent = w.next ? `Next: ${w.next}` : "Last block";
    }), s("paused", (L) => {
      L.hidden = v, L.textContent = u.t === 0 ? "Start pedaling to begin." : "Paused. Start pedaling to resume.";
    }), s("livebox", (L) => {
      L.hidden = x === null;
    }), s("live", (L) => {
      L.textContent = x === null ? "—" : String(Math.round(x));
    }), s("cur", (L) => {
      L.style.left = `${u.t / u.total * 100}%`;
    }), u.views.forEach((L) => L.querySelectorAll(".graph path").forEach((z, I) => z.classList.toggle("done", I < w.index))), u.t >= u.total && i(!0);
  }
  async function d() {
    var w, x;
    const u = a, v = Pn();
    if (!(!u || !v || u.pip)) {
      if (v.window) {
        t("Your Ride Breakaway overlay is already floating and shows the Coach target.");
        return;
      }
      try {
        const T = await v.requestWindow({ width: 340, height: 240 });
        if (a !== u) {
          T.close();
          return;
        }
        u.pip = T;
        const L = T.document.createElement("style");
        L.textContent = Ms, T.document.head.append(L), T.document.title = `${u.w.name}, Breakaway Coach`, T.document.body.innerHTML = on(u.w, u.ftp);
        const z = T.document.body.firstElementChild;
        (w = z.querySelector('[data-k="float"]')) == null || w.remove(), (x = z.querySelector('[data-k="end"]')) == null || x.addEventListener("click", () => i(!0)), u.views.push(z), u.hud.classList.add("floated"), T.addEventListener("pagehide", () => {
          const I = u.views.indexOf(z);
          I > 0 && u.views.splice(I, 1), u.pip = null, u.hud.classList.remove("floated");
        }), p();
      } catch {
        t("Your browser didn’t allow the floating window. The ride panel stays on this page.");
      }
    }
  }
  window.setInterval(() => {
    !a || r || (e.isRiding() && a.t++, p());
  }, 1e3);
  function f(u, v, w, x, T = {}) {
    var $;
    const L = u.workout;
    if (v !== "classic") {
      e.startWorkout ? e.startWorkout({ name: L.name, minutes: L.minutes, ftp: w, mode: v, steps: L.steps }) : e.launchMode(v), t(`${L.name} is paired with ${fe[v]}. Ride as long as the workout says; it counts toward today when you finish.`);
      return;
    }
    i(!1);
    const z = L.steps.reduce((E, N) => E + N.sec, 0);
    e.launchMode("classic"), e.makeRoute(z, !0), e.setMode("target");
    const I = document.createElement("div");
    I.className = "bc5-hud", I.innerHTML = on(L, w), document.body.append(I), a = {
      w: L,
      ftp: w,
      total: z,
      t: 0,
      startedAt: Date.now(),
      lastTarget: -1,
      live: null,
      hud: I,
      views: [I],
      pip: null,
      onFinish: x,
      itemId: u.id,
      samples: [],
      sum60: 0,
      best60: 0,
      sampledTo: 0
    }, ($ = I.querySelector('[data-k="end"]')) == null || $.addEventListener("click", () => i(!0));
    const j = I.querySelector('[data-k="float"]');
    j && kt() && (j.hidden = !1, j.addEventListener("click", () => void d())), p(), T.float && kt() && d();
  }
  return { start: f, runtime: {
    tick(u, v, w, x) {
      r = !0, a && (a.t = Math.min(a.total, a.t + Math.max(0, u)), a.live = x ? v : null, p());
    },
    finish() {
      var L;
      const u = a == null ? void 0 : a.w.name, v = !!(a != null && a.w.custom), w = i(!0);
      if (!w || !u) return null;
      const x = document.createElement("section");
      x.className = "bc5-review", x.dataset.complete = w.complete ? "1" : "0", x.dataset.custom = v ? "1" : "0", x.innerHTML = `<h3>Breakaway Coach</h3><p>${u.replace(/[<>&]/g, "")} saved to today: ${w.minutes} min, ${w.tss} TSS.</p>`;
      const T = (L = n.review) == null ? void 0 : L.call(n, w.itemId);
      return T && x.append(T), x;
    },
    endCoaching() {
      i(!1);
    },
    snapshot() {
      if (!a) return null;
      const u = rn(a.w, a.ftp, a.t);
      return { name: a.w.name, mode: "classic", control: "structured", remaining: st(a.total - a.t), target: u.target, done: a.t >= a.total };
    },
    get mode() {
      return a ? "classic" : null;
    },
    get active() {
      return !!a;
    }
  } };
}
const Y = (e) => String(e ?? "").replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]), oe = (e) => e >= 60 ? `${Math.floor(e / 60)}h${e % 60 ? ` ${String(e % 60).padStart(2, "0")}m` : ""}` : `${e}m`, Es = ["classic", "cyclequest", "pedalkin"];
function Cs(e, t) {
  const n = t.today ?? zn, a = Xa(n());
  let r = !a, s = a ?? Gt(qt(n()), n()), o = /* @__PURE__ */ new Set();
  const i = () => {
    r || Ka(s);
  }, p = Ts(t.bridge, (c) => ee(c), { review: (c) => Dn(c) });
  e.classList.add("bc5"), e.innerHTML = `
  <header class="bc5-bar">
    <div class="brand"><span class="mark" aria-hidden="true"></span>Breakaway Coach</div>
    <div class="goal" data-r="goal"></div>
    <nav class="actions">
      <button type="button" data-a="library">My workouts</button>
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
  const d = document.createElement("div");
  d.className = "bc5-toast", d.setAttribute("role", "status"), d.setAttribute("aria-live", "polite"), document.body.append(d);
  const f = (c) => e.querySelector(`[data-r="${c}"]`), m = f("dialog"), u = bs({ state: () => s, today: n, dialog: m, openDialog: (c) => we(c), commit: (c, l) => Q(c, l), persist: () => i(), toast: (c) => ee(c) });
  function v() {
    const c = n();
    if (e.classList.toggle("in-setup", r), f("setup").hidden = !r, r) {
      An(c), w(c);
      return;
    }
    w(c), z(c), j(c), $(c);
  }
  function w(c) {
    if (r) {
      f("goal").innerHTML = "<span>Let’s build your plan</span>";
      return;
    }
    const l = ct(s.settings, c), h = ia(s.settings, c), k = x(c), S = (g) => {
      const A = te(c, g);
      return A > 1 ? `in ${A} days` : A === 1 ? "tomorrow" : "today";
    }, M = l ? te(c, l.start) : 0;
    f("goal").innerHTML = l ? `<b>${Y(l.name)}</b><span>${M > 0 ? `${M} days to go` : l.end >= c ? "Race day" : "Event complete"}</span>
      ${h && h.id !== l.id ? `<span class="nextev">Next: <span class="pri p-${h.priority}">${h.priority}</span> ${Y(h.name)} ${S(h.start)}</span>` : ""}
      <span>${k ? Y(k.label) : ""}</span><span>FTP ${s.settings.ftp} W</span>` : `<span>FTP ${s.settings.ftp} W</span>`;
  }
  const x = (c) => s.weeks.find((l) => l.start === U(c)), T = (c) => s.items.filter((l) => l.date === c), L = (c) => {
    const l = s.items.filter((M) => M.date >= c && M.date <= O(c, 6) && M.status !== "skipped" && M.status !== "missed"), h = l.reduce((M, g) => {
      var A, R;
      return M + (g.kind === "outside" ? g.actual.minutes : (((A = g.workout) == null ? void 0 : A.minutes) ?? 0) + (((R = g.strength) == null ? void 0 : R.minutes) ?? 0));
    }, 0), k = l.reduce((M, g) => {
      var A;
      return M + (g.kind === "outside" ? g.actual.tss : ((A = g.workout) == null ? void 0 : A.tss) ?? 0);
    }, 0), S = l.filter((M) => M.status === "done").reduce((M, g) => {
      var A, R;
      return M + (((A = g.actual) == null ? void 0 : A.tss) ?? ((R = g.workout) == null ? void 0 : R.tss) ?? 0);
    }, 0);
    return { min: h, tss: k, doneTss: S };
  };
  function z(c) {
    const l = s.weeks, h = l.map((B) => L(B.start).tss), k = Math.max(1, ...h), S = U(c), M = l.map((B, C) => {
      const P = B.phase === "event" ? 100 : Math.max(8, Math.round(h[C] / k * 100)), y = B.start === S ? " current" : "";
      return `<button type="button" class="wk p-${B.phase}${B.recovery ? " rec" : ""}${y}" style="--h:${P}%" data-week="${B.start}"
        title="${Y(B.label)}, week of ${G(B.start)}: ${h[C]} TSS"><span class="sr">${Y(B.label)}</span></button>`;
    }).join(""), g = [];
    let A = 0;
    for (; A < l.length; ) {
      const B = (y) => y.label.startsWith("Recovery after");
      let C = A;
      for (; !B(l[A]) && C + 1 < l.length && l[C + 1].phase === l[A].phase && !B(l[C + 1]); ) C++;
      const P = l[A].label.startsWith("Recovery after") ? "Recover" : ca(l[A].phase);
      g.push(`<span class="ph p-${l[A].label.startsWith("Recovery after") ? "taper" : l[A].phase}" style="grid-column:${A + 1} / ${C + 2}" title="${Y(l[A].label)}">${P}</span>`), A = C + 1;
    }
    const R = ke(s.settings).map((B) => {
      const C = l.findIndex((P) => P.start === U(B.start));
      return C < 0 ? "" : `<span class="evmark p-${B.priority}" style="grid-column:${C + 1}" title="${Y(B.name)} (${B.priority}), ${G(B.start)}">${B.priority}</span>`;
    }).join("");
    f("season").innerHTML = `<div class="marks" style="--n:${l.length}">${R}</div><div class="profile" style="--n:${l.length}">${M}</div><div class="phases" style="--n:${l.length}">${g.join("")}</div>`;
  }
  function I(c, l) {
    const h = c.date < l, k = c.status === "planned" && !h && c.kind !== "event" && c.kind !== "outside", S = c.status !== "planned" ? ` is-${c.status}` : "", M = o.has(c.id) ? " flash" : "", g = c.locked && c.kind !== "event" && c.kind !== "outside" && !he(c) ? '<span class="pin" title="You placed this. Coach won’t change it.">Yours</span>' : "", A = c.status === "done" ? '<span class="tick" aria-label="Done">✓</span>' : c.status === "missed" ? '<span class="miss">Missed</span>' : c.status === "skipped" ? '<span class="miss">Skipped</span>' : "", R = `data-item="${c.id}" ${k ? 'draggable="true"' : ""} tabindex="0"`;
    if (c.kind === "event") return `<div class="card k-event pr-${c.priority ?? "A"}" ${R}><span class="pri p-${c.priority ?? "A"}" title="${$t[c.priority ?? "A"]}">${c.priority ?? "A"}</span><b>${Y(c.eventLabel)}</b></div>`;
    if (c.kind === "outside") {
      const P = c.actual;
      return `<div class="card k-outside${M}" ${R}><b>${Y(P.name)}</b><span class="meta">${oe(P.minutes)}, ${P.tss} TSS</span><span class="src">${P.source === "manual" ? "Outside" : P.source === "strava" ? "Strava" : P.source === "wattbound" ? "Wattbound" : P.source === "survival" ? "Survival" : fe[P.source] ?? "Ride Breakaway"}</span></div>`;
    }
    if (c.kind === "strength") {
      const P = c.strength;
      return `<div class="card k-strength${S}${M}" ${R}><b>Lift: ${Y((P.name.split("— ")[1] ?? P.name).toLowerCase())}</b><span class="meta">${P.minutes}m, ${P.exercises.length} exercises</span>${g}${A}</div>`;
    }
    const B = c.workout, C = Ye(c, s.settings);
    return `<div class="card k-ride z-${B.zone}${S}${M}" ${R}>
      <b>${Y(B.name)}</b><span class="meta">${re[B.zone]}, ${oe(B.minutes)}, ${B.tss} TSS</span>
      ${$e(B, { height: 22, ftp: s.settings.ftp })}
      <span class="foot"><span class="mode m-${C}">${fe[C]}</span>${g}${A}</span></div>`;
  }
  function j(c) {
    var C, P;
    const l = f("cal"), h = l.scrollTop, k = !l.childElementCount, S = U(c), M = ((C = s.weeks[0]) == null ? void 0 : C.start) ?? S, g = [];
    for (let y = O(S, -14); y < M; y = O(y, 7)) g.push({ start: y, phase: "base", phaseWeek: 0, phaseWeeks: 0, recovery: !1, label: "Before your plan" });
    const A = [...g, ...s.weeks.filter((y) => y.start >= O(S, -14))], R = '<div class="row head"><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div><div>Sun</div><div>Week</div></div>', B = A.map((y) => {
      const H = ue(s.settings, y.start), le = [0, 1, 2, 3, 4, 5, 6].map((ne) => {
        const Te = O(y.start, ne), Ft = Re(Te), Hn = Ft.getDate() === 1 || ne === 0 ? G(Te) : String(Ft.getDate());
        return `<div class="day ${[Te === c ? "today" : "", Te < c ? "past" : "", H[ne] === 0 ? "off" : ""].join(" ")}" data-date="${Te}"><span class="num">${Hn}</span>${T(Te).map((qn) => I(qn, c)).join("")}</div>`;
      }).join(""), q = L(y.start);
      return `<div class="row wk-${y.phaseWeek ? y.phase : "pre"}${y.start === S ? " cur" : ""}" data-week-row="${y.start}">${le}
        <div class="sum"><b>${Y(y.label)}</b><span>${oe(q.min)}</span><span>${q.tss} TSS</span>${q.doneTss ? `<span class="done">${q.doneTss} done</span>` : ""}
        ${y.phaseWeek && y.start >= S ? `<button type="button" class="link" data-a="week" data-week="${y.start}">Edit this week</button>` : ""}</div></div>`;
    }).join("");
    l.innerHTML = R + B, k ? (P = l.querySelector(".row.cur")) == null || P.scrollIntoView({ block: "start" }) : l.scrollTop = h;
  }
  function $(c) {
    const l = T(c), h = l.find((y) => y.kind === "ride" && y.status === "planned") ?? l.find((y) => y.kind === "ride" && y.status === "done") ?? l.find((y) => y.kind === "ride"), k = l.find((y) => y.kind === "strength"), S = s.checkIns.find((y) => y.date === c), M = S ? _t(S, s.checkIns) : null, g = M && !(S != null && S.kept) ? jt(h, M) : null, A = s.items.filter((y) => y.status === "missed" && y.date >= O(c, -7) && y.kind !== "strength");
    let R = `<section class="today"><h2>Today, ${se(c)} ${G(c)}</h2>`;
    if (h != null && h.workout) {
      const y = h.workout, H = Ye(h, s.settings);
      R += `<div class="tw z-${y.zone}"><h3>${Y(y.name)}</h3><p class="meta">${re[y.zone]}, ${oe(y.minutes)}, ${y.tss} TSS, IF ${y.if.toFixed(2)}</p>
        ${$e(y, { height: 70, ftpLine: !0, cls: "big", ftp: s.settings.ftp })}<p>${Y(y.summary)}</p>
        ${h.status === "planned" ? `<div class="go">${Pt(h)}
        <button type="button" class="primary" data-a="ride" data-item="${h.id}">Ride in ${fe[H]}</button>
        ${H === "classic" && kt() ? `<label class="chk"><input type="checkbox" data-a="float"${s.settings.floatRide !== !1 ? " checked" : ""}> Float the ride panel on top of other windows</label>` : ""}</div>` : `<p class="state">${h.status === "done" ? "Done. Nice work." : "Skipped"}</p>`}</div>`;
    } else l.some((y) => y.kind === "event") ? R += '<p class="rest">Race day. Eat early, start easy, ride your own pace on the climbs.</p>' : l.some((y) => y.kind === "outside") || (R += '<p class="rest">Rest day. Recovery is where the fitness shows up.</p>');
    k != null && k.strength && (R += `<button type="button" class="liftline" data-item="${k.id}">${Y(k.strength.name)}, ${k.strength.minutes} min${k.status === "done" ? " ✓" : ""}</button>`), R += "</section>";
    const B = s.settings.reassess;
    if (B && !B.dismissed) {
      const y = s.items.find((H) => H.id === B.rampId);
      R += `<section class="reassess"><h2>Coach is reassessing</h2><p>You couldn’t finish several workouts recently, so the plan didn’t fit. Coach eased the next few days and lowered your workout levels${y ? `, and scheduled a ramp test on ${se(y.date)} ${G(y.date)} to re-check your FTP` : ""}.</p>
        <button type="button" class="link" data-a="reassess-ok">Got it</button></section>`;
    }
    const C = za(s, c).slice(0, 2);
    C.length && (R += `<section class="surveys"><h2>How did it feel?</h2>${C.map(Oe).join("")}</section>`), R += '<section class="checkin"><h2>Morning check-in</h2>', M && S ? (R += `<p class="ready r-${M.level}"><b>${M.level === "green" ? "Good to go" : M.level === "yellow" ? "Take it a bit easier" : "Back off today"}</b></p>
        <ul class="why">${M.reasons.map((y) => `<li>${Y(y)}</li>`).join("")}</ul>`, g && h && (R += `<div class="sug"><p>${Y(g.why)}</p><p>Suggested: <b>${Y(g.workout.name)}</b>, ${re[g.workout.zone]} ${oe(g.workout.minutes)}</p>
        <button type="button" class="primary" data-a="accept-sug" data-item="${h.id}">Use the easier ride</button> <button type="button" data-a="dismiss-sug">Keep the plan</button></div>`), R += '<button type="button" class="link" data-a="checkin-edit">Edit today’s numbers</button>') : R += Dt(), R += "</section>", A.length && (R += `<section class="missed"><h2>Missed this week</h2>${A.map((y) => {
      var H;
      return `<div class="mrow"><span>${Y(((H = y.workout) == null ? void 0 : H.name) ?? "")} <small>${se(y.date)}</small></span><button type="button" data-a="resched" data-item="${y.id}">Reschedule</button></div>`;
    }).join("")}</section>`);
    const P = s.changes.slice(0, 8);
    R += `<section class="changes"><h2>Plan changes</h2>${P.length ? `<ol>${P.map((y) => `<li><span class="when">${G(y.date)}</span> ${Y(y.reason)}${y.before !== y.after ? `<span class="ba">${Y(y.before)} <span aria-hidden="true">to</span><span class="sr"> became </span> ${Y(y.after)}</span>` : ""}</li>`).join("")}</ol>` : '<p class="empty">Drag a workout to another day. Coach rebalances the week and explains every change here.</p>'}</section>`, f("side").innerHTML = R;
  }
  let E = !1, N = null;
  const W = "On strava.com: Settings, then My Account, then Download or Delete Your Account, then Request your archive. Strava emails you a link to a ZIP file; drop it here as is.";
  function b(c) {
    const l = c === "setup" ? N : s.settings.baseline;
    return `<div class="hist" data-r="hist-${c}">
      <p class="note">${W} You can also add FIT, GPX or TCX ride files. Everything is read on this computer and never uploaded.</p>
      <label class="drop" data-drop="${c}"><input type="file" data-a="hist-files" data-where="${c}" multiple accept=".zip,.csv,.fit,.gpx,.tcx,.gz">
        <b>Choose your Strava ZIP or ride files</b><span>or drop them here</span></label>
      <p class="hist-status" data-r="hist-status-${c}" role="status">${l ? Fe(l) : ""}</p>
      ${l != null && l.ftpEstimate ? `<button type="button" class="link" data-a="use-ftp" data-where="${c}" data-ftp="${l.ftpEstimate}">Use ${l.ftpEstimate} W as my FTP</button>` : ""}
      ${c === "settings" ? V() : ""}
    </div>`;
  }
  const D = t.bridge.stravaEndpoint;
  let F = null, _ = !1;
  function V() {
    var l, h;
    if (!D) return '<p class="note strava-row">Connect Strava works inside Ride Breakaway.</p>';
    if (!F) return '<p class="note strava-row">Checking Strava…</p>';
    if (!F.configured) return '<p class="note strava-row">Strava connection isn’t set up on this site yet.</p>';
    if (!F.connected) return `<div class="strava-row"><a class="strava-btn" href="${$s(D)}">Connect Strava</a><span class="note">New rides then come in automatically whenever you open Coach.</span></div>`;
    const c = (l = s.settings.strava) == null ? void 0 : l.lastSyncAt;
    return `<div class="strava-row"><span><b>Strava connected${(h = F.athlete) != null && h.firstname ? ` as ${Y(F.athlete.firstname)}` : ""}.</b> ${_ ? "Syncing…" : c ? `Last synced ${new Date(c).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}.` : "Not synced yet."}</span>
      <button type="button" class="link" data-a="strava-sync">Sync now</button><button type="button" class="link" data-a="strava-off">Disconnect</button></div>`;
  }
  function ae() {
    const c = m.open ? m.querySelector('[data-r="hist-settings"]') : null;
    c && (c.outerHTML = b("settings"));
  }
  async function X() {
    D && (F = await sn(D), ae());
  }
  async function Me(c = !1) {
    if (!D || _ || r || (F || (F = await sn(D)), !F.connected)) return;
    const l = s.settings.strava ?? {};
    if (!c && l.lastSyncAt && Date.now() - l.lastSyncAt < 30 * 6e4) return;
    _ = !0, ae();
    const h = n();
    try {
      const k = l.lastActivity ? l.lastActivity - 3600 : Date.now() / 1e3 - 10368e3, { activities: S, more: M } = await ws(D, k), g = S.map((H) => {
        try {
          return ys(H);
        } catch {
          return null;
        }
      }).filter(Boolean);
      let A = [];
      try {
        A = await et();
      } catch {
      }
      const R = bt(A, g);
      (R.added || R.updated) && await Qt(R.rides), s.settings.baseline = Qe(R.rides, s.settings.ftp, h) ?? s.settings.baseline;
      const B = s.items.filter((H) => H.kind === "outside").length, C = La(s, S.map((H) => ({ id: H.id, name: H.name, start: Date.parse(H.start), moving: H.moving, avgWatts: H.avgWatts, weightedWatts: H.weightedWatts })), h), P = Math.max(l.lastActivity ?? 0, ...g.map((H) => Math.floor(H.start / 1e3)));
      s.settings.strava = { lastActivity: P || l.lastActivity, lastSyncAt: M ? 0 : Date.now() }, _ = !1;
      const y = s.items.filter((H) => H.kind === "outside").length - B;
      R.added || y ? Q(C, `Strava: ${R.added} new ride${R.added === 1 ? "" : "s"}${y ? `, ${y} added to your calendar` : ""}.`) : (i(), c && ee("Strava is up to date."), v()), M && Me(!0);
    } catch (k) {
      _ = !1, k.status === 401 ? (F = { configured: !0, connected: !1 }, ee("Strava access ended. Connect again in Plan settings.")) : c && ee(k instanceof Error ? k.message : "Strava sync failed.");
    }
    ae();
  }
  function Fe(c) {
    return [
      `${c.rides.toLocaleString()} rides on file. Last 6 weeks: ${c.weeklyHours} h a week, about ${c.weeklyTss} TSS.`,
      `Fitness (CTL) ${c.ctl}.`,
      c.longestMin ? `Longest recent ride ${oe(c.longestMin)}.` : "",
      c.ftpEstimate ? `Your best 20 minutes suggests an FTP of about ${c.ftpEstimate} W.` : "",
      c.powerShare < 0.5 ? "Most recent rides have no power data, so their load is estimated from time." : ""
    ].filter(Boolean).join(" ");
  }
  async function xt(c, l) {
    var S;
    const h = () => e.querySelector(`[data-r="hist-status-${l}"]`), k = (M) => {
      const g = h();
      g && (g.textContent = M);
    };
    if (c.length)
      try {
        k("Reading your files…");
        const M = await gs(c, (H) => k(`Reading rides: ${H.done} of ${H.total} files…`));
        let g = [];
        try {
          g = await et();
        } catch {
        }
        const A = bt(g, M.rides);
        await Qt(A.rides);
        const R = n(), B = l === "setup" ? Number((S = e.querySelector('form[data-form="setup"] input[name="ftp"]')) == null ? void 0 : S.value) || 250 : s.settings.ftp, C = Qe(A.rides, B, R);
        if (!C) {
          k("No cycling rides were found in those files.");
          return;
        }
        const P = M.errors[0] ? `: ${M.errors[0].replace(/^.*?: /, "")}` : "", y = `${A.added ? `Added ${A.added} ride${A.added === 1 ? "" : "s"}` : "No new rides"}${M.skipped ? ` (${M.skipped} file${M.skipped === 1 ? "" : "s"} skipped${P})` : ""}. `;
        if (l === "setup") {
          N = C;
          const H = e.querySelector('[data-r="hist-setup"]');
          H && (H.outerHTML = b("setup")), k(y + Fe(C));
          const le = e.querySelector('form[data-form="setup"] input[name="ftp"]');
          le && !le.value && C.ftpEstimate && (le.value = String(C.ftpEstimate));
        } else
          s.settings.baseline = C, s = He(s, R), m.open && It(), Q([], `${y}Your plan now builds from your recent training.`), k(y + Fe(C));
      } catch (M) {
        k(M instanceof Error ? M.message : "Those files couldn’t be read.");
      }
  }
  function An(c) {
    const l = s.settings, h = !E, k = h ? Za() : l.ftp, S = (h ? null : ct(l, c)) ?? { name: "", start: "", end: "" }, M = O(c, 7);
    f("setup").innerHTML = `<form class="setup" data-form="setup" novalidate>
      <h2 id="bc5SetupTitle">${E ? "Start a new plan" : "Welcome to Breakaway Coach"}</h2>
      <p class="lede">A few quick questions and Coach builds a training plan that fits your week. You can change any of it later in Plan settings.</p>
      <fieldset><legend>1. What are you training for?</legend>
        <label class="wide">Event name <input name="ename" maxlength="60" placeholder="Your race or big ride" value="${Y(S.name)}"></label>
        <label>First day <input type="date" name="estart" min="${M}" value="${S.start}"></label>
        <label>Last day <span class="opt">(if it’s more than one day)</span><input type="date" name="eend" min="${M}" value="${S.end !== S.start ? S.end : ""}"></label>
        <label class="chk wide"><input type="checkbox" name="noevent"> No event yet. Build fitness over the next 16 weeks.</label>
        <p class="note">This is your A event: the plan is built around it. You can add more events (B and C) later in Plan settings.</p>
      </fieldset>
      <fieldset><legend>2. Your FTP</legend>
        <label>FTP in watts <input type="number" name="ftp" min="80" max="550" placeholder="e.g. 250" value="${k ?? ""}"></label>
        <p class="note">Your functional threshold power. Not sure? Use your best recent estimate and update it later.</p>
      </fieldset>
      <fieldset><legend>3. Time you can train</legend>
        <p class="note">Minutes you can ride each day in a normal week, and which days are rest days.</p>
        ${rt(l.availability)}
        <p class="total" data-r="setup-total"></p>
      </fieldset>
      <fieldset><legend>4. Bring your ride history <span class="opt">(optional)</span></legend>
        <p class="note">With your past rides, Coach starts the plan from your current fitness instead of guessing.</p>
        ${b("setup")}
      </fieldset>
      <p class="err" data-r="setup-err" role="alert"></p>
      <div class="btns"><button type="submit" class="primary">Build my plan</button>${E ? '<button type="button" data-a="setup-cancel">Keep my current plan</button>' : ""}</div>
    </form>`, Be();
  }
  function Be() {
    const c = e.querySelector('form[data-form="setup"]');
    if (!c) return;
    const l = [0, 1, 2, 3, 4, 5, 6].reduce((k, S) => k + Math.max(0, Number(c.elements.namedItem(`a${S}`).value) || 0), 0);
    f("setup-total").textContent = `${oe(l)} a week`, f("setup-err").textContent = "";
    const h = c.elements.namedItem("noevent").checked;
    for (const k of ["ename", "estart", "eend"]) c.elements.namedItem(k).disabled = h;
  }
  function Pt(c) {
    const l = ut(c), h = Ye(c), k = Es.filter((M) => M !== h);
    return `${c.mode && c.mode !== l.mode ? `<p class="pick"><b>You chose ${fe[h]}.</b> Coach’s pick is ${fe[l.mode]}: ${Y(l.why)}</p>` : `<p class="pick"><b>Coach’s pick: ${fe[l.mode]}.</b> ${Y(l.why)}</p>`}<p class="alts-modes">${k.map((M) => `<button type="button" class="link" data-a="mode" data-mode="${M}" data-item="${c.id}">${M === l.mode ? `Back to ${fe[M]}` : `Ride in ${fe[M]} instead`}</button>`).join(" ")}</p>`;
  }
  const Rn = [[1, "Easy"], [2, "Moderate"], [3, "Hard"], [4, "Very hard"], [5, "All out"]], Ln = [["too-hard", "The workout was too hard"], ["tired", "Tired, sick or short on sleep"], ["fuel", "Fueling or hydration"], ["other", "Equipment, time or something else"]];
  function Oe(c) {
    var S, M;
    const l = c.workout, h = he(c), k = h ? (S = c.ramp) != null && S.applied ? `<p class="ramp-res">FTP set to ${s.settings.ftp} W from this test.</p>` : (M = c.ramp) != null && M.ftp ? `<p class="ramp-res">Best minute: <b>${c.ramp.best60} W</b>. New FTP: <b>${c.ramp.ftp} W</b> (now ${s.settings.ftp} W).</p>
        <button type="button" class="primary" data-a="ramp-use" data-item="${c.id}">Use ${c.ramp.ftp} W as my FTP</button>` : `<p class="ramp-res">No power data reached Coach. Enter your best 1-minute power from the test:</p>
        <div class="ramp-manual"><input type="number" min="100" max="1500" placeholder="Watts" data-ramp-input="${c.id}" aria-label="Best 1-minute power in watts"><button type="button" data-a="ramp-manual" data-item="${c.id}">Set FTP</button></div>` : "";
    return `<div class="survey" data-survey="${c.id}">
      <p class="q">${c.completedByRides ? `How did your riding on <b>${se(c.date)} ${G(c.date)}</b> feel?` : `How did <b>${Y(l.name)}</b> feel?`}</p>
      ${k}
      <div class="scale" role="group" aria-label="How hard it felt, 1 easiest to 5 hardest">${Rn.map(([g, A]) => `<button type="button" data-a="feel" data-item="${c.id}" data-rating="${g}"><b>${g}</b><span>${A}</span></button>`).join("")}</div>
      ${h ? "" : `<button type="button" class="link failed" data-a="feel-failed" data-item="${c.id}">I couldn’t finish it</button>
      <div class="why" hidden><p>What got in the way?</p>${Ln.map(([g, A]) => `<button type="button" data-a="feel" data-item="${c.id}" data-rating="failed" data-reason="${g}">${A}</button>`).join("")}</div>`}
    </div>`;
  }
  function At(c) {
    var A, R, B, C, P;
    const l = c.dataset.a, h = c.dataset.item ?? "", k = n(), S = s.items.find((y) => y.id === h);
    if (!S || !l) return !1;
    if (l === "feel-failed") {
      const y = (A = c.closest(".survey")) == null ? void 0 : A.querySelector(".why");
      return y && (y.hidden = !1, (R = y.querySelector("button")) == null || R.focus()), !0;
    }
    if (l === "ramp-use" || l === "ramp-manual") {
      let y = ((B = S.ramp) == null ? void 0 : B.ftp) ?? null;
      if (l === "ramp-manual") {
        const H = Number((P = (C = c.closest(".survey")) == null ? void 0 : C.querySelector("[data-ramp-input]")) == null ? void 0 : P.value);
        if (!(H >= 100 && H <= 1500))
          return ee("Enter your best 1-minute power in watts."), !0;
        S.ramp = { best60: Math.round(H), ftp: Vt(H) }, y = S.ramp.ftp;
      }
      return !y || y < 80 || y > 550 ? (ee("That FTP looks off. Set it in Plan settings instead."), !0) : (s.settings.ftp = y, S.ramp = { ...S.ramp ?? { best60: null, ftp: y }, applied: !0 }, s.settings.reassess && (s.settings.reassess.dismissed = !0), Q([], `FTP set to ${y} W. Every workout target now uses it.`), Rt(), !0);
    }
    if (l !== "feel") return !1;
    const M = c.dataset.rating === "failed" ? "failed" : Number(c.dataset.rating), g = Wa(s, h, { rating: M, reason: c.dataset.reason }, k);
    return m.open && m.querySelector(`[data-survey="${h}"]`) && m.close(), Q(g.changes, g.message || "Thanks."), Rt(), !0;
  }
  function Rt() {
    document.querySelectorAll(".bc5-review [data-survey]").forEach((c) => {
      var h, k;
      const l = s.items.find((S) => S.id === c.dataset.survey);
      l && (c.outerHTML = l.feedback && (!he(l) || (h = l.ramp) != null && h.applied || !l.ramp) ? `<p class="survey-done">Thanks. ${he(l) && ((k = l.ramp) != null && k.applied) ? `FTP is now ${s.settings.ftp} W.` : "Coach will use that for your next workouts."}</p>` : Oe(l));
    });
  }
  function Dn(c) {
    const l = s.items.find((k) => k.id === c);
    if (!(l != null && l.workout)) return null;
    const h = document.createElement("div");
    return h.className = "bc5-survey-host", h.innerHTML = Oe(l), h.addEventListener("click", (k) => {
      const S = k.target.closest("[data-a]");
      S && At(S) && k.preventDefault();
    }), h;
  }
  function Lt(c) {
    !c.workout || e.hidden || we(`<h2>Nice work</h2><p class="meta">${Y(c.workout.name)}, ${se(c.date)} ${G(c.date)}</p>${Oe(c)}
      <p class="note">Coach uses your answer to shape your next workouts. You can also answer later from the sidebar.</p>`);
  }
  function Dt(c, l) {
    const h = l ?? { bodyBattery: 70, sleepScore: 75, hrvStatus: "balanced", feel: 3 };
    return `<form class="ci" data-form="checkin">
      <label>Body Battery <input name="bb" type="number" min="0" max="100" required value="${h.bodyBattery}"></label>
      <label>Sleep score <input name="sleep" type="number" min="0" max="100" required value="${h.sleepScore}"></label>
      <label>HRV status <select name="hrv">${["balanced", "unbalanced", "low", "poor"].map((k) => `<option value="${k}"${k === h.hrvStatus ? " selected" : ""}>${k[0].toUpperCase() + k.slice(1)}</option>`).join("")}</select></label>
      <label>Overnight HRV <input name="hrvms" type="number" min="5" max="250" placeholder="ms" value="${h.hrvMs ?? ""}"></label>
      <label>Resting HR <input name="rhr" type="number" min="25" max="120" placeholder="bpm" value="${h.restingHr ?? ""}"></label>
      <label>How do you feel? <select name="feel">${[[5, "Great"], [4, "Good"], [3, "Normal"], [2, "Below par"], [1, "Awful"]].map(([k, S]) => `<option value="${k}"${k === h.feel ? " selected" : ""}>${S}</option>`).join("")}</select></label>
      <button type="submit" class="primary">Save check-in</button></form>`;
  }
  function we(c) {
    m.innerHTML = `<form method="dialog" class="x"><button aria-label="Close">Close</button></form>${c}`, m.open || m.showModal();
  }
  function Je(c) {
    var H, le;
    const l = s.items.find((q) => q.id === c);
    if (!l) return;
    const h = n(), k = l.status === "planned" && l.date >= h, S = k && l.kind !== "event" ? `<label class="move">Move to <input type="date" data-a="move-date" data-item="${l.id}" min="${h}" value="${l.date}"></label>` : "", M = l.kind === "ride" || l.kind === "strength" ? `<div class="btns">${l.status === "planned" ? `${l.date <= h ? `<button type="button" data-a="done" data-item="${l.id}">Mark done</button>` : ""}<button type="button" data-a="skip" data-item="${l.id}">Skip</button>` : ""}
         ${l.status === "missed" ? `<button type="button" data-a="resched" data-item="${l.id}">Reschedule</button>` : ""}
         ${l.status !== "planned" && l.status !== "missed" ? `<button type="button" data-a="undo" data-item="${l.id}">Set back to planned</button>` : ""}</div>` : "";
    if (l.kind === "strength") {
      const q = l.strength;
      we(`<h2>${Y(q.name)}</h2><p class="meta">${se(l.date)} ${G(l.date)}, ${q.minutes} min. ${Y(q.focus)}.</p>
        <table class="ex"><thead><tr><th>Exercise</th><th>Sets</th><th>Reps</th><th>No gym?</th></tr></thead><tbody>
        ${q.exercises.map((ne) => `<tr><td>${Y(ne.name)}${ne.note ? `<small>${Y(ne.note)}</small>` : ""}</td><td>${ne.sets}</td><td>${Y(ne.reps)}</td><td>${Y(ne.alt)}</td></tr>`).join("")}</tbody></table>
        <p class="note">Lift after your ride on the same day when you can, and keep 2 reps in reserve. Coach won’t move lifting sessions for you.</p>${S}${M}`);
      return;
    }
    if (l.kind !== "ride") {
      const q = l.actual;
      we(`<h2>${Y(l.eventLabel ?? (q == null ? void 0 : q.name))}</h2><p class="meta">${se(l.date)} ${G(l.date)}${q ? `, ${oe(q.minutes)}, ${q.tss} TSS${q.avgPower ? `, ${q.avgPower} W average` : ""}` : ""}</p>
        ${l.kind === "event" ? `<p><span class="pri p-${l.priority ?? "A"}">${l.priority ?? "A"}</span> ${$t[l.priority ?? "A"]}. ${l.priority === "C" ? "Coach trains through it: no hard ride the day before, an easy day after." : l.priority === "B" ? "Coach eases off for two days before it, with openers the day before, and keeps the day after easy." : "The plan builds toward this event and tapers for it."}</p><p class="note">Change or add events in Plan settings.</p>` : ""}
        ${l.kind === "outside" ? `<div class="btns"><button type="button" data-a="delete" data-item="${l.id}">Remove this ride</button></div>` : ""}`);
      return;
    }
    const g = l.workout, A = ue(s.settings, U(l.date))[be(l.date)], R = k ? Gn(g, A) : [];
    let B = 0;
    const C = g.steps.map((q) => {
      const ne = `<tr><td>${Math.floor(B / 60)}:${String(B % 60).padStart(2, "0")}</td><td>${oe(Math.round(q.sec / 60)) || `${q.sec}s`}</td><td>${q.end !== void 0 ? `${Math.round(q.start * s.settings.ftp)}–${Math.round(q.end * s.settings.ftp)}` : q.range ? `${Math.round(q.range[0] * s.settings.ftp)}–${Math.round(q.range[1] * s.settings.ftp)} (aim ${Math.round(q.start * s.settings.ftp)})` : Math.round(q.start * s.settings.ftp)} W</td></tr>`;
      return B += q.sec, ne;
    }).join(""), P = g.custom && ((H = s.settings.library) == null ? void 0 : H.some((q) => q.id === g.sourceId)), y = k && !g.custom && (((le = s.settings.library) == null ? void 0 : le.length) ?? 0) > 0 ? `<button type="button" data-a="wb-for-day" data-date="${l.date}">Use one of my workouts</button>` : "";
    we(`<h2>${Y(g.name)}</h2><p class="meta">${se(l.date)} ${G(l.date)}. ${re[g.zone]}${g.custom ? "" : `, level ${g.level.toFixed(1)}`}, ${oe(g.minutes)}, ${g.tss} TSS, IF ${g.if.toFixed(2)}${g.custom ? ". Your workout; Coach won’t change it." : l.locked ? ". You placed this; Coach won’t change it." : ""}</p>
      ${$e(g, { height: 90, ftpLine: !0, cls: "big", ftp: s.settings.ftp })}<p>${Y(g.summary)}</p>
      <div class="row2">${S}${k ? `<div class="pick-wrap">${Pt(l)}</div>` : ""}</div>
      ${M}
      ${y || P && k ? `<div class="btns">${y}${P && k ? `<button type="button" data-a="wb-edit" data-w="${Y(g.sourceId)}">Edit in My workouts</button>` : ""}</div>` : ""}
      ${R.length ? `<h3>Swap for</h3><div class="alts">${R.map((q, ne) => `<button type="button" class="alt z-${q.zone}" data-a="swap" data-item="${l.id}" data-alt="${ne}"><em>${Ps(g, q)}</em><b>${Y(q.name)}</b><span>${re[q.zone]}, ${oe(q.minutes)}, ${q.tss} TSS</span>${$e(q, { height: 18, ftp: s.settings.ftp })}</button>`).join("")}</div>` : ""}
      <details><summary>Every block</summary><table class="steps"><thead><tr><th>Starts</th><th>Length</th><th>Target</th></tr></thead><tbody>${C}</tbody></table></details>`), m.dataset.alts = JSON.stringify(R);
  }
  function It() {
    const c = s.settings;
    we(`<h2>Plan settings</h2><form data-form="settings" class="settings">
      <fieldset><legend>Your usual week</legend><p class="note">Minutes you can train each day. Leave 0 for days you can’t ride.</p>
      ${rt(c.availability)}
      <p class="total" data-r="avail-total"></p></fieldset>
      <fieldset><legend>Fitness</legend><label>FTP (watts) <input type="number" name="ftp" min="80" max="550" value="${c.ftp}" required></label>
        <div class="ramp-row"><button type="button" data-a="ramp">Schedule a ramp test</button><span class="note">About 25 minutes in Classic. Coach sets your FTP from it.</span></div>
        ${In()}</fieldset>
      <fieldset><legend>Ride history</legend>${b("settings")}</fieldset>
      <fieldset class="events"><legend>Events</legend>
        <p class="note">A: your main goals. The plan builds toward them with a full taper. B: important. A short taper with openers the day before. C: just for fun. Train through it, with an easy day after.</p>
        <div class="evlist" data-r="evlist">${ke(c).map(dn).join("")}</div>
        <button type="button" data-a="add-event">Add an event</button>
      </fieldset>
      <p class="note">Saving rebuilds the plan from today. Workouts you moved or chose, and completed rides, stay as they are.</p>
      <div class="btns"><button type="submit" class="primary">Save and rebuild plan</button></div></form>
      <div class="restart"><h3>Start over</h3><p class="note">Set up a brand-new plan from scratch. Your current plan, check-ins and history on this browser are replaced.</p>
      <button type="button" data-a="restart">Start over with a new plan</button></div>`);
  }
  function In() {
    const c = n(), h = ["endurance", "tempo", "sweetspot", "threshold", "vo2", "anaerobic"].map((k) => {
      var g;
      const S = s.items.find((A) => {
        var R;
        return A.kind === "ride" && ((R = A.workout) == null ? void 0 : R.zone) === k && A.status === "planned" && A.date >= c && !he(A);
      }), M = ((g = s.settings.progress) == null ? void 0 : g[k]) ?? 0;
      return !S && !M ? "" : `<li><span>${re[k]}</span><b>${S ? S.workout.level.toFixed(1) : "—"}</b>${M ? `<small class="${M > 0 ? "up" : "down"}" title="Change from your feedback">${M > 0 ? "+" : ""}${M.toFixed(1)}</small>` : ""}</li>`;
    }).join("");
    return h ? `<div class="levels"><p class="note">Workout levels (1 to 10). Your answers to “How did that feel?” move them; the small number is the change so far.</p><ul>${h}</ul></div>` : "";
  }
  function Nn(c) {
    const l = ue(s.settings, c), h = !!s.settings.weekOverrides[c];
    we(`<h2>Week of ${G(c)}</h2><p class="note">Busy week? Set the time you actually have and Coach re-plans just this week.</p>
      <form data-form="week" data-week="${c}" class="settings">${rt(l)}
      <div class="btns"><button type="submit" class="primary">Re-plan this week</button>${h ? '<button type="button" data-a="week-reset" data-week="' + c + '">Use my usual week</button>' : ""}</div></form>`);
  }
  function Fn() {
    const c = n();
    we(`<h2>Log a ride</h2><p class="note">Outside rides count toward your plan. Rides in Classic, Pedalborne, Spindlkin and Wattbound are added automatically.</p>
      <form data-form="log" class="settings">
        <label>Date <input type="date" name="date" value="${c}" max="${c}" required></label>
        <label>Name <input name="name" placeholder="Saturday group ride" maxlength="60"></label>
        <label>Duration (minutes) <input type="number" name="min" min="10" max="900" required></label>
        <label>Average power (W) <input type="number" name="pw" min="30" max="600" placeholder="optional"></label>
        <label>How hard was it? <select name="rpe">${[[3, "Easy"], [5, "Moderate"], [7, "Hard"], [9, "Very hard"]].map(([l, h]) => `<option value="${l}"${l === 5 ? " selected" : ""}>${h}</option>`).join("")}</select></label>
        <button type="submit" class="primary">Save ride</button></form>`);
  }
  function Q(c, l) {
    o = new Set(c.map((k) => k.itemId)), i(), v();
    const h = c.filter((k) => !k.reason.startsWith("You ")).length;
    ee(l ?? (c.length ? h ? `Plan updated. Coach made ${h} adjustment${h === 1 ? "" : "s"} to keep the week balanced.` : "Plan updated." : "No change.")), window.setTimeout(() => {
      o.clear(), e.querySelectorAll(".flash").forEach((k) => k.classList.remove("flash"));
    }, 2400);
  }
  let Nt = 0;
  function ee(c) {
    const l = d;
    l.textContent = c, l.classList.add("on"), clearTimeout(Nt), Nt = window.setTimeout(() => l.classList.remove("on"), 4200);
  }
  e.addEventListener("click", (c) => {
    var M, g, A, R, B;
    const l = c.target.closest("[data-a],[data-item],[data-week]");
    if (!l) return;
    const h = l.dataset.a, k = l.dataset.item ?? "", S = n();
    if (!(h && At(l))) {
      if (h === "library") {
        r || u.library();
        return;
      }
      if (h === "wb-for-day") {
        u.library(l.dataset.date);
        return;
      }
      if (!(h != null && h.startsWith("wb-") && u.click(l))) {
        switch (h) {
          case "close":
            (M = t.onClose) == null || M.call(t);
            return;
          case "settings":
            r || (It(), X());
            return;
          case "restart": {
            if (l.dataset.armed !== "1") {
              l.dataset.armed = "1", l.textContent = "Click again to replace your plan";
              return;
            }
            E = !0, r = !0, m.close(), v();
            return;
          }
          case "use-ftp": {
            const C = l.dataset.ftp ?? "", P = l.dataset.where === "setup" ? 'form[data-form="setup"]' : 'form[data-form="settings"]', y = e.querySelector(`${P} input[name="ftp"]`);
            y && (y.value = C, y.focus()), ee(l.dataset.where === "setup" ? `FTP set to ${C} W.` : `FTP set to ${C} W. Save to rebuild your plan with it.`);
            return;
          }
          case "strava-sync":
            Me(!0);
            return;
          case "strava-off": {
            if (!D) return;
            if (l.dataset.armed !== "1") {
              l.dataset.armed = "1", l.textContent = "Click again to disconnect";
              return;
            }
            ks(D).then(() => {
              F = { configured: !0, connected: !1 }, s.settings.strava = {}, i(), ae(), ee("Strava disconnected. Rides already imported stay in your history.");
            });
            return;
          }
          case "add-event": {
            const C = e.querySelector('[data-r="evlist"]');
            C && (C.insertAdjacentHTML("beforeend", dn()), (g = C.querySelector('[data-ev-row]:last-child [data-f="name"]')) == null || g.focus());
            return;
          }
          case "remove-event":
            (A = l.closest("[data-ev-row]")) == null || A.remove();
            return;
          case "reassess-ok":
            s.settings.reassess && (s.settings.reassess.dismissed = !0), i(), v();
            return;
          case "ramp": {
            const C = wn(s, O(S, 1), S);
            m.close(), Q(C.changes, C.item ? `Ramp test scheduled for ${se(C.item.date)} ${G(C.item.date)}. Ride it in Classic.` : "No free day in the next 10 days. Free up a day and try again.");
            return;
          }
          case "setup-cancel":
            E = !1, r = !1, v();
            return;
          case "log":
            r || Fn();
            return;
          case "week":
            Nn(l.dataset.week);
            return;
          case "week-reset":
            delete s.settings.weekOverrides[l.dataset.week], s = He(s, ln(S, l.dataset.week)), m.close(), Q([], "This week is back to your usual schedule.");
            return;
          case "ride": {
            const C = s.items.find((P) => P.id === k);
            if (!C) return;
            (R = t.onRideStart) == null || R.call(t), p.start(C, Ye(C, s.settings), s.settings.ftp, (P) => {
              C.status = "done", C.actual = { minutes: P.minutes, tss: P.tss, avgPower: P.avgTarget, source: "classic", name: C.workout.name, startedAt: P.startedAt }, he(C) && (C.ramp = { best60: P.best60, ftp: P.best60 ? Vt(P.best60) : null }), Q([], `${C.workout.name} saved: ${P.minutes} min, ${P.tss} TSS.`), Lt(C);
            }, { float: s.settings.floatRide !== !1 });
            return;
          }
          case "done":
          case "skip":
          case "undo": {
            const C = ka(s, k, h === "done" ? "done" : h === "skip" ? "skipped" : s.items.find((y) => y.id === k).date < S ? "missed" : "planned", S);
            m.close(), Q(C, h === "done" ? "Marked done." : h === "skip" ? "Skipped. The rest of the week is unchanged unless it needed balancing." : "Set back.");
            const P = s.items.find((y) => y.id === k);
            h === "done" && (P != null && P.workout) && !P.feedback && Lt(P);
            return;
          }
          case "resched": {
            const C = Sa(s, k, S);
            m.open && m.close(), Q(C, C.length ? void 0 : "No open day in the next week has room for it. Try moving it yourself.");
            return;
          }
          case "swap": {
            const P = JSON.parse(m.dataset.alts || "[]")[Number(l.dataset.alt)];
            if (!P) return;
            const y = pt(s, k, P, S);
            m.close(), Q(y);
            return;
          }
          case "accept-sug": {
            const C = s.items.find((H) => H.id === k), P = s.checkIns.find((H) => H.date === S);
            if (!C || !P) return;
            const y = jt(C, _t(P, s.checkIns));
            if (!y) return;
            Q(pt(s, k, y.workout, S, "Eased today based on your morning check-in."));
            return;
          }
          case "dismiss-sug": {
            const C = s.checkIns.find((P) => P.date === S);
            C && (C.kept = !0), i(), v();
            return;
          }
          case "checkin-edit": {
            const C = e.querySelector(".checkin");
            C && (C.innerHTML = `<h2>Morning check-in</h2>${Dt(S, s.checkIns.find((P) => P.date === S))}`);
            return;
          }
          case "delete":
            s.items = s.items.filter((C) => C.id !== k), m.close(), Q([], "Ride removed.");
            return;
          case "mode": {
            const C = s.items.find((y) => y.id === k);
            if (!C) return;
            const P = l.dataset.mode;
            C.mode = P === ut(C).mode ? void 0 : P, i(), v(), m.open && Je(C.id);
            return;
          }
          case "move-date":
          case "float":
            return;
        }
        if (l.dataset.week && l.classList.contains("wk")) {
          (B = e.querySelector(`[data-week-row="${l.dataset.week}"]`)) == null || B.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
          return;
        }
        k && !h && Je(k);
      }
    }
  }), e.addEventListener("keydown", (c) => {
    const l = c.target;
    (c.key === "Enter" || c.key === " ") && l.matches(".card[data-item]") && (c.preventDefault(), Je(l.dataset.item));
  }), e.addEventListener("input", (c) => {
    u.input(c.target) || c.target.closest('form[data-form="setup"]') && Be();
  }), e.addEventListener("change", (c) => {
    var k, S;
    const l = c.target;
    if (l.dataset.a === "dayoff") {
      const M = l.closest(".dayslot"), g = M == null ? void 0 : M.querySelector('input[type="number"]');
      M && g && (l.checked ? (Number(g.value) > 0 && (g.dataset.prev = g.value), g.value = "0", g.disabled = !0) : (g.disabled = !1, g.value = g.dataset.prev && Number(g.dataset.prev) > 0 ? g.dataset.prev : "60", g.focus()), M.classList.toggle("is-off", l.checked)), Be();
      return;
    }
    if (l.matches('.dayslot input[type="number"]') && !(Number(l.value) > 0)) {
      const M = (k = l.closest(".dayslot")) == null ? void 0 : k.querySelector('[data-a="dayoff"]');
      M && (M.checked = !0, l.value = "0", l.disabled = !0, (S = l.closest(".dayslot")) == null || S.classList.add("is-off")), Be();
      return;
    }
    if (l.dataset.a === "hist-files") {
      xt(Array.from(l.files ?? []), l.dataset.where), l.value = "";
      return;
    }
    if (l.closest('form[data-form="setup"]')) {
      Be();
      return;
    }
    const h = n();
    if (l.dataset.a === "float") {
      s.settings.floatRide = l.checked, i();
      return;
    }
    if (l.dataset.a === "move-date" && l.value) {
      const M = Yt(s, l.dataset.item, l.value, h);
      m.close(), Q(M);
    }
  }), e.addEventListener("submit", async (c) => {
    const l = c.target;
    if (!l.dataset.form || (c.preventDefault(), u.submit(l, c.submitter))) return;
    const h = new FormData(l), k = (g) => Number(h.get(g)), S = n(), M = (g) => h.get(g) === "" || h.get(g) === null ? void 0 : Number(h.get(g));
    if (l.dataset.form === "setup") {
      const g = (q) => {
        f("setup-err").textContent = q;
      }, A = h.get("noevent") === "on";
      let R = String(h.get("estart") ?? ""), B = String(h.get("eend") ?? "") || R;
      const C = A ? "Fitness block" : String(h.get("ename") ?? "").trim();
      if (A)
        R = O(S, 112), B = R;
      else {
        if (!C) return g("Give your event a name.");
        if (!xe(R)) return g("Pick the first day of your event.");
        if (R < O(S, 7)) return g("Pick an event at least a week away, or choose “No event yet”.");
        if (B < R) return g("The last day can’t be before the first day.");
        if (te(R, B) > 21) return g("Coach plans events up to three weeks long.");
      }
      const P = k("ftp");
      if (!(P >= 80 && P <= 550)) return g("Enter an FTP between 80 and 550 watts.");
      const y = ot(h), H = it(y);
      if (H) return g(H);
      const le = { ...qt(S), ftp: P, availability: y, events: [{ id: `ev-${Date.now().toString(36)}`, name: C, start: R, end: B, miles: 0, climbPerDayFt: 0, priority: "A" }], baseline: N, library: s.settings.library };
      s = Gt(le, S), r = !1, E = !1, N = null, i(), f("cal").innerHTML = "", v(), ee(`Your plan is ready: ${s.weeks.length} weeks to ${C}.`);
      return;
    }
    if (l.dataset.form === "checkin") {
      const g = { date: S, bodyBattery: k("bb"), sleepScore: k("sleep"), hrvStatus: h.get("hrv"), hrvMs: M("hrvms"), restingHr: M("rhr"), feel: k("feel") };
      s.checkIns = [...s.checkIns.filter((A) => A.date !== S), g].slice(-120), i(), v();
      return;
    }
    if (l.dataset.form === "settings") {
      const g = s.settings, A = xs(l);
      if (typeof A == "string") {
        ee(A);
        return;
      }
      const R = ot(h), B = it(R);
      if (B) {
        ee(B);
        return;
      }
      if (g.availability = R, g.ftp = Math.min(550, Math.max(80, k("ftp"))), g.events = A, g.baseline)
        try {
          g.baseline = Qe(await et(), g.ftp, S) ?? g.baseline;
        } catch {
        }
      s = He(s, S), m.close(), Q([], "Plan rebuilt from today. Your moved and completed workouts were kept.");
      return;
    }
    if (l.dataset.form === "week") {
      const g = l.dataset.week, A = ot(h), R = it(A);
      if (R) {
        ee(R);
        return;
      }
      s.settings.weekOverrides[g] = A, s = He(s, ln(S, g)), m.close(), Q([], `Week of ${G(g)} re-planned around your time.`);
      return;
    }
    if (l.dataset.form === "log") {
      const g = Mt(s, { date: String(h.get("date")), minutes: k("min"), avgPower: M("pw"), rpe: k("rpe"), name: String(h.get("name") || "").trim() || void 0 }, S);
      m.close(), Q(g, g.length > 1 ? void 0 : "Ride saved.");
      return;
    }
  }), e.addEventListener("dragstart", (c) => {
    const l = c.target.closest('.card[draggable="true"]');
    !l || !c.dataTransfer || (c.dataTransfer.setData("text/plain", l.dataset.item), c.dataTransfer.effectAllowed = "move", l.classList.add("dragging"), e.classList.add("is-dragging"));
  }), e.addEventListener("dragend", () => {
    e.classList.remove("is-dragging"), e.querySelectorAll(".dragging,.drop").forEach((c) => c.classList.remove("dragging", "drop"));
  }), e.addEventListener("dragover", (c) => {
    var k;
    const l = c.target.closest(".drop");
    if (l && ((k = c.dataTransfer) != null && k.types.includes("Files"))) {
      c.preventDefault(), l.classList.add("over");
      return;
    }
    const h = c.target.closest(".day");
    !h || h.dataset.date < n() || (c.preventDefault(), e.querySelectorAll(".drop").forEach((S) => S !== h && S.classList.remove("drop")), h.classList.add("drop"));
  }), e.addEventListener("drop", (c) => {
    var S, M;
    const l = c.target.closest(".drop");
    if (l && ((S = c.dataTransfer) != null && S.files.length)) {
      c.preventDefault(), l.classList.remove("over"), xt(Array.from(c.dataTransfer.files), l.dataset.drop);
      return;
    }
    const h = c.target.closest(".day"), k = (M = c.dataTransfer) == null ? void 0 : M.getData("text/plain");
    !h || !k || (c.preventDefault(), Q(Yt(s, k, h.dataset.date, n())));
  });
  async function Bn() {
    const c = n();
    if (r) {
      v();
      return;
    }
    Da(s, c);
    try {
      let l = [];
      try {
        l = await t.bridge.getPlatformRides();
      } catch {
      }
      let h = [];
      try {
        h = Ra(localStorage.getItem(Aa));
      } catch {
      }
      const k = s.items.filter((g) => g.kind === "outside").length, S = xa(s, [...l, ...h], c), M = s.items.filter((g) => g.kind === "outside").length - k;
      (M || S.length) && (i(), ee(M ? `Added ${M} ride${M === 1 ? "" : "s"} to your calendar.` : "Updated your rides from Ride Breakaway."));
    } catch {
    }
    i(), v(), Me();
  }
  function Wn(c) {
    ee({
      connected: "Strava connected. Bringing in your rides…",
      denied: "Strava wasn’t connected: access was declined.",
      noactivities: "Strava needs permission to read your activities. Connect again and leave “View data about your activities” checked.",
      expired: "The Strava sign-in took too long. Try Connect Strava again.",
      failed: "Strava didn’t finish connecting. Try again in a minute."
    }[c] ?? "Strava sign-in finished."), c === "connected" && (F = null, s.settings.strava && (s.settings.strava.lastSyncAt = 0), Me(!0));
  }
  return Ss(e), v(), { refresh: Bn, render: v, stravaReturn: Wn, runtime: p.runtime, get state() {
    return s;
  } };
}
const ln = (e, t) => e > t ? e : t, $t = { A: "A: main goal", B: "B: important", C: "C: just for fun" };
function dn(e = {}) {
  const t = e.priority ?? "B";
  return `<div class="evrow" data-ev-row data-id="${Y(e.id ?? "")}" data-miles="${e.miles ?? 0}" data-climb="${e.climbPerDayFt ?? 0}">
    <label class="evname">Event <input data-f="name" maxlength="60" placeholder="Race or big ride" value="${Y(e.name ?? "")}"></label>
    <label>First day <input type="date" data-f="start" value="${e.start ?? ""}"></label>
    <label>Last day <input type="date" data-f="end" value="${e.end && e.end !== e.start ? e.end : ""}"></label>
    <label>Priority <select data-f="pri">${["A", "B", "C"].map((n) => `<option value="${n}"${n === t ? " selected" : ""}>${$t[n]}</option>`).join("")}</select></label>
    <button type="button" class="link" data-a="remove-event">Remove</button>
  </div>`;
}
function xs(e) {
  const t = [];
  for (const a of Array.from(e.querySelectorAll("[data-ev-row]"))) {
    const r = (d) => {
      var f;
      return (((f = a.querySelector(`[data-f="${d}"]`)) == null ? void 0 : f.value) ?? "").trim();
    }, s = r("name"), o = r("start"), i = r("end") || o, p = r("pri");
    if (!(!s && !o)) {
      if (!s) return "Give every event a name.";
      if (!xe(o)) return `Pick the first day for ${s}.`;
      if (i < o) return `${s}: the last day can’t be before the first day.`;
      if (te(o, i) > 21) return `${s}: Coach plans events up to three weeks long.`;
      t.push({
        id: a.dataset.id || `ev-${Date.now().toString(36)}-${t.length}`,
        name: s,
        start: o,
        end: i,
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
function rt(e) {
  return `<div class="avail">${Yn.map((t, n) => {
    const a = !(e[n] > 0);
    return `<div class="dayslot${a ? " is-off" : ""}"><label>${t}<input type="number" name="a${n}" min="0" max="480" step="15" value="${a ? 0 : e[n]}"${a ? " disabled" : ""} data-prev="${a ? 60 : e[n]}" aria-label="${t} minutes"></label>
      <label class="off" title="Rest day: no rides or lifting"><input type="checkbox" data-a="dayoff" data-day="${n}"${a ? " checked" : ""} aria-label="${t} is a rest day"> Off</label></div>`;
  }).join("")}</div><p class="note rest-rule">Tick Off for your rest days (at least one a week). Coach never schedules rides or lifting on them.</p>`;
}
const ot = (e) => [0, 1, 2, 3, 4, 5, 6].map((t) => Math.max(0, Math.min(480, Number(e.get(`a${t}`)) || 0)));
function it(e) {
  return e.some((t) => t < 30) ? e.filter((t) => t >= 30).length < 2 ? "Coach needs at least two days with 30 minutes or more." : "" : "Pick at least one rest day. No one should train seven days a week.";
}
function Ps(e, t) {
  return t.zone !== e.zone ? t.zone === "recovery" ? "Recovery spin" : `${re[t.zone]} instead` : t.minutes < e.minutes ? `${e.minutes - t.minutes} min shorter` : t.minutes > e.minutes ? `${t.minutes - e.minutes} min longer` : t.level < e.level ? "Easier" : "Harder";
}
const cn = "https://fonts.googleapis.com/css2?family=Barlow+Semi+Condensed:wght@500;600;700&family=Barlow:wght@400;500;600&display=swap";
function Rs(e, t = {}) {
  if (!document.querySelector(`link[href="${cn}"]`)) {
    const d = document.createElement("link");
    d.rel = "stylesheet", d.href = cn, document.head.append(d);
  }
  const n = document.createElement("div");
  n.id = "breakawayCoachScreen", n.hidden = !0, n.setAttribute("role", "region"), n.setAttribute("aria-label", "Breakaway Coach"), document.body.append(n);
  const a = () => {
    n.hidden = !0, document.body.classList.remove("coach-planning");
  }, r = Cs(n, { bridge: e, onClose: t.openOnMount ? void 0 : a, onRideStart: t.openOnMount ? void 0 : a }), s = () => {
    n.hidden = !1, document.body.classList.add("coach-planning"), r.refresh();
  };
  document.addEventListener("click", (d) => {
    d.target instanceof Element && d.target.closest("#openBreakawayCoach") && s();
  }), document.addEventListener("keydown", (d) => {
    d.key === "Escape" && !n.hidden && !n.querySelector("dialog[open]") && !t.openOnMount && a();
  }), t.openOnMount && s();
  const o = new URLSearchParams(location.search), i = o.get("strava");
  i && (o.delete("strava"), history.replaceState(history.state, "", location.pathname + (o.toString() ? `?${o}` : "") + location.hash), t.openOnMount || s(), r.stravaReturn(i));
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
  Rs as mountCoach
};
