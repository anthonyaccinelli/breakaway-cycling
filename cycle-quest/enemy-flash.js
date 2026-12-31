// Enemies flash red as they weaken, like a Turtles in Time boss: from three quarters health on,
// and exponentially faster as the health runs out (owner, Dec 31). An enraged boss flashes orange
// instead, whatever its health, and faster every 2 minutes it stays enraged.
export const FLASH = Object.freeze({
  from: 0.75, // share of health where the flashing starts
  // Flashes a second at the very end. Never raise it: more than 3 flashes a second, above all in red
  // and on a large screen, can set off seizures (WCAG 2.3.1), and the flash of each hit adds one.
  fastest: 2,
  steepness: 3.2, // e^-3.2x: about twice as fast for every 22% of health lost
  seconds: 0.16 // how long each flash stays on: under a third of the fastest beat
});
export function flashRate(share, enraged = null) {
  const hp = Math.min(1, Math.max(0, Number(share) || 0));
  if (hp <= 0 || (enraged === null && hp > FLASH.from)) return 0;
  // enraged: seconds since the rage began. Each 2 minutes count as a third of the health gone.
  const felt = enraged === null ? hp : hp * Math.pow(2 / 3, Math.floor(Math.max(0, enraged) / 120));
  return FLASH.fastest * Math.exp(-FLASH.steepness * felt);
}
// The overlays colour the picture itself.
const RED = 'brightness(.8) sepia(1) saturate(7) hue-rotate(-48deg)',
  ORANGE = 'brightness(1.05) sepia(1) saturate(6) hue-rotate(-14deg)';

// One per screen. tick(root, dt) runs every frame over everything with data-flash="<share>" (and
// data-rage="<seconds>"): a tint laid over the sprite is shown and hidden, a picture is coloured.
// Each beat carries on as the rate changes, so losing health never makes it skip or restart.
export function createFlasher({ still = () => false } = {}) {
  const beats = new WeakMap();
  return function tick(root, dt) {
    for (const el of root?.querySelectorAll?.('[data-flash]') || []) {
      const share = Number(el.dataset.flash),
        rage = el.dataset.rage === undefined ? null : Number(el.dataset.rage),
        rate = flashRate(share, rage);
      let on = false;
      if (rate && still()) on = share < 0.25 || rage !== null; // reduced motion: a steady tint, no flashing
      else if (rate) {
        const beat = ((beats.get(el) ?? 0) + rate * dt) % 1;
        beats.set(el, beat);
        on = beat > 1 - rate * FLASH.seconds; // each beat ends in its flash
      } else beats.delete(el);
      const [prop, value] =
        el.tagName === 'IMG' ? ['filter', on ? (rage === null ? RED : ORANGE) : ''] : ['opacity', on ? (still() ? '0.35' : '0.62') : ''];
      if (el.style[prop] !== value) el.style[prop] = value;
    }
  };
}
