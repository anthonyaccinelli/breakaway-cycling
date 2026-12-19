import {
  COACH_HISTORY_KEY, COACH_PROFILE_KEY, defaultProfile, availableControls,
  fatigueSignals, feedbackRecommendation, inTargetRange, intervalRequirements, recommendToday, recommendWeek, shortenWorkout, segmentAt, targetWatts,
  validProfile, workoutDuration, workoutLibrary,
  COACH_FTP_TESTS_KEY, newMinuteTracker, rampResult, trackMinute, validFtpTests
} from './coach-engine';
import type {CoachControl, CoachMode, CoachProfile, CoachRecentFeedback, CoachRecentRide, CoachSessionRecord, CoachWorkout, MinuteTracker} from './coach-engine';
import './coach.css';
import {mountCoachHistory} from './coach-history-ui';
import {loadHistoricalRides} from './coach-history-import';
import type {HistoricalRide} from './coach-history-core';
import './coach-v2.css';
import {defaultStrength,integratedWeek,strengthRoutine} from './coach-strength';
import {mountCoachStrength} from './coach-strength-ui';
import './coach-ux-polish.css';
import {dayKey,normalizeDayKey,escapeHtml,readJson,writeJson} from './coach-dom';
import {calendarDays} from './coach-calendar';
import {adaptWeeklySchedule} from './coach-adaptive-week';
import type {CoachCalendarDay} from './coach-calendar';
import './coach-calendar.css';
import {mountWorkoutImporter} from './coach-workout-import-ui';
import {COACH_CHECKIN_KEY,COACH_FTP_KNOWN_KEY,validCheckIn,recoveryGuidance,applyRecoveryGuidance,trainingDayGuidance} from './coach-readiness';
import './coach-readiness.css';
import {COACH_EVENT_GOAL_KEY,DEFAULT_EVENT_GOAL,GOAL_DISCIPLINES,validEventGoal,goalPhase,eventWeek} from './coach-event-goal';
import type {CoachEventGoal} from './coach-event-goal';
import './coach-event-goal.css';

