// Fights in the always-on-top overlays (owner, Dec 24): no rider, only the enemies.
//   The bar: every enemy side by side with its own health bar, a gold outline on the one being
//   hit, beaten ones greyed out in place. A lone enemy has its health left and its art right.
//   The handheld: the enemy fills the screen; in a group the next ones show as cards behind it,
//   and a beaten card fades off while the next steps forward.
// Both windows wear the Silver inlay border.
//
// Presentation only: game.js builds the foe list (overlayFoes) and passes it in.

// 48 x 48, 16px corners, drawn at 2x.
export const SILVER_FRAME =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAABzUlEQVR4Xu2aMU7DQBBFbRSJCkpai9oNF+ECiIIiFZeIqLgBFQUF4gL0UNHTJC1ySwkVEhLoL3wznvXajuTsxGJfk2QTb/6fv+tix3km2N0vv+TnbeXjbZlTW/2G4quX523V7SgOj9wrTTgDFH9ze9cQf3Z64o3Fpk0Dxmgil+L5BUEadGxFmwYUmlpnEIYfPT6tfiIq51m1vHZjV++zegKMxySkAePUjOLuaFHyQkATvDAG62hwCUhYeXBRZNmi+jMBx3qfjA2WRp8GidsDXGf6QgIT4Hzvc+N7YqgGaq4TQGVRYU4A0UxAij8ojscueoMhGuQq8PYAJkClga78psUD/EeXBo1voJw3JuCyiSGeaBPU0HYn9DYxoAmus5jitQlqCN3GvQQI94SFeG2i684XNDAVkgFrUgLWpASsSQlYkxKwJiVgTUrAmpSANSkBa1IC1qQErAkmwFPi1+reTCP+GwdbuvEiaTWgmwsWJii+rz8xuMER04QUD7pM+AZ+W0sAx+tyghgmtHitQfP/GhxdB61jsG6Dwzte1xMAeT6/uHwYQ2cQebSPtd/X3hrc4IjZZg01Wdo0TL7RPf1HDbgYJ/2whzax7cjHbb4BF3CRNMiUCJkAAAAASUVORK5CYII=';

const esc = v =>
  String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const num = v => Math.max(0, Math.round(Number(v) || 0)).toLocaleString('en-US');
const share = f => Math.max(0, Math.min(100, (f.hp / Math.max(1, f.max)) * 100));

// Whole-number zoom, so pixels stay square. Only art too big for its box goes below 1.
export function artZoom(w, h, boxW, boxH) {
  const fit = Math.min(boxW / w, boxH / h);
  return fit >= 1 ? Math.floor(fit) : Math.max(0.25, Math.floor(fit * 100) / 100);
}
// Its health for the low-health flash (enemy-flash.js); a beaten enemy has none.
const flashData = f =>
  f.flash && f.hp > 0
    ? ' data-flash="' + esc(f.flash.flash) + '"' + (f.flash.rage === undefined ? '' : ' data-rage="' + esc(f.flash.rage) + '"')
    : '';
const sprite = (f, boxW, boxH) => {
  const z = artZoom(f.width, f.height, boxW, boxH),
    w = Math.round(f.width * z),
    h = Math.round(f.height * z);
  return f.url
    ? '<img src="' + esc(f.url) + '" alt="" width="' + w + '" height="' + h + '"' + flashData(f) + '>'
    : '<b class="pb-noart" style="width:' + w + 'px;height:' + h + 'px">?</b>';
};
const backdrop = bg =>
  bg?.url
    ? '<span class="pb-lu-bg" style="background-color:' + esc(bg.sky) + ";background-image:url('" + esc(bg.url) + "\');background-size:" + (bg.width || 320) * 2 +
      'px ' + (bg.rows || 120) * 2 + 'px;background-position-x:calc(50% + ' + (bg.shift || 0) + 'px)' +
      // Taller art (320 × 180) shows its middle: the foot of the scenery and the ground before it.
      (bg.rows > 120 ? ';background-position-y:30%' : '') + '"></span>'
    : '<span class="pb-lu-bg pb-lu-plain"></span>';
