import { createQuestMusic } from '/api/cycle-quest?asset=music.js';
import { readCharacter } from '/api/cycle-quest?asset=save-state.js';
import {
  MAX_XP,
  levelCost,
  xpForLevel,
  levelFromXP,
  baseMaxHP,
  staminaEfficiency,
  staminaBonusPercent,
  RIDING_XP_PER_SECOND
} from '/api/cycle-quest?asset=progression.js';
import { escapeHTML as safeText, formatClock, rewardButtons } from '/api/cycle-quest?asset=ui-utils.js';
import {
  battleRewards,
  sessionMetrics,
  HEALING,
  regenPerSecond,
  roadsideFind
} from '/api/cycle-quest?asset=rewards.js';
import { mountQuestBaseline } from '/api/cycle-quest?asset=shared-ui.js';
import {
  generateRoute,
  parseGPX,
  sample,
  grade,
  routeSummits,
  METERS_PER_MILE
} from '/api/cycle-quest?asset=routes.js';
import {
  CHAPTER_COUNT,
  OLD_CHAPTER_MAP,
  chapterInfo,
  chapterMiniBoss,
  chapterRoute,
  chapterMiles
} from '/api/cycle-quest?asset=chapters.js';
import {
  spindleFor,
  spindleShouldJoin,
  advanceSpindleFind,
  spindleDive,
  spindleAutoDrink,
  drinkPotion
} from '/api/cycle-quest?asset=companion.js';
import { migrateToSlots, mirrorActive } from '/api/cycle-quest?asset=save-slots.js';
import { mountTitleScreen } from '/api/cycle-quest?asset=title-ui.js';
// This chapter's length in miles (30 in Chapter 1, growing to 55 in Chapter 5).
const chapterLength = () => chapterMiles(Math.min(s.chapter, CHAPTER_COUNT));
import {
  riderFTP,
  suggestedFTP,
  createPowerWindow,
  mountRiderProfile
} from '/api/cycle-quest?asset=rider-profile.js';
import {
  makeBattle,
  enemyGroup,
  encounterLevel,
  chapterLevels,
  chapterBossLevel,
  chapterMonsters,
  riderDamagePerSecond,
  STAGGER,
  HEAVY,
  isStaggered,
  isWindingUp,
  encounterAllowedOnGrade,
  effortShare,
  critBonus,
  BALANCE,
  chapterEncounterGroup,
  advanceBattle,
  advanceBossBattle,
  scaledEncounterLevel,
  encounterDelay,
  bossPhase,
  BOSS_FIGHT
} from '/api/cycle-quest?asset=combat.js';
import {
  advanceChapterBoss,
  bossFactors,
  bossGrade,
  chapterBossView,
  BOSS_RULES
} from '/api/cycle-quest?asset=boss-mechanics.js';
import {
  advanceStoryLines,
  chapterScene,
  chooseInScene,
  dueScene,
  sceneById,
  sceneSeconds,
  skipPastScenes,
  storyFor,
  STORY_TIMING
} from '/api/cycle-quest?asset=story.js';
import { monsterArt, monsterSize, monsterFlies, questAssetUrl } from '/api/cycle-quest?asset=monsters.js';
import { elevationSVG } from '/api/cycle-quest?asset=profile.js';
import {
  RoadRenderer,
  drawCyclist,
  ROAD_GRADE_PALETTES,
  ROAD_RIDER,
  chapterBiome,
  roadAssetUrl,
  findClimbs,
  categorizedClimbInFocus,
  climbMapWindow,
  climbCategoryLabel
} from '/api/cycle-quest?asset=road-view.js';
import { createLevelUpQueue, levelUpMarkup } from '/api/cycle-quest?asset=level-up.js';
import { initWorkoutUI } from '/api/cycle-quest?asset=workout-ui.js';
import { createCloudSave } from '/api/cycle-quest?asset=cloud-save.js';
import {
  STAMINA,
  advanceStamina,
  isExhausted,
  staminaDamageMultiplier
} from '/api/cycle-quest?asset=stamina.js';
import { creditWorkout, dayAt, validLedger } from '/api/cycle-quest?asset=workouts.js';
import { mountRideHud } from '/api/cycle-quest?asset=ride-hud.js';
import { createHighlights, galleryElement } from '/api/cycle-quest?asset=highlights.js';
import { mountIntro } from '/api/cycle-quest?asset=intro.js';
import { mountTip, dueTip } from '/api/cycle-quest?asset=tips.js';
import { TIPS } from '/api/cycle-quest?asset=guide-text.js';
import { mountManual } from '/api/cycle-quest?asset=manual.js';
import { STORY_INTRO } from '/api/cycle-quest?asset=story-text.js';
import {
  bestiaryCount,
  bestiaryEntries,
  defeatRank,
  defeatedFoes,
  recordDefeats
} from '/api/cycle-quest?asset=bestiary.js';
import { drawRideCard } from '/api/cycle-quest?asset=ride-card.js';
import { PARTY, TECH, newTechs, partyFor, techUnlocks, tickTechs } from '/api/cycle-quest?asset=techs.js';
import {
  RUMORS,
  SECRET_XP_SHARE,
  SIGN_EVERY_MILES,
  markRideDay,
  rumorsFor,
  steepestGrade,
  tellRumor,
  tickSecrets
} from '/api/cycle-quest?asset=rumors.js';
import { chapterInns, innName, innPassed, nextInn, wakeMile } from '/api/cycle-quest?asset=inns.js';
import {
  advanceWorkout,
  cleanLibrary,
  cleanToday,
  clockText,
  intervalChart,
  cleanFTP,
  nudgeText,
  nudgeWorkout,
  startWorkout,
  targetRange,
  targetState,
  targetWatts,
  workoutAt,
  workoutSeconds
} from '/api/cycle-quest?asset=quest-workout.js';
let questBaseline = null;
const root = document.getElementById('cq-preview'),
  $ = s => root.querySelector(s),
  all = s => root.querySelectorAll(s),
  key = 'cycle-quest-character-v1';
const setStat = (name, value, html = false) =>
  all('[data-stat="' + name + '"]').forEach(el => (html ? setHTML(el, value) : setText(el, value)));
// DOM writes are skipped when nothing changed, which keeps busy rides light on hardware.
function setHTML(el, html) {
  if (!el || el._cqHTML === html) return;
  el.innerHTML = html;
  el._cqHTML = html;
}
function setText(el, text) {
  if (el && el.textContent !== String(text)) el.textContent = text;
}
$('.cq-route').append($('.cq-event'));
// Seconds the victory screen stays up before the ride carries on.
const VICTORY_SECONDS = 8;
const musicButton = document.createElement('button');
musicButton.id = 'quest-music';
musicButton.type = 'button';
$('#quest-finish').after(musicButton);
let sentMusicEnabled = null;
function updateMusicButton(state) {
  if (sentMusicEnabled !== state.enabled) {
    sentMusicEnabled = state.enabled;
    window.parent.postMessage(
      { source: 'cycle-quest', type: 'music-setting', enabled: state.enabled },
      location.origin
    );
  }
  musicButton.textContent = !state.enabled ? 'Music: Off' : state.blocked ? 'Enable Music' : 'Music: On';
  musicButton.setAttribute(
    'aria-label',
    state.blocked
      ? 'Enable Cycle Quest music'
      : state.enabled
        ? 'Mute Cycle Quest music'
        : 'Turn on Cycle Quest music'
  );
  musicButton.setAttribute('aria-pressed', String(state.enabled));
  const routeControl = root.querySelector('#quest-route-music');
  if (routeControl) {
    routeControl.textContent = musicButton.textContent;
    routeControl.setAttribute('aria-pressed', String(state.enabled));
  }
}
const music = createQuestMusic({ onChange: updateMusicButton });
updateMusicButton(music.state());
musicButton.onclick = () => music.toggle();
root.addEventListener(
  'pointerdown',
  event => {
    if (!event.target.closest('#quest-music,#quest-route-music')) music.resume();
  },
  { capture: true }
);
root.addEventListener(
  'keydown',
  event => {
    if (!event.target.closest('#quest-music,#quest-route-music')) music.resume();
  },
  { capture: true }
);

let rewardChoice = null,
  warmupSeconds = 0;
let persistedSave = null,
  externalSaveChanged = false,
  invalidStoredSave = false;
const fresh = () => ({
  chapterLengthsV2: true,
  workouts: [],
  version: 1,
  xp: 0,
  hp: 100,
  pendingReward: null,
  miles: 0,
  chapter: 1,
  mode: 'adventure',
  rideSeconds: 0,
  rideMiles: 0,
  nextEncounter: 260,
  battle: null,
  reward: false,
  boss: null
});
const levelUps = createLevelUpQueue();
let levelUp = null;
function displayedPower() {
  return Number.isFinite(live.displayPower) ? Math.round(Math.max(0, live.displayPower)) : power;
}
let summitChoices = new Map(),
  summitSeen = new Set();
let battlePausedOnDescent = false;
let live = {
    connected: false,
    running: false,
    power: 0,
    cadence: 0,
    heartRate: '—',
    speed: 0,
    gear: 6,
    ftp: 280,
    distanceM: 0,
    grade: 0,
    elevation: 0
  },
  lastLiveTime = 0,
  lastLiveDistance = 0,
  lastSessionDistance = null,
  lastHold = null,
  lastFightKind = '',
  clickArmed = true;
const parentSend = data => window.parent.postMessage({ source: 'cycle-quest', ...data }, location.origin);
const mediaKey = 'cycle-quest-share-cards-v1';
function shareCard(title, lines, saveCard = true) {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 630;
    const c = canvas.getContext('2d');
    c.fillStyle = '#0b1640';
    c.fillRect(0, 0, 1200, 630);
    c.strokeStyle = '#a7b2d1';
    c.lineWidth = 6;
    c.strokeRect(18, 18, 1164, 594);
    c.fillStyle = '#ffe777';
    c.font = 'bold 54px monospace';
    c.fillText('CYCLE QUEST', 62, 95);
    c.fillStyle = '#fff';
    c.font = 'bold 56px monospace';
    c.fillText(title.slice(0, 30), 62, 190);
    c.font = '36px monospace';
    lines.slice(0, 11).forEach((line, i) => c.fillText(String(line).slice(0, 50), 62, 230 + i * 34));
    const data = canvas.toDataURL('image/png');
    if (saveCard) saveShareCard(title, data);
    return data;
  } catch {
    return null;
  }
}
function saveShareCard(title, data) {
  const stored = JSON.parse(localStorage.getItem(mediaKey) || '[]'),
    cards = Array.isArray(stored) ? stored : [];
  cards.unshift({ title, date: new Date().toISOString(), data });
  localStorage.setItem(mediaKey, JSON.stringify(cards.slice(0, 12)));
}
let summaryCapturing = false;
const summaryDialog = document.createElement('dialog');
summaryDialog.className = 'cq-route-dialog cq-summary-dialog';
summaryDialog.innerHTML =
  '<h2>REST AT INN</h2><div id="cq-summary-content"></div><div class="cq-eventactions"><button id="cq-summary-share" hidden>SHARE</button><button id="cq-summary-download">DOWNLOAD IMAGE</button><button id="cq-summary-retry" hidden>RETRY IMAGE</button><button id="cq-summary-close">CLOSE</button></div>';
root.append(summaryDialog);
summaryDialog.addEventListener('close', () => {
  music.sync({ battle: !!s.battle, paused: !running });
});
// Character tools (profile, shop, cloud save, highlights, workouts, export/import) live in
// the "Character" menu so the ride toolbar never runs off the screen.
function characterMenu() {
  return document.querySelector('#save-tools > div');
}
// Healing potions from Spindle can be drunk from the character screen between rides.
$('#cq-drink-potion')?.addEventListener('click', () => {
  if (running || s.battle) return;
  const healed = drinkPotion(s, s.hp, maxHP());
  if (healed > 0) {
    s.hp += healed;
    notice('You drink a healing potion · +' + fmt(healed) + ' HP', 4000);
    save();
    render();
  }
});
const galleryButton = document.createElement('button');
galleryButton.textContent = 'Ride highlights';
// Opens the latest ride's screenshots and the saved share cards.
characterMenu().append(galleryButton);
galleryButton.onclick = () => {
  const body = summaryDialog.querySelector('#cq-summary-content');
  body.replaceChildren();
  let cards = [];
  try {
    cards = JSON.parse(localStorage.getItem(mediaKey) || '[]');
  } catch {
    /* unreadable highlight list: show none */
  }
  if (!Array.isArray(cards)) cards = [];
  cards = cards.filter(
    card => card && typeof card.data === 'string' && card.data.startsWith('data:image/png;base64,')
  );
  if (!cards.length) body.textContent = 'No ride highlights saved yet.';
  for (const card of cards) {
    const row = document.createElement('p'),
      a = document.createElement('a');
    a.href = card.data;
    a.download = 'cycle-quest-highlight.png';
    a.textContent = card.title + ' · ' + new Date(card.date).toLocaleDateString() + ' · DOWNLOAD';
    const thumb = document.createElement('img');
    thumb.src = card.data;
    thumb.alt = card.title + ' preview';
    thumb.style.cssText = 'display:block;max-width:100%;max-height:200px;margin-top:8px';
    row.append(a, thumb);
    body.append(row);
  }
  summaryImage = null;
  if (!summaryDialog.open) summaryDialog.showModal();
  // The latest ride's screenshots first, above the older text cards.
  highlights
    .latestRide()
    .then(ride => {
      if (ride == null) return;
      const holder = document.createElement('div');
      body.prepend(holder);
      return showRideHighlights(holder, ride);
    })
    .catch(() => {});
};
// ---- Bestiary (bestiary.js) -------------------------------------------------------------
// One card per creature: the sprite, name, a line of lore, wins and best watts. Creatures not
// yet beaten show as a dark silhouette (or a blank card while their art is still to come).
const bestiaryDialog = document.createElement('dialog');
bestiaryDialog.className = 'cq-route-dialog cq-bestiary-dialog';
bestiaryDialog.innerHTML =
  '<h2 id="cq-bestiary-title">BESTIARY</h2><div id="cq-bestiary-content"></div><div class="cq-eventactions"><button id="cq-bestiary-close">CLOSE</button></div>';
root.append(bestiaryDialog);
bestiaryDialog.querySelector('#cq-bestiary-close').onclick = () => bestiaryDialog.close();
const bestiaryButton = document.createElement('button');
bestiaryButton.textContent = 'Bestiary';
characterMenu().append(bestiaryButton);
bestiaryButton.onclick = () => openBestiary();
const KIND_TAGS = { mini: 'MINI-BOSS', boss: 'CHAPTER BOSS', summit: 'SUMMIT BOSS' };
function openBestiary() {
  const book = s.bestiary || {},
    { found, total } = bestiaryCount(book),
    body = bestiaryDialog.querySelector('#cq-bestiary-content');
  bestiaryDialog.querySelector('#cq-bestiary-title').textContent =
    'BESTIARY \xB7 ' + found + ' / ' + total + ' FOUND';
  body.replaceChildren();
  let grid = null,
    section = '';
  for (const entry of bestiaryEntries()) {
    if (entry.section !== section) {
      section = entry.section;
      const h = document.createElement('h3');
      h.textContent = section;
      grid = document.createElement('div');
      grid.className = 'cq-bestiary-grid';
      body.append(h, grid);
    }
    const won = book[entry.id],
      card = document.createElement('article'),
      frame = document.createElement('div'),
      name = document.createElement('h4'),
      lore = document.createElement('p');
    card.className = 'cq-bestiary-card' + (won ? '' : ' locked');
    frame.className = 'cq-bestiary-art';
    const art = monsterArt(entry.id);
    if (art) {
      const img = document.createElement('img');
      img.alt = won ? entry.name : 'Unknown creature';
      // Whole-pixel scaling, as big as the frame allows.
      img.onload = () => {
        const k = Math.max(1, Math.floor(Math.min(128 / img.naturalHeight, 180 / img.naturalWidth)));
        img.style.width = img.naturalWidth * k + 'px';
        img.style.height = img.naturalHeight * k + 'px';
      };
      if (art.recolor)
        spriteImage(entry.id)
          .then(sprite => (img.src = sprite.toDataURL ? sprite.toDataURL('image/png') : sprite.src))
          .catch(() => {});
      else img.src = art.url;
      frame.append(img);
    } else frame.textContent = won ? 'ART COMING' : '?';
    name.textContent = won ? entry.name.toUpperCase() : '???';
    lore.textContent = won ? entry.lore : 'Defeat it to fill in this page.';
    card.append(frame, name);
    if (KIND_TAGS[entry.kind]) {
      const tag = document.createElement('span');
      tag.className = 'cq-bestiary-tag';
      tag.textContent = KIND_TAGS[entry.kind];
      card.append(tag);
    }
    card.append(lore);
    if (won) {
      const stats = document.createElement('p');
      stats.className = 'cq-bestiary-stats';
      stats.textContent =
        'DEFEATED \xD7' +
        won.n +
        (won.peak ? ' \xB7 BEST ' + won.peak + ' W' : '') +
        ' \xB7 FIRST ' +
        new Date(won.first).toLocaleDateString();
      card.append(stats);
    }
    grid.append(card);
  }
  // Secrets (rumors.js): found ones show their name; heard ones show the rumor.
  const r = rumorsFor(s),
    secretsHead = document.createElement('h3'),
    secretsGrid = document.createElement('div');
  secretsHead.textContent =
    'SECRETS \xB7 ' + RUMORS.filter(x => r.found[x.id]).length + ' / ' + RUMORS.length + ' FOUND';
  secretsGrid.className = 'cq-bestiary-grid';
  for (const rumor of RUMORS) {
    const found = r.found[rumor.id],
      heard = r.heard.includes(rumor.id),
      card = document.createElement('article'),
      name = document.createElement('h4'),
      text = document.createElement('p');
    card.className = 'cq-bestiary-card cq-secret-card' + (found ? '' : ' locked');
    name.textContent = found ? rumor.secret.toUpperCase() : '???';
    text.textContent =
      heard || found ? '\u201C' + rumor.text + '\u201D' : 'A rumor will tell you where to look.';
    card.append(name, text);
    if (found) {
      const when = document.createElement('p');
      when.className = 'cq-bestiary-stats';
      when.textContent = 'FOUND ' + new Date(found).toLocaleDateString();
      card.append(when);
    }
    secretsGrid.append(card);
  }
  body.append(secretsHead, secretsGrid);
  if (!bestiaryDialog.open) bestiaryDialog.showModal();
  // Open at the top (showing it focuses the Close button at the bottom).
  bestiaryDialog.scrollTop = 0;
}
let summaryImage = null;
summaryDialog.querySelector('#cq-summary-retry').onclick = () => finishQuestSummary(true);
summaryDialog.querySelector('#cq-summary-close').onclick = () => summaryDialog.close();
summaryDialog.querySelector('#cq-summary-download').onclick = () => {
  if (!summaryImage) return;
  const a = document.createElement('a');
  a.href = summaryImage;
  a.download = 'cycle-quest-ride-card.png';
  a.click();
};
// Share sheet (phones and some browsers): sends the card as a PNG file.
function cardFile() {
  const bin = atob(summaryImage.split(',')[1]),
    bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new File([bytes], 'cycle-quest-ride-card.png', { type: 'image/png' });
}
function canShareImage() {
  try {
    return !!(summaryImage && navigator.canShare?.({ files: [cardFile()] }));
  } catch {
    return false;
  }
}
summaryDialog.querySelector('#cq-summary-share').onclick = () => {
  if (!canShareImage()) return;
  navigator.share({ files: [cardFile()], title: 'Cycle Quest' }).catch(() => {});
};
summaryDialog.addEventListener('close', () => {
  summaryDialog.querySelector('#cq-summary-share').hidden = true;
});
const loadImage = url =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
// A monster's sprite as an image, with its recolor applied (null if it is not drawn yet).
async function spriteImage(id) {
  const art = monsterArt(id);
  if (!art) return null;
  const img = await loadImage(art.url);
  if (!art.recolor) return img;
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  const data = g.getImageData(0, 0, c.width, c.height);
  recolorPixels(data.data, art.recolor);
  g.putImageData(data, 0, 0);
  return c;
}
const HEADLINE_TAGS = { boss: 'CHAPTER BOSS', mini: 'MINI-BOSS', summit: 'SUMMIT BOSS' };
// The ride card PNG (ride-card.js) for this ride.
async function rideCardImage(q, metrics, avgPower, run) {
  const book = bestiaryCount(s.bestiary),
    entries = new Map(bestiaryEntries().map(e => [e.id, e])),
    h = run ? null : q.headline;
  const adventure = s.mode === 'adventure' && s.chapter <= CHAPTER_COUNT,
    chapter = adventure ? s.chapter : 0;
  const stats = [
    ['Time', clock(metrics.seconds)],
    ['Distance', metrics.miles.toFixed(1) + ' mi'],
    ['Avg power', avgPower + ' W'],
    ['XP gained', '+' + fmt(s.xp - q.startXP)],
    ['Enemies defeated', String(q.monsters + q.bosses)],
    ['Level', q.startLevel === level() ? String(level()) : q.startLevel + ' \u2192 ' + level()]
  ];
  const bgInfo = BATTLE_BACKGROUNDS[chapter];
  const [hero, bg] = await Promise.all([
    h ? spriteImage(h.id).catch(() => null) : null,
    bgInfo ? loadImage(questAssetUrl(bgInfo.file)).catch(() => null) : null,
    document.fonts?.load?.('80px VT323').catch(() => {}),
    document.fonts?.load?.('700 78px Silkscreen').catch(() => {})
  ]);
  const canvas = drawRideCard(
    document.createElement('canvas'),
    {
      chapter,
      chapterTitle: chapter ? chapterInfo(chapter)?.title : '',
      headline: h
        ? { name: entries.get(h.id)?.name || h.id, tag: HEADLINE_TAGS[h.kind] || '', peak: h.peak }
        : null,
      workout: run
        ? {
            name: run.name,
            inRange: run.measured ? Math.round((run.inRange / run.measured) * 100) : null
          }
        : null,
      stats,
      bestiary: { ...book, fresh: q.fresh || 0 },
      date: new Date()
    },
    { hero, bg, sky: bgInfo?.sky }
  );
  return canvas.toDataURL('image/png');
}
async function finishQuestSummary(retry = false) {
  const q = s.session;
  if (!q || summaryCapturing || (q.completed && !retry)) return;
  q.completed = true;
  summaryCapturing = true;
  summaryDialog.querySelector('#cq-summary-retry').hidden = true;
  const metrics = sessionMetrics(s, live);
  const ascent = Math.max(0, (Number(live.ascentFeet) || 0) - (Number(q.startAscentFeet) || 0));
  const avgPower = (q.powerSeconds || 0) > 0 ? Math.round(q.powerWattSeconds / q.powerSeconds) : 0;
  const avgHR = (q.heartRateSeconds || 0) > 0 ? Math.round(q.heartRateBpmSeconds / q.heartRateSeconds) : 0;
  const lines = [
    'TIME RIDDEN  ' + clock(metrics.seconds),
    'DISTANCE  ' + metrics.miles.toFixed(2) + ' MI',
    'ELEVATION GAINED  ' + fmt(ascent) + ' FT',
    'AVERAGE POWER  ' + avgPower + ' W',
    'AVERAGE HEART RATE  ' + (avgHR ? avgHR + ' BPM' : 'NO HR DATA'),
    'RIDER LEVEL  ' + q.startLevel + ' → ' + level(),
    'XP GAINED  +' + fmt(s.xp - q.startXP),
    'ENEMIES DEFEATED  ' + q.monsters,
    'SUMMIT / CHAPTER BOSSES DEFEATED  ' + q.bosses,
    'MAX HP  ' + fmt(maxHP())
  ];
  const run = s.mode === 'workout' ? s.workoutRun : null;
  if (run)
    lines.splice(
      7,
      2,
      'WORKOUT  ' +
        run.name.toUpperCase() +
        ' \xB7 ' +
        clockText(run.elapsed) +
        ' / ' +
        clockText(workoutSeconds(run)) +
        (run.measured ? ' \xB7 ' + Math.round((run.inRange / run.measured) * 100) + '% IN RANGE' : '')
    );
  const body = summaryDialog.querySelector('#cq-summary-content');
  body.replaceChildren();
  const cardImg = document.createElement('img');
  cardImg.className = 'cq-ride-card';
  cardImg.alt = 'Shareable Cycle Quest ride card';
  body.append(cardImg);
  for (const line of lines) {
    const row = document.createElement('p');
    row.textContent = line;
    body.append(row);
  }
  const offer = suggestedFTP(q.best20, riderFTP(s));
  if (offer) {
    const box = document.createElement('div');
    box.className = 'cq-ftp-offer';
    const text = document.createElement('p');
    text.textContent =
      'You averaged ' +
      Math.round(q.best20) +
      ' W for 20 minutes. Raise your FTP from ' +
      riderFTP(s) +
      ' to ' +
      offer +
      ' W?';
    const accept = document.createElement('button'),
      keep = document.createElement('button');
    accept.type = keep.type = 'button';
    accept.textContent = 'RAISE FTP TO ' + offer + ' W';
    keep.textContent = 'KEEP ' + riderFTP(s) + ' W';
    accept.onclick = () => {
      if (externalSaveChanged) return;
      s.rider = { ...(s.rider || {}), ftp: offer, source: 'ride' };
      shareFTP(offer);
      text.textContent = 'FTP raised to ' + offer + ' W.';
      accept.remove();
      keep.remove();
      save();
      render();
    };
    keep.onclick = () => box.remove();
    box.append(text, accept, keep);
    body.append(box);
  }
  const download = summaryDialog.querySelector('#cq-summary-download');
  download.disabled = true;
  summaryImage = null;
  save({ force: true });
  if (!summaryDialog.open) summaryDialog.showModal();
  music.sync({ battle: !!s.battle, rest: true });
  try {
    summaryImage = await rideCardImage(q, metrics, avgPower, run);
    cardImg.src = summaryImage;
    try {
      saveShareCard('RIDE CARD', summaryImage);
    } catch {
      message = 'The ride card could not be saved locally; use Download image.';
    }
    download.disabled = false;
    summaryDialog.querySelector('#cq-summary-share').hidden = !canShareImage();
    parentSend({ type: 'quest-summary', lines, image: summaryImage });
  } catch (error) {
    download.disabled = true;
    cardImg.remove();
    message = 'Could not draw the ride card. Please try again.';
    parentSend({ type: 'quest-summary', lines, image: null });
    summaryDialog.querySelector('#cq-summary-retry').hidden = false;
    const note = document.createElement('p');
    note.textContent = message;
    body.append(note);
    console.error('Ride card failed', error);
  } finally {
    summaryCapturing = false;
  }
  // The ride's screenshots, after the summary image so they are not part of it.
  showRideHighlights(body, q.id);
}
async function showRideHighlights(body, ride) {
  if (ride == null) return;
  try {
    const shots = await highlights.list(ride);
    body.querySelector('.cq-highlights')?.remove();
    body.append(galleryElement(document, shots, new Date(isNaN(Date.parse(ride)) ? Date.now() : ride)));
  } catch (error) {
    console.warn('Ride highlights unavailable', error);
  }
}

