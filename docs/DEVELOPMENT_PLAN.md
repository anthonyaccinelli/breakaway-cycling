# Pedalkin Development Plan

Last updated: 2026-11-04

> Product decisions and roadmap. This document records approved *design direction*, not a claim that features are implemented or tested. Keep hardware-affecting changes on preview branches until validated.

## November 7, 2026 — Base game first, expansions later

**Current release scope:** 160 distinct, fully illustrated Spindlkin, with **40 per biome** across **Coast, Forest, Mountain and Desert**. Forest is the current starting implementation; completion of the other three biome catalogues and all 160 final art assets is future work, **not yet delivered**.

**Deferred until every one of the 160 base species has finished art and implementation:**
- Corrupted Rides, corrupted creature ambushes and corruption challenges
- Purification encounters and permanently Purified creature variants, titles and badges
- All Corrupted/Purified UI, visual effects and collection copy

**Implementation policy:** Keep existing corruption, purification, recovery and cosmetic code plus player save data in the repository. The feature flag in src/spindlkin-expansion-flags.ts disables the entire expansion, not merely its labels; public URLs and browser preferences cannot override it. The base game must not instantiate the corruption controller, run its distance lottery or write into the dormant expansion's local storage. Existing Purified metadata remains stored but is presented as ordinary species collection data. Existing gameplay—ride recording, tames, eggs, Buddy XP and alternate-color variants—remains intact.

When all 160 creatures are complete, separately plan and approve the expansion. Re-enablement requires new code review, updated browser tests and deliberate release approval; it is not a hidden user setting.

## Approved direction

Pedalkin is an indoor-cycling creature collector designed to make Zone 2 rides engaging without distracting the rider or compromising recorded activities.

### Official biomes (approved 2026-11-04)

Pedalkin has **four official biomes**:

1. **Coast** — planned; shorelines, tide pools, sea cliffs, and coastal wildlife.
2. **Forest** — playable today as **Pine Forest**; retain existing species, saves, and progression.
3. **Mountain** — planned; alpine slopes, rocky summits, and high-elevation wildlife.
4. **Desert** — planned; dunes, canyons, drylands, and desert wildlife.

Each biome will eventually feature **40 unique species** with the approved **30 wild / 10 egg-exclusive** split and the same **19 Common / 13 Uncommon / 6 Rare / 2 Mystic** total distribution. Four completed biomes therefore mean **160 species total** (120 wild and 40 egg-exclusive). The other three are **design commitments**, not yet playable or populated. The release order beyond the existing Forest biome is still undecided. Retain the existing `pine-forest` identity internally for compatibility; Forest is the player-facing biome family.

### Biome collection: 40 species, including 10 egg-exclusive

**Confirmed decision (2026-11-04): each biome contains 40 collectible Pedalkin species:**
- **30 wild-only species** obtainable through riding encounters.
- **10 egg-exclusive species** obtainable **only by hatching eggs**, never by ordinary wild encounter rolls.

**Confirmed gameplay loop and rarity composition (2026-11-04):**
- Main loop: ride → encounter wild Pedalkin → complete taming mini-game → equip as Buddy → earn Friendship XP through riding. Special-color variants are collectible appearances, **not** guaranteed evolutions from Friendship XP.
- Eggs are occasional secondary exploration discoveries: ride → discover egg → choose it in the same Buddy slot → earn incubation XP by qualifying pedaling → automatically hatch into a creature that remains the active Buddy. **No post-hatch taming mini-game or failure roll.**
- Every biome has **30 wild species**: **15 Common, 10 Uncommon, 4 Rare, 1 Mystic**.
- Every biome has **10 egg-exclusive species**: **4 Common, 3 Uncommon, 2 Rare, 1 Mystic**.
- **Total for every biome: 19 Common, 13 Uncommon, 6 Rare, 2 Mystic = 40 species.**
- Rarity here describes **species classification**, not the precise probabilities of encountering or finding them. Tune appearance weights and egg discovery rates separately. "Common" wild species should generally be encountered on ordinary rides, but not each of the 15 species on every ride.
- Preserve the 40-species total and stable IDs across biome expansions, as well as separate wild/egg acquisition methods in Pedaldex.

| Rarity | Wild-tameable species | Egg-exclusive species | Total species per biome |
|---|---:|---:|---:|
| Common | 15 | 4 | **19** |
| Uncommon | 10 | 3 | **13** |
| Rare | 4 | 2 | **6** |
| Mystic | 1 | 1 | **2** |
| **Total** | **30** | **10** | **40** |

