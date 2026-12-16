'use strict';
{
const $ = id => document.getElementById(id), cv = $('c'), g = cv.getContext('2d');
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = t => 1 - (1 - t) ** 3, rnd = (a, b) => a + Math.random() * (b - a);
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
const NAVY = '#00083f', INK = '#020a3c', WHITE = '#fcf7ed', BLUE = '#1238e8', YEL = '#fde102', SILVER = '#b7c1d2', SKIN = ['#f1b98a', '#c98a5a', '#8d5a36', '#e9a877', '#a8693f'];
const BR = window.BRAND || { NFL: false };

/* ---- how it plays ---- */
const ACT = 'KEEPING THE COOLER AT YOUR FEET AND TOSSING THE CREW A CAN, SO NOBODY GETS UP AND NOBODY MISSES A PLAY.';
const CANS = 12;   // in the cooler. Nine friends, three spares
const GRAV = 9.8;
const POINTS = { catch: 100, clean: 50, bank: 150, downtown: 100, moving: 50 };
/* the backyard, in meters. x across, y away from you, z up. You sit at y 0 with the cooler at your feet. The fence and the TV are at the back */
const FENCE = 13.6;
const BANK = { x: .05, y: 4.7, w: 1.05, d: .8, h: .6 };   // the other cooler, out on the lawn. Bank a can off its lid
const CREW = [   // where each friend is, what they're on, and how they move
  { id: 'chair', x: -1.05, y: 1.9, sit: true, shirt: '#1238e8', pants: '#3a3f55', hair: '#2a1a0e', skin: 0, seat: 'chair' },
  { id: 'couch1', x: -1.35, y: 7.6, sit: true, shirt: '#fcf7ed', pants: '#20306a', hair: '#e2b04a', skin: 3, seat: 'couch' },
  { id: 'couch2', x: -.45, y: 7.6, sit: true, shirt: '#0b2aa8', pants: '#3a3f55', hair: '#111', skin: 2 },
  { id: 'grill', x: 1.05, y: 6.1, sit: false, shirt: '#c4cbd8', pants: '#20306a', hair: '#5a3218', skin: 1, pace: [.55, 1.25, .45] },
  { id: 'fence', x: 1.4, y: 12.2, sit: false, shirt: '#1f8a2a', pants: '#3a3f55', hair: '#111', skin: 4, pace: [.8, 2.6, .55], far: true },
  { id: 'picnic1', x: -2.8, y: 4.95, sit: true, shirt: '#fcf7ed', pants: '#3a3f55', hair: '#5a3218', skin: 1, seat: 'table' },
  { id: 'picnic2', x: -1.95, y: 4.95, sit: true, shirt: '#1f8a2a', pants: '#20306a', hair: '#111', skin: 2, seat: 'table' },
  { id: 'hammock', x: 4.5, y: 11.2, lie: true, shirt: '#0b2aa8', pants: '#3a3f55', hair: '#e2b04a', skin: 3 },
  { id: 'neighbor', x: -4.4, y: 13.45, over: true, far: true, shirt: '#c4cbd8', pants: '#3a3f55', hair: '#8a8a8a', skin: 0 },   // leaning over the fence from next door
];
const TABLE = { x: -2.35, y: 4.7 };   // the picnic table, in front of the two on its bench
const SPRINK = { x: 1.3, y: 2.6, r: 2.8, top: 2.3 };   // the sprinkler: its jet sweeps back and forth, this far and this high
const BALL = { a: -3.3, b: 2.6, y: 8.6, fly: 1.5, hold: .9, top: 3.4 };   // two of the crew throwing a football across the lawn, start to end, and how long each part takes
const FLAG = { x: 5.2, h: 3.1 };   // the flag on the fence that shows the wind
const SAYS = { chair: 'THE CHAIR', couch1: 'THE COUCH', couch2: 'THE COUCH', grill: 'THE GRILL', fence: 'THE FENCE', picnic1: 'THE PICNIC TABLE', picnic2: 'THE PICNIC TABLE', hammock: 'THE HAMMOCK', neighbor: 'THE NEIGHBOR' };

/* ---- pictures: real art if it's there, a drawn stand-in if it isn't ---- */
const ART = '../../assets/can-toss/', SHARED = '../../assets/shared/', P = {};
const WORDS = ['caught', 'bank', 'downtown', 'grass', 'dog', 'fence', 'already', 'wide', 'football'];   // call-out lettering, cut from raw/words.png by tools/toss_art.py. Type until then
const PROPS = ['couch', 'chair', 'grill', 'cooler', 'cooler-open', 'tv', 'table', 'sprinkler', 'football'];
const MORE = ['crowd-thrower-0', 'crowd-thrower-1', 'crowd-thrower-2', 'crowd-receiver-0', 'crowd-receiver-1', 'flag-0', 'flag-1', 'flag-2', 'smoke-0', 'smoke-1', 'smoke-2', 'spray-0', 'spray-1', 'spray-2'];
const BG = { foot: 596, patio: 1664 };   // in backyard-bg.png: the row where the fence meets the grass, and where the patio starts
function key(im) {   // flat magenta (#FF00FF) becomes see-through
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
  try { const d = x.getImageData(0, 0, c.width, c.height), p = d.data; for (let i = 0; i < p.length; i += 4) if (p[i] > 200 && p[i + 1] < 90 && p[i + 2] > 200) p[i + 3] = 0; x.putImageData(d, 0, 0); } catch {}
  return c;
}
const img = (n, src) => new Promise(r => { const i = new Image; i.onload = () => { P[n] = key(i); r(); }; i.onerror = r; i.src = src; });
const load = () => Promise.all([
  ...['can', 'logo', 'backyard-bg', 'hand', 'dog-0', 'dog-1', 'dog-can-right-0', 'dog-can-right-1', 'dog-can-left-0', 'dog-can-left-1', ...MORE, ...PROPS.map(p => 'prop-' + p), ...CREW.flatMap(c => ['crew-' + c.id + '-wait', 'crew-' + c.id + '-got']), ...WORDS.map(w => 'word-' + w)].map(n => img(n, ART + n + '.png')),
  img('endcard-bg', SHARED + 'endcard-bg.png'),
  ...(BR.NFL ? [img('lockup', BR.lockup), img('shield', BR.shield)] : []),
]).then(() => document.fonts.ready);
function stand(im, x, y, wide, hop = 0, squash = 1) {   // a sprite standing on the grass, so many meters wide. Returns its box on screen
  const s = to(x, y, 0), w = wide * s.s, h = w * im.height / im.width * squash; draw(im, s.x - w / 2, s.y - h - hop * s.s, w, h); return { x: s.x - w / 2, y: s.y - h - hop * s.s, w, h };
}
const draw = (im, x, y, w, h) => { g.imageSmoothingEnabled = true; g.drawImage(im, x, y, w, h); };

/* ---- the screen: a tall column, 180 units wide. The yard is drawn in perspective from just behind your chair ---- */
let W, H, u, LH, CAM, HAND;
function size() {
  const dpr = Math.min(devicePixelRatio || 1, 3); W = cv.clientWidth || innerWidth; H = cv.clientHeight || innerHeight; cv.width = W * dpr; cv.height = H * dpr;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); u = W / 180; LH = H / u;
  const near = LH - 58, far = Math.max(LH * .27, 84), D = 6;   // the bottom of the screen is your patio   // where the grass at your feet and the foot of the fence sit on screen, in units
  const K = (near - far) / (1 / D - 1 / (FENCE + D)); CAM = { D, K, hy: near - K / D, f: K / 7.5 };   // a high camera, like looking down from the deck
  const y0 = -.9; HAND = { x: 0, y: y0, z: (gy(y0) - (LH - 46)) / sc(y0) };   // the can in your hand, low in the middle of the screen
}
addEventListener('resize', size);
const sc = y => CAM.f / (y + CAM.D);   // units per meter at that depth
const gy = y => CAM.hy + CAM.K / (y + CAM.D);   // the grass at that depth, in units down the screen
const to = (x, y, z) => ({ x: (90 + x * sc(y)) * u, y: (gy(y) - z * sc(y)) * u, s: sc(y) * u });   // a point in the yard, on screen

