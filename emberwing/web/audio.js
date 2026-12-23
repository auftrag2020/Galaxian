'use strict';
// All sound is synthesised here, so the game ships no audio files.
const Snd = (() => {
  let ac = null, master, mus, fx, echo, noiseBuf, song = null, step = 0, next = 0, timer = 0, gain = null;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    master = ac.createDynamicsCompressor(); master.connect(ac.destination);
    fx = ac.createGain(); fx.gain.value = 0.5; fx.connect(master);
    mus = ac.createGain(); mus.gain.value = 0.34; mus.connect(master);
    echo = ac.createDelay(1); echo.delayTime.value = 0.36;
    const fb = ac.createGain(); fb.gain.value = 0.38;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1900;
    echo.connect(lp); lp.connect(fb); fb.connect(echo); lp.connect(mus);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    timer = setInterval(tick, 60);
  }
  function tone(out, type, f0, f1, t, dur, vol, atk = 0.005) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02);
    return g;
  }
  function noise(out, t, dur, vol, freq, q = 1, type = 'bandpass', f1) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; s.loop = true; f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(freq, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }
  const FX = {
    slash: t => { noise(fx, t, 0.13, 0.35, 2600, 1.2, 'bandpass', 900); },
    hit: t => { noise(fx, t, 0.09, 0.6, 900, 0.8); tone(fx, 'triangle', 260, 90, t, 0.12, 0.5); },
    clink: t => { tone(fx, 'square', 2100, 1900, t, 0.09, 0.12); tone(fx, 'triangle', 3200, 3100, t, 0.16, 0.18); },
    kill: t => { noise(fx, t, 0.28, 0.5, 700, 0.7, 'lowpass', 120); tone(fx, 'sawtooth', 220, 50, t, 0.25, 0.2); },
    hurt: t => { tone(fx, 'sawtooth', 320, 70, t, 0.3, 0.4); noise(fx, t, 0.22, 0.5, 400, 0.8); },
    jump: t => tone(fx, 'sine', 260, 430, t, 0.1, 0.16),
    wings: t => { noise(fx, t, 0.2, 0.3, 700, 1, 'bandpass', 1700); tone(fx, 'sine', 420, 760, t, 0.16, 0.16); },
    dash: t => noise(fx, t, 0.2, 0.42, 500, 0.9, 'bandpass', 2400),
    land: t => noise(fx, t, 0.07, 0.18, 240, 0.8, 'lowpass'),
    cast: t => { tone(fx, 'sawtooth', 620, 180, t, 0.25, 0.2); noise(fx, t, 0.3, 0.3, 1500, 0.8, 'bandpass', 400); },
    heal: t => [0, 4, 7, 12].forEach((n, i) => tone(fx, 'sine', hz(72 + n), hz(72 + n), t + i * 0.06, 0.35, 0.2)),
    glim: t => tone(fx, 'sine', hz(88 + pick([0, 3, 5, 7])), hz(95), t, 0.09, 0.12),
    lamp: t => [0, 7, 12, 16, 19].forEach((n, i) => tone(fx, 'triangle', hz(60 + n), hz(60 + n), t + i * 0.09, 0.8, 0.2)),
    get: t => [0, 5, 9, 12, 17].forEach((n, i) => tone(fx, 'triangle', hz(67 + n), hz(67 + n), t + i * 0.1, 0.7, 0.24)),
    boom: t => { noise(fx, t, 0.5, 0.9, 300, 0.6, 'lowpass', 50); tone(fx, 'sine', 110, 32, t, 0.45, 0.7); },
    roar: t => { tone(fx, 'sawtooth', 130, 55, t, 0.8, 0.45, 0.06); tone(fx, 'square', 92, 48, t, 0.8, 0.2, 0.06); noise(fx, t, 0.8, 0.4, 420, 0.6, 'lowpass', 160); },
    warn: t => { tone(fx, 'triangle', 880, 880, t, 0.08, 0.18); tone(fx, 'triangle', 1175, 1175, t + 0.08, 0.1, 0.18); },
    beam: t => { tone(fx, 'sawtooth', 190, 160, t, 0.4, 0.22); noise(fx, t, 0.4, 0.25, 2600, 0.6); },
    shoot: t => tone(fx, 'square', 500, 190, t, 0.13, 0.13),
    bounce: t => tone(fx, 'sine', 180, 620, t, 0.2, 0.34),
    door: t => { noise(fx, t, 0.35, 0.6, 180, 0.7, 'lowpass'); tone(fx, 'square', 70, 45, t, 0.3, 0.25); },
    ui: t => tone(fx, 'triangle', 660, 780, t, 0.06, 0.16),
    text: t => tone(fx, 'sine', 420 + Math.random() * 60, 400, t, 0.03, 0.05),
    dead: t => [0, -3, -7, -12].forEach((n, i) => tone(fx, 'triangle', hz(62 + n), hz(62 + n), t + i * 0.2, 0.7, 0.3)),
  };
  // Songs: a chord loop, an arpeggio shape and a fixed tune picked with a seed.
  const SONGS = {
    title:   { bpm: 66, root: 50, chords: [[0, 3, 7, 10], [-4, 0, 3, 7], [-2, 2, 5, 10], [-5, -1, 2, 7]], seed: 5, lead: 'triangle', arp: 'sine', dens: 0.34 },
    grove:   { bpm: 74, root: 52, chords: [[0, 3, 7, 12], [-4, 0, 3, 8], [-7, -4, 0, 5], [-2, 2, 5, 10]], seed: 11, lead: 'triangle', arp: 'triangle', dens: 0.4 },
    wick:    { bpm: 84, root: 53, chords: [[0, 4, 7, 12], [-3, 0, 4, 9], [-7, -3, 0, 5], [-5, -1, 2, 7]], seed: 23, lead: 'sine', arp: 'triangle', dens: 0.5 },
    gardens: { bpm: 70, root: 49, chords: [[0, 4, 7, 11], [2, 6, 9, 14], [-3, 1, 4, 9], [-1, 2, 6, 11]], seed: 42, lead: 'sine', arp: 'sine', dens: 0.42 },
    brass:   { bpm: 104, root: 45, chords: [[0, 3, 7, 12], [0, 3, 8, 12], [-2, 2, 5, 10], [-4, 0, 3, 8]], seed: 77, lead: 'square', arp: 'triangle', dens: 0.45, drum: 1 },
    frost:   { bpm: 62, root: 57, chords: [[0, 3, 7, 14], [-4, 0, 3, 10], [-7, -2, 0, 7], [-5, 0, 2, 7]], seed: 90, lead: 'sine', arp: 'sine', dens: 0.36 },
    lamp:    { bpm: 78, root: 48, chords: [[0, 4, 7, 11], [-4, 0, 3, 7], [1, 5, 8, 12], [-5, -1, 2, 7]], seed: 131, lead: 'triangle', arp: 'triangle', dens: 0.42 },
    choir:   { bpm: 58, root: 46, chords: [[0, 3, 7, 12], [-4, 0, 3, 7], [-7, -4, 0, 5], [-5, 0, 2, 7]], seed: 412, lead: 'triangle', arp: 'sine', dens: 0.38 },
    root:    { bpm: 50, root: 41, chords: [[0, 3, 7, 10], [1, 5, 8, 12], [-2, 1, 5, 10], [0, 3, 6, 12]], seed: 517, lead: 'sine', arp: 'sine', dens: 0.24 },
    boss:    { bpm: 142, root: 45, chords: [[0, 3, 7, 12], [-4, 0, 3, 8], [-2, 2, 5, 10], [-5, -1, 2, 7]], seed: 201, lead: 'sawtooth', arp: 'square', dens: 0.6, drum: 2 },
    final:   { bpm: 152, root: 43, chords: [[0, 3, 7, 12], [1, 5, 8, 13], [-4, 0, 3, 8], [-1, 2, 5, 11]], seed: 303, lead: 'sawtooth', arp: 'square', dens: 0.65, drum: 2 },
  };
  function tune(s) {
    if (s.tune) return s.tune;
    const r = seeded(s.seed), out = [];
    let last = 12;
    for (let bar = 0; bar < 8; bar++) for (let i = 0; i < 16; i++) {
      const src = bar >= 4 && bar < 6 ? out[(bar - 4) * 16 + i] : undefined; // the first phrase comes back
      if (src !== undefined) { out.push(src); continue; }
      const c = s.chords[bar % 4];
      if ((i % 4 === 0 ? 0.75 : i % 2 === 0 ? 0.45 : 0.06) * s.dens * 1.5 > r()) {
        const opts = c.map(n => n + 12).concat(c.map(n => n + 24));
        opts.sort((a, b) => Math.abs(a - last) - Math.abs(b - last));
        last = opts[Math.floor(r() * 3)]; out.push(last);
      } else out.push(null);
    }
    return (s.tune = out);
  }
  function tick() {
    if (!ac || !song || !Opt.music || ac.state !== 'running') { if (ac) next = Math.max(next, ac.currentTime + 0.05); return; }
    const s = SONGS[song], six = 60 / s.bpm / 4;
    if (next < ac.currentTime) next = ac.currentTime + 0.05;
    while (next < ac.currentTime + 0.18) {
      const bar = Math.floor(step / 16) % 8, i = step % 16, c = s.chords[bar % 4], t = next;
      if (i === 0) {
        c.forEach(n => tone(gain, 'sine', hz(s.root + n + 12), hz(s.root + n + 12), t, six * 17, 0.07, six * 4));
        tone(gain, 'triangle', hz(s.root + c[0] - 12), hz(s.root + c[0] - 12), t, six * 14, 0.26, 0.03);
      }
      if (s.drum) {
        if (i % 8 === 0 || (s.drum > 1 && i === 10)) tone(gain, 'sine', 130, 40, t, 0.16, 0.55);
        if (i % 8 === 4) noise(gain, t, 0.12, 0.22, 1700, 0.7);
        if (s.drum > 1 && i % 2 === 0) noise(gain, t, 0.03, 0.09, 7000, 0.8, 'highpass');
        if (s.drum > 1 && i % 4 === 2) tone(gain, 'sawtooth', hz(s.root + c[0] - 12), hz(s.root + c[0] - 12), t, six * 1.6, 0.12);
      }
      if (i % 2 === 0) {
        const n = c[[0, 1, 2, 3, 2, 1, 3, 2][(i / 2) % 8]] + 24;
        const g = tone(gain, s.arp, hz(s.root + n), hz(s.root + n), t, six * 3, s.arp === 'square' ? 0.03 : 0.065);
        g.connect(echo);
      }
      const m = tune(s)[bar * 16 + i];
      if (m !== null) { const g = tone(gain, s.lead, hz(s.root + m + 12), hz(s.root + m + 12), t, six * 5, s.lead === 'sawtooth' || s.lead === 'square' ? 0.05 : 0.13, 0.02); g.connect(echo); }
      step++; next += six;
    }
  }
  return {
    init,
    play(n) { if (ac && Opt.sound && FX[n]) FX[n](ac.currentTime); },
    music(n) {
      if (song === n) return;
      song = n; step = 0;
      if (!ac) return;
      if (gain) { const g = gain; g.gain.setTargetAtTime(0, ac.currentTime, 0.3); setTimeout(() => g.disconnect(), 2500); }
      gain = ac.createGain(); gain.gain.value = 1; gain.connect(mus);
      next = ac.currentTime + 0.25;
    },
    kick() { const n = song; init(); if (ac && !gain) { song = null; this.music(n); } },
    mute() { if (gain && ac) { gain.gain.setTargetAtTime(Opt.music ? 1 : 0, ac.currentTime, 0.05); } },
    sleep(b) { if (ac) b ? ac.suspend() : ac.resume(); },
  };
})();
