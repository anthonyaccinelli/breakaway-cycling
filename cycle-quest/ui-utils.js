export function escapeHTML(value) {
  return String(value).replace(
    /[&<>"']/g,
    char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]
  );
}
export function formatClock(seconds) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  return [Math.floor(total / 3600), Math.floor((total % 3600) / 60), total % 60]
    .map(n => String(n).padStart(2, '0'))
    .join(':');
}
// The victory screen's one button: carry on now instead of waiting out the countdown.
// After a win: HEAL (the whole party) or COINS. − picks heal, + picks coins.
// byCadence: no shifters, so each button names the cadence that picks it.
export function rewardButtons(reward, compact = false, selected = '', byCadence = false) {
  const rpm = text => (byCadence ? ` <small class="cq-reward-rpm">${text} 60 RPM</small>` : '');
  const key = value => (compact || byCadence ? '' : `<span class="cq-rewardkey">${value}</span> `);
  const mark = type => (selected === type ? ' class="cq-reward-selected"' : '');
  return `<div class="cq-eventactions"><button data-reward="heal"${mark('heal')}>${key('−')}HEAL ${
    reward.healPercent ?? 20
  }% · PARTY${rpm('UNDER')}</button><button data-reward="coins"${mark('coins')}>${key('+')}${Math.round(
    reward.coins || 0
  ).toLocaleString('en-US')} COINS${rpm('OVER')}</button></div>`;
}
