/* CAN GAMES music: one looping track at a time, and a mute button that every page remembers.
   Music.start(audioContext or null, url) after a tap (phones play no sound before one). Music.play(url) changes the track with a crossfade.
   The CAN GAMES page opens the games inside itself (an iframe), so the music never has to stop: a game page inside it hands its
   music to the CAN GAMES page (the host) instead of playing its own. Opened on its own, a game plays its own music.
   The button: <button class="mute"> anywhere; Music.on says whether sound is on, for the page's own sound effects too. */
(() => {
  const SVG = on => `<svg viewBox="0 0 16 16" width="20" height="20" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M2 6h3l4-3h1v10H9L5 10H2z"/>${on ? '<path fill="currentColor" d="M12 5h1v6h-1zM14 3h1v10h-1z"/>' : '<path fill="#ff7560" d="M11 5h1v1h1v1h1V6h1v1h-1v1h1v1h-1v1h1v1h-1v-1h-1v1h-1v-1h-1V9h1V8h-1V7h1V6h-1z"/>'}</svg>`;
  const abs = u => new URL(u, location.href).href;
  const paint = () => document.querySelectorAll('.mute').forEach(b => { b.innerHTML = SVG(M.on); b.setAttribute('aria-label', M.on ? 'Sound off' : 'Sound on'); b.setAttribute('aria-pressed', String(!M.on)); });
  const buttons = () => addEventListener('DOMContentLoaded', () => { paint(); document.querySelectorAll('.mute').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); M.toggle(); })); });
  let M, host = null; try { if (window.parent !== window && window.parent.Music?.host) host = window.parent.Music; } catch {}

  if (host) {   // inside the CAN GAMES page: the host plays the music, this page just asks
    M = window.Music = { guest: true, start: (x, url) => host.play(abs(url)), play: url => host.play(abs(url)), fade() {}, unfade() {}, toggle() { host.toggle(); paint(); } };
    Object.defineProperty(M, 'on', { get: () => host.on });
    M.leave = url => { const u = new URL(url, location.href); if (/[?&]back\b/.test(u.search) && host.closeGame) host.closeGame(); else top.location.href = u.href; };
    addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (!a || a.target || e.defaultPrevented) return; e.preventDefault(); M.leave(a.href); });
    buttons(); return;
  }

  let on = true; try { on = localStorage.getItem('gg-sound') !== 'off'; } catch {}
  M = window.Music = { on, x: null, gain: null, cur: null, started: false };
  const bufs = {};
  const load = url => bufs[url] || (bufs[url] = fetch(url).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(d => new Promise((ok, no) => M.x.decodeAudioData(d, ok, no))));
  const level = () => M.on ? .38 : 0;
  M.start = (x, url) => {
    if (M.started) { unlock(); return; } M.started = true;   // again later: wake it, in case the phone held it back until a tap
    try { M.x = x || new (window.AudioContext || window.webkitAudioContext); } catch { return; } unlock();
    M.gain = M.x.createGain(); M.gain.gain.value = 0; M.gain.connect(M.x.destination); M.gain.gain.setTargetAtTime(level(), M.x.currentTime, .8);
    M.play(url);
  };
  M.play = url => {   // this track now: the old one fades out as the new one fades in
    url = abs(url); if (!M.x) return M.start(null, url); unlock();
    if (M.cur?.url === url) return;
    const old = M.cur, g = M.x.createGain(), me = M.cur = { url, g }; g.gain.value = 0; g.connect(M.gain);
    if (old) { old.g.gain.setTargetAtTime(0, M.x.currentTime, .15); setTimeout(() => { try { old.s?.stop(); } catch {} old.g.disconnect(); }, 1500); }
    load(url).then(buf => { if (M.cur !== me) return; const s = M.x.createBufferSource(); s.buffer = buf; s.loop = true; s.loopEnd = buf.duration - .05; s.connect(g); s.start(); me.s = s; g.gain.setTargetAtTime(1, M.x.currentTime, old ? .25 : .05); }).catch(() => {});
  };
  M.toggle = () => {
    M.on = !M.on; try { localStorage.setItem('gg-sound', M.on ? 'on' : 'off'); } catch {}
    if (M.gain) M.gain.gain.setTargetAtTime(level(), M.x.currentTime, .1); paint();
  };
  M.fade = () => { if (M.gain) M.gain.gain.setTargetAtTime(0, M.x.currentTime, .12); };   // on the way out to another site
  M.unfade = () => { if (M.gain) M.gain.gain.setTargetAtTime(level(), M.x.currentTime, .3); };   // back from it
  document.addEventListener('visibilitychange', () => { if (M.x) document.hidden ? M.x.suspend() : M.x.resume(); });
  /* phones: sound only starts from a real tap (touchend or click, not pointerdown or a swipe), and only if something plays in that moment.
     So on every tap, if the sound is held back, wake it and play a blank blip. And let it play with the ringer off: the mute button is right there */
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
  function unlock() { const x = M.x; if (!x || x.state === 'running' && M.unlocked) return; x.resume?.().catch?.(() => {});
    try { const b = x.createBuffer(1, 1, 22050), s = x.createBufferSource(); s.buffer = b; s.connect(x.destination); s.start(0); M.unlocked = true; } catch {} }
  for (const ev of ['touchend', 'click', 'keydown', 'pointerup']) addEventListener(ev, unlock, true);
  /* leaving the page with sound running makes phones blurt out a burst of noise: hush it, stop it, then go */
  M.leave = url => { if (M.x && M.gain) { const t = M.x.currentTime; M.gain.gain.cancelScheduledValues(t); M.gain.gain.setValueAtTime(M.gain.gain.value, t); M.gain.gain.linearRampToValueAtTime(0, t + .08); }
    setTimeout(() => { try { M.x?.suspend(); } catch {} location.href = url; }, M.x ? 120 : 0); };
  addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (!a || a.target || e.defaultPrevented || e.metaKey || e.ctrlKey || !M.x) return; e.preventDefault(); M.leave(a.href); });
  addEventListener('pagehide', () => { try { M.x?.suspend(); } catch {} });
  addEventListener('pageshow', e => { if (e.persisted && M.x) { M.x.resume?.(); M.gain?.gain.setTargetAtTime(level(), M.x.currentTime, .3); } });   // back to a page the browser kept: pick the music up again
  buttons();
})();
