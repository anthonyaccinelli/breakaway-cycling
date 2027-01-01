"""Pine Forest's trees are the owner's three pines (Jan 1 2027): cut from his sheet as drawn, and the
distant tree lines (road/forest/near.png and mid.png) planted with smaller copies of the same three.
    python3 scripts/forest-trees.py [sheet.png]
Without a sheet it uses the three cut trees already in road/forest/fpv/. The ground under the tree line
is the old picture's (art-originals/replaced/forest/)."""
import random
import sys
from collections import Counter
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
FPV = ROOT / 'cycle-quest/road/forest/fpv'
BOXES = {'pine-a': (1147, 464, 1199, 596), 'pine-b': (1217, 490, 1270, 596), 'pine-c': (1295, 444, 1343, 596)}


def solid(im):
    """The game draws a pixel or it does not: no half-clear edges."""
    im = im.convert('RGBA')
    im.putdata([(r, g, b, 255) if a >= 128 else (0, 0, 0, 0) for r, g, b, a in im.getdata()])
    return im


def smaller(im, height):
    """Each pixel takes the most common colour it covers, so a small tree keeps the drawn colours."""
    width = max(1, round(im.width * height / im.height))
    out, src = Image.new('RGBA', (width, height)), im.load()
    for y in range(height):
        for x in range(width):
            xs = range(x * im.width // width, max(x * im.width // width + 1, (x + 1) * im.width // width))
            ys = range(y * im.height // height, max(y * im.height // height + 1, (y + 1) * im.height // height))
            out.putpixel((x, y), Counter(src[i, j] for i in xs for j in ys).most_common(1)[0][0])
    return out


if len(sys.argv) > 1:
    sheet = Image.open(sys.argv[1])
    for name, box in BOXES.items():
        solid(sheet.crop(box)).save(FPV / (name + '.png'), optimize=True)
pines = [Image.open(FPV / (n + '.png')).convert('RGBA') for n in BOXES]

old = Image.open(ROOT / 'art-originals/replaced/forest/near.png').convert('RGBA')
GROUND = 332  # the first row of solid ground in the old picture
line = Image.new('RGBA', old.size)
line.paste(old.crop((0, GROUND, old.width, old.height)), (0, GROUND))
rng = random.Random(7)
cache = {}
for row, (gap, scale, feet) in enumerate([((9, 17), 0.5, 4), ((15, 34), 0.66, 1)]):  # back row, then front
    x = 0
    while x < old.width:
        i = rng.randrange(3)
        h = round(pines[i].height * scale)
        tree = cache.setdefault((i, h), smaller(pines[i], h))
        for at in (x, x - old.width):  # the picture repeats, so a tree over the right edge starts at the left
            if at > -tree.width:
                line.alpha_composite(tree, (max(0, at), GROUND - h - feet + 3), (max(0, -at), 0))
        x += rng.randint(*gap)
line.save(ROOT / 'cycle-quest/road/forest/near.png', optimize=True)

# The ridge behind: the same three, smaller again, standing on the old ridge's rise and fall.
old = Image.open(ROOT / 'art-originals/replaced/forest/mid.png').convert('RGBA')
alpha = old.getchannel('A').load()
top = [next(y for y in range(old.height) if alpha[x, y]) for x in range(old.width)]
ridge = [sum(top[(x + d) % old.width] for d in range(-24, 25)) // 49 for x in range(old.width)]
fill = old.load()
line = Image.new('RGBA', old.size)
for x in range(old.width):
    for y in range(ridge[x] + 24, old.height):
        line.putpixel((x, y), fill[x, y])
for drop, gap in ((12, (5, 11)), (26, (6, 12)), (42, (6, 12))):
    x = 0
    while x < old.width:
        i = rng.randrange(3)
        h = round(pines[i].height * 0.24)
        tree = cache.setdefault((i, h), smaller(pines[i], h))
        y = ridge[x] + drop - h + 14
        for at in (x, x - old.width):
            if at > -tree.width:
                line.alpha_composite(tree, (max(0, at), y), (max(0, -at), 0))
        x += rng.randint(*gap)
line.save(ROOT / 'cycle-quest/road/forest/mid.png', optimize=True)