let powerWindow = createPowerWindow();
// A short toast in the ride HUD and overlay (roadside finds, Spindle).
function notice(text, ms = 8000) {
  roadsideNotice = text;
  roadsideNoticeUntil = performance.now() + ms;
  message = text;
}
let roadsideNotice = '',
  roadsideNoticeUntil = 0;
let floating = null,
  floatingMarkup = '';
let s = fresh(),
  view = 'ride',
  running = false,
  saveTick = 0,
  message = 'The road ahead is yours.',
  power = 0;
function level(xp = s.xp) {
  return levelFromXP(xp);
}
function cost(L) {
  return levelCost(L);
}
function threshold(L) {
  return xpForLevel(L);
}
function maxHP(L = level()) {
  return baseMaxHP(L);
}
// Short form for tight spots like the overlay XP bar: 4,416 → 4.4K, 12,345 → 12K.
function compactNumber(n) {
  const value = Math.max(0, Math.round(n));
  if (value < 1000) return String(value);
  return value < 10000 ? (value / 1000).toFixed(1).replace(/\.0$/, '') + 'K' : Math.round(value / 1000) + 'K';
}
function fmt(n) {
  return Math.round(n).toLocaleString('en-US');
}
function clock(t) {
  return formatClock(t);
}
function load() {
  try {
    persistedSave = localStorage.getItem(key);
    if (persistedSave) {
      s = readCharacter(persistedSave);
      if (JSON.parse(persistedSave).xp > MAX_XP) {
        localStorage.setItem(key + '-xp-limit-backup', persistedSave);
        message = 'Character recovered at the 10,000,000 XP limit. Original save backed up.';
      }
    }
  } catch {
    invalidStoredSave = true;
    externalSaveChanged = true;
    message =
      'Your saved character could not be loaded. It has been preserved. Export your save before making changes.';
  }
  if (!invalidStoredSave) loadHistory();
  // Chapters used to be 100 miles each. Keep the rider's share of the chapter (40 of 100
  // miles becomes 12 of 30) and rebuild the chapter route at its new length.
  if (!invalidStoredSave && !s.chapterLengthsV2) {
    if (s.chapter <= CHAPTER_COUNT) {
      s.miles = Math.round((Math.min(100, s.miles || 0) / 100) * chapterLength() * 10) / 10;
      if (s.route?.storyChapter) s.route = null;
    }
    s.chapterLengthsV2 = true;
    migratedChapterLengths = true;
  }
  // The game went from ten chapters to five. An old save moves to the chapter its old one
  // became, at that chapter's start (fights, bosses and story scenes there begin fresh).
  if (!invalidStoredSave && !s.fiveChapters) {
    const was = Math.floor(Number(s.chapter) || 1);
    const now = OLD_CHAPTER_MAP[Math.min(11, Math.max(1, was))] || 1;
    if (now !== was || was > 1) {
      if (now !== was) {
        s.miles = 0;
        s.route = null;
        s.routeMiles = 0;
        s.battle = null;
        s.boss = null;
        delete s.bossLosses;
      }
      s.chapter = now;
    }
    delete s.bossRecords;
    s.fiveChapters = true;
  }
  // Inns arrived after this save was made: start it at the last inn behind the rider.
  if (!invalidStoredSave && !s.inn && s.chapter <= CHAPTER_COUNT) {
    const behind = chapterInns(s.chapter)
      .filter(inn => inn.mile <= (s.miles || 0))
      .at(-1);
    s.inn = { chapter: s.chapter, mile: behind?.mile || 0 };
  }
  s.hp = Math.min(maxHP(), s.hp);
  if (s.chapter > CHAPTER_COUNT) s.mode = 'training';
  warmupSeconds = 0;
  if (
    !invalidStoredSave &&
    s.mode === 'adventure' &&
    s.chapter <= CHAPTER_COUNT &&
    s.route?.storyChapter !== s.chapter
  ) {
    s.route = chapterRoute(s.chapter, generateRoute);
    s.routeMiles = s.miles;
  }
  if (!invalidStoredSave) restoreRewardState();
  else $('#save-state').textContent = 'Original save preserved — export to recover';
}
// The character and its ride history are stored separately. The character is small and
// saved often; the history (up to 5,000 workouts) is written at most once a minute.
const historyKey = 'cycle-quest-history-v1';
let cloud = null; // cloud save by save code, created after the character loads
let historyText = null,
  lastHistoryWrite = -Infinity;
function characterText(state) {
  const character = { ...state };
  delete character.workouts;
  return JSON.stringify(character);
}
function saveHistory(force = false) {
  const now = performance.now();
  if (!force && now - lastHistoryWrite < 60000) return;
  const text = JSON.stringify(s.workouts || []);
  if (text !== historyText) {
    localStorage.setItem(historyKey, text);
    historyText = text;
  }
  lastHistoryWrite = now;
}
function loadHistory() {
  try {
    const stored = localStorage.getItem(historyKey);
    if (stored === null) return; // first run after the split: history is still inside the character
    const ledger = JSON.parse(stored);
    if (validLedger(ledger)) {
      s.workouts = ledger;
      historyText = stored;
    }
  } catch {
    /* unreadable history: keep whatever the character carried */
  }
}
let lastSlotMirror = -Infinity;
let migratedChapterLengths = false;
function save({ force = false } = {}) {
  if (externalSaveChanged) return;
  try {
    if (localStorage.getItem(key) !== persistedSave) {
      externalSaveChanged = true;
      running = false;
      parentSend({ type: 'pause' });
      message = 'Character changed in another tab. Export your progress or reload before continuing.';
      $('#save-state').textContent = message;
      return;
    }
    const text = characterText(s);
    if (text !== persistedSave) {
      localStorage.setItem(key, text);
      persistedSave = text;
    }
    // The active save slot mirrors the live character (at most every 30 s, always when forced).
    if (force || performance.now() - lastSlotMirror > 30000) {
      mirrorActive(localStorage);
      lastSlotMirror = performance.now();
    }
    saveHistory(force);
    $('#save-state').textContent = 'Saved on this device' + (cloud?.statusSuffix() || '');
    cloud?.queue(force);
  } catch {
    $('#save-state').textContent = 'Save unavailable — use Export save';
  }
}
function award(x) {
  const before = level();
  s.xp = Math.min(MAX_XP, s.xp + Math.max(0, x));
  if (level() > before) {
    s.hp = maxHP();
    levelUps.enqueue(before, level());
    message = 'LEVEL UP! Level ' + level() + '.';
    shareCard('LEVEL UP!', [
      'LEVEL ' + before + ' → ' + level(),
      'MAX HP  ' + maxHP(before) + ' → ' + maxHP(),
      'STAMINA  +' + staminaBonusPercent(before) + '% → +' + staminaBonusPercent(level()) + '%'
    ]);
  }
  if (s.xp === MAX_XP)
    message = 'Character XP limit reached (10,000,000). Export your save to keep a backup.';
}
function bossStats() {
  if (!s.boss) s.boss = makeBattle('boss', { chapter: s.chapter, ftp: riderFTP(s) });
  return s.boss;
}
function loadStoryRoute() {
  const route = chapterRoute(s.chapter, generateRoute);
  if (!route) {
    message = 'All five chapters cleared!';
    render();
    return false;
  }
  const previous = s.route?.storyChapter === s.chapter ? s.routeMiles || 0 : s.miles;
  s.mode = 'adventure';
  s.route = route;
  s.routeMiles = Math.min(chapterLength(), Math.max(0, previous));
  s.pendingSummit = null;
  s.summitDoneEnd = null;
  summitChoices.clear();
  summitSeen.clear();
  lastLiveDistance = s.routeMiles * METERS_PER_MILE;
  parentSend({ type: 'route', route: s.route, restoreMiles: s.routeMiles });
  message = route.name + ' · ' + s.routeMiles.toFixed(1) + ' / ' + chapterLength() + ' miles.';
  save();
  render();
  return true;
}
function showEncounterView() {
  if (view === 'overlay') return;
  view = 'ride';
  questBaseline?.setPage('ride');
}
const riderProfile = mountRiderProfile({
  root,
  getRider: () => s.rider || null,
  onSave: rider => {
    if (externalSaveChanged) return;
    s.rider = rider;
    message = 'Rider profile saved · FTP ' + rider.ftp + ' W.';
    shareFTP(rider.ftp);
    save();
    render();
  }
});
const riderButton = document.createElement('button');
riderButton.type = 'button';
riderButton.id = 'cq-open-rider';
riderButton.textContent = 'Rider profile · FTP';
characterMenu().append(riderButton);
riderButton.onclick = () => riderProfile.open();
// The ride display's route box always shows the whole route (the road above it shows what is
// just ahead); it zooms in on categorized climbs like every ride profile (renderProfile).
const hudProfileMiles = 0;
// The road and the route profiles share Spindlkin's road geometry: the route resampled every
// 10 m in the chapter's setting, and its climbs. Cached per route and setting.
function roadBiome() {
  const chapter =
    s.mode === 'adventure'
      ? s.chapter
      : Number(s.freeroamChapter) >= 1
        ? Math.floor(s.freeroamChapter)
        : s.chapter || 1;
  return chapterBiome(Math.min(10, Math.max(1, chapter || 1)));
}
let roadCache = { key: '', shape: null, climbs: [] };
function roadRoute() {
  if (!s.route?.points?.length || !(s.route.distance > 0)) return null;
  const biome = roadBiome(),
    key = [s.route.name, s.route.distance, s.route.points.length, s.route.windowStart || 0, biome].join('|');
  if (roadCache.key !== key) {
    const n = Math.max(2, Math.ceil(s.route.distance / 10) + 1),
      samples = Array.from({ length: n }, (_, i) => sample(s.route, (i / (n - 1)) * s.route.distance));
    const shape = { samples, totalMeters: s.route.distance, biomeId: biome };
    roadCache = { key, shape, climbs: findClimbs(shape) };
  }
  return roadCache;
}
// Summit bosses for fixed routes: computed from the route itself, cached per route.
let summitCache = { key: null, ends: [] };
const summitRouteKey = () =>
  s.route
    ? [s.route.name, Math.round(s.route.distance), s.route.seed ?? '', s.route.points?.length].join('|')
    : '';
function currentSummits() {
  const key = summitRouteKey();
  if (summitCache.key !== key)
    summitCache = { key, ends: s.route && !s.route.endless ? routeSummits(s.route) : [] };
  return summitCache.ends;
}
function summitsDone() {
  return s.summitsDone?.route === summitRouteKey() && Array.isArray(s.summitsDone.ends)
    ? s.summitsDone.ends
    : [];
}
// Freeroam is "Scaled to me" by default (freeroamChapter 0 or unset): enemies at the rider's
// level, drawn from the highest chapter reached. Picking a chapter instead uses that chapter's
// fixed levels, so riders can go back and feel the power creep.
function freeroamScaled() {
  return s.mode === 'training' && !(Number(s.freeroamChapter) >= 1);
}
function freeroamChapter() {
  const reached = Math.min(s.chapter, CHAPTER_COUNT);
  if (freeroamScaled()) return reached;
  return Math.max(1, Math.min(reached, Math.floor(Number(s.freeroamChapter))));
}
function hpReadyForBattle() {
  return s.hp >= (maxHP() * HEALING.encounterMinPercent) / 100;
}
function encounter(kind, forcedCount = null) {
  if (externalSaveChanged || !live.connected || introView || s.mode === 'workout') return;
  if (!hpReadyForBattle()) {
    if (kind === 'enemy') s.nextEncounter = 30;
    message =
      'HP low · battles wait until you recover to ' +
      HEALING.encounterMinPercent +
      '%. Easy spinning (≤' +
      Math.round(HEALING.easyEffort * 100) +
      '% FTP) heals twice as fast.';
    render();
    return;
  }
  if (s.battle || s.reward || levelUp) {
    message = 'Finish your current encounter first.';
    return;
  }
  showEncounterView();
  const contentChapter = s.mode === 'adventure' ? Math.min(s.chapter, CHAPTER_COUNT) : freeroamChapter(),
    contentMiles = s.mode === 'adventure' ? s.miles : null;
  if (kind === 'boss') {
    if (s.mode !== 'adventure' || s.chapter > CHAPTER_COUNT) return;
    s.bossWarmupReady = false;
    s.miles = chapterLength();
    // The chapter boss has a fixed level per chapter; grinding levels is how to beat it.
    s.battle = {
      ...makeBattle('boss', {
        chapter: s.chapter,
        level: chapterBossLevel(s.chapter),
        ftp: riderFTP(s)
      })
    };
  } else if (kind === 'mini') {
    // A mid-chapter mini-boss (Gorrath, Skarr): its own mechanic, fought where it stands.
    if (s.mode !== 'adventure' || !chapterMiniBoss(s.chapter)) return;
    s.battle = makeBattle('boss', { chapter: s.chapter, mini: true, ftp: riderFTP(s) });
  } else if (kind === 'enemy') {
    const roll = Math.random(),
      count = forcedCount ?? (roll < 0.1 ? 3 : roll < 0.3 ? 2 : 1),
      group = chapterEncounterGroup(contentChapter, s.chapterEncounter, count);
    s.chapterEncounter = group.state;
    const fights = group.monsterIds.map(monsterId =>
      makeBattle('enemy', {
        chapter: contentChapter,
        level: freeroamScaled()
          ? scaledEncounterLevel(level())
          : encounterLevel(contentChapter, contentMiles),
        monsterId,
        ftp: riderFTP(s)
      })
    );
    s.battle = enemyGroup(fights);
  } else
    s.battle = makeBattle(
      'summit',
      freeroamScaled()
        ? { chapter: contentChapter, level: level(), ftp: riderFTP(s) }
        : { chapter: contentChapter, ftp: riderFTP(s) }
    );
  message =
    kind === 'summit'
      ? 'SUMMIT BOSS! Resistance held for battle.'
      : kind === 'boss' || kind === 'mini'
        ? bossIntro(s.battle)
        : 'An enemy stands in your way.';
  save();
  render();
}
function restoreRewardState() {
  // A victory screen saved without details (very old saves): show a plain one.
  if (s.reward && !s.pendingReward) s.pendingReward = battleRewards({ kind: 'enemy', reward: 0 });
}
function finish(win) {
  const b = s.battle;
  if (!b) return;
  const fightTime = fightSeconds(),
    xpBefore = s.xp,
    levelBefore = level();
  music.endBattle(win ? 'victory' : 'death');
  const fresh = noteDefeats(b, win);
  s.battle = null;
  s.reward = false;
  s.pendingReward = null;
  if (b.kind === 'summit' && !s.route?.endless) parentSend({ type: 'summit-resolved' });
  s.nextEncounter = encounterDelay();
  if (win) {
    const rewards = battleRewards(b);
    if (s.session) {
      if (b.kind === 'enemy' && !Array.isArray(b.enemies)) s.session.monsters++;
      else if (b.kind !== 'enemy') s.session.bosses++;
    }
    award(rewards.xp);
    // Every win heals a share of max HP (level-ups already healed fully in award()).
    const healed = Math.min(Math.round((maxHP() * rewards.healPercent) / 100), maxHP() - s.hp);
    s.hp += Math.max(0, healed);
    s.reward = true;
    // The victory screen: fight time, enemies defeated, XP (the bar fills from where it was)
    // and HP healed. It carries on by itself after a few seconds.
    const xpShare = (xp, L) => Math.max(0, Math.min(100, ((xp - threshold(L)) / cost(L)) * 100));
    s.pendingReward = {
      ...rewards,
      stats: {
        kind: b.kind,
        name: b.name,
        seconds: Math.round(fightTime),
        enemies: Array.isArray(b.enemies) && b.enemies.length ? b.enemies.length : 1,
        level: levelBefore,
        levelUp: level() > levelBefore,
        xpFrom: Math.round(xpShare(xpBefore, levelBefore) * 10) / 10,
        xpTo: level() > levelBefore ? 100 : Math.round(xpShare(s.xp, levelBefore) * 10) / 10,
        healed: Math.max(0, healed)
      }
    };
    if (b.kind === 'boss' && b.mini) {
      // A mini-boss: a full heal, its after-scene, and the road goes on.
      const mini = (s.minis ||= {})[s.chapter] || {};
      s.minis[s.chapter] = { ...mini, beaten: true };
      s.pendingReward.stats.healed = Math.max(0, healed) + (maxHP() - s.hp);
      s.hp = maxHP();
      s.pendingReward.afterScenes = [
        chapterScene(Math.min(s.chapter, CHAPTER_COUNT), 'mini-after')?.id
      ].filter(Boolean);
    } else if (b.kind === 'boss') {
      // The after-boss scene (and, after Chapter 5, the ending) play once the reward is chosen.
      s.pendingReward.afterScenes = ['after', 'end']
        .map(at => chapterScene(Math.min(s.chapter, CHAPTER_COUNT), at)?.id)
        .filter(Boolean);
      s.chapter++;
      s.miles = 0;
      s.boss = null;
      delete s.bossLosses;
      if (s.chapter <= CHAPTER_COUNT) {
        s.route = chapterRoute(s.chapter, generateRoute);
        s.routeMiles = 0;
        lastLiveDistance = 0;
        parentSend({ type: 'route', route: s.route, restoreMiles: 0 });
      } else {
        s.mode = 'training';
        parentSend({ type: 'story-complete' });
      }
    }
    if (b.kind !== 'enemy')
      shareCard(
        b.kind === 'summit'
          ? 'SUMMIT BOSS DEFEATED'
          : b.mini
            ? 'MINI-BOSS DEFEATED'
            : 'CHAPTER BOSS DEFEATED',
        [b.name, 'XP EARNED  +' + rewards.xp, 'LEVEL ' + level()]
      );
    message =
      (s.chapter > CHAPTER_COUNT && b.kind === 'boss' && !b.mini
        ? 'ALL FIVE CHAPTERS CLEARED! '
        : 'VICTORY! ') +
      '+' +
      fmt(rewards.xp) +
      ' XP · +' +
      fmt(Math.max(0, healed)) +
      ' HP.';
  } else if (s.mode === 'adventure' && s.chapter <= CHAPTER_COUNT) {
    // Adventure: you wake at the last inn, rested, with the miles since then to ride again.
    // The mini-boss or chapter boss waits where it was.
    const back = wakeMile(s.chapter, s.inn, s.miles),
      lost = Math.max(0, s.miles - back);
    s.hp = maxHP();
    if (b.kind === 'boss' && b.mini) {
      const mini = (s.minis ||= {})[s.chapter] || {};
      delete mini.next;
      s.minis[s.chapter] = mini;
    } else if (b.kind === 'boss') s.bossLosses = (s.bossLosses || 0) + 1;
    seekRoute(back);
    message =
      'You fall. You wake at ' +
      innName(s.chapter, back).toUpperCase() +
      (lost >= 0.05 ? ', ' + lost.toFixed(1) + ' miles back' : '') +
      ', rested. No XP from the fight, but every mile ridden still counts.';
  } else {
    s.hp = Math.max(1, Math.round((maxHP() * HEALING.lossHPPercent) / 100));
    if (b.kind === 'boss' && b.mini) {
      // A mini-boss never blocks the road: it waits a little further on for a rematch.
      const mini = (s.minis ||= {})[s.chapter] || {};
      s.minis[s.chapter] = { ...mini, next: s.miles + MINI_REMATCH_MILES };
    } else if (b.kind === 'boss') s.bossLosses = (s.bossLosses || 0) + 1;
    message =
      'Battle lost. No XP. You limp on at ' +
      HEALING.lossHPPercent +
      '% HP. ' +
      (b.kind !== 'boss'
        ? 'Keep riding.'
        : b.mini
          ? b.name + ' waits ' + MINI_REMATCH_MILES + ' miles down the road.'
          : 'Grind a few levels in Freeroam for more HP and stamina, then try again.');
  }
  if (fresh.length) message += ' NEW IN THE BESTIARY: ' + fresh.join(', ') + '.';
  save();
}
// Who rides with you (techs.js → PARTY): Maren from Chapter 2, Dame Tamsin from Chapter 4.
function currentParty() {
  const chapter = s.mode === 'adventure' ? s.chapter : Math.max(s.chapter || 1, 1);
  return partyFor(chapter, storyFor(s).seen || {});
}
// Rumors and secrets (rumors.js).
let secretTrack = { streak: 0, startHour: 24, ridden: 0 },
  rumorNoteIn = 0;
const steepestByRoute = new Map();
function secretsTick(dt) {
  if (!running || !(dt > 0)) return;
  const r = rumorsFor(s),
    pedaling = power > 0 && live.cadence > 0;
  if (pedaling) secretTrack.ridden += dt;
  if (rumorNoteIn > 0 && pedaling && !s.battle && !storyScene) {
    rumorNoteIn -= dt;
    if (rumorNoteIn <= 0) {
      const note = tellRumor(r, 'note');
      if (note) notice(note, 12000);
    }
  }
  if (s.mode !== 'workout' && !s.battle && !storyScene) {
    if (!(r.nextSign > 0)) r.nextSign = s.rideMiles + SIGN_EVERY_MILES / 2;
    if (s.rideMiles >= r.nextSign) {
      r.nextSign = s.rideMiles + SIGN_EVERY_MILES;
      const sign = tellRumor(r, 'sign');
      if (sign) notice(sign, 12000);
    }
  }
  const key = s.route ? (s.route.name || '') + ':' + (s.route.seed || '') : '';
  if (key && !steepestByRoute.has(key)) steepestByRoute.set(key, steepestGrade(s.route));
  const found = tickSecrets(r, secretTrack, {
    dt,
    effort: effortShare(power, riderFTP(s)),
    cadence: Number(live.cadence) || 0,
    grade: Number(live.grade) || 0,
    chapter: s.chapter,
    adventure: s.mode === 'adventure',
    steepest: steepestByRoute.get(key) || 0,
    streak: secretTrack.streak,
    startHour: secretTrack.startHour,
    rideSeconds: secretTrack.ridden
  });
  for (const rumor of found) {
    const xp = Math.round(cost(level()) * SECRET_XP_SHARE);
    award(xp);
    notice('SECRET FOUND: ' + rumor.secret.toUpperCase() + '! +' + fmt(xp) + ' XP', 10000);
    hud.pop?.({ amount: 0, kind: 'knock', tag: 'SECRET FOUND!' });
    save();
  }
}
// Inns (inns.js): riding past one rests you to full HP and saves your place.
function reachInn(from, to) {
  const inn = innPassed(s.chapter, from, to);
  if (!inn) return;
  s.inn = { chapter: s.chapter, mile: inn.mile };
  const healed = maxHP() - s.hp;
  s.hp = maxHP();
  const talk = tellRumor(rumorsFor(s), 'tavern');
  notice(
    'You reach ' +
      inn.name.toUpperCase() +
      '. You rest' +
      (healed > 0 ? ' (+' + fmt(healed) + ' HP)' : '') +
      ' and the innkeeper marks your place.' +
      (talk ? ' ' + talk : ''),
    12000
  );
  save();
}
// Moves you back along the chapter road (a fall at 0 HP) and tells the app to move the route.
let routeSeek = null;
function seekRoute(mile) {
  s.miles = mile;
  if (s.route?.storyChapter === s.chapter) {
    s.routeMiles = mile;
    routeSeek = { meters: mile * METERS_PER_MILE, until: performance.now() + 4000 };
    lastLiveDistance = mile * METERS_PER_MILE;
    parentSend({ type: 'route-seek', miles: mile });
  }
}
// Adds a finished fight's defeated foes to the Bestiary and the ride's headline win. Returns
// the names of first-time cards.
function noteDefeats(b, win) {
  const foes = defeatedFoes(b, win);
  if (!foes.length) return [];
  const fresh = recordDefeats((s.bestiary ||= {}), foes, { peak: b.peak });
  const q = s.session;
  if (q) {
    q.fresh = (q.fresh || 0) + fresh.length;
    if (win) {
      const best = foes.reduce((a, f) => (defeatRank(f) > defeatRank(a) ? f : a));
      if (!q.headline || defeatRank(best) > q.headline.rank)
        q.headline = { id: best.id, kind: best.kind, rank: defeatRank(best), peak: b.peak || 0 };
    }
  }
  const names = new Map(bestiaryEntries().map(e => [e.id, e.name.toUpperCase()]));
  return fresh.map(id => names.get(id) || id.toUpperCase());
}
// Leave the victory screen (the countdown ran out, or Click, a key or the button).
function choose() {
  if (externalSaveChanged || !s.reward || !s.pendingReward) return;
  queueStory(s.pendingReward.afterScenes);
  message = 'Onward. Shifting restored.';
  s.reward = false;
  s.pendingReward = null;
  rewardChoice = null;
  save();
  render();
}

