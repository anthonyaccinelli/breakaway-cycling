# Spindlkin

A creature-befriending indoor cycling game. The repository retains the historic name `pedalkin` to preserve existing paths, saves, and integrations.

## Start here: one shared build

**Canonical development branch:** [`integration/spindlkin-next`](https://github.com/anthonyaccinelli/pedalkin/tree/integration/spindlkin-next)

**Stable hardware/browser preview:** https://pedalkin-preview-git-integration-s-1e93c9-anthonyaccinelli-6378.vercel.app/

**Team/AI development rules:** [AGENTS.md](AGENTS.md) and [Integration Workflow](docs/INTEGRATION_WORKFLOW.md).

**Release Queue:** [#37](https://github.com/anthonyaccinelli/pedalkin/issues/37) · **Real trainer acceptance:** [#48](https://github.com/anthonyaccinelli/pedalkin/issues/48).

Do not start work from old feature branches, per-deployment URLs, or stale chat notes. Read the current integration head first. Open PRs into integration; no direct production changes without explicit release approval. Use `?buildInfo=1` on the stable preview to identify the actual deployed SHA.

## Local development

```sh
npm install
npm run dev
npm test
npm run build
npm run test:browser
```

Use desktop Chrome or Edge for Web Bluetooth trainer hardware sessions. Simulated playtest progress does not prove physical FTMS and recording behavior.

## Important boundaries

The illustrated beta roster is 29 playable wild Spindlkin across four biomes (Pine Forest 19, Coast 6, High Desert 3, Mountains 1), not the final 40-per-biome catalogue. Each biome spawns only its own species and has its own Pedaldex page. Future unillustrated species remain excluded. The 21 uploaded Pine Forest creature/egg PNG files are stored in `public/pedalkin` as original binary assets. Keep approved Illustrator artboards and their native bounding boxes intact; preserve legacy storage keys and real ride history. Corrupted/Purified content remains gated and HR-only virtual movement remains deferred.

Remaining features from older PR #57 and #59 must be reconciled intentionally rather than merged wholesale. The new integrated line is the testing source of truth, while `main` remains the production branch.
