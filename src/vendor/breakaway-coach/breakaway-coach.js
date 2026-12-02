const Mt = (e) => String(e).padStart(2, "0"), Re = (e) => `${e.getFullYear()}-${Mt(e.getMonth() + 1)}-${Mt(e.getDate())}`, $e = (e) => {
  const [t, a, s] = e.split("-").map(Number);
  return new Date(t, a - 1, s, 12);
}, W = (e, t) => {
  const a = $e(e);
  return a.setDate(a.getDate() + t), Re(a);
}, pe = (e) => ($e(e).getDay() + 6) % 7, z = (e) => W(e, -pe(e)), U = (e, t) => Math.round(($e(t).getTime() - $e(e).getTime()) / 864e5), En = () => Re(/* @__PURE__ */ new Date()), dt = (e) => typeof e == "string" && /^\d{4}-\d{2}-\d{2}$/.test(e), Cn = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], Jt = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], _ = (e) => {
  const t = $e(e);
  return `${Cn[t.getMonth()]} ${t.getDate()}`;
}, ue = (e) => Jt[pe(e)], An = Jt, Ln = {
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
}, Pn = ["sweetspot", "threshold", "vo2", "anaerobic"], ge = (e) => Pn.includes(e), Qe = (e, t, a) => Math.max(t, Math.min(a, e)), He = (e, t = 2) => Math.round(e * 10 ** t) / 10 ** t;
function ut(e) {
  let t = 0, a = 0;
  for (const r of e) {
    const n = r.start, c = r.end ?? r.start, l = r.end === void 0 ? 1 : 8;
    let p = 0;
    for (let u = 0; u < l; u++) {
      const f = n + (c - n) * ((u + 0.5) / l);
      p += f ** 4;
    }
    a += p / l * r.sec, t += r.sec;
  }
  const s = t ? (a / t) ** 0.25 : 0;
  return { seconds: t, if: He(s), tss: Math.round(t / 3600 * s * s * 100) };
}
function Rn(e, t, a) {
  const s = Qe(t, 1, 10);
  switch (e) {
    case "tempo":
      return { work: 10 + 2 * s, rest: 4, on: 0.8 + s * 5e-3, off: 0.6, maxWork: 100, label: "tempo" };
    case "sweetspot":
      return a === "climb" ? { work: 12 + 2 * s, rest: 6, on: 0.88 + s * 4e-3, off: 0.55, maxWork: 90, label: "sweet spot climbs at 70–75 rpm" } : { work: 8 + 2 * s, rest: 5, on: 0.88 + s * 4e-3, off: 0.55, maxWork: 90, label: "sweet spot" };
    case "threshold":
      return a === "overunder" ? { work: 3 * Math.max(2, Math.round((6 + s) / 3)), rest: 5, on: 0.95, off: 0.55, maxWork: 60, label: "over-unders (2 min 95% / 1 min 105%)" } : { work: 6 + s, rest: 5, on: 0.95 + s * 5e-3, off: 0.55, maxWork: 60, label: "threshold" };
    case "vo2":
      return { work: 2 + s * 0.2, rest: 2 + s * 0.2, on: 1.1 + s * 0.01, off: 0.5, maxWork: 24, label: "VO2 max" };
    case "anaerobic":
      return { work: 0.5 + s * 0.05, rest: 3, on: 1.35 + s * 0.015, off: 0.5, maxWork: 10, label: "anaerobic" };
    default:
      return { work: 0, rest: 0, on: 0, off: 0, maxWork: 0, label: e };
  }
}
function In(e, t, a, s = 0) {
  const r = Ln[e];
  return r[(Math.round(t / 15) + a + s) % r.length];
}
function j(e, t, a, s = {}) {
  t = Qe(Math.round(t / 5) * 5, 20, 360), a = He(Qe(a, 1, 10), 1);
  const r = s.variant ?? "standard", n = [], c = t >= 45 ? 10 : 5, l = t >= 45 ? 5 : 3;
  let p = t - c - l;
  n.push({ sec: c * 60, start: 0.45, end: 0.7 });
  let u = "";
  if (s.opener) {
    const d = p - 9;
    n.push({ sec: Math.max(0, d) * 60, start: 0.65 });
    for (let S = 0; S < 3; S++)
      n.push({ sec: 60, start: 1.15 }), n.push({ sec: 120, start: 0.55 });
    u = "Easy spin with 3 × 1 min openers to wake the legs up before race day.";
  } else if (e === "recovery")
    n.push({ sec: p * 60, start: 0.5 }), u = "Very easy spinning to help you absorb recent training. Keep it conversational.";
  else if (e === "endurance") {
    const d = 0.63 + a * 7e-3;
    if (a >= 4 && p >= 60) {
      const S = Math.floor(p / 30);
      for (let A = 0; A < S; A++)
        n.push({ sec: 1560, start: d }), n.push({ sec: 240, start: 0.82 });
      const w = p - S * 30;
      w > 0 && n.push({ sec: w * 60, start: d }), u = `Steady aerobic riding at ${Math.round(d * 100)}% with short tempo surges every 30 minutes to build durability.`;
    } else
      n.push({ sec: p * 60, start: d }), u = `Steady aerobic riding at ${Math.round(d * 100)}% FTP. Smooth pedaling, fuel early.`;
  } else {
    const d = Rn(e, a, r);
    d.work = e === "vo2" ? Math.round(d.work * 2) / 2 : e === "anaerobic" ? Math.round(d.work * 4) / 4 : Math.round(d.work), d.rest = e === "vo2" ? d.work : d.rest, d.work > p && (d.work = Math.floor(p));
    const S = d.work + d.rest;
    let w = Math.max(1, Math.floor((p + d.rest) / S));
    w = Math.max(1, Math.min(w, Math.floor(d.maxWork / d.work)));
    for (let F = 0; F < w; F++) {
      if (r === "overunder" && e === "threshold") {
        const L = Math.max(1, Math.round(d.work / 3));
        for (let N = 0; N < L; N++)
          n.push({ sec: 120, start: 0.95 }), n.push({ sec: 60, start: 1.05 });
      } else
        n.push({ sec: Math.round(d.work * 60), start: He(d.on) });
      F < w - 1 && n.push({ sec: Math.round(d.rest * 60), start: d.off });
    }
    const A = n.slice(1).reduce((F, L) => F + L.sec, 0) / 60, M = p - A;
    M >= 1 && n.push({ sec: Math.round(M * 60), start: 0.65 });
    const P = d.work < 1 ? `${Math.round(d.work * 60)} sec` : `${He(d.work, 1)} min`;
    u = `${w} × ${P} ${d.label} at ${Math.round(d.on * 100)}% FTP` + (M >= 5 ? `, finishing with ${Math.round(M)} min endurance.` : ".");
  }
  n.push({ sec: l * 60, start: 0.65, end: 0.45 }), p = 0;
  const f = ut(n), m = s.opener ? "Starting Line" : In(e, t, Math.floor(a), r === "standard" ? 0 : 3);
  return {
    id: `${e}-${t}-${a}-${r}${s.opener ? "-op" : ""}`,
    name: m,
    zone: e,
    level: a,
    minutes: Math.round(f.seconds / 60),
    steps: n,
    if: f.if,
    tss: f.tss,
    summary: u
  };
}
function Dn(e, t) {
  const a = [], s = (r) => {
    !a.some((n) => n.id === r.id) && r.id !== e.id && a.push(r);
  };
  return s(j(e.zone, e.minutes, e.level - 1)), s(j(e.zone, e.minutes, e.level + 1)), e.minutes > 45 && s(j(e.zone, e.minutes - 30, e.level)), e.minutes + 30 <= Math.max(t, e.minutes) && s(j(e.zone, e.minutes + 30, e.level)), ge(e.zone) && s(j("endurance", e.minutes, 3)), s(j("recovery", Math.min(60, e.minutes), 1)), a;
}
const Fn = (e, t, a) => {
  let s = 0;
  for (const r of e.steps) {
    if (a < s + r.sec) {
      const n = r.end === void 0 ? r.start : r.start + (r.end - r.start) * ((a - s) / r.sec);
      return Math.round(n * t);
    }
    s += r.sec;
  }
  return 0;
}, Bn = {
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
}, Wn = {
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
}, Nn = {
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
}, Hn = {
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
function zn(e, t, a) {
  return e === "event" || e === "taper" || a <= 2 ? 0 : t ? e === "base" ? 1 : 0 : e === "base" ? 2 : 1;
}
function Tt(e, t) {
  return e === "base" ? t % 2 === 0 ? Bn : Wn : e === "build" ? Nn : Hn;
}
function et(e, t) {
  const s = (e.movingSeconds && e.movingSeconds > 0 ? e.movingSeconds : e.duration) / 3600, r = e.source && e.source !== "CSV", n = e.weightedPower ?? (r && e.avgPower ? e.avgPower * 1.05 : null);
  if (n && n > 30) {
    const c = Math.min(1.2, n / t);
    return { tss: Math.round(s * c * c * 100), estimated: !1 };
  }
  return { tss: Math.round(s * 50), estimated: !0 };
}
function qn(e, t) {
  const a = /* @__PURE__ */ new Map();
  for (const s of e) {
    const r = Re(new Date(s.start));
    a.set(r, (a.get(r) ?? 0) + et(s, t).tss);
  }
  return a;
}
function On(e, t, a = 365) {
  let s = 0, r = 0;
  const n = 1 - Math.exp(-1 / 42), c = 1 - Math.exp(-1 / 7);
  for (let l = a; l >= 0; l--) {
    const p = e.get(W(t, -l)) ?? 0;
    s += (p - s) * n, r += (p - r) * c;
  }
  return { ctl: Math.round(s), atl: Math.round(r) };
}
function Ue(e, t, a) {
  const s = (/* @__PURE__ */ new Date(W(a, 1) + "T00:00:00")).getTime(), r = e.filter((M) => M.start < s);
  if (!r.length) return null;
  const n = qn(r, t), { ctl: c, atl: l } = On(n, a), p = (M) => s - M * 864e5, u = r.filter((M) => M.start >= p(56)), f = r.filter((M) => M.start >= p(42)), m = Math.round(f.reduce((M, P) => M + P.duration, 0) / 3600 / 6 * 10) / 10, d = Math.round(f.reduce((M, P) => M + et(P, t).tss, 0) / 6), S = Math.round(Math.max(0, ...u.map((M) => (M.movingSeconds ?? M.duration) / 60))), w = Math.max(0, ...r.filter((M) => M.start >= p(120)).map((M) => M.best20minWatts ?? 0)), A = u.filter((M) => !et(M, t).estimated).length;
  return {
    asOf: a,
    rides: r.length,
    recentRides: u.length,
    weeklyHours: m,
    weeklyTss: d,
    ctl: c,
    atl: l,
    longestMin: S,
    ftpEstimate: w > 100 ? Math.round(w * 0.95) : null,
    powerShare: u.length ? Math.round(A / u.length * 100) / 100 : 0
  };
}
const _n = (e) => e ? Math.max(-1.5, Math.min(2, (e.ctl - 45) / 15)) : 0;
function Yn(e, t) {
  if (!e || t > 5) return null;
  const a = Math.max(e.weeklyTss, e.ctl * 7, 150);
  return Math.round(a * 1.08 ** (t + 1));
}
function jn(e, t) {
  return !e || t > 5 ? null : Math.round(Math.max(90, e.longestMin) * 1.12 ** (t + 1) / 5) * 5;
}
function fe(e) {
  var a;
  return ((a = e.events) != null && a.length ? e.events : e.event ? [e.event] : []).map((s, r) => ({ ...s, id: s.id || `ev-${r + 1}-${s.start}`, priority: s.priority ?? "A", end: s.end && s.end >= s.start ? s.end : s.start })).sort((s, r) => s.start.localeCompare(r.start));
}
const Vn = (e) => fe(e).filter((t) => t.priority === "A");
function tt(e, t) {
  const a = Vn(e);
  return a.find((s) => s.end >= t) ?? a.at(-1) ?? fe(e)[0];
}
const Un = (e, t) => fe(e).find((a) => a.end >= t);
function Gn(e, t = !1) {
  const a = e >= 1 ? 1 : 0;
  let s = e - a;
  if (t) {
    const c = Math.min(5, Math.ceil(s * 0.4));
    let l = s - c, p = 0;
    return l > 8 && (p = l - 8, l = 8), [["base", p], ["build", l], ["specialty", c], ["taper", a]];
  }
  const r = Math.min(5, Math.max(0, Math.ceil(s * 0.25)));
  s -= r;
  const n = Math.min(8, Math.max(0, Math.ceil(s * 0.45)));
  return s -= n, [["base", s], ["build", n], ["specialty", r], ["taper", a]];
}
function Xn(e, t) {
  const a = [];
  let s = z(e);
  const r = t.filter((n) => n.priority === "A" && n.end >= e);
  return r.forEach((n, c) => {
    const l = z(n.start), p = Math.max(0, Math.round(U(s, l) / 7));
    for (const [f, m] of Gn(p, c > 0))
      for (let d = 1; d <= m; d++) {
        const S = f !== "taper" && d % 4 === 0 && !(f === "specialty" && d === m);
        a.push({ start: s, phase: f, phaseWeek: d, phaseWeeks: m, recovery: S, label: Kn(f, d, m, S), eventId: n.id }), s = W(s, 7);
      }
    for (let f = l; f <= z(n.end); f = W(f, 7))
      a.some((m) => m.start === f) || a.push({ start: f, phase: "event", phaseWeek: 1, phaseWeeks: 1, recovery: !1, label: `${n.name} week`, eventId: n.id });
    s = W(z(n.end), 7);
    const u = r[c + 1];
    u && U(s, z(u.start)) >= 14 && (a.push({ start: s, phase: "base", phaseWeek: 1, phaseWeeks: 1, recovery: !0, label: `Recovery after ${n.name}`, eventId: u.id }), s = W(s, 7));
  }), a;
}
const Qt = { base: "Base", build: "Build", specialty: "Specialty", taper: "Taper", event: "Race" }, Zn = (e) => Qt[e];
function Kn(e, t, a, s) {
  return e === "taper" ? "Taper week" : `${Qt[e]} ${t} of ${a}${s ? ", recovery" : ""}`;
}
const ce = (e, t) => e.weekOverrides[t] ?? e.availability;
function Jn(e) {
  if (e.phase === "taper" || e.phase === "event") return 3;
  const t = e.phaseWeek - 1 - Math.floor((e.phaseWeek - 1) / 4), s = (e.phase === "base" ? 1.5 : e.phase === "build" ? 3 : 4.5) + t * (e.phase === "base" ? 0.6 : 0.8);
  return Math.min(9.5, e.recovery ? s - 1.5 : s);
}
function Qn(e) {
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
let es = 0;
const pt = (e, t) => `${t}-${e}-${(++es).toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
function we(e, t, a, s, r, n) {
  return { id: pt(e, "ride"), date: e, plannedDate: e, kind: "ride", role: t, plannedRole: t, workout: j(a, s, r, n), status: "planned", locked: !1 };
}
function ts(e, t, a) {
  var Q;
  const s = ce(t, e.start), r = [0, 1, 2, 3, 4, 5, 6].map((x) => W(e.start, x));
  if (e.phase === "event") return ns(e, t, r, s, fe(t).find((x) => x.id === e.eventId) ?? tt(t, e.start));
  let n = [0, 1, 2, 3, 4, 5, 6].filter((x) => s[x] >= 30);
  if (n.length === 7) {
    const x = n.reduce((I, O) => s[O] < s[I] ? O : I, 0);
    n = n.filter((I) => I !== x);
  }
  if (!n.length) return [];
  const c = e.recovery ? 0.65 : e.phase === "taper" ? 0.6 : 1, l = Math.max(1, Math.min(9.5, Jn(e) + (e.phase === "taper" ? 0 : _n(t.baseline)))), p = n.reduce((x, I) => x + s[I], 0), u = n.filter((x) => x >= 5), f = u.length ? u : n, m = n.length >= 3 && Math.max(...f.map((x) => s[x])) >= 90 ? f.reduce((x, I) => s[I] > s[x] ? I : x) : -1;
  let d = e.recovery ? 0 : e.phase === "taper" ? 1 : 2;
  !e.recovery && (e.phase === "build" || e.phase === "specialty") && n.length >= 5 && p >= 420 && (d = 3), d = Math.min(d, n.filter((x) => x !== m).length);
  const S = [], w = n.filter((x) => x !== m && s[x] >= 45).sort((x, I) => A(I) - A(x));
  function A(x) {
    return s[x] - (m >= 0 && x === m + 1 ? 60 : 0) - (x === 0 ? 10 : 0);
  }
  for (const x of w) {
    if (S.length >= d) break;
    S.some((I) => Math.abs(I - x) === 1) || S.push(x);
  }
  S.sort((x, I) => x - I);
  const M = Qn(e), P = [], F = /* @__PURE__ */ new Map();
  if (S.forEach((x, I) => {
    var De;
    const O = M[I % M.length], Z = e.phase === "taper" ? 0 : ((De = t.progress) == null ? void 0 : De[O.zone]) ?? 0, ee = we(r[x], "key", O.zone, Math.min(s[x], O.cap) * c, Math.max(1, Math.min(10, l + Z)), O.opts);
    F.set(x, ee);
  }), m >= 0) {
    const x = "endurance", I = e.phase === "base" ? 3 : e.phase === "build" ? 5 : 6;
    F.set(m, we(r[m], "long", x, Math.min(s[m], 300) * c, e.recovery ? 2 : Math.max(1, Math.min(10, I + (((Q = t.progress) == null ? void 0 : Q.endurance) ?? 0)))));
  }
  for (const x of n) {
    if (F.has(x)) continue;
    const I = S.includes(x - 1), O = (e.recovery || I) && I ? "recovery" : "endurance";
    F.set(x, we(r[x], O === "recovery" ? "recovery" : "easy", O, Math.min(s[x], 75) * c, 2));
  }
  const L = zn(e.phase, e.recovery, a), N = [], H = Tt(e.phase, e.phaseWeek % 2), q = (x) => {
    const I = F.get(x), O = s[x] - H.minutes;
    return S.includes(x) || x === m ? O >= 60 : O >= 0 || I !== void 0 && O >= -15;
  }, de = [...S, ...n.filter((x) => !S.includes(x) && x !== m), m];
  for (const x of de) {
    if (N.length >= L) break;
    x < 0 || !q(x) || S.includes(x + 1) || N.some((I) => Math.abs(I - x) <= 1) || N.push(x);
  }
  return N.forEach((x, I) => {
    const O = Tt(e.phase, I + e.phaseWeek % 2);
    P.push({ id: pt(r[x], "str"), date: r[x], plannedDate: r[x], kind: "strength", role: "easy", strength: O, status: "planned", locked: !1 });
    const Z = F.get(x);
    if (Z != null && Z.workout) {
      const ee = s[x] - O.minutes;
      ee < 30 ? F.delete(x) : ee < Z.workout.minutes && (Z.workout = j(Z.workout.zone, ee, Z.workout.level, en(Z.workout.id)));
    }
  }), [...F.values(), ...P].sort((x, I) => x.date.localeCompare(I.date));
}
function ns(e, t, a, s, r) {
  const n = [], { start: c, end: l } = r, p = (m) => s[m] >= 30, u = (m) => U(m, c), f = [1, 2].map((m) => a.findIndex((d) => u(d) === m)).find((m) => m >= 0 && p(m)) ?? -1;
  return a.forEach((m, d) => {
    if (m >= c && m <= l) {
      n.push(tn(r, m));
      return;
    }
    if (m > l || !p(d)) return;
    const S = Math.min(s[d], 60);
    d === f ? n.push(we(m, "opener", "endurance", 40, 2, { opener: !0 })) : u(m) === 3 && f !== d + 1 ? n.push(we(m, "key", "vo2", Math.min(S, 50), 2)) : u(m) >= 4 && n.push(we(m, "easy", "endurance", Math.min(S, 45), 2));
  }), n;
}
function tn(e, t) {
  const s = U(e.start, e.end) + 1 > 1 ? `${e.name}, day ${U(e.start, t) + 1}` : e.name;
  return { id: pt(t, "evt"), date: t, plannedDate: t, kind: "event", role: "key", eventLabel: s, eventId: e.id, priority: e.priority, status: "planned", locked: !0 };
}
function ss(e, t, a) {
  let s = e;
  const r = (p) => p.kind === "ride" && !!p.workout && ["sweetspot", "threshold", "vo2", "anaerobic"].includes(p.workout.zone), n = (p) => s.filter((u) => u.date === p && u.kind === "ride"), c = (p, u, f, m) => {
    for (const d of n(p))
      m && !r(d) || (d.workout = j(u, Math.min(f, d.workout.minutes), u === "recovery" ? 1 : 2), d.role = u === "recovery" ? "recovery" : "easy");
  }, l = (p) => {
    s = s.filter((u) => !(u.date === p && u.kind === "strength"));
  };
  for (const p of fe(t).filter((u) => u.priority !== "A" && u.end >= a)) {
    for (let m = p.start; m <= p.end; m = W(m, 1))
      m < a || s.some((d) => d.date === m && d.kind === "event") || (s = s.filter((d) => !(d.date === m && (d.kind === "ride" || d.kind === "strength"))), s.push(tn(p, m)));
    const u = W(p.start, -1), f = W(p.end, 1);
    if (l(u), l(f), p.priority === "B") {
      for (const m of n(u))
        m.workout = j("endurance", 40, 2, { opener: !0 }), m.role = "opener";
      c(W(p.start, -2), "endurance", 60, !0);
    } else
      c(u, "endurance", 60, !0);
    c(f, "recovery", 45, !1);
  }
  return s.sort((p, u) => p.date.localeCompare(u.date));
}
function as(e, t, a) {
  if (a < 0) return;
  const s = e.filter((p) => p.kind === "ride" && p.workout && p.role !== "opener"), r = jn(t.baseline, a), n = (p, u) => {
    const f = p.workout;
    u < f.minutes && (p.workout = j(f.zone, u, f.level, en(f.id)));
  };
  if (r)
    for (const p of s) p.role === "long" && n(p, r);
  const c = Yn(t.baseline, a);
  if (!c) return;
  const l = () => s.reduce((p, u) => p + u.workout.tss, 0);
  for (const p of [["easy", "recovery", "long"], ["key"]]) {
    const u = l() - c;
    if (u <= 0) return;
    const f = s.filter((S) => p.includes(S.role)), m = f.reduce((S, w) => S + w.workout.tss, 0);
    if (!m) continue;
    const d = Math.max(0.45, 1 - u / m);
    for (const S of f) n(S, Math.max(S.role === "key" ? 45 : 30, Math.round(S.workout.minutes * d / 5) * 5));
  }
}
function nn(e, t) {
  const a = fe(e), s = Xn(e.planStart, a), r = z(t);
  let n = [];
  for (const c of s) {
    if (c.start < r) continue;
    const l = a.find((f) => f.id === c.eventId), p = l ? Math.round(U(c.start, z(l.start)) / 7) : 99, u = ts(c, e, p).filter((f) => f.date >= t || f.kind === "event");
    e.baseline && c.phase !== "event" && as(u, e, Math.round(U(z(e.baseline.asOf), c.start) / 7)), n.push(...u);
  }
  return n = ss(n, e, t), { weeks: s, items: n };
}
function rs(e, t) {
  const { weeks: a, items: s } = nn(e, e.planStart > t ? e.planStart : t);
  return { version: 5, settings: e, weeks: a, items: s, checkIns: [], changes: [] };
}
function Le(e, t) {
  const a = e.items.filter((c) => c.date < t || c.kind !== "event" && (c.locked || c.status === "done" || c.kind === "outside")), { weeks: s, items: r } = nn(e.settings, t), n = r.filter((c) => c.kind === "event" ? !a.some((l) => l.kind === "event" && l.date === c.date) : !a.some((l) => l.date === c.date && l.locked && (l.kind === c.kind || l.kind === "outside" && c.kind === "ride")));
  return { ...e, weeks: s, items: [...a, ...n].sort((c, l) => c.date.localeCompare(l.date)) };
}
const os = { id: "ev-otgg-2027", name: "Oregon Trail Gravel Grinder", start: "2027-07-07", end: "2027-07-11", miles: 300, climbPerDayFt: 4e3, priority: "A" }, xt = { name: "Stage race", start: "2027-06-11" }, Et = (e) => ({
  ftp: 280,
  // Mon off, Tue 75, Wed 60, Thu 75, Fri off, Sat 150, Sun 120 → 8 h max
  availability: [0, 75, 60, 75, 0, 150, 120],
  weekOverrides: {},
  // A neutral starting goal; first-time setup asks for the real one.
  events: [{ id: "ev-goal", name: "My goal event", start: W(e, 112), end: W(e, 112), miles: 0, climbPerDayFt: 0, priority: "A" }],
  planStart: e
}), se = { classic: "Classic", cyclequest: "Cycle Quest", pedalkin: "Spindlkin" };
function nt(e) {
  const t = e.workout;
  if (!t) return { mode: "classic", why: "Structured ride." };
  const a = t.summary.replace(/\.$/, "").replace(/, finishing with .*$/, "");
  if (t.id.startsWith("ramp")) return { mode: "classic", why: "The ramp test needs exact watts. Ride it in Classic so ERG sets each step." };
  if (e.role === "opener") return { mode: "cyclequest", why: "Race-week openers: an easy spin with three 1-minute efforts to wake up your legs." };
  switch (t.zone) {
    case "vo2":
      return { mode: "cyclequest", why: `VO2 intervals suit Cycle Quest’s battles. Aim for ${a}.` };
    case "anaerobic":
      return { mode: "cyclequest", why: `Short, very hard efforts suit Cycle Quest’s battles. Aim for ${a}.` };
    case "threshold":
      return { mode: "cyclequest", why: `Threshold intervals in Cycle Quest. Aim for ${a}.` };
    case "sweetspot":
    case "tempo":
      return { mode: "cyclequest", why: `Interval day in Cycle Quest. Aim for ${a}.` };
    case "recovery":
      return { mode: "pedalkin", why: "Easy spin. Keep it light and let Spindlkin keep you company." };
  }
  return t.minutes >= 90 ? { mode: "pedalkin", why: `${Math.floor(t.minutes / 60)}h${t.minutes % 60 ? ` ${t.minutes % 60}m` : ""} of steady endurance. Spindlkin keeps you company for the long ones.` } : { mode: "pedalkin", why: "Steady endurance riding. A relaxed Spindlkin session." };
}
const We = (e, t) => e.mode ?? nt(e).mode, G = (e) => {
  if (e.kind === "strength") return e.strength.name;
  if (e.kind === "event") return e.eventLabel ?? "Event";
  if (e.kind === "outside") return `${e.actual.name} (${e.actual.minutes} min)`;
  const t = e.workout;
  return `${t.name} (${re[t.zone]}, ${t.minutes} min)`;
};
function Se(e) {
  if (e.status === "skipped" || e.status === "missed") return !1;
  if (e.kind === "event") return !0;
  if (e.kind === "outside") {
    const t = e.actual;
    return Math.sqrt(t.tss / (t.minutes / 60) / 100) >= 0.85 || t.tss >= 150;
  }
  return e.kind === "ride" && !!e.workout && ge(e.workout.zone);
}
const Me = (e, t) => e.items.filter((a) => a.date === t && (a.kind === "ride" || a.kind === "outside" || a.kind === "event") && a.status !== "skipped"), ie = (e, t) => Me(e, t).some(Se), Ct = (e, t) => !e.locked && e.status === "planned" && e.date >= t && e.kind === "ride";
function le(e, t, a, s) {
  const r = { itemId: t.id, date: t.date, before: a, after: G(t), reason: s, at: Date.now() };
  return e.changes.unshift(r), e.changes.splice(60), r;
}
function At(e, t, a) {
  const s = G(t);
  return t.workout = j("endurance", t.workout.minutes, 3), t.role = "easy", le(e, t, s, a);
}
function Lt(e, t, a, s) {
  const r = e.items.find((f) => f.id === t);
  if (!r || r.date === a || r.status !== "planned" || r.kind === "event" || r.kind === "outside") return [];
  if (a < s) return [];
  const n = r.date, c = [], l = `${G(r)} on ${_(n)}`, p = e.items.find((f) => f.date === a && f.kind === r.kind && f.status === "planned" && f.id !== t);
  if (p) {
    const f = `${G(p)} on ${_(a)}`;
    p.date = n, c.push(le(e, p, f, `Swapped to ${_(n)} to make room for your move.`));
  }
  r.date = a, r.locked = !0, c.push(le(e, r, l, `You moved this to ${_(a)}.`)), ce(e.settings, z(a))[pe(a)] === 0 && c.push(le(e, r, G(r), `Heads-up: ${_(a)} is one of your rest days. Coach kept it there because you chose it.`));
  const u = /* @__PURE__ */ new Set([z(n), z(a)]);
  return c.push(...Ee(e, [...u], s)), c;
}
function Pt(e, t, a, s, r = "You swapped this workout.") {
  const n = e.items.find((l) => l.id === t);
  if (!n || n.kind !== "ride" || n.status !== "planned") return [];
  const c = G(n);
  return n.workout = a, n.role = ge(a.zone) ? "key" : "easy", n.locked = !0, [le(e, n, c, r), ...Ee(e, [z(n.date)], s)];
}
function is(e, t, a, s) {
  const r = e.items.find((n) => n.id === t);
  return r ? (r.status = a, a === "skipped" ? Ee(e, [z(r.date)], s) : []) : [];
}
function Ee(e, t, a) {
  const s = [];
  for (const r of t.sort()) {
    const n = [0, 1, 2, 3, 4, 5, 6].map((f) => W(r, f)), c = e.items.filter((f) => f.date >= r && f.date <= n[6]), l = e.items.filter((f) => f.plannedDate >= r && f.plannedDate <= n[6] && f.kind === "ride" && f.plannedRole === "key").length, p = c.filter((f) => f.kind !== "strength" && Se(f)), u = Math.max(l, p.filter((f) => f.locked || f.kind === "event" || f.kind === "outside" || f.status === "done").length);
    if (p.length > u) {
      const f = p.filter((m) => Ct(m, a)).sort((m, d) => d.date.localeCompare(m.date)).slice(0, p.length - u);
      for (const m of f) s.push(At(e, m, `This week already had ${u} hard session${u === 1 ? "" : "s"}, so this one became endurance.`));
    }
    for (let f = -1; f < 7; f++) {
      const m = W(r, f), d = W(m, 1);
      if (d < a || !ie(e, m) || !ie(e, d)) continue;
      const S = [...Me(e, d), ...Me(e, m)].find((A) => Se(A) && Ct(A, a));
      if (!S) continue;
      const w = cs(e, S, n, a);
      s.push(w ?? At(e, S, "Changed to endurance so you don’t have two hard days in a row."));
    }
    for (const f of c.filter((m) => m.kind === "strength" && m.status === "planned" && m.date >= a))
      if (ie(e, W(f.date, 1))) {
        const m = "Heads-up: lifting the day before a hard ride can blunt it. Consider moving one of them.";
        e.changes.some((d) => d.itemId === f.id && d.reason === m && d.date === f.date) || s.push(le(e, f, G(f), m));
      }
  }
  return s;
}
function cs(e, t, a, s) {
  const r = ce(e.settings, a[0]), n = t.workout.minutes, c = t.date;
  for (const l of a) {
    if (l < s || l === c || r[pe(l)] < Math.min(n, 60)) continue;
    const p = Me(e, l);
    if (p.some((d) => Se(d) || d.locked || d.status !== "planned" || d.kind !== "ride" || d.role === "long")) continue;
    const u = ce(e.settings, z(c))[pe(c)];
    if (p.some((d) => {
      var S;
      return (((S = d.workout) == null ? void 0 : S.minutes) ?? 0) > u + 5;
    })) continue;
    t.date = l;
    const f = !ie(e, W(l, -1)) && !ie(e, W(l, 1));
    if (t.date = c, !f) continue;
    const m = `${G(t)} on ${_(c)}`;
    for (const d of p)
      d.date = c;
    return t.date = l, le(e, t, m, `Moved to ${_(l)} so there’s an easy day between hard sessions${p.length ? " (swapped with the easy ride)" : ""}.`);
  }
  return null;
}
function ls(e, t, a) {
  var c, l;
  const s = e.items.find((p) => p.id === t);
  if (!s || s.status !== "missed" || s.kind === "event" || s.kind === "outside") return [];
  const r = s.kind === "ride" && Se({ ...s, status: "planned" }), n = ((c = s.workout) == null ? void 0 : c.minutes) ?? ((l = s.strength) == null ? void 0 : l.minutes) ?? 45;
  for (let p = 0; p < 7; p++) {
    const u = W(a, p);
    if (ce(e.settings, z(u))[pe(u)] < Math.min(n, 45)) continue;
    if (s.kind === "strength") {
      if (e.items.some((d) => d.date === u && d.kind === "strength" && d.status === "planned") || ie(e, W(u, 1))) continue;
    } else if (ie(e, u) || Me(e, u).some((d) => d.locked || d.status !== "planned") || r && (ie(e, W(u, -1)) || ie(e, W(u, 1)))) continue;
    const f = `${G(s)} on ${_(s.date)} (missed)`, m = [];
    if (s.kind === "ride") for (const d of Me(e, u)) {
      const S = G(d);
      d.status = "skipped", m.push(le(e, d, S, `Replaced by your rescheduled ${s.workout.name}.`));
    }
    return s.date = u, s.status = "planned", s.locked = !0, m.push(le(e, s, f, `Rescheduled to ${_(u)}.`)), [...m, ...Ee(e, [z(u)], a)];
  }
  return [];
}
function ds(e, t) {
  const a = e.filter((s) => s.date < t && s.restingHr).slice(-14).map((s) => s.restingHr);
  return a.length >= 3 ? a.reduce((s, r) => s + r, 0) / a.length : void 0;
}
function Rt(e, t = []) {
  let a = 0;
  const s = [], r = (l, p) => {
    a += l, s.push(p);
  };
  e.bodyBattery < 25 ? r(3, `Body Battery is very low (${e.bodyBattery})`) : e.bodyBattery < 45 && r(1, `Body Battery is low (${e.bodyBattery})`), e.sleepScore < 50 ? r(2, `Sleep score is poor (${e.sleepScore})`) : e.sleepScore < 65 && r(1, `Sleep score is fair (${e.sleepScore})`), e.hrvStatus === "poor" ? r(3, "HRV status is Poor") : e.hrvStatus === "low" ? r(2, "HRV status is Low") : e.hrvStatus === "unbalanced" && r(1, "HRV status is Unbalanced");
  const n = ds(t, e.date);
  n && e.restingHr && e.restingHr - n >= 7 ? r(2, `Resting HR is ${Math.round(e.restingHr - n)} bpm above your usual`) : n && e.restingHr && e.restingHr - n >= 4 && r(1, `Resting HR is a little high (+${Math.round(e.restingHr - n)})`), e.feel <= 1 ? r(3, "You feel awful") : e.feel === 2 && r(1, "You feel below par");
  const c = a >= 4 ? "red" : a >= 2 ? "yellow" : "green";
  return s.length || s.push("Everything looks normal"), { level: c, reasons: s, score: a };
}
function It(e, t) {
  if (!(e != null && e.workout) || e.status !== "planned" || t.level === "green" || e.locked) return null;
  const a = e.workout;
  return t.level === "red" ? a.zone === "recovery" ? null : { workout: j("recovery", Math.min(45, a.minutes), 1), why: "Several recovery signals are off. Swap to an easy spin today; Coach will keep the week balanced." } : ge(a.zone) ? { workout: j(a.zone, a.minutes, Math.max(1, a.level - 1.5)), why: "Some signals are a bit low. Same workout type, easier version." } : a.minutes > 60 ? { workout: j(a.zone, Math.max(45, a.minutes - 30), a.level), why: "Some signals are a bit low. Shorter ride today." } : null;
}
const us = { 1: 0.5, 2: 0.6, 3: 0.68, 4: 0.75, 5: 0.82, 6: 0.88, 7: 0.93, 8: 0.98, 9: 1.03, 10: 1.08 };
function ps(e, t, a, s, r) {
  const n = r ? Math.min(1.2, r / t) : a ? Math.min(1.2, a * 1.06 / t) : us[Math.round(s ?? 4)] ?? 0.75;
  return Math.round(e / 60 * n * n * 100);
}
function ft(e, t, a) {
  const s = ps(t.minutes, e.settings.ftp, t.avgPower, t.rpe, t.normalizedPower), r = {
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
  const n = [], c = e.items.find((u) => u.date === t.date && u.kind === "ride" && u.status === "planned");
  if (c != null && c.workout) {
    const u = G(c), f = s >= c.workout.tss * 0.7;
    c.status = f ? "done" : "skipped", n.push({
      itemId: c.id,
      date: t.date,
      before: u,
      after: f ? "Completed by your ride" : "Replaced by your ride",
      reason: f ? `Your ride (${s} TSS) covered the planned ${c.workout.tss} TSS.` : `Your ride counts instead (${s} TSS vs ${c.workout.tss} planned).`,
      at: Date.now()
    });
  }
  const l = W(t.date, 1);
  if ((Se(r) || (c != null && c.workout ? s >= c.workout.tss * 1.4 && s >= 100 : s >= 120)) && l >= a) {
    const u = e.items.find((f) => f.date === l && f.kind === "ride" && f.status === "planned" && !f.locked && f.workout && ge(f.workout.zone));
    if (u) {
      const f = G(u);
      u.workout = j("endurance", Math.min(u.workout.minutes, 75), 2), u.role = "easy", n.push({ itemId: u.id, date: l, before: f, after: G(u), reason: `Your ride on the ${t.date.slice(8)} was a big day (${s} TSS), so tomorrow is easier.`, at: Date.now() });
    }
  }
  return e.changes.unshift(...n), n.push(...Ee(e, [z(t.date), z(l)], a)), n;
}
function fs(e, t, a) {
  const s = [], r = W(a, -21);
  for (const n of t) {
    if (!n || n.elapsed < 600) continue;
    const c = Re(new Date(n.start));
    c < r || c > a || e.items.some((p) => {
      var u;
      return ((u = p.actual) == null ? void 0 : u.startedAt) && Math.abs(p.actual.startedAt - n.start) < 15 * 6e4;
    }) || s.push(...ft(e, { date: c, minutes: n.elapsed / 60, avgPower: n.avgPower ?? void 0, name: n.name || "Ride Breakaway ride", source: n.mode ?? "classic", startedAt: n.start }, a));
  }
  return s;
}
function ms(e, t, a) {
  const s = [], r = W(a, -21);
  for (const n of t) {
    if (!n || n.moving < 600 || !Number.isFinite(n.start)) continue;
    const c = Re(new Date(n.start));
    c < r || c > a || e.items.some((l) => {
      var p;
      return ((p = l.actual) == null ? void 0 : p.startedAt) && Math.abs(l.actual.startedAt - n.start) < 15 * 6e4;
    }) || s.push(...ft(e, {
      date: c,
      minutes: n.moving / 60,
      avgPower: n.avgWatts ?? void 0,
      normalizedPower: n.weightedWatts ?? void 0,
      rpe: n.avgWatts || n.weightedWatts ? void 0 : 3,
      name: n.name || "Strava ride",
      source: "strava",
      startedAt: n.start
    }, a));
  }
  return s;
}
function hs(e, t) {
  const a = [];
  for (const s of e.items)
    s.status === "planned" && s.date < t && (s.kind === "ride" || s.kind === "strength") && (s.status = "missed", a.push(s));
  return a;
}
const sn = { recovery: 1.5, endurance: 2, tempo: 2.5, sweetspot: 3, threshold: 3.5, vo2: 4, anaerobic: 4 }, gs = {
  recovery: [],
  endurance: ["tempo"],
  tempo: ["sweetspot", "endurance"],
  sweetspot: ["tempo", "threshold"],
  threshold: ["sweetspot", "vo2"],
  vo2: ["threshold", "anaerobic"],
  anaerobic: ["vo2"]
}, ze = 3, vs = 28, ys = 2, oe = (e) => {
  var t;
  return !!((t = e.workout) != null && t.id.startsWith("ramp"));
}, qe = (e, t, a) => Math.max(t, Math.min(a, e));
function st(e, t, a, s) {
  const r = { itemId: t.id, date: t.date, before: a, after: G(t), reason: s, at: Date.now() };
  return e.changes.unshift(r), e.changes.splice(60), r;
}
function Dt(e, t, a, s, r = 0.4) {
  var p;
  const n = (p = e.settings).progress ?? (p.progress = {}), c = {}, l = (u, f) => {
    const m = n[u] ?? 0, d = qe(Math.round((m + f) * 100) / 100, -ze, ze);
    d !== m && (n[u] = d, c[u] = d - m);
  };
  if (a) {
    l(t, a);
    for (const u of gs[t]) l(u, a * r);
  }
  return an(e, c, s), c;
}
function an(e, t, a) {
  for (const s of e.items) {
    if (s.kind !== "ride" || !s.workout || s.locked || s.status !== "planned" || s.date <= a || oe(s) || s.role === "opener") continue;
    const r = t[s.workout.zone];
    if (!r) continue;
    const n = s.workout, c = n.id.includes("overunder") ? "overunder" : n.id.includes("climb") ? "climb" : "standard";
    s.workout = j(n.zone, n.minutes, qe(n.level + r, 1, 10), { variant: c });
  }
}
function at(e, t, a, s, r, n = "endurance") {
  const c = [];
  for (const l of e.items) {
    if (l.kind !== "ride" || !l.workout || l.locked || l.status !== "planned" || oe(l) || l.date <= t || l.date < s || U(t, l.date) > a || !ge(l.workout.zone)) continue;
    const p = G(l);
    l.workout = j(n, Math.min(l.workout.minutes, n === "recovery" ? 45 : 60), n === "recovery" ? 1 : 2), l.role = n === "recovery" ? "recovery" : "easy", c.push(st(e, l, p, r));
  }
  return c;
}
function bs(e, t) {
  return e.items.filter((a) => {
    var s;
    return ((s = a.feedback) == null ? void 0 : s.rating) === "failed" && a.feedback.reason !== "other" && a.date <= t && U(a.date, t) < vs;
  });
}
function ws(e, t, a, s) {
  const r = e.items.find((M) => M.id === t), n = { changes: [], levels: {}, reassessed: !1, message: "" };
  if (!r || !r.workout) return n;
  r.feedback = { ...a, at: Date.now() };
  const c = r.workout.zone, l = re[c];
  if (oe(r)) return { ...n, message: "Thanks. Your ramp test is saved." };
  if (a.rating !== "failed") {
    const M = sn[c];
    if (!ge(c) && c !== "tempo" && a.rating >= 4) {
      const N = at(e, r.date, 2, s, `Your ${l.toLowerCase()} ride felt ${a.rating === 5 ? "all out" : "very hard"}, a sign of fatigue. Coach eased your next hard day.`);
      return { changes: N, levels: {}, reassessed: !1, message: N.length ? "That should have felt easy, so Coach eased your next hard day." : "Noted. If easy rides keep feeling hard, take an extra rest day." };
    }
    const P = qe((M - a.rating) * 0.35, -0.7, 0.7), F = Dt(e, c, Math.round(P * 100) / 100, s), L = P > 0.05 ? `Your ${l} workouts will get a little harder.` : P < -0.05 ? `Your ${l} workouts will ease back a little.` : `Right on target. Your ${l} workouts stay on track.`;
    return { changes: [], levels: F, reassessed: !1, message: L };
  }
  const p = a.reason ?? "too-hard", f = Dt(e, c, p === "too-hard" ? -1 : p === "other" ? 0 : -0.3, s, 0.5), m = at(e, r.date, 2, s, `After a missed ${l.toLowerCase()} workout, Coach gave you an easier day to recover.`, p === "too-hard" ? "endurance" : "recovery");
  let d = !1;
  const S = bs(e, s), w = e.settings.reassess && U(e.settings.reassess.since, s) < 14;
  S.length >= ys && !w && (m.push(...ks(e, s)), d = !0);
  const A = d ? `That's ${S.length} workouts you couldn't finish in the last four weeks, so Coach is reassessing: easier days first, lower levels, then a ramp test to check your FTP.` : p === "too-hard" ? `Coach lowered your ${l} level so the next one is achievable.` : p === "other" ? "Noted. Nothing changes for one-off problems." : "Rest up. Coach eased the next couple of days.";
  return { changes: m, levels: f, reassessed: d, message: A };
}
function ks(e, t) {
  var c, l;
  const a = at(e, W(t, -1), 3, t, "Coach is reassessing after repeated missed workouts: three easier days first.", "recovery"), s = (c = e.settings).progress ?? (c.progress = {}), r = {};
  for (const p of Object.keys(sn)) {
    const u = s[p] ?? 0;
    s[p] = qe(u - 0.7, -ze, ze), r[p] = s[p] - u;
  }
  an(e, r, t);
  const n = rn(e, W(t, 3), t, "Coach scheduled a ramp test to re-check your FTP after repeated missed workouts.");
  return e.settings.reassess = { since: t, rampId: (l = n.item) == null ? void 0 : l.id }, a.push(...n.changes), a;
}
function $s() {
  const e = [{ sec: 300, start: 0.4, end: 0.5 }];
  for (let a = 0.5; a <= 1.62; a += 0.06) e.push({ sec: 60, start: Math.round(a * 100) / 100 });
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
function rn(e, t, a, s = "You scheduled a ramp test.") {
  const r = [];
  for (let n = 0; n < 10; n++) {
    const c = W(t < a ? a : t, n);
    if (ce(e.settings, z(c))[pe(c)] < 30) continue;
    const l = e.items.filter((u) => u.date === c && u.status === "planned");
    if (l.some((u) => u.kind === "event" || u.locked) || e.items.some((u) => u.kind === "event" && Math.abs(U(u.date, c)) <= 1)) continue;
    for (const u of l.filter((f) => f.kind === "ride")) {
      const f = G(u);
      u.status = "skipped", r.push(st(e, u, f, `Replaced by a ramp test on ${_(c)}.`));
    }
    const p = {
      id: `ramp-${c}-${Math.random().toString(36).slice(2, 6)}`,
      date: c,
      plannedDate: c,
      kind: "ride",
      role: "key",
      workout: $s(),
      status: "planned",
      locked: !0
    };
    return e.items.push(p), e.items.sort((u, f) => u.date.localeCompare(f.date)), r.push(st(e, p, "Ramp test", s)), r.push(...Ee(e, [z(c)], a)), { item: p, changes: r };
  }
  return { changes: r };
}
const Ft = (e) => Math.round(e * 0.75);
function Ss(e, t) {
  return e.items.filter((a) => a.kind === "ride" && a.workout && a.status === "done" && !a.feedback && a.date <= t && U(a.date, t) <= 3);
}
const on = "breakaway.coach5.state", Ms = "breakaway.coach.profile.v1", cn = (e) => {
  try {
    return JSON.parse(localStorage.getItem(e) || "null");
  } catch {
    return null;
  }
};
function Ts(e) {
  var a;
  const t = cn(on);
  if (!(t && t.version === 5 && Array.isArray(t.items) && t.settings && dt(t.settings.planStart))) return null;
  if (t.checkIns ?? (t.checkIns = []), t.changes ?? (t.changes = []), (a = t.settings).weekOverrides ?? (a.weekOverrides = {}), !Array.isArray(t.settings.events)) {
    const s = t.settings.event, r = (s == null ? void 0 : s.name) === xt.name && s.start === xt.start;
    if (t.settings.events = s ? [r ? { ...os } : { ...s, id: s.id ?? "ev-1", priority: s.priority ?? "A" }] : [], delete t.settings.event, r) return Le(t, e);
  }
  return t;
}
function xs() {
  const e = cn(Ms);
  return e && typeof e.ftp == "number" && e.ftp >= 80 && e.ftp <= 550 ? Math.round(e.ftp) : void 0;
}
function Bt(e, t) {
  return rs({ ...e, planStart: t }, t);
}
function Es(e) {
  try {
    return localStorage.setItem(on, JSON.stringify(e)), !0;
  } catch {
    return !1;
  }
}
const Te = (e) => typeof e == "number" && Number.isFinite(e), Ie = (e) => {
  if (e == null || e === "") return null;
  const t = Number(e);
  return Te(t) ? t : null;
}, Y = (e, t = 1e8) => {
  const a = Ie(e);
  return a !== null && a >= 0 && a <= t ? a : null;
}, J = (e, t = 1e8) => {
  const a = Ie(e);
  return a !== null && a > 0 && a <= t ? a : null;
}, Oe = (e) => {
  if (e instanceof Date) return Number.isFinite(e.getTime()) ? e.getTime() : null;
  if (typeof e == "number") return Number.isFinite(e) && e > 1e11 ? e : null;
  if (typeof e != "string" || !e.trim()) return null;
  const t = Date.parse(e);
  return Number.isFinite(t) ? t : null;
};
function Wt(...e) {
  for (const t of e) {
    const a = Ie(t);
    if (a !== null) return a;
  }
  return null;
}
function mt(e) {
  const t = String(e ?? "").trim().toLowerCase().replace(/[\s_-]/g, "");
  return ["ride", "cycling", "biking", "2", "virtualride", "virtualcycling", "ebikeride", "mountainbikeride", "gravelride", "handcycle", "velomobile", "e-mountainbikeride", "emtbride"].includes(t);
}
function Cs(e) {
  return typeof e == "string" && e.trim() ? e.trim().slice(0, 120) : "Cycling activity";
}
function As(e) {
  const t = Y(e.weightedPower, 2500), a = J(e.duration, 7 * 86400), s = Oe(e.start);
  if (s === null || s < 9466848e5 || s > Date.now() + 864e5 || a === null || a < 60) throw Error("Invalid ride date or duration.");
  if (!["FIT", "TCX", "GPX", "CSV", "API"].includes(e.source)) throw Error("Unknown recording format.");
  const r = Y(e.avgPower, 2500), n = Y(e.avgHeartRate, 240), c = Y(e.avgCadence, 250), l = Y(e.best20minWatts, 2e3), p = Y(e.distanceMeters, 1e7), u = Y(e.elevationMeters, 1e5), f = J(e.movingSeconds, 7 * 86400);
  return {
    key: e.stravaId ? "strava:" + e.stravaId : "ride:" + Math.round(s / 1e3) + ":" + Math.round(a),
    stravaId: e.stravaId ? String(e.stravaId).slice(0, 30) : null,
    name: Cs(e.name),
    start: s,
    duration: Math.round(a),
    movingSeconds: f === null ? null : Math.round(Math.min(a, f)),
    distanceMeters: p,
    elevationMeters: u,
    avgPower: r,
    avgHeartRate: n,
    avgCadence: c,
    best20minWatts: l,
    source: e.source,
    indoor: !!e.indoor,
    weightedPower: t && t > 0 ? t : null
  };
}
function _e(e, t) {
  return As({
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
  for (const a of t) {
    const s = Oe(e[a]);
    if (s !== null) return s;
  }
  return null;
}
function ln(e) {
  let t = [], a = 0, s = 0, r = 0, n = 0;
  for (let c = 1; c < e.length; c++) {
    const l = e[c - 1], p = e[c], u = (p.t - l.t) / 1e3;
    if (!(!Te(u) || u <= 0)) {
      if (u > 10) {
        t = [], a = 0, s = 0, r = 0;
        continue;
      }
      if (!(!Te(l.power) || l.power < 0 || l.power > 2e3)) {
        for (t.push({ duration: u, power: l.power }), s += u, r += u * l.power; s > 1200 && a < t.length; ) {
          const f = t[a], m = s - 1200;
          f.duration <= m + 1e-8 ? (s -= f.duration, r -= f.duration * f.power, a++) : (f.duration -= m, s -= m, r -= m * f.power);
        }
        a > 200 && (t = t.slice(a), a = 0), s >= 1199.9 && (n = Math.max(n, r / s));
      }
    }
  }
  return n > 0 ? Math.round(n) : null;
}
function Ls(e, t = "Activity.fit", a, s = null) {
  var H;
  const r = e.sessions || e.sessionMesgs || (e.session ? [e.session] : []), n = Array.isArray(r) ? r[0] : null;
  if (!n) throw Error("FIT activity has no session.");
  const c = n.sport ?? e.sport ?? ((H = e.file_id) == null ? void 0 : H.sport);
  if (!mt(c)) throw Error("Not a cycling activity.");
  const l = e.records || e.recordMesgs || [], p = Array.isArray(l) ? l : [];
  if (p.length > 16e4) throw Error("FIT activity has too many samples.");
  const u = be(n, "start_time", "startTime") ?? be(e, "start_time", "startTime") ?? (p.length ? be(p[0], "timestamp") : null), f = be(n, "timestamp") ?? (p.length ? be(p[p.length - 1], "timestamp") : null), m = Wt(n.total_elapsed_time, n.totalElapsedTime, n.total_timer_time, n.totalTimerTime), d = m && m > 0 ? m : u !== null && f !== null ? (f - u) / 1e3 : 0, S = p.map((q) => ({ t: be(q, "timestamp") ?? NaN, power: Wt(q.power, q.watts) ?? NaN })).filter((q) => Te(q.t));
  let w = 0, A = 0, M = 0, P = 0, F = 0, L = 0;
  for (const q of p) {
    const de = Y(q.power ?? q.watts, 2500);
    de !== null && (w += de, A++);
    const Q = J(q.heart_rate ?? q.heartRate, 240);
    Q !== null && (M += Q, P++);
    const x = J(q.cadence, 250);
    x !== null && (F += x, L++);
  }
  const N = String(n.sub_sport ?? n.subSport ?? "").toLowerCase();
  return _e("FIT", {
    name: a || t,
    start: u ?? 0,
    duration: d,
    stravaId: s,
    indoor: /indoor|virtual|trainer/.test(N),
    movingSeconds: J(n.total_timer_time ?? n.totalTimerTime, 7 * 86400),
    distanceMeters: Y(n.total_distance ?? n.totalDistance, 1e7),
    elevationMeters: Y(n.total_ascent ?? n.totalAscent, 1e5),
    avgPower: Y(n.avg_power ?? n.avgPower, 2500) ?? (A ? w / A : null),
    avgHeartRate: J(n.avg_heart_rate ?? n.avgHeartRate, 240) ?? (P ? M / P : null),
    avgCadence: J(n.avg_cadence ?? n.avgCadence, 250) ?? (L ? F / L : null),
    best20minWatts: ln(S)
  });
}
const Ne = (e, t) => Array.from(e.getElementsByTagNameNS("*", t));
function ae(e, ...t) {
  var a;
  for (const s of t) {
    const r = e.getElementsByTagNameNS("*", s)[0];
    if ((a = r == null ? void 0 : r.textContent) != null && a.trim()) return r.textContent.trim();
  }
  return null;
}
function Ps(e, ...t) {
  const a = ae(e, ...t);
  return a ? Oe(a) : null;
}
const Nt = (e) => e === null ? null : Ie(e);
function Rs(e, t) {
  if (e.lat === null || e.lon === null || t.lat === null || t.lon === null) return 0;
  const a = Math.PI / 180, s = (t.lat - e.lat) * a, r = (t.lon - e.lon) * a, n = Math.sin(s / 2) ** 2 + Math.cos(e.lat * a) * Math.cos(t.lat * a) * Math.sin(r / 2) ** 2;
  return 12742e3 * Math.asin(Math.min(1, Math.sqrt(n)));
}
function Is(e, t = "Activity.gpx", a, s = null) {
  var F;
  if (/<!DOCTYPE|<!ENTITY/i.test(e)) throw Error("XML DTD or entity declarations are not supported.");
  const r = new DOMParser().parseFromString(e, "application/xml");
  if (!r.documentElement || Ne(r.documentElement, "parsererror").length) throw Error("Invalid activity XML.");
  const n = /\.tcx$/i.test(t), c = Ne(r.documentElement, n ? "Trackpoint" : "trkpt");
  if (c.length < 2 || c.length > 16e4) throw Error("Activity needs timestamped ride samples.");
  if (n) {
    const L = Ne(r.documentElement, "Activity");
    if (L.length !== 1 || !mt(L[0].getAttribute("Sport"))) throw Error("Not a single cycling TCX activity.");
  }
  const l = [];
  for (const L of c) {
    const N = Ps(L, n ? "Time" : "time");
    if (N === null) continue;
    const H = n ? Ne(L, "Position")[0] : null;
    l.push({
      t: N,
      hr: J(ae(L, "HeartRateBpm", "Value", "hr"), 240),
      power: Y(ae(L, "Watts", "watts", "PowerInWatts", "power"), 2500) ?? NaN,
      cad: J(ae(L, "Cadence", "cad", "RunCadence"), 250),
      ele: Ie(ae(L, "AltitudeMeters", "ele")),
      distance: Y(ae(L, "DistanceMeters", "distance"), 1e7),
      lat: Nt(n ? H ? ae(H, "LatitudeDegrees") : null : L.getAttribute("lat")),
      lon: Nt(n ? H ? ae(H, "LongitudeDegrees") : null : L.getAttribute("lon"))
    });
  }
  if (l.length < 2) throw Error("No timestamped GPS/trackpoint data.");
  l.sort((L, N) => L.t - N.t);
  let p = 0, u = 0;
  for (let L = 1; L < l.length; L++) {
    const N = l[L - 1], H = l[L], q = H.distance !== null && N.distance !== null && H.distance >= N.distance ? H.distance - N.distance : Rs(N, H);
    q >= 0 && q < 5e3 && (p += q), N.ele !== null && H.ele !== null && H.ele > N.ele && H.ele - N.ele < 200 && (u += H.ele - N.ele);
  }
  const f = (l[l.length - 1].t - l[0].t) / 1e3;
  let m = 0, d = 0, S = 0, w = 0, A = 0, M = 0;
  for (const L of l)
    Te(L.power) && (m += L.power, d++), L.hr !== null && (S += L.hr, w++), L.cad !== null && (A += L.cad, M++);
  const P = ae(r.documentElement, "name");
  return _e(n ? "TCX" : "GPX", {
    name: a || P || t,
    start: l[0].t,
    duration: f,
    stravaId: s,
    distanceMeters: p || ((F = l.at(-1)) == null ? void 0 : F.distance) || null,
    elevationMeters: u || null,
    movingSeconds: null,
    avgPower: d ? m / d : null,
    avgHeartRate: w ? S / w : null,
    avgCadence: M ? A / M : null,
    best20minWatts: ln(l.filter((L) => Te(L.power)).map((L) => ({ t: L.t, power: L.power })))
  });
}
function Ds(e, t = 1e5) {
  var c;
  if (e.length > 32 * 1024 * 1024) throw Error("CSV index is too large.");
  const a = [];
  let s = [], r = "", n = !1;
  for (let l = 0; l < e.length; l++) {
    const p = e[l];
    if (p === '"')
      n && e[l + 1] === '"' ? (r += '"', l++) : n = !n;
    else if (p === "," && !n)
      s.push(r), r = "";
    else if ((p === `
` || p === "\r") && !n) {
      if (p === "\r" && e[l + 1] === `
` && l++, s.push(r), r = "", s.some((u) => u.trim()) && a.push(s), s = [], a.length > t) throw Error("Too many activities in CSV.");
    } else r += p;
  }
  if (n) throw Error("Unclosed quoted field in CSV.");
  return s.push(r), s.some((l) => l.trim()) && a.push(s), (c = a[0]) != null && c[0] && (a[0][0] = a[0][0].replace(/^\uFEFF/, "")), a;
}
function Fs(e) {
  const t = Ds(e), a = (t.shift() || []).map((n) => n.toLowerCase().replace(/\s/g, "").replace(/[^a-z0-9]/g, "")), s = (n, ...c) => {
    for (const l of c) {
      const p = a.indexOf(l);
      if (p >= 0) return n[p] || "";
    }
    return "";
  }, r = [];
  for (const n of t) {
    if (!mt(s(n, "activitytype", "type", "sporttype"))) continue;
    const c = Oe(s(n, "activitydate", "startdate", "startdatetime"));
    if (c === null) continue;
    const l = J(s(n, "elapsedtime", "movingtime"), 7 * 86400);
    if (l !== null)
      try {
        const p = s(n, "activityid") || null, u = s(n, "filename") || null, f = _e("CSV", {
          name: s(n, "activityname", "name") || "Ride",
          start: c,
          duration: l,
          stravaId: p,
          indoor: /virtual/.test(s(n, "activitytype", "type").toLowerCase()),
          movingSeconds: J(s(n, "movingtime"), 7 * 86400),
          distanceMeters: Y(s(n, "distance"), 1e7),
          elevationMeters: Y(s(n, "elevationgain"), 1e5),
          avgPower: Y(s(n, "averagewatts", "avgpower"), 2500),
          avgHeartRate: Y(s(n, "averageheartrate"), 240),
          avgCadence: Y(s(n, "averagecadence"), 250),
          // Strava may calculate Average Watts without a power meter; Weighted Average Power is only present with measured power.
          weightedPower: Y(s(n, "weightedaveragepower"), 2500)
        });
        r.push({ ride: f, file: u });
      } catch {
      }
  }
  return r;
}
function Bs(e, t) {
  if (e.stravaId && t.stravaId && e.stravaId === t.stravaId) return !0;
  const a = Math.min(300, Math.max(90, Math.min(e.duration, t.duration) * 0.07));
  return Math.abs(e.start - t.start) > 12e4 || Math.abs(e.duration - t.duration) > a ? !1 : e.distanceMeters !== null && t.distanceMeters !== null ? Math.abs(e.distanceMeters - t.distanceMeters) <= Math.max(500, Math.min(e.distanceMeters, t.distanceMeters) * 0.08) : !0;
}
const Ht = (e) => ({ FIT: 4, TCX: 3, API: 2.5, GPX: 2, CSV: 1 })[e];
function Ws(e, t) {
  const a = (c) => [c.avgPower, c.best20minWatts, c.avgHeartRate, c.avgCadence, c.distanceMeters, c.elevationMeters].filter((l) => l !== null).length, s = a(t) > a(e) || a(t) === a(e) && Ht(t.source) > Ht(e.source), r = s ? t : e, n = s ? e : t;
  return {
    ...r,
    key: e.key,
    stravaId: e.stravaId ?? t.stravaId,
    name: e.source === "CSV" && e.name !== "Ride" ? e.name : r.name,
    avgPower: r.avgPower ?? n.avgPower,
    avgHeartRate: r.avgHeartRate ?? n.avgHeartRate,
    avgCadence: r.avgCadence ?? n.avgCadence,
    best20minWatts: r.best20minWatts ?? n.best20minWatts,
    distanceMeters: r.distanceMeters ?? n.distanceMeters,
    elevationMeters: r.elevationMeters ?? n.elevationMeters,
    movingSeconds: r.movingSeconds ?? n.movingSeconds,
    weightedPower: r.weightedPower ?? n.weightedPower ?? null
  };
}
function rt(e, t) {
  const a = [...e];
  let s = 0, r = 0, n = 0;
  for (const c of t) {
    const l = a.findIndex((p) => Bs(p, c));
    if (l >= 0) {
      n++;
      const p = Ws(a[l], c);
      JSON.stringify(p) !== JSON.stringify(a[l]) && (a[l] = p, r++);
    } else
      a.push(c), s++;
  }
  return a.sort((c, l) => l.start - c.start), { rides: a, added: s, updated: r, duplicates: n };
}
let Ns = "/coach-fit-decoder.js";
const Hs = "breakaway-coach5-history", xe = "rides", zs = 1, dn = 600 * 1024 * 1024, ke = 32 * 1024 * 1024, zt = 32 * 1024 * 1024, ot = 1e4, it = new TextDecoder("utf-8", { fatal: !1 });
function un() {
  return new Promise((e, t) => {
    if (!("indexedDB" in window)) {
      t(Error("This browser does not support local history storage."));
      return;
    }
    const a = indexedDB.open(Hs, zs);
    a.onupgradeneeded = () => {
      a.result.objectStoreNames.contains(xe) || a.result.createObjectStore(xe, { keyPath: "key" });
    }, a.onsuccess = () => e(a.result), a.onerror = () => t(a.error || Error("Could not open local history database."));
  });
}
async function Ge() {
  const e = await un();
  try {
    return await new Promise((t, a) => {
      const s = e.transaction(xe, "readonly"), r = s.objectStore(xe).getAll();
      r.onsuccess = () => t(r.result.sort((n, c) => c.start - n.start)), r.onerror = () => a(r.error || Error("Could not read history."));
    });
  } finally {
    e.close();
  }
}
async function qt(e) {
  if (!e.length) return;
  if (e.length > 15e3) throw Error("Local activity limit reached. Contact support before importing more rides.");
  const t = await un();
  try {
    return await new Promise((a, s) => {
      const r = t.transaction(xe, "readwrite"), n = r.objectStore(xe);
      n.clear();
      for (const c of e) n.put(c);
      r.oncomplete = () => a(), r.onerror = () => s(r.error || Error("Could not save imported activities.")), r.onabort = () => s(r.error || Error("Activity import was rolled back."));
    });
  } finally {
    t.close();
  }
}
function te(e, t) {
  if (t < 0 || t + 2 > e.byteLength) throw Error("Truncated ZIP file.");
  return e.getUint16(t, !0);
}
function ne(e, t) {
  if (t < 0 || t + 4 > e.byteLength) throw Error("Truncated ZIP file.");
  return e.getUint32(t, !0);
}
function qs(e) {
  if (e.byteLength > dn) throw Error("This archive exceeds the 600 MB preview limit. Import smaller batches of FIT, TCX, or GPX files.");
  const t = new DataView(e.buffer, e.byteOffset, e.byteLength);
  let a = -1;
  for (let p = e.length - 22; p >= Math.max(0, e.length - 22 - 65535); p--)
    if (ne(t, p) === 101010256 && p + 22 + te(t, p + 20) <= e.length) {
      a = p;
      break;
    }
  if (a < 0) throw Error("Not a valid ZIP archive or its directory is missing.");
  const s = te(t, a + 10), r = ne(t, a + 12), n = ne(t, a + 16);
  if (s === 65535 || n === 4294967295 || r === 4294967295 || te(t, a + 4) !== 0) throw Error("Multi-disk or ZIP64 archives are not supported in this preview.");
  if (s > ot || n + r > e.length) throw Error("ZIP directory exceeds safe limits.");
  const c = [];
  let l = n;
  for (let p = 0; p < s; p++) {
    if (ne(t, l) !== 33639248) throw Error("Invalid ZIP directory entry.");
    const u = te(t, l + 8), f = te(t, l + 10), m = ne(t, l + 16), d = ne(t, l + 20), S = ne(t, l + 24), w = te(t, l + 28), A = te(t, l + 30), M = te(t, l + 32), P = ne(t, l + 42), F = l + 46 + w + A + M;
    if (F > e.length) throw Error("Truncated ZIP entry.");
    const L = it.decode(e.subarray(l + 46, l + 46 + w));
    if (l = F, P === 4294967295) continue;
    if (ne(t, P) !== 67324752) throw Error("Invalid ZIP member offset.");
    const N = P + 30 + te(t, P + 26) + te(t, P + 28);
    if (N + d > e.length) throw Error("Truncated ZIP member data.");
    c.push({ name: L, compressed: d, expanded: S, method: f, crc: m, start: N, encrypted: !!(u & 1) });
  }
  return c;
}
const Os = (() => {
  const e = new Uint32Array(256);
  for (let t = 0; t < 256; t++) {
    let a = t;
    for (let s = 0; s < 8; s++) a = a & 1 ? 3988292384 ^ a >>> 1 : a >>> 1;
    e[t] = a >>> 0;
  }
  return e;
})();
function _s(e) {
  let t = 4294967295;
  for (const a of e) t = Os[(t ^ a) & 255] ^ t >>> 8;
  return (t ^ 4294967295) >>> 0;
}
async function pn(e, t, a) {
  if (typeof DecompressionStream > "u") throw Error("Compressed archives require a current Chrome or Edge browser.");
  let s;
  try {
    s = new Blob([new Uint8Array(e)]).stream().pipeThrough(new DecompressionStream(t));
  } catch {
    throw Error("This browser cannot expand " + t + " files. Try a recent Chrome or Edge.");
  }
  const r = s.getReader(), n = [];
  let c = 0;
  try {
    for (; ; ) {
      const { value: u, done: f } = await r.read();
      if (f) break;
      if (u) {
        if (c += u.byteLength, c > a)
          throw await r.cancel(), Error("Decompressed activity exceeds the safe file size limit.");
        n.push(u);
      }
    }
  } finally {
    r.releaseLock();
  }
  const l = new Uint8Array(c);
  let p = 0;
  for (const u of n)
    l.set(u, p), p += u.length;
  return l;
}
async function Ot(e, t) {
  if (t.encrypted) throw Error("Encrypted archive entries are unsupported.");
  if (t.expanded > ke) throw Error("Activity is larger than the 32 MB per-file limit.");
  if (t.method !== 0 && t.method !== 8) throw Error("Unsupported ZIP compression method: " + t.method);
  const a = e.subarray(t.start, t.start + t.compressed), s = t.method === 0 ? new Uint8Array(a) : await pn(a, "deflate-raw", ke);
  if (s.length !== t.expanded || _s(s) !== t.crc) throw Error("ZIP member failed integrity verification.");
  return s;
}
const _t = (e) => /\.(fit|tcx|gpx)(\.gz)?$/i.test(e), Yt = (e) => /(^|\/)activities\.csv$/i.test(e), Ae = (e) => e.trim().replace(/\\/g, "/").replace(/^\.?\//, "").toLowerCase(), Ys = () => new Promise((e) => setTimeout(e, 0));
async function js(e, t) {
  return /\.gz$/i.test(e) ? pn(t, "gzip", ke) : t;
}
async function Vs(e, t = () => {
}) {
  if (!e.length) throw Error("Choose an activity archive or individual ride files.");
  if (e.length > ot) throw Error("Select fewer than 10,000 files at a time.");
  const a = [], s = [];
  let r = 0;
  for (const w of e)
    if (/\.zip$/i.test(w.name)) {
      if (r++, w.size > dn) throw Error("This ZIP archive exceeds the 600 MB preview limit.");
      const A = new Uint8Array(await w.arrayBuffer());
      for (const M of qs(A)) {
        const P = Ae(M.name);
        Yt(P) && M.expanded <= zt ? s.push({ name: M.name, bytes: () => Ot(A, M) }) : _t(P) && /(^|\/)activities\//i.test(P) && M.expanded <= ke && a.push({ name: M.name, bytes: () => Ot(A, M) });
      }
    } else Yt(w.name) && w.size <= zt ? s.push({ name: w.name, bytes: async () => new Uint8Array(await w.arrayBuffer()) }) : _t(w.name) && w.size <= ke && a.push({ name: w.name, bytes: async () => new Uint8Array(await w.arrayBuffer()) });
  if (!a.length && !s.length) throw Error("No supported cycling recordings or activities.csv were found.");
  if (a.length > ot) throw Error("There are too many activity files in this archive.");
  const n = [], c = [];
  let l = 0, p = 0, u = 0;
  for (const w of s)
    try {
      n.push(...Fs(it.decode(await w.bytes())));
    } catch (A) {
      c.push("activities.csv: " + String(A instanceof Error ? A.message : A));
    }
  const f = /* @__PURE__ */ new Map();
  for (const w of n) w.file && (f.set(Ae(w.file), w), f.set(Ae(w.file).split("/").pop() || "", w));
  const m = [], d = a.length;
  t({ done: u, total: d, current: "Reading activity files", accepted: 0, skipped: l });
  for (const w of a) {
    try {
      const A = await js(w.name, await w.bytes());
      if (A.byteLength > ke) throw Error("Activity exceeds 32 MB.");
      const M = f.get(Ae(w.name)) || f.get(Ae(w.name).split("/").pop() || ""), P = w.name.replace(/^.*\//, "").replace(/\.(fit|gpx|tcx)(\.gz)?$/i, "");
      let F;
      if (/\.fit(\.gz)?$/i.test(w.name)) {
        const { decodeFIT: L } = await import(
          /* @vite-ignore */
          Ns
        );
        F = Ls(await L(A), P, M == null ? void 0 : M.ride.name, (M == null ? void 0 : M.ride.stravaId) ?? null);
      } else {
        const L = w.name.replace(/^.*\//, "").replace(/\.gz$/i, "");
        F = Is(it.decode(A), L, (M == null ? void 0 : M.ride.name) ?? P, (M == null ? void 0 : M.ride.stravaId) ?? null);
      }
      m.push(F), p++;
    } catch (A) {
      l++, c.length < 15 && c.push(w.name.slice(-80) + ": " + String(A instanceof Error ? A.message : A));
    }
    u++, (u % 5 === 0 || u === d) && (t({ done: u, total: d, current: w.name.slice(-70), accepted: p, skipped: l }), await Ys());
  }
  return { rides: rt([], m.concat(n.map((w) => w.ride))).rides, read: p, skipped: l, errors: c, csvRides: n.length, archives: r };
}
function Us(e) {
  return _e("API", {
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
async function Gs(e, t) {
  const a = await fetch(`${e}?action=activities&after=${Math.max(0, Math.floor(t))}`, { credentials: "same-origin", cache: "no-store" }), s = await a.json().catch(() => ({}));
  if (!a.ok) throw Object.assign(new Error(s.error || "Strava sync failed."), { status: a.status, partial: s.activities ?? [] });
  return { activities: s.activities ?? [], more: !!s.more };
}
async function Xs(e) {
  await fetch(`${e}?action=disconnect`, { method: "POST", credentials: "same-origin" });
}
const Zs = (e) => `${e}?action=start&return=${encodeURIComponent(location.pathname + location.search.replace(/([?&])strava=[^&]*&?/, "$1").replace(/[?&]$/, ""))}`;
function fn(e) {
  return e < 0.56 ? "recovery" : e < 0.76 ? "endurance" : e < 0.88 ? "tempo" : e < 0.95 ? "sweetspot" : e < 1.06 ? "threshold" : e < 1.2 ? "vo2" : "anaerobic";
}
const Vt = (e) => e >= 3600 ? `${Math.floor(e / 3600)}:${String(Math.floor(e % 3600 / 60)).padStart(2, "0")}:${String(e % 60).padStart(2, "0")}` : `${Math.floor(e / 60)}:${String(e % 60).padStart(2, "0")}`;
function mn(e, t) {
  const a = Math.round(e.start * t), s = Math.round(e.start * 100);
  if (e.end === void 0) return `${a} W for ${Vt(e.sec)} (${s}% FTP)`;
  const r = Math.round(e.end * t), n = Math.round(e.end * 100);
  return `${a} to ${r} W over ${Vt(e.sec)} (${s}–${n}% FTP)`;
}
function Pe(e, t = {}) {
  const a = t.height ?? 40, s = 300, r = 1.5, n = e.steps.reduce((u, f) => u + f.sec, 0) || 1;
  let c = 0, l = "";
  for (const u of e.steps) {
    const f = u.sec / n * s, m = a - Math.min(u.start, r) / r * a, d = a - Math.min(u.end ?? u.start, r) / r * a, S = Math.max(u.start, u.end ?? u.start), w = t.ftp ? ` data-tip="${mn(u, t.ftp)}"` : "";
    l += `<path class="z-${fn(S)}"${w} d="M${c.toFixed(2)} ${a}L${c.toFixed(2)} ${m.toFixed(2)}L${(c + f).toFixed(2)} ${d.toFixed(2)}L${(c + f).toFixed(2)} ${a}Z"/>`, c += f;
  }
  const p = t.ftpLine ? `<line class="ftp" x1="0" x2="${s}" y1="${a - a / r}" y2="${a - a / r}"/>` : "";
  return `<svg class="graph ${t.cls ?? ""}" viewBox="0 0 ${s} ${a}" preserveAspectRatio="none" role="img" aria-label="${e.name} interval profile">${l}${p}</svg>`;
}
function Ks(e) {
  const t = document.createElement("div");
  t.className = "bc5-tip", t.setAttribute("role", "tooltip"), t.hidden = !0, e.append(t);
  let a = null;
  const s = (n, c, l) => {
    const p = n.closest("dialog") ?? e;
    t.parentElement !== p && p.append(t), t.textContent = n.getAttribute("data-tip"), t.hidden = !1, a == null || a.classList.remove("hot"), n.classList.add("hot"), a = n;
    const u = t.getBoundingClientRect(), f = Math.min(window.innerWidth - u.width - 8, Math.max(8, c - u.width / 2)), m = l - u.height - 14 < 8 ? l + 18 : l - u.height - 14;
    t.style.left = `${f}px`, t.style.top = `${m}px`;
  }, r = () => {
    t.hidden = !0, a == null || a.classList.remove("hot"), a = null;
  };
  e.addEventListener("pointermove", (n) => {
    if (n.pointerType !== "mouse") return;
    const c = n.target.closest(".graph path[data-tip]");
    c ? s(c, n.clientX, n.clientY) : a && r();
  }), e.addEventListener("pointerleave", (n) => {
    n.pointerType === "mouse" && r();
  }), e.addEventListener("pointerdown", (n) => {
    if (n.pointerType === "mouse") return;
    const c = n.target.closest(".graph.big path[data-tip], .alt .graph path[data-tip]");
    c ? s(c, n.clientX, n.clientY) : r();
  }), e.addEventListener("click", (n) => {
    n.pointerType && n.pointerType !== "mouse" && n.target.closest(".alt .graph") && (n.stopImmediatePropagation(), n.preventDefault());
  }, !0), e.addEventListener("scroll", r, !0);
}
const Xe = (e) => (e = Math.max(0, Math.floor(e)), `${Math.floor(e / 60)}:${String(e % 60).padStart(2, "0")}`);
function Ut(e, t, a) {
  let s = 0;
  for (let r = 0; r < e.steps.length; r++) {
    const n = e.steps[r];
    if (a < s + n.sec) {
      const c = e.steps[r + 1];
      return {
        index: r,
        target: Fn(e, t, a),
        blockLeft: s + n.sec - a,
        zone: fn(Math.max(n.start, n.end ?? n.start)),
        next: c ? mn(c, t) : null
      };
    }
    s += n.sec;
  }
  return { index: e.steps.length - 1, target: 0, blockLeft: 0, zone: "recovery", next: null };
}
const Gt = (e, t) => `
  <div class="rv">
    <div class="rv-top"><b class="rv-name">${e.name.replace(/[<>&]/g, "")}</b><span class="rv-left" data-k="left"></span></div>
    <div class="rv-main"><div><span class="rv-lbl">Target</span><b class="rv-target" data-k="w">—</b><span class="rv-unit">W</span></div>
      <div class="rv-live" data-k="livebox" hidden><span class="rv-lbl">You</span><b data-k="live">—</b><span class="rv-unit">W</span></div>
      <div><span class="rv-lbl">This block</span><b class="rv-block" data-k="block">—</b></div></div>
    <div class="rv-graph">${Pe(e, { height: 40, ftpLine: !0, ftp: t })}<span class="rv-cursor" data-k="cur"></span></div>
    <div class="rv-next" data-k="next"></div>
    <div class="rv-actions"><span class="rv-paused" data-k="paused" hidden>Paused. Start pedaling to resume.</span>
      <button type="button" data-k="float" hidden>Float on top</button><button type="button" data-k="end">End workout</button></div>
  </div>`, Js = `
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
  button:hover{border-color:#fff}`, hn = () => window.documentPictureInPicture, ct = () => !!hn();
function Qs(e, t, a = {}) {
  let s = null, r = !1;
  const n = (d, S) => s == null ? void 0 : s.views.forEach((w) => w.querySelectorAll(`[data-k="${d}"]`).forEach(S));
  function c(d) {
    let S = 0;
    const w = [];
    for (const M of d.w.steps) {
      if (S >= d.t) break;
      w.push({ ...M, sec: Math.min(M.sec, d.t - S) }), S += M.sec;
    }
    const A = ut(w);
    return d.t >= 300 ? { minutes: Math.round(d.t / 60), tss: A.tss, avgTarget: Math.round(A.if * d.ftp), startedAt: d.startedAt, itemId: d.itemId, best60: d.best60 > 0 ? Math.round(d.best60) : null } : null;
  }
  function l(d) {
    var A;
    const S = s;
    if (!S) return null;
    s = null, S.hud.remove(), (A = S.pip) == null || A.close();
    const w = d ? c(S) : null;
    return w ? S.onFinish(w) : d && t("Ride ended before 5 minutes, so it wasn’t saved."), w;
  }
  function p() {
    var M;
    const d = s;
    if (!d) return;
    const S = e.isRiding(), w = Ut(d.w, d.ftp, d.t);
    w.target !== d.lastTarget && w.target > 0 && (e.setTarget(w.target), d.lastTarget = w.target);
    const A = d.live ?? ((M = e.getLivePower) == null ? void 0 : M.call(e)) ?? null;
    for (; S && A !== null && d.sampledTo < Math.floor(d.t); )
      d.sampledTo++, d.samples.push(A), d.sum60 += A, d.samples.length > 60 && (d.sum60 -= d.samples.shift()), d.samples.length === 60 && (d.best60 = Math.max(d.best60, d.sum60 / 60));
    n("w", (P) => {
      P.textContent = String(w.target);
    }), n("left", (P) => {
      P.textContent = `${Xe(d.total - d.t)} left`;
    }), n("block", (P) => {
      P.textContent = Xe(w.blockLeft);
    }), n("next", (P) => {
      P.textContent = w.next ? `Next: ${w.next}` : "Last block";
    }), n("paused", (P) => {
      P.hidden = S, P.textContent = d.t === 0 ? "Start pedaling to begin." : "Paused. Start pedaling to resume.";
    }), n("livebox", (P) => {
      P.hidden = A === null;
    }), n("live", (P) => {
      P.textContent = A === null ? "—" : String(Math.round(A));
    }), n("cur", (P) => {
      P.style.left = `${d.t / d.total * 100}%`;
    }), d.views.forEach((P) => P.querySelectorAll(".graph path").forEach((F, L) => F.classList.toggle("done", L < w.index))), d.t >= d.total && l(!0);
  }
  async function u() {
    var w, A;
    const d = s, S = hn();
    if (!(!d || !S || d.pip)) {
      if (S.window) {
        t("Your Ride Breakaway overlay is already floating and shows the Coach target.");
        return;
      }
      try {
        const M = await S.requestWindow({ width: 340, height: 240 });
        if (s !== d) {
          M.close();
          return;
        }
        d.pip = M;
        const P = M.document.createElement("style");
        P.textContent = Js, M.document.head.append(P), M.document.title = `${d.w.name}, Breakaway Coach`, M.document.body.innerHTML = Gt(d.w, d.ftp);
        const F = M.document.body.firstElementChild;
        (w = F.querySelector('[data-k="float"]')) == null || w.remove(), (A = F.querySelector('[data-k="end"]')) == null || A.addEventListener("click", () => l(!0)), d.views.push(F), d.hud.classList.add("floated"), M.addEventListener("pagehide", () => {
          const L = d.views.indexOf(F);
          L > 0 && d.views.splice(L, 1), d.pip = null, d.hud.classList.remove("floated");
        }), p();
      } catch {
        t("Your browser didn’t allow the floating window. The ride panel stays on this page.");
      }
    }
  }
  window.setInterval(() => {
    !s || r || (e.isRiding() && s.t++, p());
  }, 1e3);
  function f(d, S, w, A, M = {}) {
    var H;
    const P = d.workout;
    if (S !== "classic") {
      e.startWorkout ? e.startWorkout({ name: P.name, minutes: P.minutes, ftp: w, mode: S, steps: P.steps }) : e.launchMode(S), t(`${P.name} is paired with ${se[S]}. Ride as long as the workout says; it counts toward today when you finish.`);
      return;
    }
    l(!1);
    const F = P.steps.reduce((q, de) => q + de.sec, 0);
    e.launchMode("classic"), e.makeRoute(F, !0), e.setMode("target");
    const L = document.createElement("div");
    L.className = "bc5-hud", L.innerHTML = Gt(P, w), document.body.append(L), s = {
      w: P,
      ftp: w,
      total: F,
      t: 0,
      startedAt: Date.now(),
      lastTarget: -1,
      live: null,
      hud: L,
      views: [L],
      pip: null,
      onFinish: A,
      itemId: d.id,
      samples: [],
      sum60: 0,
      best60: 0,
      sampledTo: 0
    }, (H = L.querySelector('[data-k="end"]')) == null || H.addEventListener("click", () => l(!0));
    const N = L.querySelector('[data-k="float"]');
    N && ct() && (N.hidden = !1, N.addEventListener("click", () => void u())), p(), M.float && ct() && u();
  }
  return { start: f, runtime: {
    tick(d, S, w, A) {
      r = !0, s && (s.t = Math.min(s.total, s.t + Math.max(0, d)), s.live = A ? S : null, p());
    },
    finish() {
      var M;
      const d = s == null ? void 0 : s.w.name, S = l(!0);
      if (!S || !d) return null;
      const w = document.createElement("section");
      w.className = "bc5-review", w.innerHTML = `<h3>Breakaway Coach</h3><p>${d.replace(/[<>&]/g, "")} saved to today: ${S.minutes} min, ${S.tss} TSS.</p>`;
      const A = (M = a.review) == null ? void 0 : M.call(a, S.itemId);
      return A && w.append(A), w;
    },
    endCoaching() {
      l(!1);
    },
    snapshot() {
      if (!s) return null;
      const d = Ut(s.w, s.ftp, s.t);
      return { name: s.w.name, mode: "classic", control: "structured", remaining: Xe(s.total - s.t), target: d.target, done: s.t >= s.total };
    },
    get mode() {
      return s ? "classic" : null;
    },
    get active() {
      return !!s;
    }
  } };
}
const B = (e) => String(e ?? "").replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]), K = (e) => e >= 60 ? `${Math.floor(e / 60)}h${e % 60 ? ` ${String(e % 60).padStart(2, "0")}m` : ""}` : `${e}m`, ea = ["classic", "cyclequest", "pedalkin"];
function ta(e, t) {
  const a = t.today ?? En, s = Ts(a());
  let r = !s, n = s ?? Bt(Et(a()), a()), c = /* @__PURE__ */ new Set();
  const l = () => {
    r || Es(n);
  }, p = Qs(t.bridge, (i) => X(i), { review: (i) => bn(i) });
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
  const f = (i) => e.querySelector(`[data-r="${i}"]`), m = f("dialog");
  function d() {
    const i = a();
    if (e.classList.toggle("in-setup", r), f("setup").hidden = !r, r) {
      gn(i), S(i);
      return;
    }
    S(i), P(i), L(i), N(i);
  }
  function S(i) {
    if (r) {
      f("goal").innerHTML = "<span>Let’s build your plan</span>";
      return;
    }
    const o = tt(n.settings, i), h = Un(n.settings, i), y = w(i), k = (v) => {
      const E = U(i, v);
      return E > 1 ? `in ${E} days` : E === 1 ? "tomorrow" : "today";
    }, $ = o ? U(i, o.start) : 0;
    f("goal").innerHTML = o ? `<b>${B(o.name)}</b><span>${$ > 0 ? `${$} days to go` : o.end >= i ? "Race day" : "Event complete"}</span>
      ${h && h.id !== o.id ? `<span class="nextev">Next: <span class="pri p-${h.priority}">${h.priority}</span> ${B(h.name)} ${k(h.start)}</span>` : ""}
      <span>${y ? B(y.label) : ""}</span><span>FTP ${n.settings.ftp} W</span>` : `<span>FTP ${n.settings.ftp} W</span>`;
  }
  const w = (i) => n.weeks.find((o) => o.start === z(i)), A = (i) => n.items.filter((o) => o.date === i), M = (i) => {
    const o = n.items.filter(($) => $.date >= i && $.date <= W(i, 6) && $.status !== "skipped" && $.status !== "missed"), h = o.reduce(($, v) => {
      var E, C;
      return $ + (v.kind === "outside" ? v.actual.minutes : (((E = v.workout) == null ? void 0 : E.minutes) ?? 0) + (((C = v.strength) == null ? void 0 : C.minutes) ?? 0));
    }, 0), y = o.reduce(($, v) => {
      var E;
      return $ + (v.kind === "outside" ? v.actual.tss : ((E = v.workout) == null ? void 0 : E.tss) ?? 0);
    }, 0), k = o.filter(($) => $.status === "done").reduce(($, v) => {
      var E, C;
      return $ + (((E = v.actual) == null ? void 0 : E.tss) ?? ((C = v.workout) == null ? void 0 : C.tss) ?? 0);
    }, 0);
    return { min: h, tss: y, doneTss: k };
  };
  function P(i) {
    const o = n.weeks, h = o.map((R) => M(R.start).tss), y = Math.max(1, ...h), k = z(i), $ = o.map((R, T) => {
      const b = R.phase === "event" ? 100 : Math.max(8, Math.round(h[T] / y * 100)), g = R.start === k ? " current" : "";
      return `<button type="button" class="wk p-${R.phase}${R.recovery ? " rec" : ""}${g}" style="--h:${b}%" data-week="${R.start}"
        title="${B(R.label)}, week of ${_(R.start)}: ${h[T]} TSS"><span class="sr">${B(R.label)}</span></button>`;
    }).join(""), v = [];
    let E = 0;
    for (; E < o.length; ) {
      const R = (g) => g.label.startsWith("Recovery after");
      let T = E;
      for (; !R(o[E]) && T + 1 < o.length && o[T + 1].phase === o[E].phase && !R(o[T + 1]); ) T++;
      const b = o[E].label.startsWith("Recovery after") ? "Recover" : Zn(o[E].phase);
      v.push(`<span class="ph p-${o[E].label.startsWith("Recovery after") ? "taper" : o[E].phase}" style="grid-column:${E + 1} / ${T + 2}" title="${B(o[E].label)}">${b}</span>`), E = T + 1;
    }
    const C = fe(n.settings).map((R) => {
      const T = o.findIndex((b) => b.start === z(R.start));
      return T < 0 ? "" : `<span class="evmark p-${R.priority}" style="grid-column:${T + 1}" title="${B(R.name)} (${R.priority}), ${_(R.start)}">${R.priority}</span>`;
    }).join("");
    f("season").innerHTML = `<div class="marks" style="--n:${o.length}">${C}</div><div class="profile" style="--n:${o.length}">${$}</div><div class="phases" style="--n:${o.length}">${v.join("")}</div>`;
  }
  function F(i, o) {
    const h = i.date < o, y = i.status === "planned" && !h && i.kind !== "event" && i.kind !== "outside", k = i.status !== "planned" ? ` is-${i.status}` : "", $ = c.has(i.id) ? " flash" : "", v = i.locked && i.kind !== "event" && i.kind !== "outside" && !oe(i) ? '<span class="pin" title="You placed this. Coach won’t change it.">Yours</span>' : "", E = i.status === "done" ? '<span class="tick" aria-label="Done">✓</span>' : i.status === "missed" ? '<span class="miss">Missed</span>' : i.status === "skipped" ? '<span class="miss">Skipped</span>' : "", C = `data-item="${i.id}" ${y ? 'draggable="true"' : ""} tabindex="0"`;
    if (i.kind === "event") return `<div class="card k-event pr-${i.priority ?? "A"}" ${C}><span class="pri p-${i.priority ?? "A"}" title="${lt[i.priority ?? "A"]}">${i.priority ?? "A"}</span><b>${B(i.eventLabel)}</b></div>`;
    if (i.kind === "outside") {
      const b = i.actual;
      return `<div class="card k-outside${$}" ${C}><b>${B(b.name)}</b><span class="meta">${K(b.minutes)}, ${b.tss} TSS</span><span class="src">${b.source === "manual" ? "Outside" : b.source === "strava" ? "Strava" : se[b.source] ?? "Ride Breakaway"}</span></div>`;
    }
    if (i.kind === "strength") {
      const b = i.strength;
      return `<div class="card k-strength${k}${$}" ${C}><b>Lift: ${B((b.name.split("— ")[1] ?? b.name).toLowerCase())}</b><span class="meta">${b.minutes}m, ${b.exercises.length} exercises</span>${v}${E}</div>`;
    }
    const R = i.workout, T = We(i, n.settings);
    return `<div class="card k-ride z-${R.zone}${k}${$}" ${C}>
      <b>${B(R.name)}</b><span class="meta">${re[R.zone]}, ${K(R.minutes)}, ${R.tss} TSS</span>
      ${Pe(R, { height: 22, ftp: n.settings.ftp })}
      <span class="foot"><span class="mode m-${T}">${se[T]}</span>${v}${E}</span></div>`;
  }
  function L(i) {
    var T, b;
    const o = f("cal"), h = o.scrollTop, y = !o.childElementCount, k = z(i), $ = ((T = n.weeks[0]) == null ? void 0 : T.start) ?? k, v = [];
    for (let g = W(k, -14); g < $; g = W(g, 7)) v.push({ start: g, phase: "base", phaseWeek: 0, phaseWeeks: 0, recovery: !1, label: "Before your plan" });
    const E = [...v, ...n.weeks.filter((g) => g.start >= W(k, -14))], C = '<div class="row head"><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div><div>Sun</div><div>Week</div></div>', R = E.map((g) => {
      const D = ce(n.settings, g.start), he = [0, 1, 2, 3, 4, 5, 6].map((Ve) => {
        const ye = W(g.start, Ve), St = $e(ye), Tn = St.getDate() === 1 || Ve === 0 ? _(ye) : String(St.getDate());
        return `<div class="day ${[ye === i ? "today" : "", ye < i ? "past" : "", D[Ve] === 0 ? "off" : ""].join(" ")}" data-date="${ye}"><span class="num">${Tn}</span>${A(ye).map((xn) => F(xn, i)).join("")}</div>`;
      }).join(""), ve = M(g.start);
      return `<div class="row wk-${g.phaseWeek ? g.phase : "pre"}${g.start === k ? " cur" : ""}" data-week-row="${g.start}">${he}
        <div class="sum"><b>${B(g.label)}</b><span>${K(ve.min)}</span><span>${ve.tss} TSS</span>${ve.doneTss ? `<span class="done">${ve.doneTss} done</span>` : ""}
        ${g.phaseWeek && g.start >= k ? `<button type="button" class="link" data-a="week" data-week="${g.start}">Edit this week</button>` : ""}</div></div>`;
    }).join("");
    o.innerHTML = C + R, y ? (b = o.querySelector(".row.cur")) == null || b.scrollIntoView({ block: "start" }) : o.scrollTop = h;
  }
  function N(i) {
    const o = A(i), h = o.find((g) => g.kind === "ride" && g.status === "planned") ?? o.find((g) => g.kind === "ride" && g.status === "done") ?? o.find((g) => g.kind === "ride"), y = o.find((g) => g.kind === "strength"), k = n.checkIns.find((g) => g.date === i), $ = k ? Rt(k, n.checkIns) : null, v = $ && !(k != null && k.kept) ? It(h, $) : null, E = n.items.filter((g) => g.status === "missed" && g.date >= W(i, -7) && g.kind !== "strength");
    let C = `<section class="today"><h2>Today, ${ue(i)} ${_(i)}</h2>`;
    if (h != null && h.workout) {
      const g = h.workout, D = We(h, n.settings);
      C += `<div class="tw z-${g.zone}"><h3>${B(g.name)}</h3><p class="meta">${re[g.zone]}, ${K(g.minutes)}, ${g.tss} TSS, IF ${g.if.toFixed(2)}</p>
        ${Pe(g, { height: 70, ftpLine: !0, cls: "big", ftp: n.settings.ftp })}<p>${B(g.summary)}</p>
        ${h.status === "planned" ? `<div class="go">${gt(h)}
        <button type="button" class="primary" data-a="ride" data-item="${h.id}">Ride in ${se[D]}</button>
        ${D === "classic" && ct() ? `<label class="chk"><input type="checkbox" data-a="float"${n.settings.floatRide !== !1 ? " checked" : ""}> Float the ride panel on top of other windows</label>` : ""}</div>` : `<p class="state">${h.status === "done" ? "Done. Nice work." : "Skipped"}</p>`}</div>`;
    } else o.some((g) => g.kind === "event") ? C += '<p class="rest">Race day. Eat early, start easy, ride your own pace on the climbs.</p>' : o.some((g) => g.kind === "outside") || (C += '<p class="rest">Rest day. Recovery is where the fitness shows up.</p>');
    y != null && y.strength && (C += `<button type="button" class="liftline" data-item="${y.id}">${B(y.strength.name)}, ${y.strength.minutes} min${y.status === "done" ? " ✓" : ""}</button>`), C += "</section>";
    const R = n.settings.reassess;
    if (R && !R.dismissed) {
      const g = n.items.find((D) => D.id === R.rampId);
      C += `<section class="reassess"><h2>Coach is reassessing</h2><p>You couldn’t finish several workouts recently, so the plan didn’t fit. Coach eased the next few days and lowered your workout levels${g ? `, and scheduled a ramp test on ${ue(g.date)} ${_(g.date)} to re-check your FTP` : ""}.</p>
        <button type="button" class="link" data-a="reassess-ok">Got it</button></section>`;
    }
    const T = Ss(n, i).slice(0, 2);
    T.length && (C += `<section class="surveys"><h2>How did it feel?</h2>${T.map(Be).join("")}</section>`), C += '<section class="checkin"><h2>Morning check-in</h2>', $ && k ? (C += `<p class="ready r-${$.level}"><b>${$.level === "green" ? "Good to go" : $.level === "yellow" ? "Take it a bit easier" : "Back off today"}</b></p>
        <ul class="why">${$.reasons.map((g) => `<li>${B(g)}</li>`).join("")}</ul>`, v && h && (C += `<div class="sug"><p>${B(v.why)}</p><p>Suggested: <b>${B(v.workout.name)}</b>, ${re[v.workout.zone]} ${K(v.workout.minutes)}</p>
        <button type="button" class="primary" data-a="accept-sug" data-item="${h.id}">Use the easier ride</button> <button type="button" data-a="dismiss-sug">Keep the plan</button></div>`), C += '<button type="button" class="link" data-a="checkin-edit">Edit today’s numbers</button>') : C += wt(), C += "</section>", E.length && (C += `<section class="missed"><h2>Missed this week</h2>${E.map((g) => {
      var D;
      return `<div class="mrow"><span>${B(((D = g.workout) == null ? void 0 : D.name) ?? "")} <small>${ue(g.date)}</small></span><button type="button" data-a="resched" data-item="${g.id}">Reschedule</button></div>`;
    }).join("")}</section>`);
    const b = n.changes.slice(0, 8);
    C += `<section class="changes"><h2>Plan changes</h2>${b.length ? `<ol>${b.map((g) => `<li><span class="when">${_(g.date)}</span> ${B(g.reason)}${g.before !== g.after ? `<span class="ba">${B(g.before)} <span aria-hidden="true">to</span><span class="sr"> became </span> ${B(g.after)}</span>` : ""}</li>`).join("")}</ol>` : '<p class="empty">Drag a workout to another day. Coach rebalances the week and explains every change here.</p>'}</section>`, f("side").innerHTML = C;
  }
  let H = !1, q = null;
  const de = "On strava.com: Settings, then My Account, then Download or Delete Your Account, then Request your archive. Strava emails you a link to a ZIP file; drop it here as is.";
  function Q(i) {
    const o = i === "setup" ? q : n.settings.baseline;
    return `<div class="hist" data-r="hist-${i}">
      <p class="note">${de} You can also add FIT, GPX or TCX ride files. Everything is read on this computer and never uploaded.</p>
      <label class="drop" data-drop="${i}"><input type="file" data-a="hist-files" data-where="${i}" multiple accept=".zip,.csv,.fit,.gpx,.tcx,.gz">
        <b>Choose your Strava ZIP or ride files</b><span>or drop them here</span></label>
      <p class="hist-status" data-r="hist-status-${i}" role="status">${o ? Ye(o) : ""}</p>
      ${o != null && o.ftpEstimate ? `<button type="button" class="link" data-a="use-ftp" data-where="${i}" data-ftp="${o.ftpEstimate}">Use ${o.ftpEstimate} W as my FTP</button>` : ""}
      ${i === "settings" ? Z() : ""}
    </div>`;
  }
  const x = t.bridge.stravaEndpoint;
  let I = null, O = !1;
  function Z() {
    var o, h;
    if (!x) return '<p class="note strava-row">Connect Strava works inside Ride Breakaway.</p>';
    if (!I) return '<p class="note strava-row">Checking Strava…</p>';
    if (!I.configured) return '<p class="note strava-row">Strava connection isn’t set up on this site yet.</p>';
    if (!I.connected) return `<div class="strava-row"><a class="strava-btn" href="${Zs(x)}">Connect Strava</a><span class="note">New rides then come in automatically whenever you open Coach.</span></div>`;
    const i = (o = n.settings.strava) == null ? void 0 : o.lastSyncAt;
    return `<div class="strava-row"><span><b>Strava connected${(h = I.athlete) != null && h.firstname ? ` as ${B(I.athlete.firstname)}` : ""}.</b> ${O ? "Syncing…" : i ? `Last synced ${new Date(i).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}.` : "Not synced yet."}</span>
      <button type="button" class="link" data-a="strava-sync">Sync now</button><button type="button" class="link" data-a="strava-off">Disconnect</button></div>`;
  }
  function ee() {
    const i = m.open ? m.querySelector('[data-r="hist-settings"]') : null;
    i && (i.outerHTML = Q("settings"));
  }
  async function De() {
    x && (I = await jt(x), ee());
  }
  async function Fe(i = !1) {
    if (!x || O || r || (I || (I = await jt(x)), !I.connected)) return;
    const o = n.settings.strava ?? {};
    if (!i && o.lastSyncAt && Date.now() - o.lastSyncAt < 30 * 6e4) return;
    O = !0, ee();
    const h = a();
    try {
      const y = o.lastActivity ? o.lastActivity - 3600 : Date.now() / 1e3 - 10368e3, { activities: k, more: $ } = await Gs(x, y), v = k.map((D) => {
        try {
          return Us(D);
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
      (C.added || C.updated) && await qt(C.rides), n.settings.baseline = Ue(C.rides, n.settings.ftp, h) ?? n.settings.baseline;
      const R = n.items.filter((D) => D.kind === "outside").length, T = ms(n, k.map((D) => ({ id: D.id, name: D.name, start: Date.parse(D.start), moving: D.moving, avgWatts: D.avgWatts, weightedWatts: D.weightedWatts })), h), b = Math.max(o.lastActivity ?? 0, ...v.map((D) => Math.floor(D.start / 1e3)));
      n.settings.strava = { lastActivity: b || o.lastActivity, lastSyncAt: $ ? 0 : Date.now() }, O = !1;
      const g = n.items.filter((D) => D.kind === "outside").length - R;
      C.added || g ? V(T, `Strava: ${C.added} new ride${C.added === 1 ? "" : "s"}${g ? `, ${g} added to your calendar` : ""}.`) : (l(), i && X("Strava is up to date."), d()), $ && Fe(!0);
    } catch (y) {
      O = !1, y.status === 401 ? (I = { configured: !0, connected: !1 }, X("Strava access ended. Connect again in Plan settings.")) : i && X(y instanceof Error ? y.message : "Strava sync failed.");
    }
    ee();
  }
  function Ye(i) {
    return [
      `${i.rides.toLocaleString()} rides on file. Last 6 weeks: ${i.weeklyHours} h a week, about ${i.weeklyTss} TSS.`,
      `Fitness (CTL) ${i.ctl}.`,
      i.longestMin ? `Longest recent ride ${K(i.longestMin)}.` : "",
      i.ftpEstimate ? `Your best 20 minutes suggests an FTP of about ${i.ftpEstimate} W.` : "",
      i.powerShare < 0.5 ? "Most recent rides have no power data, so their load is estimated from time." : ""
    ].filter(Boolean).join(" ");
  }
  async function ht(i, o) {
    var k;
    const h = () => e.querySelector(`[data-r="hist-status-${o}"]`), y = ($) => {
      const v = h();
      v && (v.textContent = $);
    };
    if (i.length)
      try {
        y("Reading your files…");
        const $ = await Vs(i, (D) => y(`Reading rides: ${D.done} of ${D.total} files…`));
        let v = [];
        try {
          v = await Ge();
        } catch {
        }
        const E = rt(v, $.rides);
        await qt(E.rides);
        const C = a(), R = o === "setup" ? Number((k = e.querySelector('form[data-form="setup"] input[name="ftp"]')) == null ? void 0 : k.value) || 250 : n.settings.ftp, T = Ue(E.rides, R, C);
        if (!T) {
          y("No cycling rides were found in those files.");
          return;
        }
        const b = $.errors[0] ? `: ${$.errors[0].replace(/^.*?: /, "")}` : "", g = `${E.added ? `Added ${E.added} ride${E.added === 1 ? "" : "s"}` : "No new rides"}${$.skipped ? ` (${$.skipped} file${$.skipped === 1 ? "" : "s"} skipped${b})` : ""}. `;
        if (o === "setup") {
          q = T;
          const D = e.querySelector('[data-r="hist-setup"]');
          D && (D.outerHTML = Q("setup")), y(g + Ye(T));
          const he = e.querySelector('form[data-form="setup"] input[name="ftp"]');
          he && !he.value && T.ftpEstimate && (he.value = String(T.ftpEstimate));
        } else
          n.settings.baseline = T, n = Le(n, C), m.open && kt(), V([], `${g}Your plan now builds from your recent training.`), y(g + Ye(T));
      } catch ($) {
        y($ instanceof Error ? $.message : "Those files couldn’t be read.");
      }
  }
  function gn(i) {
    const o = n.settings, h = !H, y = h ? xs() : o.ftp, k = (h ? null : tt(o, i)) ?? { name: "", start: "", end: "" }, $ = W(i, 7);
    f("setup").innerHTML = `<form class="setup" data-form="setup" novalidate>
      <h2 id="bc5SetupTitle">${H ? "Start a new plan" : "Welcome to Breakaway Coach"}</h2>
      <p class="lede">A few quick questions and Coach builds a training plan that fits your week. You can change any of it later in Plan settings.</p>
      <fieldset><legend>1. What are you training for?</legend>
        <label class="wide">Event name <input name="ename" maxlength="60" placeholder="Your race or big ride" value="${B(k.name)}"></label>
        <label>First day <input type="date" name="estart" min="${$}" value="${k.start}"></label>
        <label>Last day <span class="opt">(if it’s more than one day)</span><input type="date" name="eend" min="${$}" value="${k.end !== k.start ? k.end : ""}"></label>
        <label class="chk wide"><input type="checkbox" name="noevent"> No event yet. Build fitness over the next 16 weeks.</label>
        <p class="note">This is your A event: the plan is built around it. You can add more events (B and C) later in Plan settings.</p>
      </fieldset>
      <fieldset><legend>2. Your FTP</legend>
        <label>FTP in watts <input type="number" name="ftp" min="80" max="550" placeholder="e.g. 250" value="${y ?? ""}"></label>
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
    const i = e.querySelector('form[data-form="setup"]');
    if (!i) return;
    const o = [0, 1, 2, 3, 4, 5, 6].reduce((y, k) => y + Math.max(0, Number(i.elements.namedItem(`a${k}`).value) || 0), 0);
    f("setup-total").textContent = `${K(o)} a week`, f("setup-err").textContent = "";
    const h = i.elements.namedItem("noevent").checked;
    for (const y of ["ename", "estart", "eend"]) i.elements.namedItem(y).disabled = h;
  }
  function gt(i) {
    const o = nt(i), h = We(i), y = ea.filter(($) => $ !== h);
    return `${i.mode && i.mode !== o.mode ? `<p class="pick"><b>You chose ${se[h]}.</b> Coach’s pick is ${se[o.mode]}: ${B(o.why)}</p>` : `<p class="pick"><b>Coach’s pick: ${se[o.mode]}.</b> ${B(o.why)}</p>`}<p class="alts-modes">${y.map(($) => `<button type="button" class="link" data-a="mode" data-mode="${$}" data-item="${i.id}">${$ === o.mode ? `Back to ${se[$]}` : `Ride in ${se[$]} instead`}</button>`).join(" ")}</p>`;
  }
  const vn = [[1, "Easy"], [2, "Moderate"], [3, "Hard"], [4, "Very hard"], [5, "All out"]], yn = [["too-hard", "The workout was too hard"], ["tired", "Tired, sick or short on sleep"], ["fuel", "Fueling or hydration"], ["other", "Equipment, time or something else"]];
  function Be(i) {
    var k, $;
    const o = i.workout, h = oe(i), y = h ? (k = i.ramp) != null && k.applied ? `<p class="ramp-res">FTP set to ${n.settings.ftp} W from this test.</p>` : ($ = i.ramp) != null && $.ftp ? `<p class="ramp-res">Best minute: <b>${i.ramp.best60} W</b>. New FTP: <b>${i.ramp.ftp} W</b> (now ${n.settings.ftp} W).</p>
        <button type="button" class="primary" data-a="ramp-use" data-item="${i.id}">Use ${i.ramp.ftp} W as my FTP</button>` : `<p class="ramp-res">No power data reached Coach. Enter your best 1-minute power from the test:</p>
        <div class="ramp-manual"><input type="number" min="100" max="1500" placeholder="Watts" data-ramp-input="${i.id}" aria-label="Best 1-minute power in watts"><button type="button" data-a="ramp-manual" data-item="${i.id}">Set FTP</button></div>` : "";
    return `<div class="survey" data-survey="${i.id}">
      <p class="q">How did <b>${B(o.name)}</b> feel?</p>
      ${y}
      <div class="scale" role="group" aria-label="How hard it felt, 1 easiest to 5 hardest">${vn.map(([v, E]) => `<button type="button" data-a="feel" data-item="${i.id}" data-rating="${v}"><b>${v}</b><span>${E}</span></button>`).join("")}</div>
      ${h ? "" : `<button type="button" class="link failed" data-a="feel-failed" data-item="${i.id}">I couldn’t finish it</button>
      <div class="why" hidden><p>What got in the way?</p>${yn.map(([v, E]) => `<button type="button" data-a="feel" data-item="${i.id}" data-rating="failed" data-reason="${v}">${E}</button>`).join("")}</div>`}
    </div>`;
  }
  function vt(i) {
    var E, C, R, T, b;
    const o = i.dataset.a, h = i.dataset.item ?? "", y = a(), k = n.items.find((g) => g.id === h);
    if (!k || !o) return !1;
    if (o === "feel-failed") {
      const g = (E = i.closest(".survey")) == null ? void 0 : E.querySelector(".why");
      return g && (g.hidden = !1, (C = g.querySelector("button")) == null || C.focus()), !0;
    }
    if (o === "ramp-use" || o === "ramp-manual") {
      let g = ((R = k.ramp) == null ? void 0 : R.ftp) ?? null;
      if (o === "ramp-manual") {
        const D = Number((b = (T = i.closest(".survey")) == null ? void 0 : T.querySelector("[data-ramp-input]")) == null ? void 0 : b.value);
        if (!(D >= 100 && D <= 1500))
          return X("Enter your best 1-minute power in watts."), !0;
        k.ramp = { best60: Math.round(D), ftp: Ft(D) }, g = k.ramp.ftp;
      }
      return !g || g < 80 || g > 550 ? (X("That FTP looks off. Set it in Plan settings instead."), !0) : (n.settings.ftp = g, k.ramp = { ...k.ramp ?? { best60: null, ftp: g }, applied: !0 }, n.settings.reassess && (n.settings.reassess.dismissed = !0), V([], `FTP set to ${g} W. Every workout target now uses it.`), yt(), !0);
    }
    if (o !== "feel") return !1;
    const $ = i.dataset.rating === "failed" ? "failed" : Number(i.dataset.rating), v = ws(n, h, { rating: $, reason: i.dataset.reason }, y);
    return m.open && m.querySelector(`[data-survey="${h}"]`) && m.close(), V(v.changes, v.message || "Thanks."), yt(), !0;
  }
  function yt() {
    document.querySelectorAll(".bc5-review [data-survey]").forEach((i) => {
      var h, y;
      const o = n.items.find((k) => k.id === i.dataset.survey);
      o && (i.outerHTML = o.feedback && (!oe(o) || (h = o.ramp) != null && h.applied || !o.ramp) ? `<p class="survey-done">Thanks. ${oe(o) && ((y = o.ramp) != null && y.applied) ? `FTP is now ${n.settings.ftp} W.` : "Coach will use that for your next workouts."}</p>` : Be(o));
    });
  }
  function bn(i) {
    const o = n.items.find((y) => y.id === i);
    if (!(o != null && o.workout)) return null;
    const h = document.createElement("div");
    return h.className = "bc5-survey-host", h.innerHTML = Be(o), h.addEventListener("click", (y) => {
      const k = y.target.closest("[data-a]");
      k && vt(k) && y.preventDefault();
    }), h;
  }
  function bt(i) {
    !i.workout || e.hidden || me(`<h2>Nice work</h2><p class="meta">${B(i.workout.name)}, ${ue(i.date)} ${_(i.date)}</p>${Be(i)}
      <p class="note">Coach uses your answer to shape your next workouts. You can also answer later from the sidebar.</p>`);
  }
  function wt(i, o) {
    const h = o ?? { bodyBattery: 70, sleepScore: 75, hrvStatus: "balanced", feel: 3 };
    return `<form class="ci" data-form="checkin">
      <label>Body Battery <input name="bb" type="number" min="0" max="100" required value="${h.bodyBattery}"></label>
      <label>Sleep score <input name="sleep" type="number" min="0" max="100" required value="${h.sleepScore}"></label>
      <label>HRV status <select name="hrv">${["balanced", "unbalanced", "low", "poor"].map((y) => `<option value="${y}"${y === h.hrvStatus ? " selected" : ""}>${y[0].toUpperCase() + y.slice(1)}</option>`).join("")}</select></label>
      <label>Overnight HRV <input name="hrvms" type="number" min="5" max="250" placeholder="ms" value="${h.hrvMs ?? ""}"></label>
      <label>Resting HR <input name="rhr" type="number" min="25" max="120" placeholder="bpm" value="${h.restingHr ?? ""}"></label>
      <label>How do you feel? <select name="feel">${[[5, "Great"], [4, "Good"], [3, "Normal"], [2, "Below par"], [1, "Awful"]].map(([y, k]) => `<option value="${y}"${y === h.feel ? " selected" : ""}>${k}</option>`).join("")}</select></label>
      <button type="submit" class="primary">Save check-in</button></form>`;
  }
  function me(i) {
    m.innerHTML = `<form method="dialog" class="x"><button aria-label="Close">Close</button></form>${i}`, m.open || m.showModal();
  }
  function je(i) {
    const o = n.items.find((b) => b.id === i);
    if (!o) return;
    const h = a(), y = o.status === "planned" && o.date >= h, k = y && o.kind !== "event" ? `<label class="move">Move to <input type="date" data-a="move-date" data-item="${o.id}" min="${h}" value="${o.date}"></label>` : "", $ = o.kind === "ride" || o.kind === "strength" ? `<div class="btns">${o.status === "planned" ? `${o.date <= h ? `<button type="button" data-a="done" data-item="${o.id}">Mark done</button>` : ""}<button type="button" data-a="skip" data-item="${o.id}">Skip</button>` : ""}
         ${o.status === "missed" ? `<button type="button" data-a="resched" data-item="${o.id}">Reschedule</button>` : ""}
         ${o.status !== "planned" && o.status !== "missed" ? `<button type="button" data-a="undo" data-item="${o.id}">Set back to planned</button>` : ""}</div>` : "";
    if (o.kind === "strength") {
      const b = o.strength;
      me(`<h2>${B(b.name)}</h2><p class="meta">${ue(o.date)} ${_(o.date)}, ${b.minutes} min. ${B(b.focus)}.</p>
        <table class="ex"><thead><tr><th>Exercise</th><th>Sets</th><th>Reps</th><th>No gym?</th></tr></thead><tbody>
        ${b.exercises.map((g) => `<tr><td>${B(g.name)}${g.note ? `<small>${B(g.note)}</small>` : ""}</td><td>${g.sets}</td><td>${B(g.reps)}</td><td>${B(g.alt)}</td></tr>`).join("")}</tbody></table>
        <p class="note">Lift after your ride on the same day when you can, and keep 2 reps in reserve. Coach won’t move lifting sessions for you.</p>${k}${$}`);
      return;
    }
    if (o.kind !== "ride") {
      const b = o.actual;
      me(`<h2>${B(o.eventLabel ?? (b == null ? void 0 : b.name))}</h2><p class="meta">${ue(o.date)} ${_(o.date)}${b ? `, ${K(b.minutes)}, ${b.tss} TSS${b.avgPower ? `, ${b.avgPower} W average` : ""}` : ""}</p>
        ${o.kind === "event" ? `<p><span class="pri p-${o.priority ?? "A"}">${o.priority ?? "A"}</span> ${lt[o.priority ?? "A"]}. ${o.priority === "C" ? "Coach trains through it: no hard ride the day before, an easy day after." : o.priority === "B" ? "Coach eases off for two days before it, with openers the day before, and keeps the day after easy." : "The plan builds toward this event and tapers for it."}</p><p class="note">Change or add events in Plan settings.</p>` : ""}
        ${o.kind === "outside" ? `<div class="btns"><button type="button" data-a="delete" data-item="${o.id}">Remove this ride</button></div>` : ""}`);
      return;
    }
    const v = o.workout, E = ce(n.settings, z(o.date))[pe(o.date)], C = y ? Dn(v, E) : [];
    let R = 0;
    const T = v.steps.map((b) => {
      const g = `<tr><td>${Math.floor(R / 60)}:${String(R % 60).padStart(2, "0")}</td><td>${K(Math.round(b.sec / 60)) || `${b.sec}s`}</td><td>${b.end !== void 0 ? `${Math.round(b.start * n.settings.ftp)}–${Math.round(b.end * n.settings.ftp)}` : Math.round(b.start * n.settings.ftp)} W</td></tr>`;
      return R += b.sec, g;
    }).join("");
    me(`<h2>${B(v.name)}</h2><p class="meta">${ue(o.date)} ${_(o.date)}. ${re[v.zone]}, level ${v.level.toFixed(1)}, ${K(v.minutes)}, ${v.tss} TSS, IF ${v.if.toFixed(2)}${o.locked ? ". You placed this; Coach won’t change it." : ""}</p>
      ${Pe(v, { height: 90, ftpLine: !0, cls: "big", ftp: n.settings.ftp })}<p>${B(v.summary)}</p>
      <div class="row2">${k}${y ? `<div class="pick-wrap">${gt(o)}</div>` : ""}</div>
      ${$}
      ${C.length ? `<h3>Swap for</h3><div class="alts">${C.map((b, g) => `<button type="button" class="alt z-${b.zone}" data-a="swap" data-item="${o.id}" data-alt="${g}"><em>${sa(v, b)}</em><b>${B(b.name)}</b><span>${re[b.zone]}, ${K(b.minutes)}, ${b.tss} TSS</span>${Pe(b, { height: 18, ftp: n.settings.ftp })}</button>`).join("")}</div>` : ""}
      <details><summary>Every block</summary><table class="steps"><thead><tr><th>Starts</th><th>Length</th><th>Target</th></tr></thead><tbody>${T}</tbody></table></details>`), m.dataset.alts = JSON.stringify(C);
  }
  function kt() {
    const i = n.settings;
    me(`<h2>Plan settings</h2><form data-form="settings" class="settings">
      <fieldset><legend>Your usual week</legend><p class="note">Minutes you can train each day. Leave 0 for days you can’t ride.</p>
      ${Ze(i.availability)}
      <p class="total" data-r="avail-total"></p></fieldset>
      <fieldset><legend>Fitness</legend><label>FTP (watts) <input type="number" name="ftp" min="80" max="550" value="${i.ftp}" required></label>
        <div class="ramp-row"><button type="button" data-a="ramp">Schedule a ramp test</button><span class="note">About 25 minutes in Classic. Coach sets your FTP from it.</span></div>
        ${wn()}</fieldset>
      <fieldset><legend>Ride history</legend>${Q("settings")}</fieldset>
      <fieldset class="events"><legend>Events</legend>
        <p class="note">A: your main goals. The plan builds toward them with a full taper. B: important. A short taper with openers the day before. C: just for fun. Train through it, with an easy day after.</p>
        <div class="evlist" data-r="evlist">${fe(i).map(Zt).join("")}</div>
        <button type="button" data-a="add-event">Add an event</button>
      </fieldset>
      <p class="note">Saving rebuilds the plan from today. Workouts you moved or chose, and completed rides, stay as they are.</p>
      <div class="btns"><button type="submit" class="primary">Save and rebuild plan</button></div></form>
      <div class="restart"><h3>Start over</h3><p class="note">Set up a brand-new plan from scratch. Your current plan, check-ins and history on this browser are replaced.</p>
      <button type="button" data-a="restart">Start over with a new plan</button></div>`);
  }
  function wn() {
    const i = a(), h = ["endurance", "tempo", "sweetspot", "threshold", "vo2", "anaerobic"].map((y) => {
      var v;
      const k = n.items.find((E) => {
        var C;
        return E.kind === "ride" && ((C = E.workout) == null ? void 0 : C.zone) === y && E.status === "planned" && E.date >= i && !oe(E);
      }), $ = ((v = n.settings.progress) == null ? void 0 : v[y]) ?? 0;
      return !k && !$ ? "" : `<li><span>${re[y]}</span><b>${k ? k.workout.level.toFixed(1) : "—"}</b>${$ ? `<small class="${$ > 0 ? "up" : "down"}" title="Change from your feedback">${$ > 0 ? "+" : ""}${$.toFixed(1)}</small>` : ""}</li>`;
    }).join("");
    return h ? `<div class="levels"><p class="note">Workout levels (1 to 10). Your answers to “How did that feel?” move them; the small number is the change so far.</p><ul>${h}</ul></div>` : "";
  }
  function kn(i) {
    const o = ce(n.settings, i), h = !!n.settings.weekOverrides[i];
    me(`<h2>Week of ${_(i)}</h2><p class="note">Busy week? Set the time you actually have and Coach re-plans just this week.</p>
      <form data-form="week" data-week="${i}" class="settings">${Ze(o)}
      <div class="btns"><button type="submit" class="primary">Re-plan this week</button>${h ? '<button type="button" data-a="week-reset" data-week="' + i + '">Use my usual week</button>' : ""}</div></form>`);
  }
  function $n() {
    const i = a();
    me(`<h2>Log a ride</h2><p class="note">Outside rides count toward your plan. Rides in Spindlkin, Cycle Quest and Classic are added automatically.</p>
      <form data-form="log" class="settings">
        <label>Date <input type="date" name="date" value="${i}" max="${i}" required></label>
        <label>Name <input name="name" placeholder="Saturday group ride" maxlength="60"></label>
        <label>Duration (minutes) <input type="number" name="min" min="10" max="900" required></label>
        <label>Average power (W) <input type="number" name="pw" min="30" max="600" placeholder="optional"></label>
        <label>How hard was it? <select name="rpe">${[[3, "Easy"], [5, "Moderate"], [7, "Hard"], [9, "Very hard"]].map(([o, h]) => `<option value="${o}"${o === 5 ? " selected" : ""}>${h}</option>`).join("")}</select></label>
        <button type="submit" class="primary">Save ride</button></form>`);
  }
  function V(i, o) {
    c = new Set(i.map((y) => y.itemId)), l(), d();
    const h = i.filter((y) => !y.reason.startsWith("You ")).length;
    X(o ?? (i.length ? h ? `Plan updated. Coach made ${h} adjustment${h === 1 ? "" : "s"} to keep the week balanced.` : "Plan updated." : "No change.")), window.setTimeout(() => {
      c.clear(), e.querySelectorAll(".flash").forEach((y) => y.classList.remove("flash"));
    }, 2400);
  }
  let $t = 0;
  function X(i) {
    const o = u;
    o.textContent = i, o.classList.add("on"), clearTimeout($t), $t = window.setTimeout(() => o.classList.remove("on"), 4200);
  }
  e.addEventListener("click", (i) => {
    var $, v, E, C, R;
    const o = i.target.closest("[data-a],[data-item],[data-week]");
    if (!o) return;
    const h = o.dataset.a, y = o.dataset.item ?? "", k = a();
    if (!(h && vt(o))) {
      switch (h) {
        case "close":
          ($ = t.onClose) == null || $.call(t);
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
          const T = o.dataset.ftp ?? "", b = o.dataset.where === "setup" ? 'form[data-form="setup"]' : 'form[data-form="settings"]', g = e.querySelector(`${b} input[name="ftp"]`);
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
          Xs(x).then(() => {
            I = { configured: !0, connected: !1 }, n.settings.strava = {}, l(), ee(), X("Strava disconnected. Rides already imported stay in your history.");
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
          n.settings.reassess && (n.settings.reassess.dismissed = !0), l(), d();
          return;
        case "ramp": {
          const T = rn(n, W(k, 1), k);
          m.close(), V(T.changes, T.item ? `Ramp test scheduled for ${ue(T.item.date)} ${_(T.item.date)}. Ride it in Classic.` : "No free day in the next 10 days. Free up a day and try again.");
          return;
        }
        case "setup-cancel":
          H = !1, r = !1, d();
          return;
        case "log":
          r || $n();
          return;
        case "week":
          kn(o.dataset.week);
          return;
        case "week-reset":
          delete n.settings.weekOverrides[o.dataset.week], n = Le(n, Xt(k, o.dataset.week)), m.close(), V([], "This week is back to your usual schedule.");
          return;
        case "ride": {
          const T = n.items.find((b) => b.id === y);
          if (!T) return;
          (C = t.onRideStart) == null || C.call(t), p.start(T, We(T, n.settings), n.settings.ftp, (b) => {
            T.status = "done", T.actual = { minutes: b.minutes, tss: b.tss, avgPower: b.avgTarget, source: "classic", name: T.workout.name, startedAt: b.startedAt }, oe(T) && (T.ramp = { best60: b.best60, ftp: b.best60 ? Ft(b.best60) : null }), V([], `${T.workout.name} saved: ${b.minutes} min, ${b.tss} TSS.`), bt(T);
          }, { float: n.settings.floatRide !== !1 });
          return;
        }
        case "done":
        case "skip":
        case "undo": {
          const T = is(n, y, h === "done" ? "done" : h === "skip" ? "skipped" : n.items.find((g) => g.id === y).date < k ? "missed" : "planned", k);
          m.close(), V(T, h === "done" ? "Marked done." : h === "skip" ? "Skipped. The rest of the week is unchanged unless it needed balancing." : "Set back.");
          const b = n.items.find((g) => g.id === y);
          h === "done" && (b != null && b.workout) && !b.feedback && bt(b);
          return;
        }
        case "resched": {
          const T = ls(n, y, k);
          m.open && m.close(), V(T, T.length ? void 0 : "No open day in the next week has room for it. Try moving it yourself.");
          return;
        }
        case "swap": {
          const b = JSON.parse(m.dataset.alts || "[]")[Number(o.dataset.alt)];
          if (!b) return;
          const g = Pt(n, y, b, k);
          m.close(), V(g);
          return;
        }
        case "accept-sug": {
          const T = n.items.find((D) => D.id === y), b = n.checkIns.find((D) => D.date === k);
          if (!T || !b) return;
          const g = It(T, Rt(b, n.checkIns));
          if (!g) return;
          V(Pt(n, y, g.workout, k, "Eased today based on your morning check-in."));
          return;
        }
        case "dismiss-sug": {
          const T = n.checkIns.find((b) => b.date === k);
          T && (T.kept = !0), l(), d();
          return;
        }
        case "checkin-edit": {
          const T = e.querySelector(".checkin");
          T && (T.innerHTML = `<h2>Morning check-in</h2>${wt(k, n.checkIns.find((b) => b.date === k))}`);
          return;
        }
        case "delete":
          n.items = n.items.filter((T) => T.id !== y), m.close(), V([], "Ride removed.");
          return;
        case "mode": {
          const T = n.items.find((g) => g.id === y);
          if (!T) return;
          const b = o.dataset.mode;
          T.mode = b === nt(T).mode ? void 0 : b, l(), d(), m.open && je(T.id);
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
      y && !h && je(y);
    }
  }), e.addEventListener("keydown", (i) => {
    const o = i.target;
    (i.key === "Enter" || i.key === " ") && o.matches(".card[data-item]") && (i.preventDefault(), je(o.dataset.item));
  }), e.addEventListener("input", (i) => {
    i.target.closest('form[data-form="setup"]') && Ce();
  }), e.addEventListener("change", (i) => {
    var y, k;
    const o = i.target;
    if (o.dataset.a === "dayoff") {
      const $ = o.closest(".dayslot"), v = $ == null ? void 0 : $.querySelector('input[type="number"]');
      $ && v && (o.checked ? (Number(v.value) > 0 && (v.dataset.prev = v.value), v.value = "0", v.disabled = !0) : (v.disabled = !1, v.value = v.dataset.prev && Number(v.dataset.prev) > 0 ? v.dataset.prev : "60", v.focus()), $.classList.toggle("is-off", o.checked)), Ce();
      return;
    }
    if (o.matches('.dayslot input[type="number"]') && !(Number(o.value) > 0)) {
      const $ = (y = o.closest(".dayslot")) == null ? void 0 : y.querySelector('[data-a="dayoff"]');
      $ && ($.checked = !0, o.value = "0", o.disabled = !0, (k = o.closest(".dayslot")) == null || k.classList.add("is-off")), Ce();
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
    const h = a();
    if (o.dataset.a === "float") {
      n.settings.floatRide = o.checked, l();
      return;
    }
    if (o.dataset.a === "move-date" && o.value) {
      const $ = Lt(n, o.dataset.item, o.value, h);
      m.close(), V($);
    }
  }), e.addEventListener("submit", async (i) => {
    const o = i.target;
    if (!o.dataset.form) return;
    i.preventDefault();
    const h = new FormData(o), y = (v) => Number(h.get(v)), k = a(), $ = (v) => h.get(v) === "" || h.get(v) === null ? void 0 : Number(h.get(v));
    if (o.dataset.form === "setup") {
      const v = (ve) => {
        f("setup-err").textContent = ve;
      }, E = h.get("noevent") === "on";
      let C = String(h.get("estart") ?? ""), R = String(h.get("eend") ?? "") || C;
      const T = E ? "Fitness block" : String(h.get("ename") ?? "").trim();
      if (E)
        C = W(k, 112), R = C;
      else {
        if (!T) return v("Give your event a name.");
        if (!dt(C)) return v("Pick the first day of your event.");
        if (C < W(k, 7)) return v("Pick an event at least a week away, or choose “No event yet”.");
        if (R < C) return v("The last day can’t be before the first day.");
        if (U(C, R) > 21) return v("Coach plans events up to three weeks long.");
      }
      const b = y("ftp");
      if (!(b >= 80 && b <= 550)) return v("Enter an FTP between 80 and 550 watts.");
      const g = Ke(h), D = Je(g);
      if (D) return v(D);
      const he = { ...Et(k), ftp: b, availability: g, events: [{ id: `ev-${Date.now().toString(36)}`, name: T, start: C, end: R, miles: 0, climbPerDayFt: 0, priority: "A" }], baseline: q };
      n = Bt(he, k), r = !1, H = !1, q = null, l(), f("cal").innerHTML = "", d(), X(`Your plan is ready: ${n.weeks.length} weeks to ${T}.`);
      return;
    }
    if (o.dataset.form === "checkin") {
      const v = { date: k, bodyBattery: y("bb"), sleepScore: y("sleep"), hrvStatus: h.get("hrv"), hrvMs: $("hrvms"), restingHr: $("rhr"), feel: y("feel") };
      n.checkIns = [...n.checkIns.filter((E) => E.date !== k), v].slice(-120), l(), d();
      return;
    }
    if (o.dataset.form === "settings") {
      const v = n.settings, E = na(o);
      if (typeof E == "string") {
        X(E);
        return;
      }
      const C = Ke(h), R = Je(C);
      if (R) {
        X(R);
        return;
      }
      if (v.availability = C, v.ftp = Math.min(550, Math.max(80, y("ftp"))), v.events = E, v.baseline)
        try {
          v.baseline = Ue(await Ge(), v.ftp, k) ?? v.baseline;
        } catch {
        }
      n = Le(n, k), m.close(), V([], "Plan rebuilt from today. Your moved and completed workouts were kept.");
      return;
    }
    if (o.dataset.form === "week") {
      const v = o.dataset.week, E = Ke(h), C = Je(E);
      if (C) {
        X(C);
        return;
      }
      n.settings.weekOverrides[v] = E, n = Le(n, Xt(k, v)), m.close(), V([], `Week of ${_(v)} re-planned around your time.`);
      return;
    }
    if (o.dataset.form === "log") {
      const v = ft(n, { date: String(h.get("date")), minutes: y("min"), avgPower: $("pw"), rpe: y("rpe"), name: String(h.get("name") || "").trim() || void 0 }, k);
      m.close(), V(v, v.length > 1 ? void 0 : "Ride saved.");
      return;
    }
  }), e.addEventListener("dragstart", (i) => {
    const o = i.target.closest('.card[draggable="true"]');
    !o || !i.dataTransfer || (i.dataTransfer.setData("text/plain", o.dataset.item), i.dataTransfer.effectAllowed = "move", o.classList.add("dragging"), e.classList.add("is-dragging"));
  }), e.addEventListener("dragend", () => {
    e.classList.remove("is-dragging"), e.querySelectorAll(".dragging,.drop").forEach((i) => i.classList.remove("dragging", "drop"));
  }), e.addEventListener("dragover", (i) => {
    var y;
    const o = i.target.closest(".drop");
    if (o && ((y = i.dataTransfer) != null && y.types.includes("Files"))) {
      i.preventDefault(), o.classList.add("over");
      return;
    }
    const h = i.target.closest(".day");
    !h || h.dataset.date < a() || (i.preventDefault(), e.querySelectorAll(".drop").forEach((k) => k !== h && k.classList.remove("drop")), h.classList.add("drop"));
  }), e.addEventListener("drop", (i) => {
    var k, $;
    const o = i.target.closest(".drop");
    if (o && ((k = i.dataTransfer) != null && k.files.length)) {
      i.preventDefault(), o.classList.remove("over"), ht(Array.from(i.dataTransfer.files), o.dataset.drop);
      return;
    }
    const h = i.target.closest(".day"), y = ($ = i.dataTransfer) == null ? void 0 : $.getData("text/plain");
    !h || !y || (i.preventDefault(), V(Lt(n, y, h.dataset.date, a())));
  });
  async function Sn() {
    const i = a();
    if (r) {
      d();
      return;
    }
    hs(n, i);
    try {
      const o = await t.bridge.getPlatformRides(), h = fs(n, o, i);
      h.length && (l(), X(`Added ${h.filter((y) => /ride/i.test(y.reason)).length || "new"} Ride Breakaway ride(s) to your calendar.`));
    } catch {
    }
    l(), d(), Fe();
  }
  function Mn(i) {
    X({
      connected: "Strava connected. Bringing in your rides…",
      denied: "Strava wasn’t connected: access was declined.",
      noactivities: "Strava needs permission to read your activities. Connect again and leave “View data about your activities” checked.",
      expired: "The Strava sign-in took too long. Try Connect Strava again.",
      failed: "Strava didn’t finish connecting. Try again in a minute."
    }[i] ?? "Strava sign-in finished."), i === "connected" && (I = null, n.settings.strava && (n.settings.strava.lastSyncAt = 0), Fe(!0));
  }
  return Ks(e), d(), { refresh: Sn, render: d, stravaReturn: Mn, runtime: p.runtime, get state() {
    return n;
  } };
}
const Xt = (e, t) => e > t ? e : t, lt = { A: "A: main goal", B: "B: important", C: "C: just for fun" };
function Zt(e = {}) {
  const t = e.priority ?? "B";
  return `<div class="evrow" data-ev-row data-id="${B(e.id ?? "")}" data-miles="${e.miles ?? 0}" data-climb="${e.climbPerDayFt ?? 0}">
    <label class="evname">Event <input data-f="name" maxlength="60" placeholder="Race or big ride" value="${B(e.name ?? "")}"></label>
    <label>First day <input type="date" data-f="start" value="${e.start ?? ""}"></label>
    <label>Last day <input type="date" data-f="end" value="${e.end && e.end !== e.start ? e.end : ""}"></label>
    <label>Priority <select data-f="pri">${["A", "B", "C"].map((a) => `<option value="${a}"${a === t ? " selected" : ""}>${lt[a]}</option>`).join("")}</select></label>
    <button type="button" class="link" data-a="remove-event">Remove</button>
  </div>`;
}
function na(e) {
  const t = [];
  for (const s of Array.from(e.querySelectorAll("[data-ev-row]"))) {
    const r = (u) => {
      var f;
      return (((f = s.querySelector(`[data-f="${u}"]`)) == null ? void 0 : f.value) ?? "").trim();
    }, n = r("name"), c = r("start"), l = r("end") || c, p = r("pri");
    if (!(!n && !c)) {
      if (!n) return "Give every event a name.";
      if (!dt(c)) return `Pick the first day for ${n}.`;
      if (l < c) return `${n}: the last day can’t be before the first day.`;
      if (U(c, l) > 21) return `${n}: Coach plans events up to three weeks long.`;
      t.push({
        id: s.dataset.id || `ev-${Date.now().toString(36)}-${t.length}`,
        name: n,
        start: c,
        end: l,
        priority: p,
        miles: Number(s.dataset.miles) || 0,
        climbPerDayFt: Number(s.dataset.climb) || 0
      });
    }
  }
  if (!t.some((s) => s.priority === "A")) return "Mark at least one event as A, your main goal. The plan is built around it.";
  const a = t.filter((s) => s.priority === "A").sort((s, r) => s.start.localeCompare(r.start));
  for (let s = 1; s < a.length; s++) if (a[s].start <= a[s - 1].end) return `${a[s - 1].name} and ${a[s].name} overlap. Make one of them B.`;
  return t.sort((s, r) => s.start.localeCompare(r.start));
}
function Ze(e) {
  return `<div class="avail">${An.map((t, a) => {
    const s = !(e[a] > 0);
    return `<div class="dayslot${s ? " is-off" : ""}"><label>${t}<input type="number" name="a${a}" min="0" max="480" step="15" value="${s ? 0 : e[a]}"${s ? " disabled" : ""} data-prev="${s ? 60 : e[a]}" aria-label="${t} minutes"></label>
      <label class="off" title="Rest day: no rides or lifting"><input type="checkbox" data-a="dayoff" data-day="${a}"${s ? " checked" : ""} aria-label="${t} is a rest day"> Off</label></div>`;
  }).join("")}</div><p class="note rest-rule">Tick Off for your rest days (at least one a week). Coach never schedules rides or lifting on them.</p>`;
}
const Ke = (e) => [0, 1, 2, 3, 4, 5, 6].map((t) => Math.max(0, Math.min(480, Number(e.get(`a${t}`)) || 0)));
function Je(e) {
  return e.some((t) => t < 30) ? e.filter((t) => t >= 30).length < 2 ? "Coach needs at least two days with 30 minutes or more." : "" : "Pick at least one rest day. No one should train seven days a week.";
}
function sa(e, t) {
  return t.zone !== e.zone ? t.zone === "recovery" ? "Recovery spin" : `${re[t.zone]} instead` : t.minutes < e.minutes ? `${e.minutes - t.minutes} min shorter` : t.minutes > e.minutes ? `${t.minutes - e.minutes} min longer` : t.level < e.level ? "Easier" : "Harder";
}
const Kt = "https://fonts.googleapis.com/css2?family=Barlow+Semi+Condensed:wght@500;600;700&family=Barlow:wght@400;500;600&display=swap";
function ra(e, t = {}) {
  if (!document.querySelector(`link[href="${Kt}"]`)) {
    const u = document.createElement("link");
    u.rel = "stylesheet", u.href = Kt, document.head.append(u);
  }
  const a = document.createElement("div");
  a.id = "breakawayCoachScreen", a.hidden = !0, a.setAttribute("role", "region"), a.setAttribute("aria-label", "Breakaway Coach"), document.body.append(a);
  const s = () => {
    a.hidden = !0, document.body.classList.remove("coach-planning");
  }, r = ta(a, { bridge: e, onClose: t.openOnMount ? void 0 : s, onRideStart: t.openOnMount ? void 0 : s }), n = () => {
    a.hidden = !1, document.body.classList.add("coach-planning"), r.refresh();
  };
  document.addEventListener("click", (u) => {
    u.target instanceof Element && u.target.closest("#openBreakawayCoach") && n();
  }), document.addEventListener("keydown", (u) => {
    u.key === "Escape" && !a.hidden && !a.querySelector("dialog[open]") && !t.openOnMount && s();
  }), t.openOnMount && n();
  const c = new URLSearchParams(location.search), l = c.get("strava");
  l && (c.delete("strava"), history.replaceState(history.state, "", location.pathname + (c.toString() ? `?${c}` : "") + location.hash), t.openOnMount || n(), r.stravaReturn(l));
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
    open: n,
    close: s
  };
}
export {
  ra as mountCoach
};