function step(dt) {
  if (!running) return;
  dt = Math.min(dt, 1);
  s.rideSeconds += dt;
  // Stamina: above FTP drains it, easy riding refills it, in battles and while exploring.
  s.stamina = advanceStamina(s.stamina, effortShare(power, riderFTP(s)), dt, staminaEfficiency(level()));
  if (power > 0 && live.cadence > 0) {
    award(dt * RIDING_XP_PER_SECOND);
    if (!s.battle && !s.reward)
      s.hp = Math.min(maxHP(), s.hp + regenPerSecond(maxHP(), effortShare(power, riderFTP(s))) * dt);
  }
  tipTick(dt);
  // Workout mode: the interval clock runs; no monsters, no finds, no story.
  if (s.mode === 'workout') {
    workoutTick(dt);
    return;
  }
  if (s.reward || introView || tipView) return;
  if (warmupSeconds > 0) {
    if (power > 0 && live.cadence > 0) warmupSeconds = Math.max(0, warmupSeconds - dt);
    if (warmupSeconds <= 0) s.bossWarmupReady = true;
    return;
  }
  if (s.bossWarmupReady && !s.battle && !levelUp) {
    s.bossWarmupReady = false;
    encounter('boss');
  }
  // Spindle the raven joins at Chapter 2, mile 12, then brings finds between battles.
  const spindle = spindleFor(s);
  if (!spindle.joined && spindleShouldJoin(s.chapter, s.mode === 'adventure' ? s.miles : 0)) {
    spindle.joined = true;
    // Spindle's own scene (Chapter 2, mile 12) tells the story; this is the fallback line.
    if (!sceneById('2-spindle')) notice('A raven lands on your handlebars. Spindle has joined you!', 10000);
    save();
  }
  if (!s.battle && power > 0 && live.cadence > 0) {
    const find = advanceSpindleFind(s, dt, Math.min(s.chapter, CHAPTER_COUNT));
    if (find) {
      if (find.xp) award(find.xp);
      notice(find.text);
      save();
    }
  }
  storyTick(dt);
  secretsTick(dt);
  // Like Spindlkin: a random battle already underway pauses on a descent of -3% or steeper
  // (riders are coasting and can't fight) and resumes when the road levels out. Nothing is lost.
  const descentPause = s.battle?.kind === 'enemy' && !encounterAllowedOnGrade(live.grade);
  if (descentPause !== battlePausedOnDescent) {
    battlePausedOnDescent = descentPause;
    if (descentPause) message = 'BATTLE PAUSED: STEEP DOWNHILL. IT RESUMES WHEN THE GRADE IS ABOVE -3%.';
    else if (s.battle) message = 'DOWNHILL CLEARED. THE BATTLE RESUMES.';
  }
  if (s.battle && !descentPause) {
    // The best watts of the fight, for the Bestiary and the ride card.
    if (power > 0) s.battle.peak = Math.max(s.battle.peak || 0, Math.round(power));
    const unlock = techUnlocks(level()),
      party = currentParty(),
      effortNow = effortShare(power, riderFTP(s)),
      foeNow = staggerTarget(s.battle) || s.battle,
      techState = (s.battle.tech ||= {});
    const baseDamage =
      riderDamagePerSecond(power, riderFTP(s), { crit: unlock.crit }) * staminaDamageMultiplier(s.stamina);
    // Techs (techs.js): bonus blows, a sweep, a guard, heals and the finisher.
    const tech = tickTechs(techState, {
      level: level(),
      effort: effortNow,
      cadence: Number(live.cadence) || 0,
      grade: Number(live.grade) || 0,
      dt,
      damage: baseDamage,
      foeShare: foeNow?.max > 0 ? foeNow.hp / foeNow.max : 1,
      foeMax: foeNow?.max || 0,
      foeDPS: foeNow?.dps || s.battle.dps || 0,
      kind: s.battle.kind,
      group: Array.isArray(s.battle.enemies) && s.battle.form !== 'horde',
      party,
      maxHP: maxHP(),
      hpShare: s.hp / maxHP()
    });
    const riderDamage = baseDamage * tech.multiplier;
    // Shield Charge, waiting from a stagger last step, and this step's tech blows.
    const blow = tech.blow + (techState.charge || 0);
    techState.charge = 0;
    techState.guard = (techState.guard || 0) + tech.guard;
    if (tech.splash > 0 && Array.isArray(s.battle.enemies)) {
      for (const e of s.battle.enemies)
        if (e.hp > 0) e.hp = Math.max(Math.min(e.hp, 0.5), e.hp - tech.splash);
      s.battle.hp = s.battle.enemies.reduce((n, e) => n + e.hp, 0);
    }
    if (tech.finish && foeNow && s.battle.kind === 'enemy') {
      foeNow.hp = Math.min(foeNow.hp, 0.01);
      if (Array.isArray(s.battle.enemies)) s.battle.hp = s.battle.enemies.reduce((n, e) => n + e.hp, 0);
      else s.battle.hp = foeNow.hp;
    }
    for (const ev of tech.events) {
      if (ev.id === 'heal') continue;
      hud.pop?.({ amount: 0, kind: 'knock', tag: ev.name + '!' });
      cue('counter');
    }
    // Spindle dives about every 10 s for one second of the rider's damage, delivered in this step.
    const dive = power > 0 ? spindleDive(s, dt, riderDamage) : 0;
    const chapterBoss = s.battle.kind === 'boss';
    const landed = chapterBoss ? dive * bossDiveShare(s.battle) : dive;
    if (dive > 0)
      notice(
        landed > 0 ? 'Spindle dives! +' + fmt(Math.round(landed)) : 'Spindle\u2019s dive glances off!',
        2500
      );
    const damage = riderDamage + (dive + blow) / dt;
    const before = s.battle.kind === 'summit' ? bossPhase(s.battle) : null;
    const hpBefore = s.battle.hp,
      shielded = chapterBoss && s.battle.mech?.rule === 4 && !(s.battle.mech?.cracked > 0);
    const out =
      s.battle.kind === 'enemy'
        ? advanceBattle(s.battle, s.hp, damage, dt, {
            effort: effortNow,
            stagger: unlock.stagger,
            heavy: unlock.heavy
          })
        : chapterBoss
          ? advanceChapterBoss(
              s.battle,
              s.hp,
              {
                damage: riderDamage + blow / dt,
                dive,
                effort: effortShare(power, riderFTP(s)),
                watts: power,
                cadence: live.cadence
              },
              dt,
              Math.min(s.chapter, CHAPTER_COUNT)
            )
          : advanceBossBattle(s.battle, s.hp, damage, dt, {
              watts: power,
              cadence: live.cadence,
              effort: effortNow,
              maxHP: maxHP(),
              stagger: unlock.stagger
            });
    // Dame Tamsin takes a share of every hit (half of a heavy one); a guard blocks the rest.
    const taken = Math.max(0, s.hp - out.hp);
    if (taken > 0) {
      let saved = party.knight ? taken * TECH.knightShare : 0;
      if (party.knight && out.heavy?.kind === 'hit')
        saved += out.heavy.damage * (TECH.knightHeavy - TECH.knightShare);
      const guarded = Math.min(techState.guard || 0, Math.max(0, taken - saved));
      techState.guard = (techState.guard || 0) - guarded;
      out.hp = Math.min(maxHP(), out.hp + saved + guarded);
      if (out.outcome === 'loss' && out.hp > 1.5) out.outcome = null;
    }
    if (tech.heal > 0 && out.outcome !== 'loss') {
      const healed = Math.min(Math.round(tech.heal), maxHP() - out.hp);
      out.hp += Math.max(0, healed);
      if (healed > 0)
        hud.pop?.({
          amount: healed,
          kind: 'heal',
          tag: party.healer ? 'MAREN +' + fmt(healed) : '+' + fmt(healed)
        });
    }
    if (party.knight && out.stagger && !out.outcome) {
      techState.charge = baseDamage * TECH.chargeBlow;
      hud.pop?.({ amount: 0, kind: 'knock', tag: 'SHIELD CHARGE!' });
    }
    s.battle = out.battle;
    s.battle.tech = techState;
    s.hp = out.hp;
    damagePops(hpBefore, out.battle.hp, landed, dt, effortShare(power, riderFTP(s)), shielded, !!out.outcome);
    const healed = out.outcome ? 0 : spindleAutoDrink(s, s.hp, maxHP());
    if (healed > 0) {
      s.hp += healed;
      notice('You drink a healing potion · +' + fmt(healed) + ' HP · ' + spindle.potions + ' left', 4000);
    }
    // Large monsters' heavy hit: telegraphed, then knocked back by a surge or landed.
    const heavyFoe = staggerTarget(out.battle);
    if (out.heavy?.kind === 'warn') {
      cue('windup');
      notice(
        (heavyFoe?.name || 'IT') +
          ' WINDS UP A HEAVY HIT! Surge over ' +
          heavyWatts() +
          ' W to knock it back.',
        3000
      );
    } else if (out.heavy?.kind === 'broken') {
      cue('counter');
      notice('KNOCKED BACK! The heavy hit is broken and its stagger bar takes a big hit.', 3000);
      hud.pop?.({ amount: 0, kind: 'knock', tag: 'KNOCKED BACK!' });
    } else if (out.heavy?.kind === 'hit') {
      cue('hit');
      notice('HEAVY HIT! \u2212' + fmt(out.heavy.damage) + ' HP. Next time, surge to knock it back.', 3000);
      hud.pop?.({ amount: 0, kind: 'heavy', tag: 'HEAVY HIT \u2212' + fmt(out.heavy.damage) });
    }
    if (!out.outcome && (out.stagger || out.events?.includes('stagger'))) {
      notice('STAGGERED! ' + STAGGER.seconds + ' s of double damage, and it cannot attack.', 4000);
      hud.pop?.({ amount: 0, kind: 'stagger', tag: 'STAGGERED!' });
    }
    if (before && !out.outcome) announceBossPhase(before, out);
    if (chapterBoss) announceChapterBoss(out.events);
    if (s.session && out.killed) s.session.monsters += out.killed;
    if (out.outcome === 'flee') fleeSummit();
    else if (out.outcome) finish(out.outcome === 'win');
  }
}
// ---- Opening crawl (intro.js) ----------------------------------------------------------
// A new game's first ride opens with the prologue. It scrolls while the rider pedals; the
// route waits (held flat) and nothing else happens until it ends or is skipped.
let introView = null;
function introDue() {
  const st = storyFor(s);
  return (
    s.mode === 'adventure' &&
    (s.chapter || 1) === 1 &&
    (s.miles || 0) < 0.05 &&
    !s.battle &&
    !st.seen['0-intro'] &&
    !st.seen['1-fallen-courier']
  );
}
function syncIntro() {
  if (!introView && running && introDue()) {
    introView = mountIntro(document.body, STORY_INTRO, {
      escape: safeText,
      onDone: () => {
        storyFor(s).seen['0-intro'] = true;
        introView = null;
        save();
        render();
      }
    });
    render();
  }
  introView?.setPedaling(running && power > 0 && live.cadence > 0);
}
// ---- Tips (tips.js, words in guide-text.js) --------------------------------------------
// The first time a mechanic comes up, a tip explains it over the battlefield. The fight is
// frozen while it is up (step() returns early). Each tip shows once per save (s.tips.seen);
// the Tips switch on the setup screen turns them off on this device.
const TIPS_KEY = 'cycle-quest-tips';
let tipView = null,
  tipSince = Infinity; // seconds since the last tip closed
function tipsEnabled() {
  try {
    return localStorage.getItem(TIPS_KEY) !== 'off';
  } catch {
    return true;
  }
}
function tipsFor(state) {
  if (!state.tips || typeof state.tips !== 'object') state.tips = { seen: {} };
  if (!state.tips.seen || typeof state.tips.seen !== 'object') state.tips.seen = {};
  return state.tips;
}
function tipTick(dt) {
  tipSince += dt;
  if (tipView || introView || !tipsEnabled() || hud.element.hidden) return;
  const b = s.battle;
  const id = dueTip(
    {
      battle: b?.kind || '',
      tone: b && b.kind !== 'enemy' ? phaseTone(b) : '',
      effort: effortShare(power, riderFTP(s)),
      stamina: Number.isFinite(s.stamina) ? s.stamina : 100,
      hpShare: s.hp / maxHP(),
      reward: !!s.reward,
      staggered: isStaggered(staggerTarget(b)),
      heavy: isWindingUp(staggerTarget(b)),
      workout: s.mode === 'workout',
      sinceLast: tipSince
    },
    tipsFor(s).seen
  );
  const stage = hud.element.querySelector('.cq-hud-stage');
  if (!id || !TIPS[id] || !stage) return;
  tipsFor(s).seen[id] = true;
  save();
  tipView = mountTip(stage, TIPS[id], {
    escape: safeText,
    paused: !!b,
    onClose: () => {
      tipView = null;
      tipSince = 0;
      render();
    }
  });
  render();
}
// ---- Story: scenes, quiet-stretch lines and downhill lines (story.js) -----------------
// A scene stays on screen while the rider keeps riding; random encounters wait for it.
let storyScene = null; // { id, until, result, resultUntil }
function openScene(scene) {
  if (!scene) return;
  const st = storyFor(s);
  st.seen[scene.id] = true;
  storyScene = { id: scene.id, until: s.rideSeconds + sceneSeconds(scene), result: '', resultUntil: 0 };
  message = scene.title + ': ' + scene.overlay.join(' ');
  save();
}
// A scene with choices the rider has not answered yet (− / + and the Click pick them).
function storyChoiceOpen() {
  const scene = storyScene && sceneById(storyScene.id);
  return !!(scene?.choices && !storyScene.result);
}
// − picks the first choice, + the second.
function pickStoryByButton(plus) {
  const scene = storyScene && sceneById(storyScene.id);
  if (!scene?.choices || storyScene.result) return false;
  pickStory(scene.choices[plus ? 1 : 0].id);
  return true;
}
// No choice before the scene ends (or KEEP RIDING): the first choice is taken, so every
// rider's story has a defined path. Its result line still shows.
function takeDefaultChoice() {
  const scene = storyScene && sceneById(storyScene.id);
  if (!scene?.choices || storyScene.result) return false;
  pickStory(scene.choices[0].id, true);
  return true;
}
// A story choice's button text, with the key or Click button that picks it.
function choiceLabel(c, i) {
  return '<b class="cq-key">' + (i ? '+' : '\u2212') + '</b> ' + safeText(c.label);
}
// A mid-chapter mini-boss is due: at its place in the chapter, not yet beaten, and past any
// rematch point (it never waits in the chapter's last half mile, where the chapter boss is).
function miniBossDue() {
  const mini = s.mode === 'adventure' && s.chapter <= CHAPTER_COUNT ? chapterMiniBoss(s.chapter) : null;
  if (!mini) return false;
  const rec = s.minis?.[s.chapter];
  return (
    !rec?.beaten &&
    s.miles >= mini.share * chapterLength() &&
    s.miles >= (Number(rec?.next) || 0) &&
    s.miles < chapterLength() - 0.5
  );
}
function queueStory(ids = []) {
  const st = storyFor(s);
  st.queue = [...(st.queue || []), ...ids.filter(id => sceneById(id) && !st.seen[id])];
}
function pickStory(choiceId, automatic = false) {
  const scene = storyScene && sceneById(storyScene.id);
  if (!scene || storyScene.result) return;
  const result = chooseInScene(storyFor(s), scene, choiceId);
  if (!result) return;
  if (automatic) storyFor(s).autoChoices = { ...storyFor(s).autoChoices, [scene.id]: true };
  storyScene.result = result;
  storyScene.resultUntil = s.rideSeconds + STORY_TIMING.resultSeconds;
  message = result;
  save();
  render();
}
function closeScene() {
  if (takeDefaultChoice()) return;
  storyScene = null;
  render();
}
function storyTick(dt) {
  if (storyScene) {
    const end = storyScene.result ? storyScene.resultUntil : storyScene.until;
    if (s.battle) {
      // A fight started over the scene: take the first choice quietly (no result line
      // flashing over the fight) and close it.
      const scene = sceneById(storyScene.id);
      if (scene?.choices && !storyScene.result && chooseInScene(storyFor(s), scene, scene.choices[0].id)) {
        storyFor(s).autoChoices = { ...storyFor(s).autoChoices, [scene.id]: true };
        save();
      }
      storyScene = null;
    } else if (s.rideSeconds >= end) {
      // Time is up with no answer: take the first choice and show its result first.
      if (takeDefaultChoice()) return;
      storyScene = null;
    }
    return;
  }
  if (s.mode !== 'adventure' || s.chapter > CHAPTER_COUNT + 1) return;
  const st = storyFor(s);
  if (s.reward || levelUp) return;
  // Queued scenes (after a boss, the ending) come first, then road scenes, then the boss's.
  if (st.queue?.length && !s.battle) return openScene(sceneById(st.queue.shift()));
  if (s.chapter > CHAPTER_COUNT || s.battle) return;
  const length = chapterLength();
  const due =
    dueScene(st, s.chapter, s.miles, length) ||
    (s.miles >= length && !st.seen[chapterScene(s.chapter, 'boss')?.id]
      ? chapterScene(s.chapter, 'boss')
      : null);
  if (due) return openScene(due);
  if (s.miles >= length || warmupSeconds > 0) return;
  const line = advanceStoryLines(st, {
    chapter: s.chapter,
    miles: s.miles,
    chapterLength: length,
    grade: live.grade,
    dt,
    pedaling: power > 0 && live.cadence > 0,
    spindle: !!s.spindle?.joined
  });
  if (line?.text) notice(line.text, STORY_TIMING.lineSeconds * 1000);
}
// The dialogue box: full text on the game screen, a shorter card on the ride display.
function storyMarkup(compact = false) {
  const scene = storyScene && sceneById(storyScene.id);
  if (!scene) return '';
  const body = storyScene.result
    ? '<p class="cq-story-result">' + safeText(storyScene.result) + '</p>'
    : '<div class="cq-story-body">' +
      (compact ? scene.overlay : scene.text).map(line => '<p>' + safeText(line) + '</p>').join('') +
      '</div>' +
      (scene.choices
        ? '<div class="cq-eventactions cq-story-choices">' +
          scene.choices
            .map(
              (c, i) =>
                '<button type="button" data-story-choice="' +
                safeText(c.id) +
                '">' +
                choiceLabel(c, i) +
                '</button>'
            )
            .join('') +
          '</div>'
        : '');
  return (
    '<div class="cq-story' +
    (compact ? ' cq-story-compact' : '') +
    '"><small class="cq-story-kicker">CHAPTER ' +
    scene.chapter +
    ' \xB7 STORY</small><h3>' +
    safeText(scene.title) +
    '</h3>' +
    body +
    '<button type="button" class="cq-story-close" data-story-close aria-label="Close the story">KEEP RIDING</button></div>'
  );
}
// ---- Chapter bosses: each has its own win mechanic (boss-mechanics.js) ------------
// Keyed by the boss's rule (boss-mechanics.js).
const BOSS_INTROS = {
  1: 'Redd snatches at the vial! Stay on his wheel: you only hit him when the gap is closed.',
  2: 'Ironhoof lowers his head. Hold tempo, and sprint over 150% FTP when he charges.',
  4: 'Sir Callum raises his shield. Stay under 110% FTP, or hold 150% for 10 s to crack it.',
  6: 'Gorrath raises walls of fire. You only hurt him on the climbs.',
  7: 'Skarr the Ice Devil hurls ice. Spin 100+ rpm to stay warm and hurt him, and ease off to duck.',
  8: 'Brannoc blocks the pass. Carry the boulder: keep pedaling, and it gets easier.',
  10: 'Vharrok rises from the caldera. Climb, duck the lightning, then sprint for the finish.'
};
// A mid-chapter mini-boss you lose to waits this many miles further on.
const MINI_REMATCH_MILES = 2;
function bossIntro(b) {
  return BOSS_INTROS[b?.mech?.rule] || 'The chapter boss stands in your way.';
}
const liveEffort = () => effortShare(displayedPower(), riderFTP(s));
const chapterBossNow = b =>
  bossFactors(b, { effort: liveEffort(), cadence: live.cadence, watts: displayedPower() });
function bossDiveShare(b) {
  return bossFactors(b, { effort: effortShare(power, riderFTP(s)), cadence: live.cadence, watts: power })
    .dive;
}
function announceChapterBoss(events = []) {
  for (const e of events) {
    cue(e.cue);
    message = e.text;
  }
}
// Gorrath's walls, Brannoc's climb and Vharrok's rising phase set the trainer grade while
// the rider is parked at the chapter end for the fight.
// `active` tells the app a boss fight is on, so the grade applies even mid-route (mini-bosses).
let sentBossGrade = '0';
function syncBossGrade() {
  const active = s.battle?.kind === 'boss',
    grade = active ? bossGrade(s.battle) : 0,
    key = grade + (active ? 'a' : '');
  if (key === sentBossGrade) return;
  sentBossGrade = key;
  parentSend({ type: 'boss-grade', grade, active });
}
// Damage numbers: rider damage is gathered into a hit about every 0.6 s; Spindle's dives and
// boss heals show on their own.
const POP_EVERY = 0.6,
  HEAL_EVERY = 1.5;
let popDamage = 0,
  popHeal = 0,
  popTime = 0,
  healTime = 0;
