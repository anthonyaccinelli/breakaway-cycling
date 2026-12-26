// The instruction manual: a full-screen booklet with a contents list and one page per section
// (words in guide-text.js → MANUAL). Opens from the title screen (no devices needed) and from
// the setup screen. ▲▼ or ◂▸ turn pages, Escape closes.
import { MANUAL } from '/api/cycle-quest?asset=guide-text.js';
import { escapeHTML } from '/api/cycle-quest?asset=ui-utils.js';
import { questAssetUrl } from '/api/cycle-quest?asset=monsters.js';
import { drawCyclist } from '/api/cycle-quest?asset=road-view.js';

const BOSS_ART = 'monster-bandit.png';

function art(kind) {
  if (!kind || !(kind === 'rider' || kind === 'boss' || kind.startsWith('boss-'))) return '';
  if (kind === 'rider')
    return '<canvas class="cq-man-rider" width="34" height="32" aria-hidden="true"></canvas>';
  return (
    '<img class="cq-man-boss cq-man-' +
    escapeHTML(kind) +
    '" src="' +
    escapeHTML(questAssetUrl(BOSS_ART)) +
    '" alt="" width="131" height="99">'
  );
}

function pageMarkup(i) {
  const page = MANUAL[i];
  const card = c =>
    '<div class="cq-man-card' +
    (c.color ? ' cq-man-' + escapeHTML(c.color) : '') +
    '"><h4>' +
    escapeHTML(c.title) +
    '</h4>' +
    art(c.art) +
    '<p>' +
    escapeHTML(c.text) +
    '</p>' +
    (c.tag ? '<span class="cq-man-tag">' + escapeHTML(c.tag) + '</span>' : '') +
    '</div>';
  const prev = MANUAL[i - 1],
    next = MANUAL[i + 1];
  return (
    '<h2>' +
    (i + 1) +
    ' · ' +
    escapeHTML(page.title) +
    '</h2><p class="cq-man-lede">' +
    escapeHTML(page.lede) +
    '</p><div class="cq-man-cards cq-man-n' +
    page.cards.length +
    '">' +
    page.cards.map(card).join('') +
    '</div>' +
    (page.notes
      ? '<div class="cq-man-notes">' +
        page.notes
          .map(n => '<div><b>' + escapeHTML(n.title) + '</b>' + escapeHTML(n.text) + '</div>')
          .join('') +
        '</div>'
      : '') +
    '<div class="cq-man-pager">' +
    (prev
      ? '<button type="button" data-man-page="' +
        (i - 1) +
        '">◂ ' +
        i +
        ' ' +
        escapeHTML(prev.title) +
        '</button>'
      : '<span></span>') +
    '<span>PAGE ' +
    (i + 1) +
    ' OF ' +
    MANUAL.length +
    '</span>' +
    (next
      ? '<button type="button" data-man-page="' +
        (i + 1) +
        '">' +
        (i + 2) +
        ' ' +
        escapeHTML(next.title) +
        ' ▸</button>'
      : '<span></span>') +
    '</div>'
  );
}

export function mountManual(root) {
  const el = document.createElement('div');
  el.className = 'cq-manual';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'Pedalborn manual');
  el.hidden = true;
  root.append(el);
  let page = 0;

  function render() {
    el.innerHTML =
      '<header class="cq-man-head"><h1>PEDALBORN<span>MANUAL</span></h1>' +
      '<button type="button" class="cq-man-back" data-man-close>◂ BACK</button></header>' +
      '<div class="cq-man-body"><nav class="cq-man-panel cq-man-toc"><h3>CONTENTS</h3><ol>' +
      MANUAL.map(
        (p, i) =>
          '<li><button type="button" data-man-page="' +
          i +
          '"' +
          (i === page ? ' class="is-on" aria-current="page"' : '') +
          '><b>' +
          (i + 1) +
          '</b>' +
          escapeHTML(p.title) +
          '</button></li>'
      ).join('') +
      '</ol><p class="cq-man-hint">▲▼ CHOOSE · ESC CLOSE<br>NO DEVICES NEEDED</p></nav>' +
      '<article class="cq-man-panel cq-man-page">' +
      pageMarkup(page) +
      '</article></div>';
    for (const c of el.querySelectorAll('.cq-man-rider')) drawCyclist(c, 0.6, 0, globalThis.RideCharacter?.kit?.());
  }
  function go(i) {
    page = Math.max(0, Math.min(MANUAL.length - 1, i));
    render();
    el.querySelector('[data-man-page="' + page + '"]')?.focus();
  }
  el.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-man-close')) close();
    else if (b.dataset.manPage) go(Number(b.dataset.manPage));
  });
  el.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (['ArrowDown', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      go(page + 1);
    } else if (['ArrowUp', 'ArrowLeft'].includes(e.key)) {
      e.preventDefault();
      go(page - 1);
    }
  });
  let onClose = null;
  function open(done) {
    onClose = done || null;
    el.hidden = false;
    go(page);
  }
  function close() {
    el.hidden = true;
    onClose?.();
  }
  return { open, close, isOpen: () => !el.hidden };
}
