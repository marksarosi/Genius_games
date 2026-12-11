"""Builds the CAN GAMES landing art from Mark's bathroom scene (assets/hub/raw/landing.png).
Writes assets/hub/landing.png (the scene), landing-front.png (the fingers that sit over the phone screen)
and screen0.png (the CAN GAMES screen, straightened, the first slide on the phone). Run: python3 tools/landing_art.py"""
import os, json
import numpy as np
from PIL import Image, ImageFilter
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); A = os.path.join(H, 'assets', 'hub')
# the phone screen's corners in landing.png: top left, top right, bottom left, bottom right. The phone leans, so the right edge slants
Q = [(250, 256), (683, 256), (254, 1223), (690, 1223)]; SW, SH = 433, 968
def homography(w, h, q):   # the rectangle w x h onto the four corners q. The same numbers drive PIL here and CSS matrix3d in the page
    src = [(0, 0), (w, 0), (0, h), (w, h)]; M = []; v = []
    for (x, y), (X, Y) in zip(src, q): M += [[x, y, 1, 0, 0, 0, -x * X, -y * X], [0, 0, 0, x, y, 1, -x * Y, -y * Y]]; v += [X, Y]
    return np.linalg.solve(np.array(M, float), np.array(v, float))
sc = Image.open(os.path.join(A, 'raw', 'landing.png')).convert('RGB'); sc.save(os.path.join(A, 'landing.png'), optimize=True)
c = homography(SW, SH, Q); sc.transform((SW, SH), Image.PERSPECTIVE, tuple(c), Image.BICUBIC)
# the CAN GAMES screen: Mark's own art if it is in raw/, else the one in the picture. Fit to the screen's width,
# with its yellow button centred at y 892, where every front door has its button (see .door in games/index.html)
def relabel(im, words='SWIPE TO PLAY'):   # the art's button says TAP TO START, but you swipe: paint over the words, chunky like the rest
    from PIL import ImageDraw, ImageFont
    k = np.asarray(im).astype(int); y = np.where((((k[..., 0] > 200) & (k[..., 1] > 170) & (k[..., 2] < 110)).sum(1)) > im.width * .5)[0]
    y0, y1 = y.min() + 26, y.max() - 14; x0, x1 = round(im.width * .1), round(im.width * .913)
    a = np.asarray(im).copy()
    for r in range(y0, y1): a[r, x0:x1] = a[r, round(im.width * .93)]
    im = Image.fromarray(a); q = 4; f = ImageFont.truetype(os.path.join(H, 'games', 'shared', 'display.ttf'), 72 // q)
    lay = Image.new('L', (im.width // q, im.height // q)); d = ImageDraw.Draw(lay); bb = d.textbbox((0, 0), words, font=f)
    d.text(((lay.width - bb[2] + bb[0]) / 2 - bb[0], (y0 + y1) / 2 / q - (bb[3] - bb[1]) / 2 - bb[1]), words, font=f, fill=255)
    lay = lay.resize(im.size, Image.NEAREST); im.paste((16, 20, 60), (0, 0), lay); return im
art = os.path.join(A, 'raw', 'can-games-screen.png')
if os.path.exists(art):
    im = relabel(Image.open(art).convert('RGB')); k = np.asarray(im).astype(int)
    y = np.where((((k[..., 0] > 200) & (k[..., 1] > 170) & (k[..., 2] < 110)).sum(1)) > im.width * .5)[0]
    s = SW / im.width; im = im.resize((SW, round(im.height * s)), Image.LANCZOS)
    top = round(892 - (y.min() + y.max()) / 2 * s)
    out = Image.new('RGB', (SW, SH), tuple(int(v) for v in np.asarray(im)[1, SW // 2])); out.paste(im, (0, top))
    out.save(os.path.join(A, 'screen0.png'), optimize=True); print('screen0 from raw/can-games-screen.png, top', top)
else:
    sc.transform((SW, SH), Image.PERSPECTIVE, tuple(c), Image.BICUBIC).save(os.path.join(A, 'screen0.png'), optimize=True)
# the fingers and thumb over the screen's edges: skin, near the phone's sides
a = np.asarray(sc).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
skin = (r > 150) & (r - g > 35) & (g - b > 10) & (g < 205) & (b > 70)
yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]; near = (yy > 230) & (yy < 1250) & (((xx > 150) & (xx < 300)) | ((xx > 640) & (xx < 800)))
m = Image.fromarray(((skin & near) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(3))
front = sc.convert('RGBA'); front.putalpha(m); front.save(os.path.join(A, 'landing-front.png'), optimize=True)
json.dump({'quad': Q, 'screen': [SW, SH], 'size': list(sc.size)}, open(os.path.join(A, 'landing.json'), 'w'))
print('screen', SW, SH, 'coeffs', [round(x, 6) for x in c])

# front doors drawn taller than 941x1672 (raw/<id>.png): fit to the phone screen's width like the CAN GAMES screen,
# button centred at y 892, lockup kept. Written at 2x as <id>.png; the hub shows it with fit: 'screen'
for n in ():   # none now: Seat Sneak's door is built to size by tools/seat_door.py
    p = os.path.join(A, 'raw', n + '.png')
    if not os.path.exists(p): continue
    im = Image.open(p).convert('RGB'); k = np.asarray(im).astype(int)
    rows = np.where((((k[..., 0] > 220) & (k[..., 1] > 170) & (k[..., 2] < 90)).sum(1)) > im.width * .6)[0]
    rows = rows[rows > im.height * .8]; mid = (rows.min() + rows.max()) / 2
    s = (2 * 892 - 2 * 34) / mid   # tall enough to clear the phone's notch at the top (34 down), with the button still at y 892
    im = im.resize((2 * SW, round(im.height * s)), Image.LANCZOS); top = round(2 * 892 - mid * s)   # a few percent wider than tall: too little to see
    out = Image.new('RGB', (2 * SW, 2 * SH), tuple(int(v) for v in np.asarray(im)[-2, SW])); out.paste(im, (0, top))
    out.save(os.path.join(A, n + '.png'), optimize=True); print(n, 'front door, top', top, 'button rows', rows.min(), rows.max())
