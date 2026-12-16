"""Writes the CAN GAMES music: original 8-bit loops, made here from notes. Square wave lead, a thin square arpeggio,
triangle bass, noise drums. Each loops clean.
  assets/cooler-tetris/music.mp3  Cooler Tetris. C major, 132 bpm, bouncy. Not the Tetris theme.
  assets/hub/music.mp3            the CAN GAMES landing. Pep: G major, 150 bpm, a bright lead that leaps up with a
                                  second voice in thirds, bouncing octave bass, sparkly arpeggios, handclaps on 2 and 4.
  assets/can-toss/music.mp3       Beer Me. Grungy tailgate rock: D mixolydian, 132 bpm, I bVII IV changes, low fuzzed power
                                  chords double-tracked, fuzz bass, gritty horn hook with blue notes, big drums. Its own tune.
  assets/seat-upgrade/music.mp3   Seat Upgrade. Sneaky: E minor, 108 bpm, swung. Staccato tiptoe lead, chromatic
                                  slides, a walking bass that creeps into each chord. Spy-caper mood, its own tune.
Run: python3 tools/chiptunes.py (needs ffmpeg)"""
import os, subprocess, numpy as np
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SR = 44100
N = {n: i for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}; N.update(Bb=10, Eb=3, Ab=8)
def hz(n): return 440 * 2 ** ((N[n[:-1]] + 12 * (int(n[-1]) + 1) - 69) / 12)
CH = {'C': ['C', 'E', 'G'], 'Am': ['A', 'C', 'E'], 'F': ['F', 'A', 'C'], 'G': ['G', 'B', 'D'], 'Em': ['E', 'G', 'B'], 'D': ['D', 'F#', 'A'], 'Bb': ['Bb', 'D', 'F'], 'Eb': ['Eb', 'G', 'Bb'], 'Gm': ['G', 'Bb', 'D'], 'B7': ['B', 'D#', 'F#'], 'E': ['E', 'G#', 'B']}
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
def render(SONG, BPM, duty, march, name):
    global L, out
    E8 = 60 / BPM / 2   # one eighth note, in seconds
    L = int(len(SONG) * 8 * E8 * SR); out = np.zeros(L)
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

# ---- the CAN GAMES landing: a marching band fight song ----
FA = [('Bb', [('F4', 1), ('Bb4', 1), ('D5', 2), ('F5', 2), ('D5', 2)]),
      ('F', [('C5', 2), ('A4', 1), ('C5', 1), ('F5', 4)]),
      ('Eb', [('G5', 2), ('F5', 1), ('Eb5', 1), ('D5', 2), ('C5', 2)]),
      ('Bb', [('D5', 3), ('C5', 1), ('Bb4', 4)]),
      ('Bb', [('F4', 1), ('Bb4', 1), ('D5', 2), ('F5', 2), ('Bb5', 2)]),
      ('Gm', [('Bb5', 2), ('G5', 1), ('D5', 1), ('G5', 4)]),
      ('F', [('C5', 1), ('D5', 1), ('Eb5', 1), ('F5', 1), ('G5', 2), ('A5', 2)]),
      ('Bb', [('Bb5', 6), ('R', 2)])]
FB = [('Eb', [('G5', 2), ('G5', 1), ('G5', 1), ('Bb5', 2), ('G5', 2)]),
      ('Bb', [('F5', 2), ('F5', 1), ('F5', 1), ('D5', 4)]),
      ('F', [('C5', 1), ('D5', 1), ('Eb5', 1), ('F5', 1), ('A5', 2), ('F5', 2)]),
      ('Bb', [('D5', 2), ('F5', 2), ('Bb5', 4)]),
      ('Eb', [('G5', 2), ('Bb5', 1), ('G5', 1), ('Eb5', 2), ('G5', 2)]),
      ('Bb', [('F5', 2), ('D5', 1), ('F5', 1), ('Bb5', 2), ('D5', 2)]),
      ('F', [('C5', 1), ('C5', 1), ('D5', 1), ('Eb5', 1), ('F5', 2), ('A5', 2)]),
      ('Bb', [('Bb5', 2), ('R', 1), ('Bb5', 1), ('Bb5', 2), ('R', 2)])]
