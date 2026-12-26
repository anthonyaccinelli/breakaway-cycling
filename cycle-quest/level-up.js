// Uses wall-clock time so a celebration always lasts ten real seconds,
// regardless of trainer pauses or the autoplay preview's simulation speed.
export function createLevelUpQueue(duration = 10000) {
  let pending = null,
    active = null;
  return {
    enqueue(before, after) {
      if (after <= before) return;
      pending = { before: pending?.before ?? before, after };
    },
    update(now, blocked = false) {
      if (active && now >= active.until) active = null;
      if (!active && pending && !blocked) {
        active = { ...pending, until: now + duration };
        pending = null;
      }
      return active;
    },
    get waiting() {
      return !!pending;
    },
    get current() {
      return active;
    },
    clear() {
      pending = null;
      active = null;
    }
  };
}
export function levelUpMarkup(event, stats, now = performance.now()) {
  const beforeHP = stats.hp(event.before),
    afterHP = stats.hp(event.after),
    beforeStamina = stats.stamina(event.before),
    afterStamina = stats.stamina(event.after);
  const seconds = Math.max(1, Math.ceil((event.until - now) / 1000));
  return (
    '<section class="cq-levelup" role="status" aria-label="Level up from ' +
    event.before +
    ' to ' +
    event.after +
    '"><header><strong>LEVEL UP!</strong><span>LEVEL ' +
    event.before +
    ' <i>→</i> <b>' +
    event.after +
    '</b></span></header><div class="cq-levelup-gains"><div><span>MAX HP</span><strong>+' +
    (afterHP - beforeHP) +
    '</strong><small>' +
    beforeHP +
    ' <i>→</i> <b>' +
    afterHP +
    '</b></small></div><div><span>STAMINA</span><strong>+' +
    (afterStamina - beforeStamina) +
    '%</strong><small>+' +
    beforeStamina +
    '% <i>→</i> <b>+' +
    afterStamina +
    '%</b></small></div></div>' +
    (stats.techs ? stats.techs(event.before, event.after) : [])
      .map(
        t =>
          '<div class="cq-levelup-tech"><span>NEW TECH</span><strong>' +
          t.name +
          '</strong><small>' +
          t.how +
          '</small></div>'
      )
      .join('') +
    '<footer><span>HP FULLY RESTORED</span><span>RETURNING IN ' +
    seconds +
    's</span></footer></section>'
  );
}

// ---- The overlays' level-up: a stat sheet in RPG menu windows (design B, owner Dec 25) -------
export function levelSheet(event, stats, duration = 10000, now = performance.now()) {
  const left = Math.max(0, event.until - now),
    techs = stats.techs ? stats.techs(event.before, event.after) : [],
    row = (label, from, to) => ({ label, from: String(from), to: String(to) });
  return {
    rows: [
      row('LEVEL', event.before, event.after),
      row('MAX HP', stats.hp(event.before), stats.hp(event.after)),
      row('STAMINA', '+' + stats.stamina(event.before) + '%', '+' + stats.stamina(event.after) + '%')
    ],
    tech: techs.length ? { name: techs[0].name, how: techs[0].how, more: techs.length - 1 } : null,
    seconds: Math.max(1, Math.ceil(left / 1000)),
    pct: Math.min(100, (left / duration) * 100)
  };
}
const ARROW = '<i class="pb-lv-to"></i>';
const sheetRows = sheet =>
  '<div class="pb-lv-win pb-lv-rows">' +
  sheet.rows
    .map(
      (r, i) =>
        '<div><span' +
        (i ? '' : ' data-cursor') +
        '>' +
        r.label +
        '</span><span>' +
        r.from +
        ARROW +
        '<b>' +
        r.to +
        '</b></span></div>'
    )
    .join('') +
  '</div>';
const sheetTech = sheet =>
  sheet.tech
    ? '<div class="pb-lv-win pb-lv-tech"><small>NEW TECH</small><strong>' +
      sheet.tech.name +
      '</strong><small class="how">' +
      sheet.tech.how +
      (sheet.tech.more ? ' (and ' + sheet.tech.more + ' more)' : '') +
      '</small></div>'
    : '';
