"""Beer Me art: trims the title lockup and cuts the call-out sheet into one file per word.

Drop ChatGPT's files in assets/can-toss/raw/ (names in docs/art-prompts.md), then run:
    python3 tools/toss_art.py
Flat magenta (#FF00FF) and near-white or near-black flat backgrounds come out see-through.
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent / 'assets' / 'can-toss'
RAW = ROOT / 'raw'
WORDS = ['caught', 'bank', 'downtown', 'grass', 'dog', 'fence', 'already', 'wide']   # the order of the rows in words.png

CREW = {'crew-sit': ['chair', 'couch1', 'couch2'], 'crew-stand': ['grill', 'fence']}   # one friend per row: hands up, then got one
PROPS = ['couch', 'chair', 'grill', 'cooler', 'cooler-open', 'tv']   # left to right, top to bottom in props.png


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


def cut(sheet, names, fix=lambda c: c):
    if not (RAW / f'{sheet}.png').exists(): return
    found = cells(clear(Image.open(RAW / f'{sheet}.png')))
    if len(found) != len(names): print(f'{sheet}.png: found {len(found)} sprites, expected {len(names)}. Check the sheet.'); return
    for n, c in zip(names, found): fix(c).save(ROOT / f'{n}.png'); print(f'{n}.png', c.size)


def main():
    if (RAW / 'logo.png').exists():
        im = clear(Image.open(RAW / 'logo.png')); solid(im.crop(box(im))).save(ROOT / 'logo.png'); print('logo.png')
    if (RAW / 'words.png').exists():
        im = clear(Image.open(RAW / 'words.png')); bands = rows(im)
        if len(bands) != len(WORDS): print(f'words.png: found {len(bands)} rows, expected {len(WORDS)}. Check the sheet.')
        for name, (a, b) in zip(WORDS, bands):
            band = im.crop((0, a, im.width, b)); solid(band.crop(box(band))).save(ROOT / f'word-{name}.png'); print(f'word-{name}.png')
    if (RAW / 'home.png').exists():
        Image.open(RAW / 'home.png').convert('RGB').resize((941, 1672), Image.LANCZOS).save(ROOT / 'home.png'); print('home.png')

    for sheet, ids in CREW.items(): cut(sheet, [f'crew-{i}-{pose}' for i in ids for pose in ('wait', 'got')], on_feet)
    cut('props', [f'prop-{n}' for n in PROPS])
    cut('dog', ['dog-0', 'dog-1'])
    if (RAW / 'hand.png').exists(): solid(clear(Image.open(RAW / 'hand.png')).resize((512, 768), Image.LANCZOS)).save(ROOT / 'hand.png'); print('hand.png')
    if (RAW / 'yard.png').exists(): Image.open(RAW / 'yard.png').convert('RGB').quantize(256, dither=Image.NONE).save(ROOT / 'backyard-bg.png'); print('backyard-bg.png')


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