const meter = (f, cls = '', side = 'width') =>
  '<div class="pb-lu-bar' +
  cls +
  '" role="img" aria-label="' +
  esc(f.label) +
  ' health ' +
  Math.round(share(f)) +
  ' percent"><i style="' +
  side +
  ':' +
  share(f).toFixed(1) +
  '%;background:' +
  healthStage(share(f)) +
  '"></i></div>';
// Enemy health is red all the way down (owner, Dec 31; it used to turn orange, then yellow). A
// deeper red than the full screen's: the health left is written on it in white.
export const healthStage = () => '#d11f2d';
// The health left as a number on the draining bar.
export const healthNumber = f =>
  '<i style="width:' +
  share(f).toFixed(1) +
  '%;background:' +
  healthStage(share(f)) +
  '"></i><b>' +
  num(f.hp) +
  '<small> / ' +
  num(f.max) +
  '</small></b>';
const activeIndex = foes => foes.findIndex(f => f.hp > 0);

// The bar. room = px between the side readouts; prompt = the big line under it (fight-prompt.js's markup),
// which the enemies make room for, else empty.
export function lineupMarkup(foes, { bg = null, prompt = '', room = 740 } = {}) {
  if (!foes.length) return '';
  const on = activeIndex(foes),
    sign = prompt || '',
    across = foes.length > 3;
  if (foes.length === 1) {
    const f = foes[0],
      artW = Math.min(330, room * 0.44),
      // The number is as big as its half allows: VT323 is 0.4 em a letter, the total two thirds of that.
      ems = 0.4 * (num(f.hp).length + 0.66 * (num(f.max).length + 3)),
      size = Math.floor(Math.min(prompt ? 58 : 72, (room - artW - 20) / ems));
    return (
      '<div class="pb-lu pb-lu-one"><div class="pb-lu-info" role="img" aria-label="' +
      esc(f.label) +
      ' health ' +
      Math.round(share(f)) +
      ' percent" style="--hp:' +
      size +
      'px">' +
      healthNumber(f) +
      '<strong>' +
      esc(f.label) +
      '<small> LV ' +
      esc(f.level) +
      '</small></strong></div><div class="pb-lu-art" data-on>' +
      backdrop(bg) +
      sprite(f, artW - 6, prompt ? 78 : 130) +
      '</div></div>' +
      sign
    );
  }
  const cellW = (room - 8 * (foes.length - 1)) / foes.length - 6;
  // Packs of four or more: the enemy stands on the bottom edge with its health as a column from
  // the top edge down to it (owner, Dec 24).
  if (across)
    return (
      '<div class="pb-lu pb-lu-pack"><div class="pb-lu-many" style="--n:' +
      foes.length +
      '">' +
      foes
        .map(
          (f, i) =>
            '<div class="pb-lu-cell"' +
            (!(f.hp > 0) ? ' data-dead' : i === on ? ' data-on' : '') +
            '><div class="pb-lu-art">' +
            backdrop(bg) +
            meter(f, ' pb-lu-col', 'height') +
            sprite(f, cellW, prompt ? 48 : 90) +
            '</div></div>'
        )
        .join('') +
      '</div></div>' +
      sign
    );
  return (
    '<div class="pb-lu pb-lu-many" style="--n:' +
    foes.length +
    '">' +
    foes
      .map((f, i) => {
        const dead = !(f.hp > 0);
        return (
          '<div class="pb-lu-cell"' +
          (dead ? ' data-dead' : i === on ? ' data-on' : '') +
          '><div class="pb-lu-art">' +
          backdrop(bg) +
          sprite(f, cellW, prompt ? 42 : 97) +
          '</div><div class="pb-lu-name"><span>' +
          esc(f.label) +
          '</span><span>' +
          (dead ? 'DEFEATED' : num(f.hp)) +
          '</span></div>' +
          meter(f) +
          '</div>'
        );
      })
      .join('') +
    '</div>' +
    sign
  );
}