def midi(n): return N[n[:-1]] + 12 * (int(n[-1]) + 1)
def mhz(m): return 440 * 2 ** ((m - 69) / 12)
def below(n, ch):   # the chord tone just under the tune: the second trumpet, a third or so down
    m = midi(n); pcs = [N[c] for c in CH[ch]]
    for k in range(1, 12):
        if (m - k) % 12 in pcs and k >= 3: return m - k
    return m - 12
def brass(f, d, v):   # a square with a quick swell and a little bite: closer to a horn than a beep
    n = int(d * SR); t = t_(n); ph = (t * f * (1 + .004 * np.sin(2 * np.pi * 5.5 * t))) % 1
    duty = .5 - .25 * np.exp(-t * 25); sig = np.where(ph < duty, 1., -1.)
    e = np.minimum(1, t / .012) * (1 - .25 * np.minimum(1, t / .25)); k = min(int(.03 * SR), n); e[-k:] *= np.linspace(1, 0, k)
    return sig * v * e
def snare(v): s = noise(.09, v, .03); s[:int(.03 * SR)] += square(190, .03, .5, v * .3)[:int(.03 * SR)]; return s
def render_band(SONG, BPM, name):
    global L, out
    E8 = 60 / BPM / 2; S16 = E8 / 2
    L = int(len(SONG) * 8 * E8 * SR); out = np.zeros(L)
    for b, (ch, mel) in enumerate(SONG):
        t0 = b * 8 * E8; at = t0
        for nt, d in mel:   # trumpets: the tune, and a second part under it
            if nt != 'R':
                add(at, brass(hz(nt), d * E8 * .9, .1)); add(at, brass(mhz(below(nt, ch)), d * E8 * .9, .06))
            at += d * E8
        root, third, fifth = CH[ch]
        for i in range(0, 8, 2):   # tuba: oom on the beat (root), pah-ish on the next beat (fifth)
            add(t0 + i * E8, tri(hz((root if i % 4 == 0 else fifth) + '2'), E8 * 1.3, .3))
        for i in (1, 3, 5, 7):   # horns: short chord stabs on the off beats
            for c in (third, fifth): add(t0 + i * E8, square(hz(c + '4'), E8 * .45, .5, .025))
        for i in (0, 4): add(t0 + i * E8, kick())   # bass drum on 1 and 3
        cad = [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1] if b % 2 else [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1]
        for i, hit in enumerate(cad):   # the snare cadence, accents on the beats
            if hit: add(t0 + i * S16, snare(.16 if i % 4 == 0 else .07))
        if b % 8 == 0: add(t0, noise(.9, .16, .35))   # a crash at the top of each part
        if b % 8 == 7:   # a roll into the next part
            for i in range(8): add(t0 + 4 * E8 + i * S16, snare(.05 + i * .015))
        if b % 16 == 15:   # HEY: the band stomps with the crowd
            for i in (0, 3, 4): add(t0 + i * E8, noise(.3, .3, .1)); add(t0 + i * E8, kick())
    out /= np.max(np.abs(out)) * 1.12
    pcm = (out * 32767).astype('<i2').tobytes()
    dst = os.path.join(H, *name)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '128k', dst], input=pcm, check=True)
    print(dst, round(L / SR, 1), 's')
# render_band(FA + FB + FA + FB, 120, ('assets', 'hub', 'music.mp3'))   # the first landing tune, retired: too stately

# ---- Seat Upgrade: tiptoeing down to the 50 ----
SA = [('Em', [('B4', 1), ('R', 1), ('B4', 1), ('A#4', 1), ('A4', 1), ('R', 1), ('G4', 2)]),
      ('Em', [('E4', 1), ('R', 1), ('G4', 1), ('R', 1), ('A4', 1), ('A#4', 1), ('B4', 2)]),
      ('Am', [('C5', 1), ('R', 1), ('C5', 1), ('B4', 1), ('A#4', 1), ('R', 1), ('A4', 2)]),
      ('B7', [('F#4', 1), ('A4', 1), ('D#5', 2), ('R', 1), ('C5', 1), ('B4', 2)]),
      ('Em', [('E5', 1), ('R', 1), ('E5', 1), ('D#5', 1), ('D5', 1), ('R', 1), ('B4', 2)]),
      ('C', [('C5', 1), ('R', 1), ('E5', 1), ('R', 1), ('G5', 3), ('F#5', 1)]),
      ('B7', [('E5', 1), ('R', 1), ('C5', 1), ('A4', 1), ('B4', 1), ('R', 1), ('F#4', 2)]),
      ('Em', [('G4', 1), ('F#4', 1), ('E4', 3), ('R', 2), ('B3', 1)])]
