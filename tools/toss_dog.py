"""Beer Me: the dog with the stolen can. ChatGPT won't draw it, so this puts our can in the mouth of our dog.

Run after toss_art.py:
    python3 tools/toss_dog.py
Reads dog-0.png, dog-1.png and can.png in assets/can-toss/, writes dog-can-right-0.png, dog-can-right-1.png and the same two
for left. Left is its own picture, not a flip, so the label never reads backwards.
"""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent / 'assets' / 'can-toss'
PAD = 48   # room for the can past the nose, the same on both sides so the dog stays centered
SHIFT = [0, -18]   # how far left the head sits in each frame. All points below are for frame 0
UPPER = [(530, 0), (672, 0), (672, 72), (650, 84), (634, 99), (600, 102), (566, 102), (553, 94), (546, 84), (530, 80)]   # the top of the head down to the lip: goes over the can
JAW = [(545, 97), (562, 112), (585, 124), (598, 128), (602, 146), (575, 146), (545, 138), (530, 120)]   # the lower jaw: also over the can, so it's gripped
MOUTH = [(548, 92), (640, 96), (640, 150), (598, 148), (598, 128), (585, 122), (562, 110)]   # the open mouth and the tongue: cleared
BITE = [(544, 90), (556, 94), (618, 98), (604, 130), (585, 126), (562, 115), (546, 102)]   # what you see inside it, behind the can
GUM = [(548, 96), (562, 111), (585, 123), (600, 129)]   # the top edge of the jaw, inked
CAN = (626, 127, 132, -7)   # middle x, middle y, length, tilt
INK = (4, 4, 10, 255)


def part(im, pts):
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).polygon(pts, fill=255)
    out = Image.new('RGBA', im.size); out.paste(im, (0, 0), m); return out, m


can = Image.open(ROOT / 'can.png').convert('RGBA').rotate(90, expand=True)
for i, dx in enumerate(SHIFT):
    src = Image.open(ROOT / f'dog-{i}.png').convert('RGBA'); at = lambda pts: [(x + dx + PAD, y) for x, y in pts]
    for side in ('right', 'left'):
        im = Image.new('RGBA', (src.width + PAD * 2, src.height)); im.paste(src, (PAD, 0))
        upper, _ = part(im, at(UPPER)); jaw, _ = part(im, at(JAW)); _, hole = part(im, at(MOUTH))
        im.paste((0, 0, 0, 0), (0, 0), hole); d = ImageDraw.Draw(im); d.polygon(at(BITE), fill=(58, 8, 22, 255))
        cx, cy, n, tilt = CAN; c = can.resize((n, can.height * n // can.width), Image.LANCZOS)
        if side == 'left': c = c.transpose(Image.FLIP_TOP_BOTTOM)   # lid in the mouth, and the label comes out right once the dog is flipped
        c = c.rotate(tilt, expand=True, resample=Image.BICUBIC)
        im.alpha_composite(c, (cx + dx + PAD - c.width // 2, cy - c.height // 2)); im.alpha_composite(jaw); d.line(at(GUM), fill=INK, width=5); im.alpha_composite(upper)
        if side == 'left': im = im.transpose(Image.FLIP_LEFT_RIGHT)
        im.save(ROOT / f'dog-can-{side}-{i}.png'); print(f'dog-can-{side}-{i}.png', im.size)
