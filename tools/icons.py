"""Builds the CAN GAMES tab and home screen icons: the CAN GAMES lettering from Mark's CAN GAMES screen, in a stadium light glow on navy.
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
def icon(n, wide, tall):
    S = 512; im = Image.new('RGBA', (S, S), (0, 8, 63, 255))
    glow = Image.new('L', (S, S), 0); ImageDraw.Draw(glow).ellipse((S * .05, S * .1, S * .95, S * .9), fill=255)
    im.paste((18, 56, 232, 255), (0, 0), glow.filter(ImageFilter.GaussianBlur(S * .14)).point(lambda v: v * .6))
    w = S * wide; h = word.height * w / word.width * tall; c = word.resize((round(w), round(h)), Image.LANCZOS)
    im.alpha_composite(c, (round((S - w) / 2), round((S - h) / 2)))
    return im.resize((n, n), Image.LANCZOS).convert('RGB')
# the tab icon is tiny: the lettering fills it and stands a little taller, so it reads
for name, n, wide, tall in [('favicon.png', 32, 1.0, 1.45), ('apple-touch-icon.png', 180, .86, 1.15), ('icon-192.png', 192, .86, 1.15), ('icon-512.png', 512, .86, 1.15)]:
    icon(n, wide, tall).save(os.path.join(H, name), optimize=True)