// One damage number to the ride display and to the overlay (in-page and floating window).
function showDamage(opts) {
  hud.pop(opts);
  overlayPop(opts);
}
let overlayPopCount = 0;
function overlayPop({ amount, kind = 'hit', crit = 0, tag = '' }) {
  const docs = [];
  if (view === 'overlay') docs.push(document);
  if (floating && !floating.closed) docs.push(floating.document);
  const n = overlayPopCount++;
  for (const doc of docs) {
    const card = doc.querySelector(
      '.cq-overlay .cq-mini-battle .cq-rat-card, #cq-preview .cq-mini-battle .cq-rat-card'
    );
    if (!card) continue;
    let layer = doc.querySelector('.cq-ov-pops');
    if (!layer) {
      layer = doc.createElement('div');
      layer.className = 'cq-ov-pops';
      doc.body.append(layer);
    }
    const r = card.getBoundingClientRect();
    const span = doc.createElement('span');
    span.className = 'cq-ov-pop cq-pop-' + kind + (kind === 'crit' && crit >= 0.5 ? ' cq-pop-mega' : '');
    // Smaller range than the ride display: the overlay is only 170 px tall.
    span.style.setProperty(
      '--pop-size',
      (kind === 'crit' ? 1.1 + Math.min(0.3, crit * 0.5) : kind === 'hit' ? 1 : 0.85).toFixed(2)
    );
    span.style.setProperty('--pop-hue', Math.max(0, 50 - crit * 50).toFixed(0));
    span.style.setProperty('--pop-x', (n % 2 ? 1 : -1) * (14 + ((n * 37) % 50)) + 'px');
    span.style.left = (r.left + r.width / 2).toFixed(0) + 'px';
    span.style.top = (r.top + r.height * 0.45).toFixed(0) + 'px';
    span.innerHTML =
      (tag ? '<small>' + tag + '</small>' : '') + (kind === 'heal' ? '+' : '') + fmt(Math.round(amount));
    layer.append(span);
    (doc.defaultView || window).setTimeout(() => span.remove(), 1400);
    if (layer.childElementCount > 12) layer.firstElementChild.remove();
  }
}
function damagePops(before, after, dive, dt, effort, shielded, ended) {
  const dealt = Math.max(0, before - after);
  if (dive > 0.5) showDamage({ amount: dive, kind: 'dive', tag: 'SPINDLE' });
  popDamage += Math.max(0, dealt - dive);
  popHeal += Math.max(0, after - before);
  popTime += dt;
  healTime += dt;
  if (popTime >= POP_EVERY || ended) {
    const crit = critBonus(effort);
    if (popDamage >= 1) {
      if (shielded && effort > 1.1) showDamage({ amount: popDamage, kind: 'shield', tag: 'SHIELDED' });
      else if (crit > 0.005)
        showDamage({ amount: popDamage, kind: 'crit', crit, tag: crit >= 0.5 ? 'CRIT!' : '' });
      else showDamage({ amount: popDamage });
    }
    popDamage = 0;
    popTime = 0;
  }
  if (healTime >= HEAL_EVERY) {
    if (popHeal >= 1) showDamage({ amount: popHeal, kind: 'heal', tag: 'HEALS' });
    popHeal = 0;
    healTime = 0;
  }
}
function fleeSummit() {
  music.endBattle('flee');
  s.battle = null;
  if (!s.route?.endless) parentSend({ type: 'summit-resolved' });
  message = 'Summit battle escaped. No bonus reward.';
  save();
}
// Live effort readout: "112% FTP · CRIT +12%".
function effortLabel() {
  const effort = effortShare(displayedPower(), riderFTP(s)),
    crit = critBonus(effort);
  return (
    Math.round(effort * 100) +
    '% FTP' +
    (crit > 0 ? ' · CRIT +' + Math.round(crit * 100) + '%' : '') +
    (isExhausted(s.stamina) ? ' · EXHAUSTED −' + Math.round((1 - STAMINA.exhaustedDamage) * 100) + '%' : '')
  );
}
// ---- Boss phases: on-screen prompts, messages and sound cues ---------------------
// m:ss countdown for boss phases.
const phaseClock = seconds => {
  const n = Math.max(0, Math.ceil(seconds));
  return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
};
const braceWatts = () => Math.round(BOSS_FIGHT.braceEffort * riderFTP(s));
// Short beeps for phase changes, only when the game's sound is on.
let cueContext = null;
function cue(kind) {
  if (!music.state().enabled) return;
  try {
    cueContext ||= new AudioContext();
    const t = cueContext.currentTime,
      tones = {
        windup: [660, 660, 660],
        brace: [880, 660],
        counter: [660, 990],
        hit: [330],
        enrage: [440, 330, 220]
      }[kind] || [660];
    tones.forEach((frequency, i) => {
      const osc = cueContext.createOscillator(),
        gain = cueContext.createGain(),
        start = t + i * 0.18;
      osc.type = 'square';
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.07, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.15);
      osc.connect(gain).connect(cueContext.destination);
      osc.start(start);
      osc.stop(start + 0.16);
    });
  } catch {
    /* audio unavailable: the on-screen countdown still shows */
  }
}
function announceBossPhase(before, out) {
  const after = bossPhase(out.battle),
    name = out.battle.name;
  if (!before.windup && after.windup) {
    cue('windup');
    message = name + ' winds up! Ease under ' + braceWatts() + ' W to brace.';
  }
  for (const event of out.events || []) {
    if (event === 'brace') {
      cue('brace');
      message = 'BRACE! Hold under ' + braceWatts() + ' W.';
    } else if (event === 'hit') {
      const held = Math.round((out.battle.lastBrace || 0) * 100),
        landed = (out.battle.lastBrace || 0) >= BOSS_FIGHT.counterNeedsBrace;
      cue(landed ? 'counter' : 'hit');
      message =
        name +
        ' hits for ' +
        fmt(out.battle.lastHit || 0) +
        ' HP (' +
        held +
        '% braced). ' +
        (landed ? 'COUNTER! Double damage.' : 'No opening this time.');
    } else if (event === 'attack') message = 'Back on the attack.';
    else if (event === 'enrage') {
      cue('enrage');
      message = name + ' is ENRAGED! No more braces. Finish it!';
    }
  }
}
// Full-screen prompt under the boss name: what to do now, and for how long.
function bossPrompt(b) {
  if (b.kind === 'enemy') return '';
  if (b.kind === 'boss') {
    const v = chapterBossView(b, riderFTP(s));
    return (
      '<div class="cq-boss-prompt cq-phase-' + v.tone + '">' + v.big + '<small>' + v.small + '</small></div>'
    );
  }
  const p = bossPhase(b);
  let big, small;
  if (p.phase === 'brace') {
    big = 'BRACE \xB7 UNDER ' + braceWatts() + ' W \xB7 ' + phaseClock(p.secondsLeft);
    small = p.grace
      ? 'EASE DOWN NOW'
      : Math.round(p.braceShare * 100) + '% BRACED \xB7 BIG HIT ' + fmt(p.bigHit) + ' HP';
  } else if (p.phase === 'counter') {
    big = (p.counterLanded ? 'COUNTER! DOUBLE DAMAGE' : 'NO OPENING') + ' \xB7 ' + phaseClock(p.secondsLeft);
    small = p.counterLanded ? 'PUSH NOW' : 'HOLD MORE OF THE NEXT BRACE TO EARN A COUNTER';
  } else if (p.phase === 'enrage') {
    big = 'ENRAGED \xB7 NO MORE BRACES';
    small = 'FINISH IT';
  } else if (p.windup) {
    big = 'WIND-UP \xB7 BRACE IN ' + Math.ceil(p.secondsLeft);
    small = 'EASE UNDER ' + braceWatts() + ' W';
  } else {
    big = 'ATTACK \xB7 BRACE IN ' + phaseClock(p.secondsLeft);
    small = 'RIDE HOWEVER YOU LIKE';
  }
  if (b.kind === 'summit' && p.phase !== 'brace' && b.stopped)
    small = 'RIDING AWAY IN ' + Math.ceil(BALANCE.summitEscapeSeconds - b.stopped) + 's';
  return (
    '<div class="cq-boss-prompt cq-phase-' +
    (p.windup ? 'windup' : p.phase) +
    '">' +
    big +
    '<small>' +
    small +
    '</small></div>'
  );
}
// The colour class for a boss's current phase.
function phaseTone(b) {
  if (b.kind === 'boss') return chapterBossView(b, riderFTP(s)).tone;
  const p = bossPhase(b);
  return p.windup ? 'windup' : p.phase;
}
// Rider damage and boss attack as the current phase changes them.
function phaseDamageFactor(b) {
  if (b.kind === 'enemy') return 1;
  if (b.kind === 'boss') return chapterBossNow(b).damage;
  const p = bossPhase(b);
  return p.phase === 'brace' ? 0 : p.counterLanded ? BOSS_FIGHT.counterMultiplier : 1;
}
function phaseAttack(b) {
  if (b.kind === 'enemy') return b.dps;
  if (b.kind === 'boss') return b.dps * chapterBossNow(b).attack;
  const phase = bossPhase(b).phase;
  const factor =
    phase === 'brace'
      ? 0
      : phase === 'counter'
        ? BOSS_FIGHT.counterBossAttack
        : phase === 'enrage'
          ? BOSS_FIGHT.boss.enrageAttack
          : 1;
  return b.dps * factor;
}
function healthColor(hp, max) {
  const ratio = max > 0 ? hp / max : 0;
  return ratio > 2 / 3 ? '#00ed00' : ratio > 1 / 3 ? '#ffcc00' : '#f21d38';
}
function patchMarkup(host, markup) {
  const template = host.ownerDocument.createElement('template');
  template.innerHTML = markup;
  function patch(parent, wanted) {
    const incoming = Array.from(wanted.childNodes);
    incoming.forEach((next, i) => {
      let current = parent.childNodes[i];
      if (!current) {
        parent.appendChild(next.cloneNode(true));
        return;
      }
      if (
        current.nodeType !== next.nodeType ||
        (current.nodeType === 1 && current.tagName !== next.tagName)
      ) {
        parent.replaceChild(next.cloneNode(true), current);
        return;
      }
      if (current.nodeType === 3) {
        if (current.nodeValue !== next.nodeValue) current.nodeValue = next.nodeValue;
        return;
      }
      if (current.nodeType !== 1) return;
      for (const attr of Array.from(current.attributes))
        if (!next.hasAttribute(attr.name)) current.removeAttribute(attr.name);
      for (const attr of Array.from(next.attributes))
        if (current.getAttribute(attr.name) !== attr.value) current.setAttribute(attr.name, attr.value);
      patch(current, next);
    });
    while (parent.childNodes.length > incoming.length) parent.lastChild.remove();
  }
  patch(host, template.content);
}
// One text card per living enemy (overlay battle view). No artwork.
// The compact overlay names each enemy on its card, so the heading only says what kind of fight it is.
function compactBattleTitle(b) {
  if (b.kind === 'summit') return 'SUMMIT BOSS';
  if (b.kind === 'boss') return b.mini ? 'MINI-BOSS' : 'CHAPTER BOSS';
  const count = Array.isArray(b.enemies) ? b.enemies.filter(e => e.hp > 0).length : 1;
  return count > 1 ? count + ' ENEMIES' : 'ENEMY';
}
// In the compact overlay the boss phase lives in the heading, so the card keeps its height.
function compactPhaseLabel(b) {
  if (b.kind === 'boss') return chapterBossView(b, riderFTP(s)).label;
  const p = bossPhase(b);
  if (b.kind === 'summit' && p.phase !== 'brace' && b.stopped)
    return 'ESCAPE IN ' + Math.ceil(BALANCE.summitEscapeSeconds - b.stopped) + 's';
  if (p.phase === 'brace')
    return p.grace ? 'BRACE NOW' : 'BRACE <' + braceWatts() + 'W ' + phaseClock(p.secondsLeft);
  if (p.phase === 'counter')
    return (p.counterLanded ? 'COUNTER \xD72 ' : 'NO OPENING ') + phaseClock(p.secondsLeft);
  if (p.phase === 'enrage') return 'ENRAGED';
  return p.windup ? 'BRACE IN ' + Math.ceil(p.secondsLeft) : 'ATTACK ' + phaseClock(p.secondsLeft);
}
function enemyCards(b) {
  const enemies = Array.isArray(b.enemies)
    ? b.enemies
    : [{ id: b.monsterId, name: b.name, hp: b.hp, max: b.max, level: b.level }];
  const living = enemies.filter(e => e.hp > 0);
  return living.length
    ? '<div class="cq-text-group">' +
        living
          .map(
            e =>
              '<div class="cq-rat-card"><strong class="cq-rat-name">' +
              safeText(e.name || b.name) +
              ' <span class="cq-lv">- LV ' +
              safeText(e.level || b.level || 1) +
              '</span></strong><span class="cq-rat-hp">' +
              fmt(e.hp) +
              ' HP</span><div class="cq-enemymeter"><i style="width:' +
              Math.max(0, Math.min(100, (e.hp / e.max) * 100)) +
              '%"></i></div></div>'
          )
          .join('') +
        '</div>'
    : '';
}
function groupBars(b) {
  if (!Array.isArray(b.enemies) || b.enemies.length <= 1) return '';
  const enemies = b.enemies.filter(e => e.hp > 0);
  if (!enemies.length) return '';
  return (
    '<div class="cq-group">' +
    enemies
      .map(
        e =>
          '<div style="--enemy-health:' +
          healthColor(e.hp, e.max) +
          '"><span>' +
          safeText(e.name) +
          ' · LV ' +
          safeText(e.level || 1) +
          ' · ' +
          fmt(e.hp) +
          ' HP</span><div class="cq-enemymeter"><i style="width:' +
          Math.max(0, (e.hp / e.max) * 100) +
          '%"></i></div></div>'
      )
      .join('') +
    '</div>'
  );
}

let profileInspect = null,
  profileDrag = null;
root.addEventListener('pointerdown', event => {
  const el = event.target.closest('.cq-profile:not(.cq-smallprofile):not(.cq-hudprofile)');
  if (!el || !s.route || event.button !== 0 || event.target.closest('[data-profile-reset]')) return;
  profileDrag = { id: event.pointerId, el };
  el.setPointerCapture(event.pointerId);
  moveProfileInspection(event);
  event.preventDefault();
});
root.addEventListener('pointermove', event => {
  if (profileDrag?.id !== event.pointerId) return;
  moveProfileInspection(event);
  event.preventDefault();
});
function moveProfileInspection(event) {
  const el = profileDrag.el,
    svg = el.querySelector('svg');
  if (!svg) return;
  const rect = svg.getBoundingClientRect(),
    width = svg.viewBox.baseVal.width;
  const fraction = Math.max(
    0,
    Math.min(
      1,
      (((event.clientX - rect.left) / Math.max(1, rect.width)) * width - 14) / Math.max(1, width - 28)
    )
  );
  profileInspect = Number(el.dataset.profileStart) + fraction * Number(el.dataset.profileLength);
  draw();
}
function endProfileDrag(event) {
  if (profileDrag?.id !== event.pointerId) return;
  const el = profileDrag.el;
  profileDrag = null;
  if (el.hasPointerCapture(event.pointerId)) el.releasePointerCapture(event.pointerId);
}
root.addEventListener('pointerup', endProfileDrag);
root.addEventListener('pointercancel', endProfileDrag);
root.addEventListener('click', event => {
  if (!event.target.closest('[data-profile-reset]')) return;
  profileInspect = null;
  draw();
});
function draw() {
  if (!s.route) return;
  all('.cq-profile').forEach(el => {
    let w = el.clientWidth,
      h = el.clientHeight;
    if (el.classList.contains('cq-smallprofile') && floating && !floating.closed) {
      w = w || Math.max(160, floating.innerWidth - 440);
      h = h || 110;
    }
    if (!w || !h) return;
    if (
      el.classList.contains('cq-smallprofile') &&
      (warmupSeconds > 0 || levelUp || s.battle || s.reward || storyScene)
    )
      el._cqProfileKey = null;
    if (el.classList.contains('cq-smallprofile') && warmupSeconds > 0) {
      el.setAttribute('role', 'group');
      el.setAttribute('aria-label', 'Boss warmup');
      el.innerHTML =
        '<div class="cq-mini-battle"><strong>BOSS WARMUP</strong><span>' +
        clock(Math.ceil(warmupSeconds)) +
        ' LEFT · PEDAL TO WARM UP</span></div>';
      return;
    }
    if (el.classList.contains('cq-smallprofile') && levelUp) {
      el.setAttribute('role', 'group');
      el.setAttribute('aria-label', 'Level up celebration');
      el.innerHTML = levelUpMarkup(
        levelUp,
        { hp: maxHP, stamina: staminaBonusPercent, techs: newTechs },
        true
      );
      return;
    }
    // A quiet-stretch or downhill line (or a roadside find): centered in the overlay, with the
    // current grade kept in its corner.
    const overlayLine = performance.now() < roadsideNoticeUntil ? roadsideNotice : '';
    if (el.classList.contains('cq-smallprofile') && overlayLine && !storyScene && !s.battle && !s.reward) {
      el._cqProfileKey = null;
      el.setAttribute('role', 'status');
      el.setAttribute('aria-label', overlayLine);
      patchMarkup(
        el,
        '<div class="cq-mini-battle cq-mini-line"><span>' +
          safeText(overlayLine) +
          '</span></div><div class="cq-overlay-grade" aria-label="Current route grade">' +
          currentGrade() +
          '</div>'
      );
      return;
    }
    // A story scene: title and its two short lines, plus its choices, in place of the profile.
    if (el.classList.contains('cq-smallprofile') && storyScene && !s.battle && !s.reward) {
      const scene = sceneById(storyScene.id);
      if (scene) {
        el.setAttribute('role', 'group');
        el.setAttribute('aria-label', 'Story: ' + scene.title);
        patchMarkup(
          el,
          '<div class="cq-mini-battle cq-mini-story"><strong>' +
            safeText(scene.title) +
            '</strong><span>' +
            safeText(storyScene.result || scene.overlay.join(' ')) +
            '</span>' +
            (scene.choices && !storyScene.result
              ? '<span class="cq-mini-choices">' +
                scene.choices
                  .map(
                    (c, i) =>
                      '<button type="button" data-story-choice="' +
                      safeText(c.id) +
                      '">' +
                      choiceLabel(c, i) +
                      '</button>'
                  )
                  .join('') +
                '</span>'
              : '') +
            '</div>'
        );
        return;
      }
    }
    if (el.classList.contains('cq-smallprofile') && (s.battle || s.reward)) {
      el.setAttribute('role', 'group');
      el.setAttribute('aria-label', s.reward ? 'Victory' : s.battle.name + ' battle');
      if (s.reward) {
        patchMarkup(
          el,
          '<div class="cq-mini-battle cq-mini-reward"><span>' +
            rewardLabel() +
            '</span>' +
            rewardButtons(s.pendingReward, true) +
            '</div>'
        );
      } else {
        const b = s.battle;
        patchMarkup(
          el,
          '<div class="cq-mini-battle cq-text-battle" style="--enemy-health:' +
            healthColor(b.hp, b.max) +
            '"><div class="cq-battleheading"><span>' +
            compactBattleTitle(b) +
            '</span><span' +
            (b.kind === 'enemy' ? '' : ' class="cq-phase-' + phaseTone(b) + '"') +
            '>' +
            (b.kind === 'enemy' ? 'UNTIL 1 HP' : compactPhaseLabel(b)) +
            '</span></div>' +
            (enemyCards(b) ||
              '<div class="cq-mini-enemyhp">' +
                fmt(b.hp) +
                ' HP</div><div class="cq-enemymeter" style="--enemy-health:' +
                healthColor(b.hp, b.max) +
                '"><i style="width:' +
                Math.max(0, (b.hp / b.max) * 100) +
                '%"></i></div>') +
            '</div>'
        );
      }
      return;
    }
    el.setAttribute('role', 'img');
    el.setAttribute(
      'aria-label',
      'Elevation profile coloured by grade (downhill, 0–1%, 1–4%, 4–8%, 8–12%, 12%+); yellow rider line'
    );
    // The battle screen's profile shows a mile of road: a quarter behind the rider, the rest ahead.
    const battleWindow = el.classList.contains('cq-battleprofile');
    const hudWindow = battleWindow
      ? METERS_PER_MILE
      : el.classList.contains('cq-hudprofile') && hudProfileMiles
        ? hudProfileMiles * METERS_PER_MILE
        : 0;
    const offset = s.route?.windowStart || 0,
      current = (s.routeMiles || 0) * METERS_PER_MILE,
      rr = roadRoute();
    // Spindlkin's climb zoom: a categorized climb being ridden, or the next one within 1.5
    // miles, framed with padding and always including the rider.
    const focus =
      !hudWindow && running && rr && !document.getElementById('route-dialog')?.open
        ? categorizedClimbInFocus(rr.climbs, current - offset)
        : null;
    const climb = focus
      ? {
          start: offset + focus.climb.startMeters,
          end: offset + focus.climb.endMeters,
          category: climbCategoryLabel(focus.category),
          onClimb: focus.onClimb,
          view: climbMapWindow(focus.climb, current - offset, s.route.distance)
        }
      : null;
    let displayed = s.route,
      progress = (current - offset) / s.route.distance,
      windowFrom = offset;
    if (hudWindow && hudWindow < s.route.distance) {
      // Ride display: show the next stretch of road. The rider line moves until it is 2 miles
      // in, then the road scrolls past it; near the end of the route the line moves on again.
      const rel = current - offset,
        from = Math.max(
          0,
          Math.min(s.route.distance - hudWindow, rel - (battleWindow ? 0.25 : 2) * METERS_PER_MILE)
        ),
        to = from + hudWindow;
      displayed = {
        ...s.route,
        distance: hudWindow,
        points: [
          { d: 0, e: sample(s.route, from) },
          ...s.route.points.filter(p => p.d > from && p.d < to).map(p => ({ d: p.d - from, e: p.e })),
          { d: hudWindow, e: sample(s.route, to) }
        ]
      };
      progress = (rel - from) / hudWindow;
      windowFrom = offset + from;
    } else if (climb) {
      const { start, end } = climb.view,
        pts = [
          { d: 0, e: sample(s.route, start) },
          ...s.route.points.filter(p => p.d > start && p.d < end).map(p => ({ d: p.d - start, e: p.e })),
          { d: end - start, e: sample(s.route, end) }
        ];
      displayed = { ...s.route, distance: end - start, points: pts };
      progress = (current - offset - start) / (end - start);
      windowFrom = offset + start;
    }
    const inspectable = !el.classList.contains('cq-smallprofile') && !hudWindow,
      profileStart = windowFrom;
    el.dataset.profileStart = String(profileStart);
    el.dataset.profileLength = String(displayed.distance);
    if (inspectable && profileInspect !== null)
      progress = (profileInspect - profileStart) / displayed.distance;
    const bossEnds = s.route?.endless
      ? (Array.isArray(live.climbs) ? live.climbs : []).map(c => c.end)
      : currentSummits().map(e => e + offset);
    const bosses = bossEnds
      .filter(e => summitChoices.get(Math.round(e)) && !summitSeen.has(Math.round(e)))
      .map(e => (e - windowFrom) / displayed.distance)
      .filter(v => v >= 0 && v <= 1);
    displayed = { ...displayed, summits: bosses };
    const eta =
      climb && live.speed > 1
        ? Math.ceil((climb.end - current) / ((live.speed * METERS_PER_MILE) / 3600) / 60)
        : null;
    el.style.touchAction = inspectable ? 'none' : '';
    el.style.cursor = inspectable ? 'crosshair' : '';
    // Rebuilding ~1,000 SVG shapes is the most expensive thing on screen: skip it unless the
    // route window, size, rider marker (to the half pixel), overlays or readouts changed.
    const profileKey = [
      displayed.distance,
      displayed.points.length,
      s.route.windowStart || 0,
      s.route.name,
      w,
      h,
      Math.round(Math.max(0, Math.min(1, progress)) * w * 2),
      Math.round(windowFrom),
      displayed.summits.join(','),
      profileInspect === null ? '' : Math.round(profileInspect),
      climb
        ? climb.start +
          ':' +
          climb.onClimb +
          ':' +
          ((climb.end - current) / METERS_PER_MILE).toFixed(2) +
          ':' +
          eta
        : '',
      roadBiome(),
      el.classList.contains('cq-smallprofile') ? currentGrade() : ''
    ].join('|');
    if (el._cqProfileKey === profileKey) return;
    el._cqProfileKey = profileKey;
    el.innerHTML =
      elevationSVG(displayed, sample, w, h, progress, true, ROAD_GRADE_PALETTES[roadBiome()]) +
      (inspectable && profileInspect !== null
        ? '<div style="position:absolute;bottom:4px;left:6px;z-index:3;background:#102052;color:#fff;padding:4px 7px;font-size:16px">PREVIEW ' +
          (profileInspect / METERS_PER_MILE).toFixed(2) +
          ' MI · ' +
          Math.round(
            sample(s.route, Math.max(0, Math.min(s.route.distance, profileInspect - offset))) / 0.3048
          ) +
          ' FT · ' +
          grade(s.route, Math.max(0, Math.min(s.route.distance, profileInspect - offset))).toFixed(1) +
          '% <button type="button" data-profile-reset style="cursor:pointer">FOLLOW RIDER</button></div>'
        : '') +
      (climb
        ? '<div class="cq-climb-hud">' +
          safeText(climb.category) +
          (climb.onClimb
            ? ' · ' +
              Math.max(0, (climb.end - current) / METERS_PER_MILE).toFixed(2) +
              ' MI LEFT · ETA ' +
              (eta === null ? '—' : eta + ' MIN')
            : ' IN ' + ((climb.start - current) / METERS_PER_MILE).toFixed(1) + ' MI') +
          '</div>'
        : '') +
      (el.classList.contains('cq-smallprofile')
        ? '<div class="cq-overlay-grade" aria-label="Current route grade">' + currentGrade() + '</div>'
        : '');
  });
}
function currentGrade() {
  const g = live.connected
    ? live.grade
    : s.route
      ? grade(s.route, (s.routeMiles || 0) * METERS_PER_MILE - (s.route.windowStart || 0))
      : 0;
  return (g >= 0 ? '+' : '') + g.toFixed(1) + '%';
}
let previousEvent = '',
  lastRewardState = null;
