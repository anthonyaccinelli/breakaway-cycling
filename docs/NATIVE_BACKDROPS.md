# Native encounter backdrops

Encounter backgrounds can be supplied as native pixel art so they match the
64×64 Spindlkin sprites pixel-for-pixel.

## Spec

| | |
|---|---|
| Size | **240 × 135 px** (16:9). 8× = exactly 1920×1080. |
| Format | PNG, exported at native size. **Do not upscale**; the game enlarges it with smoothing off. |
| File names | `public/pedalkin/biomes/forest-encounter.png`, `coast-encounter.png`, `desert-encounter.png`, `mountain-encounter.png` |
| Creature | 64×64 box at **columns 88–151, rows 25–88**; feet on **row 89** on every screen. |
| Core (always visible) | Columns 60–179, rows 23–89. |
| Sky | Rows 0–22: trimmed on ultrawide and phones held sideways. |
| Floor | Rows 90–134: behind the HUD on 16:9; shown on 16:10 (to 100), 4:3 (to 120), upright phones (to 134). |
| Sides | Columns 0–59 and 180–239: cropped on upright phones. |

## Template files (`docs/templates/`)

- `template-240x135.png`: flattened guide to draw over.
- `guides-240x135.png`: transparent zones + creature box; import as a top layer.
- `creature-area-240x135.png`: pale square where any creature can have pixels.
- `sample-dear-240x135.png`: Dear in position, for scale.
- `reference-1920x1080.png`: 8× labelled explanation.

## How it renders

- If a biome's `*-encounter.png` exists, the full-screen encounter uses it
  instead of the legacy landscape. Missing files fall back automatically.
- The backdrop covers the scene with row 90 at the HUD edge, and the creature
  is drawn at **the same scale factor** (64 × scale) with its feet on row 89,
  so it stands in the same spot on the art and its pixels match the
  background's on any display. On very wide/short screens (phone landscape,
  32:9) the art is fitted so the whole creature stays visible and the biome
  colour fills the sides.
- Both use `image-rendering: pixelated`.

## Style tips

- Slightly lower contrast/saturation than the creatures so they pop.
- Bold black outlines on creatures only, not scenery.
- A limited palette per biome that shares a few colours with its creatures.

Explore and the 04 Overlay still use the existing landscapes; they can adopt
the same files later.
