const lt = (e) => String(e).padStart(2, "0"), Ee = (e) => `${e.getFullYear()}-${lt(e.getMonth() + 1)}-${lt(e.getDate())}`, ge = (e) => {
  const [t, n, s] = e.split("-").map(Number);
  return new Date(t, n - 1, s, 12);
}, W = (e, t) => {
  const n = ge(e);
  return n.setDate(n.getDate() + t), Ee(n);
}, ie = (e) => (ge(e).getDay() + 6) % 7, O = (e) => W(e, -ie(e)), ce = (e, t) => Math.round((ge(t).getTime() - ge(e).getTime()) / 864e5), an = () => Ee(/* @__PURE__ */ new Date()), It = (e) => typeof e == "string" && /^\d{4}-\d{2}-\d{2}$/.test(e), sn = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], Bt = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], Y = (e) => {
  const t = ge(e);
  return `${sn[t.getMonth()]} ${t.getDate()}`;
}, Se = (e) => Bt[ie(e)], rn = Bt, on = {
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
}, cn = ["sweetspot", "threshold", "vo2", "anaerobic"], Ce = (e) => cn.includes(e), Ge = (e, t, n) => Math.max(t, Math.min(n, e)), Be = (e, t = 2) => Math.round(e * 10 ** t) / 10 ** t;
function Ft(e) {
  let t = 0, n = 0;
  for (const r of e) {
    const a = r.start, i = r.end ?? r.start, l = r.end === void 0 ? 1 : 8;
    let u = 0;
    for (let p = 0; p < l; p++) {
      const m = a + (i - a) * ((p + 0.5) / l);
      u += m ** 4;
    }
    n += u / l * r.sec, t += r.sec;
  }
  const s = t ? (n / t) ** 0.25 : 0;
  return { seconds: t, if: Be(s), tss: Math.round(t / 3600 * s * s * 100) };
}
function ln(e, t, n) {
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
function dn(e, t, n, s = 0) {
  const r = on[e];
  return r[(Math.round(t / 15) + n + s) % r.length];
}
function G(e, t, n, s = {}) {
  t = Ge(Math.round(t / 5) * 5, 20, 360), n = Be(Ge(n, 1, 10), 1);
  const r = s.variant ?? "standard", a = [], i = t >= 45 ? 10 : 5, l = t >= 45 ? 5 : 3;
  let u = t - i - l;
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
      const b = u - k * 30;
      b > 0 && a.push({ sec: b * 60, start: f }), p = `Steady aerobic riding at ${Math.round(f * 100)}% with short tempo surges every 30 minutes to build durability.`;
    } else
      a.push({ sec: u * 60, start: f }), p = `Steady aerobic riding at ${Math.round(f * 100)}% FTP. Smooth pedaling, fuel early.`;
  } else {
    const f = ln(e, n, r);
    f.work = e === "vo2" ? Math.round(f.work * 2) / 2 : e === "anaerobic" ? Math.round(f.work * 4) / 4 : Math.round(f.work), f.rest = e === "vo2" ? f.work : f.rest, f.work > u && (f.work = Math.floor(u));
    const k = f.work + f.rest;
    let b = Math.max(1, Math.floor((u + f.rest) / k));
    b = Math.max(1, Math.min(b, Math.floor(f.maxWork / f.work)));
    for (let D = 0; D < b; D++) {
      if (r === "overunder" && e === "threshold") {
        const L = Math.max(1, Math.round(f.work / 3));
        for (let F = 0; F < L; F++)
          a.push({ sec: 120, start: 0.95 }), a.push({ sec: 60, start: 1.05 });
      } else
        a.push({ sec: Math.round(f.work * 60), start: Be(f.on) });
      D < b - 1 && a.push({ sec: Math.round(f.rest * 60), start: f.off });
    }
    const E = a.slice(1).reduce((D, L) => D + L.sec, 0) / 60, v = u - E;
    v >= 1 && a.push({ sec: Math.round(v * 60), start: 0.65 });
    const A = f.work < 1 ? `${Math.round(f.work * 60)} sec` : `${Be(f.work, 1)} min`;
    p = `${b} × ${A} ${f.label} at ${Math.round(f.on * 100)}% FTP` + (v >= 5 ? `, finishing with ${Math.round(v)} min endurance.` : ".");
  }
  a.push({ sec: l * 60, start: 0.65, end: 0.45 }), u = 0;
  const m = Ft(a), d = s.opener ? "Starting Line" : dn(e, t, Math.floor(n), r === "standard" ? 0 : 3);
  return {
    id: `${e}-${t}-${n}-${r}${s.opener ? "-op" : ""}`,
    name: d,
    zone: e,
    level: n,
    minutes: Math.round(m.seconds / 60),
    steps: a,
    if: m.if,
    tss: m.tss,
    summary: p
  };
}
function un(e, t) {
  const n = [], s = (r) => {
    !n.some((a) => a.id === r.id) && r.id !== e.id && n.push(r);
  };
  return s(G(e.zone, e.minutes, e.level - 1)), s(G(e.zone, e.minutes, e.level + 1)), e.minutes > 45 && s(G(e.zone, e.minutes - 30, e.level)), e.minutes + 30 <= Math.max(t, e.minutes) && s(G(e.zone, e.minutes + 30, e.level)), Ce(e.zone) && s(G("endurance", e.minutes, 3)), s(G("recovery", Math.min(60, e.minutes), 1)), n;
}
const pn = (e, t, n) => {
  let s = 0;
  for (const r of e.steps) {
    if (n < s + r.sec) {
      const a = r.end === void 0 ? r.start : r.start + (r.end - r.start) * ((n - s) / r.sec);
      return Math.round(a * t);
    }
    s += r.sec;
  }
  return 0;
}, fn = {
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
}, mn = {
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
}, hn = {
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
}, gn = {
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
function vn(e, t, n) {
  return e === "event" || e === "taper" || n <= 2 ? 0 : t ? e === "base" ? 1 : 0 : e === "base" ? 2 : 1;
}
function dt(e, t) {
  return e === "base" ? t % 2 === 0 ? fn : mn : e === "build" ? hn : gn;
}
function Ue(e, t) {
  const s = (e.movingSeconds && e.movingSeconds > 0 ? e.movingSeconds : e.duration) / 3600, r = e.source && e.source !== "CSV", a = e.weightedPower ?? (r && e.avgPower ? e.avgPower * 1.05 : null);
  if (a && a > 30) {
    const i = Math.min(1.2, a / t);
    return { tss: Math.round(s * i * i * 100), estimated: !1 };
  }
  return { tss: Math.round(s * 50), estimated: !0 };
}
function yn(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const s of e) {
    const r = Ee(new Date(s.start));
    n.set(r, (n.get(r) ?? 0) + Ue(s, t).tss);
  }
  return n;
}
function bn(e, t, n = 365) {
  let s = 0, r = 0;
  const a = 1 - Math.exp(-1 / 42), i = 1 - Math.exp(-1 / 7);
  for (let l = n; l >= 0; l--) {
    const u = e.get(W(t, -l)) ?? 0;
    s += (u - s) * a, r += (u - r) * i;
  }
  return { ctl: Math.round(s), atl: Math.round(r) };
}
function qe(e, t, n) {
  const s = (/* @__PURE__ */ new Date(W(n, 1) + "T00:00:00")).getTime(), r = e.filter((v) => v.start < s);
  if (!r.length) return null;
  const a = yn(r, t), { ctl: i, atl: l } = bn(a, n), u = (v) => s - v * 864e5, p = r.filter((v) => v.start >= u(56)), m = r.filter((v) => v.start >= u(42)), d = Math.round(m.reduce((v, A) => v + A.duration, 0) / 3600 / 6 * 10) / 10, f = Math.round(m.reduce((v, A) => v + Ue(A, t).tss, 0) / 6), k = Math.round(Math.max(0, ...p.map((v) => (v.movingSeconds ?? v.duration) / 60))), b = Math.max(0, ...r.filter((v) => v.start >= u(120)).map((v) => v.best20minWatts ?? 0)), E = p.filter((v) => !Ue(v, t).estimated).length;
  return {
    asOf: n,
    rides: r.length,
    recentRides: p.length,
    weeklyHours: d,
    weeklyTss: f,
    ctl: i,
    atl: l,
    longestMin: k,
    ftpEstimate: b > 100 ? Math.round(b * 0.95) : null,
    powerShare: p.length ? Math.round(E / p.length * 100) / 100 : 0
  };
}
const wn = (e) => e ? Math.max(-1.5, Math.min(2, (e.ctl - 45) / 15)) : 0;
function kn(e, t) {
  if (!e || t > 5) return null;
  const n = Math.max(e.weeklyTss, e.ctl * 7, 150);
  return Math.round(n * 1.08 ** (t + 1));
}
function $n(e, t) {
  return !e || t > 5 ? null : Math.round(Math.max(90, e.longestMin) * 1.12 ** (t + 1) / 5) * 5;
}
function Sn(e, t, n) {
  const s = O(e), r = O(t), a = Math.max(0, Math.round(ce(s, r) / 7)), i = a >= 1 ? 1 : 0;
  let l = a - i;
  const u = Math.min(5, Math.max(0, Math.ceil(l * 0.25)));
  l -= u;
  const p = Math.min(8, Math.max(0, Math.ceil(l * 0.45)));
  l -= p;
  const d = [["base", l], ["build", p], ["specialty", u], ["taper", i]], f = [];
  let k = s;
  for (const [b, E] of d)
    for (let v = 1; v <= E; v++) {
      const A = b !== "taper" && v % 4 === 0;
      f.push({ start: k, phase: b, phaseWeek: v, phaseWeeks: E, recovery: A, label: Tn(b, v, E, A) }), k = W(k, 7);
    }
  for (let b = r; b <= O(n); b = W(b, 7))
    f.push({ start: b, phase: "event", phaseWeek: 1, phaseWeeks: 1, recovery: !1, label: "Race week" });
  return f;
}
const Wt = { base: "Base", build: "Build", specialty: "Specialty", taper: "Taper", event: "Race" }, Mn = (e) => Wt[e];
function Tn(e, t, n, s) {
  return e === "taper" ? "Taper week" : `${Wt[e]} ${t} of ${n}${s ? ", recovery" : ""}`;
}
const se = (e, t) => e.weekOverrides[t] ?? e.availability;
function xn(e) {
  if (e.phase === "taper" || e.phase === "event") return 3;
  const t = e.phaseWeek - 1 - Math.floor((e.phaseWeek - 1) / 4), s = (e.phase === "base" ? 1.5 : e.phase === "build" ? 3 : 4.5) + t * (e.phase === "base" ? 0.6 : 0.8);
  return Math.min(9.5, e.recovery ? s - 1.5 : s);
}
function En(e) {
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
const Nt = (e) => e.includes("overunder") ? { variant: "overunder" } : e.includes("climb") ? { variant: "climb" } : void 0;
let Cn = 0;
const et = (e, t) => `${t}-${e}-${(++Cn).toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
function me(e, t, n, s, r, a) {
  return { id: et(e, "ride"), date: e, plannedDate: e, kind: "ride", role: t, plannedRole: t, workout: G(n, s, r, a), status: "planned", locked: !1 };
}
function Ln(e, t, n) {
  const s = se(t, e.start), r = [0, 1, 2, 3, 4, 5, 6].map((S) => W(e.start, S));
  if (e.phase === "event") return Pn(e, t, r, s);
  let a = [0, 1, 2, 3, 4, 5, 6].filter((S) => s[S] >= 30);
  if (a.length === 7) {
    const S = a.reduce((R, N) => s[N] < s[R] ? N : R, 0);
    a = a.filter((R) => R !== S);
  }
  if (!a.length) return [];
  const i = e.recovery ? 0.65 : e.phase === "taper" ? 0.6 : 1, l = Math.max(1, Math.min(9.5, xn(e) + (e.phase === "taper" ? 0 : wn(t.baseline)))), u = a.reduce((S, R) => S + s[R], 0), p = a.filter((S) => S >= 5), m = p.length ? p : a, d = a.length >= 3 && Math.max(...m.map((S) => s[S])) >= 90 ? m.reduce((S, R) => s[R] > s[S] ? R : S) : -1;
  let f = e.recovery ? 0 : e.phase === "taper" ? 1 : 2;
  !e.recovery && (e.phase === "build" || e.phase === "specialty") && a.length >= 5 && u >= 420 && (f = 3), f = Math.min(f, a.filter((S) => S !== d).length);
  const k = [], b = a.filter((S) => S !== d && s[S] >= 45).sort((S, R) => E(R) - E(S));
  function E(S) {
    return s[S] - (d >= 0 && S === d + 1 ? 60 : 0) - (S === 0 ? 10 : 0);
  }
  for (const S of b) {
    if (k.length >= f) break;
    k.some((R) => Math.abs(R - S) === 1) || k.push(S);
  }
  k.sort((S, R) => S - R);
  const v = En(e), A = [], D = /* @__PURE__ */ new Map();
  if (k.forEach((S, R) => {
    const N = v[R % v.length], V = me(r[S], "key", N.zone, Math.min(s[S], N.cap) * i, l, N.opts);
    D.set(S, V);
  }), d >= 0) {
    const S = "endurance", R = e.phase === "base" ? 3 : e.phase === "build" ? 5 : 6;
    D.set(d, me(r[d], "long", S, Math.min(s[d], 300) * i, e.recovery ? 2 : R));
  }
  for (const S of a) {
    if (D.has(S)) continue;
    const R = k.includes(S - 1), N = (e.recovery || R) && R ? "recovery" : "endurance";
    D.set(S, me(r[S], N === "recovery" ? "recovery" : "easy", N, Math.min(s[S], 75) * i, 2));
  }
  const L = vn(e.phase, e.recovery, n), F = [], z = dt(e.phase, e.phaseWeek % 2), q = (S) => {
    const R = D.get(S), N = s[S] - z.minutes;
    return k.includes(S) || S === d ? N >= 60 : N >= 0 || R !== void 0 && N >= -15;
  }, le = [...k, ...a.filter((S) => !k.includes(S) && S !== d), d];
  for (const S of le) {
    if (F.length >= L) break;
    S < 0 || !q(S) || k.includes(S + 1) || F.some((R) => Math.abs(R - S) <= 1) || F.push(S);
  }
  return F.forEach((S, R) => {
    const N = dt(e.phase, R + e.phaseWeek % 2);
    A.push({ id: et(r[S], "str"), date: r[S], plannedDate: r[S], kind: "strength", role: "easy", strength: N, status: "planned", locked: !1 });
    const V = D.get(S);
    if (V != null && V.workout) {
      const ke = s[S] - N.minutes;
      ke < 30 ? D.delete(S) : ke < V.workout.minutes && (V.workout = G(V.workout.zone, ke, V.workout.level, Nt(V.workout.id)));
    }
  }), [...D.values(), ...A].sort((S, R) => S.date.localeCompare(R.date));
}
function Pn(e, t, n, s) {
  const r = [], { start: a, end: i, name: l } = t.event, u = (d) => s[d] >= 30, p = (d) => ce(d, a), m = [1, 2].map((d) => n.findIndex((f) => p(f) === d)).find((d) => d >= 0 && u(d)) ?? -1;
  return n.forEach((d, f) => {
    if (d >= a && d <= i) {
      const b = ce(a, d) + 1;
      r.push({ id: et(d, "evt"), date: d, plannedDate: d, kind: "event", role: "key", eventLabel: `${l}, day ${b}`, status: "planned", locked: !0 });
      return;
    }
    if (d > i || !u(f)) return;
    const k = Math.min(s[f], 60);
    f === m ? r.push(me(d, "opener", "endurance", 40, 2, { opener: !0 })) : p(d) === 3 && m !== f + 1 ? r.push(me(d, "key", "vo2", Math.min(k, 50), 2)) : p(d) >= 4 && r.push(me(d, "easy", "endurance", Math.min(k, 45), 2));
  }), r;
}
function Rn(e, t, n) {
  if (n < 0) return;
  const s = e.filter((u) => u.kind === "ride" && u.workout && u.role !== "opener"), r = $n(t.baseline, n), a = (u, p) => {
    const m = u.workout;
    p < m.minutes && (u.workout = G(m.zone, p, m.level, Nt(m.id)));
  };
  if (r)
    for (const u of s) u.role === "long" && a(u, r);
  const i = kn(t.baseline, n);
  if (!i) return;
  const l = () => s.reduce((u, p) => u + p.workout.tss, 0);
  for (const u of [["easy", "recovery", "long"], ["key"]]) {
    const p = l() - i;
    if (p <= 0) return;
    const m = s.filter((k) => u.includes(k.role)), d = m.reduce((k, b) => k + b.workout.tss, 0);
    if (!d) continue;
    const f = Math.max(0.45, 1 - p / d);
    for (const k of m) a(k, Math.max(k.role === "key" ? 45 : 30, Math.round(k.workout.minutes * f / 5) * 5));
  }
}
function zt(e, t) {
  const n = Sn(e.planStart, e.event.start, e.event.end), s = O(t), r = O(e.event.start), a = [];
  for (const i of n) {
    if (i.start < s) continue;
    const l = Math.round(ce(i.start, r) / 7), u = Ln(i, e, l).filter((p) => p.date >= t || p.kind === "event");
    e.baseline && i.phase !== "event" && Rn(u, e, Math.round(ce(O(e.baseline.asOf), i.start) / 7)), a.push(...u);
  }
  return { weeks: n, items: a };
}
function An(e, t) {
  const { weeks: n, items: s } = zt(e, e.planStart > t ? e.planStart : t);
  return { version: 5, settings: e, weeks: n, items: s, checkIns: [], changes: [] };
}
function Te(e, t) {
  const n = e.items.filter((i) => i.date < t || i.locked || i.status === "done" || i.kind === "outside"), { weeks: s, items: r } = zt(e.settings, t), a = r.filter((i) => i.kind === "event" ? !n.some((l) => l.kind === "event" && l.date === i.date) : !n.some((l) => l.date === i.date && l.locked && (l.kind === i.kind || l.kind === "outside" && i.kind === "ride")));
  return { ...e, weeks: s, items: [...n, ...a].sort((i, l) => i.date.localeCompare(l.date)) };
}
const Dn = { name: "Oregon Trail Gravel Grinder", start: "2027-07-07", end: "2027-07-11", miles: 300, climbPerDayFt: 4e3 }, ut = { name: "Stage race", start: "2027-06-11" }, pt = (e) => ({
  ftp: 280,
  // Mon off, Tue 75, Wed 60, Thu 75, Fri off, Sat 150, Sun 120 → 8 h max
  availability: [0, 75, 60, 75, 0, 150, 120],
  weekOverrides: {},
  // A neutral starting goal; first-time setup asks for the real one.
  event: { name: "My goal event", start: W(e, 112), end: W(e, 112), miles: 0, climbPerDayFt: 0 },
  planStart: e
}), ee = { classic: "Classic", cyclequest: "Cycle Quest", pedalkin: "Spindlkin" };
function Ze(e) {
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
const De = (e, t) => e.mode ?? Ze(e).mode, Z = (e) => {
  if (e.kind === "strength") return e.strength.name;
  if (e.kind === "event") return e.eventLabel ?? "Event";
  if (e.kind === "outside") return `${e.actual.name} (${e.actual.minutes} min)`;
  const t = e.workout;
  return `${t.name} (${oe[t.zone]}, ${t.minutes} min)`;
};
function ve(e) {
  if (e.status === "skipped" || e.status === "missed") return !1;
  if (e.kind === "event") return !0;
  if (e.kind === "outside") {
    const t = e.actual;
    return Math.sqrt(t.tss / (t.minutes / 60) / 100) >= 0.85 || t.tss >= 150;
  }
  return e.kind === "ride" && !!e.workout && Ce(e.workout.zone);
}
const ye = (e, t) => e.items.filter((n) => n.date === t && (n.kind === "ride" || n.kind === "outside" || n.kind === "event") && n.status !== "skipped"), ne = (e, t) => ye(e, t).some(ve), ft = (e, t) => !e.locked && e.status === "planned" && e.date >= t && e.kind === "ride";
function ae(e, t, n, s) {
  const r = { itemId: t.id, date: t.date, before: n, after: Z(t), reason: s, at: Date.now() };
  return e.changes.unshift(r), e.changes.splice(60), r;
}
function mt(e, t, n) {
  const s = Z(t);
  return t.workout = G("endurance", t.workout.minutes, 3), t.role = "easy", ae(e, t, s, n);
}
function ht(e, t, n, s) {
  const r = e.items.find((m) => m.id === t);
  if (!r || r.date === n || r.status !== "planned" || r.kind === "event" || r.kind === "outside") return [];
  if (n < s) return [];
  const a = r.date, i = [], l = `${Z(r)} on ${Y(a)}`, u = e.items.find((m) => m.date === n && m.kind === r.kind && m.status === "planned" && m.id !== t);
  if (u) {
    const m = `${Z(u)} on ${Y(n)}`;
    u.date = a, i.push(ae(e, u, m, `Swapped to ${Y(a)} to make room for your move.`));
  }
  r.date = n, r.locked = !0, i.push(ae(e, r, l, `You moved this to ${Y(n)}.`)), se(e.settings, O(n))[ie(n)] === 0 && i.push(ae(e, r, Z(r), `Heads-up: ${Y(n)} is one of your rest days. Coach kept it there because you chose it.`));
  const p = /* @__PURE__ */ new Set([O(a), O(n)]);
  return i.push(...Le(e, [...p], s)), i;
}
function gt(e, t, n, s, r = "You swapped this workout.") {
  const a = e.items.find((l) => l.id === t);
  if (!a || a.kind !== "ride" || a.status !== "planned") return [];
  const i = Z(a);
  return a.workout = n, a.role = Ce(n.zone) ? "key" : "easy", a.locked = !0, [ae(e, a, i, r), ...Le(e, [O(a.date)], s)];
}
function In(e, t, n, s) {
  const r = e.items.find((a) => a.id === t);
  return r ? (r.status = n, n === "skipped" ? Le(e, [O(r.date)], s) : []) : [];
}
function Le(e, t, n) {
  const s = [];
  for (const r of t.sort()) {
    const a = [0, 1, 2, 3, 4, 5, 6].map((m) => W(r, m)), i = e.items.filter((m) => m.date >= r && m.date <= a[6]), l = e.items.filter((m) => m.plannedDate >= r && m.plannedDate <= a[6] && m.kind === "ride" && m.plannedRole === "key").length, u = i.filter((m) => m.kind !== "strength" && ve(m)), p = Math.max(l, u.filter((m) => m.locked || m.kind === "event" || m.kind === "outside" || m.status === "done").length);
    if (u.length > p) {
      const m = u.filter((d) => ft(d, n)).sort((d, f) => f.date.localeCompare(d.date)).slice(0, u.length - p);
      for (const d of m) s.push(mt(e, d, `This week already had ${p} hard session${p === 1 ? "" : "s"}, so this one became endurance.`));
    }
    for (let m = -1; m < 7; m++) {
      const d = W(r, m), f = W(d, 1);
      if (f < n || !ne(e, d) || !ne(e, f)) continue;
      const k = [...ye(e, f), ...ye(e, d)].find((E) => ve(E) && ft(E, n));
      if (!k) continue;
      const b = Bn(e, k, a, n);
      s.push(b ?? mt(e, k, "Changed to endurance so you don’t have two hard days in a row."));
    }
    for (const m of i.filter((d) => d.kind === "strength" && d.status === "planned" && d.date >= n))
      if (ne(e, W(m.date, 1))) {
        const d = "Heads-up: lifting the day before a hard ride can blunt it. Consider moving one of them.";
        e.changes.some((f) => f.itemId === m.id && f.reason === d && f.date === m.date) || s.push(ae(e, m, Z(m), d));
      }
  }
  return s;
}
function Bn(e, t, n, s) {
  const r = se(e.settings, n[0]), a = t.workout.minutes, i = t.date;
  for (const l of n) {
    if (l < s || l === i || r[ie(l)] < Math.min(a, 60)) continue;
    const u = ye(e, l);
    if (u.some((f) => ve(f) || f.locked || f.status !== "planned" || f.kind !== "ride" || f.role === "long")) continue;
    const p = se(e.settings, O(i))[ie(i)];
    if (u.some((f) => {
      var k;
      return (((k = f.workout) == null ? void 0 : k.minutes) ?? 0) > p + 5;
    })) continue;
    t.date = l;
    const m = !ne(e, W(l, -1)) && !ne(e, W(l, 1));
    if (t.date = i, !m) continue;
    const d = `${Z(t)} on ${Y(i)}`;
    for (const f of u)
      f.date = i;
    return t.date = l, ae(e, t, d, `Moved to ${Y(l)} so there’s an easy day between hard sessions${u.length ? " (swapped with the easy ride)" : ""}.`);
  }
  return null;
}
function Fn(e, t, n) {
  var i, l;
  const s = e.items.find((u) => u.id === t);
  if (!s || s.status !== "missed" || s.kind === "event" || s.kind === "outside") return [];
  const r = s.kind === "ride" && ve({ ...s, status: "planned" }), a = ((i = s.workout) == null ? void 0 : i.minutes) ?? ((l = s.strength) == null ? void 0 : l.minutes) ?? 45;
  for (let u = 0; u < 7; u++) {
    const p = W(n, u);
    if (se(e.settings, O(p))[ie(p)] < Math.min(a, 45)) continue;
    if (s.kind === "strength") {
      if (e.items.some((f) => f.date === p && f.kind === "strength" && f.status === "planned") || ne(e, W(p, 1))) continue;
    } else if (ne(e, p) || ye(e, p).some((f) => f.locked || f.status !== "planned") || r && (ne(e, W(p, -1)) || ne(e, W(p, 1)))) continue;
    const m = `${Z(s)} on ${Y(s.date)} (missed)`, d = [];
    if (s.kind === "ride") for (const f of ye(e, p)) {
      const k = Z(f);
      f.status = "skipped", d.push(ae(e, f, k, `Replaced by your rescheduled ${s.workout.name}.`));
    }
    return s.date = p, s.status = "planned", s.locked = !0, d.push(ae(e, s, m, `Rescheduled to ${Y(p)}.`)), [...d, ...Le(e, [O(p)], n)];
  }
  return [];
}
function Wn(e, t) {
  const n = e.filter((s) => s.date < t && s.restingHr).slice(-14).map((s) => s.restingHr);
  return n.length >= 3 ? n.reduce((s, r) => s + r, 0) / n.length : void 0;
}
function vt(e, t = []) {
  let n = 0;
  const s = [], r = (l, u) => {
    n += l, s.push(u);
  };
  e.bodyBattery < 25 ? r(3, `Body Battery is very low (${e.bodyBattery})`) : e.bodyBattery < 45 && r(1, `Body Battery is low (${e.bodyBattery})`), e.sleepScore < 50 ? r(2, `Sleep score is poor (${e.sleepScore})`) : e.sleepScore < 65 && r(1, `Sleep score is fair (${e.sleepScore})`), e.hrvStatus === "poor" ? r(3, "HRV status is Poor") : e.hrvStatus === "low" ? r(2, "HRV status is Low") : e.hrvStatus === "unbalanced" && r(1, "HRV status is Unbalanced");
  const a = Wn(t, e.date);
  a && e.restingHr && e.restingHr - a >= 7 ? r(2, `Resting HR is ${Math.round(e.restingHr - a)} bpm above your usual`) : a && e.restingHr && e.restingHr - a >= 4 && r(1, `Resting HR is a little high (+${Math.round(e.restingHr - a)})`), e.feel <= 1 ? r(3, "You feel awful") : e.feel === 2 && r(1, "You feel below par");
  const i = n >= 4 ? "red" : n >= 2 ? "yellow" : "green";
  return s.length || s.push("Everything looks normal"), { level: i, reasons: s, score: n };
}
function yt(e, t) {
  if (!(e != null && e.workout) || e.status !== "planned" || t.level === "green" || e.locked) return null;
  const n = e.workout;
  return t.level === "red" ? n.zone === "recovery" ? null : { workout: G("recovery", Math.min(45, n.minutes), 1), why: "Several recovery signals are off. Swap to an easy spin today; Coach will keep the week balanced." } : Ce(n.zone) ? { workout: G(n.zone, n.minutes, Math.max(1, n.level - 1.5)), why: "Some signals are a bit low. Same workout type, easier version." } : n.minutes > 60 ? { workout: G(n.zone, Math.max(45, n.minutes - 30), n.level), why: "Some signals are a bit low. Shorter ride today." } : null;
}
const Nn = { 1: 0.5, 2: 0.6, 3: 0.68, 4: 0.75, 5: 0.82, 6: 0.88, 7: 0.93, 8: 0.98, 9: 1.03, 10: 1.08 };
function zn(e, t, n, s, r) {
  const a = r ? Math.min(1.2, r / t) : n ? Math.min(1.2, n * 1.06 / t) : Nn[Math.round(s ?? 4)] ?? 0.75;
  return Math.round(e / 60 * a * a * 100);
}
function tt(e, t, n) {
  const s = zn(t.minutes, e.settings.ftp, t.avgPower, t.rpe, t.normalizedPower), r = {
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
  const l = W(t.date, 1);
  if ((ve(r) || (i != null && i.workout ? s >= i.workout.tss * 1.4 && s >= 100 : s >= 120)) && l >= n) {
    const p = e.items.find((m) => m.date === l && m.kind === "ride" && m.status === "planned" && !m.locked && m.workout && Ce(m.workout.zone));
    if (p) {
      const m = Z(p);
      p.workout = G("endurance", Math.min(p.workout.minutes, 75), 2), p.role = "easy", a.push({ itemId: p.id, date: l, before: m, after: Z(p), reason: `Your ride on the ${t.date.slice(8)} was a big day (${s} TSS), so tomorrow is easier.`, at: Date.now() });
    }
  }
  return e.changes.unshift(...a), a.push(...Le(e, [O(t.date), O(l)], n)), a;
}
function Hn(e, t, n) {
  const s = [], r = W(n, -21);
  for (const a of t) {
    if (!a || a.elapsed < 600) continue;
    const i = Ee(new Date(a.start));
    i < r || i > n || e.items.some((u) => {
      var p;
      return ((p = u.actual) == null ? void 0 : p.startedAt) && Math.abs(u.actual.startedAt - a.start) < 15 * 6e4;
    }) || s.push(...tt(e, { date: i, minutes: a.elapsed / 60, avgPower: a.avgPower ?? void 0, name: a.name || "Ride Breakaway ride", source: a.mode ?? "classic", startedAt: a.start }, n));
  }
  return s;
}
function qn(e, t, n) {
  const s = [], r = W(n, -21);
  for (const a of t) {
    if (!a || a.moving < 600 || !Number.isFinite(a.start)) continue;
    const i = Ee(new Date(a.start));
    i < r || i > n || e.items.some((l) => {
      var u;
      return ((u = l.actual) == null ? void 0 : u.startedAt) && Math.abs(l.actual.startedAt - a.start) < 15 * 6e4;
    }) || s.push(...tt(e, {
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
function On(e, t) {
  const n = [];
  for (const s of e.items)
    s.status === "planned" && s.date < t && (s.kind === "ride" || s.kind === "strength") && (s.status = "missed", n.push(s));
  return n;
}
const Ht = "breakaway.coach5.state", _n = "breakaway.coach.profile.v1", qt = (e) => {
  try {
    return JSON.parse(localStorage.getItem(e) || "null");
  } catch {
    return null;
  }
};
function Yn(e) {
  var s;
  const t = qt(Ht);
  if (!(t && t.version === 5 && Array.isArray(t.items) && t.settings && It(t.settings.planStart))) return null;
  t.checkIns ?? (t.checkIns = []), t.changes ?? (t.changes = []), (s = t.settings).weekOverrides ?? (s.weekOverrides = {});
  const n = t.settings.event;
  return (n == null ? void 0 : n.name) === ut.name && n.start === ut.start ? (t.settings.event = { ...Dn }, Te(t, e)) : t;
}
function Vn() {
  const e = qt(_n);
  return e && typeof e.ftp == "number" && e.ftp >= 80 && e.ftp <= 550 ? Math.round(e.ftp) : void 0;
}
function bt(e, t) {
  return An({ ...e, planStart: t }, t);
}
function jn(e) {
  try {
    return localStorage.setItem(Ht, JSON.stringify(e)), !0;
  } catch {
    return !1;
  }
}
const be = (e) => typeof e == "number" && Number.isFinite(e), Pe = (e) => {
  if (e == null || e === "") return null;
  const t = Number(e);
  return be(t) ? t : null;
}, _ = (e, t = 1e8) => {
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
function wt(...e) {
  for (const t of e) {
    const n = Pe(t);
    if (n !== null) return n;
  }
  return null;
}
function nt(e) {
  const t = String(e ?? "").trim().toLowerCase().replace(/[\s_-]/g, "");
  return ["ride", "cycling", "biking", "2", "virtualride", "virtualcycling", "ebikeride", "mountainbikeride", "gravelride", "handcycle", "velomobile", "e-mountainbikeride", "emtbride"].includes(t);
}
function Gn(e) {
  return typeof e == "string" && e.trim() ? e.trim().slice(0, 120) : "Cycling activity";
}
function Un(e) {
  const t = _(e.weightedPower, 2500), n = K(e.duration, 7 * 86400), s = Fe(e.start);
  if (s === null || s < 9466848e5 || s > Date.now() + 864e5 || n === null || n < 60) throw Error("Invalid ride date or duration.");
  if (!["FIT", "TCX", "GPX", "CSV", "API"].includes(e.source)) throw Error("Unknown recording format.");
  const r = _(e.avgPower, 2500), a = _(e.avgHeartRate, 240), i = _(e.avgCadence, 250), l = _(e.best20minWatts, 2e3), u = _(e.distanceMeters, 1e7), p = _(e.elevationMeters, 1e5), m = K(e.movingSeconds, 7 * 86400);
  return {
    key: e.stravaId ? "strava:" + e.stravaId : "ride:" + Math.round(s / 1e3) + ":" + Math.round(n),
    stravaId: e.stravaId ? String(e.stravaId).slice(0, 30) : null,
    name: Gn(e.name),
    start: s,
    duration: Math.round(n),
    movingSeconds: m === null ? null : Math.round(Math.min(n, m)),
    distanceMeters: u,
    elevationMeters: p,
    avgPower: r,
    avgHeartRate: a,
    avgCadence: i,
    best20minWatts: l,
    source: e.source,
    indoor: !!e.indoor,
    weightedPower: t && t > 0 ? t : null
  };
}
function We(e, t) {
  return Un({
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
function fe(e, ...t) {
  for (const n of t) {
    const s = Fe(e[n]);
    if (s !== null) return s;
  }
  return null;
}
function Ot(e) {
  let t = [], n = 0, s = 0, r = 0, a = 0;
  for (let i = 1; i < e.length; i++) {
    const l = e[i - 1], u = e[i], p = (u.t - l.t) / 1e3;
    if (!(!be(p) || p <= 0)) {
      if (p > 10) {
        t = [], n = 0, s = 0, r = 0;
        continue;
      }
      if (!(!be(l.power) || l.power < 0 || l.power > 2e3)) {
        for (t.push({ duration: p, power: l.power }), s += p, r += p * l.power; s > 1200 && n < t.length; ) {
          const m = t[n], d = s - 1200;
          m.duration <= d + 1e-8 ? (s -= m.duration, r -= m.duration * m.power, n++) : (m.duration -= d, s -= d, r -= d * m.power);
        }
        n > 200 && (t = t.slice(n), n = 0), s >= 1199.9 && (a = Math.max(a, r / s));
      }
    }
  }
  return a > 0 ? Math.round(a) : null;
}
function Zn(e, t = "Activity.fit", n, s = null) {
  var z;
  const r = e.sessions || e.sessionMesgs || (e.session ? [e.session] : []), a = Array.isArray(r) ? r[0] : null;
  if (!a) throw Error("FIT activity has no session.");
  const i = a.sport ?? e.sport ?? ((z = e.file_id) == null ? void 0 : z.sport);
  if (!nt(i)) throw Error("Not a cycling activity.");
  const l = e.records || e.recordMesgs || [], u = Array.isArray(l) ? l : [];
  if (u.length > 16e4) throw Error("FIT activity has too many samples.");
  const p = fe(a, "start_time", "startTime") ?? fe(e, "start_time", "startTime") ?? (u.length ? fe(u[0], "timestamp") : null), m = fe(a, "timestamp") ?? (u.length ? fe(u[u.length - 1], "timestamp") : null), d = wt(a.total_elapsed_time, a.totalElapsedTime, a.total_timer_time, a.totalTimerTime), f = d && d > 0 ? d : p !== null && m !== null ? (m - p) / 1e3 : 0, k = u.map((q) => ({ t: fe(q, "timestamp") ?? NaN, power: wt(q.power, q.watts) ?? NaN })).filter((q) => be(q.t));
  let b = 0, E = 0, v = 0, A = 0, D = 0, L = 0;
  for (const q of u) {
    const le = _(q.power ?? q.watts, 2500);
    le !== null && (b += le, E++);
    const S = K(q.heart_rate ?? q.heartRate, 240);
    S !== null && (v += S, A++);
    const R = K(q.cadence, 250);
    R !== null && (D += R, L++);
  }
  const F = String(a.sub_sport ?? a.subSport ?? "").toLowerCase();
  return We("FIT", {
    name: n || t,
    start: p ?? 0,
    duration: f,
    stravaId: s,
    indoor: /indoor|virtual|trainer/.test(F),
    movingSeconds: K(a.total_timer_time ?? a.totalTimerTime, 7 * 86400),
    distanceMeters: _(a.total_distance ?? a.totalDistance, 1e7),
    elevationMeters: _(a.total_ascent ?? a.totalAscent, 1e5),
    avgPower: _(a.avg_power ?? a.avgPower, 2500) ?? (E ? b / E : null),
    avgHeartRate: K(a.avg_heart_rate ?? a.avgHeartRate, 240) ?? (A ? v / A : null),
    avgCadence: K(a.avg_cadence ?? a.avgCadence, 250) ?? (L ? D / L : null),
    best20minWatts: Ot(k)
  });
}
const Ie = (e, t) => Array.from(e.getElementsByTagNameNS("*", t));
function te(e, ...t) {
  var n;
  for (const s of t) {
    const r = e.getElementsByTagNameNS("*", s)[0];
    if ((n = r == null ? void 0 : r.textContent) != null && n.trim()) return r.textContent.trim();
  }
  return null;
}
function Xn(e, ...t) {
  const n = te(e, ...t);
  return n ? Fe(n) : null;
}
const kt = (e) => e === null ? null : Pe(e);
function Kn(e, t) {
  if (e.lat === null || e.lon === null || t.lat === null || t.lon === null) return 0;
  const n = Math.PI / 180, s = (t.lat - e.lat) * n, r = (t.lon - e.lon) * n, a = Math.sin(s / 2) ** 2 + Math.cos(e.lat * n) * Math.cos(t.lat * n) * Math.sin(r / 2) ** 2;
  return 12742e3 * Math.asin(Math.min(1, Math.sqrt(a)));
}
function Jn(e, t = "Activity.gpx", n, s = null) {
  var D;
  if (/<!DOCTYPE|<!ENTITY/i.test(e)) throw Error("XML DTD or entity declarations are not supported.");
  const r = new DOMParser().parseFromString(e, "application/xml");
  if (!r.documentElement || Ie(r.documentElement, "parsererror").length) throw Error("Invalid activity XML.");
  const a = /\.tcx$/i.test(t), i = Ie(r.documentElement, a ? "Trackpoint" : "trkpt");
  if (i.length < 2 || i.length > 16e4) throw Error("Activity needs timestamped ride samples.");
  if (a) {
    const L = Ie(r.documentElement, "Activity");
    if (L.length !== 1 || !nt(L[0].getAttribute("Sport"))) throw Error("Not a single cycling TCX activity.");
  }
  const l = [];
  for (const L of i) {
    const F = Xn(L, a ? "Time" : "time");
    if (F === null) continue;
    const z = a ? Ie(L, "Position")[0] : null;
    l.push({
      t: F,
      hr: K(te(L, "HeartRateBpm", "Value", "hr"), 240),
      power: _(te(L, "Watts", "watts", "PowerInWatts", "power"), 2500) ?? NaN,
      cad: K(te(L, "Cadence", "cad", "RunCadence"), 250),
      ele: Pe(te(L, "AltitudeMeters", "ele")),
      distance: _(te(L, "DistanceMeters", "distance"), 1e7),
      lat: kt(a ? z ? te(z, "LatitudeDegrees") : null : L.getAttribute("lat")),
      lon: kt(a ? z ? te(z, "LongitudeDegrees") : null : L.getAttribute("lon"))
    });
  }
  if (l.length < 2) throw Error("No timestamped GPS/trackpoint data.");
  l.sort((L, F) => L.t - F.t);
  let u = 0, p = 0;
  for (let L = 1; L < l.length; L++) {
    const F = l[L - 1], z = l[L], q = z.distance !== null && F.distance !== null && z.distance >= F.distance ? z.distance - F.distance : Kn(F, z);
    q >= 0 && q < 5e3 && (u += q), F.ele !== null && z.ele !== null && z.ele > F.ele && z.ele - F.ele < 200 && (p += z.ele - F.ele);
  }
  const m = (l[l.length - 1].t - l[0].t) / 1e3;
  let d = 0, f = 0, k = 0, b = 0, E = 0, v = 0;
  for (const L of l)
    be(L.power) && (d += L.power, f++), L.hr !== null && (k += L.hr, b++), L.cad !== null && (E += L.cad, v++);
  const A = te(r.documentElement, "name");
  return We(a ? "TCX" : "GPX", {
    name: n || A || t,
    start: l[0].t,
    duration: m,
    stravaId: s,
    distanceMeters: u || ((D = l.at(-1)) == null ? void 0 : D.distance) || null,
    elevationMeters: p || null,
    movingSeconds: null,
    avgPower: f ? d / f : null,
    avgHeartRate: b ? k / b : null,
    avgCadence: v ? E / v : null,
    best20minWatts: Ot(l.filter((L) => be(L.power)).map((L) => ({ t: L.t, power: L.power })))
  });
}
function Qn(e, t = 1e5) {
  var i;
  if (e.length > 32 * 1024 * 1024) throw Error("CSV index is too large.");
  const n = [];
  let s = [], r = "", a = !1;
  for (let l = 0; l < e.length; l++) {
    const u = e[l];
    if (u === '"')
      a && e[l + 1] === '"' ? (r += '"', l++) : a = !a;
    else if (u === "," && !a)
      s.push(r), r = "";
    else if ((u === `
` || u === "\r") && !a) {
      if (u === "\r" && e[l + 1] === `
` && l++, s.push(r), r = "", s.some((p) => p.trim()) && n.push(s), s = [], n.length > t) throw Error("Too many activities in CSV.");
    } else r += u;
  }
  if (a) throw Error("Unclosed quoted field in CSV.");
  return s.push(r), s.some((l) => l.trim()) && n.push(s), (i = n[0]) != null && i[0] && (n[0][0] = n[0][0].replace(/^\uFEFF/, "")), n;
}
function ea(e) {
  const t = Qn(e), n = (t.shift() || []).map((a) => a.toLowerCase().replace(/\s/g, "").replace(/[^a-z0-9]/g, "")), s = (a, ...i) => {
    for (const l of i) {
      const u = n.indexOf(l);
      if (u >= 0) return a[u] || "";
    }
    return "";
  }, r = [];
  for (const a of t) {
    if (!nt(s(a, "activitytype", "type", "sporttype"))) continue;
    const i = Fe(s(a, "activitydate", "startdate", "startdatetime"));
    if (i === null) continue;
    const l = K(s(a, "elapsedtime", "movingtime"), 7 * 86400);
    if (l !== null)
      try {
        const u = s(a, "activityid") || null, p = s(a, "filename") || null, m = We("CSV", {
          name: s(a, "activityname", "name") || "Ride",
          start: i,
          duration: l,
          stravaId: u,
          indoor: /virtual/.test(s(a, "activitytype", "type").toLowerCase()),
          movingSeconds: K(s(a, "movingtime"), 7 * 86400),
          distanceMeters: _(s(a, "distance"), 1e7),
          elevationMeters: _(s(a, "elevationgain"), 1e5),
          avgPower: _(s(a, "averagewatts", "avgpower"), 2500),
          avgHeartRate: _(s(a, "averageheartrate"), 240),
          avgCadence: _(s(a, "averagecadence"), 250),
          // Strava may calculate Average Watts without a power meter; Weighted Average Power is only present with measured power.
          weightedPower: _(s(a, "weightedaveragepower"), 2500)
        });
        r.push({ ride: m, file: p });
      } catch {
      }
  }
  return r;
}
function ta(e, t) {
  if (e.stravaId && t.stravaId && e.stravaId === t.stravaId) return !0;
  const n = Math.min(300, Math.max(90, Math.min(e.duration, t.duration) * 0.07));
  return Math.abs(e.start - t.start) > 12e4 || Math.abs(e.duration - t.duration) > n ? !1 : e.distanceMeters !== null && t.distanceMeters !== null ? Math.abs(e.distanceMeters - t.distanceMeters) <= Math.max(500, Math.min(e.distanceMeters, t.distanceMeters) * 0.08) : !0;
}
const $t = (e) => ({ FIT: 4, TCX: 3, API: 2.5, GPX: 2, CSV: 1 })[e];
function na(e, t) {
  const n = (i) => [i.avgPower, i.best20minWatts, i.avgHeartRate, i.avgCadence, i.distanceMeters, i.elevationMeters].filter((l) => l !== null).length, s = n(t) > n(e) || n(t) === n(e) && $t(t.source) > $t(e.source), r = s ? t : e, a = s ? e : t;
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
function Xe(e, t) {
  const n = [...e];
  let s = 0, r = 0, a = 0;
  for (const i of t) {
    const l = n.findIndex((u) => ta(u, i));
    if (l >= 0) {
      a++;
      const u = na(n[l], i);
      JSON.stringify(u) !== JSON.stringify(n[l]) && (n[l] = u, r++);
    } else
      n.push(i), s++;
  }
  return n.sort((i, l) => l.start - i.start), { rides: n, added: s, updated: r, duplicates: a };
}
let aa = "/coach-fit-decoder.js";
const sa = "breakaway-coach5-history", we = "rides", ra = 1, _t = 600 * 1024 * 1024, he = 32 * 1024 * 1024, St = 32 * 1024 * 1024, Ke = 1e4, Je = new TextDecoder("utf-8", { fatal: !1 });
function Yt() {
  return new Promise((e, t) => {
    if (!("indexedDB" in window)) {
      t(Error("This browser does not support local history storage."));
      return;
    }
    const n = indexedDB.open(sa, ra);
    n.onupgradeneeded = () => {
      n.result.objectStoreNames.contains(we) || n.result.createObjectStore(we, { keyPath: "key" });
    }, n.onsuccess = () => e(n.result), n.onerror = () => t(n.error || Error("Could not open local history database."));
  });
}
async function Oe() {
  const e = await Yt();
  try {
    return await new Promise((t, n) => {
      const s = e.transaction(we, "readonly"), r = s.objectStore(we).getAll();
      r.onsuccess = () => t(r.result.sort((a, i) => i.start - a.start)), r.onerror = () => n(r.error || Error("Could not read history."));
    });
  } finally {
    e.close();
  }
}
async function Mt(e) {
  if (!e.length) return;
  if (e.length > 15e3) throw Error("Local activity limit reached. Contact support before importing more rides.");
  const t = await Yt();
  try {
    return await new Promise((n, s) => {
      const r = t.transaction(we, "readwrite"), a = r.objectStore(we);
      a.clear();
      for (const i of e) a.put(i);
      r.oncomplete = () => n(), r.onerror = () => s(r.error || Error("Could not save imported activities.")), r.onabort = () => s(r.error || Error("Activity import was rolled back."));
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
function oa(e) {
  if (e.byteLength > _t) throw Error("This archive exceeds the 600 MB preview limit. Import smaller batches of FIT, TCX, or GPX files.");
  const t = new DataView(e.buffer, e.byteOffset, e.byteLength);
  let n = -1;
  for (let u = e.length - 22; u >= Math.max(0, e.length - 22 - 65535); u--)
    if (Q(t, u) === 101010256 && u + 22 + J(t, u + 20) <= e.length) {
      n = u;
      break;
    }
  if (n < 0) throw Error("Not a valid ZIP archive or its directory is missing.");
  const s = J(t, n + 10), r = Q(t, n + 12), a = Q(t, n + 16);
  if (s === 65535 || a === 4294967295 || r === 4294967295 || J(t, n + 4) !== 0) throw Error("Multi-disk or ZIP64 archives are not supported in this preview.");
  if (s > Ke || a + r > e.length) throw Error("ZIP directory exceeds safe limits.");
  const i = [];
  let l = a;
  for (let u = 0; u < s; u++) {
    if (Q(t, l) !== 33639248) throw Error("Invalid ZIP directory entry.");
    const p = J(t, l + 8), m = J(t, l + 10), d = Q(t, l + 16), f = Q(t, l + 20), k = Q(t, l + 24), b = J(t, l + 28), E = J(t, l + 30), v = J(t, l + 32), A = Q(t, l + 42), D = l + 46 + b + E + v;
    if (D > e.length) throw Error("Truncated ZIP entry.");
    const L = Je.decode(e.subarray(l + 46, l + 46 + b));
    if (l = D, A === 4294967295) continue;
    if (Q(t, A) !== 67324752) throw Error("Invalid ZIP member offset.");
    const F = A + 30 + J(t, A + 26) + J(t, A + 28);
    if (F + f > e.length) throw Error("Truncated ZIP member data.");
    i.push({ name: L, compressed: f, expanded: k, method: m, crc: d, start: F, encrypted: !!(p & 1) });
  }
  return i;
}
const ia = (() => {
  const e = new Uint32Array(256);
  for (let t = 0; t < 256; t++) {
    let n = t;
    for (let s = 0; s < 8; s++) n = n & 1 ? 3988292384 ^ n >>> 1 : n >>> 1;
    e[t] = n >>> 0;
  }
  return e;
})();
function ca(e) {
  let t = 4294967295;
  for (const n of e) t = ia[(t ^ n) & 255] ^ t >>> 8;
  return (t ^ 4294967295) >>> 0;
}
async function Vt(e, t, n) {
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
  const l = new Uint8Array(i);
  let u = 0;
  for (const p of a)
    l.set(p, u), u += p.length;
  return l;
}
async function Tt(e, t) {
  if (t.encrypted) throw Error("Encrypted archive entries are unsupported.");
  if (t.expanded > he) throw Error("Activity is larger than the 32 MB per-file limit.");
  if (t.method !== 0 && t.method !== 8) throw Error("Unsupported ZIP compression method: " + t.method);
  const n = e.subarray(t.start, t.start + t.compressed), s = t.method === 0 ? new Uint8Array(n) : await Vt(n, "deflate-raw", he);
  if (s.length !== t.expanded || ca(s) !== t.crc) throw Error("ZIP member failed integrity verification.");
  return s;
}
const xt = (e) => /\.(fit|tcx|gpx)(\.gz)?$/i.test(e), Et = (e) => /(^|\/)activities\.csv$/i.test(e), Me = (e) => e.trim().replace(/\\/g, "/").replace(/^\.?\//, "").toLowerCase(), la = () => new Promise((e) => setTimeout(e, 0));
async function da(e, t) {
  return /\.gz$/i.test(e) ? Vt(t, "gzip", he) : t;
}
async function ua(e, t = () => {
}) {
  if (!e.length) throw Error("Choose an activity archive or individual ride files.");
  if (e.length > Ke) throw Error("Select fewer than 10,000 files at a time.");
  const n = [], s = [];
  let r = 0;
  for (const b of e)
    if (/\.zip$/i.test(b.name)) {
      if (r++, b.size > _t) throw Error("This ZIP archive exceeds the 600 MB preview limit.");
      const E = new Uint8Array(await b.arrayBuffer());
      for (const v of oa(E)) {
        const A = Me(v.name);
        Et(A) && v.expanded <= St ? s.push({ name: v.name, bytes: () => Tt(E, v) }) : xt(A) && /(^|\/)activities\//i.test(A) && v.expanded <= he && n.push({ name: v.name, bytes: () => Tt(E, v) });
      }
    } else Et(b.name) && b.size <= St ? s.push({ name: b.name, bytes: async () => new Uint8Array(await b.arrayBuffer()) }) : xt(b.name) && b.size <= he && n.push({ name: b.name, bytes: async () => new Uint8Array(await b.arrayBuffer()) });
  if (!n.length && !s.length) throw Error("No supported cycling recordings or activities.csv were found.");
  if (n.length > Ke) throw Error("There are too many activity files in this archive.");
  const a = [], i = [];
  let l = 0, u = 0, p = 0;
  for (const b of s)
    try {
      a.push(...ea(Je.decode(await b.bytes())));
    } catch (E) {
      i.push("activities.csv: " + String(E instanceof Error ? E.message : E));
    }
  const m = /* @__PURE__ */ new Map();
  for (const b of a) b.file && (m.set(Me(b.file), b), m.set(Me(b.file).split("/").pop() || "", b));
  const d = [], f = n.length;
  t({ done: p, total: f, current: "Reading activity files", accepted: 0, skipped: l });
  for (const b of n) {
    try {
      const E = await da(b.name, await b.bytes());
      if (E.byteLength > he) throw Error("Activity exceeds 32 MB.");
      const v = m.get(Me(b.name)) || m.get(Me(b.name).split("/").pop() || ""), A = b.name.replace(/^.*\//, "").replace(/\.(fit|gpx|tcx)(\.gz)?$/i, "");
      let D;
      if (/\.fit(\.gz)?$/i.test(b.name)) {
        const { decodeFIT: L } = await import(
          /* @vite-ignore */
          aa
        );
        D = Zn(await L(E), A, v == null ? void 0 : v.ride.name, (v == null ? void 0 : v.ride.stravaId) ?? null);
      } else {
        const L = b.name.replace(/^.*\//, "").replace(/\.gz$/i, "");
        D = Jn(Je.decode(E), L, (v == null ? void 0 : v.ride.name) ?? A, (v == null ? void 0 : v.ride.stravaId) ?? null);
      }
      d.push(D), u++;
    } catch (E) {
      l++, i.length < 15 && i.push(b.name.slice(-80) + ": " + String(E instanceof Error ? E.message : E));
    }
    p++, (p % 5 === 0 || p === f) && (t({ done: p, total: f, current: b.name.slice(-70), accepted: u, skipped: l }), await la());
  }
  return { rides: Xe([], d.concat(a.map((b) => b.ride))).rides, read: u, skipped: l, errors: i, csvRides: a.length, archives: r };
}
function pa(e) {
  return We("API", {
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
async function Ct(e) {
  try {
    const t = await fetch(`${e}?action=status`, { credentials: "same-origin", cache: "no-store" });
    return t.ok ? await t.json() : { configured: !1, connected: !1 };
  } catch {
    return { configured: !1, connected: !1 };
  }
}
async function fa(e, t) {
  const n = await fetch(`${e}?action=activities&after=${Math.max(0, Math.floor(t))}`, { credentials: "same-origin", cache: "no-store" }), s = await n.json().catch(() => ({}));
  if (!n.ok) throw Object.assign(new Error(s.error || "Strava sync failed."), { status: n.status, partial: s.activities ?? [] });
  return { activities: s.activities ?? [], more: !!s.more };
}
async function ma(e) {
  await fetch(`${e}?action=disconnect`, { method: "POST", credentials: "same-origin" });
}
const ha = (e) => `${e}?action=start&return=${encodeURIComponent(location.pathname + location.search.replace(/([?&])strava=[^&]*&?/, "$1").replace(/[?&]$/, ""))}`;
function jt(e) {
  return e < 0.56 ? "recovery" : e < 0.76 ? "endurance" : e < 0.88 ? "tempo" : e < 0.95 ? "sweetspot" : e < 1.06 ? "threshold" : e < 1.2 ? "vo2" : "anaerobic";
}
const Lt = (e) => e >= 3600 ? `${Math.floor(e / 3600)}:${String(Math.floor(e % 3600 / 60)).padStart(2, "0")}:${String(e % 60).padStart(2, "0")}` : `${Math.floor(e / 60)}:${String(e % 60).padStart(2, "0")}`;
function Gt(e, t) {
  const n = Math.round(e.start * t), s = Math.round(e.start * 100);
  if (e.end === void 0) return `${n} W for ${Lt(e.sec)} (${s}% FTP)`;
  const r = Math.round(e.end * t), a = Math.round(e.end * 100);
  return `${n} to ${r} W over ${Lt(e.sec)} (${s}–${a}% FTP)`;
}
function xe(e, t = {}) {
  const n = t.height ?? 40, s = 300, r = 1.5, a = e.steps.reduce((p, m) => p + m.sec, 0) || 1;
  let i = 0, l = "";
  for (const p of e.steps) {
    const m = p.sec / a * s, d = n - Math.min(p.start, r) / r * n, f = n - Math.min(p.end ?? p.start, r) / r * n, k = Math.max(p.start, p.end ?? p.start), b = t.ftp ? ` data-tip="${Gt(p, t.ftp)}"` : "";
    l += `<path class="z-${jt(k)}"${b} d="M${i.toFixed(2)} ${n}L${i.toFixed(2)} ${d.toFixed(2)}L${(i + m).toFixed(2)} ${f.toFixed(2)}L${(i + m).toFixed(2)} ${n}Z"/>`, i += m;
  }
  const u = t.ftpLine ? `<line class="ftp" x1="0" x2="${s}" y1="${n - n / r}" y2="${n - n / r}"/>` : "";
  return `<svg class="graph ${t.cls ?? ""}" viewBox="0 0 ${s} ${n}" preserveAspectRatio="none" role="img" aria-label="${e.name} interval profile">${l}${u}</svg>`;
}
function ga(e) {
  const t = document.createElement("div");
  t.className = "bc5-tip", t.setAttribute("role", "tooltip"), t.hidden = !0, e.append(t);
  let n = null;
  const s = (a, i, l) => {
    const u = a.closest("dialog") ?? e;
    t.parentElement !== u && u.append(t), t.textContent = a.getAttribute("data-tip"), t.hidden = !1, n == null || n.classList.remove("hot"), a.classList.add("hot"), n = a;
    const p = t.getBoundingClientRect(), m = Math.min(window.innerWidth - p.width - 8, Math.max(8, i - p.width / 2)), d = l - p.height - 14 < 8 ? l + 18 : l - p.height - 14;
    t.style.left = `${m}px`, t.style.top = `${d}px`;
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
const _e = (e) => (e = Math.max(0, Math.floor(e)), `${Math.floor(e / 60)}:${String(e % 60).padStart(2, "0")}`);
function Pt(e, t, n) {
  let s = 0;
  for (let r = 0; r < e.steps.length; r++) {
    const a = e.steps[r];
    if (n < s + a.sec) {
      const i = e.steps[r + 1];
      return {
        index: r,
        target: pn(e, t, n),
        blockLeft: s + a.sec - n,
        zone: jt(Math.max(a.start, a.end ?? a.start)),
        next: i ? Gt(i, t) : null
      };
    }
    s += a.sec;
  }
  return { index: e.steps.length - 1, target: 0, blockLeft: 0, zone: "recovery", next: null };
}
const Rt = (e, t) => `
  <div class="rv">
    <div class="rv-top"><b class="rv-name">${e.name.replace(/[<>&]/g, "")}</b><span class="rv-left" data-k="left"></span></div>
    <div class="rv-main"><div><span class="rv-lbl">Target</span><b class="rv-target" data-k="w">—</b><span class="rv-unit">W</span></div>
      <div class="rv-live" data-k="livebox" hidden><span class="rv-lbl">You</span><b data-k="live">—</b><span class="rv-unit">W</span></div>
      <div><span class="rv-lbl">This block</span><b class="rv-block" data-k="block">—</b></div></div>
    <div class="rv-graph">${xe(e, { height: 40, ftpLine: !0, ftp: t })}<span class="rv-cursor" data-k="cur"></span></div>
    <div class="rv-next" data-k="next"></div>
    <div class="rv-actions"><span class="rv-paused" data-k="paused" hidden>Paused. Start pedaling to resume.</span>
      <button type="button" data-k="float" hidden>Float on top</button><button type="button" data-k="end">End workout</button></div>
  </div>`, va = `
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
  button:hover{border-color:#fff}`, Ut = () => window.documentPictureInPicture, Qe = () => !!Ut();
function ya(e, t) {
  let n = null, s = !1;
  const r = (d, f) => n == null ? void 0 : n.views.forEach((k) => k.querySelectorAll(`[data-k="${d}"]`).forEach(f));
  function a(d) {
    let f = 0;
    const k = [];
    for (const E of d.w.steps) {
      if (f >= d.t) break;
      k.push({ ...E, sec: Math.min(E.sec, d.t - f) }), f += E.sec;
    }
    const b = Ft(k);
    return d.t >= 300 ? { minutes: Math.round(d.t / 60), tss: b.tss, avgTarget: Math.round(b.if * d.ftp), startedAt: d.startedAt } : null;
  }
  function i(d) {
    var b;
    const f = n;
    if (!f) return null;
    n = null, f.hud.remove(), (b = f.pip) == null || b.close();
    const k = d ? a(f) : null;
    return k ? f.onFinish(k) : d && t("Ride ended before 5 minutes, so it wasn’t saved."), k;
  }
  function l() {
    var E;
    const d = n;
    if (!d) return;
    const f = e.isRiding(), k = Pt(d.w, d.ftp, d.t);
    k.target !== d.lastTarget && k.target > 0 && (e.setTarget(k.target), d.lastTarget = k.target);
    const b = d.live ?? ((E = e.getLivePower) == null ? void 0 : E.call(e)) ?? null;
    r("w", (v) => {
      v.textContent = String(k.target);
    }), r("left", (v) => {
      v.textContent = `${_e(d.total - d.t)} left`;
    }), r("block", (v) => {
      v.textContent = _e(k.blockLeft);
    }), r("next", (v) => {
      v.textContent = k.next ? `Next: ${k.next}` : "Last block";
    }), r("paused", (v) => {
      v.hidden = f, v.textContent = d.t === 0 ? "Start pedaling to begin." : "Paused. Start pedaling to resume.";
    }), r("livebox", (v) => {
      v.hidden = b === null;
    }), r("live", (v) => {
      v.textContent = b === null ? "—" : String(Math.round(b));
    }), r("cur", (v) => {
      v.style.left = `${d.t / d.total * 100}%`;
    }), d.views.forEach((v) => v.querySelectorAll(".graph path").forEach((A, D) => A.classList.toggle("done", D < k.index))), d.t >= d.total && i(!0);
  }
  async function u() {
    var k, b;
    const d = n, f = Ut();
    if (!(!d || !f || d.pip)) {
      if (f.window) {
        t("Your Ride Breakaway overlay is already floating and shows the Coach target.");
        return;
      }
      try {
        const E = await f.requestWindow({ width: 340, height: 240 });
        if (n !== d) {
          E.close();
          return;
        }
        d.pip = E;
        const v = E.document.createElement("style");
        v.textContent = va, E.document.head.append(v), E.document.title = `${d.w.name}, Breakaway Coach`, E.document.body.innerHTML = Rt(d.w, d.ftp);
        const A = E.document.body.firstElementChild;
        (k = A.querySelector('[data-k="float"]')) == null || k.remove(), (b = A.querySelector('[data-k="end"]')) == null || b.addEventListener("click", () => i(!0)), d.views.push(A), d.hud.classList.add("floated"), E.addEventListener("pagehide", () => {
          const D = d.views.indexOf(A);
          D > 0 && d.views.splice(D, 1), d.pip = null, d.hud.classList.remove("floated");
        }), l();
      } catch {
        t("Your browser didn’t allow the floating window. The ride panel stays on this page.");
      }
    }
  }
  window.setInterval(() => {
    !n || s || (e.isRiding() && n.t++, l());
  }, 1e3);
  function p(d, f, k, b, E = {}) {
    var F;
    const v = d.workout;
    if (f !== "classic") {
      e.startWorkout ? e.startWorkout({ name: v.name, minutes: v.minutes, ftp: k, mode: f, steps: v.steps }) : e.launchMode(f), t(`${v.name} is paired with ${ee[f]}. Ride as long as the workout says; it counts toward today when you finish.`);
      return;
    }
    i(!1);
    const A = v.steps.reduce((z, q) => z + q.sec, 0);
    e.launchMode("classic"), e.makeRoute(A, !0), e.setMode("target");
    const D = document.createElement("div");
    D.className = "bc5-hud", D.innerHTML = Rt(v, k), document.body.append(D), n = { w: v, ftp: k, total: A, t: 0, startedAt: Date.now(), lastTarget: -1, live: null, hud: D, views: [D], pip: null, onFinish: b }, (F = D.querySelector('[data-k="end"]')) == null || F.addEventListener("click", () => i(!0));
    const L = D.querySelector('[data-k="float"]');
    L && Qe() && (L.hidden = !1, L.addEventListener("click", () => void u())), l(), E.float && Qe() && u();
  }
  return { start: p, runtime: {
    tick(d, f, k, b) {
      s = !0, n && (n.t = Math.min(n.total, n.t + Math.max(0, d)), n.live = b ? f : null, l());
    },
    finish() {
      const d = n == null ? void 0 : n.w.name, f = i(!0);
      if (!f || !d) return null;
      const k = document.createElement("section");
      return k.className = "bc5-review", k.innerHTML = `<h3>Breakaway Coach</h3><p>${d.replace(/[<>&]/g, "")} saved to today: ${f.minutes} min, ${f.tss} TSS.</p>`, k;
    },
    endCoaching() {
      i(!1);
    },
    snapshot() {
      if (!n) return null;
      const d = Pt(n.w, n.ftp, n.t);
      return { name: n.w.name, mode: "classic", control: "structured", remaining: _e(n.total - n.t), target: d.target, done: n.t >= n.total };
    },
    get mode() {
      return n ? "classic" : null;
    },
    get active() {
      return !!n;
    }
  } };
}
const B = (e) => String(e ?? "").replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]), X = (e) => e >= 60 ? `${Math.floor(e / 60)}h${e % 60 ? ` ${String(e % 60).padStart(2, "0")}m` : ""}` : `${e}m`, ba = ["classic", "cyclequest", "pedalkin"];
function wa(e, t) {
  const n = t.today ?? an, s = Yn(n());
  let r = !s, a = s ?? bt(pt(n()), n()), i = /* @__PURE__ */ new Set();
  const l = () => {
    r || jn(a);
  }, u = ya(t.bridge, (c) => U(c));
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
  const m = (c) => e.querySelector(`[data-r="${c}"]`), d = m("dialog");
  function f() {
    const c = n();
    if (e.classList.toggle("in-setup", r), m("setup").hidden = !r, r) {
      Xt(c), k(c);
      return;
    }
    k(c), A(c), L(c), F(c);
  }
  function k(c) {
    const o = a.settings.event, g = ce(c, o.start), w = b(c);
    if (r) {
      m("goal").innerHTML = "<span>Let’s build your plan</span>";
      return;
    }
    m("goal").innerHTML = `<b>${B(o.name)}</b><span>${g > 0 ? `${g} days to go` : g === 0 ? "Race day" : "Event complete"}</span>
      <span>${w ? B(w.label) : ""}</span><span>FTP ${a.settings.ftp} W</span>`;
  }
  const b = (c) => a.weeks.find((o) => o.start === O(c)), E = (c) => a.items.filter((o) => o.date === c), v = (c) => {
    const o = a.items.filter(($) => $.date >= c && $.date <= W(c, 6) && $.status !== "skipped" && $.status !== "missed"), g = o.reduce(($, y) => {
      var P, h;
      return $ + (y.kind === "outside" ? y.actual.minutes : (((P = y.workout) == null ? void 0 : P.minutes) ?? 0) + (((h = y.strength) == null ? void 0 : h.minutes) ?? 0));
    }, 0), w = o.reduce(($, y) => {
      var P;
      return $ + (y.kind === "outside" ? y.actual.tss : ((P = y.workout) == null ? void 0 : P.tss) ?? 0);
    }, 0), T = o.filter(($) => $.status === "done").reduce(($, y) => {
      var P, h;
      return $ + (((P = y.actual) == null ? void 0 : P.tss) ?? ((h = y.workout) == null ? void 0 : h.tss) ?? 0);
    }, 0);
    return { min: g, tss: w, doneTss: T };
  };
  function A(c) {
    const o = a.weeks, g = o.map((h) => v(h.start).tss), w = Math.max(1, ...g), T = O(c), $ = o.map((h, C) => {
      const M = h.phase === "event" ? 100 : Math.max(8, Math.round(g[C] / w * 100)), x = h.start === T ? " current" : "";
      return `<button type="button" class="wk p-${h.phase}${h.recovery ? " rec" : ""}${x}" style="--h:${M}%" data-week="${h.start}"
        title="${B(h.label)}, week of ${Y(h.start)}: ${g[C]} TSS"><span class="sr">${B(h.label)}</span></button>`;
    }).join(""), y = [];
    let P = 0;
    for (; P < o.length; ) {
      let h = P;
      for (; h + 1 < o.length && o[h + 1].phase === o[P].phase; ) h++;
      y.push(`<span class="ph p-${o[P].phase}" style="grid-column:${P + 1} / ${h + 2}">${Mn(o[P].phase)}</span>`), P = h + 1;
    }
    m("season").innerHTML = `<div class="profile" style="--n:${o.length}">${$}</div><div class="phases" style="--n:${o.length}">${y.join("")}</div>`;
  }
  function D(c, o) {
    const g = c.date < o, w = c.status === "planned" && !g && c.kind !== "event" && c.kind !== "outside", T = c.status !== "planned" ? ` is-${c.status}` : "", $ = i.has(c.id) ? " flash" : "", y = c.locked && c.kind !== "event" && c.kind !== "outside" ? '<span class="pin" title="You placed this. Coach won’t change it.">Yours</span>' : "", P = c.status === "done" ? '<span class="tick" aria-label="Done">✓</span>' : c.status === "missed" ? '<span class="miss">Missed</span>' : c.status === "skipped" ? '<span class="miss">Skipped</span>' : "", h = `data-item="${c.id}" ${w ? 'draggable="true"' : ""} tabindex="0"`;
    if (c.kind === "event") return `<div class="card k-event" ${h}><span class="flag" aria-hidden="true"></span><b>${B(c.eventLabel)}</b></div>`;
    if (c.kind === "outside") {
      const x = c.actual;
      return `<div class="card k-outside${$}" ${h}><b>${B(x.name)}</b><span class="meta">${X(x.minutes)}, ${x.tss} TSS</span><span class="src">${x.source === "manual" ? "Outside" : x.source === "strava" ? "Strava" : ee[x.source] ?? "Ride Breakaway"}</span></div>`;
    }
    if (c.kind === "strength") {
      const x = c.strength;
      return `<div class="card k-strength${T}${$}" ${h}><b>Lift: ${B((x.name.split("— ")[1] ?? x.name).toLowerCase())}</b><span class="meta">${x.minutes}m, ${x.exercises.length} exercises</span>${y}${P}</div>`;
    }
    const C = c.workout, M = De(c, a.settings);
    return `<div class="card k-ride z-${C.zone}${T}${$}" ${h}>
      <b>${B(C.name)}</b><span class="meta">${oe[C.zone]}, ${X(C.minutes)}, ${C.tss} TSS</span>
      ${xe(C, { height: 22, ftp: a.settings.ftp })}
      <span class="foot"><span class="mode m-${M}">${ee[M]}</span>${y}${P}</span></div>`;
  }
  function L(c) {
    var M, x;
    const o = m("cal"), g = o.scrollTop, w = !o.childElementCount, T = O(c), $ = ((M = a.weeks[0]) == null ? void 0 : M.start) ?? T, y = [];
    for (let I = W(T, -14); I < $; I = W(I, 7)) y.push({ start: I, phase: "base", phaseWeek: 0, phaseWeeks: 0, recovery: !1, label: "Before your plan" });
    const P = [...y, ...a.weeks.filter((I) => I.start >= W(T, -14))], h = '<div class="row head"><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div><div>Sun</div><div>Week</div></div>', C = P.map((I) => {
      const H = se(a.settings, I.start), re = [0, 1, 2, 3, 4, 5, 6].map((He) => {
        const pe = W(I.start, He), ct = ge(pe), tn = ct.getDate() === 1 || He === 0 ? Y(pe) : String(ct.getDate());
        return `<div class="day ${[pe === c ? "today" : "", pe < c ? "past" : "", H[He] === 0 ? "off" : ""].join(" ")}" data-date="${pe}"><span class="num">${tn}</span>${E(pe).map((nn) => D(nn, c)).join("")}</div>`;
      }).join(""), ue = v(I.start);
      return `<div class="row wk-${I.phaseWeek ? I.phase : "pre"}${I.start === T ? " cur" : ""}" data-week-row="${I.start}">${re}
        <div class="sum"><b>${B(I.label)}</b><span>${X(ue.min)}</span><span>${ue.tss} TSS</span>${ue.doneTss ? `<span class="done">${ue.doneTss} done</span>` : ""}
        ${I.phaseWeek && I.start >= T ? `<button type="button" class="link" data-a="week" data-week="${I.start}">Edit this week</button>` : ""}</div></div>`;
    }).join("");
    o.innerHTML = h + C, w ? (x = o.querySelector(".row.cur")) == null || x.scrollIntoView({ block: "start" }) : o.scrollTop = g;
  }
  function F(c) {
    const o = E(c), g = o.find((M) => M.kind === "ride"), w = o.find((M) => M.kind === "strength"), T = a.checkIns.find((M) => M.date === c), $ = T ? vt(T, a.checkIns) : null, y = $ && !(T != null && T.kept) ? yt(g, $) : null, P = a.items.filter((M) => M.status === "missed" && M.date >= W(c, -7) && M.kind !== "strength");
    let h = `<section class="today"><h2>Today, ${Se(c)} ${Y(c)}</h2>`;
    if (g != null && g.workout) {
      const M = g.workout, x = De(g, a.settings);
      h += `<div class="tw z-${M.zone}"><h3>${B(M.name)}</h3><p class="meta">${oe[M.zone]}, ${X(M.minutes)}, ${M.tss} TSS, IF ${M.if.toFixed(2)}</p>
        ${xe(M, { height: 70, ftpLine: !0, cls: "big", ftp: a.settings.ftp })}<p>${B(M.summary)}</p>
        ${g.status === "planned" ? `<div class="go">${st(g)}
        <button type="button" class="primary" data-a="ride" data-item="${g.id}">Ride in ${ee[x]}</button>
        ${x === "classic" && Qe() ? `<label class="chk"><input type="checkbox" data-a="float"${a.settings.floatRide !== !1 ? " checked" : ""}> Float the ride panel on top of other windows</label>` : ""}</div>` : `<p class="state">${g.status === "done" ? "Done. Nice work." : "Skipped"}</p>`}</div>`;
    } else o.some((M) => M.kind === "event") ? h += '<p class="rest">Race day. Eat early, start easy, ride your own pace on the climbs.</p>' : o.some((M) => M.kind === "outside") || (h += '<p class="rest">Rest day. Recovery is where the fitness shows up.</p>');
    w != null && w.strength && (h += `<button type="button" class="liftline" data-item="${w.id}">${B(w.strength.name)}, ${w.strength.minutes} min${w.status === "done" ? " ✓" : ""}</button>`), h += "</section>", h += '<section class="checkin"><h2>Morning check-in</h2>', $ && T ? (h += `<p class="ready r-${$.level}"><b>${$.level === "green" ? "Good to go" : $.level === "yellow" ? "Take it a bit easier" : "Back off today"}</b></p>
        <ul class="why">${$.reasons.map((M) => `<li>${B(M)}</li>`).join("")}</ul>`, y && g && (h += `<div class="sug"><p>${B(y.why)}</p><p>Suggested: <b>${B(y.workout.name)}</b>, ${oe[y.workout.zone]} ${X(y.workout.minutes)}</p>
        <button type="button" class="primary" data-a="accept-sug" data-item="${g.id}">Use the easier ride</button> <button type="button" data-a="dismiss-sug">Keep the plan</button></div>`), h += '<button type="button" class="link" data-a="checkin-edit">Edit today’s numbers</button>') : h += rt(), h += "</section>", P.length && (h += `<section class="missed"><h2>Missed this week</h2>${P.map((M) => {
      var x;
      return `<div class="mrow"><span>${B(((x = M.workout) == null ? void 0 : x.name) ?? "")} <small>${Se(M.date)}</small></span><button type="button" data-a="resched" data-item="${M.id}">Reschedule</button></div>`;
    }).join("")}</section>`);
    const C = a.changes.slice(0, 8);
    h += `<section class="changes"><h2>Plan changes</h2>${C.length ? `<ol>${C.map((M) => `<li><span class="when">${Y(M.date)}</span> ${B(M.reason)}${M.before !== M.after ? `<span class="ba">${B(M.before)} <span aria-hidden="true">to</span><span class="sr"> became </span> ${B(M.after)}</span>` : ""}</li>`).join("")}</ol>` : '<p class="empty">Drag a workout to another day. Coach rebalances the week and explains every change here.</p>'}</section>`, m("side").innerHTML = h;
  }
  let z = !1, q = null;
  const le = "On strava.com: Settings, then My Account, then Download or Delete Your Account, then Request your archive. Strava emails you a link to a ZIP file; drop it here as is.";
  function S(c) {
    const o = c === "setup" ? q : a.settings.baseline;
    return `<div class="hist" data-r="hist-${c}">
      <p class="note">${le} You can also add FIT, GPX or TCX ride files. Everything is read on this computer and never uploaded.</p>
      <label class="drop" data-drop="${c}"><input type="file" data-a="hist-files" data-where="${c}" multiple accept=".zip,.csv,.fit,.gpx,.tcx,.gz">
        <b>Choose your Strava ZIP or ride files</b><span>or drop them here</span></label>
      <p class="hist-status" data-r="hist-status-${c}" role="status">${o ? Ne(o) : ""}</p>
      ${o != null && o.ftpEstimate ? `<button type="button" class="link" data-a="use-ftp" data-where="${c}" data-ftp="${o.ftpEstimate}">Use ${o.ftpEstimate} W as my FTP</button>` : ""}
      ${c === "settings" ? ke() : ""}
    </div>`;
  }
  const R = t.bridge.stravaEndpoint;
  let N = null, V = !1;
  function ke() {
    var o, g;
    if (!R) return '<p class="note strava-row">Connect Strava works inside Ride Breakaway.</p>';
    if (!N) return '<p class="note strava-row">Checking Strava…</p>';
    if (!N.configured) return '<p class="note strava-row">Strava connection isn’t set up on this site yet.</p>';
    if (!N.connected) return `<div class="strava-row"><a class="strava-btn" href="${ha(R)}">Connect Strava</a><span class="note">New rides then come in automatically whenever you open Coach.</span></div>`;
    const c = (o = a.settings.strava) == null ? void 0 : o.lastSyncAt;
    return `<div class="strava-row"><span><b>Strava connected${(g = N.athlete) != null && g.firstname ? ` as ${B(N.athlete.firstname)}` : ""}.</b> ${V ? "Syncing…" : c ? `Last synced ${new Date(c).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}.` : "Not synced yet."}</span>
      <button type="button" class="link" data-a="strava-sync">Sync now</button><button type="button" class="link" data-a="strava-off">Disconnect</button></div>`;
  }
  function Re() {
    const c = d.open ? d.querySelector('[data-r="hist-settings"]') : null;
    c && (c.outerHTML = S("settings"));
  }
  async function Zt() {
    R && (N = await Ct(R), Re());
  }
  async function Ae(c = !1) {
    if (!R || V || r || (N || (N = await Ct(R)), !N.connected)) return;
    const o = a.settings.strava ?? {};
    if (!c && o.lastSyncAt && Date.now() - o.lastSyncAt < 30 * 6e4) return;
    V = !0, Re();
    const g = n();
    try {
      const w = o.lastActivity ? o.lastActivity - 3600 : Date.now() / 1e3 - 10368e3, { activities: T, more: $ } = await fa(R, w), y = T.map((H) => {
        try {
          return pa(H);
        } catch {
          return null;
        }
      }).filter(Boolean);
      let P = [];
      try {
        P = await Oe();
      } catch {
      }
      const h = Xe(P, y);
      (h.added || h.updated) && await Mt(h.rides), a.settings.baseline = qe(h.rides, a.settings.ftp, g) ?? a.settings.baseline;
      const C = a.items.filter((H) => H.kind === "outside").length, M = qn(a, T.map((H) => ({ id: H.id, name: H.name, start: Date.parse(H.start), moving: H.moving, avgWatts: H.avgWatts, weightedWatts: H.weightedWatts })), g), x = Math.max(o.lastActivity ?? 0, ...y.map((H) => Math.floor(H.start / 1e3)));
      a.settings.strava = { lastActivity: x || o.lastActivity, lastSyncAt: $ ? 0 : Date.now() }, V = !1;
      const I = a.items.filter((H) => H.kind === "outside").length - C;
      h.added || I ? j(M, `Strava: ${h.added} new ride${h.added === 1 ? "" : "s"}${I ? `, ${I} added to your calendar` : ""}.`) : (l(), c && U("Strava is up to date."), f()), $ && Ae(!0);
    } catch (w) {
      V = !1, w.status === 401 ? (N = { configured: !0, connected: !1 }, U("Strava access ended. Connect again in Plan settings.")) : c && U(w instanceof Error ? w.message : "Strava sync failed.");
    }
    Re();
  }
  function Ne(c) {
    return [
      `${c.rides.toLocaleString()} rides on file. Last 6 weeks: ${c.weeklyHours} h a week, about ${c.weeklyTss} TSS.`,
      `Fitness (CTL) ${c.ctl}.`,
      c.longestMin ? `Longest recent ride ${X(c.longestMin)}.` : "",
      c.ftpEstimate ? `Your best 20 minutes suggests an FTP of about ${c.ftpEstimate} W.` : "",
      c.powerShare < 0.5 ? "Most recent rides have no power data, so their load is estimated from time." : ""
    ].filter(Boolean).join(" ");
  }
  async function at(c, o) {
    var T;
    const g = () => e.querySelector(`[data-r="hist-status-${o}"]`), w = ($) => {
      const y = g();
      y && (y.textContent = $);
    };
    if (c.length)
      try {
        w("Reading your files…");
        const $ = await ua(c, (H) => w(`Reading rides: ${H.done} of ${H.total} files…`));
        let y = [];
        try {
          y = await Oe();
        } catch {
        }
        const P = Xe(y, $.rides);
        await Mt(P.rides);
        const h = n(), C = o === "setup" ? Number((T = e.querySelector('form[data-form="setup"] input[name="ftp"]')) == null ? void 0 : T.value) || 250 : a.settings.ftp, M = qe(P.rides, C, h);
        if (!M) {
          w("No cycling rides were found in those files.");
          return;
        }
        const x = $.errors[0] ? `: ${$.errors[0].replace(/^.*?: /, "")}` : "", I = `${P.added ? `Added ${P.added} ride${P.added === 1 ? "" : "s"}` : "No new rides"}${$.skipped ? ` (${$.skipped} file${$.skipped === 1 ? "" : "s"} skipped${x})` : ""}. `;
        if (o === "setup") {
          q = M;
          const H = e.querySelector('[data-r="hist-setup"]');
          H && (H.outerHTML = S("setup")), w(I + Ne(M));
          const re = e.querySelector('form[data-form="setup"] input[name="ftp"]');
          re && !re.value && M.ftpEstimate && (re.value = String(M.ftpEstimate));
        } else
          a.settings.baseline = M, a = Te(a, h), d.open && ot(), j([], `${I}Your plan now builds from your recent training.`), w(I + Ne(M));
      } catch ($) {
        w($ instanceof Error ? $.message : "Those files couldn’t be read.");
      }
  }
  function Xt(c) {
    const o = a.settings, g = !z, w = g ? Vn() : o.ftp, T = g ? { name: "", start: "", end: "" } : o.event, $ = W(c, 7);
    m("setup").innerHTML = `<form class="setup" data-form="setup" novalidate>
      <h2 id="bc5SetupTitle">${z ? "Start a new plan" : "Welcome to Breakaway Coach"}</h2>
      <p class="lede">A few quick questions and Coach builds a training plan that fits your week. You can change any of it later in Plan settings.</p>
      <fieldset><legend>1. What are you training for?</legend>
        <label class="wide">Event name <input name="ename" maxlength="60" placeholder="Your race or big ride" value="${B(T.name)}"></label>
        <label>First day <input type="date" name="estart" min="${$}" value="${T.start}"></label>
        <label>Last day <span class="opt">(if it’s more than one day)</span><input type="date" name="eend" min="${$}" value="${T.end !== T.start ? T.end : ""}"></label>
        <label class="chk wide"><input type="checkbox" name="noevent"> No event yet. Build fitness over the next 16 weeks.</label>
      </fieldset>
      <fieldset><legend>2. Your FTP</legend>
        <label>FTP in watts <input type="number" name="ftp" min="80" max="550" placeholder="e.g. 250" value="${w ?? ""}"></label>
        <p class="note">Your functional threshold power. Not sure? Use your best recent estimate and update it later.</p>
      </fieldset>
      <fieldset><legend>3. Time you can train</legend>
        <p class="note">Minutes you can ride each day in a normal week, and which days are rest days.</p>
        ${Ye(o.availability)}
        <p class="total" data-r="setup-total"></p>
      </fieldset>
      <fieldset><legend>4. Bring your ride history <span class="opt">(optional)</span></legend>
        <p class="note">With your past rides, Coach starts the plan from your current fitness instead of guessing.</p>
        ${S("setup")}
      </fieldset>
      <p class="err" data-r="setup-err" role="alert"></p>
      <div class="btns"><button type="submit" class="primary">Build my plan</button>${z ? '<button type="button" data-a="setup-cancel">Keep my current plan</button>' : ""}</div>
    </form>`, $e();
  }
  function $e() {
    const c = e.querySelector('form[data-form="setup"]');
    if (!c) return;
    const o = [0, 1, 2, 3, 4, 5, 6].reduce((w, T) => w + Math.max(0, Number(c.elements.namedItem(`a${T}`).value) || 0), 0);
    m("setup-total").textContent = `${X(o)} a week`, m("setup-err").textContent = "";
    const g = c.elements.namedItem("noevent").checked;
    for (const w of ["ename", "estart", "eend"]) c.elements.namedItem(w).disabled = g;
  }
  function st(c) {
    const o = Ze(c), g = De(c), w = ba.filter(($) => $ !== g);
    return `${c.mode && c.mode !== o.mode ? `<p class="pick"><b>You chose ${ee[g]}.</b> Coach’s pick is ${ee[o.mode]}: ${B(o.why)}</p>` : `<p class="pick"><b>Coach’s pick: ${ee[o.mode]}.</b> ${B(o.why)}</p>`}<p class="alts-modes">${w.map(($) => `<button type="button" class="link" data-a="mode" data-mode="${$}" data-item="${c.id}">${$ === o.mode ? `Back to ${ee[$]}` : `Ride in ${ee[$]} instead`}</button>`).join(" ")}</p>`;
  }
  function rt(c, o) {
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
  function de(c) {
    d.innerHTML = `<form method="dialog" class="x"><button aria-label="Close">Close</button></form>${c}`, d.open || d.showModal();
  }
  function ze(c) {
    const o = a.items.find((x) => x.id === c);
    if (!o) return;
    const g = n(), w = o.status === "planned" && o.date >= g, T = w && o.kind !== "event" ? `<label class="move">Move to <input type="date" data-a="move-date" data-item="${o.id}" min="${g}" value="${o.date}"></label>` : "", $ = o.kind === "ride" || o.kind === "strength" ? `<div class="btns">${o.status === "planned" ? `<button type="button" data-a="done" data-item="${o.id}">Mark done</button><button type="button" data-a="skip" data-item="${o.id}">Skip</button>` : ""}
         ${o.status === "missed" ? `<button type="button" data-a="resched" data-item="${o.id}">Reschedule</button>` : ""}
         ${o.status !== "planned" && o.status !== "missed" ? `<button type="button" data-a="undo" data-item="${o.id}">Set back to planned</button>` : ""}</div>` : "";
    if (o.kind === "strength") {
      const x = o.strength;
      de(`<h2>${B(x.name)}</h2><p class="meta">${Se(o.date)} ${Y(o.date)}, ${x.minutes} min. ${B(x.focus)}.</p>
        <table class="ex"><thead><tr><th>Exercise</th><th>Sets</th><th>Reps</th><th>No gym?</th></tr></thead><tbody>
        ${x.exercises.map((I) => `<tr><td>${B(I.name)}${I.note ? `<small>${B(I.note)}</small>` : ""}</td><td>${I.sets}</td><td>${B(I.reps)}</td><td>${B(I.alt)}</td></tr>`).join("")}</tbody></table>
        <p class="note">Lift after your ride on the same day when you can, and keep 2 reps in reserve. Coach won’t move lifting sessions for you.</p>${T}${$}`);
      return;
    }
    if (o.kind !== "ride") {
      const x = o.actual;
      de(`<h2>${B(o.eventLabel ?? (x == null ? void 0 : x.name))}</h2><p class="meta">${Se(o.date)} ${Y(o.date)}${x ? `, ${X(x.minutes)}, ${x.tss} TSS${x.avgPower ? `, ${x.avgPower} W average` : ""}` : ""}</p>
        ${o.kind === "outside" ? `<div class="btns"><button type="button" data-a="delete" data-item="${o.id}">Remove this ride</button></div>` : ""}`);
      return;
    }
    const y = o.workout, P = se(a.settings, O(o.date))[ie(o.date)], h = w ? un(y, P) : [];
    let C = 0;
    const M = y.steps.map((x) => {
      const I = `<tr><td>${Math.floor(C / 60)}:${String(C % 60).padStart(2, "0")}</td><td>${X(Math.round(x.sec / 60)) || `${x.sec}s`}</td><td>${x.end !== void 0 ? `${Math.round(x.start * a.settings.ftp)}–${Math.round(x.end * a.settings.ftp)}` : Math.round(x.start * a.settings.ftp)} W</td></tr>`;
      return C += x.sec, I;
    }).join("");
    de(`<h2>${B(y.name)}</h2><p class="meta">${Se(o.date)} ${Y(o.date)}. ${oe[y.zone]}, level ${y.level.toFixed(1)}, ${X(y.minutes)}, ${y.tss} TSS, IF ${y.if.toFixed(2)}${o.locked ? ". You placed this; Coach won’t change it." : ""}</p>
      ${xe(y, { height: 90, ftpLine: !0, cls: "big", ftp: a.settings.ftp })}<p>${B(y.summary)}</p>
      <div class="row2">${T}${w ? `<div class="pick-wrap">${st(o)}</div>` : ""}</div>
      ${$}
      ${h.length ? `<h3>Swap for</h3><div class="alts">${h.map((x, I) => `<button type="button" class="alt z-${x.zone}" data-a="swap" data-item="${o.id}" data-alt="${I}"><em>${ka(y, x)}</em><b>${B(x.name)}</b><span>${oe[x.zone]}, ${X(x.minutes)}, ${x.tss} TSS</span>${xe(x, { height: 18, ftp: a.settings.ftp })}</button>`).join("")}</div>` : ""}
      <details><summary>Every block</summary><table class="steps"><thead><tr><th>Starts</th><th>Length</th><th>Target</th></tr></thead><tbody>${M}</tbody></table></details>`), d.dataset.alts = JSON.stringify(h);
  }
  function ot() {
    const c = a.settings;
    de(`<h2>Plan settings</h2><form data-form="settings" class="settings">
      <fieldset><legend>Your usual week</legend><p class="note">Minutes you can train each day. Leave 0 for days you can’t ride.</p>
      ${Ye(c.availability)}
      <p class="total" data-r="avail-total"></p></fieldset>
      <fieldset><legend>Fitness</legend><label>FTP (watts) <input type="number" name="ftp" min="80" max="550" value="${c.ftp}" required></label></fieldset>
      <fieldset><legend>Ride history</legend>${S("settings")}</fieldset>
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
  function Kt(c) {
    const o = se(a.settings, c), g = !!a.settings.weekOverrides[c];
    de(`<h2>Week of ${Y(c)}</h2><p class="note">Busy week? Set the time you actually have and Coach re-plans just this week.</p>
      <form data-form="week" data-week="${c}" class="settings">${Ye(o)}
      <div class="btns"><button type="submit" class="primary">Re-plan this week</button>${g ? '<button type="button" data-a="week-reset" data-week="' + c + '">Use my usual week</button>' : ""}</div></form>`);
  }
  function Jt() {
    const c = n();
    de(`<h2>Log a ride</h2><p class="note">Outside rides count toward your plan. Rides in Spindlkin, Cycle Quest and Classic are added automatically.</p>
      <form data-form="log" class="settings">
        <label>Date <input type="date" name="date" value="${c}" max="${c}" required></label>
        <label>Name <input name="name" placeholder="Saturday group ride" maxlength="60"></label>
        <label>Duration (minutes) <input type="number" name="min" min="10" max="900" required></label>
        <label>Average power (W) <input type="number" name="pw" min="30" max="600" placeholder="optional"></label>
        <label>How hard was it? <select name="rpe">${[[3, "Easy"], [5, "Moderate"], [7, "Hard"], [9, "Very hard"]].map(([o, g]) => `<option value="${o}"${o === 5 ? " selected" : ""}>${g}</option>`).join("")}</select></label>
        <button type="submit" class="primary">Save ride</button></form>`);
  }
  function j(c, o) {
    i = new Set(c.map((w) => w.itemId)), l(), f();
    const g = c.filter((w) => !w.reason.startsWith("You ")).length;
    U(o ?? (c.length ? g ? `Plan updated. Coach made ${g} adjustment${g === 1 ? "" : "s"} to keep the week balanced.` : "Plan updated." : "No change.")), window.setTimeout(() => {
      i.clear(), e.querySelectorAll(".flash").forEach((w) => w.classList.remove("flash"));
    }, 2400);
  }
  let it = 0;
  function U(c) {
    const o = p;
    o.textContent = c, o.classList.add("on"), clearTimeout(it), it = window.setTimeout(() => o.classList.remove("on"), 4200);
  }
  e.addEventListener("click", (c) => {
    var $, y, P;
    const o = c.target.closest("[data-a],[data-item],[data-week]");
    if (!o) return;
    const g = o.dataset.a, w = o.dataset.item ?? "", T = n();
    switch (g) {
      case "close":
        ($ = t.onClose) == null || $.call(t);
        return;
      case "settings":
        r || (ot(), Zt());
        return;
      case "restart": {
        if (o.dataset.armed !== "1") {
          o.dataset.armed = "1", o.textContent = "Click again to replace your plan";
          return;
        }
        z = !0, r = !0, d.close(), f();
        return;
      }
      case "use-ftp": {
        const h = o.dataset.ftp ?? "", C = o.dataset.where === "setup" ? 'form[data-form="setup"]' : 'form[data-form="settings"]', M = e.querySelector(`${C} input[name="ftp"]`);
        M && (M.value = h, M.focus()), U(o.dataset.where === "setup" ? `FTP set to ${h} W.` : `FTP set to ${h} W. Save to rebuild your plan with it.`);
        return;
      }
      case "strava-sync":
        Ae(!0);
        return;
      case "strava-off": {
        if (!R) return;
        if (o.dataset.armed !== "1") {
          o.dataset.armed = "1", o.textContent = "Click again to disconnect";
          return;
        }
        ma(R).then(() => {
          N = { configured: !0, connected: !1 }, a.settings.strava = {}, l(), Re(), U("Strava disconnected. Rides already imported stay in your history.");
        });
        return;
      }
      case "setup-cancel":
        z = !1, r = !1, f();
        return;
      case "log":
        r || Jt();
        return;
      case "week":
        Kt(o.dataset.week);
        return;
      case "week-reset":
        delete a.settings.weekOverrides[o.dataset.week], a = Te(a, At(T, o.dataset.week)), d.close(), j([], "This week is back to your usual schedule.");
        return;
      case "ride": {
        const h = a.items.find((C) => C.id === w);
        if (!h) return;
        (y = t.onRideStart) == null || y.call(t), u.start(h, De(h, a.settings), a.settings.ftp, (C) => {
          h.status = "done", h.actual = { minutes: C.minutes, tss: C.tss, avgPower: C.avgTarget, source: "classic", name: h.workout.name, startedAt: C.startedAt }, j([], `${h.workout.name} saved: ${C.minutes} min, ${C.tss} TSS.`);
        }, { float: a.settings.floatRide !== !1 });
        return;
      }
      case "done":
      case "skip":
      case "undo": {
        const h = In(a, w, g === "done" ? "done" : g === "skip" ? "skipped" : a.items.find((C) => C.id === w).date < T ? "missed" : "planned", T);
        d.close(), j(h, g === "done" ? "Marked done." : g === "skip" ? "Skipped. The rest of the week is unchanged unless it needed balancing." : "Set back.");
        return;
      }
      case "resched": {
        const h = Fn(a, w, T);
        d.open && d.close(), j(h, h.length ? void 0 : "No open day in the next week has room for it. Try moving it yourself.");
        return;
      }
      case "swap": {
        const C = JSON.parse(d.dataset.alts || "[]")[Number(o.dataset.alt)];
        if (!C) return;
        const M = gt(a, w, C, T);
        d.close(), j(M);
        return;
      }
      case "accept-sug": {
        const h = a.items.find((x) => x.id === w), C = a.checkIns.find((x) => x.date === T);
        if (!h || !C) return;
        const M = yt(h, vt(C, a.checkIns));
        if (!M) return;
        j(gt(a, w, M.workout, T, "Eased today based on your morning check-in."));
        return;
      }
      case "dismiss-sug": {
        const h = a.checkIns.find((C) => C.date === T);
        h && (h.kept = !0), l(), f();
        return;
      }
      case "checkin-edit": {
        const h = e.querySelector(".checkin");
        h && (h.innerHTML = `<h2>Morning check-in</h2>${rt(T, a.checkIns.find((C) => C.date === T))}`);
        return;
      }
      case "delete":
        a.items = a.items.filter((h) => h.id !== w), d.close(), j([], "Ride removed.");
        return;
      case "mode": {
        const h = a.items.find((M) => M.id === w);
        if (!h) return;
        const C = o.dataset.mode;
        h.mode = C === Ze(h).mode ? void 0 : C, l(), f(), d.open && ze(h.id);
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
  }), e.addEventListener("keydown", (c) => {
    const o = c.target;
    (c.key === "Enter" || c.key === " ") && o.matches(".card[data-item]") && (c.preventDefault(), ze(o.dataset.item));
  }), e.addEventListener("input", (c) => {
    c.target.closest('form[data-form="setup"]') && $e();
  }), e.addEventListener("change", (c) => {
    var w, T;
    const o = c.target;
    if (o.dataset.a === "dayoff") {
      const $ = o.closest(".dayslot"), y = $ == null ? void 0 : $.querySelector('input[type="number"]');
      $ && y && (o.checked ? (Number(y.value) > 0 && (y.dataset.prev = y.value), y.value = "0", y.disabled = !0) : (y.disabled = !1, y.value = y.dataset.prev && Number(y.dataset.prev) > 0 ? y.dataset.prev : "60", y.focus()), $.classList.toggle("is-off", o.checked)), $e();
      return;
    }
    if (o.matches('.dayslot input[type="number"]') && !(Number(o.value) > 0)) {
      const $ = (w = o.closest(".dayslot")) == null ? void 0 : w.querySelector('[data-a="dayoff"]');
      $ && ($.checked = !0, o.value = "0", o.disabled = !0, (T = o.closest(".dayslot")) == null || T.classList.add("is-off")), $e();
      return;
    }
    if (o.dataset.a === "hist-files") {
      at(Array.from(o.files ?? []), o.dataset.where), o.value = "";
      return;
    }
    if (o.closest('form[data-form="setup"]')) {
      $e();
      return;
    }
    const g = n();
    if (o.dataset.a === "float") {
      a.settings.floatRide = o.checked, l();
      return;
    }
    if (o.dataset.a === "move-date" && o.value) {
      const $ = ht(a, o.dataset.item, o.value, g);
      d.close(), j($);
    }
  }), e.addEventListener("submit", async (c) => {
    const o = c.target;
    if (!o.dataset.form) return;
    c.preventDefault();
    const g = new FormData(o), w = (y) => Number(g.get(y)), T = n(), $ = (y) => g.get(y) === "" || g.get(y) === null ? void 0 : Number(g.get(y));
    if (o.dataset.form === "setup") {
      const y = (ue) => {
        m("setup-err").textContent = ue;
      }, P = g.get("noevent") === "on";
      let h = String(g.get("estart") ?? ""), C = String(g.get("eend") ?? "") || h;
      const M = P ? "Fitness block" : String(g.get("ename") ?? "").trim();
      if (P)
        h = W(T, 112), C = h;
      else {
        if (!M) return y("Give your event a name.");
        if (!It(h)) return y("Pick the first day of your event.");
        if (h < W(T, 7)) return y("Pick an event at least a week away, or choose “No event yet”.");
        if (C < h) return y("The last day can’t be before the first day.");
        if (ce(h, C) > 21) return y("Coach plans events up to three weeks long.");
      }
      const x = w("ftp");
      if (!(x >= 80 && x <= 550)) return y("Enter an FTP between 80 and 550 watts.");
      const I = Ve(g), H = je(I);
      if (H) return y(H);
      const re = { ...pt(T), ftp: x, availability: I, event: { name: M, start: h, end: C, miles: 0, climbPerDayFt: 0 }, baseline: q };
      a = bt(re, T), r = !1, z = !1, q = null, l(), m("cal").innerHTML = "", f(), U(`Your plan is ready: ${a.weeks.length} weeks to ${M}.`);
      return;
    }
    if (o.dataset.form === "checkin") {
      const y = { date: T, bodyBattery: w("bb"), sleepScore: w("sleep"), hrvStatus: g.get("hrv"), hrvMs: $("hrvms"), restingHr: $("rhr"), feel: w("feel") };
      a.checkIns = [...a.checkIns.filter((P) => P.date !== T), y].slice(-120), l(), f();
      return;
    }
    if (o.dataset.form === "settings") {
      const y = a.settings, P = String(g.get("estart")), h = String(g.get("eend"));
      if (h < P) {
        U("The last day of the event has to be on or after the first day.");
        return;
      }
      const C = Ve(g), M = je(C);
      if (M) {
        U(M);
        return;
      }
      if (y.availability = C, y.ftp = Math.min(550, Math.max(80, w("ftp"))), y.event = { name: String(g.get("ename")).trim() || "Goal event", start: P, end: h, miles: w("emiles"), climbPerDayFt: w("eclimb") }, y.baseline)
        try {
          y.baseline = qe(await Oe(), y.ftp, T) ?? y.baseline;
        } catch {
        }
      a = Te(a, T), d.close(), j([], "Plan rebuilt from today. Your moved and completed workouts were kept.");
      return;
    }
    if (o.dataset.form === "week") {
      const y = o.dataset.week, P = Ve(g), h = je(P);
      if (h) {
        U(h);
        return;
      }
      a.settings.weekOverrides[y] = P, a = Te(a, At(T, y)), d.close(), j([], `Week of ${Y(y)} re-planned around your time.`);
      return;
    }
    if (o.dataset.form === "log") {
      const y = tt(a, { date: String(g.get("date")), minutes: w("min"), avgPower: $("pw"), rpe: w("rpe"), name: String(g.get("name") || "").trim() || void 0 }, T);
      d.close(), j(y, y.length > 1 ? void 0 : "Ride saved.");
      return;
    }
  }), e.addEventListener("dragstart", (c) => {
    const o = c.target.closest('.card[draggable="true"]');
    !o || !c.dataTransfer || (c.dataTransfer.setData("text/plain", o.dataset.item), c.dataTransfer.effectAllowed = "move", o.classList.add("dragging"), e.classList.add("is-dragging"));
  }), e.addEventListener("dragend", () => {
    e.classList.remove("is-dragging"), e.querySelectorAll(".dragging,.drop").forEach((c) => c.classList.remove("dragging", "drop"));
  }), e.addEventListener("dragover", (c) => {
    var w;
    const o = c.target.closest(".drop");
    if (o && ((w = c.dataTransfer) != null && w.types.includes("Files"))) {
      c.preventDefault(), o.classList.add("over");
      return;
    }
    const g = c.target.closest(".day");
    !g || g.dataset.date < n() || (c.preventDefault(), e.querySelectorAll(".drop").forEach((T) => T !== g && T.classList.remove("drop")), g.classList.add("drop"));
  }), e.addEventListener("drop", (c) => {
    var T, $;
    const o = c.target.closest(".drop");
    if (o && ((T = c.dataTransfer) != null && T.files.length)) {
      c.preventDefault(), o.classList.remove("over"), at(Array.from(c.dataTransfer.files), o.dataset.drop);
      return;
    }
    const g = c.target.closest(".day"), w = ($ = c.dataTransfer) == null ? void 0 : $.getData("text/plain");
    !g || !w || (c.preventDefault(), j(ht(a, w, g.dataset.date, n())));
  });
  async function Qt() {
    const c = n();
    if (r) {
      f();
      return;
    }
    On(a, c);
    try {
      const o = await t.bridge.getPlatformRides(), g = Hn(a, o, c);
      g.length && (l(), U(`Added ${g.filter((w) => /ride/i.test(w.reason)).length || "new"} Ride Breakaway ride(s) to your calendar.`));
    } catch {
    }
    l(), f(), Ae();
  }
  function en(c) {
    U({
      connected: "Strava connected. Bringing in your rides…",
      denied: "Strava wasn’t connected: access was declined.",
      noactivities: "Strava needs permission to read your activities. Connect again and leave “View data about your activities” checked.",
      expired: "The Strava sign-in took too long. Try Connect Strava again.",
      failed: "Strava didn’t finish connecting. Try again in a minute."
    }[c] ?? "Strava sign-in finished."), c === "connected" && (N = null, a.settings.strava && (a.settings.strava.lastSyncAt = 0), Ae(!0));
  }
  return ga(e), f(), { refresh: Qt, render: f, stravaReturn: en, runtime: u.runtime, get state() {
    return a;
  } };
}
const At = (e, t) => e > t ? e : t;
function Ye(e) {
  return `<div class="avail">${rn.map((t, n) => {
    const s = !(e[n] > 0);
    return `<div class="dayslot${s ? " is-off" : ""}"><label>${t}<input type="number" name="a${n}" min="0" max="480" step="15" value="${s ? 0 : e[n]}"${s ? " disabled" : ""} data-prev="${s ? 60 : e[n]}" aria-label="${t} minutes"></label>
      <label class="off" title="Rest day: no rides or lifting"><input type="checkbox" data-a="dayoff" data-day="${n}"${s ? " checked" : ""} aria-label="${t} is a rest day"> Off</label></div>`;
  }).join("")}</div><p class="note rest-rule">Tick Off for your rest days (at least one a week). Coach never schedules rides or lifting on them.</p>`;
}
const Ve = (e) => [0, 1, 2, 3, 4, 5, 6].map((t) => Math.max(0, Math.min(480, Number(e.get(`a${t}`)) || 0)));
function je(e) {
  return e.some((t) => t < 30) ? e.filter((t) => t >= 30).length < 2 ? "Coach needs at least two days with 30 minutes or more." : "" : "Pick at least one rest day. No one should train seven days a week.";
}
function ka(e, t) {
  return t.zone !== e.zone ? t.zone === "recovery" ? "Recovery spin" : `${oe[t.zone]} instead` : t.minutes < e.minutes ? `${e.minutes - t.minutes} min shorter` : t.minutes > e.minutes ? `${t.minutes - e.minutes} min longer` : t.level < e.level ? "Easier" : "Harder";
}
const Dt = "https://fonts.googleapis.com/css2?family=Barlow+Semi+Condensed:wght@500;600;700&family=Barlow:wght@400;500;600&display=swap";
function Sa(e, t = {}) {
  if (!document.querySelector(`link[href="${Dt}"]`)) {
    const p = document.createElement("link");
    p.rel = "stylesheet", p.href = Dt, document.head.append(p);
  }
  const n = document.createElement("div");
  n.id = "breakawayCoachScreen", n.hidden = !0, n.setAttribute("role", "region"), n.setAttribute("aria-label", "Breakaway Coach"), document.body.append(n);
  const s = () => {
    n.hidden = !0, document.body.classList.remove("coach-planning");
  }, r = wa(n, { bridge: e, onClose: t.openOnMount ? void 0 : s, onRideStart: t.openOnMount ? void 0 : s }), a = () => {
    n.hidden = !1, document.body.classList.add("coach-planning"), r.refresh();
  };
  document.addEventListener("click", (p) => {
    p.target instanceof Element && p.target.closest("#openBreakawayCoach") && a();
  }), document.addEventListener("keydown", (p) => {
    p.key === "Escape" && !n.hidden && !n.querySelector("dialog[open]") && !t.openOnMount && s();
  }), t.openOnMount && a();
  const i = new URLSearchParams(location.search), l = i.get("strava");
  l && (i.delete("strava"), history.replaceState(history.state, "", location.pathname + (i.toString() ? `?${i}` : "") + location.hash), t.openOnMount || a(), r.stravaReturn(l));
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
  Sa as mountCoach
};
