"""Can Toss art: trims the title lockup and cuts the call-out sheet into one file per word.

Drop ChatGPT's files in assets/can-toss/raw/ (logo.png, words.png, home.png), then run:
    python3 tools/toss_art.py
Flat magenta (#FF00FF) and near-white or near-black flat backgrounds come out see-through.
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent / 'assets' / 'can-toss'
RAW = ROOT / 'raw'
WORDS = ['caught', 'bank', 'downtown', 'grass', 'dog', 'fence', 'already', 'wide']   # the order of the rows in words.png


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
    r, g, b, a = im.split(); return Image.merge('RGBA', (r, g, b, a.point(lambda v: 0 if v <= 40 else v)))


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


if __name__ == '__main__':
    main()
