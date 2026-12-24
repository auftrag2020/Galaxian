'use strict';
// ---- Ads ----
// The Coin Shop pays for watching one of these. They are little trailers for the other four games in this
// repository, built from real screenshots in ads/. There is no ad network: nothing is loaded from the internet
// and nothing is counted or sent anywhere.
const ADS = {
  nebula: { name: 'Nebula Swarm', song: 'glitch', color: '#ffe14a', ink: '#141005', bg: '#05060f', font: '700 1em/1.15 monospace', tall: true, shots: ['They came back.', 'They dive. You shoot.', 'Save up. Upgrade your ship.', 'How many waves can you last?'], end: 'The arcade space shooter' },
  lodge: { name: 'Lucky Lodge', song: 'lodge', color: '#6ccf5a', ink: '#0c2408', bg: '#3a2a6a', font: '900 1em/1.1 Overlock, sans-serif', tall: true, shots: ['Your first hotel is waiting.', 'Six hotels, from the harbour...', '...to the middle of the big city...', '...to the northern lights.'], end: 'The idle hotel game' },
  iron: { name: 'Iron Circle', song: 'tank', color: '#c6f35a', ink: '#141d05', bg: '#0b171a', font: '900 1em/1.05 Arial, sans-serif', shots: ['24 tanks drop in.', 'Grab the crates. Watch your back.', 'The circle is closing.', 'One tank drives out.'], end: 'The tank battle royale' },
  ember: { name: 'Emberwing', song: 'moth', color: '#ffab4a', ink: '#2b1405', bg: '#150d1c', font: '400 1em/1.05 Germania, serif', shots: ['One small moth. One burning match.', 'A kingdom with no light.', 'Bosses who do not play fair.', 'And something quiet in the dark.'], end: 'A story adventure in two parts' },
};
const Ad = {
  LEN: 15, on: false, last: '',
  // Plays one ad. `prize` is the text of the button at the end, `paid` runs only if it was watched to the end, `left` if it was closed early.
  show(prize, paid, left, id) {
    if (this.on) return; const A = ADS[id = id || pick(Object.keys(ADS).filter(k => k !== this.last))]; Object.assign(this, { on: true, last: id, A, t: 0, i: -1, hold: false, done: false, prize, paid, left, was: Snd.song() });
    const o = this.o = el('div', A.tall ? 'tall' : ''); o.id = 'ad'; o.style.cssText = `--c:${A.color};--ink:${A.ink};--bg:${A.bg}`; const src = i => `ads/${id}${i}.webp`;
    this.pics = [1, 2, 3, 4].map(i => { const m = el('img'); m.src = src(i); m.alt = ''; o.append(m); return m; }); this.say = el('h2'); this.say.style.font = A.font.replace('1em', 'var(--fs)');
    const card = this.card = el('div', 'endcard', `<img src="${src('')}" alt=""><div><h1>${A.name}</h1><p>${A.end}</p><p>Free, from the makers of Last Daylight</p></div>`); card.querySelector('h1').style.font = this.say.style.font; card.hidden = true;
    this.tag = el('p', 'tag', `Ad <b>${A.name}</b>`); this.x = btn('', () => this.back(), 'count'); this.bar = el('i', 'bar'); this.ask = el('div', 'ask'); this.ask.hidden = true;
    const q = el('div'); q.append(el('h3', '', 'Stop watching?'), el('p', '', 'You only get the coins if you watch to the end.')); const a = el('div', 'acts2'); a.append(btn('Keep watching', () => this.back(), 'main'), btn('Stop, no coins', () => this.end(false))); q.append(a); this.ask.append(q);
    o.append(this.say, card, this.tag, this.x, this.bar, this.ask); document.body.append(o); Snd.music(A.song); this.tick(0);
    let was = performance.now(); const run = now => { if (this.o !== o) return; requestAnimationFrame(run); const dt = Math.min(0.1, Math.max(0, (now - was) / 1000)); was = now; this.tick(dt); }; requestAnimationFrame(run); // stands still while the app is in the background
  },
  tick(dt) {
    if (this.hold || this.done) return; this.t += dt; const i = Math.min(4, Math.floor(this.t / 3));
    if (i !== this.i) { this.i = i; this.pics.forEach((m, k) => m.classList.toggle('on', k === Math.min(i, 3))); this.o.classList.toggle('over', i > 3); this.card.hidden = i < 4; this.say.hidden = i > 3; if (i < 4) { this.say.textContent = this.A.shots[i]; this.say.style.animation = 'none'; void this.say.offsetWidth; this.say.style.animation = ''; } }
    if (this.t >= this.LEN) { this.done = true; this.x.textContent = this.prize; this.x.className = 'main'; this.bar.style.transform = ''; Snd.play('level'); return; }
    const n = Math.ceil(this.LEN - this.t); if (n !== this.n) { this.n = n; this.x.textContent = `Coins in ${n}  ✕`; } this.bar.style.transform = `scaleX(${this.t / this.LEN})`;
  },
  // The corner button and the phone's back button: collect when it is over, otherwise ask first.
  back() { if (this.done) this.end(true); else { this.hold = !this.hold; this.ask.hidden = !this.hold; } },
  end(ok) { if (!this.on) return; this.on = false; this.o.remove(); this.o = null; this.n = 0; Snd.music(this.was); (ok ? this.paid : this.left)(); },
};