// Under the handheld's windows: its countdown bar and live readouts are filled by the overlay.
export const levelSheetTall = sheet =>
  '<div class="pb-lv-win pb-lv-title"><strong>LEVEL UP!</strong></div>' + sheetRows(sheet) + sheetTech(sheet);
export const levelSheetWide = sheet =>
  '<div class="pb-lu pb-lv-wide' +
  (sheet.tech ? '' : ' no-tech') +
  '" role="status"><div class="pb-lv-win pb-lv-title"><strong>LEVEL UP!</strong><small>HP RESTORED</small>' +
  (sheet.tech ? '<small class="pb-lv-short">' + sheet.tech.name + '</small>' : '') +
  '<span class="pb-lv-count"><i style="width:' +
  sheet.pct.toFixed(1) +
  '%"></i></span></div>' +
  sheetRows(sheet) +
  sheetTech(sheet) +
  '</div>';
export const LEVEL_CSS = `
.pb-lv-win{box-sizing:border-box;min-width:0;background:linear-gradient(160deg,#2848b8,#101f6c);border:3px solid #c9d1e8;border-radius:7px;box-shadow:inset 0 0 0 2px #0b1450;font-family:'VT323',monospace;color:#fff;letter-spacing:0;text-shadow:none}
#cq-preview .pb-lv-win :is(strong,b,small,span){display:inline;margin:0;padding:0;font-family:'VT323',monospace;font-weight:400;letter-spacing:0;text-shadow:none;line-height:1;color:inherit}
#cq-preview .pb-lv-title{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
#cq-preview .pb-lv-title strong{color:#ffe777;white-space:nowrap}
#cq-preview .pb-lv-title small,#cq-preview .pb-lv-tech .how{color:#c9d5f5}
.pb-lv-rows{display:flex;flex-direction:column;justify-content:center}
.pb-lv-rows>div{display:flex;justify-content:space-between;align-items:center;gap:8px;white-space:nowrap}
#cq-preview .pb-lv-rows span{font-size:inherit;position:relative}
#cq-preview .pb-lv-rows>div>span:first-child{padding-left:16px}
#cq-preview .pb-lv-rows>div>span:last-child{color:#c9d5f5}
#cq-preview .pb-lv-rows b{color:#ffe777;font-size:inherit}
.pb-lv-to,[data-cursor]::before{display:inline-block;width:0;height:0;border:5px solid transparent;border-left:8px solid #ffe777;border-right:0;margin:0 9px;vertical-align:middle;position:relative;top:-1px}
[data-cursor]::before{content:'';position:absolute;left:0;top:50%;margin:-6px 0 0;border-width:6px;border-left-width:10px;border-right:0}
#cq-preview .pb-lv-tech{display:flex;flex-direction:column;justify-content:center;gap:4px}
#cq-preview .pb-lv-tech small:first-child{color:#ffe777}
.pb-lv-count{height:10px;background:#2a1030;border:2px solid #a7b2d1;box-sizing:border-box}
#cq-preview .pb-lv-win .pb-lv-count{display:block;align-self:stretch}
.pb-lv-count i{display:block;height:100%;background:#ffe777;transition:width .25s linear}
/* The bar: three windows across the middle, readouts at the sides. */
.pb-lv-wide{display:grid;grid-template-columns:.95fr 1.1fr 1.1fr;gap:8px;container-type:inline-size}
.pb-lv-wide.no-tech{grid-template-columns:1fr 1.15fr}
.pb-lv-wide .pb-lv-title{gap:7px;padding:0 14px}
#cq-preview .pb-lv-wide .pb-lv-title strong{font-size:42px}
#cq-preview .pb-lv-wide .pb-lv-title small{font-size:18px}
#cq-preview .pb-lv-wide .pb-lv-title .pb-lv-short{display:none;color:#ffe777}
.pb-lv-wide .pb-lv-rows{gap:10px;padding:0 14px 0 10px;font-size:24px}
.pb-lv-wide .pb-lv-tech{padding:0 12px}
#cq-preview .pb-lv-tech small{font-size:17px}
#cq-preview .pb-lv-tech strong{font-size:28px}
@container (max-width:620px){#cq-preview .pb-lv-wide .pb-lv-title strong{font-size:30px}.pb-lv-wide .pb-lv-title{padding:0 8px}.pb-lv-wide .pb-lv-rows{font-size:19px;padding:0 8px 0 6px}.pb-lv-wide .pb-lv-tech{padding:0 8px}#cq-preview .pb-lv-wide .pb-lv-tech strong{font-size:22px}#cq-preview .pb-lv-wide .pb-lv-tech small{font-size:15px}#cq-preview .pb-lv-wide .pb-lv-title small{font-size:16px}.pb-lv-wide .pb-lv-to{margin:0 5px}}
@media (max-width:820px){.pb-lv-wide,.pb-lv-wide.no-tech{grid-template-columns:1fr 1.25fr}.pb-lv-wide .pb-lv-tech{display:none!important}#cq-preview .pb-lv-wide .pb-lv-title .pb-lv-short{display:inline}#cq-preview .pb-lv-wide:not(.no-tech) .pb-lv-title small:not(.pb-lv-short){display:none}}
@media (max-width:640px){#cq-preview .pb-lv-wide .pb-lv-rows{font-size:17px}.pb-lv-wide .pb-lv-rows .pb-lv-to{margin:0 3px}}
/* The handheld: windows down the whole face, then the countdown and power and heart rate. */
.pb-hh-level{display:none}
.pb-hh[data-level]>:not(.pb-hh-level){display:none!important}
.pb-hh[data-level]>.pb-hh-level{display:flex;flex-direction:column;gap:9px;flex:1;min-height:0;padding:2px 1px}
.pb-hh-level>[data-hh='level']{display:flex;flex-direction:column;gap:9px;flex:1;min-height:0}
.pb-hh-level .pb-lv-title{padding:9px}
#cq-preview .pb-hh-level .pb-lv-title strong{font-size:42px}
.pb-hh-level .pb-lv-rows{flex:1.2;gap:14px;padding:10px 14px 10px 10px;font-size:26px}
.pb-hh-level .pb-lv-rows:last-child{justify-content:space-evenly;font-size:30px}
.pb-hh-level .pb-lv-tech{flex:1;padding:8px 14px}
.pb-hh-foot{display:flex;flex-direction:column;gap:9px}
#cq-preview .pb-hh-foot .pb-hh-restored{display:flex;justify-content:space-between;font-size:20px;line-height:1;color:#fff;padding:0 3px}
.pb-hh-live{display:flex;justify-content:space-between;align-items:baseline;padding:0 4px;font-size:16px;line-height:1;color:#ffe777}
#cq-preview .pb-hh-live b{font-weight:400;font-size:34px;line-height:1;color:#fff}
#cq-preview .pb-hh-live b.heart{color:#ff9fb0}
#cq-preview .pb-hh-live small{display:inline;font-size:16px;margin:0;color:#c9d5f5;letter-spacing:0}
.pb-hh[data-mini] .pb-hh-level,.pb-hh[data-mini] .pb-hh-level>[data-hh='level']{gap:7px}
.pb-hh[data-mini] .pb-lv-title{padding:4px}
#cq-preview .pb-hh[data-mini] .pb-lv-title strong{font-size:36px}
.pb-hh[data-mini] .pb-lv-rows{gap:8px;font-size:24px;padding:6px 14px 6px 10px}
.pb-hh[data-mini] .pb-lv-tech{padding:4px 14px}
.pb-hh[data-mini] .pb-hh-foot{gap:6px}
#cq-preview .pb-hh[data-mini] .pb-hh-restored{display:none}
#cq-preview .pb-hh[data-mini] .pb-hh-live b{font-size:28px}
@media (prefers-reduced-motion:reduce){.pb-lv-count i{transition:none}}
`;
