# Breakaway Coach: private-repository integration

## Architecture
- The private repository `anthonyaccinelli/breakaway-coach` is the **source of truth** for Coach's planning engine, UI and training tests.
- `breakaway-coach` GitHub Actions runs its own 84-test suite and web/library builds. Only a successful main-branch CI job publishes two ESM/CSS assets plus a SHA-256 integrity manifest to the private `coach-bundle` branch.
- Ride Breakaway keeps the **compiled**, explicitly version-pinned copy in `src/vendor/breakaway-coach/`, imported by `src/main.ts`. This does not require production Vercel credentials or cross-repository private GitHub access.
- The Coach UI still runs in the **same browser origin** as Ride Breakaway. That preserves browser-stored profiles, readiness and IndexedDB history; no iframe, cookie copying, or personal training-data migration.

## Update to a tested Coach version
1. Merge an independently tested Coach change to the private Coach repository's `main`.
2. Confirm Coach GitHub Actions succeeds and publishes `coach-bundle`.
3. On a development machine with a **read-only** GitHub token authorized for the private Coach repository, run:
   ```sh
   GH_TOKEN=... node scripts/sync-coach-bundle.mjs <full-coach-source-sha>
   npm test
   npm run build
   ```
4. Open a Ride Breakaway PR with the new `breakaway-coach.js`, `.css` and `manifest.json`. Review changes and verify a real ride before merging.

**Never put the token in a committed file, frontend build, or Vercel client env variable.** Build artifacts are committed and need no runtime credentials. Source code from the private Coach repository is never dynamically fetched in the user's browser.

## Integration verification checklist
- Classic > Train with Breakaway Coach opens the existing, fully styled Coach UI
- Today / Next 7 Days / My Week agree about every date and status
- Existing browser profile, event goal, strength setup, skipped days and ride history remain unchanged
- Adaptation after out-of-plan rides remains correct
- Normal FTMS session: workout routes, ERG setTarget, interval transitions, pause/resume, finish/review and TCX export
- Overlay displays the active workout without affecting Survival, Cycle Quest or Pedalkin
- Check browser console for module/CSS errors and confirm no duplicate Coach screen/HUD

## Cutover / rollback
This change runs in a **review branch**, not production. The previous `src/coach*.ts/css` implementation remains in Ride Breakaway temporarily for fast rollback and legacy integration tests. After preview plus hardware verification, delete the duplicate Coach implementation and relocate Coach-only tests to its own repository in a separate reviewed PR. Reverting this PR returns to the original import without touching saved plans.

## Coach 5 preview (2026-12-01)
- Branch `coach5/preview-integration` pins a **locally built** Coach 5 bundle (see manifest sourceCommit) from the unmerged Coach branch `rewrite/coach-5-rolling-calendar` (see `manifest.json` `note`). Re-pin from `coach-bundle` with `scripts/sync-coach-bundle.mjs` after Coach PR #10 merges.
- Same bridge and runtime (`tick`/`finish`/`endCoaching`/`snapshot`). `launchMode` now also opens Cycle Quest or Pedalkin when a workout is paired with them; no Coach targets or ERG commands are sent into game modes.
- Coach 5 stores its plan under `breakaway.coach5.state`, reads FTP once from `breakaway.coach.profile.v1`, and never writes or deletes Coach 4 data, so reverting this PR restores Coach 4 with its data intact.
- Coach's floating ride panel uses Document Picture-in-Picture only when Ride Breakaway's own overlay isn't already open; the host overlay keeps showing the Coach label from `snapshot()`.
- The 25 failing Spindlkin/Illustrator tests fail identically on `main`; they are unrelated to this change.

## Strava connection (api/strava.js), 2026-12-01
- One serverless function: connect (OAuth), callback, recent cycling activities, disconnect (revoke), and Strava's webhook.
- Stateless: the rider's Strava tokens live only in an AES-256-GCM encrypted, HttpOnly, Secure cookie scoped to `/api/strava`. No database, no server-side athlete data. Deauthorization webhooks need no action; the next sync gets a 401 and clears the cookie.
- Coach gets `stravaEndpoint:'/api/strava'` through the bridge.
- Environment variables (Vercel project settings): `STRAVA_CLIENT_ID`, `STRAVA_CLIENT_SECRET`, `STRAVA_SESSION_SECRET` (32+ random characters), and `STRAVA_WEBHOOK_VERIFY_TOKEN` (only for creating the webhook subscription). Without them, Coach shows "Strava connection isn't set up on this site yet."
- The Strava app's Authorization Callback Domain must match the site the rider uses (the preview's domain while testing, `ridebreakaway.com` for production).
- Tests: `tests/strava-api.test.mjs` (Strava API mocked).
