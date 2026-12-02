const ft = (e) => String(e).padStart(2, "0"), Ce = (e) => `${e.getFullYear()}-${ft(e.getMonth() + 1)}-${ft(e.getDate())}`, ve = (e) => {
  const [t, n, s] = e.split("-").map(Number);
  return new Date(t, n - 1, s, 12);
}, W = (e, t) => {
  const n = ve(e);
  return n.setDate(n.getDate() + t), Ce(n);
}, le = (e) => (ve(e).getDay() + 6) % 7, O = (e) => W(e, -le(e)), J = (e, t) => Math.round((ve(t).getTime() - ve(e).getTime()) / 864e5), ln = () => Ce(/* @__PURE__ */ new Date()), at = (e) => typeof e == "string" && /^\d{4}-\d{2}-\d{2}$/.test(e), dn = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], Ht = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], _ = (e) => {
  const t = ve(e);
  return `${dn[t.getMonth()]} ${t.getDate()}`;
}, Me = (e) => Ht[le(e)], un = Ht, pn = {
  recovery: ["Mirror Pond", "Drake Park", "Shevlin", "Riverbend", "Farewell Bend"],
  endurance: ["Deschutes", "Tumalo", "Skyliners", "Elk Lake", "Sparks Lake", "Todd Lake", "Crane Prairie", "Wickiup"],
  tempo: ["Pilot Butte", "Awbrey", "Phil’s", "Shevlin Loop", "Lava Lands", "Cline Falls"],
  sweetspot: ["Bachelor", "Broken Top", "Tam McArthur", "Tumalo Mountain", "Ball Butte", "Paulina Peak"],
  threshold: ["Smith Rock", "Newberry", "McKenzie Pass", "Santiam", "Sisters", "Dee Wright"],
  vo2: ["Black Butte", "Three Fingered Jack", "Lava Butte", "Mt. Washington", "Belknap"],
  anaerobic: ["Misery Ridge", "Monkey Face", "Asterisk Pass"]
}, ce = {
  recovery: "Recovery",
  endurance: "Endurance",
  tempo: "Tempo",
  sweetspot: "Sweet Spot",
  threshold: "Threshold",
  vo2: "VO2 Max",
  anaerobic: "Anaerobic"
}, fn = ["sweetspot", "threshold", "vo2", "anaerobic"], Ae = (e) => fn.includes(e), Ge = (e, t, n) => Math.max(t, Math.min(n, e)), We = (e, t = 2) => Math.round(e * 10 ** t) / 10 ** t;
function zt(e) {
  let t = 0, n = 0;
  for (const r of e) {
    const a = r.start, i = r.end ?? r.start, c = r.end === void 0 ? 1 : 8;
    let u = 0;
    for (let p = 0; p < c; p++) {
      const m = a + (i - a) * ((p + 0.5) / c);
      u += m ** 4;
    }
    n += u / c * r.sec, t += r.sec;
  }
  const s = t ? (n / t) ** 0.25 : 0;
  return { seconds: t, if: We(s), tss: Math.round(t / 3600 * s * s * 100) };
}
function mn(e, t, n) {
  const s = Ge(t, 1, 10);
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
function hn(e, t, n, s = 0) {
  const r = pn[e];
  return r[(Math.round(t / 15) + n + s) % r.length];
}
function V(e, t, n, s = {}) {
  t = Ge(Math.round(t / 5) * 5, 20, 360), n = We(Ge(n, 1, 10), 1);
  const r = s.variant ?? "standard", a = [], i = t >= 45 ? 10 : 5, c = t >= 45 ? 5 : 3;
  let u = t - i - c;
  a.push({ sec: i * 60, start: 0.45, end: 0.7 });
  let p = "";
  if (s.opener) {
    const f = u - 9;
    a.push({ sec: Math.max(0, f) * 60, start: 0.65 });
    for (let k = 0; k < 3; k++)
      a.push({ sec: 60, start: 1.15 }), a.push({ sec: 120, start: 0.55 });
    p = "Easy spin with 3 × 1 min openers to wake the legs up before race day.";
  } else if (e === "recovery")
    a.push({ sec: u * 60, start: 0.5 }), p = "Very easy spinning to help you absorb recent training. Keep it conversational.";
  else if (e === "endurance") {
    const f = 0.63 + n * 7e-3;
    if (n >= 4 && u >= 60) {
      const k = Math.floor(u / 30);
      for (let E = 0; E < k; E++)
        a.push({ sec: 1560, start: f }), a.push({ sec: 240, start: 0.82 });
      const $ = u - k * 30;
      $ > 0 && a.push({ sec: $ * 60, start: f }), p = `Steady aerobic riding at ${Math.round(f * 100)}% with short tempo surges every 30 minutes to build durability.`;
    } else
      a.push({ sec: u * 60, start: f }), p = `Steady aerobic riding at ${Math.round(f * 100)}% FTP. Smooth pedaling, fuel early.`;
  } else {
    const f = mn(e, n, r);
    f.work = e === "vo2" ? Math.round(f.work * 2) / 2 : e === "anaerobic" ? Math.round(f.work * 4) / 4 : Math.round(f.work), f.rest = e === "vo2" ? f.work : f.rest, f.work > u && (f.work = Math.floor(u));
    const k = f.work + f.rest;
    let $ = Math.max(1, Math.floor((u + f.rest) / k));
    $ = Math.max(1, Math.min($, Math.floor(f.maxWork / f.work)));
    for (let D = 0; D < $; D++) {
      if (r === "overunder" && e === "threshold") {
        const L = Math.max(1, Math.round(f.work / 3));
        for (let F = 0; F < L; F++)
          a.push({ sec: 120, start: 0.95 }), a.push({ sec: 60, start: 1.05 });
      } else
        a.push({ sec: Math.round(f.work * 60), start: We(f.on) });
      D < $ - 1 && a.push({ sec: Math.round(f.rest * 60), start: f.off });
    }
    const E = a.slice(1).reduce((D, L) => D + L.sec, 0) / 60, b = u - E;
    b >= 1 && a.push({ sec: Math.round(b * 60), start: 0.65 });
    const I = f.work < 1 ? `${Math.round(f.work * 60)} sec` : `${We(f.work, 1)} min`;
    p = `${$} × ${I} ${f.label} at ${Math.round(f.on * 100)}% FTP` + (b >= 5 ? `, finishing with ${Math.round(b)} min endurance.` : ".");
  }
  a.push({ sec: c * 60, start: 0.65, end: 0.45 }), u = 0;
  const m = zt(a), l = s.opener ? "Starting Line" : hn(e, t, Math.floor(n), r === "standard" ? 0 : 3);
  return {
    id: `${e}-${t}-${n}-${r}${s.opener ? "-op" : ""}`,
    name: l,
    zone: e,
    level: n,
    minutes: Math.round(m.seconds / 60),
    steps: a,
    if: m.if,
    tss: m.tss,
    summary: p
  };
}
function gn(e, t) {
  const n = [], s = (r) => {
    !n.some((a) => a.id === r.id) && r.id !== e.id && n.push(r);
  };
  return s(V(e.zone, e.minutes, e.level - 1)), s(V(e.zone, e.minutes, e.level + 1)), e.minutes > 45 && s(V(e.zone, e.minutes - 30, e.level)), e.minutes + 30 <= Math.max(t, e.minutes) && s(V(e.zone, e.minutes + 30, e.level)), Ae(e.zone) && s(V("endurance", e.minutes, 3)), s(V("recovery", Math.min(60, e.minutes), 1)), n;
}
const vn = (e, t, n) => {
  let s = 0;
  for (const r of e.steps) {
    if (n < s + r.sec) {
      const a = r.end === void 0 ? r.start : r.start + (r.end - r.start) * ((n - s) / r.sec);
      return Math.round(a * t);
    }
    s += r.sec;
  }
  return 0;
}, yn = {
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
}, bn = {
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
}, wn = {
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
}, kn = {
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
function $n(e, t, n) {
  return e === "event" || e === "taper" || n <= 2 ? 0 : t ? e === "base" ? 1 : 0 : e === "base" ? 2 : 1;
}
function mt(e, t) {
  return e === "base" ? t % 2 === 0 ? yn : bn : e === "build" ? wn : kn;
}
function Ze(e, t) {
  const s = (e.movingSeconds && e.movingSeconds > 0 ? e.movingSeconds : e.duration) / 3600, r = e.source && e.source !== "CSV", a = e.weightedPower ?? (r && e.avgPower ? e.avgPower * 1.05 : null);
  if (a && a > 30) {
    const i = Math.min(1.2, a / t);
    return { tss: Math.round(s * i * i * 100), estimated: !1 };
  }
  return { tss: Math.round(s * 50), estimated: !0 };
}
function Sn(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const s of e) {
    const r = Ce(new Date(s.start));
    n.set(r, (n.get(r) ?? 0) + Ze(s, t).tss);
  }
  return n;
}
function Mn(e, t, n = 365) {
  let s = 0, r = 0;
  const a = 1 - Math.exp(-1 / 42), i = 1 - Math.exp(-1 / 7);
  for (let c = n; c >= 0; c--) {
    const u = e.get(W(t, -c)) ?? 0;
    s += (u - s) * a, r += (u - r) * i;
  }
  return { ctl: Math.round(s), atl: Math.round(r) };
}
function Oe(e, t, n) {
  const s = (/* @__PURE__ */ new Date(W(n, 1) + "T00:00:00")).getTime(), r = e.filter((b) => b.start < s);
  if (!r.length) return null;
  const a = Sn(r, t), { ctl: i, atl: c } = Mn(a, n), u = (b) => s - b * 864e5, p = r.filter((b) => b.start >= u(56)), m = r.filter((b) => b.start >= u(42)), l = Math.round(m.reduce((b, I) => b + I.duration, 0) / 3600 / 6 * 10) / 10, f = Math.round(m.reduce((b, I) => b + Ze(I, t).tss, 0) / 6), k = Math.round(Math.max(0, ...p.map((b) => (b.movingSeconds ?? b.duration) / 60))), $ = Math.max(0, ...r.filter((b) => b.start >= u(120)).map((b) => b.best20minWatts ?? 0)), E = p.filter((b) => !Ze(b, t).estimated).length;
  return {
    asOf: n,
    rides: r.length,
    recentRides: p.length,
    weeklyHours: l,
    weeklyTss: f,
    ctl: i,
    atl: c,
    longestMin: k,
    ftpEstimate: $ > 100 ? Math.round($ * 0.95) : null,
    powerShare: p.length ? Math.round(E / p.length * 100) / 100 : 0
  };
}
const Tn = (e) => e ? Math.max(-1.5, Math.min(2, (e.ctl - 45) / 15)) : 0;
function xn(e, t) {
  if (!e || t > 5) return null;
  const n = Math.max(e.weeklyTss, e.ctl * 7, 150);
  return Math.round(n * 1.08 ** (t + 1));
}
function En(e, t) {
  return !e || t > 5 ? null : Math.round(Math.max(90, e.longestMin) * 1.12 ** (t + 1) / 5) * 5;
}
function oe(e) {
  var n;
  return ((n = e.events) != null && n.length ? e.events : e.event ? [e.event] : []).map((s, r) => ({ ...s, id: s.id || `ev-${r + 1}-${s.start}`, priority: s.priority ?? "A", end: s.end && s.end >= s.start ? s.end : s.start })).sort((s, r) => s.start.localeCompare(r.start));
}
const Cn = (e) => oe(e).filter((t) => t.priority === "A");
function Xe(e, t) {
  const n = Cn(e);
  return n.find((s) => s.end >= t) ?? n.at(-1) ?? oe(e)[0];
}
const An = (e, t) => oe(e).find((n) => n.end >= t);
function Ln(e, t = !1) {
  const n = e >= 1 ? 1 : 0;
  let s = e - n;
  if (t) {
    const i = Math.min(5, Math.ceil(s * 0.4));
    let c = s - i, u = 0;
    return c > 8 && (u = c - 8, c = 8), [["base", u], ["build", c], ["specialty", i], ["taper", n]];
  }
  const r = Math.min(5, Math.max(0, Math.ceil(s * 0.25)));
  s -= r;
  const a = Math.min(8, Math.max(0, Math.ceil(s * 0.45)));
  return s -= a, [["base", s], ["build", a], ["specialty", r], ["taper", n]];
}
function Pn(e, t) {
  const n = [];
  let s = O(e);
  const r = t.filter((a) => a.priority === "A" && a.end >= e);
  return r.forEach((a, i) => {
    const c = O(a.start), u = Math.max(0, Math.round(J(s, c) / 7));
    for (const [m, l] of Ln(u, i > 0))
      for (let f = 1; f <= l; f++) {
        const k = m !== "taper" && f % 4 === 0 && !(m === "specialty" && f === l);
        n.push({ start: s, phase: m, phaseWeek: f, phaseWeeks: l, recovery: k, label: Dn(m, f, l, k), eventId: a.id }), s = W(s, 7);
      }
    for (let m = c; m <= O(a.end); m = W(m, 7))
      n.some((l) => l.start === m) || n.push({ start: m, phase: "event", phaseWeek: 1, phaseWeeks: 1, recovery: !1, label: `${a.name} week`, eventId: a.id });
    s = W(O(a.end), 7);
    const p = r[i + 1];
    p && J(s, O(p.start)) >= 14 && (n.push({ start: s, phase: "base", phaseWeek: 1, phaseWeeks: 1, recovery: !0, label: `Recovery after ${a.name}`, eventId: p.id }), s = W(s, 7));
  }), n;
}
const qt = { base: "Base", build: "Build", specialty: "Specialty", taper: "Taper", event: "Race" }, Rn = (e) => qt[e];
function Dn(e, t, n, s) {
  return e === "taper" ? "Taper week" : `${qt[e]} ${t} of ${n}${s ? ", recovery" : ""}`;
}
const re = (e, t) => e.weekOverrides[t] ?? e.availability;
function In(e) {
  if (e.phase === "taper" || e.phase === "event") return 3;
  const t = e.phaseWeek - 1 - Math.floor((e.phaseWeek - 1) / 4), s = (e.phase === "base" ? 1.5 : e.phase === "build" ? 3 : 4.5) + t * (e.phase === "base" ? 0.6 : 0.8);
  return Math.min(9.5, e.recovery ? s - 1.5 : s);
}
function Bn(e) {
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
const Ot = (e) => e.includes("overunder") ? { variant: "overunder" } : e.includes("climb") ? { variant: "climb" } : void 0;
let Wn = 0;
const st = (e, t) => `${t}-${e}-${(++Wn).toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
function he(e, t, n, s, r, a) {
  return { id: st(e, "ride"), date: e, plannedDate: e, kind: "ride", role: t, plannedRole: t, workout: V(n, s, r, a), status: "planned", locked: !1 };
}
function Fn(e, t, n) {
  const s = re(t, e.start), r = [0, 1, 2, 3, 4, 5, 6].map((M) => W(e.start, M));
  if (e.phase === "event") return Nn(e, t, r, s, oe(t).find((M) => M.id === e.eventId) ?? Xe(t, e.start));
  let a = [0, 1, 2, 3, 4, 5, 6].filter((M) => s[M] >= 30);
  if (a.length === 7) {
    const M = a.reduce((R, N) => s[N] < s[R] ? N : R, 0);
    a = a.filter((R) => R !== M);
  }
  if (!a.length) return [];
  const i = e.recovery ? 0.65 : e.phase === "taper" ? 0.6 : 1, c = Math.max(1, Math.min(9.5, In(e) + (e.phase === "taper" ? 0 : Tn(t.baseline)))), u = a.reduce((M, R) => M + s[R], 0), p = a.filter((M) => M >= 5), m = p.length ? p : a, l = a.length >= 3 && Math.max(...m.map((M) => s[M])) >= 90 ? m.reduce((M, R) => s[R] > s[M] ? R : M) : -1;
  let f = e.recovery ? 0 : e.phase === "taper" ? 1 : 2;
  !e.recovery && (e.phase === "build" || e.phase === "specialty") && a.length >= 5 && u >= 420 && (f = 3), f = Math.min(f, a.filter((M) => M !== l).length);
  const k = [], $ = a.filter((M) => M !== l && s[M] >= 45).sort((M, R) => E(R) - E(M));
  function E(M) {
    return s[M] - (l >= 0 && M === l + 1 ? 60 : 0) - (M === 0 ? 10 : 0);
  }
  for (const M of $) {
    if (k.length >= f) break;
    k.some((R) => Math.abs(R - M) === 1) || k.push(M);
  }
  k.sort((M, R) => M - R);
  const b = Bn(e), I = [], D = /* @__PURE__ */ new Map();
  if (k.forEach((M, R) => {
    const N = b[R % b.length], j = he(r[M], "key", N.zone, Math.min(s[M], N.cap) * i, c, N.opts);
    D.set(M, j);
  }), l >= 0) {
    const M = "endurance", R = e.phase === "base" ? 3 : e.phase === "build" ? 5 : 6;
    D.set(l, he(r[l], "long", M, Math.min(s[l], 300) * i, e.recovery ? 2 : R));
  }
  for (const M of a) {
    if (D.has(M)) continue;
    const R = k.includes(M - 1), N = (e.recovery || R) && R ? "recovery" : "endurance";
    D.set(M, he(r[M], N === "recovery" ? "recovery" : "easy", N, Math.min(s[M], 75) * i, 2));
  }
  const L = $n(e.phase, e.recovery, n), F = [], z = mt(e.phase, e.phaseWeek % 2), q = (M) => {
    const R = D.get(M), N = s[M] - z.minutes;
    return k.includes(M) || M === l ? N >= 60 : N >= 0 || R !== void 0 && N >= -15;
  }, de = [...k, ...a.filter((M) => !k.includes(M) && M !== l), l];
  for (const M of de) {
    if (F.length >= L) break;
    M < 0 || !q(M) || k.includes(M + 1) || F.some((R) => Math.abs(R - M) <= 1) || F.push(M);
  }
  return F.forEach((M, R) => {
    const N = mt(e.phase, R + e.phaseWeek % 2);
    I.push({ id: st(r[M], "str"), date: r[M], plannedDate: r[M], kind: "strength", role: "easy", strength: N, status: "planned", locked: !1 });
    const j = D.get(M);
    if (j != null && j.workout) {
      const $e = s[M] - N.minutes;
      $e < 30 ? D.delete(M) : $e < j.workout.minutes && (j.workout = V(j.workout.zone, $e, j.workout.level, Ot(j.workout.id)));
    }
  }), [...D.values(), ...I].sort((M, R) => M.date.localeCompare(R.date));
}
function Nn(e, t, n, s, r) {
  const a = [], { start: i, end: c } = r, u = (l) => s[l] >= 30, p = (l) => J(l, i), m = [1, 2].map((l) => n.findIndex((f) => p(f) === l)).find((l) => l >= 0 && u(l)) ?? -1;
  return n.forEach((l, f) => {
    if (l >= i && l <= c) {
      a.push(_t(r, l));
      return;
    }
    if (l > c || !u(f)) return;
    const k = Math.min(s[f], 60);
    f === m ? a.push(he(l, "opener", "endurance", 40, 2, { opener: !0 })) : p(l) === 3 && m !== f + 1 ? a.push(he(l, "key", "vo2", Math.min(k, 50), 2)) : p(l) >= 4 && a.push(he(l, "easy", "endurance", Math.min(k, 45), 2));
  }), a;
}
function _t(e, t) {
  const s = J(e.start, e.end) + 1 > 1 ? `${e.name}, day ${J(e.start, t) + 1}` : e.name;
  return { id: st(t, "evt"), date: t, plannedDate: t, kind: "event", role: "key", eventLabel: s, eventId: e.id, priority: e.priority, status: "planned", locked: !0 };
}
function Hn(e, t, n) {
  let s = e;
  const r = (u) => u.kind === "ride" && !!u.workout && ["sweetspot", "threshold", "vo2", "anaerobic"].includes(u.workout.zone), a = (u) => s.filter((p) => p.date === u && p.kind === "ride"), i = (u, p, m, l) => {
    for (const f of a(u))
      l && !r(f) || (f.workout = V(p, Math.min(m, f.workout.minutes), p === "recovery" ? 1 : 2), f.role = p === "recovery" ? "recovery" : "easy");
  }, c = (u) => {
    s = s.filter((p) => !(p.date === u && p.kind === "strength"));
  };
  for (const u of oe(t).filter((p) => p.priority !== "A" && p.end >= n)) {
    for (let l = u.start; l <= u.end; l = W(l, 1))
      l < n || s.some((f) => f.date === l && f.kind === "event") || (s = s.filter((f) => !(f.date === l && (f.kind === "ride" || f.kind === "strength"))), s.push(_t(u, l)));
    const p = W(u.start, -1), m = W(u.end, 1);
    if (c(p), c(m), u.priority === "B") {
      for (const l of a(p))
        l.workout = V("endurance", 40, 2, { opener: !0 }), l.role = "opener";
      i(W(u.start, -2), "endurance", 60, !0);
    } else
      i(p, "endurance", 60, !0);
    i(m, "recovery", 45, !1);
  }
  return s.sort((u, p) => u.date.localeCompare(p.date));
}
function zn(e, t, n) {
  if (n < 0) return;
  const s = e.filter((u) => u.kind === "ride" && u.workout && u.role !== "opener"), r = En(t.baseline, n), a = (u, p) => {
    const m = u.workout;
    p < m.minutes && (u.workout = V(m.zone, p, m.level, Ot(m.id)));
  };
  if (r)
    for (const u of s) u.role === "long" && a(u, r);
  const i = xn(t.baseline, n);
  if (!i) return;
  const c = () => s.reduce((u, p) => u + p.workout.tss, 0);
  for (const u of [["easy", "recovery", "long"], ["key"]]) {
    const p = c() - i;
    if (p <= 0) return;
    const m = s.filter((k) => u.includes(k.role)), l = m.reduce((k, $) => k + $.workout.tss, 0);
    if (!l) continue;
    const f = Math.max(0.45, 1 - p / l);
    for (const k of m) a(k, Math.max(k.role === "key" ? 45 : 30, Math.round(k.workout.minutes * f / 5) * 5));
  }
}
function Yt(e, t) {
  const n = oe(e), s = Pn(e.planStart, n), r = O(t);
  let a = [];
  for (const i of s) {
    if (i.start < r) continue;
    const c = n.find((m) => m.id === i.eventId), u = c ? Math.round(J(i.start, O(c.start)) / 7) : 99, p = Fn(i, e, u).filter((m) => m.date >= t || m.kind === "event");
    e.baseline && i.phase !== "event" && zn(p, e, Math.round(J(O(e.baseline.asOf), i.start) / 7)), a.push(...p);
  }
  return a = Hn(a, e, t), { weeks: s, items: a };
}
function qn(e, t) {
  const { weeks: n, items: s } = Yt(e, e.planStart > t ? e.planStart : t);
  return { version: 5, settings: e, weeks: n, items: s, checkIns: [], changes: [] };
}
function xe(e, t) {
  const n = e.items.filter((i) => i.date < t || i.kind !== "event" && (i.locked || i.status === "done" || i.kind === "outside")), { weeks: s, items: r } = Yt(e.settings, t), a = r.filter((i) => i.kind === "event" ? !n.some((c) => c.kind === "event" && c.date === i.date) : !n.some((c) => c.date === i.date && c.locked && (c.kind === i.kind || c.kind === "outside" && i.kind === "ride")));
  return { ...e, weeks: s, items: [...n, ...a].sort((i, c) => i.date.localeCompare(c.date)) };
}
const On = { id: "ev-otgg-2027", name: "Oregon Trail Gravel Grinder", start: "2027-07-07", end: "2027-07-11", miles: 300, climbPerDayFt: 4e3, priority: "A" }, ht = { name: "Stage race", start: "2027-06-11" }, gt = (e) => ({
  ftp: 280,
  // Mon off, Tue 75, Wed 60, Thu 75, Fri off, Sat 150, Sun 120 → 8 h max
  availability: [0, 75, 60, 75, 0, 150, 120],
  weekOverrides: {},
  // A neutral starting goal; first-time setup asks for the real one.
  events: [{ id: "ev-goal", name: "My goal event", start: W(e, 112), end: W(e, 112), miles: 0, climbPerDayFt: 0, priority: "A" }],
  planStart: e
}), te = { classic: "Classic", cyclequest: "Cycle Quest", pedalkin: "Spindlkin" };
function Ke(e) {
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
const Ie = (e, t) => e.mode ?? Ke(e).mode, Z = (e) => {
  if (e.kind === "strength") return e.strength.name;
  if (e.kind === "event") return e.eventLabel ?? "Event";
  if (e.kind === "outside") return `${e.actual.name} (${e.actual.minutes} min)`;
  const t = e.workout;
  return `${t.name} (${ce[t.zone]}, ${t.minutes} min)`;
};
function ye(e) {
  if (e.status === "skipped" || e.status === "missed") return !1;
  if (e.kind === "event") return !0;
  if (e.kind === "outside") {
    const t = e.actual;
    return Math.sqrt(t.tss / (t.minutes / 60) / 100) >= 0.85 || t.tss >= 150;
  }
  return e.kind === "ride" && !!e.workout && Ae(e.workout.zone);
}
const be = (e, t) => e.items.filter((n) => n.date === t && (n.kind === "ride" || n.kind === "outside" || n.kind === "event") && n.status !== "skipped"), ae = (e, t) => be(e, t).some(ye), vt = (e, t) => !e.locked && e.status === "planned" && e.date >= t && e.kind === "ride";
function se(e, t, n, s) {
  const r = { itemId: t.id, date: t.date, before: n, after: Z(t), reason: s, at: Date.now() };
  return e.changes.unshift(r), e.changes.splice(60), r;
}
function yt(e, t, n) {
  const s = Z(t);
  return t.workout = V("endurance", t.workout.minutes, 3), t.role = "easy", se(e, t, s, n);
}
function bt(e, t, n, s) {
  const r = e.items.find((m) => m.id === t);
  if (!r || r.date === n || r.status !== "planned" || r.kind === "event" || r.kind === "outside") return [];
  if (n < s) return [];
  const a = r.date, i = [], c = `${Z(r)} on ${_(a)}`, u = e.items.find((m) => m.date === n && m.kind === r.kind && m.status === "planned" && m.id !== t);
  if (u) {
    const m = `${Z(u)} on ${_(n)}`;
    u.date = a, i.push(se(e, u, m, `Swapped to ${_(a)} to make room for your move.`));
  }
  r.date = n, r.locked = !0, i.push(se(e, r, c, `You moved this to ${_(n)}.`)), re(e.settings, O(n))[le(n)] === 0 && i.push(se(e, r, Z(r), `Heads-up: ${_(n)} is one of your rest days. Coach kept it there because you chose it.`));
  const p = /* @__PURE__ */ new Set([O(a), O(n)]);
  return i.push(...Le(e, [...p], s)), i;
}
function wt(e, t, n, s, r = "You swapped this workout.") {
  const a = e.items.find((c) => c.id === t);
  if (!a || a.kind !== "ride" || a.status !== "planned") return [];
  const i = Z(a);
  return a.workout = n, a.role = Ae(n.zone) ? "key" : "easy", a.locked = !0, [se(e, a, i, r), ...Le(e, [O(a.date)], s)];
}
function _n(e, t, n, s) {
  const r = e.items.find((a) => a.id === t);
  return r ? (r.status = n, n === "skipped" ? Le(e, [O(r.date)], s) : []) : [];
}
function Le(e, t, n) {
  const s = [];
  for (const r of t.sort()) {
    const a = [0, 1, 2, 3, 4, 5, 6].map((m) => W(r, m)), i = e.items.filter((m) => m.date >= r && m.date <= a[6]), c = e.items.filter((m) => m.plannedDate >= r && m.plannedDate <= a[6] && m.kind === "ride" && m.plannedRole === "key").length, u = i.filter((m) => m.kind !== "strength" && ye(m)), p = Math.max(c, u.filter((m) => m.locked || m.kind === "event" || m.kind === "outside" || m.status === "done").length);
    if (u.length > p) {
      const m = u.filter((l) => vt(l, n)).sort((l, f) => f.date.localeCompare(l.date)).slice(0, u.length - p);
      for (const l of m) s.push(yt(e, l, `This week already had ${p} hard session${p === 1 ? "" : "s"}, so this one became endurance.`));
    }
    for (let m = -1; m < 7; m++) {
      const l = W(r, m), f = W(l, 1);
      if (f < n || !ae(e, l) || !ae(e, f)) continue;
      const k = [...be(e, f), ...be(e, l)].find((E) => ye(E) && vt(E, n));
      if (!k) continue;
      const $ = Yn(e, k, a, n);
      s.push($ ?? yt(e, k, "Changed to endurance so you don’t have two hard days in a row."));
    }
    for (const m of i.filter((l) => l.kind === "strength" && l.status === "planned" && l.date >= n))
      if (ae(e, W(m.date, 1))) {
        const l = "Heads-up: lifting the day before a hard ride can blunt it. Consider moving one of them.";
        e.changes.some((f) => f.itemId === m.id && f.reason === l && f.date === m.date) || s.push(se(e, m, Z(m), l));
      }
  }
  return s;
}
function Yn(e, t, n, s) {
  const r = re(e.settings, n[0]), a = t.workout.minutes, i = t.date;
  for (const c of n) {
    if (c < s || c === i || r[le(c)] < Math.min(a, 60)) continue;
    const u = be(e, c);
    if (u.some((f) => ye(f) || f.locked || f.status !== "planned" || f.kind !== "ride" || f.role === "long")) continue;
    const p = re(e.settings, O(i))[le(i)];
    if (u.some((f) => {
      var k;
      return (((k = f.workout) == null ? void 0 : k.minutes) ?? 0) > p + 5;
    })) continue;
    t.date = c;
    const m = !ae(e, W(c, -1)) && !ae(e, W(c, 1));
    if (t.date = i, !m) continue;
    const l = `${Z(t)} on ${_(i)}`;
    for (const f of u)
      f.date = i;
    return t.date = c, se(e, t, l, `Moved to ${_(c)} so there’s an easy day between hard sessions${u.length ? " (swapped with the easy ride)" : ""}.`);
  }
  return null;
}
function jn(e, t, n) {
  var i, c;
  const s = e.items.find((u) => u.id === t);
  if (!s || s.status !== "missed" || s.kind === "event" || s.kind === "outside") return [];
  const r = s.kind === "ride" && ye({ ...s, status: "planned" }), a = ((i = s.workout) == null ? void 0 : i.minutes) ?? ((c = s.strength) == null ? void 0 : c.minutes) ?? 45;
  for (let u = 0; u < 7; u++) {
    const p = W(n, u);
    if (re(e.settings, O(p))[le(p)] < Math.min(a, 45)) continue;
    if (s.kind === "strength") {
      if (e.items.some((f) => f.date === p && f.kind === "strength" && f.status === "planned") || ae(e, W(p, 1))) continue;
    } else if (ae(e, p) || be(e, p).some((f) => f.locked || f.status !== "planned") || r && (ae(e, W(p, -1)) || ae(e, W(p, 1)))) continue;
    const m = `${Z(s)} on ${_(s.date)} (missed)`, l = [];
    if (s.kind === "ride") for (const f of be(e, p)) {
      const k = Z(f);
      f.status = "skipped", l.push(se(e, f, k, `Replaced by your rescheduled ${s.workout.name}.`));
    }
    return s.date = p, s.status = "planned", s.locked = !0, l.push(se(e, s, m, `Rescheduled to ${_(p)}.`)), [...l, ...Le(e, [O(p)], n)];
  }
  return [];
}
function Vn(e, t) {
  const n = e.filter((s) => s.date < t && s.restingHr).slice(-14).map((s) => s.restingHr);
  return n.length >= 3 ? n.reduce((s, r) => s + r, 0) / n.length : void 0;
}
function kt(e, t = []) {
  let n = 0;
  const s = [], r = (c, u) => {
    n += c, s.push(u);
  };
  e.bodyBattery < 25 ? r(3, `Body Battery is very low (${e.bodyBattery})`) : e.bodyBattery < 45 && r(1, `Body Battery is low (${e.bodyBattery})`), e.sleepScore < 50 ? r(2, `Sleep score is poor (${e.sleepScore})`) : e.sleepScore < 65 && r(1, `Sleep score is fair (${e.sleepScore})`), e.hrvStatus === "poor" ? r(3, "HRV status is Poor") : e.hrvStatus === "low" ? r(2, "HRV status is Low") : e.hrvStatus === "unbalanced" && r(1, "HRV status is Unbalanced");
  const a = Vn(t, e.date);
  a && e.restingHr && e.restingHr - a >= 7 ? r(2, `Resting HR is ${Math.round(e.restingHr - a)} bpm above your usual`) : a && e.restingHr && e.restingHr - a >= 4 && r(1, `Resting HR is a little high (+${Math.round(e.restingHr - a)})`), e.feel <= 1 ? r(3, "You feel awful") : e.feel === 2 && r(1, "You feel below par");
  const i = n >= 4 ? "red" : n >= 2 ? "yellow" : "green";
  return s.length || s.push("Everything looks normal"), { level: i, reasons: s, score: n };
}
function $t(e, t) {
  if (!(e != null && e.workout) || e.status !== "planned" || t.level === "green" || e.locked) return null;
  const n = e.workout;
  return t.level === "red" ? n.zone === "recovery" ? null : { workout: V("recovery", Math.min(45, n.minutes), 1), why: "Several recovery signals are off. Swap to an easy spin today; Coach will keep the week balanced." } : Ae(n.zone) ? { workout: V(n.zone, n.minutes, Math.max(1, n.level - 1.5)), why: "Some signals are a bit low. Same workout type, easier version." } : n.minutes > 60 ? { workout: V(n.zone, Math.max(45, n.minutes - 30), n.level), why: "Some signals are a bit low. Shorter ride today." } : null;
}
const Un = { 1: 0.5, 2: 0.6, 3: 0.68, 4: 0.75, 5: 0.82, 6: 0.88, 7: 0.93, 8: 0.98, 9: 1.03, 10: 1.08 };
function Gn(e, t, n, s, r) {
  const a = r ? Math.min(1.2, r / t) : n ? Math.min(1.2, n * 1.06 / t) : Un[Math.round(s ?? 4)] ?? 0.75;
  return Math.round(e / 60 * a * a * 100);
}
function rt(e, t, n) {
  const s = Gn(t.minutes, e.settings.ftp, t.avgPower, t.rpe, t.normalizedPower), r = {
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
  const a = [], i = e.items.find((p) => p.date === t.date && p.kind === "ride" && p.status === "planned");
  if (i != null && i.workout) {
    const p = Z(i), m = s >= i.workout.tss * 0.7;
    i.status = m ? "done" : "skipped", a.push({
      itemId: i.id,
      date: t.date,
      before: p,
      after: m ? "Completed by your ride" : "Replaced by your ride",
      reason: m ? `Your ride (${s} TSS) covered the planned ${i.workout.tss} TSS.` : `Your ride counts instead (${s} TSS vs ${i.workout.tss} planned).`,
      at: Date.now()
    });
  }
  const c = W(t.date, 1);
  if ((ye(r) || (i != null && i.workout ? s >= i.workout.tss * 1.4 && s >= 100 : s >= 120)) && c >= n) {
    const p = e.items.find((m) => m.date === c && m.kind === "ride" && m.status === "planned" && !m.locked && m.workout && Ae(m.workout.zone));
    if (p) {
      const m = Z(p);
      p.workout = V("endurance", Math.min(p.workout.minutes, 75), 2), p.role = "easy", a.push({ itemId: p.id, date: c, before: m, after: Z(p), reason: `Your ride on the ${t.date.slice(8)} was a big day (${s} TSS), so tomorrow is easier.`, at: Date.now() });
    }
  }
  return e.changes.unshift(...a), a.push(...Le(e, [O(t.date), O(c)], n)), a;
}
function Zn(e, t, n) {
  const s = [], r = W(n, -21);
  for (const a of t) {
    if (!a || a.elapsed < 600) continue;
    const i = Ce(new Date(a.start));
    i < r || i > n || e.items.some((u) => {
      var p;
      return ((p = u.actual) == null ? void 0 : p.startedAt) && Math.abs(u.actual.startedAt - a.start) < 15 * 6e4;
    }) || s.push(...rt(e, { date: i, minutes: a.elapsed / 60, avgPower: a.avgPower ?? void 0, name: a.name || "Ride Breakaway ride", source: a.mode ?? "classic", startedAt: a.start }, n));
  }
  return s;
}
function Xn(e, t, n) {
  const s = [], r = W(n, -21);
  for (const a of t) {
    if (!a || a.moving < 600 || !Number.isFinite(a.start)) continue;
    const i = Ce(new Date(a.start));
    i < r || i > n || e.items.some((c) => {
      var u;
      return ((u = c.actual) == null ? void 0 : u.startedAt) && Math.abs(c.actual.startedAt - a.start) < 15 * 6e4;
    }) || s.push(...rt(e, {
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
function Kn(e, t) {
  const n = [];
  for (const s of e.items)
    s.status === "planned" && s.date < t && (s.kind === "ride" || s.kind === "strength") && (s.status = "missed", n.push(s));
  return n;
}
const jt = "breakaway.coach5.state", Jn = "breakaway.coach.profile.v1", Vt = (e) => {
  try {
    return JSON.parse(localStorage.getItem(e) || "null");
  } catch {
    return null;
  }
};
function Qn(e) {
  var n;
  const t = Vt(jt);
  if (!(t && t.version === 5 && Array.isArray(t.items) && t.settings && at(t.settings.planStart))) return null;
  if (t.checkIns ?? (t.checkIns = []), t.changes ?? (t.changes = []), (n = t.settings).weekOverrides ?? (n.weekOverrides = {}), !Array.isArray(t.settings.events)) {
    const s = t.settings.event, r = (s == null ? void 0 : s.name) === ht.name && s.start === ht.start;
    if (t.settings.events = s ? [r ? { ...On } : { ...s, id: s.id ?? "ev-1", priority: s.priority ?? "A" }] : [], delete t.settings.event, r) return xe(t, e);
  }
  return t;
}
function ea() {
  const e = Vt(Jn);
  return e && typeof e.ftp == "number" && e.ftp >= 80 && e.ftp <= 550 ? Math.round(e.ftp) : void 0;
}
function St(e, t) {
  return qn({ ...e, planStart: t }, t);
}
function ta(e) {
  try {
    return localStorage.setItem(jt, JSON.stringify(e)), !0;
  } catch {
    return !1;
  }
}
const we = (e) => typeof e == "number" && Number.isFinite(e), Pe = (e) => {
  if (e == null || e === "") return null;
  const t = Number(e);
  return we(t) ? t : null;
}, Y = (e, t = 1e8) => {
  const n = Pe(e);
  return n !== null && n >= 0 && n <= t ? n : null;
}, K = (e, t = 1e8) => {
  const n = Pe(e);
  return n !== null && n > 0 && n <= t ? n : null;
}, Fe = (e) => {
  if (e instanceof Date) return Number.isFinite(e.getTime()) ? e.getTime() : null;
  if (typeof e == "number") return Number.isFinite(e) && e > 1e11 ? e : null;
  if (typeof e != "string" || !e.trim()) return null;
  const t = Date.parse(e);
  return Number.isFinite(t) ? t : null;
};
function Mt(...e) {
  for (const t of e) {
    const n = Pe(t);
    if (n !== null) return n;
  }
  return null;
}
function ot(e) {
  const t = String(e ?? "").trim().toLowerCase().replace(/[\s_-]/g, "");
  return ["ride", "cycling", "biking", "2", "virtualride", "virtualcycling", "ebikeride", "mountainbikeride", "gravelride", "handcycle", "velomobile", "e-mountainbikeride", "emtbride"].includes(t);
}
function na(e) {
  return typeof e == "string" && e.trim() ? e.trim().slice(0, 120) : "Cycling activity";
}
function aa(e) {
  const t = Y(e.weightedPower, 2500), n = K(e.duration, 7 * 86400), s = Fe(e.start);
  if (s === null || s < 9466848e5 || s > Date.now() + 864e5 || n === null || n < 60) throw Error("Invalid ride date or duration.");
  if (!["FIT", "TCX", "GPX", "CSV", "API"].includes(e.source)) throw Error("Unknown recording format.");
  const r = Y(e.avgPower, 2500), a = Y(e.avgHeartRate, 240), i = Y(e.avgCadence, 250), c = Y(e.best20minWatts, 2e3), u = Y(e.distanceMeters, 1e7), p = Y(e.elevationMeters, 1e5), m = K(e.movingSeconds, 7 * 86400);
  return {
    key: e.stravaId ? "strava:" + e.stravaId : "ride:" + Math.round(s / 1e3) + ":" + Math.round(n),
    stravaId: e.stravaId ? String(e.stravaId).slice(0, 30) : null,
    name: na(e.name),
    start: s,
    duration: Math.round(n),
    movingSeconds: m === null ? null : Math.round(Math.min(n, m)),
    distanceMeters: u,
    elevationMeters: p,
    avgPower: r,
    avgHeartRate: a,
    avgCadence: i,
    best20minWatts: c,
    source: e.source,
    indoor: !!e.indoor,
    weightedPower: t && t > 0 ? t : null
  };
}
function Ne(e, t) {
  return aa({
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
function me(e, ...t) {
  for (const n of t) {
    const s = Fe(e[n]);
    if (s !== null) return s;
  }
  return null;
}
function Ut(e) {
  let t = [], n = 0, s = 0, r = 0, a = 0;
  for (let i = 1; i < e.length; i++) {
    const c = e[i - 1], u = e[i], p = (u.t - c.t) / 1e3;
    if (!(!we(p) || p <= 0)) {
      if (p > 10) {
        t = [], n = 0, s = 0, r = 0;
        continue;
      }
      if (!(!we(c.power) || c.power < 0 || c.power > 2e3)) {
        for (t.push({ duration: p, power: c.power }), s += p, r += p * c.power; s > 1200 && n < t.length; ) {
          const m = t[n], l = s - 1200;
          m.duration <= l + 1e-8 ? (s -= m.duration, r -= m.duration * m.power, n++) : (m.duration -= l, s -= l, r -= l * m.power);
        }
        n > 200 && (t = t.slice(n), n = 0), s >= 1199.9 && (a = Math.max(a, r / s));
      }
    }
  }
  return a > 0 ? Math.round(a) : null;
}
function sa(e, t = "Activity.fit", n, s = null) {
  var z;
  const r = e.sessions || e.sessionMesgs || (e.session ? [e.session] : []), a = Array.isArray(r) ? r[0] : null;
  if (!a) throw Error("FIT activity has no session.");
  const i = a.sport ?? e.sport ?? ((z = e.file_id) == null ? void 0 : z.sport);
  if (!ot(i)) throw Error("Not a cycling activity.");
  const c = e.records || e.recordMesgs || [], u = Array.isArray(c) ? c : [];
  if (u.length > 16e4) throw Error("FIT activity has too many samples.");
  const p = me(a, "start_time", "startTime") ?? me(e, "start_time", "startTime") ?? (u.length ? me(u[0], "timestamp") : null), m = me(a, "timestamp") ?? (u.length ? me(u[u.length - 1], "timestamp") : null), l = Mt(a.total_elapsed_time, a.totalElapsedTime, a.total_timer_time, a.totalTimerTime), f = l && l > 0 ? l : p !== null && m !== null ? (m - p) / 1e3 : 0, k = u.map((q) => ({ t: me(q, "timestamp") ?? NaN, power: Mt(q.power, q.watts) ?? NaN })).filter((q) => we(q.t));
  let $ = 0, E = 0, b = 0, I = 0, D = 0, L = 0;
  for (const q of u) {
    const de = Y(q.power ?? q.watts, 2500);
    de !== null && ($ += de, E++);
    const M = K(q.heart_rate ?? q.heartRate, 240);
    M !== null && (b += M, I++);
    const R = K(q.cadence, 250);
    R !== null && (D += R, L++);
  }
  const F = String(a.sub_sport ?? a.subSport ?? "").toLowerCase();
  return Ne("FIT", {
    name: n || t,
    start: p ?? 0,
    duration: f,
    stravaId: s,
    indoor: /indoor|virtual|trainer/.test(F),
    movingSeconds: K(a.total_timer_time ?? a.totalTimerTime, 7 * 86400),
    distanceMeters: Y(a.total_distance ?? a.totalDistance, 1e7),
    elevationMeters: Y(a.total_ascent ?? a.totalAscent, 1e5),
    avgPower: Y(a.avg_power ?? a.avgPower, 2500) ?? (E ? $ / E : null),
    avgHeartRate: K(a.avg_heart_rate ?? a.avgHeartRate, 240) ?? (I ? b / I : null),
    avgCadence: K(a.avg_cadence ?? a.avgCadence, 250) ?? (L ? D / L : null),
    best20minWatts: Ut(k)
  });
}
const Be = (e, t) => Array.from(e.getElementsByTagNameNS("*", t));
function ne(e, ...t) {
  var n;
  for (const s of t) {
    const r = e.getElementsByTagNameNS("*", s)[0];
    if ((n = r == null ? void 0 : r.textContent) != null && n.trim()) return r.textContent.trim();
  }
  return null;
}
function ra(e, ...t) {
  const n = ne(e, ...t);
  return n ? Fe(n) : null;
}
const Tt = (e) => e === null ? null : Pe(e);
function oa(e, t) {
  if (e.lat === null || e.lon === null || t.lat === null || t.lon === null) return 0;
  const n = Math.PI / 180, s = (t.lat - e.lat) * n, r = (t.lon - e.lon) * n, a = Math.sin(s / 2) ** 2 + Math.cos(e.lat * n) * Math.cos(t.lat * n) * Math.sin(r / 2) ** 2;
  return 12742e3 * Math.asin(Math.min(1, Math.sqrt(a)));
}
function ia(e, t = "Activity.gpx", n, s = null) {
  var D;
  if (/<!DOCTYPE|<!ENTITY/i.test(e)) throw Error("XML DTD or entity declarations are not supported.");
  const r = new DOMParser().parseFromString(e, "application/xml");
  if (!r.documentElement || Be(r.documentElement, "parsererror").length) throw Error("Invalid activity XML.");
  const a = /\.tcx$/i.test(t), i = Be(r.documentElement, a ? "Trackpoint" : "trkpt");
  if (i.length < 2 || i.length > 16e4) throw Error("Activity needs timestamped ride samples.");
  if (a) {
    const L = Be(r.documentElement, "Activity");
    if (L.length !== 1 || !ot(L[0].getAttribute("Sport"))) throw Error("Not a single cycling TCX activity.");
  }
  const c = [];
  for (const L of i) {
    const F = ra(L, a ? "Time" : "time");
    if (F === null) continue;
    const z = a ? Be(L, "Position")[0] : null;
    c.push({
      t: F,
      hr: K(ne(L, "HeartRateBpm", "Value", "hr"), 240),
      power: Y(ne(L, "Watts", "watts", "PowerInWatts", "power"), 2500) ?? NaN,
      cad: K(ne(L, "Cadence", "cad", "RunCadence"), 250),
      ele: Pe(ne(L, "AltitudeMeters", "ele")),
      distance: Y(ne(L, "DistanceMeters", "distance"), 1e7),
      lat: Tt(a ? z ? ne(z, "LatitudeDegrees") : null : L.getAttribute("lat")),
      lon: Tt(a ? z ? ne(z, "LongitudeDegrees") : null : L.getAttribute("lon"))
    });
  }
  if (c.length < 2) throw Error("No timestamped GPS/trackpoint data.");
  c.sort((L, F) => L.t - F.t);
  let u = 0, p = 0;
  for (let L = 1; L < c.length; L++) {
    const F = c[L - 1], z = c[L], q = z.distance !== null && F.distance !== null && z.distance >= F.distance ? z.distance - F.distance : oa(F, z);
    q >= 0 && q < 5e3 && (u += q), F.ele !== null && z.ele !== null && z.ele > F.ele && z.ele - F.ele < 200 && (p += z.ele - F.ele);
  }
  const m = (c[c.length - 1].t - c[0].t) / 1e3;
  let l = 0, f = 0, k = 0, $ = 0, E = 0, b = 0;
  for (const L of c)
    we(L.power) && (l += L.power, f++), L.hr !== null && (k += L.hr, $++), L.cad !== null && (E += L.cad, b++);
  const I = ne(r.documentElement, "name");
  return Ne(a ? "TCX" : "GPX", {
    name: n || I || t,
    start: c[0].t,
    duration: m,
    stravaId: s,
    distanceMeters: u || ((D = c.at(-1)) == null ? void 0 : D.distance) || null,
    elevationMeters: p || null,
    movingSeconds: null,
    avgPower: f ? l / f : null,
    avgHeartRate: $ ? k / $ : null,
    avgCadence: b ? E / b : null,
    best20minWatts: Ut(c.filter((L) => we(L.power)).map((L) => ({ t: L.t, power: L.power })))
  });
}
function ca(e, t = 1e5) {
  var i;
  if (e.length > 32 * 1024 * 1024) throw Error("CSV index is too large.");
  const n = [];
  let s = [], r = "", a = !1;
  for (let c = 0; c < e.length; c++) {
    const u = e[c];
    if (u === '"')
      a && e[c + 1] === '"' ? (r += '"', c++) : a = !a;
    else if (u === "," && !a)
      s.push(r), r = "";
    else if ((u === `
` || u === "\r") && !a) {
      if (u === "\r" && e[c + 1] === `
` && c++, s.push(r), r = "", s.some((p) => p.trim()) && n.push(s), s = [], n.length > t) throw Error("Too many activities in CSV.");
    } else r += u;
  }
  if (a) throw Error("Unclosed quoted field in CSV.");
  return s.push(r), s.some((c) => c.trim()) && n.push(s), (i = n[0]) != null && i[0] && (n[0][0] = n[0][0].replace(/^\uFEFF/, "")), n;
}
function la(e) {
  const t = ca(e), n = (t.shift() || []).map((a) => a.toLowerCase().replace(/\s/g, "").replace(/[^a-z0-9]/g, "")), s = (a, ...i) => {
    for (const c of i) {
      const u = n.indexOf(c);
      if (u >= 0) return a[u] || "";
    }
    return "";
  }, r = [];
  for (const a of t) {
    if (!ot(s(a, "activitytype", "type", "sporttype"))) continue;
    const i = Fe(s(a, "activitydate", "startdate", "startdatetime"));
    if (i === null) continue;
    const c = K(s(a, "elapsedtime", "movingtime"), 7 * 86400);
    if (c !== null)
      try {
        const u = s(a, "activityid") || null, p = s(a, "filename") || null, m = Ne("CSV", {
          name: s(a, "activityname", "name") || "Ride",
          start: i,
          duration: c,
          stravaId: u,
          indoor: /virtual/.test(s(a, "activitytype", "type").toLowerCase()),
          movingSeconds: K(s(a, "movingtime"), 7 * 86400),
          distanceMeters: Y(s(a, "distance"), 1e7),
          elevationMeters: Y(s(a, "elevationgain"), 1e5),
          avgPower: Y(s(a, "averagewatts", "avgpower"), 2500),
          avgHeartRate: Y(s(a, "averageheartrate"), 240),
          avgCadence: Y(s(a, "averagecadence"), 250),
          // Strava may calculate Average Watts without a power meter; Weighted Average Power is only present with measured power.
          weightedPower: Y(s(a, "weightedaveragepower"), 2500)
        });
        r.push({ ride: m, file: p });
      } catch {
      }
  }
  return r;
}
function da(e, t) {
  if (e.stravaId && t.stravaId && e.stravaId === t.stravaId) return !0;
  const n = Math.min(300, Math.max(90, Math.min(e.duration, t.duration) * 0.07));
  return Math.abs(e.start - t.start) > 12e4 || Math.abs(e.duration - t.duration) > n ? !1 : e.distanceMeters !== null && t.distanceMeters !== null ? Math.abs(e.distanceMeters - t.distanceMeters) <= Math.max(500, Math.min(e.distanceMeters, t.distanceMeters) * 0.08) : !0;
}
const xt = (e) => ({ FIT: 4, TCX: 3, API: 2.5, GPX: 2, CSV: 1 })[e];
function ua(e, t) {
  const n = (i) => [i.avgPower, i.best20minWatts, i.avgHeartRate, i.avgCadence, i.distanceMeters, i.elevationMeters].filter((c) => c !== null).length, s = n(t) > n(e) || n(t) === n(e) && xt(t.source) > xt(e.source), r = s ? t : e, a = s ? e : t;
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
function Je(e, t) {
  const n = [...e];
  let s = 0, r = 0, a = 0;
  for (const i of t) {
    const c = n.findIndex((u) => da(u, i));
    if (c >= 0) {
      a++;
      const u = ua(n[c], i);
      JSON.stringify(u) !== JSON.stringify(n[c]) && (n[c] = u, r++);
    } else
      n.push(i), s++;
  }
  return n.sort((i, c) => c.start - i.start), { rides: n, added: s, updated: r, duplicates: a };
}
let pa = "/coach-fit-decoder.js";
const fa = "breakaway-coach5-history", ke = "rides", ma = 1, Gt = 600 * 1024 * 1024, ge = 32 * 1024 * 1024, Et = 32 * 1024 * 1024, Qe = 1e4, et = new TextDecoder("utf-8", { fatal: !1 });
function Zt() {
  return new Promise((e, t) => {
    if (!("indexedDB" in window)) {
      t(Error("This browser does not support local history storage."));
      return;
    }
    const n = indexedDB.open(fa, ma);
    n.onupgradeneeded = () => {
      n.result.objectStoreNames.contains(ke) || n.result.createObjectStore(ke, { keyPath: "key" });
    }, n.onsuccess = () => e(n.result), n.onerror = () => t(n.error || Error("Could not open local history database."));
  });
}
async function _e() {
  const e = await Zt();
  try {
    return await new Promise((t, n) => {
      const s = e.transaction(ke, "readonly"), r = s.objectStore(ke).getAll();
      r.onsuccess = () => t(r.result.sort((a, i) => i.start - a.start)), r.onerror = () => n(r.error || Error("Could not read history."));
    });
  } finally {
    e.close();
  }
}
async function Ct(e) {
  if (!e.length) return;
  if (e.length > 15e3) throw Error("Local activity limit reached. Contact support before importing more rides.");
  const t = await Zt();
  try {
    return await new Promise((n, s) => {
      const r = t.transaction(ke, "readwrite"), a = r.objectStore(ke);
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
function ha(e) {
  if (e.byteLength > Gt) throw Error("This archive exceeds the 600 MB preview limit. Import smaller batches of FIT, TCX, or GPX files.");
  const t = new DataView(e.buffer, e.byteOffset, e.byteLength);
  let n = -1;
  for (let u = e.length - 22; u >= Math.max(0, e.length - 22 - 65535); u--)
    if (ee(t, u) === 101010256 && u + 22 + Q(t, u + 20) <= e.length) {
      n = u;
      break;
    }
  if (n < 0) throw Error("Not a valid ZIP archive or its directory is missing.");
  const s = Q(t, n + 10), r = ee(t, n + 12), a = ee(t, n + 16);
  if (s === 65535 || a === 4294967295 || r === 4294967295 || Q(t, n + 4) !== 0) throw Error("Multi-disk or ZIP64 archives are not supported in this preview.");
  if (s > Qe || a + r > e.length) throw Error("ZIP directory exceeds safe limits.");
  const i = [];
  let c = a;
  for (let u = 0; u < s; u++) {
    if (ee(t, c) !== 33639248) throw Error("Invalid ZIP directory entry.");
    const p = Q(t, c + 8), m = Q(t, c + 10), l = ee(t, c + 16), f = ee(t, c + 20), k = ee(t, c + 24), $ = Q(t, c + 28), E = Q(t, c + 30), b = Q(t, c + 32), I = ee(t, c + 42), D = c + 46 + $ + E + b;
    if (D > e.length) throw Error("Truncated ZIP entry.");
    const L = et.decode(e.subarray(c + 46, c + 46 + $));
    if (c = D, I === 4294967295) continue;
    if (ee(t, I) !== 67324752) throw Error("Invalid ZIP member offset.");
    const F = I + 30 + Q(t, I + 26) + Q(t, I + 28);
    if (F + f > e.length) throw Error("Truncated ZIP member data.");
    i.push({ name: L, compressed: f, expanded: k, method: m, crc: l, start: F, encrypted: !!(p & 1) });
  }
  return i;
}
const ga = (() => {
  const e = new Uint32Array(256);
  for (let t = 0; t < 256; t++) {
    let n = t;
    for (let s = 0; s < 8; s++) n = n & 1 ? 3988292384 ^ n >>> 1 : n >>> 1;
    e[t] = n >>> 0;
  }
  return e;
})();
function va(e) {
  let t = 4294967295;
  for (const n of e) t = ga[(t ^ n) & 255] ^ t >>> 8;
  return (t ^ 4294967295) >>> 0;
}
async function Xt(e, t, n) {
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
      const { value: p, done: m } = await r.read();
      if (m) break;
      if (p) {
        if (i += p.byteLength, i > n)
          throw await r.cancel(), Error("Decompressed activity exceeds the safe file size limit.");
        a.push(p);
      }
    }
  } finally {
    r.releaseLock();
  }
  const c = new Uint8Array(i);
  let u = 0;
  for (const p of a)
    c.set(p, u), u += p.length;
  return c;
}
async function At(e, t) {
  if (t.encrypted) throw Error("Encrypted archive entries are unsupported.");
  if (t.expanded > ge) throw Error("Activity is larger than the 32 MB per-file limit.");
  if (t.method !== 0 && t.method !== 8) throw Error("Unsupported ZIP compression method: " + t.method);
  const n = e.subarray(t.start, t.start + t.compressed), s = t.method === 0 ? new Uint8Array(n) : await Xt(n, "deflate-raw", ge);
  if (s.length !== t.expanded || va(s) !== t.crc) throw Error("ZIP member failed integrity verification.");
  return s;
}
const Lt = (e) => /\.(fit|tcx|gpx)(\.gz)?$/i.test(e), Pt = (e) => /(^|\/)activities\.csv$/i.test(e), Te = (e) => e.trim().replace(/\\/g, "/").replace(/^\.?\//, "").toLowerCase(), ya = () => new Promise((e) => setTimeout(e, 0));
async function ba(e, t) {
  return /\.gz$/i.test(e) ? Xt(t, "gzip", ge) : t;
}
async function wa(e, t = () => {
}) {
  if (!e.length) throw Error("Choose an activity archive or individual ride files.");
  if (e.length > Qe) throw Error("Select fewer than 10,000 files at a time.");
  const n = [], s = [];
  let r = 0;
  for (const $ of e)
    if (/\.zip$/i.test($.name)) {
      if (r++, $.size > Gt) throw Error("This ZIP archive exceeds the 600 MB preview limit.");
      const E = new Uint8Array(await $.arrayBuffer());
      for (const b of ha(E)) {
        const I = Te(b.name);
        Pt(I) && b.expanded <= Et ? s.push({ name: b.name, bytes: () => At(E, b) }) : Lt(I) && /(^|\/)activities\//i.test(I) && b.expanded <= ge && n.push({ name: b.name, bytes: () => At(E, b) });
      }
    } else Pt($.name) && $.size <= Et ? s.push({ name: $.name, bytes: async () => new Uint8Array(await $.arrayBuffer()) }) : Lt($.name) && $.size <= ge && n.push({ name: $.name, bytes: async () => new Uint8Array(await $.arrayBuffer()) });
  if (!n.length && !s.length) throw Error("No supported cycling recordings or activities.csv were found.");
  if (n.length > Qe) throw Error("There are too many activity files in this archive.");
  const a = [], i = [];
  let c = 0, u = 0, p = 0;
  for (const $ of s)
    try {
      a.push(...la(et.decode(await $.bytes())));
    } catch (E) {
      i.push("activities.csv: " + String(E instanceof Error ? E.message : E));
    }
  const m = /* @__PURE__ */ new Map();
  for (const $ of a) $.file && (m.set(Te($.file), $), m.set(Te($.file).split("/").pop() || "", $));
  const l = [], f = n.length;
  t({ done: p, total: f, current: "Reading activity files", accepted: 0, skipped: c });
  for (const $ of n) {
    try {
      const E = await ba($.name, await $.bytes());
      if (E.byteLength > ge) throw Error("Activity exceeds 32 MB.");
      const b = m.get(Te($.name)) || m.get(Te($.name).split("/").pop() || ""), I = $.name.replace(/^.*\//, "").replace(/\.(fit|gpx|tcx)(\.gz)?$/i, "");
      let D;
      if (/\.fit(\.gz)?$/i.test($.name)) {
        const { decodeFIT: L } = await import(
          /* @vite-ignore */
          pa
        );
        D = sa(await L(E), I, b == null ? void 0 : b.ride.name, (b == null ? void 0 : b.ride.stravaId) ?? null);
      } else {
        const L = $.name.replace(/^.*\//, "").replace(/\.gz$/i, "");
        D = ia(et.decode(E), L, (b == null ? void 0 : b.ride.name) ?? I, (b == null ? void 0 : b.ride.stravaId) ?? null);
      }
      l.push(D), u++;
    } catch (E) {
      c++, i.length < 15 && i.push($.name.slice(-80) + ": " + String(E instanceof Error ? E.message : E));
    }
    p++, (p % 5 === 0 || p === f) && (t({ done: p, total: f, current: $.name.slice(-70), accepted: u, skipped: c }), await ya());
  }
  return { rides: Je([], l.concat(a.map(($) => $.ride))).rides, read: u, skipped: c, errors: i, csvRides: a.length, archives: r };
}
function ka(e) {
  return Ne("API", {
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
async function Rt(e) {
  try {
    const t = await fetch(`${e}?action=status`, { credentials: "same-origin", cache: "no-store" });
    return t.ok ? await t.json() : { configured: !1, connected: !1 };
  } catch {
    return { configured: !1, connected: !1 };
  }
}
async function $a(e, t) {
  const n = await fetch(`${e}?action=activities&after=${Math.max(0, Math.floor(t))}`, { credentials: "same-origin", cache: "no-store" }), s = await n.json().catch(() => ({}));
  if (!n.ok) throw Object.assign(new Error(s.error || "Strava sync failed."), { status: n.status, partial: s.activities ?? [] });
  return { activities: s.activities ?? [], more: !!s.more };
}
async function Sa(e) {
  await fetch(`${e}?action=disconnect`, { method: "POST", credentials: "same-origin" });
}
const Ma = (e) => `${e}?action=start&return=${encodeURIComponent(location.pathname + location.search.replace(/([?&])strava=[^&]*&?/, "$1").replace(/[?&]$/, ""))}`;
function Kt(e) {
  return e < 0.56 ? "recovery" : e < 0.76 ? "endurance" : e < 0.88 ? "tempo" : e < 0.95 ? "sweetspot" : e < 1.06 ? "threshold" : e < 1.2 ? "vo2" : "anaerobic";
}
const Dt = (e) => e >= 3600 ? `${Math.floor(e / 3600)}:${String(Math.floor(e % 3600 / 60)).padStart(2, "0")}:${String(e % 60).padStart(2, "0")}` : `${Math.floor(e / 60)}:${String(e % 60).padStart(2, "0")}`;
function Jt(e, t) {
  const n = Math.round(e.start * t), s = Math.round(e.start * 100);
  if (e.end === void 0) return `${n} W for ${Dt(e.sec)} (${s}% FTP)`;
  const r = Math.round(e.end * t), a = Math.round(e.end * 100);
  return `${n} to ${r} W over ${Dt(e.sec)} (${s}–${a}% FTP)`;
}
function Ee(e, t = {}) {
  const n = t.height ?? 40, s = 300, r = 1.5, a = e.steps.reduce((p, m) => p + m.sec, 0) || 1;
  let i = 0, c = "";
  for (const p of e.steps) {
    const m = p.sec / a * s, l = n - Math.min(p.start, r) / r * n, f = n - Math.min(p.end ?? p.start, r) / r * n, k = Math.max(p.start, p.end ?? p.start), $ = t.ftp ? ` data-tip="${Jt(p, t.ftp)}"` : "";
    c += `<path class="z-${Kt(k)}"${$} d="M${i.toFixed(2)} ${n}L${i.toFixed(2)} ${l.toFixed(2)}L${(i + m).toFixed(2)} ${f.toFixed(2)}L${(i + m).toFixed(2)} ${n}Z"/>`, i += m;
  }
  const u = t.ftpLine ? `<line class="ftp" x1="0" x2="${s}" y1="${n - n / r}" y2="${n - n / r}"/>` : "";
  return `<svg class="graph ${t.cls ?? ""}" viewBox="0 0 ${s} ${n}" preserveAspectRatio="none" role="img" aria-label="${e.name} interval profile">${c}${u}</svg>`;
}
function Ta(e) {
  const t = document.createElement("div");
  t.className = "bc5-tip", t.setAttribute("role", "tooltip"), t.hidden = !0, e.append(t);
  let n = null;
  const s = (a, i, c) => {
    const u = a.closest("dialog") ?? e;
    t.parentElement !== u && u.append(t), t.textContent = a.getAttribute("data-tip"), t.hidden = !1, n == null || n.classList.remove("hot"), a.classList.add("hot"), n = a;
    const p = t.getBoundingClientRect(), m = Math.min(window.innerWidth - p.width - 8, Math.max(8, i - p.width / 2)), l = c - p.height - 14 < 8 ? c + 18 : c - p.height - 14;
    t.style.left = `${m}px`, t.style.top = `${l}px`;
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
function It(e, t, n) {
  let s = 0;
  for (let r = 0; r < e.steps.length; r++) {
    const a = e.steps[r];
    if (n < s + a.sec) {
      const i = e.steps[r + 1];
      return {
        index: r,
        target: vn(e, t, n),
        blockLeft: s + a.sec - n,
        zone: Kt(Math.max(a.start, a.end ?? a.start)),
        next: i ? Jt(i, t) : null
      };
    }
    s += a.sec;
  }
  return { index: e.steps.length - 1, target: 0, blockLeft: 0, zone: "recovery", next: null };
}
const Bt = (e, t) => `
  <div class="rv">
    <div class="rv-top"><b class="rv-name">${e.name.replace(/[<>&]/g, "")}</b><span class="rv-left" data-k="left"></span></div>
    <div class="rv-main"><div><span class="rv-lbl">Target</span><b class="rv-target" data-k="w">—</b><span class="rv-unit">W</span></div>
      <div class="rv-live" data-k="livebox" hidden><span class="rv-lbl">You</span><b data-k="live">—</b><span class="rv-unit">W</span></div>
      <div><span class="rv-lbl">This block</span><b class="rv-block" data-k="block">—</b></div></div>
    <div class="rv-graph">${Ee(e, { height: 40, ftpLine: !0, ftp: t })}<span class="rv-cursor" data-k="cur"></span></div>
    <div class="rv-next" data-k="next"></div>
    <div class="rv-actions"><span class="rv-paused" data-k="paused" hidden>Paused. Start pedaling to resume.</span>
      <button type="button" data-k="float" hidden>Float on top</button><button type="button" data-k="end">End workout</button></div>
  </div>`, xa = `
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
  button:hover{border-color:#fff}`, Qt = () => window.documentPictureInPicture, tt = () => !!Qt();
function Ea(e, t) {
  let n = null, s = !1;
  const r = (l, f) => n == null ? void 0 : n.views.forEach((k) => k.querySelectorAll(`[data-k="${l}"]`).forEach(f));
  function a(l) {
    let f = 0;
    const k = [];
    for (const E of l.w.steps) {
      if (f >= l.t) break;
      k.push({ ...E, sec: Math.min(E.sec, l.t - f) }), f += E.sec;
    }
    const $ = zt(k);
    return l.t >= 300 ? { minutes: Math.round(l.t / 60), tss: $.tss, avgTarget: Math.round($.if * l.ftp), startedAt: l.startedAt } : null;
  }
  function i(l) {
    var $;
    const f = n;
    if (!f) return null;
    n = null, f.hud.remove(), ($ = f.pip) == null || $.close();
    const k = l ? a(f) : null;
    return k ? f.onFinish(k) : l && t("Ride ended before 5 minutes, so it wasn’t saved."), k;
  }
  function c() {
    var E;
    const l = n;
    if (!l) return;
    const f = e.isRiding(), k = It(l.w, l.ftp, l.t);
    k.target !== l.lastTarget && k.target > 0 && (e.setTarget(k.target), l.lastTarget = k.target);
    const $ = l.live ?? ((E = e.getLivePower) == null ? void 0 : E.call(e)) ?? null;
    r("w", (b) => {
      b.textContent = String(k.target);
    }), r("left", (b) => {
      b.textContent = `${Ye(l.total - l.t)} left`;
    }), r("block", (b) => {
      b.textContent = Ye(k.blockLeft);
    }), r("next", (b) => {
      b.textContent = k.next ? `Next: ${k.next}` : "Last block";
    }), r("paused", (b) => {
      b.hidden = f, b.textContent = l.t === 0 ? "Start pedaling to begin." : "Paused. Start pedaling to resume.";
    }), r("livebox", (b) => {
      b.hidden = $ === null;
    }), r("live", (b) => {
      b.textContent = $ === null ? "—" : String(Math.round($));
    }), r("cur", (b) => {
      b.style.left = `${l.t / l.total * 100}%`;
    }), l.views.forEach((b) => b.querySelectorAll(".graph path").forEach((I, D) => I.classList.toggle("done", D < k.index))), l.t >= l.total && i(!0);
  }
  async function u() {
    var k, $;
    const l = n, f = Qt();
    if (!(!l || !f || l.pip)) {
      if (f.window) {
        t("Your Ride Breakaway overlay is already floating and shows the Coach target.");
        return;
      }
      try {
        const E = await f.requestWindow({ width: 340, height: 240 });
        if (n !== l) {
          E.close();
          return;
        }
        l.pip = E;
        const b = E.document.createElement("style");
        b.textContent = xa, E.document.head.append(b), E.document.title = `${l.w.name}, Breakaway Coach`, E.document.body.innerHTML = Bt(l.w, l.ftp);
        const I = E.document.body.firstElementChild;
        (k = I.querySelector('[data-k="float"]')) == null || k.remove(), ($ = I.querySelector('[data-k="end"]')) == null || $.addEventListener("click", () => i(!0)), l.views.push(I), l.hud.classList.add("floated"), E.addEventListener("pagehide", () => {
          const D = l.views.indexOf(I);
          D > 0 && l.views.splice(D, 1), l.pip = null, l.hud.classList.remove("floated");
        }), c();
      } catch {
        t("Your browser didn’t allow the floating window. The ride panel stays on this page.");
      }
    }
  }
  window.setInterval(() => {
    !n || s || (e.isRiding() && n.t++, c());
  }, 1e3);
  function p(l, f, k, $, E = {}) {
    var F;
    const b = l.workout;
    if (f !== "classic") {
      e.startWorkout ? e.startWorkout({ name: b.name, minutes: b.minutes, ftp: k, mode: f, steps: b.steps }) : e.launchMode(f), t(`${b.name} is paired with ${te[f]}. Ride as long as the workout says; it counts toward today when you finish.`);
      return;
    }
    i(!1);
    const I = b.steps.reduce((z, q) => z + q.sec, 0);
    e.launchMode("classic"), e.makeRoute(I, !0), e.setMode("target");
    const D = document.createElement("div");
    D.className = "bc5-hud", D.innerHTML = Bt(b, k), document.body.append(D), n = { w: b, ftp: k, total: I, t: 0, startedAt: Date.now(), lastTarget: -1, live: null, hud: D, views: [D], pip: null, onFinish: $ }, (F = D.querySelector('[data-k="end"]')) == null || F.addEventListener("click", () => i(!0));
    const L = D.querySelector('[data-k="float"]');
    L && tt() && (L.hidden = !1, L.addEventListener("click", () => void u())), c(), E.float && tt() && u();
  }
  return { start: p, runtime: {
    tick(l, f, k, $) {
      s = !0, n && (n.t = Math.min(n.total, n.t + Math.max(0, l)), n.live = $ ? f : null, c());
    },
    finish() {
      const l = n == null ? void 0 : n.w.name, f = i(!0);
      if (!f || !l) return null;
      const k = document.createElement("section");
      return k.className = "bc5-review", k.innerHTML = `<h3>Breakaway Coach</h3><p>${l.replace(/[<>&]/g, "")} saved to today: ${f.minutes} min, ${f.tss} TSS.</p>`, k;
    },
    endCoaching() {
      i(!1);
    },
    snapshot() {
      if (!n) return null;
      const l = It(n.w, n.ftp, n.t);
      return { name: n.w.name, mode: "classic", control: "structured", remaining: Ye(n.total - n.t), target: l.target, done: n.t >= n.total };
    },
    get mode() {
      return n ? "classic" : null;
    },
    get active() {
      return !!n;
    }
  } };
}
const B = (e) => String(e ?? "").replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]), X = (e) => e >= 60 ? `${Math.floor(e / 60)}h${e % 60 ? ` ${String(e % 60).padStart(2, "0")}m` : ""}` : `${e}m`, Ca = ["classic", "cyclequest", "pedalkin"];
function Aa(e, t) {
  const n = t.today ?? ln, s = Qn(n());
  let r = !s, a = s ?? St(gt(n()), n()), i = /* @__PURE__ */ new Set();
  const c = () => {
    r || ta(a);
  }, u = Ea(t.bridge, (d) => G(d));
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
  const m = (d) => e.querySelector(`[data-r="${d}"]`), l = m("dialog");
  function f() {
    const d = n();
    if (e.classList.toggle("in-setup", r), m("setup").hidden = !r, r) {
      tn(d), k(d);
      return;
    }
    k(d), I(d), L(d), F(d);
  }
  function k(d) {
    if (r) {
      m("goal").innerHTML = "<span>Let’s build your plan</span>";
      return;
    }
    const o = Xe(a.settings, d), g = An(a.settings, d), w = $(d), T = (v) => {
      const C = J(d, v);
      return C > 1 ? `in ${C} days` : C === 1 ? "tomorrow" : "today";
    }, S = o ? J(d, o.start) : 0;
    m("goal").innerHTML = o ? `<b>${B(o.name)}</b><span>${S > 0 ? `${S} days to go` : o.end >= d ? "Race day" : "Event complete"}</span>
      ${g && g.id !== o.id ? `<span class="nextev">Next: <span class="pri p-${g.priority}">${g.priority}</span> ${B(g.name)} ${T(g.start)}</span>` : ""}
      <span>${w ? B(w.label) : ""}</span><span>FTP ${a.settings.ftp} W</span>` : `<span>FTP ${a.settings.ftp} W</span>`;
  }
  const $ = (d) => a.weeks.find((o) => o.start === O(d)), E = (d) => a.items.filter((o) => o.date === d), b = (d) => {
    const o = a.items.filter((S) => S.date >= d && S.date <= W(d, 6) && S.status !== "skipped" && S.status !== "missed"), g = o.reduce((S, v) => {
      var C, x;
      return S + (v.kind === "outside" ? v.actual.minutes : (((C = v.workout) == null ? void 0 : C.minutes) ?? 0) + (((x = v.strength) == null ? void 0 : x.minutes) ?? 0));
    }, 0), w = o.reduce((S, v) => {
      var C;
      return S + (v.kind === "outside" ? v.actual.tss : ((C = v.workout) == null ? void 0 : C.tss) ?? 0);
    }, 0), T = o.filter((S) => S.status === "done").reduce((S, v) => {
      var C, x;
      return S + (((C = v.actual) == null ? void 0 : C.tss) ?? ((x = v.workout) == null ? void 0 : x.tss) ?? 0);
    }, 0);
    return { min: g, tss: w, doneTss: T };
  };
  function I(d) {
    const o = a.weeks, g = o.map((P) => b(P.start).tss), w = Math.max(1, ...g), T = O(d), S = o.map((P, h) => {
      const y = P.phase === "event" ? 100 : Math.max(8, Math.round(g[h] / w * 100)), A = P.start === T ? " current" : "";
      return `<button type="button" class="wk p-${P.phase}${P.recovery ? " rec" : ""}${A}" style="--h:${y}%" data-week="${P.start}"
        title="${B(P.label)}, week of ${_(P.start)}: ${g[h]} TSS"><span class="sr">${B(P.label)}</span></button>`;
    }).join(""), v = [];
    let C = 0;
    for (; C < o.length; ) {
      const P = (A) => A.label.startsWith("Recovery after");
      let h = C;
      for (; !P(o[C]) && h + 1 < o.length && o[h + 1].phase === o[C].phase && !P(o[h + 1]); ) h++;
      const y = o[C].label.startsWith("Recovery after") ? "Recover" : Rn(o[C].phase);
      v.push(`<span class="ph p-${o[C].label.startsWith("Recovery after") ? "taper" : o[C].phase}" style="grid-column:${C + 1} / ${h + 2}" title="${B(o[C].label)}">${y}</span>`), C = h + 1;
    }
    const x = oe(a.settings).map((P) => {
      const h = o.findIndex((y) => y.start === O(P.start));
      return h < 0 ? "" : `<span class="evmark p-${P.priority}" style="grid-column:${h + 1}" title="${B(P.name)} (${P.priority}), ${_(P.start)}">${P.priority}</span>`;
    }).join("");
    m("season").innerHTML = `<div class="marks" style="--n:${o.length}">${x}</div><div class="profile" style="--n:${o.length}">${S}</div><div class="phases" style="--n:${o.length}">${v.join("")}</div>`;
  }
  function D(d, o) {
    const g = d.date < o, w = d.status === "planned" && !g && d.kind !== "event" && d.kind !== "outside", T = d.status !== "planned" ? ` is-${d.status}` : "", S = i.has(d.id) ? " flash" : "", v = d.locked && d.kind !== "event" && d.kind !== "outside" ? '<span class="pin" title="You placed this. Coach won’t change it.">Yours</span>' : "", C = d.status === "done" ? '<span class="tick" aria-label="Done">✓</span>' : d.status === "missed" ? '<span class="miss">Missed</span>' : d.status === "skipped" ? '<span class="miss">Skipped</span>' : "", x = `data-item="${d.id}" ${w ? 'draggable="true"' : ""} tabindex="0"`;
    if (d.kind === "event") return `<div class="card k-event pr-${d.priority ?? "A"}" ${x}><span class="pri p-${d.priority ?? "A"}" title="${nt[d.priority ?? "A"]}">${d.priority ?? "A"}</span><b>${B(d.eventLabel)}</b></div>`;
    if (d.kind === "outside") {
      const y = d.actual;
      return `<div class="card k-outside${S}" ${x}><b>${B(y.name)}</b><span class="meta">${X(y.minutes)}, ${y.tss} TSS</span><span class="src">${y.source === "manual" ? "Outside" : y.source === "strava" ? "Strava" : te[y.source] ?? "Ride Breakaway"}</span></div>`;
    }
    if (d.kind === "strength") {
      const y = d.strength;
      return `<div class="card k-strength${T}${S}" ${x}><b>Lift: ${B((y.name.split("— ")[1] ?? y.name).toLowerCase())}</b><span class="meta">${y.minutes}m, ${y.exercises.length} exercises</span>${v}${C}</div>`;
    }
    const P = d.workout, h = Ie(d, a.settings);
    return `<div class="card k-ride z-${P.zone}${T}${S}" ${x}>
      <b>${B(P.name)}</b><span class="meta">${ce[P.zone]}, ${X(P.minutes)}, ${P.tss} TSS</span>
      ${Ee(P, { height: 22, ftp: a.settings.ftp })}
      <span class="foot"><span class="mode m-${h}">${te[h]}</span>${v}${C}</span></div>`;
  }
  function L(d) {
    var h, y;
    const o = m("cal"), g = o.scrollTop, w = !o.childElementCount, T = O(d), S = ((h = a.weeks[0]) == null ? void 0 : h.start) ?? T, v = [];
    for (let A = W(T, -14); A < S; A = W(A, 7)) v.push({ start: A, phase: "base", phaseWeek: 0, phaseWeeks: 0, recovery: !1, label: "Before your plan" });
    const C = [...v, ...a.weeks.filter((A) => A.start >= W(T, -14))], x = '<div class="row head"><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div><div>Sun</div><div>Week</div></div>', P = C.map((A) => {
      const H = re(a.settings, A.start), ie = [0, 1, 2, 3, 4, 5, 6].map((qe) => {
        const fe = W(A.start, qe), pt = ve(fe), on = pt.getDate() === 1 || qe === 0 ? _(fe) : String(pt.getDate());
        return `<div class="day ${[fe === d ? "today" : "", fe < d ? "past" : "", H[qe] === 0 ? "off" : ""].join(" ")}" data-date="${fe}"><span class="num">${on}</span>${E(fe).map((cn) => D(cn, d)).join("")}</div>`;
      }).join(""), pe = b(A.start);
      return `<div class="row wk-${A.phaseWeek ? A.phase : "pre"}${A.start === T ? " cur" : ""}" data-week-row="${A.start}">${ie}
        <div class="sum"><b>${B(A.label)}</b><span>${X(pe.min)}</span><span>${pe.tss} TSS</span>${pe.doneTss ? `<span class="done">${pe.doneTss} done</span>` : ""}
        ${A.phaseWeek && A.start >= T ? `<button type="button" class="link" data-a="week" data-week="${A.start}">Edit this week</button>` : ""}</div></div>`;
    }).join("");
    o.innerHTML = x + P, w ? (y = o.querySelector(".row.cur")) == null || y.scrollIntoView({ block: "start" }) : o.scrollTop = g;
  }
  function F(d) {
    const o = E(d), g = o.find((h) => h.kind === "ride"), w = o.find((h) => h.kind === "strength"), T = a.checkIns.find((h) => h.date === d), S = T ? kt(T, a.checkIns) : null, v = S && !(T != null && T.kept) ? $t(g, S) : null, C = a.items.filter((h) => h.status === "missed" && h.date >= W(d, -7) && h.kind !== "strength");
    let x = `<section class="today"><h2>Today, ${Me(d)} ${_(d)}</h2>`;
    if (g != null && g.workout) {
      const h = g.workout, y = Ie(g, a.settings);
      x += `<div class="tw z-${h.zone}"><h3>${B(h.name)}</h3><p class="meta">${ce[h.zone]}, ${X(h.minutes)}, ${h.tss} TSS, IF ${h.if.toFixed(2)}</p>
        ${Ee(h, { height: 70, ftpLine: !0, cls: "big", ftp: a.settings.ftp })}<p>${B(h.summary)}</p>
        ${g.status === "planned" ? `<div class="go">${ct(g)}
        <button type="button" class="primary" data-a="ride" data-item="${g.id}">Ride in ${te[y]}</button>
        ${y === "classic" && tt() ? `<label class="chk"><input type="checkbox" data-a="float"${a.settings.floatRide !== !1 ? " checked" : ""}> Float the ride panel on top of other windows</label>` : ""}</div>` : `<p class="state">${g.status === "done" ? "Done. Nice work." : "Skipped"}</p>`}</div>`;
    } else o.some((h) => h.kind === "event") ? x += '<p class="rest">Race day. Eat early, start easy, ride your own pace on the climbs.</p>' : o.some((h) => h.kind === "outside") || (x += '<p class="rest">Rest day. Recovery is where the fitness shows up.</p>');
    w != null && w.strength && (x += `<button type="button" class="liftline" data-item="${w.id}">${B(w.strength.name)}, ${w.strength.minutes} min${w.status === "done" ? " ✓" : ""}</button>`), x += "</section>", x += '<section class="checkin"><h2>Morning check-in</h2>', S && T ? (x += `<p class="ready r-${S.level}"><b>${S.level === "green" ? "Good to go" : S.level === "yellow" ? "Take it a bit easier" : "Back off today"}</b></p>
        <ul class="why">${S.reasons.map((h) => `<li>${B(h)}</li>`).join("")}</ul>`, v && g && (x += `<div class="sug"><p>${B(v.why)}</p><p>Suggested: <b>${B(v.workout.name)}</b>, ${ce[v.workout.zone]} ${X(v.workout.minutes)}</p>
        <button type="button" class="primary" data-a="accept-sug" data-item="${g.id}">Use the easier ride</button> <button type="button" data-a="dismiss-sug">Keep the plan</button></div>`), x += '<button type="button" class="link" data-a="checkin-edit">Edit today’s numbers</button>') : x += lt(), x += "</section>", C.length && (x += `<section class="missed"><h2>Missed this week</h2>${C.map((h) => {
      var y;
      return `<div class="mrow"><span>${B(((y = h.workout) == null ? void 0 : y.name) ?? "")} <small>${Me(h.date)}</small></span><button type="button" data-a="resched" data-item="${h.id}">Reschedule</button></div>`;
    }).join("")}</section>`);
    const P = a.changes.slice(0, 8);
    x += `<section class="changes"><h2>Plan changes</h2>${P.length ? `<ol>${P.map((h) => `<li><span class="when">${_(h.date)}</span> ${B(h.reason)}${h.before !== h.after ? `<span class="ba">${B(h.before)} <span aria-hidden="true">to</span><span class="sr"> became </span> ${B(h.after)}</span>` : ""}</li>`).join("")}</ol>` : '<p class="empty">Drag a workout to another day. Coach rebalances the week and explains every change here.</p>'}</section>`, m("side").innerHTML = x;
  }
  let z = !1, q = null;
  const de = "On strava.com: Settings, then My Account, then Download or Delete Your Account, then Request your archive. Strava emails you a link to a ZIP file; drop it here as is.";
  function M(d) {
    const o = d === "setup" ? q : a.settings.baseline;
    return `<div class="hist" data-r="hist-${d}">
      <p class="note">${de} You can also add FIT, GPX or TCX ride files. Everything is read on this computer and never uploaded.</p>
      <label class="drop" data-drop="${d}"><input type="file" data-a="hist-files" data-where="${d}" multiple accept=".zip,.csv,.fit,.gpx,.tcx,.gz">
        <b>Choose your Strava ZIP or ride files</b><span>or drop them here</span></label>
      <p class="hist-status" data-r="hist-status-${d}" role="status">${o ? He(o) : ""}</p>
      ${o != null && o.ftpEstimate ? `<button type="button" class="link" data-a="use-ftp" data-where="${d}" data-ftp="${o.ftpEstimate}">Use ${o.ftpEstimate} W as my FTP</button>` : ""}
      ${d === "settings" ? $e() : ""}
    </div>`;
  }
  const R = t.bridge.stravaEndpoint;
  let N = null, j = !1;
  function $e() {
    var o, g;
    if (!R) return '<p class="note strava-row">Connect Strava works inside Ride Breakaway.</p>';
    if (!N) return '<p class="note strava-row">Checking Strava…</p>';
    if (!N.configured) return '<p class="note strava-row">Strava connection isn’t set up on this site yet.</p>';
    if (!N.connected) return `<div class="strava-row"><a class="strava-btn" href="${Ma(R)}">Connect Strava</a><span class="note">New rides then come in automatically whenever you open Coach.</span></div>`;
    const d = (o = a.settings.strava) == null ? void 0 : o.lastSyncAt;
    return `<div class="strava-row"><span><b>Strava connected${(g = N.athlete) != null && g.firstname ? ` as ${B(N.athlete.firstname)}` : ""}.</b> ${j ? "Syncing…" : d ? `Last synced ${new Date(d).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}.` : "Not synced yet."}</span>
      <button type="button" class="link" data-a="strava-sync">Sync now</button><button type="button" class="link" data-a="strava-off">Disconnect</button></div>`;
  }
  function Re() {
    const d = l.open ? l.querySelector('[data-r="hist-settings"]') : null;
    d && (d.outerHTML = M("settings"));
  }
  async function en() {
    R && (N = await Rt(R), Re());
  }
  async function De(d = !1) {
    if (!R || j || r || (N || (N = await Rt(R)), !N.connected)) return;
    const o = a.settings.strava ?? {};
    if (!d && o.lastSyncAt && Date.now() - o.lastSyncAt < 30 * 6e4) return;
    j = !0, Re();
    const g = n();
    try {
      const w = o.lastActivity ? o.lastActivity - 3600 : Date.now() / 1e3 - 10368e3, { activities: T, more: S } = await $a(R, w), v = T.map((H) => {
        try {
          return ka(H);
        } catch {
          return null;
        }
      }).filter(Boolean);
      let C = [];
      try {
        C = await _e();
      } catch {
      }
      const x = Je(C, v);
      (x.added || x.updated) && await Ct(x.rides), a.settings.baseline = Oe(x.rides, a.settings.ftp, g) ?? a.settings.baseline;
      const P = a.items.filter((H) => H.kind === "outside").length, h = Xn(a, T.map((H) => ({ id: H.id, name: H.name, start: Date.parse(H.start), moving: H.moving, avgWatts: H.avgWatts, weightedWatts: H.weightedWatts })), g), y = Math.max(o.lastActivity ?? 0, ...v.map((H) => Math.floor(H.start / 1e3)));
      a.settings.strava = { lastActivity: y || o.lastActivity, lastSyncAt: S ? 0 : Date.now() }, j = !1;
      const A = a.items.filter((H) => H.kind === "outside").length - P;
      x.added || A ? U(h, `Strava: ${x.added} new ride${x.added === 1 ? "" : "s"}${A ? `, ${A} added to your calendar` : ""}.`) : (c(), d && G("Strava is up to date."), f()), S && De(!0);
    } catch (w) {
      j = !1, w.status === 401 ? (N = { configured: !0, connected: !1 }, G("Strava access ended. Connect again in Plan settings.")) : d && G(w instanceof Error ? w.message : "Strava sync failed.");
    }
    Re();
  }
  function He(d) {
    return [
      `${d.rides.toLocaleString()} rides on file. Last 6 weeks: ${d.weeklyHours} h a week, about ${d.weeklyTss} TSS.`,
      `Fitness (CTL) ${d.ctl}.`,
      d.longestMin ? `Longest recent ride ${X(d.longestMin)}.` : "",
      d.ftpEstimate ? `Your best 20 minutes suggests an FTP of about ${d.ftpEstimate} W.` : "",
      d.powerShare < 0.5 ? "Most recent rides have no power data, so their load is estimated from time." : ""
    ].filter(Boolean).join(" ");
  }
  async function it(d, o) {
    var T;
    const g = () => e.querySelector(`[data-r="hist-status-${o}"]`), w = (S) => {
      const v = g();
      v && (v.textContent = S);
    };
    if (d.length)
      try {
        w("Reading your files…");
        const S = await wa(d, (H) => w(`Reading rides: ${H.done} of ${H.total} files…`));
        let v = [];
        try {
          v = await _e();
        } catch {
        }
        const C = Je(v, S.rides);
        await Ct(C.rides);
        const x = n(), P = o === "setup" ? Number((T = e.querySelector('form[data-form="setup"] input[name="ftp"]')) == null ? void 0 : T.value) || 250 : a.settings.ftp, h = Oe(C.rides, P, x);
        if (!h) {
          w("No cycling rides were found in those files.");
          return;
        }
        const y = S.errors[0] ? `: ${S.errors[0].replace(/^.*?: /, "")}` : "", A = `${C.added ? `Added ${C.added} ride${C.added === 1 ? "" : "s"}` : "No new rides"}${S.skipped ? ` (${S.skipped} file${S.skipped === 1 ? "" : "s"} skipped${y})` : ""}. `;
        if (o === "setup") {
          q = h;
          const H = e.querySelector('[data-r="hist-setup"]');
          H && (H.outerHTML = M("setup")), w(A + He(h));
          const ie = e.querySelector('form[data-form="setup"] input[name="ftp"]');
          ie && !ie.value && h.ftpEstimate && (ie.value = String(h.ftpEstimate));
        } else
          a.settings.baseline = h, a = xe(a, x), l.open && dt(), U([], `${A}Your plan now builds from your recent training.`), w(A + He(h));
      } catch (S) {
        w(S instanceof Error ? S.message : "Those files couldn’t be read.");
      }
  }
  function tn(d) {
    const o = a.settings, g = !z, w = g ? ea() : o.ftp, T = (g ? null : Xe(o, d)) ?? { name: "", start: "", end: "" }, S = W(d, 7);
    m("setup").innerHTML = `<form class="setup" data-form="setup" novalidate>
      <h2 id="bc5SetupTitle">${z ? "Start a new plan" : "Welcome to Breakaway Coach"}</h2>
      <p class="lede">A few quick questions and Coach builds a training plan that fits your week. You can change any of it later in Plan settings.</p>
      <fieldset><legend>1. What are you training for?</legend>
        <label class="wide">Event name <input name="ename" maxlength="60" placeholder="Your race or big ride" value="${B(T.name)}"></label>
        <label>First day <input type="date" name="estart" min="${S}" value="${T.start}"></label>
        <label>Last day <span class="opt">(if it’s more than one day)</span><input type="date" name="eend" min="${S}" value="${T.end !== T.start ? T.end : ""}"></label>
        <label class="chk wide"><input type="checkbox" name="noevent"> No event yet. Build fitness over the next 16 weeks.</label>
        <p class="note">This is your A event: the plan is built around it. You can add more events (B and C) later in Plan settings.</p>
      </fieldset>
      <fieldset><legend>2. Your FTP</legend>
        <label>FTP in watts <input type="number" name="ftp" min="80" max="550" placeholder="e.g. 250" value="${w ?? ""}"></label>
        <p class="note">Your functional threshold power. Not sure? Use your best recent estimate and update it later.</p>
      </fieldset>
      <fieldset><legend>3. Time you can train</legend>
        <p class="note">Minutes you can ride each day in a normal week, and which days are rest days.</p>
        ${je(o.availability)}
        <p class="total" data-r="setup-total"></p>
      </fieldset>
      <fieldset><legend>4. Bring your ride history <span class="opt">(optional)</span></legend>
        <p class="note">With your past rides, Coach starts the plan from your current fitness instead of guessing.</p>
        ${M("setup")}
      </fieldset>
      <p class="err" data-r="setup-err" role="alert"></p>
      <div class="btns"><button type="submit" class="primary">Build my plan</button>${z ? '<button type="button" data-a="setup-cancel">Keep my current plan</button>' : ""}</div>
    </form>`, Se();
  }
  function Se() {
    const d = e.querySelector('form[data-form="setup"]');
    if (!d) return;
    const o = [0, 1, 2, 3, 4, 5, 6].reduce((w, T) => w + Math.max(0, Number(d.elements.namedItem(`a${T}`).value) || 0), 0);
    m("setup-total").textContent = `${X(o)} a week`, m("setup-err").textContent = "";
    const g = d.elements.namedItem("noevent").checked;
    for (const w of ["ename", "estart", "eend"]) d.elements.namedItem(w).disabled = g;
  }
  function ct(d) {
    const o = Ke(d), g = Ie(d), w = Ca.filter((S) => S !== g);
    return `${d.mode && d.mode !== o.mode ? `<p class="pick"><b>You chose ${te[g]}.</b> Coach’s pick is ${te[o.mode]}: ${B(o.why)}</p>` : `<p class="pick"><b>Coach’s pick: ${te[o.mode]}.</b> ${B(o.why)}</p>`}<p class="alts-modes">${w.map((S) => `<button type="button" class="link" data-a="mode" data-mode="${S}" data-item="${d.id}">${S === o.mode ? `Back to ${te[S]}` : `Ride in ${te[S]} instead`}</button>`).join(" ")}</p>`;
  }
  function lt(d, o) {
    const g = o ?? { bodyBattery: 70, sleepScore: 75, hrvStatus: "balanced", feel: 3 };
    return `<form class="ci" data-form="checkin">
      <label>Body Battery <input name="bb" type="number" min="0" max="100" required value="${g.bodyBattery}"></label>
      <label>Sleep score <input name="sleep" type="number" min="0" max="100" required value="${g.sleepScore}"></label>
      <label>HRV status <select name="hrv">${["balanced", "unbalanced", "low", "poor"].map((w) => `<option value="${w}"${w === g.hrvStatus ? " selected" : ""}>${w[0].toUpperCase() + w.slice(1)}</option>`).join("")}</select></label>
      <label>Overnight HRV <input name="hrvms" type="number" min="5" max="250" placeholder="ms" value="${g.hrvMs ?? ""}"></label>
      <label>Resting HR <input name="rhr" type="number" min="25" max="120" placeholder="bpm" value="${g.restingHr ?? ""}"></label>
      <label>How do you feel? <select name="feel">${[[5, "Great"], [4, "Good"], [3, "Normal"], [2, "Below par"], [1, "Awful"]].map(([w, T]) => `<option value="${w}"${w === g.feel ? " selected" : ""}>${T}</option>`).join("")}</select></label>
      <button type="submit" class="primary">Save check-in</button></form>`;
  }
  function ue(d) {
    l.innerHTML = `<form method="dialog" class="x"><button aria-label="Close">Close</button></form>${d}`, l.open || l.showModal();
  }
  function ze(d) {
    const o = a.items.find((y) => y.id === d);
    if (!o) return;
    const g = n(), w = o.status === "planned" && o.date >= g, T = w && o.kind !== "event" ? `<label class="move">Move to <input type="date" data-a="move-date" data-item="${o.id}" min="${g}" value="${o.date}"></label>` : "", S = o.kind === "ride" || o.kind === "strength" ? `<div class="btns">${o.status === "planned" ? `<button type="button" data-a="done" data-item="${o.id}">Mark done</button><button type="button" data-a="skip" data-item="${o.id}">Skip</button>` : ""}
         ${o.status === "missed" ? `<button type="button" data-a="resched" data-item="${o.id}">Reschedule</button>` : ""}
         ${o.status !== "planned" && o.status !== "missed" ? `<button type="button" data-a="undo" data-item="${o.id}">Set back to planned</button>` : ""}</div>` : "";
    if (o.kind === "strength") {
      const y = o.strength;
      ue(`<h2>${B(y.name)}</h2><p class="meta">${Me(o.date)} ${_(o.date)}, ${y.minutes} min. ${B(y.focus)}.</p>
        <table class="ex"><thead><tr><th>Exercise</th><th>Sets</th><th>Reps</th><th>No gym?</th></tr></thead><tbody>
        ${y.exercises.map((A) => `<tr><td>${B(A.name)}${A.note ? `<small>${B(A.note)}</small>` : ""}</td><td>${A.sets}</td><td>${B(A.reps)}</td><td>${B(A.alt)}</td></tr>`).join("")}</tbody></table>
        <p class="note">Lift after your ride on the same day when you can, and keep 2 reps in reserve. Coach won’t move lifting sessions for you.</p>${T}${S}`);
      return;
    }
    if (o.kind !== "ride") {
      const y = o.actual;
      ue(`<h2>${B(o.eventLabel ?? (y == null ? void 0 : y.name))}</h2><p class="meta">${Me(o.date)} ${_(o.date)}${y ? `, ${X(y.minutes)}, ${y.tss} TSS${y.avgPower ? `, ${y.avgPower} W average` : ""}` : ""}</p>
        ${o.kind === "event" ? `<p><span class="pri p-${o.priority ?? "A"}">${o.priority ?? "A"}</span> ${nt[o.priority ?? "A"]}. ${o.priority === "C" ? "Coach trains through it: no hard ride the day before, an easy day after." : o.priority === "B" ? "Coach eases off for two days before it, with openers the day before, and keeps the day after easy." : "The plan builds toward this event and tapers for it."}</p><p class="note">Change or add events in Plan settings.</p>` : ""}
        ${o.kind === "outside" ? `<div class="btns"><button type="button" data-a="delete" data-item="${o.id}">Remove this ride</button></div>` : ""}`);
      return;
    }
    const v = o.workout, C = re(a.settings, O(o.date))[le(o.date)], x = w ? gn(v, C) : [];
    let P = 0;
    const h = v.steps.map((y) => {
      const A = `<tr><td>${Math.floor(P / 60)}:${String(P % 60).padStart(2, "0")}</td><td>${X(Math.round(y.sec / 60)) || `${y.sec}s`}</td><td>${y.end !== void 0 ? `${Math.round(y.start * a.settings.ftp)}–${Math.round(y.end * a.settings.ftp)}` : Math.round(y.start * a.settings.ftp)} W</td></tr>`;
      return P += y.sec, A;
    }).join("");
    ue(`<h2>${B(v.name)}</h2><p class="meta">${Me(o.date)} ${_(o.date)}. ${ce[v.zone]}, level ${v.level.toFixed(1)}, ${X(v.minutes)}, ${v.tss} TSS, IF ${v.if.toFixed(2)}${o.locked ? ". You placed this; Coach won’t change it." : ""}</p>
      ${Ee(v, { height: 90, ftpLine: !0, cls: "big", ftp: a.settings.ftp })}<p>${B(v.summary)}</p>
      <div class="row2">${T}${w ? `<div class="pick-wrap">${ct(o)}</div>` : ""}</div>
      ${S}
      ${x.length ? `<h3>Swap for</h3><div class="alts">${x.map((y, A) => `<button type="button" class="alt z-${y.zone}" data-a="swap" data-item="${o.id}" data-alt="${A}"><em>${Pa(v, y)}</em><b>${B(y.name)}</b><span>${ce[y.zone]}, ${X(y.minutes)}, ${y.tss} TSS</span>${Ee(y, { height: 18, ftp: a.settings.ftp })}</button>`).join("")}</div>` : ""}
      <details><summary>Every block</summary><table class="steps"><thead><tr><th>Starts</th><th>Length</th><th>Target</th></tr></thead><tbody>${h}</tbody></table></details>`), l.dataset.alts = JSON.stringify(x);
  }
  function dt() {
    const d = a.settings;
    ue(`<h2>Plan settings</h2><form data-form="settings" class="settings">
      <fieldset><legend>Your usual week</legend><p class="note">Minutes you can train each day. Leave 0 for days you can’t ride.</p>
      ${je(d.availability)}
      <p class="total" data-r="avail-total"></p></fieldset>
      <fieldset><legend>Fitness</legend><label>FTP (watts) <input type="number" name="ftp" min="80" max="550" value="${d.ftp}" required></label></fieldset>
      <fieldset><legend>Ride history</legend>${M("settings")}</fieldset>
      <fieldset class="events"><legend>Events</legend>
        <p class="note">A: your main goals. The plan builds toward them with a full taper. B: important. A short taper with openers the day before. C: just for fun. Train through it, with an easy day after.</p>
        <div class="evlist" data-r="evlist">${oe(d).map(Ft).join("")}</div>
        <button type="button" data-a="add-event">Add an event</button>
      </fieldset>
      <p class="note">Saving rebuilds the plan from today. Workouts you moved or chose, and completed rides, stay as they are.</p>
      <div class="btns"><button type="submit" class="primary">Save and rebuild plan</button></div></form>
      <div class="restart"><h3>Start over</h3><p class="note">Set up a brand-new plan from scratch. Your current plan, check-ins and history on this browser are replaced.</p>
      <button type="button" data-a="restart">Start over with a new plan</button></div>`);
  }
  function nn(d) {
    const o = re(a.settings, d), g = !!a.settings.weekOverrides[d];
    ue(`<h2>Week of ${_(d)}</h2><p class="note">Busy week? Set the time you actually have and Coach re-plans just this week.</p>
      <form data-form="week" data-week="${d}" class="settings">${je(o)}
      <div class="btns"><button type="submit" class="primary">Re-plan this week</button>${g ? '<button type="button" data-a="week-reset" data-week="' + d + '">Use my usual week</button>' : ""}</div></form>`);
  }
  function an() {
    const d = n();
    ue(`<h2>Log a ride</h2><p class="note">Outside rides count toward your plan. Rides in Spindlkin, Cycle Quest and Classic are added automatically.</p>
      <form data-form="log" class="settings">
        <label>Date <input type="date" name="date" value="${d}" max="${d}" required></label>
        <label>Name <input name="name" placeholder="Saturday group ride" maxlength="60"></label>
        <label>Duration (minutes) <input type="number" name="min" min="10" max="900" required></label>
        <label>Average power (W) <input type="number" name="pw" min="30" max="600" placeholder="optional"></label>
        <label>How hard was it? <select name="rpe">${[[3, "Easy"], [5, "Moderate"], [7, "Hard"], [9, "Very hard"]].map(([o, g]) => `<option value="${o}"${o === 5 ? " selected" : ""}>${g}</option>`).join("")}</select></label>
        <button type="submit" class="primary">Save ride</button></form>`);
  }
  function U(d, o) {
    i = new Set(d.map((w) => w.itemId)), c(), f();
    const g = d.filter((w) => !w.reason.startsWith("You ")).length;
    G(o ?? (d.length ? g ? `Plan updated. Coach made ${g} adjustment${g === 1 ? "" : "s"} to keep the week balanced.` : "Plan updated." : "No change.")), window.setTimeout(() => {
      i.clear(), e.querySelectorAll(".flash").forEach((w) => w.classList.remove("flash"));
    }, 2400);
  }
  let ut = 0;
  function G(d) {
    const o = p;
    o.textContent = d, o.classList.add("on"), clearTimeout(ut), ut = window.setTimeout(() => o.classList.remove("on"), 4200);
  }
  e.addEventListener("click", (d) => {
    var S, v, C, x, P;
    const o = d.target.closest("[data-a],[data-item],[data-week]");
    if (!o) return;
    const g = o.dataset.a, w = o.dataset.item ?? "", T = n();
    switch (g) {
      case "close":
        (S = t.onClose) == null || S.call(t);
        return;
      case "settings":
        r || (dt(), en());
        return;
      case "restart": {
        if (o.dataset.armed !== "1") {
          o.dataset.armed = "1", o.textContent = "Click again to replace your plan";
          return;
        }
        z = !0, r = !0, l.close(), f();
        return;
      }
      case "use-ftp": {
        const h = o.dataset.ftp ?? "", y = o.dataset.where === "setup" ? 'form[data-form="setup"]' : 'form[data-form="settings"]', A = e.querySelector(`${y} input[name="ftp"]`);
        A && (A.value = h, A.focus()), G(o.dataset.where === "setup" ? `FTP set to ${h} W.` : `FTP set to ${h} W. Save to rebuild your plan with it.`);
        return;
      }
      case "strava-sync":
        De(!0);
        return;
      case "strava-off": {
        if (!R) return;
        if (o.dataset.armed !== "1") {
          o.dataset.armed = "1", o.textContent = "Click again to disconnect";
          return;
        }
        Sa(R).then(() => {
          N = { configured: !0, connected: !1 }, a.settings.strava = {}, c(), Re(), G("Strava disconnected. Rides already imported stay in your history.");
        });
        return;
      }
      case "add-event": {
        const h = e.querySelector('[data-r="evlist"]');
        h && (h.insertAdjacentHTML("beforeend", Ft()), (v = h.querySelector('[data-ev-row]:last-child [data-f="name"]')) == null || v.focus());
        return;
      }
      case "remove-event":
        (C = o.closest("[data-ev-row]")) == null || C.remove();
        return;
      case "setup-cancel":
        z = !1, r = !1, f();
        return;
      case "log":
        r || an();
        return;
      case "week":
        nn(o.dataset.week);
        return;
      case "week-reset":
        delete a.settings.weekOverrides[o.dataset.week], a = xe(a, Wt(T, o.dataset.week)), l.close(), U([], "This week is back to your usual schedule.");
        return;
      case "ride": {
        const h = a.items.find((y) => y.id === w);
        if (!h) return;
        (x = t.onRideStart) == null || x.call(t), u.start(h, Ie(h, a.settings), a.settings.ftp, (y) => {
          h.status = "done", h.actual = { minutes: y.minutes, tss: y.tss, avgPower: y.avgTarget, source: "classic", name: h.workout.name, startedAt: y.startedAt }, U([], `${h.workout.name} saved: ${y.minutes} min, ${y.tss} TSS.`);
        }, { float: a.settings.floatRide !== !1 });
        return;
      }
      case "done":
      case "skip":
      case "undo": {
        const h = _n(a, w, g === "done" ? "done" : g === "skip" ? "skipped" : a.items.find((y) => y.id === w).date < T ? "missed" : "planned", T);
        l.close(), U(h, g === "done" ? "Marked done." : g === "skip" ? "Skipped. The rest of the week is unchanged unless it needed balancing." : "Set back.");
        return;
      }
      case "resched": {
        const h = jn(a, w, T);
        l.open && l.close(), U(h, h.length ? void 0 : "No open day in the next week has room for it. Try moving it yourself.");
        return;
      }
      case "swap": {
        const y = JSON.parse(l.dataset.alts || "[]")[Number(o.dataset.alt)];
        if (!y) return;
        const A = wt(a, w, y, T);
        l.close(), U(A);
        return;
      }
      case "accept-sug": {
        const h = a.items.find((H) => H.id === w), y = a.checkIns.find((H) => H.date === T);
        if (!h || !y) return;
        const A = $t(h, kt(y, a.checkIns));
        if (!A) return;
        U(wt(a, w, A.workout, T, "Eased today based on your morning check-in."));
        return;
      }
      case "dismiss-sug": {
        const h = a.checkIns.find((y) => y.date === T);
        h && (h.kept = !0), c(), f();
        return;
      }
      case "checkin-edit": {
        const h = e.querySelector(".checkin");
        h && (h.innerHTML = `<h2>Morning check-in</h2>${lt(T, a.checkIns.find((y) => y.date === T))}`);
        return;
      }
      case "delete":
        a.items = a.items.filter((h) => h.id !== w), l.close(), U([], "Ride removed.");
        return;
      case "mode": {
        const h = a.items.find((A) => A.id === w);
        if (!h) return;
        const y = o.dataset.mode;
        h.mode = y === Ke(h).mode ? void 0 : y, c(), f(), l.open && ze(h.id);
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
    w && !g && ze(w);
  }), e.addEventListener("keydown", (d) => {
    const o = d.target;
    (d.key === "Enter" || d.key === " ") && o.matches(".card[data-item]") && (d.preventDefault(), ze(o.dataset.item));
  }), e.addEventListener("input", (d) => {
    d.target.closest('form[data-form="setup"]') && Se();
  }), e.addEventListener("change", (d) => {
    var w, T;
    const o = d.target;
    if (o.dataset.a === "dayoff") {
      const S = o.closest(".dayslot"), v = S == null ? void 0 : S.querySelector('input[type="number"]');
      S && v && (o.checked ? (Number(v.value) > 0 && (v.dataset.prev = v.value), v.value = "0", v.disabled = !0) : (v.disabled = !1, v.value = v.dataset.prev && Number(v.dataset.prev) > 0 ? v.dataset.prev : "60", v.focus()), S.classList.toggle("is-off", o.checked)), Se();
      return;
    }
    if (o.matches('.dayslot input[type="number"]') && !(Number(o.value) > 0)) {
      const S = (w = o.closest(".dayslot")) == null ? void 0 : w.querySelector('[data-a="dayoff"]');
      S && (S.checked = !0, o.value = "0", o.disabled = !0, (T = o.closest(".dayslot")) == null || T.classList.add("is-off")), Se();
      return;
    }
    if (o.dataset.a === "hist-files") {
      it(Array.from(o.files ?? []), o.dataset.where), o.value = "";
      return;
    }
    if (o.closest('form[data-form="setup"]')) {
      Se();
      return;
    }
    const g = n();
    if (o.dataset.a === "float") {
      a.settings.floatRide = o.checked, c();
      return;
    }
    if (o.dataset.a === "move-date" && o.value) {
      const S = bt(a, o.dataset.item, o.value, g);
      l.close(), U(S);
    }
  }), e.addEventListener("submit", async (d) => {
    const o = d.target;
    if (!o.dataset.form) return;
    d.preventDefault();
    const g = new FormData(o), w = (v) => Number(g.get(v)), T = n(), S = (v) => g.get(v) === "" || g.get(v) === null ? void 0 : Number(g.get(v));
    if (o.dataset.form === "setup") {
      const v = (pe) => {
        m("setup-err").textContent = pe;
      }, C = g.get("noevent") === "on";
      let x = String(g.get("estart") ?? ""), P = String(g.get("eend") ?? "") || x;
      const h = C ? "Fitness block" : String(g.get("ename") ?? "").trim();
      if (C)
        x = W(T, 112), P = x;
      else {
        if (!h) return v("Give your event a name.");
        if (!at(x)) return v("Pick the first day of your event.");
        if (x < W(T, 7)) return v("Pick an event at least a week away, or choose “No event yet”.");
        if (P < x) return v("The last day can’t be before the first day.");
        if (J(x, P) > 21) return v("Coach plans events up to three weeks long.");
      }
      const y = w("ftp");
      if (!(y >= 80 && y <= 550)) return v("Enter an FTP between 80 and 550 watts.");
      const A = Ve(g), H = Ue(A);
      if (H) return v(H);
      const ie = { ...gt(T), ftp: y, availability: A, events: [{ id: `ev-${Date.now().toString(36)}`, name: h, start: x, end: P, miles: 0, climbPerDayFt: 0, priority: "A" }], baseline: q };
      a = St(ie, T), r = !1, z = !1, q = null, c(), m("cal").innerHTML = "", f(), G(`Your plan is ready: ${a.weeks.length} weeks to ${h}.`);
      return;
    }
    if (o.dataset.form === "checkin") {
      const v = { date: T, bodyBattery: w("bb"), sleepScore: w("sleep"), hrvStatus: g.get("hrv"), hrvMs: S("hrvms"), restingHr: S("rhr"), feel: w("feel") };
      a.checkIns = [...a.checkIns.filter((C) => C.date !== T), v].slice(-120), c(), f();
      return;
    }
    if (o.dataset.form === "settings") {
      const v = a.settings, C = La(o);
      if (typeof C == "string") {
        G(C);
        return;
      }
      const x = Ve(g), P = Ue(x);
      if (P) {
        G(P);
        return;
      }
      if (v.availability = x, v.ftp = Math.min(550, Math.max(80, w("ftp"))), v.events = C, v.baseline)
        try {
          v.baseline = Oe(await _e(), v.ftp, T) ?? v.baseline;
        } catch {
        }
      a = xe(a, T), l.close(), U([], "Plan rebuilt from today. Your moved and completed workouts were kept.");
      return;
    }
    if (o.dataset.form === "week") {
      const v = o.dataset.week, C = Ve(g), x = Ue(C);
      if (x) {
        G(x);
        return;
      }
      a.settings.weekOverrides[v] = C, a = xe(a, Wt(T, v)), l.close(), U([], `Week of ${_(v)} re-planned around your time.`);
      return;
    }
    if (o.dataset.form === "log") {
      const v = rt(a, { date: String(g.get("date")), minutes: w("min"), avgPower: S("pw"), rpe: w("rpe"), name: String(g.get("name") || "").trim() || void 0 }, T);
      l.close(), U(v, v.length > 1 ? void 0 : "Ride saved.");
      return;
    }
  }), e.addEventListener("dragstart", (d) => {
    const o = d.target.closest('.card[draggable="true"]');
    !o || !d.dataTransfer || (d.dataTransfer.setData("text/plain", o.dataset.item), d.dataTransfer.effectAllowed = "move", o.classList.add("dragging"), e.classList.add("is-dragging"));
  }), e.addEventListener("dragend", () => {
    e.classList.remove("is-dragging"), e.querySelectorAll(".dragging,.drop").forEach((d) => d.classList.remove("dragging", "drop"));
  }), e.addEventListener("dragover", (d) => {
    var w;
    const o = d.target.closest(".drop");
    if (o && ((w = d.dataTransfer) != null && w.types.includes("Files"))) {
      d.preventDefault(), o.classList.add("over");
      return;
    }
    const g = d.target.closest(".day");
    !g || g.dataset.date < n() || (d.preventDefault(), e.querySelectorAll(".drop").forEach((T) => T !== g && T.classList.remove("drop")), g.classList.add("drop"));
  }), e.addEventListener("drop", (d) => {
    var T, S;
    const o = d.target.closest(".drop");
    if (o && ((T = d.dataTransfer) != null && T.files.length)) {
      d.preventDefault(), o.classList.remove("over"), it(Array.from(d.dataTransfer.files), o.dataset.drop);
      return;
    }
    const g = d.target.closest(".day"), w = (S = d.dataTransfer) == null ? void 0 : S.getData("text/plain");
    !g || !w || (d.preventDefault(), U(bt(a, w, g.dataset.date, n())));
  });
  async function sn() {
    const d = n();
    if (r) {
      f();
      return;
    }
    Kn(a, d);
    try {
      const o = await t.bridge.getPlatformRides(), g = Zn(a, o, d);
      g.length && (c(), G(`Added ${g.filter((w) => /ride/i.test(w.reason)).length || "new"} Ride Breakaway ride(s) to your calendar.`));
    } catch {
    }
    c(), f(), De();
  }
  function rn(d) {
    G({
      connected: "Strava connected. Bringing in your rides…",
      denied: "Strava wasn’t connected: access was declined.",
      noactivities: "Strava needs permission to read your activities. Connect again and leave “View data about your activities” checked.",
      expired: "The Strava sign-in took too long. Try Connect Strava again.",
      failed: "Strava didn’t finish connecting. Try again in a minute."
    }[d] ?? "Strava sign-in finished."), d === "connected" && (N = null, a.settings.strava && (a.settings.strava.lastSyncAt = 0), De(!0));
  }
  return Ta(e), f(), { refresh: sn, render: f, stravaReturn: rn, runtime: u.runtime, get state() {
    return a;
  } };
}
const Wt = (e, t) => e > t ? e : t, nt = { A: "A: main goal", B: "B: important", C: "C: just for fun" };
function Ft(e = {}) {
  const t = e.priority ?? "B";
  return `<div class="evrow" data-ev-row data-id="${B(e.id ?? "")}" data-miles="${e.miles ?? 0}" data-climb="${e.climbPerDayFt ?? 0}">
    <label class="evname">Event <input data-f="name" maxlength="60" placeholder="Race or big ride" value="${B(e.name ?? "")}"></label>
    <label>First day <input type="date" data-f="start" value="${e.start ?? ""}"></label>
    <label>Last day <input type="date" data-f="end" value="${e.end && e.end !== e.start ? e.end : ""}"></label>
    <label>Priority <select data-f="pri">${["A", "B", "C"].map((n) => `<option value="${n}"${n === t ? " selected" : ""}>${nt[n]}</option>`).join("")}</select></label>
    <button type="button" class="link" data-a="remove-event">Remove</button>
  </div>`;
}
function La(e) {
  const t = [];
  for (const s of Array.from(e.querySelectorAll("[data-ev-row]"))) {
    const r = (p) => {
      var m;
      return (((m = s.querySelector(`[data-f="${p}"]`)) == null ? void 0 : m.value) ?? "").trim();
    }, a = r("name"), i = r("start"), c = r("end") || i, u = r("pri");
    if (!(!a && !i)) {
      if (!a) return "Give every event a name.";
      if (!at(i)) return `Pick the first day for ${a}.`;
      if (c < i) return `${a}: the last day can’t be before the first day.`;
      if (J(i, c) > 21) return `${a}: Coach plans events up to three weeks long.`;
      t.push({
        id: s.dataset.id || `ev-${Date.now().toString(36)}-${t.length}`,
        name: a,
        start: i,
        end: c,
        priority: u,
        miles: Number(s.dataset.miles) || 0,
        climbPerDayFt: Number(s.dataset.climb) || 0
      });
    }
  }
  if (!t.some((s) => s.priority === "A")) return "Mark at least one event as A, your main goal. The plan is built around it.";
  const n = t.filter((s) => s.priority === "A").sort((s, r) => s.start.localeCompare(r.start));
  for (let s = 1; s < n.length; s++) if (n[s].start <= n[s - 1].end) return `${n[s - 1].name} and ${n[s].name} overlap. Make one of them B.`;
  return t.sort((s, r) => s.start.localeCompare(r.start));
}
function je(e) {
  return `<div class="avail">${un.map((t, n) => {
    const s = !(e[n] > 0);
    return `<div class="dayslot${s ? " is-off" : ""}"><label>${t}<input type="number" name="a${n}" min="0" max="480" step="15" value="${s ? 0 : e[n]}"${s ? " disabled" : ""} data-prev="${s ? 60 : e[n]}" aria-label="${t} minutes"></label>
      <label class="off" title="Rest day: no rides or lifting"><input type="checkbox" data-a="dayoff" data-day="${n}"${s ? " checked" : ""} aria-label="${t} is a rest day"> Off</label></div>`;
  }).join("")}</div><p class="note rest-rule">Tick Off for your rest days (at least one a week). Coach never schedules rides or lifting on them.</p>`;
}
const Ve = (e) => [0, 1, 2, 3, 4, 5, 6].map((t) => Math.max(0, Math.min(480, Number(e.get(`a${t}`)) || 0)));
function Ue(e) {
  return e.some((t) => t < 30) ? e.filter((t) => t >= 30).length < 2 ? "Coach needs at least two days with 30 minutes or more." : "" : "Pick at least one rest day. No one should train seven days a week.";
}
function Pa(e, t) {
  return t.zone !== e.zone ? t.zone === "recovery" ? "Recovery spin" : `${ce[t.zone]} instead` : t.minutes < e.minutes ? `${e.minutes - t.minutes} min shorter` : t.minutes > e.minutes ? `${t.minutes - e.minutes} min longer` : t.level < e.level ? "Easier" : "Harder";
}
const Nt = "https://fonts.googleapis.com/css2?family=Barlow+Semi+Condensed:wght@500;600;700&family=Barlow:wght@400;500;600&display=swap";
function Da(e, t = {}) {
  if (!document.querySelector(`link[href="${Nt}"]`)) {
    const p = document.createElement("link");
    p.rel = "stylesheet", p.href = Nt, document.head.append(p);
  }
  const n = document.createElement("div");
  n.id = "breakawayCoachScreen", n.hidden = !0, n.setAttribute("role", "region"), n.setAttribute("aria-label", "Breakaway Coach"), document.body.append(n);
  const s = () => {
    n.hidden = !0, document.body.classList.remove("coach-planning");
  }, r = Aa(n, { bridge: e, onClose: t.openOnMount ? void 0 : s, onRideStart: t.openOnMount ? void 0 : s }), a = () => {
    n.hidden = !1, document.body.classList.add("coach-planning"), r.refresh();
  };
  document.addEventListener("click", (p) => {
    p.target instanceof Element && p.target.closest("#openBreakawayCoach") && a();
  }), document.addEventListener("keydown", (p) => {
    p.key === "Escape" && !n.hidden && !n.querySelector("dialog[open]") && !t.openOnMount && s();
  }), t.openOnMount && a();
  const i = new URLSearchParams(location.search), c = i.get("strava");
  c && (i.delete("strava"), history.replaceState(history.state, "", location.pathname + (i.toString() ? `?${i}` : "") + location.hash), t.openOnMount || a(), r.stravaReturn(c));
  const u = r.runtime;
  return {
    tick: u.tick,
    finish: u.finish,
    endCoaching: u.endCoaching,
    snapshot: u.snapshot,
    get mode() {
      return u.mode;
    },
    get active() {
      return u.active;
    },
    open: a,
    close: s
  };
}
export {
  Da as mountCoach
};