function renderRideReadouts(session, L, remaining) {
  setStat('tile-hr', safeText(live.heartRate) + ' <em>BPM</em>', true);
  setStat('tile-cadence', Math.round(live.cadence) + ' <em>RPM</em>', true);
  setStat('tile-gear', safeText(live.gear) + ' <em>/ 24</em>', true);
  setStat('tile-power', displayedPower() + ' <em>W</em>', true);
  setStat('tile-speed', live.speed.toFixed(1) + ' <em>MPH</em>', true);
  setStat('tile-time', clock(session.seconds));
  setStat('tile-distance', session.miles.toFixed(2) + ' <em>MI</em>', true);
  if (s.route) setStat('tile-ascent', fmt(routeAscent()) + ' <em>FT</em>', true);
  setHTML(
    $('.cq-overlayhead>span'),
    'CYCLE QUEST <span class="cq-gold">LV ' +
      L +
      '</span> <span class="cq-overlay-xp" aria-label="Experience remaining to next level"><span class="cq-overlay-xpfill" style="width:' +
      Math.max(0, Math.min(100, (remaining / cost(L)) * 100)) +
      '%"></span><b>' +
      compactNumber(remaining) +
      ' XP LEFT</b></span>'
  );
  setText(
    $('.cq-overlayhead>span:nth-child(2)'),
    'CHAPTER ' + s.chapter + ' \xB7 ' + s.miles.toFixed(1) + ' / ' + chapterLength() + ' MI'
  );
  setText(
    $('.cq-elapsed'),
    session.miles.toFixed(2) + ' MI \xB7 GEAR ' + live.gear + ' \xB7 ' + formatClock(session.seconds)
  );
  // Overlay units are drawn at half size so the numbers themselves can be as large as possible.
  setStat('overlay-power', displayedPower() + '<em> W</em>', true);
  setStat('overlay-hr', safeText(live.heartRate) + '<em> BPM</em>', true);
  renderStamina();
  setHTML(
    $('.cq-overlayfoot'),
    '<span>' +
      (s.battle
        ? safeText(s.battle.name) + ' \xB7 ' + fmt(s.battle.hp) + ' HP'
        : s.reward
          ? '+' + (s.pendingReward?.xp || 0) + ' XP EARNED'
          : ' +' + RIDING_XP_PER_SECOND + ' XP / SEC PEDALING') +
      '</span><span>' +
      live.speed.toFixed(1) +
      ' MPH \xB7 LV ' +
      level() +
      '</span>'
  );
}
// Stamina readouts: overlay (number + bar under HP) and the full-screen strip.
function renderStamina() {
  const value = Math.round(Number.isFinite(s.stamina) ? s.stamina : STAMINA.max),
    exhausted = isExhausted(s.stamina);
  setStat('overlay-stamina', value + '<em> %</em>', true);
  all('[data-stamina-label]').forEach(el => setText(el, exhausted ? 'EXHAUSTED' : 'STAMINA'));
  all('.cq-stamina-fill').forEach(el => (el.style.width = value + '%'));
  all('.cq-stamina-value').forEach(el => setText(el, value + '%'));
  all('[data-stamina]').forEach(el => el.classList.toggle('cq-exhausted', exhausted));
  const hpPct = Math.max(0, Math.min(100, (s.hp / maxHP()) * 100));
  all('.cq-hp-fill-mini').forEach(el => (el.style.width = hpPct + '%'));
}
function battleLevelLabel(b) {
  const levels = b.enemies?.map(e => e.level) || [b.level];
  const low = Math.min(...levels),
    high = Math.max(...levels);
  return 'LV ' + low + (high !== low ? '–' + high : '');
}
function eventMarkup(compact = false) {
  let html = '';
  if (levelUp) {
    html = levelUpMarkup(levelUp, { hp: maxHP, stamina: staminaBonusPercent, techs: newTechs });
  } else if (s.battle) {
    const b = s.battle;
    html =
      '<div class="cq-battleheading"><span>' +
      (b.mini
        ? 'MINI-BOSS'
        : { enemy: 'RANDOM ENCOUNTER', summit: 'SUMMIT BOSS', boss: 'CHAPTER BOSS' }[b.kind]) +
      '</span><span>' +
      (b.kind === 'boss' ? chapterBossView(b, riderFTP(s)).skill.toUpperCase() : 'NO TIME LIMIT') +
      '</span></div>' +
      (Array.isArray(b.enemies) && b.enemies.length > 1 ? '' : '<h3>' + safeText(b.name) + '</h3>') +
      bossPrompt(b) +
      '<span class="cq-sub">' +
      (battleLevelLabel(b) + ' \xB7 ') +
      'BASE ATTACK ' +
      b.dps.toFixed(2) +
      ' HP / SEC</span><div class="cq-eventbar" style="--enemy-health:' +
      healthColor(b.hp, b.max) +
      '"><span>' +
      fmt(b.hp) +
      ' / ' +
      fmt(b.max) +
      ' HP</span><span>LOSE AT 1 HP</span></div>' +
      // Group fights show one bar per enemy; a single enemy gets the one big bar.
      (Array.isArray(b.enemies) && b.enemies.length > 1
        ? groupBars(b)
        : '<div class="cq-enemymeter" style="--enemy-health:' +
          healthColor(b.hp, b.max) +
          '"><i style="width:' +
          Math.max(0, (b.hp / b.max) * 100) +
          '%"></i></div>') +
      '<span class="cq-sub' +
      (critBonus(effortShare(displayedPower(), riderFTP(s))) > 0 ? ' cq-crit' : '') +
      '">' +
      displayedPower() +
      ' W \xB7 ' +
      effortLabel() +
      ' \u2192 ' +
      fmt(
        riderDamagePerSecond(displayedPower(), riderFTP(s), { crit: techUnlocks(level()).crit }) *
          staminaDamageMultiplier(s.stamina) *
          phaseDamageFactor(b)
      ) +
      ' DAMAGE / SEC \xB7 ' +
      phaseAttack(b).toFixed(2) +
      ' HP LOST / SEC</span><p class="cq-sub">' +
      (running ? 'Keep pedaling!' : 'Start pedaling to continue the battle.') +
      '</p>';
  } else if (s.reward) {
    html =
      '<h3>VICTORY!</h3><p>' +
      rewardLabel() +
      '</p>' +
      rewardButtons(s.pendingReward) +
      '<p class="cq-sub" style="margin-top:12px">Keep pedaling \xB7 Click + or the button carries on now.</p>';
  } else if (warmupSeconds > 0) {
    html =
      '<h3>BOSS WARMUP</h3><p>Pedal to warm up \xB7 ' +
      clock(Math.ceil(warmupSeconds)) +
      ' remaining</p><div class="cq-eventactions"><button data-warmup="0">Skip warmup</button></div>';
  } else if (storyScene) {
    html = storyMarkup(compact);
  } else if (s.miles >= chapterLength() && s.mode === 'adventure' && s.chapter <= CHAPTER_COUNT) {
    html =
      '<h3>' +
      safeText(bossStats().name) +
      ' AWAITS</h3><p>Choose your warmup before the boss battle.</p><div class="cq-eventactions"><button data-warmup="0">Fight now</button><button data-warmup="300">5 min warmup</button><button data-warmup="600">10 min warmup</button><button data-mode="training">Keep grinding</button></div>';
  } else {
    html =
      '<h3>' +
      (chapterInfo(Math.min(s.chapter, 10))?.title || 'FREEROAM') +
      '</h3><p>' +
      (s.mode === 'training' ? 'Train here. Return stronger.' : 'Keep pedaling. Your next level is ahead.') +
      '</p><span class="cq-sub">' +
      (running ? 'Pedaling \xB7 every second earns 1 XP.' : 'Connect your trainer, then start pedaling.') +
      '</span>';
  }
  return html;
}
function render() {
  // The victory screen carries on by itself after VICTORY_SECONDS.
  if (s.reward && !rewardChoice) rewardChoice = { end: performance.now() + VICTORY_SECONDS * 1000 };
  if (!s.reward) rewardChoice = null;
  levelUp = levelUps.update(performance.now(), !!s.battle || s.reward || view === 'character');
  music.sync({
    battle: !!s.battle,
    rest: summaryDialog.open && !!s.session?.completed,
    levelUp: !!levelUp,
    intro: !!introView,
    paused: !running
  });
  syncBossGrade();
  syncWorkoutTrainer();
  const holding = !!s.battle || s.reward || !!levelUp || warmupSeconds > 0 || !!introView;
  // While held the rider stops on the route: the grade locks where the fight began, and a
  // summit boss (with its reward) is ridden flat.
  // Mini-bosses are fought mid-route, held flat too (their own grade comes as boss-grade).
  if (s.battle) lastFightKind = s.battle.mini ? 'mini' : s.battle.kind;
  const flat =
    (holding && (lastFightKind === 'summit' || lastFightKind === 'mini') && !warmupSeconds) || !!introView;
  const holdKey = holding ? (flat ? 'flat' : 'hold') : 'free';
  if (lastHold !== holdKey) {
    if (lastHold === null || (lastHold === 'free') === holding) clickArmed = false;
    lastHold = holdKey;
    parentSend({ type: 'hold', hold: holding, flat, reward: !!s.reward || storyChoiceOpen() || !!tipView });
  }
  if (!holding) lastFightKind = '';
  // While a reward, story choice or tip is open the Click's −/+ answer it instead of shifting.
  const choosing = !!s.reward || storyChoiceOpen() || !!tipView;
  if (lastRewardState !== choosing) {
    lastRewardState = choosing;
    parentSend({ type: 'reward-state', reward: choosing });
  }
  setText(
    $('#live-status'),
    live.connected
      ? 'Trainer connected · ' + (running ? 'RIDING' : 'Ready to pedal')
      : 'Connect your smart trainer to ride.'
  );
  if (s.route) {
    const length = s.route.distance / METERS_PER_MILE;
    setText($('.cq-route .cq-windowtitle>span'), s.route.name);
    setText($('.cq-route .cq-grade'), currentGrade());
    setHTML(
      $('.cq-axis'),
      [0, 0.25, 0.5, 0.75, 1]
        .map(
          f =>
            '<span>' +
            (length * f + (s.route.windowStart || 0) / METERS_PER_MILE).toFixed(1) +
            (f === 0 || f === 1 ? ' mi' : '') +
            '</span>'
        )
        .join('')
    );
    setHTML(
      $('.cq-routefoot'),
      '<span><i class="cq-dot"></i> YOU <b>' +
        (s.routeMiles || 0).toFixed(1) +
        ' MI</b></span><span>' +
        (s.route.endless ? 'ENDLESS · <b>∞ MI</b> · ' : 'ROUTE <b>' + length.toFixed(1) + ' MI</b> · ') +
        (s.route.hasElevation
          ? fmt(s.route.endless ? routeAscent() : s.route.gain / 0.3048) + ' FT ASCENT'
          : 'NO ELEVATION DATA') +
        '</span>'
    );
  }
  const inBattle =
    !!s.battle ||
    s.reward ||
    !!levelUp ||
    warmupSeconds > 0 ||
    (s.miles >= chapterLength() && s.mode === 'adventure' && s.chapter <= CHAPTER_COUNT);
  // A story scene uses the same panel as an encounter on the classic screen.
  $('.cq-route').classList.toggle('cq-combat', inBattle || !!storyScene);
  $('.cq-event').hidden = !inBattle && !storyScene;
  const session = sessionMetrics(s, live);
  let L = level(),
    hp = maxHP(),
    remaining = threshold(L + 1) - s.xp;
  $('.cq-full').hidden = view === 'overlay' || view === 'devices';
  $('.cq-overlay').hidden = view !== 'overlay';
  $('.cq-layout').hidden = view === 'character';
  $('.cq-character').hidden = view !== 'character';
  all('.cq-hpnumber').forEach(e =>
    e.closest('.cq-overlaystats')
      ? setHTML(e, fmt(s.hp) + '<em> / ' + fmt(hp) + '</em>')
      : setText(e, fmt(s.hp) + ' / ' + hp)
  );
  all('.cq-totalxp').forEach(e => setText(e, fmt(s.xp)));
  all('.cq-nextxp').forEach(e => setText(e, fmt(remaining) + ' XP'));
  $('.cq-hpfill').style.width = Math.max(0, (s.hp / hp) * 100) + '%';
  $('.cq-xpmeter i').style.width = ((s.xp - threshold(L)) / cost(L)) * 100 + '%';
  setText($('.cq-player .cq-windowtitle .cq-gold'), 'LV ' + L);
  setStat('attack', '+' + staminaBonusPercent(L) + '%');
  const companion = spindleFor(s);
  setStat('companion', companion.joined ? 'SPINDLE · DIVES + FINDS' : 'NOT MET YET (CH 2, MI 12)');
  setStat('potions', companion.potions + ' / 3');
  const drink = $('#cq-drink-potion');
  if (drink) drink.disabled = running || !!s.battle || companion.potions <= 0 || s.hp >= maxHP();
  setText($('.cq-characterhead .cq-gold'), L);
  setStat('to-next-label', 'To Level ' + (L + 1));
  setStat(
    'chapter-name',
    s.chapter + ' · ' + (chapterInfo(Math.min(s.chapter, 10))?.title || 'ALL CHAPTERS CLEARED')
  );
  setStat('chapter-distance', s.miles.toFixed(1) + ' / ' + chapterLength() + ' MI');
  setStat('next-boss', s.boss?.name || makeBattle('boss', { chapter: Math.min(s.chapter, 10) }).name);
  setStat('ftp', riderFTP(s) + ' W' + (s.rider ? '' : ' · SET UP'));
  setStat('wkg', s.rider?.weightKg ? (riderFTP(s) / s.rider.weightKg).toFixed(1) + ' W/KG' : '— W/KG');
  setStat('save-location', cloud?.enabled ? 'THIS DEVICE + CLOUD' : 'THIS DEVICE');
  setText($('.cq-statuslabel'), modeName());
  setHTML(
    $('.cq-topline>span'),
    '<span class="cq-gold">' +
      (s.mode !== 'adventure' ? modeName() : 'CHAPTER ' + s.chapter) +
      '</span> &nbsp; ' +
      (chapterInfo(Math.min(s.chapter, 10))?.title || 'ALL CHAPTERS CLEARED')
  );
  $('.cq-game').dataset.chapter = String(Math.min(s.chapter, CHAPTER_COUNT));
  setHTML($('.cq-mileage'), s.miles.toFixed(1) + ' <span>/ ' + chapterLength() + ' MI</span>');
  $('.cq-chaptermeter i').style.width = s.miles + '%';
  setText(
    $('.cq-chapterhint'),
    s.mode !== 'adventure'
      ? modeName().charAt(0) + modeName().slice(1).toLowerCase() + ': chapter progress paused.'
      : (chapterLength() - s.miles).toFixed(1) +
          ' miles to the chapter boss.' +
          (nextInn(s.chapter, s.miles)
            ? ' Next inn: ' +
              nextInn(s.chapter, s.miles).name +
              ' in ' +
              (nextInn(s.chapter, s.miles).mile - s.miles).toFixed(1) +
              ' mi.'
            : '')
  );
  setText($('.cq-bossname>b'), s.boss?.name || makeBattle('boss', { chapter: Math.min(s.chapter, 10) }).name);
  setText(
    $('.cq-bossname>span'),
    s.mode !== 'adventure'
      ? 'Adventure only'
      : s.miles >= chapterLength()
        ? 'Ready to challenge'
        : 'Not yet reached'
  );
  $('.cq-bossname').hidden = s.mode !== 'adventure' || s.chapter > CHAPTER_COUNT;
  setText(
    $('.cq-modehint'),
    s.mode !== 'adventure'
      ? s.mode === 'workout'
        ? 'WORKOUT · Ride the intervals for XP. No monsters.'
        : 'FREEROAM · Earn XP and levels without chapter progression.'
      : 'ADVENTURE · Complete the chapter route.'
  );
  all('[data-mode]').forEach(b => b.classList.toggle('cq-active', b.dataset.mode === s.mode));
  setText($('#pedal'), running ? 'Pause pedaling' : 'Begin Adventure');
  setText($('.cq-message'), message);
  renderRideReadouts(session, L, remaining);
  const html = eventMarkup();
  if (html !== previousEvent) {
    patchMarkup($('.cq-event'), html);
    previousEvent = html;
  }
  renderHud(session, L, remaining);
  draw();
  syncFreeroamPicker();
  questBaseline?.sync();
  if (view === 'overlay') fitOverlayNumbers($('.cq-overlay'));
  syncFloating();
}
// ---- Ride HUD (ride-hud.js) --------------------------------------------------------
// The ride page is always the big-number HUD: ROAD while exploring, COCKPIT during encounters,
// rewards and level-ups. MENU opens 01 SETUP (route, devices, character, all on one screen, as
// in Spindlkin); the ride keeps going, and ▶ RIDE or 02 RIDE comes back to the HUD.
const hud = mountRideHud(root, {
  onMenu: () => {
    view = 'ride';
    questBaseline?.setPage('route');
    questBaseline?.sync();
    render();
  },
  // START RIDE begins right away; without a trainer it opens the devices page instead.
  onStart: () => parentSend({ type: live.connected ? 'start' : 'toggle' }),
  onOverlay: () => openFloating(),
  // SAVE & QUIT ends the ride and opens the ride summary (same as the classic button).
  onQuit: () => {
    introView?.close();
    introView = null;
    parentSend({ type: 'finish' });
  }
});
// Ride highlights: screenshots of the ride display at the ride's big moments (highlights.js).
const highlights = createHighlights({
  getElement: () => hud.element,
  getRide: () => (running && s.session && !s.session.completed ? s.session.id : null),
  loadCapture: async () => (await import('/api/cycle-quest?asset=summary-capture.js')).default
});
const HIGHLIGHT_ROAD_EVERY = 12 * 60 * 1000,
  HIGHLIGHT_BATTLE_EVERY = 6 * 60 * 1000;
function battleKey(b) {
  return b.name + '|' + b.max;
}
// Called on every ride-display update: queues a shot when the screen is worth one.
function highlightMoments(encounter) {
  if (!running || !s.session || s.session.completed) return;
  const b = s.battle;
  if (b) {
    const key = battleKey(b),
      t = fightSeconds();
    if (b.kind === 'summit')
      highlights.moment('summit', 'SUMMIT BOSS \xB7 ' + b.name, {
        delay: 1100,
        key: 'intro|' + key,
        still: () => !!s.battle && battleKey(s.battle) === key
      });
    else if (b.kind === 'boss' && t >= 4)
      highlights.moment('boss', 'CHAPTER BOSS \xB7 ' + b.name, {
        key: 'boss|' + key,
        still: () => !!s.battle
      });
    else if (b.kind === 'enemy' && t >= 6)
      highlights.moment('battle', enemyTitle(b), {
        key: 'battle|' + key,
        cooldown: HIGHLIGHT_BATTLE_EVERY,
        still: () => !!s.battle
      });
    const meter = fieldMeterValue(b);
    if (meter && meter.pct !== null && meter.pct >= 60)
      highlights.moment('brace', meter.label + ' ' + meter.pct + '% \xB7 ' + b.name, {
        key: 'brace|' + key + '|' + (b.round || 0),
        still: () => !!s.battle
      });
  } else if (s.reward && s.pendingReward?.stats) {
    const st = s.pendingReward.stats;
    highlights.moment(
      'victory',
      'VICTORY \xB7 ' +
        (st.kind === 'enemy' ? (st.enemies > 1 ? st.enemies + ' ENEMIES' : 'ENEMY') : st.name),
      {
        delay: 2600,
        key: 'victory|' + st.kind + '|' + st.name + '|' + st.seconds + '|' + s.pendingReward.xp,
        cooldown: st.kind === 'enemy' ? HIGHLIGHT_BATTLE_EVERY : 0,
        still: () => !!s.reward
      }
    );
  } else if (levelUp) {
    highlights.moment('levelup', 'LEVEL UP \xB7 LV ' + level(), {
      delay: 1500,
      key: 'level|' + level(),
      still: () => !!levelUp
    });
  } else if (!encounter && storyScene && !storyScene.result) {
    const id = storyScene.id;
    highlights.moment('story', sceneById(id)?.title || 'STORY', {
      delay: 2500,
      key: 'story|' + id,
      still: () => storyScene?.id === id && !s.battle
    });
  } else if (!encounter && !storyScene && s.rideSeconds - (s.session.startSeconds || 0) > 300) {
    highlights.moment('road', s.mode === 'adventure' ? 'ON THE ROAD \xB7 CH ' + s.chapter : 'ON THE ROAD', {
      cooldown: HIGHLIGHT_ROAD_EVERY,
      still: () => !s.battle && !s.reward && !storyScene
    });
  }
}
// ---- The road (Spindlkin's side-view pixel road) -------------------------------------
// Drawn at up to 30 fps while the ride display shows the road. One world pixel is a whole
// number of screen pixels; the canvas is cropped to the box, with the road about 78% of
// the way down. The rider glides along at the current speed between telemetry updates.
const roadHost = hud.element.querySelector('.cq-hud-roadart'),
  roadWorld = roadHost.querySelector('.cq-hud-roadworld'),
  roadSprites = roadHost.querySelector('.cq-hud-roadsprites'),
  road = new RoadRenderer(roadWorld, roadSprites, roadAssetUrl);
let roadShown = null,
  roadDrawn = 0,
  roadLast = 0,
  roadDue = 0,
  roadFit = '',
  roadRiderFraction = 0.27;
// The road scene's top --road-sky design px are sky over the old top band: the road is
// fitted to the part below it, so it stays where it was, and the setting's sky picture
// (sky.png, whose window rows start at row 70) continues upward behind POWER and HEART RATE.
const ROAD_SKY_TOP = { coast: '#3f8fd0', desert: '#5d9fd6', forest: '#4f98ad', mountain: '#4f7cc4' };
function fitRoad() {
  const rect = roadHost.getBoundingClientRect();
  if (!rect.width || !roadHost.offsetWidth) return;
  const k = rect.width / roadHost.offsetWidth,
    sky = (parseFloat(getComputedStyle(roadHost).getPropertyValue('--road-sky')) || 0) * k,
    height = Math.max(1, rect.height - sky),
    scale = Math.max(1, Math.ceil(rect.width / 640 - 0.01), Math.ceil(height / 240 - 0.01));
  const top = sky + Math.min(0, Math.max(height - 240 * scale, Math.round(height * 0.78) - 172 * scale));
  const biome = roadBiome();
  const key = [rect.width, rect.height, scale, biome].join('|');
  if (key === roadFit) return;
  roadFit = key;
  for (const c of [roadWorld, roadSprites]) {
    c.style.width = (640 * scale) / k + 'px';
    c.style.height = (240 * scale) / k + 'px';
    c.style.top = top / k + 'px';
  }
  roadHost.style.setProperty('--road-sky-top', ROAD_SKY_TOP[biome] || '#3f8fd0');
  roadHost.style.setProperty('--road-sky-art', "url('" + roadAssetUrl('road/' + biome + '/sky.png') + "')");
  roadHost.style.backgroundSize = (580 * scale) / k + 'px ' + (430 * scale) / k + 'px';
  roadHost.style.backgroundPosition = '0 ' + (top - 70 * scale) / k + 'px';
  roadRiderFraction = ((ROAD_RIDER.x / ROAD_RIDER.width) * 640 * scale) / rect.width;
}
// The courier's backpack (chapter 1 story, "THE COURIER'S BACKPACK") stays on the rider from
// that scene on, and in any later chapter.
function riderHasPack() {
  return !!storyFor(s).seen?.['1-the-courier-s-satchel'] || (s.chapter || 1) > 1;
}
// The battlefield's cyclist: the same sprite, pedaling at the rider's cadence while fighting.
let fieldCrank = 0,
  fieldWheel = 0,
  fieldLast = 0;
