# Pedalborne: how the game works

Pedalborne is the RPG mode of Ride Breakaway. It runs in a same-origin iframe served
through the beta-password endpoint `api/cycle-quest.js`. Code lives in `cycle-quest/`.

## Core loop

Ride five fixed chapters that grow from 30 to 55 miles, 220 in all (Adventure; about 18 hours for a typical rider) or any route (Freeroam). Pedaling earns
1.5 XP per second. Every 75–120 s of riding (the first within 60–90 s of a ride, `BALANCE.encounterGap` and `firstEncounter`) a random encounter of 1–3 enemies starts, at half HP (`BALANCE.enemy`) so fights come twice as often but stay short. Monsters come in three sizes (`size` in `monsters.js`): small 32 × 32 and medium 48 × 48 in groups of up to three, large 64 × 64 alone or in pairs (`maxGroup`: up to 64 × 48 in threes, up to 96 × 64 in pairs, anything larger alone; art drawn at an older size keeps it until redrawn); summit
bosses wait at the top of climbs, built from the chapter's own monsters (`makeSummitBattle`):
a horde of 8 small or 5 medium monsters sharing one HP bar, or (30%) an alpha, one monster at
twice its size in boss colours; Chapters 3 and 4 have a mini-boss halfway; a chapter boss waits at the end of the chapter
(`chapters.js` → `CHAPTER_MILES`). Enemy levels follow the Adventure miles ridden before
the chapter (`BALANCE.levelsPerMile`) and rise across each chapter's four quarters.
Random encounters are "ride until they die". Summit and chapter bosses fight in phases (below).

During a battle, reward choice, level-up or boss warmup the route **keeps going**: the rider
rides the real course (grade included) while fighting, so chapter miles always equal the
miles actually ridden, and the ride summary, TCX file and Strava/Garmin uploads match too.
Only at the end of a finite route, where there is no road left, does the rider park on a
flat finish straight (`questParked` in `src/main.ts`) for the chapter boss or a fight still
going at the finish; the ride does not end until that fight is over, and the odometer
(`rideOdometer`) keeps counting. A summit passed during a fight waits until the fight ends,
then starts. Random encounters wait while the road descends more steeply than −3%
(`BALANCE.steepestEncounterDescent`), and a random battle already underway pauses there
(no damage either way) and resumes when the grade comes back above −3%, as in Spindlkin.
Summit and chapter bosses keep their places.

Pedalborne never uses ERG or a fixed power target: while it is open the trainer always
follows the route grade in SIM (`controlMode()` in `src/main.ts`). Other ride modes keep the
rider's own trainer setting.

## Routes and summit bosses

Generated routes are smoothed (`routes.js` → `generateRoute`, about a 1.2 km rolling average)
and rescaled to the same total ascent, so grades change gradually instead of jumping.
`routeSummits` places summit bosses at the top of climbs (`routeClimbs`: at least 1 km at 3%+,
dips under 250 m allowed): about one per 12 miles (one per 8 miles on short routes, at most
5), spaced out, never in the first or last mile. Flat routes fall back to their gentlest
real climbs. Each summit fights once per route (`summitsDone` in the save).

## Damage: your watts

`damage/sec = watts × (1 + crit)`, where crit is the share above FTP (110% FTP → +10%,
200% FTP → +100%). There is no attack stat and no gear. Enemy HP is written for a 250 W FTP
and scaled to the rider's FTP when the fight starts (`enemyHPScale`), so every rider's fight
lasts the same at the same effort. See `combat.js` → `riderDamagePerSecond`.

## Stagger

Random enemies and summit bosses have a yellow stagger bar under their HP on the battlefield
(`combat.js` → `STAGGER`, `tickStagger`). It only drains while the rider is over FTP: 50 points a
second per 100% of FTP above threshold (120% FTP empties it in 10 s, 150% in 4 s). After 3 s at
or under FTP it refills at 5 a second. At empty the enemy is STAGGERED for 8 s: it cannot attack
and takes double damage (yellow outline, the bar becomes the countdown, the prompt band says
STAGGERED!). Each later stagger in the same fight needs 50% more. Large monsters (over 48 px)
have twice the bar, summit bosses four times; in a pack only the enemy being fought drains.
Chapter bosses keep their own mechanics and never stagger this way (`advanceChapterBoss` passes
no effort). Steady riders under FTP see no change; in the simulator the interval rider's random
fights drop from about 13 s to 12 s and every rider still finishes, so heals were left alone.

## Heavy hits (large monsters)

Large random monsters (over 48 px) wind up one heavy hit 6–12 s into a fight (9 s), then every
20 s (`combat.js` → `HEAVY`, `tickHeavy`). The wind-up lasts 3 s: a flashing white outline (white,
because red means BRACE / ease off on bosses), the prompt band counts down HEAVY HIT IN 3 with
SURGE OVER n W!, a warning tone. One second over 110% FTP inside the window KNOCKS IT BACK: the
hit is cancelled and the stagger bar loses 40 (which can stagger it outright). Otherwise the hit
lands for 20 seconds' worth of the monster's damage at once (it can end the fight). A staggered
monster cannot wind up. Small and medium monsters, summit bosses and chapter bosses never do this.
In the simulator, steady riders absorb the hits through win heals and regen; every rider still
finishes, and the strong rider reaches the last chapter boss with a little less HP.

## Setup screen (01 Setup)

One Final Fantasy VI "party menu" screen (`shared-ui.js`, `setup-ui.css`) replaces the old
Route and Devices pages: the ROUTE window (Adventure/Freeroam tabs, chapter or route stats
with the summit count, elevation profile, route generators and GPX upload in one row), the PARTY
window (three big square tiles for trainer, heart rate and shifters that show READY, CONNECTING or TAP TO CONNECT; trainer settings; the character's HP, FTP and
stamina bonus, a MANUAL button, FTP & Weight, Save Code and Status) and a big RIDE button (CONNECT
TRAINER until a trainer is ready).

## Ride display (HUD)

The 02 Ride page is a big-number display (`ride-hud.js`,
`ride-hud.css`) sized to read from about 6 feet on a 13" laptop. It is one 1440×900 stage
that scales to fit the window, so nothing reflows or clips.

