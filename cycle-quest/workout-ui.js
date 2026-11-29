import { fromFIT, fromTCX, fingerprint, reviewWorkout, LB_PER_KG } from '/api/cycle-quest?asset=workouts.js';
import { chapterMiles } from '/api/cycle-quest?asset=chapters.js';
const safe = s =>
  String(s).replace(
    /[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
const number = n => Math.round(n).toLocaleString('en-US');
const localInput = d => {
  const x = new Date(d);
  return new Date(x - x.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
export function initWorkoutUI({ root, getState, apply, canOpen }) {
  const button = document.createElement('button');
  button.id = 'add-workout';
  button.textContent = 'Add workout';
  root.querySelector('#save-tools > div').append(button);
  const dialog = document.createElement('dialog');
  dialog.id = 'workout-dialog';
  dialog.className = 'cq-route-dialog cq-workout-dialog';
  dialog.setAttribute('aria-labelledby', 'workout-title');
  dialog.innerHTML =
    '<form method="dialog"><h2 id="workout-title">ADD A WORKOUT</h2><p class="cq-workout-note">Files are processed on this device. Workout rewards and history stay with this character save. Export your save to back them up.</p><div class="cq-dialogactions"><button type="button" id="workout-file-button">Upload FIT / TCX</button><button type="button" id="workout-manual-button">Log lifting volume</button></div><input id="workout-file" type="file" accept=".fit,.tcx" hidden><div id="workout-manual" hidden><p>Total volume = the sum of weight × repetitions across all working sets.</p><div class="cq-routefields"><label>Total volume<input id="workout-manual-volume" type="number" min="1" max="10000000" step="any"></label><label>Unit<select id="workout-unit"><option value="lb">lb × reps</option><option value="kg">kg × reps</option></select></label><label>Finished at<input id="workout-finished" type="datetime-local"></label><label>Duration (minutes)<input id="workout-duration" type="number" min="1" max="1440" value="60"></label></div><button type="button" id="workout-review-manual">Review rewards</button></div><div id="workout-review" hidden><h3 id="workout-name"></h3><p id="workout-details"></p><p id="workout-method"></p><label id="workout-moving-label">Moving time (minutes)<input id="workout-moving" type="number" min="0" step="any"></label><label id="workout-volume-label">Total volume (lb × reps)<input id="workout-volume" type="number" min="0" step="any"></label><label id="workout-chapter-label" class="cq-workout-check"><input id="workout-chapter" type="checkbox" checked> Count outdoor distance toward this chapter; stop at the undefeated boss.</label><div id="workout-rewards" aria-live="polite"></div><p id="workout-warning"></p></div><p id="workout-error" role="alert"></p><div class="cq-dialogactions"><button id="workout-claim" type="button" hidden>Claim rewards</button><button value="close">Close</button></div><details><summary>Recent workout history</summary><div id="workout-history"></div></details><p class="cq-workout-note">Outdoor: 1 XP per moving second, including coasting. Strength: 1 XP per 10 lb, up to 3,600 strength XP per calendar day. Imports grant no battle rewards and never defeat a boss. Automatic account syncing is not connected. <a href="/api/cycle-quest?asset=FIT-PARSER-LICENSE.txt" target="_blank" rel="noopener">FIT decoder licenses</a>.</p></form>';
  root.after(dialog);
  const $ = id => dialog.querySelector('#' + id);
  let pending = null,
    busy = false,
    selection = 0;
  const history = () => {
    $('workout-history').innerHTML =
      (getState().workouts || [])
        .filter(w => w.kind !== 'indoor')
        .slice(-10)
        .reverse()
        .map(
          w => '<p>' + safe(w.day) + ' · ' + safe(w.name || w.kind) + ' · <b>+' + number(w.xp) + ' XP</b></p>'
        )
        .join('') || '<p>No imported workouts yet.</p>';
  };
  const update = () => {
    if (!pending) return;
    $('workout-error').textContent = '';
    try {
      const w = { ...pending };
      if (w.kind === 'outdoor')
        w.movingSeconds = Math.floor(Number($('workout-moving').value) * 60 + 0.000001);
      else w.volumeLb = Number($('workout-volume').value);
      const r = reviewWorkout(
        w,
        getState().workouts,
        getState().miles,
        $('workout-chapter').checked,
        Date.now(),
        chapterMiles(Math.min(getState().chapter || 1, 10))
      );
      $('workout-rewards').textContent =
        '+' +
        number(r.xp) +
        ' XP' +
        (w.kind === 'outdoor' ? ' · +' + r.miles.toFixed(2) + ' chapter miles' : '');
      $('workout-warning').textContent = [
        w.note,
        r.capped ? 'Daily strength cap applied: ' + number(r.capUsed) + ' XP already credited that day.' : '',
        r.bossReady && r.miles > 0
          ? 'Your chapter boss will be waiting. All moving-time XP counts; mileage stops at the boss.'
          : ''
      ]
        .filter(Boolean)
        .join(' ');
      $('workout-claim').hidden = false;
      $('workout-claim').disabled = false;
      return w;
    } catch (e) {
      $('workout-rewards').textContent = 'Cannot claim this workout';
      $('workout-warning').textContent = '';
      $('workout-error').textContent = e.message;
      $('workout-claim').disabled = true;
      return null;
    }
  };
  const show = w => {
    pending = w;
    $('workout-manual').hidden = true;
    $('workout-review').hidden = false;
    $('workout-name').textContent = w.name;
    $('workout-details').textContent =
      new Date(w.start).toLocaleString() +
      ' · ' +
      Math.round((w.end - w.start) / 60000) +
      ' minutes elapsed' +
      (w.kind === 'outdoor' ? ' · ' + (w.distanceM / 1609.344).toFixed(2) + ' miles' : '');
    $('workout-method').textContent = w.method;
    $('workout-moving-label').hidden = w.kind !== 'outdoor';
    $('workout-volume-label').hidden = w.kind !== 'strength';
    $('workout-chapter-label').hidden = w.kind !== 'outdoor';
    $('workout-moving').value = w.movingSeconds === null ? '' : String(w.movingSeconds / 60);
    $('workout-volume').value = w.volumeLb === null ? '' : String(Math.round((w.volumeLb || 0) * 100) / 100);
    $('workout-chapter').checked = getState().mode === 'adventure';
    update();
  };
  button.onclick = () => {
    if (!canOpen()) return;
    pending = null;
    selection++;
    $('workout-review').hidden = true;
    $('workout-manual').hidden = true;
    $('workout-claim').hidden = true;
    $('workout-error').textContent = '';
    $('workout-finished').value = localInput(Date.now());
    history();
    dialog.showModal();
  };
  $('workout-file-button').onclick = () => {
    $('workout-file').click();
  };
  $('workout-manual-button').onclick = () => {
    selection++;
    pending = null;
    $('workout-review').hidden = true;
    $('workout-claim').hidden = true;
    $('workout-manual').hidden = false;
    $('workout-error').textContent = '';
  };
  $('workout-file').onchange = async e => {
    const f = e.target.files[0];
    if (!f) return;
    const token = ++selection;
    pending = null;
    $('workout-review').hidden = true;
    $('workout-claim').hidden = true;
    $('workout-error').textContent = 'Reading activity…';
    busy = true;
    try {
      if (f.size > 8 * 1024 * 1024) throw Error('Maximum workout file size is 8 MB.');
      let w;
      const bytes = await f.arrayBuffer();
      if (/\.fit$/i.test(f.name)) {
        const { decodeFIT } = await import('/api/cycle-quest?asset=fit-decoder.js');
        w = fromFIT(await decodeFIT(bytes), f.name);
      } else if (/\.tcx$/i.test(f.name)) {
        const xml = new TextDecoder().decode(bytes);
        if (/<!DOCTYPE|<!ENTITY/i.test(xml))
          throw Error('TCX files cannot contain document type or entity declarations.');
        w = fromTCX(new DOMParser().parseFromString(xml, 'application/xml'), f.name);
      } else throw Error('Choose a FIT or TCX activity file.');
      w.fileHash = fingerprint(new Uint8Array(bytes));
      if (token === selection && dialog.open) {
        $('workout-manual').hidden = true;
        show(w);
      }
    } catch (err) {
      if (token === selection) $('workout-error').textContent = String(err.message || err);
    } finally {
      busy = false;
      e.target.value = '';
    }
  };
  $('workout-review-manual').onclick = () => {
    try {
      const volume = Number($('workout-manual-volume').value),
        end = Date.parse($('workout-finished').value),
        minutes = Number($('workout-duration').value);
      if (!Number.isFinite(minutes) || minutes < 1 || minutes > 1440)
        throw Error('Enter a duration from 1 to 1,440 minutes.');
      const start = end - minutes * 60000,
        d = new Date(start),
        day = [
          d.getFullYear(),
          String(d.getMonth() + 1).padStart(2, '0'),
          String(d.getDate()).padStart(2, '0')
        ].join('-');
      show({
        name: 'Strength workout',
        kind: 'strength',
        family: 'strength',
        start,
        end,
        day,
        source: 'Manual',
        volumeLb: volume * ($('workout-unit').value === 'kg' ? LB_PER_KG : 1),
        method: 'Manually entered lifting volume',
        note: 'Check that the total includes weight × reps for every working set.'
      });
    } catch (e) {
      $('workout-error').textContent = e.message;
    }
  };
  for (const id of ['workout-moving', 'workout-volume', 'workout-chapter']) $(id).oninput = update;
  $('workout-claim').onclick = () => {
    if (busy || !pending) return;
    const w = update();
    if (!w) return;
    $('workout-claim').disabled = true;
    try {
      apply(w, $('workout-chapter').checked);
      dialog.close();
      pending = null;
    } catch (e) {
      $('workout-error').textContent = e.message;
      $('workout-claim').disabled = false;
    }
  };
  dialog.addEventListener('close', () => {
    selection++;
    pending = null;
  });
  const style = document.createElement('style');
  style.textContent =
    '.cq-workout-dialog{max-width:780px;max-height:90dvh;overflow:auto}.cq-workout-dialog p{font-size:18px;line-height:1.3}.cq-workout-dialog h3{font-weight:400;color:#ffe777;font-size:25px;overflow-wrap:anywhere}.cq-workout-dialog label{display:flex;flex-direction:column;gap:5px;font-size:20px;margin:12px 0}.cq-workout-dialog .cq-workout-check{flex-direction:row;align-items:center}.cq-workout-dialog input[type=checkbox]{width:20px;height:20px;flex:none}.cq-workout-dialog #workout-rewards{background:#102052;border:1px solid #9aadd8;padding:14px;color:#ffe777;font-size:30px;margin-top:15px}.cq-workout-dialog #workout-error{color:#ffc5cb}.cq-workout-dialog .cq-workout-note{font-size:16px;color:#bccbec}.cq-workout-dialog a{color:#ffe777}.cq-workout-dialog details{margin-top:16px;font-size:19px}.cq-workout-dialog #workout-history p{font-size:17px}.cq-workout-dialog #workout-review-manual{margin:10px 0}.cq-workout-dialog [hidden]{display:none!important}';
  document.head.append(style);
}
