# Explore Redesign — approved direction (queued for an upcoming release)

Status: **design approved by the user on 2026-11-20; not implemented yet.**
Live mockup: https://claude.ai/artifact/6pqMbVnScRQBijNpY6Jegn (private to the owner).
Editable art pack and guide: `spindlkin-2d-art.zip` and the doc "Spindlkin 2D Road — Background Art Guidelines".

The original 1920×1080 Explore Illustrator artboard stays byte-for-byte unchanged; everything below is applied at runtime in the live SVG DOM, as the game already does for the Buddy XP bar and placeholders.

## Landscape window (x 380.6, y 111.3, 1160×700)
- Replace the still landscape with the **2D pixel road**: art at 580×350, drawn 2× (pixels stay small; not full screen).
- Layers: sky, clouds, far, mid, optional near, road + props, all loaded from `public/pedalkin/biomes/side/<biome>/` (see `manifest.json` in the art pack). Original images are never replaced.
- **No winding depth** (removed). Road sits at one distance.
- Below the road: grade-coloured bars (biome grade palette). Grade tags at colour changes.
- **Whole-route elevation profile** along the bottom of the window, about one third of its height: grade colours per biome, cream top edge, ridden part dimmed, biome strip, rider marker + distance tag, total distance plate on the right, "CLIMB x% IN y mi" callout. **No 0.0 mi plate.**
- **Large GRADE % readout** in the window's top-left corner with a grade-colour stripe.
- Biome name banner on biome change. Buddy rides behind the rider. **No wild Spindlkin on the road** — encounters stay random.

## Left readouts, top → bottom
Elapsed Time · Distance · Ascent · Cadence · Heart Rate · Power.
Only the metric used to play (Power, Cadence or Heart Rate, from the rider's setting) keeps its coloured border (red / yellow / orange, slightly thicker); the rest use the panel ink colour. Speed, Grade (moved to the window) and Calories are dropped.
Open question: virtual shifting currently shows its gear in the Calories slot — needs a new home.

## Right column
Elapsed-time and distance boxes removed; the **Buddy window spans y 95 → 811**. Name at top, "RIDING IN <BIOME>" line, sprite at 4×, friendship line and XP bar at the bottom. Rarity title per the Nov 20 playtest work.

## Bottom-left message box
"Cruising through <Biome>. Stay steady to attract nearby Spindlkin." plus approach prompts counting down to the next pre-rolled encounter distance (`nextEncounterDistance`, randomness unchanged), typed out RPG-style:
- ≤ 600 m: "You hear rustling nearby..."
- ≤ 300 m: "You see something in the distance..."
- ≤ 100 m: "A creature runs across the path in front of you!"
If an encounter is held back on a steep descent (grade ≤ −3%), keep the last prompt until it actually starts.

## Background
Artboard background follows the biome with the existing 6 s fade: Pine Forest `#102f36`, Coast `#176fa4`, High Desert `#dd8f34`, Mountains `#bdc2d8`. Logo stays as is.

## Not changed
Encounter screen (until decided), FTMS/ERG control, recording/TCX, saves, the 1600×170 overlay artboard.
