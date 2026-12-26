// The big fight prompt in the Pedalborn overlays (owner, Dec 25): the bottom of the screen says what
// to do right now, big enough to read from the bike.
//   push    red border: ATTACK, SPRINT, CATCH HIM, a heavy hit to break
//   ease    blue, and the only bar that moves: it fills up (BRACE to 100%, or the time to a duck)
//   bonus   yellow border and glow: your damage is multiplied
//   plain   white border: nothing to gain (no opening, or a scene that plays itself)
// Only health bars drain; timers here are numbers. A timer's last 5 seconds pulse.
//
// Presentation only: game.js and boss-mechanics.js say what the fight is doing.

const esc = v =>
  String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// 1:42 from a minute up, plain seconds under it.
export const promptClock = seconds => {
  const n = Math.max(0, Math.ceil(Number(seconds) || 0));
  return n >= 60 ? Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0') : String(n);
};
// left = seconds on the prompt's timer (null for none); fill = 0..1, ease only; notch marks 50%.
export function fightPrompt(tone, text, hint, { left = null, fill = null, notch = false, unit = '' } = {}) {
  return {
    tone,
    text: left === null ? text : text + ' ' + promptClock(left) + unit,
    hint,
    fill: tone === 'ease' ? Math.max(0, Math.min(1, Number(fill) || 0)) : null,
    notch: tone === 'ease' && !!notch,
    soon: left !== null && left <= 5 && tone !== 'ease'
  };
}
// Summit bosses: p = bossPhase(battle), brace = the watts to stay under, escape = seconds until a
// rider who stopped has ridden away (null while pedaling).
export function summitPrompt(p, { brace = 0, escape = null } = {}) {
  const under = 'UNDER ' + brace + ' W';
  if (p.phase !== 'brace' && escape !== null)
    return fightPrompt('push', 'ESCAPES IN', 'PEDAL!', { left: escape });
  if (p.phase === 'brace')
    return fightPrompt('ease', 'BRACE', p.grace ? 'EASE ' + under + ' NOW' : under + ' \xB7 ' + Math.round(p.braceShare * 100) + '%', {
      left: p.secondsLeft,
      fill: p.braceShare,
      notch: true
    });
  if (p.phase === 'counter')
    return p.counterLanded
      ? fightPrompt('bonus', '2X DAMAGE', 'COUNTER', { left: p.secondsLeft })
      : fightPrompt('plain', 'NO OPENING', 'HOLD MORE OF THE NEXT BRACE', { left: p.secondsLeft });
  if (p.phase === 'enrage') return fightPrompt('push', 'FINISH IT', 'ENRAGED \xB7 NO MORE BRACES');
  if (p.windup) return fightPrompt('ease', 'BRACE IN', 'EASE ' + under, { left: p.secondsLeft, fill: 0, notch: true });
  return fightPrompt('push', 'ATTACK', 'HIT HARD', { left: p.secondsLeft });
}
// A big enemy's wind-up: surge to break it.
export const heavyPrompt = (left, watts, pushing) =>
  fightPrompt('push', 'SURGE', pushing ? 'KEEP SURGING!' : 'OVER ' + watts + ' W TO KNOCK IT BACK', { left });

// VT323's letters are 0.4 em wide, so long lines shrink to fit the handheld's 254 px with air at the sides.
const fitTo = (text, most) => Math.min(most, Math.floor(242 / (0.4 * Math.max(1, text.length))));
export function promptMarkup(p) {
  if (!p) return '';
  return (
    '<div class="pb-prompt" data-tone="' +
    esc(p.tone) +
    '"' +
    (p.soon ? ' data-soon' : '') +
    (p.fill === null ? '' : ' data-fill="' + Math.round(p.fill * 100) + '"') +
    ' style="--big:' +
    fitTo(p.text, 54) +
    'px;--small:' +
    fitTo(p.hint, 23) +
    'px">' +
    (p.fill === null ? '' : '<i style="width:' + (p.fill * 100).toFixed(1) + '%"></i>') +
    (p.notch ? '<u></u>' : '') +
    '<div><b>' +
    esc(p.text) +
    '</b><span>' +
    esc(p.hint) +
    '</span></div></div>'
  );
}

export const PROMPT_CSS = `
.pb-prompt{position:relative;box-sizing:border-box;overflow:hidden;border:4px solid #fff;border-radius:7px;background:#0a1230;color:#fff;display:flex;align-items:center;justify-content:center;text-align:center;font-family:'VT323',monospace;letter-spacing:0;text-shadow:none}
.pb-prompt[data-tone='push']{border-color:#e8293a}
.pb-prompt[data-tone='bonus']{border-color:#ffd21f;box-shadow:0 0 12px 3px #ffd21fb0;animation:pb-prompt-glow 1.4s ease-in-out infinite}
.pb-prompt[data-tone='ease']{background:#0b1f57}
.pb-prompt>i{position:absolute;left:0;top:0;bottom:0;background:#1c5fe8;transition:width .3s linear}
.pb-prompt>u{position:absolute;left:50%;top:0;bottom:0;width:3px;margin-left:-1px;background:linear-gradient(#fff 0 9px,transparent 9px calc(100% - 9px),#fff calc(100% - 9px))}
.pb-prompt>div{position:relative;white-space:nowrap}
.pb-prompt b{display:block;font-weight:400;font-size:var(--big);line-height:.95;-webkit-text-stroke:.8px currentColor}
.pb-prompt span{display:block;font-size:var(--small);line-height:1;margin-top:6px}
.pb-prompt[data-soon] b{animation:pb-prompt-soon 1s steps(2,jump-none) infinite}
@keyframes pb-prompt-glow{50%{box-shadow:0 0 4px 1px #ffd21f60}}
@keyframes pb-prompt-soon{0%{opacity:1}100%{opacity:.35}}
@media (prefers-reduced-motion:reduce){.pb-prompt,.pb-prompt b{animation:none!important}.pb-prompt>i{transition:none}}
`;