SB = [('Am', [('A4', 1), ('R', 3), ('A4', 1), ('R', 1), ('C5', 2)]),          # the usher looks: hold still
      ('Em', [('B4', 1), ('R', 3), ('B4', 1), ('R', 1), ('G4', 2)]),
      ('F', [('F4', 1), ('R', 1), ('A4', 1), ('C5', 1), ('F5', 3), ('E5', 1)]),
      ('B7', [('D#5', 5), ('R', 1), ('F#4', 1), ('A4', 1)]),
      ('Am', [('C5', 1), ('B4', 1), ('C5', 1), ('E5', 1), ('A5', 3), ('R', 1)]),  # he turns back: go
      ('Em', [('G5', 1), ('F#5', 1), ('G5', 1), ('B5', 1), ('E5', 3), ('R', 1)]),
      ('C', [('E5', 1), ('D#5', 1), ('D5', 1), ('C#5', 1), ('C5', 1), ('B4', 1), ('A#4', 1), ('A4', 1)]),
      ('B7', [('B4', 2), ('R', 2), ('B3', 1), ('R', 1), ('D#4', 1), ('F#4', 1)])]
def render_sneak(SONG, BPM, name):
    global L, out
    Q = 60 / BPM
    sw = lambda k: (k // 2) * Q + (k % 2) * Q * 2 / 3   # swung eighths: long, short
    L = int(len(SONG) * 4 * Q * SR); out = np.zeros(L)
    for b, (ch, mel) in enumerate(SONG):
        t0 = b * 4 * Q; k = 0; nxt = SONG[(b + 1) % len(SONG)][0]
        for nt, d in mel:   # the lead: short and plucked unless it is held
            if nt != 'R':
                dur = sw(k + d) - sw(k); hold = d >= 3
                s = square(hz(nt), dur * (.9 if hold else .5), .5 if hold else .25, .1)
                if hold: n = len(s); s = np.where(((t_(n) * hz(nt) * (1 + .008 * np.sin(2 * np.pi * 5 * t_(n)))) % 1) < .5, 1., -1.) * .08 * env(n, r=.12)
                add(t0 + sw(k), s); add(t0 + sw(k) + Q * .5, square(hz(nt), dur * .4, .25, .025))   # a faint echo
            k += d
        root, third, fifth = CH[ch]; r2 = hz(root + '2'); nr = hz(CH[nxt][0] + '2')
        walk = [r2, hz(fifth + '2') if N[fifth] > N[root] else hz(fifth + '3') / 2, r2 * 2, nr * 2 ** (1 / 12)]   # root, fifth, octave, then a half step into the next chord
        for i, f in enumerate(walk): add(t0 + i * Q, tri(f, Q * .45, .28))
        for i in (1, 3): add(t0 + i * Q, noise(.03, .14, .006))   # a rim click on 2 and 4
        for i in range(8): add(t0 + sw(i), noise(.05, .035 if i % 2 else .05, .015))   # brushes, swung
        add(t0, kick() * .5)
        if ch in ('B7', 'F') and b % 2: add(t0 + sw(7), square(hz(third + '4'), Q * .25, .125, .04)); add(t0 + sw(7), square(hz(fifth + '4'), Q * .25, .125, .03))   # a sly stab
    out /= np.max(np.abs(out)) * 1.12
    pcm = (out * 32767).astype('<i2').tobytes()
    dst = os.path.join(H, *name)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '128k', dst], input=pcm, check=True)
    print(dst, round(L / SR, 1), 's')
render_sneak(SA + SA + SB + SA, 108, ('assets', 'seat-upgrade', 'music.mp3'))

