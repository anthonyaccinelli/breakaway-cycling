// The red zone: after a few seconds at 150% of FTP or more, the battlefield goes wild. Fire,
// explosions and lightning land on the enemies; the rider glows. Looks only: no extra damage.
// game.js draws it on a 320 × 120 canvas over the battlefield, in field pixels.

export const RED_ZONE = Object.freeze({
  share: 1.5, // of FTP
  holdSeconds: 3, // in red this long before it starts
  graceSeconds: 1, // a dip shorter than this doesn't reset the hold
  frameMs: 80, // 8 frames, looping
  frames: 8,
  strikeFrames: [1, 5] // lightning hits every enemy and they flash white
});

const FIRE = ['#fffbe0', '#ffe14a', '#ffa21f', '#f0521c', '#b3201a', '#5a1010'];

// Counts seconds held in red. step(share, dt) → true once the hold has run.
export function redZoneTimer() {
  let held = 0,
    below = 0;
  return {
    step(share, dt) {
      if (share >= RED_ZONE.share) {
        held += dt;
        below = 0;
      } else if ((below += dt) >= RED_ZONE.graceSeconds) held = 0;
      return held >= RED_ZONE.holdSeconds;
    },
    reset() {
      held = below = 0;
    }
  };
}

export const isStrikeFrame = frame => RED_ZONE.strikeFrames.includes(frame);

// Outline data for an enemy's sprite drawn at w × h: per column, its lowest and highest pixel
// (-1 for an empty column). `alpha` is the sprite's alpha at that size, row by row.
export function spriteEdges(alpha, w, h) {
  const feet = [],
    tops = [];
  for (let x = 0; x < w; x++) {
    let lo = -1,
      hi = -1;
    for (let y = 0; y < h; y++)
      if (alpha[y * w + x]) {
        if (hi < 0) hi = y;
        lo = y;
      }
    feet.push(lo);
    tops.push(hi);
  }
  return { feet, tops };
}

