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
export function rewardButtons(reward, compact = false) {
  const key = compact ? '' : '<span class="cq-rewardkey">+</span> ';
  return `<div class="cq-eventactions"><button data-reward="continue">${key}CONTINUE</button></div>`;
}
