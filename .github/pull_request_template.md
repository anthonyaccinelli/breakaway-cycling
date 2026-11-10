## Scope & source

- **Source branch:** feature/fix branch created from current `integration/spindlkin-next`
- **Integration head used at start:** <!-- commit SHA -->
- **Target:** `integration/spindlkin-next` (or explicitly approved `main` release/hotfix)
- **User-approved change / issue:** <!-- link -->

## Regression protection

- [ ] Changes isolated to this task; branch updated against latest integration
- [ ] Added a regression test for any previously broken behavior
- [ ] Existing illustrated-only roster, encounter/Buddy art, 1920×1080 SVGs, 170px AOT overlay, biome visuals, sensors, TCX and save recovery are not regressed
- [ ] `npm test` passed
- [ ] `npm run build` passed
- [ ] `npm run test:browser` passed
- [ ] Original user-uploaded art remains pixel-for-pixel unchanged (if relevant)
- [ ] Physical hardware test and issue #48 notes added, OR marked **not applicable** (say why)
- [ ] Preview URL is the canonical integration alias (after integration merge), not a one-off deployment origin
- [ ] Production remains untouched until separate approval

## Evidence

Tested commit SHA: `...`

Browser/device/FTMS info: ...

Known blockers / deferred checks: ...

Release recommendation: **Not ready / Queue / Approved P0 hotfix**
