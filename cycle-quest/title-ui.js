// Title screen: CONTINUE, NEW GAME and LOAD GAME over three save slots (see save-slots.js).
// New Game: pick a slot (a full slot asks first) and the adventure starts.
// Slot changes reload the game once and skip this screen on the way back in.
import { CHAPTER_COUNT } from '/api/cycle-quest?asset=chapters.js';
import { escapeHTML } from '/api/cycle-quest?asset=ui-utils.js';
import { listSlots, newGame, loadGame, mirrorActive } from '/api/cycle-quest?asset=save-slots.js';

const SKIP_KEY = 'cycle-quest-skip-title';

export function mountTitleScreen({
  root,
  storage,
  summarize,
  isRiding,
  onClose,
  onManual,
  skip: skipAlways = false
}) {
  const layer = document.createElement('div');
  layer.className = 'cq-title';
  layer.setAttribute('role', 'dialog');
  layer.setAttribute('aria-label', 'Pedalborne title screen');
  root.append(layer);
  let view = { screen: 'home' };

  const slotLine = s =>
    'LV ' +
    s.level +
    ' · ' +
    (s.chapter > CHAPTER_COUNT
      ? 'STORY COMPLETE'
      : 'CH ' + s.chapter + ' · MILE ' + s.miles.toFixed(1) + ' OF ' + s.chapterMiles);
  const when = t => (t ? new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '');
  const error = text => '<p class="cq-title-error" role="alert">' + escapeHTML(text) + '</p>';

  function home() {
    const slots = listSlots(storage, summarize),
      current = slots.find(s => s.active && s.occupied);
    return (
      '<div class="cq-title-brand">PEDALBORNE</div><div class="cq-title-sub">ONE COURIER, ONE VIAL, ONE CHANCE TO SAVE HUMANITY</div>' +
      '<div class="cq-title-menu">' +
      (current
        ? '<button type="button" data-title="continue" class="cq-title-big">CONTINUE<small>' +
          slotLine(current) +
          '</small></button>'
        : '') +
      '<button type="button" data-title="new">NEW GAME</button>' +
      '<button type="button" data-title="load"' +
      (slots.some(s => s.occupied) ? '' : ' disabled') +
      '>LOAD GAME</button>' +
      // The manual needs no devices and no save (manual.js).
      (onManual ? '<button type="button" data-title="manual">MANUAL</button>' : '') +
      '</div>'
    );
  }

  function slotsScreen(mode) {
    const cards = listSlots(storage, summarize)
      .map(s => {
        const head =
          '<div class="cq-slot-head"><span>SLOT ' +
          s.id +
          '</span><span>' +
          (s.active ? 'LAST PLAYED' : '') +
          '</span></div>';
        if (!s.occupied)
          return (
            '<div class="cq-slot cq-slot-empty">' +
            head +
            '<p class="cq-slot-emptytext">EMPTY</p>' +
            (mode === 'new'
              ? '<button type="button" data-slot-new="' + s.id + '">START HERE</button>'
              : '<p class="cq-slot-note">No game in this slot</p>') +
            '</div>'
          );
        const body =
          '<p class="cq-slot-name"><b>LV ' +
          s.level +
          '</b></p><p>' +
          (s.chapter > CHAPTER_COUNT
            ? 'STORY COMPLETE'
            : 'CHAPTER ' + s.chapter + ' · ' + escapeHTML(s.chapterTitle || '')) +
          '</p>' +
          (s.chapter > CHAPTER_COUNT
            ? ''
            : '<div class="cq-slot-bar"><i style="width:' +
              Math.round((100 * s.miles) / s.chapterMiles) +
              '%"></i></div><p>MILE ' +
              s.miles.toFixed(1) +
              ' OF ' +
              s.chapterMiles +
              '</p>') +
          '<p>' +
          (s.spindle ? 'COMPANION: SPINDLE THE RAVEN' : 'NO COMPANION YET') +
          '</p><p class="cq-slot-note">Last played ' +
          when(s.savedAt) +
          '</p>';
        const action =
          mode === 'new'
            ? '<button type="button" data-slot-ask="' + s.id + '">OVERWRITE…</button>'
            : '<button type="button" data-slot-load="' + s.id + '">LOAD</button>';
        return (
          '<div class="cq-slot' + (s.active ? ' cq-slot-active' : '') + '">' + head + body + action + '</div>'
        );
      })
      .join('');
    return (
      '<div class="cq-title-heading">' +
      (mode === 'new' ? 'NEW GAME' : 'LOAD GAME') +
      '</div><p class="cq-title-hint">' +
      (mode === 'new' ? 'Choose a slot for your new journey' : 'Choose a game to continue') +
      '</p><div class="cq-slots">' +
      cards +
      '</div>' +
      (view.error ? error(view.error) : '') +
      '<p class="cq-title-hint">' +
      (mode === 'new'
        ? 'A full slot is never replaced without asking. Slots can’t change during a ride.'
        : 'Every slot shares your ride history. Each has its own cloud save code.') +
      '</p><button type="button" data-title="home" class="cq-title-back">BACK</button>'
    );
  }

  function confirmScreen(id) {
    const s = listSlots(storage, summarize).find(x => x.id === id);
    return (
      '<div class="cq-title-heading">OVERWRITE SLOT ' +
      id +
      '?</div><p class="cq-title-text">' +
      slotLine(s) +
      ' will be replaced by a new game.</p><p class="cq-title-text">A backup of this game is saved first. Your ride history is never touched.</p>' +
      '<div class="cq-title-row"><button type="button" data-title="new">CANCEL</button><button type="button" data-slot-new="' +
      id +
      '" class="cq-title-danger">OVERWRITE</button></div>'
    );
  }

  function render() {
    layer.innerHTML =
      '<div class="cq-title-panel">' +
      (view.screen === 'home'
        ? home()
        : view.screen === 'slots'
          ? slotsScreen(view.mode)
          : confirmScreen(view.id)) +
      '</div>';
    layer.querySelector('button:not([disabled])')?.focus();
  }

  function restart() {
    try {
      sessionStorage.setItem(SKIP_KEY, '1');
    } catch {}
    location.reload();
  }

  layer.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    try {
      if (b.dataset.title === 'continue') return close();
      if (b.dataset.title === 'manual') return onManual?.();
      if (b.dataset.title === 'home') view = { screen: 'home' };
      if (b.dataset.title === 'new') view = { screen: 'slots', mode: 'new' };
      if (b.dataset.title === 'load') view = { screen: 'slots', mode: 'load' };
      if (b.dataset.slotAsk) view = { screen: 'confirm', id: Number(b.dataset.slotAsk) };
      if (b.dataset.slotNew) {
        const id = Number(b.dataset.slotNew);
        const occupied = listSlots(storage, summarize).find(s => s.id === id)?.occupied;
        newGame(storage, id, { overwrite: occupied, riding: isRiding() });
        return restart();
      }
      if (b.dataset.slotLoad) {
        loadGame(storage, Number(b.dataset.slotLoad), { riding: isRiding() });
        return restart();
      }
    } catch (err) {
      view = { ...view, error: err.message };
    }
    render();
  });
  function close() {
    layer.hidden = true;
    onClose?.();
  }
  function open() {
    // The live game is copied into its slot first, so the slot list is always current.
    mirrorActive(storage);
    view = { screen: 'home' };
    layer.hidden = false;
    render();
  }

  let skip = false;
  try {
    skip = sessionStorage.getItem(SKIP_KEY) === '1';
    sessionStorage.removeItem(SKIP_KEY);
  } catch {}
  if (skip || skipAlways) layer.hidden = true;
  else open();
  return {
    open,
    close,
    isOpen: () => !layer.hidden,
    focus: () => layer.querySelector('[data-title="manual"]')?.focus()
  };
}
