const Te = (e) => String(e).padStart(2, "0"), we = (e) => `${e.getFullYear()}-${Te(e.getMonth() + 1)}-${Te(e.getDate())}`, ee = (e) => {
  const [t, n, s] = e.split("-").map(Number);
  return new Date(t, n - 1, s, 12);
}, A = (e, t) => {
  const n = ee(e);
  return n.setDate(n.getDate() + t), we(n);
}, te = (e) => (ee(e).getDay() + 6) % 7, z = (e) => A(e, -te(e)), ne = (e, t) => Math.round((ee(t).getTime() - ee(e).getTime()) / 864e5), st = () => we(/* @__PURE__ */ new Date()), Oe = (e) => typeof e == "string" && /^\d{4}-\d{2}-\d{2}$/.test(e), ot = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], Ye = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], H = (e) => {
  const t = ee(e);
  return `${ot[t.getMonth()]} ${t.getDate()}`;
}, ce = (e) => Ye[te(e)], ve = Ye, rt = {
  recovery: ["Mirror Pond", "Drake Park", "Shevlin", "Riverbend", "Farewell Bend"],
  endurance: ["Deschutes", "Tumalo", "Skyliners", "Elk Lake", "Sparks Lake", "Todd Lake", "Crane Prairie", "Wickiup"],
  tempo: ["Pilot Butte", "Awbrey", "Phil’s", "Shevlin Loop", "Lava Lands", "Cline Falls"],
  sweetspot: ["Bachelor", "Broken Top", "Tam McArthur", "Tumalo Mountain", "Ball Butte", "Paulina Peak"],
  threshold: ["Smith Rock", "Newberry", "McKenzie Pass", "Santiam", "Sisters", "Dee Wright"],
  vo2: ["Black Butte", "Three Fingered Jack", "Lava Butte", "Mt. Washington", "Belknap"],
  anaerobic: ["Misery Ridge", "Monkey Face", "Asterisk Pass"]
}, Q = {
  recovery: "Recovery",
  endurance: "Endurance",
  tempo: "Tempo",
  sweetspot: "Sweet Spot",
  threshold: "Threshold",
  vo2: "VO2 Max",
  anaerobic: "Anaerobic"
}, it = ["sweetspot", "threshold", "vo2", "anaerobic"], pe = (e) => it.includes(e), ke = (e, t, n) => Math.max(t, Math.min(n, e)), fe = (e, t = 2) => Math.round(e * 10 ** t) / 10 ** t;
function je(e) {
  let t = 0, n = 0;
  for (const r of e) {
    const a = r.start, c = r.end ?? r.start, h = r.end === void 0 ? 1 : 8;
    let v = 0;
    for (let f = 0; f < h; f++) {
      const p = a + (c - a) * ((f + 0.5) / h);
      v += p ** 4;
    }
    n += v / h * r.sec, t += r.sec;
  }
  const s = t ? (n / t) ** 0.25 : 0;
  return { seconds: t, if: fe(s), tss: Math.round(t / 3600 * s * s * 100) };
}
function lt(e, t, n) {
  const s = ke(t, 1, 10);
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
function dt(e, t, n, s = 0) {
  const r = rt[e];
  return r[(Math.round(t / 15) + n + s) % r.length];
}
function I(e, t, n, s = {}) {
  t = ke(Math.round(t / 5) * 5, 20, 360), n = fe(ke(n, 1, 10), 1);
  const r = s.variant ?? "standard", a = [], c = t >= 45 ? 10 : 5, h = t >= 45 ? 5 : 3;
  let v = t - c - h;
  a.push({ sec: c * 60, start: 0.45, end: 0.7 });
  let f = "";
  if (s.opener) {
    const l = v - 9;
    a.push({ sec: Math.max(0, l) * 60, start: 0.65 });
    for (let k = 0; k < 3; k++)
      a.push({ sec: 60, start: 1.15 }), a.push({ sec: 120, start: 0.55 });
    f = "Easy spin with 3 × 1 min openers to wake the legs up before race day.";
  } else if (e === "recovery")
    a.push({ sec: v * 60, start: 0.5 }), f = "Very easy spinning to help you absorb recent training. Keep it conversational.";
  else if (e === "endurance") {
    const l = 0.63 + n * 7e-3;
    if (n >= 4 && v >= 60) {
      const k = Math.floor(v / 30);
      for (let C = 0; C < k; C++)
        a.push({ sec: 1560, start: l }), a.push({ sec: 240, start: 0.82 });
      const L = v - k * 30;
      L > 0 && a.push({ sec: L * 60, start: l }), f = `Steady aerobic riding at ${Math.round(l * 100)}% with short tempo surges every 30 minutes to build durability.`;
    } else
      a.push({ sec: v * 60, start: l }), f = `Steady aerobic riding at ${Math.round(l * 100)}% FTP. Smooth pedaling, fuel early.`;
  } else {
    const l = lt(e, n, r);
    l.work = e === "vo2" ? Math.round(l.work * 2) / 2 : e === "anaerobic" ? Math.round(l.work * 4) / 4 : Math.round(l.work), l.rest = e === "vo2" ? l.work : l.rest, l.work > v && (l.work = Math.floor(v));
    const k = l.work + l.rest;
    let L = Math.max(1, Math.floor((v + l.rest) / k));
    L = Math.max(1, Math.min(L, Math.floor(l.maxWork / l.work)));
    for (let R = 0; R < L; R++) {
      if (r === "overunder" && e === "threshold") {
        const _ = Math.max(1, Math.round(l.work / 3));
        for (let N = 0; N < _; N++)
          a.push({ sec: 120, start: 0.95 }), a.push({ sec: 60, start: 1.05 });
      } else
        a.push({ sec: Math.round(l.work * 60), start: fe(l.on) });
      R < L - 1 && a.push({ sec: Math.round(l.rest * 60), start: l.off });
    }
    const C = a.slice(1).reduce((R, _) => R + _.sec, 0) / 60, T = v - C;
    T >= 1 && a.push({ sec: Math.round(T * 60), start: 0.65 });
    const F = l.work < 1 ? `${Math.round(l.work * 60)} sec` : `${fe(l.work, 1)} min`;
    f = `${L} × ${F} ${l.label} at ${Math.round(l.on * 100)}% FTP` + (T >= 5 ? `, finishing with ${Math.round(T)} min endurance.` : ".");
  }
  a.push({ sec: h * 60, start: 0.65, end: 0.45 }), v = 0;
  const p = je(a), d = s.opener ? "Starting Line" : dt(e, t, Math.floor(n), r === "standard" ? 0 : 3);
  return {
    id: `${e}-${t}-${n}-${r}${s.opener ? "-op" : ""}`,
    name: d,
    zone: e,
    level: n,
    minutes: Math.round(p.seconds / 60),
    steps: a,
    if: p.if,
    tss: p.tss,
    summary: f
  };
}
function ct(e, t) {
  const n = [], s = (r) => {
    !n.some((a) => a.id === r.id) && r.id !== e.id && n.push(r);
  };
  return s(I(e.zone, e.minutes, e.level - 1)), s(I(e.zone, e.minutes, e.level + 1)), e.minutes > 45 && s(I(e.zone, e.minutes - 30, e.level)), e.minutes + 30 <= Math.max(t, e.minutes) && s(I(e.zone, e.minutes + 30, e.level)), pe(e.zone) && s(I("endurance", e.minutes, 3)), s(I("recovery", Math.min(60, e.minutes), 1)), n;
}
const ut = (e, t, n) => {
  let s = 0;
  for (const r of e.steps) {
    if (n < s + r.sec) {
      const a = r.end === void 0 ? r.start : r.start + (r.end - r.start) * ((n - s) / r.sec);
      return Math.round(a * t);
    }
    s += r.sec;
  }
  return 0;
}, pt = {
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
}, mt = {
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
}, ht = {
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
}, ft = {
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
function gt(e, t, n) {
  return e === "event" || e === "taper" || n <= 2 ? 0 : t ? e === "base" ? 1 : 0 : e === "base" ? 2 : 1;
}
function Le(e, t) {
  return e === "base" ? t % 2 === 0 ? pt : mt : e === "build" ? ht : ft;
}
function vt(e, t, n) {
  const s = z(e), r = z(t), a = Math.max(0, Math.round(ne(s, r) / 7)), c = a >= 1 ? 1 : 0;
  let h = a - c;
  const v = Math.min(5, Math.max(0, Math.ceil(h * 0.25)));
  h -= v;
  const f = Math.min(8, Math.max(0, Math.ceil(h * 0.45)));
  h -= f;
  const d = [["base", h], ["build", f], ["specialty", v], ["taper", c]], l = [];
  let k = s;
  for (const [L, C] of d)
    for (let T = 1; T <= C; T++) {
      const F = L !== "taper" && T % 4 === 0;
      l.push({ start: k, phase: L, phaseWeek: T, phaseWeeks: C, recovery: F, label: kt(L, T, C, F) }), k = A(k, 7);
    }
  for (let L = r; L <= z(n); L = A(L, 7))
    l.push({ start: L, phase: "event", phaseWeek: 1, phaseWeeks: 1, recovery: !1, label: "Race week" });
  return l;
}
const _e = { base: "Base", build: "Build", specialty: "Specialty", taper: "Taper", event: "Race" }, bt = (e) => _e[e];
function kt(e, t, n, s) {
  return e === "taper" ? "Taper week" : `${_e[e]} ${t} of ${n}${s ? ", recovery" : ""}`;
}
const Z = (e, t) => e.weekOverrides[t] ?? e.availability;
function yt(e) {
  if (e.phase === "taper" || e.phase === "event") return 3;
  const t = e.phaseWeek - 1 - Math.floor((e.phaseWeek - 1) / 4), s = (e.phase === "base" ? 1.5 : e.phase === "build" ? 3 : 4.5) + t * (e.phase === "base" ? 0.6 : 0.8);
  return Math.min(9.5, e.recovery ? s - 1.5 : s);
}
function $t(e) {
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
const wt = (e) => e.includes("overunder") ? { variant: "overunder" } : e.includes("climb") ? { variant: "climb" } : void 0;
let St = 0;
const Se = (e, t) => `${t}-${e}-${(++St).toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
function X(e, t, n, s, r, a) {
  return { id: Se(e, "ride"), date: e, plannedDate: e, kind: "ride", role: t, plannedRole: t, workout: I(n, s, r, a), status: "planned", locked: !1 };
}
function Mt(e, t, n) {
  const s = Z(t, e.start), r = [0, 1, 2, 3, 4, 5, 6].map((y) => A(e.start, y));
  if (e.phase === "event") return xt(e, t, r, s);
  const a = [0, 1, 2, 3, 4, 5, 6].filter((y) => s[y] >= 30);
  if (!a.length) return [];
  const c = e.recovery ? 0.65 : e.phase === "taper" ? 0.6 : 1, h = yt(e), v = a.reduce((y, B) => y + s[B], 0), f = a.filter((y) => y >= 5), p = f.length ? f : a, d = a.length >= 3 && Math.max(...p.map((y) => s[y])) >= 90 ? p.reduce((y, B) => s[B] > s[y] ? B : y) : -1;
  let l = e.recovery ? 0 : e.phase === "taper" ? 1 : 2;
  !e.recovery && (e.phase === "build" || e.phase === "specialty") && a.length >= 5 && v >= 420 && (l = 3), l = Math.min(l, a.filter((y) => y !== d).length);
  const k = [], L = a.filter((y) => y !== d && s[y] >= 45).sort((y, B) => C(B) - C(y));
  function C(y) {
    return s[y] - (d >= 0 && y === d + 1 ? 60 : 0) - (y === 0 ? 10 : 0);
  }
  for (const y of L) {
    if (k.length >= l) break;
    k.some((B) => Math.abs(B - y) === 1) || k.push(y);
  }
  k.sort((y, B) => y - B);
  const T = $t(e), F = [], R = /* @__PURE__ */ new Map();
  if (k.forEach((y, B) => {
    const P = T[B % T.length], q = X(r[y], "key", P.zone, Math.min(s[y], P.cap) * c, h, P.opts);
    R.set(y, q);
  }), d >= 0) {
    const y = "endurance", B = e.phase === "base" ? 3 : e.phase === "build" ? 5 : 6;
    R.set(d, X(r[d], "long", y, Math.min(s[d], 300) * c, e.recovery ? 2 : B));
  }
  for (const y of a) {
    if (R.has(y)) continue;
    const B = k.includes(y - 1), P = (e.recovery || B) && B ? "recovery" : "endurance";
    R.set(y, X(r[y], P === "recovery" ? "recovery" : "easy", P, Math.min(s[y], 75) * c, 2));
  }
  const _ = gt(e.phase, e.recovery, n), N = [], G = Le(e.phase, e.phaseWeek % 2), oe = (y) => {
    const B = R.get(y), P = s[y] - G.minutes;
    return k.includes(y) || y === d ? P >= 60 : P >= 0 || B !== void 0 && P >= -15;
  }, re = [...k, ...a.filter((y) => !k.includes(y) && y !== d), d];
  for (const y of re) {
    if (N.length >= _) break;
    y < 0 || !oe(y) || k.includes(y + 1) || N.some((B) => Math.abs(B - y) <= 1) || N.push(y);
  }
  return N.forEach((y, B) => {
    const P = Le(e.phase, B + e.phaseWeek % 2);
    F.push({ id: Se(r[y], "str"), date: r[y], plannedDate: r[y], kind: "strength", role: "easy", strength: P, status: "planned", locked: !1 });
    const q = R.get(y);
    if (q != null && q.workout) {
      const ie = s[y] - P.minutes;
      ie < 30 ? R.delete(y) : ie < q.workout.minutes && (q.workout = I(q.workout.zone, ie, q.workout.level, wt(q.workout.id)));
    }
  }), [...R.values(), ...F].sort((y, B) => y.date.localeCompare(B.date));
}
function xt(e, t, n, s) {
  const r = [], { start: a, end: c, name: h } = t.event;
  return n.forEach((v, f) => {
    if (v >= a && v <= c) {
      const l = ne(a, v) + 1;
      r.push({ id: Se(v, "evt"), date: v, plannedDate: v, kind: "event", role: "key", eventLabel: `${h}, day ${l}`, status: "planned", locked: !0 });
      return;
    }
    if (v > c) return;
    const p = ne(v, a), d = Math.max(30, Math.min(s[f] || 45, 60));
    p === 1 ? r.push(X(v, "opener", "endurance", 40, 2, { opener: !0 })) : p === 3 ? r.push(X(v, "key", "vo2", Math.min(d, 50), 2)) : p >= 4 && s[f] >= 30 && r.push(X(v, "easy", "endurance", Math.min(d, 45), 2));
  }), r;
}
function Ge(e, t) {
  const n = vt(e.planStart, e.event.start, e.event.end), s = z(t), r = z(e.event.start), a = [];
  for (const c of n) {
    if (c.start < s) continue;
    const h = Math.round(ne(c.start, r) / 7);
    a.push(...Mt(c, e, h).filter((v) => v.date >= t || v.kind === "event"));
  }
  return { weeks: n, items: a };
}
function Tt(e, t) {
  const { weeks: n, items: s } = Ge(e, e.planStart > t ? e.planStart : t);
  return { version: 5, settings: e, weeks: n, items: s, checkIns: [], changes: [] };
}
function ge(e, t) {
  const n = e.items.filter((c) => c.date < t || c.locked || c.status === "done" || c.kind === "outside"), { weeks: s, items: r } = Ge(e.settings, t), a = r.filter((c) => c.kind === "event" ? !n.some((h) => h.kind === "event" && h.date === c.date) : !n.some((h) => h.date === c.date && h.locked && (h.kind === c.kind || h.kind === "outside" && c.kind === "ride")));
  return { ...e, weeks: s, items: [...n, ...a].sort((c, h) => c.date.localeCompare(h.date)) };
}
const Lt = { name: "Oregon Trail Gravel Grinder", start: "2027-07-07", end: "2027-07-11", miles: 300, climbPerDayFt: 4e3 }, Ee = { name: "Stage race", start: "2027-06-11" }, Ce = (e) => ({
  ftp: 280,
  // Mon off, Tue 75, Wed 60, Thu 75, Fri off, Sat 150, Sun 120 → 8 h max
  availability: [0, 75, 60, 75, 0, 150, 120],
  weekOverrides: {},
  // A neutral starting goal; first-time setup asks for the real one.
  event: { name: "My goal event", start: A(e, 112), end: A(e, 112), miles: 0, climbPerDayFt: 0 },
  planStart: e
}), K = { classic: "Classic", cyclequest: "Cycle Quest", pedalkin: "Spindlkin" };
function ye(e) {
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
const he = (e, t) => e.mode ?? ye(e).mode, j = (e) => {
  if (e.kind === "strength") return e.strength.name;
  if (e.kind === "event") return e.eventLabel ?? "Event";
  if (e.kind === "outside") return `${e.actual.name} (${e.actual.minutes} min)`;
  const t = e.workout;
  return `${t.name} (${Q[t.zone]}, ${t.minutes} min)`;
};
function ae(e) {
  if (e.status === "skipped" || e.status === "missed") return !1;
  if (e.kind === "event") return !0;
  if (e.kind === "outside") {
    const t = e.actual;
    return Math.sqrt(t.tss / (t.minutes / 60) / 100) >= 0.85 || t.tss >= 150;
  }
  return e.kind === "ride" && !!e.workout && pe(e.workout.zone);
}
const se = (e, t) => e.items.filter((n) => n.date === t && (n.kind === "ride" || n.kind === "outside" || n.kind === "event") && n.status !== "skipped"), J = (e, t) => se(e, t).some(ae), De = (e, t) => !e.locked && e.status === "planned" && e.date >= t && e.kind === "ride";
function U(e, t, n, s) {
  const r = { itemId: t.id, date: t.date, before: n, after: j(t), reason: s, at: Date.now() };
  return e.changes.unshift(r), e.changes.splice(60), r;
}
function Re(e, t, n) {
  const s = j(t);
  return t.workout = I("endurance", t.workout.minutes, 3), t.role = "easy", U(e, t, s, n);
}
function Be(e, t, n, s) {
  const r = e.items.find((p) => p.id === t);
  if (!r || r.date === n || r.status !== "planned" || r.kind === "event" || r.kind === "outside") return [];
  if (n < s) return [];
  const a = r.date, c = [], h = `${j(r)} on ${H(a)}`, v = e.items.find((p) => p.date === n && p.kind === r.kind && p.status === "planned" && p.id !== t);
  if (v) {
    const p = `${j(v)} on ${H(n)}`;
    v.date = a, c.push(U(e, v, p, `Swapped to ${H(a)} to make room for your move.`));
  }
  r.date = n, r.locked = !0, c.push(U(e, r, h, `You moved this to ${H(n)}.`));
  const f = /* @__PURE__ */ new Set([z(a), z(n)]);
  return c.push(...me(e, [...f], s)), c;
}
function Ae(e, t, n, s, r = "You swapped this workout.") {
  const a = e.items.find((h) => h.id === t);
  if (!a || a.kind !== "ride" || a.status !== "planned") return [];
  const c = j(a);
  return a.workout = n, a.role = pe(n.zone) ? "key" : "easy", a.locked = !0, [U(e, a, c, r), ...me(e, [z(a.date)], s)];
}
function Et(e, t, n, s) {
  const r = e.items.find((a) => a.id === t);
  return r ? (r.status = n, n === "skipped" ? me(e, [z(r.date)], s) : []) : [];
}
function me(e, t, n) {
  const s = [];
  for (const r of t.sort()) {
    const a = [0, 1, 2, 3, 4, 5, 6].map((p) => A(r, p)), c = e.items.filter((p) => p.date >= r && p.date <= a[6]), h = e.items.filter((p) => p.plannedDate >= r && p.plannedDate <= a[6] && p.kind === "ride" && p.plannedRole === "key").length, v = c.filter((p) => p.kind !== "strength" && ae(p)), f = Math.max(h, v.filter((p) => p.locked || p.kind === "event" || p.kind === "outside" || p.status === "done").length);
    if (v.length > f) {
      const p = v.filter((d) => De(d, n)).sort((d, l) => l.date.localeCompare(d.date)).slice(0, v.length - f);
      for (const d of p) s.push(Re(e, d, `This week already had ${f} hard session${f === 1 ? "" : "s"}, so this one became endurance.`));
    }
    for (let p = -1; p < 7; p++) {
      const d = A(r, p), l = A(d, 1);
      if (l < n || !J(e, d) || !J(e, l)) continue;
      const k = [...se(e, l), ...se(e, d)].find((C) => ae(C) && De(C, n));
      if (!k) continue;
      const L = Ct(e, k, a, n);
      s.push(L ?? Re(e, k, "Changed to endurance so you don’t have two hard days in a row."));
    }
    for (const p of c.filter((d) => d.kind === "strength" && d.status === "planned" && d.date >= n))
      if (J(e, A(p.date, 1))) {
        const d = "Heads-up: lifting the day before a hard ride can blunt it. Consider moving one of them.";
        e.changes.some((l) => l.itemId === p.id && l.reason === d && l.date === p.date) || s.push(U(e, p, j(p), d));
      }
  }
  return s;
}
function Ct(e, t, n, s) {
  const r = Z(e.settings, n[0]), a = t.workout.minutes, c = t.date;
  for (const h of n) {
    if (h < s || h === c || r[te(h)] < Math.min(a, 60)) continue;
    const v = se(e, h);
    if (v.some((l) => ae(l) || l.locked || l.status !== "planned" || l.kind !== "ride" || l.role === "long")) continue;
    const f = Z(e.settings, z(c))[te(c)];
    if (v.some((l) => {
      var k;
      return (((k = l.workout) == null ? void 0 : k.minutes) ?? 0) > f + 5;
    })) continue;
    t.date = h;
    const p = !J(e, A(h, -1)) && !J(e, A(h, 1));
    if (t.date = c, !p) continue;
    const d = `${j(t)} on ${H(c)}`;
    for (const l of v)
      l.date = c;
    return t.date = h, U(e, t, d, `Moved to ${H(h)} so there’s an easy day between hard sessions${v.length ? " (swapped with the easy ride)" : ""}.`);
  }
  return null;
}
function Dt(e, t, n) {
  var c, h;
  const s = e.items.find((v) => v.id === t);
  if (!s || s.status !== "missed" || s.kind === "event" || s.kind === "outside") return [];
  const r = s.kind === "ride" && ae({ ...s, status: "planned" }), a = ((c = s.workout) == null ? void 0 : c.minutes) ?? ((h = s.strength) == null ? void 0 : h.minutes) ?? 45;
  for (let v = 0; v < 7; v++) {
    const f = A(n, v);
    if (Z(e.settings, z(f))[te(f)] < Math.min(a, 45)) continue;
    if (s.kind === "strength") {
      if (e.items.some((l) => l.date === f && l.kind === "strength" && l.status === "planned") || J(e, A(f, 1))) continue;
    } else if (J(e, f) || se(e, f).some((l) => l.locked || l.status !== "planned") || r && (J(e, A(f, -1)) || J(e, A(f, 1)))) continue;
    const p = `${j(s)} on ${H(s.date)} (missed)`, d = [];
    if (s.kind === "ride") for (const l of se(e, f)) {
      const k = j(l);
      l.status = "skipped", d.push(U(e, l, k, `Replaced by your rescheduled ${s.workout.name}.`));
    }
    return s.date = f, s.status = "planned", s.locked = !0, d.push(U(e, s, p, `Rescheduled to ${H(f)}.`)), [...d, ...me(e, [z(f)], n)];
  }
  return [];
}
function Rt(e, t) {
  const n = e.filter((s) => s.date < t && s.restingHr).slice(-14).map((s) => s.restingHr);
  return n.length >= 3 ? n.reduce((s, r) => s + r, 0) / n.length : void 0;
}
function Pe(e, t = []) {
  let n = 0;
  const s = [], r = (h, v) => {
    n += h, s.push(v);
  };
  e.bodyBattery < 25 ? r(3, `Body Battery is very low (${e.bodyBattery})`) : e.bodyBattery < 45 && r(1, `Body Battery is low (${e.bodyBattery})`), e.sleepScore < 50 ? r(2, `Sleep score is poor (${e.sleepScore})`) : e.sleepScore < 65 && r(1, `Sleep score is fair (${e.sleepScore})`), e.hrvStatus === "poor" ? r(3, "HRV status is Poor") : e.hrvStatus === "low" ? r(2, "HRV status is Low") : e.hrvStatus === "unbalanced" && r(1, "HRV status is Unbalanced");
  const a = Rt(t, e.date);
  a && e.restingHr && e.restingHr - a >= 7 ? r(2, `Resting HR is ${Math.round(e.restingHr - a)} bpm above your usual`) : a && e.restingHr && e.restingHr - a >= 4 && r(1, `Resting HR is a little high (+${Math.round(e.restingHr - a)})`), e.feel <= 1 ? r(3, "You feel awful") : e.feel === 2 && r(1, "You feel below par");
  const c = n >= 4 ? "red" : n >= 2 ? "yellow" : "green";
  return s.length || s.push("Everything looks normal"), { level: c, reasons: s, score: n };
}
function Fe(e, t) {
  if (!(e != null && e.workout) || e.status !== "planned" || t.level === "green" || e.locked) return null;
  const n = e.workout;
  return t.level === "red" ? n.zone === "recovery" ? null : { workout: I("recovery", Math.min(45, n.minutes), 1), why: "Several recovery signals are off. Swap to an easy spin today; Coach will keep the week balanced." } : pe(n.zone) ? { workout: I(n.zone, n.minutes, Math.max(1, n.level - 1.5)), why: "Some signals are a bit low. Same workout type, easier version." } : n.minutes > 60 ? { workout: I(n.zone, Math.max(45, n.minutes - 30), n.level), why: "Some signals are a bit low. Shorter ride today." } : null;
}
const Bt = { 1: 0.5, 2: 0.6, 3: 0.68, 4: 0.75, 5: 0.82, 6: 0.88, 7: 0.93, 8: 0.98, 9: 1.03, 10: 1.08 };
function At(e, t, n, s) {
  const r = n ? Math.min(1.2, n * 1.06 / t) : Bt[Math.round(s ?? 4)] ?? 0.75;
  return Math.round(e / 60 * r * r * 100);
}
function Ve(e, t, n) {
  const s = At(t.minutes, e.settings.ftp, t.avgPower, t.rpe), r = {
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
  const a = [], c = e.items.find((f) => f.date === t.date && f.kind === "ride" && f.status === "planned");
  if (c != null && c.workout) {
    const f = j(c), p = s >= c.workout.tss * 0.7;
    c.status = p ? "done" : "skipped", a.push({
      itemId: c.id,
      date: t.date,
      before: f,
      after: p ? "Completed by your ride" : "Replaced by your ride",
      reason: p ? `Your ride (${s} TSS) covered the planned ${c.workout.tss} TSS.` : `Your ride counts instead (${s} TSS vs ${c.workout.tss} planned).`,
      at: Date.now()
    });
  }
  const h = A(t.date, 1);
  if ((ae(r) || (c != null && c.workout ? s >= c.workout.tss * 1.4 && s >= 100 : s >= 120)) && h >= n) {
    const f = e.items.find((p) => p.date === h && p.kind === "ride" && p.status === "planned" && !p.locked && p.workout && pe(p.workout.zone));
    if (f) {
      const p = j(f);
      f.workout = I("endurance", Math.min(f.workout.minutes, 75), 2), f.role = "easy", a.push({ itemId: f.id, date: h, before: p, after: j(f), reason: `Your ride on the ${t.date.slice(8)} was a big day (${s} TSS), so tomorrow is easier.`, at: Date.now() });
    }
  }
  return e.changes.unshift(...a), a.push(...me(e, [z(t.date), z(h)], n)), a;
}
function Pt(e, t, n) {
  const s = [], r = A(n, -21);
  for (const a of t) {
    if (!a || a.elapsed < 600) continue;
    const c = we(new Date(a.start));
    c < r || c > n || e.items.some((v) => {
      var f;
      return ((f = v.actual) == null ? void 0 : f.startedAt) && Math.abs(v.actual.startedAt - a.start) < 15 * 6e4;
    }) || s.push(...Ve(e, { date: c, minutes: a.elapsed / 60, avgPower: a.avgPower ?? void 0, name: a.name || "Ride Breakaway ride", source: a.mode ?? "classic", startedAt: a.start }, n));
  }
  return s;
}
function Ft(e, t) {
  const n = [];
  for (const s of e.items)
    s.status === "planned" && s.date < t && (s.kind === "ride" || s.kind === "strength") && (s.status = "missed", n.push(s));
  return n;
}
const Ke = "breakaway.coach5.state", Wt = "breakaway.coach.profile.v1", Je = (e) => {
  try {
    return JSON.parse(localStorage.getItem(e) || "null");
  } catch {
    return null;
  }
};
function zt(e) {
  var s;
  const t = Je(Ke);
  if (!(t && t.version === 5 && Array.isArray(t.items) && t.settings && Oe(t.settings.planStart))) return null;
  t.checkIns ?? (t.checkIns = []), t.changes ?? (t.changes = []), (s = t.settings).weekOverrides ?? (s.weekOverrides = {});
  const n = t.settings.event;
  return (n == null ? void 0 : n.name) === Ee.name && n.start === Ee.start ? (t.settings.event = { ...Lt }, ge(t, e)) : t;
}
function Ht() {
  const e = Je(Wt);
  return e && typeof e.ftp == "number" && e.ftp >= 80 && e.ftp <= 550 ? Math.round(e.ftp) : void 0;
}
function We(e, t) {
  return Tt({ ...e, planStart: t }, t);
}
function qt(e) {
  try {
    return localStorage.setItem(Ke, JSON.stringify(e)), !0;
  } catch {
    return !1;
  }
}
function Ue(e) {
  return e < 0.56 ? "recovery" : e < 0.76 ? "endurance" : e < 0.88 ? "tempo" : e < 0.95 ? "sweetspot" : e < 1.06 ? "threshold" : e < 1.2 ? "vo2" : "anaerobic";
}
const ze = (e) => e >= 3600 ? `${Math.floor(e / 3600)}:${String(Math.floor(e % 3600 / 60)).padStart(2, "0")}:${String(e % 60).padStart(2, "0")}` : `${Math.floor(e / 60)}:${String(e % 60).padStart(2, "0")}`;
function Qe(e, t) {
  const n = Math.round(e.start * t), s = Math.round(e.start * 100);
  if (e.end === void 0) return `${n} W for ${ze(e.sec)} (${s}% FTP)`;
  const r = Math.round(e.end * t), a = Math.round(e.end * 100);
  return `${n} to ${r} W over ${ze(e.sec)} (${s}–${a}% FTP)`;
}
function ue(e, t = {}) {
  const n = t.height ?? 40, s = 300, r = 1.5, a = e.steps.reduce((f, p) => f + p.sec, 0) || 1;
  let c = 0, h = "";
  for (const f of e.steps) {
    const p = f.sec / a * s, d = n - Math.min(f.start, r) / r * n, l = n - Math.min(f.end ?? f.start, r) / r * n, k = Math.max(f.start, f.end ?? f.start), L = t.ftp ? ` data-tip="${Qe(f, t.ftp)}"` : "";
    h += `<path class="z-${Ue(k)}"${L} d="M${c.toFixed(2)} ${n}L${c.toFixed(2)} ${d.toFixed(2)}L${(c + p).toFixed(2)} ${l.toFixed(2)}L${(c + p).toFixed(2)} ${n}Z"/>`, c += p;
  }
  const v = t.ftpLine ? `<line class="ftp" x1="0" x2="${s}" y1="${n - n / r}" y2="${n - n / r}"/>` : "";
  return `<svg class="graph ${t.cls ?? ""}" viewBox="0 0 ${s} ${n}" preserveAspectRatio="none" role="img" aria-label="${e.name} interval profile">${h}${v}</svg>`;
}
function It(e) {
  const t = document.createElement("div");
  t.className = "bc5-tip", t.setAttribute("role", "tooltip"), t.hidden = !0, e.append(t);
  let n = null;
  const s = (a, c, h) => {
    const v = a.closest("dialog") ?? e;
    t.parentElement !== v && v.append(t), t.textContent = a.getAttribute("data-tip"), t.hidden = !1, n == null || n.classList.remove("hot"), a.classList.add("hot"), n = a;
    const f = t.getBoundingClientRect(), p = Math.min(window.innerWidth - f.width - 8, Math.max(8, c - f.width / 2)), d = h - f.height - 14 < 8 ? h + 18 : h - f.height - 14;
    t.style.left = `${p}px`, t.style.top = `${d}px`;
  }, r = () => {
    t.hidden = !0, n == null || n.classList.remove("hot"), n = null;
  };
  e.addEventListener("pointermove", (a) => {
    if (a.pointerType !== "mouse") return;
    const c = a.target.closest(".graph path[data-tip]");
    c ? s(c, a.clientX, a.clientY) : n && r();
  }), e.addEventListener("pointerleave", (a) => {
    a.pointerType === "mouse" && r();
  }), e.addEventListener("pointerdown", (a) => {
    if (a.pointerType === "mouse") return;
    const c = a.target.closest(".graph.big path[data-tip], .alt .graph path[data-tip]");
    c ? s(c, a.clientX, a.clientY) : r();
  }), e.addEventListener("click", (a) => {
    a.pointerType && a.pointerType !== "mouse" && a.target.closest(".alt .graph") && (a.stopImmediatePropagation(), a.preventDefault());
  }, !0), e.addEventListener("scroll", r, !0);
}
const be = (e) => (e = Math.max(0, Math.floor(e)), `${Math.floor(e / 60)}:${String(e % 60).padStart(2, "0")}`);
function He(e, t, n) {
  let s = 0;
  for (let r = 0; r < e.steps.length; r++) {
    const a = e.steps[r];
    if (n < s + a.sec) {
      const c = e.steps[r + 1];
      return {
        index: r,
        target: ut(e, t, n),
        blockLeft: s + a.sec - n,
        zone: Ue(Math.max(a.start, a.end ?? a.start)),
        next: c ? Qe(c, t) : null
      };
    }
    s += a.sec;
  }
  return { index: e.steps.length - 1, target: 0, blockLeft: 0, zone: "recovery", next: null };
}
const qe = (e, t) => `
  <div class="rv">
    <div class="rv-top"><b class="rv-name">${e.name.replace(/[<>&]/g, "")}</b><span class="rv-left" data-k="left"></span></div>
    <div class="rv-main"><div><span class="rv-lbl">Target</span><b class="rv-target" data-k="w">—</b><span class="rv-unit">W</span></div>
      <div class="rv-live" data-k="livebox" hidden><span class="rv-lbl">You</span><b data-k="live">—</b><span class="rv-unit">W</span></div>
      <div><span class="rv-lbl">This block</span><b class="rv-block" data-k="block">—</b></div></div>
    <div class="rv-graph">${ue(e, { height: 40, ftpLine: !0, ftp: t })}<span class="rv-cursor" data-k="cur"></span></div>
    <div class="rv-next" data-k="next"></div>
    <div class="rv-actions"><span class="rv-paused" data-k="paused" hidden>Paused. Start pedaling to resume.</span>
      <button type="button" data-k="float" hidden>Float on top</button><button type="button" data-k="end">End workout</button></div>
  </div>`, Nt = `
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
  button:hover{border-color:#fff}`, Ze = () => window.documentPictureInPicture, $e = () => !!Ze();
function Ot(e, t) {
  let n = null, s = !1;
  const r = (d, l) => n == null ? void 0 : n.views.forEach((k) => k.querySelectorAll(`[data-k="${d}"]`).forEach(l));
  function a(d) {
    let l = 0;
    const k = [];
    for (const C of d.w.steps) {
      if (l >= d.t) break;
      k.push({ ...C, sec: Math.min(C.sec, d.t - l) }), l += C.sec;
    }
    const L = je(k);
    return d.t >= 300 ? { minutes: Math.round(d.t / 60), tss: L.tss, avgTarget: Math.round(L.if * d.ftp), startedAt: d.startedAt } : null;
  }
  function c(d) {
    var L;
    const l = n;
    if (!l) return null;
    n = null, l.hud.remove(), (L = l.pip) == null || L.close();
    const k = d ? a(l) : null;
    return k ? l.onFinish(k) : d && t("Ride ended before 5 minutes, so it wasn’t saved."), k;
  }
  function h() {
    var C;
    const d = n;
    if (!d) return;
    const l = e.isRiding(), k = He(d.w, d.ftp, d.t);
    k.target !== d.lastTarget && k.target > 0 && (e.setTarget(k.target), d.lastTarget = k.target);
    const L = d.live ?? ((C = e.getLivePower) == null ? void 0 : C.call(e)) ?? null;
    r("w", (T) => {
      T.textContent = String(k.target);
    }), r("left", (T) => {
      T.textContent = `${be(d.total - d.t)} left`;
    }), r("block", (T) => {
      T.textContent = be(k.blockLeft);
    }), r("next", (T) => {
      T.textContent = k.next ? `Next: ${k.next}` : "Last block";
    }), r("paused", (T) => {
      T.hidden = l, T.textContent = d.t === 0 ? "Start pedaling to begin." : "Paused. Start pedaling to resume.";
    }), r("livebox", (T) => {
      T.hidden = L === null;
    }), r("live", (T) => {
      T.textContent = L === null ? "—" : String(Math.round(L));
    }), r("cur", (T) => {
      T.style.left = `${d.t / d.total * 100}%`;
    }), d.views.forEach((T) => T.querySelectorAll(".graph path").forEach((F, R) => F.classList.toggle("done", R < k.index))), d.t >= d.total && c(!0);
  }
  async function v() {
    var k, L;
    const d = n, l = Ze();
    if (!(!d || !l || d.pip)) {
      if (l.window) {
        t("Your Ride Breakaway overlay is already floating and shows the Coach target.");
        return;
      }
      try {
        const C = await l.requestWindow({ width: 340, height: 240 });
        if (n !== d) {
          C.close();
          return;
        }
        d.pip = C;
        const T = C.document.createElement("style");
        T.textContent = Nt, C.document.head.append(T), C.document.title = `${d.w.name}, Breakaway Coach`, C.document.body.innerHTML = qe(d.w, d.ftp);
        const F = C.document.body.firstElementChild;
        (k = F.querySelector('[data-k="float"]')) == null || k.remove(), (L = F.querySelector('[data-k="end"]')) == null || L.addEventListener("click", () => c(!0)), d.views.push(F), d.hud.classList.add("floated"), C.addEventListener("pagehide", () => {
          const R = d.views.indexOf(F);
          R > 0 && d.views.splice(R, 1), d.pip = null, d.hud.classList.remove("floated");
        }), h();
      } catch {
        t("Your browser didn’t allow the floating window. The ride panel stays on this page.");
      }
    }
  }
  window.setInterval(() => {
    !n || s || (e.isRiding() && n.t++, h());
  }, 1e3);
  function f(d, l, k, L, C = {}) {
    var N;
    const T = d.workout;
    if (l !== "classic") {
      e.startWorkout ? e.startWorkout({ name: T.name, minutes: T.minutes, ftp: k, mode: l, steps: T.steps }) : e.launchMode(l), t(`${T.name} is paired with ${K[l]}. Ride as long as the workout says; it counts toward today when you finish.`);
      return;
    }
    c(!1);
    const F = T.steps.reduce((G, oe) => G + oe.sec, 0);
    e.launchMode("classic"), e.makeRoute(F, !0), e.setMode("target");
    const R = document.createElement("div");
    R.className = "bc5-hud", R.innerHTML = qe(T, k), document.body.append(R), n = { w: T, ftp: k, total: F, t: 0, startedAt: Date.now(), lastTarget: -1, live: null, hud: R, views: [R], pip: null, onFinish: L }, (N = R.querySelector('[data-k="end"]')) == null || N.addEventListener("click", () => c(!0));
    const _ = R.querySelector('[data-k="float"]');
    _ && $e() && (_.hidden = !1, _.addEventListener("click", () => void v())), h(), C.float && $e() && v();
  }
  return { start: f, runtime: {
    tick(d, l, k, L) {
      s = !0, n && (n.t = Math.min(n.total, n.t + Math.max(0, d)), n.live = L ? l : null, h());
    },
    finish() {
      const d = n == null ? void 0 : n.w.name, l = c(!0);
      if (!l || !d) return null;
      const k = document.createElement("section");
      return k.className = "bc5-review", k.innerHTML = `<h3>Breakaway Coach</h3><p>${d.replace(/[<>&]/g, "")} saved to today: ${l.minutes} min, ${l.tss} TSS.</p>`, k;
    },
    endCoaching() {
      c(!1);
    },
    snapshot() {
      if (!n) return null;
      const d = He(n.w, n.ftp, n.t);
      return { name: n.w.name, mode: "classic", control: "structured", remaining: be(n.total - n.t), target: d.target, done: n.t >= n.total };
    },
    get mode() {
      return n ? "classic" : null;
    },
    get active() {
      return !!n;
    }
  } };
}
const D = (e) => String(e ?? "").replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]), V = (e) => e >= 60 ? `${Math.floor(e / 60)}h${e % 60 ? ` ${String(e % 60).padStart(2, "0")}m` : ""}` : `${e}m`, Yt = ["classic", "cyclequest", "pedalkin"];
function jt(e, t) {
  const n = t.today ?? st, s = zt(n());
  let r = !s, a = s ?? We(Ce(n()), n()), c = /* @__PURE__ */ new Set();
  const h = () => {
    r || qt(a);
  }, v = Ot(t.bridge, (i) => le(i));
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
  const f = document.createElement("div");
  f.className = "bc5-toast", f.setAttribute("role", "status"), f.setAttribute("aria-live", "polite"), document.body.append(f);
  const p = (i) => e.querySelector(`[data-r="${i}"]`), d = p("dialog");
  function l() {
    const i = n();
    if (e.classList.toggle("in-setup", r), p("setup").hidden = !r, r) {
      oe(i), k(i);
      return;
    }
    k(i), F(i), _(i), N(i);
  }
  function k(i) {
    const o = a.settings.event, m = ne(i, o.start), g = L(i);
    if (r) {
      p("goal").innerHTML = "<span>Let’s build your plan</span>";
      return;
    }
    p("goal").innerHTML = `<b>${D(o.name)}</b><span>${m > 0 ? `${m} days to go` : m === 0 ? "Race day" : "Event complete"}</span>
      <span>${g ? D(g.label) : ""}</span><span>FTP ${a.settings.ftp} W</span>`;
  }
  const L = (i) => a.weeks.find((o) => o.start === z(i)), C = (i) => a.items.filter((o) => o.date === i), T = (i) => {
    const o = a.items.filter((x) => x.date >= i && x.date <= A(i, 6) && x.status !== "skipped" && x.status !== "missed"), m = o.reduce((x, b) => {
      var E, u;
      return x + (b.kind === "outside" ? b.actual.minutes : (((E = b.workout) == null ? void 0 : E.minutes) ?? 0) + (((u = b.strength) == null ? void 0 : u.minutes) ?? 0));
    }, 0), g = o.reduce((x, b) => {
      var E;
      return x + (b.kind === "outside" ? b.actual.tss : ((E = b.workout) == null ? void 0 : E.tss) ?? 0);
    }, 0), M = o.filter((x) => x.status === "done").reduce((x, b) => {
      var E, u;
      return x + (((E = b.actual) == null ? void 0 : E.tss) ?? ((u = b.workout) == null ? void 0 : u.tss) ?? 0);
    }, 0);
    return { min: m, tss: g, doneTss: M };
  };
  function F(i) {
    const o = a.weeks, m = o.map((u) => T(u.start).tss), g = Math.max(1, ...m), M = z(i), x = o.map((u, w) => {
      const S = u.phase === "event" ? 100 : Math.max(8, Math.round(m[w] / g * 100)), $ = u.start === M ? " current" : "";
      return `<button type="button" class="wk p-${u.phase}${u.recovery ? " rec" : ""}${$}" style="--h:${S}%" data-week="${u.start}"
        title="${D(u.label)}, week of ${H(u.start)}: ${m[w]} TSS"><span class="sr">${D(u.label)}</span></button>`;
    }).join(""), b = [];
    let E = 0;
    for (; E < o.length; ) {
      let u = E;
      for (; u + 1 < o.length && o[u + 1].phase === o[E].phase; ) u++;
      b.push(`<span class="ph p-${o[E].phase}" style="grid-column:${E + 1} / ${u + 2}">${bt(o[E].phase)}</span>`), E = u + 1;
    }
    p("season").innerHTML = `<div class="profile" style="--n:${o.length}">${x}</div><div class="phases" style="--n:${o.length}">${b.join("")}</div>`;
  }
  function R(i, o) {
    const m = i.date < o, g = i.status === "planned" && !m && i.kind !== "event" && i.kind !== "outside", M = i.status !== "planned" ? ` is-${i.status}` : "", x = c.has(i.id) ? " flash" : "", b = i.locked && i.kind !== "event" && i.kind !== "outside" ? '<span class="pin" title="You placed this. Coach won’t change it.">Yours</span>' : "", E = i.status === "done" ? '<span class="tick" aria-label="Done">✓</span>' : i.status === "missed" ? '<span class="miss">Missed</span>' : i.status === "skipped" ? '<span class="miss">Skipped</span>' : "", u = `data-item="${i.id}" ${g ? 'draggable="true"' : ""} tabindex="0"`;
    if (i.kind === "event") return `<div class="card k-event" ${u}><span class="flag" aria-hidden="true"></span><b>${D(i.eventLabel)}</b></div>`;
    if (i.kind === "outside") {
      const $ = i.actual;
      return `<div class="card k-outside${x}" ${u}><b>${D($.name)}</b><span class="meta">${V($.minutes)}, ${$.tss} TSS</span><span class="src">${$.source === "manual" ? "Outside" : K[$.source] ?? "Ride Breakaway"}</span></div>`;
    }
    if (i.kind === "strength") {
      const $ = i.strength;
      return `<div class="card k-strength${M}${x}" ${u}><b>Lift: ${D(($.name.split("— ")[1] ?? $.name).toLowerCase())}</b><span class="meta">${$.minutes}m, ${$.exercises.length} exercises</span>${b}${E}</div>`;
    }
    const w = i.workout, S = he(i, a.settings);
    return `<div class="card k-ride z-${w.zone}${M}${x}" ${u}>
      <b>${D(w.name)}</b><span class="meta">${Q[w.zone]}, ${V(w.minutes)}, ${w.tss} TSS</span>
      ${ue(w, { height: 22, ftp: a.settings.ftp })}
      <span class="foot"><span class="mode m-${S}">${K[S]}</span>${b}${E}</span></div>`;
  }
  function _(i) {
    var u;
    const o = p("cal"), m = o.scrollTop, g = !o.childElementCount, M = z(i), x = a.weeks.filter((w) => w.start >= A(M, -14)), b = '<div class="row head"><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div><div>Sun</div><div>Week</div></div>', E = x.map((w) => {
      const S = Z(a.settings, w.start), $ = [0, 1, 2, 3, 4, 5, 6].map((de) => {
        const Y = A(w.start, de), xe = ee(Y), nt = xe.getDate() === 1 || de === 0 ? H(Y) : String(xe.getDate());
        return `<div class="day ${[Y === i ? "today" : "", Y < i ? "past" : "", S[de] === 0 ? "off" : ""].join(" ")}" data-date="${Y}"><span class="num">${nt}</span>${C(Y).map((at) => R(at, i)).join("")}</div>`;
      }).join(""), W = T(w.start);
      return `<div class="row wk-${w.phase}${w.start === M ? " cur" : ""}" data-week-row="${w.start}">${$}
        <div class="sum"><b>${D(w.label)}</b><span>${V(W.min)}</span><span>${W.tss} TSS</span>${W.doneTss ? `<span class="done">${W.doneTss} done</span>` : ""}
        <button type="button" class="link" data-a="week" data-week="${w.start}">Edit this week</button></div></div>`;
    }).join("");
    o.innerHTML = b + E, g ? (u = o.querySelector(".row.cur")) == null || u.scrollIntoView({ block: "start" }) : o.scrollTop = m;
  }
  function N(i) {
    const o = C(i), m = o.find((S) => S.kind === "ride"), g = o.find((S) => S.kind === "strength"), M = a.checkIns.find((S) => S.date === i), x = M ? Pe(M, a.checkIns) : null, b = x && !(M != null && M.kept) ? Fe(m, x) : null, E = a.items.filter((S) => S.status === "missed" && S.date >= A(i, -7) && S.kind !== "strength");
    let u = `<section class="today"><h2>Today, ${ce(i)} ${H(i)}</h2>`;
    if (m != null && m.workout) {
      const S = m.workout, $ = he(m, a.settings);
      u += `<div class="tw z-${S.zone}"><h3>${D(S.name)}</h3><p class="meta">${Q[S.zone]}, ${V(S.minutes)}, ${S.tss} TSS, IF ${S.if.toFixed(2)}</p>
        ${ue(S, { height: 70, ftpLine: !0, cls: "big", ftp: a.settings.ftp })}<p>${D(S.summary)}</p>
        ${m.status === "planned" ? `<div class="go">${y(m)}
        <button type="button" class="primary" data-a="ride" data-item="${m.id}">Ride in ${K[$]}</button>
        ${$ === "classic" && $e() ? `<label class="chk"><input type="checkbox" data-a="float"${a.settings.floatRide !== !1 ? " checked" : ""}> Float the ride panel on top of other windows</label>` : ""}</div>` : `<p class="state">${m.status === "done" ? "Done. Nice work." : "Skipped"}</p>`}</div>`;
    } else o.some((S) => S.kind === "event") ? u += '<p class="rest">Race day. Eat early, start easy, ride your own pace on the climbs.</p>' : o.some((S) => S.kind === "outside") || (u += '<p class="rest">Rest day. Recovery is where the fitness shows up.</p>');
    g != null && g.strength && (u += `<button type="button" class="liftline" data-item="${g.id}">${D(g.strength.name)}, ${g.strength.minutes} min${g.status === "done" ? " ✓" : ""}</button>`), u += "</section>", u += '<section class="checkin"><h2>Morning check-in</h2>', x && M ? (u += `<p class="ready r-${x.level}"><b>${x.level === "green" ? "Good to go" : x.level === "yellow" ? "Take it a bit easier" : "Back off today"}</b></p>
        <ul class="why">${x.reasons.map((S) => `<li>${D(S)}</li>`).join("")}</ul>`, b && m && (u += `<div class="sug"><p>${D(b.why)}</p><p>Suggested: <b>${D(b.workout.name)}</b>, ${Q[b.workout.zone]} ${V(b.workout.minutes)}</p>
        <button type="button" class="primary" data-a="accept-sug" data-item="${m.id}">Use the easier ride</button> <button type="button" data-a="dismiss-sug">Keep the plan</button></div>`), u += '<button type="button" class="link" data-a="checkin-edit">Edit today’s numbers</button>') : u += B(), u += "</section>", E.length && (u += `<section class="missed"><h2>Missed this week</h2>${E.map((S) => {
      var $;
      return `<div class="mrow"><span>${D((($ = S.workout) == null ? void 0 : $.name) ?? "")} <small>${ce(S.date)}</small></span><button type="button" data-a="resched" data-item="${S.id}">Reschedule</button></div>`;
    }).join("")}</section>`);
    const w = a.changes.slice(0, 8);
    u += `<section class="changes"><h2>Plan changes</h2>${w.length ? `<ol>${w.map((S) => `<li><span class="when">${H(S.date)}</span> ${D(S.reason)}${S.before !== S.after ? `<span class="ba">${D(S.before)} <span aria-hidden="true">to</span><span class="sr"> became </span> ${D(S.after)}</span>` : ""}</li>`).join("")}</ol>` : '<p class="empty">Drag a workout to another day. Coach rebalances the week and explains every change here.</p>'}</section>`, p("side").innerHTML = u;
  }
  let G = !1;
  function oe(i) {
    const o = a.settings, m = !G, g = m ? Ht() : o.ftp, M = m ? { name: "", start: "", end: "" } : o.event, x = A(i, 7);
    p("setup").innerHTML = `<form class="setup" data-form="setup" novalidate>
      <h2 id="bc5SetupTitle">${G ? "Start a new plan" : "Welcome to Breakaway Coach"}</h2>
      <p class="lede">Three quick questions and Coach builds a training plan that fits your week. You can change any of it later in Plan settings.</p>
      <fieldset><legend>1. What are you training for?</legend>
        <label class="wide">Event name <input name="ename" maxlength="60" placeholder="Your race or big ride" value="${D(M.name)}"></label>
        <label>First day <input type="date" name="estart" min="${x}" value="${M.start}"></label>
        <label>Last day <span class="opt">(if it’s more than one day)</span><input type="date" name="eend" min="${x}" value="${M.end !== M.start ? M.end : ""}"></label>
        <label class="chk wide"><input type="checkbox" name="noevent"> No event yet. Build fitness over the next 16 weeks.</label>
      </fieldset>
      <fieldset><legend>2. Your FTP</legend>
        <label>FTP in watts <input type="number" name="ftp" min="80" max="550" placeholder="e.g. 250" value="${g ?? ""}"></label>
        <p class="note">Your functional threshold power. Not sure? Use your best recent estimate and update it later.</p>
      </fieldset>
      <fieldset><legend>3. Time you can train</legend>
        <p class="note">Minutes you can ride each day in a normal week. Use 0 for days you can’t train.</p>
        <div class="avail">${ve.map((b, E) => `<label>${b}<input type="number" name="a${E}" min="0" max="480" step="15" value="${o.availability[E]}"></label>`).join("")}</div>
        <p class="total" data-r="setup-total"></p>
      </fieldset>
      <p class="err" data-r="setup-err" role="alert"></p>
      <div class="btns"><button type="submit" class="primary">Build my plan</button>${G ? '<button type="button" data-a="setup-cancel">Keep my current plan</button>' : ""}</div>
    </form>`, re();
  }
  function re() {
    const i = e.querySelector('form[data-form="setup"]');
    if (!i) return;
    const o = [0, 1, 2, 3, 4, 5, 6].reduce((g, M) => g + Math.max(0, Number(i.elements.namedItem(`a${M}`).value) || 0), 0);
    p("setup-total").textContent = `${V(o)} a week`;
    const m = i.elements.namedItem("noevent").checked;
    for (const g of ["ename", "estart", "eend"]) i.elements.namedItem(g).disabled = m;
  }
  function y(i) {
    const o = ye(i), m = he(i), g = Yt.filter((x) => x !== m);
    return `${i.mode && i.mode !== o.mode ? `<p class="pick"><b>You chose ${K[m]}.</b> Coach’s pick is ${K[o.mode]}: ${D(o.why)}</p>` : `<p class="pick"><b>Coach’s pick: ${K[o.mode]}.</b> ${D(o.why)}</p>`}<p class="alts-modes">${g.map((x) => `<button type="button" class="link" data-a="mode" data-mode="${x}" data-item="${i.id}">${x === o.mode ? `Back to ${K[x]}` : `Ride in ${K[x]} instead`}</button>`).join(" ")}</p>`;
  }
  function B(i, o) {
    const m = o ?? { bodyBattery: 70, sleepScore: 75, hrvStatus: "balanced", feel: 3 };
    return `<form class="ci" data-form="checkin">
      <label>Body Battery <input name="bb" type="number" min="0" max="100" required value="${m.bodyBattery}"></label>
      <label>Sleep score <input name="sleep" type="number" min="0" max="100" required value="${m.sleepScore}"></label>
      <label>HRV status <select name="hrv">${["balanced", "unbalanced", "low", "poor"].map((g) => `<option value="${g}"${g === m.hrvStatus ? " selected" : ""}>${g[0].toUpperCase() + g.slice(1)}</option>`).join("")}</select></label>
      <label>Overnight HRV <input name="hrvms" type="number" min="5" max="250" placeholder="ms" value="${m.hrvMs ?? ""}"></label>
      <label>Resting HR <input name="rhr" type="number" min="25" max="120" placeholder="bpm" value="${m.restingHr ?? ""}"></label>
      <label>How do you feel? <select name="feel">${[[5, "Great"], [4, "Good"], [3, "Normal"], [2, "Below par"], [1, "Awful"]].map(([g, M]) => `<option value="${g}"${g === m.feel ? " selected" : ""}>${M}</option>`).join("")}</select></label>
      <button type="submit" class="primary">Save check-in</button></form>`;
  }
  function P(i) {
    d.innerHTML = `<form method="dialog" class="x"><button aria-label="Close">Close</button></form>${i}`, d.open || d.showModal();
  }
  function q(i) {
    const o = a.items.find(($) => $.id === i);
    if (!o) return;
    const m = n(), g = o.status === "planned" && o.date >= m, M = g && o.kind !== "event" ? `<label class="move">Move to <input type="date" data-a="move-date" data-item="${o.id}" min="${m}" value="${o.date}"></label>` : "", x = o.kind === "ride" || o.kind === "strength" ? `<div class="btns">${o.status === "planned" ? `<button type="button" data-a="done" data-item="${o.id}">Mark done</button><button type="button" data-a="skip" data-item="${o.id}">Skip</button>` : ""}
         ${o.status === "missed" ? `<button type="button" data-a="resched" data-item="${o.id}">Reschedule</button>` : ""}
         ${o.status !== "planned" && o.status !== "missed" ? `<button type="button" data-a="undo" data-item="${o.id}">Set back to planned</button>` : ""}</div>` : "";
    if (o.kind === "strength") {
      const $ = o.strength;
      P(`<h2>${D($.name)}</h2><p class="meta">${ce(o.date)} ${H(o.date)}, ${$.minutes} min. ${D($.focus)}.</p>
        <table class="ex"><thead><tr><th>Exercise</th><th>Sets</th><th>Reps</th><th>No gym?</th></tr></thead><tbody>
        ${$.exercises.map((W) => `<tr><td>${D(W.name)}${W.note ? `<small>${D(W.note)}</small>` : ""}</td><td>${W.sets}</td><td>${D(W.reps)}</td><td>${D(W.alt)}</td></tr>`).join("")}</tbody></table>
        <p class="note">Lift after your ride on the same day when you can, and keep 2 reps in reserve. Coach won’t move lifting sessions for you.</p>${M}${x}`);
      return;
    }
    if (o.kind !== "ride") {
      const $ = o.actual;
      P(`<h2>${D(o.eventLabel ?? ($ == null ? void 0 : $.name))}</h2><p class="meta">${ce(o.date)} ${H(o.date)}${$ ? `, ${V($.minutes)}, ${$.tss} TSS${$.avgPower ? `, ${$.avgPower} W average` : ""}` : ""}</p>
        ${o.kind === "outside" ? `<div class="btns"><button type="button" data-a="delete" data-item="${o.id}">Remove this ride</button></div>` : ""}`);
      return;
    }
    const b = o.workout, E = Z(a.settings, z(o.date))[te(o.date)], u = g ? ct(b, E) : [];
    let w = 0;
    const S = b.steps.map(($) => {
      const W = `<tr><td>${Math.floor(w / 60)}:${String(w % 60).padStart(2, "0")}</td><td>${V(Math.round($.sec / 60)) || `${$.sec}s`}</td><td>${$.end !== void 0 ? `${Math.round($.start * a.settings.ftp)}–${Math.round($.end * a.settings.ftp)}` : Math.round($.start * a.settings.ftp)} W</td></tr>`;
      return w += $.sec, W;
    }).join("");
    P(`<h2>${D(b.name)}</h2><p class="meta">${ce(o.date)} ${H(o.date)}. ${Q[b.zone]}, level ${b.level.toFixed(1)}, ${V(b.minutes)}, ${b.tss} TSS, IF ${b.if.toFixed(2)}${o.locked ? ". You placed this; Coach won’t change it." : ""}</p>
      ${ue(b, { height: 90, ftpLine: !0, cls: "big", ftp: a.settings.ftp })}<p>${D(b.summary)}</p>
      <div class="row2">${M}${g ? `<div class="pick-wrap">${y(o)}</div>` : ""}</div>
      ${x}
      ${u.length ? `<h3>Swap for</h3><div class="alts">${u.map(($, W) => `<button type="button" class="alt z-${$.zone}" data-a="swap" data-item="${o.id}" data-alt="${W}"><em>${_t(b, $)}</em><b>${D($.name)}</b><span>${Q[$.zone]}, ${V($.minutes)}, ${$.tss} TSS</span>${ue($, { height: 18, ftp: a.settings.ftp })}</button>`).join("")}</div>` : ""}
      <details><summary>Every block</summary><table class="steps"><thead><tr><th>Starts</th><th>Length</th><th>Target</th></tr></thead><tbody>${S}</tbody></table></details>`), d.dataset.alts = JSON.stringify(u);
  }
  function ie() {
    const i = a.settings;
    P(`<h2>Plan settings</h2><form data-form="settings" class="settings">
      <fieldset><legend>Your usual week</legend><p class="note">Minutes you can train each day. Leave 0 for days you can’t ride.</p>
      <div class="avail">${ve.map((o, m) => `<label>${o}<input type="number" name="a${m}" min="0" max="480" step="15" value="${i.availability[m]}"></label>`).join("")}</div>
      <p class="total" data-r="avail-total"></p></fieldset>
      <fieldset><legend>Fitness</legend><label>FTP (watts) <input type="number" name="ftp" min="80" max="550" value="${i.ftp}" required></label></fieldset>
      <fieldset><legend>Goal event</legend>
        <label>Name <input name="ename" value="${D(i.event.name)}" required maxlength="60"></label>
        <label>First day <input type="date" name="estart" value="${i.event.start}" required></label>
        <label>Last day <input type="date" name="eend" value="${i.event.end}" required></label>
        <label>Total miles <input type="number" name="emiles" value="${i.event.miles}" min="0"></label>
        <label>Climbing per day (ft) <input type="number" name="eclimb" value="${i.event.climbPerDayFt}" min="0" step="100"></label></fieldset>
      <p class="note">Saving rebuilds the plan from today. Workouts you moved or chose, and completed rides, stay as they are.</p>
      <div class="btns"><button type="submit" class="primary">Save and rebuild plan</button></div></form>
      <div class="restart"><h3>Start over</h3><p class="note">Set up a brand-new plan from scratch. Your current plan, check-ins and history on this browser are replaced.</p>
      <button type="button" data-a="restart">Start over with a new plan</button></div>`);
  }
  function Xe(i) {
    const o = Z(a.settings, i), m = !!a.settings.weekOverrides[i];
    P(`<h2>Week of ${H(i)}</h2><p class="note">Busy week? Set the time you actually have and Coach re-plans just this week.</p>
      <form data-form="week" data-week="${i}" class="settings"><div class="avail">${ve.map((g, M) => `<label>${g}<input type="number" name="a${M}" min="0" max="480" step="15" value="${o[M]}"></label>`).join("")}</div>
      <div class="btns"><button type="submit" class="primary">Re-plan this week</button>${m ? '<button type="button" data-a="week-reset" data-week="' + i + '">Use my usual week</button>' : ""}</div></form>`);
  }
  function et() {
    const i = n();
    P(`<h2>Log a ride</h2><p class="note">Outside rides count toward your plan. Rides in Spindlkin, Cycle Quest and Classic are added automatically.</p>
      <form data-form="log" class="settings">
        <label>Date <input type="date" name="date" value="${i}" max="${i}" required></label>
        <label>Name <input name="name" placeholder="Saturday group ride" maxlength="60"></label>
        <label>Duration (minutes) <input type="number" name="min" min="10" max="900" required></label>
        <label>Average power (W) <input type="number" name="pw" min="30" max="600" placeholder="optional"></label>
        <label>How hard was it? <select name="rpe">${[[3, "Easy"], [5, "Moderate"], [7, "Hard"], [9, "Very hard"]].map(([o, m]) => `<option value="${o}"${o === 5 ? " selected" : ""}>${m}</option>`).join("")}</select></label>
        <button type="submit" class="primary">Save ride</button></form>`);
  }
  function O(i, o) {
    c = new Set(i.map((g) => g.itemId)), h(), l();
    const m = i.filter((g) => !g.reason.startsWith("You ")).length;
    le(o ?? (i.length ? m ? `Plan updated. Coach made ${m} adjustment${m === 1 ? "" : "s"} to keep the week balanced.` : "Plan updated." : "No change.")), window.setTimeout(() => {
      c.clear(), e.querySelectorAll(".flash").forEach((g) => g.classList.remove("flash"));
    }, 2400);
  }
  let Me = 0;
  function le(i) {
    const o = f;
    o.textContent = i, o.classList.add("on"), clearTimeout(Me), Me = window.setTimeout(() => o.classList.remove("on"), 4200);
  }
  e.addEventListener("click", (i) => {
    var x, b, E;
    const o = i.target.closest("[data-a],[data-item],[data-week]");
    if (!o) return;
    const m = o.dataset.a, g = o.dataset.item ?? "", M = n();
    switch (m) {
      case "close":
        (x = t.onClose) == null || x.call(t);
        return;
      case "settings":
        r || ie();
        return;
      case "restart": {
        if (o.dataset.armed !== "1") {
          o.dataset.armed = "1", o.textContent = "Click again to replace your plan";
          return;
        }
        G = !0, r = !0, d.close(), l();
        return;
      }
      case "setup-cancel":
        G = !1, r = !1, l();
        return;
      case "log":
        r || et();
        return;
      case "week":
        Xe(o.dataset.week);
        return;
      case "week-reset":
        delete a.settings.weekOverrides[o.dataset.week], a = ge(a, Ie(M, o.dataset.week)), d.close(), O([], "This week is back to your usual schedule.");
        return;
      case "ride": {
        const u = a.items.find((w) => w.id === g);
        if (!u) return;
        (b = t.onRideStart) == null || b.call(t), v.start(u, he(u, a.settings), a.settings.ftp, (w) => {
          u.status = "done", u.actual = { minutes: w.minutes, tss: w.tss, avgPower: w.avgTarget, source: "classic", name: u.workout.name, startedAt: w.startedAt }, O([], `${u.workout.name} saved: ${w.minutes} min, ${w.tss} TSS.`);
        }, { float: a.settings.floatRide !== !1 });
        return;
      }
      case "done":
      case "skip":
      case "undo": {
        const u = Et(a, g, m === "done" ? "done" : m === "skip" ? "skipped" : a.items.find((w) => w.id === g).date < M ? "missed" : "planned", M);
        d.close(), O(u, m === "done" ? "Marked done." : m === "skip" ? "Skipped. The rest of the week is unchanged unless it needed balancing." : "Set back.");
        return;
      }
      case "resched": {
        const u = Dt(a, g, M);
        d.open && d.close(), O(u, u.length ? void 0 : "No open day in the next week has room for it. Try moving it yourself.");
        return;
      }
      case "swap": {
        const w = JSON.parse(d.dataset.alts || "[]")[Number(o.dataset.alt)];
        if (!w) return;
        const S = Ae(a, g, w, M);
        d.close(), O(S);
        return;
      }
      case "accept-sug": {
        const u = a.items.find(($) => $.id === g), w = a.checkIns.find(($) => $.date === M);
        if (!u || !w) return;
        const S = Fe(u, Pe(w, a.checkIns));
        if (!S) return;
        O(Ae(a, g, S.workout, M, "Eased today based on your morning check-in."));
        return;
      }
      case "dismiss-sug": {
        const u = a.checkIns.find((w) => w.date === M);
        u && (u.kept = !0), h(), l();
        return;
      }
      case "checkin-edit": {
        const u = e.querySelector(".checkin");
        u && (u.innerHTML = `<h2>Morning check-in</h2>${B(M, a.checkIns.find((w) => w.date === M))}`);
        return;
      }
      case "delete":
        a.items = a.items.filter((u) => u.id !== g), d.close(), O([], "Ride removed.");
        return;
      case "mode": {
        const u = a.items.find((S) => S.id === g);
        if (!u) return;
        const w = o.dataset.mode;
        u.mode = w === ye(u).mode ? void 0 : w, h(), l(), d.open && q(u.id);
        return;
      }
      case "move-date":
      case "float":
        return;
    }
    if (o.dataset.week && o.classList.contains("wk")) {
      (E = e.querySelector(`[data-week-row="${o.dataset.week}"]`)) == null || E.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
      return;
    }
    g && !m && q(g);
  }), e.addEventListener("keydown", (i) => {
    const o = i.target;
    (i.key === "Enter" || i.key === " ") && o.matches(".card[data-item]") && (i.preventDefault(), q(o.dataset.item));
  }), e.addEventListener("input", (i) => {
    i.target.closest('form[data-form="setup"]') && re();
  }), e.addEventListener("change", (i) => {
    const o = i.target;
    if (o.closest('form[data-form="setup"]')) {
      re();
      return;
    }
    const m = n();
    if (o.dataset.a === "float") {
      a.settings.floatRide = o.checked, h();
      return;
    }
    if (o.dataset.a === "move-date" && o.value) {
      const g = Be(a, o.dataset.item, o.value, m);
      d.close(), O(g);
    }
  }), e.addEventListener("submit", (i) => {
    const o = i.target;
    if (!o.dataset.form) return;
    i.preventDefault();
    const m = new FormData(o), g = (b) => Number(m.get(b)), M = n(), x = (b) => m.get(b) === "" || m.get(b) === null ? void 0 : Number(m.get(b));
    if (o.dataset.form === "setup") {
      const b = (Y) => {
        p("setup-err").textContent = Y;
      }, E = m.get("noevent") === "on";
      let u = String(m.get("estart") ?? ""), w = String(m.get("eend") ?? "") || u;
      const S = E ? "Fitness block" : String(m.get("ename") ?? "").trim();
      if (E)
        u = A(M, 112), w = u;
      else {
        if (!S) return b("Give your event a name.");
        if (!Oe(u)) return b("Pick the first day of your event.");
        if (u < A(M, 7)) return b("Pick an event at least a week away, or choose “No event yet”.");
        if (w < u) return b("The last day can’t be before the first day.");
        if (ne(u, w) > 21) return b("Coach plans events up to three weeks long.");
      }
      const $ = g("ftp");
      if (!($ >= 80 && $ <= 550)) return b("Enter an FTP between 80 and 550 watts.");
      const W = [0, 1, 2, 3, 4, 5, 6].map((Y) => Math.max(0, Math.min(480, g(`a${Y}`) || 0)));
      if (W.filter((Y) => Y >= 30).length < 2) return b("Coach needs at least two days with 30 minutes or more.");
      const de = { ...Ce(M), ftp: $, availability: W, event: { name: S, start: u, end: w, miles: 0, climbPerDayFt: 0 } };
      a = We(de, M), r = !1, G = !1, h(), p("cal").innerHTML = "", l(), le(`Your plan is ready: ${a.weeks.length} weeks to ${S}.`);
      return;
    }
    if (o.dataset.form === "checkin") {
      const b = { date: M, bodyBattery: g("bb"), sleepScore: g("sleep"), hrvStatus: m.get("hrv"), hrvMs: x("hrvms"), restingHr: x("rhr"), feel: g("feel") };
      a.checkIns = [...a.checkIns.filter((E) => E.date !== M), b].slice(-120), h(), l();
      return;
    }
    if (o.dataset.form === "settings") {
      const b = a.settings, E = String(m.get("estart")), u = String(m.get("eend"));
      if (u < E) {
        le("The last day of the event has to be on or after the first day.");
        return;
      }
      b.availability = [0, 1, 2, 3, 4, 5, 6].map((w) => Math.max(0, g(`a${w}`))), b.ftp = Math.min(550, Math.max(80, g("ftp"))), b.event = { name: String(m.get("ename")).trim() || "Goal event", start: E, end: u, miles: g("emiles"), climbPerDayFt: g("eclimb") }, a = ge(a, M), d.close(), O([], "Plan rebuilt from today. Your moved and completed workouts were kept.");
      return;
    }
    if (o.dataset.form === "week") {
      const b = o.dataset.week;
      a.settings.weekOverrides[b] = [0, 1, 2, 3, 4, 5, 6].map((E) => Math.max(0, g(`a${E}`))), a = ge(a, Ie(M, b)), d.close(), O([], `Week of ${H(b)} re-planned around your time.`);
      return;
    }
    if (o.dataset.form === "log") {
      const b = Ve(a, { date: String(m.get("date")), minutes: g("min"), avgPower: x("pw"), rpe: g("rpe"), name: String(m.get("name") || "").trim() || void 0 }, M);
      d.close(), O(b, b.length > 1 ? void 0 : "Ride saved.");
      return;
    }
  }), e.addEventListener("dragstart", (i) => {
    const o = i.target.closest('.card[draggable="true"]');
    !o || !i.dataTransfer || (i.dataTransfer.setData("text/plain", o.dataset.item), i.dataTransfer.effectAllowed = "move", o.classList.add("dragging"), e.classList.add("is-dragging"));
  }), e.addEventListener("dragend", () => {
    e.classList.remove("is-dragging"), e.querySelectorAll(".dragging,.drop").forEach((i) => i.classList.remove("dragging", "drop"));
  }), e.addEventListener("dragover", (i) => {
    const o = i.target.closest(".day");
    !o || o.dataset.date < n() || (i.preventDefault(), e.querySelectorAll(".drop").forEach((m) => m !== o && m.classList.remove("drop")), o.classList.add("drop"));
  }), e.addEventListener("drop", (i) => {
    var g;
    const o = i.target.closest(".day"), m = (g = i.dataTransfer) == null ? void 0 : g.getData("text/plain");
    !o || !m || (i.preventDefault(), O(Be(a, m, o.dataset.date, n())));
  });
  async function tt() {
    const i = n();
    if (r) {
      l();
      return;
    }
    Ft(a, i);
    try {
      const o = await t.bridge.getPlatformRides(), m = Pt(a, o, i);
      m.length && (h(), le(`Added ${m.filter((g) => /ride/i.test(g.reason)).length || "new"} Ride Breakaway ride(s) to your calendar.`));
    } catch {
    }
    h(), l();
  }
  return It(e), l(), { refresh: tt, render: l, runtime: v.runtime, get state() {
    return a;
  } };
}
const Ie = (e, t) => e > t ? e : t;
function _t(e, t) {
  return t.zone !== e.zone ? t.zone === "recovery" ? "Recovery spin" : `${Q[t.zone]} instead` : t.minutes < e.minutes ? `${e.minutes - t.minutes} min shorter` : t.minutes > e.minutes ? `${t.minutes - e.minutes} min longer` : t.level < e.level ? "Easier" : "Harder";
}
const Ne = "https://fonts.googleapis.com/css2?family=Barlow+Semi+Condensed:wght@500;600;700&family=Barlow:wght@400;500;600&display=swap";
function Vt(e, t = {}) {
  if (!document.querySelector(`link[href="${Ne}"]`)) {
    const h = document.createElement("link");
    h.rel = "stylesheet", h.href = Ne, document.head.append(h);
  }
  const n = document.createElement("div");
  n.id = "breakawayCoachScreen", n.hidden = !0, n.setAttribute("role", "region"), n.setAttribute("aria-label", "Breakaway Coach"), document.body.append(n);
  const s = () => {
    n.hidden = !0, document.body.classList.remove("coach-planning");
  }, r = jt(n, { bridge: e, onClose: t.openOnMount ? void 0 : s, onRideStart: t.openOnMount ? void 0 : s }), a = () => {
    n.hidden = !1, document.body.classList.add("coach-planning"), r.refresh();
  };
  document.addEventListener("click", (h) => {
    h.target instanceof Element && h.target.closest("#openBreakawayCoach") && a();
  }), document.addEventListener("keydown", (h) => {
    h.key === "Escape" && !n.hidden && !n.querySelector("dialog[open]") && !t.openOnMount && s();
  }), t.openOnMount && a();
  const c = r.runtime;
  return {
    tick: c.tick,
    finish: c.finish,
    endCoaching: c.endCoaching,
    snapshot: c.snapshot,
    get mode() {
      return c.mode;
    },
    get active() {
      return c.active;
    },
    open: a,
    close: s
  };
}
export {
  Vt as mountCoach
};
