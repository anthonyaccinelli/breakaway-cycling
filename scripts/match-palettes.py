#!/usr/bin/env python3
"""One palette per biome (owner, Dec 31): the road and scenery art in the colours of the owner's battlefields.

Reads the art as it was drawn from art-originals/road/ and writes the recoloured copy to
art-originals/vivid/cycle-quest/road/; scripts/earth-tones.py then makes the colours the games show. Colours only: every shape, pixel
position and transparency stays as drawn. Run it by hand after changing a palette:
    python3 scripts/match-palettes.py
New art from the owner goes straight into cycle-quest/road/ and is never recoloured; delete its
old copy from art-originals/ so this script leaves it alone.
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'art-originals/road', ROOT / 'art-originals/vivid/cycle-quest/road'

# old colour -> new colour. New ones are the battlefields' own (battle-bg-ch1..4) or a step between two of them.
MAPS = {
    'coast': """
      d6ecf4 85fcff  9acbea 85fcff  69addf 6cecff  3f8fd0 53d6ff  fffbe6 ffce03  fff0b8 ffe06a
      2c7fbb 393bff  226aa1 2f30dc  4f9ed4 39aeff  58a7da 39aeff  4797cf 39aeff  6db6e3 ffffff  3888c3 39aeff
      6c98b4 5fa6e6  82abc3 72bdf0  9bbdd0 9fe9fb
      7b5a40 8f6234  9a7656 bc8642  5d4230 694524  4f7a4a 3e7a40  6c9a5a 61b663  e8f7ff ffffff
      d4e6f3 cdf8ff
      245a4b 2f5d31  173f37 183519  3f7f66 4a8b4c  5b3a24 4f3825  6e4a2c 7c583a
      a7a35a bc8642  d6cf86 ecad5c  a58a6a bc8642  cdb592 f5d0a0  7e6648 8f6234
      3f7f2e 3e7a40  7f9a5a bc8642  c9c27a ecad5c
      e8d4a0 ecad5c  d6c08c d99a4e  8fb06a f5d0a0  f6e8be f5d0a0  a39b88 bc8642  7a6442 8f6234  ccb680 d99a4e
      bdb5a0 ecad5c  76985a bc8642  a6c27a fbe3c3  faf4e8 fbe3c3  f0c4ba f9f9f9
      c2a679 ecad5c  a88d64 bc8642  d6bd8e f5d0a0  8a8371 8f6234  6b583c 694524  8a7550 bc8642""",
    'forest': """
      dcebbd c8f0c0  a9d6bd a4e4bb  78b9b9 82d6c0  4f98ad 63c3bf
      7fb0a6 7cc792  8fbcb0 8bd19c  a3c9b8 a4e4bb
      2f6a54 357751  3f7f63 459b6a  5a9a72 61b663  cfe2d6 d3efd0
      2f7a43 3e7a40  1f5a35 2f5d31  56a253 61b663  5b3a24 4f3825  6e4a2c 7c583a
      3f8a34 459b6a  2f6a2a 357751  64ad4a 5eb670  3f7f2e 3e7a40  77bf49 7cc77a
      8b8f99 76614b  b3b7c0 a08a70  6b6e78 5a4a39
      966c44 7c583a  5aa53b 61b663  704e30 5f432c  805a38 6d4d33  aa7e52 8d6a47  8d8676 76614b  543c26 4b3e30
      5c422a 4f3825  a49c8a 8d6a47  438a30 459b6a  c4b08e a08a70  608c3c 4a8b4c
      5a3f2a 5f432c  4a3322 4b3e30  76543a 7c583a  77705f 5a4a39  163626 0c250d  24503a 183519""",
    'desert': """
      f2bf7c c6dedd  e6d6b0 b2d3d7  8fbde3 b2d3d7  5d9fd6 9cc4ca  fff3c4 e2ba56  ffd98a efc05e  f0d9c0 f1d2a8
      c39fae d98f55  d2b0b6 e0a068  ddc0bd f1d2a8
      c0703f bb5442  a75c33 a34a3c  8a4626 8d4639  d48553 e5b073
      4c6b48 565530  34503a 3f3f22  6f8f62 827c48  5b3a24 57441a
      d2b43c b3ae83  f2d14c e5d9a0  a88e2c 826126  8e9a76 827c48  6f7c5e 565530  b2bd98 b3ae83  c9c99a b3ae83
      8b8f99 995c28  b3b7c0 e5b073  6b6e78 7c392c  3f7f2e 565530
      deaa68 e5b073  d9a868 e68b3c  ca9658 d69a58  eec080 f1d2a8  b49a78 d69a58  a4723e 995c28  b8844a c27a3a
      c9b08e e5b073  c79456 cf7630  e6bb7f e5b073  f4d296 f1d2a8  966838 7c392c
      9a4f2c 9e4b2f  7f3f22 7c392c  b8653a bb5442  9c835f 995c28  55271a 5f2e26  733624 7c392c""",
    'mountain': """
      dde6f5 e3edf4  a9c2e8 ccdeed  7a9fd8 b4cde0  4f7cc4 9dbbd0  d2ddef ccdeed
      6b7ea8 8da3ab  6b7fa8 8da3ab  6b7da8 8da3ab  6a7fa9 8da3ab  6c7ea8 8da3ab  fefefe f0f0f0  ffffff f0f0f0
      55657f 4a635a  66789a 6b8483  7c8eb0 ccdeed
      2d6a4f 2a412d  1f4e3c 111d12  4f8f68 ccdeed  f3f7fc f0f0f0  5b3a24 111d12  6e4a2c 2a412d
      7d8394 8da3ab  5f6475 667a82  aab0bf ccdeed  557c47 2a412d  86ae6b 8da3ab  3f7f2e 2a412d
      e6eef8 f0f0f0  6f9a5a ccdeed  b2c4da b4cde0  cedaea ccdeed  9a9ca6 8da3ab  6880a6 8da3ab  c4d2e4 ccdeed
      b4b6bf ccdeed  5c8549 8da3ab  aabed6 b4cde0
      4c5060 4d5d63  7b8193 8da3ab  80828c 667a82  2b3140 111d12  3c4458 2a412d""",
}
# Painted art with hundreds of shades: each takes the matching step of a ramp, by brightness, so the
# brushwork stays. (dark .. light). grass: only its green pixels; road: the rest.
RAMPS = {
    'forest/near.png': {'all': '0c250d 183519 2f5d31 3e7a40 4a8b4c 61b663'},
    'forest/fpv/road.png': {'grass': '357751 459b6a 61b663 7cc77a', 'road': '362f26 4f3825 5f432c 7c583a a08a70'},
    'coast/fpv/road.png': {'all': '8f6234 a87639 bc8642 d99a4e ecad5c'},
    'desert/fpv/road.png': {'all': '995c28 c98848 e5b073 ebc18b f1d2a8'},
    'mountain/fpv/road.png': {'all': '667a82 8da3ab a5bac4 b9cdd8 ccdeed'},
}
rgb = lambda h: tuple(int(h[i : i + 2], 16) for i in (0, 2, 4))
lum = lambda c: 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]


def ramped(px, spec):
    green = lambda c: c[1] > c[0] and c[1] > c[2]
    out = {}
    for part, ramp in spec.items():
        ramp = [rgb(h) for h in ramp.split()]
        mine = [c for c in px if c[3] and (part == 'all' or green(c) == (part == 'grass'))]
        lums = sorted(lum(c) for c in mine)
        if not lums:
            continue
        lo, hi = lums[len(lums) // 50], lums[-1 - len(lums) // 50]
        for c in set(mine):
            t = min(1, max(0, (lum(c) - lo) / (hi - lo or 1))) * (len(ramp) - 1)
            i = min(len(ramp) - 2, int(t))
            f = round((t - i) * 3) / 3  # a few steps between two ramp colours, not a smooth blend
            out[c] = tuple(round(a + (b - a) * f) for a, b in zip(ramp[i], ramp[i + 1])) + (c[3],)
    return out


def main():
    for src in sorted(SRC.rglob('*.png')):
        rel = src.relative_to(SRC).as_posix()
        words = MAPS[rel.split('/')[0]].split()
        table = {rgb(a): rgb(b) for a, b in zip(words[::2], words[1::2])}
        im = Image.open(src).convert('RGBA')
        px = list(im.get_flattened_data())
        ramp = ramped(px, RAMPS[rel]) if rel in RAMPS else None
        new = [ramp.get(p, p) if ramp else (*table.get(p[:3], p[:3]), p[3]) if p[3] else p for p in px]
        kept = {'%02x%02x%02x' % p[:3] for p in px if p[3] and not ramp and p[:3] not in table}
        if kept:
            print(rel, 'keeps', *sorted(kept))
        im.putdata(new)
        im.save(OUT / rel, optimize=True)


main()