* **Road** (exploring): power with % FTP and gear, heart rate, level with the
  exact XP to go, chapter miles and progress, the elevation profile with grade and miles to
  the boss, HP and stamina bars, then time, distance, ascent, cadence and speed. The
  profile shows the next 10 miles by default with the rider 2 miles in and the road
  scrolling; tapping it cycles 10 mi / 5 mi / whole route (remembered per browser).
  MENU, OVERLAY and SAVE & QUIT (tap twice to confirm) sit in the middle.
* **Cockpit** (encounters, boss fights, victory screens, level-ups, boss warmup), top to bottom:
  power and heart rate tiles, enemy cards with the fight time (the one attacking is marked
  FIGHTING, the rest NEXT), the prompt band (damage per second, or the boss phase with its
  countdown and brace target), then HP and stamina bars. The CONTINUE and warmup buttons appear
  in the prompt band.
* Switching between Road and Cockpit plays an iris wipe that closes on the rider.
* **Before the ride** the Road view shows START RIDE over the road (RESUME RIDE when paused,
  CONNECT TRAINER without one). It is optional: pedaling for 3 seconds also starts the ride
  (the game sends `arm`, START RIDE sends `start` to the app).
* **MENU** shows the classic screen; the "Ride display" toolbar button, or starting the
  next ride, brings the display back.

## Boss fights

### Summit bosses

Summit bosses fight in minutes-long phases (`BOSS_FIGHT` in `combat.js`), so riders ease in
and out of efforts instead of snapping between 400 W and 140 W. Trainer resistance never
changes.

| Phase | Length | What the rider does | What happens |
|---|---|---|---|
| Attack | 2.5 min | Ride however you like | Normal damage both ways |
| Wind-up | last 15 s of attack | Ease down | Countdown and sound cue |
| Brace | 60 s | Hold at or under 75% FTP | Rider deals no damage; the boss's steady attack stops and one big hit (120 s of its attack) lands at the end. A full brace blocks 75% of it and heals 5% max HP. The first 5 s are grace for trainer lag. |
| Counter | 40 s | Push | Double damage if at least half the brace was held; boss attacks at half strength |

A summit boss repeats attack/brace/counter. Stopping pedaling for 15 s rides away, except
during a brace. A summit fight lasts about 5–9 minutes at a matched level.

### Chapter bosses

Each chapter boss has its own win mechanic (`boss-mechanics.js`, tuning in `BOSS_RULES`), a numbered rule named by `bossRule` in `chapters.js`. Rules 3 and 5 (Old Mother's warm water, Captain Redd's crew) are kept but unused since the game went to five chapters.

**Mini-bosses** (`miniBoss` in `chapters.js`): Gorrath halfway through Chapter 3 and Skarr the Ice Devil halfway through Chapter 4. Each fights with its own rule at 35% of a boss's HP (`BOSS_RULES.miniHP`, about 4–8 minutes) at the level the rider should have by then (`miniBossLevel`). Its story scene (`at: 'mini'`) plays first; the fight is held flat on the route (Gorrath's walls still raise the trainer grade: `boss-grade` with `active`). A win heals fully and plays the `mini-after` scene; a loss means a rematch 2 miles on (`s.minis`). A mini-boss never blocks the chapter boss.
Damage still comes from watts as a share of FTP with crits above 100% FTP; each boss changes
when it lands, what it costs, or what the boss does back. The battle screen always says what
to do next, with a countdown and a sound cue. Every chapter boss enrages after 20 minutes
(its attack grows 1.6×), so fights end. While enraged it flashes orange, like a Turtles in Time
boss: faster as its health drops below 50/30/15/5%, and every 2 minutes it stays enraged
(`enrageLevel` in game.js, speeds in ride-hud.css).

| Ch | Boss | Mechanic (rule) |
|---|---|---|
| 1 | Redd the Bandit | **The chase.** He snatches the vial and sprints off (first at 45 s, then 2 min after you catch him). No damage until you close the gap: over 105% FTP closes it in 10 s, 50–105% slowly.  (rule 1) |
| 2 | Ironhoof (a captive centaur) | **The charge.** Every 3 min, a 3-2-1 warning, then a 12 s window: 8 s over 150% FTP dodges and strikes (40 s of your damage at once); a miss costs 60 s of his attack.  (rule 2) |
| 3 (mini) | Gorrath | **Walls of fire.** 90 s flat, then a 6% wall for 45/60/30 s (the trainer climbs). Damage only on the walls, with crits only above 120% FTP; his attack halves on the flat.  (rule 6) |
| 3 | Sir Callum | **Steady blows.** Watts above 110% FTP are shielded (damage is capped at 110%) and Spindle's dives bounce off. 10 s at 150%+ cracks the shield for 20 s with no cap.  (rule 4) |
| 4 (mini) | Skarr the Ice Devil | **Ice shards.** Damage scales with cadence (none at 70 rpm, full at 100+: spin to keep your legs from freezing). Each volley is called 5 s ahead: 2.5 s under 50% FTP ducks it, otherwise 45 s of his attack. With no cadence data for 10 s, damage falls back to power only.  (rule 7) |
| 4 | Brannoc | **Carry the boulder.** A 7% climb the whole fight. Crits and dives are halved; every 5 min of unbroken pedaling adds +12% damage (up to +48%). Stopping for 5 s resets it.  (rule 8) |
| 5 | Vharrok | **The storm.** Rising (above 66% HP): a 5% climb, full damage at 85%+ FTP, 40% below. Lightning (66–33%): strikes called 5 s ahead, duck under 50% FTP. Exhausted (under 33%): every minute a 15 s window where 150%+ FTP deals triple damage. In any phase, two 3 s surges over 120% FTP within 60 s stagger him: double damage for 20 s (60 s cooldown).  (rule 10) |

Trainer grade: the chapter boss is fought parked at the chapter end, normally flat. Gorrath's
walls, Brannoc's climb and Vharrok's Rising phase send `boss-grade` to the main app, which
applies it (times the trainer difficulty setting) only while parked.

