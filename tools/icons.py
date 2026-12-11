"""Builds the CAN GAMES tab and home screen icons: the Bud Light can standing in a stadium light glow on navy.
Writes favicon.png (32), apple-touch-icon.png (180), icon-192.png and icon-512.png to the repo root. Run: python3 tools/icons.py"""
import os
from PIL import Image, ImageDraw, ImageFilter
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
can = Image.open(os.path.join(H, 'assets', 'shared', 'raw', 'can-0.png')).convert('RGBA')
px = can.load(); w, h = can.size   # key out the magenta, if there is any
for y in range(h):
    for x in range(w):
        r, g, b, a = px[x, y]
        if r > 200 and b > 200 and g < 90: px[x, y] = (0, 0, 0, 0)
can = can.crop(can.getbbox())
def icon(n, pad):
    S = 512; im = Image.new('RGBA', (S, S), (0, 8, 63, 255))
    glow = Image.new('L', (S, S), 0); ImageDraw.Draw(glow).ellipse((S * .1, S * .02, S * .9, S * .82), fill=255)
    im.paste((18, 56, 232, 255), (0, 0), glow.filter(ImageFilter.GaussianBlur(S * .12)).point(lambda v: v * .85))
    ImageDraw.Draw(im).ellipse((S * .24, S * .84, S * .76, S * .95), fill=(0, 4, 30, 255))   # its shadow
    ch = S * (1 - 2 * pad); cw = can.width * ch / can.height; c = can.resize((round(cw), round(ch)), Image.LANCZOS)
    im.alpha_composite(c, (round((S - cw) / 2), round(S * pad)))
    return im.resize((n, n), Image.LANCZOS).convert('RGB')
for name, n, pad in [('favicon.png', 32, .04), ('apple-touch-icon.png', 180, .1), ('icon-192.png', 192, .1), ('icon-512.png', 512, .1)]:
    icon(n, pad).save(os.path.join(H, name), optimize=True)
