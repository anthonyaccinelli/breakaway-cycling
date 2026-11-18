# Native biome scenes and encounter backdrops

## Recommended: one scene per biome (Explore + Encounter + zoom)

| | |
|---|---|
| Size | **480 × 290 px** pixel-art PNG per biome (fits the Explore window, ~2.4×). |
| Files | `public/pedalkin/biomes/forest-scene.png`, `coast-scene.png`, `desert-scene.png`, `mountain-scene.png` |
| Encounter frame | A **240 × 135** window inside the scene. Put its top-left X/Y in `public/pedalkin/biomes/scenes.json`, e.g. `{"forest":{"x":120,"y":155}}`. Missing entries default to bottom-centre (120, 155). |
| Inside the frame | Use the backdrop template below (creature box, feet on frame row 89, rows 90–134 behind the HUD on 16:9). |
| Explore overlap | Explore's elevation graph can cover scene rows ~217–289. |

Explore shows the whole scene (crossfading between biomes as before). When an
encounter starts, the camera pushes in from the Explore window to the frame
(about 2×), the encounter HUD rises in, and leaving pulls back out. Biomes
without a scene keep the existing transition. Templates: `docs/templates/`
(`encounter-frame-240x135.png` is the movable frame layer;
`scene-reference-1920x1160.png` explains it; `scenes.example.json`).

## Standalone encounter backdrop (alternative)

If a biome has no scene, a `<biome>-encounter.png` (240×135) is used for the
encounter only, with the same framing rules below.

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