Boss HP and attack per chapter (`BOSS_RULES.hp`, `BOSS_RULES.attack`) are tuned so a rider who
follows the mechanic usually wins first try in about 9–18 minutes, and a rider who ignores it
needs several tries (`npm run simulate:quest`, and `-- --ignore-boss-mechanics` to compare).

## Stamina

Stamina (`stamina.js`) is the reserve for hard riding, modeled on W′. It drains from 90%
FTP, in battles and on climbs alike: slowly up to FTP (a full bar lasts about 10 minutes at
FTP), then faster, adding 1.95% per second for each 100% of FTP above threshold (150% FTP
empties a full bar in about 1.5 minutes and exhausts the rider in about 1 minute). It refills at 0.6% per second at or below 70% FTP
and holds steady between 70% and 90%. Each rider level makes stamina last 2% longer
(drain divided, refill multiplied by `staminaEfficiency(level)` in `progression.js`). Below 25%
the rider is **exhausted** and deals 40% less damage (`staminaDamageMultiplier`). Riders
who stay under FTP never lose any, so casual riders are unaffected. Stamina starts full each
ride. It shows as a bar under the route on the full screen and in the overlay's right column,
under HP.

## FTP (rider profile)

Pedalborne keeps its own FTP in the character save (`rider-profile.js`), separate from
Ride Breakaway's settings. Three ways to set it: type it in; estimate it from weight ×
rider type (1.5 / 2.0 / 2.7 / 3.5 W/kg); or accept the post-ride offer when 95% of the
best 20 minutes is higher than the current FTP. Until set, the game uses 200 W.

## Difficulty and progression

The loop: ride, fight, level up, save and quit. XP is the only reward, and levels are the
only progression: each adds 6% max HP and 2% stamina efficiency. Levels never add damage, so
grinding makes a rider tougher, not stronger.

* Adventure: fixed difficulty per chapter. A chapter's base enemy level follows the Adventure
  miles ridden before it (`BALANCE.levelsPerMile`, about 1 level per 10 miles, the pace a
  typical rider levels at), and enemies climb more levels through the chapter.
* Chapter bosses have a fixed level, the top of the chapter's band (`chapterBossLevel`):
  6, 10, 15, 20, 26. A rider who plays straight through arrives at about
  that level. A rider who keeps losing grinds a few levels in Freeroam and comes back with
  more HP and stamina; the boss stays the same.
* Freeroam, "Scaled to me" (the default): enemies come in at the rider's level minus 0–2
  (`BALANCE.scaledLevelsBelow`), drawn from the highest chapter reached; summit bosses use
  the rider's level. XP grows with enemy level. XP and levels count; chapter miles and
  bosses do not.
