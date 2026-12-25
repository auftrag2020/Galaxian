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
    swing: t => noise(fx, t, 0.14, 0.3, 1500, 1.1, 'bandpass', 600),
    heavy: t => { noise(fx, t, 0.26, 0.45, 700, 0.9, 'bandpass', 220); tone(fx, 'sine', 160, 70, t, 0.22, 0.25); },
    hit: t => { noise(fx, t, 0.09, 0.6, 900, 0.8); tone(fx, 'triangle', 240, 80, t, 0.12, 0.5); },
    crit: t => { noise(fx, t, 0.12, 0.7, 1400, 0.8); tone(fx, 'triangle', 420, 90, t, 0.18, 0.5); },
    block: t => { tone(fx, 'square', 1300, 1180, t, 0.12, 0.14); tone(fx, 'triangle', 2100, 2000, t, 0.25, 0.25); },
    kill: t => { noise(fx, t, 0.3, 0.5, 700, 0.7, 'lowpass', 120); tone(fx, 'triangle', 330, 60, t, 0.25, 0.25); },
    hurt: t => { tone(fx, 'sawtooth', 300, 70, t, 0.25, 0.35); noise(fx, t, 0.2, 0.5, 400, 0.8); },
    jump: t => tone(fx, 'sine', 240, 420, t, 0.12, 0.18),
    roll: t => noise(fx, t, 0.24, 0.4, 420, 0.9, 'bandpass', 1500),
    land: t => noise(fx, t, 0.08, 0.2, 240, 0.8, 'lowpass'),
    bow: t => { tone(fx, 'triangle', 420, 150, t, 0.12, 0.35); noise(fx, t, 0.12, 0.2, 2600, 0.8); },
    bolt: t => { tone(fx, 'sine', 780, 300, t, 0.24, 0.25); tone(fx, 'triangle', 1170, 500, t, 0.2, 0.12); },
    skill: t => { tone(fx, 'sawtooth', 180, 620, t, 0.28, 0.16); noise(fx, t, 0.35, 0.4, 700, 0.7, 'bandpass', 2400); },
    drink: t => [0, 4, 7, 12].forEach((n, i) => tone(fx, 'sine', hz(69 + n), hz(69 + n), t + i * 0.07, 0.35, 0.22)),
    coin: t => { tone(fx, 'square', 1320, 1320, t, 0.05, 0.06); tone(fx, 'square', 1760, 1760, t + 0.05, 0.14, 0.07); },
    buy: t => [0, 7, 12].forEach((n, i) => tone(fx, 'triangle', hz(76 + n), hz(76 + n), t + i * 0.06, 0.25, 0.22)),
    forge: t => [0, 0.16, 0.32].forEach(d => { tone(fx, 'square', 900, 860, t + d, 0.12, 0.12); noise(fx, t + d, 0.08, 0.5, 2200, 0.9); }),
    no: t => { tone(fx, 'triangle', 220, 200, t, 0.1, 0.22); tone(fx, 'triangle', 165, 150, t + 0.1, 0.16, 0.22); },
    level: t => [0, 4, 7, 12, 16, 19].forEach((n, i) => tone(fx, 'triangle', hz(64 + n), hz(64 + n), t + i * 0.08, 0.7, 0.22)),
    light: t => [0, 7, 12, 16, 19, 24].forEach((n, i) => tone(fx, 'sine', hz(57 + n), hz(57 + n), t + i * 0.12, 1.4, 0.2)),
    boom: t => { noise(fx, t, 0.5, 0.9, 300, 0.6, 'lowpass', 50); tone(fx, 'sine', 110, 32, t, 0.45, 0.7); },
    roar: t => { tone(fx, 'sawtooth', 120, 50, t, 0.9, 0.42, 0.06); tone(fx, 'square', 88, 44, t, 0.9, 0.18, 0.06); noise(fx, t, 0.9, 0.4, 420, 0.6, 'lowpass', 160); },
    warn: t => { tone(fx, 'triangle', 740, 740, t, 0.08, 0.14); tone(fx, 'triangle', 988, 988, t + 0.08, 0.1, 0.14); },
    laser: t => tone(fx, 'square', 1250, 320, t, 0.09, 0.06),
    beam: t => { tone(fx, 'sawtooth', 900, 90, t, 0.45, 0.3); tone(fx, 'square', 1350, 140, t, 0.35, 0.12); noise(fx, t, 0.35, 0.4, 1400, 0.6, 'lowpass', 200); },
    glitch: t => [880, 330, 1320, 220, 660].forEach((f, i) => tone(fx, 'square', f, f, t + i * 0.035, 0.035, 0.09)),
    quack: t => { tone(fx, 'sawtooth', 520, 300, t, 0.09, 0.2); tone(fx, 'square', 470, 250, t + 0.1, 0.13, 0.16); },
    bonk: t => { tone(fx, 'triangle', 420, 130, t, 0.13, 0.4); noise(fx, t, 0.06, 0.3, 900, 0.8); },
    gold: t => [0, 4, 7, 12, 7, 12, 16].forEach((n, i) => tone(fx, 'square', hz(72 + n), hz(72 + n), t + i * 0.07, 0.12, 0.1)),
    shoot: t => tone(fx, 'square', 460, 180, t, 0.13, 0.1),
    shatter: t => { noise(fx, t, 0.7, 0.8, 3200, 0.5, 'highpass', 900); [24, 19, 15, 10].forEach((n, i) => tone(fx, 'triangle', hz(66 + n), hz(60 + n), t + i * 0.05, 0.6, 0.14)); },
    chest: t => [0, 5, 9, 12].forEach((n, i) => tone(fx, 'triangle', hz(67 + n), hz(67 + n), t + i * 0.09, 0.5, 0.22)),
    ui: t => tone(fx, 'triangle', 620, 740, t, 0.06, 0.15),
    text: t => tone(fx, 'sine', 440 + Math.random() * 60, 420, t, 0.03, 0.05),
    pen: t => noise(fx, t, 0.035, 0.1, 3800, 2.2),
    page: t => { noise(fx, t, 0.3, 0.45, 1200, 0.6, 'bandpass', 4200); noise(fx, t + 0.16, 0.12, 0.25, 700, 0.8); },
    cannon: t => { noise(fx, t, 0.16, 0.4, 420, 0.7, 'lowpass', 90); tone(fx, 'triangle', 190, 60, t, 0.14, 0.32); },
    dead: t => [0, -3, -7, -12].forEach((n, i) => tone(fx, 'triangle', hz(60 + n), hz(60 + n), t + i * 0.22, 0.8, 0.3)),
  };
  // Songs: a chord loop, an arpeggio shape and a fixed tune picked with a seed.
  const SONGS = {
    title:   { bpm: 76, root: 50, chords: [[0, 4, 7, 12], [-3, 0, 4, 9], [-7, -3, 0, 5], [-5, -1, 2, 7]], seed: 14, lead: 'triangle', arp: 'sine', dens: 0.4 },
    town:    { bpm: 92, root: 53, chords: [[0, 4, 7, 12], [-7, -3, 0, 5], [-3, 0, 4, 9], [-5, -1, 2, 7]], seed: 31, lead: 'triangle', arp: 'triangle', dens: 0.52 },
    meadow:  { bpm: 88, root: 50, chords: [[0, 4, 7, 11], [-3, 0, 4, 9], [-7, -3, 0, 5], [-2, 2, 5, 10]], seed: 52, lead: 'triangle', arp: 'triangle', dens: 0.42, drum: 1 },
    desert:  { bpm: 96, root: 48, chords: [[0, 4, 7, 12], [1, 5, 8, 13], [0, 4, 7, 10], [-2, 1, 5, 10]], seed: 66, lead: 'triangle', arp: 'sine', dens: 0.46, drum: 1 },
    frost:   { bpm: 64, root: 57, chords: [[0, 3, 7, 14], [-4, 0, 3, 10], [-7, -2, 0, 7], [-5, 0, 2, 7]], seed: 97, lead: 'sine', arp: 'sine', dens: 0.36 },
    forge:   { bpm: 108, root: 43, chords: [[0, 3, 7, 12], [0, 3, 8, 12], [-2, 2, 5, 10], [-4, 0, 3, 8]], seed: 118, lead: 'square', arp: 'triangle', dens: 0.4, drum: 2 },
    citadel: { bpm: 84, root: 46, chords: [[0, 3, 7, 12], [-4, 0, 3, 7], [1, 5, 8, 12], [-5, -1, 2, 7]], seed: 140, lead: 'triangle', arp: 'sine', dens: 0.42, drum: 1 },
    boss:    { bpm: 144, root: 45, chords: [[0, 3, 7, 12], [-4, 0, 3, 8], [-2, 2, 5, 10], [-5, -1, 2, 7]], seed: 223, lead: 'sawtooth', arp: 'square', dens: 0.6, drum: 2 },
    final:   { bpm: 156, root: 43, chords: [[0, 3, 7, 12], [1, 5, 8, 13], [-4, 0, 3, 8], [-1, 2, 5, 11]], seed: 341, lead: 'sawtooth', arp: 'square', dens: 0.65, drum: 2 },
    glitch:  { bpm: 118, root: 48, chords: [[0, 4, 7, 11], [-4, 0, 3, 8], [-7, -3, 0, 5], [-2, 1, 5, 10]], seed: 512, lead: 'square', arp: 'square', dens: 0.46, drum: 1 },
    hive:    { bpm: 100, root: 45, chords: [[0, 3, 7, 10], [1, 5, 8, 12], [-4, 0, 3, 7], [-2, 1, 5, 8]], seed: 588, lead: 'triangle', arp: 'square', dens: 0.44, drum: 2 },
    null:    { bpm: 90, root: 50, chords: [[0, 3, 7, 14], [-4, 0, 3, 10], [-7, -4, 0, 5], [-5, -2, 2, 7]], seed: 640, lead: 'square', arp: 'sine', dens: 0.4, drum: 1 },
    siege:   { bpm: 138, root: 47, chords: [[0, 3, 7, 12], [-2, 2, 5, 10], [-4, 0, 3, 8], [-2, 2, 5, 9]], seed: 701, lead: 'square', arp: 'triangle', dens: 0.6, drum: 2 },
    fair:    { bpm: 126, root: 55, chords: [[0, 4, 7, 12], [-3, 0, 4, 9], [-7, -3, 0, 5], [-5, -1, 2, 7]], seed: 777, lead: 'square', arp: 'triangle', dens: 0.62, drum: 1 },
    moth:    { bpm: 82, root: 45, chords: [[0, 3, 7, 14], [-4, 0, 3, 7], [-2, 2, 5, 10], [-5, -2, 2, 7]], seed: 811, lead: 'triangle', arp: 'sine', dens: 0.44, drum: 1 },
    tank:    { bpm: 128, root: 41, chords: [[0, 3, 7, 12], [-2, 1, 5, 10], [-4, 0, 3, 8], [-5, -1, 2, 7]], seed: 845, lead: 'square', arp: 'square', dens: 0.42, drum: 2 },
    lodge:   { bpm: 134, root: 53, chords: [[0, 4, 7, 9], [-3, 1, 4, 7], [2, 5, 9, 12], [-5, -1, 2, 5]], seed: 872, lead: 'triangle', arp: 'triangle', dens: 0.6, drum: 1 },
    blank:   { bpm: 60, root: 52, chords: [[0, 4, 7, 14], [-3, 0, 4, 11], [-7, -3, 0, 7], [-5, 0, 2, 7]], seed: 903, lead: 'sine', arp: 'sine', dens: 0.26 },
    narr:    { bpm: 148, root: 46, chords: [[0, 3, 7, 11], [-4, 0, 3, 8], [1, 5, 8, 13], [-1, 2, 5, 11]], seed: 931, lead: 'sawtooth', arp: 'triangle', dens: 0.62, drum: 2 },
    flip:    { bpm: 168, root: 55, chords: [[0, 4, 7, 12], [2, 5, 9, 14], [-3, 0, 4, 9], [-1, 2, 7, 11]], seed: 966, lead: 'square', arp: 'square', dens: 0.66, drum: 2 },
    noon:    { bpm: 70, root: 52, chords: [[0, 4, 8, 12], [0, 3, 7, 11], [1, 5, 8, 12], [-1, 3, 7, 10]], seed: 1012, lead: 'triangle', arp: 'sine', dens: 0.34 },
    far:     { bpm: 76, root: 45, chords: [[0, 7, 10, 15], [-4, 3, 8, 12], [-2, 5, 10, 14], [3, 7, 12, 15]], seed: 1131, lead: 'sine', arp: 'triangle', dens: 0.36 },
    roll:    { bpm: 124, root: 50, chords: [[0, 4, 7, 11], [5, 9, 12, 16], [2, 5, 9, 14], [7, 11, 14, 17]], seed: 1152, lead: 'triangle', arp: 'square', dens: 0.62, drum: 1 },
    hunt:    { bpm: 84, root: 47, chords: [[0, 3, 7, 12], [0, 3, 8, 12], [-2, 2, 5, 10], [-1, 3, 6, 11]], seed: 1173, lead: 'triangle', arp: 'sine', dens: 0.22 },
    lawn:    { bpm: 104, root: 50, chords: [[0, 3, 7, 10], [5, 8, 12, 15], [-2, 2, 5, 10], [-5, -1, 2, 7]], seed: 1311, lead: 'square', arp: 'triangle', dens: 0.46, drum: 1 },
    nightlawn: { bpm: 92, root: 47, chords: [[0, 3, 7, 12], [1, 5, 8, 12], [-4, 0, 3, 7], [-5, -1, 2, 7]], seed: 1342, lead: 'triangle', arp: 'square', dens: 0.42, drum: 1 },
    van:     { bpm: 140, root: 52, chords: [[0, 4, 7, 12], [-3, 0, 4, 9], [1, 5, 8, 13], [-5, -1, 2, 7]], seed: 1377, lead: 'square', arp: 'square', dens: 0.62, drum: 2 },
    party:   { bpm: 132, root: 45, chords: [[0, 4, 7, 12], [-3, 0, 4, 9], [5, 9, 12, 17], [7, 11, 14, 19]], seed: 1194, lead: 'sawtooth', arp: 'square', dens: 0.58, drum: 2 },
    dusk:    { bpm: 58, root: 48, chords: [[0, 3, 7, 14], [-4, 0, 3, 7], [-7, -4, 0, 5], [-5, -2, 2, 7]], seed: 1040, lead: 'sine', arp: 'sine', dens: 0.3 },
    villain: { bpm: 112, root: 40, chords: [[0, 3, 7, 12], [-4, 0, 3, 8], [-7, -4, 0, 5], [-1, 2, 6, 11]], seed: 1077, lead: 'sawtooth', arp: 'triangle', dens: 0.42, drum: 2 },
    dawn:    { bpm: 72, root: 55, chords: [[0, 4, 7, 14], [-7, -3, 0, 7], [-3, 0, 4, 9], [-5, 0, 2, 7]], seed: 402, lead: 'sine', arp: 'triangle', dens: 0.48 },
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
    note(m, dur = 0.8, vol = 0.2) { if (ac && Opt.sound) { tone(fx, 'triangle', hz(m), hz(m), ac.currentTime, dur, vol, 0.01); tone(fx, 'sine', hz(m + 12), hz(m + 12), ac.currentTime, dur * 0.7, vol * 0.4, 0.01); } },
    song: () => song,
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
