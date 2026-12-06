// In-ride tips: a dialog box over the battlefield that teaches one mechanic the first time it
// happens (words in guide-text.js → TIPS). While a tip is up the fight is frozen (game.js);
// it closes by itself after TIP_TIMING.seconds, or with Click +, Enter, Escape or a tap.

export const TIP_TIMING = Object.freeze({
  // Seconds a tip stays up.
  seconds: 12,
  // Seconds between two "whenever" tips (crit, stamina, hp), so they never pile up.
  gap: 20
});

// Tips that must show the moment they happen; the rest wait for TIP_TIMING.gap.
const URGENT = new Set([
  'reward',
  'phases',
  'chapterboss',
  'windup',
  'brace',
  'counter',
  'enrage',
  'stagger',
  'heavy',
  'watts'
]);

// Which tip (if any) is due now. ctx: { battle: 'enemy' | 'summit' | 'boss' | '', tone,
// effort (watts ÷ FTP), stamina (0–100), hpShare (HP ÷ max), reward, sinceLast (s) }.
export function dueTip(ctx, seen = {}) {
  const want = id => !seen[id] && (URGENT.has(id) || (ctx.sinceLast ?? Infinity) >= TIP_TIMING.gap);
  if (ctx.reward) return want('reward') ? 'reward' : null;
  if (ctx.workout) return want('workout') ? 'workout' : null;
  if (!ctx.battle) return null;
  // Summit bosses fight in phases (wind-up, brace, counter). Chapter bosses each have their
  // own trick, told by the prompt, and enrage after 20 minutes.
  if (ctx.battle === 'summit') {
    if (want('phases')) return 'phases';
    for (const tone of ['windup', 'brace', 'counter']) if (ctx.tone === tone && want(tone)) return tone;
  }
  if (ctx.battle === 'boss') {
    if (want('chapterboss')) return 'chapterboss';
    if (ctx.tone === 'enrage' && want('enrage')) return 'enrage';
  }
  if (ctx.heavy && want('heavy')) return 'heavy';
  if (ctx.staggered && want('stagger')) return 'stagger';
  if (want('watts')) return 'watts';
  if (ctx.effort > 1 && want('crit')) return 'crit';
  if (ctx.stamina < 50 && want('stamina')) return 'stamina';
  if (ctx.hpShare < 0.9 && want('hp')) return 'hp';
  return null;
}

// *cyan* and _yellow_ in the text become coloured spans (after escaping).
export function tipText(text, escape) {
  return escape(text)
    .replace(/\*([^*]+)\*/g, '<b class="cq-tip-cyan">$1</b>')
    .replace(/_([^_]+)_/g, '<b class="cq-tip-yellow">$1</b>');
}

// Show `tip` inside `host` (the ride display's stage). Returns { close, el }. onClose runs
// once, whether the countdown ran out or the rider closed it.
export function mountTip(host, tip, { escape, onClose = () => {}, paused = true } = {}) {
  const doc = host.ownerDocument,
    win = doc.defaultView;
  const el = doc.createElement('section');
  el.className = 'cq-tip cq-tip-' + tip.color;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-live', 'assertive');
  el.setAttribute('aria-label', tip.title);
  el.innerHTML =
    (paused ? '<span class="cq-tip-tag">FIGHT PAUSED</span>' : '<span class="cq-tip-tag">TIP</span>') +
    '<h3>' +
    escape(tip.title) +
    '</h3>' +
    tip.lines.map(line => '<p>' + tipText(line, escape) + '</p>').join('') +
    '<div class="cq-tip-foot"><span class="cq-tip-left"></span><span class="cq-tip-bar"><i></i></span>' +
    '<button type="button" class="cq-tip-close" data-tip-close><span class="cq-tip-key">CLICK +</span> CLOSE</button></div>';
  host.append(el);
  const left = el.querySelector('.cq-tip-left'),
    bar = el.querySelector('.cq-tip-bar i');
  let remaining = TIP_TIMING.seconds,
    closed = false,
    frame = 0,
    last = performance.now();
  function close() {
    if (closed) return;
    closed = true;
    win.cancelAnimationFrame(frame);
    win.removeEventListener('keydown', onKey, true);
    el.remove();
    onClose();
  }
  function onKey(event) {
    if (['Enter', 'Escape', '+', '='].includes(event.key)) {
      event.preventDefault();
      event.stopPropagation();
      close();
    }
  }
  el.addEventListener('click', close);
  win.addEventListener('keydown', onKey, true);
  function draw(now) {
    remaining -= Math.min(0.25, (now - last) / 1000);
    last = now;
    if (remaining <= 0) return close();
    left.textContent = String(Math.ceil(remaining));
    bar.style.width = ((remaining / TIP_TIMING.seconds) * 100).toFixed(1) + '%';
    frame = win.requestAnimationFrame(draw);
  }
  frame = win.requestAnimationFrame(draw);
  return { close, el };
}
