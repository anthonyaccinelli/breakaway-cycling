import { createQuestMusic } from '/api/cycle-quest?asset=music.js';
import { readCharacter } from '/api/cycle-quest?asset=save-state.js';
// Shared Spokebound character: Pedalborn is the only place coins are earned, and its shop gear
// carries into The Chainrings. Plain script: it defines globalThis.RideCharacter.
import '/api/cycle-quest?asset=ride-character.js';
import '/api/cycle-quest?asset=ride-loot-items.js';
import '/api/cycle-quest?asset=ride-loot.js';
import '/api/cycle-quest?asset=ride-lights.js';
import '/api/cycle-quest?asset=level-ring.js';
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
  rewardPick,
  cadencePicks,
  battleRewards,
  sessionMetrics,
  HEALING,
  regenPerSecond,
  roadsideFind,
  SMART_HEAL_BELOW
} from '/api/cycle-quest?asset=rewards.js';
import {
  AUTO_USE_BELOW,
  PARTS as MARKET_PARTS,
  SPRINT_EFFORT,
  REPEL_MILES,
  WHETSTONE_BONUS,
  bagMenu,
  buyItem,
  buyPart,
  coinPurseFind,
  coinsForWin,
  itemById,
  marketFor,
  marketMenu,
  masterworkPart,
  partBonus,
  pickRestore,
  takeItem,
  usable
} from '/api/cycle-quest?asset=market.js';
import { mountQuestBaseline } from '/api/cycle-quest?asset=shared-ui.js';
import {
  SPIRE,
  TIER,
  activeTier,
  campaignDone,
  clearFloor,
  endgameFor,
  failSpire,
  gateLevel,
  gateTick,
  loseGate,
  renownBonus,
  renownMenu,
  resetRenown,
  spendRenown,
  spireChapter,
  spireFor,
  spireHP,
  spireLevel,
  spireMenu,
  spireNext,
  startSpire,
  spireTick,
  tierChapter,
  tierEncounterLevel,
  tierName,
  tierRewards,
  winGate
} from '/api/cycle-quest?asset=endgame.js';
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
  spindleDive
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
  summitLevel,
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
  chapterBossPrompt,
  chapterBossView,
  BOSS_RULES
} from '/api/cycle-quest?asset=boss-mechanics.js';
import {
  advanceStoryLines,
  chapterScene,
  dueScene,
  sceneById,
  sceneSeconds,
  skipPastScenes,
  storyFor,
  journalEntries,
  STORY_TIMING
} from '/api/cycle-quest?asset=story.js';
import { RED_ZONE, redZoneTimer, redZoneFrame, redZoneChestLeft } from '/api/cycle-quest?asset=red-zone.js';
import { journeyChapterAt, journeyStart, journeyStretches, onTheMap } from '/api/cycle-quest?asset=chapter-journey.js';
import {
  createPartyHub,
  broadcastChannelOpener,
  normalizePartyCode
} from '/api/cycle-quest?asset=party-transport.js';
import {
  PARTY_SEND_MS,
  PLACE_SEND_MS,
  MATE_SLOTS,
  pickPlace,
  withPlace,
  cleanRider,
  riderFresh,
  riderMeters,
  bandFor,
  fightMessage
} from '/api/cycle-quest?asset=party-net.js';
import { createFx, fxScale, fxAtFeet } from '/api/cycle-quest?asset=battle-fx.js';
import { monsterArt, monsterSize, monsterFlies, questAssetUrl } from '/api/cycle-quest?asset=monsters.js';
import { elevationSVG } from '/api/cycle-quest?asset=profile.js';
import {
  dayLight,
  paintLight,
  gradeFilter,
  fighterFilter,
  washGradient
} from '/api/cycle-quest?asset=day-cycle.js';
import { createPixelChange } from '/api/cycle-quest?asset=pixel-change.js';
import { createCornerHud, CORNER_REACH } from '/api/cycle-quest?asset=corner-hud.js';
import { copyText, questRouteCode, readRouteCode } from '/api/cycle-quest?asset=route-code.js';
import { createFlasher } from '/api/cycle-quest?asset=enemy-flash.js';
import { FirstPersonRoad, glowShades } from '/api/cycle-quest?asset=road-fpv.js';
import { RIDER_ART, TIER_BARS } from '/api/cycle-quest?asset=rider-fpv-art.js';
import {
  GLOW_COLORS,
  drawCyclist,
  ROAD_GRADE_PALETTES,
  chapterBiomes,
  biomeStops,
  biomeAt,
  artSet,
  roadAssetUrl,
  findClimbs,
  categorizedClimbInFocus,
  climbMapWindow,
  climbCategoryLabel,
  elevationAt,
  roadGradeColor
} from '/api/cycle-quest?asset=road-view.js';
import {
  HANDHELD_CSS,
  handheldWindowSize,
  overlayLayout,
  RIDER_LINE,
  setOverlayLayout,
  handheldMini,
  setHandheldMini,
  handheldShowsMini,
  mountHandheld
} from '/api/cycle-quest?asset=handheld-overlay.js';
import { PROMPT_CSS, fightPrompt, heavyPrompt, promptMarkup, summitPrompt } from '/api/cycle-quest?asset=fight-prompt.js';
import { LINEUP_CSS, CARDS_CSS, healthNumber, lineupMarkup, cardsMarkup } from '/api/cycle-quest?asset=enemy-lineup.js';
import {
  createLevelUpQueue,
  levelUpMarkup,
  levelSheet,
  levelSheetTall,
  levelSheetWide,
  LEVEL_CSS
} from '/api/cycle-quest?asset=level-up.js';
import {
  READOUTS,
  readoutsFor,
  setReadout,
  resetReadouts,
  readoutColumns
} from '/api/cycle-quest?asset=readouts.js';
import { initWorkoutUI } from '/api/cycle-quest?asset=workout-ui.js';
import { createCloudSave } from '/api/cycle-quest?asset=cloud-save.js';
import {
  STAMINA,
  advanceStamina,
  isExhausted,
  staminaDamageMultiplier
} from '/api/cycle-quest?asset=stamina.js';
import { creditWorkout, dayAt, validLedger } from '/api/cycle-quest?asset=workouts.js';
import { mountRideHud, fieldView } from '/api/cycle-quest?asset=ride-hud.js';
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
import { chapterInns, innPassed, nextInn } from '/api/cycle-quest?asset=inns.js';
// Battle effects (battle-fx.js): sprite animations from the effect packs on the field's effects
// canvas. Hits, crits, heals, blocks, potions and level-ups play where they land; enemies
// appear in a burst of magic and leave in a puff of smoke.
const fx = createFx(questAssetUrl),
  REDUCED_MOTION = window.matchMedia?.('(prefers-reduced-motion: reduce)');
// December swaps a few effects for the holiday ones.
const festive = () => new Date().getMonth() === 11;
// Where things stand on the field, in field pixels: the rider, Maren and Dame Tamsin by their
// fixed slots (anchored at the feet), enemies from the field's own markup.
const FIELD_SPOTS = { you: { x: 64, feet: 88 }, healer: { x: 94, feet: 72 }, knight: { x: 120, feet: 82 } };
function fieldFoes() {
  const foes = [];
  for (const el of hud.element.querySelectorAll('.cq-fld-foe')) {
    const v = n => parseFloat(el.style.getPropertyValue('--' + n)) || 0;
    foes.push({
      i: el.dataset.i,
      x: v('x'),
      feet: v('feet') - v('lift'),
      w: v('w'),
      h: v('h'),
      active: el.classList.contains('cq-fld-active')
    });
  }
  return foes;
}
const fieldOn = () =>
  !!hud.element.querySelector('.cq-fld-fx') && !REDUCED_MOTION?.matches && !hud.element.hidden;
// An effect on the enemy being fought: at its feet (spells, heals) or the middle of its body.
function fxOnFoe(key) {
  if (!fieldOn()) return;
  const foes = fieldFoes(),
    f = foes.find(e => e.active) || foes[0];
  if (f) fx.play(key, f.x, fxAtFeet(key) ? f.feet : f.feet - f.h / 2, { scale: fxScale(f.h) });
}
// An effect on the rider or a companion ('you', 'healer', 'knight'), the same way.
function fxOn(who, key) {
  const spot = FIELD_SPOTS[who];
  if (spot && fieldOn()) fx.play(key, spot.x, fxAtFeet(key) ? spot.feet : spot.feet - 16);
}
// Throttle for effects that could fire every tick (Maren's healing, small hits).
const fxLast = {};
function fxEvery(key, seconds) {
  const now = performance.now();
  if (now - (fxLast[key] || 0) < seconds * 1000) return false;
  fxLast[key] = now;
  return true;
}
// The red zone (red-zone.js): after 3 s at 150% of FTP or more, fire, explosions and lightning
// land on the enemies, and 30 s in it during one fight earn a chest (redZoneChest).
// Uses raw watts, so it starts 3 s into the effort. The timer is on the battlefield (redMeter).
const redTimer = redZoneTimer(),
  redState = {};
let fxBattle = null,
  fxFoes = new Map();

// Party preview flag and the two sample teammates (see partyPanel).
const PARTY_PREVIEW = (() => {
  try {
    return (
      /[?&]party=preview\b/.test(location.search) || localStorage.getItem('cycle-quest-party-preview') === '1'
    );
  } catch {
    return false;
  }
})();
const MATES = [
  {
    role: 'a',
    name: 'KIKI',
    // From her save: level and FTP. (Real party mode reads these from each rider's game.)
    level: 18,
    ftp: 230,
    gap: 31,
    phase: 1.7,
    // Effort in segments against yours: Kiki sprints, Bruno climbs.
    climb: 0.95,
    sprint: 1.12,
    jersey: ['#d9468f', '#9c2a63', '#ffe0f0'],
    tag: '#ff9ccb'
  },
  {
    role: 'b',
    name: 'BRUNO',
    level: 31,
    ftp: 310,
    gap: 62,
    phase: 3.9,
    climb: 1.06,
    sprint: 0.97,
    jersey: ['#3a6fd8', '#22448f', '#f2f2f2'],
    tag: '#9cc3ff'
  }
];
const mateLive = {};
const BAND = Object.freeze({ free: 150, stretch: 600, per10m: 0.01, maxBoost: 0.3, regroupSeconds: 60 });
const SPRINT = Object.freeze({ firstMile: 1, everyMiles: 2.5, meters: 400 });
const KITS = Object.freeze({ kom: ['#f6f6f6', '#e0262b'], sprint: ['#7dff4a', '#3cae22'] });
const partySim = {
  gap: { a: -2, b: -4 },
  hp: {},
  seg: null,
  jersey: {},
  regroupUntil: 0,
  result: '',
  resultUntil: 0
};
// ---- Real parties (party-net.js says who decides what; party-transport.js carries it) ----
// Up to three riders: a host and up to two guests, in the teammate slots the party preview
// uses. Off until a rider creates or joins a party (Character menu → Party).
const NET_ID = (() => {
  try {
    let id = sessionStorage.getItem('pedalborne-party-id');
    if (!id) sessionStorage.setItem('pedalborne-party-id', (id = crypto.randomUUID()));
    return id;
  } catch {
    return String(Math.random()).slice(2);
  }
})();
const net = {
  code: null,
  role: null,
  host: null,
  members: [],
  riders: new Map(),
  mates: new Map(),
  place: null,
  placeAt: 0,
  fightAt: 0,
  routeKey: '',
  boost: 1,
  sendRoute: false,
  error: ''
};
// In the app the party rides Supabase Realtime (src/quest-party.ts); on its own (local
// builds), BroadcastChannel between tabs.
let partyHub = null;
const partyBus =
  window.parent !== window
    ? msg => parentSend({ type: 'party', ...msg })
    : msg => (partyHub ||= createPartyHub(broadcastChannelOpener(), m => onParty(m))).handle(msg);
const inParty = () => !!net.code;
const partyGuest = () => net.role === 'guest' && !!net.code;
// Teammates heard from in the last few seconds, in the order they joined.
function liveMates() {
  return net.members
    .filter(m => m.id !== NET_ID)
    .map(m => ({ m, r: net.riders.get(m.id) }))
    .filter(x => riderFresh(x.r))
    .slice(0, MATE_SLOTS.length)
    .map(({ m, r }, i) => {
      let mate = net.mates.get(m.id);
      if (!mate || mate.role !== MATE_SLOTS[i]) {
        mate = { ...MATES[i], role: MATE_SLOTS[i], id: m.id, live: true, gap: 0, climb: 1, sprint: 1 };
        net.mates.set(m.id, mate);
        delete partySim.hp[mate.role];
      }
      return Object.assign(mate, { name: r.name.toUpperCase(), level: r.level, ftp: r.ftp, rider: r });
    });
}
// Who rides with you: real teammates in a party, the sample pair in the preview, else no one.
const partyMates = () => (inParty() ? liveMates() : PARTY_PREVIEW ? MATES : []);
const partyOn = () => partyMates().length > 0;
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
const VICTORY_SECONDS = 10;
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
      ? 'Enable Pedalborn music'
      : state.enabled
        ? 'Mute Pedalborn music'
        : 'Turn on Pedalborn music'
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

// The YOU FELL screen after a lost fight (owner, Dec 24). Everything it shows has already happened
// and is saved; five seconds of pedaling (or a Click press) closes it, so it is never saved itself.
const RISE_SECONDS = 5;
let fell = null;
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
    c.fillText('PEDALBORN', 62, 95);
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
// The ride's route seed, to send to someone who wants the same road (owner, Jan 1).
function seedRow(seed) {
  const row = document.createElement('div');
  row.className = 'cq-seed-row';
  row.innerHTML =
    '<span>ROUTE SEED</span><b></b><button type="button">COPY</button><small role="status">Send it to a friend. Pasted under CUSTOM as the route seed, it gives them this same route.</small>';
  row.querySelector('b').textContent = seed;
  const copy = row.querySelector('button');
  copy.onclick = async () => {
    const ok = await copyText(seed);
    copy.textContent = ok ? 'COPIED' : 'COPY';
    if (ok) setTimeout(() => (copy.textContent = 'COPY'), 2000);
    else row.querySelector('small').textContent = 'Your browser blocked copying. Select the seed and copy it.';
  };
  return row;
}
const summaryDialog = document.createElement('dialog');
summaryDialog.className = 'cq-route-dialog cq-summary-dialog';
summaryDialog.innerHTML =
  '<h2>REST AT INN</h2><div id="cq-summary-content"></div><div class="cq-eventactions"><button id="cq-summary-market">MARKET</button><button id="cq-summary-share" hidden>SHARE</button><button id="cq-summary-download">DOWNLOAD IMAGE</button><button id="cq-summary-retry" hidden>RETRY IMAGE</button><button id="cq-summary-close">CLOSE</button></div>';
root.append(summaryDialog);
summaryDialog.addEventListener('close', () => {
  music.sync({ battle: !!s.battle, paused: !running });
});
// Character tools (profile, shop, cloud save, highlights, workouts, export/import) live in
// the "Character" menu so the ride toolbar never runs off the screen.
function characterMenu() {
  return document.querySelector('#save-tools > div');
}
// The character screen's potion button opens the bag.
$('#cq-drink-potion')?.addEventListener('click', () => openMenu('bag'));
const galleryButton = document.createElement('button');
// The market (before or after a ride) and the bag.
const marketButton = document.createElement('button');
marketButton.textContent = 'Market';
characterMenu().append(marketButton);
marketButton.onclick = () => {
  if (!marketReady()) {
    notice('The market is open before and after a ride, and at inns along the road.', 5000);
    return render();
  }
  openMenu('market');
};
const bagButton = document.createElement('button');
bagButton.textContent = 'Bag';
characterMenu().append(bagButton);
bagButton.onclick = () => openMenu('bag');
// The Journal: the full text of every scene reached so far, to read off the bike.
const journalButton = document.createElement('button');
journalButton.textContent = 'Journal';
characterMenu().append(journalButton);
const journalDialog = document.createElement('dialog');
journalDialog.className = 'cq-route-dialog cq-journal';
root.append(journalDialog);
journalButton.onclick = () => {
  const entries = journalEntries(storyFor(s));
  let chapter = 0;
  const parts = entries.map(({ scene }) => {
    const head =
      scene.chapter !== chapter
        ? '<h3 class="cq-journal-chapter">CHAPTER ' +
          (chapter = scene.chapter) +
          ' \xB7 ' +
          safeText(chapterInfo(scene.chapter)?.title || '') +
          '</h3>'
        : '';
    return (
      head +
      '<article><h4>' +
      safeText(scene.title) +
      '</h4>' +
      scene.text.map(line => '<p>' + safeText(line) + '</p>').join('') +
      '</article>'
    );
  });
  journalDialog.innerHTML =
    '<h2>JOURNAL</h2><div class="cq-journal-body"><article><h4>' +
    safeText(STORY_INTRO.title) +
    '</h4>' +
    STORY_INTRO.lines.map(line => '<p>' + safeText(line) + '</p>').join('') +
    '</article>' +
    (parts.length
      ? parts.join('')
      : '<p class="cq-journal-empty">Your story starts on your first ride.</p>') +
    '</div><div class="cq-eventactions"><button type="button" data-journal-close>CLOSE</button></div>';
  journalDialog.querySelector('[data-journal-close]').onclick = () => journalDialog.close();
  journalDialog.showModal();
  const body = journalDialog.querySelector('.cq-journal-body');
  body.scrollTop = body.scrollHeight;
};
// Party (party-net.js): create a party and share its code, or join one with a code.
const partyNetButton = document.createElement('button');
partyNetButton.textContent = 'Party';
characterMenu().append(partyNetButton);
const partyDialog = document.createElement('dialog');
partyDialog.className = 'cq-route-dialog cq-party-dialog';
root.append(partyDialog);
function renderPartyDialog() {
  partyNetButton.textContent = inParty() ? 'Party \xB7 ' + net.code : 'Party';
  if (!partyDialog.open) return;
  const error = net.error ? '<p class="cq-party-error" role="alert">' + safeText(net.error) + '</p>' : '';
  if (!inParty()) {
    partyDialog.innerHTML =
      '<h2>RIDE WITH FRIENDS</h2>' +
      '<p>Up to three riders. One of you hosts: everyone rides the host\u2019s route and story, fights together, and keeps their own XP, coins and items. Set it up before you start riding.</p>' +
      '<div class="cq-eventactions"><button type="button" data-party-create>HOST A PARTY</button></div>' +
      '<form class="cq-party-join" data-party-join><label>JOIN WITH A CODE <input name="code" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD"></label><button type="submit">JOIN</button></form>' +
      error +
      '<div class="cq-eventactions"><button type="button" data-party-close>CLOSE</button></div>';
    return;
  }
  const rows = net.members
    .map(m => {
      const r = m.id === NET_ID ? null : net.riders.get(m.id),
        you = m.id === NET_ID;
      return (
        '<li><b>' +
        safeText((you ? s.boardName || 'RIDER' : m.name).toUpperCase()) +
        '</b><span>' +
        (m.host ? 'HOST' : 'GUEST') +
        (you
          ? ' \xB7 YOU'
          : r
            ? ' \xB7 LV ' + r.level + ' \xB7 ' + (r.running ? r.watts + ' W' : 'NOT RIDING')
            : ' \xB7 CONNECTING') +
        '</span></li>'
      );
    })
    .join('');
  partyDialog.innerHTML =
    '<h2>PARTY</h2><p class="cq-party-code">CODE <b>' +
    safeText(net.code) +
    '</b></p><p>' +
    (net.role === 'host'
      ? 'Friends join from Character \u2192 Party with this code. You choose the route.'
      : 'You ride the host\u2019s route and story.') +
    '</p><ul class="cq-party-members">' +
    rows +
    '</ul>' +
    error +
    '<div class="cq-eventactions"><button type="button" data-party-leave>LEAVE PARTY</button><button type="button" data-party-close>CLOSE</button></div>';
}
partyNetButton.onclick = () => {
  net.error = '';
  partyDialog.showModal();
  renderPartyDialog();
};
partyDialog.addEventListener('click', e => {
  if (e.target.closest('[data-party-close]')) partyDialog.close();
  else if (e.target.closest('[data-party-leave]')) leaveParty();
  else if (e.target.closest('[data-party-create]')) {
    net.error = '';
    partyBus({ op: 'create', id: NET_ID, name: s.boardName || 'RIDER' });
  }
});
partyDialog.addEventListener('submit', e => {
  e.preventDefault();
  const code = normalizePartyCode(new FormData(e.target).get('code'));
  net.error = code ? '' : 'A party code is 4 letters.';
  if (code) partyBus({ op: 'join', code, id: NET_ID, name: s.boardName || 'RIDER' });
  renderPartyDialog();
});
// Live rows while the dialog is open.
setInterval(() => inParty() && partyDialog.open && renderPartyDialog(), 1000);
const overlayStyleButton = document.createElement('button');
const overlayStyleLabel = () =>
  'Overlay style: ' + (overlayLayout(handheldStore()) === 'bar' ? 'BAR' : 'HANDHELD');
overlayStyleButton.textContent = overlayStyleLabel();
characterMenu().append(overlayStyleButton);
overlayStyleButton.onclick = () => openOverlayPicker();
// The Overlay buttons ask which overlay first, as Classic's does (owner, Dec 25).
const overlayPicker = document.createElement('dialog');
overlayPicker.className = 'cq-route-dialog cq-overlay-picker';
overlayPicker.setAttribute('aria-labelledby', 'cq-overlay-title');
root.append(overlayPicker);
const OVERLAY_CHOICES = [
  ['handheld', 'HANDHELD', 'Road, fights and readouts, in the bottom-right corner.'],
  ['mini', 'HANDHELD, SMALL', 'Readouts and elevation only. It opens up for fights.'],
  ['bar', 'BAR', 'One wide strip along the bottom, with fights and readouts.']
];
function overlayChoice() {
  const store = handheldStore();
  return overlayLayout(store) === 'bar' ? 'bar' : handheldMini(store) ? 'mini' : 'handheld';
}
function openOverlayPicker() {
  const open = !!floating && !floating.closed,
    current = overlayChoice();
  overlayPicker.innerHTML =
    '<h2 id="cq-overlay-title">CHOOSE AN OVERLAY</h2>' +
    '<p>It stays on top of your other windows while you ride.</p><div class="cq-overlay-choices">' +
    OVERLAY_CHOICES.map(
      ([id, name, text]) =>
        '<button type="button" data-overlay-choice="' +
        id +
        '"' +
        (id === current ? ' class="cq-on"' : '') +
        '><span class="cq-ovp" data-kind="' +
        id +
        '" aria-hidden="true"><i></i></span><b>' +
        name +
        '</b><small>' +
        text +
        '</small><em>' +
        (id !== current ? '' : open ? 'OPEN NOW' : 'LAST USED') +
        '</em></button>'
    ).join('') +
    '</div><div class="cq-dialogactions">' +
    (open ? '<button type="button" data-overlay-off>CLOSE THE OVERLAY</button>' : '') +
    '<button type="button" data-overlay-cancel>CANCEL</button></div>';
  if (!overlayPicker.open) overlayPicker.showModal();
  overlayPicker.querySelector('.cq-on')?.focus();
}
overlayPicker.onclick = event => {
  const id = event.target.closest('[data-overlay-choice]')?.dataset.overlayChoice;
  const off = event.target.closest('[data-overlay-off]');
  if (!id && !off && !event.target.closest('[data-overlay-cancel]')) return;
  overlayPicker.close();
  if (id || off) {
    if (floating && !floating.closed) floating.close();
    floating = null;
  }
  if (!id) return;
  const store = handheldStore();
  setOverlayLayout(store, id === 'bar' ? 'bar' : 'handheld');
  if (id !== 'bar') setHandheldMini(store, id === 'mini');
  overlayStyleButton.textContent = overlayStyleLabel();
  openFloating(); // still inside the click, so the browser allows the window
};
// The Spire (open from level 1, no story needed) and Renown.
const spireButton = document.createElement('button');
spireButton.textContent = 'The Spire';
characterMenu().append(spireButton);
spireButton.onclick = () => {
  if (s.battle || s.reward || fell || levelUp) {
    notice('Finish your fight first.', 4000);
    return render();
  }
  openMenu('spire');
};
const renownButton = document.createElement('button');
renownButton.textContent = 'Renown';
characterMenu().append(renownButton);
renownButton.onclick = () => openMenu('renown');
// ---- The Spire leaderboard (api/_quest-board.js) ------------------------------------------
// Riders join with a name and their cloud-save code. The board takes runs judged against a
// ramp test from the last 8 weeks (read from this browser), or the rider's 20-minute
// estimate if higher.
// The keys keep their old names so tests already taken still count.
const FTP_TESTS_KEY = 'breakaway.coach.ftp-tests.v1',
  FTP_ESTIMATE_KEY = 'breakaway.coach.ftp-estimate.v1',
  TEST_DAYS = 56;
function readJSON(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback;
  } catch {
    return fallback;
  }
}
function rampTests() {
  const tests = readJSON(FTP_TESTS_KEY, []);
  return Array.isArray(tests) ? tests : [];
}
// The latest ramp test still counting, and the FTP the board will use.
function boardStanding() {
  const now = Date.now(),
    test = rampTests()
      .filter(
        t =>
          t?.protocol === 'ramp' && Number.isInteger(t.ftp) && now - Date.parse(t.date) <= TEST_DAYS * 864e5
      )
      .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))[0];
  if (!test) return null;
  const estimate = readJSON(FTP_ESTIMATE_KEY, null),
    ftp = Math.max(test.ftp, Number.isFinite(estimate?.ftp) ? Math.round(estimate.ftp) : 0);
  return { test, ftp, until: new Date(Date.parse(test.date) + TEST_DAYS * 864e5) };
}
async function postFloor(out, run) {
  if (!s.boardName) return;
  const code = cloud?.code?.();
  if (!code) {
    notice('Turn on cloud save (Character → Cloud save) to post Spire floors to the leaderboard.', 8000);
    return;
  }
  try {
    const r = await fetch('/api/cycle-quest?board=submit', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code,
        name: s.boardName,
        floor: out.floor,
        watts: Math.round(run.watts || 0),
        seconds: Math.round(run.seconds || 0),
        ftp: riderFTP(s),
        tests: rampTests().slice(-24),
        estimate: readJSON(FTP_ESTIMATE_KEY, null)
      })
    });
    const body = await r.json().catch(() => ({}));
    notice(
      r.ok
        ? body.improved
          ? 'LEADERBOARD: floor ' + body.best + (body.rank ? ' · rank ' + body.rank : '') + '!'
          : 'Leaderboard best stays floor ' + body.best + '.'
        : 'LEADERBOARD: ' + (body.error || 'that run was not posted.'),
      9000
    );
  } catch {
    notice('The leaderboard did not respond. Your floor is still saved in your game.', 6000);
  }
}
const boardDialog = document.createElement('dialog');
boardDialog.className = 'cq-route-dialog cq-board-dialog';
boardDialog.innerHTML =
  '<h2>SPIRE LEADERBOARD</h2><div class="cq-board" id="cq-board-content"></div><div class="cq-eventactions"><button id="cq-board-close">CLOSE</button></div>';
