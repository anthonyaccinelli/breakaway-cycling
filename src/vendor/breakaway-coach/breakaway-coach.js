const Ot = (e) => String(e).padStart(2, "0"), He = (e) => `${e.getFullYear()}-${Ot(e.getMonth() + 1)}-${Ot(e.getDate())}`, Re = (e) => {
  const [t, n, a] = e.split("-").map(Number);
  return new Date(t, n - 1, a, 12);
}, O = (e, t) => {
  const n = Re(e);
  return n.setDate(n.getDate() + t), He(n);
}, be = (e) => (Re(e).getDay() + 6) % 7, V = (e) => O(e, -be(e)), te = (e, t) => Math.round((Re(t).getTime() - Re(e).getTime()) / 864e5), jn = () => He(/* @__PURE__ */ new Date()), xe = (e) => typeof e == "string" && /^\d{4}-\d{2}-\d{2}$/.test(e), Un = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], hn = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], G = (e) => {
  const t = Re(e);
  return `${Un[t.getMonth()]} ${t.getDate()}`;
}, ae = (e) => hn[be(e)], Vn = hn, Gn = {
  recovery: ["Mirror Pond", "Drake Park", "Shevlin", "Riverbend", "Farewell Bend"],
  endurance: ["Deschutes", "Tumalo", "Skyliners", "Elk Lake", "Sparks Lake", "Todd Lake", "Crane Prairie", "Wickiup"],
  tempo: ["Pilot Butte", "Awbrey", "Phil’s", "Shevlin Loop", "Lava Lands", "Cline Falls"],
  sweetspot: ["Bachelor", "Broken Top", "Tam McArthur", "Tumalo Mountain", "Ball Butte", "Paulina Peak"],
  threshold: ["Smith Rock", "Newberry", "McKenzie Pass", "Santiam", "Sisters", "Dee Wright"],
  vo2: ["Black Butte", "Three Fingered Jack", "Lava Butte", "Mt. Washington", "Belknap"],
  anaerobic: ["Misery Ridge", "Monkey Face", "Asterisk Pass"]
}, se = {
  recovery: "Recovery",
  endurance: "Endurance",
  tempo: "Tempo",
  sweetspot: "Sweet Spot",
  threshold: "Threshold",
  vo2: "VO2 Max",
  anaerobic: "Anaerobic"
}, Xn = ["sweetspot", "threshold", "vo2", "anaerobic"], ye = (e) => Xn.includes(e), pt = (e, t, n) => Math.max(t, Math.min(n, e)), je = (e, t = 2) => Math.round(e * 10 ** t) / 10 ** t;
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
function Zn(e, t, n) {
  const a = pt(t, 1, 10);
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
function Kn(e, t, n, a = 0) {
  const r = Gn[e];
  return r[(Math.round(t / 15) + n + a) % r.length];
}
function J(e, t, n, a = {}) {
  t = pt(Math.round(t / 5) * 5, 20, 360), n = je(pt(n, 1, 10), 1);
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
      const b = p - v * 30;
      b > 0 && s.push({ sec: b * 60, start: u }), d = `Steady aerobic riding at ${Math.round(u * 100)}% with short tempo surges every 30 minutes to build durability.`;
    } else
      s.push({ sec: p * 60, start: u }), d = `Steady aerobic riding at ${Math.round(u * 100)}% FTP. Smooth pedaling, fuel early.`;
  } else {
    const u = Zn(e, n, r);
    u.work = e === "vo2" ? Math.round(u.work * 2) / 2 : e === "anaerobic" ? Math.round(u.work * 4) / 4 : Math.round(u.work), u.rest = e === "vo2" ? u.work : u.rest, u.work > p && (u.work = Math.floor(p));
    const v = u.work + u.rest;
    let b = Math.max(1, Math.floor((p + u.rest) / v));
    b = Math.max(1, Math.min(b, Math.floor(u.maxWork / u.work)));
    for (let z = 0; z < b; z++) {
      if (r === "overunder" && e === "threshold") {
        const D = Math.max(1, Math.round(u.work / 3));
        for (let j = 0; j < D; j++)
          s.push({ sec: 120, start: 0.95 }), s.push({ sec: 60, start: 1.05 });
      } else
        s.push({ sec: Math.round(u.work * 60), start: je(u.on) });
      z < b - 1 && s.push({ sec: Math.round(u.rest * 60), start: u.off });
    }
    const x = s.slice(1).reduce((z, D) => z + D.sec, 0) / 60, T = p - x;
    T >= 1 && s.push({ sec: Math.round(T * 60), start: 0.65 });
    const L = u.work < 1 ? `${Math.round(u.work * 60)} sec` : `${je(u.work, 1)} min`;
    d = `${b} × ${L} ${u.label} at ${Math.round(u.on * 100)}% FTP` + (T >= 5 ? `, finishing with ${Math.round(T)} min endurance.` : ".");
  }
  s.push({ sec: i * 60, start: 0.65, end: 0.45 }), p = 0;
  const f = Ge(s), m = a.opener ? "Starting Line" : Kn(e, t, Math.floor(n), r === "standard" ? 0 : 3);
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
function Jn(e, t) {
  const n = [], a = (r) => {
    !n.some((s) => s.id === r.id) && r.id !== e.id && n.push(r);
  };
  return a(J(e.zone, e.minutes, e.level - 1)), a(J(e.zone, e.minutes, e.level + 1)), e.minutes > 45 && a(J(e.zone, e.minutes - 30, e.level)), e.minutes + 30 <= Math.max(t, e.minutes) && a(J(e.zone, e.minutes + 30, e.level)), ye(e.zone) && a(J("endurance", e.minutes, 3)), a(J("recovery", Math.min(60, e.minutes), 1)), n;
}
const Qn = (e, t, n) => {
  let a = 0;
  for (const r of e.steps) {
    if (n < a + r.sec) {
      const s = r.end === void 0 ? r.start : r.start + (r.end - r.start) * ((n - a) / r.sec);
      return Math.round(s * t);
    }
    a += r.sec;
  }
  return 0;
}, ea = {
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
}, ta = {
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
}, na = {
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
}, aa = {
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
function sa(e, t, n) {
  return e === "event" || e === "taper" || n <= 2 ? 0 : t ? e === "base" ? 1 : 0 : e === "base" ? 2 : 1;
}
function Yt(e, t) {
  return e === "base" ? t % 2 === 0 ? ea : ta : e === "build" ? na : aa;
}
function ft(e, t) {
  const a = (e.movingSeconds && e.movingSeconds > 0 ? e.movingSeconds : e.duration) / 3600, r = e.source && e.source !== "CSV", s = e.weightedPower ?? (r && e.avgPower ? e.avgPower * 1.05 : null);
  if (s && s > 30) {
    const o = Math.min(1.2, s / t);
    return { tss: Math.round(a * o * o * 100), estimated: !1 };
  }
  return { tss: Math.round(a * 50), estimated: !0 };
}
function ra(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const a of e) {
    const r = He(new Date(a.start));
    n.set(r, (n.get(r) ?? 0) + ft(a, t).tss);
  }
  return n;
}
function oa(e, t, n = 365) {
  let a = 0, r = 0;
  const s = 1 - Math.exp(-1 / 42), o = 1 - Math.exp(-1 / 7);
  for (let i = n; i >= 0; i--) {
    const p = e.get(O(t, -i)) ?? 0;
    a += (p - a) * s, r += (p - r) * o;
  }
  return { ctl: Math.round(a), atl: Math.round(r) };
}
function nt(e, t, n) {
  const a = (/* @__PURE__ */ new Date(O(n, 1) + "T00:00:00")).getTime(), r = e.filter((T) => T.start < a);
  if (!r.length) return null;
  const s = ra(r, t), { ctl: o, atl: i } = oa(s, n), p = (T) => a - T * 864e5, d = r.filter((T) => T.start >= p(56)), f = r.filter((T) => T.start >= p(42)), m = Math.round(f.reduce((T, L) => T + L.duration, 0) / 3600 / 6 * 10) / 10, u = Math.round(f.reduce((T, L) => T + ft(L, t).tss, 0) / 6), v = Math.round(Math.max(0, ...d.map((T) => (T.movingSeconds ?? T.duration) / 60))), b = Math.max(0, ...r.filter((T) => T.start >= p(120)).map((T) => T.best20minWatts ?? 0)), x = d.filter((T) => !ft(T, t).estimated).length;
  return {
    asOf: n,
    rides: r.length,
    recentRides: d.length,
    weeklyHours: m,
    weeklyTss: u,
    ctl: o,
    atl: i,
    longestMin: v,
    ftpEstimate: b > 100 ? Math.round(b * 0.95) : null,
    powerShare: d.length ? Math.round(x / d.length * 100) / 100 : 0
  };
}
const ia = (e) => e ? Math.max(-1.5, Math.min(2, (e.ctl - 45) / 15)) : 0;
function la(e, t) {
  if (!e || t > 5) return null;
  const n = Math.max(e.weeklyTss, e.ctl * 7, 150);
  return Math.round(n * 1.08 ** (t + 1));
}
function da(e, t) {
  return !e || t > 5 ? null : Math.round(Math.max(90, e.longestMin) * 1.12 ** (t + 1) / 5) * 5;
}
function ke(e) {
  var n;
  return ((n = e.events) != null && n.length ? e.events : e.event ? [e.event] : []).map((a, r) => ({ ...a, id: a.id || `ev-${r + 1}-${a.start}`, priority: a.priority ?? "A", end: a.end && a.end >= a.start ? a.end : a.start })).sort((a, r) => a.start.localeCompare(r.start));
}
const ca = (e) => ke(e).filter((t) => t.priority === "A");
function mt(e, t) {
  const n = ca(e);
  return n.find((a) => a.end >= t) ?? n.at(-1) ?? ke(e)[0];
}
const ua = (e, t) => ke(e).find((n) => n.end >= t);
function pa(e, t = !1) {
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
function fa(e, t) {
  const n = [];
  let a = V(e);
  const r = t.filter((s) => s.priority === "A" && s.end >= e);
  return r.forEach((s, o) => {
    const i = V(s.start), p = Math.max(0, Math.round(te(a, i) / 7));
    for (const [f, m] of pa(p, o > 0))
      for (let u = 1; u <= m; u++) {
        const v = f !== "taper" && u % 4 === 0 && !(f === "specialty" && u === m);
        n.push({ start: a, phase: f, phaseWeek: u, phaseWeeks: m, recovery: v, label: ha(f, u, m, v), eventId: s.id }), a = O(a, 7);
      }
    for (let f = i; f <= V(s.end); f = O(f, 7))
      n.some((m) => m.start === f) || n.push({ start: f, phase: "event", phaseWeek: 1, phaseWeeks: 1, recovery: !1, label: `${s.name} week`, eventId: s.id });
    a = O(V(s.end), 7);
    const d = r[o + 1];
    d && te(a, V(d.start)) >= 14 && (n.push({ start: a, phase: "base", phaseWeek: 1, phaseWeeks: 1, recovery: !0, label: `Recovery after ${s.name}`, eventId: d.id }), a = O(a, 7));
  }), n;
}
const gn = { base: "Base", build: "Build", specialty: "Specialty", taper: "Taper", event: "Race" }, ma = (e) => gn[e];
function ha(e, t, n, a) {
  return e === "taper" ? "Taper week" : `${gn[e]} ${t} of ${n}${a ? ", recovery" : ""}`;
}
const ce = (e, t) => e.weekOverrides[t] ?? e.availability;
function ga(e) {
  if (e.phase === "taper" || e.phase === "event") return 3;
  const t = e.phaseWeek - 1 - Math.floor((e.phaseWeek - 1) / 4), a = (e.phase === "base" ? 1.5 : e.phase === "build" ? 3 : 4.5) + t * (e.phase === "base" ? 0.6 : 0.8);
  return Math.min(9.5, e.recovery ? a - 1.5 : a);
}
function va(e) {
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
const vn = (e) => e.includes("overunder") ? { variant: "overunder" } : e.includes("climb") ? { variant: "climb" } : void 0;
let ba = 0;
const Ct = (e, t) => `${t}-${e}-${(++ba).toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
function Pe(e, t, n, a, r, s) {
  return { id: Ct(e, "ride"), date: e, plannedDate: e, kind: "ride", role: t, plannedRole: t, workout: J(n, a, r, s), status: "planned", locked: !1 };
}
function ya(e, t, n) {
  var F;
  const a = ce(t, e.start), r = [0, 1, 2, 3, 4, 5, 6].map((w) => O(e.start, w));
  if (e.phase === "event") return wa(e, t, r, a, ke(t).find((w) => w.id === e.eventId) ?? mt(t, e.start));
  let s = [0, 1, 2, 3, 4, 5, 6].filter((w) => a[w] >= 30);
  if (s.length === 7) {
    const w = s.reduce((I, H) => a[H] < a[I] ? H : I, 0);
    s = s.filter((I) => I !== w);
  }
  if (!s.length) return [];
  const o = e.recovery ? 0.65 : e.phase === "taper" ? 0.6 : 1, i = Math.max(1, Math.min(9.5, ga(e) + (e.phase === "taper" ? 0 : ia(t.baseline)))), p = s.reduce((w, I) => w + a[I], 0), d = s.filter((w) => w >= 5), f = d.length ? d : s, m = s.length >= 3 && Math.max(...f.map((w) => a[w])) >= 90 ? f.reduce((w, I) => a[I] > a[w] ? I : w) : -1;
  let u = e.recovery ? 0 : e.phase === "taper" ? 1 : 2;
  !e.recovery && (e.phase === "build" || e.phase === "specialty") && s.length >= 5 && p >= 420 && (u = 3), u = Math.min(u, s.filter((w) => w !== m).length);
  const v = [], b = s.filter((w) => w !== m && a[w] >= 45).sort((w, I) => x(I) - x(w));
  function x(w) {
    return a[w] - (m >= 0 && w === m + 1 ? 60 : 0) - (w === 0 ? 10 : 0);
  }
  for (const w of b) {
    if (v.length >= u) break;
    v.some((I) => Math.abs(I - w) === 1) || v.push(w);
  }
  v.sort((w, I) => w - I);
  const T = va(e), L = [], z = /* @__PURE__ */ new Map();
  if (v.forEach((w, I) => {
    var ue;
    const H = T[I % T.length], q = e.phase === "taper" ? 0 : ((ue = t.progress) == null ? void 0 : ue[H.zone]) ?? 0, U = Pe(r[w], "key", H.zone, Math.min(a[w], H.cap) * o, Math.max(1, Math.min(10, i + q)), H.opts);
    z.set(w, U);
  }), m >= 0) {
    const w = "endurance", I = e.phase === "base" ? 3 : e.phase === "build" ? 5 : 6;
    z.set(m, Pe(r[m], "long", w, Math.min(a[m], 300) * o, e.recovery ? 2 : Math.max(1, Math.min(10, I + (((F = t.progress) == null ? void 0 : F.endurance) ?? 0)))));
  }
  for (const w of s) {
    if (z.has(w)) continue;
    const I = v.includes(w - 1), H = (e.recovery || I) && I ? "recovery" : "endurance";
    z.set(w, Pe(r[w], H === "recovery" ? "recovery" : "easy", H, Math.min(a[w], 75) * o, 2));
  }
  const D = sa(e.phase, e.recovery, n), j = [], k = Yt(e.phase, e.phaseWeek % 2), C = (w) => {
    const I = z.get(w), H = a[w] - k.minutes;
    return v.includes(w) || w === m ? H >= 60 : H >= 0 || I !== void 0 && H >= -15;
  }, B = [...v, ...s.filter((w) => !v.includes(w) && w !== m), m];
  for (const w of B) {
    if (j.length >= D) break;
    w < 0 || !C(w) || v.includes(w + 1) || j.some((I) => Math.abs(I - w) <= 1) || j.push(w);
  }
  return j.forEach((w, I) => {
    const H = Yt(e.phase, I + e.phaseWeek % 2);
    L.push({ id: Ct(r[w], "str"), date: r[w], plannedDate: r[w], kind: "strength", role: "easy", strength: H, status: "planned", locked: !1 });
    const q = z.get(w);
    if (q != null && q.workout) {
      const U = a[w] - H.minutes;
      U < 30 ? z.delete(w) : U < q.workout.minutes && (q.workout = J(q.workout.zone, U, q.workout.level, vn(q.workout.id)));
    }
  }), [...z.values(), ...L].sort((w, I) => w.date.localeCompare(I.date));
}
function wa(e, t, n, a, r) {
  const s = [], { start: o, end: i } = r, p = (m) => a[m] >= 30, d = (m) => te(m, o), f = [1, 2].map((m) => n.findIndex((u) => d(u) === m)).find((m) => m >= 0 && p(m)) ?? -1;
  return n.forEach((m, u) => {
    if (m >= o && m <= i) {
      s.push(bn(r, m));
      return;
    }
    if (m > i || !p(u)) return;
    const v = Math.min(a[u], 60);
    u === f ? s.push(Pe(m, "opener", "endurance", 40, 2, { opener: !0 })) : d(m) === 3 && f !== u + 1 ? s.push(Pe(m, "key", "vo2", Math.min(v, 50), 2)) : d(m) >= 4 && s.push(Pe(m, "easy", "endurance", Math.min(v, 45), 2));
  }), s;
}
function bn(e, t) {
  const a = te(e.start, e.end) + 1 > 1 ? `${e.name}, day ${te(e.start, t) + 1}` : e.name;
  return { id: Ct(t, "evt"), date: t, plannedDate: t, kind: "event", role: "key", eventLabel: a, eventId: e.id, priority: e.priority, status: "planned", locked: !0 };
}
function ka(e, t, n) {
  let a = e;
  const r = (p) => p.kind === "ride" && !!p.workout && ["sweetspot", "threshold", "vo2", "anaerobic"].includes(p.workout.zone), s = (p) => a.filter((d) => d.date === p && d.kind === "ride"), o = (p, d, f, m) => {
    for (const u of s(p))
      m && !r(u) || (u.workout = J(d, Math.min(f, u.workout.minutes), d === "recovery" ? 1 : 2), u.role = d === "recovery" ? "recovery" : "easy");
  }, i = (p) => {
    a = a.filter((d) => !(d.date === p && d.kind === "strength"));
  };
  for (const p of ke(t).filter((d) => d.priority !== "A" && d.end >= n)) {
    for (let m = p.start; m <= p.end; m = O(m, 1))
      m < n || a.some((u) => u.date === m && u.kind === "event") || (a = a.filter((u) => !(u.date === m && (u.kind === "ride" || u.kind === "strength"))), a.push(bn(p, m)));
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
function $a(e, t, n) {
  if (n < 0) return;
  const a = e.filter((p) => p.kind === "ride" && p.workout && p.role !== "opener"), r = da(t.baseline, n), s = (p, d) => {
    const f = p.workout;
    d < f.minutes && (p.workout = J(f.zone, d, f.level, vn(f.id)));
  };
  if (r)
    for (const p of a) p.role === "long" && s(p, r);
  const o = la(t.baseline, n);
  if (!o) return;
  const i = () => a.reduce((p, d) => p + d.workout.tss, 0);
  for (const p of [["easy", "recovery", "long"], ["key"]]) {
    const d = i() - o;
    if (d <= 0) return;
    const f = a.filter((v) => p.includes(v.role)), m = f.reduce((v, b) => v + b.workout.tss, 0);
    if (!m) continue;
    const u = Math.max(0.45, 1 - d / m);
    for (const v of f) s(v, Math.max(v.role === "key" ? 45 : 30, Math.round(v.workout.minutes * u / 5) * 5));
  }
}
function yn(e, t) {
  const n = ke(e), a = fa(e.planStart, n), r = V(t);
  let s = [];
  for (const o of a) {
    if (o.start < r) continue;
    const i = n.find((f) => f.id === o.eventId), p = i ? Math.round(te(o.start, V(i.start)) / 7) : 99, d = ya(o, e, p).filter((f) => f.date >= t || f.kind === "event");
    e.baseline && o.phase !== "event" && $a(d, e, Math.round(te(V(e.baseline.asOf), o.start) / 7)), s.push(...d);
  }
  return s = ka(s, e, t), { weeks: a, items: s };
}
function Sa(e, t) {
  const { weeks: n, items: a } = yn(e, e.planStart > t ? e.planStart : t);
  return { version: 5, settings: e, weeks: n, items: a, checkIns: [], changes: [] };
}
function We(e, t) {
  const n = e.items.filter((o) => o.date < t || o.kind !== "event" && (o.locked || o.status === "done" || o.kind === "outside")), { weeks: a, items: r } = yn(e.settings, t), s = r.filter((o) => o.kind === "event" ? !n.some((i) => i.kind === "event" && i.date === o.date) : !n.some((i) => i.date === o.date && i.locked && (i.kind === o.kind || i.kind === "outside" && o.kind === "ride")));
  return { ...e, weeks: a, items: [...n, ...s].sort((o, i) => o.date.localeCompare(i.date)) };
}
const Ma = { id: "ev-otgg-2027", name: "Oregon Trail Gravel Grinder", start: "2027-07-07", end: "2027-07-11", miles: 300, climbPerDayFt: 4e3, priority: "A" }, _t = { name: "Stage race", start: "2027-06-11" }, jt = (e) => ({
  ftp: 280,
  // Mon off, Tue 75, Wed 60, Thu 75, Fri off, Sat 150, Sun 120 → 8 h max
  availability: [0, 75, 60, 75, 0, 150, 120],
  weekOverrides: {},
  // A neutral starting goal; first-time setup asks for the real one.
  events: [{ id: "ev-goal", name: "My goal event", start: O(e, 112), end: O(e, 112), miles: 0, climbPerDayFt: 0, priority: "A" }],
  planStart: e
}), fe = { classic: "Classic", cyclequest: "Pedalborne", pedalkin: "Spindlkin" };
function ht(e) {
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
const Ye = (e, t) => e.mode ?? ht(e).mode, Z = (e) => {
  if (e.kind === "strength") return e.strength.name;
  if (e.kind === "event") return e.eventLabel ?? "Event";
  if (e.kind === "outside") return `${e.actual.name} (${e.actual.minutes} min)`;
  const t = e.workout;
  return `${t.name} (${se[t.zone]}, ${t.minutes} min)`;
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
const De = (e, t) => e.items.filter((n) => n.date === t && (n.kind === "ride" || n.kind === "outside" || n.kind === "event") && n.status !== "skipped"), ge = (e, t) => De(e, t).some(Le), Ut = (e, t) => !e.locked && e.status === "planned" && e.date >= t && e.kind === "ride";
function ve(e, t, n, a) {
  const r = { itemId: t.id, date: t.date, before: n, after: Z(t), reason: a, at: Date.now() };
  return e.changes.unshift(r), e.changes.splice(60), r;
}
function Vt(e, t, n) {
  const a = Z(t);
  return t.workout = J("endurance", t.workout.minutes, 3), t.role = "easy", ve(e, t, a, n);
}
function Gt(e, t, n, a) {
  const r = e.items.find((f) => f.id === t);
  if (!r || r.date === n || r.status !== "planned" || r.kind === "event" || r.kind === "outside") return [];
  if (n < a) return [];
  const s = r.date, o = [], i = `${Z(r)} on ${G(s)}`, p = e.items.find((f) => f.date === n && f.kind === r.kind && f.status === "planned" && f.id !== t);
  if (p) {
    const f = `${Z(p)} on ${G(n)}`;
    p.date = s, o.push(ve(e, p, f, `Swapped to ${G(s)} to make room for your move.`));
  }
  r.date = n, r.locked = !0, o.push(ve(e, r, i, `You moved this to ${G(n)}.`)), ce(e.settings, V(n))[be(n)] === 0 && o.push(ve(e, r, Z(r), `Heads-up: ${G(n)} is one of your rest days. Coach kept it there because you chose it.`));
  const d = /* @__PURE__ */ new Set([V(s), V(n)]);
  return o.push(...Me(e, [...d], a)), o;
}
function gt(e, t, n, a, r = "You swapped this workout.") {
  const s = e.items.find((i) => i.id === t);
  if (!s || s.kind !== "ride" || s.status !== "planned") return [];
  const o = Z(s);
  return s.workout = n, s.role = ye(n.zone) ? "key" : "easy", s.locked = !0, [ve(e, s, o, r), ...Me(e, [V(s.date)], a)];
}
function Ta(e, t, n, a) {
  const r = e.items.find((s) => s.id === t);
  return r ? (r.status = n, n === "skipped" ? Me(e, [V(r.date)], a) : []) : [];
}
function Me(e, t, n) {
  const a = [];
  for (const r of t.sort()) {
    const s = [0, 1, 2, 3, 4, 5, 6].map((f) => O(r, f)), o = e.items.filter((f) => f.date >= r && f.date <= s[6]), i = e.items.filter((f) => f.plannedDate >= r && f.plannedDate <= s[6] && f.kind === "ride" && f.plannedRole === "key").length, p = o.filter((f) => f.kind !== "strength" && Le(f)), d = Math.max(i, p.filter((f) => f.locked || f.kind === "event" || f.kind === "outside" || f.status === "done").length);
    if (p.length > d) {
      const f = p.filter((m) => Ut(m, n)).sort((m, u) => u.date.localeCompare(m.date)).slice(0, p.length - d);
      for (const m of f) a.push(Vt(e, m, `This week already had ${d} hard session${d === 1 ? "" : "s"}, so this one became endurance.`));
    }
    for (let f = -1; f < 7; f++) {
      const m = O(r, f), u = O(m, 1);
      if (u < n || !ge(e, m) || !ge(e, u)) continue;
      const v = [...De(e, u), ...De(e, m)].find((x) => Le(x) && Ut(x, n));
      if (!v) continue;
      const b = Ea(e, v, s, n);
      a.push(b ?? Vt(e, v, "Changed to endurance so you don’t have two hard days in a row."));
    }
    for (const f of o.filter((m) => m.kind === "strength" && m.status === "planned" && m.date >= n))
      if (ge(e, O(f.date, 1))) {
        const m = "Heads-up: lifting the day before a hard ride can blunt it. Consider moving one of them.";
        e.changes.some((u) => u.itemId === f.id && u.reason === m && u.date === f.date) || a.push(ve(e, f, Z(f), m));
      }
  }
  return a;
}
function Ea(e, t, n, a) {
  const r = ce(e.settings, n[0]), s = t.workout.minutes, o = t.date;
  for (const i of n) {
    if (i < a || i === o || r[be(i)] < Math.min(s, 60)) continue;
    const p = De(e, i);
    if (p.some((u) => Le(u) || u.locked || u.status !== "planned" || u.kind !== "ride" || u.role === "long")) continue;
    const d = ce(e.settings, V(o))[be(o)];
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
function Ca(e, t, n) {
  var o, i;
  const a = e.items.find((p) => p.id === t);
  if (!a || a.status !== "missed" || a.kind === "event" || a.kind === "outside") return [];
  const r = a.kind === "ride" && Le({ ...a, status: "planned" }), s = ((o = a.workout) == null ? void 0 : o.minutes) ?? ((i = a.strength) == null ? void 0 : i.minutes) ?? 45;
  for (let p = 0; p < 7; p++) {
    const d = O(n, p);
    if (ce(e.settings, V(d))[be(d)] < Math.min(s, 45)) continue;
    if (a.kind === "strength") {
      if (e.items.some((u) => u.date === d && u.kind === "strength" && u.status === "planned") || ge(e, O(d, 1))) continue;
    } else if (ge(e, d) || De(e, d).some((u) => u.locked || u.status !== "planned") || r && (ge(e, O(d, -1)) || ge(e, O(d, 1)))) continue;
    const f = `${Z(a)} on ${G(a.date)} (missed)`, m = [];
    if (a.kind === "ride") for (const u of De(e, d)) {
      const v = Z(u);
      u.status = "skipped", m.push(ve(e, u, v, `Replaced by your rescheduled ${a.workout.name}.`));
    }
    return a.date = d, a.status = "planned", a.locked = !0, m.push(ve(e, a, f, `Rescheduled to ${G(d)}.`)), [...m, ...Me(e, [V(d)], n)];
  }
  return [];
}
function xa(e, t) {
  const n = e.filter((a) => a.date < t && a.restingHr).slice(-14).map((a) => a.restingHr);
  return n.length >= 3 ? n.reduce((a, r) => a + r, 0) / n.length : void 0;
}
function at(e, t = []) {
  let n = 0;
  const a = [], r = (i, p) => {
    n += i, a.push(p);
  };
  e.bodyBattery < 25 ? r(3, `Body Battery is very low (${e.bodyBattery})`) : e.bodyBattery < 45 && r(1, `Body Battery is low (${e.bodyBattery})`), e.sleepScore < 50 ? r(2, `Sleep score is poor (${e.sleepScore})`) : e.sleepScore < 65 && r(1, `Sleep score is fair (${e.sleepScore})`), e.hrvStatus === "poor" ? r(3, "HRV status is Poor") : e.hrvStatus === "low" ? r(2, "HRV status is Low") : e.hrvStatus === "unbalanced" && r(1, "HRV status is Unbalanced");
  const s = xa(t, e.date);
  s && e.restingHr && e.restingHr - s >= 7 ? r(2, `Resting HR is ${Math.round(e.restingHr - s)} bpm above your usual`) : s && e.restingHr && e.restingHr - s >= 4 && r(1, `Resting HR is a little high (+${Math.round(e.restingHr - s)})`), e.feel <= 1 ? r(3, "You feel awful") : e.feel === 2 && r(1, "You feel below par");
  const o = n >= 4 ? "red" : n >= 2 ? "yellow" : "green";
  return a.length || a.push("Everything looks normal"), { level: o, reasons: a, score: n };
}
function Xt(e, t) {
  if (!(e != null && e.workout) || e.status !== "planned" || t.level === "green" || e.locked) return null;
  const n = e.workout;
  return t.level === "red" ? n.zone === "recovery" ? null : { workout: J("recovery", Math.min(45, n.minutes), 1), why: "Several recovery signals are off. Swap to an easy spin today; Coach will keep the week balanced." } : ye(n.zone) ? { workout: J(n.zone, n.minutes, Math.max(1, n.level - 1.5)), why: "Some signals are a bit low. Same workout type, easier version." } : n.minutes > 60 ? { workout: J(n.zone, Math.max(45, n.minutes - 30), n.level), why: "Some signals are a bit low. Shorter ride today." } : null;
}
const Pa = { 1: 0.5, 2: 0.6, 3: 0.68, 4: 0.75, 5: 0.82, 6: 0.88, 7: 0.93, 8: 0.98, 9: 1.03, 10: 1.08 };
function wn(e, t, n, a, r) {
  const s = r ? Math.min(1.2, r / t) : n ? Math.min(1.2, n * 1.06 / t) : Pa[Math.round(a ?? 4)] ?? 0.75;
  return Math.round(e / 60 * s * s * 100);
}
function xt(e, t, n) {
  const a = wn(t.minutes, e.settings.ftp, t.avgPower, t.rpe, t.normalizedPower), r = {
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
    const d = Z(o), f = e.items.filter((v) => v.date === t.date && v.kind === "outside").reduce((v, b) => {
      var x;
      return v + (((x = b.actual) == null ? void 0 : x.tss) ?? 0);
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
  return e.changes.unshift(...s), s.push(...kn(e, t.date, n)), s.push(...Me(e, [V(t.date), V(i)], n)), s;
}
function kn(e, t, n) {
  const a = V(t), r = O(a, 6);
  if (r < n) return [];
  const s = e.items.filter((m) => m.date >= a && m.date <= r), o = e.items.filter((m) => m.plannedDate >= a && m.plannedDate <= r && m.kind === "ride" && m.workout && m.plannedRole).reduce((m, u) => m + u.workout.tss, 0);
  if (o < 60) return [];
  const i = s.filter((m) => m.status === "done").reduce((m, u) => {
    var v, b;
    return m + (((v = u.actual) == null ? void 0 : v.tss) ?? ((b = u.workout) == null ? void 0 : b.tss) ?? 0);
  }, 0), p = () => s.filter((m) => m.kind === "ride" && m.status === "planned" && m.date >= n).reduce((m, u) => {
    var v;
    return m + (((v = u.workout) == null ? void 0 : v.tss) ?? 0);
  }, 0), d = [], f = s.filter((m) => m.kind === "ride" && m.status === "planned" && !m.locked && m.date > n && m.workout && ye(m.workout.zone)).sort((m, u) => m.date.localeCompare(u.date));
  for (const m of f) {
    if (i + p() - o * 1.2 <= 0) break;
    const v = Z(m);
    m.workout = J("endurance", Math.min(m.workout.minutes, 60), 2), m.role = "easy";
    const b = {
      itemId: m.id,
      date: m.date,
      before: v,
      after: Z(m),
      reason: `You’ve ridden more than planned this week (${Math.round(i)} TSS done), so Coach eased this to keep the week manageable.`,
      at: Date.now()
    };
    e.changes.unshift(b), d.push(b);
  }
  return d;
}
const Aa = ["classic", "survival", "cyclequest", "pedalkin", "wattbound"], Ra = { classic: "Classic ride", survival: "Survival ride", cyclequest: "Pedalborne ride", pedalkin: "Spindlkin ride", wattbound: "Wattbound raid" };
function La(e, t, n) {
  const a = [], r = O(n, -21), s = [...t].filter(Boolean).sort((o, i) => o.start - i.start || i.elapsed - o.elapsed);
  for (const o of s) {
    if (!o || !Number.isFinite(o.start) || !(o.elapsed >= 600)) continue;
    const i = He(new Date(o.start));
    if (i < r || i > n) continue;
    const p = Aa.includes(o.mode) ? o.mode : "classic", d = o.elapsed / 60, f = e.items.find((m) => {
      var u;
      return ((u = m.actual) == null ? void 0 : u.startedAt) && Math.abs(m.actual.startedAt - o.start) < 15 * 6e4;
    });
    if (f) {
      f.kind === "outside" && f.actual && d > f.actual.minutes + 1 && a.push(...Da(e, f, d, o, n));
      continue;
    }
    a.push(...xt(e, {
      date: i,
      minutes: d,
      avgPower: o.avgPower ?? void 0,
      normalizedPower: o.np ?? void 0,
      rpe: o.avgPower || o.np ? void 0 : 4,
      name: o.name || Ra[p] || "Ride Breakaway ride",
      source: p,
      startedAt: o.start
    }, n));
  }
  return a;
}
function Da(e, t, n, a, r) {
  const s = t.actual, o = wn(n, e.settings.ftp, a.avgPower ?? void 0, a.avgPower || a.np ? void 0 : 4, a.np ?? void 0);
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
  return i.push(...kn(e, t.date, r)), i;
}
const Ia = "breakaway.ride-log.v1";
function Na(e) {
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
function Ba(e, t, n) {
  const a = [], r = O(n, -21);
  for (const s of t) {
    if (!s || s.moving < 600 || !Number.isFinite(s.start)) continue;
    const o = He(new Date(s.start));
    o < r || o > n || e.items.some((i) => {
      var p;
      return ((p = i.actual) == null ? void 0 : p.startedAt) && Math.abs(i.actual.startedAt - s.start) < 15 * 6e4;
    }) || a.push(...xt(e, {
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
function Fa(e, t) {
  const n = [];
  for (const a of e.items)
    a.status === "planned" && a.date < t && (a.kind === "ride" || a.kind === "strength") && (a.status = "missed", n.push(a));
  return n;
}
const $n = { recovery: 1.5, endurance: 2, tempo: 2.5, sweetspot: 3, threshold: 3.5, vo2: 4, anaerobic: 4 }, Wa = {
  recovery: [],
  endurance: ["tempo"],
  tempo: ["sweetspot", "endurance"],
  sweetspot: ["tempo", "threshold"],
  threshold: ["sweetspot", "vo2"],
  vo2: ["threshold", "anaerobic"],
  anaerobic: ["vo2"]
}, Ue = 3, Ha = 28, qa = 2, he = (e) => {
  var t;
  return !!((t = e.workout) != null && t.id.startsWith("ramp"));
}, Xe = (e, t, n) => Math.max(t, Math.min(n, e));
function vt(e, t, n, a) {
  const r = { itemId: t.id, date: t.date, before: n, after: Z(t), reason: a, at: Date.now() };
  return e.changes.unshift(r), e.changes.splice(60), r;
}
function Zt(e, t, n, a, r = 0.4) {
  var p;
  const s = (p = e.settings).progress ?? (p.progress = {}), o = {}, i = (d, f) => {
    const m = s[d] ?? 0, u = Xe(Math.round((m + f) * 100) / 100, -Ue, Ue);
    u !== m && (s[d] = u, o[d] = u - m);
  };
  if (n) {
    i(t, n);
    for (const d of Wa[t]) i(d, n * r);
  }
  return Sn(e, o, a), o;
}
function Sn(e, t, n) {
  for (const a of e.items) {
    if (a.kind !== "ride" || !a.workout || a.locked || a.status !== "planned" || a.date <= n || he(a) || a.role === "opener") continue;
    const r = t[a.workout.zone];
    if (!r) continue;
    const s = a.workout, o = s.id.includes("overunder") ? "overunder" : s.id.includes("climb") ? "climb" : "standard";
    a.workout = J(s.zone, s.minutes, Xe(s.level + r, 1, 10), { variant: o });
  }
}
function bt(e, t, n, a, r, s = "endurance") {
  const o = [];
  for (const i of e.items) {
    if (i.kind !== "ride" || !i.workout || i.locked || i.status !== "planned" || he(i) || i.date <= t || i.date < a || te(t, i.date) > n || !ye(i.workout.zone)) continue;
    const p = Z(i);
    i.workout = J(s, Math.min(i.workout.minutes, s === "recovery" ? 45 : 60), s === "recovery" ? 1 : 2), i.role = s === "recovery" ? "recovery" : "easy", o.push(vt(e, i, p, r));
  }
  return o;
}
function za(e, t) {
  return e.items.filter((n) => {
    var a;
    return ((a = n.feedback) == null ? void 0 : a.rating) === "failed" && n.feedback.reason !== "other" && n.date <= t && te(n.date, t) < Ha;
  });
}
function Oa(e, t, n, a) {
  const r = e.items.find((T) => T.id === t), s = { changes: [], levels: {}, reassessed: !1, message: "" };
  if (!r || !r.workout) return s;
  r.feedback = { ...n, at: Date.now() };
  const o = r.workout.zone, i = se[o];
  if (he(r)) return { ...s, message: "Thanks. Your ramp test is saved." };
  if (n.rating !== "failed") {
    const T = $n[o];
    if (!ye(o) && o !== "tempo" && n.rating >= 4) {
      const j = bt(e, r.date, 2, a, `Your ${i.toLowerCase()} ride felt ${n.rating === 5 ? "all out" : "very hard"}, a sign of fatigue. Coach eased your next hard day.`);
      return { changes: j, levels: {}, reassessed: !1, message: j.length ? "That should have felt easy, so Coach eased your next hard day." : "Noted. If easy rides keep feeling hard, take an extra rest day." };
    }
    const L = Xe((T - n.rating) * 0.35, -0.7, 0.7), z = Zt(e, o, Math.round(L * 100) / 100, a), D = L > 0.05 ? `Your ${i} workouts will get a little harder.` : L < -0.05 ? `Your ${i} workouts will ease back a little.` : `Right on target. Your ${i} workouts stay on track.`;
    return { changes: [], levels: z, reassessed: !1, message: D };
  }
  const p = n.reason ?? "too-hard", f = Zt(e, o, p === "too-hard" ? -1 : p === "other" ? 0 : -0.3, a, 0.5), m = bt(e, r.date, 2, a, `After a missed ${i.toLowerCase()} workout, Coach gave you an easier day to recover.`, p === "too-hard" ? "endurance" : "recovery");
  let u = !1;
  const v = za(e, a), b = e.settings.reassess && te(e.settings.reassess.since, a) < 14;
  v.length >= qa && !b && (m.push(...Ya(e, a)), u = !0);
  const x = u ? `That's ${v.length} workouts you couldn't finish in the last four weeks, so Coach is reassessing: easier days first, lower levels, then a ramp test to check your FTP.` : p === "too-hard" ? `Coach lowered your ${i} level so the next one is achievable.` : p === "other" ? "Noted. Nothing changes for one-off problems." : "Rest up. Coach eased the next couple of days.";
  return { changes: m, levels: f, reassessed: u, message: x };
}
function Ya(e, t) {
  var o, i;
  const n = bt(e, O(t, -1), 3, t, "Coach is reassessing after repeated missed workouts: three easier days first.", "recovery"), a = (o = e.settings).progress ?? (o.progress = {}), r = {};
  for (const p of Object.keys($n)) {
    const d = a[p] ?? 0;
    a[p] = Xe(d - 0.7, -Ue, Ue), r[p] = a[p] - d;
  }
  Sn(e, r, t);
  const s = Mn(e, O(t, 3), t, "Coach scheduled a ramp test to re-check your FTP after repeated missed workouts.");
  return e.settings.reassess = { since: t, rampId: (i = s.item) == null ? void 0 : i.id }, n.push(...s.changes), n;
}
function _a() {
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
function Mn(e, t, n, a = "You scheduled a ramp test.") {
  const r = [];
  for (let s = 0; s < 10; s++) {
    const o = O(t < n ? n : t, s);
    if (ce(e.settings, V(o))[be(o)] < 30) continue;
    const i = e.items.filter((d) => d.date === o && d.status === "planned");
    if (i.some((d) => d.kind === "event" || d.locked) || e.items.some((d) => d.kind === "event" && Math.abs(te(d.date, o)) <= 1)) continue;
    for (const d of i.filter((f) => f.kind === "ride")) {
      const f = Z(d);
      d.status = "skipped", r.push(vt(e, d, f, `Replaced by a ramp test on ${G(o)}.`));
    }
    const p = {
      id: `ramp-${o}-${Math.random().toString(36).slice(2, 6)}`,
      date: o,
      plannedDate: o,
      kind: "ride",
      role: "key",
      workout: _a(),
      status: "planned",
      locked: !0
    };
    return e.items.push(p), e.items.sort((d, f) => d.date.localeCompare(f.date)), r.push(vt(e, p, "Ramp test", a)), r.push(...Me(e, [V(o)], n)), { item: p, changes: r };
  }
  return { changes: r };
}
const Kt = (e) => Math.round(e * 0.75);
function ja(e, t) {
  return e.items.filter((n) => n.kind === "ride" && n.workout && n.status === "done" && !n.feedback && n.date <= t && te(n.date, t) <= 3);
}
const Pt = (e) => "repeat" in e;
function Ua(e) {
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
function Va(e) {
  const t = e.trim().toLowerCase().replace(/watts?|w\b/g, "").replace(/ftp/g, "").trim(), n = t.match(/^(\d+(?:\.\d+)?) ?%?(?: ?(?:-|–|—|to) ?(\d+(?:\.\d+)?) ?%?)?$/);
  if (!n) return null;
  const a = t.includes("%") ? "pct" : "w", r = Number(n[1]), s = n[2] !== void 0 ? Number(n[2]) : void 0, [o, i] = s === void 0 ? [r, void 0] : [Math.min(r, s), Math.max(r, s)], p = a === "pct" ? 300 : 2e3;
  return !(o > 0) || o > p || i !== void 0 && i > p ? null : i === void 0 || i === o ? { lo: o, unit: a } : { lo: o, hi: i, unit: a };
}
const yt = (e) => {
  const t = Math.floor(e / 3600), n = Math.floor(e % 3600 / 60), a = e % 60;
  return t ? `${t}:${String(n).padStart(2, "0")}:${String(a).padStart(2, "0")}` : `${n}:${String(a).padStart(2, "0")}`;
}, wt = (e) => {
  const t = e.unit === "pct" ? "%" : " W";
  return e.hi !== void 0 ? `${e.lo}–${e.hi}${t}` : `${e.lo}${t}`;
};
function At(e) {
  const t = [];
  for (const n of e)
    if (Pt(n)) for (let a = 0; a < Math.max(1, Math.min(50, Math.round(n.repeat))); a++) t.push(...n.steps);
    else t.push(n);
  return t;
}
function Ga(e, t, n) {
  const a = e.filter((s) => s.sec >= 60).reduce((s, o) => Math.max(s, o.start, o.end ?? 0), 0) || t, r = a < 0.56 ? "recovery" : a < 0.76 ? "endurance" : a < 0.88 ? "tempo" : a < 0.95 ? "sweetspot" : a < 1.06 ? "threshold" : a < 1.2 ? "vo2" : "anaerobic";
  return r === "recovery" && n >= 75 ? "endurance" : r;
}
function Ve(e, t) {
  const n = (d, f) => Math.round((f === "pct" ? d / 100 : d / t) * 1e3) / 1e3, a = At(e.blocks).map((d) => {
    const f = n(d.lo, d.unit);
    if (d.hi === void 0) return { sec: d.sec, start: f };
    const m = n(d.hi, d.unit);
    return d.ramp ? { sec: d.sec, start: f, end: m } : { sec: d.sec, start: Math.round((f + m) / 2 * 1e3) / 1e3, range: [f, m] };
  }), r = Ge(a), s = Math.round(r.seconds / 60), o = Ga(a, r.if, s), i = e.blocks.filter(Pt), p = i.length ? i.map((d) => `${d.repeat} × (${d.steps.map((f) => `${yt(f.sec)} at ${wt(f)}`).join(", ")})`).join(", then ") : e.blocks.length === 1 ? `${yt(e.blocks[0].sec)} at ${wt(e.blocks[0])}` : `${e.blocks.length} blocks`;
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
function Xa(e) {
  if (!e.name.trim()) return "Give your workout a name.";
  const t = At(e.blocks);
  if (!t.length) return "Add at least one step.";
  const n = t.reduce((a, r) => a + r.sec, 0);
  return n < 300 ? "Make the workout at least 5 minutes long." : n > 8 * 3600 ? "Keep the workout under 8 hours." : "";
}
const kt = (e, t) => e.items.find((n) => n.date === t && n.kind === "ride" && n.status === "planned");
function Za(e, t, n, a, r) {
  const s = Ve(t, e.settings.ftp), o = kt(e, n);
  if (r === "replace" && o) return gt(e, o.id, s, a, "You put your own workout on this day.");
  const i = ye(s.zone) ? "key" : s.minutes >= 150 ? "long" : "easy", p = { id: `${n}-custom-${Date.now().toString(36)}`, date: n, plannedDate: n, kind: "ride", role: i, workout: s, status: "planned", locked: !0 };
  e.items.push(p);
  const d = { itemId: p.id, date: n, before: "Nothing planned", after: Z(p), reason: "You added your own workout.", at: Date.now() };
  return e.changes.unshift(d), e.changes.splice(60), [d, ...Me(e, [V(n)], a)];
}
function Ka(e, t, n) {
  var r;
  let a = 0;
  for (const s of e.items)
    s.kind === "ride" && s.status === "planned" && s.date >= n && ((r = s.workout) == null ? void 0 : r.sourceId) === t.id && (s.workout = Ve(t, e.settings.ftp), a++);
  return a;
}
const Tn = "breakaway.coach5.state", Ja = "breakaway.coach.profile.v1", En = (e) => {
  try {
    return JSON.parse(localStorage.getItem(e) || "null");
  } catch {
    return null;
  }
};
function Qa(e) {
  var n;
  const t = En(Tn);
  if (!(t && t.version === 5 && Array.isArray(t.items) && t.settings && xe(t.settings.planStart))) return null;
  if (t.checkIns ?? (t.checkIns = []), t.changes ?? (t.changes = []), (n = t.settings).weekOverrides ?? (n.weekOverrides = {}), !Array.isArray(t.settings.events)) {
    const a = t.settings.event, r = (a == null ? void 0 : a.name) === _t.name && a.start === _t.start;
    if (t.settings.events = a ? [r ? { ...Ma } : { ...a, id: a.id ?? "ev-1", priority: a.priority ?? "A" }] : [], delete t.settings.event, r) return We(t, e);
  }
  return t;
}
function es() {
  const e = En(Ja);
  return e && typeof e.ftp == "number" && e.ftp >= 80 && e.ftp <= 550 ? Math.round(e.ftp) : void 0;
}
function Jt(e, t) {
  return Sa({ ...e, planStart: t }, t);
}
function ts(e) {
  try {
    return localStorage.setItem(Tn, JSON.stringify(e)), !0;
  } catch {
    return !1;
  }
}
const Ie = (e) => typeof e == "number" && Number.isFinite(e), qe = (e) => {
  if (e == null || e === "") return null;
  const t = Number(e);
  return Ie(t) ? t : null;
}, K = (e, t = 1e8) => {
  const n = qe(e);
  return n !== null && n >= 0 && n <= t ? n : null;
}, oe = (e, t = 1e8) => {
  const n = qe(e);
  return n !== null && n > 0 && n <= t ? n : null;
}, Ze = (e) => {
  if (e instanceof Date) return Number.isFinite(e.getTime()) ? e.getTime() : null;
  if (typeof e == "number") return Number.isFinite(e) && e > 1e11 ? e : null;
  if (typeof e != "string" || !e.trim()) return null;
  const t = Date.parse(e);
  return Number.isFinite(t) ? t : null;
};
function Qt(...e) {
  for (const t of e) {
    const n = qe(t);
    if (n !== null) return n;
  }
  return null;
}
function Rt(e) {
  const t = String(e ?? "").trim().toLowerCase().replace(/[\s_-]/g, "");
  return ["ride", "cycling", "biking", "2", "virtualride", "virtualcycling", "ebikeride", "mountainbikeride", "gravelride", "handcycle", "velomobile", "e-mountainbikeride", "emtbride"].includes(t);
}
function ns(e) {
  return typeof e == "string" && e.trim() ? e.trim().slice(0, 120) : "Cycling activity";
}
function as(e) {
  const t = K(e.weightedPower, 2500), n = oe(e.duration, 7 * 86400), a = Ze(e.start);
  if (a === null || a < 9466848e5 || a > Date.now() + 864e5 || n === null || n < 60) throw Error("Invalid ride date or duration.");
  if (!["FIT", "TCX", "GPX", "CSV", "API"].includes(e.source)) throw Error("Unknown recording format.");
  const r = K(e.avgPower, 2500), s = K(e.avgHeartRate, 240), o = K(e.avgCadence, 250), i = K(e.best20minWatts, 2e3), p = K(e.distanceMeters, 1e7), d = K(e.elevationMeters, 1e5), f = oe(e.movingSeconds, 7 * 86400);
  return {
    key: e.stravaId ? "strava:" + e.stravaId : "ride:" + Math.round(a / 1e3) + ":" + Math.round(n),
    stravaId: e.stravaId ? String(e.stravaId).slice(0, 30) : null,
    name: ns(e.name),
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
  return as({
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
function Cn(e) {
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
function ss(e, t = "Activity.fit", n, a = null) {
  var k;
  const r = e.sessions || e.sessionMesgs || (e.session ? [e.session] : []), s = Array.isArray(r) ? r[0] : null;
  if (!s) throw Error("FIT activity has no session.");
  const o = s.sport ?? e.sport ?? ((k = e.file_id) == null ? void 0 : k.sport);
  if (!Rt(o)) throw Error("Not a cycling activity.");
  const i = e.records || e.recordMesgs || [], p = Array.isArray(i) ? i : [];
  if (p.length > 16e4) throw Error("FIT activity has too many samples.");
  const d = Ee(s, "start_time", "startTime") ?? Ee(e, "start_time", "startTime") ?? (p.length ? Ee(p[0], "timestamp") : null), f = Ee(s, "timestamp") ?? (p.length ? Ee(p[p.length - 1], "timestamp") : null), m = Qt(s.total_elapsed_time, s.totalElapsedTime, s.total_timer_time, s.totalTimerTime), u = m && m > 0 ? m : d !== null && f !== null ? (f - d) / 1e3 : 0, v = p.map((C) => ({ t: Ee(C, "timestamp") ?? NaN, power: Qt(C.power, C.watts) ?? NaN })).filter((C) => Ie(C.t));
  let b = 0, x = 0, T = 0, L = 0, z = 0, D = 0;
  for (const C of p) {
    const B = K(C.power ?? C.watts, 2500);
    B !== null && (b += B, x++);
    const F = oe(C.heart_rate ?? C.heartRate, 240);
    F !== null && (T += F, L++);
    const w = oe(C.cadence, 250);
    w !== null && (z += w, D++);
  }
  const j = String(s.sub_sport ?? s.subSport ?? "").toLowerCase();
  return Ke("FIT", {
    name: n || t,
    start: d ?? 0,
    duration: u,
    stravaId: a,
    indoor: /indoor|virtual|trainer/.test(j),
    movingSeconds: oe(s.total_timer_time ?? s.totalTimerTime, 7 * 86400),
    distanceMeters: K(s.total_distance ?? s.totalDistance, 1e7),
    elevationMeters: K(s.total_ascent ?? s.totalAscent, 1e5),
    avgPower: K(s.avg_power ?? s.avgPower, 2500) ?? (x ? b / x : null),
    avgHeartRate: oe(s.avg_heart_rate ?? s.avgHeartRate, 240) ?? (L ? T / L : null),
    avgCadence: oe(s.avg_cadence ?? s.avgCadence, 250) ?? (D ? z / D : null),
    best20minWatts: Cn(v)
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
function rs(e, ...t) {
  const n = me(e, ...t);
  return n ? Ze(n) : null;
}
const en = (e) => e === null ? null : qe(e);
function os(e, t) {
  if (e.lat === null || e.lon === null || t.lat === null || t.lon === null) return 0;
  const n = Math.PI / 180, a = (t.lat - e.lat) * n, r = (t.lon - e.lon) * n, s = Math.sin(a / 2) ** 2 + Math.cos(e.lat * n) * Math.cos(t.lat * n) * Math.sin(r / 2) ** 2;
  return 12742e3 * Math.asin(Math.min(1, Math.sqrt(s)));
}
function is(e, t = "Activity.gpx", n, a = null) {
  var z;
  if (/<!DOCTYPE|<!ENTITY/i.test(e)) throw Error("XML DTD or entity declarations are not supported.");
  const r = new DOMParser().parseFromString(e, "application/xml");
  if (!r.documentElement || _e(r.documentElement, "parsererror").length) throw Error("Invalid activity XML.");
  const s = /\.tcx$/i.test(t), o = _e(r.documentElement, s ? "Trackpoint" : "trkpt");
  if (o.length < 2 || o.length > 16e4) throw Error("Activity needs timestamped ride samples.");
  if (s) {
    const D = _e(r.documentElement, "Activity");
    if (D.length !== 1 || !Rt(D[0].getAttribute("Sport"))) throw Error("Not a single cycling TCX activity.");
  }
  const i = [];
  for (const D of o) {
    const j = rs(D, s ? "Time" : "time");
    if (j === null) continue;
    const k = s ? _e(D, "Position")[0] : null;
    i.push({
      t: j,
      hr: oe(me(D, "HeartRateBpm", "Value", "hr"), 240),
      power: K(me(D, "Watts", "watts", "PowerInWatts", "power"), 2500) ?? NaN,
      cad: oe(me(D, "Cadence", "cad", "RunCadence"), 250),
      ele: qe(me(D, "AltitudeMeters", "ele")),
      distance: K(me(D, "DistanceMeters", "distance"), 1e7),
      lat: en(s ? k ? me(k, "LatitudeDegrees") : null : D.getAttribute("lat")),
      lon: en(s ? k ? me(k, "LongitudeDegrees") : null : D.getAttribute("lon"))
    });
  }
  if (i.length < 2) throw Error("No timestamped GPS/trackpoint data.");
  i.sort((D, j) => D.t - j.t);
  let p = 0, d = 0;
  for (let D = 1; D < i.length; D++) {
    const j = i[D - 1], k = i[D], C = k.distance !== null && j.distance !== null && k.distance >= j.distance ? k.distance - j.distance : os(j, k);
    C >= 0 && C < 5e3 && (p += C), j.ele !== null && k.ele !== null && k.ele > j.ele && k.ele - j.ele < 200 && (d += k.ele - j.ele);
  }
  const f = (i[i.length - 1].t - i[0].t) / 1e3;
  let m = 0, u = 0, v = 0, b = 0, x = 0, T = 0;
  for (const D of i)
    Ie(D.power) && (m += D.power, u++), D.hr !== null && (v += D.hr, b++), D.cad !== null && (x += D.cad, T++);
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
    avgHeartRate: b ? v / b : null,
    avgCadence: T ? x / T : null,
    best20minWatts: Cn(i.filter((D) => Ie(D.power)).map((D) => ({ t: D.t, power: D.power })))
  });
}
function ls(e, t = 1e5) {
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
function ds(e) {
  const t = ls(e), n = (t.shift() || []).map((s) => s.toLowerCase().replace(/\s/g, "").replace(/[^a-z0-9]/g, "")), a = (s, ...o) => {
    for (const i of o) {
      const p = n.indexOf(i);
      if (p >= 0) return s[p] || "";
    }
    return "";
  }, r = [];
  for (const s of t) {
    if (!Rt(a(s, "activitytype", "type", "sporttype"))) continue;
    const o = Ze(a(s, "activitydate", "startdate", "startdatetime"));
    if (o === null) continue;
    const i = oe(a(s, "elapsedtime", "movingtime"), 7 * 86400);
    if (i !== null)
      try {
        const p = a(s, "activityid") || null, d = a(s, "filename") || null, f = Ke("CSV", {
          name: a(s, "activityname", "name") || "Ride",
          start: o,
          duration: i,
          stravaId: p,
          indoor: /virtual/.test(a(s, "activitytype", "type").toLowerCase()),
          movingSeconds: oe(a(s, "movingtime"), 7 * 86400),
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
function cs(e, t) {
  if (e.stravaId && t.stravaId && e.stravaId === t.stravaId) return !0;
  const n = Math.min(300, Math.max(90, Math.min(e.duration, t.duration) * 0.07));
  return Math.abs(e.start - t.start) > 12e4 || Math.abs(e.duration - t.duration) > n ? !1 : e.distanceMeters !== null && t.distanceMeters !== null ? Math.abs(e.distanceMeters - t.distanceMeters) <= Math.max(500, Math.min(e.distanceMeters, t.distanceMeters) * 0.08) : !0;
}
const tn = (e) => ({ FIT: 4, TCX: 3, API: 2.5, GPX: 2, CSV: 1 })[e];
function us(e, t) {
  const n = (o) => [o.avgPower, o.best20minWatts, o.avgHeartRate, o.avgCadence, o.distanceMeters, o.elevationMeters].filter((i) => i !== null).length, a = n(t) > n(e) || n(t) === n(e) && tn(t.source) > tn(e.source), r = a ? t : e, s = a ? e : t;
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
function $t(e, t) {
  const n = [...e];
  let a = 0, r = 0, s = 0;
  for (const o of t) {
    const i = n.findIndex((p) => cs(p, o));
    if (i >= 0) {
      s++;
      const p = us(n[i], o);
      JSON.stringify(p) !== JSON.stringify(n[i]) && (n[i] = p, r++);
    } else
      n.push(o), a++;
  }
  return n.sort((o, i) => i.start - o.start), { rides: n, added: a, updated: r, duplicates: s };
}
let ps = "/coach-fit-decoder.js";
const fs = "breakaway-coach5-history", Ne = "rides", ms = 1, xn = 600 * 1024 * 1024, Ae = 32 * 1024 * 1024, nn = 32 * 1024 * 1024, St = 1e4, Mt = new TextDecoder("utf-8", { fatal: !1 });
function Pn() {
  return new Promise((e, t) => {
    if (!("indexedDB" in window)) {
      t(Error("This browser does not support local history storage."));
      return;
    }
    const n = indexedDB.open(fs, ms);
    n.onupgradeneeded = () => {
      n.result.objectStoreNames.contains(Ne) || n.result.createObjectStore(Ne, { keyPath: "key" });
    }, n.onsuccess = () => e(n.result), n.onerror = () => t(n.error || Error("Could not open local history database."));
  });
}
async function st() {
  const e = await Pn();
  try {
    return await new Promise((t, n) => {
      const a = e.transaction(Ne, "readonly"), r = a.objectStore(Ne).getAll();
      r.onsuccess = () => t(r.result.sort((s, o) => o.start - s.start)), r.onerror = () => n(r.error || Error("Could not read history."));
    });
  } finally {
    e.close();
  }
}
async function an(e) {
  if (!e.length) return;
  if (e.length > 15e3) throw Error("Local activity limit reached. Contact support before importing more rides.");
  const t = await Pn();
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
function le(e, t) {
  if (t < 0 || t + 2 > e.byteLength) throw Error("Truncated ZIP file.");
  return e.getUint16(t, !0);
}
function pe(e, t) {
  if (t < 0 || t + 4 > e.byteLength) throw Error("Truncated ZIP file.");
  return e.getUint32(t, !0);
}
function hs(e) {
  if (e.byteLength > xn) throw Error("This archive exceeds the 600 MB preview limit. Import smaller batches of FIT, TCX, or GPX files.");
  const t = new DataView(e.buffer, e.byteOffset, e.byteLength);
  let n = -1;
  for (let p = e.length - 22; p >= Math.max(0, e.length - 22 - 65535); p--)
    if (pe(t, p) === 101010256 && p + 22 + le(t, p + 20) <= e.length) {
      n = p;
      break;
    }
  if (n < 0) throw Error("Not a valid ZIP archive or its directory is missing.");
  const a = le(t, n + 10), r = pe(t, n + 12), s = pe(t, n + 16);
  if (a === 65535 || s === 4294967295 || r === 4294967295 || le(t, n + 4) !== 0) throw Error("Multi-disk or ZIP64 archives are not supported in this preview.");
  if (a > St || s + r > e.length) throw Error("ZIP directory exceeds safe limits.");
  const o = [];
  let i = s;
  for (let p = 0; p < a; p++) {
    if (pe(t, i) !== 33639248) throw Error("Invalid ZIP directory entry.");
    const d = le(t, i + 8), f = le(t, i + 10), m = pe(t, i + 16), u = pe(t, i + 20), v = pe(t, i + 24), b = le(t, i + 28), x = le(t, i + 30), T = le(t, i + 32), L = pe(t, i + 42), z = i + 46 + b + x + T;
    if (z > e.length) throw Error("Truncated ZIP entry.");
    const D = Mt.decode(e.subarray(i + 46, i + 46 + b));
    if (i = z, L === 4294967295) continue;
    if (pe(t, L) !== 67324752) throw Error("Invalid ZIP member offset.");
    const j = L + 30 + le(t, L + 26) + le(t, L + 28);
    if (j + u > e.length) throw Error("Truncated ZIP member data.");
    o.push({ name: D, compressed: u, expanded: v, method: f, crc: m, start: j, encrypted: !!(d & 1) });
  }
  return o;
}
const gs = (() => {
  const e = new Uint32Array(256);
  for (let t = 0; t < 256; t++) {
    let n = t;
    for (let a = 0; a < 8; a++) n = n & 1 ? 3988292384 ^ n >>> 1 : n >>> 1;
    e[t] = n >>> 0;
  }
  return e;
})();
function vs(e) {
  let t = 4294967295;
  for (const n of e) t = gs[(t ^ n) & 255] ^ t >>> 8;
  return (t ^ 4294967295) >>> 0;
}
async function An(e, t, n) {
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
async function sn(e, t) {
  if (t.encrypted) throw Error("Encrypted archive entries are unsupported.");
  if (t.expanded > Ae) throw Error("Activity is larger than the 32 MB per-file limit.");
  if (t.method !== 0 && t.method !== 8) throw Error("Unsupported ZIP compression method: " + t.method);
  const n = e.subarray(t.start, t.start + t.compressed), a = t.method === 0 ? new Uint8Array(n) : await An(n, "deflate-raw", Ae);
  if (a.length !== t.expanded || vs(a) !== t.crc) throw Error("ZIP member failed integrity verification.");
  return a;
}
const rn = (e) => /\.(fit|tcx|gpx)(\.gz)?$/i.test(e), on = (e) => /(^|\/)activities\.csv$/i.test(e), Fe = (e) => e.trim().replace(/\\/g, "/").replace(/^\.?\//, "").toLowerCase(), bs = () => new Promise((e) => setTimeout(e, 0));
async function ys(e, t) {
  return /\.gz$/i.test(e) ? An(t, "gzip", Ae) : t;
}
async function ws(e, t = () => {
}) {
  if (!e.length) throw Error("Choose an activity archive or individual ride files.");
  if (e.length > St) throw Error("Select fewer than 10,000 files at a time.");
  const n = [], a = [];
  let r = 0;
  for (const b of e)
    if (/\.zip$/i.test(b.name)) {
      if (r++, b.size > xn) throw Error("This ZIP archive exceeds the 600 MB preview limit.");
      const x = new Uint8Array(await b.arrayBuffer());
      for (const T of hs(x)) {
        const L = Fe(T.name);
        on(L) && T.expanded <= nn ? a.push({ name: T.name, bytes: () => sn(x, T) }) : rn(L) && /(^|\/)activities\//i.test(L) && T.expanded <= Ae && n.push({ name: T.name, bytes: () => sn(x, T) });
      }
    } else on(b.name) && b.size <= nn ? a.push({ name: b.name, bytes: async () => new Uint8Array(await b.arrayBuffer()) }) : rn(b.name) && b.size <= Ae && n.push({ name: b.name, bytes: async () => new Uint8Array(await b.arrayBuffer()) });
  if (!n.length && !a.length) throw Error("No supported cycling recordings or activities.csv were found.");
  if (n.length > St) throw Error("There are too many activity files in this archive.");
  const s = [], o = [];
  let i = 0, p = 0, d = 0;
  for (const b of a)
    try {
      s.push(...ds(Mt.decode(await b.bytes())));
    } catch (x) {
      o.push("activities.csv: " + String(x instanceof Error ? x.message : x));
    }
  const f = /* @__PURE__ */ new Map();
  for (const b of s) b.file && (f.set(Fe(b.file), b), f.set(Fe(b.file).split("/").pop() || "", b));
  const m = [], u = n.length;
  t({ done: d, total: u, current: "Reading activity files", accepted: 0, skipped: i });
  for (const b of n) {
    try {
      const x = await ys(b.name, await b.bytes());
      if (x.byteLength > Ae) throw Error("Activity exceeds 32 MB.");
      const T = f.get(Fe(b.name)) || f.get(Fe(b.name).split("/").pop() || ""), L = b.name.replace(/^.*\//, "").replace(/\.(fit|gpx|tcx)(\.gz)?$/i, "");
      let z;
      if (/\.fit(\.gz)?$/i.test(b.name)) {
        const { decodeFIT: D } = await import(
          /* @vite-ignore */
          ps
        );
        z = ss(await D(x), L, T == null ? void 0 : T.ride.name, (T == null ? void 0 : T.ride.stravaId) ?? null);
      } else {
        const D = b.name.replace(/^.*\//, "").replace(/\.gz$/i, "");
        z = is(Mt.decode(x), D, (T == null ? void 0 : T.ride.name) ?? L, (T == null ? void 0 : T.ride.stravaId) ?? null);
      }
      m.push(z), p++;
    } catch (x) {
      i++, o.length < 15 && o.push(b.name.slice(-80) + ": " + String(x instanceof Error ? x.message : x));
    }
    d++, (d % 5 === 0 || d === u) && (t({ done: d, total: u, current: b.name.slice(-70), accepted: p, skipped: i }), await bs());
  }
  return { rides: $t([], m.concat(s.map((b) => b.ride))).rides, read: p, skipped: i, errors: o, csvRides: s.length, archives: r };
}
function Rn(e) {
  return e < 0.56 ? "recovery" : e < 0.76 ? "endurance" : e < 0.88 ? "tempo" : e < 0.95 ? "sweetspot" : e < 1.06 ? "threshold" : e < 1.2 ? "vo2" : "anaerobic";
}
const rt = (e) => e >= 3600 ? `${Math.floor(e / 3600)}:${String(Math.floor(e % 3600 / 60)).padStart(2, "0")}:${String(e % 60).padStart(2, "0")}` : `${Math.floor(e / 60)}:${String(e % 60).padStart(2, "0")}`;
function Ln(e, t) {
  const n = Math.round(e.start * t), a = Math.round(e.start * 100);
  if (e.range) return `${Math.round(e.range[0] * t)}–${Math.round(e.range[1] * t)} W for ${rt(e.sec)} (aim ${n} W, ${a}% FTP)`;
  if (e.end === void 0) return `${n} W for ${rt(e.sec)} (${a}% FTP)`;
  const r = Math.round(e.end * t), s = Math.round(e.end * 100);
  return `${n} to ${r} W over ${rt(e.sec)} (${a}–${s}% FTP)`;
}
function Se(e, t = {}) {
  const n = t.height ?? 40, a = 300, r = 1.5, s = e.steps.reduce((d, f) => d + f.sec, 0) || 1;
  let o = 0, i = "";
  for (const d of e.steps) {
    const f = d.sec / s * a, m = n - Math.min(d.start, r) / r * n, u = n - Math.min(d.end ?? d.start, r) / r * n, v = Math.max(d.start, d.end ?? d.start), b = t.ftp ? ` data-tip="${Ln(d, t.ftp)}"` : "";
    i += `<path class="z-${Rn(v)}"${b} d="M${o.toFixed(2)} ${n}L${o.toFixed(2)} ${m.toFixed(2)}L${(o + f).toFixed(2)} ${u.toFixed(2)}L${(o + f).toFixed(2)} ${n}Z"/>`, o += f;
  }
  const p = t.ftpLine ? `<line class="ftp" x1="0" x2="${a}" y1="${n - n / r}" y2="${n - n / r}"/>` : "";
  return `<svg class="graph ${t.cls ?? ""}" viewBox="0 0 ${a} ${n}" preserveAspectRatio="none" role="img" aria-label="${e.name} interval profile">${i}${p}</svg>`;
}
const Ce = (e) => "steps" in e, de = (e) => String(e ?? "").replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]), ot = (e) => {
  const t = Math.floor(e / 60), n = Math.round(e % 60);
  return t ? `${t}h${n ? ` ${n}m` : ""}` : `${n}m`;
}, it = () => ({ dur: "", pow: "", ramp: !1 });
function ks(e) {
  const t = (n) => ({ dur: yt(n.sec), pow: wt(n), ramp: !!n.ramp });
  return { id: e.id, name: e.name, notes: e.notes ?? "", blocks: e.blocks.map((n) => Pt(n) ? { repeat: String(n.repeat), steps: n.steps.map(t) } : t(n)) };
}
function ln(e) {
  const t = {}, n = (r, s) => {
    if (!r.dur.trim() && !r.pow.trim())
      return t[s] = "Enter a duration and a power.", null;
    const o = Ua(r.dur), i = Va(r.pow);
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
function $s(e) {
  let t = null, n = null;
  const a = () => {
    var k;
    return (k = e.state().settings).library ?? (k.library = []);
  }, r = () => O(e.today(), 1);
  function s(k = null) {
    n = k, t = null;
    const C = e.state(), B = C.settings.ftp, F = [...a()].sort((q, U) => U.updatedAt - q.updatedAt), w = k ? kt(C, k) : void 0, I = k ? `<p class="note">Pick a workout for ${ae(k)} ${G(k)}${w ? `. It replaces ${de(w.workout.name)}` : ""}.</p>` : '<p class="note">Build a workout yourself, or copy one from Garmin, a coach or a training plan. Put it on any day and ride it like a Coach workout: Classic holds the watts for you, or ride it in Pedalborne or Spindlkin to earn XP.</p>', H = F.length ? `<ul class="wb-lib">${F.map((q) => {
      const U = Ve(q, B);
      return `<li><div class="wb-lib-main"><b>${de(q.name)}</b><span class="meta">${se[U.zone]}, ${ot(U.minutes)}, ${U.tss} TSS</span>${Se(U, { height: 26, ftp: B })}</div>
        <div class="wb-lib-btns">${k ? `<button type="button" class="primary" data-a="wb-pick" data-w="${q.id}">Put on ${ae(k)}</button>` : `<button type="button" class="primary" data-a="wb-place" data-w="${q.id}">Put on calendar</button>`}
          <button type="button" data-a="wb-edit" data-w="${q.id}">Edit</button>
          <button type="button" class="link" data-a="wb-del" data-w="${q.id}">Delete</button></div></li>`;
    }).join("")}</ul>` : '<p class="wb-empty">No workouts yet. Build your first one: it takes a minute.</p>';
    e.openDialog(`<h2>My workouts</h2>${I}${H}<div class="btns"><button type="button" class="${F.length ? "" : "primary"}" data-a="wb-new">Build a workout</button></div>`);
  }
  function o(k) {
    t = k;
    const C = n ?? r();
    e.openDialog(`<h2>${k.id ? "Edit workout" : "Build a workout"}</h2>
      <form data-form="wb" class="wb" novalidate>
        <div class="wb-head"><label>Name <input data-f="name" value="${de(k.name)}" maxlength="60" placeholder="Garmin endurance ride" required></label>
          <label>Notes <input data-f="notes" value="${de(k.notes)}" maxlength="140" placeholder="optional, e.g. aim for 145 W"></label></div>
        <p class="note wb-help">Duration: <b>2:04:00</b>, <b>45:00</b> or <b>10</b> (minutes). Power: <b>145</b>, a range like <b>118-170</b> (Classic holds the middle) or <b>% FTP</b> like <b>65%</b>. Tick Ramp to climb from the first number to the second.</p>
        <div class="wb-blocks" data-r="wb-blocks">${p(k)}</div>
        <div class="btns wb-add"><button type="button" data-a="wb-add">Add a step</button><button type="button" data-a="wb-addset">Add an interval set</button></div>
        <div class="wb-preview" data-r="wb-preview" aria-live="polite"></div>
        <fieldset class="wb-place"><legend>Ride it</legend>
          <label>Day <input type="date" name="date" data-f="date" min="${e.today()}" value="${C}"></label>
          <div class="wb-how" data-r="wb-how">${d(C)}</div>
        </fieldset>
        <p class="wb-err" data-r="wb-err" role="alert"></p>
        <div class="btns"><button type="submit" class="primary" value="place">Save and put on calendar</button><button type="submit" value="save">Save to My workouts</button><button type="button" class="link" data-a="wb-back">Back to My workouts</button></div>
      </form>`), u();
  }
  function i(k, C, B, F) {
    return `<div class="wb-row" data-path="${C}">
      <label>Duration <input data-f="dur" value="${de(k.dur)}" inputmode="numeric" placeholder="2:04:00" autocomplete="off"></label>
      <label>Power <input data-f="pow" value="${de(k.pow)}" placeholder="118-170 W" autocomplete="off"></label>
      <label class="wb-chk"><input type="checkbox" data-f="ramp"${k.ramp ? " checked" : ""}> Ramp</label>
      <div class="wb-rowbtns"><button type="button" class="link" data-a="wb-up" ${B === 0 ? "disabled" : ""} aria-label="Move step up">Up</button><button type="button" class="link" data-a="wb-down" ${B === F - 1 ? "disabled" : ""} aria-label="Move step down">Down</button><button type="button" class="link" data-a="wb-rm" aria-label="Remove step">Remove</button></div>
      <p class="wb-rowerr" data-err="${C}"></p></div>`;
  }
  function p(k) {
    return k.blocks.length ? k.blocks.map((C, B) => Ce(C) ? `<fieldset class="wb-set" data-path="${B}"><div class="wb-sethead"><label class="wb-rep">Repeat <input type="number" data-f="repeat" min="1" max="50" value="${de(C.repeat)}"> times</label>
          <div class="wb-rowbtns"><button type="button" class="link" data-a="wb-up" ${B === 0 ? "disabled" : ""}>Up</button><button type="button" class="link" data-a="wb-down" ${B === k.blocks.length - 1 ? "disabled" : ""}>Down</button><button type="button" class="link" data-a="wb-rm">Remove set</button></div></div>
          <p class="wb-rowerr" data-err="${B}"></p>
          ${C.steps.map((F, w) => i(F, `${B}.${w}`, w, C.steps.length)).join("")}
          <button type="button" class="link" data-a="wb-addin">Add a step to this set</button></fieldset>` : i(C, `${B}`, B, k.blocks.length)).join("") : '<p class="note">No steps yet.</p>';
  }
  function d(k) {
    if (!xe(k)) return "";
    const C = e.state(), B = kt(C, k), F = ce(C.settings, V(k))[be(k)] === 0;
    return B ? `<label class="wb-radio"><input type="radio" name="how" value="replace" checked> Replace ${de(B.workout.name)} (${de(se[B.workout.zone])}, ${ot(B.workout.minutes)})</label>
      <label class="wb-radio"><input type="radio" name="how" value="add"> Keep it and add mine as a second ride</label>` : `<p class="note">${F ? "That’s one of your rest days. You can still ride; Coach keeps the rest of the week balanced." : "Nothing is planned that day, so it’s added as a ride."}</p>`;
  }
  const f = () => e.dialog.querySelector('[data-r="wb-blocks"]');
  function m() {
    const k = f();
    k && t && (k.innerHTML = p(t), u());
  }
  function u() {
    const k = e.dialog.querySelector('[data-r="wb-preview"]');
    if (!k || !t) return;
    const { cw: C, errors: B } = ln(t);
    if (e.dialog.querySelectorAll("[data-err]").forEach((H) => {
      const q = H.dataset.err, U = v(q), ue = !U || U.dur.trim() || U.pow.trim();
      H.textContent = ue ? B[q] ?? "" : "";
    }), !At(C.blocks).length) {
      k.innerHTML = '<p class="note">Your workout appears here as you type.</p>';
      return;
    }
    const F = e.state().settings.ftp, w = Ve(C, F), I = w.steps.filter((H) => H.range);
    k.innerHTML = `${Se(w, { height: 70, ftpLine: !0, cls: "big", ftp: F })}
      <p class="wb-stats"><b>${ot(w.minutes)}</b><span>${w.tss} TSS</span><span>IF ${w.if.toFixed(2)}</span><span>${se[w.zone]}</span><span>at FTP ${F} W</span></p>
      ${I.length ? `<p class="note">In Classic, ERG holds the middle of each range (${[...new Set(I.map((H) => Math.round(H.start * F)))].slice(0, 4).join(", ")} W). In Pedalborne and Spindlkin, ride anywhere in the range.</p>` : ""}`;
  }
  function v(k) {
    if (!t) return null;
    const [C, B] = k.split(".").map(Number), F = t.blocks[C];
    return F ? B === void 0 ? Ce(F) ? null : F : Ce(F) ? F.steps[B] ?? null : null : null;
  }
  function b(k, C, B) {
    const F = C + B;
    F < 0 || F >= k.length || ([k[C], k[F]] = [k[F], k[C]]);
  }
  function x() {
    if (!t) return null;
    const k = e.dialog.querySelector('[data-r="wb-err"]'), { cw: C, errors: B } = ln(t), F = Object.values(B)[0], w = F ? `Fix the highlighted step: ${F}` : Xa(C);
    if (w)
      return k && (k.textContent = w), e.dialog.querySelectorAll("[data-err]").forEach((q) => {
        q.textContent = B[q.dataset.err] ?? "";
      }), null;
    const I = a(), H = I.findIndex((q) => q.id === C.id);
    return H >= 0 ? I[H] = C : I.push(C), t.id = C.id, C;
  }
  function T(k, C, B) {
    const F = e.state(), w = Za(F, k, C, e.today(), B);
    e.dialog.close();
    const I = w.filter((H) => !H.reason.startsWith("You ")).length;
    e.commit(w, `${k.name} is on ${ae(C)} ${G(C)}.${I ? ` Coach adjusted ${I} other day${I === 1 ? "" : "s"} to keep the week balanced.` : ""}`);
  }
  function L(k) {
    const C = n ?? r();
    e.openDialog(`<h2>Put ${de(k.name)} on the calendar</h2>
      <form data-form="wb-place" data-w="${k.id}" class="wb">
        <fieldset class="wb-place"><legend>Ride it</legend><label>Day <input type="date" name="date" data-f="date" min="${e.today()}" value="${C}" required></label>
        <div class="wb-how" data-r="wb-how">${d(C)}</div></fieldset>
        <div class="btns"><button type="submit" class="primary">Put on calendar</button><button type="button" class="link" data-a="wb-back">Back to My workouts</button></div></form>`);
  }
  function z(k) {
    var ue;
    const C = k.dataset.a ?? "";
    if (!C.startsWith("wb-")) return !1;
    const B = () => a().find((X) => X.id === k.dataset.w);
    switch (C) {
      case "wb-new":
        return o({ id: null, name: "", notes: "", blocks: [it()] }), !0;
      case "wb-edit": {
        const X = B();
        return X && o(ks(X)), !0;
      }
      case "wb-back":
        return s(n), !0;
      case "wb-del": {
        const X = B();
        if (!X) return !0;
        const Je = e.state();
        return Je.settings.library = a().filter((Te) => Te.id !== X.id), e.persist(), e.toast(`${X.name} deleted. Days you already put it on keep it.`), s(n), !0;
      }
      case "wb-place": {
        const X = B();
        return X && L(X), !0;
      }
      case "wb-pick": {
        const X = B();
        return X && n && T(X, n, "replace"), !0;
      }
    }
    if (!t) return !0;
    const F = k.closest("[data-path]"), w = (F == null ? void 0 : F.dataset.path) ?? "", [I, H] = w.split(".").map(Number), q = H !== void 0 && !Number.isNaN(H), U = !Number.isNaN(I) && t.blocks[I] && Ce(t.blocks[I]) ? t.blocks[I] : null;
    switch (C) {
      case "wb-add":
        t.blocks.push(it());
        break;
      case "wb-addset":
        t.blocks.push({ repeat: "4", steps: [{ dur: "", pow: "", ramp: !1 }, { dur: "", pow: "", ramp: !1 }] });
        break;
      case "wb-addin":
        U && U.steps.push(it());
        break;
      case "wb-rm":
        q && U ? (U.steps.splice(H, 1), U.steps.length || t.blocks.splice(I, 1)) : t.blocks.splice(I, 1);
        break;
      case "wb-up":
      case "wb-down": {
        const X = C === "wb-up" ? -1 : 1;
        q && U ? b(U.steps, H, X) : b(t.blocks, I, X);
        break;
      }
      default:
        return !0;
    }
    if (m(), C === "wb-add" || C === "wb-addset" || C === "wb-addin") {
      const X = e.dialog.querySelectorAll(C === "wb-addin" ? `[data-path^="${I}."] [data-f="dur"]` : '[data-r="wb-blocks"] > :last-child [data-f="dur"]');
      (ue = X[X.length - 1]) == null || ue.focus();
    }
    return !0;
  }
  function D(k) {
    var B;
    const C = k.dataset.f;
    if (!C || !k.closest("form.wb")) return !1;
    if (C === "date") {
      const F = e.dialog.querySelector('[data-r="wb-how"]');
      return F && (F.innerHTML = d(k.value)), !0;
    }
    if (!t) return !0;
    if (C === "name") t.name = k.value;
    else if (C === "notes") t.notes = k.value;
    else {
      const F = ((B = k.closest("[data-path]")) == null ? void 0 : B.dataset.path) ?? "";
      if (C === "repeat") {
        const w = t.blocks[Number(F)];
        w && Ce(w) && (w.repeat = k.value);
      } else {
        const w = v(F);
        if (!w) return !0;
        C === "dur" ? w.dur = k.value : C === "pow" ? w.pow = k.value : C === "ramp" && (w.ramp = k.checked);
      }
    }
    return u(), !0;
  }
  function j(k, C) {
    if (k.dataset.form === "wb-place") {
      const w = a().find((q) => q.id === k.dataset.w);
      if (!w) return !0;
      const I = new FormData(k), H = String(I.get("date") ?? "");
      return !xe(H) || H < e.today() ? (e.toast("Pick today or a later day."), !0) : (T(w, H, I.get("how") === "add" ? "add" : "replace"), !0);
    }
    if (k.dataset.form !== "wb") return !1;
    const B = x();
    if (!B) return !0;
    const F = Ka(e.state(), B, e.today());
    if ((C == null ? void 0 : C.value) === "place") {
      const w = new FormData(k), I = String(w.get("date") ?? "");
      if (!xe(I) || I < e.today()) {
        e.persist();
        const H = e.dialog.querySelector('[data-r="wb-err"]');
        return H && (H.textContent = "Saved. Pick today or a later day to put it on the calendar."), !0;
      }
      return T(B, I, w.get("how") === "add" ? "add" : "replace"), !0;
    }
    return e.persist(), F ? e.commit([], `${B.name} saved. Updated ${F} planned day${F === 1 ? "" : "s"} that use it.`) : e.toast(`${B.name} saved to My workouts.`), s(n), !0;
  }
  return { library: s, click: z, input: D, submit: j };
}
function Ss(e) {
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
async function dn(e) {
  try {
    const t = await fetch(`${e}?action=status`, { credentials: "same-origin", cache: "no-store" });
    return t.ok ? await t.json() : { configured: !1, connected: !1 };
  } catch {
    return { configured: !1, connected: !1 };
  }
}
async function Ms(e, t) {
  const n = await fetch(`${e}?action=activities&after=${Math.max(0, Math.floor(t))}`, { credentials: "same-origin", cache: "no-store" }), a = await n.json().catch(() => ({}));
  if (!n.ok) throw Object.assign(new Error(a.error || "Strava sync failed."), { status: n.status, partial: a.activities ?? [] });
  return { activities: a.activities ?? [], more: !!a.more };
}
async function Ts(e) {
  await fetch(`${e}?action=disconnect`, { method: "POST", credentials: "same-origin" });
}
const Es = (e) => `${e}?action=start&return=${encodeURIComponent(location.pathname + location.search.replace(/([?&])strava=[^&]*&?/, "$1").replace(/[?&]$/, ""))}`;
function Cs(e) {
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
const lt = (e) => (e = Math.max(0, Math.floor(e)), `${Math.floor(e / 60)}:${String(e % 60).padStart(2, "0")}`);
function cn(e, t, n) {
  let a = 0;
  for (let r = 0; r < e.steps.length; r++) {
    const s = e.steps[r];
    if (n < a + s.sec) {
      const o = e.steps[r + 1];
      return {
        index: r,
        target: Qn(e, t, n),
        blockLeft: a + s.sec - n,
        zone: Rn(Math.max(s.start, s.end ?? s.start)),
        next: o ? Ln(o, t) : null
      };
    }
    a += s.sec;
  }
  return { index: e.steps.length - 1, target: 0, blockLeft: 0, zone: "recovery", next: null };
}
const un = (e, t) => `
  <div class="rv">
    <div class="rv-top"><b class="rv-name">${e.name.replace(/[<>&]/g, "")}</b><span class="rv-left" data-k="left"></span></div>
    <div class="rv-main"><div><span class="rv-lbl">Target</span><b class="rv-target" data-k="w">—</b><span class="rv-unit">W</span></div>
      <div class="rv-live" data-k="livebox" hidden><span class="rv-lbl">You</span><b data-k="live">—</b><span class="rv-unit">W</span></div>
      <div><span class="rv-lbl">This block</span><b class="rv-block" data-k="block">—</b></div></div>
    <div class="rv-graph">${Se(e, { height: 40, ftpLine: !0, ftp: t })}<span class="rv-cursor" data-k="cur"></span></div>
    <div class="rv-next" data-k="next"></div>
    <div class="rv-actions"><span class="rv-paused" data-k="paused" hidden>Paused. Start pedaling to resume.</span>
      <button type="button" data-k="float" hidden>Float on top</button><button type="button" data-k="end">End workout</button></div>
  </div>`, xs = `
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
  button:hover{border-color:#fff}`, Dn = () => window.documentPictureInPicture, Tt = () => !!Dn();
function Ps(e, t, n = {}) {
  let a = null, r = !1;
  const s = (u, v) => a == null ? void 0 : a.views.forEach((b) => b.querySelectorAll(`[data-k="${u}"]`).forEach(v));
  function o(u) {
    let v = 0;
    const b = [];
    for (const T of u.w.steps) {
      if (v >= u.t) break;
      b.push({ ...T, sec: Math.min(T.sec, u.t - v) }), v += T.sec;
    }
    const x = Ge(b);
    return u.t >= 300 ? { minutes: Math.round(u.t / 60), tss: x.tss, avgTarget: Math.round(x.if * u.ftp), startedAt: u.startedAt, itemId: u.itemId, best60: u.best60 > 0 ? Math.round(u.best60) : null, complete: u.t >= u.total * 0.95 } : null;
  }
  function i(u) {
    var x;
    const v = a;
    if (!v) return null;
    a = null, v.hud.remove(), (x = v.pip) == null || x.close();
    const b = u ? o(v) : null;
    return b ? v.onFinish(b) : u && t("Ride ended before 5 minutes, so it wasn’t saved."), b;
  }
  function p() {
    var T;
    const u = a;
    if (!u) return;
    const v = e.isRiding(), b = cn(u.w, u.ftp, u.t);
    b.target !== u.lastTarget && b.target > 0 && (e.setTarget(b.target), u.lastTarget = b.target);
    const x = u.live ?? ((T = e.getLivePower) == null ? void 0 : T.call(e)) ?? null;
    for (; v && x !== null && u.sampledTo < Math.floor(u.t); )
      u.sampledTo++, u.samples.push(x), u.sum60 += x, u.samples.length > 60 && (u.sum60 -= u.samples.shift()), u.samples.length === 60 && (u.best60 = Math.max(u.best60, u.sum60 / 60));
    s("w", (L) => {
      L.textContent = String(b.target);
    }), s("left", (L) => {
      L.textContent = `${lt(u.total - u.t)} left`;
    }), s("block", (L) => {
      L.textContent = lt(b.blockLeft);
    }), s("next", (L) => {
      L.textContent = b.next ? `Next: ${b.next}` : "Last block";
    }), s("paused", (L) => {
      L.hidden = v, L.textContent = u.t === 0 ? "Start pedaling to begin." : "Paused. Start pedaling to resume.";
    }), s("livebox", (L) => {
      L.hidden = x === null;
    }), s("live", (L) => {
      L.textContent = x === null ? "—" : String(Math.round(x));
    }), s("cur", (L) => {
      L.style.left = `${u.t / u.total * 100}%`;
    }), u.views.forEach((L) => L.querySelectorAll(".graph path").forEach((z, D) => z.classList.toggle("done", D < b.index))), u.t >= u.total && i(!0);
  }
  async function d() {
    var b, x;
    const u = a, v = Dn();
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
        L.textContent = xs, T.document.head.append(L), T.document.title = `${u.w.name}, Breakaway Coach`, T.document.body.innerHTML = un(u.w, u.ftp);
        const z = T.document.body.firstElementChild;
        (b = z.querySelector('[data-k="float"]')) == null || b.remove(), (x = z.querySelector('[data-k="end"]')) == null || x.addEventListener("click", () => i(!0)), u.views.push(z), u.hud.classList.add("floated"), T.addEventListener("pagehide", () => {
          const D = u.views.indexOf(z);
          D > 0 && u.views.splice(D, 1), u.pip = null, u.hud.classList.remove("floated");
        }), p();
      } catch {
        t("Your browser didn’t allow the floating window. The ride panel stays on this page.");
      }
    }
  }
  window.setInterval(() => {
    !a || r || (e.isRiding() && a.t++, p());
  }, 1e3);
  function f(u, v, b, x, T = {}) {
    var k;
    const L = u.workout;
    if (v !== "classic") {
      e.startWorkout ? e.startWorkout({ name: L.name, minutes: L.minutes, ftp: b, mode: v, steps: L.steps }) : e.launchMode(v), t(`${L.name} is paired with ${fe[v]}. Ride as long as the workout says; it counts toward today when you finish.`);
      return;
    }
    i(!1);
    const z = L.steps.reduce((C, B) => C + B.sec, 0);
    e.launchMode("classic"), e.makeRoute(z, !0), e.setMode("target");
    const D = document.createElement("div");
    D.className = "bc5-hud", D.innerHTML = un(L, b), document.body.append(D), a = {
      w: L,
      ftp: b,
      total: z,
      t: 0,
      startedAt: Date.now(),
      lastTarget: -1,
      live: null,
      hud: D,
      views: [D],
      pip: null,
      onFinish: x,
      itemId: u.id,
      samples: [],
      sum60: 0,
      best60: 0,
      sampledTo: 0
    }, (k = D.querySelector('[data-k="end"]')) == null || k.addEventListener("click", () => i(!0));
    const j = D.querySelector('[data-k="float"]');
    j && Tt() && (j.hidden = !1, j.addEventListener("click", () => void d())), p(), T.float && Tt() && d();
  }
  return { start: f, runtime: {
    tick(u, v, b, x) {
      r = !0, a && (a.t = Math.min(a.total, a.t + Math.max(0, u)), a.live = x ? v : null, p());
    },
    finish() {
      var L;
      const u = a == null ? void 0 : a.w.name, v = !!(a != null && a.w.custom), b = i(!0);
      if (!b || !u) return null;
      const x = document.createElement("section");
      x.className = "bc5-review", x.dataset.complete = b.complete ? "1" : "0", x.dataset.custom = v ? "1" : "0", x.innerHTML = `<h3>Breakaway Coach</h3><p>${u.replace(/[<>&]/g, "")} saved to today: ${b.minutes} min, ${b.tss} TSS.</p>`;
      const T = (L = n.review) == null ? void 0 : L.call(n, b.itemId);
      return T && x.append(T), x;
    },
    endCoaching() {
      i(!1);
    },
    snapshot() {
      if (!a) return null;
      const u = cn(a.w, a.ftp, a.t);
      return { name: a.w.name, mode: "classic", control: "structured", remaining: lt(a.total - a.t), target: u.target, done: a.t >= a.total };
    },
    get mode() {
      return a ? "classic" : null;
    },
    get active() {
      return !!a;
    }
  } };
}
const _ = (e) => String(e ?? "").replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]), re = (e) => e >= 60 ? `${Math.floor(e / 60)}h${e % 60 ? ` ${String(e % 60).padStart(2, "0")}m` : ""}` : `${e}m`, As = ["classic", "cyclequest", "pedalkin"];
function Rs(e, t) {
  const n = t.today ?? jn, a = Qa(n());
  let r = !a, s = a ?? Jt(jt(n()), n()), o = /* @__PURE__ */ new Set();
  const i = () => {
    r || ts(s);
  }, p = Ps(t.bridge, (c) => ee(c), { review: (c) => Fn(c) });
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
  const f = (c) => e.querySelector(`[data-r="${c}"]`), m = f("dialog"), u = $s({ state: () => s, today: n, dialog: m, openDialog: (c) => we(c), commit: (c, l) => Q(c, l), persist: () => i(), toast: (c) => ee(c) });
  function v() {
    const c = n();
    if (e.classList.toggle("in-setup", r), f("setup").hidden = !r, r) {
      In(c), b(c);
      return;
    }
    b(c), z(c), k(c), C(c);
  }
  function b(c) {
    if (r) {
      f("goal").innerHTML = "<span>Let’s build your plan</span>";
      return;
    }
    const l = mt(s.settings, c), h = ua(s.settings, c), y = x(c), $ = (g) => {
      const A = te(c, g);
      return A > 1 ? `in ${A} days` : A === 1 ? "tomorrow" : "today";
    }, S = l ? te(c, l.start) : 0;
    f("goal").innerHTML = l ? `<b>${_(l.name)}</b><span>${S > 0 ? `${S} days to go` : l.end >= c ? "Race day" : "Event complete"}</span>
      ${h && h.id !== l.id ? `<span class="nextev">Next: <span class="pri p-${h.priority}">${h.priority}</span> ${_(h.name)} ${$(h.start)}</span>` : ""}
      <span>${y ? _(y.label) : ""}</span><span>FTP ${s.settings.ftp} W</span>` : `<span>FTP ${s.settings.ftp} W</span>`;
  }
  const x = (c) => s.weeks.find((l) => l.start === V(c)), T = (c) => s.items.filter((l) => l.date === c), L = (c) => {
    const l = s.items.filter((S) => S.date >= c && S.date <= O(c, 6) && S.status !== "skipped" && S.status !== "missed"), h = l.reduce((S, g) => {
      var A, R;
      return S + (g.kind === "outside" ? g.actual.minutes : (((A = g.workout) == null ? void 0 : A.minutes) ?? 0) + (((R = g.strength) == null ? void 0 : R.minutes) ?? 0));
    }, 0), y = l.reduce((S, g) => {
      var A;
      return S + (g.kind === "outside" ? g.actual.tss : ((A = g.workout) == null ? void 0 : A.tss) ?? 0);
    }, 0), $ = l.filter((S) => S.status === "done").reduce((S, g) => {
      var A, R;
      return S + (((A = g.actual) == null ? void 0 : A.tss) ?? ((R = g.workout) == null ? void 0 : R.tss) ?? 0);
    }, 0);
    return { min: h, tss: y, doneTss: $ };
  };
  function z(c) {
    const l = s.weeks, h = l.map((W) => L(W.start).tss), y = Math.max(1, ...h), $ = V(c), S = l.map((W, E) => {
      const P = W.phase === "event" ? 100 : Math.max(8, Math.round(h[E] / y * 100)), M = W.start === $ ? " current" : "";
      return `<button type="button" class="wk p-${W.phase}${W.recovery ? " rec" : ""}${M}" style="--h:${P}%" data-week="${W.start}"
        title="${_(W.label)}, week of ${G(W.start)}: ${h[E]} TSS"><span class="sr">${_(W.label)}</span></button>`;
    }).join(""), g = [];
    let A = 0;
    for (; A < l.length; ) {
      const W = (M) => M.label.startsWith("Recovery after");
      let E = A;
      for (; !W(l[A]) && E + 1 < l.length && l[E + 1].phase === l[A].phase && !W(l[E + 1]); ) E++;
      const P = l[A].label.startsWith("Recovery after") ? "Recover" : ma(l[A].phase);
      g.push(`<span class="ph p-${l[A].label.startsWith("Recovery after") ? "taper" : l[A].phase}" style="grid-column:${A + 1} / ${E + 2}" title="${_(l[A].label)}">${P}</span>`), A = E + 1;
    }
    const R = ke(s.settings).map((W) => {
      const E = l.findIndex((P) => P.start === V(W.start));
      return E < 0 ? "" : `<span class="evmark p-${W.priority}" style="grid-column:${E + 1}" title="${_(W.name)} (${W.priority}), ${G(W.start)}">${W.priority}</span>`;
    }).join("");
    f("season").innerHTML = `<div class="marks" style="--n:${l.length}">${R}</div><div class="profile" style="--n:${l.length}">${S}</div><div class="phases" style="--n:${l.length}">${g.join("")}</div>`;
  }
  function D(c, l) {
    const h = c.date < l, y = c.status === "planned" && !h && c.kind !== "event" && c.kind !== "outside", $ = c.status !== "planned" ? ` is-${c.status}` : "", S = o.has(c.id) ? " flash" : "", g = c.locked && c.kind !== "event" && c.kind !== "outside" && !he(c) ? '<span class="pin" title="You placed this. Coach won’t change it.">Yours</span>' : "", A = c.status === "done" ? '<span class="tick" aria-label="Done">✓</span>' : c.status === "missed" ? '<span class="miss">Missed</span>' : c.status === "skipped" ? '<span class="miss">Skipped</span>' : "", R = `data-item="${c.id}" ${y ? 'draggable="true"' : ""} tabindex="0"`;
    if (c.kind === "event") return `<div class="card k-event pr-${c.priority ?? "A"}" ${R}><span class="pri p-${c.priority ?? "A"}" title="${Et[c.priority ?? "A"]}">${c.priority ?? "A"}</span><b>${_(c.eventLabel)}</b></div>`;
    if (c.kind === "outside") {
      const P = c.actual;
      return `<div class="card k-outside${S}" ${R}><b>${_(P.name)}</b><span class="meta">${re(P.minutes)}, ${P.tss} TSS</span><span class="src">${P.source === "manual" ? "Outside" : P.source === "strava" ? "Strava" : P.source === "wattbound" ? "Wattbound" : P.source === "survival" ? "Survival" : fe[P.source] ?? "Ride Breakaway"}</span></div>`;
    }
    if (c.kind === "strength") {
      const P = c.strength;
      return `<div class="card k-strength${$}${S}" ${R}><b>Lift: ${_((P.name.split("— ")[1] ?? P.name).toLowerCase())}</b><span class="meta">${P.minutes}m, ${P.exercises.length} exercises</span>${g}${A}</div>`;
    }
    const W = c.workout, E = Ye(c, s.settings);
    return `<div class="card k-ride z-${W.zone}${$}${S}" ${R}>
      <b>${_(W.name)}</b><span class="meta">${se[W.zone]}, ${re(W.minutes)}, ${W.tss} TSS</span>
      ${Se(W, { height: 22, ftp: s.settings.ftp })}
      <span class="foot"><span class="mode m-${E}">${fe[E]}</span>${g}${A}</span></div>`;
  }
  function j(c, l) {
    if (c > l) return null;
    const h = s.checkIns.find((y) => y.date === c);
    return h ? at(h, s.checkIns).level : null;
  }
  function k(c) {
    var P, M;
    const l = f("cal"), h = l.scrollTop, y = !l.childElementCount, $ = V(c), S = ((P = s.weeks[0]) == null ? void 0 : P.start) ?? $, g = [];
    for (let N = O($, -14); N < S; N = O(N, 7)) g.push({ start: N, phase: "base", phaseWeek: 0, phaseWeeks: 0, recovery: !1, label: "Before your plan" });
    const A = [...g, ...s.weeks.filter((N) => N.start >= O($, -14))], R = '<div class="row head"><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div><div>Sun</div><div>Week</div></div>', W = A.map((N) => {
      const ie = ce(s.settings, N.start), Y = [0, 1, 2, 3, 4, 5, 6].map((tt) => {
        const $e = O(N.start, tt), qt = Re($e), Yn = qt.getDate() === 1 || tt === 0 ? G($e) : String(qt.getDate()), zt = T($e), Oe = j($e, c);
        return `<div class="day ${[$e === c ? "today" : "", $e < c ? "past" : "", ie[tt] === 0 ? "off" : "", Oe ? `rd rd-${Oe}` : "", zt.length ? "" : "empty"].join(" ")}" data-date="${$e}"${Oe ? ` title="Morning check-in: ${Ls[Oe]}"` : ""}><span class="num">${Yn}</span>${zt.map((_n) => D(_n, c)).join("")}</div>`;
      }).join(""), ne = L(N.start);
      return `<div class="row wk-${N.phaseWeek ? N.phase : "pre"}${N.start === $ ? " cur" : ""}" data-week-row="${N.start}">${Y}
        <div class="sum"><b>${_(N.label)}</b><span>${re(ne.min)}</span><span>${ne.tss} TSS</span>${ne.doneTss ? `<span class="done">${ne.doneTss} done</span>` : ""}
        ${N.phaseWeek && N.start >= $ ? `<button type="button" class="link" data-a="week" data-week="${N.start}">Edit this week</button>` : ""}</div></div>`;
    }).join(""), E = s.checkIns.length ? `<div class="ready-key" aria-label="Check-in colours"><b>Morning check-in</b>
      <span><i class="rd-green"></i>Green: ride as planned</span><span><i class="rd-yellow"></i>Yellow: Coach eased the day</span>
      <span><i class="rd-red"></i>Red: recovery or rest</span><span><i></i>No check-in yet</span></div>` : "";
    l.innerHTML = E + R + W, y ? (M = l.querySelector(".row.cur")) == null || M.scrollIntoView({ block: "start" }) : l.scrollTop = h;
  }
  function C(c) {
    const l = T(c), h = l.find((M) => M.kind === "ride" && M.status === "planned") ?? l.find((M) => M.kind === "ride" && M.status === "done") ?? l.find((M) => M.kind === "ride"), y = l.find((M) => M.kind === "strength"), $ = s.checkIns.find((M) => M.date === c), S = $ ? at($, s.checkIns) : null, g = S && !($ != null && $.kept) ? Xt(h, S) : null, A = s.items.filter((M) => M.status === "missed" && M.date >= O(c, -7) && M.kind !== "strength");
    let R = `<section class="today"><h2>Today, ${ae(c)} ${G(c)}</h2>`;
    if (h != null && h.workout) {
      const M = h.workout, N = Ye(h, s.settings);
      R += `<div class="tw z-${M.zone}"><h3>${_(M.name)}</h3><p class="meta">${se[M.zone]}, ${re(M.minutes)}, ${M.tss} TSS, IF ${M.if.toFixed(2)}</p>
        ${Se(M, { height: 70, ftpLine: !0, cls: "big", ftp: s.settings.ftp })}<p>${_(M.summary)}</p>
        ${h.status === "planned" ? `<div class="go">${Dt(h)}
        <button type="button" class="primary" data-a="ride" data-item="${h.id}">Ride in ${fe[N]}</button>
        ${N === "classic" && Tt() ? `<label class="chk"><input type="checkbox" data-a="float"${s.settings.floatRide !== !1 ? " checked" : ""}> Float the ride panel on top of other windows</label>` : ""}</div>` : `<p class="state">${h.status === "done" ? "Done. Nice work." : "Skipped"}</p>`}</div>`;
    } else l.some((M) => M.kind === "event") ? R += '<p class="rest">Race day. Eat early, start easy, ride your own pace on the climbs.</p>' : l.some((M) => M.kind === "outside") || (R += '<p class="rest">Rest day. Recovery is where the fitness shows up.</p>');
    y != null && y.strength && (R += `<button type="button" class="liftline" data-item="${y.id}">${_(y.strength.name)}, ${y.strength.minutes} min${y.status === "done" ? " ✓" : ""}</button>`), R += "</section>";
    const W = s.settings.reassess;
    if (W && !W.dismissed) {
      const M = s.items.find((N) => N.id === W.rampId);
      R += `<section class="reassess"><h2>Coach is reassessing</h2><p>You couldn’t finish several workouts recently, so the plan didn’t fit. Coach eased the next few days and lowered your workout levels${M ? `, and scheduled a ramp test on ${ae(M.date)} ${G(M.date)} to re-check your FTP` : ""}.</p>
        <button type="button" class="link" data-a="reassess-ok">Got it</button></section>`;
    }
    const E = ja(s, c).slice(0, 2);
    E.length && (R += `<section class="surveys"><h2>How did it feel?</h2>${E.map(ze).join("")}</section>`), R += '<section class="checkin"><h2>Morning check-in</h2>', S && $ ? (R += `<p class="ready r-${S.level}"><b>${S.level === "green" ? "Good to go" : S.level === "yellow" ? "Take it a bit easier" : "Back off today"}</b></p>
        <ul class="why">${S.reasons.map((M) => `<li>${_(M)}</li>`).join("")}</ul>`, g && h && (R += `<div class="sug"><p>${_(g.why)}</p><p>Suggested: <b>${_(g.workout.name)}</b>, ${se[g.workout.zone]} ${re(g.workout.minutes)}</p>
        <button type="button" class="primary" data-a="accept-sug" data-item="${h.id}">Use the easier ride</button> <button type="button" data-a="dismiss-sug">Keep the plan</button></div>`), R += '<button type="button" class="link" data-a="checkin-edit">Edit today’s numbers</button>') : R += Ft(), R += "</section>", A.length && (R += `<section class="missed"><h2>Missed this week</h2>${A.map((M) => {
      var N;
      return `<div class="mrow"><span>${_(((N = M.workout) == null ? void 0 : N.name) ?? "")} <small>${ae(M.date)}</small></span><button type="button" data-a="resched" data-item="${M.id}">Reschedule</button></div>`;
    }).join("")}</section>`);
    const P = s.changes.slice(0, 8);
    R += `<section class="changes"><h2>Plan changes</h2>${P.length ? `<ol>${P.map((M) => `<li><span class="when">${G(M.date)}</span> ${_(M.reason)}${M.before !== M.after ? `<span class="ba">${_(M.before)} <span aria-hidden="true">to</span><span class="sr"> became </span> ${_(M.after)}</span>` : ""}</li>`).join("")}</ol>` : '<p class="empty">Drag a workout to another day. Coach rebalances the week and explains every change here.</p>'}</section>`, f("side").innerHTML = R;
  }
  let B = !1, F = null;
  const w = "On strava.com: Settings, then My Account, then Download or Delete Your Account, then Request your archive. Strava emails you a link to a ZIP file; drop it here as is.";
  function I(c) {
    const l = c === "setup" ? F : s.settings.baseline;
    return `<div class="hist" data-r="hist-${c}">
      <p class="note">${w} You can also add FIT, GPX or TCX ride files. Everything is read on this computer and never uploaded.</p>
      <label class="drop" data-drop="${c}"><input type="file" data-a="hist-files" data-where="${c}" multiple accept=".zip,.csv,.fit,.gpx,.tcx,.gz">
        <b>Choose your Strava ZIP or ride files</b><span>or drop them here</span></label>
      <p class="hist-status" data-r="hist-status-${c}" role="status">${l ? Qe(l) : ""}</p>
      ${l != null && l.ftpEstimate ? `<button type="button" class="link" data-a="use-ftp" data-where="${c}" data-ftp="${l.ftpEstimate}">Use ${l.ftpEstimate} W as my FTP</button>` : ""}
      ${c === "settings" ? ue() : ""}
    </div>`;
  }
  const H = t.bridge.stravaEndpoint;
  let q = null, U = !1;
  function ue() {
    var l, h;
    if (!H) return '<p class="note strava-row">Connect Strava works inside Ride Breakaway.</p>';
    if (!q) return '<p class="note strava-row">Checking Strava…</p>';
    if (!q.configured) return '<p class="note strava-row">Strava connection isn’t set up on this site yet.</p>';
    if (!q.connected) return `<div class="strava-row"><a class="strava-btn" href="${Es(H)}">Connect Strava</a><span class="note">New rides then come in automatically whenever you open Coach.</span></div>`;
    const c = (l = s.settings.strava) == null ? void 0 : l.lastSyncAt;
    return `<div class="strava-row"><span><b>Strava connected${(h = q.athlete) != null && h.firstname ? ` as ${_(q.athlete.firstname)}` : ""}.</b> ${U ? "Syncing…" : c ? `Last synced ${new Date(c).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}.` : "Not synced yet."}</span>
      <button type="button" class="link" data-a="strava-sync">Sync now</button><button type="button" class="link" data-a="strava-off">Disconnect</button></div>`;
  }
  function X() {
    const c = m.open ? m.querySelector('[data-r="hist-settings"]') : null;
    c && (c.outerHTML = I("settings"));
  }
  async function Je() {
    H && (q = await dn(H), X());
  }
  async function Te(c = !1) {
    if (!H || U || r || (q || (q = await dn(H)), !q.connected)) return;
    const l = s.settings.strava ?? {};
    if (!c && l.lastSyncAt && Date.now() - l.lastSyncAt < 30 * 6e4) return;
    U = !0, X();
    const h = n();
    try {
      const y = l.lastActivity ? l.lastActivity - 3600 : Date.now() / 1e3 - 10368e3, { activities: $, more: S } = await Ms(H, y), g = $.map((N) => {
        try {
          return Ss(N);
        } catch {
          return null;
        }
      }).filter(Boolean);
      let A = [];
      try {
        A = await st();
      } catch {
      }
      const R = $t(A, g);
      (R.added || R.updated) && await an(R.rides), s.settings.baseline = nt(R.rides, s.settings.ftp, h) ?? s.settings.baseline;
      const W = s.items.filter((N) => N.kind === "outside").length, E = Ba(s, $.map((N) => ({ id: N.id, name: N.name, start: Date.parse(N.start), moving: N.moving, avgWatts: N.avgWatts, weightedWatts: N.weightedWatts })), h), P = Math.max(l.lastActivity ?? 0, ...g.map((N) => Math.floor(N.start / 1e3)));
      s.settings.strava = { lastActivity: P || l.lastActivity, lastSyncAt: S ? 0 : Date.now() }, U = !1;
      const M = s.items.filter((N) => N.kind === "outside").length - W;
      R.added || M ? Q(E, `Strava: ${R.added} new ride${R.added === 1 ? "" : "s"}${M ? `, ${M} added to your calendar` : ""}.`) : (i(), c && ee("Strava is up to date."), v()), S && Te(!0);
    } catch (y) {
      U = !1, y.status === 401 ? (q = { configured: !0, connected: !1 }, ee("Strava access ended. Connect again in Plan settings.")) : c && ee(y instanceof Error ? y.message : "Strava sync failed.");
    }
    X();
  }
  function Qe(c) {
    return [
      `${c.rides.toLocaleString()} rides on file. Last 6 weeks: ${c.weeklyHours} h a week, about ${c.weeklyTss} TSS.`,
      `Fitness (CTL) ${c.ctl}.`,
      c.longestMin ? `Longest recent ride ${re(c.longestMin)}.` : "",
      c.ftpEstimate ? `Your best 20 minutes suggests an FTP of about ${c.ftpEstimate} W.` : "",
      c.powerShare < 0.5 ? "Most recent rides have no power data, so their load is estimated from time." : ""
    ].filter(Boolean).join(" ");
  }
  async function Lt(c, l) {
    var $;
    const h = () => e.querySelector(`[data-r="hist-status-${l}"]`), y = (S) => {
      const g = h();
      g && (g.textContent = S);
    };
    if (c.length)
      try {
        y("Reading your files…");
        const S = await ws(c, (N) => y(`Reading rides: ${N.done} of ${N.total} files…`));
        let g = [];
        try {
          g = await st();
        } catch {
        }
        const A = $t(g, S.rides);
        await an(A.rides);
        const R = n(), W = l === "setup" ? Number(($ = e.querySelector('form[data-form="setup"] input[name="ftp"]')) == null ? void 0 : $.value) || 250 : s.settings.ftp, E = nt(A.rides, W, R);
        if (!E) {
          y("No cycling rides were found in those files.");
          return;
        }
        const P = S.errors[0] ? `: ${S.errors[0].replace(/^.*?: /, "")}` : "", M = `${A.added ? `Added ${A.added} ride${A.added === 1 ? "" : "s"}` : "No new rides"}${S.skipped ? ` (${S.skipped} file${S.skipped === 1 ? "" : "s"} skipped${P})` : ""}. `;
        if (l === "setup") {
          F = E;
          const N = e.querySelector('[data-r="hist-setup"]');
          N && (N.outerHTML = I("setup")), y(M + Qe(E));
          const ie = e.querySelector('form[data-form="setup"] input[name="ftp"]');
          ie && !ie.value && E.ftpEstimate && (ie.value = String(E.ftpEstimate));
        } else
          s.settings.baseline = E, s = We(s, R), m.open && Wt(), Q([], `${M}Your plan now builds from your recent training.`), y(M + Qe(E));
      } catch (S) {
        y(S instanceof Error ? S.message : "Those files couldn’t be read.");
      }
  }
  function In(c) {
    const l = s.settings, h = !B, y = h ? es() : l.ftp, $ = (h ? null : mt(l, c)) ?? { name: "", start: "", end: "" }, S = O(c, 7);
    f("setup").innerHTML = `<form class="setup" data-form="setup" novalidate>
      <h2 id="bc5SetupTitle">${B ? "Start a new plan" : "Welcome to Breakaway Coach"}</h2>
      <p class="lede">A few quick questions and Coach builds a training plan that fits your week. You can change any of it later in Plan settings.</p>
      <fieldset><legend>1. What are you training for?</legend>
        <label class="wide">Event name <input name="ename" maxlength="60" placeholder="Your race or big ride" value="${_($.name)}"></label>
        <label>First day <input type="date" name="estart" min="${S}" value="${$.start}"></label>
        <label>Last day <span class="opt">(if it’s more than one day)</span><input type="date" name="eend" min="${S}" value="${$.end !== $.start ? $.end : ""}"></label>
        <label class="chk wide"><input type="checkbox" name="noevent"> No event yet. Build fitness over the next 16 weeks.</label>
        <p class="note">This is your A event: the plan is built around it. You can add more events (B and C) later in Plan settings.</p>
      </fieldset>
      <fieldset><legend>2. Your FTP</legend>
        <label>FTP in watts <input type="number" name="ftp" min="80" max="550" placeholder="e.g. 250" value="${y ?? ""}"></label>
        <p class="note">Your functional threshold power. Not sure? Use your best recent estimate and update it later.</p>
      </fieldset>
      <fieldset><legend>3. Time you can train</legend>
        <p class="note">Minutes you can ride each day in a normal week, and which days are rest days.</p>
        ${dt(l.availability)}
        <p class="total" data-r="setup-total"></p>
      </fieldset>
      <fieldset><legend>4. Bring your ride history <span class="opt">(optional)</span></legend>
        <p class="note">With your past rides, Coach starts the plan from your current fitness instead of guessing.</p>
        ${I("setup")}
      </fieldset>
      <p class="err" data-r="setup-err" role="alert"></p>
      <div class="btns"><button type="submit" class="primary">Build my plan</button>${B ? '<button type="button" data-a="setup-cancel">Keep my current plan</button>' : ""}</div>
    </form>`, Be();
  }
  function Be() {
    const c = e.querySelector('form[data-form="setup"]');
    if (!c) return;
    const l = [0, 1, 2, 3, 4, 5, 6].reduce((y, $) => y + Math.max(0, Number(c.elements.namedItem(`a${$}`).value) || 0), 0);
    f("setup-total").textContent = `${re(l)} a week`, f("setup-err").textContent = "";
    const h = c.elements.namedItem("noevent").checked;
    for (const y of ["ename", "estart", "eend"]) c.elements.namedItem(y).disabled = h;
  }
  function Dt(c) {
    const l = ht(c), h = Ye(c), y = As.filter((S) => S !== h);
    return `${c.mode && c.mode !== l.mode ? `<p class="pick"><b>You chose ${fe[h]}.</b> Coach’s pick is ${fe[l.mode]}: ${_(l.why)}</p>` : `<p class="pick"><b>Coach’s pick: ${fe[l.mode]}.</b> ${_(l.why)}</p>`}<p class="alts-modes">${y.map((S) => `<button type="button" class="link" data-a="mode" data-mode="${S}" data-item="${c.id}">${S === l.mode ? `Back to ${fe[S]}` : `Ride in ${fe[S]} instead`}</button>`).join(" ")}</p>`;
  }
  const Nn = [[1, "Easy"], [2, "Moderate"], [3, "Hard"], [4, "Very hard"], [5, "All out"]], Bn = [["too-hard", "The workout was too hard"], ["tired", "Tired, sick or short on sleep"], ["fuel", "Fueling or hydration"], ["other", "Equipment, time or something else"]];
  function ze(c) {
    var $, S;
    const l = c.workout, h = he(c), y = h ? ($ = c.ramp) != null && $.applied ? `<p class="ramp-res">FTP set to ${s.settings.ftp} W from this test.</p>` : (S = c.ramp) != null && S.ftp ? `<p class="ramp-res">Best minute: <b>${c.ramp.best60} W</b>. New FTP: <b>${c.ramp.ftp} W</b> (now ${s.settings.ftp} W).</p>
        <button type="button" class="primary" data-a="ramp-use" data-item="${c.id}">Use ${c.ramp.ftp} W as my FTP</button>` : `<p class="ramp-res">No power data reached Coach. Enter your best 1-minute power from the test:</p>
        <div class="ramp-manual"><input type="number" min="100" max="1500" placeholder="Watts" data-ramp-input="${c.id}" aria-label="Best 1-minute power in watts"><button type="button" data-a="ramp-manual" data-item="${c.id}">Set FTP</button></div>` : "";
    return `<div class="survey" data-survey="${c.id}">
      <p class="q">${c.completedByRides ? `How did your riding on <b>${ae(c.date)} ${G(c.date)}</b> feel?` : `How did <b>${_(l.name)}</b> feel?`}</p>
      ${y}
      <div class="scale" role="group" aria-label="How hard it felt, 1 easiest to 5 hardest">${Nn.map(([g, A]) => `<button type="button" data-a="feel" data-item="${c.id}" data-rating="${g}"><b>${g}</b><span>${A}</span></button>`).join("")}</div>
      ${h ? "" : `<button type="button" class="link failed" data-a="feel-failed" data-item="${c.id}">I couldn’t finish it</button>
      <div class="why" hidden><p>What got in the way?</p>${Bn.map(([g, A]) => `<button type="button" data-a="feel" data-item="${c.id}" data-rating="failed" data-reason="${g}">${A}</button>`).join("")}</div>`}
    </div>`;
  }
  function It(c) {
    var A, R, W, E, P;
    const l = c.dataset.a, h = c.dataset.item ?? "", y = n(), $ = s.items.find((M) => M.id === h);
    if (!$ || !l) return !1;
    if (l === "feel-failed") {
      const M = (A = c.closest(".survey")) == null ? void 0 : A.querySelector(".why");
      return M && (M.hidden = !1, (R = M.querySelector("button")) == null || R.focus()), !0;
    }
    if (l === "ramp-use" || l === "ramp-manual") {
      let M = ((W = $.ramp) == null ? void 0 : W.ftp) ?? null;
      if (l === "ramp-manual") {
        const N = Number((P = (E = c.closest(".survey")) == null ? void 0 : E.querySelector("[data-ramp-input]")) == null ? void 0 : P.value);
        if (!(N >= 100 && N <= 1500))
          return ee("Enter your best 1-minute power in watts."), !0;
        $.ramp = { best60: Math.round(N), ftp: Kt(N) }, M = $.ramp.ftp;
      }
      return !M || M < 80 || M > 550 ? (ee("That FTP looks off. Set it in Plan settings instead."), !0) : (s.settings.ftp = M, $.ramp = { ...$.ramp ?? { best60: null, ftp: M }, applied: !0 }, s.settings.reassess && (s.settings.reassess.dismissed = !0), Q([], `FTP set to ${M} W. Every workout target now uses it.`), Nt(), !0);
    }
    if (l !== "feel") return !1;
    const S = c.dataset.rating === "failed" ? "failed" : Number(c.dataset.rating), g = Oa(s, h, { rating: S, reason: c.dataset.reason }, y);
    return m.open && m.querySelector(`[data-survey="${h}"]`) && m.close(), Q(g.changes, g.message || "Thanks."), Nt(), !0;
  }
  function Nt() {
    document.querySelectorAll(".bc5-review [data-survey]").forEach((c) => {
      var h, y;
      const l = s.items.find(($) => $.id === c.dataset.survey);
      l && (c.outerHTML = l.feedback && (!he(l) || (h = l.ramp) != null && h.applied || !l.ramp) ? `<p class="survey-done">Thanks. ${he(l) && ((y = l.ramp) != null && y.applied) ? `FTP is now ${s.settings.ftp} W.` : "Coach will use that for your next workouts."}</p>` : ze(l));
    });
  }
  function Fn(c) {
    const l = s.items.find((y) => y.id === c);
    if (!(l != null && l.workout)) return null;
    const h = document.createElement("div");
    return h.className = "bc5-survey-host", h.innerHTML = ze(l), h.addEventListener("click", (y) => {
      const $ = y.target.closest("[data-a]");
      $ && It($) && y.preventDefault();
    }), h;
  }
  function Bt(c) {
    !c.workout || e.hidden || we(`<h2>Nice work</h2><p class="meta">${_(c.workout.name)}, ${ae(c.date)} ${G(c.date)}</p>${ze(c)}
      <p class="note">Coach uses your answer to shape your next workouts. You can also answer later from the sidebar.</p>`);
  }
  function Ft(c, l) {
    const h = l ?? { bodyBattery: 70, sleepScore: 75, hrvStatus: "balanced", feel: 3 };
    return `<form class="ci" data-form="checkin">
      <label>Body Battery <input name="bb" type="number" min="0" max="100" required value="${h.bodyBattery}"></label>
      <label>Sleep score <input name="sleep" type="number" min="0" max="100" required value="${h.sleepScore}"></label>
      <label>HRV status <select name="hrv">${["balanced", "unbalanced", "low", "poor"].map((y) => `<option value="${y}"${y === h.hrvStatus ? " selected" : ""}>${y[0].toUpperCase() + y.slice(1)}</option>`).join("")}</select></label>
      <label>Overnight HRV <input name="hrvms" type="number" min="5" max="250" placeholder="ms" value="${h.hrvMs ?? ""}"></label>
      <label>Resting HR <input name="rhr" type="number" min="25" max="120" placeholder="bpm" value="${h.restingHr ?? ""}"></label>
      <label>How do you feel? <select name="feel">${[[5, "Great"], [4, "Good"], [3, "Normal"], [2, "Below par"], [1, "Awful"]].map(([y, $]) => `<option value="${y}"${y === h.feel ? " selected" : ""}>${$}</option>`).join("")}</select></label>
      <button type="submit" class="primary">Save check-in</button></form>`;
  }
  function we(c) {
    m.innerHTML = `<form method="dialog" class="x"><button aria-label="Close">Close</button></form>${c}`, m.open || m.showModal();
  }
  function et(c) {
    var N, ie;
    const l = s.items.find((Y) => Y.id === c);
    if (!l) return;
    const h = n(), y = l.status === "planned" && l.date >= h, $ = y && l.kind !== "event" ? `<label class="move">Move to <input type="date" data-a="move-date" data-item="${l.id}" min="${h}" value="${l.date}"></label>` : "", S = l.kind === "ride" || l.kind === "strength" ? `<div class="btns">${l.status === "planned" ? `${l.date <= h ? `<button type="button" data-a="done" data-item="${l.id}">Mark done</button>` : ""}<button type="button" data-a="skip" data-item="${l.id}">Skip</button>` : ""}
         ${l.status === "missed" ? `<button type="button" data-a="resched" data-item="${l.id}">Reschedule</button>` : ""}
         ${l.status !== "planned" && l.status !== "missed" ? `<button type="button" data-a="undo" data-item="${l.id}">Set back to planned</button>` : ""}</div>` : "";
    if (l.kind === "strength") {
      const Y = l.strength;
      we(`<h2>${_(Y.name)}</h2><p class="meta">${ae(l.date)} ${G(l.date)}, ${Y.minutes} min. ${_(Y.focus)}.</p>
        <table class="ex"><thead><tr><th>Exercise</th><th>Sets</th><th>Reps</th><th>No gym?</th></tr></thead><tbody>
        ${Y.exercises.map((ne) => `<tr><td>${_(ne.name)}${ne.note ? `<small>${_(ne.note)}</small>` : ""}</td><td>${ne.sets}</td><td>${_(ne.reps)}</td><td>${_(ne.alt)}</td></tr>`).join("")}</tbody></table>
        <p class="note">Lift after your ride on the same day when you can, and keep 2 reps in reserve. Coach won’t move lifting sessions for you.</p>${$}${S}`);
      return;
    }
    if (l.kind !== "ride") {
      const Y = l.actual;
      we(`<h2>${_(l.eventLabel ?? (Y == null ? void 0 : Y.name))}</h2><p class="meta">${ae(l.date)} ${G(l.date)}${Y ? `, ${re(Y.minutes)}, ${Y.tss} TSS${Y.avgPower ? `, ${Y.avgPower} W average` : ""}` : ""}</p>
        ${l.kind === "event" ? `<p><span class="pri p-${l.priority ?? "A"}">${l.priority ?? "A"}</span> ${Et[l.priority ?? "A"]}. ${l.priority === "C" ? "Coach trains through it: no hard ride the day before, an easy day after." : l.priority === "B" ? "Coach eases off for two days before it, with openers the day before, and keeps the day after easy." : "The plan builds toward this event and tapers for it."}</p><p class="note">Change or add events in Plan settings.</p>` : ""}
        ${l.kind === "outside" ? `<div class="btns"><button type="button" data-a="delete" data-item="${l.id}">Remove this ride</button></div>` : ""}`);
      return;
    }
    const g = l.workout, A = ce(s.settings, V(l.date))[be(l.date)], R = y ? Jn(g, A) : [];
    let W = 0;
    const E = g.steps.map((Y) => {
      const ne = `<tr><td>${Math.floor(W / 60)}:${String(W % 60).padStart(2, "0")}</td><td>${re(Math.round(Y.sec / 60)) || `${Y.sec}s`}</td><td>${Y.end !== void 0 ? `${Math.round(Y.start * s.settings.ftp)}–${Math.round(Y.end * s.settings.ftp)}` : Y.range ? `${Math.round(Y.range[0] * s.settings.ftp)}–${Math.round(Y.range[1] * s.settings.ftp)} (aim ${Math.round(Y.start * s.settings.ftp)})` : Math.round(Y.start * s.settings.ftp)} W</td></tr>`;
      return W += Y.sec, ne;
    }).join(""), P = g.custom && ((N = s.settings.library) == null ? void 0 : N.some((Y) => Y.id === g.sourceId)), M = y && !g.custom && (((ie = s.settings.library) == null ? void 0 : ie.length) ?? 0) > 0 ? `<button type="button" data-a="wb-for-day" data-date="${l.date}">Use one of my workouts</button>` : "";
    we(`<h2>${_(g.name)}</h2><p class="meta">${ae(l.date)} ${G(l.date)}. ${se[g.zone]}${g.custom ? "" : `, level ${g.level.toFixed(1)}`}, ${re(g.minutes)}, ${g.tss} TSS, IF ${g.if.toFixed(2)}${g.custom ? ". Your workout; Coach won’t change it." : l.locked ? ". You placed this; Coach won’t change it." : ""}</p>
      ${Se(g, { height: 90, ftpLine: !0, cls: "big", ftp: s.settings.ftp })}<p>${_(g.summary)}</p>
      <div class="row2">${$}${y ? `<div class="pick-wrap">${Dt(l)}</div>` : ""}</div>
      ${S}
      ${M || P && y ? `<div class="btns">${M}${P && y ? `<button type="button" data-a="wb-edit" data-w="${_(g.sourceId)}">Edit in My workouts</button>` : ""}</div>` : ""}
      ${R.length ? `<h3>Swap for</h3><div class="alts">${R.map((Y, ne) => `<button type="button" class="alt z-${Y.zone}" data-a="swap" data-item="${l.id}" data-alt="${ne}"><em>${Is(g, Y)}</em><b>${_(Y.name)}</b><span>${se[Y.zone]}, ${re(Y.minutes)}, ${Y.tss} TSS</span>${Se(Y, { height: 18, ftp: s.settings.ftp })}</button>`).join("")}</div>` : ""}
      <details><summary>Every block</summary><table class="steps"><thead><tr><th>Starts</th><th>Length</th><th>Target</th></tr></thead><tbody>${E}</tbody></table></details>`), m.dataset.alts = JSON.stringify(R);
  }
  function Wt() {
    const c = s.settings;
    we(`<h2>Plan settings</h2><form data-form="settings" class="settings">
      <fieldset><legend>Your usual week</legend><p class="note">Minutes you can train each day. Leave 0 for days you can’t ride.</p>
      ${dt(c.availability)}
      <p class="total" data-r="avail-total"></p></fieldset>
      <fieldset><legend>Fitness</legend><label>FTP (watts) <input type="number" name="ftp" min="80" max="550" value="${c.ftp}" required></label>
        <div class="ramp-row"><button type="button" data-a="ramp">Schedule a ramp test</button><span class="note">About 25 minutes in Classic. Coach sets your FTP from it.</span></div>
        ${Wn()}</fieldset>
      <fieldset><legend>Ride history</legend>${I("settings")}</fieldset>
      <fieldset class="events"><legend>Events</legend>
        <p class="note">A: your main goals. The plan builds toward them with a full taper. B: important. A short taper with openers the day before. C: just for fun. Train through it, with an easy day after.</p>
        <div class="evlist" data-r="evlist">${ke(c).map(fn).join("")}</div>
        <button type="button" data-a="add-event">Add an event</button>
      </fieldset>
      <p class="note">Saving rebuilds the plan from today. Workouts you moved or chose, and completed rides, stay as they are.</p>
      <div class="btns"><button type="submit" class="primary">Save and rebuild plan</button></div></form>
      <div class="restart"><h3>Start over</h3><p class="note">Set up a brand-new plan from scratch. Your current plan, check-ins and history on this browser are replaced.</p>
      <button type="button" data-a="restart">Start over with a new plan</button></div>`);
  }
  function Wn() {
    const c = n(), h = ["endurance", "tempo", "sweetspot", "threshold", "vo2", "anaerobic"].map((y) => {
      var g;
      const $ = s.items.find((A) => {
        var R;
        return A.kind === "ride" && ((R = A.workout) == null ? void 0 : R.zone) === y && A.status === "planned" && A.date >= c && !he(A);
      }), S = ((g = s.settings.progress) == null ? void 0 : g[y]) ?? 0;
      return !$ && !S ? "" : `<li><span>${se[y]}</span><b>${$ ? $.workout.level.toFixed(1) : "—"}</b>${S ? `<small class="${S > 0 ? "up" : "down"}" title="Change from your feedback">${S > 0 ? "+" : ""}${S.toFixed(1)}</small>` : ""}</li>`;
    }).join("");
    return h ? `<div class="levels"><p class="note">Workout levels (1 to 10). Your answers to “How did that feel?” move them; the small number is the change so far.</p><ul>${h}</ul></div>` : "";
  }
  function Hn(c) {
    const l = ce(s.settings, c), h = !!s.settings.weekOverrides[c];
    we(`<h2>Week of ${G(c)}</h2><p class="note">Busy week? Set the time you actually have and Coach re-plans just this week.</p>
      <form data-form="week" data-week="${c}" class="settings">${dt(l)}
      <div class="btns"><button type="submit" class="primary">Re-plan this week</button>${h ? '<button type="button" data-a="week-reset" data-week="' + c + '">Use my usual week</button>' : ""}</div></form>`);
  }
  function qn() {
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
    o = new Set(c.map((y) => y.itemId)), i(), v();
    const h = c.filter((y) => !y.reason.startsWith("You ")).length;
    ee(l ?? (c.length ? h ? `Plan updated. Coach made ${h} adjustment${h === 1 ? "" : "s"} to keep the week balanced.` : "Plan updated." : "No change.")), window.setTimeout(() => {
      o.clear(), e.querySelectorAll(".flash").forEach((y) => y.classList.remove("flash"));
    }, 2400);
  }
  let Ht = 0;
  function ee(c) {
    const l = d;
    l.textContent = c, l.classList.add("on"), clearTimeout(Ht), Ht = window.setTimeout(() => l.classList.remove("on"), 4200);
  }
  e.addEventListener("click", (c) => {
    var S, g, A, R, W;
    const l = c.target.closest("[data-a],[data-item],[data-week]");
    if (!l) return;
    const h = l.dataset.a, y = l.dataset.item ?? "", $ = n();
    if (!(h && It(l))) {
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
            (S = t.onClose) == null || S.call(t);
            return;
          case "settings":
            r || (Wt(), Je());
            return;
          case "restart": {
            if (l.dataset.armed !== "1") {
              l.dataset.armed = "1", l.textContent = "Click again to replace your plan";
              return;
            }
            B = !0, r = !0, m.close(), v();
            return;
          }
          case "use-ftp": {
            const E = l.dataset.ftp ?? "", P = l.dataset.where === "setup" ? 'form[data-form="setup"]' : 'form[data-form="settings"]', M = e.querySelector(`${P} input[name="ftp"]`);
            M && (M.value = E, M.focus()), ee(l.dataset.where === "setup" ? `FTP set to ${E} W.` : `FTP set to ${E} W. Save to rebuild your plan with it.`);
            return;
          }
          case "strava-sync":
            Te(!0);
            return;
          case "strava-off": {
            if (!H) return;
            if (l.dataset.armed !== "1") {
              l.dataset.armed = "1", l.textContent = "Click again to disconnect";
              return;
            }
            Ts(H).then(() => {
              q = { configured: !0, connected: !1 }, s.settings.strava = {}, i(), X(), ee("Strava disconnected. Rides already imported stay in your history.");
            });
            return;
          }
          case "add-event": {
            const E = e.querySelector('[data-r="evlist"]');
            E && (E.insertAdjacentHTML("beforeend", fn()), (g = E.querySelector('[data-ev-row]:last-child [data-f="name"]')) == null || g.focus());
            return;
          }
          case "remove-event":
            (A = l.closest("[data-ev-row]")) == null || A.remove();
            return;
          case "reassess-ok":
            s.settings.reassess && (s.settings.reassess.dismissed = !0), i(), v();
            return;
          case "ramp": {
            const E = Mn(s, O($, 1), $);
            m.close(), Q(E.changes, E.item ? `Ramp test scheduled for ${ae(E.item.date)} ${G(E.item.date)}. Ride it in Classic.` : "No free day in the next 10 days. Free up a day and try again.");
            return;
          }
          case "setup-cancel":
            B = !1, r = !1, v();
            return;
          case "log":
            r || qn();
            return;
          case "week":
            Hn(l.dataset.week);
            return;
          case "week-reset":
            delete s.settings.weekOverrides[l.dataset.week], s = We(s, pn($, l.dataset.week)), m.close(), Q([], "This week is back to your usual schedule.");
            return;
          case "ride": {
            const E = s.items.find((P) => P.id === y);
            if (!E) return;
            (R = t.onRideStart) == null || R.call(t), p.start(E, Ye(E, s.settings), s.settings.ftp, (P) => {
              E.status = "done", E.actual = { minutes: P.minutes, tss: P.tss, avgPower: P.avgTarget, source: "classic", name: E.workout.name, startedAt: P.startedAt }, he(E) && (E.ramp = { best60: P.best60, ftp: P.best60 ? Kt(P.best60) : null }), Q([], `${E.workout.name} saved: ${P.minutes} min, ${P.tss} TSS.`), Bt(E);
            }, { float: s.settings.floatRide !== !1 });
            return;
          }
          case "done":
          case "skip":
          case "undo": {
            const E = Ta(s, y, h === "done" ? "done" : h === "skip" ? "skipped" : s.items.find((M) => M.id === y).date < $ ? "missed" : "planned", $);
            m.close(), Q(E, h === "done" ? "Marked done." : h === "skip" ? "Skipped. The rest of the week is unchanged unless it needed balancing." : "Set back.");
            const P = s.items.find((M) => M.id === y);
            h === "done" && (P != null && P.workout) && !P.feedback && Bt(P);
            return;
          }
          case "resched": {
            const E = Ca(s, y, $);
            m.open && m.close(), Q(E, E.length ? void 0 : "No open day in the next week has room for it. Try moving it yourself.");
            return;
          }
          case "swap": {
            const P = JSON.parse(m.dataset.alts || "[]")[Number(l.dataset.alt)];
            if (!P) return;
            const M = gt(s, y, P, $);
            m.close(), Q(M);
            return;
          }
          case "accept-sug": {
            const E = s.items.find((N) => N.id === y), P = s.checkIns.find((N) => N.date === $);
            if (!E || !P) return;
            const M = Xt(E, at(P, s.checkIns));
            if (!M) return;
            Q(gt(s, y, M.workout, $, "Eased today based on your morning check-in."));
            return;
          }
          case "dismiss-sug": {
            const E = s.checkIns.find((P) => P.date === $);
            E && (E.kept = !0), i(), v();
            return;
          }
          case "checkin-edit": {
            const E = e.querySelector(".checkin");
            E && (E.innerHTML = `<h2>Morning check-in</h2>${Ft($, s.checkIns.find((P) => P.date === $))}`);
            return;
          }
          case "delete":
            s.items = s.items.filter((E) => E.id !== y), m.close(), Q([], "Ride removed.");
            return;
          case "mode": {
            const E = s.items.find((M) => M.id === y);
            if (!E) return;
            const P = l.dataset.mode;
            E.mode = P === ht(E).mode ? void 0 : P, i(), v(), m.open && et(E.id);
            return;
          }
          case "move-date":
          case "float":
            return;
        }
        if (l.dataset.week && l.classList.contains("wk")) {
          (W = e.querySelector(`[data-week-row="${l.dataset.week}"]`)) == null || W.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
          return;
        }
        y && !h && et(y);
      }
    }
  }), e.addEventListener("keydown", (c) => {
    const l = c.target;
    (c.key === "Enter" || c.key === " ") && l.matches(".card[data-item]") && (c.preventDefault(), et(l.dataset.item));
  }), e.addEventListener("input", (c) => {
    u.input(c.target) || c.target.closest('form[data-form="setup"]') && Be();
  }), e.addEventListener("change", (c) => {
    var y, $;
    const l = c.target;
    if (l.dataset.a === "dayoff") {
      const S = l.closest(".dayslot"), g = S == null ? void 0 : S.querySelector('input[type="number"]');
      S && g && (l.checked ? (Number(g.value) > 0 && (g.dataset.prev = g.value), g.value = "0", g.disabled = !0) : (g.disabled = !1, g.value = g.dataset.prev && Number(g.dataset.prev) > 0 ? g.dataset.prev : "60", g.focus()), S.classList.toggle("is-off", l.checked)), Be();
      return;
    }
    if (l.matches('.dayslot input[type="number"]') && !(Number(l.value) > 0)) {
      const S = (y = l.closest(".dayslot")) == null ? void 0 : y.querySelector('[data-a="dayoff"]');
      S && (S.checked = !0, l.value = "0", l.disabled = !0, ($ = l.closest(".dayslot")) == null || $.classList.add("is-off")), Be();
      return;
    }
    if (l.dataset.a === "hist-files") {
      Lt(Array.from(l.files ?? []), l.dataset.where), l.value = "";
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
      const S = Gt(s, l.dataset.item, l.value, h);
      m.close(), Q(S);
    }
  }), e.addEventListener("submit", async (c) => {
    const l = c.target;
    if (!l.dataset.form || (c.preventDefault(), u.submit(l, c.submitter))) return;
    const h = new FormData(l), y = (g) => Number(h.get(g)), $ = n(), S = (g) => h.get(g) === "" || h.get(g) === null ? void 0 : Number(h.get(g));
    if (l.dataset.form === "setup") {
      const g = (Y) => {
        f("setup-err").textContent = Y;
      }, A = h.get("noevent") === "on";
      let R = String(h.get("estart") ?? ""), W = String(h.get("eend") ?? "") || R;
      const E = A ? "Fitness block" : String(h.get("ename") ?? "").trim();
      if (A)
        R = O($, 112), W = R;
      else {
        if (!E) return g("Give your event a name.");
        if (!xe(R)) return g("Pick the first day of your event.");
        if (R < O($, 7)) return g("Pick an event at least a week away, or choose “No event yet”.");
        if (W < R) return g("The last day can’t be before the first day.");
        if (te(R, W) > 21) return g("Coach plans events up to three weeks long.");
      }
      const P = y("ftp");
      if (!(P >= 80 && P <= 550)) return g("Enter an FTP between 80 and 550 watts.");
      const M = ct(h), N = ut(M);
      if (N) return g(N);
      const ie = { ...jt($), ftp: P, availability: M, events: [{ id: `ev-${Date.now().toString(36)}`, name: E, start: R, end: W, miles: 0, climbPerDayFt: 0, priority: "A" }], baseline: F, library: s.settings.library };
      s = Jt(ie, $), r = !1, B = !1, F = null, i(), f("cal").innerHTML = "", v(), ee(`Your plan is ready: ${s.weeks.length} weeks to ${E}.`);
      return;
    }
    if (l.dataset.form === "checkin") {
      const g = { date: $, bodyBattery: y("bb"), sleepScore: y("sleep"), hrvStatus: h.get("hrv"), hrvMs: S("hrvms"), restingHr: S("rhr"), feel: y("feel") };
      s.checkIns = [...s.checkIns.filter((A) => A.date !== $), g].slice(-120), i(), v();
      return;
    }
    if (l.dataset.form === "settings") {
      const g = s.settings, A = Ds(l);
      if (typeof A == "string") {
        ee(A);
        return;
      }
      const R = ct(h), W = ut(R);
      if (W) {
        ee(W);
        return;
      }
      if (g.availability = R, g.ftp = Math.min(550, Math.max(80, y("ftp"))), g.events = A, g.baseline)
        try {
          g.baseline = nt(await st(), g.ftp, $) ?? g.baseline;
        } catch {
        }
      s = We(s, $), m.close(), Q([], "Plan rebuilt from today. Your moved and completed workouts were kept.");
      return;
    }
    if (l.dataset.form === "week") {
      const g = l.dataset.week, A = ct(h), R = ut(A);
      if (R) {
        ee(R);
        return;
      }
      s.settings.weekOverrides[g] = A, s = We(s, pn($, g)), m.close(), Q([], `Week of ${G(g)} re-planned around your time.`);
      return;
    }
    if (l.dataset.form === "log") {
      const g = xt(s, { date: String(h.get("date")), minutes: y("min"), avgPower: S("pw"), rpe: y("rpe"), name: String(h.get("name") || "").trim() || void 0 }, $);
      m.close(), Q(g, g.length > 1 ? void 0 : "Ride saved.");
      return;
    }
  }), e.addEventListener("dragstart", (c) => {
    const l = c.target.closest('.card[draggable="true"]');
    !l || !c.dataTransfer || (c.dataTransfer.setData("text/plain", l.dataset.item), c.dataTransfer.effectAllowed = "move", l.classList.add("dragging"), e.classList.add("is-dragging"));
  }), e.addEventListener("dragend", () => {
    e.classList.remove("is-dragging"), e.querySelectorAll(".dragging,.drop").forEach((c) => c.classList.remove("dragging", "drop"));
  }), e.addEventListener("dragover", (c) => {
    var y;
    const l = c.target.closest(".drop");
    if (l && ((y = c.dataTransfer) != null && y.types.includes("Files"))) {
      c.preventDefault(), l.classList.add("over");
      return;
    }
    const h = c.target.closest(".day");
    !h || h.dataset.date < n() || (c.preventDefault(), e.querySelectorAll(".drop").forEach(($) => $ !== h && $.classList.remove("drop")), h.classList.add("drop"));
  }), e.addEventListener("drop", (c) => {
    var $, S;
    const l = c.target.closest(".drop");
    if (l && (($ = c.dataTransfer) != null && $.files.length)) {
      c.preventDefault(), l.classList.remove("over"), Lt(Array.from(c.dataTransfer.files), l.dataset.drop);
      return;
    }
    const h = c.target.closest(".day"), y = (S = c.dataTransfer) == null ? void 0 : S.getData("text/plain");
    !h || !y || (c.preventDefault(), Q(Gt(s, y, h.dataset.date, n())));
  });
  async function zn() {
    const c = n();
    if (r) {
      v();
      return;
    }
    Fa(s, c);
    try {
      let l = [];
      try {
        l = await t.bridge.getPlatformRides();
      } catch {
      }
      let h = [];
      try {
        h = Na(localStorage.getItem(Ia));
      } catch {
      }
      const y = s.items.filter((g) => g.kind === "outside").length, $ = La(s, [...l, ...h], c), S = s.items.filter((g) => g.kind === "outside").length - y;
      (S || $.length) && (i(), ee(S ? `Added ${S} ride${S === 1 ? "" : "s"} to your calendar.` : "Updated your rides from Ride Breakaway."));
    } catch {
    }
    i(), v(), Te();
  }
  function On(c) {
    ee({
      connected: "Strava connected. Bringing in your rides…",
      denied: "Strava wasn’t connected: access was declined.",
      noactivities: "Strava needs permission to read your activities. Connect again and leave “View data about your activities” checked.",
      expired: "The Strava sign-in took too long. Try Connect Strava again.",
      failed: "Strava didn’t finish connecting. Try again in a minute."
    }[c] ?? "Strava sign-in finished."), c === "connected" && (q = null, s.settings.strava && (s.settings.strava.lastSyncAt = 0), Te(!0));
  }
  return Cs(e), v(), { refresh: zn, render: v, stravaReturn: On, runtime: p.runtime, get state() {
    return s;
  } };
}
const pn = (e, t) => e > t ? e : t, Et = { A: "A: main goal", B: "B: important", C: "C: just for fun" }, Ls = { green: "green, ride as planned", yellow: "yellow, Coach eased the day", red: "red, recovery or rest" };
function fn(e = {}) {
  const t = e.priority ?? "B";
  return `<div class="evrow" data-ev-row data-id="${_(e.id ?? "")}" data-miles="${e.miles ?? 0}" data-climb="${e.climbPerDayFt ?? 0}">
    <label class="evname">Event <input data-f="name" maxlength="60" placeholder="Race or big ride" value="${_(e.name ?? "")}"></label>
    <label>First day <input type="date" data-f="start" value="${e.start ?? ""}"></label>
    <label>Last day <input type="date" data-f="end" value="${e.end && e.end !== e.start ? e.end : ""}"></label>
    <label>Priority <select data-f="pri">${["A", "B", "C"].map((n) => `<option value="${n}"${n === t ? " selected" : ""}>${Et[n]}</option>`).join("")}</select></label>
    <button type="button" class="link" data-a="remove-event">Remove</button>
  </div>`;
}
function Ds(e) {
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
function dt(e) {
  return `<div class="avail">${Vn.map((t, n) => {
    const a = !(e[n] > 0);
    return `<div class="dayslot${a ? " is-off" : ""}"><label>${t}<input type="number" name="a${n}" min="0" max="480" step="15" value="${a ? 0 : e[n]}"${a ? " disabled" : ""} data-prev="${a ? 60 : e[n]}" aria-label="${t} minutes"></label>
      <label class="off" title="Rest day: no rides or lifting"><input type="checkbox" data-a="dayoff" data-day="${n}"${a ? " checked" : ""} aria-label="${t} is a rest day"> Off</label></div>`;
  }).join("")}</div><p class="note rest-rule">Tick Off for your rest days (at least one a week). Coach never schedules rides or lifting on them.</p>`;
}
const ct = (e) => [0, 1, 2, 3, 4, 5, 6].map((t) => Math.max(0, Math.min(480, Number(e.get(`a${t}`)) || 0)));
function ut(e) {
  return e.some((t) => t < 30) ? e.filter((t) => t >= 30).length < 2 ? "Coach needs at least two days with 30 minutes or more." : "" : "Pick at least one rest day. No one should train seven days a week.";
}
function Is(e, t) {
  return t.zone !== e.zone ? t.zone === "recovery" ? "Recovery spin" : `${se[t.zone]} instead` : t.minutes < e.minutes ? `${e.minutes - t.minutes} min shorter` : t.minutes > e.minutes ? `${t.minutes - e.minutes} min longer` : t.level < e.level ? "Easier" : "Harder";
}
const mn = "https://fonts.googleapis.com/css2?family=Barlow+Semi+Condensed:wght@500;600;700&family=Barlow:wght@400;500;600&display=swap";
function Bs(e, t = {}) {
  if (!document.querySelector(`link[href="${mn}"]`)) {
    const d = document.createElement("link");
    d.rel = "stylesheet", d.href = mn, document.head.append(d);
  }
  const n = document.createElement("div");
  n.id = "breakawayCoachScreen", n.hidden = !0, n.setAttribute("role", "region"), n.setAttribute("aria-label", "Breakaway Coach"), document.body.append(n);
  const a = () => {
    n.hidden = !0, document.body.classList.remove("coach-planning");
  }, r = Rs(n, { bridge: e, onClose: t.openOnMount ? void 0 : a, onRideStart: t.openOnMount ? void 0 : a }), s = () => {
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
  Bs as mountCoach
};