# ---- the CAN GAMES landing, take 2: pep ----
PA = [('G', [('D5', 1), ('G5', 1), ('B5', 1), ('G5', 1), ('D6', 2), ('B5', 1), ('G5', 1)]),
      ('D', [('A5', 1), ('F#5', 1), ('D5', 1), ('F#5', 1), ('A5', 2), ('R', 1), ('A5', 1)]),
      ('Em', [('B5', 1), ('G5', 1), ('E5', 1), ('G5', 1), ('B5', 1), ('C6', 1), ('D6', 2)]),
      ('C', [('E6', 2), ('D6', 1), ('C6', 1), ('B5', 1), ('A5', 1), ('G5', 2)]),
      ('G', [('D5', 1), ('G5', 1), ('B5', 1), ('D6', 1), ('G6', 2), ('F#6', 1), ('E6', 1)]),
      ('C', [('E6', 1), ('C6', 1), ('G5', 1), ('C6', 1), ('E6', 2), ('D6', 1), ('C6', 1)]),
      ('D', [('B5', 1), ('C6', 1), ('D6', 1), ('E6', 1), ('F#6', 1), ('E6', 1), ('D6', 1), ('A5', 1)]),
      ('G', [('G6', 2), ('D6', 1), ('B5', 1), ('G5', 2), ('R', 2)])]
PB = [('C', [('E6', 1), ('R', 1), ('E6', 1), ('D6', 1), ('C6', 1), ('R', 1), ('G5', 2)]),
      ('G', [('D6', 1), ('R', 1), ('D6', 1), ('C6', 1), ('B5', 1), ('R', 1), ('G5', 2)]),
      ('Am', [('C6', 1), ('B5', 1), ('A5', 1), ('B5', 1), ('C6', 1), ('D6', 1), ('E6', 2)]),
      ('D', [('F#6', 2), ('E6', 1), ('D6', 1), ('A5', 2), ('D6', 2)]),
      ('C', [('E6', 1), ('R', 1), ('E6', 1), ('F#6', 1), ('G6', 2), ('E6', 2)]),
      ('G', [('D6', 1), ('R', 1), ('B5', 1), ('D6', 1), ('G6', 2), ('D6', 2)]),
      ('Am', [('C6', 1), ('D6', 1), ('E6', 1), ('C6', 1), ('A5', 2), ('B5', 1), ('C6', 1)]),
      ('D', [('D6', 1), ('E6', 1), ('F#6', 1), ('A6', 1), ('F#6', 1), ('E6', 1), ('D6', 1), ('A5', 1)])]
def clap(v): a = noise(.07, v, .02); b = np.concatenate([np.zeros(int(.012 * SR)), noise(.07, v * .7, .02)])[:len(a)]; return a + b   # two quick hands
def render_pep(SONG, BPM, name):
    global L, out
    E8 = 60 / BPM / 2; S16 = E8 / 2
    L = int(len(SONG) * 8 * E8 * SR); out = np.zeros(L)
    for b, (ch, mel) in enumerate(SONG):
        t0 = b * 8 * E8; at = t0
        for nt, d in mel:   # the lead, bright and short, and a second voice a third or so under it
            if nt != 'R':
                add(at, square(hz(nt), d * E8 * (.8 if d < 2 else .9), .25, .1))
                add(at, square(mhz(below(nt, ch)), d * E8 * .7, .125, .035))
            at += d * E8
        notes = CH[ch]
        for i in range(16):   # sparkle: the chord in sixteenths, up high
            add(t0 + i * S16, square(hz(notes[[0, 1, 2, 1][i % 4]] + ('5' if i % 8 < 4 else '6')), S16 * .6, .125, .022))
        root = notes[0]
        for i, o in enumerate(['2', '3', '2', '3', '2', '3', '3', '2']):   # bass: bouncing octaves
            add(t0 + i * E8, tri(hz(root + o), E8 * .8, .26))
        for i in (0, 3, 4): add(t0 + i * E8, kick())   # kick on 1, the and of 2, and 3
        for i in (2, 6): add(t0 + i * E8, clap(.2))   # claps on 2 and 4
        for i in range(8): add(t0 + i * E8, noise(.03 if i % 2 == 0 else .06, .05 if i % 2 else .035, .01 if i % 2 == 0 else .03))   # hats, open on the and
        if b % 8 == 0: add(t0, noise(.8, .13, .3))   # a crash at the top of each part
        if b % 8 == 7:   # a clap fill into the next part
            for i in range(4): add(t0 + 6 * E8 + i * S16, clap(.1 + i * .03))
    out /= np.max(np.abs(out)) * 1.12
    pcm = (out * 32767).astype('<i2').tobytes()
    dst = os.path.join(H, *name)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '128k', dst], input=pcm, check=True)
    print(dst, round(L / SR, 1), 's')
