"""Builds the Seat Sneak front door (assets/hub/seat-upgrade.png) at 941x1672, laid out like the Cooler Tetris home screen,
from Mark's art: the scene (raw/door-scene.png), the SEAT SNEAK lockup (raw/logo.png), and the Bud Light + NFL lockup and the
TAP TO SNEAK button lifted from his earlier door (assets/hub/raw/seat-upgrade.png). Run: python3 tools/seat_door.py"""
import os, numpy as np
from collections import deque
from PIL import Image, ImageFilter
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SU, HUB = os.path.join(H, 'assets', 'seat-upgrade'), os.path.join(H, 'assets', 'hub')
W, HH = 941, 1672
scene = Image.open(os.path.join(SU, 'raw', 'door-scene.png')).convert('RGB')
old = Image.open(os.path.join(HUB, 'raw', 'seat-upgrade.png')).convert('RGB')
sky = tuple(int(v) for v in np.asarray(scene)[8, scene.width // 2])
out = Image.new('RGB', (W, HH), sky)
sc = scene.resize((W, round(scene.height * W / scene.width)), Image.LANCZOS)
SY = -14   # the scene slides up so the player stands clear above the button
out.paste(sc, (0, SY)); rest = HH - (SY + sc.height)
if rest > 0:   # the stairs carry on below, mirrored, mostly under the button
    out.paste(sc.crop((0, sc.height - rest, W, sc.height)).transpose(Image.FLIP_TOP_BOTTOM), (0, SY + sc.height))
    band = sc.crop((0, sc.height - 58, 320, sc.height))   # clean steps on the left, so the player's shoes don't mirror in
    for y in range(SY + sc.height, HH, band.height): out.paste(band, (0, y))

def flood_out(a, keep):   # everything reachable from the edges without crossing a 'keep' pixel
    h, w = keep.shape; seen = np.zeros((h, w), bool); q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if not keep[y, x] and not seen[y, x]: seen[y, x] = True; q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if not keep[y, x] and not seen[y, x]: seen[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and not keep[ny, nx] and not seen[ny, nx]: seen[ny, nx] = True; q.append((ny, nx))
    return seen

# the Bud Light + NFL lockup and PRESENTS: the logos and the white type, softened at the edges, laid over our sky
top = old.crop((0, 18, old.width, 196)); a = np.asarray(top).astype(int)
skyo = np.median(a[:6].reshape(-1, 3), 0)
ink = (np.abs(a - skyo).sum(2) > 120) & ~((a[..., 2] > a[..., 0] + 40) & (a.max(2) < 150))   # not sky, not the blue clouds
m = Image.fromarray((ink * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(2))
k = 161 / (186 - 28); top = top.resize((round(top.width * k), round(top.height * k)), Image.LANCZOS); m = m.resize(top.size, Image.LANCZOS)
out.paste(top, ((W - top.width) // 2, round(29 - (28 - 18) * k)), m)

# SEAT SNEAK, big: nearly the full width, between PRESENTS and the stadium lights
logo = Image.open(os.path.join(SU, 'raw', 'logo.png')).convert('RGBA'); logo = logo.crop(logo.getbbox())
lw = 905; lh = round(logo.height * lw / logo.width)
logo = logo.resize((lw, lh), Image.LANCZOS); out.paste(logo, ((W - lw) // 2, 200), logo)

# TAP TO SNEAK: the button from the earlier door, cut out along its dark outline, sized and placed like TAP TO PACK
b = old.crop((40, 1680, 812, 1830)); a = np.asarray(b).astype(int)
outline = (a.max(2) < 70) | ((a[..., 0] > 200) & (a[..., 1] > 150) & (a[..., 2] < 110))
bg = flood_out(a, outline); mask = Image.fromarray(((~bg) * 255).astype(np.uint8))
k = (874 - 66) / (791 - 59); b = b.resize((round(b.width * k), round(b.height * k)), Image.LANCZOS); mask = mask.resize(b.size, Image.NEAREST)
x0 = round(66 - (59 - 40) * k); y0 = round((1501 + 1625) / 2 - ((1699 + 1803) / 2 - 1680) * k)
out.paste(b, (x0, y0), mask)
out.save(os.path.join(HUB, 'seat-upgrade.png'), optimize=True); print('seat-upgrade.png', out.size)