* Freeroam, a chosen chapter: that chapter's fixed levels.
* Enemy HP is flat across levels (your watts don't grow either); enemy attack grows 6% per
  level, the same as rider HP. Equal-level fights feel the same in every chapter, and being
  over-leveled means taking the same hits with more HP.
* XP: 1.5 XP per second of riding (`RIDING_XP_PER_SECOND`), plus each win's XP.
* All tuning numbers are in `combat.js` → `BALANCE` and `progression.js`.
* `npm run simulate:quest` plays all five chapters with the real rules for casual,
  typical, strong and interval riders, and lists each mini-boss and chapter boss attempt
  (level, win or loss, HP left). A typical rider takes about 18 hours. `tests/cycle-quest-balance.test.mjs` fails if any of them
  cannot finish, so run the tests after any tuning change.

## Rosters

`chapters.js`: each chapter has 8 monsters of its own and, from Chapter 2 on, 4 of the
previous chapter's 8 carry over (12 per chapter). Every chapter boss and mini-boss, and nearly
every monster, is drawn on its own. Only close cousins are FF6-style recolors (`RECOLORS` in
`monsters.js`): giant scorpion (scorpion), ice troll (troll), obsidian gargoyle (gargoyle), and
the adult brass and silver dragons (adult gold dragon). No human enemies.

| Ch | Monsters (8 new per chapter) |
|---|---|
| 1 | hawk, raven, bat, wolf, giant shark, crab, octopus, merfolk (all drawn) |
| 2 | owlbear, basilisk, boar, scorpion, worg, giant eagle, giant scorpion (+ the ram, drawn) |
| 3 | griffon, harpy, zombie, hill giant, hippogriff, ghast, ogre zombie (+ the cougar, drawn) |
| 4 | troll, mammoth, wraith, saber-toothed tiger, frost giant, winter wolf, ice troll, snow tiger |
| 5 | green dragon wyrmling, hydra, gargoyle, bone devil, adult brass, silver and gold dragons, obsidian gargoyle |

Summit bosses come from a fixed list of 12 (`SUMMIT_BOSSES`).

## Monster art

A monster with `art` in `monsters.js` (`{ file, width, height }`, a pixel PNG in `cycle-quest/`
listed in `assets.js` as `image/png`) shows its sprite in the battle cockpit. Each enemy card
is, top to bottom and centered: sprite, name, HP bar with the HP inside it; monsters without art
show name and bar only. Art is drawn at native size, at most 128 px tall (136 px wide fits three
across in any layout), and shown at 2×. When a window is too short for a 128 px creature at 2×,
every sprite shrinks by the same factor, so relative sizes stay true. Twins in a pack are
lettered (WOLF A, WOLF B). The beta endpoint serves images as bytes, and the autoplay demo
copies them (its "1 wolf / 2 wolves / 3 wolves / Wolf + Jackal + Hawk" buttons preview the art).
So far: Wolf (145×86).

## Workout mode

The third tab on 01 SETUP (ADVENTURE / FREEROAM / WORKOUT). Coach's structured workouts ridden
in the Pedalborne world: no monsters, no summit or chapter bosses, no finds, no story and no
chapter miles. Pedaling earns XP (1.5 a second) and level-ups exactly as anywhere else.

* **Picker.** WORKOUT opens a list: Coach's pick for today on top, then the library (Recovery
  Spin, Aerobic Builder, Tempo, Sweet Spot, VO2; not Coach's test ride). The app builds the
  library from the Coach profile (`breakaway.coach.profile.v1`) with `src/coach-engine.ts`, and
  reads today's pick from the Coach panel itself (`src/quest-coach-bridge.ts`), so it always
  matches Coach, including adaptive-week changes and shortened sessions. On a rest day the card
  says so and any workout can still be ridden. Message: `coach-workouts` (on `ready` and on the
  game's `coach-request`).
* **Control.** STRUCTURED (ERG): the game sends `workout-target` with the interval's target
  watts and the app switches the trainer to a fixed ERG target. GUIDED (SIM): the trainer
  follows the (flat) road and the rider matches the target. Targets use Coach's math (middle of
  the range, 5% grace either side for "in range").
* **FTP: one everywhere.** Battles, workouts and Coach share one FTP. When Coach has an FTP the
  rider set (`breakaway.coach.ftp-known.v1`), it arrives with `coach-workouts` (on `ready`, when
  the game is shown again, and on each workout-list open) and becomes the game's (`s.rider.ftp`).
  Every FTP change made in the game (FTP & WEIGHT, the post-ride FTP offer, the workout list's FTP
  field) is sent as `coach-ftp`, and the app saves it through Coach's own My Setup form
  (`saveCoachFTP`). If Coach refuses (outside 75–550 W, or its setup form won't save), the game
  keeps its own value and says why, until Coach's FTP next changes.
* **Nudge.** In STRUCTURED, Click + / − (or the + and − keys) make every target 5% harder or
  easier (50–150%, saved as `adjust`); the app does not shift gears for those presses. In GUIDED
  the buttons shift gears as usual. When the workout
  ends, or the rider leaves Workout mode, the game sends `watts: null` and the app goes back to
  SIM; leaving Pedalborne restores the rider's own trainer mode and ERG watts.
* **Ride.** An endless flat road. The card in the sky shows the interval, its time left, the
  target (or IN RANGE / PUSH / EASE OFF in guided) and what comes next. The interval chart
  replaces the route profile, the power readout's border shows in/low/high, and the top right
  counts down the whole workout. After the last interval: WORKOUT COMPLETE, a share card, and
  the ride carries on (XP still counts) until SAVE & QUIT.
* **Save.** `s.workoutRun` (plan, control, elapsed, time in range) resumes after a reload. A run
  that no longer validates falls back to Freeroam. The summary lists the workout and % in range.
* Rules: `cycle-quest/quest-workout.js`. Tests: `tests/cycle-quest-workout-mode.test.mjs`.

## Rewards and healing

* Every win pays XP and heals 20% of max HP (`WIN_HEAL_PERCENT`). The victory screen shows
  fight time, enemies, the XP bar and HP restored, and carries on by itself after 8 s
  (CONTINUE, Click + or a key goes now). There are no coins, no shop and no bonus choice.
* Level-ups fully heal.
* Pedaling between fights heals 2% of max HP per minute, 3% at ≤55% FTP.
* Roadside rests every 4–8 miles of exploring heal 25% of max HP (`roadsideFind`).
* Groups: only the first living enemy attacks; the others wait their turn. Two-enemy packs
  have 80% HP each, three-enemy packs 70%.
* Random encounters wait until HP is back to 20%.
* A loss gives no XP and leaves the rider at 50% HP.
* Summit bosses are optional: stop pedaling for 15 s to ride away.
* Constants: `rewards.js` → `HEALING`, `WIN_HEAL_PERCENT`, `ROADSIDE_HEAL_PERCENT`.
* Older saves load fine: coins, bike parts and pending bonus choices are ignored.

## Saves

* SAVE & QUIT (classic screen and Ride display) ends and saves the ride.
* Character: `localStorage['cycle-quest-character-v1']`, saved about every 10 s while
  riding and on every important event.
* Ride and workout history: `localStorage['cycle-quest-history-v1']`, written at most
  once a minute (always on ride end and page close).
* Export/Import save includes both.
* Old saves migrate on load (`save-state.js` → `readCharacter`, `combat-save.js`).

## Cloud saves (save codes)

A rider turns on cloud save and gets a private 12-character code (no account needed).
The game uploads the character and history at most every 2 minutes while riding and
soon after important events; another device loads it by code. Conflicts (two devices)
are detected and the rider chooses which save to keep. The server stores only a SHA-256
hash of the code.

Setup, once:
1. Run `database/cycle-quest-cloud-saves.sql` in the Supabase SQL editor.
2. In Vercel project settings → Environment Variables, add `SUPABASE_URL` (the project
   URL) and `SUPABASE_SERVICE_ROLE_KEY` (Supabase → Project Settings → API → service_role).
   The service role key must stay server-side; never prefix it with `VITE_`.
3. Redeploy. Until then the Cloud save dialog says cloud saves are not set up.

## Performance notes

Screen writes are skipped when values have not changed, and the elevation profile SVG
is rebuilt only when the route window, size, rider marker or overlays change.

## Autoplay demo

`public/cq-autoplay/` is a password-free autoplay preview. Only `index.html` and
`autoplay.js` are hand-written; everything else is generated from `cycle-quest/` by
`scripts/build-quest-demo.mjs` during `npm run build` and `npm test`, and is git-ignored.
Note: the demo serves the full game code without the beta password.

## Development

* `npm run format:quest` / `npm run lint:quest`: Prettier for Pedalborne code.
* `npm test`: all tests (Pedalborne tests are `tests/cycle-quest*.test.mjs`).

## Title screen and save slots

Pedalborne opens on a title screen (`title-ui.js`): CONTINUE (the last game, shown only when
one exists), NEW GAME and LOAD GAME, over three save slots (`save-slots.js`), like Spindlkin's.
The game keeps playing from its usual keys (`cycle-quest-character-v1` and the cloud config);
the active slot mirrors them every 30 s and on page close. New Game picks a slot (a full slot
asks first and is backed up) and the adventure starts. Load swaps a slot into the live keys and reloads once. Slots can't change
during a ride. Ride history is shared by every slot. The first run turns the existing
character into Slot 1. The title screen can be reopened from the Character menu.

## Story and dialogue

A new game opens with a prologue crawl (`intro.js`, words in `story-text.js` → `STORY_INTRO`):
when the first ride of Chapter 1 starts, the text scrolls up over the coast at night while the
rider pedals and stops when they stop ("PEDAL TO READ ON"). The route is held flat until it ends
(about a minute and a half, with the Largo playing) or the rider presses SKIP, Enter or Escape; it plays once (`story.seen['0-intro']`)
and The Fallen Courier follows.

Tips and the manual (`tips.js`, `manual.js`, words in `guide-text.js`). The first time a
mechanic comes up in a ride, a tip box explains it over the battlefield: watts as damage, crits,
stamina, HP, the victory screen, and each boss phase (phases, wind-up, brace, counter,
enrage). The fight is frozen while it is up; it closes after 12 seconds, with Click + (the app
does not shift a gear for that press), Enter, Escape or a tap. Each tip shows once per save
(`s.tips.seen`); the Tips switch on 01 SETUP turns them off on this device. The MANUAL (title
screen, no devices needed, and 01 SETUP) has one page per section of `MANUAL`.

The story text lives in `story-text.js` (generated from the story outline; edit freely) and its
pacing in `story.js` (`STORY_TIMING`). Story plays only in Adventure; nothing in it pauses the
trainer or the ride.

* **Scenes** play when the rider reaches them: the chapter opening at mile 0 and scenes spread
  through the chapter (`share`), plus a few fixed-mile beats (Chapter 1's early road, and
  Spindle joining at Chapter 2, mile 12). The boss scene plays at the chapter end, before the
  warmup choice; the after-boss scene (and, after Chapter 5, the ending) once the victory
  screen closes. Mini-bosses have a scene before the fight and one after it.
* The story was folded from ten chapters into five: 1 the Saltmarch coast and Redd; 2 the Emberwood,
  Spindle, the Ashfall Flats and Ironhoof; 3 the Serpent River, Gorrath's pact, and Sir Callum in
  the canyon; 4 the highlands, the knights, Skarr the Ice Devil, and Brannoc at the pass;
  5 Dragonmire, the King, the empty tower and Vharrok. A scene stays up for at least 25 s or reading time (3 words a second),
  or until KEEP RIDING; random encounters wait while it is open. Some scenes offer two
  choices: they only change the words that follow and are saved in `story.choices`.
* **Quiet-stretch lines** appear every 150–240 s of pedaling while exploring, from four bands
  that follow the chapter's quarters. Once Spindle has joined, every third line is his.
* **Downhill lines** play every 40 s while the grade is -3% or steeper, where no battles start.
* Lines cycle through their whole list before repeating. Saves from before the story system
  skip the scenes behind them and start with the next one.
* Shown in the ride display's story box over the road profile (title, two short lines,
  choices) and in full on the classic screen's event panel.
* Chapter bosses go by their story names (`bossName` in `chapters.js`): SIR CALLUM, not
  ANIMATED ARMOR.

## Spindle the raven

The one companion (`companion.js`). Joins at Chapter 2, mile 12. About every 8–12 minutes of
riding between battles it brings something shiny (XP), sometimes a healing potion (up to 3; heals 30%), now
and then a silver trinket. In every battle it dives about every 10 s for one second of the
rider's current damage. A potion is drunk automatically below 25% HP in battle, or from the
Character screen between rides.

## 3/4 battle view (test build)

Battles draw a 320 × 120 native-pixel battlefield across the top of the ride display, like
Final Fantasy 6, with the readouts (header, POWER, prompt, HEART RATE, HP and stamina) in the
lower third (`hudField` in `game.js`, `.cq-fld` in `ride-hud.css`). One field pixel is the
largest whole number of screen pixels at which the field fits, so the art stays crisp.

* The rider is Spindlkin's cyclist (`drawCyclist` in `road-view.js`, 34 × 32 field px) in the
  48 × 40 rider space on the left, facing right, pedaling at the rider's cadence.
* Enemies stand on the right at their `size` from `monsters.js`: their art when it exists
  (the bat), otherwise a black box with their name and size. Bosses without a size get
  128 × 96, other monsters 48 × 48.
* Slots (center x, feet y): one enemy at (225, 104), or feet at 113 when taller than 80 px (room for its HP bar);
  two at (196, 106) and (268, 68); three at (192, 83), (269, 56) and (269, 110). A fallen
  enemy leaves its slot empty. The enemy being fought has a blinking gold marker.
* Monsters with `flies` bob 2 px over a shadow, each out of step with the others.
* Chapter battlefield art (`BATTLE_BACKGROUNDS` in `game.js`, 320 × 120) sits behind the fight,
  repeated sideways on wider screens, with its sky colour above. Chapter 1 has the coast;
  other chapters keep the plain sky and grass until their art exists.
* Damage numbers use the Silkscreen pixel font at 16 field px (crits larger and flashing gold
  and orange), start at the middle of the active enemy, and the enemy flashes white when hit.

## Road view (Spindlkin road)

While exploring, the ride display's big box draws Spindlkin's side-view pixel road with the
rider (`road-view.js`, ported from `anthonyaccinelli/pedalkin` `src/spindlkin-road-renderer.ts`,
art copied to `cycle-quest/road/<setting>/`). It follows the route's real elevation, colours
the ground by grade and moves at the rider's speed between telemetry updates (30 fps, whole
screen pixels per world pixel, cropped with the road about 78% of the way down). Settings per
chapter (`CHAPTER_BIOMES`): 1 coast; 2 and 5 forest; 3, 4, 6 and 9 desert; 7, 8 and 10
mountain. Chapters 5, 6, 9 and 10 borrow the closest set until their own art exists.

