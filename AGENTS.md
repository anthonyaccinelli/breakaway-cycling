# Spindlkin — non-negotiable repository instructions

The product is **Spindlkin**. The GitHub repository is still `anthonyaccinelli/pedalkin`. Do not confuse it with Breakaway Cycling, Breakaway Coach, Cycle Quest, or another chat/project.

## Before editing — every chat, agent, and work session

1. Read this file and [docs/INTEGRATION_WORKFLOW.md](docs/INTEGRATION_WORKFLOW.md).
2. Query GitHub for the **current SHA** of `integration/spindlkin-next`, the base `main`, open PRs, and [Release Queue #37](https://github.com/anthonyaccinelli/pedalkin/issues/37). Never use memory as a substitute for checking current code.
3. Create a short-lived feature/fix branch from the **current** integration head, not from `main`, PR #57, PR #59, PR #61, an old Vercel URL, or a previous chat's remembered SHA.
4. Prefer one problem/feature per PR into `integration/spindlkin-next`. Rebase/update the branch against the integration head before acceptance. Do not silently overwrite previous fixes.
5. Preserve all player saves, old storage keys, virtual ride recordings/TCX, current Illustrator layouts, and original submitted images. Do not change FTMS/ERG safety or cycling physics to fix presentation.
6. Keep **unillustrated creatures out of live encounters**. The current playable Pine Forest catalogue has 16 illustrated wild species; the full 40-per-biome/160-total roster is future scope. The 21 original PNG assets copied from PR #59 are checked in under `public/pedalkin`. Never replace them with generated approximations.
7. Corrupted/Purified gameplay stays gated, and HR-only virtual movement stays deferred until separately approved.
8. Add or extend permanent tests for every corrected regression, then run `npm test`, `npm run build`, and `npm run test:browser`. Include the existing core ride, art, biome, AOT overlay, persistence, and recovery assertions.
9. A Vercel READY build is **not** hardware QA. Use the ONE canonical integration preview alias documented below. Record the tested SHA and hardware observations. Do not ask the user to reset storage or refresh an active ride.
10. **Never merge or push to `main` without explicit release approval**, required checks, and real trainer acceptance for hardware-sensitive changes. Only narrowly-scoped P0 hotfixes may follow the documented exception; back-merge them to integration afterward.

## Stable test origin

https://pedalkin-preview-git-integration-s-1e93c9-anthonyaccinelli-6378.vercel.app/

This branch alias updates to the latest integration deployment while retaining the **same browser origin**, allowing normal local storage persistence. A deployment-specific `pedalkin-preview-xxxxx.vercel.app` URL is a different origin and must not be the routine playtest link.

For screenshots and bug reports, append `?buildInfo=1` to reveal the actual build SHA and Git branch without altering the approved Illustrator SVG artboards.

## Unmerged historical work

PR #57 = experimental art recolors + persistent simulated test saves; PR #59 = older Pine Forest integration; PR #61 = Biome Journey development. Their existence does NOT mean all their code is merged into the canonical line. Each remaining feature must be reconciled against integration, tested, and accepted by an explicit PR. Keep these reference branches out of production and do not reapply obsolete versions.

**Authoritative acceptance record:** Release Queue #37; **physical test gate:** Issue #48.