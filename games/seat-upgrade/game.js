'use strict';
{
const $ = id => document.getElementById(id), cv = $('c'), g = cv.getContext('2d');
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = t => 1 - (1 - t) ** 3, rnd = (a, b) => a + Math.random() * (b - a);
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
const NAVY = '#00083f', INK = '#020a3c', WHITE = '#fcf7ed', BLUE = '#1238e8', YEL = '#fde102', GRASS = '#1f8a2a', RED = '#ff5a4a';

/* ---- how it plays ---- */
const ACT = 'BUYING THE CHEAPEST SEATS AND KNOWING EXACTLY WHERE THE EMPTY GOOD SEATS WILL BE BY THE SECOND QUARTER.';
const CLOCK = { start: 15 * 60, rate: 12 };   // the second quarter, 15:00 to halftime. 12 game seconds a second: about 75 seconds to play
const COLS = 41, ROWS = 4, CELL = 20, ROWH = 26;   // the lower bowl: a seat every 2.5 yards, goal line to goal line, four rows
const FIFTY = [19, 20, 21];   // the columns that count as on the 50
const WALK = 26, SECTION = 100;   // sneaking speed, and how long each section of stairs is, in units
const USHER = { back: [1.4, 3.2], look: .7, face: [1.3, 2.2], grace: .15 };   // seconds: back turned, turning his head, looking right at you

/* ---- pictures: real art if it's there, a drawn stand-in if it isn't ---- */
const ART = '../../assets/seat-upgrade/', SHARED = '../../assets/shared/', P = {};
const img = (n, dir) => new Promise(r => { const i = new Image; i.onload = () => { P[n] = i; r(); }; i.onerror = r; i.src = dir + n + '.png'; });
const FANS = [...Array(16).keys()].flatMap(i => ['sit', 'stand', 'away', 'side-sit', 'side-stand'].map(k => `fan-${i}-${k}`));
const fans = () => { let n = 0; while (P[`fan-${n}-sit`]) n++; return n || 4; };   // however many fans the art has
const load = () => Promise.all([...[...FANS, ...[0, 1, 2, 3, 4, 5].map(i => 'player-' + i), 'usher-0', 'usher-1', 'usher-2', 'stands-bg', 'aisle-bg', 'binoculars', 'caught', 'win-50', 'logo'].map(n => img(n, ART)),
  ...['endcard-bg', 'bl-nfl-lockup'].map(n => img(n, SHARED))]).then(() => document.fonts.ready);
const draw = (im, x, y, w, h, flip) => { g.imageSmoothingEnabled = true; if (!flip) return g.drawImage(im, x, y, w, h); g.save(); g.translate(x + w, y); g.scale(-1, 1); g.drawImage(im, 0, 0, w, h); g.restore(); };
const byH = (im, cx, by, h, flip) => { const w = im.width * h / im.height; draw(im, cx - w / 2, by - h, w, h, flip); };   // stand it on a point

/* ---- the screen: a tall column, 180 units wide ---- */
let W, H, u, LH;
function size() { const dpr = Math.min(devicePixelRatio || 1, 3); W = cv.clientWidth || innerWidth; H = cv.clientHeight || innerHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); u = W / 180; LH = H / u; }
addEventListener('resize', size);

/* ---- sound ---- */
const A = { x: null };
function wake() { if (!A.x) try { A.x = new (window.AudioContext || window.webkitAudioContext); } catch {} A.x?.resume?.(); if (A.x && window.Music) Music.start(A.x, ART + 'music.mp3'); }
function tone(f, d, { at = 0, type = 'square', v = .05, to } = {}) {
  if (!A.x || !(window.Music ? Music.on : true)) return; const t = A.x.currentTime + at, o = A.x.createOscillator(), e = A.x.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  e.gain.setValueAtTime(v, t); e.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(e).connect(A.x.destination); o.start(t); o.stop(t + d + .02);
}
const sfx = {
  step() { tone(180, .04, { v: .03, type: 'triangle' }); }, nope() { tone(200, .12, { v: .05, to: 140 }); },
  lock() { [784, 1047].forEach((f, i) => tone(f, .12, { at: i * .08, v: .05 })); navigator.vibrate?.(15); },
  look() { tone(1320, .08, { v: .04 }); tone(1320, .08, { at: .12, v: .04 }); },
  caught() { for (let i = 0; i < 5; i++) tone(i % 2 ? 2350 : 2200, .06, { at: i * .05, v: .05 }); tone(110, .4, { at: .3, type: 'sawtooth', v: .07, to: 70 }); navigator.vibrate?.([30, 40, 30]); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, .18, { at: i * .1, v: .05 })); }, buzz() { tone(90, .8, { type: 'sawtooth', v: .06 }); },
};
document.addEventListener('visibilitychange', () => { if (A.x) document.hidden ? A.x.suspend() : A.x.resume(); });