// The handheld's screen (240 x 144). Every foe keeps its node, so a changed place animates:
// 0 is up front, 1 and 2 wait behind it, further back is hidden, 'gone' has been beaten.
export const CARD_STEP = Object.freeze({ x: 15, y: 11 });
export function cardsMarkup(foes, { bg = null, tone = '', stagger = null } = {}) {
  const living = foes.filter(f => f.hp > 0).length,
    shown = Math.min(3, living),
    backX = Math.max(0, shown - 1) * CARD_STEP.x,
    backY = Math.max(0, shown - 1) * CARD_STEP.y;
  let place = 0;
  return (
    '<div class="pb-cards"' +
    (tone ? ' data-tone="' + esc(tone) + '"' : '') +
    '>' +
    backdrop(bg) +
    foes
      .map(f => {
        const dead = !(f.hp > 0),
          at = dead ? 'gone' : place++,
          depth = dead ? 0 : Math.min(at, 2),
          alone = !dead && shown === 1;
        const box = alone
          ? 'left:-2px;top:-2px;width:calc(100% + 4px);height:calc(100% + 4px)'
          : 'left:' +
            (4 + depth * CARD_STEP.x) +
            'px;top:' +
            (4 + Math.max(0, shown - 1 - depth) * CARD_STEP.y) +
            'px;width:calc(100% - ' +
            (backX + 8) +
            'px);height:calc(100% - ' +
            (backY + 8) +
            'px)';
        return (
          '<div class="pb-card" data-at="' +
          (at === 'gone' ? at : Math.min(at, 3)) +
          '" style="' +
          (dead ? '' : box + ';') +
          'z-index:' +
          (dead ? 20 : 10 - depth) +
          '">' +
          backdrop(bg) +
          sprite(f, alone ? 240 : 230 - backX, alone ? 138 : 132 - backY) +
          '<u></u></div>'
        );
      })
      .join('') +
    (stagger
      ? '<div class="pb-stag" role="img" aria-label="Stagger ' +
        Math.round(stagger.pct) +
        ' percent"' +
        (stagger.on ? ' data-on' : '') +
        '><i style="width:' +
        Math.max(0, Math.min(100, stagger.pct)).toFixed(1) +
        '%"></i></div>'
      : '') +
    '</div>'
  );
}

const SHARED_CSS = `
.pb-lu-bg{position:absolute;inset:0;background-size:640px 240px;background-position:50% 82%;background-repeat:repeat-x;image-rendering:pixelated;filter:var(--day-grade,none)}
.pb-lu-bg::after{content:'';position:absolute;inset:0;background:var(--day-wash,none);mix-blend-mode:multiply}
.pb-lu-plain{background:linear-gradient(#6db3e8 55%,#5a9a4a 55%)}
.pb-noart{display:grid;place-items:center;background:#070e2b;color:#c9d5f5;font-size:28px;font-weight:400}
`;
const FRAME = `box-sizing:border-box!important;border:16px solid transparent!important;border-image:url(${SILVER_FRAME}) 16 fill / 32px / 0 round!important;border-radius:0!important;image-rendering:pixelated;background:none!important`;

