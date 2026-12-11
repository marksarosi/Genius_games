"""Builds the CAN GAMES tab and home screen icons: CAN GAMES lettering over a Bud Light can on the field grass, from Mark's CAN GAMES screen.
Writes favicon.png (32), apple-touch-icon.png (180), icon-192.png and icon-512.png to the repo root. Run: python3 tools/icons.py"""
import os
from PIL import Image, ImageDraw, ImageFilter
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
word = Image.open(os.path.join(H, 'assets', 'hub', 'raw', 'can-games-screen.png')).convert('RGBA').crop((96, 378, 762, 662))   # CAN over GAMES, without the (R)
import numpy as np
a = np.asarray(word).copy(); r, g, b = (a[..., i].astype(int) for i in range(3))
keep = ((r > 170) & (g > 170) & (b > 170)) | (b > 170)   # the white letters and their royal blue sides; the navy sky and its clouds go
m = Image.fromarray((keep * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(15)).filter(ImageFilter.MaxFilter(17))   # drop the specks of cloud
m = m.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3)); a[..., 3] = np.minimum(np.asarray(m), np.where(keep, 255, 0)); word = Image.fromarray(a)
can = Image.open(os.path.join(H, 'assets', 'shared', 'raw', 'can-0.png')).convert('RGBA'); can = can.crop(can.getbbox())
grass = Image.open(os.path.join(H, 'assets', 'hub', 'raw', 'can-games-screen.png')).convert('RGBA').crop((0, 1815, 841, 1866))   # the turf under the button
def icon(n, wide, cy, ch):
    S = 512; im = Image.new('RGBA', (S, S), (0, 8, 63, 255))
    glow = Image.new('L', (S, S), 0); ImageDraw.Draw(glow).ellipse((S * .05, -S * .2, S * .95, S * .6), fill=255)
    im.paste((18, 56, 232, 255), (0, 0), glow.filter(ImageFilter.GaussianBlur(S * .14)).point(lambda v: v * .6))   # stadium lights
    gy = round(S * .7); t = grass.resize((S, round(grass.height * S / grass.width)), Image.LANCZOS)
    for y in range(gy, S, t.height): im.alpha_composite(t, (0, y))   # turf, stacked
    ImageDraw.Draw(im).rectangle((0, gy, S, gy + S * .012), fill=(240, 240, 232, 255))   # a yard line where the field starts
    ImageDraw.Draw(im).ellipse((S * .3, S * .9, S * .7, S * .97), fill=(0, 30, 0, 200))   # its shadow
    h = S * ch; w = can.width * h / can.height; c = can.resize((round(w), round(h)), Image.LANCZOS); im.alpha_composite(c, (round((S - w) / 2), round(S * .94 - h)))
    w = S * wide; h = word.height * w / word.width; c = word.resize((round(w), round(h)), Image.LANCZOS); im.alpha_composite(c, (round((S - w) / 2), round(S * cy - h / 2)))
    return im.resize((n, n), Image.LANCZOS).convert('RGB')
# the tab icon is tiny: bigger lettering, smaller can
for name, n, wide, cy, ch in [('favicon.png', 32, .98, .27, .5), ('apple-touch-icon.png', 180, .8, .24, .6), ('icon-192.png', 192, .8, .24, .6), ('icon-512.png', 512, .8, .24, .6)]:
    icon(n, wide, cy, ch).save(os.path.join(H, name), optimize=True)
