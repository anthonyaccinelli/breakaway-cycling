# Your own art for Chainring Dungeons

Drop transparent PNGs in this folder and list them in `manifest.json`. Anything not listed keeps the current art.

```json
{
  "pixel": true,
  "worlds": {
    "crypts": {
      "background": "crypts/background.png",
      "boss": "crypts/boss.png",
      "gatekeeper": "crypts/gatekeeper.png"
    }
  },
  "mobs": {
    "skeleton-warrior": "crypts/skeleton-warrior.png",
    "ghost-wisp": "crypts/ghost-wisp.png"
  }
}
```

- `pixel: true` keeps hard pixels when scaling up. Set it to `false` for smooth (painted) art.
- Worlds: `wilds`, `crypts`, `abyss`, `headwind`.
- `mobs` uses the enemy's key (file names in `art/mobs`, e.g. `skeleton-warrior`, `bone-golem`, `ghost-wisp`). Adds are mobs too (Crypts adds = `ghost-wisp`).
- Still images only. The game adds the idle bob, hit flashes and element tints.

| Thing | On screen at 1080p | Pixel art canvas (4×) | Smooth art canvas (2×) |
|---|---|---|---|
| Background | 1920 × 1080 | 480 × 270 | 3840 × 2160 |
| Boss | up to 800 × 800 | 200 × 200 (up to 275 wide) | 1600 × 1600 |
| Gatekeeper | ~600 × 600 | 150 × 150 | 1200 × 1200 |
| Regular enemy | 240 × 240 | 60 × 60 | 480 × 480 |
| Add | 192 × 192 | 48 × 48 | 384 × 384 |

Transparent PNG, feet on the bottom edge, centred, facing the party. 16:10 and 4:3 screens crop the sides of the background.
