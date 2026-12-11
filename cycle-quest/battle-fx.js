// Battle effects: sprite-sheet animations from the effect packs (fx-sheets.js), drawn on the
// battlefield's 320 × 120 effects canvas, in field pixels. One-shots play once and drop off;
// loops (burning, the red-zone aura) are drawn each frame by whoever wants them.
import { FX_SHEETS } from '/api/cycle-quest?asset=fx-sheets.js';

export function createFx(assetUrl) {
  const images = {};
  const image = key => {
    const sheet = FX_SHEETS[key];
    if (!sheet) return null;
    if (!images[key]) {
      images[key] = new Image();
      images[key].src = assetUrl(sheet.file);
    }
    const img = images[key];
    return img.complete && img.naturalWidth ? img : null;
  };
  // Start loading every sheet now, so the first effect of each kind isn't skipped.
  for (const key of Object.keys(FX_SHEETS)) image(key);
  let active = [];
  // One frame of a sheet with its anchor at (x, y), scaled by `scale` (whole numbers stay crisp).
  function drawFrame(g, key, frame, x, y, scale = 1, flip = false) {
    const sheet = FX_SHEETS[key],
      img = image(key);
    if (!sheet || !img) return;
    const w = sheet.w * scale,
      h = sheet.h * scale;
    g.save();
    g.imageSmoothingEnabled = false;
    g.translate(Math.round(x), Math.round(y));
    if (flip) g.scale(-1, 1);
    g.drawImage(img, frame * sheet.w, 0, sheet.w, sheet.h, -sheet.ox * scale, -sheet.oy * scale, w, h);
    g.restore();
  }
  return {
    // Play a one-shot at (x, y), its anchor point: the point of impact, or the target's feet
    // for heals, spells and portals. delay is in seconds.
    play(key, x, y, { scale = 1, flip = false, delay = 0 } = {}) {
      if (!FX_SHEETS[key]) return;
      active.push({ key, x, y, scale, flip, t0: performance.now() + delay * 1000 });
      if (active.length > 40) active = active.slice(-40);
    },
    // Draw a looping sheet at (x, y) for this moment (time in ms).
    loop(g, key, x, y, now, scale = 1) {
      const sheet = FX_SHEETS[key];
      if (sheet) drawFrame(g, key, Math.floor((now / 1000) * sheet.fps) % sheet.n, x, y, scale);
    },
    // Draw every one-shot still playing.
    draw(g, now) {
      active = active.filter(fx => {
        const sheet = FX_SHEETS[fx.key],
          t = (now - fx.t0) / 1000;
        if (t < 0) return true;
        const frame = Math.floor(t * sheet.fps);
        if (frame >= sheet.n) return false;
        drawFrame(g, fx.key, frame, fx.x, fx.y, fx.scale, fx.flip);
        return true;
      });
    },
    // The current frame of a looping sheet, to draw somewhere else (the road's rider).
    frameOf(key, now) {
      const sheet = FX_SHEETS[key],
        img = image(key);
      if (!sheet || !img) return null;
      const frame = Math.floor((now / 1000) * sheet.fps) % sheet.n;
      return { img, sx: frame * sheet.w, w: sheet.w, h: sheet.h, ox: sheet.ox, oy: sheet.oy };
    },
    busy: () => active.length > 0,
    clear() {
      active = [];
    }
  };
}

// Heals, spells, statuses and portals stand on the target's feet; hits and explosions land on
// a point. True when this sheet's anchor is its bottom row.
export const fxAtFeet = key => !!FX_SHEETS[key] && FX_SHEETS[key].oy >= FX_SHEETS[key].h - 2;
// Whole-number scale for an effect on a target this many pixels tall: 1 for riders and most
// enemies, 2 for big ones and bosses.
export const fxScale = height => (height >= 80 ? 2 : 1);