render_pep(PA + PA + PB + PA, 150, ('assets', 'hub', 'music.mp3'))

# ---- Beer Me: grungy tailgate rock. D mixolydian, 132 bpm. Its own tune ----
# Big I, flat VII, IV rock changes. Overdriven power-chord guitar chugging eighths, a stadium brass hook with blue notes,
# driving eighth-note bass, stomp stomp clap. No bells, no plucks.
CH.update(D5=['D', 'A', 'D'], C5=['C', 'G', 'C'], G5=['G', 'D', 'G'], A5=['A', 'E', 'A'], Bb5=['Bb', 'F', 'Bb'])
BA = [('D5', [('D5', 2), ('F5', 1), ('F#5', 1), ('A5', 2), ('F#5', 1), ('D5', 1)]),
      ('C5', [('C5', 1), ('E5', 1), ('G5', 2), ('E5', 1), ('C5', 1), ('D5', 2)]),
      ('G5', [('B4', 1), ('D5', 1), ('G5', 2), ('A5', 1), ('B5', 1), ('A5', 1), ('G5', 1)]),
      ('D5', [('F#5', 2), ('E5', 1), ('D5', 1), ('C5', 1), ('D5', 3)]),
      ('D5', [('D5', 2), ('F5', 1), ('F#5', 1), ('A5', 2), ('C6', 1), ('A5', 1)]),
      ('C5', [('G5', 1), ('C6', 1), ('E5', 2), ('G5', 2), ('E5', 2)]),
      ('G5', [('D5', 1), ('G5', 1), ('B5', 1), ('D6', 1), ('C6', 2), ('B5', 1), ('A5', 1)]),
      ('A5', [('A5', 2), ('G5', 1), ('E5', 1), ('C#5', 2), ('E5', 2)])]
BB = [('G5', [('B5', 1), ('R', 1), ('B5', 1), ('C6', 1), ('D6', 2), ('B5', 2)]),
      ('D5', [('A5', 1), ('R', 1), ('A5', 1), ('C6', 1), ('A5', 2), ('F#5', 2)]),
      ('G5', [('G5', 1), ('A5', 1), ('B5', 1), ('D6', 1), ('E6', 2), ('D6', 2)]),
      ('D5', [('D6', 2), ('C6', 1), ('A5', 1), ('F5', 1), ('F#5', 1), ('D5', 2)]),
      ('Bb5', [('F5', 1), ('Bb5', 1), ('D6', 2), ('C6', 1), ('Bb5', 1), ('F5', 2)]),
      ('C5', [('G5', 1), ('C6', 1), ('E6', 2), ('D6', 1), ('C6', 1), ('G5', 2)]),
      ('D5', [('A5', 1), ('D6', 1), ('F6', 1), ('F#6', 1), ('D6', 2), ('A5', 2)]),
      ('A5', [('A5', 1), ('C#6', 1), ('E6', 1), ('G6', 1), ('E6', 1), ('C#6', 1), ('A5', 2)])]
def saw(f, n): return 2 * ((t_(n) * f) % 1) - 1
def power(root, d, v, mute, det=1.):   # a fuzzed power chord, tuned low: root, fifth and octave, detuned saws, clipped very hard
    n = int(d * SR); x = np.zeros(n); f = hz(root + '2') * det
    while f > 110: f /= 2
    for k in (1, 1.4983, 2): x += saw(f * k * 1.004, n) + saw(f * k * .996, n) + .6 * np.where((t_(n) * f * k) % 1 < .5, 1., -1.)
    x = np.tanh(x * 6) * v
    e = np.minimum(1, t_(n) / .003) * (np.exp(-t_(n) * 11) * .75 + .25 if mute else 1 - .2 * np.minimum(1, t_(n) / .5))
    k = min(int(.015 * SR), n); e[-k:] *= np.linspace(1, 0, k); return x * e
