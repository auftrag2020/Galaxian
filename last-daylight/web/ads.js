'use strict';
// ---- Ads ----
// The Coin Shop pays for watching one of these. They are little trailers for the other four games in this
// repository, cut from real gameplay (ads/*.webm, 15 seconds each). There is no ad network: nothing is loaded
// from the internet and nothing is counted or sent anywhere. If a phone can't play the video, stills are shown.
// `says` are the lines on screen: [second, text]. `cuts` are the seconds where the picture changes, for the sounds.
const ADS = {
  nebula: { name: 'Nebula Swarm', song: 'glitch', color: '#ffe14a', ink: '#141005', bg: '#05060f', font: '700 1em/1.05 monospace', caps: true, cuts: [1.9, 3.9, 5.9, 8.1, 9.8], says: [[0.2, 'They came back.'], [2, 'And they brought friends.'], [4, 'Shoot. Dodge. Upgrade.'], [6.1, '31 waves until it gets mean.'], [8.2, 'Then it gets worse.'], [10, 'Can you beat the queen?']], end: 'The arcade space shooter', file: 'download/NebulaSwarm.apk', about: 'A space shooter. Shoot waves of aliens, dodge their fire and beat the queen.' },
  lodge: { name: 'Lucky Lodge', song: 'lodge', color: '#8fe36a', ink: '#0c2408', bg: '#3a2a6a', font: '900 1em/1.05 Overlock, sans-serif', cuts: [3.5, 5.2, 7.4, 9.1], says: [[0.2, 'One room. One bed.'], [1.8, 'Now build a floor. And another.'], [3.6, 'Everybody wants to stay.'], [5.4, 'Own the big city...'], [7.5, '...the beach...'], [9.3, '...and the northern lights.']], end: 'The idle hotel game', file: 'lucky-lodge/download/LuckyLodge.apk', about: 'A hotel game. Start with one bed and build hotels all over the world.' },
  iron: { name: 'Iron Circle', song: 'tank', color: '#c6f35a', ink: '#141d05', bg: '#0b171a', font: '900 1em/1 Arial, sans-serif', caps: true, cuts: [1.9, 3.9, 5.8, 9, 10.6], says: [[0.2, '24 tanks drop in.'], [2, 'Aim. Fire. Keep moving.'], [4, 'The circle is closing.'], [6, 'Save up your super shot...'], [7.7, '...and melt everything.'], [9.2, 'One tank drives out.']], end: 'The tank battle royale', file: 'iron-circle/download/IronCircle.apk', about: 'A battle royale. 24 tanks drop in, the circle closes, and one drives out.' },
  ember: { name: 'Emberwing', song: 'moth', color: '#ffb45a', ink: '#2b1405', bg: '#150d1c', font: '400 1em/1.05 Germania, serif', cuts: [1.9, 3.6, 5.1, 7, 9.5], says: [[0.2, 'One small moth.'], [2.1, 'One very big problem.'], [3.8, 'Dash. Fly. Burn.'], [5.3, 'Bosses who do not play fair.'], [7.2, 'A light that is hungry.'], [9.7, 'And something singing in the dark.']], end: 'A story adventure in two parts', file: 'emberwing/download/Emberwing.apk', about: 'A story adventure. You are a small moth against some very big bosses.' },
};
// The link to a game's newest APK. A phone opens it in its browser, which downloads the file.
const getGame = (A, text) => { const a = el('a', 'get', text); a.href = 'https://github.com/auftrag2020/Galaxian/raw/main/' + A.file; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', `Download ${A.name}`); return a; };
const Ad = {
  LEN: 15, CARD: 12, on: false, last: '',
  // Plays one ad. `prize` is the text of the button at the end, `paid` runs only if it was watched to the end, `left` if it was closed early.
  show(prize, paid, left, id) {
    if (this.on) return; const A = ADS[id = id || pick(Object.keys(ADS).filter(k => k !== this.last))]; Object.assign(this, { on: true, last: id, A, t: 0, line: -1, cut: 0, wait: 0, still: -1, card: null, hold: false, done: false, prize, paid, left, was: Snd.song() });
    const o = this.o = el('div', A.caps ? 'caps' : ''); o.id = 'ad'; o.style.cssText = `--c:${A.color};--ink:${A.ink};--bg:${A.bg}`;
    const v = this.v = el('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.disablePictureInPicture = true; v.onerror = () => this.stills(id); v.src = `ads/${id}.webm`; const go = v.play(); if (go) go.catch(() => { /* tick tries again, and stills take over if it never starts */ });
    this.say = el('h2'); this.say.style.font = A.font.replace('1em', 'var(--fs)'); this.tag = el('p', 'tag', `Ad <b>${A.name}</b>`); this.x = btn('', () => this.back(), 'count'); this.bar = el('i', 'bar'); this.ask = el('div', 'ask'); this.ask.hidden = true;
    const q = el('div'); q.append(el('h3', '', 'Stop watching?'), el('p', '', 'You only get the coins if you watch to the end.')); const a = el('div', 'acts2'); a.append(btn('Keep watching', () => this.back(), 'main'), btn('Stop, no coins', () => this.end(false))); q.append(a); this.ask.append(q);
    o.append(v, el('div', 'shade'), this.say, this.tag, this.x, this.bar, this.ask); document.body.append(o); Snd.music(A.song); this.tick(0);
    let was = performance.now(); const run = now => { if (this.o !== o) return; requestAnimationFrame(run); const dt = Math.min(0.1, Math.max(0, (now - was) / 1000)); was = now; this.tick(dt); }; requestAnimationFrame(run); // stands still while the app is in the background
  },
  stills(id) { if (!this.v) return; this.v.remove(); this.v = null; this.pics = [1, 2, 3, 4].map(i => { const m = el('img', 'still'); m.src = `ads/${id}${i}.webp`; m.alt = ''; this.o.prepend(m); return m; }); },
  tick(dt) {
    if (this.hold || this.done) return; const v = this.v, A = this.A;
    if (v) { const at = v.ended ? this.LEN : v.currentTime; if (at > this.t + 0.001) { this.t = Math.min(at, this.LEN); this.wait = 0; } else if (dt) { this.wait += dt; if (v.paused && !v.ended) { const go = v.play(); if (go) go.catch(() => {}); } if (this.wait > 2.5) this.stills(this.last); } } else this.t += dt; // the video is the clock
    const t = this.t; if (!this.v) { const k = Math.min(3, Math.floor(t / 3)); if (k !== this.still) { this.still = k; this.pics.forEach((m, i) => m.classList.toggle('on', i === k)); } }
    if (this.cut < A.cuts.length && t >= A.cuts[this.cut]) { this.cut++; Snd.play(this.cut % 2 ? 'heavy' : 'swing'); }
    let n = -1; A.says.forEach(([s], i) => { if (t >= s) n = i; }); if (n !== this.line && n >= 0) { this.line = n; this.say.innerHTML = A.says[n][1].split(' ').map((w, i) => `<span style="animation-delay:${i * 70}ms">${w}</span>`).join(' '); this.say.classList.toggle('alt', n % 2 > 0); }
    if (t >= this.CARD && !this.card) { this.card = el('div', 'endcard', `<img src="ads/${this.last}.webp" alt=""><div><h1>${A.name}</h1><p>${A.end}</p><p>Free, from the makers of Last Daylight</p></div>`); this.card.lastChild.append(getGame(A, `Download ${A.name}`)); this.card.querySelector('h1').style.font = this.say.style.font; this.say.hidden = true; this.o.classList.add('over'); this.o.insertBefore(this.card, this.tag); Snd.play('boom'); }
    if (t >= this.LEN) { this.done = true; this.x.textContent = this.prize; this.x.className = 'main'; this.bar.style.transform = ''; Snd.play('level'); return; }
    const left = Math.ceil(this.LEN - t); if (left !== this.n) { this.n = left; this.x.textContent = `Coins in ${left}  ✕`; } this.bar.style.transform = `scaleX(${t / this.LEN})`;
  },
  // The corner button and the phone's back button: collect when it is over, otherwise ask first.
  back() { if (this.done) this.end(true); else { this.hold = !this.hold; this.ask.hidden = !this.hold; this.o.classList.toggle('held', this.hold); if (this.v) { if (this.hold) this.v.pause(); else { const go = this.v.play(); if (go) go.catch(() => {}); } } } },
  end(ok) { if (!this.on) return; this.on = false; if (this.v) { this.v.onerror = null; this.v.pause(); this.v.removeAttribute('src'); this.v.load(); this.v = null; } this.o.remove(); this.o = null; this.n = 0; Snd.music(this.was); (ok ? this.paid : this.left)(); },
};
