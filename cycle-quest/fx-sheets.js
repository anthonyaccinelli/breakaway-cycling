// Battle effect sprite sheets (generated from the effect packs' JSON). One row per sheet:
// w × h frames, n frames at fps; (ox, oy) is the anchor: the point of impact or the target's feet.
export const FX_SHEETS = Object.freeze({
  hit: {
    file: 'fx/hit-steel-32.png',
    w: 32,
    h: 32,
    n: 8,
    fps: 20,
    loop: false,
    ox: 16,
    oy: 16
  },
  crit: {
    file: 'fx/crit-gold-48.png',
    w: 48,
    h: 48,
    n: 10,
    fps: 20,
    loop: false,
    ox: 24,
    oy: 24
  },
  megacrit: {
    file: 'fx/crit-fire-64.png',
    w: 64,
    h: 64,
    n: 12,
    fps: 20,
    loop: false,
    ox: 32,
    oy: 32
  },
  dive: {
    file: 'fx/claw-steel-48.png',
    w: 48,
    h: 48,
    n: 10,
    fps: 20,
    loop: false,
    ox: 22,
    oy: 24
  },
  shielded: {
    file: 'fx/hit-frost-32.png',
    w: 32,
    h: 32,
    n: 8,
    fps: 20,
    loop: false,
    ox: 16,
    oy: 16
  },
  heavy: {
    file: 'fx/cleave-steel-64.png',
    w: 64,
    h: 64,
    n: 12,
    fps: 20,
    loop: false,
    ox: 28,
    oy: 32
  },
  block: {
    file: 'fx/barrier-gold-48.png',
    w: 48,
    h: 48,
    n: 16,
    fps: 20,
    loop: false,
    ox: 24,
    oy: 47
  },
  charge: {
    file: 'fx/shockwave-gold-48.png',
    w: 48,
    h: 48,
    n: 12,
    fps: 12,
    loop: false,
    ox: 24,
    oy: 24
  },
  heal: {
    file: 'fx/heal-green-48.png',
    w: 48,
    h: 48,
    n: 16,
    fps: 20,
    loop: false,
    ox: 24,
    oy: 47
  },
  potion: {
    file: 'fx/heal-blue-48.png',
    w: 48,
    h: 48,
    n: 16,
    fps: 20,
    loop: false,
    ox: 24,
    oy: 47
  },
  tonic: {
    file: 'fx/mana-gold-48.png',
    w: 48,
    h: 48,
    n: 16,
    fps: 20,
    loop: false,
    ox: 24,
    oy: 47
  },
  revive: {
    file: 'fx/revive-gold-48.png',
    w: 48,
    h: 48,
    n: 16,
    fps: 20,
    loop: false,
    ox: 24,
    oy: 47
  },
  levelup: {
    file: 'fx/levelup-gold-48.png',
    w: 48,
    h: 48,
    n: 16,
    fps: 20,
    loop: false,
    ox: 24,
    oy: 47
  },
  'death-smoke': {
    file: 'fx/smoke-dust-48.png',
    w: 48,
    h: 48,
    n: 12,
    fps: 12,
    loop: false,
    ox: 24,
    oy: 24
  },
  'death-blast': {
    file: 'fx/blast-fire-48.png',
    w: 48,
    h: 48,
    n: 12,
    fps: 12,
    loop: false,
    ox: 24,
    oy: 24
  },
  'death-debris': {
    file: 'fx/debris-fire-48.png',
    w: 48,
    h: 48,
    n: 12,
    fps: 12,
    loop: false,
    ox: 24,
    oy: 24
  },
  'death-cluster': {
    file: 'fx/cluster-fire-48.png',
    w: 48,
    h: 48,
    n: 12,
    fps: 12,
    loop: false,
    ox: 24,
    oy: 24
  },
  'death-plasma': {
    file: 'fx/plasma-arcane-48.png',
    w: 48,
    h: 48,
    n: 12,
    fps: 12,
    loop: false,
    ox: 24,
    oy: 24
  },
  'death-shock': {
    file: 'fx/shockwave-gold-48.png',
    w: 48,
    h: 48,
    n: 12,
    fps: 12,
    loop: false,
    ox: 24,
    oy: 24
  },
  tirefire: {
    file: 'fx/projectile-fire-32.png',
    w: 32,
    h: 32,
    n: 8,
    fps: 12,
    loop: true,
    ox: 21,
    oy: 16
  },
  burn: {
    file: 'fx/burn-fire-48.png',
    w: 48,
    h: 48,
    n: 16,
    fps: 12,
    loop: true,
    ox: 24,
    oy: 47
  },
  thunder: {
    file: 'fx/thunder-yellow-64.png',
    w: 64,
    h: 64,
    n: 20,
    fps: 20,
    loop: false,
    ox: 32,
    oy: 63
  },
  blast: {
    file: 'fx/blast-fire-48.png',
    w: 48,
    h: 48,
    n: 12,
    fps: 12,
    loop: false,
    ox: 24,
    oy: 24
  },
  aura: {
    file: 'fx/buff-fire-48.png',
    w: 48,
    h: 48,
    n: 16,
    fps: 12,
    loop: true,
    ox: 24,
    oy: 47
  },
  'xmas-crit': {
    file: 'fx/star-festive-64.png',
    w: 64,
    h: 64,
    n: 20,
    fps: 20,
    loop: false,
    ox: 32,
    oy: 63
  },
  'xmas-dive': {
    file: 'fx/snowball-snow-48.png',
    w: 48,
    h: 48,
    n: 16,
    fps: 20,
    loop: false,
    ox: 24,
    oy: 47
  }
});