export interface CoachBridge {
  launchMode:(mode:CoachMode)=>void;
  makeRoute:(durationSeconds:number,structured:boolean)=>void;
  setMode:(mode:'target'|'sim')=>void;
  setTarget:(watts:number)=>void;
  isRiding:()=>boolean;
  getPlatformRides:()=>Promise<{start:number;elapsed:number;avgPower:number|null;mode:'classic'|'survival'|'cyclequest'|'pedalkin'|'wattbound'|'spindlkin'|null;name:string}[]>;
}
type Session = {
  workout:CoachWorkout; mode:CoachMode; control:CoachControl; ftp:number;
  elapsed:number; adjusted:number; measured:number; inRange:number;
  sumWatts:number; countWatts:number; done:boolean; previousIndex:number;
  /** Ramp FTP test only: the best minute so far. */
  minute?:MinuteTracker;
};
function historyRecords():CoachSessionRecord[]{
  const x=readJson(COACH_HISTORY_KEY);
  return Array.isArray(x)?x.filter(r=>r && typeof r.workout==='string' && typeof r.date==='string').slice(-150):[];
}
const formatTime=(seconds:number)=> {
  const whole=Math.max(0,Math.ceil(seconds));
  return Math.floor(whole/60)+':'+String(whole%60).padStart(2,'0');
};
const byId=(parent:ParentNode,id:string)=>parent.querySelector<HTMLElement>('#'+id)!;
export function mountCoach(bridge:CoachBridge){
  const profile=validProfile(readJson(COACH_PROFILE_KEY)||defaultProfile);
  let rider:CoachProfile=profile;
  let eventGoal:CoachEventGoal=validEventGoal(readJson(COACH_EVENT_GOAL_KEY)||DEFAULT_EVENT_GOAL);
  let library=workoutLibrary(rider);
  let selected='endurance';
  let riderSelected=false;
  let selectedOverrideMinutes:number|null=null;
  let currentDay='';
  let customWorkout:CoachWorkout|null=null;
  let importedRides:HistoricalRide[]=[];
  let expandedCalendarKey:string|null=null;
  let currentCalendarDays:CoachCalendarDay[]=[];
  let activeRecommendedMinutes:number|null=null;
  let controlChoice:CoachControl='structured';
  const skippedKey='breakaway.coach.skipped-days.v1';
  function skippedDays():string[]{const d=readJson(skippedKey);return Array.isArray(d)?[...new Set(d.map(normalizeDayKey).filter(Boolean))].slice(-90):[];}
  let ftpKnown=readJson(COACH_FTP_KNOWN_KEY)===true || (readJson(COACH_FTP_KNOWN_KEY)===null&&!!readJson(COACH_PROFILE_KEY));
  let platformRides:Awaited<ReturnType<CoachBridge['getPlatformRides']>>=[];
  let strength:ReturnType<typeof mountCoachStrength>|null=null;
  let session:Session|null=null;
  let finishedId='';
  let renderAt=0;
  let isDemo=false;
  let demoTimer:number|null=null;
  let demoWatts=130;
  // The visible Classic Route Studio owns the Coach banner; delegate its click
  // so it continues to work when that shell is unmounted and recreated.
  const classicRoute=document.getElementById('screenRoute');
  const screen=document.createElement('section');
  screen.id='breakawayCoachScreen';
  screen.className='coach-screen coach-v2';
  screen.hidden=true;
  screen.innerHTML = `
<header class="coach-top">
  <div class="coach-identity">
    <div class="coach-eyebrow">RIDE BREAKAWAY <span>/</span> CLASSIC <span>/</span> COACH</div>
    <h1>Breakaway <em>Coach.</em></h1>
    <p>Train with a plan. Enjoy the ride.</p>
  </div>
  <div class="coach-header-actions">
    <button type="button" data-navigate-coach="settings" id="coachHeaderFtp" class="coach-ftp-chip" title="FTP means Functional Threshold Power. Edit this in My Setup." aria-label="Edit your FTP and training settings">FTP 200 W</button>
    <button type="button" class="coach-back" id="coachBack">← BACK TO CLASSIC</button>
  </div>
</header>
<nav class="coach-nav" role="tablist" aria-label="Breakaway Coach navigation">
  <button type="button" id="coachTabToday" role="tab" aria-controls="coachViewToday" aria-selected="true" tabindex="0" data-coach-tab="today">◉ <span>Today</span></button>
  <button type="button" id="coachTabPlan" role="tab" aria-controls="coachViewPlan" aria-selected="false" tabindex="-1" data-coach-tab="plan">▦ <span>My Week</span></button>
  <button type="button" id="coachTabHistory" role="tab" aria-controls="coachViewHistory" aria-selected="false" tabindex="-1" data-coach-tab="history">▥ <span>Progress</span></button>
  <button type="button" id="coachTabSettings" role="tab" aria-controls="coachViewSettings" aria-selected="false" tabindex="-1" data-coach-tab="settings">⚙ <span>My Setup</span></button>
  <button type="button" id="coachTabImport" role="tab" aria-controls="coachViewImport" aria-selected="false" tabindex="-1" data-coach-tab="import">✎ <span>Create Workout</span></button>
</nav>
<div class="coach-main" role="main">
  <section class="coach-view" id="coachViewToday" role="tabpanel" aria-labelledby="coachTabToday" data-coach-view="today">
    <div class="coach-page-lead"><div><span class="coach-tag">YOUR NEXT SESSION</span><h2>Today's training.</h2><p id="coachSuggestion">Coach selects your session from your weekly plan and recent riding.</p></div><button type="button" class="coach-subtle-link" data-navigate-coach="plan">View my week →</button></div>
    <div id="coachFirstRun" class="coach-first-run" hidden>
      <div><strong>New to indoor cycling? Start here.</strong><p>Tell Coach your goal, how many days you can ride, and what equipment you have. No power-meter knowledge is required to begin. You can try an eight-minute trainer-free demonstration in My Setup.</p></div>
      <div class="coach-first-run-actions"><button type="button" data-navigate-coach="settings">SET UP MY PLAN →</button><button type="button" id="coachFirstRunDemo" class="coach-demo-secondary">TRY WITHOUT A TRAINER</button></div>
    </div>
    <section class="coach-panel coach-morning" aria-label="Optional morning check-in">
      <div class="coach-section-top"><span class="coach-tag">DAILY CHECK-IN · OPTIONAL</span><span id="coachReadinessLabel">Not checked in</span></div>
      <p id="coachReadinessExplanation" class="coach-small">How you feel matters. Garmin metrics are optional and do not use fixed cutoffs.</p>
      <details id="coachCheckinDetails"><summary>How are you feeling today? <span>Update recovery inputs</span></summary>
        <div class="coach-checkin-fields">
          <label>How do you feel?<select id="coachFeeling"><option value="okay">Okay</option><option value="tired">Tired</option><option value="great">Great</option></select></label>
          <label>Morning Body Battery (0–100)<input id="coachBattery" type="number" min="0" max="100" placeholder="Optional"></label>
          <label>Garmin Sleep Score (0–100)<input id="coachSleep" type="number" min="0" max="100" placeholder="Optional"></label>
          <label>HRV (ms)<input id="coachHrv" type="number" min="1" max="300" placeholder="Optional"></label>
        </div>
        <p class="coach-small">Enter morning readings only. HRV needs a personal baseline; Body Battery and sleep can overlap with it. Never use these numbers as a medical diagnosis.</p>
        <button type="button" class="coach-classic-start" id="coachSaveCheckin">SAVE TODAY'S CHECK-IN</button>
        <p id="coachCheckinFeedback" role="status" aria-live="polite"></p>
      </details>
    </section>
    <div class="coach-goal-headline" aria-live="polite"><div><span class="coach-tag">YOUR PRIMARY GOAL</span><strong id="coachGoalHeadlineLabel">Balanced cycling fitness</strong><span id="coachGoalHeadlineMeta">Build consistency and endurance</span></div><button type="button" data-navigate-coach="settings" class="coach-subtle-link">Edit goal →</button></div>
    <div id="coachAdaptiveToday" class="coach-adaptive-summary" role="status" aria-live="polite" hidden></div>
    <div class="coach-calendar" aria-label="Next seven days of training">
      <div class="coach-calendar-heading"><span class="coach-tag">YOUR NEXT 7 DAYS</span><span class="coach-calendar-hint">Select a day for details</span></div>
      <div class="coach-calendar-strip" id="coachCalendarStrip" role="group" aria-label="Next seven calendar days"></div>
      <section class="coach-calendar-details" id="coachCalendarDetails" aria-label="Selected day's planned workouts" role="region" hidden></section>
    </div>
    <div class="coach-today-grid">
      <section class="coach-panel coach-workout-card">
        <div class="coach-section-top"><span class="coach-tag">COACH RECOMMENDS</span><span id="coachRecommendationLabel" class="coach-feature-pill">YOUR PLAN</span></div>
        <h3 id="coachRecommendedName" class="coach-recommended-name">Aerobic Builder</h3>
        <div id="coachWhy" class="coach-why"></div>
        <div id="coachChangeDetail" class="coach-change-detail" role="status" aria-live="polite" hidden></div>
        <div id="coachRestState" class="coach-rest-state" hidden><p id="coachRestReason"></p><button type="button" id="coachBrowseOptional">CHOOSE AN OPTIONAL RIDE →</button></div>
        <div id="coachWorkoutControls">
        <div id="coachWorkoutInfo" class="coach-workout-info"></div>
        <div class="coach-interval-readout" id="coachIntervalDetails" aria-live="polite" aria-atomic="true"></div>
        <div id="coachSegments" class="coach-segments" role="group" aria-label="Workout blocks: hover, focus, or tap a block to inspect its duration and wattage requirements"></div>
        <details class="coach-trainer-options"><summary>Trainer options <span>Automatic power (recommended)</span></summary>
          <div class="coach-start-controls"><label for="coachControl">HOW THE TRAINER BEHAVES</label>
            <select id="coachControl" class="coach-select">
              <option value="structured">Automatic power — ERG</option>
              <option value="guided">Ride by feel — SIM</option>
            </select>
            <p><strong>Automatic power (ERG)</strong> adjusts trainer resistance to help you meet a power target. <strong>Ride by feel (SIM)</strong> lets you change your effort yourself. If you are unsure, keep the recommended automatic option.</p>
          </div>
        </details>
        <button type="button" id="coachStartClassic" class="coach-classic-start"><span id="coachStartLabel">CONNECT MY TRAINER</span> <span aria-hidden="true">→</span></button>
        <p class="coach-start-note">Next: connect your trainer and confirm the connection and optional heart-rate monitor. Pedaling starts the workout. New rider? Try the eight-minute trainer-free demo in My Setup first.</p>
        <div class="coach-quick"><button type="button" data-coach-question="tired">Feeling tired?</button><button type="button" data-coach-question="short">Short on time?</button><button type="button" data-coach-question="why">Why this ride?</button></div>
        <p id="coachAnswer" class="coach-feedback" aria-live="polite">Your workout is based on your saved FTP and experience.</p>
        <p id="coachStatus" class="coach-status" role="status"></p>
        </div>
        <div class="coach-swap-actions">
          <button type="button" id="coachSwapToggle" class="coach-subtle-link" aria-expanded="false" aria-controls="coachSwapPanel">Swap workout →</button>
          <button type="button" id="coachUseRecommendation" class="coach-subtle-link" hidden>Use Coach's recommendation ↺</button>
          <button type="button" id="coachSkipToday" class="coach-subtle-link">Skip today's session</button>
        </div>
        <div id="coachSwapPanel" class="coach-swap-panel" hidden>
          <p>Prefer something else? Choosing a different workout is optional and won't rewrite your weekly plan.</p>
          <div id="coachSwapList" class="coach-swap-list"></div>
        </div>
      </section>
      <aside class="coach-today-side">
        <section class="coach-panel coach-strength-today" id="coachStrengthToday" hidden></section>
        <section class="coach-panel coach-mini-card">
          <div class="coach-section-top"><span class="coach-tag">MY TRAINING</span><button type="button" class="coach-subtle-link" data-navigate-coach="settings">Edit →</button></div>
          <div id="coachProfileSummary" class="coach-profile-summary"></div>
        </section>
        <section class="coach-panel coach-mini-card">
          <div class="coach-section-top"><span class="coach-tag">NEXT UP</span><button type="button" class="coach-subtle-link" data-navigate-coach="plan">Full week →</button></div>
          <h3>Coming up</h3><div id="coachNextUp"></div>
        </section>
      </aside>
    </div>
  </section>
  <section class="coach-view" id="coachViewImport" role="tabpanel" aria-labelledby="coachTabImport" data-coach-view="import" hidden>
    <div id="coachImportRoot"></div>
  </section>
  <section class="coach-view" id="coachViewPlan" role="tabpanel" aria-labelledby="coachTabPlan" data-coach-view="plan" hidden>
    <div class="coach-page-lead"><div><span class="coach-tag">BUILD CONSISTENCY</span><h2>Your training week.</h2><p>Your rides, strength sessions, and rest days in one place.</p></div><button type="button" class="coach-subtle-link" data-navigate-coach="settings">Edit my plan →</button></div>
    <div id="coachAdaptiveWeek" class="coach-adaptive-summary" aria-label="Adaptive schedule changes" hidden></div>
    <div class="coach-plan-grid">
      <section class="coach-panel"><div class="coach-section-top"><span class="coach-tag">MY NEXT 7 DAYS · SAME PLAN AS TODAY</span></div><p id="coachPlanBudget" class="coach-plan-summary"></p><div id="coachWeek" class="coach-week-integrated"></div></section>
      <section class="coach-panel coach-plan-explain"><div class="coach-section-top"><span class="coach-tag">HOW TO USE YOUR WEEK</span></div>
        <h3>Coach makes the plan. You choose when to go.</h3>
        <p>Tap a cycling session to review it on Today. Tap a strength session to open its guided workout. Your rest day stays free.</p>
        <button type="button" class="coach-classic-start" data-navigate-coach="today">GO TO TODAY →</button>
        <details class="coach-library-disclosure"><summary>Browse other cycling workouts</summary>
          <p class="coach-small">Optional: choose a different ride without replacing your full weekly plan.</p>
          <div id="coachPlanLibrary" class="coach-library-list"></div>
        </details>
      </section>
    </div>
  </section>
  <section class="coach-view" id="coachViewHistory" role="tabpanel" aria-labelledby="coachTabHistory" data-coach-view="history" hidden>
    <div class="coach-page-lead"><div><span class="coach-tag">TRACK YOUR PROGRESS</span><h2>Your progress.</h2><p>See completed rides and strength workouts. Import past cycling activity here too.</p></div></div>
    <div class="coach-history-grid">
      <section class="coach-panel coach-history-host" id="coachHistoryImport"></section>
      <div class="coach-history-side">
        <section class="coach-panel"><div class="coach-section-top"><span class="coach-tag">ALL BREAKAWAY RIDES</span></div><div id="coachPlatformHistory"><p class="coach-small">Loading local rides…</p></div></section>
        <section class="coach-panel"><div class="coach-section-top"><span class="coach-tag">COACHED RIDES</span></div><div id="coachHistory"></div></section>
        <section class="coach-panel"><div class="coach-section-top"><span class="coach-tag">STRENGTH TRAINING LOG</span></div><div id="coachStrengthHistory"></div></section>
      </div>
    </div>
  </section>
  <section class="coach-view" id="coachViewSettings" role="tabpanel" aria-labelledby="coachTabSettings" data-coach-view="settings" hidden>
    <div class="coach-page-lead"><div><span class="coach-tag">PERSONALIZE</span><h2>My setup.</h2><p>Set your goals, schedule, and equipment. Save everything with one button.</p></div></div>
    <div class="coach-setup-toolbar">
      <div><strong>One plan. One save.</strong><p>Changes to cycling and strength settings save together.</p></div>
      <button type="button" id="coachSaveProfile" class="coach-classic-start">SAVE MY PLAN →</button>
      <p id="coachSettingsFeedback" class="coach-settings-feedback" role="status"></p>
    </div>
    <div class="coach-settings-grid">
      <div class="coach-setup-left">
      <section class="coach-panel coach-goal-setup" aria-label="Your training goal">
        <div class="coach-section-top"><span class="coach-tag">STEP 1 · YOUR GOAL</span><span class="coach-tag">EVENT-BASED PLAN</span></div>
        <h3>What are you training for?</h3>
        <p class="coach-small">Your event changes the training emphasis. No race planned? Choose general cycling fitness.</p>
        <div class="coach-fields">
          <label>EVENT OR GOAL TYPE<select id="coachEventDiscipline">${Object.entries(GOAL_DISCIPLINES).map(([id,label])=>'<option value="'+id+'">'+label+'</option>').join('')}</select></label>
          <label>EVENT NAME (OPTIONAL)<input id="coachEventName" type="text" maxlength="100" placeholder="e.g. Five-day gravel stage race"></label>
          <label>FIRST DAY OF EVENT (IF KNOWN)<input id="coachEventDate" type="date"></label>
          <label>YOUR PRIORITY<select id="coachEventPriority"><option value="A">A — primary goal</option><option value="B">B — preparation event</option><option value="C">C — training event</option></select></label>
          <label>YOUR OBJECTIVE<select id="coachEventObjective"><option value="finish">Finish comfortably</option><option value="perform">Perform / compete</option></select></label>
          <label>TERRAIN<select id="coachEventTerrain"><option value="road">Paved road</option><option value="gravel">Gravel</option><option value="trail">MTB trail</option><option value="mixed">Mixed</option></select></label>
          <label>TOTAL EVENT DISTANCE (MILES, OPTIONAL)<input id="coachEventDistance" type="number" min="0.1" max="3106" step="any"></label>
          <label>TOTAL ESTIMATED RIDING TIME (MINUTES, OPTIONAL)<input id="coachEventDuration" type="number" min="1" max="30000" step="1"></label>
          <label>TOTAL CLIMBING (FEET, OPTIONAL)<input id="coachEventElevation" type="number" min="0" max="328084" step="1"></label>
          <label id="coachEventStagesWrap">NUMBER OF CONSECUTIVE STAGES<input id="coachEventStages" type="number" min="2" max="30" step="1" value="2"></label>
        </div>
        <p class="coach-small" id="coachGoalPhaseSummary"></p>
        <p class="coach-small" id="coachEventStageHint" hidden>For a multi-day race, enter the total distance, total climbing, and the first stage date. Individual stage profiles will be added in the next planning iteration.</p>
        <p class="coach-small">Planning preview: event discipline and date currently guide the weekly emphasis and phase. Course metrics, objective, terrain and race priority are saved but not yet used to prescribe race-specific intervals. Coach still adapts your weekly schedule around actual rides.</p>
      </section>
      <section class="coach-panel">
        <div class="coach-section-top"><span class="coach-tag">YOUR RIDER PROFILE</span><span class="coach-tag">STEP 2</span><span class="coach-tag">LOCAL ONLY</span></div>
        <div class="coach-fields">
          <label>Do you know your measured or estimated FTP?<select id="coachFtpKnown"><option value="no">No — I'm new to power training</option><option value="yes">Yes — I'll enter it below</option></select></label>
          <label>FTP (W)<input id="coachFtp" type="number" min="75" max="550" step="1" aria-describedby="coachFtpHelp"></label>
          <label>TOTAL TRAINING HOURS / WEEK<input id="coachHours" type="number" min="1" max="20" step=".5"></label>
          <label>DAYS / WEEK<input id="coachDays" type="number" min="2" max="6" step="1"></label>
          <label>REST DAY<select id="coachRestDay"><option value="0">Sunday</option><option value="1">Monday</option><option value="2">Tuesday</option><option value="3">Wednesday</option><option value="4">Thursday</option><option value="5">Friday</option><option value="6">Saturday</option></select></label>
          <label>LEVEL<select id="coachExperience"><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select></label>
          <label id="coachGeneralFocusWrap">GENERAL FITNESS FOCUS (NO RACE EVENT)<select id="coachGoal"><option value="fitness">Ride consistently</option><option value="ftp">Increase FTP</option><option value="endurance">Build endurance</option><option value="race">Prepare to race</option></select></label>
        </div>
        <p id="coachFtpHelp" class="coach-small"><strong>New to FTP?</strong> Functional Threshold Power is an estimate of your sustainable cycling power. The starting 200 W is a placeholder, <strong>not a measurement of your fitness</strong>. Set a known FTP if you have one; otherwise start with the trainer-free demo and use easy efforts until you establish a suitable training baseline. Avoid treating placeholder watt targets as personalized prescriptions.</p><p class="coach-small">Your weekly training hours include both cycling and strength. You can change them any time.</p>
        <p class="coach-small"><strong>Saved on this browser only:</strong> clearing site data, using private browsing, or switching computers can remove your plan. Account sync is not currently available.</p>
      </section>
      <section class="coach-panel coach-howto">
        <span class="coach-tag">HOW COACH WORKS</span><h3>Start in three steps</h3>
        <div class="coach-howto-step"><strong>1. Set your schedule</strong><p>Choose your goal, available days, and time. FTP means an estimate of sustainable power; the initial 200 W is only a placeholder.</p></div>
        <div class="coach-howto-step"><strong>2. Review today's recommendation</strong><p>Coach selects your scheduled session. You can shorten, ease, or swap it when needed.</p></div>
        <div class="coach-howto-step"><strong>3. Start your workout</strong><p>Connect your trainer for a ride. Strength workouts need no trainer.</p></div>
        <button type="button" class="coach-subtle-link" data-navigate-coach="today">Go to Today →</button>
        <button type="button" id="coachDemo" class="coach-demo-button">TRY A TRAINER-FREE DEMO <small>8 MINUTES · NO HARDWARE REQUIRED →</small></button>
      </section>
      </div>
      <div class="coach-setup-right">
        <section class="coach-panel coach-strength-settings" id="coachStrengthSettings"></section>
      </div>
    </div>
  </section>
</div>
`;
  document.body.append(screen);

  const hud=document.createElement('aside');
  hud.id='breakawayCoachHud';
  hud.className='coach-hud';
  hud.hidden=true;
  hud.setAttribute('aria-label','Live Breakaway Coach');
  hud.innerHTML='<div class="coach-hud-top"><strong>◆ BREAKAWAY COACH</strong><span id="coachHudState">WAITING FOR PEDALS</span><button type="button" id="coachMinimize" aria-label="Minimize coaching panel">−</button></div>'+
    '<div class="coach-hud-core"><div><small>ACTUAL</small><strong id="coachActual">—<span> W</span></strong></div><div><small>TARGET</small><strong id="coachTarget">—<span> W</span></strong></div><div><small>REMAINING</small><strong id="coachRemaining">—</strong></div></div>'+
    '<div class="coach-interval-line"><span id="coachInterval">WARM UP</span><span id="coachSessionClock">0:00</span></div><div class="coach-progress"><div id="coachProgressBar"></div></div>'+
    '<p id="coachPrompt" aria-live="polite">Connect a trainer, then start pedaling.</p>'+
    '<div class="coach-hud-actions"><button type="button" id="coachLighter">−5% EFFORT</button><button type="button" id="coachHarder">+5% EFFORT</button><button type="button" id="coachEnd">END COACHING</button></div>';
  document.body.append(hud);
  const $=(id:string)=>byId(screen,id);
  const h=(id:string)=>byId(hud,id);
  const styleSelect=$('coachControl') as HTMLSelectElement;
  type CoachTab='today'|'plan'|'history'|'settings'|'import';
  const tabs:Array<CoachTab>=['today','plan','history','settings','import'];
  let activeTab:CoachTab='today';
  function navigate(tab:CoachTab,focus=false){
    activeTab=tab;
    screen.querySelectorAll<HTMLButtonElement>('[data-coach-tab]').forEach(button=>{
      const selected=button.dataset.coachTab===tab;
      button.setAttribute('aria-selected',String(selected));
      button.tabIndex=selected?0:-1;
      if(selected&&focus)button.focus();
    });
    screen.querySelectorAll<HTMLElement>('[data-coach-view]').forEach(view=>{
      view.hidden=view.dataset.coachView!==tab;
    });
    screen.scrollTop=0;
    if(tab==='history')void refreshPlatformHistory();
  }
  screen.querySelectorAll<HTMLButtonElement>('[data-coach-tab]').forEach(button=>{
    button.addEventListener('click',()=>navigate(button.dataset.coachTab as CoachTab));
    button.addEventListener('keydown',event=>{
      const current=tabs.indexOf(button.dataset.coachTab as CoachTab);
      let next=-1;
      if(event.key==='ArrowRight')next=(current+1)%tabs.length;
      if(event.key==='ArrowLeft')next=(current+tabs.length-1)%tabs.length;
      if(event.key==='Home')next=0;
      if(event.key==='End')next=tabs.length-1;
      if(next>=0){event.preventDefault();navigate(tabs[next],true);}
    });
  });
  screen.querySelectorAll<HTMLButtonElement>('[data-navigate-coach]').forEach(button=>button.addEventListener('click',()=>{
    const tab=button.dataset.navigateCoach as CoachTab;
    if(tabs.includes(tab))navigate(tab,true);
  }));
  function open(){
    ftpKnown=readJson(COACH_FTP_KNOWN_KEY)===true || (readJson(COACH_FTP_KNOWN_KEY)===null&&!!readJson(COACH_PROFILE_KEY));
    if(session){hud.hidden=false;return;}
    screen.hidden=false;
    document.body.classList.add('coach-planning');
    navigate('today');
    syncSettingsForm();
    ($('coachFtpKnown') as HTMLSelectElement).dispatchEvent(new Event('change'));
    if(!ftpKnown){controlChoice='guided';styleSelect.value='guided';}
    const todayCheck=validCheckIn(readJson(COACH_CHECKIN_KEY),dayKey(new Date()));
    if(todayCheck){
      ($('coachFeeling') as HTMLSelectElement).value=todayCheck.feeling;
      for(const [id,value] of [['coachBattery',todayCheck.bodyBattery],['coachSleep',todayCheck.sleepScore],['coachHrv',todayCheck.hrvMs]] as const)(($(id) as HTMLInputElement).value=value===null?'':String(value));
    }else{
      ($('coachFeeling') as HTMLSelectElement).value='okay';
      for(const id of ['coachBattery','coachSleep','coachHrv'])($(id) as HTMLInputElement).value='';
    }
    render();
    void refreshPlatformHistory();
    window.scrollTo(0,0);
  }
  function close(){screen.hidden=true;document.body.classList.remove('coach-planning');}
  classicRoute?.addEventListener('click',event=>{
    const target=event.target;
    if(target instanceof Element && target.closest('#openBreakawayCoach'))open();
  });
  $('coachBack').addEventListener('click',close);
  // Single sources of truth for training schedule and recent load.
  function weekPlan(reference=new Date()){
    return integratedWeek(rider,strength?.settings||defaultStrength,eventGoal.discipline==='general'?recommendWeek(rider,false):eventWeek(rider,eventGoal,reference),
      id=>Math.round(workoutDuration(library.find(w=>w.id===id)||library[0])/60));
  }
  function recentRides():CoachRecentRide[]{
    const fromPlatform:CoachRecentRide[]=platformRides.map(r=>({start:r.start,elapsed:r.elapsed,avgPower:r.avgPower}));
    const fromImports:CoachRecentRide[]=importedRides.filter(r=>!fromPlatform.some(p=>Math.abs(p.start-r.start)<120000))
      .map(r=>({start:r.start,elapsed:r.duration,avgPower:r.avgPower,source:'import'}));
    // A completed coached session may appear in local history before the normal
    // ride archive refreshes. Count it once, never double-count an imported ride.
    const combined=fromPlatform.concat(fromImports);
    const coachOnly:CoachRecentRide[]=historyRecords().filter(r=>r.mode==='classic'&&r.elapsedSeconds>0)
      .map(r=>({start:Date.parse(r.date)-r.elapsedSeconds*1000,elapsed:r.elapsedSeconds,
        avgPower:r.averageWatts,source:'classic' as const}))
      .filter(r=>Number.isFinite(r.start)&&!combined.some(p=>Math.abs(p.start-r.start)<120000));
    return combined.concat(coachOnly);
  }
  function recentFeedback():CoachRecentFeedback[]{
    return historyRecords().map(r=>({date:Date.parse(r.date),rpe:r.rpe}));
  }
  function strengthShouldBeLight():boolean{
    const feedback=recentFeedback().concat((strength?.history||[]).map(r=>({date:Date.parse(r.date),rpe:r.rpe})));
    return fatigueSignals(rider,Date.now(),ftpKnown?recentRides():recentRides().map(r=>({...r,avgPower:null})),feedback).fatigued;
  }
  function showGoalFields(){
    const selected=($('coachEventDiscipline') as HTMLSelectElement).value;
    $('coachEventStagesWrap').hidden=selected!=='stage-race';
    ($('coachEventStages') as HTMLInputElement).disabled=selected!=='stage-race';
    if(selected==='stage-race' && Number(($('coachEventStages') as HTMLInputElement).value)<2)($('coachEventStages') as HTMLInputElement).value='2';
    $('coachEventStageHint').hidden=selected!=='stage-race';
    $('coachGeneralFocusWrap').hidden=selected!=='general';
    const goal=validEventGoal({discipline:selected,date:($('coachEventDate') as HTMLInputElement).value});
    const phase=goalPhase(goal,new Date());
    $('coachGoalPhaseSummary').textContent=goal.discipline==='general'?'General fitness: build a sustainable weekly routine.':
      (phase.weeksLeft===null?'Set an event date to calculate training phases.':phase.weeksLeft+' weeks remaining · '+phase.phase.toUpperCase()+' phase. '+phase.description);
  }
  function syncSettingsForm(){
    ($('coachFtp') as HTMLInputElement).value=String(rider.ftp);
    ($('coachFtpKnown') as HTMLSelectElement).value=ftpKnown?'yes':'no';
    ($('coachHours') as HTMLInputElement).value=String(rider.hours);
    ($('coachDays') as HTMLInputElement).value=String(rider.days);
    ($('coachRestDay') as HTMLSelectElement).value=String(rider.restDay);
    ($('coachExperience') as HTMLSelectElement).value=rider.experience;
    ($('coachGoal') as HTMLSelectElement).value=rider.goal;
    ($('coachEventDiscipline') as HTMLSelectElement).value=eventGoal.discipline;
    ($('coachEventName') as HTMLInputElement).value=eventGoal.name;
    ($('coachEventDate') as HTMLInputElement).value=eventGoal.date;
    ($('coachEventPriority') as HTMLSelectElement).value=eventGoal.priority;
    ($('coachEventObjective') as HTMLSelectElement).value=eventGoal.objective;
    ($('coachEventTerrain') as HTMLSelectElement).value=eventGoal.terrain;
    for(const [id,val] of [['coachEventDistance',eventGoal.distanceKm===null?null:Math.round(eventGoal.distanceKm/1.609344*10)/10],['coachEventDuration',eventGoal.durationMinutes],['coachEventElevation',eventGoal.elevationM===null?null:Math.round(eventGoal.elevationM/0.3048)],['coachEventStages',eventGoal.stages]] as const)($(id) as HTMLInputElement).value=val===null?'':String(val);
    showGoalFields();
  }
  function getWorkout(){
    if(customWorkout)return customWorkout;
    const base=library.find(w=>w.id===selected)||library[0];
    if(riderSelected){
      const minutes=selectedOverrideMinutes;
      return minutes!==null&&minutes>=15&&minutes*60<workoutDuration(base)?shortenWorkout(base,minutes):base;
    }
    const today=weekPlan().days.find(day=>day.day===new Date().getDay());
    const strengthLimit=strength?.settings.enabled&&today?.cyclingId===base.id&&today.cyclingMinutes>0?today.cyclingMinutes:Infinity;
    const limit=Math.min(activeRecommendedMinutes??Infinity,strengthLimit);
    return Number.isFinite(limit)&&limit>=15&&limit*60<workoutDuration(base)?shortenWorkout(base,limit):base;
  }
  function showIntervalRequirements(index:number){
    const workout=getWorkout(), segment=workout.segments[index];
    if(!segment)return;
    const requirements=intervalRequirements(rider.ftp,segment);
    $('coachIntervalDetails').innerHTML=
      '<div class="coach-interval-identity"><span class="coach-interval-kicker">BLOCK '+(index+1)+' / '+workout.segments.length+'</span>'+
      '<strong>'+escapeHtml(segment.name)+'</strong><small>'+requirements.ftpRange+'</small></div>'+
      '<div class="coach-interval-numbers"><div><span>DURATION</span><strong>'+requirements.duration+'</strong></div>'+
      '<div><span>POWER RANGE</span><strong>'+requirements.range+'</strong></div>'+
      '<div><span>ERG TARGET</span><strong>'+requirements.target+' W</strong></div></div>';
    $('coachSegments').querySelectorAll<HTMLButtonElement>('[data-coach-segment]').forEach(button=>{
      button.setAttribute('aria-pressed',String(Number(button.dataset.coachSegment)===index));
    });
  }
  const chart=$('coachSegments');
  const inspect=(event:Event)=>{
    const target=event.target;
    if(!(target instanceof Element))return;
    const button=target.closest<HTMLButtonElement>('[data-coach-segment]');
    if(button&&chart.contains(button))showIntervalRequirements(Number(button.dataset.coachSegment));
  };
  chart.addEventListener('pointerover',inspect);
  chart.addEventListener('focusin',inspect);
  chart.addEventListener('click',inspect);
  function renderCalendar(){
    const strip=$('coachCalendarStrip');
    const details=$('coachCalendarDetails');
    const expandedIndex=currentCalendarDays.findIndex(day=>day.key===expandedCalendarKey);
    strip.innerHTML=currentCalendarDays.map((day,index)=>{
      const isEvent=day.reason.startsWith('Event stage ');
      const activity=day.rideName|| (day.completedRide?'Ride completed':isEvent?'Event day':null);
      const strengthDone=day.isToday&&strength?.completedToday()===true;
      const strengthName=day.strength?(strengthDone?'✓ Strength completed':'Full Body Strength '+day.strength):null;
      const summary=[activity,strengthName].filter(Boolean);
      return '<button type="button" class="coach-calendar-pill'+(day.isToday?' is-today':'')+'"'+
        ' data-calendar-index="'+index+'" aria-expanded="'+(day.key===expandedCalendarKey)+'" aria-controls="coachCalendarDetails"'+
        ' aria-label="'+escapeHtml(day.title+': '+(summary.join(', ')||'Rest day')+'. '+(day.key===expandedCalendarKey?'Collapse details.':'Expand details.'))+'">'+
        '<span class="coach-calendar-date">'+escapeHtml(day.label)+'</span>'+
        '<span class="coach-calendar-activity">'+escapeHtml(activity|| (strengthName?'':'Rest day'))+'</span>'+
        (strengthName?'<span class="coach-calendar-strength">'+escapeHtml(strengthName)+'</span>':'')+
        '<span class="coach-calendar-chevron" aria-hidden="true">'+(day.key===expandedCalendarKey?'⌃':'⌄')+'</span></button>';
    }).join('');
    const day=currentCalendarDays[expandedIndex];
    details.hidden=!day;
    if(!day){details.innerHTML='';return;}
    details.setAttribute('aria-label','Workouts for '+day.title);
    const ride=day.rideId?library.find(w=>w.id===day.rideId):null;
    const rideCard=ride?
      '<div class="coach-calendar-session"><div><span class="coach-calendar-type">CYCLING</span><strong>'+escapeHtml(ride.name)+'</strong>'+
      '<p>'+day.rideMinutes+' min · '+escapeHtml(ride.description)+'</p><p>'+escapeHtml(day.reason)+'</p></div>'+
      '<button type="button" data-calendar-action="ride" data-calendar-index="'+expandedIndex+'">'+(day.isToday?'VIEW TODAY’S RIDE':'USE THIS RIDE TODAY (OPTIONAL)')+' →</button></div>':
      day.completedRide?'<div class="coach-calendar-session"><div><span class="coach-calendar-type">CYCLING</span><strong>Ride completed today</strong><p>Coach will account for your recorded ride.</p></div></div>':'';
    const strengthDone=day.isToday&&strength?.completedToday()===true;
    const strengthCard=day.strength?
      '<div class="coach-calendar-session"><div><span class="coach-calendar-type">'+(strengthDone?'STRENGTH · COMPLETED':'STRENGTH · NO TRAINER NEEDED')+'</span>'+
      '<strong>Full Body Strength '+day.strength+'</strong><p>'+day.strengthMinutes+' min · Exercises matched to your saved equipment</p></div>'+
      (strengthDone?'':'<button type="button" data-calendar-action="strength" data-calendar-index="'+expandedIndex+'">'+(day.isToday?'START STRENGTH':'START STRENGTH TODAY (OPTIONAL)')+' →</button>')+'</div>':'';
    const isEvent=day.reason.startsWith('Event stage ');
    const restCard=!rideCard&&!strengthCard?
      '<div class="coach-calendar-session"><div><span class="coach-calendar-type">'+(isEvent?'EVENT DAY':'RECOVERY')+'</span>'+
      '<strong>'+(isEvent?'Race or stage day':'Rest day')+'</strong><p>'+(isEvent?escapeHtml(day.reason):'No workout is scheduled. Recovery is part of your plan.')+'</p></div></div>':'';
    details.innerHTML='<div class="coach-calendar-detail-head"><div><span class="coach-calendar-type">DAY DETAILS</span>'+
      '<h3>'+escapeHtml(day.title)+'</h3></div>'+
      '<button type="button" class="coach-calendar-close" data-calendar-action="close" aria-label="Close calendar day details">✕</button></div>'+
      '<div class="coach-calendar-detail-grid">'+rideCard+strengthCard+restCard+'</div>';
  }
  $('coachCalendarStrip').addEventListener('click',event=>{
    const target=event.target;
    if(!(target instanceof Element))return;
    const button=target.closest<HTMLButtonElement>('[data-calendar-index]');
    if(!button)return;
    const day=currentCalendarDays[Number(button.dataset.calendarIndex)];
    if(!day)return;
    expandedCalendarKey=expandedCalendarKey===day.key?null:day.key;
    renderCalendar();
    // Keep keyboard focus on the chosen day, whether expanded or collapsed.
    $('coachCalendarStrip').querySelectorAll<HTMLButtonElement>('[data-calendar-index]')[Number(button.dataset.calendarIndex)]?.focus();
  });
  $('coachCalendarDetails').addEventListener('click',event=>{
    const target=event.target;
    if(!(target instanceof Element))return;
    const button=target.closest<HTMLButtonElement>('[data-calendar-action]');
    if(!button)return;
    if(button.dataset.calendarAction==='close'){
      const previous=currentCalendarDays.findIndex(day=>day.key===expandedCalendarKey);
      expandedCalendarKey=null;
      renderCalendar();
      if(previous>=0)$('coachCalendarStrip').querySelectorAll<HTMLButtonElement>('[data-calendar-index]')[previous]?.focus();
      return;
    }
    const day=currentCalendarDays[Number(button.dataset.calendarIndex)];
    if(!day)return;
    if(button.dataset.calendarAction==='ride'&&day.rideId){
      selected=day.rideId;riderSelected=true;selectedOverrideMinutes=day.rideMinutes;customWorkout=null;
      expandedCalendarKey=null;render();
      $('coachRecommendedName').scrollIntoView({block:'center',behavior:'smooth'});
    }else if(button.dataset.calendarAction==='strength'&&day.strength){
      launchStrength(day.strength,day.strengthMinutes);
    }
  });
  function render(){
    library=workoutLibrary(rider);
    const nowDate=new Date();
    const todayKey=dayKey(nowDate);
    if(todayKey!==currentDay){currentDay=todayKey;riderSelected=false;selectedOverrideMinutes=null;customWorkout=null;expandedCalendarKey=null;}
    const inputs=recentRides();
    const feedback=recentFeedback();
    // Without a known FTP, watts alone cannot identify a demanding session.
    const ridesForFatigue=ftpKnown?inputs:inputs.map(r=>({...r,avgPower:null}));
    const check=validCheckIn(readJson(COACH_CHECKIN_KEY),todayKey);
    const recovery=recoveryGuidance(check);
    const trainingSignal=trainingDayGuidance(check,fatigueSignals(rider,nowDate.getTime(),ridesForFatigue,feedback),inputs.some(ride=>ride.start>=new Date(nowDate.getFullYear(),nowDate.getMonth(),nowDate.getDate()).getTime()&&ride.elapsed>=900));
    $('coachReadinessLabel').textContent=trainingSignal.label;
    $('coachReadinessLabel').setAttribute('data-day-color',trainingSignal.color);
    $('coachReadinessExplanation').textContent=trainingSignal.detail+' '+recovery.detail;
    const schedule=weekPlan(nowDate);
    const baseRecommendation=applyRecoveryGuidance(recommendToday(rider,nowDate,ridesForFatigue,feedback,
      schedule.days.map(day=>({day:day.day,workoutId:day.cyclingId,reason:day.reason}))),check);
    const adaptive=adaptWeeklySchedule({
      now:nowDate,week:schedule.days,rides:inputs,feedback,skipped:skippedDays(),
      ftp:rider.ftp,ftpKnown,budgetMinutes:schedule.budgetMinutes,
      today:baseRecommendation,recoveryMinutes:Math.round(workoutDuration(library.find(w=>w.id==='recovery')!)/60),
      planForDate:date=>weekPlan(date).days.find(d=>d.day===date.getDay()),
      event:eventGoal.discipline!=='general'&&eventGoal.date?{startDate:eventGoal.date,stages:eventGoal.discipline==='stage-race'?eventGoal.stages:1}:undefined
    });
    // A missing date must never crash Classic/Coach initialization.
    // Rebuild a safe today entry from the weekly plan if adaptive dates differ.
    const todayAdaptive=adaptive.days.find(d=>d.key===todayKey) ?? {
      key:todayKey,date:nowDate,weekday:nowDate.getDay(),
      originalId:schedule.days.find(d=>d.day===nowDate.getDay())?.cyclingId??null,
      workoutId:baseRecommendation.workoutId,
      originalMinutes:0,minutes:baseRecommendation.workoutId
        ?Math.round(workoutDuration(library.find(w=>w.id===baseRecommendation.workoutId)||library[0])/60):0,
      recordedMinutes:0,status:baseRecommendation.status==='recovery'?'recovery':
        baseRecommendation.workoutId?'planned':'rest',reason:baseRecommendation.reason,
      changed:false,strength:null,strengthMinutes:0
    };
    activeRecommendedMinutes=todayAdaptive.minutes;
    const recommendation={
      workoutId:todayAdaptive.workoutId,
      status:(todayAdaptive.status==='completed'?'completed':todayAdaptive.status==='recovery'?'recovery':
        todayAdaptive.status==='rest'||todayAdaptive.status==='skipped'?'rest':'planned') as 'completed'|'recovery'|'rest'|'planned',
      reason:todayAdaptive.reason
    };
    const skipped=skippedDays().includes(todayKey);
    $('coachSkipToday').textContent=skipped?"Undo skipped session":"Skip today's session";
    currentCalendarDays=calendarDays(nowDate,schedule.days,library,recommendation).map(day=>{
      const update=adaptive.days.find(d=>d.key===day.key);
      if(!update)return day;
      const workout=library.find(w=>w.id===update.workoutId);
      return {...day,rideId:workout?.id||null,rideName:workout?.name||null,
        rideDescription:workout?.description||null,rideMinutes:update.minutes,
        strength:update.strength,strengthMinutes:update.strengthMinutes,
        completedRide:update.status==='completed',reason:update.reason};
    });
    renderCalendar();
    const changeMarkup=(c:typeof adaptive.changes[number])=>{
      const before=library.find(w=>w.id===c.originalId)?.name||(c.originalId?'Planned ride':'Rest day');
      const after=library.find(w=>w.id===c.workoutId)?.name||
        (c.kind==='completed'?'Ride recorded':c.kind==='skipped'?'Skipped':c.kind==='missed'?'Not completed':c.kind==='event'?'Race or event day':'No ride scheduled');
      return '<li><strong>'+escapeHtml(c.key)+'</strong> · '+
        escapeHtml(before)+' ('+c.beforeMinutes+' min) → '+escapeHtml(after)+
        ' ('+c.afterMinutes+' min)<p>'+escapeHtml(c.reason)+'</p></li>';
    };
    const futureChanges=adaptive.changes.filter(c=>c.key>=todayKey);
    const todaySummary=$('coachAdaptiveToday');
    todaySummary.hidden=futureChanges.length===0;
    todaySummary.innerHTML=futureChanges.length?'<strong>YOUR UPDATED TRAINING WEEK · '+futureChanges.length+' CHANGE'+(futureChanges.length===1?'':'S')+'</strong>'+
      '<p>Coach accounts for extra rides and recovery without adding make-up sessions.</p><ul>'+futureChanges.map(changeMarkup).join('')+'</ul>':'';
    const thisWeekChanges=adaptive.changes.filter(c=>c.key<=adaptive.days[6].key);
    const weekSummary=$('coachAdaptiveWeek');
    weekSummary.hidden=thisWeekChanges.length===0;
    weekSummary.innerHTML=thisWeekChanges.length?'<strong>WHAT CHANGED IN YOUR WEEK</strong>'+
      '<p>Workout adjustments are date-specific. Your strength sessions and chosen rest day stay protected.</p><ul>'+
      thisWeekChanges.map(changeMarkup).join('')+'</ul>':'';
    const todaySchedule=schedule.days[nowDate.getDay()];
    const strengthOnToday=!!todayAdaptive.strength;
    const strengthDoneToday=strength?.completedToday()||false;
    const strengthOnly=strengthOnToday&&!todayAdaptive.workoutId;
    const lightStrength=strengthShouldBeLight();
    if(!riderSelected){selected=recommendation.workoutId||'recovery';customWorkout=null;}
    if(!library.some(w=>w.id===selected)){selected='recovery';customWorkout=null;}
    const resting=!riderSelected&&(!recommendation.workoutId||strengthOnly);
    $('coachRestState').hidden=!resting;
    $('coachWorkoutControls').hidden=resting;
    $('coachRecommendedName').textContent=resting
      ?(todayAdaptive.status==='event'?'Race / event day':strengthOnly?'Strength training day':recommendation.status==='completed'?'Ride already completed':'Rest day')
      :getWorkout().name;
    $('coachRecommendationLabel').textContent=riderSelected?'YOUR CHOICE':
      todayAdaptive.status==='event'?'EVENT DAY':strengthOnly?'STRENGTH DAY':recommendation.status==='recovery'?'RECOVERY ADJUSTMENT':
      recommendation.status==='rest'||recommendation.status==='completed'?'REST RECOMMENDED':'FROM YOUR PLAN';
    $('coachWhy').textContent=todayAdaptive.status==='event'&&!riderSelected?'Your event takes priority. There is no additional prescribed trainer ride today.':strengthOnly&&!riderSelected?'Your plan includes strength today. No cycling workout is scheduled.':resting?'Coach recommends rest today.':riderSelected?'You chose an optional alternative for today. Coach originally recommended: '+recommendation.reason:'Why Coach chose this: '+recommendation.reason;
    const originalId=schedule.days.find(d=>d.day===nowDate.getDay())?.cyclingId||null;
    const changed=!riderSelected&&recommendation.status==='recovery'&&originalId&&originalId!==recommendation.workoutId;
    $('coachChangeDetail').hidden=!changed;
    if(changed){
      const original=library.find(w=>w.id===originalId);
      const updated=library.find(w=>w.id===recommendation.workoutId);
      const originalMinutes=original?Math.round(workoutDuration(original)/60):null;
      const updatedMinutes=updated?Math.round(workoutDuration(updated)/60):null;
      $('coachChangeDetail').innerHTML='<strong>WHY TODAY CHANGED</strong>'+
        '<div class="coach-change-pair"><span>ORIGINAL: '+escapeHtml(original?.name||originalId)+(originalMinutes===null?'':' · '+originalMinutes+' min')+'</span><span>RECOMMENDED: '+escapeHtml(updated?.name||'Recovery spin')+(updatedMinutes===null?'':' · '+updatedMinutes+' min')+'</span></div>'+
        '<p>'+escapeHtml(recommendation.reason)+'</p><p>See the updated training week for any changes to upcoming sessions. To ride the original workout today, select it under Swap workout.</p>';
    }
    $('coachRestReason').textContent=todayAdaptive.status==='event'?todayAdaptive.reason:strengthOnly?'Your strength session is ready above. No trainer needed. You can still pick an optional cycling workout.':recommendation.reason;
    $('coachUseRecommendation').hidden=!riderSelected;
    const w=getWorkout(), duration=workoutDuration(w);
    $('coachWorkoutInfo').innerHTML='<div><strong>'+escapeHtml(w.category.toUpperCase())+'</strong><span>'+Math.round(duration/60)+' MINUTES · '+w.segments.length+' SEGMENTS</span></div><p>'+escapeHtml(w.description)+'</p>'+(ftpKnown?'':'<p><strong>FTP not yet established:</strong> displayed watt values are examples, not individualized targets. Keep the first ride conversational and use guided SIM mode, not ERG.</p>');
    $('coachSegments').innerHTML=w.segments.map((segment,i)=>{
      const color=segment.low<.6?'#86b5da':segment.low<.8?'#63d8bd':segment.low<1?'#f9be70':'#fb7489';
      const height=Math.max(24,Math.min(100,Math.round(segment.high*80)));
      const info=intervalRequirements(rider.ftp,segment);
      const description=segment.name+' — '+info.duration+' duration, '+info.range+' power range, '+info.target+' W ERG target ('+info.ftpRange+')';
      return '<button type="button" class="coach-segment" data-coach-segment="'+i+'" aria-pressed="false" aria-label="'+escapeHtml(description)+'" title="'+escapeHtml(description)+'" style="flex:'+segment.minutes+'">'+
        '<span class="coach-segment-bar" aria-hidden="true" style="height:'+height+'%;background:'+color+'"></span></button>';
    }).join('');
    showIntervalRequirements(0);
    styleSelect.value=controlChoice;
    const history=historyRecords();
    const now=nowDate.getDay();
    const weekdays=['SUN','MON','TUE','WED','THU','FRI','SAT'];
    const phase=goalPhase(eventGoal,nowDate);
    $('coachGoalHeadlineLabel').textContent=eventGoal.discipline==='general'?'Balanced cycling fitness':eventGoal.name||GOAL_DISCIPLINES[eventGoal.discipline];
    $('coachGoalHeadlineMeta').textContent=eventGoal.discipline==='general'?'Build consistency and endurance':(phase.phase==='event'?'Event underway':phase.phase==='post-event'?'Event completed':phase.weeksLeft===null?'Set an event date':phase.weeksLeft+' weeks to go')+' · '+phase.phase.toUpperCase()+' PHASE';
    $('coachHeaderFtp').textContent=ftpKnown?'FTP '+rider.ftp+' W':'FTP NOT SET';
    const hasSetup=!!readJson(COACH_PROFILE_KEY);
    $('coachFirstRun').hidden=hasSetup;
    $('coachStartLabel').textContent=hasSetup?'CONNECT MY TRAINER':'SET UP MY PLAN TO START';
    $('coachProfileSummary').innerHTML=
      '<div><strong>'+(ftpKnown?rider.ftp+' W':'Not set')+'</strong><span>FTP</span></div>'+
      '<div><strong>'+rider.hours+' h</strong><span>Per week</span></div>'+
      '<div><strong>'+rider.days+' days</strong><span>Training days</span></div>';
    const upcoming=currentCalendarDays.slice(1).flatMap(day=>{
      const entries:{key:string;name:string;type:'ride'|'strength';id:string;minutes:number;weekday:number}[]=[];
      if(day.rideId&&day.rideMinutes>0)entries.push({key:day.key,weekday:day.date.getDay(),name:day.rideName||'Cycling ride',type:'ride',id:day.rideId,minutes:day.rideMinutes});
      if(day.strength&&day.strengthMinutes>0)entries.push({key:day.key,weekday:day.date.getDay(),name:'Full Body Strength '+day.strength,type:'strength',id:day.strength,minutes:day.strengthMinutes});
      return entries;
    }).slice(0,3);
    $('coachNextUp').innerHTML=upcoming.length?upcoming.map(item=>
      '<button type="button" class="coach-upcoming-item" data-upcoming-key="'+item.key+'" data-upcoming-type="'+item.type+'" data-upcoming-workout="'+escapeHtml(item.id)+'"><strong>'+weekdays[item.weekday]+'</strong><span>'+escapeHtml(item.name)+'<small>'+item.minutes+' min · '+(item.type==='ride'?'Ride':'Strength')+' · '+item.key+'</small></span><span aria-hidden="true">→</span></button>'
    ).join(''):'<p class="coach-small">No more workouts in your next seven days. Rest or review your plan.</p>';
    $('coachPlanLibrary').innerHTML=library.map(w=>{
      const mins=Math.round(workoutDuration(w)/60);
      return '<button type="button" class="coach-library-item" data-library-workout="'+escapeHtml(w.id)+'"><span><strong>'+escapeHtml(w.name)+'</strong><small>'+escapeHtml(w.category)+' · '+mins+' min</small></span><span aria-hidden="true">→</span></button>';
    }).join('');
    // My Week intentionally uses the exact same rolling seven-day source as
    // My Next 7 Days. Do not recompute a separate Sunday–Saturday schedule.
    const weekDisplay=currentCalendarDays.map(shown=>{
      const adapted=adaptive.days.find(day=>day.key===shown.key);
      const scheduled=!!shown.rideId&&shown.rideMinutes>0;
      const workout=scheduled?library.find(w=>w.id===shown.rideId):undefined;
      return {
        key:shown.key,weekday:shown.date.getDay(),
        workoutId:scheduled?shown.rideId:null,name:workout?.name??null,
        minutes:scheduled?shown.rideMinutes:0,
        strength:shown.strength,strengthMinutes:shown.strengthMinutes,
        status:adapted?.status??'rest',reason:shown.reason,
        changed:adapted?.changed??false,
        missingWorkout:scheduled&&!workout
      };
    });
    const stillScheduled=weekDisplay.reduce((sum,day)=>sum+day.minutes+day.strengthMinutes,0);
    $('coachPlanBudget').textContent='Next 7 days cycling + strength: '+(stillScheduled/60).toFixed(1)+' h · Weekly time goal: '+(schedule.budgetMinutes/60).toFixed(1)+' h · '+schedule.note;
    $('coachWeek').innerHTML=weekDisplay.map(day=>{
      const isPast=day.key<todayKey;
      const cycling=day.workoutId&&day.name&&day.minutes>0&&!isPast
        ?'<button type="button" data-day-workout="'+escapeHtml(day.workoutId)+'" data-day-key="'+day.key+'"><span><strong>🚴 '+escapeHtml(day.name)+'</strong><small>'+day.minutes+' min · '+(day.changed?'Adjusted · ':'')+'Classic cycling</small></span><span aria-hidden="true">→</span></button>':
        day.missingWorkout?'<span class="coach-day-warning">Workout missing from library — review your setup</span>':
        day.status==='completed'?'<span class="coach-day-rest">✓ Ride recorded</span>':
        day.status==='skipped'?'<span class="coach-day-rest">Skipped by you · not rescheduled</span>':
        day.status==='missed'?'<span class="coach-day-rest">Not completed · not rescheduled</span>':
        day.status==='event'?'<span class="coach-day-event">🏁 Event day · no indoor session scheduled</span>':'';
      const lifting=day.strength&&!isPast?'<button type="button" class="coach-day-strength" data-strength-day="'+day.weekday+'" data-strength-variation="'+day.strength+'"><span><strong>▥ Full Body Strength '+day.strength+'</strong><small>'+day.strengthMinutes+' min'+(day.key===todayKey?'':' · Start today (optional)')+' · '+escapeHtml((strength?.settings.equipment||[]).filter(x=>x!=='bodyweight').join(', ')||'Bodyweight')+'</small></span><span aria-hidden="true">→</span></button>':
        day.strength?'<span class="coach-day-rest">Strength was scheduled</span>':'';
      return '<div class="coach-day-row '+(day.key===todayKey?'coach-week-today':'')+'"><span class="coach-day-label">'+weekdays[day.weekday]+'<small>'+escapeHtml(day.key.slice(5))+'</small></span><div class="coach-day-items">'+(cycling+lifting||'<span class="coach-day-rest">Rest day</span>')+
        (day.changed?'<small class="coach-adaptive-inline">'+escapeHtml(day.reason)+'</small>':'')+'</div></div>';
    }).join('');
    const strengthPanel=$('coachStrengthToday');
    const todayGrid=$('coachViewToday').querySelector<HTMLElement>('.coach-today-grid')!;
    const todaySidebar=$('coachViewToday').querySelector<HTMLElement>('.coach-today-side')!;
    // On a strength-only day it becomes the main card, not a hidden item in the sidebar.
    if(strengthOnly)todayGrid.insertBefore(strengthPanel,todayGrid.firstElementChild);
    else todaySidebar.insertBefore(strengthPanel,todaySidebar.firstElementChild);
    strengthPanel.classList.toggle('coach-strength-primary',strengthOnly);
    strengthPanel.hidden=!strengthOnToday;
    if(strengthOnToday){
      const routine=strengthRoutine(strength!.settings,todayAdaptive.strength!,lightStrength);
      strengthPanel.innerHTML='<div class="coach-section-top"><span class="coach-tag">TODAY · STRENGTH</span><span class="coach-tag">'+(strengthDoneToday?'COMPLETED':'NO TRAINER NEEDED')+'</span></div>'+
        '<h3>'+escapeHtml(routine.title)+'</h3><p>'+todayAdaptive.strengthMinutes+' minutes · '+routine.exercises.length+' movements · Matched to your available equipment.'+
        (lightStrength?' Recent fatigue suggests going easy or skipping.':'')+'</p>'+
        '<button type="button" id="coachStartStrength" '+(strengthDoneToday?'disabled':'')+'>'+(strengthDoneToday?'✓ SESSION LOGGED':'START STRENGTH WORKOUT →')+'</button>';
    }
    $('coachStrengthHistory').innerHTML=strength?.history.length
      ?'<div class="coach-strength-history">'+strength.history.slice(-6).reverse().map(r=>'<div><span><strong>'+escapeHtml(r.routine)+'</strong><br>'+new Date(r.date).toLocaleDateString()+'</span><small>'+r.completedSets+'/'+r.plannedSets+' sets · '+r.minutes+' min</small></div>').join('')+'</div>'
      :'<p class="coach-small">Completed strength training sessions will appear here.</p>';
    $('coachHistory').innerHTML=history.length?history.slice(-5).reverse().map(r=>'<div class="coach-history-row"><strong>'+escapeHtml(r.workout)+'</strong><span>'+new Date(r.date).toLocaleDateString()+' · '+Math.round(r.elapsedSeconds/60)+' min · '+escapeHtml(r.mode.toUpperCase())+'</span></div>').join(''):'<p class="coach-small">Your coached rides will appear here.</p>';
    $('coachSuggestion').textContent=strengthOnly?'Your strength workout is ready. No smart trainer needed.':strength?.settings.enabled?'Your next workout is ready. Cycling and strength fit within your weekly time.':'Your next workout is ready. Coach considers your schedule and recent riding.';
    $('coachSwapList').innerHTML=library.filter(w=>w.id!=='preview').map(w=>'<button type="button" data-swap-workout="'+escapeHtml(w.id)+'"><span><strong>'+escapeHtml(w.name)+'</strong><small>'+escapeHtml(w.category)+' · '+Math.round(workoutDuration(w)/60)+' min</small></span><span aria-hidden="true">→</span></button>').join('');
  }
  function chooseWorkout(id:string,notice:string){
    if(!library.some(w=>w.id===id))return;
    selected=id;riderSelected=true;selectedOverrideMinutes=null;customWorkout=null;
    $('coachSwapPanel').hidden=true;
    $('coachSwapToggle').setAttribute('aria-expanded','false');
    render();
    $('coachAnswer').textContent=notice;
  }
  $('coachSkipToday').addEventListener('click',()=>{
    const key=dayKey(new Date()),set=new Set(skippedDays());
    if(set.has(key))set.delete(key);else set.add(key);
    if(!writeJson(skippedKey,Array.from(set).slice(-90))){
      $('coachStatus').textContent='Could not save the skipped session. Check browser storage.';return;
    }
    riderSelected=false;selectedOverrideMinutes=null;customWorkout=null;render();
  });
  $('coachSwapToggle').addEventListener('click',()=>{
    const panel=$('coachSwapPanel');
    panel.hidden=!panel.hidden;
    $('coachSwapToggle').setAttribute('aria-expanded',String(!panel.hidden));
  });
  $('coachBrowseOptional').addEventListener('click',()=>{
    $('coachSwapPanel').hidden=false;
    $('coachSwapToggle').setAttribute('aria-expanded','true');
  });
  $('coachUseRecommendation').addEventListener('click',()=>{
    riderSelected=false;selectedOverrideMinutes=null;customWorkout=null;render();
    $('coachAnswer').textContent='Back to your Coach recommendation.';
  });
  $('coachSwapList').addEventListener('click',event=>{
    const target=event.target;
    if(!(target instanceof Element))return;
    const btn=target.closest<HTMLButtonElement>('[data-swap-workout]');
    if(btn?.dataset.swapWorkout)chooseWorkout(btn.dataset.swapWorkout,'Workout swapped for today. Your weekly plan has not changed.');
  });
  screen.querySelectorAll<HTMLButtonElement>('[data-coach-question]').forEach(button=>button.addEventListener('click',()=>{
    const question=button.dataset.coachQuestion;
    if(question==='tired')chooseWorkout('recovery','Easy recovery selected for today. Rest instead if you feel unusually fatigued or unwell.');
    else if(question==='short'){
      const w=getWorkout(),target=Math.max(15,Math.min(30,Math.floor(workoutDuration(w)/60*.65)));
      const shorter=shortenWorkout(w,target);
      if(shorter===w){
        $('coachAnswer').textContent='This workout is already brief. You can swap to Recovery Spin or take a rest day.';
      }else{
        customWorkout=shorter;riderSelected=true;render();
        $('coachAnswer').textContent='Shorter session prepared. Coach kept the power ranges and reduced interval durations.';
      }
    }else{
      const s=weekPlan();
      const recommended=recommendToday(rider,new Date(),recentRides(),recentFeedback(),s.days.map(d=>({day:d.day,workoutId:d.cyclingId,reason:d.reason})));
      $('coachAnswer').textContent=recommended.reason+(riderSelected?' You have selected an alternative for today.':'');
    }
  }));
  function launchStrength(variation:'A'|'B',minutes?:number){
    if(!strength?.settings.enabled)return;
    if(bridge.isRiding()){alert('Finish your active cycling session before starting strength training.');return;}
    strength.open(variation,strengthShouldBeLight(),minutes);
  }
  $('coachWeek').addEventListener('click',event=>{
    const target=event.target;
    if(!(target instanceof Element))return;
    const strengthButton=target.closest<HTMLButtonElement>('[data-strength-variation]');
    if(strengthButton){
      const day=Number(strengthButton.dataset.strengthDay);
      const schedule=weekPlan();
      const plan=schedule.days[day];
      if(plan?.strength)launchStrength(plan.strength,plan.strengthMinutes);
      return;
    }
    const button=target.closest<HTMLButtonElement>('[data-day-workout]');
    if(button?.dataset.dayWorkout){
      const planned=currentCalendarDays.find(d=>d.key===button.dataset.dayKey);
      selected=button.dataset.dayWorkout;riderSelected=true;selectedOverrideMinutes=planned?.rideMinutes??null;
      customWorkout=null;render();navigate('today');
    }
  });
  $('coachStrengthToday').addEventListener('click',event=>{
    const target=event.target;
    if(!(target instanceof Element)||!target.closest('#coachStartStrength'))return;
    const schedule=weekPlan();
    const planned=schedule.days[new Date().getDay()];
    if(planned?.strength)launchStrength(planned.strength,planned.strengthMinutes);
  });
  $('coachPlanLibrary').addEventListener('click',event=>{
    const button=(event.target as HTMLElement).closest<HTMLButtonElement>('[data-library-workout]');
    if(button?.dataset.libraryWorkout){selected=button.dataset.libraryWorkout;riderSelected=true;selectedOverrideMinutes=null;customWorkout=null;render();navigate('today');}
  });
  $('coachNextUp').addEventListener('click',event=>{
    const button=(event.target as HTMLElement).closest<HTMLButtonElement>('[data-upcoming-workout]');
    if(button?.dataset.upcomingWorkout){
      if(button.dataset.upcomingType==='strength'){
        // A future strength card is a schedule preview, never a surprise start.
        navigate('plan',true);
      }else{
        const future=currentCalendarDays.find(d=>d.key===button.dataset.upcomingKey);
        selected=button.dataset.upcomingWorkout;riderSelected=true;selectedOverrideMinutes=future?.rideMinutes??null;
        customWorkout=null;render();navigate('today');
      }
    }
  });
  styleSelect.addEventListener('change',()=>{
    controlChoice=styleSelect.value as CoachControl;
    if(!ftpKnown&&controlChoice==='structured'){
      controlChoice='guided';styleSelect.value='guided';
      $('coachStatus').textContent='Set a reliable FTP in My Setup before selecting automatic ERG. Ride by feel is available now.';
    }
  });
  $('coachFtpKnown').addEventListener('change',()=>{
    const known=($('coachFtpKnown') as HTMLSelectElement).value==='yes';
    ($('coachFtp') as HTMLInputElement).disabled=!known;
    ($('coachFtpHelp')).textContent=known?'Enter the FTP from your latest reliable assessment.':'No FTP required for your first demo. Indoor rides will default to guided SIM, not automatic ERG watt targets.';
  });
  function checkinInput(id:string,min:number,max:number){
    const field=$(id) as HTMLInputElement;
    if(!field.value.trim())return null;
    const value=Number(field.value);
    if(!Number.isInteger(value)||value<min||value>max)throw Error(id+' must be a whole number from '+min+' to '+max+'.');
    return value;
  }
  $('coachSaveCheckin').addEventListener('click',()=>{
    try{
      const now=new Date(),date=dayKey(now);
      const input={date,feeling:($('coachFeeling') as HTMLSelectElement).value,
        bodyBattery:checkinInput('coachBattery',0,100),
        sleepScore:checkinInput('coachSleep',0,100),
        hrvMs:checkinInput('coachHrv',1,300)};
      const check=validCheckIn(input,date);
      if(!check||!writeJson(COACH_CHECKIN_KEY,check))throw Error('Could not save check-in. Verify browser storage.');
      $('coachCheckinFeedback').textContent='Saved for today. Your recommendation has been refreshed.';
      render();
    }catch(error){$('coachCheckinFeedback').textContent=error instanceof Error?error.message:'Invalid check-in.';}
  });
  $('coachEventDiscipline').addEventListener('change',showGoalFields);
  $('coachEventDate').addEventListener('change',showGoalFields);
  $('coachSaveProfile').addEventListener('click',()=>{
    const proposedGoal=validEventGoal({discipline:($('coachEventDiscipline') as HTMLSelectElement).value,name:($('coachEventName') as HTMLInputElement).value,date:($('coachEventDate') as HTMLInputElement).value,priority:($('coachEventPriority') as HTMLSelectElement).value,objective:($('coachEventObjective') as HTMLSelectElement).value,terrain:($('coachEventTerrain') as HTMLSelectElement).value,distanceKm:($('coachEventDistance') as HTMLInputElement).value?Number(($('coachEventDistance') as HTMLInputElement).value)*1.609344:'',durationMinutes:($('coachEventDuration') as HTMLInputElement).value,elevationM:($('coachEventElevation') as HTMLInputElement).value?Number(($('coachEventElevation') as HTMLInputElement).value)*0.3048:'',stages:($('coachEventStages') as HTMLInputElement).value});
    if(($('coachEventDate') as HTMLInputElement).value&&!proposedGoal.date){$('coachSettingsFeedback').textContent='Please enter a valid event date.';return;}
    const goalFields:[string,string][]=[['coachEventDistance','event distance'],['coachEventElevation','total climbing'],['coachEventDuration','estimated riding time']];
    if(proposedGoal.discipline==='stage-race')goalFields.push(['coachEventStages','number of stages']);
    const invalidGoalField=goalFields.find(([id])=>!($(id) as HTMLInputElement).checkValidity());
    if(invalidGoalField){const input=$(invalidGoalField[0]) as HTMLInputElement;$('coachSettingsFeedback').textContent='Please check '+invalidGoalField[1]+': '+(input.validationMessage||'enter a valid value')+'.';input.focus();return;}
    if(!writeJson(COACH_EVENT_GOAL_KEY,proposedGoal)){$('coachSettingsFeedback').textContent='Could not save your event goal. Check browser storage.';return;}
    eventGoal=proposedGoal;
    const nextProfile=validProfile({
      ftp:Number(($('coachFtp') as HTMLInputElement).value),
      hours:Number(($('coachHours') as HTMLInputElement).value),
      days:Number(($('coachDays') as HTMLInputElement).value),
      restDay:Number(($('coachRestDay') as HTMLSelectElement).value),
      experience:($('coachExperience') as HTMLSelectElement).value,
      goal:($('coachGoal') as HTMLSelectElement).value
    });
    if(!strength?.saveSettings()){
      $('coachSettingsFeedback').textContent='Could not save strength equipment. Check your browser storage and try again.';
      return;
    }
    rider=nextProfile;
    ftpKnown=($('coachFtpKnown') as HTMLSelectElement).value==='yes';
    if(!writeJson(COACH_PROFILE_KEY,rider)){
      $('coachSettingsFeedback').textContent='Strength equipment saved, but cycling settings could not be stored. Enable browser storage and retry.';
      return;
    }
    if(!writeJson(COACH_FTP_KNOWN_KEY,ftpKnown)){
      $('coachSettingsFeedback').textContent='Could not save FTP status. Check browser storage.';
      return;
    }
    if(!ftpKnown)controlChoice='guided';
    styleSelect.value=controlChoice;
    riderSelected=false;selectedOverrideMinutes=null;customWorkout=null;
    syncSettingsForm();
    render();
    $('coachSettingsFeedback').textContent='✓ Saved! Your cycling, strength, and weekly plan are updated.';
    navigate('today',true);
    $('coachAnswer').textContent='Your plan is saved. Coach has prepared today’s recommendation.';
  });
  function release(){
    if(session?.control==='structured' && !isDemo)bridge.setMode('sim');
  }
  async function refreshPlatformHistory(){
    const output=$('coachPlatformHistory');
    try{
      platformRides=await bridge.getPlatformRides();
      try{importedRides=await loadHistoricalRides();}catch{importedRides=[];}
      const recent=platformRides.filter(r=>Number.isFinite(r.start)&&r.start>=Date.now()-7*86400000&&r.start<=Date.now());
      const hours=recent.reduce((total,r)=>total+Math.max(0,r.elapsed),0)/3600;
      const modes=['classic','survival','cyclequest'] as const;
      output.innerHTML='<p class="coach-small">'+platformRides.length+' locally saved rides · '+hours.toFixed(1)+' hours in the last 7 days. Rides from every game (Classic, Pedalborne, Spindlkin and Wattbound) count toward your training history. Only Classic uses prescribed workouts.</p>'+
       modes.map(mode=>'<div class="coach-history-row"><strong>'+({classic:'CLASSIC',survival:'SURVIVAL',cyclequest:'PEDALBORNE'}[mode])+'</strong><span>'+recent.filter(r=>r.mode===mode).length+' rides · '+(recent.filter(r=>r.mode===mode).reduce((total,r)=>total+r.elapsed,0)/3600).toFixed(1)+' hours this week</span></div>').join('')+
       '<p class="coach-small">Older rides without a mode label count toward total hours. A potential hard-game-day alert uses duration and average power, not a clinical recovery assessment.</p>';
      render();
    }catch(error){output.textContent='Local ride history could not be loaded: '+String(error instanceof Error?error.message:error);}
  }
  // A ramp test's result: kept with the account (Pedalborne's leaderboard reads it), and
  // offered as the rider's FTP.
  function recordRamp(s:Session):string{
    if(!s.minute||isDemo)return '';
    const test=rampResult(s.minute.best,s.elapsed);
    if(!test)return 'Ramp test too short to count: ride past the warm-up and at least five steps.';
    const tests=validFtpTests(readJson(COACH_FTP_TESTS_KEY));
    tests.push(test);writeJson(COACH_FTP_TESTS_KEY,tests.slice(-24));
    if(test.ftp!==rider.ftp&&confirm('Ramp test: best minute '+test.bestMinute+' W, so your FTP is '+test.ftp+' W. Use '+test.ftp+' W as your FTP?')){
      rider=validProfile({...rider,ftp:test.ftp});
      writeJson(COACH_PROFILE_KEY,rider);
      ftpKnown=true;writeJson(COACH_FTP_KNOWN_KEY,true);
      syncSettingsForm();render();
    }
    return 'Ramp test saved: best minute '+test.bestMinute+' W · FTP '+test.ftp+' W.';
  }
  function endCoaching(){
    const ramp=session&&!isDemo?recordRamp(session):'';
    if(session && session.elapsed>0 && !isDemo)saveRecord(session,null);
    if(ramp)queueMicrotask(()=>{$('coachStatus').textContent=ramp;});
    release();session=null;isDemo=false;stopDemo();hud.hidden=true;close();
  }
  h('coachEnd').addEventListener('click',endCoaching);
  h('coachMinimize').addEventListener('click',()=>{
    hud.classList.toggle('coach-hud-minimized');
    h('coachMinimize').textContent=hud.classList.contains('coach-hud-minimized')?'+':'−';
  });
  function adjust(shift:number){
    if(!session)return;
    session.adjusted=Math.round(Math.min(1.25,Math.max(.7,session.adjusted+shift))*100)/100;
    if(session.control==='structured'&&!isDemo)bridge.setTarget(targetWatts(session.ftp,segmentAt(session.workout,session.elapsed).segment,session.adjusted));
    showHud();
  }
  h('coachLighter').addEventListener('click',()=>adjust(-.05));
  h('coachHarder').addEventListener('click',()=>adjust(.05));
  function start(workout:CoachWorkout,mode:CoachMode,control:CoachControl,demo=false){
    if(session || bridge.isRiding()){ $('coachStatus').textContent='Finish the current ride or coaching session before starting a new one.';return;}
    const supported=availableControls(mode);
    const actual=supported.includes(control)?control:'structured';
    session={workout,mode,control:actual,ftp:rider.ftp,elapsed:0,adjusted:1,measured:0,inRange:0,sumWatts:0,countWatts:0,done:false,previousIndex:-1};
    if(workout.id==='ramp-test')session.minute=newMinuteTracker();
    finishedId='';
    isDemo=demo;
    close();
    hud.hidden=false;
    hud.classList.remove('coach-hud-minimized');
    h('coachMinimize').textContent='−';
    if(!demo){
      bridge.setMode(actual==='structured'?'target':'sim');
      if(actual==='structured')bridge.setTarget(targetWatts(rider.ftp,workout.segments[0]));
      bridge.makeRoute(workoutDuration(workout),actual==='structured');
      bridge.launchMode('classic');
    }
    showHud();
  }
  $('coachStartClassic').addEventListener('click',()=>{
    if(!readJson(COACH_PROFILE_KEY)){navigate('settings',true);return;}
    if(!ftpKnown&&controlChoice==='structured'){
      controlChoice='guided';styleSelect.value='guided';
      $('coachStatus').textContent='FTP is not set. Starting guided ride-by-feel instead of automatic watt targets.';
    }
    start(getWorkout(),'classic',controlChoice);
  });
  let demoInput:HTMLInputElement|null=null;
  const demoControls=document.createElement('div');
  demoControls.id='coachDemoControls';
  demoControls.hidden=true;
  demoControls.innerHTML='<label>SIMULATED POWER <input id="coachDemoPower" type="range" min="0" max="450" step="5" value="130"></label><span id="coachDemoWatts">130 W</span><button type="button" id="coachDemoStop">STOP DEMO</button>';
  hud.append(demoControls);
  demoInput=demoControls.querySelector<HTMLInputElement>('#coachDemoPower')!;
  demoInput.addEventListener('input',()=>{demoWatts=Number(demoInput!.value);byId(demoControls,'coachDemoWatts').textContent=demoWatts+' W';});
  const demoStop=byId(demoControls,'coachDemoStop');
  demoStop.addEventListener('click',()=>{endCoaching();open();});
  function launchTrainerFreeDemo(){
    const preview=workoutLibrary(rider).find(w=>w.id==='preview')!;
    demoWatts=130;demoInput!.value='130';
    start(preview,'classic',controlChoice,true);
    stopDemo();
    demoControls.hidden=false;
    let last=performance.now();
    demoTimer=window.setInterval(()=>{const now=performance.now();const dt=Math.min(1.5,(now-last)/1000);last=now;tick(dt,demoWatts,85,true);},250);
  }
  $('coachDemo').addEventListener('click',launchTrainerFreeDemo);
  $('coachFirstRunDemo').addEventListener('click',launchTrainerFreeDemo);
  function stopDemo(){if(demoTimer!==null)window.clearInterval(demoTimer);demoTimer=null;demoControls.hidden=true;}
  function showHud(powerNow:number|null=null){
    if(!session)return;
    const w=session.workout, state=segmentAt(w,session.elapsed), complete=state.done||session.done;
    const target=targetWatts(session.ftp,state.segment,session.adjusted);
    h('coachHudState').textContent=isDemo?'SIMULATED DEMO':complete?'WORKOUT COMPLETE':session.elapsed===0?'WAITING FOR PEDALS':session.control==='structured'?'ERG CONTROL':session.control==='guided'?'GUIDED SIM':'RECORD ONLY';
    h('coachActual').innerHTML=(powerNow===null?'—':String(Math.round(powerNow)))+'<span> W</span>';
    h('coachTarget').innerHTML=String(target)+'<span> W</span>';
    h('coachRemaining').textContent=complete?'DONE':formatTime(state.remaining);
    h('coachInterval').textContent=state.segment.name.toUpperCase()+' · '+Math.round(state.segment.low*100)+'–'+Math.round(state.segment.high*100)+'% FTP';
    h('coachSessionClock').textContent=formatTime(session.elapsed)+' / '+formatTime(workoutDuration(w));
    h('coachProgressBar').style.width=Math.round(session.elapsed/workoutDuration(w)*100)+'%';
    let message='Connect a trainer, then start pedaling.';
    if(isDemo)message='SIMULATED telemetry only — no physical trainer or ride record.';
    else if(complete)message='Workout complete! Finish your ride when ready.';
    else if(session.elapsed>0 && powerNow!==null)message=inTargetRange(powerNow,session.ftp,state.segment,session.adjusted)?'On target. Smooth and controlled.':powerNow<session.ftp*state.segment.low*session.adjusted?'Below target. Build effort gradually.':'Above target. Ease back to your prescribed effort.';
    h('coachPrompt').textContent=message;
  }
  function tick(dt:number,watts:number,cadence:number,hasTelemetry:boolean){
    if(!session || session.done || !Number.isFinite(dt) || dt<=0 || (!hasTelemetry&&!isDemo))return;
    if(!isDemo && (!Number.isFinite(cadence)||cadence<10))return;
    const current=segmentAt(session.workout,session.elapsed);
    if(session.previousIndex!==current.index){
      session.previousIndex=current.index;
      if(session.control==='structured'&&!isDemo)bridge.setTarget(targetWatts(session.ftp,current.segment,session.adjusted));
    }
    const step=Math.min(3,dt,workoutDuration(session.workout)-session.elapsed);
    if(step<=0)return;
    if(Number.isFinite(watts) && watts>=0){
      session.sumWatts+=watts*step;session.countWatts+=step;
      if(session.minute&&!isDemo)trackMinute(session.minute,watts,step);
      session.measured+=step;
      if(inTargetRange(watts,session.ftp,current.segment,session.adjusted))session.inRange+=step;
    }
    session.elapsed+=step;
    const next=segmentAt(session.workout,session.elapsed);
    if(next.index!==current.index && session.control==='structured' && !isDemo)bridge.setTarget(targetWatts(session.ftp,next.segment,session.adjusted));
    if(session.elapsed>=workoutDuration(session.workout)){
      session.done=true;
      // Hold a gentle recovery target until the rider ends coaching or the ride.
      if(session.control==='structured' && !isDemo)bridge.setTarget(Math.max(30,Math.round(session.ftp*.45)));
      if(isDemo)stopDemo();
    }
    if(performance.now()-renderAt>250 || session.done){renderAt=performance.now();showHud(watts);}
  }
  function saveRecord(s:Session,rpe:number|null){
    const all=historyRecords();
    const record:CoachSessionRecord={
      id:new Date().toISOString()+':'+s.workout.id, date:new Date().toISOString(),
      workoutId:s.workout.id, workout:s.workout.name, mode:s.mode, control:s.control,
      elapsedSeconds:Math.round(s.elapsed),plannedSeconds:workoutDuration(s.workout),
      measuredSeconds:Math.round(s.measured), inRangeSeconds:Math.round(s.inRange),
      averageWatts:s.countWatts?Math.round(s.sumWatts/s.countWatts):null,
      rpe,complete:s.done
    };
    all.push(record);writeJson(COACH_HISTORY_KEY,all.slice(-150));
    return record;
  }
  function finish(){
    if(!session||isDemo)return null;
    const s=session;
    release();session=null;hud.hidden=true;
    if(s.elapsed<5)return null;
    const ramp=recordRamp(s);
    const record=saveRecord(s,null);
    finishedId=record.id;
    const panel=document.createElement('section');
    panel.className='coach-finish-review';
    const pct=s.measured?Math.round(s.inRange/s.measured*100):null;
    panel.innerHTML='<h2>BREAKAWAY COACH / SESSION REVIEW</h2><p><strong>'+escapeHtml(s.workout.name)+'</strong> · '+Math.round(s.elapsed/60)+' minutes of '+Math.round(workoutDuration(s.workout)/60)+' planned</p>'+
    (ramp?'<p><strong>'+escapeHtml(ramp)+'</strong></p>':'<p>'+(pct===null?'No coached power adherence available.':'Time in prescribed power range: '+pct+'% of measured time.')+'</p>')+
    '<p>How hard did the workout feel? Rate your overall effort.</p><div class="coach-rpe-buttons"><button type="button" data-coach-rpe="2">Easy</button><button type="button" data-coach-rpe="5">Moderate</button><button type="button" data-coach-rpe="8">Hard</button><button type="button" data-coach-rpe="10">Maximal</button></div>'+
    '<p id="coachReviewMessage">Feedback stays in this browser and informs your next suggested week.</p>';
    panel.querySelectorAll<HTMLButtonElement>('[data-coach-rpe]').forEach(button=>button.addEventListener('click',()=>{
      const rpe=Number(button.dataset.coachRpe);
      const history=historyRecords();
      const match=history.slice().reverse().find(r=>r.id===finishedId);
      if(!match)return;
      match.rpe=rpe;writeJson(COACH_HISTORY_KEY,history);
      const note=byId(panel,'coachReviewMessage');
      note.textContent=feedbackRecommendation(rpe);
      panel.querySelectorAll<HTMLButtonElement>('[data-coach-rpe]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    }));
    return panel;
  }
  function snapshot(){
    if(!session)return null;
    const seg=segmentAt(session.workout,session.elapsed);
    return {name:session.workout.name,mode:session.mode,control:session.control,remaining:formatTime(seg.remaining),target:targetWatts(session.ftp,seg.segment,session.adjusted),done:session.done};
  }
  window.addEventListener('breakaway:history-updated',()=>{void refreshPlatformHistory();});
  strength=mountCoachStrength($('coachStrengthSettings'),{finished:()=>{render();navigate('history');}});
  mountWorkoutImporter($('coachImportRoot'));
  syncSettingsForm();
  render();
  mountCoachHistory($('coachHistoryImport'),{applySuggestion:(suggestion)=>{
    rider=validProfile({...rider,...suggestion});
    writeJson(COACH_PROFILE_KEY,rider);
    syncSettingsForm();
    render();
  }});
  return {tick,finish,endCoaching,snapshot,get mode(){return session?.mode||null;},get active(){return !!session;}};
}