function fieldFrame(t) {
  const dt = Math.min(0.25, Math.max(0, (t - (fieldLast || t)) / 1000));
  fieldLast = t;
  const canvas = hud.element.querySelector('.cq-fld-cyclist');
  if (!canvas) return;
  const cadence = running ? Number(live.cadence) || 0 : 0,
    speed = running ? (Number(live.speed) || 0) * (METERS_PER_MILE / 3600) : 0;
  fieldCrank += (cadence / 60) * Math.PI * 2 * dt;
  fieldWheel += (speed / 0.34) * dt;
  drawCyclist(canvas, fieldCrank, fieldWheel, undefined, riderHasPack());
}
// How many times faster than real life the explore road scrolls (looks only).
const ROAD_SPEED_SCALE = 2.5;
function roadFrame(t) {
  requestAnimationFrame(roadFrame);
  const el = hud.element;
  if (!el.hidden && el.dataset.mode === 'cockpit' && !document.hidden) {
    if (t >= roadDue) {
      roadDue = t + 33;
      fieldFrame(t);
    }
    roadLast = t;
    return;
  }
  fieldLast = t;
  if (el.hidden || el.dataset.mode !== 'road' || document.hidden || !s.route) {
    roadLast = t;
    return;
  }
  if (t < roadDue) return;
  roadDue = t + 33;
  const dt = Math.min(0.25, Math.max(0, (t - (roadLast || t)) / 1000));
  roadLast = t;
  const rr = roadRoute();
  if (!rr) return;
  road.setSeed(Math.round(s.route.distance) ^ (s.chapter || 1));
  const actual = Math.max(0, (s.routeMiles || 0) * METERS_PER_MILE - (s.route.windowStart || 0)),
    speed = running ? (Number(live.speed) || 0) * (METERS_PER_MILE / 3600) : 0;
  // Snap to the real position after any time away from the road (a battle, a menu, a hidden
  // tab), so the rider never races to catch up; glide only between telemetry updates.
  if (roadShown === null || t - roadDrawn > 300 || Math.abs(actual - roadShown) > 200) roadShown = actual;
  else roadShown += speed * dt + (actual - roadShown) * Math.min(1, dt * 0.8);
  roadDrawn = t;
  fitRoad();
  road.render({
    route: rr.shape,
    riderMeters: roadShown,
    dt,
    cadenceRpm: running ? Number(live.cadence) || 0 : 0,
    speedMps: speed,
    verticalExaggeration: 5,
    pack: riderHasPack(),
    // The road scrolls faster than real life so riding feels quick; miles, grade and the
    // rider's place on the route stay exact (road-view.js → speedScale).
    speedScale: ROAD_SPEED_SCALE
  });
}
requestAnimationFrame(roadFrame);
// Fight clock for the cockpit's TIME tile.
let fightClock = { battle: null, start: 0 };
function fightSeconds() {
  if (!s.battle) return 0;
  if (fightClock.battle !== s.battle.name + '|' + s.battle.max) {
    fightClock = { battle: s.battle.name + '|' + s.battle.max, start: s.rideSeconds };
  }
  return Math.max(0, s.rideSeconds - fightClock.start);
}
// Where the rider line sits across the ride display's profile (0–1), for the iris wipe.
function hudRiderFraction() {
  return roadRiderFraction;
}
// Pedaling alone also starts the ride: whenever the ride page is open with a connected
// trainer and no ride running, ask the app to start the ride as soon as the rider pedals.
let hudArmed = false;
const unit = (value, suffix) => value + '<em> ' + suffix + '</em>';
// Enemy cards, one per living enemy. The first is the one you are fighting (gold frame);
// the rest wait their turn.
// Enemy cards, top to bottom: sprite (when the monster has art), name, HP bar with the HP
// inside it, all centered. Twins in a pack are lettered (WOLF A, WOLF B) in a stable order.
// Every living enemy with its level, lettered when a name repeats ("CRAB A LV 3 · CRAB B LV 3").
function enemyTitle(b) {
  if (b.form === 'horde')
    return b.name + ' \xB7 ' + b.enemies.filter(e => e.hp > 0).length + ' LEFT \xB7 LV ' + (b.level || 1);
  const all = Array.isArray(b.enemies) && b.enemies.length ? b.enemies : [b];
  const counts = new Map();
  for (const e of all) counts.set(e.name, (counts.get(e.name) || 0) + 1);
  const seen = new Map();
  const living = [];
  for (const e of all) {
    const n = seen.get(e.name) || 0;
    seen.set(e.name, n + 1);
    if (e.hp > 0)
      living.push(
        e.name + (counts.get(e.name) > 1 ? ' ' + 'ABC'[n] : '') + ' LV ' + (e.level || b.level || 1)
      );
  }
  if (!living.length) return b.name + ' LV ' + (b.level || 1);
  return living.join(' \xB7 ');
}
// Recolored monster art (monsters.js → RECOLORS): the borrowed sprite is redrawn once in its
// new colours and kept as a data URL; until it is ready the borrowed sprite shows as drawn.
const recolored = new Map();
function recoloredArt(art) {
  if (!art?.recolor) return art;
  const done = recolored.get(art.key);
  if (done) return done === 'pending' ? art : { ...art, url: done };
  recolored.set(art.key, 'pending');
  const img = new Image();
  img.onload = () => {
    try {
      const c = document.createElement('canvas');
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const g = c.getContext('2d', { willReadFrequently: true });
      g.drawImage(img, 0, 0);
      const data = g.getImageData(0, 0, c.width, c.height);
      recolorPixels(data.data, art.recolor);
      g.putImageData(data, 0, 0);
      recolored.set(art.key, c.toDataURL('image/png'));
      render();
    } catch {
      recolored.delete(art.key);
    }
  };
  img.src = art.url;
  return art;
}
function recolorPixels(px, { palette, colorize, shift }) {
  const swaps = new Map(
    Object.entries(palette || {}).map(([a, b]) => [
      a.toLowerCase(),
      b
        .replace('#', '')
        .match(/../g)
        .map(h => parseInt(h, 16))
    ])
  );
  for (let i = 0; i < px.length; i += 4) {
    if (!px[i + 3]) continue;
    const hex = '#' + [px[i], px[i + 1], px[i + 2]].map(v => v.toString(16).padStart(2, '0')).join('');
    const swap = swaps.get(hex);
    if (swap) {
      [px[i], px[i + 1], px[i + 2]] = swap;
      continue;
    }
    if (!colorize && !shift) continue;
    let [h, sat, l] = rgbToHsl(px[i], px[i + 1], px[i + 2]);
    if (colorize) {
      h = colorize.hue / 360;
      sat = colorize.sat;
      l += colorize.light || 0;
    }
    if (shift) {
      h = (((h + (shift.hue || 0) / 360) % 1) + 1) % 1;
      sat *= shift.sat ?? 1;
      l += shift.light || 0;
    }
    [px[i], px[i + 1], px[i + 2]] = hslToRgb(h, Math.max(0, Math.min(1, sat)), Math.max(0, Math.min(1, l)));
  }
}
function rgbToHsl(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b),
    l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min,
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, s, l];
}
function hslToRgb(h, s, l) {
  if (!s) return [l, l, l].map(v => Math.round(v * 255));
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s,
    p = 2 * l - q;
  const f = t => {
    t = ((t % 1) + 1) % 1;
    return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p;
  };
  return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map(v => Math.round(v * 255));
}
function hudEnemyCards(b) {
  const all = Array.isArray(b.enemies) ? b.enemies : [{ ...b, id: b.monsterId }];
  const counts = new Map();
  for (const e of all) counts.set(e.name, (counts.get(e.name) || 0) + 1);
  const seen = new Map();
  const named = all.map(e => {
    const n = seen.get(e.name) || 0;
    seen.set(e.name, n + 1);
    return { e, label: e.name + (counts.get(e.name) > 1 ? ' ' + 'ABC'[n] : '') };
  });
  const living = named.filter(x => x.e.hp > 0);
  return living
    .map(({ e, label }, i) => {
      const art = recoloredArt(monsterArt(e.id || e.monsterId)),
        pct = Math.max(0, Math.min(100, (e.hp / e.max) * 100));
      return (
        '<div class="cq-hud-enemy ' +
        (i === 0 ? 'cq-hud-active' : 'cq-hud-waiting') +
        (art ? '' : ' cq-hud-noart') +
        '" style="--enemy-health:' +
        healthColor(e.hp, e.max) +
        '">' +
        (art
          ? '<div class="cq-hud-enemyart"><img src="' +
            safeText(art.url) +
            '" alt="" width="' +
            art.width * 2 +
            '" height="' +
            art.height * 2 +
            '" style="--art-h:' +
            art.height +
            '"></div>'
          : '') +
        '<div class="cq-hud-enemyname">' +
        safeText(label) +
        ' \xB7 LV ' +
        safeText(e.level || b.level || 1) +
        '</div><div class="cq-hud-enemybar" role="img" aria-label="' +
        safeText(label) +
        ' health ' +
        Math.round(pct) +
        ' percent"><i style="width:' +
        pct.toFixed(1) +
        '%"></i><span>' +
        fmt(e.hp) +
        ' HP</span></div></div>'
      );
    })
    .join('');
}
// 3/4 battle field (test build): a 320 × 120 native-pixel battlefield like Final Fantasy 6.
// The rider (a black placeholder box) stands on the left facing right; enemies stand on the
// right at their real size (monsters.js → size), with their art when it exists and a black
// box with their name and size when it does not. Slots follow the group's original order,
// so a fallen enemy leaves its place empty. Positions are [center x, feet y] in native px.
const FIELD_SLOTS = {
  1: [[225, 104]],
  2: [
    [196, 106],
    [268, 68]
  ],
  3: [
    [192, 83],
    [269, 56],
    [269, 110]
  ]
};
// Chapter battlefield art, 120 px tall: 320 wide, or wider (up to 384) with the extra drawn
// as side bleed that shows on screens wider than 16:9 instead of repeating the picture. The
// middle 320 px is always on screen; the sky colour fills the screen above it. Chapters
// without their own art keep the plain sky and grass.
const BATTLE_BACKGROUNDS = { 1: { file: 'battle-bg-ch1.png', width: 320, sky: '#85fcff' } };
function battleChapter() {
  const chapter =
    s.mode === 'adventure'
      ? s.chapter
      : Number(s.freeroamChapter) >= 1
        ? Math.floor(s.freeroamChapter)
        : s.chapter || 1;
  return Math.min(10, Math.max(1, chapter || 1));
}
// Summit hordes: up to 8 small or 5 medium monsters in staggered rows, front row first (the
// one fighting you), each nudged a little so the pack doesn't look like a grid.
const HORDE_SLOTS = {
  small: [
    [205, 112],
    [250, 112],
    [182, 86],
    [227, 86],
    [272, 86],
    [205, 60],
    [250, 60],
    [295, 60]
  ],
  medium: [
    [200, 112],
    [272, 112],
    [236, 85],
    [200, 58],
    [272, 58]
  ]
};
function hordeSlots(n) {
  const list = n > HORDE_SLOTS.medium.length ? HORDE_SLOTS.small : HORDE_SLOTS.medium;
  return list.map(([x, feet], i) => [x + ((i * 37) % 7) - 3, feet + ((i * 53) % 5) - 2]);
}
// How fast an enraged boss flashes: 1 (slow) to 5 (frantic). It speeds up as its health runs
// out, and also every 2 minutes it stays enraged, whichever is faster.
function enrageLevel(b) {
  const p = b.max > 0 ? b.hp / b.max : 1;
  const byHealth = p > 0.5 ? 1 : p > 0.3 ? 2 : p > 0.15 ? 3 : p > 0.05 ? 4 : 5;
  const enragedFor = Math.max(0, (Number(b.mech?.t) || 0) - BOSS_RULES.enrageAfter);
  return Math.min(5, Math.max(byHealth, 1 + Math.floor(enragedFor / 120)));
}
function hudField(b) {
  const all = Array.isArray(b.enemies) ? b.enemies : [{ ...b, id: b.monsterId }];
  const boss = b.kind !== 'enemy',
    horde = b.form === 'horde',
    alpha = b.form === 'alpha' ? b.alpha : null;
  const slots = horde ? hordeSlots(all.length) : FIELD_SLOTS[Math.min(3, all.length)] || FIELD_SLOTS[1],
    bg = BATTLE_BACKGROUNDS[battleChapter()];
  const counts = new Map();
  for (const e of all) counts.set(e.name, (counts.get(e.name) || 0) + 1);
  const seen = new Map();
  const active = all.findIndex(e => e.hp > 0);
  const foes = all
    .map((e, i) => {
      const n = seen.get(e.name) || 0;
      seen.set(e.name, n + 1);
      if (!(e.hp > 0)) return '';
      const id = e.id || e.monsterId,
        size = monsterSize(id, boss && !horde && !alpha),
        // An alpha is its monster at twice the size, in boss colours.
        [w, h] = alpha ? size.map(v => v * (alpha.scale || 2)) : size,
        drawn = monsterArt(id),
        art = recoloredArt(
          alpha && drawn
            ? { ...drawn, recolor: alpha, key: 'alpha:' + id + ':' + JSON.stringify(alpha) }
            : drawn
        ),
        flies = monsterFlies(id);
      let [x, feet] = slots[i] || slots[0];
      if (all.length === 1) feet = h > 80 ? 113 : feet;
      // Keep every enemy inside the field: right edge by x 316, top at y 2 or lower.
      x = Math.min(x, 316 - w / 2);
      const lift = flies ? (h > 80 ? 3 : 6) : 0;
      feet = Math.max(feet, h + lift + 2);
      const label = e.name + (counts.get(e.name) > 1 ? ' ' + 'ABC'[n] : '');
      const pct = Math.max(0, Math.min(100, (e.hp / e.max) * 100));
      // Stagger bar under the HP of the enemy being fought (yellow, drains over FTP).
      const canStagger = b.kind !== 'boss' && i === active && techUnlocks(level()).stagger,
        stag = e.stagger || { bar: 100, left: 0 },
        stagPct = stag.left > 0 ? (stag.left / STAGGER.seconds) * 100 : stag.bar;
      return [
        feet,
        '<div class="cq-fld-foe' +
          (i === active ? ' cq-fld-active' : '') +
          (canStagger && stag.left > 0 ? ' cq-fld-staggered' : '') +
          (canStagger && isWindingUp(e) ? ' cq-fld-windingup' : '') +
          (flies ? ' cq-fld-fly' : '') +
          '" style="--x:' +
          x +
          ';--feet:' +
          feet +
          ';--w:' +
          w +
          ';--h:' +
          h +
          ';--lift:' +
          lift +
          ';--delay:' +
          (-0.8 * i).toFixed(1) +
          's;--enemy-health:' +
          healthColor(e.hp, e.max) +
          '">' +
          (flies ? '<i class="cq-fld-shadow"></i>' : '') +
          '<div class="cq-fld-body">' +
          (art
            ? '<img src="' +
              safeText(art.url) +
              '" alt="" width="' +
              art.width +
              '" height="' +
              art.height +
              '">' +
              // Enrage flash: the sprite's own shape filled with orange (ride-hud.css).
              '<i class="cq-fld-tint" style="--art:url(\'' +
              safeText(art.url) +
              '\')"></i>'
            : '<span class="cq-fld-box"><b>' +
              safeText(label) +
              '</b><small>' +
              w +
              '\xD7' +
              h +
              '</small></span>') +
          '</div>' +
          '<div class="cq-fld-hp" role="img" aria-label="' +
          safeText(label) +
          ' health ' +
          Math.round(pct) +
          ' percent"><i style="width:' +
          pct.toFixed(1) +
          '%"></i></div>' +
          (canStagger
            ? '<div class="cq-fld-stag' +
              (stag.left > 0 ? ' cq-fld-stag-on' : '') +
              '" role="img" aria-label="Stagger ' +
              Math.round(stagPct) +
              ' percent"><i style="width:' +
              Math.max(0, Math.min(100, stagPct)).toFixed(1) +
              '%"></i></div>'
            : '') +
          '</div>'
      ];
    })
    .filter(Boolean)
    // Back rows first, so the front rows stand in front of them.
    .sort((a, c) => a[0] - c[0])
    .map(f => f[1])
    .join('');
  // A horde shares one HP bar, in the top right of the field.
  const hordeBar = horde
    ? '<div class="cq-fld-hordebar" role="img" aria-label="' +
      safeText(b.name) +
      ' health ' +
      Math.round((b.hp / b.max) * 100) +
      ' percent"><i style="width:' +
      Math.max(0, Math.min(100, (b.hp / b.max) * 100)).toFixed(1) +
      '%"></i></div>'
    : '';
  // Boss phase on the field (a flashing red outline while bracing, yellow while staggered,
  // and an orange flash while enraged that speeds up as the boss's health runs out).
  const tone = boss ? phaseTone(b) : '';
  const phase = boss
    ? ' data-phase="' +
      safeText(tone) +
      '"' +
      (tone === 'enrage' ? ' data-enrage="' + enrageLevel(b) + '"' : '')
    : '';
  return (
    (bg
      ? '<div class="cq-fld cq-fld-art"' +
        phase +
        ' style="--fld-bgw:' +
        (bg.width || 320) +
        ';--fld-sky:' +
        bg.sky +
        ";--fld-bg:url('" +
        safeText(roadAssetUrl(bg.file)) +
        '\')"><div class="cq-fld-sky"></div><div class="cq-fld-backdrop"></div>'
      : '<div class="cq-fld"' + phase + '><div class="cq-fld-sky"></div>') +
    // Spindlkin's cyclist (road-view.js), pedaling at the rider's cadence (roadFrame).
    '<div class="cq-fld-rider"><canvas class="cq-fld-cyclist" width="34" height="32"></canvas></div>' +
    partyMarkup() +
    fieldMeter(b) +
    foes +
    hordeBar +
    fieldIntro(b) +
    '</div>'
  );
}
// The party on the battlefield: Maren behind the rider, Dame Tamsin in front. Each shows its
// art when drawn (PARTY_ART) and a black box with the name until then.
const PARTY_ART = {};
function partyMarkup() {
  const party = currentParty();
  return ['healer', 'knight']
    .filter(role => party[role])
    .map(role => {
      const art = PARTY_ART[role],
        name = PARTY[role].name.split(' ').at(-1);
      return (
        '<div class="cq-fld-ally cq-fld-' +
        role +
        '" title="' +
        safeText(PARTY[role].name) +
        '">' +
        (art
          ? '<img src="' + safeText(roadAssetUrl(art)) + '" alt="' + safeText(PARTY[role].name) + '">'
          : '<span class="cq-fld-box"><b>' + safeText(name) + '</b></span>') +
        '</div>'
      );
    })
    .join('');
}
// Brace meter over the rider: how much of a summit boss's brace (or a chapter boss's timed
// effort) has been held so far, as a percentage.
function fieldMeter(b) {
  const m = fieldMeterValue(b);
  if (!m) return '';
  const { label, pct } = m,
    tone = pct === null ? 'wait' : pct >= 80 ? 'good' : pct >= 50 ? 'ok' : 'low';
  return (
    '<div class="cq-fld-meter cq-fld-meter-' +
    tone +
    '"><small>' +
    safeText(label) +
    '</small>' +
    (pct === null ? '' : '<b>' + pct + '%</b><i><u style="width:' + pct + '%"></u></i>') +
    '</div>'
  );
}
function fieldMeterValue(b) {
  let label = '',
    share = null;
  if (b.kind === 'summit') {
    const p = bossPhase(b);
    if (p.phase === 'brace') {
      label = p.grace ? 'EASE DOWN' : 'BRACED';
      share = p.grace ? null : p.braceShare;
    }
  } else if (b.kind === 'boss') {
    const v = chapterBossView(b, riderFTP(s));
    if (v.tone === 'brace' && Number.isFinite(v.meter)) {
      label = v.meterLabel;
      share = v.meter;
    }
  }
  if (!label) return null;
  return { label, pct: share === null ? null : Math.round(Math.max(0, Math.min(1, share)) * 100) };
}
// SUMMIT BOSS title card: flashes over the field for the first 3 seconds of a summit fight.
let introSeen = { key: '', at: 0 };
function fieldIntro(b) {
  if (b.kind !== 'summit') return '';
  const key = b.name + '|' + b.max;
  if (introSeen.key !== key) introSeen = { key, at: performance.now() };
  if (performance.now() - introSeen.at > 6000) return '';
  return (
    '<div class="cq-fld-intro" aria-hidden="true"><strong>SUMMIT BOSS</strong><span>' +
    safeText(b.name) +
    ' \xB7 LV ' +
    safeText(b.level || 1) +
    '</span></div>'
  );
}
// Victory screen over the battlefield: fight time, enemies defeated, XP gained with the bar
// filling from where it was, and the HP the win healed.
function hudVictoryField(r) {
  const st = r.stats,
    bg = BATTLE_BACKGROUNDS[battleChapter()];
  const row = (label, value) => '<div><dt>' + label + '</dt><dd>' + value + '</dd></div>';
  const phase = ''; // the fight is over: no phase outline on the victory screen
  return (
    (bg
      ? '<div class="cq-fld cq-fld-art"' +
        phase +
        ' style="--fld-bgw:' +
        (bg.width || 320) +
        ';--fld-sky:' +
        bg.sky +
        ";--fld-bg:url('" +
        safeText(roadAssetUrl(bg.file)) +
        '\')"><div class="cq-fld-sky"></div><div class="cq-fld-backdrop"></div>'
      : '<div class="cq-fld"' + phase + '><div class="cq-fld-sky"></div>') +
    '<div class="cq-fld-rider"><canvas class="cq-fld-cyclist" width="34" height="32"></canvas></div>' +
    '<section class="cq-fld-results"><h3>VICTORY!</h3><dl>' +
    row('BATTLE TIME', phaseClock(st.seconds)) +
    row(st.enemies > 1 ? 'ENEMIES DEFEATED' : 'ENEMY DEFEATED', fmt(st.enemies)) +
    row('XP GAINED', '+' + fmt(r.xp)) +
    '<div class="cq-fld-xprow"><span>LV ' +
    safeText(st.level) +
    '</span><div class="cq-fld-xpbar" style="--xp-from:' +
    st.xpFrom +
    '%;--xp-to:' +
    st.xpTo +
    '%"><i></i></div>' +
    (st.levelUp ? '<b>LEVEL UP!</b>' : '') +
    '</div>' +
    row('HP RESTORED', '+' + fmt(st.healed || 0)) +
    '</dl><div class="cq-fld-bonus">' +
    rewardButtons(r) +
    '</div></section></div>'
  );
}
// Crit and exhaustion notes for the prompt band (the power tile already shows % FTP).
function hudEffortNotes(effort) {
  const crit = critBonus(effort);
  return (
    (crit > 0 ? 'CRIT +' + Math.round(crit * 100) + '% \xB7 ' : '') +
    (isExhausted(s.stamina)
      ? 'EXHAUSTED \u2212' + Math.round((1 - STAMINA.exhaustedDamage) * 100) + '% \xB7 '
      : '')
  );
}
const heavyWatts = () => Math.round(riderFTP(s) * HEAVY.breakEffort);
// The enemy being fought, if it can be staggered (random enemies and summit bosses).
function staggerTarget(b) {
  if (!b || b.kind === 'boss') return null;
  return Array.isArray(b.enemies) ? b.enemies.find(e => e.hp > 0) || null : b;
}
function hudPrompt(b) {
  const foe = staggerTarget(b);
  if (isWindingUp(foe)) {
    const pushing = effortShare(displayedPower(), riderFTP(s)) >= HEAVY.breakEffort;
    return {
      big: 'HEAVY HIT IN ' + Math.ceil(foe.heavy.warn),
      small: pushing ? 'KEEP SURGING!' : 'SURGE OVER ' + heavyWatts() + ' W!',
      countdown: '',
      state: 'windup'
    };
  }
  if (isStaggered(foe)) {
    // The countdown leaves no room for the word, so it goes in the small line instead.
    return {
      big: 'STAGGERED!',
      small: Math.ceil(foe.stagger.left) + 's \xB7 \xD7' + STAGGER.damage + ' DMG \xB7 NO HITS',
      countdown: '',
      state: 'counter'
    };
  }
  const watts = displayedPower(),
    effort = effortShare(watts, riderFTP(s)),
    damage = fmt(
      riderDamagePerSecond(watts, riderFTP(s), { crit: techUnlocks(level()).crit }) *
        staminaDamageMultiplier(s.stamina) *
        phaseDamageFactor(b)
    ),
    lost = phaseAttack(b).toFixed(2) + ' HP LOST / SEC';
  if (b.kind === 'enemy')
    return {
      big: damage + ' DMG / SEC',
      small: hudEffortNotes(effort) + lost,
      countdown: '',
      state: critBonus(effort) > 0 ? 'crit' : ''
    };
  if (b.kind === 'boss') {
    const v = chapterBossView(b, riderFTP(s));
    return {
      big: v.big,
      small: damage + ' DMG / SEC \xB7 ' + v.small,
      countdown: '',
      state: {
        attack: critBonus(effort) > 0 ? 'crit' : '',
        windup: 'windup',
        brace: 'brace',
        counter: 'counter',
        enrage: 'enrage'
      }[v.tone]
    };
  }
  const p = bossPhase(b);
  let out;
  if (p.phase === 'brace')
    out = {
      big: 'BRACE',
      small: p.grace
        ? 'EASE DOWN NOW'
        : Math.round(p.braceShare * 100) + '% HELD \xB7 BIG HIT ' + fmt(p.bigHit) + ' HP',
      countdown: phaseClock(p.secondsLeft),
      state: 'brace'
    };
  else if (p.phase === 'counter')
    out = {
      big: p.counterLanded ? 'COUNTER \xD72' : 'NO OPENING',
      small: damage + ' DMG / SEC \xB7 ' + hudEffortNotes(effort) + lost,
      countdown: phaseClock(p.secondsLeft),
      state: p.counterLanded ? 'counter' : ''
    };
  else if (p.phase === 'enrage')
    out = {
      big: 'ENRAGED',
      small: damage + ' DMG / SEC \xB7 NO MORE BRACES',
      countdown: '',
      state: 'enrage'
    };
  else if (p.windup)
    out = {
      big: 'WIND-UP',
      small: 'EASE UNDER ' + braceWatts() + ' W TO BRACE',
      countdown: Math.ceil(p.secondsLeft) + 's',
      state: 'windup'
    };
  else
    out = {
      big: 'ATTACK',
      small: damage + ' DMG / SEC \xB7 BRACE IN',
      countdown: phaseClock(p.secondsLeft),
      state: critBonus(effort) > 0 ? 'crit' : ''
    };
  if (b.kind === 'summit' && p.phase !== 'brace' && b.stopped)
    out.small = 'RIDING AWAY IN ' + Math.ceil(BALANCE.summitEscapeSeconds - b.stopped) + 's';
  return out;
}
function renderHud(session, L, remaining) {
  const onRidePage = view === 'ride' && root.querySelector('.cq-game')?.dataset.cqPage === 'ride';
  const visible = onRidePage;
  const armable = onRidePage && live.connected && !running;
  if (armable && !hudArmed) parentSend({ type: 'arm' });
  hudArmed = armable;
  if (!visible) {
    hud.update(null);
    return;
  }
  const watts = displayedPower(),
    ftp = riderFTP(s),
    effortPct = Math.round(effortShare(watts, ftp) * 100),
    hpMax = maxHP(),
    stamina = Math.round(Number.isFinite(s.stamina) ? s.stamina : STAMINA.max),
    exhausted = isExhausted(s.stamina),
    adventure = s.mode === 'adventure' && s.chapter <= CHAPTER_COUNT,
    hr = Number(live.heartRate) > 0 ? safeText(live.heartRate) : '\u2014',
    bossWaiting = s.miles >= chapterLength() && s.mode === 'adventure' && s.chapter <= CHAPTER_COUNT,
    encounter = !!s.battle || s.reward || !!levelUp || warmupSeconds > 0 || bossWaiting;
  const text = {
    power: unit(watts, 'W'),
    'power-sub': effortPct + '% FTP',
    hr: unit(hr, 'BPM'),
    level: (adventure ? 'CH ' + s.chapter : modeName()) + ' \xB7 LV ' + L,
    'xp-left': fmt(remaining) + ' XP TO GO',
    'route-label': 'ROUTE',
    toast: performance.now() < roadsideNoticeUntil ? roadsideNotice : '',
    grade: currentGrade(),
    'boss-in':
      adventure && s.miles < chapterLength()
        ? 'BOSS IN ' + (chapterLength() - s.miles).toFixed(1) + ' MI'
        : '',
    'cq-hud-hp-value': fmt(s.hp) + '<em> / ' + fmt(hpMax) + '</em>',
    'cq-hud-hp-label': 'HP',
    'cq-hud-stamina-value': stamina + '<em> %</em>',
    'cq-hud-stamina-label': exhausted ? 'EXHAUSTED' : 'STAMINA',
    time: clock(session.seconds),
    distance: unit(session.miles.toFixed(1), 'MI'),
    gear: safeText(live.gear),
    cadence: unit(Math.round(live.cadence), 'RPM'),
    speed: unit(live.speed.toFixed(1), 'MPH'),
    'level-c': 'LV ' + L,
    'power-c': unit(watts, 'W'),
    target: effortPct + '% \xB7 GEAR ' + safeText(live.gear),
    effort: '',
    'hr-c': unit(hr, 'BPM'),
    'time-c': clock(session.seconds),
    'fight-time': s.battle ? 'FIGHT ' + phaseClock(fightSeconds()) : ''
  };
  text['start-label'] = !live.connected
    ? 'CONNECT TRAINER'
    : s.session && !s.session.completed
      ? 'RESUME RIDE'
      : 'START RIDE';
  text['start-hint'] = live.connected
    ? Number(live.cadence) >= 20 || displayedPower() >= 15
      ? 'Keep pedaling \u2014 starting\u2026'
      : 'or just start pedaling'
    : 'Connect your smart trainer to ride';
  const model = {
    riderFraction: hudRiderFraction(),
    idle: !running,
    mode: encounter ? 'cockpit' : 'road',
    text,
    fill: {
      xp: ((s.xp - threshold(L)) / cost(L)) * 100,
      'cq-hud-hp': (s.hp / hpMax) * 100,
      'cq-hud-stamina': stamina
    },
    aria: {
      xp: compactNumber(remaining) + ' XP to level ' + (L + 1),
      'cq-hud-hp': 'Health ' + fmt(s.hp) + ' of ' + fmt(hpMax),
      'cq-hud-stamina': 'Stamina ' + stamina + ' percent' + (exhausted ? ', exhausted' : '')
    },
    classes: {},
    blocks: {},
    exhausted,
    boss: !!s.battle && s.battle.kind !== 'enemy'
  };
  if (!encounter) {
    // Road view: the story box shows a scene, or the latest quiet/downhill line or find.
    const line = performance.now() < roadsideNoticeUntil ? roadsideNotice : '';
    model.blocks.story =
      storyMarkup(true) ||
      (line ? '<div class="cq-story cq-story-line"><p>' + safeText(line) + '</p></div>' : '');
    text.toast = '';
    workoutHud(model, text);
  }
  if (encounter) {
    const b = s.battle;
    if (b) {
      text.kind = b.mini
        ? 'MINI-BOSS'
        : { enemy: 'RANDOM ENCOUNTER', summit: 'SUMMIT BOSS', boss: 'CHAPTER BOSS' }[b.kind];
      text.title =
        enemyTitle(b) +
        (b.kind === 'boss' ? ' \xB7 ' + chapterBossView(b, riderFTP(s)).skill.toUpperCase() : '');
      const prompt = hudPrompt(b);
      text['prompt-big'] = prompt.big;
      text['prompt-small'] = running ? prompt.small : 'PAUSED \xB7 START PEDALING TO RESUME';
      text.countdown = prompt.countdown;
      model.classes.prompt = prompt.state;
      model.blocks.enemies = hudEnemyCards(b);
      model.blocks.field = hudField(b);
      const p = b.kind === 'summit' ? bossPhase(b) : null;
      if (b.kind === 'boss') {
        const v = chapterBossView(b, ftp);
        text.target = (v.grade ? 'GRADE ' + v.grade + '% \xB7 ' : '') + 'GEAR ' + safeText(live.gear);
      } else if (p?.phase === 'brace') {
        const ok = effortShare(watts, ftp) <= BOSS_FIGHT.braceEffort;
        text.target = 'UNDER ' + braceWatts() + ' W';
        text.effort = p.grace ? 'EASE DOWN' : ok ? 'BRACED \u2713' : 'EASE OFF';
        model.classes['power-tile'] = ok ? 'brace-ok' : p.grace ? '' : 'brace-high';
      } else if (p?.windup) text.target = 'BRACE SOON \xB7 GEAR ' + safeText(live.gear);
    } else {
      text.kind = s.reward
        ? 'VICTORY'
        : levelUp
          ? 'LEVEL UP'
          : warmupSeconds > 0
            ? 'BOSS WARMUP'
            : 'CHAPTER BOSS';
      text.title = s.reward
        ? 'VICTORY'
        : !levelUp && bossWaiting && !warmupSeconds
          ? bossStats().name + ' AWAITS'
          : '';
      if (s.reward && s.pendingReward?.stats) {
        // Victory screen on the battlefield; the prompt band runs the bonus countdown.
        const st = s.pendingReward.stats,
          left = Math.max(0, Math.ceil(((rewardChoice?.end || 0) - performance.now()) / 1000));
        text.title = st.kind === 'enemy' ? '' : st.name;
        model.blocks.field = hudVictoryField(s.pendingReward);
        text['prompt-big'] = 'VICTORY';
        text['prompt-small'] = 'CLICK + TO CONTINUE NOW';
        text.countdown = left + 's';
        model.classes.prompt = '';
      } else model.blocks.event = eventMarkup(true);
    }
  }
  hud.update(model);
  highlightMoments(encounter);
}
// Freeroam chapter picker: every chapter the rider has reached.
const freeroamSelect = $('#freeroam-chapter');
function syncFreeroamPicker() {
  if (!freeroamSelect) return;
  const reached = Math.min(s.chapter, CHAPTER_COUNT);
  if (freeroamSelect.options.length !== reached + 1)
    freeroamSelect.innerHTML =
      '<option value="0">Scaled to me</option>' +
      Array.from(
        { length: reached },
        (_, i) =>
          '<option value="' +
          (i + 1) +
          '">' +
          (i + 1) +
          ' · ' +
          safeText(chapterInfo(i + 1).title) +
          '</option>'
      ).join('');
  freeroamSelect.value =
    Number(s.freeroamChapter) >= 1 ? String(Math.min(reached, Math.floor(s.freeroamChapter))) : '0';
  freeroamSelect.disabled = !!s.battle || s.reward;
  // Only Freeroam uses the picker; hiding it in Adventure keeps the side column short.
  freeroamSelect.closest('label').hidden = s.mode !== 'training';
}
if (freeroamSelect)
  freeroamSelect.onchange = () => {
    if (externalSaveChanged || s.battle || s.reward) return;
    s.freeroamChapter = Number(freeroamSelect.value);
    message = s.freeroamChapter
      ? 'Freeroam enemies now come from Chapter ' + s.freeroamChapter + ' at its fixed levels.'
      : 'Freeroam enemies now scale to your level.';
    save();
    render();
  };