CADENCE and SPEED are gone from the road layout; the lower right shows the whole route's
elevation. Every ride profile (the route box, the classic profile and the always-on-top
overlay) uses Spindlkin's grade colours (downhill, 0–1%, 1–4%, 4–8%, 8–12%, 12%+; downhill and
flat in the setting's colours) and Spindlkin's climb zoom: a categorized climb (length ×
average grade: Cat 4 ≥ 8,000 up to HC ≥ 80,000) zooms in 1.5 miles before it starts
("CAT 4 CLIMB IN 0.5 MI") and while on it ("0.83 MI LEFT · ETA 3 MIN"), then zooms back out.


## Bestiary and ride card

`bestiary.js`: one card per creature (every roster monster, both mini-bosses, the five
chapter bosses and the summit bosses), each with a line of lore (`LORE`, edit freely). The
first win against a creature unlocks its card and the victory message says
`NEW IN THE BESTIARY: …`. Cards keep wins, best watts in a fight against it (`battle.peak`) and
the date of the first win, saved as `s.bestiary`. Character menu → **Bestiary**. Creatures not
yet beaten show as a dark silhouette; undrawn ones show a blank card until their art arrives.
The older stats table is now **Enemy stats & credits**.

`ride-card.js`: at the end of a ride the summary shows a 1080 × 1350 PNG card (Instagram and
Strava friendly): the ride's biggest win (chapter boss > mini-boss > summit boss > toughest
monster, `defeatRank`) drawn on the chapter's battle background, its peak watts, six ride
numbers and the Bestiary count. Workout rides lead with the workout and % in range. The card
is the image sent to the host summary, saved to Ride highlights, downloadable, and shareable
through the phone share sheet where the browser supports it.

