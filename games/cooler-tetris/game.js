'use strict';
{
const $ = id => document.getElementById(id), cv = $('c'), g = cv.getContext('2d');
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = t => 1 - (1 - t) ** 3;
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
const NAVY = '#00083f', INK = '#020a3c', WHITE = '#fcf7ed', BLUE = '#1238e8', YEL = '#fde102', ICE = '#8fe3ff', WARM = '#ff8a3a';

/* ---- how it plays ---- */
const COLS = 6, ROWS = 8;
const T = { fall: .62, fallMin: .36, lock: .4 };   // seconds per row at the start and by the last piece, grace on landing
const LOAD = { can: 10, ice: 3, brats: 2, dip: 3, buns: 2 };   // the gameday load. 35 of 48 squares
const SIZE = { can: [1, 1], ice: [2, 2], brats: [2, 1], dip: [1, 1], buns: [3, 1] };
const ACT = 'PACKING THE COOLER SO EVERYTHING FITS AND EVERY CAN STAYS COLD.';
/* where the empty floor sits inside cooler-open.png, as parts of its width and height. tools/cooler_art.py measures it into meta.json */
let FLOOR = { x: .1475, y: .2129, w: .7021, h: .6185 };

/* ---- pictures: real art if it's there, a drawn stand-in if it isn't ---- */
const WORDS = ['lidshut', 'nolid', 'kickoff', 'warmcan', 'warmcans'];   // lettering art, cut from words.png by tools/cooler_art.py
const ART = '../../assets/cooler-tetris/', SHARED = '../../assets/shared/', P = {};
function key(im) {   // flat magenta (#FF00FF) becomes see-through
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
  try { const d = x.getImageData(0, 0, c.width, c.height), p = d.data; for (let i = 0; i < p.length; i += 4) if (p[i] > 200 && p[i + 1] < 90 && p[i + 2] > 200) p[i + 3] = 0; x.putImageData(d, 0, 0); } catch {}
  return c;
}
const img = (n, dir) => new Promise(r => { const i = new Image; i.onload = () => { P[n] = key(i); r(); }; i.onerror = r; i.src = dir + n + '.png'; });
const load = () => Promise.all([...['cooler-open', 'cooler-lid', 'piece-can', 'piece-can-warm', 'piece-can-cold', 'piece-ice', 'piece-brats', 'piece-dip', 'piece-buns', 'cooler-states', 'kickoff-cold', 'kickoff-warm', 'lot-bg', 'logo', ...WORDS.map(w => 'word-' + w)].map(n => img(n, ART)),
  ...['endcard-bg', 'bl-nfl-lockup'].map(n => img(n, SHARED)), fetch(ART + 'meta.json').then(r => r.json()).then(m => { if (m.floor) FLOOR = m.floor; }).catch(() => {})]).then(standins).then(() => document.fonts.ready);

/* stand-ins: drawn small, hard edges, then scaled up with no smoothing so they read as pixel art */
const PX = 12;   // art pixels per square
function sprite(w, h, draw) {
  const c = document.createElement('canvas'); c.sim = true; c.width = w * PX; c.height = h * PX; const x = c.getContext('2d'); draw(x, c.width, c.height);
  const d = x.getImageData(0, 0, c.width, c.height), p = d.data; for (let i = 3; i < p.length; i += 4) p[i] = p[i] > 110 ? 255 : 0; x.putImageData(d, 0, 0); return c;
}
const disc = (x, cx, cy, r, col) => { x.fillStyle = col; x.beginPath(); x.arc(cx, cy, r, 0, 6.283); x.fill(); };
const box = (x, a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
function canTop(x, tint) {
  disc(x, 6, 6, 5.6, BLUE); disc(x, 6, 6, 4.6, tint || '#c9d2e0'); disc(x, 6, 6, 3.4, '#a7b2c4'); disc(x, 6, 6, 2.6, tint || '#c9d2e0');
  box(x, 5, 2, 2, 4, '#6f7a8e'); box(x, 5, 3, 2, 1, '#c9d2e0'); box(x, 3, 3, 1, 1, '#fff');
}
function standins() {
  P['sim-can'] = P['piece-can'] || sprite(1, 1, x => canTop(x));
  P['sim-can-cold'] = P['piece-can-cold'] || sprite(1, 1, x => { canTop(x, '#e4f6ff'); for (const [a, b] of [[2, 8], [9, 3], [8, 9], [3, 5]]) box(x, a, b, 1, 1, '#fff'); });
  P['sim-can-warm'] = P['piece-can-warm'] || sprite(1, 1, x => { disc(x, 6, 6, 5.6, WARM); disc(x, 6, 6, 4.6, '#b9b2a8'); disc(x, 6, 6, 3.4, '#988f86'); disc(x, 6, 6, 2.6, '#b9b2a8'); box(x, 5, 2, 2, 4, '#6f665e'); for (const [a, b] of [[3, 8], [8, 4], [7, 9]]) box(x, a, b, 1, 2, '#e8f3ff'); });
  P['sim-ice'] = P['piece-ice'] || sprite(2, 2, x => {
    box(x, 1, 1, 22, 22, '#5fb6e6'); box(x, 2, 2, 20, 20, '#bfe9ff');
    for (let i = 0; i < 9; i++) { const a = 3 + (i % 3) * 6 + (i / 3 | 0) % 2 * 2, b = 3 + (i / 3 | 0) * 6; box(x, a, b, 5, 5, '#e9f9ff'); box(x, a, b + 4, 5, 1, '#8fd3f5'); box(x, a, b, 1, 1, '#fff'); }
    box(x, 19, 0, 4, 3, '#5fb6e6'); box(x, 20, 1, 2, 1, '#fff');
  });
  P['sim-brats'] = P['piece-brats'] || sprite(2, 1, x => {
    box(x, 0, 1, 24, 10, '#8e98a8'); box(x, 1, 2, 22, 8, '#d3dae3');
    for (let i = 0; i < 3; i++) { const a = 2 + i * 7; box(x, a, 3, 6, 6, '#7a3f1c'); box(x, a + 1, 3, 4, 6, '#9a5528'); box(x, a + 1, 5, 4, 1, '#4a220e'); box(x, a + 1, 7, 4, 1, '#4a220e'); }
  });
  P['sim-dip'] = P['piece-dip'] || sprite(1, 1, x => { disc(x, 6, 6, 5.6, '#e8edf3'); disc(x, 6, 6, 4.4, '#f3a325'); disc(x, 6, 6, 3, '#f7bf4a'); box(x, 4, 4, 1, 1, '#fff6d8'); });
  P['sim-buns'] = P['piece-buns'] || sprite(3, 1, x => {
    box(x, 0, 1, 36, 10, '#f6f2ea'); box(x, 1, 2, 33, 8, '#e5a85e');
    for (let i = 0; i < 5; i++) box(x, 3 + i * 6.5, 2, 1, 8, '#b9772f'); box(x, 1, 2, 33, 2, '#f0c486'); box(x, 33, 4, 3, 4, BLUE);
  });
  P['sim-lid'] = sprite(COLS + 1, ROWS + 1, (x, w, h) => {
    box(x, 0, 0, w, h, WHITE); box(x, 2, 2, w - 4, h - 4, '#e6eaf2'); box(x, 0, h * .42, w, h * .16, BLUE); box(x, 0, h * .42, w, 2, '#0b2aa8');
    box(x, w / 2 - 14, 6, 28, 5, '#b7c1d2'); box(x, w / 2 - 14, h - 11, 28, 5, '#b7c1d2');
  });
}
const pic = k => P['sim-' + k];
const draw = (im, ...a) => { g.imageSmoothingEnabled = !im.sim; g.drawImage(im, ...a); };   // real art scales smooth, stand-ins stay blocky

/* ---- the screen: a tall column, 180 units wide, everything snapped to whole units ---- */
let W, H, u, LH, B;   // B = the cooler floor on screen
function size() {
  const dpr = Math.min(devicePixelRatio || 1, 3); W = cv.clientWidth || innerWidth; H = cv.clientHeight || innerHeight; cv.width = W * dpr; cv.height = H * dpr;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingQuality = 'high'; u = W / 180; LH = H / u;
  const cell = 20, bw = COLS * cell, bh = ROWS * cell, top = Math.round(clamp((LH - bh) / 2 + 6, 104, LH - bh - 70));
  B = { x: (180 - bw) / 2 * u, y: top * u, c: cell * u, w: bw * u, h: bh * u };
}
addEventListener('resize', size);

/* ---- sound ---- */
const A = { x: null, on: true };
function wake() { if (!A.x) try { A.x = new (window.AudioContext || window.webkitAudioContext); } catch {} A.x?.resume?.(); if (A.x && window.Music) Music.start(A.x, '../../assets/cooler-tetris/music.mp3'); }   // the loop, if it's there
function tone(f, d, { at = 0, type = 'square', v = .05, to } = {}) {
  if (!A.x || !(window.Music ? Music.on : A.on)) return; const t = A.x.currentTime + at, o = A.x.createOscillator(), e = A.x.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  e.gain.setValueAtTime(v, t); e.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(e).connect(A.x.destination); o.start(t); o.stop(t + d + .02);
}
const sfx = {
  move() { tone(520, .03, { v: .025 }); }, turn() { tone(700, .05, { v: .03, to: 900 }); },
  land(k) { k === 'ice' ? (tone(1800, .08, { type: 'triangle', v: .05 }), tone(2400, .08, { at: .03, type: 'triangle', v: .04 })) : k === 'can' ? tone(1500, .12, { type: 'triangle', v: .05 }) : tone(140, .1, { v: .08, to: 70 }); navigator.vibrate?.(10); },
  lid() { tone(110, .18, { type: 'sawtooth', v: .12, to: 55 }); navigator.vibrate?.(25); },
  pop() { tone(160, .12, { type: 'sawtooth', v: .12, to: 260 }); tone(90, .3, { at: .1, v: .08, to: 60 }); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, .18, { at: i * .1, v: .05 })); },
  bad() { [311, 277, 247].forEach((f, i) => tone(f, .2, { at: .05 + i * .14, v: .07, to: f * .94 })); },
  buzz() { tone(60, .5, { type: 'sawtooth', v: .04 }); },
};
document.addEventListener('visibilitychange', () => { if (A.x) document.hidden ? A.x.suspend() : A.x.resume(); });