root.append(boardDialog);
boardDialog.querySelector('#cq-board-close').onclick = () => boardDialog.close();
const day = d => new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
function boardStatusHTML() {
  const stand = boardStanding(),
    code = cloud?.code?.(),
    low = stand && riderFTP(s) < stand.ftp * 0.95;
  const line = (ok, text) =>
    '<li class="' + (ok ? 'cq-ok' : 'cq-todo') + '">' + (ok ? '✓ ' : '• ') + text + '</li>';
  return (
    '<ul class="cq-board-steps">' +
    line(
      !!stand,
      stand
        ? 'Ramp test ' +
            day(stand.test.date) +
            ': FTP ' +
            stand.test.ftp +
            ' W, counts until ' +
            day(stand.until) +
            (stand.ftp > stand.test.ftp ? ' (board uses your 20-min estimate, ' + stand.ftp + ' W)' : '')
        : 'Take the Ramp FTP Test in Classic (open the Workout Builder). It counts for 8 weeks.'
    ) +
    line(
      !!code,
      code
        ? 'Cloud save is on.'
        : 'Turn on cloud save (Character → Cloud save): the board knows you by your save code.'
    ) +
    line(
      !low,
      low
        ? 'Your Pedalborn FTP (' + riderFTP(s) + ' W) is below your tested FTP: set it to match.'
        : 'Pedalborn FTP ' + riderFTP(s) + ' W.'
    ) +
    line(!!s.boardName, s.boardName ? 'Posting as ' + safeText(s.boardName) + '.' : 'Pick a name to join.') +
    '</ul><label class="cq-board-name">Leaderboard name <input id="cq-board-name" maxlength="20" autocomplete="off" value="' +
    safeText(s.boardName || '') +
    '"></label><button id="cq-board-save">SAVE NAME</button><button id="cq-board-leave"' +
    (s.boardName ? '' : ' hidden') +
    '>LEAVE BOARD</button><p class="cq-sub">Your best floor: ' +
    spireFor(s).best +
    '. Floors post when you clear them. A run averaging over 115% of your FTP stays off the board until you retest.</p>'
  );
}
async function openBoard() {
  const body = boardDialog.querySelector('#cq-board-content');
  body.innerHTML =
    boardStatusHTML() + '<div class="cq-bestiary-table" id="cq-board-list"><p>Loading…</p></div>';
  body.querySelector('#cq-board-save').onclick = () => {
    const name = String(body.querySelector('#cq-board-name').value || '')
      .replace(/[^\p{L}\p{N} ._\-']/gu, '')
      .trim()
      .slice(0, 20);
    if (name.length < 2) return notice('Pick a name of 2–20 letters or numbers.', 4000);
    s.boardName = name;
    save();
    openBoard();
  };
  body.querySelector('#cq-board-leave').onclick = () => {
    delete s.boardName;
    save();
    openBoard();
  };
  if (!boardDialog.open) boardDialog.showModal();
  const list = body.querySelector('#cq-board-list');
  try {
    const r = await fetch('/api/cycle-quest?board=top', { credentials: 'same-origin' });
    const data = await r.json().catch(() => ({}));
    if (!r.ok || !Array.isArray(data.entries)) throw Error(data.error || 'unavailable');
    const rows = data.entries;
    list.innerHTML = rows.length
      ? '<table><thead><tr><th>#</th><th>RIDER</th><th>FLOOR</th><th>FTP</th><th>TESTED</th></tr></thead><tbody>' +
        rows
          .map(
            (e, i) =>
              '<tr' +
              (e.name === s.boardName ? ' class="cq-me"' : '') +
              '><td>' +
              (i + 1) +
              '</td><td>' +
              safeText(e.name) +
              '</td><td>' +
              safeText(e.floor) +
              '</td><td>' +
              safeText(e.ftp) +
              ' W</td><td>' +
              safeText(day(e.tested_at)) +
              '</td></tr>'
          )
          .join('') +
        '</tbody></table>'
      : '<p>No floors posted yet. Be the first.</p>';
  } catch (error) {
    list.innerHTML = '<p>The leaderboard is not available right now (' + safeText(error.message) + ').</p>';
  }
}
// Party preview switch (see PARTY_PREVIEW): reloads the game with two sample teammates.
const partyButton = document.createElement('button');
partyButton.textContent = 'Party preview: ' + (PARTY_PREVIEW ? 'ON' : 'OFF');
characterMenu().append(partyButton);
partyButton.onclick = () => {
  if (s.battle || s.reward) return (notice('Finish your fight first.', 4000), render());
  try {
    if (PARTY_PREVIEW) localStorage.removeItem('cycle-quest-party-preview');
    else localStorage.setItem('cycle-quest-party-preview', '1');
  } catch {
    return;
  }
  save();
  location.reload();
};
const boardButton = document.createElement('button');
boardButton.textContent = 'Leaderboard';
characterMenu().append(boardButton);
boardButton.onclick = () => openBoard();
summaryDialog.querySelector('#cq-summary-market').onclick = () => {
  summaryDialog.close();
  openMenu('market');
};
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
  navigator.share({ files: [cardFile()], title: 'Pedalborn' }).catch(() => {});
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
async function rideCardImage(q, metrics, avgPower) {
  const book = bestiaryCount(s.bestiary),
    entries = new Map(bestiaryEntries().map(e => [e.id, e])),
    h = q.headline;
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
    'MAX HP  ' + fmt(maxHP()),
    'COINS  ' +
      fmt(s.coins || 0) +
      ' (+' +
      fmt(Math.max(0, (s.coins || 0) - (q.startCoins ?? s.coins ?? 0))) +
      ')'
  ];
  const body = summaryDialog.querySelector('#cq-summary-content');
  body.replaceChildren();
  const seed = s.mode === 'training' ? questRouteCode(s.route) : null;
  if (seed) body.append(seedRow(seed));
  const cardImg = document.createElement('img');
  cardImg.className = 'cq-ride-card';
  cardImg.alt = 'Shareable Pedalborn ride card';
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
    summaryImage = await rideCardImage(q, metrics, avgPower);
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
// One level everywhere: Pedalborn's level IS the shared Spokebound character's level, on its
// curve, and s.xp mirrors the shared XP. Spindlkin, The Chainrings, Classic and Coach rides level you
// up here too. Pedalborn's own XP (fights, finds, riding) is converted at the current level
// (sharedXp) so a level takes the same Pedalborn riding it always did; progression.js and the
// balance sim keep Pedalborn's own units. Without the shared script it falls back to its own curve.
// (Tests lift these helpers out alone, so each one reaches the shared script itself.)
function RC() {
  return globalThis.RideCharacter || null;
}
function level(xp = s.xp) {
  const R = globalThis.RideCharacter;
  return R ? R.levelInfo(xp).rawLevel : levelFromXP(xp);
}
function cost(L) {
  const R = globalThis.RideCharacter;
  return R ? R.levelCost(L) : levelCost(L);
}
function threshold(L) {
  const R = globalThis.RideCharacter;
  return R ? R.xpToReach(L) : xpForLevel(L);
}
// Pedalborn XP -> shared XP at this level's pace (shared cost / Pedalborn cost of the level).
function sharedXp(x, L = level()) {
  const R = globalThis.RideCharacter;
  return R ? (Math.max(0, x) * R.levelCost(L)) / levelCost(L) : Math.max(0, x);
}
// Take XP earned in the other games (or moved from an older save) into this one, with level-ups.
function adoptSharedXp() {
  const R = RC();
  if (!R || !s || invalidStoredSave || externalSaveChanged) return;
  try {
    // A save from before the shared level keeps its level: Pedalborn XP becomes the same level
    // and progress on the shared curve, and the shared character takes the higher of the two.
    if (!s.sharedLevel) {
      const L = levelFromXP(s.xp),
        into = Math.max(0, Math.min(1, (s.xp - xpForLevel(L)) / levelCost(L)));
      R.raiseXpTo(R.xpToReach(L) + into * R.levelCost(L));
      s.sharedLevel = 1;
      s.xp = R.load().xp;
      save({ force: true });
      return;
    }
    const xp = Number(R.load().xp) || 0;
    if (Math.abs(xp - s.xp) < 0.001) return;
    const before = level();
    s.xp = Math.min(MAX_XP, xp);
    if (level() > before) {
      s.hp = maxHP();
      (globalThis.RideLights?.moment('pedalborn', 'levelup'), levelUps.enqueue(before, level()));
      message = 'LEVEL UP from your other rides! Level ' + level() + '.';
    }
    save();
  } catch (e) {
    console.warn('Shared level sync failed', e);
  }
}
function maxHP(L = level()) {
  return Math.round(
    baseMaxHP(L) *
      (1 + partBonus(s, 'you', 'frame') / 100) *
      (1 + partBonus(s, 'you', 'tunic') / 100) *
      (1 + renownBonus(s, 'vigor') / 100) *
      Math.max(0.4, 1 + (loot().hp || 0) / 100)
  );
}
// ---- Loot (ride-loot.js) ---------------------------------------------------------------
// What the rider wears from chests. loot() is the bonuses; lootFighter() follows them through a fight.
const loot = () => globalThis.RideLoot?.bonuses() || {};
let lootRider = null,
  lootWorn = null;
function lootFighter(tech) {
  const b = loot();
  if (!globalThis.RideLoot) return null;
  if (b !== lootWorn || !lootRider) {
    lootWorn = b;
    lootRider = globalThis.RideLoot.fighter(b);
  } else if (!tech.loot) lootRider.start();
  tech.loot = true;
  return lootRider.active ? lootRider : null;
}
// The red zone's chest: 30 s at 150% of FTP or more in one fight, once a fight (red-zone.js).
function redZoneChest(b) {
  b.redChest = true;
  if (partyGuest() || !globalThis.RideLoot?.addRedZone) return;
  if (globalThis.RideLoot.addRedZone(s.chapter, b.tier || b.gate || 0)) {
    hud.pop?.({ amount: 0, kind: 'knock', tag: 'CHEST FOUND!' });
    notice('RED ZONE CHEST! Open it on your character screen after the ride.', 7000);
  }
}
// A chest from a boss: opened on the character screen. Chapter bosses and World Tier guardians always
// drop one, mini-bosses and summit bosses one time in three.
function lootDrop(b) {
  if (b.kind === 'enemy' || b.spire || !globalThis.RideLoot) return;
  const kind = b.kind === 'summit' ? 'summit' : b.gate ? 'gate' : b.mini ? 'mini' : 'boss';
  if (globalThis.RideLoot.addBoss(kind, s.chapter, b.gate || b.tier || 0)) {
    hud.pop?.({ amount: 0, kind: 'knock', tag: 'CHEST FOUND!' });
    notice('It drops a chest! Open it on your character screen after the ride.', 9000);
  }
}
// ---- Party HP (market.js gear, techs.js party) -----------------------------------------
// Maren and Dame Tamsin have HP of their own. Enemies mostly hit you; Tamsin steps in front
// of a share of every blow and Maren catches a little. A fallen companion stops helping until
// revived, and gets up at 10% HP when the fight ends. You falling still ends the fight.
const PARTY_HP_SHARE = { healer: 0.6, knight: 0.9 };
function partyMaxHP(role, L = level()) {
  return Math.round(baseMaxHP(L) * PARTY_HP_SHARE[role] * (1 + partBonus(s, role, 'frame') / 100));
}
function partyHP() {
  const hp = s.partyHP && typeof s.partyHP === 'object' ? s.partyHP : (s.partyHP = {});
  for (const role of ['healer', 'knight']) {
    const max = partyMaxHP(role);
    hp[role] = Number.isFinite(hp[role]) ? Math.max(0, Math.min(max, hp[role])) : max;
  }
  return hp;
}
// Who is standing: joined and above 0 HP.
function aliveParty() {
  const party = currentParty(),
    hp = partyHP();
  return { healer: party.healer && hp.healer > 0, knight: party.knight && hp.knight > 0 };
}
function healParty(share, { revive = false } = {}) {
  const party = currentParty(),
    hp = partyHP();
  for (const role of ['healer', 'knight']) {
    if (!party[role] || (hp[role] <= 0 && !revive)) continue;
    hp[role] = Math.min(partyMaxHP(role), hp[role] + partyMaxHP(role) * share);
  }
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
  // The market (market.js): coins, gear and items; Spindle's old potions move into the bag.
  if (!invalidStoredSave) {
    marketFor(s);
    // Ironhoof was a draft horse until Dec 2026: his Bestiary entry and any paused fight.
    if (s.bestiary?.['draft-horse']) {
      s.bestiary.ironhoof ||= s.bestiary['draft-horse'];
      delete s.bestiary['draft-horse'];
    }
    if (s.battle?.monsterId === 'draft-horse') s.battle.monsterId = 'ironhoof';
    // Riders who already cleared the campaign find Tier II and the Spire waiting.
    if (campaignDone(s)) endgameFor(s);
    const sp = s.spindle;
    if (sp && sp.potions > 0) {
      s.items['potion-s'] = (s.items['potion-s'] || 0) + Math.floor(sp.potions);
      sp.potions = 0;
    }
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
// Mirror coins and the rider's bike gear (percent bonuses) onto the shared character.
let sharedSyncKey = '';
// Handlebars (market.js): the crit part of a hit (above FTP) grows by 5x the handlebars' percent.
function handlebarCrit(crit) {
  // Gloves make the same part of the hit land harder.
  const k = (1 + (5 * partBonus(s, 'you', 'handlebars')) / 100) * (1 + partBonus(s, 'you', 'gloves') / 100);
  return crit > 0 && k > 1 ? (1 + crit * k) / (1 + crit) : 1;
}
function syncSharedCharacter() {
  const RC = globalThis.RideCharacter;
  if (!RC || !s) return;
  try {
    const gear = {
      frame: partBonus(s, 'you', 'frame'),
      saddle: partBonus(s, 'you', 'saddle'),
      wheels: partBonus(s, 'you', 'wheels'),
      tires: partBonus(s, 'you', 'tires'),
      helmet: partBonus(s, 'you', 'helmet'),
      handlebars: partBonus(s, 'you', 'handlebars'),
      gloves: partBonus(s, 'you', 'gloves'),
      tunic: partBonus(s, 'you', 'tunic'),
      shoes: partBonus(s, 'you', 'shoes'),
      socks: partBonus(s, 'you', 'socks')
    };
    const k = (s.coins || 0) + '|' + JSON.stringify(gear);
    if (k === sharedSyncKey) return;
    sharedSyncKey = k;
    RC.syncPedalborne(s.coins || 0, gear);
  } catch (e) {
    console.warn('Shared character sync failed', e);
  }
}
let lastSlotMirror = -Infinity;
let migratedChapterLengths = false;
// The home screen's character hub (Spokebound) can buy gear with this save while the game
// sits paused in the background. When nothing is riding, take the stored save instead of
// locking up as if another tab had changed it.
function adoptStoredSave() {
  if (running) return false;
  try {
    const text = localStorage.getItem(key);
    if (!text) return false;
    s = readCharacter(text);
    persistedSave = text;
    sharedSyncKey = '';
    return true;
  } catch {
    return false;
  }
}
// One wallet: coins earned in the other games (and parts bought at the home shop before this
// save existed) wait on the shared character until Pedalborn takes them into this save.
function depositSharedCoins() {
  const RC = globalThis.RideCharacter;
  if (!RC?.takeBank || !s || invalidStoredSave || externalSaveChanged) return;
  try {
    marketFor(s);
    const hub = RC.takeHubGear();
    let parts = 0;
    if (hub)
      for (const [part, tier] of Object.entries(hub))
        if (Number.isInteger(tier) && part in s.gear.you && tier > s.gear.you[part]) {
          s.gear.you[part] = tier;
          parts++;
        }
    const n = RC.takeBank();
    if (n > 0) s.coins = (s.coins || 0) + n;
    if (n > 0 || parts) {
      save({ force: true });
      notice(
        (n > 0 ? '+' + n.toLocaleString() + ' coins from your other rides' : '') +
          (n > 0 && parts ? ' · ' : '') +
          (parts ? parts + (parts === 1 ? ' part' : ' parts') + ' from the shop equipped' : '') +
          '.',
        8000
      );
    }
  } catch (e) {
    console.warn('Shared coin deposit failed', e);
  }
}
function save({ force = false } = {}) {
  if (externalSaveChanged) return;
  try {
    if (localStorage.getItem(key) !== persistedSave && adoptStoredSave()) queueMicrotask(render);
    if (localStorage.getItem(key) !== persistedSave) {
      externalSaveChanged = true;
      running = false;
      parentSend({ type: 'pause' });
      message = 'Character changed in another tab. Export your progress or reload before continuing.';
      $('#save-state').textContent = message;
      return;
    }
    // A guest's own story place is saved, not the host's they are riding.
    const text = characterText(net.place ? withPlace(s, net.place) : s);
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
    syncSharedCharacter();
    $('#save-state').textContent = 'Saved on this device' + (cloud?.statusSuffix() || '');
    cloud?.queue(force);
  } catch {
    $('#save-state').textContent = 'Save unavailable — use Export save';
  }
}
// Award Pedalborn XP; returns what it is worth in shared XP (shown to the rider).
function award(x) {
  const before = level(),
    gain = sharedXp(x, before),
    R = globalThis.RideCharacter;
  s.xp = Math.min(MAX_XP, R ? R.addXp(gain) : s.xp + gain);
  if (level() > before) {
    s.hp = maxHP();
    healParty(1, { revive: true });
    (globalThis.RideLights?.moment('pedalborn', 'levelup'), levelUps.enqueue(before, level()));
    fxOn('you', 'levelup');
    message = 'LEVEL UP! Level ' + level() + '.';
    shareCard('LEVEL UP!', [
      'LEVEL ' + before + ' → ' + level(),
      'MAX HP  ' + maxHP(before) + ' → ' + maxHP(),
      'STAMINA  +' + staminaBonusPercent(before) + '% → +' + staminaBonusPercent(level()) + '%'
    ]);
  }
  if (s.xp === MAX_XP)
    message = 'Character XP limit reached (10,000,000). Export your save to keep a backup.';
  return gain;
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
// One rider weight for every game: the shared character's, or this save's until it has one.
function riderKg() {
  return Number(globalThis.RideCharacter?.summary().weightKg) || s.rider?.weightKg || null;
}
function shareWeight(kg) {
  const R = globalThis.RideCharacter;
  if (!R || !(kg > 0)) return;
  const c = R.load();
  if (c.weightKg === kg) return;
  c.weightKg = kg;
  R.save(c);
}
const riderProfile = mountRiderProfile({
  root,
  getRider: () => (s.rider && riderKg() ? { ...s.rider, weightKg: riderKg() } : s.rider || null),
  onSave: rider => {
    if (externalSaveChanged) return;
    s.rider = rider;
    shareWeight(rider.weightKg);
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
// The ride display's route box always shows the whole route; a categorized climb gets its own
// hills over the stem (stemClimb; owner, Jan 1).
// Endless rides follow Spindlkin's terrainViewport (owner, Dec 30): a rolling five-mile window
// with the rider line held a fifth of the way in, so the line stays put and the road scrolls.
const hudProfileMiles = 0,
  ENDLESS_VIEW_MILES = 5,
  ENDLESS_VIEW_BEHIND = 0.2;
// The road and the route profiles share Spindlkin's road geometry: the route resampled every
// 10 m in the chapter's setting, and its climbs. Cached per route and setting.
// The chapter's biomes (road-view.js CHAPTER_BIOMES). A chapter with two changes at its
// midpoint, where the mini-boss waits; other routes change at their own midpoint, and endless
// routes keep the first.
// Freeroam on the world map (chapter-journey.js): a generated ride is a road across it. A
// journey goes from place to place, each with its scenery, monsters and battle backdrops;
// staying never leaves one. What the rider picked, as { mode, start (a chapter) }:
function pickedWorld() {
  if (!(s.freeroamTier > 1)) {
    if (s.freeroamEpic) return { mode: 'epic', start: 1 };
    if (s.freeroamJourney) return { mode: 'journey', start: journeyStart(s.freeroamJourneyStart) };
    if (s.freeroamStay >= 1) return { mode: 'stay', start: journeyStart(s.freeroamStay) };
  }
  const chapter = Number(s.freeroamChapter) >= 1 ? Math.floor(s.freeroamChapter) : s.chapter || 1;
  return { mode: 'stay', start: Math.min(5, Math.max(1, chapter)) };
}
// The ride's own place on the map goes with its route, so a party rides the same scenery.
const rideWorld = () => s.route?.world || pickedWorld();
function journeyOn() {
  return s.mode === 'training' && !(s.freeroamTier > 1) && rideWorld().mode !== 'stay';
}
function journeyPlan() {
  const r = s.route;
  return {
    ...rideWorld(),
    totalMeters: (r?.distance || 0) + (r?.windowStart || 0),
    seed: Number.isFinite(r?.seed) ? r.seed : Math.round(r?.distance || 1),
    endless: !!r?.endless
  };
}
function journeyChapter() {
  return journeyChapterAt((s.routeMiles || 0) * METERS_PER_MILE, journeyPlan());
}
// The chapter whose place a ride in one place is in.
const stayChapter = () => (s.mode === 'adventure' ? s.chapter : rideWorld().start) || 1;
function roadChapter() {
  return Math.min(5, Math.max(1, journeyOn() ? journeyChapter() : stayChapter()));
}
function roadStops() {
  if (journeyOn() && s.route) {
    // Each chapter's stretch of this road window, split between that chapter's settings.
    const start = s.route.windowStart || 0,
      stops = [];
    // A little past the road that is laid, so a border just ahead is already on its way.
    for (const part of journeyStretches(start, start + s.route.distance + 2500, journeyPlan())) {
      const biomes = chapterBiomes(part.chapter),
        each = (part.to - part.from) / biomes.length;
      biomes.forEach((biome, i) => stops.push({ from: Math.max(0, part.from - start + i * each), biome }));
    }
    if (stops.length) {
      stops[0].from = 0;
      return stops;
    }
  }
  const biomes = chapterBiomes(roadChapter());
  if (biomes.length < 2 || !s.route || s.route.endless) return biomeStops(biomes.slice(0, 1), 0);
  const split =
    s.mode === 'adventure'
      ? (chapterLength() * METERS_PER_MILE) / biomes.length - (s.route.windowStart || 0)
      : s.route.distance / biomes.length;
  return biomeStops(biomes, split);
}
// The biome under the rider right now.
function roadBiome() {
  const meters = Math.max(0, (s.routeMiles || 0) * METERS_PER_MILE - (s.route?.windowStart || 0));
  return biomeAt({ biomeStops: roadStops() }, meters);
}
let roadCache = { key: '', shape: null, climbs: [] };
function roadRoute() {
  if (!s.route?.points?.length || !(s.route.distance > 0)) return null;
  const stops = roadStops(),
    key = [
      s.route.name,
      s.route.distance,
      s.route.points.length,
      s.route.windowStart || 0,
      JSON.stringify(stops)
    ].join('|');
  if (roadCache.key !== key) {
    const n = Math.max(2, Math.ceil(s.route.distance / 10) + 1),
      samples = Array.from({ length: n }, (_, i) => sample(s.route, (i / (n - 1)) * s.route.distance));
    const shape = { samples, totalMeters: s.route.distance, biomeId: stops[0].biome, biomeStops: stops };
    if (s.route.world) shape.seaLevel = 3; // on the world map the sea is always at the same height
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
// level, drawn from all five chapters, so riders who skip the story still meet every monster.
// Picking a chapter (any of them, story or not) uses that chapter's fixed levels.
function freeroamScaled() {
  return s.mode === 'training' && !(Number(s.freeroamChapter) >= 1);
}
function freeroamChapter() {
  const reached = Math.min(s.chapter, CHAPTER_COUNT);
  if (freeroamScaled()) return reached;
  return Math.max(1, Math.min(CHAPTER_COUNT, Math.floor(Number(s.freeroamChapter))));
}
function hpReadyForBattle() {
  return s.hp >= (maxHP() * HEALING.encounterMinPercent) / 100;
}
function encounter(kind, forcedCount = null) {
  // A guest's fights are the host's (followFight).
  if (partyGuest()) return;
  if (externalSaveChanged || !live.connected || introView) return;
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
  if (s.battle || s.reward || fell || levelUp) {
    message = 'Finish your current encounter first.';
    return;
  }
  showEncounterView();
  const run = liveSpire(),
    tier = run ? 1 : activeTier(s);
  const contentChapter = run
      ? spireChapter(run.floor)
      : tier > 1
        ? tierChapter()
        : s.mode === 'adventure'
          ? Math.min(s.chapter, CHAPTER_COUNT)
          : freeroamScaled()
            ? journeyOn()
              ? journeyChapter()
              : s.freeroamStay >= 1
                ? roadChapter() // staying in one place: its own monsters
                : tierChapter()
            : freeroamChapter(),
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
  } else if (kind === 'guardian') {
    // The Spire floor's guardian: an alpha at the floor's level and HP.
    if (!run) return;
    s.battle = makeBattle('summit', {
      chapter: contentChapter,
      level: spireLevel(level(), run.floor),
      ftp: riderFTP(s),
      form: 'alpha'
    });
    scaleFoes(s.battle, spireHP(run.floor));
    s.battle.spire = run.floor;
    s.battle.spireGuardian = true;
  } else if (kind === 'gate') {
    // The guardian of your highest tier: Chapter 5's boss, three levels a tier stronger.
    const t = endgameFor(s).tier;
    s.battle = makeBattle('boss', { chapter: CHAPTER_COUNT, level: gateLevel(t), ftp: riderFTP(s) });
    s.battle.gate = t;
    scaleFoes(s.battle, 1, tierRewards(t).xp);
  } else if (kind === 'enemy') {
    const roll = Math.random(),
      count = forcedCount ?? (roll < 0.1 ? 3 : roll < 0.3 ? 2 : 1),
      group = chapterEncounterGroup(contentChapter, s.chapterEncounter, count);
    s.chapterEncounter = group.state;
    const fights = group.monsterIds.map(monsterId =>
      makeBattle('enemy', {
        chapter: contentChapter,
        level: run
          ? spireLevel(level(), run.floor)
          : tier > 1
            ? tierEncounterLevel(tier)
            : freeroamScaled()
              ? scaledEncounterLevel(level())
              : encounterLevel(contentChapter, contentMiles),
        monsterId,
        ftp: riderFTP(s)
      })
    );
    s.battle = enemyGroup(fights);
    if (run) {
      scaleFoes(s.battle, spireHP(run.floor));
      s.battle.spire = run.floor;
    } else if (tier > 1) {
      scaleFoes(s.battle, 1, tierRewards(tier).xp);
      s.battle.tier = tier;
    }
  } else
    s.battle = makeBattle(
      'summit',
      freeroamScaled()
        ? { chapter: contentChapter, level: level(), ftp: riderFTP(s) }
        : { chapter: contentChapter, level: summitLevel(contentChapter, contentMiles), ftp: riderFTP(s) }
    );
  if (partyOn() && s.battle) partyScaleFight(s.battle);
  message =
    kind === 'summit'
      ? 'SUMMIT BOSS! Resistance held for battle.'
      : kind === 'guardian'
        ? 'FLOOR ' + run.floor + ' GUARDIAN! Beat it before the clock runs out.'
        : kind === 'gate'
          ? tierName(s.battle.gate) + ' GUARDIAN! Win to open ' + tierName(s.battle.gate + 1) + '.'
          : kind === 'boss' || kind === 'mini'
            ? bossIntro(s.battle)
            : 'An enemy stands in your way.';
  save();
  render();
}
// ---- After the campaign (endgame.js): World Tiers, the Spire, Renown -------------------
// A fight pulls the party together (in the real mode, the back arrives over a few seconds).
function nextEncounterKind() {
  if (PARTY_PREVIEW && !inParty()) regroupParty();
  return nextEncounterKindRaw();
}
function nextEncounterKindRaw() {
  const run = liveSpire();
  if (run) return spireNext(run) === 'guardian' ? 'guardian' : 'enemy';
  const e = s.mode === 'training' && campaignDone(s) ? endgameFor(s) : null;
  return e && e.tier >= 2 && activeTier(s) === e.tier && e.gateMiles >= TIER.gateMiles ? 'gate' : 'enemy';
}
function liveSpire() {
  return s.spireRun && !s.spireRun.done ? s.spireRun : null;
}
const potionBoost = () => 1 + renownBonus(s, 'alchemy') / 100;
// Enemy HP times `hp` (the Spire), XP times `xp` (tiers). A group's total stays its parts' sum.
function scaleFoes(b, hp = 1, xp = 1) {
  if (Array.isArray(b.enemies)) {
    for (const e of b.enemies) {
      e.max = Math.round(e.max * hp);
      e.hp = Math.min(e.max, Math.round(e.hp * hp));
      if (Number.isFinite(e.reward)) e.reward = Math.round(e.reward * xp);
    }
    b.hp = b.enemies.reduce((n, e) => n + e.hp, 0);
    b.max = b.enemies.reduce((n, e) => n + e.max, 0);
  } else {
    b.max = Math.round(b.max * hp);
    b.hp = Math.min(b.max, Math.round(b.hp * hp));
  }
  b.reward = Math.round((b.reward || 0) * xp);
}
// Coins: a tier pays more coins than XP, and Fortune adds its share.
function coinBoost(b) {
  const t = b.tier || b.gate || 0,
    r = t > 1 ? tierRewards(t) : null;
  return (r ? r.coins / r.xp : 1) * (1 + renownBonus(s, 'fortune') / 100);
}
const spireClock = seconds => {
  const n = Math.max(0, Math.ceil(seconds));
  return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
};
function enterSpire(floor) {
  if (!canPlan()) return false;
  const route = generateRoute(5, 'climbing');
  route.endless = true;
  route.windowStart = 0;
  route.name = 'The Spire';
  useRoute(route);
  const run = startSpire(s, floor);
  // Every run starts fresh: full HP for you and the party.
  s.hp = maxHP();
  healParty(1, { revive: true });
  s.nextEncounter = SPIRE.gap;
  message =
    'THE SPIRE · FLOOR ' +
    run.floor +
    '. ' +
    SPIRE.fights +
    ' fights and the guardian in ' +
    SPIRE.seconds / 60 +
    ' minutes. The clock starts when you pedal.';
  save();
  render();
  return true;
}
function endSpire(text, card) {
  s.spireRun = null;
  s.nextEncounter = encounterDelay(false);
  message = text;
  notice(text, 9000);
  if (card) shareCard(card[0], card.slice(1));
}
function spireTimeUp() {
  const run = s.spireRun,
    out = failSpire(s, run, 'time');
  if (s.battle?.spire) {
    music.endBattle('death');
    fell = {
      ...fellStats(s.battle, fightSeconds()),
      title: "TIME'S UP",
      rows: [['THE SPIRE', 'FLOOR ' + out.floor + ' STAYS OPEN']]
    };
    s.battle = null;
  }
  endSpire(
    "TIME'S UP on floor " +
      out.floor +
      '. The Spire spits you out. Floor ' +
      out.floor +
      ' stays open: try again.'
  );
  save();
}
function restoreRewardState() {
  // A victory screen saved without details (very old saves): show a plain one.
  if (s.reward && !s.pendingReward) s.pendingReward = battleRewards({ kind: 'enemy', reward: 0 });
}
function finish(win) {
  const b = s.battle;
  if (!b) return;
  // A teammate who went down climbs back on the bike at 25% once the fight is over.
  if (partyOn()) {
    for (const m of partyMates()) if (mateHP(m) <= 0) partySim.hp[m.role] = Math.round(mateMaxHP(m) * 0.25);
    // You too, when the party won without you.
    if (win && (b.youDown || s.hp <= 0)) {
      s.hp = Math.round(maxHP() * 0.25);
      delete b.youDown;
    }
  }
  // An Auto Revive (market.js): you and your party get up at 50% HP and fight on.
  if (!win && takeItem(s, 'auto-revive')) {
    s.hp = Math.round(maxHP() * 0.5);
    const hp = partyHP(),
      joined = currentParty();
    for (const role of ['healer', 'knight'])
      if (joined[role]) hp[role] = Math.max(hp[role], Math.round(partyMaxHP(role) * 0.5));
    hud.pop?.({ amount: 0, kind: 'knock', tag: 'AUTO REVIVE!' });
    notice('AUTO REVIVE! The party gets back up at 50% HP. Fight on!', 6000);
    save();
    return;
  }
  // The host's fight is over for everyone: guests take their own rewards from it.
  if (net.role === 'host' && inParty())
    partyBus({ op: 'send', kind: 'fight', data: { end: true, win, ...fightMessage(b, ...hostFightHP()) } });
  const fightTime = fightSeconds(),
    xpBefore = s.xp,
    levelBefore = level();
  music.endBattle(win ? 'victory' : 'death');
  const down = win ? null : fellStats(b, fightTime);
  const fresh = noteDefeats(b, win);
  s.battle = null;
  s.reward = false;
  s.pendingReward = null;
  s.nextEncounter = encounterDelay();
  if (win) {
    lootDrop(b);
    const rewards = battleRewards(b);
    if (s.session) {
      if (b.kind === 'enemy' && !Array.isArray(b.enemies)) s.session.monsters++;
      else if (b.kind !== 'enemy') s.session.bosses++;
    }
    const fightXp = rewards.xp;
    rewards.xp = Math.round(award(fightXp)); // shown in shared XP
    // The reward is a choice (choose()): heal the party, or take the win's coins.
    const healed = 0;
    rewards.coins = Math.round(coinsForWin(fightXp) * coinBoost(b) * (1 + (loot().coins || 0) / 100));
    // Fallen companions dust themselves off at 10% HP once the fight is won.
    const hp = partyHP(),
      joined = currentParty();
    for (const role of ['healer', 'knight'])
      if (joined[role] && hp[role] <= 0) hp[role] = Math.max(1, Math.round(partyMaxHP(role) * 0.1));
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
        healed: Math.max(0, healed),
        redChest: !!b.redChest,
        redSeconds: Math.round(b.redSeconds || 0)
      }
    };
    if (b.kind === 'boss' && b.mini) {
      // A mini-boss: a full heal, its after-scene, and the road goes on.
      const mini = (s.minis ||= {})[s.chapter] || {};
      s.minis[s.chapter] = { ...mini, beaten: true };
      s.pendingReward.stats.healed = Math.max(0, healed) + (maxHP() - s.hp);
      s.hp = maxHP();
      healParty(1, { revive: true });
      s.pendingReward.afterScenes = [
        chapterScene(Math.min(s.chapter, CHAPTER_COUNT), 'mini-after')?.id
      ].filter(Boolean);
    } else if (b.kind === 'boss' && !b.gate) {
      // The after-boss scene (and, after Chapter 5, the ending) play once the reward is chosen.
      s.pendingReward.afterScenes = [b.rescued ? 'rescue' : '', 'after', 'end']
        .map(at => at && chapterScene(Math.min(s.chapter, CHAPTER_COUNT), at)?.id)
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
        endgameFor(s);
        parentSend({ type: 'story-complete' });
      }
    }
    if (b.kind !== 'enemy' && !b.spire && !b.gate)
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
      ' XP · Choose: heal ' +
      rewards.healPercent +
      '% or ' +
      fmt(rewards.coins) +
      ' coins.';
    if (b.spire && liveSpire()) {
      const run = s.spireRun;
      if (b.spireGuardian) {
        const out = clearFloor(s, run);
        postFloor(out, run);
        endSpire(
          'FLOOR ' +
            out.floor +
            ' CLEARED with ' +
            spireClock(run.left) +
            ' left! +' +
            out.shards +
            ' Dragonbone Shards. Floor ' +
            out.next +
            ' is open.',
          [
            'SPIRE FLOOR ' + out.floor + ' CLEARED',
            spireClock(run.left) + ' LEFT · +' + out.skip + ' FLOOR' + (out.skip > 1 ? 'S' : ''),
            'BEST FLOOR ' + out.best,
            'LEVEL ' + level()
          ]
        );
      } else {
        run.cleared++;
        s.nextEncounter = SPIRE.gap;
        message =
          'FLOOR ' +
          run.floor +
          ' · ' +
          run.cleared +
          '/' +
          SPIRE.fights +
          (spireNext(run) === 'guardian' ? ' · THE GUARDIAN IS NEXT.' : ' · KEEP CLIMBING.');
      }
    } else if (b.gate) {
      const opened = winGate(s, b.gate);
      message =
        tierName(b.gate) +
        ' GUARDIAN FALLS! ' +
        (opened ? tierName(b.gate + 1) + ' IS OPEN: pick it in Freeroam. ' : '') +
        message;
      if (opened)
        shareCard(tierName(b.gate + 1) + ' UNLOCKED', [
          b.name + ' DEFEATED',
          'XP EARNED  +' + rewards.xp,
          'LEVEL ' + level()
        ]);
    }
  } else if (b.spire && liveSpire()) {
    // Down in the Spire: the run ends, the floor stays open. You wake outside, rested.
    const out = failSpire(s, s.spireRun, 'down');
    s.hp = maxHP();
    healParty(1, { revive: true });
    endSpire('You fall on floor ' + out.floor + '. The run ends; floor ' + out.floor + ' stays open.');
    down.rows = [['THE SPIRE', 'FLOOR ' + out.floor + ' STAYS OPEN']];
  } else if (b.kind === 'boss' && !b.mini && !b.gate && s.mode === 'adventure') {
    // The chapter boss waits at the end of the road: you rest there and try again when you like.
    s.hp = maxHP();
    healParty(1, { revive: true });
    s.bossLosses = (s.bossLosses || 0) + 1;
    down.rows = [
      ['YOU ARE RESTED', 'FULL HP'],
      ['MILES LOST', 'NONE']
    ];
    message =
      'You fall, and rest by the road. ' +
      (b.name || 'The chapter boss') +
      ' waits. Try again when you are ready, or gain a few levels in Freeroam first.';
  } else {
    // A fall never costs miles (owner, Jan 1): you ride on from here at half HP.
    s.hp = Math.max(1, Math.round((maxHP() * HEALING.lossHPPercent) / 100));
    if (s.mode === 'adventure') healParty(HEALING.lossHPPercent / 100, { revive: true });
    if (b.kind === 'boss' && b.mini) {
      // A mini-boss never blocks the road: it waits a little further on for a rematch.
      const mini = (s.minis ||= {})[s.chapter] || {};
      s.minis[s.chapter] = { ...mini, next: s.miles + MINI_REMATCH_MILES };
    } else if (b.gate) loseGate(s);
    else if (b.kind === 'boss') s.bossLosses = (s.bossLosses || 0) + 1;
    down.rows = [['YOU LIMP ON AT', HEALING.lossHPPercent + '% HP']];
    if (s.mode === 'adventure') down.rows.push(['MILES LOST', 'NONE']);
    if (b.gate) down.rows.push(['THE GUARDIAN WAITS', TIER.gateRetryMiles + ' MILES ON']);
    else if (b.mini) down.rows.push(['IT WAITS', MINI_REMATCH_MILES + ' MILES ON']);
    message =
      'Battle lost. No XP. You limp on at ' +
      HEALING.lossHPPercent +
      '% HP. ' +
      (s.mode === 'adventure' ? 'No miles lost. ' : '') +
      (b.gate
        ? 'The ' + tierName(b.gate) + ' guardian waits ' + TIER.gateRetryMiles + ' miles on.'
        : b.kind !== 'boss'
          ? 'Keep riding.'
          : b.mini
            ? b.name + ' waits ' + MINI_REMATCH_MILES + ' miles down the road.'
            : 'Grind a few levels in Freeroam for more HP and stamina, then try again.');
  }
  if (fresh.length) message += ' NEW IN THE BESTIARY: ' + fresh.join(', ') + '.';
  fell = down;
  save();
}
// What beat you: every enemy still standing, and how much HP they had left between them.
function fellStats(b, seconds) {
  const foes = Array.isArray(b.enemies) && b.enemies.length ? b.enemies : [b],
    up = foes.filter(e => (Number(e.hp) || 0) > 0),
    max = foes.reduce((n, e) => n + (Number(e.max) || 0), 0),
    left = foes.reduce((n, e) => n + Math.max(0, Number(e.hp) || 0), 0),
    one = up[0] || b;
  return {
    title: 'YOU FELL',
    foe:
      up.length > 1
        ? up.length + ' ENEMIES'
        : String(one.name || b.name || 'ENEMY').toUpperCase() + ' LV ' + (one.level || b.level || 1),
    left: max > 0 ? Math.max(1, Math.round((left / max) * 100)) : 0,
    seconds: Math.round(seconds),
    rows: [],
    risen: 0
  };
}
const fellShare = () => (fell ? Math.min(1, fell.risen / RISE_SECONDS) : 1);
// While you are down the HP bar fills with the get-up bar, from empty to what you wake with.
const shownHP = () => s.hp * fellShare();
function getUp() {
  if (!fell) return;
  fell = null;
  clickArmed = false;
  render();
}
function hudFellField(f) {
  const bg = BATTLE_BACKGROUNDS[battleChapter()];
  const row = (label, value, gold) =>
    '<div><dt>' +
    safeText(label) +
    '</dt><dd' +
    (gold ? ' class="gold"' : '') +
    '>' +
    safeText(value) +
    '</dd></div>';
  return (
    (bg
      ? '<div class="cq-fld cq-fld-art"' +
        fieldArtStyle(bg) +
        '><div class="cq-fld-sky"></div><div class="cq-fld-backdrop"></div>' +
        FIELD_LIGHT +
        '</div>'
      : '<div class="cq-fld"><div class="cq-fld-sky"></div>' + FIELD_LIGHT + '</div>') +
    '<div class="cq-fell"><section class="cq-fell-card"><h3>' +
    safeText(f.title) +
    '</h3><dl>' +
    row(f.foe, f.left + '% HP LEFT') +
    row('BATTLE TIME', phaseClock(f.seconds)) +
    row('COINS KEPT', fmt(s.coins || 0), true) +
    f.rows.map((r, i) => row(r[0], r[1], !i)).join('') +
    '</dl>' +
    riseButton() +
    '</section></div>'
  );
}
function riseButton() {
  return (
    '<button type="button" class="cq-rise" data-rise="1" style="--rise:' +
    Math.round(fellShare() * 100) +
    '%"><span>PEDAL TO GET UP</span></button>'
  );
}
// ---- Items (market.js) ----------------------------------------------------------------
// The party uses potions, tonics and revives on its own: anyone under 30% HP (you first), a
// fallen companion, or your stamina under 30%. Maren hands them out while she stands.
let autoItemCd = 0;
function itemGiver(target) {
  const alive = aliveParty();
  if (alive.healer) return target === 'you' ? 'MAREN GIVES YOU ' : 'MAREN GIVES ' + target + ' ';
  if (alive.knight) return target === 'you' ? 'TAMSIN GIVES YOU ' : 'TAMSIN GIVES ' + target + ' ';
  return target === 'you' ? 'YOU DRINK ' : 'YOU GIVE ' + target + ' ';
}
function autoItems(dt) {
  autoItemCd = Math.max(0, autoItemCd - dt);
  if (autoItemCd > 0 || !s.items || !Object.keys(s.items).length || s.reward) return;
  const joined = currentParty(),
    hp = partyHP();
  for (const role of ['knight', 'healer'])
    if (joined[role] && hp[role] <= 0 && takeItem(s, 'revive')) {
      hp[role] = Math.round(partyMaxHP(role) * 0.5);
      fxOn(role, 'revive');
      notice(itemGiver(PARTY[role].name) + 'A REVIVE POTION. ' + PARTY[role].name + ' IS BACK UP!', 5000);
      autoItemCd = 4;
      return;
    }
  // No potions while the King's Judgment drains the rider: it is scripted (ironhoofRescue).
  if (s.battle?.rescue) return;
  if (partyOn() && s.battle?.youDown && !partyGuest()) {
    if (takeItem(s, 'revive')) {
      s.hp = Math.round(maxHP() * 0.5);
      delete s.battle.youDown;
      fxOn('you', 'revive');
      notice('A REVIVE POTION. YOU ARE BACK IN THE FIGHT!', 5000);
      autoItemCd = 4;
    }
    return;
  }
  const people = [['you', s.hp, maxHP()]];
  for (const role of ['knight', 'healer'])
    if (joined[role] && hp[role] > 0) people.push([role, hp[role], partyMaxHP(role)]);
  for (const [who, now, max] of people) {
    if (!(max > 0) || now / max >= AUTO_USE_BELOW) continue;
    const potion = pickRestore(s.items, 'heal', now / max);
    if (!potion || !takeItem(s, potion.id)) continue;
    const gain = Math.round(Math.min(max - now, max * potion.amount * potionBoost()));
    if (who === 'you') s.hp += gain;
    else hp[who] += gain;
    hud.pop?.({ amount: gain, kind: 'heal', tag: '+' + fmt(gain) });
    fxOn(who, 'potion');
    notice(
      itemGiver(who === 'you' ? 'you' : PARTY[who].name) + 'A ' + potion.name + ' · +' + fmt(gain) + ' HP',
      4000
    );
    autoItemCd = 4;
    return;
  }
  if (s.stamina < AUTO_USE_BELOW * 100) {
    const tonic = pickRestore(s.items, 'stamina', s.stamina / 100);
    if (tonic && takeItem(s, tonic.id)) {
      s.stamina = Math.min(STAMINA.max, s.stamina + tonic.amount);
      fxOn('you', 'tonic');
      notice(itemGiver('you') + 'A ' + tonic.name + ' · +' + tonic.amount + '% STAMINA', 4000);
      autoItemCd = 4;
    }
  }
}
// What the bag can use right now.
function bagContext() {
  const joined = currentParty(),
    hp = partyHP(),
    down = ['healer', 'knight'].filter(r => joined[r] && hp[r] <= 0).length;
  const hurt =
    s.hp < maxHP() || ['healer', 'knight'].some(r => joined[r] && hp[r] > 0 && hp[r] < partyMaxHP(r));
  return {
    battle: s.battle ? s.battle.kind : null,
    adventure: s.mode === 'adventure' && s.chapter <= CHAPTER_COUNT,
    whetted: !!s.battle?.whet,
    hpFull: !hurt,
    staminaFull: s.stamina >= STAMINA.max,
    down
  };
}
function useItem(id) {
  const item = itemById(id);
  if (!item || usable(id, bagContext()) || !takeItem(s, id)) return false;
  const joined = currentParty(),
    hp = partyHP();
  if (item.kind === 'heal') {
    // The most hurt party member, you included.
    const people = [['you', s.hp, maxHP()]];
    for (const role of ['knight', 'healer'])
      if (joined[role] && hp[role] > 0) people.push([role, hp[role], partyMaxHP(role)]);
    const [who, now, max] = people.reduce((a, b) => (b[1] / b[2] < a[1] / a[2] ? b : a));
    const gain = Math.round(Math.min(max - now, max * item.amount * potionBoost()));
    if (who === 'you') s.hp += gain;
    else hp[who] += gain;
    fxOn(who, 'potion');
    notice((who === 'you' ? 'You' : PARTY[who].name) + ' +' + fmt(gain) + ' HP', 4000);
  } else if (item.kind === 'stamina') {
    s.stamina = Math.min(STAMINA.max, s.stamina + item.amount);
    fxOn('you', 'tonic');
    notice('+' + item.amount + '% stamina', 4000);
  } else if (item.kind === 'revive') {
    const role = ['knight', 'healer'].find(r => joined[r] && hp[r] <= 0);
    hp[role] = Math.round(partyMaxHP(role) * 0.5);
    fxOn(role, 'revive');
    notice(PARTY[role].name + ' is back up!', 4000);
  } else if (item.kind === 'elixir') {
    s.hp = maxHP();
    s.stamina = STAMINA.max;
    healParty(1, { revive: true });
    for (const who of ['you', 'healer', 'knight']) if (who === 'you' || joined[who]) fxOn(who, 'revive');
    notice('ELIXIR! The whole party is restored.', 5000);
  } else if (item.kind === 'whetstone') {
    s.battle.whet = true;
    notice('Your blade is sharp: +' + Math.round(WHETSTONE_BONUS * 100) + '% damage this fight.', 5000);
  } else if (item.kind === 'smoke') {
    music.endBattle('victory');
    s.battle = null;
    s.nextEncounter = encounterDelay(false);
    message = 'SMOKE BOMB! You slip away. No reward, no harm.';
  } else if (item.kind === 'repel') {
    s.repelUntil = s.rideMiles + REPEL_MILES;
    notice('You ring the bell. No random fights for ' + REPEL_MILES + ' miles.', 6000);
  } else if (item.kind === 'tent') {
    s.hp = maxHP();
    healParty(1, { revive: true });
    notice('You pitch a tent. Everyone rests to full HP.', 6000);
  }
  save();
  render();
  return true;
}

// ---- Market and bag menus ----------------------------------------------------------------
// A stack of short lists (market.js builds them). − moves down, + picks; Enter / Escape and
// the arrow keys work too, and every row can be clicked. While a menu is open the Click
// answers it instead of shifting (reward-state).
const MARKET_WINDOW_SECONDS = 45,
  HOLD_SECONDS = 3;
let marketOpenUntil = 0,
  menu = null,
  holdStart = 0,
  holdTimer = 0;
const menuDialog = document.createElement('dialog');
menuDialog.className = 'cq-route-dialog cq-menu-dialog';
root.append(menuDialog);
const holdBadge = document.createElement('div');
holdBadge.className = 'cq-hold';
holdBadge.innerHTML = '<span class="cq-hold-label"></span><i></i>';
holdBadge.hidden = true;
root.append(holdBadge);
holdBadge.addEventListener('click', () => openMenu(marketReady() ? 'market' : 'bag'));
const marketReady = () => !running || performance.now() < marketOpenUntil;
function menuModel() {
  if (!menu) return null;
  if (menu.kind === 'spire') return spireMenu(s);
  if (menu.kind === 'renown') return renownMenu(s, level());
  return menu.kind === 'market'
    ? marketMenu(s, menu.path, currentParty())
    : bagMenu(s, menu.path, bagContext());
}
function openMenu(kind) {
  if (externalSaveChanged || (kind === 'market' && !marketReady())) return;
  menu = { kind, path: [], focus: 0 };
  marketFor(s);
  if (!menuDialog.open) menuDialog.showModal();
  renderMenu();
  render();
}
function closeMenu() {
  menu = null;
  if (menuDialog.open) menuDialog.close();
  render();
}
function firstFocus(model) {
  const i = model.rows.findIndex(r => !r.disabled);
  return i < 0 ? model.rows.length - 1 : i;
}
function renderMenu() {
  const model = menuModel();
  if (!model) return;
  menu.focus = Math.max(0, Math.min(model.rows.length - 1, menu.focus));
  menuDialog.innerHTML =
    '<div class="cq-menu-head"><h2>' +
    safeText(model.title) +
    '</h2><span class="cq-gold">' +
    safeText(
      model.currency || fmt(s.coins || 0) + ' COINS' + (s.shards > 0 ? ' · ' + fmt(s.shards) + ' SHARDS' : '')
    ) +
    '</span></div><div class="cq-menu-rows">' +
    model.rows
      .map(
        (r, i) =>
          '<button type="button" data-menu-row="' +
          safeText(r.id) +
          '" class="' +
          (i === menu.focus ? 'focused' : '') +
          '"' +
          (r.disabled && !['back', 'close'].includes(r.id) ? ' aria-disabled="true"' : '') +
          '><span><b>' +
          safeText(r.label) +
          '</b>' +
          (r.detail ? '<small>' + safeText(r.detail) + '</small>' : '') +
          '</span>' +
          (r.note ? '<em>' + safeText(r.note) + '</em>' : '') +
          '</button>'
      )
      .join('') +
    '</div>' +
    (model.help ? '<p class="cq-menu-note">' + safeText(model.help) + '</p>' : '') +
    '<p class="cq-menu-help">CLICK − NEXT · + SELECT · ↑↓ ENTER ESC</p>';
  const focused = menuDialog.querySelector('.focused');
  focused?.scrollIntoView?.({ block: 'nearest' });
  // Keep keyboard focus on the highlighted row (the redraw replaced the old one).
  if (menuDialog.open) focused?.focus({ preventScroll: true });
}
function menuMove(step) {
  const model = menuModel();
  if (!model) return;
  const n = model.rows.length;
  for (let k = 1; k <= n; k++) {
    const i = (((menu.focus + step * k) % n) + n) % n;
    if (!model.rows[i].disabled || ['back', 'close'].includes(model.rows[i].id)) {
      menu.focus = i;
      break;
    }
  }
  renderMenu();
}
function menuPick(id) {
  const model = menuModel();
  if (!model) return;
  const row = model.rows.find(r => r.id === id) || model.rows[menu.focus];
  if (!row) return;
  if (row.id === 'close') return closeMenu();
  if (row.id === 'back') {
    menu.path.pop();
    menu.focus = 0;
    renderMenu();
    menu.focus = firstFocus(menuModel());
    return renderMenu();
  }
  if (row.disabled) return;
  if (menu.kind === 'spire') {
    if (row.id.startsWith('floor-')) {
      closeMenu();
      enterSpire(Number(row.id.slice(6)));
    }
    return;
  }
  if (menu.kind === 'renown') {
    if (row.id === 'reset') resetRenown(s);
    else {
      const out = spendRenown(s, row.id, level());
      if (!out.ok) notice(out.reason, 3000);
    }
    s.hp = Math.min(s.hp, maxHP());
    save();
    renderMenu();
    return render();
  }
  if (menu.kind === 'market') {
    const [section, part] = menu.path;
    if (row.id === 'masterwork') {
      const who = MARKET_PARTS[part].party ? menu.path[2] : 'you',
        out = masterworkPart(s, who, part);
      notice(
        out.ok
          ? 'MASTERWORKED +' +
              out.rank +
              (out.milestone ? ' · MILESTONE!' : '') +
              ' · ' +
              fmt(s.shards) +
              ' shards left.'
          : out.reason,
        4000
      );
      if (out.ok) save();
      renderMenu();
      return render();
    }
    if (row.id === 'buy') {
      const info = MARKET_PARTS[part],
        who = info.party ? menu.path[2] : 'you',
        tier = Number(String(info.party ? menu.path[3] : menu.path[2]).replace('tier-', ''));
      const out = buyPart(s, who, part, tier);
      notice(out.ok ? 'Bought! Your new part is fitted.' : out.reason, 4000);
      if (out.ok) {
        menu.path.pop();
        save();
      }
    } else if (section === 'items' && part && row.id.startsWith('buy-')) {
      const n =
        row.id === 'buy-max' ? Math.floor((s.coins || 0) / itemById(part).price) : Number(row.id.slice(4));
      const out = buyItem(s, part, n);
      notice(out.ok ? 'Bought ' + out.count + ' × ' + itemById(part).name + '.' : out.reason, 4000);
      if (out.ok) save();
    } else menu.path.push(row.id);
  } else {
    if (row.id === 'use') {
      useItem(menu.path[0]);
      menu.path = [];
    } else menu.path.push(row.id);
  }
  menu.focus = 0;
  if (!menu) return;
  menu.focus = firstFocus(menuModel());
  renderMenu();
  render();
}
menuDialog.addEventListener('click', e => {
  const b = e.target.closest('[data-menu-row]');
  if (b) menuPick(b.dataset.menuRow);
});
menuDialog.addEventListener('keydown', e => {
  if (['ArrowDown', '-'].includes(e.key)) menuMove(1);
  else if (e.key === 'ArrowUp') menuMove(-1);
  else if (['Enter', '+', '='].includes(e.key)) {
    const b = menuDialog.querySelector('.focused');
    menuPick(b?.dataset.menuRow);
  } else return;
  e.preventDefault();
});
// Escape steps back a level, and closes the menu from the top.
menuDialog.addEventListener('cancel', e => {
  e.preventDefault();
  if (menu?.path.length) menuPick('back');
  else closeMenu();
});
menuDialog.addEventListener('close', () => {
  if (menu) {
    menu = null;
    render();
  }
});
// Holding Click + for 3 s opens the market (at an inn, or off the bike) or the bag. The
// press already shifted up one gear, so the app is asked to shift back (click-hold).
let holdShownFor = false;
function canHoldMenu() {
  return !menu && !s.reward && !fell && !tipView && !introView && !externalSaveChanged;
}
function startHold() {
  if (holdStart || !canHoldMenu()) return;
  holdStart = performance.now();
  clearTimeout(holdTimer);
  holdTimer = setTimeout(() => {
    holdStart = 0;
    syncHoldBadge();
    if (!canHoldMenu()) return;
    parentSend({ type: 'click-hold' });
    openMenu(marketReady() ? 'market' : 'bag');
  }, HOLD_SECONDS * 1000);
  syncHoldBadge();
}
function stopHold() {
  if (!holdStart) return;
  holdStart = 0;
  clearTimeout(holdTimer);
  syncHoldBadge();
}
function syncHoldBadge() {
  if (holdShownFor !== !!holdStart) {
    holdShownFor = !!holdStart;
    render(); // the HUD's HOLD + hint fills while held
  }
  const atMarket = running && performance.now() < marketOpenUntil;
  // Shown while holding, and while an inn's market is open (the reminder that it is there).
  // On the ride page the HUD carries a permanent HOLD + hint instead of this pop-up badge.
  const hudShown = view === 'ride' && root.querySelector('.cq-game')?.dataset.cqPage === 'ride';
  holdBadge.hidden = hudShown || !(holdStart || atMarket) || !!menu || !!s.reward || !!introView;
  holdBadge.classList.toggle('market', atMarket);
  holdBadge.classList.toggle('holding', !!holdStart);
  holdBadge.querySelector('.cq-hold-label').textContent =
    (holdStart ? 'HOLD… ' : 'HOLD + · ') + (marketReady() ? 'MARKET' : 'BAG');
}
setInterval(syncHoldBadge, 1000);
// A companion takes a hit (softened by their own tires). Reaching 0 HP, they fall.
function hurtAlly(role, damage) {
  if (!(damage > 0)) return;
  const hp = partyHP();
  if (hp[role] <= 0) return;
  hp[role] = Math.max(0, hp[role] - damage * (1 - partBonus(s, role, 'tires') / 100));
  if (hp[role] <= 0) {
    hud.pop?.({ amount: 0, kind: 'knock', tag: PARTY[role].name + ' IS DOWN' });
    notice(PARTY[role].name + ' falls! A revive potion will bring her back.', 6000);
  }
}
// Who rides with you (techs.js → PARTY): Maren from Chapter 2, Dame Tamsin from Chapter 4.
// ---- Party preview (Dec 2026) ----------------------------------------------------------
// A look at a 3-rider party before any networking: with ?party=preview on the game's URL,
// two computer-ridden teammates ride with you, on the road and in battle. Each is a rider
// like you, from their own save (here: sample characters with a level and an FTP), dealing
// damage from their effort against their own FTP. Maren and Dame Tamsin stay home: no
// healing or tanking in a party. Enemy HP and damage scale with the riders who start the
// fight and hits are shared evenly, so each rider faces the fight they would solo.
function mateWatts(m) {
  if (m.live) return m.rider.running ? m.rider.watts : 0;
  // Their watts show the same effort the band and segments use (mateEffortShare).
  const effort = running && power > 0 ? power / Math.max(1, riderFTP(s)) : 0,
    target = Math.round(m.ftp * effort * mateEffortShare(m));
  mateLive[m.role] =
    mateLive[m.role] === undefined
      ? target
      : Math.round(mateLive[m.role] + (target - mateLive[m.role]) * 0.35);
  return mateLive[m.role];
}
// ---- Party band and segments (party preview) --------------------------------------------
// Riders ride their own speed. Inside BAND.free metres nothing pulls anyone; past it the rider
// behind is helped (1% per 10 m over, up to +30%; the leader is never slowed), and past
// BAND.stretch they bridge. Segments switch the band off: categorized climbs (KOM) and a
// 400 m sprint every 2.5 miles. After a segment the band regroups the party harder for a
// minute. Fights only start with everyone inside the free zone.
// Preview speeds are "handicap": each rider's speed follows their effort against their own
// FTP, so a teammate at 105% of theirs keeps pace with you at 105% of yours.
// Each teammate's HP comes from their own level (their own gear, in real party mode).
const mateMaxHP = m => (m.live ? m.rider.hpMax : baseMaxHP(m.level));
function mateHP(m) {
  // A real teammate owns their HP between fights; in a fight the host's game keeps it.
  if (m.live && !s.battle) return (partySim.hp[m.role] = m.rider.hp);
  if (m.live && !Number.isFinite(partySim.hp[m.role])) partySim.hp[m.role] = m.rider.hp;
  const hp = partySim.hp[m.role];
  return (partySim.hp[m.role] = Number.isFinite(hp) ? Math.max(0, Math.min(mateMaxHP(m), hp)) : mateMaxHP(m));
}
const aliveMates = () => partyMates().filter(m => mateHP(m) > 0);
// A party fight: enemy HP and damage times the riders who start it.
function partyScaleFight(b) {
  for (const m of partyMates()) if (m.live) partySim.hp[m.role] = m.rider.hp;
  const riders = 1 + aliveMates().length;
  if (riders < 2) return;
  scaleFoes(b, riders);
  b.dps = (b.dps || 0) * riders;
  if (Array.isArray(b.enemies)) for (const e of b.enemies) if (Number.isFinite(e.dps)) e.dps *= riders;
  b.partySize = riders;
}
// Teammates' damage this step: their watts against their own FTP, at your FTP's scale (enemy
// HP is set from yours), so a teammate at 105% of their FTP hits like you at 105% of yours.
function mateDamagePerSecond() {
  return aliveMates().reduce(
    (n, m) =>
      n +
      riderDamagePerSecond(mateWatts(m) * (riderFTP(s) / m.ftp), riderFTP(s), {
        crit: techUnlocks(m.level).crit
      }),
    0
  );
}
function hurtMate(m, damage) {
  if (!(damage > 0) || mateHP(m) <= 0) return;
  partySim.hp[m.role] = Math.max(0, mateHP(m) - damage);
  if (partySim.hp[m.role] <= 0) {
    hud.pop?.({ amount: 0, kind: 'knock', tag: m.name + ' IS DOWN' });
    notice(m.name + ' is down! Back on the bike after the fight.', 5000);
  }
}
// Party preview only: a handle for trying gaps from the browser console.
if (PARTY_PREVIEW) {
  window.cqParty = partySim;
  // And the game state, for trying a fallen rider (not saved with the party state).
  Object.defineProperty(partySim, 'game', { get: () => s, enumerable: false });
}
function partyTogether() {
  return partyMates().every(m => Math.abs(partySim.gap[m.role] ?? 0) <= BAND.free);
}
function regroupParty() {
  partySim.gap = { a: -2, b: -4 };
}
// The segment under the rider now, if any: a categorized climb, else a sprint.
function partySegment() {
  const rr = roadRoute();
  if (rr) {
    const offset = s.route?.windowStart || 0,
      at = (s.routeMiles || 0) * METERS_PER_MILE - offset,
      focus = categorizedClimbInFocus(rr.climbs, at);
    if (focus && at >= focus.climb.startMeters && at <= focus.climb.endMeters)
      return {
        id: 'kom:' + Math.round(focus.climb.startMeters),
        kind: 'kom',
        label: 'KOM · ' + climbCategoryLabel(focus.category),
        left: focus.climb.endMeters - at,
        meters: focus.climb.endMeters - focus.climb.startMeters
      };
  }
  const mi = s.rideMiles || 0,
    k = Math.floor((mi - SPRINT.firstMile) / SPRINT.everyMiles),
    start = SPRINT.firstMile + k * SPRINT.everyMiles,
    into = (mi - start) * METERS_PER_MILE;
  if (k >= 0 && into >= 0 && into <= SPRINT.meters)
    return {
      id: 'sprint:' + k,
      kind: 'sprint',
      label: 'SPRINT',
      left: SPRINT.meters - into,
      meters: SPRINT.meters
    };
  return null;
}
// The tunic and gloves in the color of the gear bought, shared with every game.
const myKit = () => globalThis.RideCharacter?.kit?.() || ['#9f7355', '#543a27', '#f4d17d'];
function riderKit(role) {
  const base =
      role === 'you'
        ? myKit()
        : (MATES.find(m => m.role === role) || MATES[0]).jersey,
    won = Object.entries(partySim.jersey).find(([, who]) => who === role)?.[0];
  return won ? [...KITS[won], base[2], base[3], base[4]] : base;
}
const fmtGap = sec =>
  (sec >= 0 ? '+' : '−') + Math.abs(sec).toFixed(sec !== 0 && Math.abs(sec) < 10 ? 1 : 0) + ' s';
// A teammate's effort over yours: a slow wobble, their segment strength, and attacks.
function mateEffortShare(m, seg = partySim.seg, t = performance.now() / 1000) {
  const wobble = 1 + 0.025 * Math.sin(t / 9 + m.phase * 2),
    strength = seg ? (seg.kind === 'kom' ? m.climb : m.sprint) : 1,
    attack = seg ? 1 + 0.04 * Math.max(0, Math.sin(t / 6 + m.phase)) : 1;
  return wobble * strength * attack;
}
function partyTick(dt) {
  if (inParty()) return livePartyTick();
  if (!PARTY_PREVIEW || !running || s.battle || s.reward || !(dt > 0)) return;
  const v = Math.max(0, (Number(live.speed) || 0) * (METERS_PER_MILE / 3600)),
    effort = power > 0 ? power / Math.max(1, riderFTP(s)) : 0,
    seg = partySegment(),
    t = performance.now() / 1000;
  // Into or out of a segment.
  if (seg?.id !== partySim.seg?.id) {
    if (partySim.seg && !seg) finishSegment(partySim.seg);
    partySim.seg = seg ? { ...seg, startSec: s.rideSeconds, startGap: { ...partySim.gap } } : null;
    if (seg) notice(seg.label + ' START! ' + Math.round(seg.meters) + ' m to the line.', 4000);
  } else if (seg) Object.assign(partySim.seg, { left: seg.left });
  for (const m of MATES) {
    let rel = 0;
    if (effort > 0) {
      rel = mateEffortShare(m, seg, t) - 1;
      // The band: off in segments, harder while regrouping.
      const g = partySim.gap[m.role],
        over = Math.abs(g) - BAND.free;
      if (!seg && over > 0) {
        let pull = Math.min(BAND.maxBoost, (over / 10) * BAND.per10m);
        if (s.rideSeconds < partySim.regroupUntil) pull = Math.min(BAND.maxBoost, pull * 3 + 0.05);
        rel += g > 0 ? -pull : pull;
      } else if (!seg && s.rideSeconds < partySim.regroupUntil && Math.abs(g) > 8)
        rel += g > 0 ? -0.05 : 0.05;
    }
    partySim.gap[m.role] += v * rel * dt;
    if (!seg && Math.abs(partySim.gap[m.role]) > BAND.stretch) {
      const ahead = partySim.gap[m.role] > 0;
      partySim.gap[m.role] = Math.sign(partySim.gap[m.role]) * BAND.free;
      notice(ahead ? 'You bridge up to ' + m.name + '.' : m.name + ' bridges back to the party.', 4000);
    }
  }
}
// A real party on the road: gaps from where each teammate says they are, the band from the
// app (a faster route for the rider behind, or a bridge), segments as in the preview. Only the
// host's game times a segment and hands out the jersey; the others follow it ('place').
let bridgedAt = 0;
function livePartyTick() {
  const mates = partyMates(),
    now = Date.now(),
    mine = Number(live.distanceM) || 0;
  for (const m of mates) partySim.gap[m.role] = riderMeters(m.rider, now) - mine;
  const seg = mates.length ? partySegment() : null;
  if (seg?.id !== partySim.seg?.id) {
    if (partySim.seg && !seg && net.role === 'host') finishSegment(partySim.seg);
    partySim.seg = seg ? { ...seg, startSec: s.rideSeconds, startGap: { ...partySim.gap } } : null;
    if (seg) notice(seg.label + ' START! ' + Math.round(seg.meters) + ' m to the line.', 4000);
  } else if (seg) Object.assign(partySim.seg, { left: seg.left });
  let factor = 1;
  if (running && !s.battle && !s.reward && mates.length) {
    const lead = Math.max(0, ...mates.map(m => partySim.gap[m.role])),
      band = bandFor(lead, BAND, { segment: !!seg, regrouping: s.rideSeconds < partySim.regroupUntil });
    factor = band.factor;
    if (band.bridge && now - bridgedAt > 8000) {
      bridgedAt = now;
      parentSend({ type: 'route-seek', miles: (mine + lead - BAND.free) / METERS_PER_MILE });
      notice('You bridge up to the party.', 4000);
    }
  }
  if (Math.abs(factor - net.boost) > 0.004) {
    net.boost = factor;
    parentSend({ type: 'party-boost', factor });
  }
}
// ---- Party messages (party-net.js) -------------------------------------------------------
function onParty(m) {
  if (!m || typeof m !== 'object') return;
  if (m.op === 'status') {
    const joining = !net.code;
    Object.assign(net, { code: m.code, role: m.role, host: m.host, members: m.members || [], error: '' });
    for (const id of [...net.riders.keys()])
      if (!net.members.some(x => x.id === id)) {
        net.riders.delete(id);
        net.mates.delete(id);
      }
    if (joining) {
      notice(
        m.role === 'host'
          ? 'Party ' + m.code + ' is open. Share the code with up to two friends.'
          : 'You joined party ' + m.code + ". You ride the host's route and story.",
        7000
      );
      if (m.role === 'guest') startGuest();
    }
    // Someone new: send them the route with the next place.
    if (net.role === 'host') net.sendRoute = true;
    renderPartyDialog();
    render();
  } else if (m.op === 'error') {
    net.error = String(m.error || 'Party error.');
    notice(net.error, 6000);
    renderPartyDialog();
  } else if (m.op === 'ended')
    leaveParty(
      m.reason === 'host-left' ? 'The host left, so the party is over. Back to your own story.' : ''
    );
  else if (m.op === 'message') onPartyMessage(String(m.from), m.kind, m.data);
}
function onPartyMessage(from, kind, data) {
  if (kind === 'rider') {
    const r = cleanRider(data);
    if (r) net.riders.set(from, r);
  } else if (kind === 'need-place' && net.role === 'host') {
    net.sendRoute = true;
    net.placeAt = 0;
  } else if (partyGuest() && from === net.host) {
    if (kind === 'place') followPlace(data);
    else if (kind === 'fight') followFight(data);
  }
}
// A guest sets their own story place aside (saved untouched) and waits for the host's.
function startGuest() {
  net.place = pickPlace(s);
  Object.assign(s, {
    battle: null,
    pendingSummit: null,
    summitDoneEnd: null,
    bossWarmupReady: false,
    spireRun: null
  });
  storyScene = null;
  warmupSeconds = 0;
  net.routeKey = '';
  partyBus({ op: 'send', kind: 'need-place' });
}
const routeKeyOf = r =>
  r
    ? [
        r.name,
        Math.round(r.distance || 0),
        r.storyChapter || 0,
        r.endless ? r.seed : '',
        r.windowStart || 0
      ].join('|')
    : '';
function hostPlace(withRoute) {
  const st = storyFor(s),
    idOf = role => (role === 'you' ? NET_ID : partyMates().find(m => m.role === role)?.id);
  return {
    mode: s.mode,
    chapter: s.chapter,
    miles: s.miles,
    routeKey: routeKeyOf(s.route),
    routeMiles: s.routeMiles || 0,
    route: withRoute ? s.route : undefined,
    story: { seen: st.seen },
    scene: storyScene ? { id: storyScene.id } : null,
    jersey: Object.fromEntries(
      Object.entries(partySim.jersey)
        .map(([k, role]) => [k, idOf(role)])
        .filter(([, id]) => id)
    ),
    result: performance.now() < partySim.resultUntil ? partySim.result : ''
  };
}
function applyHostRoute() {
  const r = net.pendingRoute;
  if (!r || running) return;
  net.pendingRoute = null;
  s.route = r.route;
  s.routeMiles = r.routeMiles;
  parentSend({ type: 'route', route: s.route, restoreMiles: s.routeMiles });
  notice("You're on the host's route.", 4000);
}
function followPlace(p) {
  if (!p || typeof p !== 'object') return;
  if (p.routeKey !== net.routeKey) {
    if (!p.route) return partyBus({ op: 'send', kind: 'need-place' });
    net.routeKey = p.routeKey;
    // A new route ends a ride in progress, so it waits until you stop.
    net.pendingRoute = { route: p.route, routeMiles: Number(p.routeMiles) || 0 };
    if (running) notice("Stop your ride to switch to the host's route.", 6000);
    applyHostRoute();
  }
  s.mode = String(p.mode || 'adventure');
  s.chapter = Number(p.chapter) || 1;
  s.miles = Number(p.miles) || 0;
  if (p.story && typeof p.story === 'object') {
    const st = storyFor(s);
    st.seen = { ...(p.story.seen || {}) };
    st.queue = [];
  }
  // The host's story scene.
  const id = p.scene?.id && sceneById(p.scene.id) ? p.scene.id : null;
  if (!id || id === net.dismissed) storyScene = id ? storyScene : null;
  else if (storyScene?.id !== id) storyScene = { id, until: Infinity };
  partySim.jersey = {};
  for (const [k, who] of Object.entries(p.jersey || {})) {
    const role = who === NET_ID ? 'you' : net.mates.get(who)?.role;
    if (role && (k === 'kom' || k === 'sprint')) partySim.jersey[k] = role;
  }
  if (p.result && p.result !== partySim.result) {
    partySim.result = String(p.result).slice(0, 300);
    partySim.resultUntil = performance.now() + 9000;
  }
}
// Each rider's HP and who is down, as the host's game keeps them in a fight.
function hostFightHP() {
  const hp = { [NET_ID]: s.hp },
    down = { [NET_ID]: !!s.battle?.youDown };
  for (const m of partyMates())
    if (m.id) {
      hp[m.id] = mateHP(m);
      down[m.id] = mateHP(m) <= 0;
    }
  return [hp, down];
}
function followFight(d) {
  if (!d || typeof d !== 'object' || !d.battle || typeof d.battle !== 'object') return;
  net.fightAt = Date.now();
  if (d.end) {
    if (!s.battle) return;
    s.battle = { ...d.battle, youDown: !!s.battle.youDown };
    finish(!!d.win);
    render();
    return;
  }
  const fresh = !s.battle;
  s.battle = { ...d.battle, youDown: !!d.down?.[NET_ID] };
  if (Number.isFinite(d.hp?.[NET_ID])) s.hp = Math.max(0, Math.min(maxHP(), d.hp[NET_ID]));
  for (const m of partyMates()) if (Number.isFinite(d.hp?.[m.id])) partySim.hp[m.role] = d.hp[m.id];
  if (fresh) {
    showEncounterView();
    message = 'The party is in a fight!';
  }
}
function partyNetTick() {
  if (net.place && !partyGuest() && !running) restoreOwnPlace();
  if (partyGuest()) applyHostRoute();
  if (!inParty()) return;
  const now = Date.now();
  partyBus({
    op: 'send',
    kind: 'rider',
    data: {
      name: s.boardName || 'RIDER',
      level: level(),
      ftp: riderFTP(s),
      watts: running ? Math.round(power) : 0,
      cadence: running ? Math.round(Number(live.cadence) || 0) : 0,
      hp: s.hp,
      hpMax: maxHP(),
      routeM: Number(live.distanceM) || 0,
      speed: running ? (Number(live.speed) || 0) * (METERS_PER_MILE / 3600) : 0,
      running,
      down: !!s.battle?.youDown
    }
  });
  if (net.role === 'host') {
    if (s.battle) partyBus({ op: 'send', kind: 'fight', data: fightMessage(s.battle, ...hostFightHP()) });
    if (net.sendRoute || now - net.placeAt >= PLACE_SEND_MS) {
      net.placeAt = now;
      partyBus({ op: 'send', kind: 'place', data: hostPlace(net.sendRoute) });
      net.sendRoute = false;
    }
  } else if (s.battle && now - net.fightAt > 4000) {
    // The host's fight went quiet (a summit fled, a lost connection): leave it.
    s.battle = null;
    render();
  }
}
setInterval(partyNetTick, PARTY_SEND_MS);
// Testing aid: with ?debug on the game's own URL (never inside the app), the console can
// reach the state and start a fight.
if (window.parent === window && /[?&]debug\b/.test(location.search))
  window.cqDebug = { state: () => s, net, encounter: kind => encounter(kind), render: () => render() };
function restoreOwnPlace() {
  Object.assign(s, withPlace(s, net.place));
  net.place = null;
  storyScene = null;
  s.battle = null;
  parentSend({ type: 'route', route: s.route, restoreMiles: s.routeMiles || 0 });
  save();
  render();
}
function leaveParty(text = '') {
  if (!inParty()) return;
  partyBus({ op: 'leave' });
  Object.assign(net, {
    code: null,
    role: null,
    host: null,
    members: [],
    routeKey: '',
    pendingRoute: null,
    dismissed: null
  });
  net.riders.clear();
  net.mates.clear();
  Object.assign(partySim, { hp: {}, jersey: {}, seg: null, result: '', resultUntil: 0 });
  if (net.boost !== 1) {
    net.boost = 1;
    parentSend({ type: 'party-boost', factor: 1 });
  }
  if (s.battle && net.place) s.battle = null;
  // A guest gets their own story back now, or when this ride stops (a new route ends a ride).
  if (net.place && !running) restoreOwnPlace();
  else if (net.place) notice('Back to your own story when this ride stops.', 6000);
  if (text) notice(text, 8000);
  save();
  renderPartyDialog();
  render();
}
// At the line: times from the gaps gained or lost since the start; the winner takes the jersey.
function finishSegment(seg) {
  const you = Math.max(1, s.rideSeconds - seg.startSec),
    pace = seg.meters / you,
    times = [
      { role: 'you', name: s.boardName || 'YOU', time: you },
      ...partyMates().map(m => ({
        role: m.role,
        name: m.name,
        time: you - (partySim.gap[m.role] - seg.startGap[m.role]) / Math.max(1, pace)
      }))
    ].sort((a, b) => a.time - b.time);
  partySim.jersey[seg.kind] = times[0].role;
  partySim.regroupUntil = s.rideSeconds + BAND.regroupSeconds;
  const best = times[0].time,
    clock = sec => Math.floor(sec / 60) + ':' + String(Math.round(sec % 60)).padStart(2, '0');
  partySim.result =
    seg.label +
    ': ' +
    times
      .map(
        (r, i) => i + 1 + '. ' + r.name + ' ' + (i ? '+' + Math.round(r.time - best) + ' s' : clock(r.time))
      )
      .join(' · ') +
    ' — ' +
    times[0].name +
    ' takes the ' +
    (seg.kind === 'kom' ? 'polka-dot' : 'sprint') +
    ' jersey!';
  partySim.resultUntil = performance.now() + 9000;
}
function partyPanel() {
  if (!partyOn()) return '';
  const v = Math.max(1, (Number(live.speed) || 0) * (METERS_PER_MILE / 3600)),
    row = (name, color, watts, share, role, gap) =>
      '<li style="--mate:' +
      color +
      ';--mate-hp:' +
      Math.max(0, Math.min(100, share)).toFixed(1) +
      '%"><b>' +
      safeText(name) +
      '</b><span>' +
      (role ? '<em>' + role + '</em>' : '') +
      watts +
      ' W' +
      (gap === undefined ? '' : '<small>' + fmtGap(gap) + '</small>') +
      '</span><i></i></li>';
  return (
    '<ul class="cq-party-panel">' +
    row(
      s.boardName || 'YOU',
      '#7ee08e',
      Math.round(running ? power : 0),
      (s.hp / maxHP()) * 100,
      'LV ' + level() + ' '
    ) +
    partyMates()
      .map(m =>
        row(
          m.name,
          m.tag,
          mateWatts(m),
          (mateHP(m) / mateMaxHP(m)) * 100,
          'LV ' + m.level + ' ',
          partySim.gap[m.role] / v
        )
      )
      .join('') +
    '</ul>'
  );
}
// The segment banner: progress and order in a segment, the result after it, or a split.
function segmentBanner() {
  if (!partyOn()) return '';
  const seg = partySim.seg;
  return seg
    ? '<div class="cq-seg-banner cq-seg-' +
        seg.kind +
        '"><b>' +
        safeText(seg.label) +
        '</b> ' +
        Math.max(0, Math.round(seg.left)) +
        ' m TO GO · ' +
        [
          { name: s.boardName || 'YOU', gap: 0 },
          ...partyMates().map(m => ({ name: m.name, gap: partySim.gap[m.role] ?? 0 }))
        ]
          .sort((a, b) => b.gap - a.gap)
          .map((r, i) => i + 1 + '. ' + safeText(r.name))
          .join('  ') +
        '</div>'
    : performance.now() < partySim.resultUntil
      ? '<div class="cq-seg-banner cq-seg-result">' + safeText(partySim.result) + '</div>'
      : !partyTogether()
        ? '<div class="cq-seg-banner">PARTY SPLIT · FIGHTS WAIT UNTIL YOU REGROUP</div>'
        : '';
}
function currentParty() {
  // In a party the other riders take Maren's and Tamsin's places: no healer, no tank.
  if (partyOn() || inParty()) return {};
  const chapter = s.mode === 'adventure' ? s.chapter : Math.max(s.chapter || 1, 1);
  return partyFor(chapter, storyFor(s).seen || {});
}
// Rumors and secrets (rumors.js).
let secretTrack = { streak: 0, startHour: 24, ridden: 0 },
  rumorNoteIn = 0;
const steepestByRoute = new Map();
// On a descent, or with one just ahead, nothing asks for watts: the gears can't give them.
function descending() {
  if (live.connected && Number(live.grade) <= -1) return true;
  if (!s.route) return false;
  const at = (s.routeMiles || 0) * METERS_PER_MILE - (s.route.windowStart || 0),
    ahead = [0, 150, 300, 450].map(d => grade(s.route, at + d));
  return ahead.reduce((a, b) => a + b, 0) / ahead.length <= -1;
}
function secretsTick(dt) {
  if (!running || !(dt > 0)) return;
  const r = rumorsFor(s),
    pedaling = power > 0 && live.cadence > 0;
  if (pedaling) secretTrack.ridden += dt;
  if (rumorNoteIn > 0 && pedaling && !s.battle && !storyScene) {
    rumorNoteIn -= dt;
    if (rumorNoteIn <= 0) {
      const note = tellRumor(r, 'note', { descending: descending() });
      if (note) notice(note, 12000);
      else if (descending()) rumorNoteIn = 20; // only power rumors left: tell it off the descent
    }
  }
  if (!s.battle && !storyScene) {
    if (!(r.nextSign > 0)) r.nextSign = s.rideMiles + SIGN_EVERY_MILES / 2;
    if (s.rideMiles >= r.nextSign) {
      r.nextSign = s.rideMiles + SIGN_EVERY_MILES;
      const sign = tellRumor(r, 'sign', { descending: descending() });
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
    const xp = Math.round(award(levelCost(level()) * SECRET_XP_SHARE));
    notice('SECRET FOUND: ' + rumor.secret.toUpperCase() + '! +' + fmt(xp) + ' XP', 10000);
    hud.pop?.({ amount: 0, kind: 'knock', tag: 'SECRET FOUND!' });
    save();
  }
}
// Inns (inns.js): riding past one rests you to full HP and opens its market.
function reachInn(from, to) {
  const inn = innPassed(s.chapter, from, to);
  if (!inn) return;
  s.inn = { chapter: s.chapter, mile: inn.mile };
  const healed = maxHP() - s.hp;
  s.hp = maxHP();
  healParty(1, { revive: true });
  // The inn's market is open while you pass: hold + for 3 s to shop.
  marketOpenUntil = performance.now() + MARKET_WINDOW_SECONDS * 1000;
  const talk = tellRumor(rumorsFor(s), 'tavern', { descending: descending() });
  notice(
    'You reach ' +
      inn.name.toUpperCase() +
      '. You rest' +
      (healed > 0 ? ' (+' + fmt(healed) + ' HP)' : '') +
      ' and the market is open.' +
      (talk ? ' ' + talk : ''),
    12000
  );
  save();
}
// The app is moving the route to this place; ignore its distance until it arrives.
let routeSeek = null;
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
function choose(type = rewardChoice?.selected) {
  if (externalSaveChanged || !s.reward || !s.pendingReward) return;
  const r = s.pendingReward;
  queueStory(r.afterScenes);
  if (type === 'heal') {
    const n = Math.max(0, Math.min(Math.round((maxHP() * (r.healPercent || 20)) / 100), maxHP() - s.hp));
    s.hp += n;
    healParty((r.healPercent || 20) / 100);
    message = 'The party heals' + (n ? ' (+' + fmt(n) + ' HP)' : '') + '. Shifting restored.';
  } else {
    s.coins = (s.coins || 0) + (r.coins || 0);
    message = '+' + fmt(r.coins || 0) + ' coins. Shifting restored.';
  }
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
  if (s.hp > maxHP()) s.hp = maxHP(); // loot taken off
  const staminaBefore = s.stamina;
  // Stamina: above FTP drains it, easy riding refills it, in battles and while exploring.
  s.stamina = advanceStamina(
    s.stamina,
    effortShare(power, riderFTP(s)),
    dt,
    staminaEfficiency(level()) /
      (1 - partBonus(s, 'you', 'saddle') / 100) /
      (1 - renownBonus(s, 'wind') / 100) /
      (1 - Math.min(60, loot().stam || 0) / 100)
  );
  const refill = (loot().stamregen || 0) + partBonus(s, 'you', 'socks');
  if (refill && s.stamina > staminaBefore)
    s.stamina = Math.min(100, s.stamina + ((s.stamina - staminaBefore) * refill) / 100);
  if (power > 0 && live.cadence > 0) {
    award(dt * RIDING_XP_PER_SECOND * (1 + (loot().xp || 0) / 100));
    if (!s.battle && !s.reward) {
      s.hp = Math.min(
        maxHP(),
        s.hp +
          regenPerSecond(maxHP(), effortShare(power, riderFTP(s))) *
            dt *
            (1 + partBonus(s, 'you', 'helmet') / 100) *
            Math.max(0.2, 1 + (loot().healing || 0) / 100)
      );
      const hp = partyHP();
      for (const role of ['healer', 'knight'])
        if (hp[role] > 0)
          hp[role] = Math.min(
            partyMaxHP(role),
            hp[role] + regenPerSecond(partyMaxHP(role), effortShare(power, riderFTP(s))) * dt
          );
      for (const m of aliveMates().filter(m => !m.live))
        partySim.hp[m.role] = Math.min(
          mateMaxHP(m),
          mateHP(m) + regenPerSecond(mateMaxHP(m), effortShare(power, riderFTP(s))) * dt
        );
    }
  }
  tipTick(dt);
  autoItems(dt);
  partyTick(dt);
  // The Spire's clock runs on ride time: fights and victory screens included.
  if (liveSpire() && !tipView && spireTick(s.spireRun, dt, power)) spireTimeUp();
  if (s.reward || fell || introView || tipView) return;
  // A guest rides the host's story: no scenes, bosses or fights of their own.
  if (partyGuest()) return;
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
      if (find.coins) s.coins = (s.coins || 0) + find.coins;
      if (find.kind === 'potion') {
        // Spindle's potions go straight into the bag.
        marketFor(s);
        s.items['potion-s'] = (s.items['potion-s'] || 0) + spindle.potions;
        spindle.potions = 0;
        find.text = 'Spindle brings a small potion · ' + s.items['potion-s'] + ' in the bag';
      }
      notice(find.text);
      save();
    }
  }
  if (!liveSpire()) storyTick(dt);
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
    if (ironhoofRescue(dt)) return;
    // The best watts of the fight, for the Bestiary and the ride card.
    if (power > 0) s.battle.peak = Math.max(s.battle.peak || 0, Math.round(power));
    const unlock = techUnlocks(level()),
      party = aliveParty(),
      effortNow = effortShare(power, riderFTP(s)),
      foeNow = staggerTarget(s.battle) || s.battle,
      techState = (s.battle.tech ||= {});
    // Wheels (market.js) and a whetstone sharpen every hit.
    const baseDamage =
      riderDamagePerSecond(power, riderFTP(s), { crit: unlock.crit }) *
      handlebarCrit(unlock.crit ? critBonus(effortShare(power, riderFTP(s))) : 0) *
      staminaDamageMultiplier(s.stamina) *
      (1 + partBonus(s, 'you', 'wheels') / 100) *
      (effortNow >= SPRINT_EFFORT ? 1 + partBonus(s, 'you', 'shoes') / 100 : 1) *
      (s.battle.whet ? 1 + WHETSTONE_BONUS : 1);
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
    // In a party a fallen rider sits the fight out: no damage, no hits (see youDown below).
    const youDown = partyOn() && !!s.battle.youDown;
    // Worn loot, on top of everything else.
    const gearFight = youDown ? null : lootFighter(techState),
      gearNow = gearFight?.step({
        dt,
        effort: effortNow,
        hp: s.hp / maxHP(),
        foe: foeNow?.max > 0 ? foeNow.hp / foeNow.max : 1,
        boss: s.battle.kind !== 'enemy',
        climb: Number(live.grade) >= 3
      });
    for (const ev of gearNow?.events || [])
      if (fxEvery('loot-' + ev, 4))
        hud.pop?.({ amount: 0, kind: 'knock', tag: globalThis.RideLoot.EVENTS[ev] });
    const riderDamage = youDown ? 0 : baseDamage * tech.multiplier * (gearNow?.mult ?? 1);
    // Shield Charge, waiting from a stagger last step, and this step's tech blows.
    // A party's other riders hit too (party preview): their damage rides in with the blows.
    const blow =
      tech.blow + (techState.charge || 0) + mateDamagePerSecond() * dt + (gearNow?.blow || 0) * baseDamage;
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
    // Combat counts a loss when the HP it is given reaches 1. When others share the hits, it is
    // given your HP scaled up by your share, so the whole step plays out and a loss means
    // your own share took you to the bottom. (Given just your HP, it stopped short every step
    // once you were near 1, and the fight stalled.) While you are down it runs on a stand-in
    // HP, and every hit goes to the others.
    const realHP = s.hp,
      yourShare = partyOn()
        ? 1 / (1 + aliveMates().length)
        : 1 - (party.knight ? TECH.knightShare : 0) - (party.healer ? TECH.healerShare : 0);
    if (youDown) s.hp = maxHP();
    else if (yourShare < 1) s.hp = 1 + Math.max(0, realHP - 1) / yourShare;
    // Loot softens your share too: a guarded, shielded or frozen moment must not read as a loss.
    if (gearNow) {
      const share = yourShare * (1 - gearNow.soft) * gearFight.guard();
      s.hp = Math.max(
        s.hp,
        gearNow.frozen || share <= 0 || gearFight.shield() > 0
          ? maxHP()
          : Math.min(maxHP(), 1 + Math.max(0, realHP - 1) / share)
      );
    }
    const barBefore = staggerTarget(s.battle)?.stagger?.bar ?? 100;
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
    // The blow is shared: Dame Tamsin steps in front of a fifth of it (half of a heavy hit),
    // Maren catches a tenth, and your tires and any guard soften the rest.
    const taken = Math.max(0, s.hp - out.hp) * (gearNow ? (gearNow.frozen ? 0 : 1 - gearNow.soft) : 1);
    if (taken > 0) {
      let toKnight = party.knight ? taken * TECH.knightShare : 0;
      if (party.knight && out.heavy?.kind === 'hit')
        toKnight += out.heavy.damage * (TECH.knightHeavy - TECH.knightShare);
      toKnight = Math.min(toKnight, taken);
      const toHealer = party.healer ? Math.min(taken - toKnight, taken * TECH.healerShare) : 0;
      // In a party the hit is shared evenly by every rider still up.
      const standing = aliveMates(),
        share = (taken - toKnight - toHealer) / Math.max(1, (youDown ? 0 : 1) + standing.length);
      for (const m of standing) hurtMate(m, share);
      let toYou = youDown ? 0 : share * (1 - partBonus(s, 'you', 'tires') / 100);
      const guarded = Math.min(techState.guard || 0, toYou);
      techState.guard = (techState.guard || 0) - guarded;
      toYou -= guarded;
      if (gearFight) toYou = gearFight.hit(toYou / maxHP()) * maxHP();
      out.hp = Math.max(0, Math.min(maxHP(), realHP - toYou));
      if (out.outcome === 'loss' && out.hp > 0.5) out.outcome = null;
      hurtAlly('knight', toKnight);
      hurtAlly('healer', toHealer);
      // A heavy blow lands: a cleave on you, and Dame Tamsin's barrier as she takes her share.
      if (out.heavy?.kind === 'hit' && fxEvery('heavy', 1)) {
        if (!youDown) fxOn('you', 'heavy');
        if (party.knight) fxOn('knight', 'block');
      }
    } else out.hp = Math.min(maxHP(), realHP);
    if (gearNow?.heal > 0 && out.outcome !== 'loss')
      out.hp = Math.min(maxHP(), out.hp + gearNow.heal * maxHP());
    if (out.outcome === 'loss' && !youDown && gearFight && !s.session?.windUsed) {
      const back = gearFight.wind();
      if (back > 0) {
        if (s.session) s.session.windUsed = true;
        out.outcome = null;
        out.hp = Math.max(1, Math.round(maxHP() * back));
        hud.pop?.({ amount: 0, kind: 'knock', tag: globalThis.RideLoot.EVENTS.wind + '!' });
        notice('Knocked down, and back up again. That works once a ride.', 6000);
      }
    }
    // Loot that wears stagger bars down faster.
    const barNow = staggerTarget(out.battle)?.stagger;
    if (gearFight && gearFight.stagger > 1 && barNow && !barNow.left && barNow.bar < barBefore)
      barNow.bar = Math.max(0.01, barNow.bar - (barBefore - barNow.bar) * (gearFight.stagger - 1));
    if (tech.heal > 0 && out.outcome !== 'loss') {
      const healed = Math.min(
        Math.round(tech.heal * Math.max(0.2, 1 + (loot().healing || 0) / 100)),
        maxHP() - out.hp
      );
      out.hp += Math.max(0, healed);
      if (healed > 0 && fxEvery('heal', 1.5)) fxOn('you', 'heal');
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
      fxOnFoe('charge');
    }
    // A party fight ends in a loss only when every rider is down.
    if (partyOn()) {
      if (youDown) {
        out.hp = 0;
        out.outcome = out.outcome === 'win' ? 'win' : aliveMates().length ? null : 'loss';
        out.battle.youDown = out.outcome ? undefined : true;
      } else if (out.outcome === 'loss' && aliveMates().length) {
        out.outcome = null;
        out.hp = 0;
        out.battle.youDown = true;
        hud.pop?.({ amount: 0, kind: 'knock', tag: 'YOU ARE DOWN' });
        notice("You're down! The party fights on. A revive potion gets you back up.", 6000);
      }
    }
    s.battle = out.battle;
    s.battle.tech = techState;
    s.hp = out.hp;
    damagePops(hpBefore, out.battle.hp, landed, dt, effortShare(power, riderFTP(s)), shielded, !!out.outcome);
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
      globalThis.RideLights?.moment('pedalborn', 'hurt');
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
// ---- Ironhoof repays his debt (Chapter 3) -------------------------------------------------
// The first time Sir Callum is down to a quarter of his HP, the King's mages pour everything
// into one blow. It cannot be dodged or survived: a countdown, then the rider is driven to the
// edge of death (1 HP, never 0). Then Ironhoof, freed in Chapter 2, charges in and finishes the
// armor. The fight counts as the rider's win, with a full heal; the '3-iron-repaid' scene
// plays before the after-boss scene. It happens once (storyFor(s).repaid).
const RESCUE = Object.freeze({ at: 0.25, windup: 8, strike: 4, charge: 5, scene: '3-iron-repaid' });
function rescueDue(b) {
  return (
    s.mode === 'adventure' &&
    s.chapter === 3 &&
    b?.kind === 'boss' &&
    !b.mini &&
    !b.gate &&
    !storyFor(s).repaid &&
    !!sceneById(RESCUE.scene)
  );
}
// Ironhoof on the battlefield while he charges: in from the left over 1.5 s, then beside the
// boss. His art (monster-ironhoof.png) faces left, for his own boss fight, so here it is mirrored
// (ride-hud.css); a labelled box stands in without it.
function ironhoofMarkup(b) {
  if (b?.rescue?.phase !== 'charge') return '';
  const art = monsterArt('ironhoof'),
    [w, h] = art ? [art.width, art.height] : [128, 112],
    x = Math.round(-w + Math.min(1, b.rescue.t / 1.5) * (w + 150));
  return (
    '<div class="cq-fld-ironhoof" style="--x:' +
    x +
    ';--w:' +
    w +
    ';--h:' +
    h +
    '">' +
    (art
      ? '<img src="' +
        safeText(art.url) +
        '" alt="Ironhoof" width="' +
        art.width +
        '" height="' +
        art.height +
        '">'
      : '<span class="cq-fld-box"><b>IRONHOOF</b><small>' + w + '\xD7' + h + '</small></span>') +
    '</div>'
  );
}
function ironhoofRescue(dt) {
  const b = s.battle;
  if (!b?.rescue) {
    if (!rescueDue(b) || b.hp > b.max * RESCUE.at) return false;
    b.rescue = { phase: 'windup', t: 0, hp: s.hp };
    cue('windup');
    message = "Sir Callum raises his sword and the King's mages pour everything into one blow.";
    notice("THE KING'S JUDGMENT. Nothing you do can stop it.", 8000);
    hud.pop?.({ amount: 0, kind: 'knock', tag: "THE KING'S JUDGMENT" });
    save();
    render();
    return true;
  }
  const r = b.rescue;
  r.t += dt;
  if (r.phase === 'windup' && r.t >= RESCUE.windup) {
    Object.assign(r, { phase: 'strike', t: 0, hp: s.hp });
    cue('hit');
    hud.pop?.({ amount: 0, kind: 'knock', tag: 'JUDGMENT FALLS' });
  } else if (r.phase === 'strike') {
    // Down to 1 HP over the strike, never 0: the fight is not lost.
    s.hp = Math.max(1, r.hp - (r.hp - 1) * Math.min(1, r.t / RESCUE.strike));
    if (r.t >= RESCUE.strike) {
      Object.assign(r, { phase: 'charge', t: 0, bossHP: b.hp, hits: 0 });
      cue('counter');
      notice('Iron shoes ring on the canyon road. IRONHOOF!', 7000);
      hud.pop?.({ amount: 0, kind: 'knock', tag: 'IRONHOOF!' });
    }
  } else if (r.phase === 'charge') {
    const k = Math.min(1, r.t / RESCUE.charge),
      left = r.bossHP * (1 - k);
    // His blows land about once a second.
    if (Math.floor(r.t) > r.hits && k < 1) {
      r.hits = Math.floor(r.t);
      hud.pop?.({ amount: Math.round(b.hp - left), kind: 'crit', crit: 1, tag: 'IRONHOOF' });
    }
    b.hp = left;
    if (k >= 1) {
      b.hp = 0;
      b.rescued = true;
      storyFor(s).repaid = true;
      s.hp = maxHP();
      healParty(1, { revive: true });
      finish(true);
      return true;
    }
  }
  render();
  return true;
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
let storyScene = null; // { id, until }
function openScene(scene) {
  if (!scene) return;
  const st = storyFor(s);
  st.seen[scene.id] = true;
  storyScene = { id: scene.id, until: s.rideSeconds + sceneSeconds(scene) };
  message = scene.title + ': ' + scene.overlay.join(' ');
  save();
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
function closeScene() {
  if (partyGuest()) {
    net.dismissed = storyScene?.id || null;
    storyScene = null;
    render();
    return;
  }
  storyScene = null;
  render();
}
function storyTick(dt) {
  if (storyScene) {
    // A fight over the scene closes it; the Journal keeps the full text.
    if (s.battle || s.rideSeconds >= storyScene.until) storyScene = null;
    return;
  }
  if (s.mode !== 'adventure' || s.chapter > CHAPTER_COUNT + 1) return;
  const st = storyFor(s);
  if (s.reward || fell || levelUp) return;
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
// big: the ride screen's large story box; a long scene gets smaller type to keep its margins.
function storyMarkup(compact = false, big = false) {
  const scene = storyScene && sceneById(storyScene.id);
  if (!scene) return '';
  const length = scene.text.join(' ').length + scene.text.length * 40;
  const body =
    '<div class="cq-story-body">' +
    (compact ? scene.overlay : scene.text).map(line => '<p>' + safeText(line) + '</p>').join('') +
    '</div>';
  return (
    '<div class="cq-story' +
    (compact ? ' cq-story-compact' : '') +
    (big ? ' cq-story-big' + (!compact && length > 400 ? ' cq-story-long' : '') : '') +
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
// Once a second, so a hit reads as your watts (owner, Dec 30: 197 W showed as 125).
const POP_EVERY = 1,
  HEAL_EVERY = 1.5;
let popDamage = 0,
  popHeal = 0,
  popTime = 0,
  healTime = 0;
// One damage number to the ride display and to the overlay (in-page and floating window).
function showDamage(opts) {
  hud.pop(opts);
  overlayPop(opts);
  // The matching effect on the enemy: a slash for hits, a big crit burst, Spindle's claws.
  const { kind = 'hit', crit = 0 } = opts;
  if (kind === 'crit' && crit >= 0.5) globalThis.RideLights?.moment('pedalborn', 'crit');
  if (kind === 'crit') fxOnFoe(crit >= 0.5 ? (festive() ? 'xmas-crit' : 'megacrit') : 'crit');
  else if (kind === 'dive') fxOnFoe(festive() ? 'xmas-dive' : 'dive');
  else if (kind === 'shield') fxOnFoe('shielded');
  else if (kind === 'hit') fxOnFoe('hit');
}
let overlayPopCount = 0;
function overlayPop({ amount, kind = 'hit', crit = 0, tag = '' }) {
  const docs = [];
  if (view === 'overlay') docs.push(document);
  if (floating && !floating.closed) docs.push(floating.document);
  const n = overlayPopCount++;
  for (const doc of docs) {
    const card = doc.querySelector(
      '#cq-preview .pb-lu [data-on]'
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
  const spireGuardian = !!s.battle?.spireGuardian;
  s.battle = null;
  if (spireGuardian && liveSpire()) {
    const out = failSpire(s, s.spireRun, 'fled');
    endSpire('You turn back from the floor ' + out.floor + ' guardian. The run ends.');
    save();
    return;
  }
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
// Your side's health is green and every enemy's is red (owner, Dec 31).
const ENEMY_HEALTH = '#ff3b3b';
const healthColor = () => ENEMY_HEALTH;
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
// What kind of fight this is, for headings: the Spire and tier guardians have their own.
function battleKind(b) {
  if (b.spireGuardian) return 'FLOOR ' + b.spire + ' GUARDIAN';
  if (b.gate) return tierName(b.gate) + ' GUARDIAN';
  if (b.spire) return 'SPIRE FLOOR ' + b.spire;
  if (b.mini) return 'MINI-BOSS';
  return { enemy: 'RANDOM ENCOUNTER', summit: 'SUMMIT BOSS', boss: 'CHAPTER BOSS' }[b.kind];
}
// The big prompt at the bottom of the overlays (fight-prompt.js): bosses all the time, a big enemy
// only while it winds up a heavy hit. Null when there is nothing to do but ride.
function overlayPrompt(b) {
  if (b.rescue || (partyOn() && b.youDown)) {
    const h = hudPrompt(b);
    return fightPrompt('plain', (h.big + ' ' + h.countdown).trim(), b.rescue ? h.small.split(' \xB7 ')[0] : 'THE PARTY FIGHTS ON');
  }
  const foe = staggerTarget(b);
  if (isWindingUp(foe))
    return heavyPrompt(
      foe.heavy.warn,
      heavyWatts(),
      effortShare(displayedPower(), riderFTP(s)) >= HEAVY.breakEffort
    );
  if (b.kind === 'enemy') return null;
  if (b.kind === 'boss') return chapterBossPrompt(b, riderFTP(s));
  return summitPrompt(bossPhase(b), {
    brace: braceWatts(),
    escape: b.kind === 'summit' && b.stopped ? BALANCE.summitEscapeSeconds - b.stopped : null
  });
}
// What the overlays draw for a fight (enemy-lineup.js): every enemy in its original order, beaten
// ones included, twins lettered, with its art and size.
function overlayFoes(b) {
  const all = Array.isArray(b.enemies) && b.enemies.length ? b.enemies : [{ ...b, id: b.monsterId }],
    alpha = b.form === 'alpha' ? b.alpha : null,
    boss = b.kind !== 'enemy' && b.form !== 'horde' && !alpha,
    counts = new Map(),
    seen = new Map();
  for (const e of all) counts.set(e.name, (counts.get(e.name) || 0) + 1);
  return all.map(e => {
    const n = seen.get(e.name) || 0,
      id = e.id || e.monsterId,
      size = monsterSize(id, boss),
      drawn = monsterArt(id),
      art = recoloredArt(
        alpha && drawn ? { ...drawn, recolor: alpha, key: 'alpha:' + id + ':' + JSON.stringify(alpha) } : drawn
      ),
      scale = alpha ? alpha.scale || 2 : 1;
    seen.set(e.name, n + 1);
    return {
      label: String(e.name || b.name || 'ENEMY').toUpperCase() + (counts.get(e.name) > 1 ? ' ' + 'ABCDEFGH'[n % 8] : ''),
      level: e.level || b.level || 1,
      hp: Math.max(0, Number(e.hp) || 0),
      max: e.max || b.max || 1,
      url: art?.url || '',
      width: (art?.width || size[0]) * scale,
      height: (art?.height || size[1]) * scale,
      flash: flashOf(b, e)
    };
  });
}
function overlayBackdrop() {
  const bg = BATTLE_BACKGROUNDS[battleChapter()];
  if (!bg) return null;
  const strip = mirroredBackground(bg.file);
  // The strip is the picture plus its mirror image: centre on the picture, not on the seam.
  return {
    url: strip || roadAssetUrl(bg.file),
    width: strip ? bg.width * 2 : bg.width,
    shift: strip ? bg.width : 0,
    rows: bg.rows,
    sky: bg.sky
  };
}
// The px between the bar's side readouts, to size the enemies by (LINEUP_CSS's columns).
function lineupRoom() {
  const w = floating && !floating.closed && !handheld ? floating.innerWidth : 1200,
    clamp = (lo, v, hi) => Math.max(lo, Math.min(hi, v));
  return Math.max(120, w - 44 - clamp(104, w * 0.16, 190) - clamp(118, w * 0.18, 210) - 28);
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
      patchMarkup(el, levelSheetWide(levelSheet(levelUp, levelGains())));
      return;
    }
    // A quiet-stretch or downhill line (or a roadside find): centered in the overlay, with the
    // current grade kept in its corner.
    const overlayLine = performance.now() < roadsideNoticeUntil ? roadsideNotice : '';
    if (el.classList.contains('cq-smallprofile') && overlayLine && !storyScene && !s.battle && !s.reward && !fell) {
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
    // A story scene: title and its two short lines, in place of the profile.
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
            safeText(scene.overlay.join(' ')) +
            '</span>' +
            '</div>'
        );
        return;
      }
    }
    if (el.classList.contains('cq-smallprofile') && fell) {
      el.setAttribute('role', 'group');
      el.setAttribute('aria-label', fell.title);
      patchMarkup(
        el,
        '<div class="cq-mini-battle cq-mini-reward cq-mini-fell"><b>' +
          safeText(fell.title) +
          '</b><span>' +
          safeText((fell.rows[0] || []).join(' ')) +
          '</span>' +
          riseButton() +
          '</div>'
      );
      return;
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
            rewardButtons(s.pendingReward, true, rewardChoice?.selected, rewardByCadence()) +
            '</div>'
        );
      } else {
        const b = s.battle;
        patchMarkup(
          el,
          lineupMarkup(overlayFoes(b), {
            bg: overlayBackdrop(),
            room: lineupRoom(),
            prompt: promptMarkup(overlayPrompt(b))
          })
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
      : el.classList.contains('cq-hudprofile') && (hudProfileMiles || s.route?.endless)
        ? (hudProfileMiles || ENDLESS_VIEW_MILES) * METERS_PER_MILE
        : 0;
    const offset = s.route?.windowStart || 0,
      current = (s.routeMiles || 0) * METERS_PER_MILE,
      rr = roadRoute();
    // Spindlkin's climb zoom: a categorized climb being ridden, or the next one within 1.5
    // miles, framed with padding and always including the rider.
    const focus =
      // (The ride screen keeps the whole route: its climb is over the stem, stemClimb.)
      !hudWindow && !el.classList.contains('cq-hudprofile') && running && rr && !document.getElementById('route-dialog')?.open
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
      // Endless (the route box): the window moves in tenth-mile steps, as Spindlkin's does.
      const rel = current - offset,
        step = !battleWindow && s.route?.endless ? METERS_PER_MILE / 10 : 0,
        snap = v => (step ? Math.floor(v / step) * step : v),
        from = Math.max(
          0,
          snap(Math.min(
            s.route.distance - hudWindow,
            rel -
              (battleWindow
                ? 0.25 * METERS_PER_MILE
                : s.route?.endless
                  ? ENDLESS_VIEW_BEHIND * hudWindow
                  : 2 * METERS_PER_MILE)
          ))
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
    'PEDALBORN <span class="cq-gold">LV ' +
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
  const hpPct = Math.max(0, Math.min(100, (shownHP() / maxHP()) * 100));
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
    html = levelUpMarkup(levelUp, levelGains());
  } else if (s.battle) {
    const b = s.battle;
    html =
      '<div class="cq-battleheading"><span>' +
      battleKind(b) +
      '</span><span>' +
      (b.kind === 'boss'
        ? chapterBossView(b, riderFTP(s)).skill.toUpperCase()
        : liveSpire()
          ? spireClock(s.spireRun.left) + ' LEFT'
          : 'NO TIME LIMIT') +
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
  } else if (fell) {
    html =
      '<h3>' +
      safeText(fell.title) +
      '</h3><p>' +
      safeText(fell.rows.map(r => r[0] + ' ' + r[1]).join(' \xB7 ')) +
      '</p>' +
      riseButton();
  } else if (s.reward) {
    html =
      '<h3>VICTORY!</h3><p>' +
      rewardLabel() +
      '</p>' +
      rewardButtons(s.pendingReward, false, rewardChoice?.selected, rewardByCadence()) +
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
  // The victory choice: pedaling keeps the suggested reward (heal when HP is low, else coins),
  // stopping for 2 s switches to the other; − / + pick now. It closes after VICTORY_SECONDS.
  if (s.reward && !rewardChoice) {
    const pedal = (s.hp / maxHP()) * 100 < SMART_HEAL_BELOW ? 'heal' : 'coins';
    rewardChoice = {
      end: performance.now() + VICTORY_SECONDS * 1000,
      selected: pedal,
      pedal,
      stopSince: null
    };
  }
  if (!s.reward) rewardChoice = null;
  levelUp = levelUps.update(performance.now(), !!s.battle || s.reward || !!fell || view === 'character');
  music.sync({
    battle: !!s.battle,
    rest: summaryDialog.open && !!s.session?.completed,
    levelUp: !!levelUp,
    intro: !!introView,
    victory: !!s.reward,
    paused: !running
  });
  syncBossGrade();
  const holding = !!s.battle || s.reward || !!fell || !!levelUp || warmupSeconds > 0 || !!introView;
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
    parentSend({ type: 'hold', hold: holding, flat, reward: !!s.reward || !!fell || !!tipView });
  }
  if (!holding) lastFightKind = '';
  // While a reward or tip is open the Click's −/+ answer it instead of shifting.
  const choosing = !!s.reward || !!fell || !!tipView || !!menu;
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
    !!fell ||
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
      ? setHTML(e, fmt(shownHP()) + '<em> / ' + fmt(hp) + '</em>')
      : setText(e, fmt(shownHP()) + ' / ' + hp)
  );
  all('.cq-totalxp').forEach(e => setText(e, fmt(s.xp)));
  all('.cq-nextxp').forEach(e => setText(e, fmt(remaining) + ' XP'));
  $('.cq-hpfill').style.width = Math.max(0, (shownHP() / hp) * 100) + '%';
  $('.cq-xpmeter i').style.width = ((s.xp - threshold(L)) / cost(L)) * 100 + '%';
  setText($('.cq-player .cq-windowtitle .cq-gold'), 'LV ' + L);
  setStat('attack', '+' + staminaBonusPercent(L) + '%');
  const companion = spindleFor(s);
  setStat('companion', companion.joined ? 'SPINDLE · DIVES + FINDS' : 'NOT MET YET (CH 2, MI 12)');
  const carried = Object.values(s.items || {}).reduce((n, c) => n + c, 0);
  setStat('potions', fmt(s.coins || 0) + ' COINS · ' + fmt(carried) + ' ITEMS');
  const drink = $('#cq-drink-potion');
  if (drink) {
    drink.disabled = false;
    drink.textContent = 'OPEN BAG';
  }
  setText($('.cq-characterhead .cq-gold'), L);
  setStat('to-next-label', 'To Level ' + (L + 1));
  setStat(
    'chapter-name',
    s.chapter + ' · ' + (chapterInfo(Math.min(s.chapter, 10))?.title || 'ALL CHAPTERS CLEARED')
  );
  setStat('chapter-distance', s.miles.toFixed(1) + ' / ' + chapterLength() + ' MI');
  setStat('next-boss', s.boss?.name || makeBattle('boss', { chapter: Math.min(s.chapter, 10) }).name);
  setStat('ftp', riderFTP(s) + ' W' + (s.rider ? '' : ' · SET UP'));
  setStat('wkg', riderKg() ? (riderFTP(s) / riderKg()).toFixed(1) + ' W/KG' : '— W/KG');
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
      ? 'FREEROAM · Earn XP and levels without chapter progression.'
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
  floatingArgs = [session, L, remaining];
  syncFloating();
}
// ---- Ride HUD (ride-hud.js) --------------------------------------------------------
// The ride page is always the big-number HUD: ROAD while exploring, COCKPIT during encounters,
// rewards and level-ups. MENU opens 01 SETUP (route, devices, character, all on one screen, as
// in Spindlkin); the ride keeps going, and ▶ RIDE or 02 RIDE comes back to the HUD.
// Choosing what a readout box shows (readouts.js). Saved with the character.
const readoutPicker = document.createElement('dialog');
readoutPicker.className = 'cq-route-dialog cq-readout-picker';
root.append(readoutPicker);
function openReadoutPicker(slot) {
  const list = readoutsFor(s),
    current = list[slot];
  readoutPicker.innerHTML =
    '<h2>BOX ' +
    (slot + 1) +
    ': CHOOSE A READOUT</h2><p class="cq-readout-help">A readout already on screen trades places with ' +
    safeText(READOUTS[current].label) +
    '.</p><div class="cq-readout-grid">' +
    Object.entries(READOUTS)
      .map(
        ([id, r]) =>
          '<button type="button" data-readout="' +
          id +
          '"' +
          (id === current ? ' class="cq-on" aria-pressed="true"' : '') +
          '>' +
          safeText(r.label) +
          (id !== current && list.includes(id) ? '<small>SHOWN</small>' : '') +
          '</button>'
      )
      .join('') +
    '</div><div class="cq-dialogactions"><button type="button" data-readout-reset>RESET ALL</button>' +
    '<button type="button" data-readout-close>CLOSE</button></div>';
  readoutPicker.onclick = event => {
    const pick = event.target.closest('[data-readout]'),
      reset = event.target.closest('[data-readout-reset]');
    if (pick) setReadout(s, slot, pick.dataset.readout);
    else if (reset) resetReadouts(s);
    else if (!event.target.closest('[data-readout-close]')) return;
    if (pick || reset) {
      save();
      render();
    }
    readoutPicker.close();
  };
  readoutPicker.showModal();
  readoutPicker.querySelector('.cq-on')?.focus();
}
const hud = mountRideHud(root, {
  onReadout: slot => openReadoutPicker(slot),
  onMenu: () => {
    view = 'ride';
    questBaseline?.setPage('route');
    questBaseline?.sync();
    render();
  },
  // START RIDE begins right away; without a trainer it opens the devices page instead.
  onStart: () => parentSend({ type: live.connected ? 'start' : 'toggle' }),
  onOverlay: () => openOverlayPicker(),
  makeChange: createPixelChange,
  makeCorner: createCornerHud,
  onPicture: (...a) => pictureFor(...a),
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
  } else if (!encounter && storyScene) {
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
// ---- The road, over the handlebars (owner, Dec 31: the side view is gone) ----------------
// Drawn at up to 30 fps while the ride display shows the road. One world pixel is a whole
// number of screen pixels; The rider glides along at the current speed between telemetry updates.
const roadHost = hud.element.querySelector('.cq-hud-roadart'),
  roadFpvCanvas = roadHost.querySelector('.cq-hud-roadfpv'),
  // The headlight's lit trail in first person, above the night's light (road-fpv.js litTrail).
  roadLit = roadHost.querySelector('.cq-day-lit'),
  roadReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)'),
  // road-fpv.js, the same drawing as Spindlkin's.
  roadFpv = new FirstPersonRoad(roadFpvCanvas, path => roadAssetUrl('road/' + path));
roadFpv.setLit(roadLit);
roadFpv.setRider(RIDER_ART);
roadFpv.barsDown = true;
let roadShown = null,
  roadDrawn = 0,
  roadLast = 0,
  roadDue = 0,
  roadFit = '';
const FPV_ROWS = 264; // 180 composed rows and the ground under them
const ROAD_SKY_TOP = { coast: '#83bbd3', desert: '#94c0cd', forest: '#98c4ca', mountain: '#a7aeac', lair: '#504841' };
function fitRoad() {
  // The picture runs on below the scene box, behind the readouts, to the bottom of the screen
  // (owner, Dec 30: as in Spindlkin). The road is still fitted to the box, so it stays clear of
  // the readouts; the extra rows are more ground.
  const boxEl = roadHost.parentElement,
    hudBox = hud.element.getBoundingClientRect(),
    sceneBox = boxEl.getBoundingClientRect();
  if (!sceneBox.width || !roadHost.offsetWidth) return;
  const k0 = sceneBox.width / roadHost.offsetWidth,
    below = Math.max(0, Math.round((hudBox.bottom - sceneBox.bottom) / k0));
  if (roadHost.style.getPropertyValue('--road-below') !== below + 'px')
    roadHost.style.setProperty('--road-below', below + 'px');
  const rect = roadHost.getBoundingClientRect();
  if (!rect.width || !roadHost.offsetWidth) return;
  const k = rect.width / roadHost.offsetWidth,
    biome = roadBiome(),
    key = [rect.width, rect.height, biome].join('|');
  if (key === roadFit) return;
  roadFit = key;
  // The picture is composed for its top 180 rows; the rows under them, to the bottom of the
  // screen, show more of the trail, and the bars.
  roadFpvCanvas.style.width = roadLit.style.width = '100%';
  roadFpvCanvas.style.height = roadLit.style.height = rect.height / k + 'px';
  roadHost.style.setProperty('--road-sky-top', ROAD_SKY_TOP[artSet(biome)] || '#3f8fd0');
  roadLightBox = {
    k,
    width: rect.width,
    height: rect.height,
    floor: Math.max(1, (rect.height * 180) / FPV_ROWS)
  };
}
// A chapter journey announces each new chapter as the ride reaches it.
let journeyShown = 0;
function journeyStep() {
  if (!journeyOn()) {
    journeyShown = 0;
    return;
  }
  const chapter = journeyChapter();
  if (chapter === journeyShown) return;
  const first = !journeyShown;
  journeyShown = chapter;
  if (!first && running)
    notice('CHAPTER ' + chapter + ' \u00b7 ' + (chapterInfo(chapter)?.title || '').toUpperCase(), 5000);
}
// ---- Day and night (day-cycle.js, Dec 28) ------------------------------------------------
// The light follows the save's total ride time; nothing new is saved. It is worked out every
// second and a half, and eases over when it jumps (a new chapter, a boss beaten).
// For a look at one time of day: ?dayLight=day|dusk|night|dawn. For a fast day: ?dayMinutes=2.
const DAY_ASK = (() => {
    const ask = new URLSearchParams(location.search);
    try {
      // The game sits in a frame: the page's own address counts too.
      if (window.parent !== window)
        for (const [k, v] of new URLSearchParams(window.parent.location.search)) ask.set(k, v);
    } catch {
      /* another site's page: only the game's own address */
    }
    const minutes = Number(ask.get('dayMinutes'));
    return { hold: ask.get('dayLight') || '', minutes: minutes >= 0.5 ? minutes : undefined };
  })(),
  roadGrade = roadHost.querySelector('.cq-day-grade'),
  roadLight = roadHost.querySelector('.cq-day-light'),
  lightDrawn = new WeakMap();
let light = null,
  lightKey = '',
  lightDue = 0,
  roadLightBox = null,
  fieldLightCopy = null;
function lightStep(t) {
  if (light && t < lightDue) return;
  const adventure = s.mode === 'adventure' && s.chapter <= CHAPTER_COUNT,
    want = dayLight({
      rideSeconds: s.rideSeconds,
      chapter: roadChapter(),
      lair: s.route ? roadBiome() === 'dragonlair' : roadChapter() === 5,
      bossMiles: s.battle?.kind === 'boss' ? 0 : adventure ? Math.max(0, chapterLength() - s.miles) : null,
      ...DAY_ASK
    }),
    gap = light ? Math.max(...want.map((v, i) => Math.abs(v - light[i]))) : 0;
  light = light && gap > 6 && !DAY_ASK.minutes ? light.map((v, i) => v + (want[i] - v) * 0.18) : want;
  lightDue = t + (DAY_ASK.minutes ? 100 : gap > 6 ? 120 : 1500);
  lightKey = light.map(v => v.toFixed(2)).join();
  const style = hud.element.style;
  roadGrade.style.backdropFilter = gradeFilter(light);
  style.setProperty('--day-grade', gradeFilter(light));
  style.setProperty('--day-fighter', fighterFilter(light));
  if (floating && !floating.closed) {
    const small = floating.document.documentElement.style;
    small.setProperty('--day-grade', gradeFilter(light));
    small.setProperty('--day-wash', washGradient(light));
  }
}
function lightRoad() {
  const box = roadLightBox;
  if (!box || !light) return;
  const cell = box.width / 480,
    key = [lightKey, box.width, box.height].join('|');
  if (lightDrawn.get(roadLight) === key) return;
  lightDrawn.set(roadLight, key);
  const w = box.width / cell,
    h = box.height / cell;
  if (roadLight.width !== Math.ceil(w)) roadLight.width = Math.ceil(w);
  if (roadLight.height !== Math.ceil(h)) roadLight.height = Math.ceil(h);
  roadLight.style.width = (roadLight.width * cell) / box.k + 'px';
  roadLight.style.height = (roadLight.height * cell) / box.k + 'px';
  paintLight(roadLight, light, { w, h, vh: box.floor / cell, x: w * 0.5, y: (box.floor / cell) * 0.6 });
}
// What is on screen, drawn small for the pixel spin: the road, or the battlefield's scenery, each
// in its light. Riders, enemies and readouts are not in it; they are there when it stops.
const spinArt = new Map();
function spinImage(url) {
  if (!spinArt.has(url)) {
    const img = new Image();
    img.src = url;
    spinArt.set(url, img);
  }
  const img = spinArt.get(url);
  return img.complete && img.naturalWidth ? img : null;
}
function pictureFor(mode, g, w, h) {
  const all = hud.element.getBoundingClientRect(),
    k = w / (all.width || 1),
    at = e => {
      const r = e.getBoundingClientRect();
      return [(r.left - all.left) * k, (r.top - all.top) * k, r.width * k, r.height * k];
    },
    shade = light ? gradeFilter(light) : 'none',
    lit = c => {
      g.filter = 'none';
      g.globalCompositeOperation = 'multiply';
      if (c?.width) g.drawImage(c, ...at(c));
      g.globalCompositeOperation = 'source-over';
    };
  g.filter = shade;
  if (mode === 'road') {
    g.drawImage(roadFpvCanvas, 0, 0, w, h);
    g.filter = 'none';
    g.globalCompositeOperation = 'multiply';
    if (roadLight.width) g.drawImage(roadLight, 0, 0, w, h);
    g.globalCompositeOperation = 'source-over';
    if (!roadGlow.hidden) g.drawImage(roadGlow, 0, 0, w, h);
    g.drawImage(roadLit, 0, 0, w, h);
    return;
  }
  const field = hud.element.querySelector('.cq-hud-field .cq-fld');
  if (!field) return; // a level-up or a boss warmup: plain dark blue
  if (!field.classList.contains('cq-fld-art')) {
    g.fillStyle = '#2e8649';
    g.fillRect(0, 0, w, h);
  }
  const sky = field.querySelector('.cq-fld-sky'),
    back = field.querySelector('.cq-fld-backdrop');
  if (sky) {
    g.fillStyle = getComputedStyle(sky).backgroundColor;
    g.fillRect(...at(sky));
  }
  if (back) {
    const css = getComputedStyle(back),
      img = spinImage(css.backgroundImage.slice(5, -2)),
      [x, y, , high] = at(back),
      unit = back.getBoundingClientRect().height / (back.offsetHeight || 1),
      wide = parseFloat(css.backgroundSize) * unit * k;
    if (img && wide > 0) {
      let left = x + (parseFloat(css.backgroundPositionX) || 0) * unit * k;
      while (left > 0) left -= wide;
      for (; left < w; left += wide) g.drawImage(img, left, y, wide, high);
    }
  }
  lit(field.querySelector('.cq-fld-light'));
}
// Lava, hot mud and the blue light under the rocks shine through the dark: their pixels are
// copied from the finished picture onto a canvas above the light.
const roadGlow = roadHost.querySelector('.cq-day-glow');
let glowSet = null,
  glowFor = '';
function glowRoad() {
  const biome = roadBiome(),
    colours = GLOW_COLORS[artSet(biome)],
    src = roadFpvCanvas;
  roadGlow.hidden = !colours;
  if (!colours) return;
  if (glowFor !== biome) {
    glowFor = biome;
    glowSet = new Set(glowShades(biome, colours));
  }
  if (roadGlow.width !== src.width) roadGlow.width = src.width;
  if (roadGlow.height !== src.height) roadGlow.height = src.height;
  for (const k of ['width', 'height', 'top', 'left']) roadGlow.style[k] = src.style[k];
  roadGlow.style.objectFit = getComputedStyle(src).objectFit;
  roadGlow.style.objectPosition = getComputedStyle(src).objectPosition;
  const img = src.getContext('2d').getImageData(0, 0, src.width, src.height),
    d = new Uint32Array(img.data.buffer);
  for (let i = 0; i < d.length; i++) if (!glowSet.has(d[i])) d[i] = 0;
  roadGlow.getContext('2d').putImageData(img, 0, 0);
}
// A battle's light covers the scenery; riders and enemies stand in it with a lighter wash of
// their own (--day-fighter), and health bars, names and effects stay at full brightness.
const FIELD_LIGHT =
  '<canvas class="cq-day-light cq-fld-light" width="640" height="240" aria-hidden="true"></canvas>';
function lightField() {
  const canvas = hud.element.querySelector('.cq-fld-light');
  if (!canvas) return;
  if (!light) lightStep(performance.now());
  if (lightDrawn.get(canvas) === lightKey) return;
  lightDrawn.set(canvas, lightKey);
  if (fieldLightCopy?.key !== lightKey) {
    const c = fieldLightCopy?.canvas || document.createElement('canvas');
    if (!c.width || c.width !== 640) c.width = 640;
    if (c.height !== 240) c.height = 240;
    // Field pixels: the 320 × 120 battlefield is the canvas's bottom middle.
    paintLight(c, light, { view: 'field', w: 320, h: 120, x0: 160, y0: 120, x: 320, y: 198 });
    fieldLightCopy = { key: lightKey, canvas: c };
  }
  canvas.getContext('2d').drawImage(fieldLightCopy.canvas, 0, 0);
}
// The courier's backpack (chapter 1 story, "THE COURIER'S BACKPACK") stays on the rider from
// that scene on, and in any later chapter.
function riderHasPack() {
  return !!storyFor(s).seen?.['1-the-courier-s-satchel'] || (s.chapter || 1) > 1;
}
// Tire colour shows effort, from watts averaged over the last few seconds against FTP:
// black under 90% (endurance and tempo), orange from 90% (threshold and VO2 max), red from
// 150% (anaerobic and sprints).
const TIRES = Object.freeze({
  seconds: 3,
  steps: [
    { from: 1.5, color: '#e0342b' },
    { from: 0.9, color: '#f08a24' },
    { from: 0, color: '#1b1d22' }
  ]
});
const tireColorFor = share => TIRES.steps.find(t => share >= t.from).color;
let tireWatts = 0,
  tireLast = 0;
function tireColor() {
  const now = performance.now(),
    dt = Math.min(1, Math.max(0, (now - (tireLast || now)) / 1000));
  tireLast = now;
  const watts = running ? Math.max(0, Number(live.power) || 0) : 0;
  tireWatts += (watts - tireWatts) * Math.min(1, dt / TIRES.seconds);
  return tireColorFor(tireWatts / Math.max(1, riderFTP(s)));
}
const mateTire = m => tireColorFor(mateWatts(m) / m.ftp);
// The tires are red (150% of FTP or more, averaged): they burn.
const tiresRed = () => tireWatts / Math.max(1, riderFTP(s)) >= TIRES.steps[0].from;
// The wheels' hubs in the 34 × 32 cyclist sprite (road-view.js drawCyclist).
const RIDER_WHEELS = [
  [7, 24],
  [25, 24]
];
function fieldFx(t, dt) {
  const canvas = hud.element.querySelector('.cq-fld-fx');
  if (!canvas) return;
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, 320, 120);
  if (REDUCED_MOTION?.matches) return;
  const foes = fieldFoes();
  // An enemy that's gone (in the same fight) goes out in a burst: see deathFx.
  // The battle object is rebuilt every tick, so a fight is known by what doesn't change in it.
  const b = s.battle,
    fight = b
      ? [
          b.kind,
          b.name,
          b.monsterId,
          b.max,
          ...(Array.isArray(b.enemies) ? b.enemies.map(e => e.max) : [])
        ].join('|')
      : null,
    fresh = fight && fight !== fxBattle;
  if (!fresh) for (const [i, f] of fxFoes) if (!foes.some(e => e.i === i)) deathFx(f);
  fxBattle = fight;
  fxFoes = new Map(foes.map(f => [f.i, f]));
  const watts = running ? Math.max(0, Number(live.power) || 0) : 0;
  const inRed = redTimer.step(watts / Math.max(1, riderFTP(s)), dt);
  if (s.battle) {
    s.battle.redHold = Math.min(RED_ZONE.holdSeconds, redTimer.held);
    if (inRed) s.battle.redSeconds = (s.battle.redSeconds || 0) + Math.min(dt, 0.5);
    if (!s.battle.redChest && !redZoneChestLeft(s.battle.redSeconds)) redZoneChest(s.battle);
  }
  if (inRed) redZoneFrame(g, fx, t, dt, redState, foes, FIELD_SPOTS.you, fxScale);
  // Burning tires at 150% of FTP and up: a fireball on each wheel, its trail streaming back.
  if (tiresRed()) for (const [wx, wy] of RIDER_WHEELS) fx.loop(g, 'tirefire', 37 + wx, 56 + wy, t);
  fx.draw(g, t);
}
// An enemy falls: one of these at random, sometimes two at once.
const DEATHS = ['death-smoke', 'death-blast', 'death-debris', 'death-cluster', 'death-plasma', 'death-shock'];
function deathFx(f) {
  const scale = fxScale(f.h),
    first = DEATHS[Math.floor(Math.random() * DEATHS.length)];
  fx.play(first, f.x, f.feet - f.h / 2, { scale });
  if (Math.random() < 0.4) {
    const others = DEATHS.filter(d => d !== first),
      second = others[Math.floor(Math.random() * others.length)];
    fx.play(second, f.x + (Math.random() - 0.5) * f.w * 0.4, f.feet - f.h * (0.3 + Math.random() * 0.4), {
      scale,
      delay: 0.15
    });
  }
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
  drawCyclist(
    canvas,
    fieldCrank,
    fieldWheel,
    partyOn() ? riderKit('you') : myKit(),
    riderHasPack(),
    tireColor()
  );
  fieldFx(t, dt);
  flashField(hud.element.querySelector('.cq-fld'), dt);
  if (partyOn())
    for (const m of partyMates()) {
      const c = hud.element.querySelector('.cq-fld-matebike[data-mate="' + m.role + '"]');
      if (c) drawCyclist(c, fieldCrank + m.phase, fieldWheel, riderKit(m.role), false, mateTire(m));
    }
}
// How many times faster than real life the explore road scrolls (looks only).
const ROAD_SPEED_SCALE = 2.5;
function roadFrame(t) {
  requestAnimationFrame(roadFrame);
  const el = hud.element;
  if (!el.hidden && el.dataset.mode === 'cockpit' && !document.hidden) {
    if (t >= roadDue) {
      roadDue = t + 33;
      lightStep(t);
      lightField();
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
  const actual = Math.max(0, (s.routeMiles || 0) * METERS_PER_MILE - (s.route.windowStart || 0)),
    speed = running ? (Number(live.speed) || 0) * (METERS_PER_MILE / 3600) : 0;
  // Snap to the real position after any time away from the road (a battle, a menu, a hidden
  // tab), so the rider never races to catch up; glide only between telemetry updates.
  if (roadShown === null || t - roadDrawn > 300 || Math.abs(actual - roadShown) > 200) roadShown = actual;
  else roadShown += speed * dt + (actual - roadShown) * Math.min(1, dt * 0.8);
  roadDrawn = t;
  fitRoad();
  journeyStep();
  lightStep(t);
  lightRoad();
  roadFpv.setSeed(Math.round(s.route.distance) ^ (s.chapter || 1));
  roadFpv.still = !!roadReducedMotion?.matches;
  roadFpv.wear(partyOn() ? riderKit('you') : myKit());
  roadFpv.fitBars(s.gear?.you?.handlebars ?? -1, TIER_BARS);
  if (roadFpv.H !== FPV_ROWS) roadFpv.resize({ width: 480, height: FPV_ROWS, view: 180 });
  roadHost.dataset.roadFpv = roadFpv.render({
    route: rr.shape,
    startMeters: s.route.windowStart || 0,
    riderMeters: roadShown,
    dt,
    cadenceRpm: running ? Number(live.cadence) || 0 : 0,
    speedMps: speed,
    // The road goes by faster than real life so riding feels quick; miles, grade and the
    // rider's place on the route stay exact.
    speedScale: ROAD_SPEED_SCALE,
    headlight: light ? light[37] || 0 : 0
  })
    ? 'live'
    : 'loading';
  glowRoad();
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
// `clear` is where the trees or rocks at the right edge begin (native x). Owner's rule (Dec 30):
// nobody stands on scenery, so enemies that would overlap it all move forward together
// (fieldShift). On the left, the rider and party positions keep clear of it (ride-hud.css).
// `rows`: 180 for widescreen art (owner, Dec 31), drawn as the 120-row picture was with 40 more
// rows above it and 20 below; the fight stands where it did. 120-row art is zoomed in to fill the
// screen instead, which leaves out some of its sides (ride-hud.js fieldView).
// `prompt`: the colour of the fight's instructions, one that stands out on that picture (owner, Dec 31).
const BATTLE_BACKGROUNDS = {
  1: { file: 'battle-bg-ch1.png', width: 320, rows: 180, sky: '#b8d9dd', prompt: '#ffe14a' },
  2: { file: 'battle-bg-ch2.png', width: 320, rows: 180, sky: '#171e13', clear: 304, prompt: '#ffe14a' },
  3: { file: 'battle-bg-ch3.png', width: 320, rows: 180, sky: '#abcfd7', prompt: '#7df3ff' },
  4: { file: 'battle-bg-ch4.png', width: 320, rows: 180, sky: '#192218', clear: 284, prompt: '#ffd91a' } // owner's 320 × 180 art, Dec 31
};
// On screens wider than the picture, its sides continue as a mirror image (the picture plus a
// flipped copy, side by side), so the edges join without a seam and nothing looks doubled.
// The strip is drawn once per picture; until it is ready the plain picture shows.
const mirroredArt = new Map();
function mirroredBackground(file) {
  if (mirroredArt.has(file)) return mirroredArt.get(file);
  mirroredArt.set(file, null);
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas');
    c.width = img.naturalWidth * 2;
    c.height = img.naturalHeight;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(img, 0, 0);
    g.translate(c.width, 0);
    g.scale(-1, 1);
    g.drawImage(img, 0, 0);
    try {
      mirroredArt.set(file, c.toDataURL('image/png'));
      render();
    } catch {
      // A picture the browser will not let us read keeps the plain version.
    }
  };
  img.src = roadAssetUrl(file);
  return null;
}
function fieldArtStyle(bg) {
  const width = bg.width || 320,
    mirrored = mirroredBackground(bg.file);
  const rows = bg.rows || 120;
  return (
    ' data-rows="' +
    rows +
    '" style="--fld-rows:' +
    rows +
    ';--fld-lift:' +
    (rows - 120) / 3 +
    ';--fld-orig:' +
    width +
    ';--fld-bgw:' +
    (mirrored ? width * 2 : width) +
    ';--fld-sky:' +
    bg.sky +
    ";--fld-bg:url('" +
    safeText(mirrored || roadAssetUrl(bg.file)) +
    '\')"'
  );
}
const battleChapter = () => roadChapter();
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
// How far forward (left) the whole enemy group moves so that no one stands on the scenery at the
// right edge: the same for every enemy, just enough, and never into the party (Dame Tamsin ends
// at x 132, a co-op teammate at 144). boxes: [left, right] of every enemy, the fallen included,
// so the group doesn't slide back as they fall.
function fieldShift(boxes, clear, front) {
  if (!clear || !boxes.length) return 0;
  const over = Math.max(...boxes.map(([, right]) => right)) - clear,
    room = Math.min(...boxes.map(([left]) => left)) - front;
  return Math.max(0, Math.min(over, room));
}
// Enemies who still reach past the edge of the screen close ranks: their centres draw in toward
// the front one, evenly. A lone enemy steps forward.
function closeRanks(places, right) {
  const over = Math.max(...places.map(p => p.x + p.w / 2)) - right;
  if (!(over > 0)) return places;
  const front = Math.min(...places.map(p => p.x)),
    k = Math.min(
      1,
      ...places.filter(p => p.x > front).map(p => Math.max(0, right - p.w / 2 - front) / (p.x - front))
    );
  return places.map(p => ({ ...p, x: Math.min(front + (p.x - front) * k, right - p.w / 2) }));
}
function battleView(bg) {
  const w = hud.element.clientWidth || 1920,
    h = hud.element.clientHeight || 1080,
    view = fieldView(w, h, bg?.rows || 120);
  return { ...view, hudUnit: Math.min(w / 1920, h / 1080) / view.fp }; // a HUD unit, in field pixels
}
// GRIZZLEHOOT A -> Grizzlehoot A
const nameCase = name => String(name).toLowerCase().replace(/(^|[\s-])\p{L}/gu, c => c.toUpperCase());
// Bosses of every kind and hordes: name and health at the top centre of the screen.
function minBoss(b) {
  if (!b || b.kind === 'enemy') return '';
  const pct = v => Math.max(0, Math.min(100, v)).toFixed(1),
    hp = pct((b.hp / b.max) * 100),
    foe = staggerTarget(b),
    stag = foe && techUnlocks(level()).stagger ? foe.stagger || { bar: 100, left: 0 } : null,
    stagPct = stag ? (stag.left > 0 ? (stag.left / STAGGER.seconds) * 100 : stag.bar) : 0;
  return (
    '<b>' +
    safeText(nameCase(b.name)) +
    '</b><span class="cq-min-bosshp" role="img" aria-label="' +
    safeText(b.name) +
    ' health ' +
    Math.round(hp) +
    ' percent"><i style="width:' +
    hp +
    '%"></i></span>' +
    (stag
      ? '<span class="cq-min-stag" role="img" aria-label="Stagger ' +
        Math.round(stagPct) +
        ' percent"><i style="width:' +
        pct(stagPct) +
        '%"></i></span>'
      : '')
  );
}
// The fight's instructions, only while there is something to do: a heavy hit to break, a brace, a
// charge to dodge, a stagger to use, and for a boss's first seconds, how its fight works.
function minPrompt(b, prompt, target) {
  if (!running) return ['Paused', 'Start pedaling to resume', ''];
  const leaving = b.kind === 'summit' && b.stopped;
  if (
    !leaving &&
    !b.rescue &&
    !b.youDown &&
    !['windup', 'brace', 'counter'].includes(prompt.state) &&
    !(b.kind !== 'enemy' && fightSeconds() < 8)
  )
    return ['', '', ''];
  if (b.kind === 'summit' && prompt.big === 'ATTACK') return ['Brace in ' + prompt.countdown, '', ''];
  return [
    prompt.big + (prompt.countdown ? ' \xB7 ' + prompt.countdown : ''),
    prompt.small.replace(/^\d+ RPM \xB7 /, '') + (target ? ' \xB7 ' + target : ''),
    prompt.state
  ];
}
// What enemy-flash.js needs to know about an enemy: its health, and how long its boss has raged.
// It stops while the outline asks for something (a brace, a heavy hit to break).
function flashOf(b, e) {
  const tone = b.kind === 'enemy' ? '' : phaseTone(b);
  if (tone === 'brace' || tone === 'windup' || (b.kind !== 'boss' && isWindingUp(e))) return null;
  return {
    flash: Math.max(0, Math.min(1, e.hp / e.max)).toFixed(3),
    rage: tone === 'enrage' ? Math.max(0, Math.floor((Number(b.mech?.t) || 0) - BOSS_RULES.enrageAfter)) : undefined
  };
}
function flashData(b, e) {
  const f = flashOf(b, e);
  return f ? ' data-flash="' + f.flash + '"' + (f.rage === undefined ? '' : ' data-rage="' + f.rage + '"') : '';
}
const stillScreen = () => !!REDUCED_MOTION?.matches,
  flashField = createFlasher({ still: stillScreen }),
  flashOverlay = createFlasher({ still: stillScreen });
function hudField(b) {
  const all = Array.isArray(b.enemies) ? b.enemies : [{ ...b, id: b.monsterId }];
  const boss = b.kind !== 'enemy',
    horde = b.form === 'horde',
    alpha = b.form === 'alpha' ? b.alpha : null;
  const slots = horde ? hordeSlots(all.length) : FIELD_SLOTS[Math.min(3, all.length)] || FIELD_SLOTS[1],
    bg = BATTLE_BACKGROUNDS[battleChapter()];
  // Every enemy's width and centre before the shift: right edge by x 316.
  const place = all.map((e, i) => {
    const w = monsterSize(e.id || e.monsterId, boss && !horde && !alpha)[0] * (alpha ? alpha.scale || 2 : 1);
    return { w, x: Math.min((slots[i] || slots[0])[0], 316 - w / 2) };
  });
  // Off the scenery first, as far as the party leaves room; only the screen's edge may push further.
  // The HUD stays up in fights (owner, Jan 1), so regular enemies, whose names are under them, keep
  // clear of its bottom right corner the same way.
  const view = battleView(bg),
    hudEdge = view.x0 + view.cols - CORNER_REACH * view.hudUnit,
    right = boss ? view.right : Math.min(view.right, Math.round(hudEdge)),
    shift = fieldShift(
      place.map(({ w, x }) => [x - w / 2, x + w / 2]),
      Math.min(bg?.clear || 316, right),
      partyOn() ? 146 : 134
    ),
    stand = closeRanks(
      place.map(({ w, x }) => ({ w, x: x - shift })),
      right
    );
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
      // Clear of the scenery at the right edge; top at y 2 or lower.
      x = Math.round(stand[i].x);
      const lift = flies ? (h > 80 ? 3 : 6) : 0;
      // On 120-row art the front row stands a little higher, so its names stay on the screen.
      if (!boss && (bg?.rows || 120) < 140) feet = Math.min(feet, 102);
      feet = Math.max(feet, h + lift + 2);
      const label = e.name + (counts.get(e.name) > 1 ? ' ' + 'ABC'[n] : '');
      const pct = Math.max(0, Math.min(100, (e.hp / e.max) * 100));
      // Stagger bar under the HP of the enemy being fought (yellow, drains over FTP).
      const canStagger = b.kind !== 'boss' && i === active && techUnlocks(level()).stagger,
        stag = e.stagger || { bar: 100, left: 0 },
        stagPct = stag.left > 0 ? (stag.left / STAGGER.seconds) * 100 : stag.bar;
      return [
        feet,
        '<div data-i="' +
          i +
          '" class="cq-fld-foe' +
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
              // The low-health flash: the sprite's own shape filled with red, orange when enraged.
              '<i class="cq-fld-tint"' +
              flashData(b, e) +
              ' style="--art:url(\'' +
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
          // Its name under its health bar (owner, Dec 30), below the stagger bar when there is one.
          '<div class="cq-fld-foename' +
          (canStagger ? ' cq-fld-foename-low' : '') +
          '" aria-hidden="true">' +
          safeText(nameCase(label)) +
          '</div>' +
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
  // and an orange flash while enraged). Every enemy flashes faster as its health runs out (enemy-flash.js).
  const tone = boss ? phaseTone(b) : '';
  const phase = boss
    ? ' data-boss data-phase="' +
      safeText(tone) +
      '"'
    : '';
  return (
    (bg
      ? '<div class="cq-fld cq-fld-art"' +
        phase +
        fieldArtStyle(bg) +
        '><div class="cq-fld-sky"></div><div class="cq-fld-backdrop"></div>'
      : '<div class="cq-fld"' + phase + '><div class="cq-fld-sky"></div>') +
    FIELD_LIGHT +
    // Spindlkin's cyclist (road-view.js), pedaling at the rider's cadence (roadFrame).
    '<div class="cq-fld-rider' +
    (partyOn() && s.battle?.youDown ? ' down' : '') +
    '">' +
    (partyOn()
      ? '<span class="cq-fld-matetag">' +
        safeText(s.boardName || 'YOU') +
        (s.battle?.youDown ? ' DOWN' : ' ' + Math.round(running ? power : 0) + 'W') +
        '</span>'
      : '') +
    '<canvas class="cq-fld-cyclist" width="34" height="32"></canvas>' +
    '</div>' +
    partyMarkup() +
    ironhoofMarkup(b) +
    fieldMeter(b) +
    redMeter(b) +
    foes +
    hordeBar +
    fieldIntro(b) +
    // The red zone's fire, explosions and lightning (red-zone.js), drawn by fieldFrame.
    '<canvas class="cq-fld-fx" width="320" height="120" aria-hidden="true"></canvas>' +
    '</div>'
  );
}
// The party on the battlefield: Maren in front of the rider, Dame Tamsin in front of her. Each shows its
// art when drawn (PARTY_ART) and a black box with the name until then.
const PARTY_ART = {};
function partyMarkup() {
  // Party preview: the teammates are riders on bikes, with their name and watts.
  if (partyOn())
    return partyMates()
      .map(m => {
        const hp = mateHP(m),
          share = Math.max(0, Math.min(100, (hp / mateMaxHP(m)) * 100));
        return (
          '<div class="cq-fld-ally cq-fld-mate cq-fld-' +
          m.role +
          (hp <= 0 ? ' down' : '') +
          '" style="--ally-hp:' +
          share.toFixed(1) +
          '%;--mate:' +
          m.tag +
          '"><span class="cq-fld-matetag">' +
          safeText(m.name) +
          ' ' +
          mateWatts(m) +
          'W</span><canvas class="cq-fld-matebike" data-mate="' +
          m.role +
          '" width="34" height="32"></canvas><i class="cq-fld-allyhp"></i></div>'
        );
      })
      .join('');
  const party = currentParty();
  return ['healer', 'knight']
    .filter(role => party[role])
    .map(role => {
      const art = PARTY_ART[role],
        name = PARTY[role].name.split(' ').at(-1),
        hp = partyHP()[role],
        share = Math.max(0, Math.min(100, (hp / partyMaxHP(role)) * 100));
      return (
        '<div class="cq-fld-ally cq-fld-' +
        role +
        (hp <= 0 ? ' down' : '') +
        '" style="--ally-hp:' +
        share.toFixed(1) +
        '%" title="' +
        safeText(PARTY[role].name) +
        '">' +
        (art
          ? '<img src="' + safeText(roadAssetUrl(art)) + '" alt="' + safeText(PARTY[role].name) + '">'
          : '<span class="cq-fld-box"><b>' + safeText(name) + '</b></span>') +
        '<i class="cq-fld-allyhp"></i></div>'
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
// The red zone's timer on the battlefield: it fills over the 3 s hold at 150% of FTP, then
// counts the seconds in the zone and the bonus they have earned (owner, Dec 30).
function redMeter(b) {
  const hold = Number(b?.redHold) || 0,
    seconds = Number(b?.redSeconds) || 0;
  if (hold < 0.05 && seconds < 1) return '';
  const on = hold >= RED_ZONE.holdSeconds,
    left = redZoneChestLeft(seconds),
    goal = b?.redChest ? 'CHEST \u2713' : 'CHEST IN ' + phaseClock(left),
    pct = Math.round(Math.min(1, hold / RED_ZONE.holdSeconds) * 100);
  return (
    '<div class="cq-fld-red' +
    (on ? ' on' : '') +
    '" style="--red-fill:' +
    pct +
    '%" role="status"><b>RED ZONE</b><i></i><span>' +
    (on
      ? phaseClock(seconds) + ' \u00b7 ' + goal
      : seconds >= 1
        ? goal + (b?.redChest ? '' : ' \u00b7 ' + Math.round(RED_ZONE.share * 100) + '% FTP')
        : 'HOLD ' + Math.round(RED_ZONE.share * 100) + '% FTP') +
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
        fieldArtStyle(bg) +
        '><div class="cq-fld-sky"></div><div class="cq-fld-backdrop"></div>'
      : '<div class="cq-fld"' + phase + '><div class="cq-fld-sky"></div>') +
    FIELD_LIGHT +
    '<div class="cq-fld-rider"><canvas class="cq-fld-cyclist" width="34" height="32"></canvas></div>' +
    '<section class="cq-fld-results"><h3>VICTORY!</h3><dl>' +
    row('BATTLE TIME', phaseClock(st.seconds)) +
    row(st.enemies > 1 ? 'ENEMIES DEFEATED' : 'ENEMY DEFEATED', fmt(st.enemies)) +
    row('XP GAINED', '+' + fmt(r.xp)) +
    (st.redSeconds >= 1 ? row('RED ZONE ' + phaseClock(st.redSeconds), st.redChest ? 'CHEST FOUND' : '\u2014') : '') +
    '<div class="cq-fld-xprow"><span>LV ' +
    safeText(st.level) +
    '</span><div class="cq-fld-xpbar" style="--xp-from:' +
    st.xpFrom +
    '%;--xp-to:' +
    st.xpTo +
    '%"><i></i></div>' +
    (st.levelUp ? '<b>LEVEL UP!</b>' : '') +
    '</div>' +
    (st.healed ? row('HP RESTORED', '+' + fmt(st.healed)) : '') +
    '</dl><div class="cq-fld-bonus">' +
    rewardButtons(r, false, rewardChoice?.selected, rewardByCadence()) +
    '</div></section>' +
    '<canvas class="cq-fld-fx" width="320" height="120" aria-hidden="true"></canvas>' +
    '</div>'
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
  if (b?.rescue)
    return {
      big: b.rescue.phase === 'charge' ? 'IRONHOOF!' : b.rescue.phase === 'strike' ? 'IT FALLS' : 'JUDGMENT',
      small:
        b.rescue.phase === 'charge'
          ? 'HE CAME BACK FOR YOU'
          : b.rescue.phase === 'strike'
            ? 'HOLD ON'
            : "THE KING'S JUDGMENT \xB7 NOTHING CAN STOP IT",
      countdown:
        b.rescue.phase === 'windup' ? String(Math.max(1, Math.ceil(RESCUE.windup - b.rescue.t))) : '',
      state: b.rescue.phase === 'charge' ? 'counter' : 'windup'
    };
  if (partyOn() && b?.youDown)
    return {
      big: "YOU'RE DOWN",
      small: 'THE PARTY FIGHTS ON \xB7 BACK UP AT 25% IF THEY WIN',
      countdown: '',
      state: ''
    };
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
  // Cadence takes the old DMG / SEC spot: techs trigger on it, and damage shows as it lands.
  const watts = displayedPower(),
    effort = effortShare(watts, riderFTP(s)),
    rpm = Math.round(Number(live.cadence) || 0) + ' RPM',
    // In a party you take your share of the hits, and the party's damage is shown too.
    riders = 1 + aliveMates().length,
    lost = (phaseAttack(b) / riders).toFixed(2) + ' HP LOST / SEC',
    partyLine =
      riders > 1
        ? 'PARTY ' +
          fmt(
            riderDamagePerSecond(watts, riderFTP(s), { crit: techUnlocks(level()).crit }) *
              staminaDamageMultiplier(s.stamina) *
              phaseDamageFactor(b) +
              mateDamagePerSecond()
          ) +
          ' \xB7 '
        : '';
  if (b.kind === 'enemy')
    return {
      big: rpm,
      small: partyLine + hudEffortNotes(effort) + lost,
      countdown: '',
      state: critBonus(effort) > 0 ? 'crit' : ''
    };
  if (b.kind === 'boss') {
    const v = chapterBossView(b, riderFTP(s));
    return {
      big: v.big,
      small: rpm + ' \xB7 ' + v.small,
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
      small: rpm + ' \xB7 ' + hudEffortNotes(effort) + lost,
      countdown: phaseClock(p.secondsLeft),
      state: p.counterLanded ? 'counter' : ''
    };
  else if (p.phase === 'enrage')
    out = {
      big: 'ENRAGED',
      small: rpm + ' \xB7 NO MORE BRACES',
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
      small: rpm + ' \xB7 BRACE IN',
      countdown: phaseClock(p.secondsLeft),
      state: critBonus(effort) > 0 ? 'crit' : ''
    };
  if (b.kind === 'summit' && p.phase !== 'brace' && b.stopped)
    out.small = 'RIDING AWAY IN ' + Math.ceil(BALANCE.summitEscapeSeconds - b.stopped) + 's';
  return out;
}
// The explore screen's readout boxes (readouts.js): each slot shows the readout the rider chose.
function readoutValue(id, text, watts, effortPct) {
  const q = s.session,
    avg = (sum, n) => (n > 0 ? Math.round(sum / n) : null);
  switch (id) {
    case 'cadence':
      return unit(Math.round(Number(live.cadence) || 0), 'RPM');
    case 'speed':
      return unit((Number(live.speed) || 0).toFixed(1), 'MPH');
    case 'avgpower':
      return unit(avg(q?.powerWattSeconds, q?.powerSeconds) ?? '\u2014', 'W');
    case 'avghr':
      return unit(avg(q?.heartRateBpmSeconds, q?.heartRateSeconds) ?? '\u2014', 'BPM');
    case 'wkg':
      return riderKg() ? unit((watts / riderKg()).toFixed(1), 'W/KG') : '\u2014';
    case 'kj':
      return unit(fmt(Math.round((q?.powerWattSeconds || 0) / 1000)), 'KJ');
    case 'ftp':
      return effortPct + '<em>%</em>';
    default:
      return text[id] ?? '';
  }
}
function fillReadouts(model, text, watts, effortPct) {
  const list = readoutsFor(s);
  model.readoutColumns = readoutColumns(list);
  list.forEach((id, i) => {
    const key = 'slot-' + i;
    text[key + '-label'] = READOUTS[id].label;
    text[key] = readoutValue(id, text, watts, effortPct);
    text[key + '-sub'] = id === 'power' ? text['power-sub'] : '';
    model.classes[key] = id === 'power' ? model.classes['power-stat'] || '' : '';
    model.aria[key] = READOUTS[id].label + '. Click to choose what this box shows.';
  });
}
// The climb over the handlebars' stem (corner-hud.js climb): a categorized climb being ridden, or the
// next one within 1.5 miles. Not in a fight or behind a story scene (owner, Jan 1).
function stemClimb() {
  const rr = running ? roadRoute() : null;
  if (!rr) return null;
  const offset = s.route.windowStart || 0,
    rider = (s.routeMiles || 0) * METERS_PER_MILE - offset,
    focus = categorizedClimbInFocus(rr.climbs, rider);
  if (!focus) return null;
  const ends = s.route.endless
    ? (Array.isArray(live.climbs) ? live.climbs : []).map(c => c.end)
    : currentSummits().map(e => e + offset);
  return {
    ...climbMapWindow(focus.climb, rider, s.route.distance),
    rider,
    category: climbCategoryLabel(focus.category),
    onClimb: focus.onClimb,
    meters: (focus.onClimb ? focus.climb.endMeters : focus.climb.startMeters) - rider,
    speedMps: ((Number(live.speed) || 0) * METERS_PER_MILE) / 3600,
    marks: ends
      .filter(e => summitChoices.get(Math.round(e)) && !summitSeen.has(Math.round(e)))
      .map(e => e - offset)
  };
}
const stemHills = {
  elevation: m => elevationAt(roadCache.shape, m),
  color: (m, g) => roadGradeColor(roadBiome(), g)
};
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
    encounter = !!s.battle || s.reward || !!fell || !!levelUp || warmupSeconds > 0 || bossWaiting;
  const text = {
    power: unit(watts, 'W'),
    'power-sub': effortPct + '% FTP',
    hr: unit(hr, 'BPM'),
    level: (adventure ? 'CH ' + s.chapter : modeName()) + ' \xB7 LV ' + L,
    'xp-left': fmt(remaining) + ' XP TO GO',
    'route-label': 'ROUTE',
    toast: performance.now() < roadsideNoticeUntil ? roadsideNotice : '',
    grade: currentGrade().replace('%', '<em>%</em>'),
    'boss-in':
      adventure && s.miles < chapterLength()
        ? 'BOSS IN ' + (chapterLength() - s.miles).toFixed(1) + ' MI'
        : endgameGoal(),
    'cq-hud-hp-value': fmt(shownHP()) + '<em> / ' + fmt(hpMax) + '</em>',
    'cq-hud-hp-label': 'HP',
    'cq-hud-stamina-value': stamina + '<em> %</em>',
    'cq-hud-stamina-label': exhausted ? 'EXHAUSTED' : 'STAMINA',
    time: clock(session.seconds),
    distance: unit(session.miles.toFixed(1), 'MI'),
    ascent: unit(
      fmt(Math.max(0, (Number(live.ascentFeet) || 0) - (Number(s.session?.startAscentFeet) || 0))),
      'FT'
    ),
    gear: safeText(live.gear),
    cadence: unit(Math.round(live.cadence), 'RPM'),
    speed: unit(live.speed.toFixed(1), 'MPH'),
    'level-c': 'LV ' + L,
    'power-c': unit(watts, 'W'),
    target: effortPct + '% \xB7 GEAR ' + safeText(live.gear),
    effort: '',
    'hr-c': unit(hr, 'BPM'),
    'time-c': clock(session.seconds),
    'fight-time': s.battle ? 'FIGHT ' + phaseClock(fightSeconds()) : '',
    hold: (holdStart ? 'HOLDING + … ' : 'HOLD + FOR ') + (marketReady() ? 'MARKET' : 'BAG')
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
  // The HUD every game shares (corner-hud.js). The miles left are the chapter's in the Adventure,
  // the route's in Freeroam; an endless road has none.
  const routeTotal = s.route && !s.route.endless ? Number(s.route.distance) || 0 : 0;
  const model = {
    idle: !running,
    mode: encounter ? 'cockpit' : 'road',
    text,
    ride: {
      watts,
      heartRate: Number(live.heartRate) || null,
      grade: parseFloat(currentGrade()),
      gear: live.virtualGears === true ? Number(live.gear) || null : null,
      cadence: Number(live.cadence) || 0,
      seconds: session.seconds,
      meters: session.miles * METERS_PER_MILE,
      metersLeft:
        s.mode === 'adventure' && s.chapter <= CHAPTER_COUNT
          ? (chapterLength() - s.miles) * METERS_PER_MILE
          : routeTotal
            ? routeTotal - (s.routeMiles || 0) * METERS_PER_MILE
            : null,
      ascentFeet: Math.max(0, (Number(live.ascentFeet) || 0) - (Number(s.session?.startAscentFeet) || 0))
    },
    fill: {
      xp: ((s.xp - threshold(L)) / cost(L)) * 100,
      'cq-hud-hp': (shownHP() / hpMax) * 100,
      'cq-hud-stamina': stamina
    },
    aria: {
      xp: compactNumber(remaining) + ' XP to level ' + (L + 1),
      'cq-hud-hp': 'Health ' + fmt(shownHP()) + ' of ' + fmt(hpMax),
      'cq-hud-stamina': 'Stamina ' + stamina + ' percent' + (exhausted ? ', exhausted' : '')
    },
    classes: {
      hold: holdStart ? 'holding' : running && performance.now() < marketOpenUntil ? 'market' : ''
    },
    blocks: {},
    exhausted,
    boss: !!s.battle && s.battle.kind !== 'enemy'
  };
  if (!encounter) {
    // Road view: the story box shows a scene, or the latest quiet/downhill line or find.
    const line = performance.now() < roadsideNoticeUntil ? roadsideNotice : '';
    model.blocks.story =
      // Story scenes: the two short lines in large type in a box 75% of the road, readable on
      // the bike (the full text is in the Journal); road lines in one half as wide (Dec 12).
      storyMarkup(true, true) ||
      (line
        ? '<div class="cq-story cq-story-line"><small class="cq-story-kicker">ON THE ROAD</small><p>' +
          safeText(line) +
          '</p></div>'
        : '');
    if (!model.blocks.story.includes('cq-story-big')) {
      model.climb = stemClimb();
      model.hills = stemHills;
    }
    model.blocks.party = partyPanel();
    model.blocks.segment = segmentBanner();
    text.toast = '';
    fillReadouts(model, text, watts, effortPct);
  }
  if (encounter) {
    const b = s.battle;
    if (b) {
      text.kind = battleKind(b);
      text.title =
        enemyTitle(b) +
        (b.kind === 'boss' ? ' \xB7 ' + chapterBossView(b, riderFTP(s)).skill.toUpperCase() : '');
      const prompt = hudPrompt(b);
      text['prompt-big'] = prompt.big;
      text['prompt-small'] = running ? prompt.small : 'PAUSED \xB7 START PEDALING TO RESUME';
      text.countdown = prompt.countdown;
      model.classes.prompt = prompt.state;
      model.blocks.enemies = hudEnemyCards(b);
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
      // Watts turn green while a brace holds and red over it.
      model.ride.wattsState =
        { 'brace-ok': 'good', 'brace-high': 'high' }[model.classes['power-tile']] || '';
      model.blocks.field = hudField(b);
      model.blocks['min-boss'] = minBoss(b);
      hud.element.style.setProperty('--prompt', BATTLE_BACKGROUNDS[battleChapter()]?.prompt || '#ffe14a');
      [text['min-prompt'], text['min-prompt-sub'], model.classes['min-prompt']] = minPrompt(
        b,
        prompt,
        p?.phase === 'brace' ? text.target : ''
      );
    } else {
      text.kind = fell
        ? fell.title
        : s.reward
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
        text['prompt-small'] = rewardByCadence()
          ? 'UNDER 60 RPM: HEAL \xB7 OVER 60 RPM: COINS'
          : 'CLICK \u2212 HEAL \xB7 + COINS \xB7 STOP PEDALING FOR ' +
            (rewardChoice?.pedal === 'heal' ? 'COINS' : 'HEAL');
        text.countdown = left + 's';
        model.classes.prompt = '';
      } else if (fell) {
        text.title = '';
        model.blocks.field = hudFellField(fell);
        text['prompt-big'] = running ? 'GETTING UP' : 'YOU ARE DOWN';
        text['prompt-small'] = running ? 'KEEP PEDALING' : 'START PEDALING TO GET UP';
        text.countdown = '';
        model.classes.prompt = '';
      } else model.blocks.event = eventMarkup(true);
    }
  }
  if (encounter && !s.battle && (s.reward || fell)) {
    text['min-prompt'] = text['prompt-big'] + (text.countdown ? ' \xB7 ' + text.countdown : '');
    text['min-prompt-sub'] = text['prompt-small'];
    model.classes['min-prompt'] = 'after';
  }
  hud.update(model);
  lightField(); // before the next paint, so a new fight never flashes daylight
  highlightMoments(encounter);
}
// Freeroam chapter picker: every chapter the rider has reached.
const ROAD_PLACES = ['the Coast', 'the Pine Forest', 'the Red Rocks', 'the Snowy Mountains', 'The Lair']; // chapters 1 to 5
const freeroamSelect = $('#freeroam-chapter');
function syncFreeroamPicker() {
  if (!freeroamSelect) return;
  // Every chapter is open in Freeroam, story or not.
  const reached = CHAPTER_COUNT,
    tiers = campaignDone(s) ? endgameFor(s).tier : 1;
  // After the campaign, World Tiers II and up follow the chapters.
  if (freeroamSelect.dataset.key !== reached + '/' + tiers) {
    freeroamSelect.dataset.key = reached + '/' + tiers;
    freeroamSelect.innerHTML =
      '<option value="0">Scaled to me</option>' +
      // On the map: a journey from any place, the epic climb, or one place for good.
      ROAD_PLACES.map(
        (place, i) => '<option value="j' + (i + 1) + '">Biome journey \u00b7 start: ' + place + '</option>'
      ).join('') +
      '<option value="epic">The epic climb \u00b7 coast to snow</option>' +
      ROAD_PLACES.map(
        (place, i) => '<option value="w' + (i + 1) + '">Stay in ' + place + '</option>'
      ).join('') +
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
      ).join('') +
      Array.from(
        { length: Math.max(0, tiers - 1) },
        (_, i) => '<option value="t' + (i + 2) + '">' + tierName(i + 2) + '</option>'
      ).join('');
  }
  freeroamSelect.value =
    activeTier(s) > 1
      ? 't' + activeTier(s)
      : s.freeroamEpic
        ? 'epic'
        : s.freeroamJourney
        ? 'j' + journeyStart(s.freeroamJourneyStart)
        : s.freeroamStay >= 1
        ? 'w' + journeyStart(s.freeroamStay)
        : Number(s.freeroamChapter) >= 1
        ? String(Math.min(reached, Math.floor(s.freeroamChapter)))
        : '0';
  freeroamSelect.disabled = !!s.battle || s.reward;
  // Only Freeroam uses the picker; hiding it in Adventure keeps the side column short.
  freeroamSelect.closest('label').hidden = s.mode !== 'training';
}
if (freeroamSelect)
  freeroamSelect.onchange = () => {
    if (externalSaveChanged || s.battle || s.reward) return;
    const v = freeroamSelect.value;
    s.freeroamTier = v.startsWith('t') ? Number(v.slice(1)) : 0;
    s.freeroamEpic = v === 'epic';
    s.freeroamJourney = v.startsWith('j');
    if (s.freeroamJourney) s.freeroamJourneyStart = journeyStart(Number(v.slice(1)));
    s.freeroamStay = v.startsWith('w') ? journeyStart(Number(v.slice(1))) : 0;
    s.freeroamChapter = Number(v) || 0;
    moveRoute();
    const r = tierRewards(s.freeroamTier || 1);
    message = s.freeroamTier
      ? tierName(s.freeroamTier) +
        ': enemies level ' +
        tierEncounterLevel(s.freeroamTier, () => 1) +
        ', +' +
        Math.round((r.xp - 1) * 100) +
        '% XP and +' +
        Math.round((r.coins - 1) * 100) +
        '% coins.' +
        (s.freeroamTier === endgameFor(s).tier
          ? ' Its guardian finds you after ' + TIER.gateMiles + ' miles.'
          : '')
      : s.freeroamEpic
        ? 'The epic climb: twelve miles and 4,000 feet from the beach to the snow. Give it a route of 15 miles or more.'
      : s.freeroamStay
        ? 'This ride stays in ' + ROAD_PLACES[journeyStart(s.freeroamStay) - 1] + ', with its monsters at your level.'
      : s.freeroamJourney
        ? 'Biome journey: the ride starts in ' +
          ROAD_PLACES[journeyStart(s.freeroamJourneyStart) - 1] +
          ' and passes through the other places in order, with their monsters at your level.'
        : s.freeroamChapter
          ? 'Freeroam: Chapter ' + s.freeroamChapter + "'s road and monsters, at its fixed levels."
          : 'Freeroam enemies now scale to your level.';
    save();
    render();
  };
let floatingArgs = null;
function syncFloating() {
  if (!floating || floating.closed) return;
  if (handheld) return syncHandheld();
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
];
function fitOverlayNumbers(scope) {
  if (!scope) return;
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
// ---- The handheld overlay (handheld-overlay.js, Dec 11) --------------------------------
// The default floating overlay: a 240 × 376 handheld in the corner (240 × 293 minimized).
// The Overlay buttons offer it, a small version and the wide bar (openOverlayPicker).
let handheld = null,
  handheldRoad = null,
  handheldRoadShown = null,
  handheldRoadAt = 0,
  handheldFoes = [],
  handheldLast = 0,
  handheldWasMini = null;
function handheldStore() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
const HANDHELD_AHEAD = 5 * METERS_PER_MILE,
  HANDHELD_STEPS = 63;
function handheldProfile() {
  const rr = roadRoute();
  if (!rr) return null;
  const offset = s.route.windowStart || 0,
    at = Math.max(0, (s.routeMiles || 0) * METERS_PER_MILE - offset),
    step = HANDHELD_AHEAD / HANDHELD_STEPS,
    // The rider's line stays a third of the way across and the road scrolls past it (owner, Dec 25).
    // Before the start and past the finish the road reads as level.
    from = at - HANDHELD_AHEAD * RIDER_LINE,
    elevations = Array.from({ length: HANDHELD_STEPS }, (_, i) =>
      elevationAt(rr.shape, Math.max(0, Math.min(rr.shape.totalMeters, from + i * step)))
    );
  const focus = categorizedClimbInFocus(rr.climbs, at, HANDHELD_AHEAD);
  let climb = null,
    label = '';
  if (focus) {
    const c = focus.climb,
      cat = focus.category === 'HC' ? 'HC' : 'CAT ' + focus.category;
    climb = [Math.max(0, Math.floor((c.startMeters - from) / step)), Math.floor((c.endMeters - from) / step)];
    label = focus.onClimb
      ? cat + ' \xB7 ' + Math.max(0, (c.endMeters - at) / METERS_PER_MILE).toFixed(1) + ' MI TO TOP'
      : cat + ' IN ' + ((c.startMeters - at) / METERS_PER_MILE).toFixed(1) + ' MI';
  }
  return { elevations, climb, label, key: Math.round(at / 16) + '|' + label };
}
const levelGains = () => ({ hp: maxHP, stamina: staminaBonusPercent, techs: newTechs });
function handheldModel(session, L, remaining) {
  const adventure = s.mode === 'adventure' && s.chapter <= CHAPTER_COUNT,
    watts = displayedPower(),
    effortPct = Math.round(effortShare(watts, riderFTP(s)) * 100),
    hpMax = maxHP(),
    stamina = Math.round(Number.isFinite(s.stamina) ? s.stamina : STAMINA.max),
    bossIn =
      adventure && s.miles < chapterLength()
        ? 'BOSS IN ' + (chapterLength() - s.miles).toFixed(1) + ' MI'
        : endgameGoal() || '',
    chip = (adventure ? 'CH ' + s.chapter : modeName()) + ' \xB7 LV ' + L,
    b = s.battle,
    mini = handheldShowsMini(handheldMini(handheldStore()), { battle: !!b, reward: !!s.reward });
  const model = {
    mini,
    scene: b ? 'field' : s.reward ? 'victory' : 'road',
    chip,
    bossIn,
    miniNote: chip.replace(/ \xB7 LV \d+$/, '') + (bossIn ? ' \xB7 ' + bossIn : ''),
    banner: '',
    profile: handheldProfile(),
    xp: {
      level: 'LV ' + L,
      left: fmt(remaining) + ' XP TO LV ' + (L + 1),
      pct: ((s.xp - threshold(L)) / cost(L)) * 100
    },
    readouts: {
      power: watts + '<small> W</small>',
      // Under an hour the leading 00: goes, so the numbers can be bigger.
      time: clock(session?.seconds || 0).replace(/^00:/, ''),
      distance: (session?.miles || 0).toFixed(1) + '<small> MI</small>',
      // The third box: the virtual gear when virtual gears are on, else cadence, as in fights.
      gear: live.virtualGears === true ? safeText(live.gear ?? '—') : null,
      cadence: String(Math.round(Number(live.cadence) || 0)),
      heart: Number(live.heartRate) > 0 ? String(Math.round(Number(live.heartRate))) : '—',
      hp: fmt(shownHP()) + ' / ' + fmt(hpMax),
      hpPct: (shownHP() / Math.max(1, hpMax)) * 100,
      stamina: stamina + '%',
      staminaPct: stamina
    },
    choices: null,
    foes: null
  };
  if (b) {
    // The enemy up front: its name over the picture, its health on the strip. The prompt says what to do.
    const foes = overlayFoes(b),
      at = Math.max(0, foes.findIndex(f => f.hp > 0)),
      foe = foes[at];
    model.banner = safeText(foe.label) + (foes.length > 1 ? ' \xB7 ' + (at + 1) + ' OF ' + foes.length : '');
    model.prompt = promptMarkup(overlayPrompt(b));
    model.foes = {
      html: healthNumber(foe),
      label: foe.label + ' health ' + Math.round((foe.hp / foe.max) * 100) + ' percent',
      long: fmt(foe.hp).length + fmt(foe.max).length > 12
    };
  } else if (levelUp) {
    const sheet = levelSheet(levelUp, levelGains());
    model.level = { html: levelSheetTall(sheet), seconds: sheet.seconds, pct: sheet.pct };
  } else if (fell) {
    model.fell = true;
    model.banner = safeText(fell.title);
    model.story = 'PEDAL TO GET UP \xB7 ' + safeText((fell.rows[0] || []).join(' '));
  } else if (s.reward) {
    // Victory: heal or coins, with the pick the game would take highlighted.
    const pick = rewardChoice?.selected || '',
      byCadence = rewardByCadence(),
      r = s.pendingReward || {};
    model.banner = 'VICTORY!' + (r.xp ? ' +' + fmt(r.xp) + ' XP' : '');
    model.choices = [
      {
        kind: 'reward',
        id: 'heal',
        label:
          (byCadence ? '<small>UNDER 60 RPM</small>' : '<b class="cq-key">\u2212</b> ') + 'HEAL ' + (r.healPercent ?? 20) + '%',
        on: pick === 'heal'
      },
      {
        kind: 'reward',
        id: 'coins',
        label:
          (byCadence ? '<small>OVER 60 RPM</small>' : '<b class="cq-key">+</b> ') +
          fmt(Math.round(r.coins || 0)) +
          ' COINS',
        on: pick === 'coins'
      }
    ];
  } else if (storyScene) {
    // A story scene: its title over the road and its two short lines under it.
    const scene = sceneById(storyScene.id);
    model.banner = safeText(scene.title).toUpperCase();
    model.story = safeText(scene.overlay.join(' '));
  }
  return model;
}
// The stagger bar over the enemy up front, and the outline while it's staggered.
function handheldSigns(b) {
  const foe = (Array.isArray(b.enemies) && b.enemies.find(e => e.hp > 0)) || b,
    stag = foe.stagger || { bar: 100, left: 0 },
    canStagger = b.kind !== 'boss' && techUnlocks(level()).stagger;
  return {
    tone:
      canStagger && stag.left > 0
        ? 'staggered'
        : '',
    stagger: canStagger
      ? { pct: stag.left > 0 ? (stag.left / STAGGER.seconds) * 100 : stag.bar, on: stag.left > 0 }
      : null
  };
}
function syncHandheld() {
  if (!handheld || !floatingArgs) return;
  const model = handheldModel(...floatingArgs);
  // A fight pops it open; the window follows (a browser may refuse a resize it didn't ask
  // for, and then the handheld scales down to fit the window instead).
  if (model.mini !== handheldWasMini) {
    if (handheldWasMini !== null) resizeHandheld(model.mini);
    handheldWasMini = model.mini;
  }
  handheld.update(model);
  if (model.scene !== 'road') {
    // At the victory screen the last enemy fades off the field.
    if (s.battle) handheldFoes = overlayFoes(s.battle);
    patchMarkup(
      handheld.field,
      cardsMarkup(s.battle ? handheldFoes : handheldFoes.map(f => ({ ...f, hp: 0 })), {
        bg: overlayBackdrop(),
        ...(s.battle ? handheldSigns(s.battle) : {})
      })
    );
  }
}
function resizeHandheld(mini) {
  const want = handheldWindowSize(mini);
  try {
    floating.resizeBy(want.width - floating.innerWidth, want.height - floating.innerHeight);
  } catch {}
  handheld.fit();
}
// The road, drawn on the overlay window's own frames so it keeps
// moving while the game's tab is behind whatever you're watching.
// The overlay window's own frames, so enemies keep flashing while the game's tab is hidden.
let overlayFlashAt = 0;
function overlayFlashFrame(t) {
  if (!floating || floating.closed) return;
  floating.requestAnimationFrame(overlayFlashFrame);
  if (t - overlayFlashAt < 33 && t >= overlayFlashAt) return;
  const dt = Math.min(0.25, Math.max(0, (t - overlayFlashAt) / 1000));
  overlayFlashAt = t;
  if (s.battle) flashOverlay(floating.document, dt);
}
function handheldFrame(t) {
  if (!handheld || !floating || floating.closed) return;
  floating.requestAnimationFrame(handheldFrame);
  if (t - handheldLast < 33) return;
  const dt = Math.min(0.25, Math.max(0, (t - (handheldLast || t)) / 1000));
  handheldLast = t;
  lightStep(performance.now());
  const scene = handheld.element.dataset.scene,
    cadence = running ? Number(live.cadence) || 0 : 0,
    speed = running ? (Number(live.speed) || 0) * (METERS_PER_MILE / 3600) : 0;
  if (scene === 'road' && !handheld.element.hasAttribute('data-mini')) {
    const rr = roadRoute();
    if (!rr) return;
    handheldRoad.setSeed(Math.round(s.route.distance) ^ (s.chapter || 1));
    const actual = Math.max(0, (s.routeMiles || 0) * METERS_PER_MILE - (s.route.windowStart || 0));
    if (handheldRoadShown === null || t - handheldRoadAt > 300 || Math.abs(actual - handheldRoadShown) > 200)
      handheldRoadShown = actual;
    else handheldRoadShown += speed * dt + (actual - handheldRoadShown) * Math.min(1, dt * 0.8);
    handheldRoadAt = t;
    handheldRoad.still = !!roadReducedMotion?.matches;
    handheldRoad.wear(partyOn() ? riderKit('you') : myKit());
    handheldRoad.fitBars(s.gear?.you?.handlebars ?? -1, TIER_BARS);
    handheldRoad.render({
      route: rr.shape,
      startMeters: s.route.windowStart || 0,
      riderMeters: handheldRoadShown,
      dt,
      cadenceRpm: cadence,
      speedMps: speed,
      speedScale: ROAD_SPEED_SCALE,
      headlight: light ? light[37] || 0 : 0
    });
    return;
  }
}
function toggleHandheldMini() {
  const store = handheldStore(),
    mini = !handheldMini(store);
  setHandheldMini(store, mini);
  syncHandheld();
  // A click in the overlay window is a gesture there, so the browser lets it resize.
  if (s.battle || s.reward) notice('The overlay minimizes after this fight.', 3000);
}
async function openFloating() {
  try {
    if (floating && !floating.closed) {
      floating.focus();
      return;
    }
    const useHandheld = overlayLayout(handheldStore()) === 'handheld';
    const alwaysOnTop = 'documentPictureInPicture' in window || 'documentPictureInPicture' in window.parent;
    const hh = handheldWindowSize(
      handheldShowsMini(handheldMini(handheldStore()), { battle: !!s.battle, reward: !!s.reward })
    );
    const width = useHandheld ? hh.width : Math.max(600, Math.min(1600, Math.round(screen.availWidth * 0.8))),
      height = useHandheld ? hh.height : 170,
      // The handheld opens in the bottom-right corner; the bar along the bottom, centred.
      left = useHandheld
        ? Math.max(0, screen.availWidth - width - 24)
        : Math.round((screen.availWidth - width) / 2),
      top = Math.max(0, screen.availHeight - height - 40);
    if (window.parent !== window && window.parent.openCycleQuestOverlay) {
      floating = await window.parent.openCycleQuestOverlay({ width, height, left, top });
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
    doc.title = 'Pedalborn — Overlay';
    document.querySelectorAll('style,link[rel=stylesheet]').forEach(e => {
      const copy = e.cloneNode(true);
      if (e.href) copy.href = e.href; // the overlay window has no address of its own to work it out from
      doc.head.append(copy);
    });
    const style = doc.createElement('style');
    style.textContent = useHandheld
      ? PROMPT_CSS + HANDHELD_CSS + CARDS_CSS + LEVEL_CSS
      : 'html,body{margin:0!important;padding:0!important;height:100%!important;overflow:hidden!important;background:#07112c}#cq-preview{height:auto!important;max-width:none!important;width:100%!important;display:block!important}#cq-preview .cq-overlay{margin:0!important;border-radius:0!important;box-shadow:none!important}' + PROMPT_CSS + LINEUP_CSS + LEVEL_CSS;
    doc.head.append(style);
    doc.body.replaceChildren();
    const host = doc.createElement('div');
    host.id = 'cq-preview';
    doc.body.append(host);
    doc.addEventListener('keydown', rewardKey);
    floatingMarkup = '';
    handheld = null;
    if (useHandheld) {
      host.style.cssText = 'position:absolute;inset:0;max-width:none;height:100%';
      handheld = mountHandheld(floating, host, {
        onToggle: toggleHandheldMini,
        onChoice: (kind, id) => choose(id),
        patch: patchMarkup
      });
      handheldRoad = new FirstPersonRoad(handheld.road, path => roadAssetUrl('road/' + path));
      handheldRoad.setRider(RIDER_ART);
      handheldRoadShown = null;
      handheldWasMini = null;
      handheldLast = 0;
      floating.requestAnimationFrame(handheldFrame);
    } else
      host.addEventListener('click', e => {
        const b = e.target.closest('[data-reward],[data-rise]');
        if (b?.dataset.rise) getUp();
        else if (b) choose(b.dataset.reward);
      });
    floating.addEventListener('resize', () => {
      floatingMarkup = '';
      draw();
      syncFloating();
    });
    overlayFlashAt = 0;
    floating.requestAnimationFrame(overlayFlashFrame);
    const opened = floating;
    floating.addEventListener('pagehide', () => {
      if (floating && floating !== opened) return; // another style has already taken its place
      floating = null;
      floatingMarkup = '';
      handheld = null;
      handheldRoad = null;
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
$('#float-overlay').onclick = openOverlayPicker;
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
  if (s.battle || s.reward || fell || levelUp) {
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
  document.getElementById('route-seed').value = '';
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
    (route.endless ? 'never ends, first ' : '') +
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
// Lays a generated route on the map where the rider's pick takes it. The steps it was made from
// go with it, so a different pick can lay the same hills somewhere else.
function mapRoute(miles, terrain, gainFeet = null, seed = undefined, endless = false, world = pickedWorld()) {
  // Long enough to reach the top.
  if (world.mode === 'epic' && !endless) miles = Math.max(15, miles);
  const route = generateRoute(miles, terrain, world.mode === 'epic' ? null : gainFeet, seed);
  if (endless) Object.assign(route, { endless: true, windowStart: 0 });
  return { ...onTheMap(route, world, world.mode === 'epic' ? null : gainFeet), recipe: { miles, terrain, gainFeet } };
}
// A new pick moves a route that has not been ridden yet; once under way only the scenery changes.
function moveRoute() {
  const r = s.route,
    world = pickedWorld();
  if (s.mode !== 'training' || !r?.world) return;
  if (r.world.mode === world.mode && r.world.start === world.start) return;
  if (r.recipe && Number.isFinite(r.seed) && !running && (s.routeMiles || 0) < 0.05) {
    const { miles, terrain, gainFeet } = r.recipe,
      name = r.name;
    s.route = { ...mapRoute(miles, terrain, gainFeet, r.seed, !!r.endless), name };
    s.routeMiles = 0;
    lastLiveDistance = 0;
    parentSend({ type: 'route', route: s.route });
    // Under way the road stays where it was laid, so it no longer matches its steps (or a seed).
  } else s.route = { ...r, world, recipe: null };
}
// A seed shared at the end of someone's ride (route-code.js): their hills, laid where theirs went.
function sharedRoute(text) {
  const r = readRouteCode(text, 'pedalborn');
  if (r.error) throw Error(r.error);
  const start = ROAD_PLACES_BY_ID.indexOf(r.place) + 1,
    world = { mode: r.mode, start },
    route = mapRoute(r.endless ? 5 : r.miles, r.terrain, r.gainFeet, r.seed, r.endless, world);
  if (r.endless) route.name = 'Endless ' + route.terrain + ' ride';
  return route;
}
const ROAD_PLACES_BY_ID = ['coast', 'forest', 'desert', 'mountain', 'lair']; // chapters 1 to 5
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
    ? 'Endless ride ready' +
      (journeyOn() ? ': a biome journey that never ends. To stay in one place, pick it under CHAPTER.' : '.') +
      ' Chapter progress is paused.'
    : 'Route loaded: ' + s.route.name + '. Start pedaling when ready.';
  if (routeDialog.open) routeDialog.close();
  save();
  render();
}

// ---- Shared FTP -------------------------------------------------------------------------
// One FTP for every game: the app sends the shared one ('shared-ftp'), and FTP changes made
// here (FTP & WEIGHT, the post-ride offer) are sent back to the app ('rider-ftp').
// Structured workouts live in Classic only.
let sharedFTPHeld = null; // a shared FTP not to adopt: the game's own change was out of its range
function cleanFTP(value) {
  const n = Math.round(Number(value));
  return Number.isFinite(n) && n >= 50 && n <= 2000 ? n : null;
}
function adoptSharedFTP(watts) {
  const ftp = cleanFTP(watts);
  if (!ftp || externalSaveChanged || ftp === s.rider?.ftp) return;
  const before = riderFTP(s),
    first = !s.rider;
  s.rider = { ...(s.rider || {}), ftp, source: s.rider?.source || 'manual' };
  if (first) riderProfile.closeIfEmpty();
  if (before !== ftp) notice('FTP is now ' + ftp + ' W in every game.', 5000);
  save();
}
let sharedFTP = null;
function shareFTP(watts) {
  if (watts >= 60 && watts <= 700) {
    sharedFTPHeld = null;
    parentSend({ type: 'rider-ftp', ftp: Math.round(watts) });
  } else {
    // Keep the game's value rather than letting the shared one overwrite it.
    sharedFTPHeld = sharedFTP;
    notice('FTP saved in Pedalborn only. Other games take 60\u2013700 W.', 8000);
  }
}
function modeName() {
  if (liveSpire()) return 'SPIRE ' + s.spireRun.floor;
  if (activeTier(s) > 1) return tierName(activeTier(s));
  return s.mode === 'training' ? 'FREEROAM' : 'ADVENTURE';
}
// The top-right goal line after the campaign: the Spire clock, or the tier guardian.
function endgameGoal() {
  const run = liveSpire();
  if (run)
    return (
      'FLOOR ' +
      run.floor +
      ' · ' +
      spireClock(run.left) +
      ' · ' +
      (spireNext(run) === 'guardian' ? 'GUARDIAN' : run.cleared + '/' + SPIRE.fights)
    );
  const t = activeTier(s),
    e = t > 1 ? endgameFor(s) : null;
  if (!e || t !== e.tier) return '';
  const left = TIER.gateMiles - e.gateMiles;
  return left > 0 ? 'GUARDIAN IN ' + left.toFixed(1) + ' MI' : 'GUARDIAN NEAR';
}
$('#surprise-route').onclick = () => {
  if (!canPlan()) return;
  const terrain = ['flat', 'rolling', 'climbing', 'punchy'][Math.floor(Math.random() * 4)],
    miles = 10 + Math.floor(Math.random() * 31);
  useRoute(mapRoute(miles, terrain));
};
$('#endless-route').onclick = () => {
  if (!canPlan()) return;
  // Endless is a biome journey unless the rider has picked something else (owner, Dec 31).
  const picked = s.freeroamEpic || s.freeroamJourney || s.freeroamStay >= 1 || s.freeroamTier > 1 || s.freeroamChapter >= 1;
  if (!picked) {
    s.freeroamJourney = true;
    s.freeroamJourneyStart = journeyStart(s.freeroamJourneyStart || Math.min(5, s.chapter || 1));
  }
  const route = mapRoute(5, terrainInput.value, null, undefined, true);
  route.name = 'Endless ' + route.terrain + ' ride';
  useRoute(route);
};
terrainInput.onchange = () => {
  gainInput.placeholder = 'Natural terrain';
};
routeGenerate.onclick = () => {
  try {
    routeError.textContent = '';
    const shared = document.getElementById('route-seed').value.trim();
    if (shared) return previewRoute(Object.assign(sharedRoute(shared), { shared: true }));
    previewRoute(
      mapRoute(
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
  if (pendingRoute?.shared) {
    // The CHAPTER pick follows the route it came with.
    const { mode, start } = pendingRoute.world;
    delete pendingRoute.shared;
    s.freeroamTier = 0;
    s.freeroamChapter = 0;
    s.freeroamEpic = mode === 'epic';
    s.freeroamJourney = mode === 'journey';
    s.freeroamJourneyStart = start;
    s.freeroamStay = mode === 'stay' ? start : 0;
  }
  if (pendingRoute) useRoute(pendingRoute);
};
$('#upload-gpx').onclick = () => {
  if (canPlan()) $('#gpxfile').click();
};
// The route catalogue lives in the app: it opens over the game and sends the chosen route back
// ('catalogue-route'), already traced and smoothed, with the rider's save point if they chose it.
$('#route-catalogue').onclick = () => {
  if (canPlan()) parentSend({ type: 'open-catalogue' });
};
function useCatalogueRoute(m) {
  if (!canPlan()) return;
  try {
    const route = parseGPX(String(m.gpx || ''));
    route.name = String(m.name || route.name).slice(0, 80);
    route.catalogueId = String(m.id || '');
    route.catalogueKind = m.kind === 'climb' ? 'climb' : 'rolling';
    const start = Number(m.startMeters) || 0;
    route.catalogueStart = start > 0 && start < route.distance ? start : 0;
    useRoute(route);
    if (route.catalogueStart) {
      // Pick up where the last ride stopped: the app moves the route to the same place.
      s.routeMiles = s.miles = route.catalogueStart / METERS_PER_MILE;
      lastLiveDistance = route.catalogueStart;
      routeSeek = { meters: route.catalogueStart, until: performance.now() + 4000 };
      message =
        route.name + ': picking up at mile ' + s.routeMiles.toFixed(1) + '. Start pedaling when ready.';
      save();
      render();
    }
  } catch (err) {
    notice(String(err.message || err), 8000);
  }
}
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
  if (b.dataset.float) openOverlayPicker();
  if (b.dataset.state === 'overlay') {
    openOverlayPicker();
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
  if (b.dataset.rise) return getUp();
  if (b.dataset.reward) choose(b.dataset.reward);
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
// B (bag) and M (market) work wherever the focus is, outside text fields.
document.addEventListener('keydown', e => {
  if (root.contains(e.target) || !['b', 'B', 'm', 'M'].includes(e.key)) return;
  rewardKey(e);
});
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
depositSharedCoins();
adoptSharedXp();
// The level ring: the shared level, XP ring and coins, top-left of the ride screen.
if (globalThis.LevelRing)
  globalThis.LevelRing.mount(document.body, {
    theme: 'hud',
    fixed: true,
    left: 24,
    top: 24,
    shown: () =>
      view === 'ride' &&
      root.querySelector('.cq-game')?.dataset.cqPage === 'ride' &&
      !menu &&
      !introView &&
      // up in fights too (owner, Jan 1), but not over the level-up screen (owner, Dec 30)
      !levelUp &&
      // part of the shared HUD: never alone over a page without it (the boss warmup choice)
      !!root.querySelector('.ch-hud')?.getClientRects().length &&
      !document.fullscreenElement?.matches?.('.cq-overlay'),
    coins: () => s.coins || 0,
    xp: () => s.xp
  });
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
      level: RC() ? level() : level(c.xp || 0), // one shared level for every slot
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
  openOverlay: openOverlayPicker,
  routeSVG: route => elevationSVG(route, sample, 1000, 250, 0, false),
  parentSend,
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
  const tools = $('#save-tools');
  extras.append(musicButton, tools);
  // The Character list opens upward. Fit it to the room above the button inside whatever
  // clips it (the Party panel), and let it scroll when it is taller than that.
  tools?.addEventListener('toggle', () => {
    const list = tools.querySelector(':scope > div');
    if (!tools.open || !list) return;
    let clip = tools.parentElement;
    while (clip && clip !== document.body && getComputedStyle(clip).overflow === 'visible')
      clip = clip.parentElement;
    const top = Math.max(0, clip && clip !== document.body ? clip.getBoundingClientRect().top : 0);
    list.style.maxHeight = Math.max(160, tools.getBoundingClientRect().top - top - 10) + 'px';
    list.scrollTop = list.scrollHeight;
  });
  root.querySelector('.cq-setup-charbuttons')?.after(extras);
}
if (!s.route) {
  s.route = generateRoute(15, 'rolling');
  s.routeMiles = 0;
}
function claimWorkout(workout, chapterCredit) {
  if (externalSaveChanged || localStorage.getItem(key) !== persistedSave)
    throw Error('This character changed in another tab. Reload before claiming a workout.');
  // One outdoor ride counts once: here or on the Spokebound home screen.
  const outside = workout.kind === 'outdoor' && { s: workout.start, e: workout.end, h: workout.fileHash || '' };
  if (outside && RC()?.outdoorCounted?.(outside))
    throw Error('This ride already counted from the Spokebound home screen.');
  const before = level(),
    { state: next, result } = creditWorkout(s, workout, chapterCredit, Date.now(), chapterLength()),
    gain = sharedXp(Math.max(0, next.xp - s.xp), before);
  next.xp = s.xp + gain;
  const after = level(next.xp);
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
  RC()?.addXp(gain);
  if (outside) RC()?.claimOutdoor?.(outside);
  if (after > before) (globalThis.RideLights?.moment('pedalborn', 'levelup'), levelUps.enqueue(before, after));
  view = 'ride';
  message =
    'Workout recorded! +' +
    fmt(Math.round(gain)) +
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
      name: 'Spokebound indoor ride',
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
  if (m.type === 'party') {
    onParty(m);
    return;
  }
  if (externalSaveChanged) {
    parentSend({ type: 'pause' });
    return;
  }
  if (m.type === 'catalogue-route') {
    useCatalogueRoute(m);
    return;
  }
  if (m.type === 'quest-audio-visibility') {
    music.suspend(!m.active);
    // Coming back to the game: pick up an FTP changed in Classic meanwhile.
    if (m.active) parentSend({ type: 'shared-ftp-request' });
    if (m.active) {
      if (localStorage.getItem(key) !== persistedSave && adoptStoredSave()) render();
      depositSharedCoins();
      adoptSharedXp();
      render();
    }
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
  if (m.type === 'shared-ftp') {
    sharedFTP = cleanFTP(m.ftp);
    if (sharedFTP && sharedFTP !== sharedFTPHeld) adoptSharedFTP(sharedFTP);
    render();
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
        startCoins: s.coins || 0,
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
      if (!s.battle && !s.reward) s.nextEncounter = liveSpire() ? SPIRE.gap : encounterDelay(true);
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
      if (pending && !s.battle && !s.reward && !fell && !levelUp && !storyScene && hpReadyForBattle() && m.connected) {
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
    } else {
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
          !fell &&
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
      // The tier guardian comes within seconds of its 10 miles, not at the next random fight.
      if (s.mode === 'training' && !s.battle && !s.reward && gateTick(s, rideDelta / METERS_PER_MILE))
        s.nextEncounter = Math.min(s.nextEncounter, 5);
      const milesBefore = s.miles;
      if (s.mode === 'adventure' && !partyGuest())
        s.miles = Math.min(chapterLength(), s.miles + delta / METERS_PER_MILE);
      if (s.mode === 'adventure' && s.chapter <= CHAPTER_COUNT && !partyGuest())
        reachInn(milesBefore, s.miles);
      if (
        s.mode === 'adventure' &&
        s.route?.storyChapter === s.chapter &&
        m.distanceM >= s.route.distance - 0.01
      )
        s.miles = chapterLength();
      s.routeMiles = m.distanceM / METERS_PER_MILE;
    }
    if (!s.battle && !s.reward && !fell && !levelUp && running) {
      if (s.miles >= chapterLength() && s.mode === 'adventure' && s.chapter <= CHAPTER_COUNT) {
        // Chapter boss reached: wait for the rider to pick a warmup or fight now.
      } else if (power > 0 && m.cadence > 0 && warmupSeconds <= 0) {
        if (miniBossDue() && !storyScene && !partyGuest()) {
          // Its story scene plays first; the fight starts once the scene closes.
          const scene = chapterScene(s.chapter, 'mini');
          if (scene && !storyFor(s).seen[scene.id] && !storyFor(s).queue?.includes(scene.id))
            queueStory([scene.id]);
          else if (!storyFor(s).queue?.length) encounter('mini');
        } else if (!s.battle) {
          s.nextEncounter = Math.max(0, s.nextEncounter - dt);
          if (
            s.nextEncounter <= 0 &&
            encounterAllowedOnGrade(m.grade) &&
            !storyScene &&
            !menu &&
            partyTogether() &&
            (liveSpire() || !(s.rideMiles < (s.repelUntil || 0)))
          )
            encounter(nextEncounterKind());
          else if (delta > 0) {
            const find = roadsideFind(s, delta / METERS_PER_MILE);
            if (find) {
              s.hp = Math.min(
                maxHP(),
                s.hp +
                  Math.round((maxHP() * find.healPercent * (1 + partBonus(s, 'you', 'helmet') / 100)) / 100)
              );
              roadsideNotice = find.text;
              roadsideNoticeUntil = performance.now() + 8000;
              message = find.text;
              save();
            }
            // Coin purses on the road (market.js), every 3–7 miles.
            const purse = coinPurseFind(s, delta / METERS_PER_MILE, level());
            if (purse) {
              s.coins = (s.coins || 0) + purse.coins;
              notice(purse.text, 6000);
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
          name: 'Spokebound indoor ride',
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
    if (!m.plus) stopHold();
    if (!m.plus && !m.minus) {
      clickArmed = true;
      return;
    }
    if (menu && clickArmed) {
      // In the market or bag: − moves down, + picks.
      clickArmed = false;
      if (m.plus) menuPick(menuDialog.querySelector('.focused')?.dataset.menuRow);
      else menuMove(1);
    } else if (m.plus && !m.minus && clickArmed && canHoldMenu()) {
      // A + press while riding: hold it 3 s for the market or bag.
      startHold();
    } else if (tipView && clickArmed) {
      // + closes the tip; − does nothing, so a reward under it is never picked by accident.
      clickArmed = false;
      if (m.plus) tipView.close();
    } else if (fell && clickArmed) {
      getUp();
    } else if (s.reward && clickArmed) {
      clickArmed = false;
      choose(m.plus ? 'coins' : 'heal');
    }
  }
});
function rewardKey(e) {
  if (e.target.matches('input,select,textarea,[contenteditable=true]')) return;
  // B opens the bag, M the market (at an inn, or off the bike).
  if (!menu && canHoldMenu() && (e.key === 'b' || e.key === 'B')) {
    e.preventDefault();
    return openMenu('bag');
  }
  if (!menu && canHoldMenu() && (e.key === 'm' || e.key === 'M') && marketReady()) {
    e.preventDefault();
    return openMenu('market');
  }
  if (fell && ['-', '+', '='].includes(e.key)) {
    e.preventDefault();
    getUp();
  } else if (s.reward && ['-', '+', '='].includes(e.key)) {
    e.preventDefault();
    choose(e.key === '-' ? 'heal' : 'coins');
  }
}
// No shifters connected: under 60 rpm picks the left reward, over 60 the right (rewards.js).
function rewardByCadence() {
  return cadencePicks({ shifters: !!live.shifters, cadence: Number(live.cadence) || 0, power });
}
function rewardLabel() {
  const r = s.pendingReward;
  if (!r) return '';
  return (
    '+' +
    r.xp +
    ' XP EARNED · HEAL ' +
    (r.healPercent || 20) +
    '% OR ' +
    fmt(r.coins || 0) +
    ' COINS · ' +
    Math.max(0, Math.ceil(((rewardChoice?.end || 0) - performance.now()) / 1000)) +
    's'
  );
}

function lightState() {
  if (fell) return 'down';
  if (s.reward) return 'victory';
  const b = s.battle;
  if (!b) return '';
  const danger =
    b.kind === 'enemy' ? isWindingUp(staggerTarget(b)) : ['windup', 'brace'].includes(phaseTone(b));
  return danger ? 'warn' : '';
}
let lightsFight = null; // null until the first look, so a fight loaded from a save doesn't flash
let rewardTickAt = performance.now();
setInterval(() => {
  if (externalSaveChanged) return;
  // A tip over the reward screen holds the reward's countdown.
  const now = performance.now();
  if (tipView && rewardChoice) rewardChoice.end += now - rewardTickAt;
  const tickSeconds = Math.min(1, (now - rewardTickAt) / 1000);
  rewardTickAt = now;
  // Room lights: down, a boss winding up, or a win.
  globalThis.RideLights?.state('pedalborn', lightState());
  if (lightsFight === false && s.battle) globalThis.RideLights?.moment('pedalborn', 'ambush');
  lightsFight = !!s.battle;
  if (fell && s.session?.completed) return getUp();
  if (fell && !tipView && !menu) {
    if (running && (power >= 10 || live.cadence > 0)) fell.risen += tickSeconds;
    if (fell.risen >= RISE_SECONDS + 0.2) return getUp();
    render();
    return;
  }
  if (s.reward && rewardChoice) {
    const stopped = running && !(power >= 10) && !(live.cadence > 0);
    if (stopped) rewardChoice.stopSince ??= now;
    else rewardChoice.stopSince = null;
    rewardChoice.selected = rewardPick({
      shifters: !!live.shifters,
      cadence: Number(live.cadence) || 0,
      power,
      suggested: rewardChoice.pedal,
      current: rewardChoice.selected,
      stoppedMs: rewardChoice.stopSince == null ? 0 : now - rewardChoice.stopSince
    });
  }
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
// Market sits beside Tips on 01 SETUP, out of the Character menu, where it was hard to find.
root.querySelector('.cq-setup-extras')?.append(tipsButton, marketButton);
lastLiveDistance = (s.routeMiles || 0) * METERS_PER_MILE;
if (!invalidStoredSave) render();
if (!invalidStoredSave) parentSend({ type: 'route', route: s.route, restoreMiles: s.routeMiles || 0 });
parentSend({ type: 'ready' });
