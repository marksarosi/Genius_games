"""Writes the CAN GAMES music: original 8-bit loops, made here from notes. Square wave lead, a thin square arpeggio,
triangle bass, noise drums. Each loops clean.
  assets/cooler-tetris/music.mp3  Cooler Tetris. C major, 132 bpm, bouncy. Not the Tetris theme.
  assets/hub/music.mp3            the CAN GAMES landing. G major, 116 bpm, a stadium march with HEY hits.
Run: python3 tools/chiptunes.py (needs ffmpeg)"""
import os, subprocess, numpy as np
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SR = 44100
N = {n: i for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}
def hz(n): return 440 * 2 ** ((N[n[:-1]] + 12 * (int(n[-1]) + 1) - 69) / 12)
CH = {'C': ['C', 'E', 'G'], 'Am': ['A', 'C', 'E'], 'F': ['F', 'A', 'C'], 'G': ['G', 'B', 'D'], 'Em': ['E', 'G', 'B'], 'D': ['D', 'F#', 'A']}
# the tune: (note, eighths) per bar, eight eighths a bar. R is a rest
CA = [('C', [('E5', 2), ('G5', 1), ('E5', 1), ('C5', 2), ('D5', 1), ('E5', 1)]),
     ('Am', [('C5', 2), ('A4', 2), ('C5', 1), ('E5', 2), ('D5', 1)]),
     ('F', [('F5', 2), ('E5', 1), ('D5', 1), ('C5', 2), ('A4', 2)]),
     ('G', [('B4', 2), ('D5', 2), ('G5', 3), ('R', 1)]),
     ('C', [('E5', 2), ('G5', 1), ('E5', 1), ('C6', 2), ('B5', 1), ('A5', 1)]),
     ('Am', [('G5', 2), ('E5', 2), ('A5', 1), ('G5', 1), ('E5', 2)]),
     ('F', [('F5', 1), ('A5', 1), ('C6', 2), ('B5', 1), ('A5', 1), ('G5', 1), ('D5', 1)]),
     ('C', [('C5', 3), ('G4', 1), ('C5', 4)])]
CB = [('F', [('A5', 1), ('A5', 1), ('G5', 1), ('A5', 1), ('C6', 2), ('A5', 2)]),
     ('G', [('B5', 1), ('B5', 1), ('A5', 1), ('B5', 1), ('D6', 2), ('B5', 2)]),
     ('Em', [('G5', 2), ('E5', 1), ('G5', 1), ('B5', 2), ('G5', 2)]),
     ('Am', [('A5', 3), ('E5', 1), ('C5', 2), ('E5', 2)]),
     ('F', [('F5', 1), ('G5', 1), ('A5', 1), ('C6', 1), ('A5', 2), ('F5', 2)]),
     ('G', [('G5', 1), ('A5', 1), ('B5', 1), ('D6', 1), ('B5', 2), ('G5', 2)]),
     ('C', [('C6', 2), ('G5', 1), ('E5', 1), ('G5', 2), ('C6', 2)]),
     ('G', [('D6', 2), ('B5', 1), ('G5', 1), ('D5', 2), ('G5', 1), ('B5', 1)])]
# the CAN GAMES landing: a march. Brassy lead, snare rolls into each part, the crowd's HEY on the last bar
HA = [('G', [('G4', 1), ('B4', 1), ('D5', 2), ('B4', 1), ('D5', 1), ('G5', 2)]),
      ('D', [('F#5', 2), ('E5', 1), ('D5', 1), ('A4', 2), ('D5', 2)]),
      ('Em', [('E5', 1), ('G5', 1), ('B5', 2), ('A5', 1), ('G5', 1), ('E5', 2)]),
      ('C', [('G5', 3), ('E5', 1), ('C5', 4)]),
      ('G', [('G4', 1), ('B4', 1), ('D5', 2), ('G5', 1), ('A5', 1), ('B5', 2)]),
      ('D', [('A5', 2), ('F#5', 1), ('D5', 1), ('A5', 2), ('D6', 2)]),
      ('C', [('C6', 1), ('B5', 1), ('A5', 1), ('G5', 1), ('E5', 2), ('C6', 2)]),
      ('D', [('B5', 1), ('A5', 1), ('F#5', 1), ('A5', 1), ('D6', 4)])]