// The bar's window. In a fight the header's name and clock move over the side readouts and the
// footer goes, so the enemies get the full height.
export const LINEUP_CSS =
  SHARED_CSS +
  `
#cq-preview .cq-overlay{${FRAME};padding:0 6px!important;grid-template-rows:20px minmax(0,1fr) 12px;gap:3px}
#cq-preview .cq-overlayfoot{padding:0 12px}
#cq-preview .cq-overlay:has(.pb-lu){grid-template-columns:clamp(104px,16vw,190px) minmax(0,1fr) clamp(118px,18vw,210px);grid-template-rows:20px minmax(0,1fr);gap:4px 14px}
#cq-preview .cq-overlay:has(.pb-lu) :is(.cq-overlayhead,.cq-overlaygrid){display:contents!important}
#cq-preview .cq-overlay:has(.pb-lu) :is(.cq-overlayfoot,.cq-overlay-xp,.cq-overlayhead>span:nth-child(2)){display:none!important}
#cq-preview .cq-overlay:has(.pb-lu) .cq-overlayhead>span:first-child{grid-column:1;grid-row:1;align-self:center;font-size:17px;line-height:1}
#cq-preview .cq-overlay:has(.pb-lu) .cq-elapsed{grid-column:3;grid-row:1;align-self:center;text-align:right;visibility:visible;font-size:17px;line-height:1}
#cq-preview .cq-overlay:has(.pb-lu) .cq-overlaystats{grid-column:1!important;grid-row:2!important}
#cq-preview .cq-overlay:has(.pb-lu) .cq-overlaystats.cq-resources{grid-column:3!important}
#cq-preview .cq-overlaystats.cq-resources{padding-bottom:4px}
#cq-preview .cq-overlay:has(.pb-lu) .cq-smallprofile{grid-column:2!important;grid-row:1/-1!important;height:138px!important;border:0!important;background:none!important;padding:0!important;margin:0!important;overflow:hidden}
.pb-lu{height:138px;font-family:'VT323',monospace;color:#fff;letter-spacing:0;text-shadow:none}
.pb-lu *{box-sizing:border-box}
.pb-lu-art{position:relative;overflow:hidden;min-height:0;display:flex;align-items:flex-end;justify-content:center;padding-bottom:1px}
.pb-lu-art>img,.pb-lu-art>.pb-noart{position:relative;flex:none;image-rendering:pixelated;max-width:none}
.pb-lu-bar{height:11px;background:#2a1030;border:2px solid #a7b2d1}
.pb-lu-bar i{display:block;height:100%}
.pb-lu-many{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:8px}
.pb-lu-cell{container-type:inline-size;background:#070e2b;border:2px solid #a7b2d1;display:flex;flex-direction:column;overflow:hidden;min-width:0}
.pb-lu-cell>.pb-lu-art{flex:1}
.pb-lu-cell[data-on]{border-color:#ffe777;box-shadow:0 0 0 1px #ffe777}
.pb-lu-cell[data-dead]>.pb-lu-art{filter:grayscale(1) brightness(.45);transition:filter .5s}
.pb-lu-name{display:flex;justify-content:space-between;gap:6px;padding:3px 8px 2px;font-size:17px;line-height:1;white-space:nowrap}
.pb-lu-name span:first-child{color:#ffe777;overflow:hidden;text-overflow:ellipsis;min-width:0}
.pb-lu-name span+span{color:#c9d5f5}
.pb-lu-cell[data-dead] .pb-lu-name span{color:#8c98c2}
.pb-lu-cell>.pb-lu-bar{margin:0 8px 5px;flex:none}
@container (max-width:150px){.pb-lu-name{justify-content:center;font-size:15px;padding:3px 4px 2px}.pb-lu-name span+span{display:none}.pb-lu-cell>.pb-lu-bar{margin:0 4px 4px}}
@container (max-width:70px){.pb-lu-name{display:none}.pb-lu-cell>.pb-lu-bar{margin-top:4px}}
.pb-lu-pack{display:flex;flex-direction:column;gap:3px}
.pb-lu-pack>.pb-lu-many{flex:1;min-height:0}
.pb-lu-pack .pb-lu-art{flex-direction:column;align-items:center;justify-content:flex-end;padding:0}
.pb-lu-col{position:relative;flex:1 1 0;min-height:0;width:14px;display:flex;align-items:flex-end;border-top:0;margin-bottom:2px}
.pb-lu-bar.pb-lu-col i{width:100%}
.pb-lu-one{display:grid;grid-template-columns:minmax(0,1fr) min(330px,44%);background:#070e2b;border:2px solid #a7b2d1;overflow:hidden}
.pb-lu-one>.pb-lu-art{border-left:2px solid #a7b2d1}
.pb-lu-info{position:relative;display:grid;place-items:center;overflow:hidden;background:#2a1030;padding-top:14px;min-width:0}
.pb-lu-info>i{position:absolute;left:0;top:0;bottom:0;transition:width .3s linear}
.pb-lu-info>b{position:relative;font-weight:400;font-size:var(--hp);line-height:.95;white-space:nowrap;-webkit-text-stroke:.6px currentColor;text-shadow:-2px -2px 0 #14060c,2px -2px 0 #14060c,-2px 2px 0 #14060c,2px 2px 0 #14060c,0 4px 0 #14060c}
#cq-preview .pb-lu-info>b>small{display:inline;font-size:.66em;letter-spacing:0;margin:0;color:inherit;-webkit-text-stroke:0}
.pb-lu-info strong{position:absolute;left:0;top:0;max-width:100%;overflow:hidden;text-overflow:ellipsis;background:#070e2be0;padding:2px 8px 3px;font-family:'VT323',monospace;font-weight:400;font-size:19px;line-height:1;color:#ffe777;letter-spacing:0;white-space:nowrap}
#cq-preview .pb-lu-info strong small{display:inline;font-size:1em;color:#c9d5f5;margin:0;letter-spacing:0}
/* The big prompt runs along the bottom, across the whole bar; everything else moves up over it. */
#cq-preview .cq-overlay{position:relative}
#cq-preview .cq-overlay .cq-smallprofile>.pb-prompt{position:absolute;left:4px;right:4px;bottom:0;height:46px}
#cq-preview .cq-overlay:has(.pb-prompt){grid-template-rows:0 86px!important;row-gap:0!important;align-content:start!important}
#cq-preview .cq-overlay:has(.pb-prompt) :is(.cq-overlayhead>span,.cq-elapsed){display:none!important}
#cq-preview .cq-overlay:has(.pb-prompt) .cq-smallprofile{position:static!important;height:86px!important}
#cq-preview .cq-overlay:has(.pb-prompt) .pb-lu{height:86px}
.cq-smallprofile>.pb-prompt>div{display:flex;align-items:center;gap:22px}
.cq-smallprofile>.pb-prompt b{font-size:42px}
.cq-smallprofile>.pb-prompt span{font-size:25px;margin:0}
@container (max-width:850px){.cq-smallprofile>.pb-prompt b{font-size:36px}.cq-smallprofile>.pb-prompt span{font-size:20px}.cq-smallprofile>.pb-prompt>div{gap:14px}}
`;

