"""The ground beside the road: three small tiles side by side in road/<set>/fpv/turf.png, made from the
owner's grass pack (art-originals/grass/). They all share one blade pattern, so road-fpv.js can mix them
pixel by pixel. Each pixel is the average of four of the pack's, with the contrast down, so the ground
does not shimmer while riding (owner picked mix B, Jan 1 2027).
    python3 scripts/ground-tiles.py [set ...]
A tile is a file of the pack as it is, or (file, colour, contrast): the same blades in another colour."""
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
CALM = 0.7
SETS = {  # most of the ground, broad patches, a few small patches
    'forest': ['grass-1', 'grass-2', 'grass-yellowish-1'],
    'desert': ['grass-red-1', ('grass-red-1', '#a9602c', 1), ('grass-yellowish-1', '#b38a52', 0.8)],
    'coast': [('grass-yellowish-1', '#cdb37c', 0.55), ('grass-yellowish-1', '#bb9e66', 0.6), ('grass-2', '#a3a066', 0.7)],
    'mountain': [('grass-1', '#eae7db', 0.22), ('grass-1', '#dcded6', 0.25), ('grass-1', '#c9d0cc', 0.3)],
    'lair': [('grass-1', '#81725f', 0.9), ('grass-1', '#67594a', 0.9), ('grass-red-1', '#8f6247', 0.9)],
}


def tile(spec):
    name, colour, contrast = spec if isinstance(spec, tuple) else (spec, None, 1)
    im = Image.open(ROOT / f'art-originals/grass/{name}.png').convert('RGB').resize((32, 32), Image.BOX)
    px = list(im.getdata())
    mean = [sum(p[i] for p in px) / len(px) for i in range(3)]
    if colour:
        to = [int(colour[i:i + 2], 16) for i in (1, 3, 5)]
        light = sum(mean)
        px = [tuple(t * (1 + (sum(p) / light - 1) * contrast) for t in to) for p in px]
        mean = to
    im.putdata([tuple(max(0, min(255, round(m + (v - m) * CALM))) for v, m in zip(p, mean)) for p in px])
    return im


for name in sys.argv[1:] or ['forest']:
    out = Image.new('RGB', (96, 32))
    for i, spec in enumerate(SETS[name]):
        out.paste(tile(spec), (i * 32, 0))
    out.save(ROOT / f'cycle-quest/road/{name}/fpv/turf.png', optimize=True)