/* ---- the game ---- */
const G = { phase: 'gate', t: 0, pt: 0, clock: CLOCK.start, cam: { x: 0, y: 0 }, seats: [], s: 0, hold: false, ushers: [], word: null, wordT: 0, target: null };
const say = t => { $('say').textContent = t; };
const yard = c => { const y = Math.round(c * 2.5); return y > 50 ? 100 - y : y; };
const yardName = c => { const y = yard(c); return y === 0 ? 'GOAL LINE' : 'THE ' + y; };
function fresh() {
  G.seats = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) G.seats.push({ r, c, fan: Math.random() * fans() | 0, st: 'in', t: 0, back: 0 });
  G.clock = CLOCK.start; G.cam = { x: 8 * CELL, y: 0 }; G.phase = 'scout'; G.pt = 0; G.word = null; G.target = null; G.nextOut = .3; G.nextFifty = 3.5;
  say('Second quarter. Find an empty seat on the 50 and tap it.');
}
function leave(s, away) { s.st = 'up'; s.t = 0; s.back = away; }
function sneak() {
  G.phase = 'sneak'; G.pt = 0; G.s = 0; G.hold = false; G.walkT = 0;
  G.ushers = [0, 1, 2].map(i => ({ at: (i + 1) * SECTION - 10, st: 'back', t: rnd(...USHER.back) * (i ? 1 : .6) }));
  say('Hold to sneak down. Let go to freeze when the usher looks.');
}
function lose(why) { G.phase = why; G.pt = 0; G.hold = false; if (why === 'caught') { sfx.caught(); say('Caught. Back to the 300s. Tap to try again.'); } else { sfx.buzz(); say('Halftime. Still in the 300s. Tap to try again.'); } }
function step(dt) {
  G.t += dt; G.pt += dt; G.wordT -= dt;
  if (G.phase === 'scout' || G.phase === 'sneak') { G.clock -= dt * CLOCK.rate; if (G.clock <= 0) { G.clock = 0; return lose('half'); } }
  if (G.phase === 'scout' || G.phase === 'locked') for (const s of G.seats) {   // fans get up for food and come back
    s.t += dt;
    if (s.st === 'up' && s.t > .35) { s.st = 'off'; s.t = 0; }
    else if (s.st === 'off' && s.t > .5) { s.st = 'gone'; s.t = 0; }
    else if (s.st === 'gone' && s.t > s.back && s !== G.target) { s.st = 'back'; s.t = 0; }
    else if (s.st === 'back' && s.t > .5) { s.st = 'in'; s.t = 0; }
  }
  if (G.phase === 'scout') {
    if ((G.nextOut -= dt) <= 0) { G.nextOut = rnd(.15, .45); const s = G.seats[Math.random() * G.seats.length | 0]; if (s.st === 'in' && !FIFTY.includes(s.c)) leave(s, rnd(2.5, 7)); }
    if ((G.nextFifty -= dt) <= 0) { G.nextFifty = rnd(4, 6.5); const s = G.seats.filter(s => FIFTY.includes(s.c) && s.st === 'in'); if (s.length) leave(s[Math.random() * s.length | 0], rnd(2.4, 3.4)); }   // the good ones go quick
  }
  if (G.phase === 'locked' && G.pt > 1.1) sneak();
  if (G.phase === 'sneak') {
    const was = G.s;
    if (G.hold) { G.s = Math.min(3 * SECTION + 30, G.s + WALK * dt); G.walkT += dt; if ((G.walkT * 6 | 0) !== ((G.walkT - dt) * 6 | 0)) sfx.step(); }
    for (const h of G.ushers) {
      h.t -= dt; const watching = G.s < h.at && G.s > h.at - SECTION;
      if (h.t <= 0) { if (h.st === 'back') { h.st = 'look'; h.t = USHER.look; if (watching) sfx.look(); } else if (h.st === 'look') { h.st = 'face'; h.t = rnd(...USHER.face); h.ft = 0; } else { h.st = 'back'; h.t = rnd(...USHER.back); } }
      if (h.st === 'face') { h.ft += dt; if (watching && G.s > was && h.ft > USHER.grace) return lose('caught'); }
    }
    if (G.s >= 3 * SECTION + 30) { G.phase = 'won'; G.pt = 0; sfx.win(); say('On the 50 by halftime. Feet up.'); }
  }
  if (G.phase === 'won' && G.pt > 2.6) { G.phase = 'end'; G.pt = 0; say('Genius. ' + ACT); }
}
function tapSeat(px, py) {   // a tap through the binoculars
  const L = lens(); if (!L.some(l => Math.hypot(px - l.x, py - l.y) < l.r)) return;
  const wx = (px - W / 2) / u + G.cam.x, wy = (py - L[0].y) / u + G.cam.y + ROWS * ROWH / 2, c = Math.floor(wx / CELL), r = Math.floor(wy / ROWH);
  const s = G.seats.find(s => s.c === c && s.r === r); if (!s) return;
  if (s.st !== 'gone') { word('TAKEN.'); sfx.nope(); return; }
  if (!FIFTY.includes(c)) { word(yardName(c) + '?', 'NOT GOOD ENOUGH.'); sfx.nope(); say(yardName(c) + '. Not good enough. Keep looking.'); return; }
  G.target = s; G.phase = 'locked'; G.pt = 0; sfx.lock(); word('THAT ONE.', 'ON THE 50.'); say('That one. On the 50. Now get down there.');
}
const word = (a, b) => { G.word = [a, b]; G.wordT = 1.1; };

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
function cover(im) { const s = Math.max(W / im.width, H / im.height); draw(im, (W - im.width * s) / 2, (H - im.height * s) / 2, im.width * s, im.height * s); }
function night() {   // the upper deck at night: the stand-in behind everything
  if (P['stands-bg']) return cover(P['stands-bg']);
  const gl = g.createLinearGradient(0, 0, 0, H); gl.addColorStop(0, '#020a3c'); gl.addColorStop(1, '#0a1a6a'); g.fillStyle = gl; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) R(((i * 47) % 180) * u, ((i * 31) % 60) * u, u, u, i % 3 ? '#2a3a8a' : '#6a7ad0');
}
function lens() { const cy = H * .47, r = Math.min(62 * u, H * .22); return [{ x: W / 2 - r * .62, y: cy, r }, { x: W / 2 + r * .62, y: cy, r }]; }
function chair(x, y, w, h, col = BLUE) { R(x + w * .15, y + h * .2, w * .7, h * .45, col); R(x + w * .1, y + h * .6, w * .8, h * .2, '#0b2aa8'); R(x + w * .15, y + h * .2, w * .7, h * .06, '#5a7bff'); }
function bowl(ox, oy) {   // the lower bowl, seen through the glasses. ox, oy: where the world's top left lands on screen
  const rh = ROWH * u, cw = CELL * u;
  R(0, 0, W, oy + 6 * u, '#0a1452');
  for (let r = 0; r < ROWS; r++) {
    const y = oy + r * rh; R(0, y + rh * .78, W, rh * .22, '#162a8a'); R(0, y + rh * .78, W, u, '#3a56d0');   // the step each row sits on
    for (let c = 0; c < COLS; c++) {
      const x = ox + c * cw; if (x < -cw || x > W) continue; const s = G.seats[r * COLS + c], fifty = FIFTY.includes(c);
      chair(x + cw * .05, y + rh * .2, cw * .9, rh * .62, fifty ? '#2a5aff' : BLUE);
      const k = `fan-${s.fan}-`, by = y + rh * .86, fh = rh * 1.05;
      if (s.st === 'in') { if (P[k + 'sit']) byH(P[k + 'sit'], x + cw / 2, by, fh); else stand(x + cw / 2, by, fh * .8, s.fan, true); }
      else if (s.st === 'up' || s.st === 'back') { const im = P[k + (s.st === 'up' ? 'stand' : 'away')], lift = s.st === 'up' ? s.t / .35 : 1 - s.t / .5; if (im) byH(im, x + cw / 2, by - lift * 3 * u, fh * 1.08); else stand(x + cw / 2, by, fh, s.fan); }
      else if (s.st === 'off') { const im = P[k + 'away']; g.globalAlpha = 1 - s.t / .5; if (im) byH(im, x + cw / 2, by - s.t * 30 * u, fh * 1.08); else stand(x + cw / 2, by - s.t * 30 * u, fh, s.fan); g.globalAlpha = 1; }
      else if (s === G.target || (fifty && G.phase === 'scout')) { if (s === G.target || (G.t * 3) % 1 < .6) { g.strokeStyle = YEL; g.lineWidth = Math.max(1, u * .8); g.strokeRect(x + cw * .1, y + rh * .15, cw * .8, rh * .7); } }   // an open seat on the 50 blinks
    }
  }
  const fy = oy + ROWS * rh; R(0, fy, W, H, GRASS); R(0, fy, W, 2 * u, WHITE);   // the sideline, and the yard numbers on the grass
  for (let c = 0; c < COLS; c += 4) { const x = ox + c * cw + cw / 2; R(x - u * .5, fy + 2 * u, u, 30 * u, 'rgba(255,255,255,.55)'); const y = yard(c); if (y) text(String(y), x, fy + 14 * u, 8, { shadow: false, col: 'rgba(255,255,255,.85)' }); }
}
function stand(cx, by, h, i, sit) {   // a fan stand-in: shirt in their colour, jeans, a head
  const w = h * .42, shirt = ['#1238e8', '#fcf7ed', '#b9c2d0', '#0a1a6a'][i]; if (sit) { R(cx - w / 2, by - h * .62, w, h * .38, shirt); R(cx - w / 2, by - h * .26, w, h * .2, '#4a6ad0'); }
  else { R(cx - w / 2, by - h * .78, w, h * .4, shirt); R(cx - w / 2, by - h * .38, w, h * .38, '#4a6ad0'); }
  R(cx - w * .32, by - h * (sit ? .9 : 1), w * .64, h * .24, '#e0a878');
}
function scout() {
  night(); const L = lens(), r = L[0].r;
  G.cam.x = clamp(G.cam.x, W / 2 / u - CELL, COLS * CELL - W / 2 / u + CELL); G.cam.y = clamp(G.cam.y, -24, 34);
  g.save(); g.beginPath(); for (const l of L) { g.moveTo(l.x + l.r, l.y); g.arc(l.x, l.y, l.r, 0, 6.283); } g.clip();
  bowl(W / 2 - G.cam.x * u, L[0].y - (ROWS * ROWH / 2 + G.cam.y) * u);
  const vg = g.createRadialGradient(W / 2, L[0].y, r * .6, W / 2, L[0].y, r * 1.5); vg.addColorStop(0, 'rgba(0,0,20,0)'); vg.addColorStop(1, 'rgba(0,0,20,.55)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  g.restore();
  const th = Math.acos((L[1].x - L[0].x) / 2 / r); g.lineWidth = 3 * u; g.strokeStyle = '#05070f';   // the barrels: one outline round both lenses, none where they overlap
  g.beginPath(); g.arc(L[0].x, L[0].y, r, th, 6.283 - th); g.stroke(); g.beginPath(); g.arc(L[1].x, L[1].y, r, -(Math.PI - th), Math.PI - th); g.stroke();
  const c = clamp(Math.round(G.cam.x / CELL - .5), 0, COLS - 1), off = 20 - c, y = L[0].y + r + 14 * u;   // where you're looking, and which way the 50 is
  text(FIFTY.includes(c) ? 'ON THE 50' : 'LOOKING AT ' + yardName(c), W / 2, y, 6.5, { col: FIFTY.includes(c) ? YEL : WHITE });
  if (Math.abs(off) > 1 && (reduce || G.t % 1 < .7)) text(off > 0 ? '50 >' : '< 50', off > 0 ? W - 14 * u : 14 * u, L[0].y, 8, { col: YEL, align: off > 0 ? 'right' : 'left' });
  text(G.phase === 'locked' ? '' : 'DRAG TO LOOK. TAP AN EMPTY SEAT ON THE 50.', W / 2, y + 12 * u, 4.6, { col: '#a9b8ff', shadow: false, max: W - 12 * u });
}
const STEP = { run: 8, rise: 4.6 };   // the stairs, in units: each step is this deep and this tall
function aisleY(s) { return s / STEP.run * STEP.rise; }
const SIL = {};
function sil(n, col) {   // a sprite as a flat shape: crowd in the dark, facing no one
  const im = P[n]; if (!im) return null; const key = n + col; if (SIL[key]) return SIL[key];
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d');
  x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return SIL[key] = c;
}
function crowd(h, pose) { let n = 0; while (P[`fan-${n}-side-sit`]) n++; const f = h % (n || fans()); return (n && P[`fan-${f}-side-${pose}`]) || sil(`fan-${f}-${pose}`, pose === 'stand' ? '#26315f' : '#1c2550'); }   // side-view art if it comes, else silhouettes
function seatSide(cx, by, col = BLUE) {   // a stadium seat from the side, facing the field: back, seat, post
  R(cx - 2.4 * u, by - 7 * u, 1.6 * u, 7 * u, '#3a4058'); R(cx - 8 * u, by - 9.5 * u, 10 * u, 2.6 * u, '#0b2aa8'); R(cx - 8 * u, by - 9.5 * u, 10 * u, .7 * u, '#5a7bff');
  R(cx - 9 * u, by - 21 * u, 2.6 * u, 14 * u, col); R(cx - 9 * u, by - 21 * u, .8 * u, 14 * u, '#5a7bff');
}
function hash(a, b) { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return (h ^ (h >>> 16)) >>> 0; }
function crowdRow(toX, toY, s0, s1, dy, k) {   // one row of seats below the aisle, every seat taken: the steps and seats first, then the fans, so no seat cuts into anyone
  const side = !!P['fan-0-side-sit'], at = [];
  for (let s = s0; s < s1; s += STEP.run) {
    const x = toX(s), y = toY(s) + dy, n = Math.round(s / STEP.run); if (x > W + 20 * u || x < -24 * u) continue;
    R(x, y, STEP.run * u + 1, 30 * u, k % 2 ? '#3c4566' : '#434d70'); R(x, y, STEP.run * u + 1, u, '#6f7a9c');   // the step
    const fx = x + STEP.run * u; if (side) seatSide(fx + 3 * u, y); else chair(fx - 8 * u, y - 15 * u, 16 * u, 15 * u); at.push([fx, y, n]);
  }
  for (const [fx, y, n] of at) {
    const h = hash(n, k), up = (h % 7 === 1) && ((G.t + h % 7) % 5 < 1.4), f = hash(n * 7 + k, 31), im = crowd(f, up ? 'stand' : 'sit');   // who, and whether they're up cheering
    if (im) byH(im, fx, y + (up ? 0 : u), up ? 30 * u : 24 * u, !side && h % 2);   // profile art all faces the field; silhouettes can flip
    else stand(fx, y, 22 * u, f % 4, !up);
  }
}
function beam(x, y, a, len, spread, alpha) {   // a flashlight cone, warm and soft at the far end
  g.save(); g.globalCompositeOperation = 'lighter';
  const gr = g.createRadialGradient(x, y, 0, x, y, len); gr.addColorStop(0, `rgba(255,235,140,${alpha})`); gr.addColorStop(.6, `rgba(255,220,110,${alpha * .45})`); gr.addColorStop(1, 'rgba(255,210,90,0)');
  g.fillStyle = gr; g.beginPath(); g.moveTo(x, y); g.arc(x, y, len, a - spread, a + spread); g.closePath(); g.fill();
  g.fillStyle = `rgba(255,250,210,${alpha * 1.4})`; g.beginPath(); g.arc(x, y, 2.4 * u, 0, 6.283); g.fill(); g.restore();
}
const ZOOM = 1.45;   // the sneak is drawn closer in than the rest
function sneakView() {
  const u0 = u, px = 56 * u0, py = H * .38, cx = G.s;   // the player stays put on screen, the stands slide past
  if (P['aisle-bg']) {   // lights and crowd only, the art's own stairs would fight ours: the top band, then its crowd rows repeated down the screen
    const im = P['aisle-bg'], k = W / im.width, a = im.height * .18, b = im.height * .4, sh = (b - a) * k; g.imageSmoothingEnabled = true;
    g.drawImage(im, 0, 0, im.width, b, 0, 0, W, b * k); for (let y = b * k; y < H; y += sh) g.drawImage(im, 0, a, im.width, b - a, 0, y, W, sh); }
  else { const gl = g.createLinearGradient(0, 0, 0, H); gl.addColorStop(0, '#020a3c'); gl.addColorStop(1, '#0a1a6a'); g.fillStyle = gl; g.fillRect(0, 0, W, H); }
  u = u0 * ZOOM;   // everything in the scene is drawn bigger; the words after it are not
  const toX = s => px + (s - cx) * u, toY = s => py + (aisleY(s) - aisleY(cx)) * u;
  const fieldS = 3 * SECTION + 34, s0 = cx - (px / u) - 24, s1 = Math.min(fieldS, cx + (W - px) / u + 16);
  const far = [];
  for (let s = Math.floor(s0 / STEP.run) * STEP.run; s < s1; s += STEP.run) {   // the far side of the aisle: a row of seats, all taken. Seats first, then the fans
    const x = toX(s), y = toY(s), n = Math.round(s / STEP.run); far.push([x, y, n]);
    if (P['fan-0-side-sit']) seatSide(x + 4 * u, y - 2 * u, '#0e2fc0'); else chair(x - 2 * u, y - 17 * u, 12 * u, 15 * u, '#0e2fc0');
  }
  for (const [x, y, n] of far) { const im = crowd(hash(n, 77), 'sit'); if (im) byH(im, x + 4 * u, y - 3 * u, 20 * u); }
  for (let s = Math.floor(s0 / STEP.run) * STEP.run; s < s1; s += STEP.run) {   // the aisle steps: concrete, a lit edge, a yellow safety stripe
    const x = toX(s), y = toY(s);
    R(x, y, STEP.run * u + 1, 26 * u, '#56607e'); R(x, y, STEP.run * u + 1, 1.4 * u, '#b8c0d6'); R(x, y + 1.4 * u, STEP.run * u + 1, .8 * u, '#c9a800');
  }
  for (const [i, name] of ['300', '200', '100'].entries()) {   // section signs over the aisle
    const s = i * SECTION + 6, x = toX(s), y = toY(s) - 50 * u; if (x < -30 * u || x > W) continue; R(x + 7 * u, y + 10 * u, u, 30 * u, '#3a4058');
    R(x - 2 * u, y - 2 * u, 22 * u, 14 * u, INK); R(x - u, y - u, 20 * u, 12 * u, BLUE); text(name, x + 8 * u, y + 5 * u, 7, { shadow: false });
  }
  for (const h of G.ushers) usher(toX(h.at), toY(h.at), h, G.s < h.at && G.s > h.at - SECTION);
  const f = G.hold ? 1 + ((G.walkT * 8 | 0) % 4) : 5, im = P['player-' + f], ph = 36 * u;   // walking, or frozen in a crouch
  if (im) byH(im, px, py, f === 5 ? ph * .93 : ph); else stand(px, py, ph, 0);
  const rail = s => [toX(s) + 2 * u, toY(s) - 14 * u];   // the handrail, in front of him
  g.strokeStyle = '#c9d2e0'; g.lineWidth = 1.6 * u; g.beginPath(); g.moveTo(...rail(s0)); g.lineTo(...rail(s1)); g.stroke();
  for (let s = Math.ceil(s0 / 24) * 24; s < s1; s += 24) { const [x, y] = rail(s); R(x - .6 * u, y, 1.2 * u, 14 * u, '#8f9ab8'); }
  const rs1 = Math.min(s1, fieldS - 6);
  for (let k = 1; k <= 5; k++) crowdRow(toX, toY, Math.floor(s0 / STEP.run) * STEP.run - 8 * k, rs1, k * 26 * u, k);   // the rows below, between him and you
  for (let s = Math.floor(s0 / STEP.run) * STEP.run - 32; s < rs1; s += STEP.run) R(toX(s), toY(s) + 6 * 26 * u, STEP.run * u + 1, H, '#2e3654');   // and the wall under them
  g.fillStyle = P['fan-0-side-sit'] ? 'rgba(0,8,63,.3)' : 'rgba(0,8,63,.38)'; g.beginPath(); g.moveTo(toX(s0 - 40), toY(s0 - 40) + 4 * u); g.lineTo(toX(s1 + 40), toY(s1 + 40) + 4 * u); g.lineTo(W, H); g.lineTo(0, H); g.fill();   // the crowd sits back in the dark
  const fx0 = toX(fieldS) - 2 * u, fy0 = toY(fieldS); if (fx0 < W) { R(fx0, fy0, W, H, GRASS); R(fx0, fy0, W, 2 * u, WHITE); for (let x = fx0 + 18 * u; x < W; x += 30 * u) R(x, fy0 + 2 * u, u, H, 'rgba(255,255,255,.5)'); }   // the field down there, yard lines and all
  for (const h of G.ushers) if (h.st === 'face') { const watch = G.s < h.at && G.s > h.at - SECTION, hh = 38 * u; beam(toX(h.at) - 9 * u, toY(h.at) - hh * .66, Math.PI + Math.atan(STEP.rise / STEP.run) + .08, 120 * u, .2, watch ? .5 : .22); }
  u = u0;
  const gb = g.createLinearGradient(0, H - 60 * u, 0, H); gb.addColorStop(0, 'rgba(0,8,63,0)'); gb.addColorStop(.5, 'rgba(0,8,63,.85)'); gb.addColorStop(1, 'rgba(0,8,63,.95)'); g.fillStyle = gb; g.fillRect(0, H - 60 * u, W, 60 * u);
  hudClock(); text(G.hold ? 'SNEAKING.' : 'FROZEN.', W / 2, 46 * u, 6.5, { col: G.hold ? WHITE : '#a9b8ff' });
  const near = G.ushers.find(h => G.s < h.at && G.s > h.at - SECTION);
  if (near && near.st !== 'back') text(near.st === 'look' ? 'HE\'S TURNING.' : 'DON\'T MOVE.', W / 2, H - 30 * u, 9, { col: near.st === 'look' ? YEL : RED });
  else text('HOLD TO SNEAK. LET GO TO FREEZE.', W / 2, H - 30 * u, 5, { col: '#a9b8ff', shadow: false });
}
function usher(x, y, h, watching) {   // yellow vest, cap, flashlight. Back to you, turning, or looking right at you
  const im = P['usher-' + { back: 0, look: 1, face: 2 }[h.st]], hh = 38 * u;
  if (im) { byH(im, x, y, hh); }
  else {
    const facing = h.st === 'face', w = hh * .4;
    R(x - w / 2, y - hh * .4, w, hh * .4, '#2a2f45'); R(x - w / 2, y - hh * .78, w, hh * .4, YEL); R(x - w * .1, y - hh * .78, w * .2, hh * .4, '#c9a800');
    R(x - w * .35, y - hh, w * .7, hh * .24, '#e0a878'); R(x - w * .45, y - hh * 1.04, w * .9, hh * .08, INK);
    if (h.st !== 'back') R(facing ? x - w * .35 : x - w * .1, y - hh * .92, u, u, INK);   // an eye, when he's turned your way
    if (facing) { R(x - w * .9, y - hh * .62, w * .5, hh * .08, '#c9d2e0'); }
  }
  if (h.st === 'look' && watching && (reduce || G.t % .3 < .2)) text('!', x, y - hh - 8 * u, 12, { col: YEL });
}
function hudClock() {
  const m = Math.floor(G.clock / 60), s = Math.floor(G.clock % 60), t = `2ND ${m}:${String(s).padStart(2, '0')}`, low = G.clock < 120;
  R(W / 2 - 34 * u, 8 * u, 68 * u, 22 * u, INK); R(W / 2 - 33 * u, 9 * u, 66 * u, 20 * u, '#111a4a'); text(t, W / 2, 19.5 * u, 8.5, { col: low && G.t % .6 < .3 ? RED : YEL, shadow: false });
  text('HALFTIME IS THE DEADLINE.', W / 2, 36 * u, 4.6, { col: '#a9b8ff', shadow: false });
}
function words(y) { if (!G.word || G.wordT <= 0) return; const [a, b] = G.word; text(a, W / 2, y, 14, { font: 'slab' }); if (b) text(b, W / 2, y + 16 * u, 6.5, { col: YEL }); }
function title() {
  night();
  if (P.logo) { const w = 150 * u, h = P.logo.height * w / P.logo.width; draw(P.logo, W / 2 - w / 2, LH * .22 * u - 20 * u, w, h); }   // the SEAT SNEAK lockup
  else { text('SEAT', W / 2, LH * .22 * u, 26, { font: 'slab' }); text('SNEAK', W / 2, LH * .22 * u + 28 * u, 26, { font: 'slab' }); }
  const ty = P.binoculars ? H * .62 : H * .5;
  if (P.binoculars) { const im = P.binoculars, top = LH * .22 * u + 44 * u, h = ty - 12 * u - top, w = im.width * h / im.height; draw(im, W / 2 - w / 2, top, w, h); }   // him, top row, glasses up
  ['BUY THE CHEAP SEATS.', 'FIND AN EMPTY ONE ON THE 50.', 'SNEAK DOWN BY HALFTIME.', 'FREEZE WHEN THE USHER LOOKS.'].forEach((s, i) => text(s, W / 2, ty + i * 12 * u, 6, { col: i < 3 ? WHITE : YEL }));
  if (reduce || G.t % 1.2 < .8) text('TAP TO SNEAK', W / 2, H - 50 * u, 9, { col: YEL });
}
function caught() {
  sneakView(); g.fillStyle = 'rgba(0,8,63,.6)'; g.fillRect(0, 0, W, H);
  if (P.caught) { const im = P.caught, w = 120 * u, h = im.height * w / im.width; draw(im, W / 2 - w / 2 - G.pt * 10 * u, H * .62 - h / 2, w, h); }
  text(G.phase === 'caught' ? 'CAUGHT.' : 'HALFTIME.', W / 2, H * .3, 20, { font: 'slab' }); text(G.phase === 'caught' ? 'BACK TO THE 300s.' : 'STILL IN THE 300s.', W / 2, H * .3 + 20 * u, 7, { col: YEL });
  if (G.pt > 1 && (reduce || G.t % 1.2 < .8)) text('TAP TO TRY AGAIN', W / 2, H - 40 * u, 8, { col: YEL });
}
function won() {
  if (P['win-50']) { night(); const im = P['win-50'], w = 160 * u, h = im.height * w / im.width; draw(im, W / 2 - w / 2, H * .62 - h / 2, w, h); }
  else {   // the stand-in: front row, the 50 on the grass, feet up
    night(); R(0, H * .62, W, H, GRASS); R(0, H * .62, W, 2 * u, WHITE); text('50', W / 2, H * .75, 22, { shadow: false, col: 'rgba(255,255,255,.8)' });
    R(20 * u, H * .55, 140 * u, 3 * u, '#c9d2e0'); chair(W / 2 - 14 * u, H * .6 - 26 * u, 28 * u, 24 * u, '#2a5aff');
    const im = P['player-0']; if (im) byH(im, W / 2, H * .6, 34 * u); else stand(W / 2, H * .6, 34 * u, 0);
  }
  text('ON THE 50.', W / 2, H * .22, 16, { font: 'slab' }); text('FEET UP.', W / 2, H * .22 + 18 * u, 8, { col: YEL }); hudClock();
}
function endcard() {
  if (P['endcard-bg']) cover(P['endcard-bg']); else { R(0, 0, W, H, '#060c2e'); }
  const t = G.pt, lines = wrap(ACT, W - 30 * u, 8.5); lines.forEach((l, i) => { g.globalAlpha = reduce ? 1 : clamp((t - .2 - i * .25) / .3, 0, 1); text(l, W / 2, H * .26 + i * 15 * u, 8.5); }); g.globalAlpha = 1;
  const on = t > 1.1 && (reduce || t > 1.6 || [1.15, 1.3, 1.45].some(k => t > k && t < k + .07) === false), y = H * .26 + lines.length * 15 * u + 40 * u;   // the neon flickers on
  if (t > 1.1) { g.save(); g.font = `italic ${Math.round(34 * u)}px slab,monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (on) { g.shadowColor = '#2a7bff'; for (const b of [26, 12, 4]) { g.shadowBlur = b * u; g.fillStyle = '#7fd0ff'; g.fillText('GENIUS', W / 2, y); } g.shadowBlur = 0; g.fillStyle = '#eaf8ff'; g.fillText('GENIUS', W / 2, y); }
    else { g.fillStyle = '#1a2a6a'; g.fillText('GENIUS', W / 2, y); } g.restore(); }
  if (P['bl-nfl-lockup']) { const im = P['bl-nfl-lockup'], w = 90 * u, h = im.height * w / im.width; draw(im, (W - w) / 2, H - h - 50 * u, w, h); }
  if (t > 2.6 && (reduce || t % 1.2 < .8)) text('TAP TO PLAY AGAIN', W / 2, H - 26 * u, 7, { col: YEL });
}
function frame() {
  if (!u) return;
  if (G.phase === 'title') title();
  else if (G.phase === 'scout' || G.phase === 'locked') { scout(); hudClock(); words(H * .47 - 4 * u); }
  else if (G.phase === 'sneak') sneakView();
  else if (G.phase === 'caught' || G.phase === 'half') caught();
  else if (G.phase === 'won') won();
  else if (G.phase === 'end') endcard();
}
let last = 0; function loop(now) { const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (G.phase !== 'gate' && G.phase !== 'home') { step(dt); frame(); } requestAnimationFrame(loop); }

/* ---- hands ---- */
let touch = null;
const retry = () => ((G.phase === 'caught' || G.phase === 'half') && G.pt > 1) || (G.phase === 'end' && G.pt > 2.6);
cv.addEventListener('pointerdown', e => {
  wake(); cv.focus(); if (G.phase === 'title' || retry()) { fresh(); return; }
  if (G.phase === 'scout') touch = { x: e.clientX, y: e.clientY, cx: G.cam.x, cy: G.cam.y, t: performance.now(), moved: false };
  if (G.phase === 'sneak') G.hold = true;
});
cv.addEventListener('pointermove', e => {
  if (!touch || G.phase !== 'scout') return; const dx = e.clientX - touch.x, dy = e.clientY - touch.y; if (Math.hypot(dx, dy) > 8) touch.moved = true;
  if (touch.moved) { G.cam.x = touch.cx - dx / u; G.cam.y = touch.cy - dy / u; }   // drag the binoculars: the bowl moves with your thumb
});
const up = e => { if (touch && !touch.moved && G.phase === 'scout') { const r = cv.getBoundingClientRect(); tapSeat(e.clientX - r.left, e.clientY - r.top); } touch = null; G.hold = false; };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { touch = null; G.hold = false; });
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (window.Music) Music.leave('../../?back'); else location.href = '../../?back'; return; }
  if (G.phase === 'gate') return; wake();
  if ((e.key === 'Enter' || e.key === ' ') && (G.phase === 'title' || retry())) { fresh(); e.preventDefault(); return; }
  if (G.phase === 'sneak' && (e.key === ' ' || e.key === 'ArrowDown')) { G.hold = true; e.preventDefault(); }
  if (G.phase === 'scout') { const k = { ArrowLeft: [-CELL, 0], ArrowRight: [CELL, 0], ArrowUp: [0, -ROWH], ArrowDown: [0, ROWH] }[e.key]; if (k) { G.cam.x += k[0]; G.cam.y += k[1]; e.preventDefault(); }
    if (e.key === 'Enter' || e.key === ' ') { const L = lens(); tapSeat(W / 2, L[0].y); e.preventDefault(); } }   // a keyboard taps the middle of the view
});
addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'ArrowDown') G.hold = false; });

/* ---- front door: nothing loads until you're 21 ---- */
let HOME = false; const home = $('home');
home.onload = () => { HOME = true; $('front').style.setProperty('--home', 'url(' + home.src + ')'); }; home.onerror = () => { home.hidden = true; };
if (home.complete && home.naturalWidth) home.onload();
function open() {
  $('gate').hidden = true;
  load().then(() => { size(); if (new URLSearchParams(location.search).has('play')) { $('front').classList.add('gone'); G.phase = 'title'; cv.focus(); say('Seat Sneak. Tap to sneak.'); }
    else if (HOME) { G.phase = 'home'; $('start').hidden = false; $('start').focus(); say('Seat Sneak. Tap to sneak.'); } else { $('front').classList.add('gone'); G.phase = 'title'; say('Seat Sneak. Tap to sneak.'); cv.focus(); } });
}
$('start').onclick = () => { wake(); $('start').hidden = true; $('front').classList.add('gone'); G.phase = 'title'; G.pt = 0; cv.focus(); };   // the rules card next: one more tap to sneak
$('yes').onclick = () => { wake(); try { sessionStorage.setItem('gg-21', '1'); } catch {} open(); };
$('no').onclick = () => { $('ask').hidden = true; $('later').hidden = false; };
try { if (sessionStorage.getItem('gg-21')) open(); } catch {}
if (location.hash === '#debug') window.SU = { G, fresh, sneak, tapSeat, lens, step };   // for testing only
requestAnimationFrame(loop);
}