/* ---- the game ---- */
const G = { phase: 'gate', t: 0, grid: null, placed: [], q: [], cur: null, fallT: 0, lockT: 0, pt: 0, why: '', warm: [], best: 0 };
const say = t => { $('say').textContent = t; };
function deal() {   // shuffle the load. A can goes in first, an ice bag comes early, never two bags of buns in a row
  const all = Object.entries(LOAD).flatMap(([k, n]) => Array(n).fill(k));
  for (let tries = 0; tries < 500; tries++) {
    for (let i = all.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [all[i], all[j]] = [all[j], all[i]]; }
    if (all[0] === 'can' && all.indexOf('ice') < 4 && !all.some((k, i) => k === 'buns' && all[i + 1] === 'buns')) break;
  }
  return all;
}
function fresh() {
  G.grid = Array.from({ length: ROWS }, () => Array(COLS).fill(null)); G.placed = []; G.q = deal(); G.total = G.q.length; G.phase = 'play'; G.pt = 0; G.why = ''; G.warm = []; spawn();
  say('Pack the cooler. Every can touches ice.');
}
function spawn() {
  const k = G.q.shift(); if (!k) return finish(); const [w, h] = SIZE[k];
  G.cur = { k, w, h, c: Math.floor((COLS - w) / 2), r: -h, id: G.placed.length }; G.fallT = 0; G.lockT = 0;
}
function fits(c, r, w, h) {
  for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) { if (x < 0 || x >= COLS || y >= ROWS) return false; if (y >= 0 && G.grid[y][x]) return false; }
  return true;
}
const speed = () => T.fall - (T.fall - T.fallMin) * (G.placed.length / G.total);
function shift(d) { const p = G.cur; if (p && fits(p.c + d, p.r, p.w, p.h)) { p.c += d; G.lockT = 0; sfx.move(); return true; } return false; }
function turn() {
  const p = G.cur; if (!p || p.w === p.h) return; const w = p.h, h = p.w;
  for (const d of [0, -1, 1, -2, 2]) if (fits(p.c + d, p.r + (p.h - h), w, h)) { p.c += d; p.r += p.h - h; p.w = w; p.h = h; G.lockT = 0; sfx.turn(); return; }
}
function drop() { const p = G.cur; if (!p) return; while (fits(p.c, p.r + 1, p.w, p.h)) p.r++; G.slam = .12; lock(); }
function lock() {
  const p = G.cur; G.cur = null; sfx.land(p.k);
  if (p.r < 0) { G.over = p; G.placed.push(p); return fail('nolid'); }   // sticking out over the rim
  for (let y = p.r; y < p.r + p.h; y++) for (let x = p.c; x < p.c + p.w; x++) G.grid[y][x] = p;
  G.placed.push(p); spawn();
}
const iceNext = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => G.grid[y + b]?.[x + a]?.k === 'ice');
const cold = p => iceNext(p.c, p.r);
const cans = () => G.placed.filter(p => p.k === 'can' && p !== G.over);
function finish() { G.phase = 'lid'; G.pt = 0; sfx.lid(); }
function fail(why) { G.phase = why; G.pt = 0; if (why === 'nolid') sfx.pop(); }
function step(dt) {
  G.t += dt; G.pt += dt; G.slam = Math.max(0, (G.slam || 0) - dt);
  if (G.phase === 'play' && G.cur) {
    const p = G.cur;
    if (fits(p.c, p.r + 1, p.w, p.h)) { G.lockT = 0; G.fallT += dt * (G.soft ? 8 : 1); if (G.fallT >= speed()) { G.fallT = 0; p.r++; } }
    else { G.lockT += dt; if (G.lockT >= T.lock) lock(); }
  }
  if (G.phase === 'lid' && G.pt > 1.1) {   // lid's on. Now the kickoff check
    G.warm = cans().filter(p => !cold(p));
    if (G.warm.length) { G.phase = 'warm'; G.pt = 0; sfx.bad(); say(`Lid shut. ${G.warm.length} warm ${G.warm.length > 1 ? 'cans' : 'can'} at kickoff. Tap to try again.`); }
    else { G.phase = 'won'; G.pt = 0; sfx.win(); say('Lid shut. Every can cold.'); }
  }
  if (G.phase === 'nolid' && G.pt > .9 && !G.said) { G.said = 1; sfx.bad(); say("Lid won't shut. Tap to try again."); }
  if (G.phase === 'won' && G.pt > 2.2) { G.phase = 'end'; G.pt = 0; say('Genius. ' + ACT); setTimeout(() => tone(988, .5, { type: 'triangle', v: .04 }), 900); }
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
function lot() {
  if (P['lot-bg']) { const im = P['lot-bg'], s = Math.max(W / im.width, H / im.height); draw(im, (W - im.width * s) / 2, (H - im.height * s) / 2, im.width * s, im.height * s); return; }
  R(0, 0, W, H, '#151a2e');
  for (let y = 0; y < LH; y += 6) for (let x = (y / 6 % 2) * 3; x < 180; x += 7) if ((x * 7 + y * 13) % 11 < 2) R(x * u, y * u, u, u, '#1d2340');
  for (const x of [8, 172]) R((x - 1) * u, 0, 2 * u, H, '#3a4058');
  const gl = g.createLinearGradient(0, 0, 0, H * .3); gl.addColorStop(0, 'rgba(120,160,255,.28)'); gl.addColorStop(1, 'rgba(120,160,255,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H * .3);
  R(0, H - 14 * u, W, 14 * u, '#0b0f20'); R(0, H - 14 * u, W, 2 * u, '#3a4058'); R(18 * u, H - 9 * u, 144 * u, 3 * u, '#262c46');   // the tailgate
}
function cooler() {
  if (P['cooler-open']) { const im = P['cooler-open'], w = B.w / FLOOR.w, h = B.h / FLOOR.h; draw(im, B.x - FLOOR.x * w, B.y - FLOOR.y * h, w, h); return; }
  const e = 10 * u; R(B.x - e - 2 * u, B.y - e + 2 * u, B.w + 2 * e + 4 * u, B.h + 2 * e + 4 * u, 'rgba(0,0,0,.45)');
  R(B.x - e, B.y - e, B.w + 2 * e, B.h + 2 * e, BLUE); R(B.x - e, B.y - e, B.w + 2 * e, 2 * u, '#5a7bff');
  R(B.x - 6 * u, B.y - 6 * u, B.w + 12 * u, B.h + 12 * u, WHITE); R(B.x - 6 * u, B.y + B.h + 4 * u, B.w + 12 * u, 2 * u, '#c4cbd8');
  for (const s of [-1, 1]) R(s < 0 ? B.x - e - 4 * u : B.x + B.w + e, B.y + B.h * .4, 4 * u, B.h * .2, '#0b2aa8');   // handles
  R(B.x, B.y, B.w, B.h, '#cfe6f5'); R(B.x, B.y, B.w, 3 * u, '#a9c8de');
  g.fillStyle = 'rgba(120,160,200,.22)'; for (let i = 1; i < COLS; i++) g.fillRect(Math.round(B.x + i * B.c), B.y, Math.max(1, u * .5), B.h); for (let i = 1; i < ROWS; i++) g.fillRect(B.x, Math.round(B.y + i * B.c), B.w, Math.max(1, u * .5));
}
function piece(p, ghost) {
  const x = B.x + p.c * B.c, y = B.y + p.r * B.c, w = p.w * B.c, h = p.h * B.c; let im = pic(p.k);
  if (p.k === 'can' && !ghost && G.phase !== 'play' && G.phase !== 'title') im = cold(p) ? pic('can-cold') : pic('can-warm');
  else if (p.k === 'can' && !ghost && p !== G.cur && cold(p)) im = pic('can-cold');
  const hot = p.k === 'can' && G.warm.includes(p);
  if (hot) {   // a warm can at kickoff: heat glowing up from under it
    const k = reduce ? .5 : .5 + .5 * Math.sin(G.t * 5 + p.id), cx = x + w / 2, cy = y + h / 2, gl = g.createRadialGradient(cx, cy, w * .2, cx, cy, w * .72);
    gl.addColorStop(0, `rgba(255,110,30,${.75 + k * .25})`); gl.addColorStop(.7, `rgba(255,90,30,${.35 + k * .2})`); gl.addColorStop(1, 'rgba(255,80,30,0)'); g.fillStyle = gl; g.fillRect(x - w * .3, y - h * .3, w * 1.6, h * 1.6);
  }
  g.save();
  if (ghost) { g.globalAlpha = .28; }
  if (p.w !== SIZE[p.k][0]) { g.translate(x + w / 2, y + h / 2); g.rotate(Math.PI / 2); draw(im, -h / 2, -w / 2, h, w); }
  else draw(im, x, y, w, h);
  g.restore();
  if (p.k === 'can' && !ghost && p !== G.cur && G.phase === 'play') {   // a cold can sparkles, a warm one sweats
    if (cold(p)) { if (!reduce && (G.t * 3 + p.id) % 2 < .35) R(x + B.c * .7, y + B.c * .2, u * 1.5, u * 1.5, '#fff'); }
    else { const d = reduce ? .5 : (G.t * .8 + p.id * .37) % 1; R(x + B.c * .8, y + B.c * (.3 + d * .5), u, u * 2, '#e8f3ff'); }
  }
  if (hot) {   // and the can itself goes warm
    const k = reduce ? .5 : .5 + .5 * Math.sin(G.t * 5 + p.id); g.save(); g.beginPath(); g.arc(x + w / 2, y + h / 2, w * .47, 0, 6.283); g.clip();
    g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(255,${212 - k * 22},${172 - k * 30})`; g.fillRect(x, y, w, h); g.restore();
  }
  if (hot) for (let i = 0; i < 3; i++) {   // sweat running down the can
    const d = reduce ? .4 + i * .2 : (G.t * .7 + i * .33 + p.id * .17) % 1, dx = x + w * (.25 + i * .25);
    g.globalAlpha = 1 - d * .7; R(dx, y + h * (.15 + d * .7), u * 1.2, u * 2.2, '#eaf6ff'); R(dx, y + h * (.15 + d * .7) + u * 2.2, u * 1.2, u, '#8fc4ff'); g.globalAlpha = 1;
  }
}
function lid(t, crooked) {
  const real = P['cooler-lid'] && P['cooler-open'], im = real ? P['cooler-lid'] : P['sim-lid'];   // the real lid lines up with the real cooler
  const w = real ? B.w / FLOOR.w : B.w + 20 * u, h = real ? B.h / FLOOR.h : B.h + 20 * u, x = real ? B.x - FLOOR.x * w : B.x - 10 * u, y0 = real ? B.y - FLOOR.y * h : B.y - 10 * u;
  let y = y0 - (1 - ease(clamp(t, 0, 1))) * (y0 + h);
  g.save();
  if (crooked) { const k = clamp((t - .9) / .3, 0, 1); y -= ease(k) * 26 * u; g.translate(x + w / 2, y + h / 2); g.rotate(-ease(k) * .09); g.translate(-(x + w / 2), -(y + h / 2)); }
  if (!real) R(x + 3 * u, y + 4 * u, w, h, 'rgba(0,0,0,.4)'); draw(im, x, y, w, h); g.restore();
}
function panel(y0, lines, sub, word) {   // the lettering art if it's there, else a blue box like the gate
  const wi = word && P['word-' + word]; if (wi) {
    const w = 150 * u, h = wi.height * w / wi.width, at = { lid: .6, nolid: .9, warm: .6 }[G.phase] || 0, k = reduce ? 1 : ease(clamp((G.pt - at) / .25, 0, 1)), sc = .6 + .4 * k;
    g.save(); g.translate(W / 2, y0); g.scale(sc, sc); draw(wi, -w / 2, -h / 2, w, h); g.restore();
    if (sub) text(sub, W / 2, y0 + h / 2 + 10 * u, 6.5, { col: YEL }); return;
  }
  const h = (lines.length * 16 + (sub ? 22 : 6) + 16) * u, w = 150 * u, x = (W - w) / 2, y = y0 - h / 2;
  R(x - 4 * u, y - 4 * u + 6 * u, w + 8 * u, h + 8 * u, INK); R(x - 4 * u, y - 4 * u, w + 8 * u, h + 8 * u, INK); R(x - 2 * u, y - 2 * u, w + 4 * u, h + 4 * u, WHITE); R(x, y, w, h, '#0620b4');
  lines.forEach((l, i) => text(l, W / 2, y + (14 + i * 16) * u, 11, { font: 'slab' }));
  if (sub) text(sub, W / 2, y + h - 13 * u, 6.5, { col: YEL });
}
function logo(cy, wu) {   // the COOLER TETRIS lockup, or plain type until it lands
  if (P.logo) { const w = wu * u, h = P.logo.height * w / P.logo.width; draw(P.logo, W / 2 - w / 2, cy - h / 2, w, h); }
  else text('COOLER TETRIS', W / 2, cy - 2 * u, 13, { font: 'slab' });
}
function hud() {
  const n = cans(), c = n.filter(cold).length, left = G.q.length + (G.cur ? 1 : 0);
  logo(22 * u, 74);
  text('KICKOFF IS COMING. PACK IT.', W / 2, (P.logo ? 46 : 36) * u, 5.5, { col: '#a9b8ff', shadow: false });
  const y = B.y + B.h + 26 * u;
  text('ON ICE', 12 * u, y, 5.5, { align: 'left', col: '#a9b8ff', shadow: false }); text(`${c}/${LOAD.can}`, 12 * u, y + 12 * u, 10, { align: 'left', col: c === n.length ? ICE : WARM });
  text('LEFT', W - 12 * u, y, 5.5, { align: 'right', col: '#a9b8ff', shadow: false }); text(String(left), W - 12 * u, y + 12 * u, 10, { align: 'right' });
  const nx = G.q[0]; if (nx) {   // what's next
    text('NEXT', W / 2, y, 5.5, { col: '#a9b8ff', shadow: false }); const [w, h] = SIZE[nx], s = 12 * u; draw(pic(nx), W / 2 - w * s / 2, y + 6 * u, w * s, h * s);
  }
}
function rules(y, a = 1) {
  g.globalAlpha = a; ['CANS ON THE BOTTOM.', 'ICE ON TOP.', 'EVERY CAN TOUCHES ICE.', 'THE LID HAS TO SHUT.'].forEach((s, i) => text(s, W / 2, y + i * 11 * u, 6, { col: i < 3 ? INK : BLUE, shadow: false })); g.globalAlpha = 1;
}
function title() {
  lot(); cooler();
  let y = B.y + B.h / 2; if (P.logo) { logo(B.y / 2 + 4 * u, 166); y -= 40 * u; } else panel(y - 30 * u, ['COOLER', 'TETRIS']);   // the lockup sits on the lot, above the cooler
  const tips = ['CANS ON THE BOTTOM.', 'ICE ON TOP.', 'EVERY CAN TOUCHES ICE.', 'THE LID HAS TO SHUT.'];
  tips.forEach((s, i) => text(s, W / 2, y + (18 + i * 11) * u, 6, { col: i < 3 ? INK : BLUE, shadow: false }));
  if (reduce || G.t % 1.2 < .8) text('TAP TO PACK', W / 2, B.y + B.h + 34 * u, 9, { col: YEL });
  text('DRAG TO MOVE. TAP TO TURN. SWIPE DOWN TO DROP.', W / 2, B.y + B.h + 50 * u, 4.6, { col: '#a9b8ff', shadow: false, max: W - 16 * u });
}
function bricks() {
  if (P['endcard-bg']) { const im = P['endcard-bg'], s = Math.max(W / im.width, H / im.height); draw(im, (W - im.width * s) / 2, (H - im.height * s) / 2, im.width * s, im.height * s); return; }
  R(0, 0, W, H, '#060c2e');
  for (let r = 0, y = 0; y < LH; r++, y += 8) for (let x = r % 2 ? -8 : 0; x < 180; x += 16) { R((x + .5) * u, (y + .5) * u, 15 * u, 7 * u, (x * 3 + r * 5) % 7 < 1 ? '#121b4a' : '#0d1540'); }
  const gl = g.createRadialGradient(W / 2, H * .55, 0, W / 2, H * .55, W * .7); gl.addColorStop(0, 'rgba(40,110,255,.35)'); gl.addColorStop(1, 'rgba(40,110,255,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H);
}
function endcard() {
  bricks(); const t = G.pt;
  const lines = wrap(ACT, W - 30 * u, 8.5); lines.forEach((l, i) => { const a = clamp((t - .2 - i * .25) / .3, 0, 1); g.globalAlpha = reduce ? 1 : a; text(l, W / 2, H * .3 + i * 15 * u, 8.5); });
  g.globalAlpha = 1;
  const on = t > 1.1 && (reduce || t > 1.6 || [1.15, 1.3, 1.45].some(k => t > k && t < k + .07) === false);   // the neon flickers on
  if (t > 1.1) {
    g.save(); g.font = `italic ${Math.round(34 * u)}px slab,monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (on) { g.shadowColor = '#2a7bff'; for (const b of [26, 12, 4]) { g.shadowBlur = b * u; g.fillStyle = '#7fd0ff'; g.fillText('GENIUS', W / 2, H * .58); } g.shadowBlur = 0; g.fillStyle = '#eaf8ff'; g.fillText('GENIUS', W / 2, H * .58); }
    else { g.fillStyle = '#1a2a6a'; g.fillText('GENIUS', W / 2, H * .58); }
    g.restore();
  }
  if (P['bl-nfl-lockup']) { const im = P['bl-nfl-lockup'], w = 90 * u, h = im.height * w / im.width; draw(im, (W - w) / 2, H - h - 50 * u, w, h); }
  if (t > 2.6 && (reduce || t % 1.2 < .8)) text('TAP TO PLAY AGAIN', W / 2, H - 26 * u, 7, { col: YEL });
}
function kickoff(mid) {   // the hand comes up with a cold one
  const im = P['kickoff-cold']; panel(im ? B.y + 30 * u : mid, ['KICKOFF.', 'EVERY CAN COLD.'], P['word-kickoff'] && 'EVERY CAN COLD.', 'kickoff'); if (!im) return;
  const w = 74 * u, h = im.height * w / im.width, k = reduce ? 1 : ease(clamp(G.pt / .45, 0, 1)), x = W / 2 - w / 2 + 6 * u, y = H - h * .92 * k + 10 * u;
  draw(im, x, y, w, h);
  if (!reduce) for (let i = 0; i < 7; i++) { const a = G.t * 2 + i * .9, r = (24 + (i % 3) * 8) * u; if ((G.t * 3 + i) % 2 < 1) R(x + w * .52 + Math.cos(a) * r, y + h * .16 + Math.sin(a) * r * .8, 2 * u, 2 * u, i % 2 ? '#fff' : ICE); }   // frost sparkles
}
function art(k, cx, cy, w) { const im = P[k]; if (!im) return 0; const h = im.height * w / im.width; draw(im, cx - w / 2, cy - h / 2, w, h); return h; }
function frame() {
  if (!B) return; g.save();
  if (G.slam > 0 && !reduce) g.translate(0, G.slam * 10 * u);
  if (G.phase === 'title') title();
  else if (G.phase === 'end') endcard();
  else {
    lot(); cooler();
    for (const p of G.placed) piece(p);
    if (G.cur) { const p = G.cur, gh = { ...p }; while (fits(gh.c, gh.r + 1, gh.w, gh.h)) gh.r++; if (gh.r > p.r) piece(gh, true); piece(p); }
    if (G.phase === 'play' && !G.placed.length && G.pt < 4) rules(B.y + B.h * .55, clamp((4 - G.pt) / .6, 0, 1));   // the rules, until the first thing lands
    if (G.phase === 'play') hud(); else if (G.phase !== 'warm') logo(22 * u, 74);
    if (G.phase === 'lid' || G.phase === 'won') lid(G.pt / .5);
    if (G.phase === 'nolid') lid(G.pt / .5, true);
    if (G.phase === 'warm') lid(1 - G.pt / .4);
    const mid = B.y + B.h / 2;
    if (G.phase === 'lid' && G.pt > .6) panel(mid, ['LID SHUT.'], null, 'lidshut');
    if (G.phase === 'won') kickoff(mid);
    if (G.phase === 'nolid' && G.pt > .9) panel(mid, ["LID WON'T", 'SHUT.'], 'TAP TO TRY AGAIN', 'nolid');
    if (G.phase === 'warm' && G.pt > .6) panel(B.y / 2, [G.warm.length > 1 ? 'WARM CANS' : 'WARM CAN', 'AT KICKOFF.'], 'TAP TO TRY AGAIN', G.warm.length > 1 ? 'warmcans' : 'warmcan');   // above the cooler, so you see which cans
  }
  g.restore();
}
let last = 0; function loop(now) { const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (G.phase !== 'gate' && G.phase !== 'home') { step(dt); frame(); } requestAnimationFrame(loop); }

/* ---- hands ---- */
let touch = null;
const retry = () => (G.phase === 'nolid' && G.pt > 1) || (G.phase === 'warm' && G.pt > .8) || (G.phase === 'end' && G.pt > 2.6);
cv.addEventListener('pointerdown', e => {
  wake(); cv.focus(); if (G.phase === 'title' || retry()) { G.said = 0; G.over = null; fresh(); return; }
  if (G.phase === 'play' && G.cur) touch = { x: e.clientX, y: e.clientY, t: performance.now(), c: G.cur.c, moved: false, dropped: false };
});
cv.addEventListener('pointermove', e => {
  if (!touch || !G.cur) return; const cs = B.c * .85, dx = e.clientX - touch.x, dy = e.clientY - touch.y, want = touch.c + Math.round(dx / cs);
  if (Math.abs(dx) > cs * .4) touch.moved = true;
  while (G.cur.c < want && shift(1)); while (G.cur.c > want && shift(-1));
  const v = dy / (performance.now() - touch.t + 1);
  if (!touch.dropped && dy > B.c * 1.6 && v > .45 && Math.abs(dy) > Math.abs(dx)) { touch.dropped = true; drop(); }
  else if (dy > B.c * .8 && !touch.dropped) G.soft = true;
});
const up = () => { if (touch && !touch.moved && !touch.dropped && performance.now() - touch.t < 320 && !G.soft) turn(); touch = null; G.soft = false; };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { touch = null; G.soft = false; });
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (window.Music) Music.leave('../../?back'); else location.href = '../../?back'; return; }   // back to CAN GAMES, like the button
  if (G.phase === 'gate') return; wake();
  if ((e.key === 'Enter' || e.key === ' ') && (G.phase === 'title' || retry())) { G.said = 0; G.over = null; fresh(); e.preventDefault(); return; }
  if (G.phase !== 'play') return;
  if (e.key === 'ArrowLeft') shift(-1); else if (e.key === 'ArrowRight') shift(1); else if (e.key === 'ArrowUp' || e.key === 'x') turn();
  else if (e.key === 'ArrowDown') G.soft = true; else if (e.key === ' ') drop(); else return; e.preventDefault();
});
addEventListener('keyup', e => { if (e.key === 'ArrowDown') G.soft = false; });

