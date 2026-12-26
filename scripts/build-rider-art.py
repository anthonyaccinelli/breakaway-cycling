"""Anthony's first-person rider (Dec 26) -> cycle-quest/rider-fpv-art.js and Spindlkin's copy.

art/rider-fpv/ holds his five pieces on one shared 340 x 210 canvas, drawn at half the size of the
600-wide template. They are doubled with Scale2x, which only ever uses his own colours and keeps
curves crisp at the road's pixel size. Run again after replacing any piece:
    python3 scripts/build-rider-art.py
"""
import base64, io, os
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
# The jersey is drawn in yellow; the game wears the side view's green (road-view.js: jersey), light then shade.
JERSEY = {(255, 238, 25): (0x2F, 0x9A, 0x5A), (165, 154, 16): (0x1F, 0x6E, 0x40)}
SIZE, PIVOT = (600, 342), (300, 310)  # the bike leans around PIVOT


def piece(name):
    im = Image.open(os.path.join(ROOT, 'art/rider-fpv', name + '.png')).convert('RGBA')
    im.putdata([(*JERSEY.get((r, g, b), (r, g, b)), 255) if a >= 128 else (0, 0, 0, 0) for r, g, b, a in im.getdata()])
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
        flat.alpha_composite(piece(n))
    out = Image.new('RGBA', SIZE)
    out.paste(scale2x(flat), (300 - 170 * 2, 250 - 156 * 2))  # the stem's centre and bar line on the template's
    buf = io.BytesIO()
    out.save(buf, 'PNG', optimize=True)
    return 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode()


bars, arms = layer('handlebars'), layer('left-arm', 'right-arm', 'left-hand', 'right-hand')
note = ("// Anthony's first-person rider art (Dec 26), built from art/rider-fpv/ by scripts/build-rider-art.py.\n"
        '// Two transparent layers: the handlebars, and the arms with hands on the hoods.\n'
        '// `pivot` is the point in each layer that the bike leans around.\n')
with open(os.path.join(ROOT, 'cycle-quest/rider-fpv-art.js'), 'w') as f:
    f.write(note + 'export const RIDER_ART = {\n' + ',\n'.join(
        "  %s: {\n    pivot: [%d, %d],\n    src: '%s'\n  }" % (k, *PIVOT, v) for k, v in (('bars', bars), ('hoods', arms))) + '\n};\n')
with open(os.path.join(ROOT, 'games/spindlkin/src/spindlkin-rider-art.ts'), 'w') as f:
    f.write(note + 'export const RIDER_ART:Record<string,{pivot:number[];src:string}>= {\n' + ''.join(
        "  %s: { pivot: [%d, %d], src: '%s' },\n" % (k, *PIVOT, v) for k, v in (('bars', bars), ('hoods', arms))) + '};\n')
print('bars', len(bars), 'arms', len(arms))
