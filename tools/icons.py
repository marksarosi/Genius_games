"""Builds the CAN GAMES tab and home screen icons: CAN GAMES lettering over a Bud Light can standing on a yard line, all on field grass. After Mark's sketch.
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
def turf(S):   # the field: the turf strip stacked, a little darker toward the edges
    t = grass.resize((S, round(grass.height * S / grass.width)), Image.LANCZOS); im = Image.new('RGBA', (S, S))
    for y in range(0, S, t.height): im.alpha_composite(t, (0, y))
    v = Image.new('L', (S, S), 0); ImageDraw.Draw(v).ellipse((-S * .2, -S * .2, S * 1.2, S * 1.2), fill=255)
    im = Image.composite(im, Image.blend(im, Image.new('RGBA', (S, S), (0, 20, 0, 255)), .55), v.filter(ImageFilter.GaussianBlur(S * .12)))
    d = ImageDraw.Draw(im); white = (240, 240, 230, 255)
    for x in (.06, .14, .22, .78, .86, .94): d.polygon([(S * (x - .012), S * .7), (S * (x + .012), S * .7), (S * (x + .004), S * .66), (S * (x - .02), S * .66)], fill=white)   # hash marks
    d.rectangle((S * .485, S * .82, S * .515, S), fill=white)   # the yard line under the can
    return im
def icon(n, wide, cy, ch, cb):
    S = 1024; im = turf(S)
    ImageDraw.Draw(im).ellipse((S * (.5 - ch * .34), S * (cb - .035), S * (.5 + ch * .34), S * (cb + .03)), fill=(0, 25, 0, 210))   # the can's shadow
    h = S * ch; w = can.width * h / can.height; c = can.resize((round(w), round(h)), Image.LANCZOS); im.alpha_composite(c, (round((S - w) / 2), round(S * cb - h)))
    w = S * wide; h = word.height * w / word.width
    sh = word.resize((round(w), round(h)), Image.LANCZOS); dark = Image.new('RGBA', sh.size, (0, 10, 40, 0)); dark.putalpha(sh.getchannel('A').point(lambda v: v * .55))
    im.alpha_composite(dark, (round((S - w) / 2 + S * .012), round(S * cy - h / 2 + S * .016)))   # a drop shadow on the grass
    im.alpha_composite(sh, (round((S - w) / 2), round(S * cy - h / 2)))
    return im.resize((n, n), Image.LANCZOS).convert('RGB')
# the tab icon is tiny: the words fill the width and the can is cut off at the bottom, so both stay big
for name, n, wide, cy, ch, cb in [('favicon.png', 32, .98, .25, .62, 1.12), ('apple-touch-icon.png', 180, .9, .24, .52, .93), ('icon-192.png', 192, .9, .24, .52, .93), ('icon-512.png', 512, .9, .24, .52, .93)]:
    icon(n, wide, cy, ch, cb).save(os.path.join(H, name), optimize=True)
