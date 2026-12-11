/* CAN GAMES music: one looping track per page, and a mute button that every page remembers.
   Music.start(audioContext or null, url, out) after a tap (phones play no sound before one). No file, no music: the page stays quiet.
   The button: <button class="mute"> anywhere; Music.on says whether sound is on, for the page's own sound effects too. */
(() => {
  const SVG = on => `<svg viewBox="0 0 16 16" width="20" height="20" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M2 6h3l4-3h1v10H9L5 10H2z"/>${on ? '<path fill="currentColor" d="M12 5h1v6h-1zM14 3h1v10h-1z"/>' : '<path fill="#ff7560" d="M11 5h1v1h1v1h1V6h1v1h-1v1h1v1h-1v1h1v1h-1v-1h-1v1h-1v-1h-1V9h1V8h-1V7h1V6h-1z"/>'}</svg>`;
  let on = true; try { on = localStorage.getItem('gg-sound') !== 'off'; } catch {}
  const M = { on, x: null, gain: null, url: null, started: false };
  const paint = () => document.querySelectorAll('.mute').forEach(b => { b.innerHTML = SVG(M.on); b.setAttribute('aria-label', M.on ? 'Sound off' : 'Sound on'); b.setAttribute('aria-pressed', String(!M.on)); });
  M.start = (x, url) => {
    if (M.started) { unlock(); return; } M.started = true;   // again later: wake it, in case the phone held it back until a tap
    try { M.x = x || new (window.AudioContext || window.webkitAudioContext); } catch { return; } unlock();
    M.gain = M.x.createGain(); M.gain.gain.value = 0; M.gain.connect(M.x.destination);
    fetch(url).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(d => new Promise((ok, no) => M.x.decodeAudioData(d, ok, no))).then(buf => {
      const s = M.x.createBufferSource(); s.buffer = buf; s.loop = true; s.loopEnd = buf.duration - .05; s.connect(M.gain); s.start();
      M.gain.gain.setTargetAtTime(M.on ? .38 : 0, M.x.currentTime, .8);
    }).catch(() => {});
  };
  M.toggle = () => {
    M.on = !M.on; try { localStorage.setItem('gg-sound', M.on ? 'on' : 'off'); } catch {}
    if (M.gain) M.gain.gain.setTargetAtTime(M.on ? .38 : 0, M.x.currentTime, .1); paint();
  };
  M.fade = () => { if (M.gain) M.gain.gain.setTargetAtTime(0, M.x.currentTime, .12); };   // on the way out to another page
  document.addEventListener('visibilitychange', () => { if (M.x) document.hidden ? M.x.suspend() : M.x.resume(); });
  /* phones: sound only starts from a real tap (touchend or click, not pointerdown or a swipe), and only if something plays in that moment.
     So on every tap, if the sound is held back, wake it and play a blank blip. And let it play with the ringer off: the mute button is right there */
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
  const unlock = () => { const x = M.x; if (!x || x.state === 'running' && M.unlocked) return; x.resume?.().catch?.(() => {});
    try { const b = x.createBuffer(1, 1, 22050), s = x.createBufferSource(); s.buffer = b; s.connect(x.destination); s.start(0); M.unlocked = true; } catch {} };
  for (const ev of ['touchend', 'click', 'keydown', 'pointerup']) addEventListener(ev, unlock, true);
  /* leaving the page with sound running makes phones blurt out a burst of noise: hush it, stop it, then go */
  M.leave = url => { if (M.x && M.gain) { const t = M.x.currentTime; M.gain.gain.cancelScheduledValues(t); M.gain.gain.setValueAtTime(M.gain.gain.value, t); M.gain.gain.linearRampToValueAtTime(0, t + .08); }
    setTimeout(() => { try { M.x?.suspend(); } catch {} location.href = url; }, M.x ? 120 : 0); };
  addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (!a || a.target || e.defaultPrevented || e.metaKey || e.ctrlKey || !M.x) return; e.preventDefault(); M.leave(a.href); });
  addEventListener('pagehide', () => { try { M.x?.suspend(); } catch {} });
  addEventListener('pageshow', e => { if (e.persisted && M.x) M.x.resume?.(); });   // back to a page the browser kept: pick the music up again
  addEventListener('DOMContentLoaded', () => { paint(); document.querySelectorAll('.mute').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); M.toggle(); })); });
  window.Music = M;
})();
