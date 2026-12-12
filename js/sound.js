// Music and sound effects, all made live with Web Audio (no audio files).
const store = { get(k, d) { try { const v = localStorage.getItem('cq_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('cq_' + k, JSON.stringify(v)); } catch (e) {} } };
export const Snd = (() => {
  let ctx = null, master = null, mg = null, on = store.get('music', true), timer = null, step = 0, next = 0, tempo = 100, intense = false, nb = null, phrase = [];
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  function init() {
    if (ctx) return; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC(); const comp = ctx.createDynamicsCompressor(); master = ctx.createGain(); master.gain.value = .8; master.connect(comp); comp.connect(ctx.destination);
    mg = ctx.createGain(); mg.gain.value = .32; mg.connect(master);
    nb = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    newPhrase(); if (on) start();
  }
  function env(g, t, a, p, dec) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(p, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); }
  function tone(type, f, t, a, p, dec, dest, fl) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); let n = o; if (fl) { const bq = ctx.createBiquadFilter(); bq.type = 'lowpass'; bq.frequency.setValueAtTime(fl[0], t); bq.frequency.exponentialRampToValueAtTime(fl[1], t + a + dec); o.connect(bq); n = bq; } n.connect(g); g.connect(dest || master); env(g, t, a, p, dec); o.start(t); o.stop(t + a + dec + .05); }
  function noise(t, hp, p, dec, dest) { const s = ctx.createBufferSource(); s.buffer = nb; const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp; const g = ctx.createGain(); s.connect(f); f.connect(g); g.connect(dest || master); env(g, t, .002, p, dec); s.start(t); s.stop(t + dec + .05); }
  function kick(t) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + .12); o.connect(g); g.connect(mg); env(g, t, .003, .8, .28); o.start(t); o.stop(t + .35); }
  // Mediterranean loop: Dm - C - Bb - A with bouzouki-style plucks
  const CH = [[50, 53, 57], [48, 52, 55], [46, 50, 53], [45, 49, 52]];
  const POOL = [[62, 65, 69, 74, 72], [60, 64, 67, 72, 74], [62, 65, 70, 74, 69], [61, 64, 69, 73, 70]];
  function newPhrase() { phrase = []; for (let b = 0; b < 4; b++) { const bar = []; for (let i = 0; i < 16; i++) { const hit = (i % 4 === 0) ? Math.random() < .85 : (i % 2 === 0 ? Math.random() < .5 : Math.random() < .2); bar.push(hit ? POOL[b][Math.floor(Math.random() * POOL[b].length)] : 0); } phrase.push(bar); } }
  function play(st, t) {
    const bar = Math.floor(st / 16) % 4, i = st % 16, c = CH[bar], sx = 60 / tempo / 4;
    if (i % 4 === 0) kick(t); if (intense && i % 4 === 2) kick(t);
    if (i === 4 || i === 12) noise(t, 1800, .3, .14, mg);
    if (i % 2 === 0 || intense) noise(t, 7500, i % 4 === 2 ? .1 : .05, .035, mg);
    if (i === 0 || i === 8 || i === 10) tone('triangle', mtof(c[0] - 12), t, .005, .5, sx * 3, mg, [900, 300]);
    if (i === 0) c.forEach(n => tone('sine', mtof(n + 12), t, .25, .05, sx * 14, mg));
    const m = phrase[bar][i]; if (m) { tone('sawtooth', mtof(m), t, .003, .11, .22, mg, [3200, 500]); tone('square', mtof(m) * 1.003, t, .003, .045, .18, mg, [2400, 400]); if (Math.random() < .3) tone('sawtooth', mtof(m), t + sx / 2, .003, .06, .12, mg, [3000, 500]); }
  }
  function sched() { while (next < ctx.currentTime + .15) { play(step, next); next += 60 / tempo / 4; step++; if (step % 64 === 0 && Math.random() < .6) newPhrase(); } }
  function start() { if (!ctx || timer) return; if (ctx.state === 'suspended') ctx.resume(); next = ctx.currentTime + .05; timer = setInterval(sched, 30); }
  function stop() { clearInterval(timer); timer = null; }
  return {
    init, get on() { return on; },
    toggle() { on = !on; store.set('music', on); if (!ctx) init(); else if (on) start(); else stop(); return on; },
    intense(v) { intense = v; tempo = v ? 132 : 100; },
    resume() { if (ctx && ctx.state === 'suspended') ctx.resume(); },
    sfx(k) {
      if (!ctx) return; const t = ctx.currentTime;
      if (k === 'baa') { const o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(330, t); o.frequency.linearRampToValueAtTime(270, t + .5); l.frequency.value = 9; lg.gain.value = 22; l.connect(lg); lg.connect(o.frequency); const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 2; o.connect(f); f.connect(g); g.connect(master); env(g, t, .04, .3, .5); o.start(t); l.start(t); o.stop(t + .6); l.stop(t + .6); }
      if (k === 'horn') { tone('square', 415, t, .01, .16, .28, master, [2000, 1200]); tone('square', 523, t, .01, .12, .28, master, [2000, 1200]); }
      if (k === 'ding') { tone('sine', 988, t, .005, .35, .5); tone('sine', 1319, t + .12, .005, .3, .6); }
      if (k === 'tap') tone('triangle', 700 + Math.random() * 300, t, .002, .22, .06);
      if (k === 'good') tone('triangle', 1046, t, .003, .3, .15);
      if (k === 'bad') tone('square', 180, t, .005, .18, .2, master, [800, 200]);
      if (k === 'whoosh') { const s = ctx.createBufferSource(); s.buffer = nb; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(3000, t + .8); const g = ctx.createGain(); s.connect(f); f.connect(g); g.connect(master); env(g, t, .2, .45, .8); s.start(t); s.stop(t + 1.1); }
      if (k === 'snap') { noise(t, 2500, .45, .08); tone('square', 2200, t, .002, .1, .05); }
      if (k === 'win') [0, 4, 7, 12].forEach((n, i) => tone('triangle', mtof(72 + n), t + i * .11, .005, .32, .3));
      if (k === 'lose') [7, 4, 0, -5].forEach((n, i) => tone('triangle', mtof(64 + n), t + i * .14, .005, .28, .3));
      if (k === 'beep') tone('square', 880, t, .005, .18, .1);
      if (k === 'go') tone('square', 1320, t, .005, .22, .25);
      if (k === 'engine') tone('sawtooth', 90 + Math.random() * 30, t, .005, .08, .1, master, [600, 200]);
      if (k === 'stamp') { noise(t, 400, .5, .12); tone('sine', 160, t, .003, .5, .15); }
    }
  };
})();