def lowpass(x, a=.35):   # takes the fizz off the distortion: a short moving average, twice. Smaller a, darker
    w = max(2, int(round(2 / a)))
    for _ in range(2): c = np.cumsum(np.concatenate([np.zeros(w), x])); x = (c[w:] - c[:-w]) / w
    return x
def fuzzbass(f, d, v):
    n = int(d * SR); x = saw(f, n) + .5 * saw(f * 2.003, n); x = np.tanh(x * 4) * v
    e = np.minimum(1, t_(n) / .003); k = min(int(.02 * SR), n); e[-k:] *= np.linspace(1, 0, k); return x * e
def bigkick():
    n = int(.25 * SR); t = t_(n); f = 160 * np.exp(-t * 35) + 48
    k = np.sin(2 * np.pi * np.cumsum(f) / SR) * .8 * np.exp(-t * 11); c = int(.004 * SR); k[:c] += rng.uniform(-1, 1, c) * .4   # the beater click
    return k
def bigsnare(v):
    n = int(.22 * SR); t = t_(n); body = np.sin(2 * np.pi * 185 * t) * np.exp(-t * 30) * v * .8
    return body + rng.uniform(-1, 1, n) * v * np.exp(-t * 14)
def gritty(f, d, v):   # the horn hook, pushed into the amp
    return np.tanh(brass(f, d, 1) * 2.5) * v
def render_rock(SONG, BPM, name):
    global L, out
    E8 = 60 / BPM / 2; S16 = E8 / 2
    L = int(len(SONG) * 8 * E8 * SR); out = np.zeros(L)
    gtr = np.zeros(L); bass = np.zeros(L)
    def put(buf, at, sig): j = int(at * SR); sig = sig[:L - j]; buf[j:j + len(sig)] += sig
    for b, (ch, mel) in enumerate(SONG):
        t0 = b * 8 * E8; at = t0
        for nt, d in mel:   # the hook: a gritty lead, an octave-down double
            if nt != 'R':
                add(at, gritty(hz(nt), d * E8 * (.8 if d < 2 else .94), .075))
                add(at, gritty(hz(nt) / 2, d * E8 * .85, .035))
            at += d * E8
        root = CH[ch][0]
        hits = [(0, 2, False), (2, 1, True), (3, 1, True), (4, 2, False), (6, 1, True), (7, 1, True)]   # ring, chug chug, ring, chug chug
        for i, d, mute in hits:   # two guitars, a hair apart in time and tune: double-tracked
            put(gtr, t0 + i * E8, power(root, d * E8 * .95, .07, mute))
            put(gtr, t0 + i * E8 + .011, power(root, d * E8 * .93, .06, mute, 1.006))
        for i in range(8):   # fuzz bass on the root, up to the fifth on the last two
            f = hz(root + '1'); f = f * 2 if f < 40 else f
            put(bass, t0 + i * E8, fuzzbass(f * (1.5 if i >= 6 else 1), E8 * .9, .16))
        for i in (0, 1, 4, 5): add(t0 + i * E8, bigkick())   # stomp stomp
        for i in (2, 6): add(t0 + i * E8, bigsnare(.3)); add(t0 + i * E8, clap(.18))   # snare and clap together
        for i in range(8): add(t0 + i * E8, noise(.03, .03, .01))   # hat
        if b % 4 == 0: add(t0, noise(1.4, .16, .45))   # crash
        if b % 8 == 7:   # snare roll into the next part
            for i in range(8): add(t0 + 4 * E8 + i * S16, bigsnare(.08 + i * .025))
    out += lowpass(gtr, .3) + lowpass(bass, .25)
    out = np.tanh(out / np.max(np.abs(out)) * 2.2)   # glue it together, loud
    out /= np.max(np.abs(out)) * 1.5   # then back down to sit with the other games' music
    pcm = (out * 32767).astype('<i2').tobytes()
    dst = os.path.join(H, *name)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '96k', dst], input=pcm, check=True)
    print(dst, round(L / SR, 1), 's')
render_rock(BA + BA + BB + BA, 132, ('assets', 'can-toss', 'music.mp3'))