/* ---- sound ---- */
const A = { x: null };
function wake() { if (!A.x) try { A.x = new (window.AudioContext || window.webkitAudioContext); } catch {} A.x?.resume?.(); if (A.x && window.Music) Music.start(A.x, ART + 'music.mp3'); }
function tone(f, d, { at = 0, type = 'square', v = .05, to } = {}) {
  if (!A.x || !(window.Music ? Music.on : true)) return; const t = A.x.currentTime + at, o = A.x.createOscillator(), e = A.x.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  e.gain.setValueAtTime(v, t); e.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(e).connect(A.x.destination); o.start(t); o.stop(t + d + .02);
}
const sfx = {
  pull() { tone(300, .04, { v: .02, type: 'triangle' }); },
  toss() { tone(260, .16, { type: 'triangle', v: .06, to: 720 }); },
  catch() { tone(1400, .05, { v: .05 }); [659, 988].forEach((f, i) => tone(f, .12, { at: .05 + i * .08, v: .05 })); navigator.vibrate?.(15); },
  bank() { tone(150, .1, { v: .09, to: 90 }); tone(1800, .06, { at: .02, type: 'triangle', v: .04 }); },
  thud() { tone(110, .16, { v: .08, to: 60 }); }, splash() { for (let i = 0; i < 4; i++) tone(2200 + i * 300, .05, { at: i * .03, type: 'triangle', v: .03 }); }, dog() { [520, 600].forEach((f, i) => tone(f, .07, { at: i * .1, v: .05, to: f * .8 })); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .18, { at: i * .1, v: .05 })); },
  bad() { [311, 277, 247].forEach((f, i) => tone(f, .2, { at: .05 + i * .14, v: .07, to: f * .94 })); },
};
document.addEventListener('visibilitychange', () => { if (A.x) document.hidden ? A.x.suspend() : A.x.resume(); });

/* ---- the game ---- */
const G = { wind: 0, phase: 'gate', t: 0, pt: 0, crew: [], left: 0, score: 0, can: null, aim: null, word: null, dog: null, nextDog: 0, best: 0, ready: 0, pops: [] };
try { G.best = +localStorage.getItem('gg-cantoss-best') || 0; } catch {}
const say = t => { $('say').textContent = t; };
const handZ = f => f.over ? 2.3 : f.lie ? 1.35 : f.sit ? 1.8 : 2.05;   // where their open hands are
function fresh() {
  G.crew = CREW.map((c, i) => ({ ...c, has: false, t: Math.random() * 5, ph: i, bonk: 0, x0: c.x }));
  G.left = CANS; G.score = 0; G.can = null; G.aim = null; G.word = null; G.dog = null; G.nextDog = rnd(7, 11); G.phase = 'play'; G.pt = 0; G.ready = 0; G.pops = [];
  G.wind = 0; G.smoke = null; G.nextSmoke = rnd(5, 8);
  say('The crew wants a can. Pull back on the can and let go to toss.');
}
const waiting = () => G.crew.filter(f => !f.has);
function callout(k, big, sub, good) { G.word = { k, big, sub, good, t: 0 }; }
function pop(x, y, n) { G.pops.push({ x, y, n, t: 0 }); }

/* the toss: pull back from the can, let go. Longer pull, longer toss. The angle of the pull aims it */
const MAXPULL = 74;
function launch(px, py) {   // px, py: the pull, in units. Down is positive
  const len = Math.hypot(px, py); if (len < 8 || py < 2) return null;
  const p = clamp(len / MAXPULL, 0, 1), a = clamp(Math.atan2(-px, py) * .6, -.8, .8), D = 1.2 + p * 13.2;
  const tx = HAND.x + Math.sin(a) * D, ty = HAND.y + Math.cos(a) * D, T = .52 + D * .048, tz = 1.75;   // aimed to arrive about hand height
  return { x: HAND.x, y: HAND.y, z: HAND.z, vx: (tx - HAND.x) / T, vy: (ty - HAND.y) / T, vz: (tz - HAND.z + .5 * GRAV * T * T) / T, spin: 0, banks: 0, t: 0, p };
}
function toss(px, py) {
  const c = launch(px, py); if (!c) return false;
  G.can = c; G.left--; G.aim = null; sfx.toss(); return true;
}
function land(kind) {   // the can's toss is over, one way or another
  const c = G.can; G.can = null; G.ready = .7;
  if (kind !== 'catch') { sfx.thud(); navigator.vibrate?.(8); }
  if (kind === 'catch' && waiting().length) {   // after each catch the wind changes. The flag on the fence shows it
    const right = Math.random() < .5, w = Math.round(rnd(.4, right ? 1.2 : 1.9) * 10) / 10 * (right ? 1 : -1); G.wind = w;   // a stronger push to the right would carry every can past the neighbor
    say(`${Math.abs(w) < 1.2 ? 'A breeze' : 'Wind'} blowing ${w < 0 ? 'left' : 'right'}.`);
  }
  if (!waiting().length) { G.phase = 'won'; G.pt = 0; sfx.win(); say("Everybody's got one. Nobody got up."); return; }
  if (!G.left) { G.phase = 'lost'; G.pt = 0; sfx.bad(); say(`Cooler's empty. ${waiting().length} still waiting. Somebody has to get up. Tap to try again.`); }
}
function caught(f, q, c) {
  f.has = true; f.t = 0; sfx.catch();
  let pts = POINTS.catch, tags = [];
  if (q < .3) { pts += POINTS.clean; tags.push('RIGHT IN THE HANDS'); }
  if (c.banks) { pts += POINTS.bank * c.banks; tags.unshift('OFF THE COOLER'); }
  if (f.far) { pts += POINTS.downtown; tags.unshift('DOWNTOWN'); }
  if (f.pace && !c.banks && !f.far) { pts += POINTS.moving; tags.push('ON THE MOVE'); }
  G.score += pts; const s = to(f.x, f.y, handZ(f) + .3); pop(s.x, s.y, pts);
  const k = c.banks ? 'bank' : f.far ? 'downtown' : 'caught', big = c.banks ? 'BANK SHOT!' : f.far ? 'DOWNTOWN!' : 'CAUGHT IT!';
  callout(k, big, tags.filter(t => t !== 'OFF THE COOLER' && t !== 'DOWNTOWN')[0] || '', true);
  land('catch'); say(`${big} ${SAYS[f.id]}. ${waiting().length} to go. ${G.left} in the cooler. ${$('say').textContent}`);
}
/* the moving parts of the yard, as functions of time, so drawing and physics agree */
const spray = () => 1.57 + 1.35 * Math.sin(G.t * 1.05);   // the jet's direction: 0 is to the right, a half turn is to the left
const jet = k => SPRINK.top * 4 * k * (1 - k);   // how high the water is, part way along the jet
function football() {   // where the ball is: out to the receiver on a high spiral, a short lob back
  const T = BALL.fly * 2 + BALL.hold * 2, t = (G.t + 2) % T, out = t < BALL.fly, back = t > BALL.fly + BALL.hold && t < BALL.fly * 2 + BALL.hold;
  const k = out ? t / BALL.fly : back ? 1 - (t - BALL.fly - BALL.hold) / BALL.fly : t < BALL.fly + BALL.hold ? 1 : 0, top = out ? BALL.top : BALL.top * .6;
  return { x: BALL.a + (BALL.b - BALL.a) * k, y: BALL.y + .2 * Math.sin(k * Math.PI), z: 1.6 + (out || back ? top * 4 * k * (1 - k) - .2 * k : 0), fly: out || back, out, back, k };
}
function miss(k, big, sub) { callout(k, big, sub, false); say(`${big} ${G.left} in the cooler.`); land(k); }

