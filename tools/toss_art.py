"""Beer Me art: trims the title lockup and cuts the call-out sheet into one file per word.

Drop ChatGPT's files in assets/can-toss/raw/ (names in docs/art-prompts.md), then run:
    python3 tools/toss_art.py                  (every sheet)
    python3 tools/toss_art.py crew-sit fx      (just these, so the other pictures stay as they are)
Flat magenta (#FF00FF) and near-white or near-black flat backgrounds come out see-through.
"""
import math
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent / 'assets' / 'can-toss'
RAW = ROOT / 'raw'
WORDS = ['caught', 'bank', 'downtown', 'grass', 'dog', 'fence', 'already', 'wide']   # the order of the rows in words.png

CREW = {'crew-sit': ['chair', 'couch1', 'couch2'], 'crew-stand': ['grill', 'fence'], 'crew-picnic': ['picnic1', 'picnic2'], 'crew-more': ['hammock', 'neighbor']}   # one friend per row: hands up, then got one
PROPS = ['couch', 'chair', 'grill', 'cooler', 'cooler-open', 'tv']   # left to right, top to bottom in props.png
PROPS2 = ['prop-table', 'prop-sprinkler', 'prop-football', 'flag-0', 'flag-1', 'flag-2']   # the same, in props2.png
FLAG_W = {'flag-0': 146, 'flag-1': 248, 'flag-2': 350}   # the game draws the flag wider as the wind picks up. These widths keep the cloth the same size in all three


def clear(im):
    """Magenta becomes see-through. A sheet that came back with a solid corner colour loses that colour too."""
    im = im.convert('RGBA'); px = im.load(); w, h = im.size
    bg = px[0, 0]
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if (r > 200 and g < 90 and b > 200) or (bg[3] and abs(r - bg[0]) + abs(g - bg[1]) + abs(b - bg[2]) < 24):
                px[x, y] = (0, 0, 0, 0)
    return im


def solid(im):
    """Near-invisible pixels go fully clear, so no faint wash shows over the game."""
    a = im.split()[3].point(lambda v: 0 if v <= 40 else v); out = Image.new('RGBA', im.size)
    out.paste(im, (0, 0), a.point(lambda v: 255 if v else 0)); out.putalpha(a); return out


def box(im):
    """What you can actually see. Stray near-invisible pixels don't count, so every word sits centered."""
    return im.split()[3].point(lambda a: 255 if a > 40 else 0).getbbox()


def rows(im, gap=8):
    """The bands of the image with something in them, top to bottom."""
    a = im.split()[3]; w, h = im.size; filled = [any(a.getpixel((x, y)) > 40 for x in range(0, w, 2)) for y in range(h)]
    out, start, empty = [], None, 0
    for y, f in enumerate(filled + [False] * gap):
        if f:
            if start is None: start = y
            empty = 0
        elif start is not None:
            empty += 1
            if empty >= gap: out.append((start, y - empty + 1)); start = None
    return [r for r in out if r[1] - r[0] > 12]


def cells(im):
    """Every separate sprite on a sheet, left to right, top to bottom, cropped to what you can see."""
    out = []
    for a, b in rows(im):
        band = im.crop((0, a, im.width, b))
        for l, r in rows(band.transpose(Image.TRANSPOSE)): c = band.crop((l, 0, r, band.height)); out.append(solid(c.crop(box(c))))
    return out


def on_feet(im):
    """Pads the sides so the feet are in the middle: both poses then stand on the same spot."""
    l, _, r, _ = box(im.crop((0, int(im.height * .93), im.width, im.height))); mid = (l + r) // 2; half = max(mid, im.width - mid)
    out = Image.new('RGBA', (half * 2, im.height)); out.paste(im, (half - mid, 0)); return out


def no_pole(im, name):
    """The game draws the flag's pole, so the painted one comes off: everything left of the first blue column goes."""
    px = im.load(); blue = lambda x: sum(px[x, y][3] > 200 and px[x, y][2] > px[x, y][0] + 90 for y in range(im.height))
    left = next(x for x in range(im.width) if blue(x) > im.height * .12); c = im.crop((left, 0, im.width, im.height)); top = next(y for y in range(c.height) if sum(c.getpixel((x, y))[2] > c.getpixel((x, y))[0] + 90 for x in range(24)) > 1)
    c = c.crop((0, max(0, top - 8), c.width, c.height)); c = c.crop((0, 0, c.width, box(c)[3]))
    out = Image.new('RGBA', (max(FLAG_W[name], c.width), c.height)); out.paste(c, (0, 0)); return out


def ripple(im, size, phase):
    """The same picture with its rows pushed a little from side to side: the next frame of smoke."""
    w, h = im.size; step = 4; out = Image.new('RGBA', (w + size * 2, h))
    for i in range(0, h, step):
        d = round(math.sin(i / 38 + phase) * size / step) * step + size
        out.paste(im.crop((0, i, w, min(h, i + step))), (d, i))
    return out


