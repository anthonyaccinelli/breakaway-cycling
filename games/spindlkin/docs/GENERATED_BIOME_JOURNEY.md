# Generated Route Biomes — Early Playtest Specification

## Scope
- The user's two existing `COMING SOON` tiles on **01 Route / 02 Devices** become **SINGLE BIOME** and **BIOME JOURNEY**. Only runtime SVG tspan text, selected fill and invisible hit targets change. The source Illustrator SVG is **unchanged**.
- The selected mode persists in browser storage (`spindlkin-generated-biome-mode-v1`). The neighboring biome choices use the existing Biome dropdown as a *starting biome* control.
- Generated routes receive a reproducible `biomeTimeline` composed of monotonic distance boundaries plus biome identifiers. Each route's existing seed, terrain profile and length govern it; copies of saved routes preserve it and recovery checkpoints carry it.
- Journey transitions use allowed adjacencies: Coast↔Forest; Forest↔Mountains; Forest↔High Desert; High Desert↔Mountains. Relative climbing favors Mountains, descending favors Forest or Coast; no absolute elevation bands because generated routes have an arbitrary altitude origin.
- Routes under five miles normally remain in one biome; longer routes have progressively more sections. Short segments are bounded to avoid rapid visual switching.
- The current planned biome appears in the original user-authored Explore and Encounter side panels. A compact Route-screen summary describes the selected journey when a route is generated.

## Content limitations — NOT finished biome game content
The user's **Coast, High Desert and Mountain landscape screenshots are now included losslessly**, as self-contained SVG assets containing the exact uploaded PNG pixels. The three supplied biome Illustrator SVG files *reference external PNGs*, so the screenshots provide the real scenery without broken external links. Their authored background colors are Coast `#176fa4`, Mountain `#bdc2d8`, and High Desert `#dd8f34`. Pine Forest remains `#102f36`.

On both Explore and Encounter, ONLY the background polygon, the clipped landscape image (x=380.6, y=111.3, w=1160, h=700), and six existing grade-profile colors change. All four grade palettes retain identical slope thresholds. Scenery and grade colors crossfade together over six seconds; switches discovered during an active tame are deferred until Explore resumes. Original Illustrator SVG files remain byte-for-byte unchanged. The opt-in `?biomePreview=1&pedalkinPreview=encounter` browser showcase has manual biome selectors and automatic cycling.

**Still absent:** unique Coast, High Desert and Mountain *creature catalogues*, original biome music tracks, and fully integrated non-Forest encounters. The current gameplay uses the existing Pine Forest creature pool; the preview tests visual skins and route planning only. Do not invent substitute creatures.

## GPX remains excluded
- GPX uploads remain entirely Forest, with `mode='single'`. We have not invented or applied geographic land-cover maps.
- Preserve the current lat/lon/elevation GPX parser behavior and recording/TCX route data.
- A separate future phase can retain GPX coordinates and use real geographic datasets.

## Safety and QA
- No modified profile samples, gradients, FTMS/ERG commands, resistance targets or route distance.
- Any synthetic preview cannot create or alter recorded data.
- Validate the two mode buttons, selected green state and reload, generated itinerary, seed restore, GPX isolation, 2-mile encounter profile, real ride pause/reconnect and TCX export.
- No production release until browser and physical trainer tests plus original biome scenery/content approval.

## The world map (owner, Dec 31, 2026)

This replaces the planner described above. Generated rides now cross one shared map, 40 miles a side
(`src/ride-world.js` in the repository root): coast top left, pine forest bottom left, high desert
bottom right, mountains top right, and a ring of pines round the middle. `src/spindlkin-world.ts` lays
a generated profile on it, so the route climbs and drops to the height of the places it crosses.

- A journey's first change comes 5 to 7 miles in; the mountains lead down to the desert or the forest, never the coast.
- Single Biome never leaves the chosen biome, and an endless ride in it keeps drawing new road.
- Endless is a Biome Journey until the rider has picked a mode. Epic Climb (coast to snow) is in the Biome list.
- A change of scenery takes a mile and a half (`MIX` in `src/spindlkin-route-view.ts`; Pedalborn's `road-view.js` has the same numbers).
- GPX and catalogue routes keep their own elevation and stay in one biome. The Lair in the middle of the map is Pedalborn's alone.