function stepCan(dt) {
  const c = G.can; if (!c) return;
  for (let i = 0; i < 4; i++) {
    const h = dt / 4; c.vz -= GRAV * h; c.vx += G.wind * h; c.x += c.vx * h; c.y += c.vy * h; c.z += c.vz * h; c.t += h; c.spin += h * (8 + c.p * 10);
    for (const f of G.crew) {   // hands first: a friend who's waiting catches anything near their hands. They reach down further than up
      const dx = (c.x - f.x) / .5, dy = (c.y - f.y) / .85, dz = (c.z - (handZ(f) - .1)) / (c.z < handZ(f) ? .85 : .6), q = dx * dx + dy * dy + dz * dz;
      if (!f.has && q < 1 && c.vz < 2) return caught(f, q, c);   // a can still climbing goes over their hands
      const bz = (c.z - (f.sit ? .8 : 1.05)) / (f.sit ? .55 : .8), b = (c.x - f.x) ** 2 / .09 + (c.y - f.y) ** 2 / .16 + bz * bz;   // someone who has one already: it bounces off them
      if (f.has && !f.over && b < 1) { f.bonk = .5; return miss('already', 'GOT ONE ALREADY.', SAYS[f.id]); }
    }
    if (c.vz < 0 && c.z <= BANK.h && c.z > BANK.h - .35 && Math.abs(c.x - BANK.x) < BANK.w / 2 && Math.abs(c.y - BANK.y) < BANK.d / 2) {   // off the cooler lid
      c.z = BANK.h; c.vz = Math.abs(c.vz) * .8 + 1.1; c.vx *= .92; c.vy *= .92; c.banks++; sfx.bank(); G.bankT = .25;
    }
    const sp = spray(); if (!c.wet && c.z < SPRINK.top + .2) {   // the sprinkler: a low can that crosses the jet gets knocked sideways
      const dx = c.x - SPRINK.x, dy = c.y - SPRINK.y, d = Math.hypot(dx, dy), off = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - sp), Math.cos(Math.atan2(dy, dx) - sp)));
      if (d > .3 && d < SPRINK.r && off < .35 && c.z < jet(d / SPRINK.r) + .3) { c.wet = 1; c.vx += Math.cos(sp) * 3.2; c.vy += Math.sin(sp) * 1.6; c.vz *= .6; sfx.splash(); G.splash = { x: c.x, y: c.y, z: c.z, t: 0 }; }
    }
    const ball = football(); if (ball.fly && Math.hypot(c.x - ball.x, c.y - ball.y, c.z - ball.z) < .45) { G.ballHit = .6; return miss('football', 'HIT THE FOOTBALL.', ''); }
    const d = G.dog; if (d && c.z < .75 && Math.abs(c.x - d.x) < .5 && Math.abs(c.y - d.y) < .45) { d.got = true; sfx.dog(); return miss('dog', 'THE DOG GOT IT.', ''); }
    if (c.z <= 0) return miss('grass', 'IN THE GRASS.', c.y > 9 ? 'SHORT' : '');
    if (c.y > FENCE - .1) return miss('fence', 'OVER THE FENCE.', '');
    if (Math.abs(c.x) > 6 || c.y < -3) return miss('wide', 'WIDE.', '');
  }
}
function step(dt) {
  G.t += dt; G.pt += dt; G.ready = Math.max(0, G.ready - dt); G.bankT = Math.max(0, (G.bankT || 0) - dt);
  for (const f of G.crew) {
    f.t += dt; f.bonk = Math.max(0, f.bonk - dt);
    if (f.pace && !f.has) { const [a, b, sp] = f.pace, k = .5 - .5 * Math.cos(G.t * sp + f.ph); f.x = a + (b - a) * k; }   // walking back and forth
  }
  if (G.word) G.word.t += dt; if (G.word && G.word.t > 1.6) G.word = null;
  for (const p of G.pops) p.t += dt; G.pops = G.pops.filter(p => p.t < 1.2);
  if (G.phase === 'play') {
    stepCan(dt);
    G.nextDog -= dt; if (!G.dog && G.nextDog <= 0 && G.score > 0) { const l = Math.random() < .5; G.dog = { x: l ? -3.5 : 3.5, v: (l ? 1 : -1) * rnd(1.3, 1.9), y: rnd(4, 8.5) }; }   // the dog runs through after the first catch
    if (G.dog) { G.dog.x += G.dog.v * dt; if (Math.abs(G.dog.x) > 3.8) { G.dog = null; G.nextDog = rnd(6, 10); } }
    G.nextSmoke -= dt; if (!G.smoke && G.nextSmoke <= 0 && G.score > 0) { const v = G.wind ? Math.sign(G.wind) * Math.max(.6, Math.abs(G.wind) * .7) : -.8; G.smoke = { x: 1.75, v, t: 0 }; }   // a big puff off the grill drifts across with the wind
    if (G.smoke) { G.smoke.x += G.smoke.v * dt; G.smoke.t += dt; if (Math.abs(G.smoke.x) > 5.5) { G.smoke = null; G.nextSmoke = rnd(7, 11); } }
    if (G.splash) { G.splash.t += dt; if (G.splash.t > .6) G.splash = null; }
    G.ballHit = Math.max(0, (G.ballHit || 0) - dt);
  }
  if (G.phase === 'won' && G.pt > 3.2) { G.phase = 'end'; G.pt = 0; if (G.score > G.best) { G.best = G.score; try { localStorage.setItem('gg-cantoss-best', G.best); } catch {} } say('Genius. ' + ACT); setTimeout(() => tone(988, .5, { type: 'triangle', v: .04 }), 900); }
}

/* ---- drawing ---- */
const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h)); };
function text(s, x, y, px, { font = 'pix', col = WHITE, align = 'center', shadow = true, max } = {}) {
  g.font = `${font === 'slab' ? 'italic ' : ''}${Math.round(px * u)}px ${font},monospace`; g.textAlign = align; g.textBaseline = 'middle';
  if (shadow) { g.fillStyle = INK; g.fillText(s, x + u, y + u, max); } g.fillStyle = col; g.fillText(s, x, y, max);
}
function wrap(s, max, px) {
  g.font = `${Math.round(px * u)}px pix,monospace`; const out = []; let line = '';
  for (const w of s.split(' ')) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > max && line) { out.push(line); line = w; } else line = t; }
  return out.concat(line);
}
/* pixel blocks: q is one art pixel at that depth. Everything in the yard is built from these so it reads as 8-bit */
let Q = 1, OX = 0, OY = 0;
const at = (sx, sy, s) => { Q = Math.max(1, s * .075); OX = sx; OY = sy; };
const b = (x, y, w, h, col) => R(OX + x * Q, OY + y * Q, w * Q, h * Q, col);