// Draws one frame (0–7). foes: [{ left, top, w, h, edges, alpha }] in field pixels;
// rider: { left, top, alpha (34 × 32) }.
export function drawRedZone(g, frame, foes, rider) {
  let seed = 1000 + frame * 7919;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const P = (x, y, c) => {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= 320 || y >= 120) return;
    g.fillStyle = c;
    g.fillRect(x, y, 1, 1);
  };
  const line = (x0, y0, x1, y1, c) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) P(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, c);
  };
  const bolt = (x, y, tx, ty, core, glow, steps) => {
    let px = x,
      py = y;
    for (let i = 1; i <= steps; i++) {
      const last = i === steps,
        nx = x + ((tx - x) * i) / steps + (last ? 0 : (rnd() - 0.5) * 8),
        ny = y + ((ty - y) * i) / steps + (last ? 0 : (rnd() - 0.5) * 3);
      line(px + 1, py, nx + 1, ny, glow);
      line(px - 1, py, nx - 1, ny, glow);
      line(px, py, nx, ny, core);
      if (rnd() < 0.3) line(nx, ny, nx + (rnd() - 0.5) * 10, ny + rnd() * 5, glow);
      px = nx;
      py = ny;
    }
  };
  const strike = isStrikeFrame(frame);
  g.clearRect(0, 0, 320, 120);
  // Speed lines streaming past.
  for (let k = 0; k < 9; k++) {
    const y = 8 + ((k * 13 + frame * 3) % 100),
      x = (((k * 37 - frame * 15) % 320) + 320) % 320;
    line(x, y, x + 6 + (k % 3) * 4, y, k % 2 ? 'rgb(255 255 255 / 0.55)' : 'rgb(255 240 200 / 0.4)');
  }
  // The rider's aura: two flickering rings around the sprite.
  if (rider) {
    const solid = (x, y) => x >= 0 && y >= 0 && x < 34 && y < 32 && rider.alpha[y * 34 + x];
    const colors = [frame % 2 ? '#ffe14a' : '#fff6b0', frame % 2 ? '#ff6a1f' : '#ffb02a'];
    for (let ring = 2; ring >= 1; ring--)
      for (let y = -2; y < 34; y++)
        for (let x = -2; x < 36; x++) {
          if (solid(x, y)) continue;
          let near = false;
          for (let dy = -ring; dy <= ring && !near; dy++)
            for (let dx = -ring; dx <= ring; dx++)
              if (Math.abs(dx) + Math.abs(dy) <= ring && solid(x + dx, y + dy)) {
                near = true;
                break;
              }
          if (near && (ring === 1 || rnd() < 0.7)) P(rider.left + x, rider.top + y, colors[ring - 1]);
        }
    // Sparks off both tires.
    for (const wx of [rider.left + 7, rider.left + 25])
      for (let k = 0; k < 5; k++) {
        const t = rnd();
        P(wx - 2 - t * 10, rider.top + 29 - rnd() * 3 * t, rnd() < 0.5 ? '#ffffff' : '#ffe14a');
      }
  }
  // Fire: each enemy burns from its feet up, with embers along its back.
  foes.forEach((f, n) => {
    const { feet, tops } = f.edges;
    for (let x = 0; x < f.w; x++) {
      if (feet[x] < 0) continue;
      const body = feet[x] - tops[x],
        wave = Math.sin(x * 0.6 + frame * 1.7 + n) * 3 + Math.sin(x * 0.27 - frame * 1.1) * 2,
        h = Math.max(2, Math.round(Math.min(body, 30) * 0.32 + 3 + wave * 0.8 + rnd() * 3));
      for (let y = 0; y < h; y++) {
        const t = y / h,
          on = f.alpha[(feet[x] + 1 - y) * f.w + x];
        let i = Math.min(5, Math.floor(t * 4.5 + rnd() * 0.9));
        if (rnd() < 0.1 * (1 - t)) i = 0;
        if ((t > 0.45 && rnd() < 0.45) || (t > 0.2 && on && rnd() < 0.35)) continue;
        P(f.left + x, f.top + feet[x] + 1 - y, FIRE[i]);
      }
      if (rnd() < 0.25)
        P(f.left + x, f.top + feet[x] - h - 1 - rnd() * 6, rnd() < 0.5 ? '#ffe14a' : '#ffa21f');
      if (rnd() < 0.6)
        P(f.left + x, f.top + tops[x] - 1 - (rnd() < 0.3 ? 1 : 0), rnd() < 0.5 ? '#ffa21f' : '#ffe14a');
    }
  });
  // Explosions: fireballs on the enemies at staggered times, white flash → fire → smoke.
  foes.forEach((f, n) => {
    for (const [start, fx, fy] of [
      [(3 + n * 4) % 8, 0.42, 0.35],
      [(5 + n * 3) % 8, 0.7, 0.62]
    ]) {
      const age = (frame - start + 8) % 8;
      if (age > 3) continue;
      const bx = f.left + f.w * fx,
        by = f.top + f.h * fy,
        r = [3, 5, 7, 9][age] * Math.min(1.4, Math.max(0.7, f.w / 48));
      const layers = [
        ['#ffffff'],
        ['#fff3a0', '#ffffff'],
        ['#ff7a1f', '#ffd23a', '#fff3a0'],
        ['#4a3a3a', '#7a2a1a', '#c2401c']
      ][age];
      layers.forEach((c, i) => {
        const rr = r - i * Math.max(1, Math.floor(r / 3));
        for (let y = -rr; y <= rr; y++)
          for (let x = -rr; x <= rr; x++)
            if (x * x + y * y * 1.4 <= rr * rr && rnd() < (age === 3 && i === 0 ? 0.55 : 0.97))
              P(bx + x, by + y, c);
      });
      for (let k = 0; k < 10; k++) {
        const t = rnd() * 6.283,
          rr = r + 1 + rnd() * 5;
        P(bx + Math.cos(t) * rr, by + Math.sin(t) * rr * 0.8, age < 2 ? '#ffe14a' : '#3a2a2a');
      }
    }
  });
  // Lightning: a bolt from the sky into every enemy on strike frames; crackle between.
  foes.forEach((f, n) => {
    const tx = f.left + f.w / 2 + n * 3,
      ty = f.top + f.h / 2;
    if (strike) {
      bolt(tx - 6 + rnd() * 12, -2, tx, ty, '#fff36a', n % 2 ? '#2fa8ff' : '#7a4cff', 6);
      for (let k = 0; k < 18; k++) {
        const t = rnd() * 6.283,
          rr = 2 + rnd() * 8;
        P(tx + Math.cos(t) * rr, ty + Math.sin(t) * rr * 0.8, k % 3 ? '#ffffff' : '#c9b8ff');
      }
    } else if ((frame + n) % 2 === 0) {
      const sx = f.left + f.w * (0.15 + rnd() * 0.65),
        sy = f.top + f.h * (0.2 + rnd() * 0.55),
        a = rnd() * 6.283,
        r = 12 + rnd() * 8;
      bolt(
        sx,
        sy,
        sx + Math.cos(a) * r,
        sy + Math.sin(a) * r * 0.6,
        '#ffffff',
        frame % 4 ? '#5fd0ff' : '#9a7cff',
        3
      );
    }
  });
}
