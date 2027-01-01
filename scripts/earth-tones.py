#!/usr/bin/env python3
"""Earth tones for every road and battlefield, both games (owner, Dec 31: "Earth tones across the board").

Reads the art in its first, vivid colours from art-originals/vivid/ and writes the recoloured copy
where the games load it. Colours only: every shape, pixel position and transparency stays as drawn.
    python3 scripts/earth-tones.py                       recolour everything
    python3 scripts/earth-tones.py --hex coast f5d0a0    what a vivid colour becomes, for colours in code
To go back to the vivid colours, copy art-originals/vivid/ over the repository's top folder.
New art from the owner that is already in its final colours goes straight into the game; delete its
old copy from art-originals/vivid/ so this script leaves it alone.
Needs Pillow and numpy.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
VIVID = ROOT / 'art-originals/vivid'

# vivid colour, earth colour. A colour between two of these lands between their two earth colours.
PALETTES = {
    'coast': '''
        6cecff a5c6d2 | 53d6ff 8eb5c6 | 85fcff bcd3d6 | cdf8ff dfe6e2 | ffffff e6e3d8
        393bff 3a6d7d | 39aeff 6b9fa9 | 2f30dc 2f5b6b | 72bdf0 92a7ae | 5fa6e6 8398a0 | 9fe9fb b6c5c6
        fbe3c3 d9ccb0 | f5d0a0 c9b791 | f1c78f bca982 | ecad5c a5906a | d5b78d b8a684
        d99a4e 9a835e | cf934a 917a57 | c68d46 88714f | bc8642 7e6848 | b5813f 786344 | a87639 6e5a3e | 976936 614f37 | 8f6234 594832
        694524 44382a | 432b16 2e271e
        183519 232a1f | 2f5d31 3a452e | 3e7a40 4a5538 | 4a8b4c 5b6443 | 61b663 767c54 | 275139 2f3a2d
        ffce03 e6d3a0 | ffe06a ece0bb | 756f7b 75716a | a39caa 9c978c | 7c583a 64503a | f092b5 b59a8e
    ''',
    'forest': '''
        63c3bf 9fbec2 | a4e4bb b6bfa9 | 8bd19c 9fab91 | 7cc792 8f9c82 | 73c172 84906a
        61b663 647d48 | 6abc6b 708751 | 7cc77a 7f935d | 59ad63 587042 | 5eb670 6c7550 | 459b6a 4b6345 | 429365 4d593e | 408f62 4a563c
        357751 3f4b36 | 2e6548 36412f
        4a8b4c 58633c | 3e7a40 4b5636 | 2f5d31 3b452c | 39703b 444f32 | 275029 323b27 | 204221 293120 | 183519 20271a | 0c250d 161b13
        a08a70 a39276 | 94795e 937e61 | 88694c 836c4f | 7c583a 735b41 | 725135 6a533b | 76614b 72614c | 5f432c 594632 | 5a3f2a 54422f
        543c27 4e3e2c | 4f3825 483929 | 473525 403325 | 3e3226 382e23 | 362f26 30281f | 694a31 614c36
    ''',
    'desert': '''
        b2d3d7 b0c9cf | 9cc4ca 9bbac3 | fff8ec e8e2d3 | efc05e e3cf9f | e2ba56 cdb98a
        bb5442 99604a | a34a3c 86523f | 8d4639 744838 | 565530 53553a | 7c392c 633d30 | 5f2e26 4d3028
        d98f55 b18a6a | e0a068 bd9a79 | e68b3c ac7a52 | de8237 a27049 | c26a2c 89603f | dd8944 a5744d | e49148 b0805a
        f1d2a8 d8c6a5 | edc795 cdb995 | ebc18b c6b08c | e7b67b bda682 | e5b073 b59d79 | e9bb83 c1ab87 | dca365 a9906d | d29556 9c8361
        c98848 8f7656 | b9793d 806849 | a96b33 715b41 | 995c28 614e38
        827c48 7c7850 | b3ae83 a3a07c | e5d9a0 c6bf97 | 3f3f22 41422c | 826126 6c5936 | 76614b 6c5f4d
    ''',
    'mountain': '''
        111d12 181e17 | 102a13 1b241b | 2a412d 333d30 | 4a635a 56625a | 6b8483 77837e | 5b7067 67736a
        667a82 6b6d68 | 738890 777872 | 7b9098 80807a | 80959d 86867f | 8da3ab 96968e | 95abb3 9c9c93 | 9dbbd0 a5aaa8 | a5bac4 a9aba5
        acc0cb b0b2ab | b4cde0 b9beba | b9cdd8 bdc0ba | bfd3df c3c6bf
        c6d8e6 cbcdc6 | ccdeed d1d3cc | e4ebf0 dfdfd7 | f0f0f0 e9e6dc | ffffff f3f0e7 | e8f0ff e9e8df | dcdcdc dbd8cd
    ''',
    'lair': '''
        3a2a5c 4b4540 | 4b2f5f 564d46 | 63336a 67574c | 6a4460 6c5b4f | 8a4f68 86695a | a85c70 a07c67 | a86a78 a98873 | 8f5d6d 8c7262
        4d3350 544840 | 4d3d5c 554e48 | 8a7396 8f857a
        43354f 4a433d | 3b2e4b 413b37 | 5b4a6b 665d55 | 64506f 6d635a | 705b79 796e63 | 806b88 887c70 | 2d233a 332e2b
        b3a2a6 b0a593 | 9b8a92 988d7d | cfc0c2 cbc1ae | 75666f 756b60 | 7a6878 7a6f62 | 69586a 695f54 | 927f8e 918574 | 8a7396 8f857a
        524457 54493f
        1a151b 1f1b18 | 100d11 141210 | 3c323b 3d3630 | 050406 080706 | 332a32 342e29
        ff3d1c d9501f | ff5a1f e2652a | ff8a2a e88b3c | ffb03c eeb061 | ffd45e f3cf8c
    ''',
}
LIFT, CHROMA = 0.012, 1.4  # a little lighter, and as colourful as the sheet the owner picked


def lin(c):
    c = np.asarray(c, float) / 255
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def unlin(c):
    c = np.clip(c, 0, 1)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055) * 255


M1 = np.array([[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]])
M2 = np.array([[0.2104542553, 0.7936177850, -0.0040720468], [1.9779984951, -2.4285922050, 0.4505937099], [0.0259040371, 0.7827717662, -0.8086757660]])


def lab(c):
    return np.cbrt(lin(c) @ M1.T) @ M2.T


def rgb(c):
    return unlin(((c @ np.linalg.inv(M2).T) ** 3) @ np.linalg.inv(M1).T)


def to_rgb(h):
    return [int(h[i : i + 2], 16) for i in (0, 2, 4)]


def earth(colours, biome):
    """The earth tones of an N x 3 list of vivid colours. Each depends on that colour alone."""
    pairs = [p.split() for p in PALETTES[biome].replace('\n', '|').split('|') if p.strip()]
    src = lab([to_rgb(a) for a, _ in pairs])
    dst = lab([to_rgb(b) for _, b in pairs]) * [1, CHROMA, CHROMA] + [LIFT, 0, 0]
    out = np.empty((len(colours), 3), 'uint8')
    for i, c in enumerate(lab(colours)):
        w = 1 / (((c - src) ** 2).sum(-1) + 1e-6) ** 2.2
        w /= w.sum()
        out[i] = np.clip(rgb(w @ dst + 0.55 * (c - w @ src) * [1, 0.3, 0.3]), 0, 255).round()
    return out


def soften(colours):
    """For the older, photo-like <biome>-scene.png pictures: the same picture, calmer and a touch warmer."""
    return np.clip(rgb(lab(colours) * [0.97, 0.62, 0.62] + [0, 0.002, 0.008]), 0, 255).round().astype('uint8')


def recolour(path, biome, out):
    a = np.array(Image.open(path).convert('RGBA'))
    flat = a.reshape(-1, 4)
    seen = flat[:, 3] > 0
    if seen.any():
        colours, where = np.unique(flat[seen][:, :3], axis=0, return_inverse=True)
        new = soften(colours) if path.name.endswith('-scene.png') else earth(colours, biome)
        flat[seen, :3] = new[where.reshape(-1)]
    out.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(a).save(out, optimize=True)


def biome_of(path):
    """Which palette a file uses, from its folder or its name."""
    if path.name.startswith('battle-bg-ch'):
        return ['coast', 'forest', 'desert', 'mountain'][int(path.name[12]) - 1]
    return next((b for b in PALETTES if b in path.parts or path.name.startswith(b + '-')), None)


if __name__ == '__main__':
    if sys.argv[1:2] == ['--hex']:
        for h in sys.argv[3:]:
            print('#' + h, '#%02x%02x%02x' % tuple(earth([to_rgb(h.lstrip('#'))], sys.argv[2])[0]))
        sys.exit()
    for f in sorted(VIVID.rglob('*.png')):
        rel = f.relative_to(VIVID)
        if biome_of(rel):
            recolour(f, biome_of(rel), ROOT / rel)
            print(rel)
