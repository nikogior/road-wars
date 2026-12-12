// Music, sound effects and ambient soundscapes, all made live with Web Audio (no audio files).
const store = { get(k, d) { try { const v = localStorage.getItem('cq_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('cq_' + k, JSON.stringify(v)); } catch (e) {} } };
export const Snd = (() => {
  let ctx = null, master = null, mg = null, fxg = null, ambg = null, on = store.get('music', true), fxOn = store.get('sfx', true), timer = null, step = 0, next = 0, tempo = 100, intense = false, nb = null, phrase = [], coinN = 0, coinT = 0;
  let amb = { kind: null, nodes: [], timer: null };
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  function init() {
    if (ctx) return; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC(); const comp = ctx.createDynamicsCompressor(); master = ctx.createGain(); master.gain.value = .85; master.connect(comp); comp.connect(ctx.destination);
    mg = ctx.createGain(); mg.gain.value = .26; mg.connect(master);
    fxg = ctx.createGain(); fxg.gain.value = fxOn ? 1 : 0; fxg.connect(master);
    ambg = ctx.createGain(); ambg.gain.value = fxOn ? 1 : 0; ambg.connect(master);
    nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    newPhrase(); if (on) start(); if (amb.want) ambient(amb.want);
  }
  function env(g, t, a, p, dec) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(p, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); }
  function tone(type, f, t, a, p, dec, dest, fl, f2) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + dec); let n = o; if (fl) { const bq = ctx.createBiquadFilter(); bq.type = 'lowpass'; bq.frequency.setValueAtTime(fl[0], t); bq.frequency.exponentialRampToValueAtTime(fl[1], t + a + dec); o.connect(bq); n = bq; } n.connect(g); g.connect(dest || fxg); env(g, t, a, p, dec); o.start(t); o.stop(t + a + dec + .05); }
  function noise(t, type, freq, p, dec, dest, q = 1, a = .002) { const s = ctx.createBufferSource(); s.buffer = nb; s.loop = true; const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = ctx.createGain(); s.connect(f); f.connect(g); g.connect(dest || fxg); env(g, t, a, p, dec); s.start(t, Math.random()); s.stop(t + a + dec + .05); return f; }
  function kick(t) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + .12); o.connect(g); g.connect(mg); env(g, t, .003, .8, .28); o.start(t); o.stop(t + .35); }
  // Mediterranean loop: Dm - C - Bb - A with bouzouki-style plucks
  const CH = [[50, 53, 57], [48, 52, 55], [46, 50, 53], [45, 49, 52]];
  const POOL = [[62, 65, 69, 74, 72], [60, 64, 67, 72, 74], [62, 65, 70, 74, 69], [61, 64, 69, 73, 70]];
  function newPhrase() { phrase = []; for (let b = 0; b < 4; b++) { const bar = []; for (let i = 0; i < 16; i++) { const hit = (i % 4 === 0) ? Math.random() < .85 : (i % 2 === 0 ? Math.random() < .5 : Math.random() < .2); bar.push(hit ? POOL[b][Math.floor(Math.random() * POOL[b].length)] : 0); } phrase.push(bar); } }
  function play(st, t) {
    const bar = Math.floor(st / 16) % 4, i = st % 16, c = CH[bar], sx = 60 / tempo / 4;
    if (i % 4 === 0) kick(t); if (intense && i % 4 === 2) kick(t);
    if (i === 4 || i === 12) noise(t, 'highpass', 1800, .28, .14, mg);
    if (i % 2 === 0 || intense) noise(t, 'highpass', 7500, i % 4 === 2 ? .09 : .045, .035, mg);
    if (i === 0 || i === 8 || i === 10) tone('triangle', mtof(c[0] - 12), t, .005, .5, sx * 3, mg, [900, 300]);
    if (i === 0) c.forEach(n => tone('sine', mtof(n + 12), t, .25, .05, sx * 14, mg));
    const m = phrase[bar][i]; if (m) { tone('sawtooth', mtof(m), t, .003, .1, .22, mg, [3200, 500]); tone('square', mtof(m) * 1.003, t, .003, .04, .18, mg, [2400, 400]); if (Math.random() < .3) tone('sawtooth', mtof(m), t + sx / 2, .003, .055, .12, mg, [3000, 500]); }
  }
  function sched() { while (next < ctx.currentTime + .15) { play(step, next); next += 60 / tempo / 4; step++; if (step % 64 === 0 && Math.random() < .6) newPhrase(); } }
  function start() { if (!ctx || timer) return; if (ctx.state === 'suspended') ctx.resume(); next = ctx.currentTime + .05; timer = setInterval(sched, 30); }
  function stop() { clearInterval(timer); timer = null; }

  /* ambient soundscapes: sea waves, wind, cicadas, birds */
  function ambient(kind) {
    amb.want = kind; if (!ctx || amb.kind === kind) return;
    const old = amb.nodes, t = ctx.currentTime; clearInterval(amb.timer); amb.timer = null;
    for (const n of old) { try { n.g.gain.cancelScheduledValues(t); n.g.gain.setTargetAtTime(0, t, .6); setTimeout(() => { try { n.stop(); } catch (e) {} }, 3000); } catch (e) {} }
    amb = { kind, want: kind, nodes: [], timer: null }; if (!kind) return;
    const layer = (type, freq, q, vol, lfoHz, depth, amHz) => {
      const s = ctx.createBufferSource(); s.buffer = nb; s.loop = true; const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = ctx.createGain(); g.gain.value = 0;
      s.connect(f); let last = f; if (amHz) { const am = ctx.createGain(); am.gain.value = .5; const o = ctx.createOscillator(); o.frequency.value = amHz; const og = ctx.createGain(); og.gain.value = .5; o.connect(og); og.connect(am.gain); o.start(); f.connect(am); last = am; s._o2 = o; }
      last.connect(g); g.connect(ambg); s.start();
      const l = ctx.createOscillator(); l.frequency.value = lfoHz; const lg = ctx.createGain(); lg.gain.value = vol * depth; l.connect(lg); lg.connect(g.gain); l.start();
      g.gain.setTargetAtTime(vol, ctx.currentTime, 1.2);
      const node = { g, stop() { s.stop(); l.stop(); if (s._o2) s._o2.stop(); } }; amb.nodes.push(node);
    };
    if (kind === 'sea') { layer('lowpass', 520, .7, .11, .11, .8); layer('bandpass', 2400, .6, .025, .09, .9); }
    if (kind === 'wind') { layer('bandpass', 380, .5, .06, .07, .9); layer('bandpass', 900, 1.2, .02, .13, .9); }
    if (kind === 'cicadas') { layer('bandpass', 5200, 6, .035, .18, .7, 38); layer('lowpass', 500, .5, .02, .05, .5); }
    if (kind === 'birds' || kind === 'cicadas' || kind === 'wind') {
      const chirp = () => { if (!fxOn || !ctx) return; const t0 = ctx.currentTime + .05, n = 2 + Math.floor(Math.random() * 4), base = 2200 + Math.random() * 1800; for (let i = 0; i < n; i++) tone('sine', base * (1 + Math.random() * .2), t0 + i * .11, .01, kind === 'birds' ? .045 : .02, .07, ambg, null, base * (1.3 + Math.random() * .4)); };
      amb.timer = setInterval(() => { if (Math.random() < (kind === 'birds' ? .55 : .2)) chirp(); }, 1600);
      if (kind === 'birds') layer('lowpass', 400, .5, .015, .05, .5);
    }
  }
  return {
    init, ambient, get on() { return on; }, get fx() { return fxOn; },
    toggle() { on = !on; store.set('music', on); if (!ctx) init(); else if (on) start(); else stop(); return on; },
    toggleFx() { fxOn = !fxOn; store.set('sfx', fxOn); if (ctx) { fxg.gain.setTargetAtTime(fxOn ? 1 : 0, ctx.currentTime, .05); ambg.gain.setTargetAtTime(fxOn ? 1 : 0, ctx.currentTime, .3); } return fxOn; },
    intense(v) { intense = v; tempo = v ? 132 : 100; },
    duck(v) { if (mg) mg.gain.setTargetAtTime(v ? .1 : .26, ctx.currentTime, .3); },
    resume() { if (ctx && ctx.state === 'suspended') ctx.resume(); },
    sfx(k) {
      if (!ctx || !fxOn) return; const t = ctx.currentTime;
      switch (k) {
        case 'click': tone('triangle', 1400, t, .001, .12, .03); break;
        case 'open': noise(t, 'bandpass', 1200, .12, .16, fxg, .8, .03); tone('sine', 660, t, .005, .06, .12, fxg, null, 990); break;
        case 'close': noise(t, 'bandpass', 900, .08, .12, fxg, .8, .02); break;
        case 'coin': { const now = Date.now(); coinN = now - coinT < 400 ? Math.min(coinN + 1, 12) : 0; coinT = now; const f = 988 * Math.pow(2, coinN / 24); tone('square', f, t, .002, .07, .06, fxg, [5000, 2000]); tone('square', f * 1.5, t + .05, .002, .06, .1, fxg, [5000, 2000]); break; }
        case 'stamp': noise(t, 'lowpass', 500, .7, .14); tone('sine', 140, t, .002, .6, .18, fxg, null, 60); noise(t + .02, 'highpass', 3000, .12, .05); break;
        case 'levelup': [[72, 0], [76, .1], [79, .2], [84, .32], [79, .5], [84, .6]].forEach(([n, d]) => { tone('square', mtof(n), t + d, .005, .1, .22, fxg, [4000, 1200]); tone('triangle', mtof(n - 12), t + d, .005, .14, .3); }); noise(t + .6, 'highpass', 6000, .15, .5); break;
        case 'confetti': for (let i = 0; i < 6; i++) tone('sine', 1800 + Math.random() * 2200, t + i * .04 + Math.random() * .03, .002, .05, .08); noise(t, 'highpass', 2500, .2, .08); break;
        case 'cheer': { const f = noise(t, 'bandpass', 1100, .25, 1.4, fxg, .7, .25); f.frequency.linearRampToValueAtTime(1500, t + 1); noise(t, 'bandpass', 2400, .1, 1.2, fxg, 1, .3); break; }
        case 'bell': [1, 2.0, 2.4, 3.0, 4.2, 5.4].forEach((m, i) => tone('sine', 330 * m, t, .002, [.3, .12, .14, .08, .05, .03][i], 2.4 - i * .3)); break;
        case 'splash': noise(t, 'lowpass', 1400, .4, .5, fxg, .7, .01); noise(t + .05, 'highpass', 3500, .15, .35); break;
        case 'sizzle': noise(t, 'highpass', 4000, .12, .9, fxg, .5, .05); for (let i = 0; i < 10; i++) noise(t + Math.random() * .8, 'highpass', 5000, .2, .015); break;
        case 'pour': for (let i = 0; i < 8; i++) tone('sine', 500 + Math.random() * 600, t + i * .07, .005, .05, .05, fxg, null, 900 + Math.random() * 500); break;
        case 'start': tone('sawtooth', 55, t, .05, .2, .7, fxg, [400, 900], 120); tone('sawtooth', 82, t + .1, .05, .12, .6, fxg, [300, 700], 150); break;
        case 'arrive': tone('square', 523, t, .005, .1, .12, fxg, [2500, 1500]); tone('square', 523, t + .18, .005, .1, .18, fxg, [2500, 1500]); break;
        case 'flip': noise(t, 'bandpass', 2600, .14, .07, fxg, 1.5); break;
        case 'baa': { const o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(330, t); o.frequency.linearRampToValueAtTime(270, t + .5); l.frequency.value = 9; lg.gain.value = 22; l.connect(lg); lg.connect(o.frequency); const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 2; o.connect(f); f.connect(g); g.connect(fxg); env(g, t, .04, .28, .5); o.start(t); l.start(t); o.stop(t + .6); l.stop(t + .6); break; }
        case 'horn': tone('square', 415, t, .01, .14, .28, fxg, [2000, 1200]); tone('square', 523, t, .01, .1, .28, fxg, [2000, 1200]); break;
        case 'ding': tone('sine', 988, t, .005, .3, .5); tone('sine', 1319, t + .12, .005, .26, .6); break;
        case 'tap': tone('triangle', 700 + Math.random() * 300, t, .002, .2, .06); break;
        case 'good': tone('triangle', 1046, t, .003, .26, .15); tone('triangle', 1568, t + .06, .003, .18, .15); break;
        case 'bad': tone('square', 180, t, .005, .16, .2, fxg, [800, 200]); break;
        case 'whoosh': { const f = noise(t, 'bandpass', 300, .42, .8, fxg, 1, .2); f.frequency.exponentialRampToValueAtTime(3000, t + .8); break; }
        case 'snap': noise(t, 'highpass', 2500, .45, .08); tone('square', 2200, t, .002, .08, .05); noise(t + .09, 'highpass', 3500, .2, .05); break;
        case 'win': [0, 4, 7, 12].forEach((n, i) => tone('triangle', mtof(72 + n), t + i * .11, .005, .3, .3)); break;
        case 'lose': [7, 4, 0, -5].forEach((n, i) => tone('triangle', mtof(64 + n), t + i * .14, .005, .26, .3)); break;
        case 'beep': tone('square', 880, t, .005, .16, .1); break;
        case 'go': tone('square', 1320, t, .005, .2, .25); break;
        case 'engine': tone('sawtooth', 90 + Math.random() * 30, t, .005, .07, .1, fxg, [600, 200]); break;
      }
    }
  };
})();
