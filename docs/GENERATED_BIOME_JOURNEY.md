# Generated Route Biomes — Early Playtest Specification

## Scope
- The user's two existing `COMING SOON` tiles on **01 Route / 02 Devices** become **SINGLE BIOME** and **BIOME JOURNEY**. Only runtime SVG tspan text, selected fill and invisible hit targets change. The source Illustrator SVG is **unchanged**.
- The selected mode persists in browser storage (`spindlkin-generated-biome-mode-v1`). The neighboring biome choices use the existing Biome dropdown as a *starting biome* control.
- Generated routes receive a reproducible `biomeTimeline` composed of monotonic distance boundaries plus biome identifiers. Each route's existing seed, terrain profile and length govern it; copies of saved routes preserve it and recovery checkpoints carry it.
- Journey transitions use allowed adjacencies: Coast↔Forest; Forest↔Mountains; Forest↔High Desert; High Desert↔Mountains. Relative climbing favors Mountains, descending favors Forest or Coast; no absolute elevation bands because generated routes have an arbitrary altitude origin.
- Routes under five miles normally remain in one biome; longer routes have progressively more sections. Short segments are bounded to avoid rapid visual switching.
- The current planned biome appears in the original user-authored Explore and Encounter side panels. A compact Route-screen summary describes the selected journey when a route is generated.

## Content limitations — NOT finished biome game content
The current repo contains **only the approved Pine Forest landscape and Pine Forest creature catalogue**. It does *not* have the author's original Coast, High Desert or Mountain scenery or species art. This PR deliberately **does not invent landscape assets or show Pine Forest creatures as if they belonged to other biomes**; no new encounter pool or music transition is claimed.

This early milestone verifies the route timeline and interface flow. Once the user supplies original landscape assets and biome catalogues, a second integration will crossfade scene artwork (5–8 s), defer changes during existing encounters, and switch encounter pools after biome entry.

## GPX remains excluded
- GPX uploads remain entirely Forest, with `mode='single'`. We have not invented or applied geographic land-cover maps.
- Preserve the current lat/lon/elevation GPX parser behavior and recording/TCX route data.
- A separate future phase can retain GPX coordinates and use real geographic datasets.

## Safety and QA
- No modified profile samples, gradients, FTMS/ERG commands, resistance targets or route distance.
- Any synthetic preview cannot create or alter recorded data.
- Validate the two mode buttons, selected green state and reload, generated itinerary, seed restore, GPX isolation, 2-mile encounter profile, real ride pause/reconnect and TCX export.
- No production release until browser and physical trainer tests plus original biome scenery/content approval.