**Implementation follow-up:** Normalize any existing `extremely rare` code/category to the player-facing **Mystic** classification without breaking legacy saved species/IDs. The current live Pine Forest catalogue and weighted selectors must be audited against this newly approved 15/10/4/1 wild and 4/3/2/1 egg composition before claiming gameplay matches the plan.

- The Pedaldex counts all 40 species toward biome completion.
- Egg species belong to their originating biome; additional biomes each have their own egg-exclusive catalogue.
- Incubation progress is based on **qualifying active pedaling time**, accumulated across rides; no high-power effort is required.
- Egg incubation XP is **separate** from existing buddy Friendship XP (do not subtract buddy rewards).
- One selected egg incubates at a time (initial proposed UI); progress and owned eggs persist across reloads and rides.
- Hatch events must not stop the ride, alter FTMS resistance, or interfere with TCX/ride recording.
- Duplicate hatches can award Friendship XP; exact compatibility with rarity and alternate-color variants needs tests.

**Initial proposed egg-tier allocation (balance targets, not final tuning):**

| Egg tier | Egg-exclusive species | Qualifying riding time | Incubation XP at 1 XP/s |
|---|---:|---:|---:|
| Woodland | 4 | 15 minutes | 900 |
| Mossy | 3 | 45 minutes | 2,700 |
| Ancient | 2 | 90 minutes | 5,400 |
| Mystic | 1 | 180 minutes | 10,800 |
| **Total** | **10** | | |

Discovery can be tied to dynamic forest environments (e.g. nests/clearings). Incubation and hatch rewards must respect real-vs-test-ride isolation. Consider a configurable alternate-color hatch probability (5% is only an initial proposal).

**Migration constraint:** Audit the current live Pine Forest catalogue, which began with 14 wild entries and later gained ten provisional egg species. Complete it to 40 using the confirmed 15/10/4/1 wild and 4/3/2/1 egg breakdown; keep existing stable IDs and saved collections intact. Ensure the wild selector filters out egg-only species and that preview/showcase modes do not unintentionally make egg-only species wild.

## Other selected improvements (2026-11-04)

1. **Adaptive encounter frequency:** scale natural-encounter pacing to ride length. Initial planning targets: 3–5 per 5 mi, 8–12 per 20 mi, 15–20 per 40 mi; tune against real ride telemetry rather than promising exact counts.
2. **Dynamic forest environments:** visual sections such as clearings, streams, foggy forest and dusk/night; optionally influence creature/egg discovery.
3. **Special color variants:** collectible variants, tracked in the Pedaldex; no changes to exertion requirements.
4. **Integrated elevation landscape:** remove opaque dark fill above route profile, retain Illustrator geometry and elevation grades; implement scrolling 5-mile viewport where approved.
5. **Animated Tame Gauge feedback:** smooth effort indicator, target motion and subtle Trust feedback; maintain synchronized target evaluation.
6. **Continuous local ride autosave:** checkpoint full real ride samples and relevant session state in IndexedDB for recovery.
7. **Ride recovery and export verification:** restore/finalize interrupted rides; verify that valid TCX is generated before clearing checkpoints; never claim browser download is complete without a check.

## Suggested order (not yet approved as implementation sequence)

**Reliability:** Autosave + ride recovery/export validation.

**Core pacing/UI:** Adaptive encounters, elevation landscape, animated Tame Gauge.

**Collecting and exploration:** 40-species catalog, ten egg-exclusive species, egg discovery/incubation, variants and dynamic forest environments.

## Acceptance tests for eggs

- Wild encounter selection never yields any of the ten egg-exclusive species.
- Biome catalogue has exactly 40 distinct stable species IDs: 30 wild and 10 egg-exclusive, with exact rarity counts of 19 Common, 13 Uncommon, 6 Rare, and 2 Mystic.
- Egg XP accrues only for qualifying live riding (power, cadence-only and speed-only where supported); pause/stale signal/disconnect yields no progress.
- Simulated/test rides never generate permanent eggs, species, Friendship XP or incubation XP.
- Incubation progress survives reload, browser close and subsequent rides.
- Egg hatching once does not award duplicate species or rewards from repeated ticks.
- Duplicate egg species and special color variants maintain correct collection counts.
- Hatching while a ride is active leaves FTMS control, elapsed time, and TCX trackpoints unaffected.
- Autosave/recovery works across both mid-encounter and mid-hatch interruptions.
- The Pedaldex correctly displays 40 species and locked egg slots in a 1920×1080-constrained layout.

## Source of truth

Repository: https://github.com/anthonyaccinelli/pedalkin

Implementation status must be verified against the current `main` commit and any open PRs before changes are merged. This roadmap does not authorize pushing untested gameplay to production.