function yard() {
  const bg = P['backyard-bg'];
  if (bg) {   // in three slices, so the fence and the patio land where the game thinks they are on any phone. Only the grass stretches
    const s = W / bg.width, fy = Math.round(gy(FENCE) * u), py = Math.round(gy(-.15) * u), k = Math.max(s, fy / BG.foot), w = W / k;
    g.imageSmoothingEnabled = true;
    g.drawImage(bg, (bg.width - w) / 2, BG.foot - fy / k, w, fy / k, 0, 0, W, fy);
    g.drawImage(bg, 0, BG.foot, bg.width, BG.patio - BG.foot, 0, fy, W, py - fy);
    g.drawImage(bg, 0, BG.patio, bg.width, bg.height - BG.patio, 0, py, W, Math.max(H - py, (bg.height - BG.patio) * s)); return;
  }
  const fy = gy(FENCE) * u, top = fy - 1.5 * sc(FENCE) * u;
  const sky = g.createLinearGradient(0, 0, 0, fy); sky.addColorStop(0, '#000530'); sky.addColorStop(1, '#0a1a6a'); g.fillStyle = sky; g.fillRect(0, 0, W, fy);
  for (let i = 0; i < 26; i++) { const x = (i * 53 % 180) * u, y = (i * 29 % Math.max(20, gy(FENCE) - 40)) * u; if ((G.t * .7 + i) % 4 > .4) R(x, y, u, u, i % 3 ? '#7f8fd8' : WHITE); }
  for (const [x, w, h] of [[-4, 46, 30], [38, 40, 22], [122, 64, 34]]) { R(x * u, top - h * u, w * u, h * u + 2, '#050d45'); R((x + 8) * u, top - (h - 8) * u, 5 * u, 5 * u, (x | 0) % 2 ? '#2a3a9a' : '#e8c95a'); }   // the neighbors' houses
  const lg = g.createRadialGradient(W * .8, top, 0, W * .8, top, W * .7); lg.addColorStop(0, 'rgba(140,180,255,.28)'); lg.addColorStop(1, 'rgba(140,180,255,0)'); g.fillStyle = lg; g.fillRect(0, 0, W, fy);   // the stadium glow, over the roofs
  for (let y = FENCE, i = 0; y > -3; y -= 1, i++) {   // the lawn, mowed in stripes like a field
    const a = gy(y) * u, z = gy(y - 1) * u; R(0, a, W, z - a + 1, i % 2 ? '#1f8a2a' : '#1a7a24');
  }
  const py = gy(-.15) * u; R(0, py, W, H - py, '#2a2f48'); R(0, py, W, 2 * u, '#8e98a8');   // your patio
  for (let i = 0; i < 6; i++) R(0, py + (6 + i * 11) * u, W, u, '#20253c'); for (let x = 9; x < 180; x += 22) R(x * u, py, u, H - py, '#20253c');
  R(0, top, W, fy - top, '#c4cbd8');   // the fence
  for (let x = 0; x < 180; x += 6) R(x * u, top, u, fy - top, '#8e98a8');
  R(0, top, W, 2 * u, WHITE); R(0, fy - u, W, u, '#5a6478');
  // string lights between the fence posts and the house
  for (let k = 0; k < 2; k++) {
    const y0 = (k ? 14 : 28) * u, sag = (k ? 26 : 18) * u; g.strokeStyle = '#020a3c'; g.lineWidth = Math.max(1, u * .7); g.beginPath();
    for (let i = 0; i <= 30; i++) { const t = i / 30, x = t * W, y = y0 + Math.sin(t * Math.PI) * sag; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    for (let i = 1; i < 12; i++) { const t = (i + k * .5) / 12, x = t * W, y = y0 + Math.sin(t * Math.PI) * sag; const on = reduce || (G.t * 2 + i * 1.7) % 6 > .3; R(x - u, y, 2.5 * u, 3 * u, on ? '#ffe9a8' : '#a08a4a'); if (on) { g.fillStyle = 'rgba(255,220,140,.18)'; g.beginPath(); g.arc(x, y + 2 * u, 5 * u, 0, 6.283); g.fill(); } }
  }
}
function tv() {   // the TV on the fence, showing the game
  const x = -1.2, y = FENCE - .05, a = to(x - 1.6, y, 3.3), z = to(x + 1.6, y, 1.4), w = z.x - a.x, h = z.y - a.y;
  if (P['prop-tv']) { const im = P['prop-tv'], fw = w / .9, fh = h / .74; draw(im, a.x - fw * .05, a.y - fh * .055, fw, fh); }   // the frame. The screen is drawn over its black part
  else { R(a.x - 2 * u, z.y, 2 * u, gy(y) * u - z.y, '#3a3f55'); R(z.x, z.y, 2 * u, gy(y) * u - z.y, '#3a3f55');   // the stand
  R(a.x - 2 * u, a.y - 2 * u, w + 4 * u, h + 4 * u, '#05070f'); }
  g.save(); g.beginPath(); g.rect(a.x, a.y, w, h); g.clip();
  const won = G.phase === 'won' && G.pt > .4;
  R(a.x, a.y, w, h, won && !reduce && (G.pt * 4 | 0) % 2 ? '#2f9b3a' : '#24872f');
  const off = reduce ? 0 : (G.t * 6 * u) % (w / 5);
  for (let i = -1; i < 7; i++) R(a.x + i * w / 5 + off, a.y, Math.max(1, u * .6), h, 'rgba(255,255,255,.55)');   // yard lines going by
  for (let i = 0; i < 7; i++) { const px = a.x + ((i * 37 + G.t * (i % 2 ? 9 : 7)) % 100) / 100 * w, py = a.y + h * (.25 + (i * 17 % 50) / 100); R(px, py, 1.6 * u, 2.4 * u, i % 2 ? WHITE : '#0b2aa8'); }
  R(a.x, a.y + h - 5 * u, w, 5 * u, NAVY);   // the score bug
  if (P.shield) { const sh = 4.4 * u; draw(P.shield, a.x + u, a.y + h - 4.8 * u, sh * P.shield.width / P.shield.height, sh); }
  text('4TH  2:00', a.x + w * .62, a.y + h - 2.4 * u, 3.4, { shadow: false });
  if (won) text('TOUCHDOWN', a.x + w / 2, a.y + h * .4, 5, { col: YEL, max: w * .9 });
  g.restore();
  g.fillStyle = 'rgba(120,200,255,.12)'; g.fillRect(a.x - 8 * u, a.y - 6 * u, w + 16 * u, h + 18 * u);   // its glow
}
function shadow(x, y, r, a = .35) { const s = to(x, y, 0); g.fillStyle = `rgba(0,10,20,${a})`; g.beginPath(); g.ellipse(s.x, s.y, r * s.s, r * s.s * .32, 0, 0, 6.283); g.fill(); }
function canIcon(cx, by, hgt, rot = 0) {   // a Bud Light can, standing on a point
  const im = P.can; g.save(); g.translate(cx, by - hgt / 2); g.rotate(rot);
  if (im) { const w = hgt * im.width / im.height; draw(im, -w / 2, -hgt / 2, w, hgt); }
  else { const w = hgt * .56; R(-w / 2, -hgt / 2, w, hgt, BLUE); R(-w / 2, -hgt / 2, w, hgt * .1, SILVER); R(-w / 2, hgt * .4, w, hgt * .1, SILVER); R(-w * .3, -hgt * .1, w * .6, hgt * .2, WHITE); }
  g.restore();
}
function friend(f) {
  const pic = P[`crew-${f.id}-${f.has ? 'got' : 'wait'}`], base = P[`crew-${f.id}-wait`];
  if (pic && base) {
    if (!f.over) shadow(f.x, f.y, f.lie ? 1 : .45); if (f.seat === 'chair' && P['prop-chair']) stand(P['prop-chair'], f.x, f.y + .05, 1.4);
    if (f.over) { g.save(); g.beginPath(); g.rect(0, 0, W, fenceTop(f.x)); g.clip(); }   // the neighbor: only what shows over the fence
    const m = f.lie ? 2.7 / base.width : f.over ? 1.35 / base.height : (f.sit ? 1.95 : 2.2) / base.height, hop = reduce ? 0 : f.has ? Math.abs(Math.sin(f.t * 6)) * (f.t < 1.2 ? .16 : 0) : Math.abs(Math.sin(G.t * 4.5 + f.ph)) * (f.sit ? .03 : .06);   // meters per art pixel, the same for both poses
    const o = stand(pic, f.x + (f.bonk > 0 && !reduce ? Math.sin(f.bonk * 50) * .05 : 0), f.y, pic.width * m, hop + (f.over ? 1.05 : 0));
    if (f.over) g.restore();
    if (!f.has && G.phase === 'play' && (reduce || (G.t * 2 + f.ph) % 1.4 < 1)) { at(o.x + o.w / 2, o.y, Math.max(to(f.x, f.y, 0).s, 18 * u)); const y = -2 + (reduce ? 0 : Math.sin(G.t * 4 + f.ph)); b(-3.5, y - 1, 7, 3, INK); b(-2.5, y + 1, 5, 2, INK); b(-1.5, y + 3, 3, 1, INK); b(-2.5, y, 5, 1, YEL); b(-1.5, y + 1, 3, 1, YEL); b(-.5, y + 2, 1, 1, YEL); }
    return;
  }
  const s = to(f.x, f.y, 0); at(s.x, s.y, s.s); const sk = SKIN[f.skin], wave = reduce ? 0 : Math.sin(G.t * 9 + f.ph) * 1.2;
  if (f.lie) return hammockStandin(f, sk, wave);
  if (f.over) { g.save(); g.beginPath(); g.rect(0, 0, W, fenceTop(f.x)); g.clip(); OY -= 3 * Q; standinBody(f, sk, wave); g.restore(); return; }
  shadow(f.x, f.y, .45); standinBody(f, sk, wave);
}
function standinBody(f, sk, wave) {
  if (f.seat === 'chair') { b(-5, -17, 10, 11, '#0b2aa8'); b(-5, -17, 10, 1, '#5a7bff'); b(-6, -9, 1, 9, SILVER); b(5, -9, 1, 9, SILVER); b(-5, -8, 10, 2, '#0b2aa8'); }   // lawn chair
  const bob = f.has && !reduce ? Math.round(Math.abs(Math.sin(f.t * 5)) * (f.t < 1.2 ? 1.5 : 0)) : 0;
  if (f.sit) {
    b(-3, -5, 2.5, 5, f.pants); b(.5, -5, 2.5, 5, f.pants); b(-3.5, -1, 3, 1, '#111'); b(.5, -1, 3, 1, '#111');   // shins and shoes, knees toward you
    b(-3.5, -8, 7, 3, f.pants);
    OY -= bob * Q; b(-4, -16, 8, 9, f.shirt); b(-4, -16, 8, 1, 'rgba(255,255,255,.35)');
    b(-2.5, -21, 5, 5, sk); b(-2.5, -21.5, 5, 1.8, f.hair); b(-1.5, -19, 1, 1, INK); b(.5, -19, 1, 1, INK);
  } else {
    b(-3, -10, 2.5, 10, f.pants); b(.5, -10, 2.5, 10, f.pants); b(-3.5, -1, 3, 1, '#111'); b(.5, -1, 3, 1, '#111');
    OY -= bob * Q; b(-4, -19, 8, 9.5, f.shirt); b(-4, -19, 8, 1, 'rgba(255,255,255,.35)');
    b(-2.5, -24, 5, 5, sk); b(-2.5, -24.5, 5, 1.8, f.hair); b(-1.5, -22, 1, 1, INK); b(.5, -22, 1, 1, INK);
  }
  const sh = f.sit ? -16 : -19;   // the shoulders
  if (f.has) {   // got one: holds it up
    b(-5.5, sh, 1.5, 7, f.shirt); b(-5.5, sh + 6, 1.5, 1.5, sk);
    b(4, sh - 6, 1.5, 7, sk); canIcon(OX + 4.8 * Q, OY + (sh - 5) * Q, 5 * Q, .1);
  } else if (f.bonk > 0) { b(-5.5, sh, 1.5, 7, sk); b(4, sh, 1.5, 7, sk); }
  else {   // waiting: both hands up, open
    b(-5.5, sh - 8 + wave, 1.5, 9, sk); b(4, sh - 8 - wave, 1.5, 9, sk);
    b(-6.5, sh - 9.5 + wave, 3, 2, sk); b(3.5, sh - 9.5 - wave, 3, 2, sk);
    if (G.phase === 'play' && (reduce || (G.t * 2 + f.ph) % 1.4 < 1)) { const y = sh - 16 + (reduce ? 0 : Math.sin(G.t * 4 + f.ph)); b(-2.5, y, 5, 1, YEL); b(-1.5, y + 1, 3, 1, YEL); b(-.5, y + 2, 1, 1, YEL); }   // a little marker: this one's waiting
  }
}
const fenceTop = x => to(x, FENCE, 1.45).y;   // the top of the fence on screen
function hammockStandin(f, sk, wave) {   // two posts, the net slung between them, someone lying in it with an arm up
  shadow(f.x, f.y, 1.1, .3); const p = '#5a3a1e';
  b(-19, -24, 2, 24, p); b(17, -24, 2, 24, p);
  for (let i = 0; i < 18; i++) { const x = -17 + i * 2, y = -20 + Math.sin(i / 17 * Math.PI) * 8; b(x, y, 2, 2, '#e8d9b0'); }
  b(-12, -16, 20, 4, f.shirt); b(8, -15, 6, 3, f.pants); b(-16, -18, 5, 5, sk); b(-16, -18.5, 5, 1.8, f.hair);
  if (f.has) { b(-6, -24, 1.5, 8, sk); canIcon(OX - 5.2 * Q, OY - 23 * Q, 5 * Q, .1); }
  else { b(-6, -27 + wave, 1.5, 11, sk); b(-7, -28.5 + wave, 3.5, 2, sk); if (G.phase === 'play' && (reduce || (G.t * 2 + f.ph) % 1.4 < 1)) { const y = -35; b(-7.5, y, 5, 1, YEL); b(-6.5, y + 1, 3, 1, YEL); b(-5.5, y + 2, 1, 1, YEL); } }
}
function table() {   // the picnic table: the two on its bench sit behind it
  const s = to(TABLE.x, TABLE.y, 0); at(s.x, s.y, s.s); shadow(TABLE.x, TABLE.y, 1.1, .3);
  if (P['prop-table']) { stand(P['prop-table'], TABLE.x, TABLE.y, 2.2); return; }
  const w = '#8a5a2e', d = '#5e3a1a'; b(-14, -11, 28, 2.5, w); b(-14, -8.5, 28, 1, d); b(-12, -8, 2, 8, d); b(10, -8, 2, 8, d); b(-15, -4, 30, 1.5, w);
}
function sprinkler() {   // the base on the lawn and its jet of water, sweeping
  const s = to(SPRINK.x, SPRINK.y, 0); at(s.x, s.y, s.s); const a = spray(), c = Math.cos(a), sn = Math.sin(a);
  if (P['prop-sprinkler']) stand(P['prop-sprinkler'], SPRINK.x, SPRINK.y, .45); else { b(-3, -2, 6, 2, '#3a3f55'); b(-1, -4, 2, 2, SILVER); }
  const fr = P['spray-' + (reduce ? 0 : (G.t * 8 | 0) % 3)];
  if (fr) {   // the art fans out to the right: stretch it from the base to where the jet lands, flipped when it points left
    const p0 = to(SPRINK.x, SPRINK.y, .15), p1 = to(SPRINK.x + c * SPRINK.r, SPRINK.y + sn * SPRINK.r, 0), w = Math.max(14 * u, Math.abs(p1.x - p0.x)), h = Math.max(w * fr.height / fr.width, p0.y - to(SPRINK.x + c * SPRINK.r / 2, SPRINK.y + sn * SPRINK.r / 2, SPRINK.top).y);
    g.save(); g.translate(p0.x, p0.y); g.scale(c < 0 ? -1 : 1, 1); g.globalAlpha = .9; draw(fr, 0, -h, w, h * 1.1); g.restore(); g.globalAlpha = 1;
  } else for (let i = 1; i < 16; i++) {   // drawn: drops along the jet
    const k = (i / 16 + (reduce ? 0 : G.t * 1.6)) % 1, d = k * SPRINK.r, p = to(SPRINK.x + c * d, SPRINK.y + sn * d, jet(k)), r = Math.max(1.2 * u, .06 * p.s);
    g.globalAlpha = .85; R(p.x - r / 2, p.y - r / 2, r, r, i % 3 ? '#bfe9ff' : '#ffffff'); g.globalAlpha = 1;
  }
  const sp = G.splash; if (sp) { const p = to(sp.x, sp.y, sp.z); for (let i = 0; i < 8; i++) { const a2 = i * .8, r = sp.t * 30 * u; R(p.x + Math.cos(a2) * r, p.y + Math.sin(a2) * r * .6 - sp.t * 10 * u, 2 * u, 2 * u, '#dff4ff'); } }
}
function crowdStandin(x, y, shirt, sk, arms, face) {   // one of the football crew, drawn
  const s = to(x, y, 0); at(s.x, s.y, s.s); shadow(x, y, .4, .3);
  b(-3, -10, 2.5, 10, '#3a3f55'); b(.5, -10, 2.5, 10, '#3a3f55'); b(-3.5, -1, 3, 1, '#111'); b(.5, -1, 3, 1, '#111');
  b(-4, -19, 8, 9.5, shirt); b(-2.5, -24, 5, 5, sk); b(-2.5, -24.5, 5, 1.8, '#2a1a0e');
  if (arms === 'up') { b(-5.5, -27, 1.5, 9, sk); b(4, -27, 1.5, 9, sk); }
  else if (arms === 'throw') { b(face > 0 ? 4 : -5.5, -26, 1.5, 8, sk); b(face > 0 ? -5.5 : 4, -18, 1.5, 6, sk); }
  else { b(-5.5, -18, 1.5, 7, sk); b(4, -18, 1.5, 7, sk); }
}
function crowd() {   // two of the crew throwing a football across the lawn. The ball is in the way of long tosses
  const ball = football(), tf = ball.out && ball.k < .25 ? 1 : !ball.fly && ball.k === 0 ? 0 : 2, rf = !ball.fly && ball.k === 1 ? 1 : 0;   // in the art, thrower-0 and receiver-1 are holding the ball
  const one = (name, n, x, sh, sk, arms, face) => { const im = P[`crowd-${name}-${n}`]; if (im) { shadow(x, BALL.y, .4, .3); stand(im, x, BALL.y, 2.2 * im.width / im.height); } else crowdStandin(x, BALL.y, sh, sk, arms, face); };
  one('thrower', tf, BALL.a, '#1238e8', SKIN[2], tf ? 'throw' : ball.back && ball.k < .3 ? 'up' : 'down', 1);
  one('receiver', rf, BALL.b, '#fcf7ed', SKIN[3], rf ? 'up' : 'down', -1);
}
function footballBall() {
  const ball = football(); if (!ball.fly && P[ball.k ? 'crowd-receiver-1' : 'crowd-thrower-0']) return;   // it's in the picture of whoever has it
  const p = to(ball.x, ball.y, ball.fly ? ball.z : 2.05), r = Math.max(3 * u, .3 * p.s);
  if (ball.fly) shadow(ball.x, ball.y, .12, .3);
  g.save(); g.translate(p.x, p.y); g.rotate(reduce ? .4 : G.t * (ball.out ? 3 : 9));
  if (P['prop-football']) { draw(P['prop-football'], -r / 2, -r * .32, r, r * .64); } else { g.fillStyle = '#7a3f1c'; g.beginPath(); g.ellipse(0, 0, r / 2, r * .3, 0, 0, 6.283); g.fill(); R(-r * .15, -u * .3, r * .3, u * .6, WHITE); }
  g.restore();
  if (G.ballHit > 0) text('THUNK', p.x, p.y - 8 * u, 5, { col: YEL });
}
function flag() {   // the wind: a flag on the fence. Limp, a breeze, or straight out
  const w = G.wind || 0, n = Math.abs(w) < .3 ? 0 : Math.abs(w) < 1.2 ? 1 : 2, base = to(FLAG.x, FENCE, 0), top = to(FLAG.x, FENCE, FLAG.h);
  R(top.x - .6 * u, top.y, 1.3 * u, base.y - top.y, '#c4cbd8'); R(top.x - 1.2 * u, top.y - 1.2 * u, 2.4 * u, 2.4 * u, YEL);
  const im = P['flag-' + n], dir = w < 0 ? -1 : 1, L = (.5 + n * .35) * top.s;
  if (im) { const h = L * im.height / im.width; g.save(); g.translate(top.x, top.y); g.scale(dir, 1); draw(im, 0, 0, L, h); g.restore(); return; }
  for (let i = 0; i < 8; i++) {   // drawn: a strip that waves, hanging down when it's still
    const k = i / 8, wv = reduce ? 0 : Math.sin(G.t * (4 + n * 4) - i) * (n ? 1.2 : .4) * u, hang = n === 0 ? k * L * .9 : n === 1 ? k * L * .35 : 0;
    R(top.x + dir * k * (n ? L : L * .25), top.y + hang + wv, L / 8 + u, .4 * top.s * (1 - k * .3), i % 2 ? WHITE : BLUE);
  }
}
function smoke() {   // the big puff off the grill. It hides whoever it drifts in front of
  const sm = G.smoke; if (!sm) return; const a = clamp(sm.t / .6, 0, 1) * clamp((5.5 - Math.abs(sm.x)) / 1.2, 0, 1);
  const im = P['smoke-' + (reduce ? 0 : (G.t * 3 | 0) % 3)], p = to(sm.x, 6.9, 0);
  g.globalAlpha = .92 * a;
  if (im) { const w = 3 * p.s, h = w * im.height / im.width; draw(im, p.x - w / 2, p.y - 2.9 * p.s, w, h); }
  else for (let i = 0; i < 9; i++) { const q = to(sm.x + Math.cos(i * 2.1 + sm.t) * .9, 6.9, 1.6 + Math.sin(i * 1.7 + sm.t * 1.3) * .6), r = (.55 + (i % 3) * .15) * p.s; g.fillStyle = i % 2 ? '#c4cbd8' : '#e2e6ee'; g.beginPath(); g.arc(q.x, q.y, r, 0, 6.283); g.fill(); }
  g.globalAlpha = 1;
}
function couch() {
  const s = to(-.9, 7.75, 0); at(s.x, s.y, s.s); shadow(-.9, 7.7, 1.2, .3);
  if (P['prop-couch']) { stand(P['prop-couch'], -.9, 7.7, 2.7); return; }
  b(-17, -16, 34, 10, '#0620b4'); b(-17, -16, 34, 1.5, '#2a4ae8'); b(-19, -11, 4, 11, '#04127a'); b(15, -11, 4, 11, '#04127a');
  b(-15, -7, 30, 5, '#0b2aa8'); b(-15, -7, 30, 1, '#3a5af8'); b(-17, -1, 2, 1, '#111'); b(15, -1, 2, 1, '#111');
}
function grill() {
  const x = 1.75, y = 6.5, s = to(x, y, 0); at(s.x, s.y, s.s); shadow(x, y, .4, .3);
  if (P['prop-grill']) stand(P['prop-grill'], x, y, 1.05); else { b(-.5, -9, 1, 9, '#3a3f55'); b(-4, -1, 8, 1, '#3a3f55'); b(-5, -15, 10, 6, '#111a2e'); b(-6, -16, 12, 1.5, '#2a3048'); b(-5, -14, 10, 1, '#3a4058'); }
  for (let i = 0; i < 4; i++) { const k = reduce ? i * .25 : (G.t * .6 + i * .25) % 1; g.globalAlpha = .45 * (1 - k); b(-2 + Math.sin(k * 6 + i) * 2, -18 - k * 16, 3 + k * 3, 2.5, '#c4cbd8'); } g.globalAlpha = 1;   // smoke
  if (!reduce && (G.t * 8 | 0) % 2) b(-3, -17, 1, 1, '#ff8a3a'); b(2, -17, 1, 1, '#ffb347');
}
function bank() {
  const s = to(BANK.x, BANK.y, 0); at(s.x, s.y, s.s); shadow(BANK.x, BANK.y, .55, .35);
  const hit = G.bankT > 0;
  if (P['prop-cooler']) { const o = stand(P['prop-cooler'], BANK.x, BANK.y, 1.12, 0, hit ? .9 : 1); if (hit) { g.strokeStyle = YEL; g.lineWidth = 2 * u; g.beginPath(); g.moveTo(o.x, o.y - 2 * u); g.lineTo(o.x + o.w, o.y - 2 * u); g.stroke(); } return; }
  b(-6, -7, 12, 7, '#1238e8'); b(-6, -1, 12, 1, '#04127a'); b(-7, -9, 14, 2.5, hit ? YEL : WHITE); b(-7, -9, 14, .8, '#fff'); b(-2, -10, 4, 1, SILVER);
  b(-4, -5, 8, 2, '#fcf7ed');   // the stripe on the side
}
function dog() {
  const d = G.dog; if (!d) return; const s = to(d.x, d.y, 0); at(s.x, s.y, s.s); shadow(d.x, d.y, .35, .3);
  const f = d.v > 0 ? 1 : -1, leg = reduce ? 0 : (G.t * 14 | 0) % 2, br = '#b5763a';
  if (P['dog-0'] && P['dog-1']) {   // one picture, running right. Flipped when it runs left
    const n = reduce ? 0 : (G.t * 7 | 0) % 2, carry = d.got && P[`dog-can-${f > 0 ? 'right' : 'left'}-${n}`];   // got one: its own pictures, one each way, so the label reads right
    const im = carry || P['dog-' + n], w = 1.35 * s.s * im.width / P['dog-0'].width, h = w * im.height / im.width;
    g.save(); g.translate(s.x, s.y); if (!carry) g.scale(f, 1); draw(im, -w / 2, -h, w, h); if (d.got && !carry) canIcon(w * .42, -h * .62, .3 * s.s, 1.4); g.restore(); return;
  }
  b(-4, -6, 8, 3.5, br); b(f > 0 ? 3 : -6, -8.5, 3, 3, br); b(f > 0 ? 5.5 : -7, -7.5, 1.5, 1.5, '#7a4a20'); b(f > 0 ? -5 : 4, -7, 1, 2, br);
  b(-3.5 + leg, -2.5, 1, 2.5, br); b(2 - leg, -2.5, 1, 2.5, br);
  if (d.got) canIcon(s.x + f * 5.5 * Q, s.y - 6 * Q, 3 * Q, f * 1.4);
}
function flyingCan() {
  const c = G.can; if (!c) return; shadow(c.x, c.y, .16, .4 + .3 * clamp(1 - c.z / 3, 0, 1));
  const p = to(c.x, c.y, c.z), h = Math.max(10 * u, .42 * p.s) + (P.hand ? 15 * u * clamp(1 - c.t / .25, 0, 1) : 0);   // leaves the hand at the size it was held
  canIcon(p.x, p.y + h / 2, h, reduce ? .4 : c.spin);
}
function scene() {   // far to near, so nearer things cover farther ones
  yard(); tv();
  const list = G.crew.map(f => ({ y: f.y, d: () => friend(f) }));
  list.push({ y: 7.75, d: couch }, { y: 6.5, d: grill }, { y: BANK.y, d: bank }, { y: TABLE.y, d: table }, { y: SPRINK.y, d: sprinkler }, { y: BALL.y + .01, d: crowd }, { y: FENCE + .2, d: flag }, { y: 6.9, d: smoke });
  { const ball = football(); list.push({ y: ball.y - .02, d: footballBall }); }
  if (G.dog) list.push({ y: G.dog.y, d: dog });
  if (G.can) list.push({ y: G.can.y - .01, d: flyingCan });
  list.sort((a, b) => b.y - a.y).forEach(o => o.d());
}
function preview() {   // where it's headed: the first part of the arc, in dots
  const a = G.aim; if (!a) return; const c = launch(a.px, a.py); if (!c) return;
  for (let t = .08; t < .42; t += .06) {
    const x = c.x + c.vx * t + .5 * G.wind * t * t, y = c.y + c.vy * t, z = c.z + c.vz * t - .5 * GRAV * t * t, p = to(x, y, z), r = Math.max(2, 3.4 - t * 4) * u;
    g.globalAlpha = 1.1 - t * 1.4; R(p.x - r / 2 - u * .6, p.y - r / 2 - u * .6, r + u * 1.2, r + u * 1.2, INK); R(p.x - r / 2, p.y - r / 2, r, r, YEL); g.globalAlpha = 1;
  }
}
function you() {   // your hand, low in the middle, holding the next can. Your cooler by your foot
  const cx = 90 * u, cy = (LH - 46) * u;
  const cl = { x: 128 * u, y: (LH - 26) * u, w: 46 * u, h: 22 * u };
  const ice = P['prop-cooler-open'], n = G.left - (G.can ? 0 : 1);
  const chest = () => { const w = 54 * u, h = w * ice.height / ice.width, x = 124 * u, y = (LH - 40) * u; draw(ice, x, y, w, h); g.save(); g.beginPath(); g.rect(x, y - 20 * u, w, 20 * u + h * .27); g.clip(); for (let i = 0; i < n && i < 8; i++) canIcon(x + (9 + i * 6) * u, y + h * .4, 13 * u); g.restore(); };   // your cooler, open, with what's left in the ice
  if (ice) chest(); else {
  R(cl.x, cl.y, cl.w, cl.h, BLUE); R(cl.x - 2 * u, cl.y - 4 * u, cl.w + 4 * u, 5 * u, WHITE); R(cl.x, cl.y + 6 * u, cl.w, 4 * u, WHITE); R(cl.x + cl.w / 2 - 6 * u, cl.y - 5 * u, 12 * u, 2 * u, SILVER);
  for (let i = 0; i < G.left - (G.can ? 0 : 1) && i < 8; i++) canIcon(cl.x + (5 + i * 6) * u, cl.y - 4 * u, 9 * u); }   // what's left, peeking out
  if (G.phase !== 'play' || G.can || G.ready > 0 || !G.left) return;
  const a = G.aim, k = a ? clamp(Math.hypot(a.px, a.py) / MAXPULL, 0, 1) : 0, dx = a ? clamp(a.px, -30, 30) * .5 : 0, dy = a ? clamp(a.py, 0, MAXPULL) * .4 : 0;
  const hx = cx + dx * u, hy = cy + dy * u;
  if (P.hand) { const k = 30 * u / (P.hand.height * .374); draw(P.hand, hx - P.hand.width * .266 * k, hy - P.hand.height * .242 * k, P.hand.width * k, P.hand.height * k); if (ice) chest(); }   // your hand round the can. The can's middle sits on the spot the toss starts from
  else {
  g.strokeStyle = '#f1b98a'; g.lineWidth = 9 * u; g.lineCap = 'butt'; g.beginPath(); g.moveTo(hx + 4 * u, hy + 4 * u); g.lineTo(cx + 26 * u, H + 4 * u); g.stroke();   // your arm
  g.strokeStyle = BLUE; g.lineWidth = 11 * u; g.beginPath(); g.moveTo(cx + 18 * u, H - 22 * u * 0 + 0); g.lineTo(cx + 30 * u, H + 10 * u); g.stroke();
  canIcon(hx, hy + 11 * u, 22 * u, a ? -dx * .02 : 0); R(hx - 7 * u, hy + 2 * u, 14 * u, 5 * u, '#f1b98a'); R(hx - 7 * u, hy + 2 * u, 14 * u, u, '#ffd3ad'); }   // fingers round it
  if (a) { R(70 * u, (LH - 9) * u, 40 * u, 3 * u, INK); R(70 * u, (LH - 9) * u, 40 * k * u, 3 * u, k > .95 ? WHITE : YEL); }   // how hard
  else if (!G.score && G.left === CANS && (reduce || G.t % 1.2 < .8)) text('PULL BACK. LET GO.', 90 * u, (LH - 74) * u, 6.5, { col: YEL });
}
function hud() {
  R(0, 0, W, 17 * u, 'rgba(0,8,63,.78)'); R(0, 17 * u, W, u, BLUE);
  text('SCORE', 56 * u, 6 * u, 4.4, { col: '#a9b8ff', shadow: false }); text(String(G.score), 56 * u, 12 * u, 7);
  const n = CREW.length - waiting().length;
  text('CREW', 124 * u, 6 * u, 4.4, { col: '#a9b8ff', shadow: false }); text(`${n}/${CREW.length}`, 124 * u, 12 * u, 7, { col: n === CREW.length ? YEL : WHITE });
}
function words() {
  const w = G.word; if (!w) return; const k = reduce ? 1 : ease(clamp(w.t / .2, 0, 1)), y = 58 * u, a = clamp((1.6 - w.t) / .3, 0, 1);
  g.globalAlpha = a; const im = P['word-' + w.k];
  if (im) { const ww = 140 * u, hh = im.height * ww / im.width; g.save(); g.translate(W / 2, y); g.scale(.6 + .4 * k, .6 + .4 * k); draw(im, -ww / 2, -hh / 2, ww, hh); g.restore(); }
  else { g.save(); g.translate(W / 2, y); g.scale(.6 + .4 * k, .6 + .4 * k); text(w.big, 0, 0, w.big.length > 12 ? 12 : 15, { font: 'slab', col: w.good ? WHITE : '#ffb8a8', max: 170 * u }); g.restore(); }
  if (w.sub) text(w.sub, W / 2, y + 14 * u, 5.5, { col: YEL });
  g.globalAlpha = 1;
  for (const p of G.pops) { g.globalAlpha = clamp(1.2 - p.t, 0, 1); text('+' + p.n, p.x, p.y - p.t * 16 * u, 6.5, { col: YEL }); } g.globalAlpha = 1;
}
function panel(y0, lines, sub) {
  const h = (lines.length * 16 + (sub ? 22 : 6) + 16) * u, w = 150 * u, x = (W - w) / 2, y = y0 - h / 2;
  R(x - 4 * u, y - 4 * u + 6 * u, w + 8 * u, h + 8 * u, INK); R(x - 4 * u, y - 4 * u, w + 8 * u, h + 8 * u, INK); R(x - 2 * u, y - 2 * u, w + 4 * u, h + 4 * u, WHITE); R(x, y, w, h, '#0620b4');
  lines.forEach((l, i) => text(l, W / 2, y + (14 + i * 16) * u, 11, { font: 'slab', max: w - 8 * u }));
  if (sub) text(sub, W / 2, y + h - 13 * u, 6.5, { col: YEL, max: w - 10 * u });
}
function lockup(cy, wu) {   // Bud Light + NFL from brand.js, or Bud Light in type if the NFL marks are off
  if (P.lockup) { const w = wu * u, h = P.lockup.height * w / P.lockup.width; draw(P.lockup, W / 2 - w / 2, cy - h / 2, w, h); return h; }
  text('BUD LIGHT', W / 2, cy, 9, { font: 'slab' }); return 14 * u;
}
function title() {
  scene();
  g.fillStyle = 'rgba(0,8,63,.55)'; g.fillRect(0, 0, W, H);
  lockup(30 * u, 96);
  if (P.logo) { const w = 160 * u, h = P.logo.height * w / P.logo.width; draw(P.logo, W / 2 - w / 2, 62 * u, w, h); }
  else { text('BEER', W / 2, 74 * u, 30, { font: 'slab' }); text('ME', W / 2, 104 * u, 30, { font: 'slab' }); }
  ['THE CREW WANTS A CAN.', 'NOBODY GETS UP.', 'PULL BACK ON THE CAN. LET GO.', 'BANK IT OFF THE COOLER.'].forEach((s, i) => text(s, W / 2, (136 + i * 12) * u, 5.6, { col: i < 2 ? WHITE : '#a9b8ff', shadow: i < 2 }));
  if (G.best) text('BEST ' + G.best, W / 2, (192) * u, 5.6, { col: '#a9b8ff', shadow: false });
  if (reduce || G.t % 1.2 < .8) text('TAP TO TOSS', W / 2, (LH - 60) * u, 10, { col: YEL });
}
function bricks() {
  if (P['endcard-bg']) { const im = P['endcard-bg'], s = Math.max(W / im.width, H / im.height); draw(im, (W - im.width * s) / 2, (H - im.height * s) / 2, im.width * s, im.height * s); return; }
  R(0, 0, W, H, '#060c2e');
  const gl = g.createRadialGradient(W / 2, H * .55, 0, W / 2, H * .55, W * .7); gl.addColorStop(0, 'rgba(40,110,255,.35)'); gl.addColorStop(1, 'rgba(40,110,255,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H);
}
function endcard() {
  bricks(); const t = G.pt;
  const lines = wrap(ACT, W - 30 * u, 8.5); lines.forEach((l, i) => { const a = clamp((t - .2 - i * .25) / .3, 0, 1); g.globalAlpha = reduce ? 1 : a; text(l, W / 2, H * .24 + i * 15 * u, 8.5); });
  g.globalAlpha = 1;
  const on = t > 1.1 && (reduce || t > 1.6 || [1.15, 1.3, 1.45].some(k => t > k && t < k + .07) === false);   // the neon flickers on
  if (t > 1.1) {
    g.save(); g.font = `italic ${Math.round(34 * u)}px slab,monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (on) { g.shadowColor = '#2a7bff'; for (const bl of [26, 12, 4]) { g.shadowBlur = bl * u; g.fillStyle = '#7fd0ff'; g.fillText('GENIUS', W / 2, H * .58); } g.shadowBlur = 0; g.fillStyle = '#eaf8ff'; g.fillText('GENIUS', W / 2, H * .58); }
    else { g.fillStyle = '#1a2a6a'; g.fillText('GENIUS', W / 2, H * .58); }
    g.restore();
  }
  if (t > 1.8) text(`SCORE ${G.score}   BEST ${G.best}`, W / 2, H * .58 + 30 * u, 6, { col: '#a9b8ff', shadow: false });
  if (P.lockup) { const im = P.lockup, w = 90 * u, h = im.height * w / im.width; draw(im, (W - w) / 2, H - h - 50 * u, w, h); }
  if (t > 2.6 && (reduce || t % 1.2 < .8)) text('TAP TO PLAY AGAIN', W / 2, H - 26 * u, 7, { col: YEL });
}
function frame() {
  if (!CAM) return; g.save();
  if (G.bankT > 0 && !reduce) g.translate(0, G.bankT * 6 * u);
  if (G.phase === 'title') title();
  else if (G.phase === 'end') endcard();
  else {
    scene(); preview(); you(); hud(); if (G.phase === 'play') words();
    if (G.phase === 'won' && G.pt > .8) panel(LH * .42 * u, ["EVERYBODY'S", 'GOT ONE.'], 'NOBODY GOT UP.');
    if (G.phase === 'lost' && G.pt > .6) panel(LH * .42 * u, ["COOLER'S", 'EMPTY.'], 'SOMEBODY HAS TO GET UP');
    if (G.phase === 'lost' && G.pt > 1.2 && (reduce || G.pt % 1.2 < .8)) text('TAP TO TRY AGAIN', W / 2, LH * .42 * u + 56 * u, 7, { col: YEL });
  }
  g.restore();
}
let last = 0; function loop(now) { const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (G.phase !== 'gate' && G.phase !== 'home') { step(dt); frame(); } requestAnimationFrame(loop); }

/* ---- hands: one thumb. Touch anywhere, pull back, let go ---- */
let touch = null;
const canThrow = () => G.phase === 'play' && !G.can && G.ready <= 0 && G.left > 0;
const retry = () => (G.phase === 'lost' && G.pt > 1.2) || (G.phase === 'end' && G.pt > 2.6);
cv.addEventListener('pointerdown', e => {
  wake(); cv.focus(); if (G.phase === 'title' || retry()) { fresh(); return; }
  if (canThrow()) { touch = { x: e.clientX, y: e.clientY, id: e.pointerId }; G.aim = { px: 0, py: 0 }; try { cv.setPointerCapture(e.pointerId); } catch {} }
});
cv.addEventListener('pointermove', e => {
  if (!touch || e.pointerId !== touch.id || !G.aim) return; const px = (e.clientX - touch.x) / u, py = (e.clientY - touch.y) / u;
  if (Math.abs(Math.hypot(px, py) - Math.hypot(G.aim.px, G.aim.py)) > 10) sfx.pull(); G.aim = { px, py };
});
const up = e => { if (!touch || (e && e.pointerId !== touch.id)) return; touch = null; if (G.aim && canThrow()) toss(G.aim.px, G.aim.py); G.aim = null; };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { touch = null; G.aim = null; });
addEventListener('keydown', e => {   // a laptop: arrows aim, hold space to wind up, let go to toss
  if (e.key === 'Escape') { if (window.Music) Music.leave('../../?back'); else location.href = '../../?back'; return; }
  if (G.phase === 'gate') return; wake();
  if ((e.key === 'Enter' || e.key === ' ') && (G.phase === 'title' || retry())) { fresh(); e.preventDefault(); return; }
  if (!canThrow()) return; const a = G.aim || (G.aim = { px: 0, py: 30, keys: true });
  if (e.key === 'ArrowLeft') a.px += 3; else if (e.key === 'ArrowRight') a.px -= 3; else if (e.key === 'ArrowUp') a.py = clamp(a.py + 3, 4, MAXPULL); else if (e.key === 'ArrowDown') a.py = clamp(a.py - 3, 4, MAXPULL);
  else if (e.key === ' ') { if (!e.repeat) toss(a.px, a.py); G.aim = null; } else return; e.preventDefault();
});

/* ---- front door: nothing loads until you're 21 ---- */
let HOME = false; const home = $('home');
home.onload = () => { HOME = true; $('front').style.setProperty('--home', 'url(' + home.src + ')'); }; home.onerror = () => { home.hidden = true; };
if (home.complete && home.naturalWidth) home.onload();
function open() {   // with a home screen: tap it to start. Without one: the drawn title
  $('gate').hidden = true;
  load().then(() => { size(); if (new URLSearchParams(location.search).has('play')) { $('front').classList.add('gone'); fresh(); cv.focus(); } else if (HOME) {
    G.phase = 'home'; $('start').hidden = false; $('start').focus(); say('Beer Me. Tap to toss.'); } else { $('front').classList.add('gone'); G.phase = 'title'; say('Beer Me. Tap to toss.'); cv.focus(); } });
}
$('start').onclick = () => { wake(); $('start').hidden = true; $('front').classList.add('gone'); fresh(); cv.focus(); };
$('yes').onclick = () => { wake(); try { sessionStorage.setItem('gg-21', '1'); } catch {} open(); };
$('no').onclick = () => { $('ask').hidden = true; $('later').hidden = false; };
try { if (sessionStorage.getItem('gg-21')) open(); } catch {}
if (location.hash === '#debug') window.CT = { G, fresh, toss, launch, to, CREW, stepCan, football, spray, get HAND() { return HAND; } };   // for testing only
requestAnimationFrame(loop);
}