## Inns, techs, party and rumors

`inns.js`: each chapter has an inn about every 12 miles and one a mile before the chapter boss
(names in `INN_NAMES`). Riding past an inn heals fully, saves your place (`s.inn`) and passes
on a rumor. Falling to 0 HP in Adventure wakes you at the last inn at full HP; the miles since
are ridden again (the game sends the host `route-seek`, which moves the route without touching
the ride recording). XP from riding is kept. Freeroam falls still leave you at half HP.

`techs.js`: levels unlock techs set off by how you ride (Power Strike 3, Spin Slash 6, Steady
Guard 9, Break 12, Second Wind 16, Climber's Crush 20, Counter 25, Finisher 30). Crits unlock at
3, the stagger bar at 12, heavy hits at 25 (`techUnlocks`). The level-up screen announces new
techs. The party: Maren (healer) joins at `2-the-apprentice`, Dame Tamsin (knight) at
`4-a-knight-s-thanks`. Maren heals 15% (20% riding steady) when HP drops under 40%, every 90 s
at most; Tamsin takes 20% of every hit and half of a heavy hit. Dual techs: Maren's Mend,
Iron Wall, Shield Charge. Both stand on the battlefield (art: `PARTY_ART` in game.js).

`rumors.js`: seven rumors, told as a note 30 s into a ride, on signposts every 8 miles and as
tavern talk at inns. Each hints at a secret found by riding (a 5-day streak, 150% FTP for 60 s,
110 rpm for 60 s, an hour non-stop, Chapter 1's steepest climb, 300% FTP for 10 s, a ride
before 7 a.m.). A secret pays half a level of XP and appears on the Bestiary's Secrets page.

## Coins, market, bag and party HP

`market.js`. After a win you choose: **heal** the party 20% (Click −) or take the win's
**coins** (Click +, 0.6 coins per XP). Pedaling keeps the suggestion (heal under 60% HP, else
coins); stopping for 2 s switches; the screen closes itself after 10 s.

Bike upgrades: frame (+HP), saddle (−stamina drain), wheels (+damage), tires (−damage taken) in
five tiers: bronze, silver, gold, mithral, carbon dragonbone (+5/10/16/23/30%; tires
4/8/12/17/22%). Everything is for sale from the start; prices (500 / 5K / 15K / 30K / 52K a
part) keep each tier out of reach until about its chapter for a typical rider
(`scripts/simulate-balance.mjs`). Maren and Dame Tamsin can have frames and tires (60% price).

Items stack without limit: potions S/M/L (25/50/100% HP), tonics S/M/L (25/50/100% stamina),
revive potion, auto revive, elixir, whetstone (+25% damage this fight), smoke bomb (escape a
random fight), repel bell (no random fights for 2 miles), tent (camp: a fall wakes you here).
The party uses potions, tonics and revives by itself when anyone is under 30% (you first).

The market opens before and after a ride (Character → Market, or the ride summary) and for
45 s after you reach an inn. Mid-ride, holding Click + for 3 s (a badge fills) opens the
market at an inn, else the bag; the game asks the app to undo the press's shift
(`click-hold`). While a menu is open the Click navigates (− down, + pick) instead of shifting.
Keyboard: B bag, M market, arrows, Enter, Escape.

Party HP: Maren has 60% and Tamsin 90% of your base HP (plus frames). Tamsin takes 20% of every
hit (half of a heavy hit), Maren 10%. A fallen companion stops helping until revived, an inn,
a level-up, or the end of a won fight (back at 10%). You falling ends the fight regardless.

More coins: Spindle's shiny finds are coins again ((25 + 25 × chapter) × 1–2; a trinket adds
150 × chapter coins to its XP), coin purses lie on the road every 3–7 miles
(`coinPurseFind`: (20 + 4 × level) × 1–2), and Workout mode pays each interval as it ends
(`intervalCoins`: minutes × (20 + 2 × level) × the target's share of FTP × the share held in
range) plus a 20% bonus for finishing the workout, in Structured and Guided alike.

## Endless play: Freeroam, World Tiers, the Spire, masterwork, Renown

`cycle-quest/endgame.js` (rules) and `market.js` (masterwork), wired in `game.js`. Modeled on
Diablo 4's world tiers, Pit and Paragon, without loot.

The split: **tiers raise enemy level** (attack grows 6% a level, the same as rider HP), so
levels answer them and grinding alone climbs tiers forever. **Spire floors raise enemy HP**,
and damage is watts, so floors answer to watts and wheels: the best floor is a fitness number.
Renown never adds damage, to keep that true.

- **World Tiers.** Clearing Chapter 5 sets `s.endgame.tier = 2`. Freeroam's ENEMIES picker
  lists TIER II up to the highest unlocked (`s.freeroamTier`). Tier t: enemies at Chapter 5's
  top level + 3(t − 1) (− 0 to 2), rosters from all five chapters, battle XP × (1 + 0.15(t − 1))
  and coins × (1 + 0.2(t − 1)). Ten miles at your highest tier (`s.endgame.gateMiles`) brings
  its guardian (Chapter 5's boss at the tier's top level + 2, `battle.gate`); a win opens the
  next tier, a loss brings it back 5 miles on. Levels go to about 2,500 now (`MAX_XP` 1e9):
  Tier 100 wants about level 320, a few thousand hours.
