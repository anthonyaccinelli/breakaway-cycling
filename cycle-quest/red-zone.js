// The red zone: after a few seconds at 150% of FTP or more, the battlefield goes wild. Every
// enemy burns, lightning strikes them and fireballs burst on them; the rider glows. No extra
// damage (a hit is your watts). chestSeconds in it during one fight earn a chest, once a fight
// (owner, Dec 30: 70 s at 150% showed nothing, and needs a timer; then: award a chest). Drawn with the effect packs' sprites (battle-fx.js), in field pixels.

export const RED_ZONE = Object.freeze({
  share: 1.5, // of FTP
  holdSeconds: 3, // in red this long before it starts
  graceSeconds: 1, // a dip shorter than this doesn't reset the hold
  thunderEvery: 1.6, // seconds between lightning on each enemy
  blastEvery: 0.55, // seconds between fireballs, on a random enemy
  chestSeconds: 30 // seconds in the red zone, in one fight, for a chest
});

// Seconds still to ride in the red zone for this fight's chest (0 once it is earned).
export function redZoneChestLeft(seconds) {
  return Math.max(0, Math.ceil(RED_ZONE.chestSeconds - (Number(seconds) || 0)));
}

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
    },
    // Seconds held so far (the timer on the battlefield counts these up to holdSeconds).
    get held() {
      return held;
    }
  };
}

// One frame of the red zone. foes: [{ x (centre), feet, w, h }]; rider: { x, feet }.
// `state` carries the timers between frames; fx is battle-fx.js's player; scale(h) picks the
// effect size for a target h pixels tall.
export function redZoneFrame(g, fx, now, dt, state, foes, rider, scale) {
  state.thunder = (state.thunder ?? 0) - dt;
  state.blast = (state.blast ?? 0.2) - dt;
  // The rider's power aura, and every enemy burning.
  if (rider) fx.loop(g, 'aura', rider.x, rider.feet, now);
  for (const f of foes) fx.loop(g, 'burn', f.x, f.feet, now, scale(f.h));
  // Lightning on every enemy, a beat apart.
  if (state.thunder <= 0) {
    state.thunder = RED_ZONE.thunderEvery;
    foes.forEach((f, i) => fx.play('thunder', f.x, f.feet, { scale: scale(f.h), delay: i * 0.18 }));
  }
  // Fireballs bursting on a random enemy, somewhere on its body.
  if (state.blast <= 0 && foes.length) {
    state.blast = RED_ZONE.blastEvery;
    const f = foes[Math.floor(Math.random() * foes.length)];
    fx.play('blast', f.x + (Math.random() - 0.5) * f.w * 0.6, f.feet - f.h * (0.25 + Math.random() * 0.5), {
      scale: scale(f.h)
    });
  }
}
