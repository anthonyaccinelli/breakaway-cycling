# Explore + Encounter redesign: full-width road, zoom into the landscape

Status: **approved 2026-11-23 for the integration preview; implemented on `integration/spindlkin-next`.**
Not yet ridden on hardware (#48). The original 1920×1080 Illustrator artboards are unchanged and still load underneath; `?layout=artboard` shows them instead, for comparison.

Mockup (private): https://claude.ai/artifact/XiiACjzkQRhE5jRH585eDz. Supersedes the 2026-11-20 in-window layout.

## Where it lives
- `src/spindlkin-fullwidth.ts` / `.css`: the full-screen layer (Explore and Encounter views, readouts, mini-map, TAMED card).
- `src/spindlkin-road-renderer.ts`: the 2D pixel road, drawn only from `public/pedalkin/biomes/side/<biome>/` (see its `manifest.json`).
- `src/spindlkin-route-view.ts`: view-only route maths (climbs, 5-mile/climb-zoom window, ascent, biome at a distance).
- The game (`spokemon-playable.ts`) publishes `spindlkin:fullwidth-hud` on every paint; the layer also reads `spindlkin:overlay-encounter-state` and `spindlkin:cinematic-frame`. The ride frame carries `biomeTimeline` and `routeSeed` for the road. **No physics, FTMS/ERG, TCX, encounter timing, taming or save logic changed.**

## Explore (1920×1080 design units, scaled as one 16:9 screen)
- **Top 1920×720:** pixel road at full width (960×360 art at 2×). The buddy rides behind the rider, with level colours.
- **The road rests on the elevation profile:** each frame the scene shifts so the road's underside is ~2 px above whatever the profile draws in that column. It rises fast when it would overlap and settles slowly. On a climb the road's vertical stretch eases from 5× to 6× (look only).
- **Ground objects** (rocks, bushes, driftwood, beach grass, flowers, by biome; no trees) are scattered over the grade bars by route seed. They are only drawn above the profile, never through it.
- **5-mile profile** (bottom of the road window, 50% transparent, ridden part 25%): 0.5 mi behind to 4.5 mi ahead. **Auto climb zoom:** a climb is ≥3% average over ≥300 m (held while ≥2%, dips ≤100 m allowed). Within 1.5 mi, or on it, the window tightens to the climb (18% padding, 1–5 mi, rider kept in view). Badge: NEXT 5 MI / CLIMB ZOOM / CLIMB ZOOM · ON CLIMB. Callout: CLIMB x% · y mi · +z ft IN d mi → CLIMBING x% · d mi TO TOP → CRESTING.
- **Mini-map** (option 3), top right, 420×132: full route, progress, 5-mile window ticks, position, biome strip. It stays visible during encounters.
- GRADE box top left; SPINDLKIN logo top centre.
- **Bottom third:** six tiles: Elapsed Time · Distance · Ascent · **Virtual Gear** (replaces Cadence; shows CADENCE or SPEED instead if that is the play metric) · Heart Rate · Power. Speed is not shown. Only the play metric's tile is highlighted.
- **Message bar:** the Buddy block (name, **rarity name**, friendship/XP bar; border colour by rarity: common grey, uncommon blue, rare yellow, mystic purple), then the game's message. Its idle line becomes approach prompts counting down to the already pre-rolled next encounter (≤600 m rustling, ≤300 m in the distance, ≤100 m runs across the path), plus the ride-state chip.
- **Menu:** JOURNAL · BUDDY · STATS · SAVE & CLOSE (the original hit targets, moved over the labels).
- Tabs and Game Controls are tucked away and revealed on hover or focus.
- Egg discovery/hatch announcements draw above both views.

## Dec 17 playtest: readout size and band options (owner to choose)
- **Readouts ~10% smaller** (owner request): tile titles 42→38 u, values 66→59 u, units scale with the value; grade 68→61 u, ascent 60→54 u. Any value that still would not fit its tile (e.g. GEAR "17 / 24", a 10-hour clock) shrinks to fit instead of spilling.
- **Owner decision (Dec 20): `route`. This is now the default band.** No prompt and no grade | ascent box; the route profile fills the lower row from the left edge. Side view shows the gradient at the top left of the profile; first person shows it on the bike computer. Ascent stays a selectable readout. The Dec 17 band is kept at `?exploreBand=profile-prompts`.
- Side-view road lowered the same day: 18 rows of ground under it (was 44), backdrop moved with it.
- Climb limit the same day: the road's rise across the window is eased into the room available, so its highest point never passes the top edge (a steep climb ends at the top right corner). `?roadFit=off` compares.
- The route and devices page has a HOME button (top right) back to the Ride Breakaway home screen; it refuses while a ride is unsaved.
- **Owner decision (Dec 17): `profile-prompts`, with the grade box and Buddy box swapped (default until Dec 20).**
  - Readout row (unchanged); right column: **Buddy box** (name, rarity border, XP) over the **menu** (JOURNAL / BUDDY / STATS / SAVE & CLOSE, 2×2) where the route map was.
  - Lower row: the **prompt**, then the **grade | ascent box**, then the **route profile** as a wide strip (title and miles in a panel at its left; climb zoom and tint as before).
  - Readout row ~15% shorter (194 → 165 u); the lower row gets the room (108 → 137 u), so the route strip is taller and the prompt is back to 60 u (shrinks to fit).
  - `?exploreBand=classic` still shows the Nov 25 band; `?exploreBand=profile` drops the prompt.
- Options shown to the owner (`?exploreBand=`):
  - `profile`: the menu (JOURNAL · BUDDY · STATS · SAVE & CLOSE, 2×2) moves under the grade box where the route map was; the route profile fills the wide middle box (title and miles in a panel at its left). No prompt.
  - `profile-prompts`: the same, with the prompt (CRUISING / RUSTLING… / MOVEMENT! / INCOMING!) kept in a box at the left of the middle box, beside the route profile.
  - In both, the PAUSED box (30 s stopped or Esc) keeps its title and hint; its buttons now live in the band.

## Dec 27 playtest (owner notes, trail / C3 band)
- **Readouts centred in their boxes** (both camera views). TIME | RPM | GEAR start inside the wooden frame's 22 u border (GEAR "17 / 24" was cut off by it); columns TIME 300→280 u, GEAR 160→180 u. POWER and HEART RATE: title and number stacked and centred together (number 84→72 u). A value that still would not fit shrinks to fit, measured against the tile's content box.
- **Top row on one line:** LV / XP box and biome name come down to the CAMERA and settings boxes (`max(26 u, 58 px)`). Those stay clear of the invisible 52 px tab bar that would catch their clicks.
- **Route strip:** grade % centred in its own column; the line and marker that follow the rider are black.
- **Endless:** the strip reads `miles / ∞ MI` (∞ drawn as pixels; the game font has none) and shows a 10-mile window, 2 behind and 8 ahead, sliding as the route keeps generating (the route itself still extends 100 miles at a time). Climb zoom still applies.
- **Live coins:** while a real ride is riding, the counter adds what this ride has earned so far by the shared character's own rule (dry run, nothing saved). Test rides pay none. When the ride is paid the stored total catches up, so nothing counts twice.
- **Devices in Game Controls** (settings cog): TRAINER, HEART RATE, SHIFTERS, SPEED / CADENCE. Each presses the same pairing button as the device screen, so FTMS control and its safety checks are unchanged. Shows CONNECTED / PAIRING… / DROPPED · TAP TO PAIR from that button's own state.
- **Rarity outline (owner, revised later on Dec 27): only while taming and in the Spindldex.** The wild Spindlkin in an encounter and collected Spindlkin in the Spindldex wear a 1-art-pixel outline in the rarity colour (common grey, uncommon blue, rare yellow, mystic purple), inside the art's own bounds. The Buddy that follows the rider has none. Original files unchanged.
- **Readouts are centred by their visible pixels** (the font sits high in its line box): the same space above the title as under the number.
- Tests: `tests/spindlkin-explore-dec27.browser.spec.mjs`.

## Encounter
- **Top 1920×720:** the biome's scene painting, framed with `src/spindlkin-scenes.ts` maths at 1920×720 (240×135 frame, scale 8, 512 px creature, feet on row 89).
- **Transition:** the scene fades in over the road at whole-image framing, then a ~1.1 s camera push. The readouts swap as it starts. The creature pops in with "A WILD <NAME> APPEARS!". Exit reverses this with a 0.9 s pull-out. This replaces the Pixel Wave/Color Wipe on the full-width layout; those remain on `?layout=artboard` (and `classicWipe=1` / the transition lab).
- **Bottom third:** Wild Spindlkin (name, rarity, temperament) · play metric · Ride at (target + PUSH/EASE UP/HOLD IT hint) · Taming · Patience, then a full-width below / in range / above gauge.
- **TAMED card** over the scene, left of the creature: rarity, discovery line, and **+ KEEP AS BUDDY / − STOW** (same `spindlkin:tame-choice` as the Zwift Click; silence still stows).

## Tests
`tests/spindlkin-fullwidth.browser.spec.mjs` covers: road never overlaps the profile and props stay above it (measured each frame on a synthetic climb/descent route), auto climb zoom, 720 px encounter framing, readout swap, rarity border and menu, and TAMED Keep/Stow. `tests/spindlkin-route-view.test.mjs` covers the route maths.

## Not changed
FTMS/ERG, physics, recording/TCX, saves and storage keys, original submitted art, the 1600×170 overlay artboard, and the Corrupted/Purified gate.