- **Freeroam without the story.** "Scaled to me" draws each fight from all five chapters'
  rosters, and the picker lists every chapter from the start, so riders who skip Adventure
  still meet every monster. (Maren, Tamsin and Spindle still join through the story.)
- **The Spire.** Open from level 1, no story needed. Character → The Spire picks a floor (the highest opened, −5, −10, 1). A run
  loads an endless climbing route, heals the party, and starts a 20-minute clock on ride
  time (`s.spireRun`). Four fights 10 s apart, then an alpha guardian (summit-style fight).
  Enemies: your level + 1 per 5 floors, HP × (1 + 0.07(floor − 1)), roster by floor
  (chapters in turn). Guardian down with 8+ min left opens +3 floors, 5+ min +2, else +1
  (`s.spire.open`); `s.spire.best` is the best floor cleared. Pays 2 + floor/5 Dragonbone
  Shards (`s.shards`). Falling, the clock, or riding away from the guardian ends the run; the
  floor stays open. The run's average watts (`spireRun.watts`) are kept for the leaderboard.
- **Masterwork.** A CARBON DRAGONBONE part shows MASTERWORK in its market list: 12 ranks,
  4 + 2r shards each (party parts 60%), +2%/rank frame and wheels, +1%/rank saddle and tires,
  plus +3/+2 at ranks 4, 8, 12 (`partBonus` includes it).
- **Renown.** Character → Renown: a point a level past 40 for Vigor (+1% max HP, no cap),
  Second Wind (−1% stamina drain), Fortune (+2% coins), Alchemy (+2% potion healing), 25 max
  each. Reset is free.

### Ramp test and the Spire leaderboard