def effects():
    """fx.png has smoke (small, medium, large) and water (low, medium, high). The game shows three frames at one size, so each comes from the big ones."""
    if not wanted('fx'): return
    found = cells(clear(Image.open(RAW / 'fx.png')))
    if len(found) != 6: print(f'fx.png: found {len(found)} sprites, expected 6. Check the sheet.'); return
    _, _, big, _, mid, high = found
    for i in range(3): ripple(big, 8, i * 2.1).save(ROOT / f'smoke-{i}.png')
    w, h = high.size; low = high.resize((w, int(h * .9)), Image.NEAREST); mid = mid.resize((w, int(mid.height * w / mid.width)), Image.NEAREST)
    for i, c in enumerate((high, mid, low)): out = Image.new('RGBA', (w, h)); out.paste(c, (0, h - c.height)); out.save(ROOT / f'spray-{i}.png')
    print('smoke-0..2.png, spray-0..2.png')


def empty_hand():
    """crowd-thrower-2: the thrower waiting for the ball to come back. The ball comes off her hand and an open hand (borrowed from the fan on the couch) goes on."""
    if not (wanted('crowd-football') and (RAW / 'crew-sit.png').exists()): return
    im = cells(clear(Image.open(RAW / 'crowd-football.png')))[0]; px = im.load()
    for y in range(128):
        for x in range(115 if y < 81 else 88 if y < 96 else 80): px[x, y] = (0, 0, 0, 0)
    hand = cells(clear(Image.open(RAW / 'crew-sit.png')))[4].crop((238, 20, 331, 97))
    out = Image.new('RGBA', im.size); out.paste(hand, (10, 52)); out.alpha_composite(im); on_feet(out).save(ROOT / 'crowd-thrower-2.png'); print('crowd-thrower-2.png')


def plain_shoes(im):
    """Sneakers with no stripes on them, so they aren't anybody's brand."""
    px = im.load()
    for y in range(int(im.height * .905), im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a and b > 45 and b > r + 16: px[x, y] = (226, 226, 236, a)
    return im


def cut(sheet, names, fix=lambda c, n: c):
    if not wanted(sheet): return
    found = cells(clear(Image.open(RAW / f'{sheet}.png')))
    if len(found) != len(names): print(f'{sheet}.png: found {len(found)} sprites, expected {len(names)}. Check the sheet.'); return
    for n, c in zip(names, found): fix(c, n).save(ROOT / f'{n}.png'); print(f'{n}.png', c.size)


def wanted(sheet):
    return (RAW / f'{sheet}.png').exists() and (len(sys.argv) < 2 or sheet in sys.argv[1:])


def main():
    if wanted('logo'):
        im = clear(Image.open(RAW / 'logo.png')); solid(im.crop(box(im))).save(ROOT / 'logo.png'); print('logo.png')
    if wanted('words'):
        im = clear(Image.open(RAW / 'words.png')); bands = rows(im)
        if len(bands) != len(WORDS): print(f'words.png: found {len(bands)} rows, expected {len(WORDS)}. Check the sheet.')
        for name, (a, b) in zip(WORDS, bands):
            band = im.crop((0, a, im.width, b)); solid(band.crop(box(band))).save(ROOT / f'word-{name}.png'); print(f'word-{name}.png')
    cut('word-football', ['word-football'])
    if wanted('home'):
        Image.open(RAW / 'home.png').convert('RGB').resize((941, 1672), Image.LANCZOS).save(ROOT / 'home.png'); print('home.png')

    for sheet, ids in CREW.items(): cut(sheet, [f'crew-{i}-{pose}' for i in ids for pose in ('wait', 'got')], lambda c, n: on_feet(plain_shoes(c) if n.startswith(('crew-chair', 'crew-couch1')) else c))
    cut('props', [f'prop-{n}' for n in PROPS])
    cut('props2', PROPS2, lambda c, n: no_pole(c, n) if n in FLAG_W else c)
    cut('crowd-football', ['crowd-thrower-0', 'crowd-thrower-1', 'crowd-receiver-0', 'crowd-receiver-1'], lambda c, n: on_feet(c))
    empty_hand()
    effects()
    cut('dog', ['dog-0', 'dog-1'])
    if wanted('hand'): solid(clear(Image.open(RAW / 'hand.png')).resize((512, 768), Image.LANCZOS)).save(ROOT / 'hand.png'); print('hand.png')
    if wanted('yard'): Image.open(RAW / 'yard.png').convert('RGB').quantize(256, dither=Image.NONE).save(ROOT / 'backyard-bg.png'); print('backyard-bg.png')


def shrink():
    """Every picture down to 256 colours: pixel art loses nothing you can see, and the page loads a quarter of the bytes."""
    for f in sorted(ROOT.glob('*.png')) + sorted(RAW.glob('*.png')):
        im = Image.open(f)
        if im.mode == 'P': continue
        if im.mode == 'RGBA': q = im.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
        else: q = im.convert('RGB').quantize(256, dither=Image.Dither.FLOYDSTEINBERG)
        q.save(f, optimize=True)


if __name__ == '__main__':
    main()
    shrink()
