# Pedalkin Development Plan

Last updated: 2026-11-04

> Product decisions and roadmap. This document records approved *design direction*, not a claim that features are implemented or tested. Keep hardware-affecting changes on preview branches until validated.

## Approved direction

Pedalkin is an indoor-cycling creature collector designed to make Zone 2 rides engaging without distracting the rider or compromising recorded activities.

### Biome collection: 40 species, including 10 egg-exclusive

**Confirmed decision (2026-11-04): each biome contains 40 collectible Pedalkin species:**
- **30 wild-only species** obtainable through riding encounters.
- **10 egg-exclusive species** obtainable **only by hatching eggs**, never by ordinary wild encounter rolls.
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

**Migration constraint:** Existing Pine Forest catalogue currently contains 14 entries, not the final 40. When growing it to 40, assign 30 to wild and 10 to egg-only; keep existing stable IDs and saved collections intact. Ensure the wild selector filters out egg-only species and that preview/showcase modes do not unintentionally make egg-only species wild.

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
- Biome catalogue has exactly 40 distinct stable species IDs: 30 wild and 10 egg-exclusive.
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
