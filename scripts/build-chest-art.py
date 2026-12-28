"""Builds public/loot/chests.png and public/loot/light.png from Admurin's chests (docs/credits.md).

chests.png: 48 x 32 frames, 10 across (0-4 the shut chest hopping, 5-9 opening), one row a colour, in the
order of ROWS. The first four are the artist's own colours; the rest are recolours of his black chest.
light.png: 64 x 48 frames, 4 across, one row a rarity: the light that comes out. Drawn here.
"""
from PIL import Image
import math, pathlib

root = pathlib.Path(__file__).resolve().parent.parent
src = Image.open(root / 'scripts/chest-art-source.png').convert('RGBA')
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
# the black chest's eight colours: outline, body, body in shade, trim, body in light, trim in light, trim in shade, inside
BLACK = [rgb(h) for h in '44281d 1a1a1a 0c0c0c 87674d 292929 a99778 5b3f34 070707'.split()]
NEW = {
    'green': '3a2a14 2f5a34 1f4226 8a6a3a 437a48 c9a866 5f4724 0d1c10',
    'teal': '1d2b44 1c6a72 124a54 b8c4d6 2a8f96 eef4ff 5a6a86 06242a',
    'rare': '7a4a0c d9a21c b87f10 f7e08a f0c23a fffbe0 c98f1e 4a2c04',
    'epic': '2a1450 6f35b8 52248f c9b8f0 9152d6 f0e8ff 7a5fc0 1c0a38',
    'legendary': '5a1206 d8401a a82a0e ffc23a ff6a2a fff0a0 d88a12 3a0a02',
}
ROWS = ['wood', 'black', 'red', 'white', *NEW]

def strip(k):  # the artist's colour k as one row of ten frames
    out = Image.new('RGBA', (480, 32))
    for half in range(2):
        out.paste(src.crop((0, k * 64 + half * 32, 240, k * 64 + half * 32 + 32)), (half * 240, 0))
    return out

sheet = Image.new('RGBA', (480, 32 * len(ROWS)))
for y in range(4):
    sheet.paste(strip(y), (0, y * 32))
for y, name in enumerate(NEW, 4):
    row, to = strip(1), dict(zip(BLACK, map(rgb, NEW[name].split())))
    row.putdata([(*to[p[:3]], 255) if p[3] else p for p in row.getdata()])
    sheet.paste(row, (0, y * 32))
(root / 'public/loot').mkdir(parents=True, exist_ok=True)
sheet.save(root / 'public/loot/chests.png')

LIGHT = {'rare': ('fffbe0', 'f0c23a'), 'epic': ('f0e8ff', '9152d6'), 'legendary': ('fff0a0', 'ff6a2a')}
light = Image.new('RGBA', (256, 48 * 3))
for y, (name, (core, glow)) in enumerate(LIGHT.items()):
    for f in range(4):
        cx, cy, reach = 24, 44, [14, 30, 42, 42][f]
        for px in range(64):
            for py in range(48):
                dx, dy = px - cx + .5, cy - py - .5
                d = math.hypot(dx, dy)
                if dy <= 0 or d > reach: continue
                ray = math.cos(math.atan2(dx, dy) * 11 + (f % 2) * math.pi)  # beams, swapping places each frame
                if d < 8 or ray > .25 + d / 90:
                    a = 230 if d < reach * .45 else 150 if d < reach * .75 else 80
                    light.putpixel((f * 64 + px, y * 48 + py), (*rgb(core if d < reach * .4 else glow), a))
light.save(root / 'public/loot/light.png')
print(ROWS)
