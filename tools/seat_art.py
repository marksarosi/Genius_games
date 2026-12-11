"""Builds the Seat Upgrade art from Mark's originals in assets/seat-upgrade/raw/.
Cuts the sheets into single frames, keys out the magenta, trims each to its figure and saves PNGs with see-through backgrounds.
  raw/player.png  one row: standing, four walking frames, sneaking  ->  player-0.png .. player-5.png
  raw/fans.png    four fans, each a row: sitting, standing, walking away  ->  fan-<row>-<sit|stand|away>.png
  raw/usher.png   (when it comes) one row: back turned, looking over the shoulder, facing you  ->  usher-0.png .. usher-2.png
Also copies the shared end card wall (assets/shared/raw/endcard-bg.png). Run: python3 tools/seat_art.py"""
import os, json
import numpy as np
from PIL import Image
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); A = os.path.join(H, 'assets', 'seat-upgrade'); RAW = os.path.join(A, 'raw')
def keyed(path):
    a = np.asarray(Image.open(path).convert('RGB')).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    bg = (r > 170) & (b > 170) & (g < 120) & (r - g > 90) & (b - g > 90)   # the magenta, and the pink fringe around it
    rgba = np.dstack([a, np.where(bg, 0, 255)]).astype(np.uint8); return Image.fromarray(rgba, 'RGBA'), ~bg
def runs(v, gap):   # stretches of True at least `gap` apart
    idx = np.where(v)[0]; out = []
    if not len(idx): return out
    s = p = idx[0]
    for i in idx[1:]:
        if i - p > gap: out.append((s, p + 1)); s = i
        p = i
    out.append((s, p + 1)); return out
def cut(im, fg, box, name):
    x0, y0, x1, y1 = box; m = fg[y0:y1, x0:x1]; ys, xs = np.where(m)
    c = im.crop((x0 + xs.min(), y0 + ys.min(), x0 + xs.max() + 1, y0 + ys.max() + 1)); c.save(os.path.join(A, name + '.png'), optimize=True); return c.size
meta = {}
im, fg = keyed(os.path.join(RAW, 'player.png'))
cols = [c for c in runs(fg.sum(0) > 2, 12) if c[1] - c[0] > 40]
meta['player'] = [cut(im, fg, (a, 0, b, im.height), f'player-{i}') for i, (a, b) in enumerate(cols)]
import glob
for f in glob.glob(os.path.join(A, 'fan-*.png')): os.remove(f)   # a new crowd replaces the old one
n = 0
for sheet in sorted(f for f in glob.glob(os.path.join(RAW, 'fans*.png')) if 'side' not in f):   # fans.png, fans2.png: one fan per row, sit / stand / away
    im, fg = keyed(sheet)
    rows = [r for r in runs(fg.sum(1) > 2, 12) if r[1] - r[0] > 40]
    if len(rows) != 3: rows = [(im.height * i // 3, im.height * (i + 1) // 3) for i in range(3)]   # raised arms bridge the gaps: cut a plain 3x3 grid
    for (y0, y1) in rows:
        cs = [c for c in runs(fg[y0:y1].sum(0) > 2, 12) if c[1] - c[0] > 40]
        if len(cs) != 3: cs = [(im.width * i // 3, im.width * (i + 1) // 3) for i in range(3)]
        for ci, (x0, x1) in enumerate(cs[:3]): k = f'fan-{n}-{["sit", "stand", "away"][ci]}'; meta[k] = cut(im, fg, (x0, y0, x1, y1), k)
        n += 1
if os.path.exists(os.path.join(RAW, 'usher.png')):
    im, fg = keyed(os.path.join(RAW, 'usher.png'))
    cols = [c for c in runs(fg.sum(0) > 2, 12) if c[1] - c[0] > 40]
    meta['usher'] = [cut(im, fg, (a, 0, b, im.height), f'usher-{i}') for i, (a, b) in enumerate(cols[:3])]
n = 0
for sheet in sorted(glob.glob(os.path.join(RAW, 'fans-side*.png'))):   # the crowd in profile, facing the field: one fan per row, sitting then cheering
    im, fg = keyed(sheet)
    rows = [r for r in runs(fg.sum(1) > 2, 12) if r[1] - r[0] > 40]
    for (y0, y1) in rows:
        cs = [c for c in runs(fg[y0:y1].sum(0) > 2, 12) if c[1] - c[0] > 40]
        if len(cs) != 2: cs = [(0, im.width // 2), (im.width // 2, im.width)]
        for ci, (x0, x1) in enumerate(cs[:2]): k = f'fan-{n}-side-{["sit", "stand"][ci]}'; meta[k] = cut(im, fg, (x0, y0, x1, y1), k)
        n += 1
for n in ('binoculars', 'caught', 'win-50'):   # single sprites: key and trim
    if os.path.exists(os.path.join(RAW, n + '.png')):
        im, fg = keyed(os.path.join(RAW, n + '.png')); meta[n] = cut(im, fg, (0, 0, im.width, im.height), n)
for n in ('stands-bg', 'aisle-bg'):   # backgrounds: no keying, straight across
    if os.path.exists(os.path.join(RAW, n + '.png')): Image.open(os.path.join(RAW, n + '.png')).convert('RGB').save(os.path.join(A, n + '.png'), optimize=True)
json.dump(meta, open(os.path.join(A, 'meta.json'), 'w'))
e = os.path.join(H, 'assets', 'shared', 'raw', 'endcard-bg.png')
if os.path.exists(e): Image.open(e).convert('RGB').save(os.path.join(H, 'assets', 'shared', 'endcard-bg.png'), optimize=True)
print(json.dumps(meta))
