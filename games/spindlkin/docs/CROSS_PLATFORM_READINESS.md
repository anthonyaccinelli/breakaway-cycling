# Spindlkin — cross-platform readiness (phase 1)

**Status:** development groundwork, not an offline build or released desktop/mobile client. Browser Spindlkin remains the shipping gameplay experience.

## Nonnegotiable browser safety
- Keep 01 Route → 02 Devices → 03 Ride, SVG screens, FTMS, Bluetooth CSC/HR, Click, trainer control, game/taming, ride finish, TCX download, and local ride history working unchanged.
- Preserve the exact existing localStorage keys, IndexedDB database names, TCX formats, and portable save format. This phase intentionally does **not** migrate or rename user data.
- Never delete an emergency checkpoint until ride history has been committed, or turn simulated sensor output into a real recorded ride.
- Keep architecture changes in isolated PRs. Do not merge to main until CI/Playwright and browser preview verification pass; physical trainer testing remains a separate gate where hardware semantics change.

## First isolated change
`src/platform-ports.ts` defines the smallest browser runtime boundary:
- `bluetooth()` reads the live `navigator.bluetooth` selector (no device caching, Bluetooth request/FTMS changes, or pairing change).
- `progressStorage()` reads the existing localStorage object and supports get/set/remove. It neither changes save keys nor migrates data.
- The module can be imported in Node test processes without browser globals.
- `src/standalone.ts` now consumes these ports, but still uses the same browser Bluetooth and localStorage implementations.

Other modules still use browser APIs directly. They will be migrated separately when a real use case requires it, with tests and without touching trainer control and recorder at the same time.

## Subsequent incremental tasks
1. Define shared input/device message types and connect existing Web Bluetooth implementation through a stable device adapter; test mock trainer data alongside current browser tests.
2. Design a versioned, full portable save/archive with migration from current `spokemon-portable-save` v1–v3, current IndexedDB ride history, and live emergency checkpoint. Add corruption, eggs, buddies, species IDs, stats and preferences without data loss.
3. Inventory all asset dependencies, ensure build-resolved local media/font paths, and run an actual network-blocked smoke test. Offline-capable packaging is not claimed until tested.
4. Audit platform assumptions in the 1920x1080 interface. Keep browser layout pixel-perfect before adapting iPad.
5. After Pine Forest and web beta reliability pass, prototype Windows Electron. Mac and native iPad/iPhone follow only after sensor and save persistence gates pass.

## Verification
- `npm test`: includes platform-port tests, existing portable save, corruption, and simulated trainer safety tests.
- `npm run build`: TypeScript and Vite compile.
- `npm run test:browser`: complete Playwright browser regression suite, including pairing mocks and browser ride save/export behavior.
- Physical Elite Direto XR-T checks remain necessary before declaring desktop hardware compatibility.

## Commercial constraints
One-time $9.99 / offline ownership is the goal. Do not add always-on license verification to the gameplay engine. Purchase/download distribution and platform policy decisions are later milestones.