- **Ramp FTP Test** (Coach's workout list, `rampTest()` in `src/coach-engine.ts`): 5 min easy,
  then 1-minute steps from 50% FTP up 6% a minute (25 steps) until the rider can't hold it;
  FTP = 75% of the best minute. It counts once the rider is past the warm-up and 5 steps.
  Results go to `breakaway.coach.ftp-tests.v1` and Coach offers the new FTP. Coach's history
  page also keeps 95% of the best 20 minutes in `breakaway.coach.ftp-estimate.v1`.
- **Leaderboard** (Character → Leaderboard, `api/_quest-board.js`, table from
  `database/cycle-quest-leaderboard.sql`). Ride Breakaway has no sign-in, so riders are known
  by their cloud-save code (hashed, like cloud saves) and a name they pick. On a cleared floor
  the game posts the floor, the run's average watts and length, its Pedalborne FTP, and the
  Coach tests and estimate from this browser. The server keeps the run off the board unless:
  a ramp test from the last 8 weeks exists; the run's FTP is at least 95% of the board FTP
  (the higher of the test and the 20-minute estimate); the run averaged no more than 115% of
  that FTP; and the floor is at most 3 above the rider's posted best. GET
  `?board=top` returns the top 50. Everything is client-reported, so this stops the easy ways
  to cheat, not a determined cheater.

## Party preview (no networking yet)

Character → Party preview (or `?party=preview`) adds two computer-ridden teammates, Kiki
(level 18, 230 W FTP) and Bruno (level 31, 310 W). Each is a rider like you, as if from their
own save: their own level and HP, and damage from their effort against their own FTP, at
your FTP's scale (`mateDamagePerSecond`). Maren and Dame Tamsin stay home in a party: no
healing or tanking. A party fight scales enemy HP and damage by the riders who start it
(`partyScaleFight`) and shares every hit evenly among riders still up, so each rider faces
the fight they would solo. Any rider who goes down (you included) sits the fight out and
gets back on at 25% HP if the party wins; a Revive Potion in your bag brings you back at 50%
mid-fight. The fight is lost only when all three riders are down. The battle readout shows your damage,
the party's, and your share of the hits.

On the road (game.js `partyTick`, `BAND`, `SPRINT`):

- **The band.** Riders ride their own speed; gaps are free up to 150 m. Past that the rider
  behind gets 1% per 10 m over (max +30%, the leader is never slowed); past 600 m they bridge.
  Random fights wait until everyone is inside 150 m, and a fight regroups the party.
- **Segments.** Categorized climbs are KOM segments; a 400 m sprint comes every 2.5 miles
  (from mile 1). The band is off inside them. At the line, times come from the gaps gained
  since the start; the winner wears the polka-dot (white/red) or sprint (lime) kit for the
  rest of the ride. Then the band regroups the party harder for a minute.
- **Speeds are "handicap".** A teammate's speed follows their effort against their own FTP
  (`mateEffortShare`: a wobble, Kiki strong in sprints, Bruno on climbs, and attacks), and
  their watts show the same effort. The party panel shows watts and gaps; teammates are drawn
  at their real gap (1 px a metre), with an edge arrow when off screen.
- `window.cqParty` (preview only) exposes the gaps for trying splits from the console.

### Decided for real party mode (Dec 8)

- **Co-op story:** the host's story runs the ride (chapter, miles, scenes, choices) and only
  the host's story advances. Guests keep the XP, coins, Bestiary entries and items they earn.
- **Maren and Dame Tamsin** join co-op story rides as in the host's save, keeping their
  support jobs (Maren heals any rider, Tamsin shares hits). Fights scale with the human
  riders only. They stay out of Freeroam, World Tiers and the Spire: those are 3-rider
  parties, as in the preview.
- **Any rider can go down** without ending the fight; it ends only when all three are down.

### Real parties (Dec 12)

Character menu → **Party**: host a party (a 4-letter code) or join one with a code. Up to three
riders; set it up before riding (a new route ends a ride in progress).

- **Transport** (`party-transport.js`): in the app, Supabase Realtime (presence for members,
  broadcast for messages; `src/quest-party.ts`). The game on its own uses BroadcastChannel
  between tabs. A join fails if no host answers in 4 s or the party is full.
- **Who decides** (`party-net.js`): each game sends its rider 4×/s (watts, cadence, HP, route
  metres, speed). The host's game owns the story and route (`place`, 1×/s, the route on join),
  every fight (`fight`, 4×/s and once at the end: battle, each rider's HP, who is down) and the
  segment jerseys. Guests ride the host's route and show its scenes read-only (the host makes
  the choices); their own fights, scenes and chapter miles are off.
- **Guests keep what they earn**: XP, coins, items, Bestiary come from the host's fights
  through the normal `finish()`. Their own story place (chapter, miles, route, scenes seen…,
  `PLACE_KEYS`) is set aside on join, saved untouched throughout, and put back on leave (when
  the ride stops).
- **The band** is real: the rider behind gets a faster route in the app (`party-boost`, route
  distance only; the odometer stays real) and bridges with `route-seek` past 600 m.
- **Leaving**: a guest leaving drops out; the host leaving ends the party for everyone. A rider
  silent for 6 s leaves the fight and the road.
- Not yet: Maren and Tamsin in party rides, guests voting on story choices, a guest's techs
  (crit/stagger/heavy knockback) beyond their watts, a host hand-off.

## Ironhoof's debt (Chapter 3)

Ironhoof is a captive centaur, chained by an iron collar to the King's prison wagon and forced
to fight in Chapter 2 ("Forgive me, rider. The chains choose for me."). Beating him breaks the
collar; he swears to repay the life (`2-the-broken-cage`). Monster id `ironhoof`
(was `draft-horse`; old saves are moved over on load).

He pays it in Chapter 3 (`ironhoofRescue` in game.js, `RESCUE`): the first time Sir Callum
is down to 25% HP, the King's mages pour everything into one blow, THE KING'S JUDGMENT. An
8 s countdown that nothing can stop, then a 4 s strike drives the rider to 1 HP (never 0;
no potions are used). Then Ironhoof charges in from the left and finishes the armor over
5 s. It counts as the rider's win, with a full heal; `3-iron-repaid` plays before
`3-rest-warden`. Once per save (`storyFor(s).repaid`). Losing before 25% is an ordinary
loss and rematch.

## Effort visuals (Dec 9)

- Tires: black under 90% of FTP, orange from 90%, red from 150% (watts averaged over about 3 s).
- Red zone (`cycle-quest/red-zone.js`): after 3 s at 150% of FTP or more (raw watts, a dip under
  1 s doesn't reset it), fire, explosions and lightning land on the enemies and the rider glows.
  Looks only, no extra damage. Battlefield only; off with reduced motion.

## Biomes (Dec 9)

The road rides through seven biomes in story order: coast → forest → plains → red rock river →
high desert → snow-capped mountains → dragon's lair (`BIOMES` in `cycle-quest/road-view.js`).

| Chapter | Biomes | Art now |
| --- | --- | --- |
| 1 · Coastal Beginnings | coast | coast |
| 2 · Emberwood to the Ashfall Flats | forest → plains | forest; plains borrows forest without the near pines |
| 3 · Serpent River Country | redrock | borrows desert |
| 4 · Highlands to the Frostcrown | highdesert → mountain | highdesert borrows desert without the mid mesas; mountain |
| 5 · Dragonmire | dragonlair | borrows mountain |

- **Mid-chapter switch:** two-biome chapters change at the chapter midpoint (where the mini-boss
  waits); other routes change at their own midpoint, endless routes keep the first biome.
- **Blending (ported from Spindlkin):** the backdrops dither together over 240 m; the road,
  verge, ground colours and props hand over across 80 m.
- **New art:** put it in `cycle-quest/road/<biome>/` with the usual file names, add the folder
  to `ROAD_MANIFEST`, and set that biome's `art` to it.

## Battle effects (Dec 9)

Sprite effects from the bought packs (Pixel Battle Effects Complete and Pixel Christmas
Effects; license: use in games, not redistribution as assets). The sheets used are copied to
`cycle-quest/fx/`; `cycle-quest/fx-sheets.js` lists each one's frame size, count, fps and anchor
(from the packs' JSON). `cycle-quest/battle-fx.js` plays them on the battlefield's 320 × 120
effects canvas.

| Moment | Effect |
| --- | --- |
| Hit / crit / big crit (≥ +50%) | steel hit · gold crit · fire crit |
| Spindle's dive | steel claw |
| Shielded enemy | frost hit |
| Heavy blow on you · Tamsin's share | steel cleave on you · gold barrier on her |
| Shield charge | gold shockwave on the enemy |
| Maren's healing | green heal on you (at most every 1.5 s) |
| Potion · tonic · revive · elixir | blue heal · gold mana · gold revive · revive on everyone |
| Level up | gold level-up on you |
| Enemy defeated | one at random, sometimes two: dust smoke, fire blast, fire debris, fire chain, arcane plasma, gold shockwave |
| Tires red (150% FTP, averaged) | a fire projectile on each wheel hub, trail streaming back (battlefield and road) |
| Red zone (3 s at 150% FTP) | fire aura on you; every enemy burns, yellow thunder on each every 1.6 s, fire blasts |
| December | big crits become the festive tree star; Spindle throws snowballs |

Effects scale ×2 on targets 80 px or taller (bosses). Off with reduced motion.

### Road camera zoom (Dec 22)

The explore road zooms with the terrain (`ROAD_ZOOM` in `road-view.js`, placed by `placeRoad()` in `game.js`):

- **Flats and small climbs: 200%.** Every art pixel is an even 2 × 2 block. The road sits a little lower than the full view so more sky shows, and the rider slides left so more road shows ahead.
- **Categorized climbs: 100%**, the full view, from 150 m before the foot to 60 m past the top.
- **Descents: 300%**, for speed. Only real descents count (`findDescents`: -3% or steeper averaged over at least 300 m, allowing 100 m of rise), so rolling dips don't bob the camera. At 300% the rider sits 16% across the screen.
- Moves ease in and out in log space, about 4.5 s between 200% and 100% and 2.6 s between 200% and 300%. After a fight, menu or jump along the route, the zoom snaps to its target.
- Only the canvases and the sky picture are resized with CSS; the renderer still draws its 640 × 240 world. The handheld overlay is not zoomed.