HB = [('C', [('E5', 2), ('E5', 1), ('G5', 1), ('C6', 2), ('G5', 2)]),
      ('D', [('F#5', 2), ('F#5', 1), ('A5', 1), ('D6', 2), ('A5', 2)]),
      ('G', [('G5', 1), ('B5', 1), ('D6', 1), ('B5', 1), ('G5', 2), ('D5', 2)]),
      ('Em', [('E5', 2), ('G5', 1), ('B5', 1), ('E6', 2), ('B5', 2)]),
      ('C', [('C6', 2), ('B5', 1), ('A5', 1), ('G5', 2), ('E5', 2)]),
      ('D', [('D5', 1), ('E5', 1), ('F#5', 1), ('A5', 1), ('D6', 2), ('C6', 2)]),
      ('G', [('B5', 3), ('A5', 1), ('G5', 4)]),
      ('G', [('G5', 1), ('R', 1), ('G5', 1), ('R', 1), ('G5', 2), ('R', 2)])]
def render(SONG, BPM, duty, march, name):
    global L, out
    E8 = 60 / BPM / 2   # one eighth note, in seconds
    L = int(len(SONG) * 8 * E8 * SR); out = np.zeros(L)
    L = int(len(SONG) * 8 * E8 * SR); out = np.zeros(L)
    t_ = lambda n: np.arange(n) / SR
    def env(n, a=.004, r=.04):
        e = np.ones(n); k = int(a * SR); e[:k] = np.linspace(0, 1, k) if k else e[:k]; k = min(int(r * SR), n); e[-k:] *= np.linspace(1, 0, k); return e
    def add(at, sig):
        i = int(at * SR); sig = sig[:L - i]; out[i:i + len(sig)] += sig
    def square(f, d, duty=.25, v=.12):
        n = int(d * SR); ph = (t_(n) * f) % 1; return np.where(ph < duty, 1., -1.) * v * env(n)
    def tri(f, d, v=.22):
        n = int(d * SR); ph = (t_(n) * f) % 1; return (4 * np.abs(ph - .5) - 1) * v * env(n, r=.02)
    rng = np.random.default_rng(7)
    def noise(d, v, decay):
        n = int(d * SR); return rng.uniform(-1, 1, n) * v * np.exp(-t_(n) / decay)
    def kick():
        n = int(.12 * SR); f = 150 * np.exp(-t_(n) * 30) + 45; return np.sin(2 * np.pi * np.cumsum(f) / SR) * .45 * np.exp(-t_(n) * 18)
    for b, (ch, mel) in enumerate(SONG):
        t0 = b * 8 * E8; pass2 = b >= 16
        at = t0
        for nt, d in mel:   # lead, with a little vibrato on long notes
            if nt != 'R':
                s = square(hz(nt), d * E8 * .92, duty, .11 if duty < .5 else .085)
                if d >= 3: n = len(s); s = np.where(((t_(n) * hz(nt) * (1 + .006 * np.sin(2 * np.pi * 6 * t_(n)))) % 1) < duty, 1., -1.) * (.11 if duty < .5 else .085) * env(n)
                add(at, s)
                add(at + E8 * .75, square(hz(nt), d * E8 * .8, .25, .03))   # an echo, quieter
            at += d * E8
        notes = CH[ch]; oc = 4
        for i in range(16):   # the arpeggio in sixteenths, up and back
            nt = notes[[0, 1, 2, 1][i % 4]] + str(oc + (1 if pass2 and i % 8 >= 4 else 0)); add(t0 + i * E8 / 2, square(hz(nt), E8 / 2 * .7, .125, .035))
        root = notes[0]
        for i in range(8):   # bass: root, octave, bouncing in eighths
            add(t0 + i * E8, tri(hz(root + ('2' if i % 2 == 0 else '3')), E8 * .85))
        for i in range(8):   # drums
            if i in (0, 4) or (i == 7 and b % 4 == 3): add(t0 + i * E8, kick())
            if i in (2, 6): add(t0 + i * E8, noise(.14, .22, .05))
            add(t0 + i * E8, noise(.04, .06 if i % 2 else .09, .012))
        if b % 8 == 7:   # a fill into the next part
            for i in range(4): add(t0 + 6 * E8 + i * E8 / 2, noise(.08, .18, .03))

    if march:   # snare rolls into each part, and HEY hits on the stomps
        for b in range(len(SONG)):
            t0 = b * 8 * E8
            if b % 8 == 7:
                for i in range(8): add(t0 + 4 * E8 + i * E8 / 2, noise(.06, .08 + i * .015, .025))
            if b % 16 == 15:
                for i in (0, 2, 4): add(t0 + i * E8, noise(.25, .3, .09) + 0); add(t0 + i * E8, kick())
    out /= np.max(np.abs(out)) * 1.12
    pcm = (out * 32767).astype('<i2').tobytes()
    dst = os.path.join(H, *name)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '128k', dst], input=pcm, check=True)
    print(dst, round(L / SR, 1), 's')

render(CA + CB + CA + CB, 132, .25, False, ('assets', 'cooler-tetris', 'music.mp3'))
render(HA + HB + HA + HB, 116, .5, True, ('assets', 'hub', 'music.mp3'))