/* ---- front door: nothing loads until you're 21 ---- */
let HOME = false; const home = $('home');
home.onload = () => { HOME = true; $('front').style.setProperty('--home', 'url(' + home.src + ')'); }; home.onerror = () => { home.hidden = true; };
if (home.complete && home.naturalWidth) home.onload();
function open() {   // with the home screen: tap it to start packing. Without it: the drawn title
  $('gate').hidden = true;
  load().then(() => { size(); if (new URLSearchParams(location.search).has('play')) { $('front').classList.add('gone'); fresh(); cv.focus(); } else if (HOME) {   // ?play: came from the front doors, straight in
 G.phase = 'home'; $('start').hidden = false; $('start').focus(); say('Cooler Tetris. Tap to pack.'); } else { $('front').classList.add('gone'); G.phase = 'title'; say('Cooler Tetris. Tap to pack.'); cv.focus(); } });
}
$('start').onclick = () => { wake(); $('start').hidden = true; $('front').classList.add('gone'); fresh(); cv.focus(); };
$('yes').onclick = () => { wake(); try { sessionStorage.setItem('gg-21', '1'); } catch {} open(); };
$('no').onclick = () => { $('ask').hidden = true; $('later').hidden = false; };
try { if (sessionStorage.getItem('gg-21')) open(); } catch {}
if (location.hash === '#debug') window.CT = { G, fresh, drop, shift, turn, fits };   // for testing only
requestAnimationFrame(loop);
}
