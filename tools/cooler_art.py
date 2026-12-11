"""Builds Cooler Tetris art for the web from Mark's ChatGPT originals.
Originals live in assets/cooler-tetris/raw/ (and assets/shared/raw/ for the Kick the Can hand and can).
Run: python3 tools/cooler_art.py   Writes assets/cooler-tetris/*.png and meta.json."""
import os, json
import numpy as np
from PIL import Image, ImageDraw
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); A = os.path.join(H, 'assets', 'cooler-tetris'); RAW = os.path.join(A, 'raw'); SH = os.path.join(H, 'assets', 'shared', 'raw')
CELL = 192   # pixels per square in the game files
def load(n, d=RAW): return Image.open(os.path.join(d, n)).convert('RGBA')
def save(im, n): im.save(os.path.join(A, n), optimize=True); print('wrote', n, im.size)
def fit(im, w, h): return im.resize((w, h), Image.LANCZOS)
def trim(im):   # cut to what's not see-through
    a = np.asarray(im)[..., 3]; ys, xs = np.where(a > 16); return im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))

# pieces: each one trimmed, then fit to its exact grid shape
for n, (w, h) in {'piece-can': (1, 1), 'piece-can-cold': (1, 1), 'piece-can-warm': (1, 1), 'piece-dip': (1, 1), 'piece-ice': (2, 2), 'piece-brats': (2, 1), 'piece-buns': (3, 1)}.items():
    save(fit(trim(load(n + '.png')), w * CELL, h * CELL), n + '.png')

# the open cooler: lift it off its own patch of asphalt, so it sits on lot-bg
c = load('cooler-open.png'); m = Image.new('L', c.size, 0); d = ImageDraw.Draw(m)
BODY = (86, 208, 939, 1430); d.rounded_rectangle(BODY, 44, fill=255)
for box in [(16, 592, 104, 934), (921, 592, 1008, 934)]: d.rounded_rectangle(box, 24, fill=255)   # the handles
c.putalpha(m)
px = np.asarray(c.convert('RGB')).astype(int)   # the empty floor: the pale blue-white, below the band of back wall
fl = (abs(px[..., 0] - 221) < 10) & (abs(px[..., 1] - 238) < 10) & (abs(px[..., 2] - 253) < 10)
rows = np.where(fl.sum(1) > 500)[0]; cols = np.where(fl.sum(0) > 700)[0]
x0, x1, y0, y1 = int(cols[0]), int(cols[-1]) + 1, int(rows[0]), int(rows[-1]) + 1
k = 768 / c.width; save(fit(c, 768, round(c.height * k)), 'cooler-open.png')
floor = {'x': round(x0 / c.width, 4), 'y': round(y0 / c.height, 4), 'w': round((x1 - x0) / c.width, 4), 'h': round((y1 - y0) / c.height, 4)}

# the lid: placed over the cooler's body, in the same frame as cooler-open.png, so the game draws both in one place
lid = trim(load('cooler-lid.png')); bw, bh = BODY[2] - BODY[0], BODY[3] - BODY[1]
frame = Image.new('RGBA', c.size, (0, 0, 0, 0)); frame.alpha_composite(fit(lid, bw, bh), (BODY[0], BODY[1]))
save(fit(frame, 768, round(c.height * k)), 'cooler-lid.png')

save(fit(load('lot-bg.png'), 768, 1152), 'lot-bg.png')
s = load('cooler-states.png'); save(fit(s, 1200, round(s.height * 1200 / s.width)), 'cooler-states.png')

# kickoff: the catch hand from Kick the Can, with the can in its fist (the same trick Kick the Can uses)
hand = load('catch.png', SH); can = load('can-0.png', SH); box = [.2167, .0769, .8313, .4354]   # where the can sits in the hand, from Kick the Can's meta.json
W, Hh = hand.size; bx0, by0, bx1, by1 = round(box[0] * W), round(box[1] * Hh), round(box[2] * W), round(box[3] * Hh)
out = Image.new('RGBA', hand.size, (0, 0, 0, 0)); out.alpha_composite(fit(can, bx1 - bx0, by1 - by0), (bx0, by0)); out.alpha_composite(hand)
save(out, 'kickoff-cold.png')

# the home screen, the front door: as is
if os.path.exists(os.path.join(RAW, 'home.png')): save(load('home.png').convert('RGB'), 'home.png')

# the COOLER TETRIS lockup, trimmed
if os.path.exists(os.path.join(RAW, 'logo.png')):
    lg = trim(load('logo.png')); save(fit(lg, 1000, round(lg.height * 1000 / lg.width)), 'logo.png')

# the call-outs: words.png has one per row, top to bottom in this order. Cut at the see-through gaps between rows
WORDS = ['lidshut', 'nolid', 'kickoff', 'warmcan', 'warmcans']
if os.path.exists(os.path.join(RAW, 'words.png')):
    wd = load('words.png'); al = np.asarray(wd)[..., 3] > 16; on = al.sum(1) > 4; runs = []; y = 0
    while y < len(on):
        if on[y]:
            y0 = y
            while y < len(on) and on[y]: y += 1
            if y - y0 > 20: runs.append((y0, y))
        y += 1
    if len(runs) != len(WORDS): print('words.png: found', len(runs), 'rows, expected', len(WORDS), '- check the image')
    for k, (y0, y1) in zip(WORDS, runs):
        im = trim(wd.crop((0, y0, wd.width, y1))); save(fit(im, 1000, round(im.height * 1000 / im.width)), 'word-' + k + '.png')

json.dump({'floor': floor}, open(os.path.join(A, 'meta.json'), 'w')); print('floor', floor)