function syncFloating() {
  if (!floating || floating.closed) return;
  const source = $('.cq-overlay');
  const clone = source.cloneNode(true);
  clone.hidden = false;
  clone.querySelectorAll('[data-float],[data-state]').forEach(e => e.remove());
  const markup = clone.outerHTML;
  if (markup !== floatingMarkup) {
    const host = floating.document.getElementById('cq-preview');
    patchMarkup(host, markup);
    floatingMarkup = markup;
    fitOverlayNumbers(host);
  }
}
// Shrink the big overlay readouts so they never run past their column, whatever the
// overlay window size or value length. Measured in the document that shows them.
const FIT_TARGETS = [
  ['.cq-overlaystats strong', 12],
  // Compact battle cards: enemy names, HP and the "3 ENEMIES" heading.
  ['.cq-mini-battle .cq-rat-hp', 11],
  ['.cq-mini-battle .cq-battleheading > span', 10]
];
function fitOverlayNumbers(scope) {
  if (!scope) return;
  // Enemy names: one line, shrunk to fit; wrap to two lines only if still too long.
  scope.querySelectorAll('.cq-mini-battle .cq-rat-name').forEach(el => {
    el.classList.remove('cq-name-wrap');
    el.style.removeProperty('font-size');
    if (!el.clientWidth || el.scrollWidth <= el.clientWidth) return;
    const view = el.ownerDocument.defaultView;
    const base = parseFloat(view.getComputedStyle(el).fontSize) || 16;
    const size = Math.max(11, Math.floor((base * el.clientWidth) / el.scrollWidth));
    el.style.setProperty('font-size', size + 'px', 'important');
    if (el.scrollWidth > el.clientWidth) el.classList.add('cq-name-wrap');
  });
  for (const [selector, minimum] of FIT_TARGETS)
    scope.querySelectorAll(selector).forEach(el => {
      el.style.removeProperty('font-size');
      if (!el.clientWidth || el.scrollWidth <= el.clientWidth) return;
      const view = el.ownerDocument.defaultView;
      const base = parseFloat(view.getComputedStyle(el).fontSize) || 40;
      const size = Math.max(minimum, Math.floor((base * el.clientWidth) / el.scrollWidth));
      el.style.setProperty('font-size', size + 'px', 'important');
    });
}
async function openFloating() {
  try {
    if (floating && !floating.closed) {
      floating.focus();
      return;
    }
    const alwaysOnTop = 'documentPictureInPicture' in window || 'documentPictureInPicture' in window.parent;
    const width = Math.max(600, Math.min(1600, Math.round(screen.availWidth * 0.8))),
      height = 170,
      left = Math.round((screen.availWidth - width) / 2),
      top = Math.max(0, screen.availHeight - height - 40);
    if (window.parent !== window && window.parent.openCycleQuestOverlay) {
      floating = await window.parent.openCycleQuestOverlay({ width, height });
    } else if (alwaysOnTop) {
      floating = await window.documentPictureInPicture.requestWindow({
        width,
        height,
        preferInitialWindowPlacement: true
      });
    } else {
      floating = window.open(
        '',
        'cycle-quest-overlay',
        'popup,width=' + width + ',height=' + height + ',left=' + left + ',top=' + top
      );
    }
    if (!floating) {
      message = 'Allow popups to open the floating overlay.';
      render();
      return;
    }
    const doc = floating.document;
    doc.head.replaceChildren();
    doc.title = 'Cycle Quest — Overlay';
    document.querySelectorAll('style,link[rel=stylesheet]').forEach(e => doc.head.append(e.cloneNode(true)));
    const style = doc.createElement('style');
    style.textContent =
      'html,body{margin:0!important;padding:0!important;height:100%!important;overflow:hidden!important;background:#07112c}#cq-preview{height:auto!important;max-width:none!important;width:100%!important;display:block!important}#cq-preview .cq-overlay{margin:0!important;border-radius:0!important;box-shadow:none!important}';
    doc.head.append(style);
    doc.body.replaceChildren();
    const host = doc.createElement('div');
    host.id = 'cq-preview';
    doc.body.append(host);
    host.addEventListener('click', e => {
      const b = e.target.closest('[data-reward]');
      if (b) choose();
      const c = e.target.closest('[data-story-choice]');
      if (c) pickStory(c.dataset.storyChoice);
    });
    doc.addEventListener('keydown', rewardKey);
    floatingMarkup = '';
    floating.addEventListener('resize', () => {
      floatingMarkup = '';
      draw();
      syncFloating();
    });
    floating.addEventListener('pagehide', () => {
      floating = null;
      floatingMarkup = '';
    });
    message = alwaysOnTop
      ? 'Always-on-top overlay opened.'
      : 'Floating window opened. Always-on-top requires a browser with Document Picture-in-Picture.';
    render();
  } catch {
    message = 'Could not open the overlay. Try Chrome or Edge on desktop.';
    render();
  }
}
$('#float-overlay').onclick = openFloating;
const enemyStatsButton = document.createElement('button');
enemyStatsButton.textContent = 'Enemy stats & credits';
enemyStatsButton.className = 'cq-choice';
$('.cq-character').append(enemyStatsButton);
enemyStatsButton.onclick = () => {
  const chapter = s.mode === 'adventure' ? Math.min(s.chapter, CHAPTER_COUNT) : freeroamChapter(),
    band = freeroamScaled()
      ? { min: Math.max(1, level() - BALANCE.scaledLevelsBelow), max: level() }
      : chapterLevels(chapter, s.mode === 'adventure' ? s.miles : null),
    visible = chapterMonsters(chapter),
    boss = makeBattle('boss', { chapter });
  document.getElementById('bestiary-current').textContent =
    'CHAPTER ' +
    chapter +
    ' · ENEMIES LV ' +
    band.min +
    '–' +
    band.max +
    ' · BOSS: ' +
    boss.name +
    ' LV ' +
    boss.level;
  document.getElementById('bestiary-rows').innerHTML = visible
    .map(m => {
      const low = makeBattle('enemy', { monsterId: m.id, level: band.min }),
        high = makeBattle('enemy', { monsterId: m.id, level: band.max });
      return (
        '<tr><td>' +
        safeText(m.name) +
        '</td><td>' +
        band.min +
        '–' +
        band.max +
        '</td><td>' +
        fmt(low.hp) +
        '–' +
        fmt(high.hp) +
        '</td><td>' +
        low.dps.toFixed(2) +
        '–' +
        high.dps.toFixed(2) +
        '</td><td>' +
        low.reward +
        '–' +
        high.reward +
        '</td></tr>'
      );
    })
    .join('');
  document.getElementById('bestiary-dialog').showModal();
};

function routeAscent() {
  if (s.route?.endless) return Math.max(0, Number(live.ascentFeet) || 0);
  if (!s.route) return 0;
  const m = (s.routeMiles || 0) * METERS_PER_MILE;
  let gain = 0;
  for (let i = 1; i < s.route.points.length; i++) {
    const a = s.route.points[i - 1],
      b = s.route.points[i];
    if (a.d >= m) break;
    gain += Math.max(0, (m >= b.d ? b.e : sample(s.route, m)) - a.e);
  }
  return gain / 0.3048;
}
let pendingRoute = null;
const routeDialog = document.getElementById('route-dialog'),
  distanceInput = document.getElementById('route-distance'),
  terrainInput = document.getElementById('route-terrain'),
  gainInput = document.getElementById('route-gain'),
  routeUse = document.getElementById('route-use'),
  routeGenerate = document.getElementById('route-generate'),
  routeError = document.getElementById('route-error');
function canPlan() {
  if (externalSaveChanged) {
    message = 'Character changed in another tab. Reload this page.';
    render();
    return false;
  }
  if (s.battle || s.reward || levelUp) {
    message = 'Finish your encounter or level-up celebration before changing routes.';
    render();
    return false;
  }
  running = false;
  parentSend({ type: 'pause' });
  render();
  return true;
}
function openPlanner(imported = false) {
  pendingRoute = null;
  routeError.textContent = '';
  document.getElementById('route-summary').textContent = '';
  document.getElementById('route-preview').innerHTML = '';
  routeUse.disabled = true;
  routeGenerate.hidden = imported;
  document.querySelector('.cq-routefields').hidden = imported;
  document.getElementById('route-dialog-title').textContent = imported
    ? 'UPLOADED ROUTE'
    : 'CREATE YOUR ROUTE';
  routeDialog.showModal();
}
function previewRoute(route) {
  pendingRoute = route;
  routeUse.disabled = false;
  document.getElementById('route-summary').textContent =
    route.name +
    ' · ' +
    (route.distance / METERS_PER_MILE).toFixed(1) +
    ' miles · ' +
    (route.hasElevation
      ? fmt(route.gain / 0.3048) + ' ft ascent'
      : 'Elevation unavailable — flat simulation');
  document.getElementById('route-preview').innerHTML = elevationSVG(route, sample, 600, 150, 0, false);
}
$('#create-route').onclick = () => {
  if (canPlan()) openPlanner();
};
$('#story-route').onclick = () => {
  if (canPlan() && loadStoryRoute()) {
    render();
  }
};
function useRoute(route) {
  profileInspect = null;
  s.route = route;
  s.routeMiles = 0;
  s.mode = 'training';
  s.summitDoneEnd = null;
  s.pendingSummit = null;
  summitChoices.clear();
  summitSeen.clear();
  lastLiveDistance = 0;
  parentSend({ type: 'route', route: s.route });
  view = 'ride';
  message = route.endless
    ? 'Endless ride ready. Pedal to gain XP and battle monsters; chapter progress is paused.'
    : 'Route loaded: ' + s.route.name + '. Start pedaling when ready.';
  if (routeDialog.open) routeDialog.close();
  save();
  render();
}

// ---- Workout mode (quest-workout.js) -----------------------------------------------------
// Coach's workouts in the Cycle Quest world: an endless flat road, no monsters, no chapter
// progress. Pedaling earns XP as always. The app sends Coach's library and today's pick
// ('coach-workouts'); the trainer holds each target in STRUCTURED (ERG) or follows the
// road in GUIDED (SIM) while the rider matches the target.
let coachLibrary = [],
  coachToday = null,
  coachLoaded = false,
  coachFTP = null, // Coach's FTP, when the rider has set one in Coach
  coachFTPHeld = null; // a Coach FTP not to adopt: the game's own change could not reach Coach
// One FTP everywhere: battles, workouts and Coach. Coach's FTP (once the rider has set one)
// comes in with 'coach-workouts' and becomes Cycle Quest's; every FTP change made in Cycle
// Quest (FTP & WEIGHT, the post-ride offer, the workout list) is saved to Coach too.
function workoutFTP() {
  return riderFTP(s);
}
function adoptCoachFTP(watts) {
  const ftp = cleanFTP(watts);
  if (!ftp || externalSaveChanged || ftp === s.rider?.ftp) return;
  const before = riderFTP(s),
    first = !s.rider;
  s.rider = { ...(s.rider || {}), ftp, source: s.rider?.source || 'manual' };
  if (first) riderProfile.closeIfEmpty();
  if (s.workoutRun) s.workoutRun.ftp = ftp;
  if (before !== ftp) notice('FTP ' + ftp + ' W from Coach.', 5000);
  save();
}
function shareFTP(watts) {
  if (watts >= 75 && watts <= 550) parentSend({ type: 'coach-ftp', ftp: Math.round(watts) });
  else {
    // Coach takes 75–550 W. Keep the game's value rather than letting Coach's overwrite it.
    coachFTPHeld = coachFTP;
    notice('FTP saved in Cycle Quest. Coach only takes 75\u2013550 W, so Coach keeps its own.', 8000);
  }
}
const workoutAdjust = () => s.workoutRun?.adjust ?? 1;
function modeName() {
  return s.mode === 'workout' ? 'WORKOUT' : s.mode === 'training' ? 'FREEROAM' : 'ADVENTURE';
}
function isWorkoutRoute() {
  return s.route?.workout === true;
}
function workoutTargetText(segment, control = s.workoutRun?.control) {
  const ftp = workoutFTP(),
    k = workoutAdjust();
  if (control === 'structured') return targetWatts(ftp, segment, k) + ' W';
  const [lo, hi] = targetRange(ftp, segment, k);
  return lo + '–' + hi + ' W';
}
function chooseWorkout(workout, from = 'library', control = s.workoutRun?.control || 'structured') {
  if (!canPlan()) return false;
  let run;
  try {
    run = startWorkout(workout, { control, from, ftp: workoutFTP() });
  } catch (e) {
    message = e.message;
    render();
    return false;
  }
  const route = generateRoute(5, 'flat');
  route.endless = true;
  route.windowStart = 0;
  route.workout = true;
  route.name = ('Workout \xB7 ' + run.name).slice(0, 80);
  s.workoutRun = run;
  useRoute(route);
  s.mode = 'workout';
  message =
    run.name +
    ' ready. ' +
    (run.control === 'structured' ? 'Your trainer holds each target.' : 'Match each target yourself.') +
    ' Start pedaling.';
  if (workoutDialog.open) workoutDialog.close();
  save();
  render();
  return true;
}
function setWorkoutControl(control) {
  if (!s.workoutRun || !['structured', 'guided'].includes(control)) return;
  s.workoutRun.control = control;
  message =
    control === 'structured'
      ? 'STRUCTURED: your trainer holds each target (ERG).'
      : 'GUIDED: match each target yourself. The trainer follows the road (SIM).';
  save();
  render();
  renderWorkoutPicker();
}
// Click + / − (or the + and − keys) in a structured workout: every target 5% harder or easier.
function canNudgeWorkout() {
  const run = s.workoutRun;
  return s.mode === 'workout' && !!run && !run.done && run.control === 'structured';
}
function nudge(direction) {
  if (!canNudgeWorkout()) return false;
  const k = nudgeWorkout(s.workoutRun, direction),
    at = workoutAt(s.workoutRun, s.workoutRun.elapsed);
  notice(
    'TARGETS ' +
      (nudgeText(k) || 'BACK TO PLAN') +
      ' \xB7 ' +
      at.segment.name.toUpperCase() +
      ' ' +
      targetWatts(workoutFTP(), at.segment, k) +
      ' W',
    4000
  );
  save();
  render();
  return true;
}
function workoutTick(dt) {
  const run = s.workoutRun;
  if (!run || run.done) return;
  const out = advanceWorkout(run, dt, power, workoutFTP());
  if (out.finished) {
    const pct = run.measured ? Math.round((run.inRange / run.measured) * 100) : 0;
    notice('WORKOUT COMPLETE! ' + run.name + ' \xB7 Keep riding for XP, or SAVE & QUIT.', 15000);
    shareCard('WORKOUT COMPLETE', [
      run.name,
      Math.round(workoutSeconds(run) / 60) + ' MINUTES',
      'IN RANGE  ' + pct + '%',
      'LEVEL ' + level()
    ]);
    save();
  } else if (out.segmentChanged) {
    const at = workoutAt(run, run.elapsed);
    notice(at.segment.name.toUpperCase() + ' \xB7 ' + workoutTargetText(at.segment), 6000);
  }
}
// STRUCTURED asks the app for ERG at the interval's target; anything else hands back SIM.
// Resent every 10 s so a reloaded app picks it up.
let sentWorkoutTarget,
  sentWorkoutAt = 0;
function syncWorkoutTrainer() {
  const run = s.workoutRun;
  const want =
    s.mode === 'workout' && run && !run.done && run.control === 'structured'
      ? targetWatts(workoutFTP(), workoutAt(run, run.elapsed).segment, workoutAdjust())
      : null;
  const now = performance.now();
  if (want === sentWorkoutTarget && (want === null || now - sentWorkoutAt < 10000)) return;
  sentWorkoutTarget = want;
  sentWorkoutAt = now;
  parentSend({ type: 'workout-target', watts: want });
}
// The road view's workout card (in the story box) and interval chart (in the route box).
function workoutHud(model, text) {
  const run = s.workoutRun;
  if (s.mode !== 'workout' || !run) return;
  const at = workoutAt(run, run.elapsed),
    ftp = workoutFTP(),
    k = workoutAdjust(),
    watts = displayedPower(),
    state = targetState(watts, ftp, at.segment, k);
  text['route-label'] = 'WORKOUT';
  text['boss-in'] = run.done ? 'WORKOUT COMPLETE' : clockText(at.left) + ' LEFT';
  model.blocks.workout = intervalChart(run, { at: run.elapsed / (at.total || 1), current: at.index });
  const line = performance.now() < roadsideNoticeUntil ? roadsideNotice : '';
  if (run.done) {
    const pct = run.measured ? Math.round((run.inRange / run.measured) * 100) : 0;
    model.blocks.story =
      '<div class="cq-story cq-workout-card" data-state="done"><h3>WORKOUT COMPLETE</h3><p>' +
      safeText(run.name.toUpperCase()) +
      (run.measured ? ' \xB7 ' + pct + '% IN RANGE' : '') +
      '</p><p>KEEP RIDING FOR XP, OR SAVE &amp; QUIT</p></div>';
    return;
  }
  text['power-sub'] = 'TARGET ' + workoutTargetText(at.segment);
  model.classes['power-stat'] = state;
  const cue =
    run.control === 'structured'
      ? 'ERG HOLDS ' +
        targetWatts(ftp, at.segment, k) +
        ' W' +
        (nudgeText(k) ? ' (' + nudgeText(k) + ')' : '')
      : state === 'in'
        ? 'IN RANGE ✓'
        : state === 'low'
          ? 'PUSH UP TO ' + workoutTargetText(at.segment)
          : 'EASE OFF TO ' + workoutTargetText(at.segment);
  model.blocks.story =
    '<div class="cq-story cq-workout-card" data-state="' +
    (run.control === 'structured' ? 'erg' : state) +
    '"><h3>' +
    safeText(at.segment.name.toUpperCase()) +
    ' \xB7 ' +
    clockText(at.remaining) +
    '</h3><p>' +
    safeText(line || cue) +
    (at.next
      ? ' \xB7 NEXT ' + safeText(at.next.name.toUpperCase()) + ' ' + workoutTargetText(at.next)
      : ' \xB7 LAST INTERVAL') +
    '</p></div>';
}
// The picker: Coach's pick for today on top, then the library.
const workoutDialog = document.createElement('dialog');
workoutDialog.className = 'cq-route-dialog cq-workout-dialog';
workoutDialog.setAttribute('aria-labelledby', 'cq-workout-title');
workoutDialog.innerHTML =
  '<form method="dialog"><h2 id="cq-workout-title">WORKOUTS</h2>' +
  '<p class="cq-workout-lede">No monsters: ride the intervals, earn XP and level up. Your FTP sets the targets.</p>' +
  '<div class="cq-workout-control" role="group" aria-label="Trainer control">' +
  '<button type="button" data-workout-control="structured">STRUCTURED \xB7 ERG</button>' +
  '<button type="button" data-workout-control="guided">GUIDED \xB7 SIM</button></div>' +
  '<div class="cq-workout-ftp"><label>FTP <input type="number" min="75" max="550" step="1" data-coach-ftp> W</label>' +
  '<button type="button" data-coach-ftp-save>SAVE FTP</button><span class="cq-workout-note" data-coach-ftp-note></span></div>' +
  '<div class="cq-workout-today"></div><div class="cq-workout-list"></div>' +
  '<div class="cq-dialogactions"><button value="cancel">Close</button></div></form>';
root.append(workoutDialog);
let pickerControl = 'structured',
  ftpNote = '';
function workoutItem(w, pick, extra = '') {
  return (
    '<button type="button" class="cq-workout-item" data-workout-pick="' +
    safeText(pick) +
    '"><span class="cq-workout-itemhead"><strong>' +
    safeText(w.name) +
    '</strong><small>' +
    safeText((w.category || 'Workout').toUpperCase()) +
    ' \xB7 ' +
    Math.round(workoutSeconds(w) / 60) +
    ' MIN</small></span>' +
    intervalChart(w) +
    (extra || (w.description ? '<span class="cq-workout-desc">' + safeText(w.description) + '</span>' : '')) +
    '</button>'
  );
}
function renderWorkoutPicker() {
  if (!workoutDialog.open) return;
  const control = s.workoutRun?.control || pickerControl;
  workoutDialog.querySelectorAll('[data-workout-control]').forEach(b => {
    const on = b.dataset.workoutControl === control;
    b.classList.toggle('cq-on', on);
    b.setAttribute('aria-pressed', String(on));
  });
  // FTP: Coach's, editable here (saved to Coach's My Setup) or in Coach itself.
  const ftpInput = workoutDialog.querySelector('[data-coach-ftp]');
  if (document.activeElement !== ftpInput) ftpInput.value = String(riderFTP(s));
  workoutDialog.querySelector('[data-coach-ftp-note]').textContent =
    ftpNote ||
    'One FTP for battles, workouts and Coach. Change it here, in FTP & WEIGHT, or in Coach \u203A My Setup.';
  const today = workoutDialog.querySelector('.cq-workout-today'),
    list = workoutDialog.querySelector('.cq-workout-list');
  const t = coachToday;
  today.innerHTML = !coachLoaded
    ? '<p class="cq-workout-note">Loading Coach’s workouts…</p>'
    : t?.workout
      ? '<h3>TODAY FROM COACH' +
        (t.label ? ' \xB7 ' + safeText(t.label) : '') +
        '</h3>' +
        workoutItem(
          t.workout,
          'today',
          t.reason ? '<span class="cq-workout-desc">' + safeText(t.reason) + '</span>' : ''
        )
      : t
        ? '<h3>TODAY FROM COACH \xB7 ' +
          safeText(t.label || (t.status === 'completed' ? 'RIDE DONE' : 'REST DAY')) +
          '</h3><p class="cq-workout-note">' +
          safeText(t.reason || 'Coach recommends rest today. You can still ride any workout below.') +
          '</p>'
        : '';
  list.innerHTML = coachLibrary.length
    ? '<h3>LIBRARY</h3>' + coachLibrary.map(w => workoutItem(w, w.id)).join('')
    : coachLoaded
      ? '<p class="cq-workout-note">No workouts found. Open Cycle Quest from Ride Breakaway to load Coach’s library.</p>'
      : '';
}
function openWorkoutPicker() {
  if (!canPlan()) return;
  ftpNote = '';
  parentSend({ type: 'coach-request' });
  if (!workoutDialog.open) workoutDialog.showModal();
  renderWorkoutPicker();
}
workoutDialog.querySelector('[data-coach-ftp]').addEventListener('keydown', e => {
  // Enter saves the FTP instead of closing the dialog.
  if (e.key !== 'Enter') return;
  e.preventDefault();
  workoutDialog.querySelector('[data-coach-ftp-save]').click();
});
workoutDialog.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.hasAttribute('data-coach-ftp-save')) {
    const watts = Math.round(Number(workoutDialog.querySelector('[data-coach-ftp]').value));
    if (!(watts >= 75 && watts <= 550)) {
      ftpNote = 'Enter an FTP between 75 and 550 W.';
    } else {
      ftpNote = 'Saving\u2026';
      if (!externalSaveChanged) {
        s.rider = { ...(s.rider || {}), ftp: watts, source: 'manual' };
        save();
        render();
      }
      shareFTP(watts);
    }
    renderWorkoutPicker();
    return;
  }
  if (b.dataset.workoutControl) {
    pickerControl = b.dataset.workoutControl;
    if (s.workoutRun) setWorkoutControl(pickerControl);
    else renderWorkoutPicker();
    return;
  }
  const pick = b.dataset.workoutPick;
  if (!pick) return;
  const w = pick === 'today' ? coachToday?.workout : coachLibrary.find(x => x.id === pick);
  if (!w) return;
  chooseWorkout(w, pick === 'today' ? 'coach' : 'library', s.workoutRun?.control || pickerControl);
});
$('#surprise-route').onclick = () => {
  if (!canPlan()) return;
  const terrain = ['flat', 'rolling', 'climbing', 'punchy'][Math.floor(Math.random() * 4)],
    miles = 10 + Math.floor(Math.random() * 31);
  useRoute(generateRoute(miles, terrain));
};
$('#endless-route').onclick = () => {
  if (!canPlan()) return;
  const route = generateRoute(5, terrainInput.value);
  route.endless = true;
  route.windowStart = 0;
  route.name = 'Endless ' + route.terrain + ' ride';
  useRoute(route);
};
terrainInput.onchange = () => {
  gainInput.placeholder = 'Natural terrain';
};
routeGenerate.onclick = () => {
  try {
    routeError.textContent = '';
    previewRoute(
      generateRoute(
        Number(distanceInput.value),
        terrainInput.value,
        gainInput.value.trim() === '' ? null : Number(gainInput.value)
      )
    );
  } catch (e) {
    routeError.textContent = e.message;
  }
};
routeUse.onclick = () => {
  if (pendingRoute) useRoute(pendingRoute);
};
$('#upload-gpx').onclick = () => {
  if (canPlan()) $('#gpxfile').click();
};
$('#gpxfile').onchange = async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  openPlanner(true);
  try {
    if (file.size > 20 * 1024 * 1024) throw Error('GPX file is too large (20 MB maximum).');
    previewRoute(parseGPX(await file.text()));
  } catch (err) {
    routeError.textContent = err.message;
  }
};

