# Pedalkin standalone — physical hardware acceptance checklist

Automated GitHub Actions tests use simulated Bluetooth GATT devices and cannot confirm trainer behavior on physical hardware. **Do not promote the new project or remove legacy access until this checklist passes.**

## Browser
- Desktop Chrome or Edge with Web Bluetooth; HTTPS domain.
- Open 01 Route → 02 Devices → 03 Ride; ensure the original Explore and Encounter artboards are rendered without layout changes.
- If Vercel Deployment Protection is enabled, sign in using an authorized Vercel account to open the preview.

## FTMS smart trainer
- Pair an actual FTMS trainer. Verify the device reports **FTMS control ready**, not just telemetry connected.
- In Traditional Shifting + SIM, start pedaling on rolling terrain: resistance increases on uphill grades and eases downhill. Confirm no abrupt jump when entering encounters. Distinguish smooth on-trainer load from the decorative pixelated elevation profile.
- Pause a ride and confirm the control returns to neutral; resume and ensure current terrain is reapplied.
- Switch to Virtual Shifting. At steady cadence, gear + should increase resistance and gear − should reduce it. Check at least gears 1, 6, 12, 24. The on-screen shifts and Click shifts must agree.
- In Fixed Target ERG, choose 120 W and then 200 W; verify elevation/gear do not override the selected wattage. Reject targets outside 30–1000 W.
- Disconnect mid-ride; ensure further FTMS writes stop until a new control request/acknowledgement. Test a trainer that refuses FTMS control and ensure it is shown as telemetry-only.

## Original Zwift Click V1 / BC1
- Press a button to wake; pair. Status must show the **original V1** supported protocol and enable Virtual Shifting.
- One + press changes only one gear, even if notifications repeat. One − press changes one gear. Holding should not repeatedly shift. Confirm 1/24 and 24/24 clamps.
- Allow the device to idle for over 15 seconds; verify the RideOn keepalive prevents disconnection where supported.
- Click V2, Zwift Play and other controls use different protocols: do not claim compatibility based on Click V1 tests.

## Speed/cadence and trainer-free rides
- Pair **cadence only** (no wheel sensor, trainer, power meter); begin a real ride. Check distance and XP/trust progress based on actual RPM; watts must remain unavailable rather than fabricated.
- Pair **speed only** (Bluetooth CSC wheel sensor; no cadence, trainer, power meter). Select Speed · MPH in 02 Devices, or Auto. Enter actual tire/wheel circumference (default 2105 mm). Verify measured MPH and distance advance, power and cadence show unavailable, XP and encounter Trust use personalized MPH bands.
- Allow wheel telemetry to expire (>4.5 seconds after the last valid speed measurement); game movement and capture progress should stop. When measured speed is 0, do not substitute estimated movement.
- Repeat in Speed · MPH Test Ride using the speed slider. Check that distinct creature temperaments produce different MPH targets. A wheel-only sensor cannot reliably distinguish pedaling from freewheeling, so speed is treated as measured wheel movement rather than guaranteed pedal revolutions.
- Stop pedaling or remove sensor; after telemetry expires, movement must stop.
- Pair a physical speed sensor: measured speed must take precedence over estimated cadence pace, including measured 0 mph.
- Pair an FTMS trainer and HRM. Verify live cadence, power and HR without duplicated counts or mixed sources.

## Existing collection transfer
- On legacy Breakaway, after the safe export control from Breakaway PR #81 is approved and deployed, export the old `spokemon-portable-save` v1 JSON file.
- In the independent Pedalkin preview, open 03 Ride → Game Controls → **IMPORT PEDALKIN SAVE**.
- Confirm caught creature species, counts, XP/levels, buddy and input preference are retained after reload.
- Verify invalid JSON or unsupported versions cannot overwrite the current collection; a local backup is made before successful replacement.
- The old and new site use different browser storage origins; progress will **not** transfer automatically.

## Release gate
- Standalone CI green: unit tests + TypeScript/Vite build + Playwright.
- Browser proof on the actual Vercel deployment, at desktop and mobile widths.
- Hardware checks above signed off using actual sensors/trainer and original Click V1.
- Manual old-domain → new-domain collection export/import performed on a real save.
- Only then consider merging the migration PR and retiring the old code.
- User reported passing initial trainer grade, virtual shifting, real watts/cadence recording, encounters during riding, and pause/resume on 2026-11-02; this is user-reported validation, not instrumented verification. Speed-only real sensor test remains required.
