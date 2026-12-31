/* Sound: small synthesised effects for each style's move. Off until someone presses S; nothing is loaded. */
const SOUND = (() => {
  const SCORE = { // what each style plays when it leaves one slide for the next; d = length of the move in seconds
    particles: (s, d) => { s.air(0, d * .62, 300, 1500, .22); s.rain(d * .55, d * .38, 60, 2600, .05); s.thud(d * .93, 70, .18); },
    liquid: (s, d) => { s.blobs(.1, d * .7, 16, .16); s.air(.2, d * .6, 160, 480, .14); s.ring(d * .92, [523, 784, 1175], .05); },
    glass: (s, d) => { s.crash(.1, .34); s.rain(.3, d * .5, 34, 5200, .05); s.ring(d - .55, [1318, 1976, 2637], .07); },
    paper: (s, d) => { s.rustle(.3, 1.35, .26); s.thud(1.75, 95, .12); for (let i = 0; i < 4; i++) s.rustle(1.55 + i * .12, .12, .14); },
    bricks: (s, d) => { s.thud(.05, 80, .3); s.rain(.45, .5, 40, 1500, .09); s.rain(1.4, d - 1.7, 70, 2300, .10); s.click(d - .12, 1700, .22); },
    blocks: (s, d) => { s.air(0, .5, 120, 500, .2); s.thud(.32, 55, .55); s.thud(.5, 72, .3); for (let i = 0; i < 4; i++) s.thud(1.42 + i * .17, 62 + i * 9, .38); },
    light: (s, d) => { s.hum(0, d, 110, .07); s.air(.1, d * .75, 700, 3800, .12); s.ring(d * .86, [880, 1320], .05); },
    world: (s, d) => { s.engine(.2, d * .8, .10); s.air(.1, d * .8, 250, 800, .18); s.ring(d * .93, [659, 988], .05); },
    fabric: (s, d) => { s.air(.05, .6, 300, 1100, .40); s.rustle(.35, .6, .18); s.air(d * .56, .7, 1200, 260, .40); },
    balloons: (s, d) => { for (let i = 0; i < 4; i++) s.squeal(.05 + i * .09, .9, .09); s.air(d * .30, .9, 260, 900, .13); s.pop(d * .62, .16); },
    clay: (s, d) => { s.blobs(.1, .5, 6, .12); for (let i = 0; i < 5; i++) s.thud(.7 + i * .28, 130 - i * 6, .14); s.blobs(d - 1, .6, 6, .12); },
    print: (s, d) => { s.click(.05, 320, .2); s.air(.1, d * .4, 500, 160, .14); for (let i = 0; i < 3; i++) s.thud(d * (.62 + i * .1), 110, .2); },
    ascii: (s, d) => { s.rain(.05, d * .62, 90, 1900, .22); s.ring(d * .72, [1568], .05); },
    ink: (s, d) => { s.air(0, d * .7, 140, 420, .16); s.blobs(.3, d * .5, 7, .07); s.hum(.2, d * .8, 73, .05); }
  };
  function kit(X, out) {
    const len = X.sampleRate * 2, buf = X.createBuffer(1, len, X.sampleRate), D = buf.getChannelData(0); for (let i = 0; i < len; i++) D[i] = Math.random() * 2 - 1; const T = X.currentTime + .03, R = Math.random;
    const env = (t, a, peak, d, to = out) => { const g = X.createGain(); g.gain.setValueAtTime(0, T + t); g.gain.linearRampToValueAtTime(peak, T + t + a); g.gain.exponentialRampToValueAtTime(.0005, T + t + a + d); g.connect(to); return g; }, noise = (t, d, node) => { const n = X.createBufferSource(); n.buffer = buf; n.loop = true; n.connect(node); n.start(T + t, R() * 1.5); n.stop(T + t + d + .1); }, tone = (type, f, t, d, node) => { const o = X.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, T + t); o.connect(node); o.start(T + t); o.stop(T + t + d + .1); return o; };
    const s = {
      air(t, d, f0, f1, v) { const f = X.createBiquadFilter(), g = X.createGain(); f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(f0, T + t); f.frequency.exponentialRampToValueAtTime(f1, T + t + d * .55); f.frequency.exponentialRampToValueAtTime(f0, T + t + d); g.gain.setValueAtTime(0, T + t); g.gain.linearRampToValueAtTime(v, T + t + d * .5); g.gain.linearRampToValueAtTime(0, T + t + d); f.connect(g); g.connect(out); noise(t, d, f); },
      thud(t, f, v) { const g = env(t, .004, v, .32), o = tone('sine', f * 2.4, t, .34, g); o.frequency.exponentialRampToValueAtTime(f, T + t + .07); const h = X.createBiquadFilter(); h.type = 'lowpass'; h.frequency.value = 700; h.connect(env(t, .002, v * .5, .06)); noise(t, .08, h); },
      click(t, f, v) { const b = X.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 5; b.connect(env(t, .001, v, .035)); noise(t, .05, b); },
      rain(t, d, n, f, v) { for (let i = 0; i < n; i++) s.click(t + d * R(), f * (.6 + .9 * R()), v * (.4 + R())); },
      ring(t, F, v) { F.forEach((f, i) => tone('sine', f, t + i * .03, 1.3, env(t + i * .03, .005, v / (1 + i * .4), 1.2))); },
      crash(t, v) { const h = X.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = 2600; h.connect(env(t, .002, v, .5)); noise(t, .6, h); for (let i = 0; i < 22; i++) { const q = t + R() * R() * .9; tone('sine', 2200 + 5200 * R(), q, .3, env(q, .002, v * .09, .12 + .25 * R())); } },
      rustle(t, d, v) { const h = X.createBiquadFilter(); h.type = 'bandpass'; h.frequency.value = 3200; h.Q.value = .5; const g = X.createGain(); g.gain.setValueAtTime(0, T + t); for (let i = 1; i < 14; i++) g.gain.linearRampToValueAtTime(v * (.25 + .75 * R()) * Math.sin(Math.PI * i / 14), T + t + d * i / 14); g.gain.linearRampToValueAtTime(0, T + t + d); h.connect(g); g.connect(out); noise(t, d, h); },
      blobs(t, d, n, v) { for (let i = 0; i < n; i++) { const q = t + d * R(), f = 170 + 420 * R(), g = env(q, .01, v * (.5 + .5 * R()), .13), o = tone('sine', f, q, .16, g); o.frequency.exponentialRampToValueAtTime(f * (1.5 + R()), T + q + .12); } },
      squeal(t, d, v) { const g = env(t, .03, v, d), f = 620 + 380 * R(), o = tone('sawtooth', f, t, d, g); for (let i = 1; i < 12; i++) o.frequency.linearRampToValueAtTime(f * (1 - i * .045) * (.88 + .24 * R()), T + t + d * i / 12); },
      pop(t, v) { const o = tone('sine', 500, t, .09, env(t, .002, v, .07)); o.frequency.exponentialRampToValueAtTime(130, T + t + .06); },
      hum(t, d, f, v) { for (const k of [1, 1.008, 2.01]) { const g = X.createGain(); g.gain.setValueAtTime(0, T + t); g.gain.linearRampToValueAtTime(v / k, T + t + d * .4); g.gain.linearRampToValueAtTime(0, T + t + d); g.connect(out); tone('triangle', f * k, t, d, g); } },
      engine(t, d, v) { const g = X.createGain(), l = X.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 520; g.gain.setValueAtTime(0, T + t); g.gain.linearRampToValueAtTime(v, T + t + d * .35); g.gain.linearRampToValueAtTime(0, T + t + d); l.connect(g); g.connect(out); const o = tone('sawtooth', 72, t, d, l), p = tone('sawtooth', 73.4, t, d, l); for (const q of [o, p]) { q.frequency.linearRampToValueAtTime(94, T + t + d * .45); q.frequency.linearRampToValueAtTime(66, T + t + d); } }
    }; return s;
  }
  const make = (style, tell) => { let X = null, out, on = false; return { go(mv) { if (on && mv.big) (SCORE[style] || SCORE.particles)(kit(X, out), mv.dur); }, toggle() { if (!X) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; X = new A(); const c = X.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 5; out = X.createGain(); out.gain.value = .8; out.connect(c); c.connect(X.destination); } on = !on; if (on) X.resume(); tell(on); }, stop() { on = false; X?.close?.(); X = null; } }; };
  make.SCORE = SCORE; make.kit = kit; return make;
})();