root.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.float) openFloating();
  if (b.dataset.state === 'overlay') {
    openFloating();
  } else if (b.dataset.state === 'ride' || b.dataset.state === 'character') {
    // Only real view buttons switch screens (other buttons may carry a data-state for styling).
    view = b.dataset.state;
    questBaseline?.setPage(view === 'character' ? 'character' : 'ride');
    render();
  }
  if (b.dataset.mode) {
    if (s.battle || s.reward) return;
    if (b.dataset.mode === 'adventure') {
      if (loadStoryRoute()) {
        render();
      }
    } else if (b.dataset.mode === 'workout') {
      // Back to the workout already loaded, or pick one (Coach's pick first).
      if (s.mode !== 'workout' && s.workoutRun && !s.workoutRun.done && isWorkoutRoute()) {
        s.mode = 'workout';
        save();
        render();
      } else openWorkoutPicker();
    } else {
      s.mode = 'training';
      // The setup screen's FREEROAM tab only picks the mode; RIDE starts it.
      if (!b.closest('.cq-setup')) showEncounterView();
      save();
      render();
    }
  }
  if (b.dataset.demo) encounter(b.dataset.demo);
  if (b.dataset.warmup !== undefined) {
    warmupSeconds = Number(b.dataset.warmup);
    if (!warmupSeconds) encounter('boss');
    else {
      message = 'Pedal to warm up for the boss.';
      render();
    }
  }
  if (b.dataset.reward) choose();
  if (b.dataset.storyChoice) pickStory(b.dataset.storyChoice);
  if (b.dataset.storyClose !== undefined) closeScene();
});
$('#pedal').onclick = () => parentSend({ type: 'toggle' });
$('#quest-connect').onclick = () => parentSend({ type: 'connect' });
$('#quest-finish').onclick = () => parentSend({ type: 'finish' });
$('#export').onclick = () => {
  const blob = new Blob([invalidStoredSave && persistedSave ? persistedSave : JSON.stringify(s, null, 2)], {
      type: 'application/json'
    }),
    u = URL.createObjectURL(blob),
    a = document.createElement('a');
  a.href = u;
  a.download = 'cycle-quest-save.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 1000);
};
$('#import').onclick = () => {
  if (invalidStoredSave) {
    $('#savefile').click();
    return;
  }
  if (live.activityStartTime && !live.routeComplete) {
    message = 'Finish the current ride before importing another character.';
    render();
    return;
  }
  if (canPlan()) $('#savefile').click();
};
$('#savefile').onchange = async e => {
  try {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) throw Error('Save file is too large');
    const v = readCharacter(await file.text());
    if (localStorage.getItem(key) !== persistedSave || (!invalidStoredSave && externalSaveChanged))
      throw Error('Character changed in another tab. Reload before importing.');
    if (
      persistedSave &&
      !window.confirm(
        'Replace this device’s character with the imported save? Your current save will be kept as a pre-import backup.'
      )
    )
      return;
    if (persistedSave) localStorage.setItem(key + '-pre-import-backup', persistedSave);
    s = v;
    historyText = null;
    if (!s.route) {
      s.route = generateRoute(15, 'rolling');
      s.routeMiles = 0;
    }
    invalidStoredSave = false;
    externalSaveChanged = false;
    levelUps.clear();
    levelUp = null;
    running = false;
    s.hp = Math.min(maxHP(), s.hp);
    warmupSeconds = 0;
    restoreRewardState();
    lastLiveDistance = (s.routeMiles || 0) * METERS_PER_MILE;
    if (s.route) parentSend({ type: 'route', route: s.route, restoreMiles: s.routeMiles || 0 });
    save({ force: true });
    message = 'Save imported. Ready to ride.';
    render();
  } catch (err) {
    message = 'Could not import: ' + err.message;
    render();
  } finally {
    e.target.value = '';
  }
};
root.addEventListener('keydown', rewardKey);
window.addEventListener('pagehide', () => {
  save({ force: true });
  cloud?.flush();
  music.dispose();
});
window.addEventListener('storage', e => {
  if (e.key === key && e.newValue !== persistedSave) {
    externalSaveChanged = true;
    running = false;
    parentSend({ type: 'pause' });
    message = 'Character changed in another tab. Reload before continuing.';
    render();
  }
});
new ResizeObserver(draw).observe(root);
// Save slots: the existing character becomes Slot 1 the first time; a New Game starts empty.
try {
  migrateToSlots(localStorage);
} catch {}
load();
if (migratedChapterLengths) save({ force: true });
// Saves from before the story system start at the next scene, not the chapter's first one.
if (!s.story) {
  storyFor(s);
  if (s.mode === 'adventure' && s.chapter <= CHAPTER_COUNT)
    skipPastScenes(s.story, s.chapter, s.miles, chapterLength());
}
const manual = mountManual(root);
const title = mountTitleScreen({
  root,
  onManual: () => manual.open(() => title.focus?.()),
  storage: localStorage,
  summarize: c => {
    // A ten-chapter save not loaded since the change shows where it will land.
    const was = c.chapter || 1,
      ch = c.fiveChapters ? was : OLD_CHAPTER_MAP[Math.min(11, Math.max(1, was))] || 1;
    return {
      level: level(c.xp || 0),
      chapter: ch,
      chapterTitle: chapterInfo(Math.min(ch, CHAPTER_COUNT))?.title || '',
      miles: c.fiveChapters || ch === was ? Number(c.miles) || 0 : 0,
      chapterMiles: chapterMiles(Math.min(ch, CHAPTER_COUNT)),
      spindle: !!c.spindle?.joined
    };
  },
  isRiding: () => running || !!s.battle || !!(live.activityStartTime && !live.routeComplete),
  skip: false,
  onClose: () => openRiderProfileIfNeeded()
});
function openRiderProfileIfNeeded() {
  if (!invalidStoredSave && !s.rider) riderProfile.open();
}
if (!title.isOpen()) openRiderProfileIfNeeded();
const titleButton = document.createElement('button');
titleButton.textContent = 'Title screen';
characterMenu().append(titleButton);
titleButton.onclick = () => {
  if (running || s.battle) {
    message = 'Pause your ride before going to the title screen.';
    render();
    return;
  }
  save({ force: true });
  title.open();
};
// Cloud save: replaces this device's character with one loaded by save code.
function adoptCloudCharacter(saveText, historyText) {
  if (s.battle || s.reward || (live.activityStartTime && !live.routeComplete)) {
    message = 'Finish your ride and any battle before loading a cloud save.';
    render();
    return false;
  }
  let next, history;
  try {
    next = readCharacter(saveText);
    history = historyText ? JSON.parse(historyText) : [];
    if (!validLedger(history)) history = next.workouts || [];
  } catch {
    message = 'That cloud save could not be read.';
    render();
    return false;
  }
  if (
    persistedSave &&
    !window.confirm('Replace this device’s character with the cloud save? A backup of this one is kept.')
  )
    return false;
  if (persistedSave) localStorage.setItem(key + '-pre-cloud-backup', persistedSave);
  s = next;
  s.workouts = history;
  if (!s.route) {
    s.route = generateRoute(15, 'rolling');
    s.routeMiles = 0;
  }
  invalidStoredSave = false;
  externalSaveChanged = false;
  levelUps.clear();
  levelUp = null;
  running = false;
  warmupSeconds = 0;
  s.hp = Math.min(maxHP(), s.hp);
  restoreRewardState();
  lastLiveDistance = (s.routeMiles || 0) * METERS_PER_MILE;
  historyText = null;
  persistedSave = localStorage.getItem(key);
  parentSend({ type: 'route', route: s.route, restoreMiles: s.routeMiles || 0 });
  save({ force: true });
  message = 'Cloud save loaded. Ready to ride.';
  render();
  return true;
}
cloud = createCloudSave({
  root,
  getSnapshot: () => ({ save: characterText(s), history: JSON.stringify(s.workouts || []) }),
  onLoad: adoptCloudCharacter,
  onChange: () => {
    if (!externalSaveChanged) $('#save-state').textContent = 'Saved on this device' + cloud.statusSuffix();
    setStat('save-location', cloud.enabled ? 'THIS DEVICE + CLOUD' : 'THIS DEVICE');
  }
});
const cloudButton = document.createElement('button');
cloudButton.type = 'button';
cloudButton.id = 'cq-open-cloud';
cloudButton.textContent = 'Cloud save';
characterMenu().append(cloudButton);
cloudButton.onclick = () => cloud.open();
cloud.check();
questBaseline = mountQuestBaseline({
  root,
  getState: () => s,
  getLive: () => live,
  getView: () => view,
  changeView: next => {
    view = next;
    render();
  },
  openOverlay: openFloating,
  routeSVG: route => elevationSVG(route, sample, 1000, 250, 0, false),
  parentSend,
  openWorkouts: openWorkoutPicker,
  setWorkoutControl,
  getCharacter: () => ({
    name: $('.cq-player h2')?.textContent || 'RIDER',
    level: level(),
    hp: Math.round(s.hp),
    maxHP: maxHP(),
    ftp: riderFTP(s),
    staminaBonus: staminaBonusPercent(level())
  }),
  getRouteSummits: () => currentSummits()
});
questBaseline.sync();
// The Character menu (save export/import, ride highlights, workouts) and the music switch live
// on 01 SETUP with the other character buttons, since the classic ride screen is gone.
{
  const extras = document.createElement('div');
  extras.className = 'cq-setup-extras';
  extras.append(musicButton, $('#save-tools'));
  root.querySelector('.cq-setup-charbuttons')?.after(extras);
}
if (!s.route) {
  s.route = generateRoute(15, 'rolling');
  s.routeMiles = 0;
}
function claimWorkout(workout, chapterCredit) {
  if (externalSaveChanged || localStorage.getItem(key) !== persistedSave)
    throw Error('This character changed in another tab. Reload before claiming a workout.');
  const before = level(),
    { state: next, result } = creditWorkout(s, workout, chapterCredit, Date.now(), chapterLength()),
    after = level(next.xp);
  if (after > before) next.hp = maxHP(after);
  if (next.xp > MAX_XP)
    throw Error('This reward exceeds the current character XP limit. Export your save first.');

  if (result.bossReady && !next.boss)
    next.boss = makeBattle('boss', { chapter: next.chapter, ftp: riderFTP(next) });
  const text = characterText(next);
  try {
    localStorage.setItem(key, text);
    localStorage.setItem(historyKey, (historyText = JSON.stringify(next.workouts || [])));
  } catch {
    throw Error(
      'Could not save the reward on this device. Export your save or free browser storage, then try again.'
    );
  }
  s = next;
  persistedSave = text;
  if (after > before) levelUps.enqueue(before, after);
  view = 'ride';
  message =
    'Workout recorded! +' +
    fmt(result.xp) +
    ' XP' +
    (result.miles ? ' · +' + result.miles.toFixed(2) + ' chapter miles' : '') +
    '.' +
    (result.bossReady ? ' Your chapter boss awaits.' : '');
  render();
}
function rememberIndoor(m) {
  if (Number.isFinite(m.demoSeconds) || !m.connected || !m.running || !(m.power > 0 && m.cadence > 0)) return;
  const start = Date.parse(m.activityStartTime);
  if (!Number.isFinite(start)) return;
  const end = Date.now(),
    id = 'indoor:' + start;
  s.workouts ||= [];
  const entry = s.workouts.find(w => w.id === id);
  if (entry) entry.end = Math.max(entry.end, end);
  else if (s.workouts.length < 5000)
    s.workouts.push({
      id,
      name: 'Ride Breakaway indoor ride',
      kind: 'indoor',
      family: 'cycling',
      source: 'Ride Breakaway',
      start,
      end,
      day: dayAt(start),
      xp: 0,
      miles: 0
    });
}
initWorkoutUI({ root, getState: () => s, apply: claimWorkout, canOpen: canPlan });
window.addEventListener('message', e => {
  if (e.origin !== location.origin || e.source !== window.parent || e.data?.source !== 'breakaway') return;
  const m = e.data;
  if (externalSaveChanged) {
    parentSend({ type: 'pause' });
    return;
  }
  if (m.type === 'quest-audio-visibility') {
    music.suspend(!m.active);
    // Coming back to the game (maybe from Coach): pick up Coach's FTP and today's pick.
    if (m.active) parentSend({ type: 'coach-request' });
    if (m.active) parentSend({ type: 'quest-page', page: questBaseline?.getPage?.() || 'route' });
    return;
  }
  if (m.type === 'notice') {
    message = String(m.message || '');
    // Show it on the ride display too, where `message` is not visible.
    roadsideNotice = message;
    roadsideNoticeUntil = performance.now() + 8000;
    render();
    return;
  }
  if (m.type === 'coach-workouts') {
    coachLibrary = cleanLibrary(m.library);
    coachToday = cleanToday(m.today);
    coachLoaded = true;
    coachFTP = m.ftp?.known ? cleanFTP(m.ftp.watts) : null;
    if (typeof m.ftpMessage === 'string') {
      ftpNote = m.ftpMessage.slice(0, 160);
      // Coach could not take the game's FTP: keep the game's until Coach's FTP next changes.
      if (m.ftpOK) coachFTPHeld = null;
      else {
        coachFTPHeld = coachFTP;
        notice(ftpNote, 8000);
      }
    }
    if (coachFTP && coachFTP !== coachFTPHeld) adoptCoachFTP(coachFTP);
    render();
    renderWorkoutPicker();
    return;
  }
  if (m.type === 'navigate') {
    if (['route', 'devices', 'ride', 'overlay', 'character'].includes(m.page)) {
      view = m.page === 'overlay' ? 'overlay' : m.page === 'character' ? 'character' : 'ride';
      questBaseline?.setPage(m.page);
      render();
    }
    return;
  }
  if (m.type === 'recover-ride') {
    if (m.route && Array.isArray(m.route.points) && Number.isFinite(m.distanceM)) {
      s.route = { ...s.route, ...m.route };
      s.routeMiles = m.distanceM / METERS_PER_MILE;
      lastLiveDistance = m.distanceM;
      lastLiveTime = 0;
      running = false;
      // Reassert encounter resistance holds after the parent engine reloads.
      lastHold = null;
      message = 'Ride recovered and paused. Reconnect your trainer to resume.';
      save();
      render();
    }
    return;
  }
  if (m.type === 'telemetry') {
    const now = performance.now(),
      dt = lastLiveTime ? Math.min(3, (now - lastLiveTime) / 1000) : 0;
    lastLiveTime = now;
    live = m;
    if (m.running && m.activityStartTime && (!s.session || s.session.id !== m.activityStartTime)) {
      s.session = {
        id: m.activityStartTime,
        startXP: s.xp,
        startLevel: level(),
        startMiles: s.rideMiles,
        startSeconds: s.rideSeconds,
        startAscentFeet: Number(m.ascentFeet) || 0,
        powerWattSeconds: 0,
        powerSeconds: 0,
        heartRateBpmSeconds: 0,
        heartRateSeconds: 0,
        monsters: 0,
        bosses: 0,
        fresh: 0,
        headline: null,
        best20: 0,
        completed: false
      };
      s.stamina = STAMINA.max;
      // Rumors: today counts toward a riding streak, and a note waits 30 s into the ride.
      secretTrack = { streak: markRideDay(rumorsFor(s)), startHour: new Date().getHours(), ridden: 0 };
      rumorNoteIn = 30;
      // The first fight of a ride comes quickly, so short rides get into the action.
      if (!s.battle && !s.reward) s.nextEncounter = encounterDelay(true);
      powerWindow = createPowerWindow();
    }
    if (s.session && !s.session.completed && m.running && dt > 0) {
      const sampleSeconds = Math.min(3, Math.max(0, dt));
      s.session.powerWattSeconds =
        (s.session.powerWattSeconds || 0) + Math.max(0, Number(m.power) || 0) * sampleSeconds;
      s.session.powerSeconds = (s.session.powerSeconds || 0) + sampleSeconds;
      s.session.best20 = Math.max(s.session.best20 || 0, powerWindow.add(m.power, sampleSeconds));
      const hr = Number(String(m.heartRate ?? '').replace(/[^0-9.]/g, ''));
      if (Number.isFinite(hr) && hr >= 30 && hr <= 240) {
        s.session.heartRateBpmSeconds = (s.session.heartRateBpmSeconds || 0) + hr * sampleSeconds;
        s.session.heartRateSeconds = (s.session.heartRateSeconds || 0) + sampleSeconds;
      }
    }
    rememberIndoor(m);
    if (s.route?.endless && m.routeProfile) {
      s.route = { ...s.route, ...m.routeProfile };
    }
    if (m.buttonsReleased) clickArmed = true;
    power = Math.max(0, Math.round(m.power));
    running = !!m.running && !!m.connected;
    syncIntro();
    // After a fall sends you back to an inn, ignore distance readings from before the app moved
    // you there (or, if it never confirms, take its next reading as the new start).
    if (routeSeek) {
      if (Math.abs(m.distanceM - routeSeek.meters) < 400) routeSeek = null;
      else {
        if (performance.now() > routeSeek.until) routeSeek = null;
        lastLiveDistance = m.distanceM;
      }
    }
    const previousDistance = lastLiveDistance;
    const delta = Math.max(0, m.distanceM - lastLiveDistance);
    lastLiveDistance = m.distanceM;
    if (!s.route?.endless) {
      // A summit boss waits at the top of each of the route's biggest climbs (routeSummits).
      const ends = currentSummits(),
        done = summitsDone();
      summitChoices.clear();
      for (const end of ends) if (!done.includes(Math.round(end))) summitChoices.set(Math.round(end), true);
      const next = ends.find(
        end => previousDistance < end && m.distanceM >= end && !done.includes(Math.round(end))
      );
      if (m.running && next !== undefined && !s.pendingSummit)
        s.pendingSummit = { end: next, category: 'SUMMIT' };
      const pending = s.pendingSummit;
      if (pending && !s.battle && !s.reward && !levelUp && !storyScene && hpReadyForBattle() && m.connected) {
        encounter('summit');
        if (s.battle?.kind === 'summit') {
          s.battle.category = pending.category;
          s.summitsDone = {
            route: summitRouteKey(),
            ends: [...summitsDone(), Math.round(pending.end)].slice(-12)
          };
          s.pendingSummit = null;
          save();
        }
      }
    } else if (s.mode !== 'workout') {
      for (const c of Array.isArray(m.climbs) ? m.climbs : []) {
        const id = Math.round(c.end);
        if (!summitChoices.has(id)) summitChoices.set(id, Math.random() < 0.25);
        if (
          previousDistance < c.end &&
          m.distanceM >= c.end &&
          summitChoices.get(id) &&
          !summitSeen.has(id) &&
          !s.battle &&
          !s.reward &&
          !levelUp
        ) {
          summitSeen.add(id);
          encounter('summit');
          if (s.battle?.kind === 'summit') {
            s.battle.category = c.category;
          }
        }
      }
    }
    // Battles, rewards and level-ups stop the rider on the route (the app holds the route
    // distance), so chapter miles only count road ridden between fights. Ride miles count
    // everything pedaled, fights included.
    const sessionM = Number(m.sessionDistanceM);
    const rideDelta = Number.isFinite(sessionM)
      ? Math.max(0, sessionM - (lastSessionDistance ?? sessionM))
      : delta;
    if (Number.isFinite(sessionM)) lastSessionDistance = sessionM;
    if (running) {
      s.rideMiles += rideDelta / METERS_PER_MILE;
      const milesBefore = s.miles;
      if (s.mode === 'adventure') s.miles = Math.min(chapterLength(), s.miles + delta / METERS_PER_MILE);
      if (s.mode === 'adventure' && s.chapter <= CHAPTER_COUNT) reachInn(milesBefore, s.miles);
      if (
        s.mode === 'adventure' &&
        s.route?.storyChapter === s.chapter &&
        m.distanceM >= s.route.distance - 0.01
      )
        s.miles = chapterLength();
      s.routeMiles = m.distanceM / METERS_PER_MILE;
    }
    if (!s.battle && !s.reward && !levelUp && running) {
      if (s.miles >= chapterLength() && s.mode === 'adventure' && s.chapter <= CHAPTER_COUNT) {
        // Chapter boss reached: wait for the rider to pick a warmup or fight now.
      } else if (power > 0 && m.cadence > 0 && warmupSeconds <= 0) {
        if (miniBossDue() && !storyScene) {
          // Its story scene plays first; the fight starts once the scene closes.
          const scene = chapterScene(s.chapter, 'mini');
          if (scene && !storyFor(s).seen[scene.id] && !storyFor(s).queue?.includes(scene.id))
            queueStory([scene.id]);
          else if (!storyFor(s).queue?.length) encounter('mini');
        } else if (!s.battle && s.mode !== 'workout') {
          s.nextEncounter = Math.max(0, s.nextEncounter - dt);
          if (s.nextEncounter <= 0 && encounterAllowedOnGrade(m.grade) && !storyScene) encounter('enemy');
          else if (delta > 0) {
            const find = roadsideFind(s, delta / METERS_PER_MILE);
            if (find) {
              s.hp = Math.min(maxHP(), s.hp + Math.round((maxHP() * find.healPercent) / 100));
              roadsideNotice = find.text;
              roadsideNoticeUntil = performance.now() + 8000;
              message = find.text;
              save();
            }
          }
        }
      }
    }

    if (running) {
      let remaining = dt;
      while (remaining > 0) {
        const part = Math.min(0.1, remaining);
        step(part);
        remaining -= part;
      }
    }
    if (!s.route?.endless && s.summitDoneEnd != null && !s.pendingSummit && !s.battle)
      parentSend({ type: 'summit-resolved' });
    if (m.routeComplete) {
      running = false;
      if (s.mode === 'adventure' && s.chapter <= CHAPTER_COUNT) {
        s.miles = chapterLength();
        s.routeMiles = chapterLength();
        bossStats();
      }
      finishQuestSummary();
      message =
        s.mode === 'adventure'
          ? 'Defeat the chapter boss to unlock the next Story route.'
          : 'Freeroam ride complete; rewards saved.';
    }
    render();
    if (++saveTick >= 50) {
      save();
      saveTick = 0;
    }
  } else if (m.type === 'ride-finished') {
    finishQuestSummary();
  } else if (m.type === 'indoor-history') {
    s.workouts ||= [];
    for (const w of (Array.isArray(m.workouts) ? m.workouts : []).slice(0, 5000)) {
      const start = Date.parse(w.start),
        end = Date.parse(w.end);
      if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start || s.workouts.length >= 5000)
        continue;
      const id = 'indoor:' + start;
      if (!s.workouts.some(e => e.id === id))
        s.workouts.push({
          id,
          name: 'Ride Breakaway indoor ride',
          kind: 'indoor',
          family: 'cycling',
          source: 'Ride Breakaway',
          start,
          end,
          day: dayAt(start),
          xp: 0,
          miles: 0
        });
    }
    save();
  } else if (m.type === 'click') {
    if (!m.plus && !m.minus) {
      clickArmed = true;
      return;
    }
    if (tipView && clickArmed) {
      // + closes the tip; − does nothing, so a reward under it is never picked by accident.
      clickArmed = false;
      if (m.plus) tipView.close();
    } else if (s.reward && clickArmed) {
      clickArmed = false;
      choose();
    } else if (storyChoiceOpen() && clickArmed) {
      clickArmed = false;
      pickStoryByButton(!!m.plus);
      render();
    } else if (canNudgeWorkout() && clickArmed) {
      clickArmed = false;
      nudge(m.plus ? 1 : -1);
    }
  }
});
function rewardKey(e) {
  if (e.target.matches('input,select,textarea,[contenteditable=true]')) return;
  if (s.reward && ['-', '+', '='].includes(e.key)) {
    e.preventDefault();
    choose();
  } else if (storyChoiceOpen() && ['-', '+', '='].includes(e.key)) {
    e.preventDefault();
    pickStoryByButton(e.key !== '-');
  } else if (canNudgeWorkout() && ['-', '+', '='].includes(e.key)) {
    e.preventDefault();
    nudge(e.key === '-' ? -1 : 1);
  }
}
function rewardLabel() {
  const r = s.pendingReward;
  if (!r) return '';
  return (
    '+' +
    r.xp +
    ' XP EARNED · +' +
    fmt(r.stats?.healed || 0) +
    ' HP · ' +
    Math.max(0, Math.ceil(((rewardChoice?.end || 0) - performance.now()) / 1000)) +
    's'
  );
}

let rewardTickAt = performance.now();
setInterval(() => {
  if (externalSaveChanged) return;
  // A tip over the reward screen holds the reward's countdown.
  const now = performance.now();
  if (tipView && rewardChoice) rewardChoice.end += now - rewardTickAt;
  rewardTickAt = now;
  if (s.reward && rewardChoice && !tipView && performance.now() >= rewardChoice.end) {
    choose();
    return;
  }
  if (s.reward || levelUp || levelUps.waiting) render();
}, 200);
const routeMusicButton = musicButton.cloneNode(true);
routeMusicButton.id = 'quest-route-music';
routeMusicButton.onclick = () => music.toggle();
root.querySelector('.cq-workflow-overview')?.append(routeMusicButton);
// Tips on/off (this device) and the manual, next to the music switch.
const tipsButton = document.createElement('button');
tipsButton.type = 'button';
tipsButton.id = 'quest-route-tips';
function updateTipsButton() {
  const on = tipsEnabled();
  tipsButton.textContent = on ? 'Tips: On' : 'Tips: Off';
  tipsButton.setAttribute('aria-pressed', String(on));
}
tipsButton.onclick = () => {
  try {
    localStorage.setItem(TIPS_KEY, tipsEnabled() ? 'off' : 'on');
  } catch {}
  if (!tipsEnabled()) tipView?.close();
  updateTipsButton();
};
updateTipsButton();
const manualButton = document.createElement('button');
manualButton.type = 'button';
manualButton.id = 'cq-open-manual';
manualButton.textContent = 'Manual';
manualButton.onclick = () => manual.open();
// The setup screen's MANUAL pill clicks this (shared-ui.js → data-setup-open="manual").
characterMenu().append(manualButton);
root.querySelector('.cq-setup-extras')?.append(tipsButton);
lastLiveDistance = (s.routeMiles || 0) * METERS_PER_MILE;
if (!invalidStoredSave) render();
if (!invalidStoredSave) parentSend({ type: 'route', route: s.route, restoreMiles: s.routeMiles || 0 });
parentSend({ type: 'ready' });
