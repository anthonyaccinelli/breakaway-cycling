"""Anthony's first-person rider (Dec 26) -> cycle-quest/rider-fpv-art.js and Spindlkin's copy.

art/rider-fpv/ holds his five pieces on one shared 340 x 210 canvas, drawn at half the size of the
600-wide template. They are doubled with Scale2x, which only ever uses his own colours and keeps
curves crisp at the road's pixel size. The sleeves and gloves are his second
set (Dec 26); the right side is his left mirrored. Jacket and skin colours are swapped in the games
(DRAWN in road-fpv.js), so keep the drawn colours exact. Run again after replacing any piece:
    python3 scripts/build-rider-art.py
"""
import base64, io, os
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SIZE, PIVOT = (600, 342), (300, 310)  # the bike leans around PIVOT


def piece(name):
    im = Image.open(os.path.join(ROOT, 'art/rider-fpv', name + '.png')).convert('RGBA')
    im.putdata([(r, g, b, 255) if a >= 128 else (0, 0, 0, 0) for r, g, b, a in im.getdata()])
    return im


def scale2x(im):
    w, h = im.size
    s, out = im.load(), Image.new('RGBA', (w * 2, h * 2))
    d = out.load()
    for y in range(h):
        for x in range(w):
            p = s[x, y]
            a, b = s[x, max(0, y - 1)], s[min(w - 1, x + 1), y]
            c, e = s[max(0, x - 1), y], s[x, min(h - 1, y + 1)]
            d[2 * x, 2 * y] = a if c == a and c != e and a != b else p
            d[2 * x + 1, 2 * y] = b if a == b and a != c and b != e else p
            d[2 * x, 2 * y + 1] = c if e == c and e != b and c != a else p
            d[2 * x + 1, 2 * y + 1] = e if b == e and b != a and e != c else p
    return out


def layer(*names):
    flat = Image.new('RGBA', (340, 210))
    for n in names:
        flat.alpha_composite(piece(n) if isinstance(n, str) else n)
    out = Image.new('RGBA', SIZE)
    out.paste(scale2x(flat), (300 - 170 * 2, 250 - 156 * 2))  # the stem's centre and bar line on the template's
    buf = io.BytesIO()
    out.save(buf, 'PNG', optimize=True)
    return 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode()


# Handlebars by gear tier (owner, Dec 31), lowest first: the tape is the owner's drawing for that tier
# (handlebars-<tier>.png), the stem is the plain bars' own in Pantone Cool Gray 11 C with Black C shadows.
# Add 'mithral' and 'dragonbone' when their art arrives. The plain bars keep their grey stem.
TIERS = ['bronze', 'silver', 'gold']
STEM = {(0x9c, 0x9c, 0x9f): (0x53, 0x56, 0x5a), (0x9a, 0x9a, 0x9c): (0x53, 0x56, 0x5a),
        (0x96, 0x96, 0x99): (0x53, 0x56, 0x5a), (0x50, 0x4e, 0x4e): (0x2d, 0x29, 0x26)}


def tier_layer(tier):
    tape, plain = piece('handlebars-' + tier), piece('handlebars')
    tape.paste((0, 0, 0, 0), (163, 179, 177, 210))  # the tier drawing's own stem, under the bar
    for y in range(plain.height):
        for x in range(plain.width):
            r, g, b, a = plain.getpixel((x, y))
            if a and (r, g, b) in STEM:
                tape.putpixel((x, y), (*STEM[r, g, b], 255))
    return layer(tape)


tier_bars = [tier_layer(t) for t in TIERS]
bars, arms = layer('handlebars'), layer('left-arm', 'right-arm', 'left-hand', 'right-hand')
note = ("// Anthony's first-person rider art (Dec 26), built from art/rider-fpv/ by scripts/build-rider-art.py.\n"
        '// Two transparent layers: the handlebars, and the arms with hands on the hoods.\n'
        '// `pivot` is the point in each layer that the bike leans around.\n'
        '// TIER_BARS: the handlebars for each gear tier (bronze, silver, gold); plain bars are in RIDER_ART.\n')
with open(os.path.join(ROOT, 'cycle-quest/rider-fpv-art.js'), 'w') as f:
    f.write(note + 'export const RIDER_ART = {\n' + ',\n'.join(
        "  %s: {\n    pivot: [%d, %d],\n    src: '%s'\n  }" % (k, *PIVOT, v) for k, v in (('bars', bars), ('hoods', arms))) + '\n};\n'
            + 'export const TIER_BARS = [\n' + ',\n'.join("  { pivot: [%d, %d], src: '%s' }" % (*PIVOT, v) for v in tier_bars) + '\n];\n')
with open(os.path.join(ROOT, 'games/spindlkin/src/spindlkin-rider-art.ts'), 'w') as f:
    f.write(note + 'export const RIDER_ART:Record<string,{pivot:number[];src:string}>= {\n' + ''.join(
        "  %s: { pivot: [%d, %d], src: '%s' },\n" % (k, *PIVOT, v) for k, v in (('bars', bars), ('hoods', arms))) + '};\n'
            + 'export const TIER_BARS:{pivot:number[];src:string}[]=[\n' + ''.join("  { pivot: [%d, %d], src: '%s' },\n" % (*PIVOT, v) for v in tier_bars) + '];\n')
print('bars', len(bars), 'arms', len(arms))
