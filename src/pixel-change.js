// Into a fight or an encounter and back, in pixels (owner, Dec 31: "Pixel fade for Spindlkin and
// spin for Pedalborn"). From a small picture of where the rider was to a small picture of where
// they are going, on one canvas over both. Presentation only; each game says what its pictures are.
const STYLES = {
  fade: { ms: 1000, draw: fade },
  spin: { ms: 1300, draw: spin }
};
const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = t => ((t = clamp(t)), t * t * (3 - 2 * t));
function hash(x, y) {
  let h = Math.imul(x + 1, 374761393) ^ Math.imul(y + 1, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// Blocks grow, turn over one by one in a steady random order, and shrink back to the new picture.
function fade(out, a, b, t, W, H) {
  const SIZES = [1, 2, 3, 5, 6, 10],
    k = 1 - Math.abs(t * 2 - 1),
    size = SIZES[Math.min(SIZES.length - 1, Math.floor(Math.min(1, k * 1.5) * SIZES.length))],
    turned = smooth((t - 0.22) / 0.56);
  for (let y = 0; y < H; y += size)
    for (let x = 0; x < W; x += size) {
      const from = hash(Math.floor(x / 10), Math.floor(y / 10)) < turned ? b : a,
        c = from[Math.min(H - 1, y + (size >> 1)) * W + Math.min(W - 1, x + (size >> 1))];
      for (let j = y; j < Math.min(H, y + size); j++) out.fill(c, j * W + x, j * W + Math.min(W, x + size));
    }
}
// The picture winds up around the middle and unwinds as the new one.
function spin(out, a, b, t, W, H) {
  const k = 1 - Math.abs(t * 2 - 1),
    wind = smooth(k),
    way = t < 0.5 ? 1 : -1,
    turned = clamp((t - 0.42) / 0.16),
    R = Math.hypot(W, H) / 2,
    size = k > 0.75 ? 4 : k > 0.4 ? 3 : k > 0.12 ? 2 : 1,
    zoom = 1 - wind * 0.35;
  for (let y = 0; y < H; y += size)
    for (let x = 0; x < W; x += size) {
      const dx = x + size / 2 - W / 2,
        dy = y + size / 2 - H / 2,
        near = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / R),
        angle = way * wind * (0.5 + 7.5 * near * near),
        s = Math.sin(angle),
        c = Math.cos(angle);
      // Past the edge the picture mirrors, so no blank corner ever shows.
      let u = Math.abs(Math.round((dx * c - dy * s) * zoom + W / 2)),
        v = Math.abs(Math.round((dx * s + dy * c) * zoom + H / 2));
      if (u >= W) u = 2 * W - 2 - u;
      if (v >= H) v = 2 * H - 2 - v;
      const from = hash(x, y) * 0.5 + near * 0.5 < turned * 1.001 ? b : a,
        p = from[Math.max(0, Math.min(H - 1, v)) * W + Math.max(0, Math.min(W - 1, u))];
      for (let j = y; j < Math.min(H, y + size); j++) out.fill(p, j * W + x, j * W + Math.min(W, x + size));
    }
}

// The next frame, or a timer if the window is hidden and frames have stopped.
function nextFrame(win, step) {
  let frame = 0,
    timer = 0;
  const stop = () => {
    win.cancelAnimationFrame(frame);
    clearTimeout(timer);
  };
  const go = () => {
    stop();
    step();
  };
  frame = win.requestAnimationFrame(go);
  timer = setTimeout(go, 100);
  return stop;
}

export function createPixelChange(canvas, style) {
  const doc = canvas.ownerDocument,
    win = doc.defaultView,
    g = canvas.getContext('2d');
  const sheet = () => {
    const c = doc.createElement('canvas');
    return c.getContext('2d', { willReadFrequently: true });
  };
  const A = sheet(),
    B = sheet();
  let cancel = () => {},
    running = false;
  canvas.hidden = true;
  const stop = () => {
    cancel();
    running = false;
    canvas.hidden = true;
  };
  return {
    stop,
    isRunning: () => running,
    // from, to: draw a picture on a canvas context w × h pixels big. swap: change what is under the
    // canvas, once it is covered. live: the new picture moves, so draw it again every frame.
    run({ from, to, swap = () => {}, live = false, done = () => {}, width = 480, height = 270 }) {
      stop();
      running = true;
      const W = width,
        H = height;
      for (const c of [canvas, A.canvas, B.canvas]) {
        c.width = W;
        c.height = H;
      }
      const shot = (q, draw) => {
        q.setTransform(1, 0, 0, 1, 0, 0);
        q.globalCompositeOperation = 'source-over';
        q.filter = 'none';
        q.imageSmoothingEnabled = false;
        q.fillStyle = '#0c1424';
        q.fillRect(0, 0, W, H);
        draw(q, W, H);
        return new Uint32Array(q.getImageData(0, 0, W, H).data.buffer);
      };
      const a = shot(A, from),
        out = g.createImageData(W, H),
        pixels = new Uint32Array(out.data.buffer);
      // A rider who asks for less motion gets a short dissolve.
      const calm = !!win.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
        name = calm ? 'fade' : style,
        ms = calm ? 400 : STYLES[name].ms;
      let b = null;
      canvas.dataset.style = name;
      const t0 = performance.now();
      const step = () => {
        const t = clamp((performance.now() - t0) / ms);
        if (b === null || live) b = shot(B, to);
        STYLES[name].draw(pixels, a, b, t, W, H);
        g.putImageData(out, 0, 0);
        canvas.dataset.progress = t.toFixed(2);
        if (t < 1) cancel = nextFrame(win, step);
        else {
          stop();
          done();
        }
      };
      pixels.set(a);
      g.putImageData(out, 0, 0);
      canvas.hidden = false;
      swap();
      step();
    }
  };
}
