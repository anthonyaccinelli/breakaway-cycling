# One Spindlkin Development & Release Flow

This is the source of truth for every Spindlkin coding chat or agent. Product name: **Spindlkin**. GitHub repo: **anthonyaccinelli/pedalkin**.

## Three environments, no ambiguity

| Purpose | Git branch | Destination |
|---|---|---|
| Public/approved | `main` | Current production Vercel domain |
| Combined beta candidate | `integration/spindlkin-next` | [Stable integration preview](https://pedalkin-preview-git-integration-s-1e93c9-anthonyaccinelli-6378.vercel.app/) |
| One isolated task | `feature/*` / `fix/*` branched **from integration** | Short-lived PR into integration |

Every coding session starts by fetching **current** integration and production SHAs, checking open PRs, and reading [Release Queue #37](https://github.com/anthonyaccinelli/pedalkin/issues/37). This is mandatory even if the prior chat says a fix was made.

## Every task (default)

1. **Preflight:** confirm correct repository, current integration SHA, deployed preview SHA, active PRs, relevant past regression tests, and any physical QA failures.
2. **Branch:** create `feature/<short-purpose>` or `fix/<short-purpose>` from current `integration/spindlkin-next`. Never start from a stale preview or make a fix on only an isolated branch and call it integrated.
3. **Implement:** smallest isolated change; preserve Illustrator 1920×1080 and 1600×170 artboards, uploaded creature PNG bytes, saved collections/eggs/buddy/XP, ride history, telemetry, trainer controls and recovery.
4. **Test:** add a regression test demonstrating the old bug is impossible; run `npm test`, `npm run build`, `npm run test:browser`. If this touches hardware, use issue #48 for an actual trainer playtest; simulated tests do not count.
5. **Review:** PR **into integration**, check current parent commit; no merges while checks fail, or if branch is behind the integration head. Check both feature tests and previously accepted critical tests.
6. **Accept:** merge to integration when approved and green. Confirm the stable Vercel alias points to the right SHA. **This is the ONLY default live playtest URL.**
7. **Release:** after integrated browser + real trainer testing, open/complete a deliberate release PR **from integration into main**, then smoke-test production and record SHA + results in issue #37.

## Release safety rules

- Any P0 ride-save, pairing, recorded data, resistance-control, or creature-persistence defect BLOCKS the candidate and new feature work.
- **No feature PR directly to main**. Emergency `hotfix/*` PRs may target main only for a proven P0; must pass tests, have explicit approval, and be merged back into integration.
- CI runs on every PR, every main push, and every integration push. `Spindlkin integration policy` rejects new main PRs from feature branches and rejects stale feature PRs proposed against integration. **GitHub main branch protections / required checks still must be enabled by repository admin**; a workflow failure alone is not a hard merge permission restriction.
- Never assume `READY` equals `APPROVED`; Vercel builds code but does not ride a physical trainer.
- Never merge the experimental Corrupted/Purified expansion or enable HR-only travel under the guise of maintenance. Do not introduce an unillustrated creature or alter user-authored SVGs to satisfy old test fixtures.
- No migration or reset of live browser storage without an independently verified export/import and recovery path.
- If any test fails, stay on integration, record blocker, and fix there. Do not ship only the new green tests while other suites are red.

## What is already consolidated (initial baseline)

The branch began with the corrected Biome Journey preview (PR #61) and then integrated **all 21 original Pine Forest PNGs** from PR #59: 11 wild creatures and 10 egg designs, retaining the 5 previously present approved PNGs. The duplicate embedded code copies were removed. Art-only wild selection, encounter and Buddy artwork, SVG-safe PNG loading, current AOT overlay, biome timetable and visual art are the active integrated implementations.

These original PNGs do **not** constitute completion of all remaining PR #59 code changes or PR #57's experimental level-color variants and simulated-save preview. Reconcile those intentionally, in separate PRs; do not blindly merge an old branch.

## Build identity & reproducing issues

Open the stable preview with `?buildInfo=1` to see the actual branch and SHA, or inspect `document.documentElement.dataset.spindlkinCommit` and `.spindlkinBranch`. State the SHA in each bug report. A deployment-specific URL has its own browser origin and may not contain the user's collection or test progress.

## Release acceptance record

- [Release Queue #37](https://github.com/anthonyaccinelli/pedalkin/issues/37)
- [Physical Elite Direto XR-T QA #48](https://github.com/anthonyaccinelli/pedalkin/issues/48)
- [Pending Pine Forest integration PR #59](https://github.com/anthonyaccinelli/pedalkin/pull/59)
- [Biome Journey development PR #61](https://github.com/anthonyaccinelli/pedalkin/pull/61)
- [Experimental level colors/test save PR #57](https://github.com/anthonyaccinelli/pedalkin/pull/57)

For approval, document version, tests, actual device, duration, feature results, crashes, and saved TCX results. Garmin elevation export remains a separate low-priority improvement, not part of this workflow fix.