export const CARDS_CSS =
  SHARED_CSS +
  `
.pb-hh{${FRAME};padding:4px 6px 6px!important}
.pb-hh .pb-hh-bezel{border-radius:4px;padding:7px}
.pb-hh .pb-hh-strip{border-radius:3px}
.pb-hh-field{isolation:isolate}
.pb-cards{position:absolute;inset:0;overflow:hidden;background:#0d1955}
.pb-card{position:absolute;box-sizing:border-box;overflow:hidden;border:2px solid #e8edfb;box-shadow:0 0 0 2px #070e2b;transition:left .55s,top .55s,width .55s,height .55s,opacity .6s,transform .6s,filter .3s}
.pb-card>img,.pb-card>.pb-noart{position:absolute;left:50%;bottom:4px;transform:translateX(-50%);image-rendering:pixelated;max-width:none}
.pb-card>u{position:absolute;inset:0;background:#070e2b;opacity:0;transition:opacity .55s}
.pb-card[data-at='1']>u{opacity:.5}.pb-card[data-at='2']>u{opacity:.66}
.pb-card[data-at='3']{opacity:0}
.pb-card[data-at='gone']{left:4px;top:26px;width:calc(100% - 38px);height:calc(100% - 30px);opacity:0;transform:translate(-40px,8px);filter:grayscale(1);pointer-events:none}
.pb-card[data-at='0']>img{animation:pb-bob 1.1s steps(2) infinite}
@keyframes pb-bob{50%{margin-bottom:3px}}
.pb-stag{position:absolute;left:4px;right:4px;bottom:4px;height:6px;z-index:30;background:#070e2b;border:1px solid #a7b2d1;box-sizing:border-box}
.pb-stag i{display:block;height:100%;background:#e9bf5c}
.pb-stag[data-on] i{background:#fff2b8}
.pb-cards[data-tone]::after{content:'';position:absolute;inset:0;z-index:31;pointer-events:none;outline:4px solid transparent;outline-offset:-4px}
.pb-cards[data-tone='staggered']::after{outline-color:#ffe777}
@media (prefers-reduced-motion:reduce){.pb-card,.pb-card>*{animation:none!important;transition:none!important}}
`;
