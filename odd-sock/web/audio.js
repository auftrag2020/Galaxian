'use strict';
// Music and sound effects, all made in the browser. Each world has its own tune; chases play theirs faster.
const Sound = (() => {
  let ac, master, mus, sfx, noise, vacG, timer, song = null, step = 0, next = 0; const opt = { music: true, sfx: true };
  // Melody and bass are semitones above the root, one character per eighth note: 0-9, a=10 ... o=24, . rest, - hold
  const SONGS = [
    { bpm: 112, root: 57, lead: 'triangle', swing: .12, mel: '0.47.4.0' + '2.59.5.2' + '4.7c.7.4' + 'b-9-7---' + '0.47.4.9' + 'c.9.7.5.' + '4.2.b.7.' + '0---....', bass: '0...7...' + '2...9...' + '4...7...' + '7...2...' + '0...7...' + '5...0...' + '7...2...' + '0...7...' },
    { bpm: 100, root: 60, lead: 'sine', swing: .16, mel: 'c-b-7-4-' + '9-7-4-..' + '5-7-9-c-' + 'b---7---' + 'c-e-c-9-' + '7-9-7-4-' + '5-4-2-b-' + '0---....', bass: '0.7.4.7.' + '9.4.0.4.' + '5.0.9.0.' + '7.2.b.2.' + '0.7.4.7.' + '9.4.0.4.' + '5.0.7.2.' + '0.7.0...' },
    { bpm: 126, root: 55, lead: 'square', swing: .18, mel: '0.3.5.67' + '..7.5.3.' + '0.3.5.67' + 'a---7---' + 'c.a.7.5.' + '6.5.3.0.' + '3.5.3.0.' + '0-......', bass: '0.0.7.a.' + '0.0.7.a.' + '5.5.0.3.' + '5.5.0.3.' + '0.0.7.a.' + '0.0.7.a.' + '7.7.5.5.' + '0.0.7.a.' },
    { bpm: 118, root: 62, lead: 'triangle', swing: 0, mel: '7-9-c---' + 'e-c-9-7-' + '4-7-9---' + '7---....' + '7-9-c-e-' + 'g---e-c-' + '9-c-9-7-' + 'c---....', bass: '0.4.7.4.' + '9.0.4.0.' + '5.9.0.9.' + '7.b.2.b.' + '0.4.7.4.' + '9.0.4.0.' + '5.9.7.b.' + '0.7.0...' },
    { bpm: 92, root: 57, lead: 'sine', swing: .1, mel: '0---3-7-' + '8---7---' + '5-3-2-3-' + '7---....' + 'c---b-8-' + '7---5-3-' + '2-3-5-2-' + '0---....', bass: '0...7...' + '8...3...' + '5...0...' + '7...2...' + '0...7...' + '8...3...' + '7...b...' + '0...7...' },
    { bpm: 132, root: 62, lead: 'square', swing: 0, mel: '0.0.3.5.' + '7-..5.3.' + '5.5.8.7.' + '5---3---' + '7.7.a.c.' + 'f---e.c.' + 'a.8.7.5.' + '7---....', bass: '0.0.0.7.' + '0.0.0.7.' + '5.5.5.0.' + '3.3.3.a.' + '0.0.0.7.' + '8.8.8.3.' + '5.5.7.7.' + '0.0.7.7.' },
  ];
  const val = ch => ch >= '0' && ch <= '9' ? +ch : ch.charCodeAt(0) - 87, hz = n => 440 * Math.pow(2, (n - 69) / 12);
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A(); master = ac.createDynamicsCompressor(); master.connect(ac.destination);
    mus = ac.createGain(); sfx = ac.createGain(); mus.connect(master); sfx.connect(master); volumes();
    const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; noise = b;
    const n = ac.createBufferSource(); n.buffer = b; n.loop = true; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = .8; vacG = ac.createGain(); vacG.gain.value = 0; n.connect(f); f.connect(vacG); const hum = ac.createOscillator(); hum.type = 'sawtooth'; hum.frequency.value = 92; const hg = ac.createGain(); hg.gain.value = .35; hum.connect(hg); hg.connect(vacG); vacG.connect(sfx); n.start(); hum.start();
    timer = setInterval(tick, 40);
  }
  function volumes() { if (!ac) return; mus.gain.setTargetAtTime(opt.music ? .34 : 0, ac.currentTime, .05); sfx.gain.setTargetAtTime(opt.sfx ? .6 : 0, ac.currentTime, .02); }
  function tone(out, type, f0, f1, t, len, v, atk = .005) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + atk); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .02); }
  function hiss(out, freq, t, len, v, type = 'highpass') { const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = noise; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + len); n.connect(f); f.connect(g); g.connect(out); n.start(t, Math.random() * .5, len + .02); }
  function tick() {
    if (!song || !ac || ac.state !== 'running') return;
    if (next < ac.currentTime - .3) next = ac.currentTime + .05;
    while (next < ac.currentTime + .16) {
      const s = song, e = 30 / (s.bpm * s.rate), i = step % s.mel.length, t = next + (i % 2 ? e * s.swing : 0), m = s.mel[i], b = s.bass[i % s.bass.length], round = Math.floor(step / s.mel.length) % 4;
      if (m !== '.' && m !== '-') { let n = 1; while (s.mel[i + n] === '-') n++; const f = hz(s.root + 12 + val(m)); if (round !== 3) tone(mus, s.lead, f, f, t, e * n * 1.1, s.lead === 'square' ? .1 : .26); if (round % 2) tone(mus, 'sine', f * 2, f * 2, t, e * n * .7, .07); }
      if (b !== '.' && b !== '-') { const v = val(b), f = hz(s.root - 12 + (v > 7 ? v - 12 : v)); tone(mus, 'triangle', f, f, t, e * 1.7, .4); if (round) for (const q of [12, 19]) tone(mus, 'sine', f * Math.pow(2, q / 12), f * Math.pow(2, q / 12), t + e, e * .8, .05); }
      if (i % 8 === 0 || (s.rate > 1 && i % 4 === 0)) tone(mus, 'sine', 130, 45, t, .16, .5); if (i % 8 === 4) hiss(mus, 1500, t, .12, .2); if (i % 2 || s.rate > 1) hiss(mus, 7500, t, .035, .1);
      step++; next += e;
    }
  }
  const FX = {
    jump: t => tone(sfx, 'triangle', 300, 620, t, .14, .4), wall: t => { tone(sfx, 'triangle', 380, 760, t, .13, .4); hiss(sfx, 2500, t, .05, .2); },
    land: t => hiss(sfx, 420, t, .08, .35, 'lowpass'), dash: t => { hiss(sfx, 1800, t, .2, .4, 'bandpass'); tone(sfx, 'sawtooth', 900, 200, t, .16, .16); },
    puff: t => hiss(sfx, 700, t, .25, .22, 'lowpass'), swap: t => { tone(sfx, 'square', 330, 660, t, .07, .16); tone(sfx, 'square', 495, 247, t + .07, .09, .16); }, noswap: t => tone(sfx, 'square', 140, 110, t, .12, .2),
    spring: t => { tone(sfx, 'sine', 180, 900, t, .28, .5); tone(sfx, 'triangle', 360, 1300, t + .03, .2, .2); }, stomp: t => { tone(sfx, 'square', 420, 120, t, .12, .25); hiss(sfx, 900, t, .08, .3); }, zap: t => { for (let i = 0; i < 4; i++) tone(sfx, 'sawtooth', 900 + i * 260, 300, t + i * .025, .05, .2); },
    foam: t => tone(sfx, 'sine', 700, 1300, t, .06, .2), ball: t => { tone(sfx, 'triangle', 880, 1760, t, .12, .35); hiss(sfx, 5000, t, .08, .2); }, key: t => [0, 4, 7].forEach((n, i) => tone(sfx, 'triangle', hz(79 + n), hz(79 + n), t + i * .06, .14, .35)),
    check: t => [0, 5, 9].forEach((n, i) => tone(sfx, 'sine', hz(72 + n), hz(72 + n), t + i * .08, .22, .4)), button: t => tone(sfx, 'sine', 1180, 1580, t, .08, .25), spool: t => [0, 4, 7, 12, 16].forEach((n, i) => tone(sfx, 'triangle', hz(76 + n), hz(76 + n), t + i * .055, .2, .32)),
    die: t => { tone(sfx, 'triangle', 520, 90, t, .32, .5); hiss(sfx, 1200, t, .15, .3); }, hurt: t => tone(sfx, 'square', 300, 120, t, .16, .3), win: t => [0, 4, 7, 12, 7, 12, 16].forEach((n, i) => tone(sfx, 'triangle', hz(67 + n), hz(67 + n), t + i * .1, .28, .4)), tap: t => tone(sfx, 'triangle', 520, 700, t, .05, .25),
    gain: t => [0, 7, 12, 16, 19, 24].forEach((n, i) => tone(sfx, 'sine', hz(60 + n), hz(60 + n), t + i * .12, .6, .35)),
  };
  return {
    opt, init, volumes,
    play(k) { if (ac && ac.state === 'running' && opt.sfx && FX[k]) FX[k](ac.currentTime); },
    music(i, rate = 1) { const s = i === null ? null : SONGS[i]; if (s && song && song.i === i && song.rate === rate) return; song = s && Object.assign({ i, rate }, s); step = 0; if (ac) next = ac.currentTime + .1; },
    vac(v) { if (vacG) vacG.gain.setTargetAtTime(v, ac.currentTime, .1); },
    sleep(q) { if (ac) q ? ac.suspend() : ac.resume(); },
  };
})();
