# Native encounter backdrops

Encounter backgrounds can be supplied as native pixel art so they match the
64×64 Spindlkin sprites pixel-for-pixel.

## Spec

| | |
|---|---|
| Size | **240 × 135 px** (16:9). 8× = exactly 1920×1080. |
| Format | PNG, exported at native size. **Do not upscale**; the game enlarges it with smoothing off. |
| File names | `public/pedalkin/biomes/forest-encounter.png`, `coast-encounter.png`, `desert-encounter.png`, `mountain-encounter.png` |
| Safe area | The encounter shows the **top ~240×90**; the bottom ~45 rows sit behind the HUD. Keep the horizon and focal point in the top band. Creatures stand centred near the bottom of that band. |

## How it renders

- If a biome's `*-encounter.png` exists, the full-screen encounter uses it
  instead of the legacy landscape. Missing files fall back automatically.
- The backdrop covers the scene, anchored to the top, and the creature is drawn
  at **the same scale factor** (64 × scale), so a background pixel and a sprite
  pixel are always the same size on screen, on any display.
- Both use `image-rendering: pixelated`.

## Style tips

- Slightly lower contrast/saturation than the creatures so they pop.
- Bold black outlines on creatures only, not scenery.
- A limited palette per biome that shares a few colours with its creatures.

Explore and the 04 Overlay still use the existing landscapes; they can adopt
the same files later.
