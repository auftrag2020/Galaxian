'use strict';
// The fair in Lanternhold: four small games that pay coins. Each has its own little 3D stage.

const GAMES = {
  cabinet: { name: 'Star Cabinet', gold: [600, 1200, 2000], time: 60, how: 'Drag left and right to steer. Your ship shoots by itself. You have three lives and one minute.', unit: 'points' },
  range:   { name: 'Target Range', gold: [250, 500, 800], time: 40, how: 'Tap the targets. Hits in a row are worth more, and small gold ones are worth the most. Do not hit the farmers!', unit: 'points' },
  whack:   { name: 'Whack-a-Gloomling', gold: [400, 850, 1350], time: 40, how: 'Tap the gloomlings when they pop up. Leave the hatted people alone!', unit: 'points' },
  race:    { name: 'Tusker Race', gold: [500, 1000, 1500], time: 60, how: 'Swipe left or right to change lanes, and swipe up to jump. Grab the coins. Three crashes and it is over.', unit: 'points' },
};
const MEDALS = ['Bronze', 'Silver', 'Gold'], MEDAL_COL = ['#d98a5a', '#dfe6f2', '#ffcf4a'];
const medalOf = (id, n) => GAMES[id].gold.filter(g => n >= g).length;

const Mini = {
  on: false, at: { cabinet: { x: -4.6, z: 37 }, range: { x: -13, z: 32 }, whack: { x: 13.5, z: 33 }, race: { x: 4.6, z: 37 } },
  gold() { return FAIR[packStep()]; },
  pays(id, n) { return Math.round(this.gold() * Math.min(1.4, n / GAMES[id].gold[2]) * (wears('token') ? 1.5 : 1)); },
  // ---- the stalls in town ----
  town(W) {
    const A = this.at, stand = (id, fn) => { const p = A[id], y = Math.atan2(-p.x * 0.5, 24 - p.z); fn(p.x, p.z, y); G.spots.push({ x: p.x + Math.sin(y) * 1.9, z: p.z + Math.cos(y) * 1.9, r: 2.7, label: GAMES[id].name, fn: () => { if (id === 'cabinet' && S.ended && S.c2 === 0 && S.heard) Story2.open(); else this.booth(id); }, dot: '#ff9ad0', name: GAMES[id].name }); };
    stand('cabinet', (x, z, y) => { const o = W.place([['box', [1.5, 2.6, 1.1], [0, 1.3, 0], '#2b2f6a'], ['box', [1.6, 0.5, 1.2], [0, 2.75, 0.06], '#ff3b3b'], ['box', [1.2, 0.95, 0.1], [0, 1.85, 0.54], '#0c0b20', { r: [-0.18, 0, 0] }], ['box', [1.5, 0.16, 0.6], [0, 1.12, 0.78], '#46508c', { r: [0.2, 0, 0] }], ['ball', [0.09, 1], [-0.35, 1.36, 0.8], '#ff3b3b'], ['cyl', [0.02, 0.02, 0.16, 5], [-0.35, 1.26, 0.8], '#c8d0e0'], ['cyl', [0.07, 0.07, 0.06, 8], [0.15, 1.22, 0.82], '#ffe14a', { glow: true }], ['cyl', [0.07, 0.07, 0.06, 8], [0.4, 1.22, 0.82], S.ended2 ? '#5cf2e0' : '#4a5570', S.ended2 ? { glow: true } : {}], ['box', [0.08, 2.6, 1.14], [0.76, 1.3, 0], '#ffe14a'], ['box', [0.08, 2.6, 1.14], [-0.76, 1.3, 0], '#ffe14a']], x, z, y); const s = mk(voxels(SPRITES.drone[0], 0.065, 1)); s.position.set(0, 1.95, 0.6); s.rotation.x = -0.18; o.add(s); W.addSolid(x, z, 1); W.glow(x + Math.sin(y), 2, z + Math.cos(y), '#5cf2e0', 5, 0.4); });
    const booth = (a, b, wares, seed, cloth) => (x, z, y) => { W.place(stall(a, b, wares), x, z, y); for (const k of [-1.6, 0, 1.6]) W.addSolid(x + Math.cos(y) * k, z - Math.sin(y) * k, 0.95); G.person(seed, x - Math.sin(y) * 1.1, z - Math.cos(y) * 1.1, y, cloth, {}); };
    stand('range', booth('#c4483c', '#ffe9a8', [['cyl', [0.4, 0.4, 0.08, 14], [-1.2, 1.5, 0], '#f2e6cc', { r: [1.4, 0, 0] }], ['cyl', [0.2, 0.2, 0.1, 12], [-1.2, 1.5, 0.02], '#c4483c', { r: [1.4, 0, 0] }], ['cyl', [0.4, 0.4, 0.08, 14], [1.2, 1.5, 0], '#f2e6cc', { r: [1.4, 0, 0] }], ['cyl', [0.2, 0.2, 0.1, 12], [1.2, 1.5, 0.02], '#c4483c', { r: [1.4, 0, 0] }]], 81, '#c4483c'));
    stand('whack', booth('#7a5a94', '#ffe9a8', [['ball', [0.3, 1], [-1, 1.25, 0], '#3a3358'], ['ball', [0.07, 0], [-0.9, 1.33, 0.28], '#ffcf4a', { glow: true }], ['ball', [0.07, 0], [-1.1, 1.33, 0.28], '#ffcf4a', { glow: true }], ['cyl', [0.04, 0.04, 0.7, 6], [0.9, 1.4, 0], '#6b4a2f', { r: [0, 0, 0.8] }], ['cyl', [0.2, 0.2, 0.42, 9], [1.2, 1.66, 0], '#a87850', { r: [0, 0, -0.77] }]], 92, '#7a5a94'));
    stand('race', booth('#3f8a5a', '#ffe9a8', [['tor', [0.26, 0.05, 12], [-1, 1.5, 0], '#ffcf4a'], ['box', [0.5, 0.34, 0.34], [1, 1.24, 0], '#e2bd5a']], 103, '#3f8a5a'));
    const FL = ['#c4483c', '#ffcf4a', '#3f8a5a', '#3f6fa0', '#ff9ad0']; for (const [ax, az, bx, bz] of [[-12, 27, 0, 29], [0, 29, 12, 27]]) { const f = [], n = 11, L = Math.hypot(bx - ax, bz - az); for (let i = 0; i <= n; i++) f.push(['cone', [0.26, 0.5, 3], [(i / n - 0.5) * L, 4.2 - Math.sin(i / n * Math.PI) * 0.8, 0], FL[i % 5], { r: [Math.PI, 0, 0], s: [1, 1, 0.15] }]); W.place(f, (ax + bx) / 2, (az + bz) / 2, -Math.atan2(bz - az, bx - ax)); }
    for (const [x, z] of [[-12, 27], [0, 29], [12, 27]]) { W.place([['cyl', [0.1, 0.13, 4.6, 6], [0, 2.3, 0], '#6b4a35'], ['ball', [0.2, 0], [0, 4.7, 0], '#ffe27a', { glow: true }]], x + (x ? 0 : 2.4), z); W.addSolid(x + (x ? 0 : 2.4), z, 0.3); }
  },
  // ---- the card before and after a game ----
  booth(id, r) {
    const p = UI.open('fair'), M = GAMES[id], best = S.mini[id] || 0, had = medalOf(id, best); UI.head(p, M.name); const box = el('div', 'scroll booth');
    if (r) box.append(el('p', 'score', `${r.score}`), el('p', '', `${r.isBest ? 'A new record! ' : ''}You earned <b>${r.coins.toLocaleString('en')}</b> coins${r.bonus ? `, and <b>${r.bonus.toLocaleString('en')}</b> more for your ${MEDALS[r.medal - 1].toLowerCase()} medal` : ''}.`)); else box.append(el('p', '', M.how));
    const row = el('div', 'medals'); M.gold.forEach((g, i) => { const m = el('div', had > i ? 'won' : '', `<svg viewBox="0 0 24 30"><path d="M5 0h5l3 8H8zM19 0h-5l-3 8h5z" fill="#c4483c"/><circle cx="12" cy="18" r="9.500" fill="${had > i ? MEDAL_COL[i] : '#2c3463'}"/></svg><b>${MEDALS[i]}</b><span>${g}</span>`); row.append(m); }); box.append(row); if (!r && best) box.append(el('p', '', `Your best is ${best}.`));
    if (!r) box.append(el('p', '', `A gold run pays about ${this.pays(id, M.gold[2]).toLocaleString('en')} coins. Every new medal pays extra, and all of it grows as you get further in the story.`)); p.append(box); const a = el('div', 'acts2'); a.append(btn(r ? 'Play again' : 'Play', () => { UI.close(); this.start(id); }, 'main'), btn(r ? 'Back to town' : 'Not now', () => UI.close())); p.append(a);
  },
  // ---- running a game ----
  start(id, o = {}) {
    const P = PAGES[id], story = !GAMES[id]; G.fade(story ? o.boss ? '' : P.name : o.boss ? 'PLAYER TWO WANTS TO PLAY' : GAMES[id].name, () => {
      for (const k in this) if (!MINI_KEYS.has(k)) delete this[k]; // nothing may be left over from the last game
      this.id = id; this.story = story; this.hits = 0; this.status = ''; this.shake = 0; UI.close(); UI.toastClear(); this.o = o; this.on = true; G.mode = 'mini'; Input.reset(); document.body.classList.add('mini'); this.score = 0; this.lives = !story ? 3 : id === 'flip' ? 5 : maxHearts(); this.time = story ? 1 : o.boss ? 45 : GAMES[id].time; this.t = 0; this.ready = ['blank', 'title'].includes(id) ? 0.3 : story ? 1.2 : 2.2; this.over = 0; this.streak = 0; this.px = this.dx = 0; this.keys = {}; this.items = []; this.bits = []; this.pops = []; this.ptr = null;
      const s = this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 400); this.sun = new THREE.DirectionalLight('#fff2d8', 2.6); this.sun.position.set(-4, 9, 6); this.hemi = new THREE.HemisphereLight('#e4e8ff', '#7a6a8a', 2); s.add(this.hemi, this.sun); this.g = STAGES[id]; if (this.g.pad) document.body.classList.add('pad', this.g.pad); this.g.init(this); this.cam.updateProjectionMatrix(); $('mini').hidden = false; $('miniQuit').hidden = !!o.boss; Snd.music(story ? (P ? P.song : id === 'flip' ? 'flip' : 'title') : o.boss ? 'final' : id === 'cabinet' ? 'siege' : 'fair'); this.msg(story ? { moth: o.boss ? 'Smash the word!' : '', tanks: o.boss ? 'Four of them!' : '', lodge: o.boss ? 'Serve five!' : '', flip: 'Get ready!' }[id] || '' : o.boss ? 'Beat the wave!' : 'Get ready'); this.hud();
    });
  },
  add(m, x = 0, y = 0, z = 0) { m.position.set(x, y, z); this.scene.add(m); return m; },
  msg(t) { const m = $('miniMsg'); m.textContent = t; m.style.opacity = t ? 1 : 0; },
  hud() { UI.cool(this.g.cool ? this.g.cool(this) : {}); UI.set('miniScore', this.o.boss || this.story ? '' : String(this.score)); UI.set('miniTime', this.story ? this.status || '' : Math.ceil(Math.max(0, this.time)) + ' s'); UI.set('miniLives', this.g.lives && (this.story || !this.o.boss) ? '<svg viewBox="0 0 24 24"><path d="M12 21C5 15 2 11.500 2 7.600A5.200 5.200 0 0 1 12 5.500a5.200 5.200 0 0 1 10 2.100C22 11.500 19 15 12 21z"/></svg>'.repeat(Math.max(0, this.lives)) : this.streak > 1 ? this.streak + ' in a row' : ''); },
  gain(n, x, y, z, col) { this.score = Math.max(0, this.score + n); this.pops.push({ x, y, z, t: (n > 0 ? '+' : '') + n, c: col || (n > 0 ? '#ffe27a' : '#ff7d6b'), a: 0 }); },
  burst(x, y, z, cols, n = 10, sp = 5, size = 0.2) { for (let i = 0; i < n && this.bits.length < 160; i++) { const m = mk([['box', [1, 1, 1], [0, 0, 0], pick(cols), { glow: true }]]), a = rnd(TAU), u = rnd(-0.5, 1); m.scale.setScalar(size * rnd(0.6, 1.3)); this.add(m, x, y, z); this.bits.push({ m, vx: Math.cos(a) * sp * rnd(0.3, 1), vy: u * sp, vz: Math.sin(a) * sp * rnd(0.3, 1), t: 0 }); } },
  win() { if (this.won) return; this.won = true; this.over = this.id === 'title' ? 2.6 : 2; this.msg(this.o.boss || this.id === 'blank' || PAGES[this.id].quiet ? '' : 'Page finished'); Snd.play('level'); },
  hurt() { if (this.over) return; this.lives--; this.hits++; this.shake = 0.5; Snd.play('hurt'); if (this.story) { if (this.lives <= 0) { Snd.play('dead'); if (!this.o.dream && Hard.over(Hard.DEADLY[this.id])) { this.over = 99; return; } this.g.retry(this); this.lives = maxHearts(); } return; } if (!this.o.boss && this.lives <= 0) this.time = 0; },
  spot(x, y, z) { _v.set(x, y, z).project(this.cam); return [(_v.x + 1) / 2 * innerWidth, (1 - _v.y) / 2 * innerHeight]; },
  // The thing nearest to the finger, if the finger is close enough to it.
  pickAt(px, py, list, r) { let b = null, bd = 1e9; for (const o of list) { const p = this.spot(o.m.position.x, o.m.position.y + (o.hy || 0), o.m.position.z), q = this.spot(o.m.position.x + (o.hr || 0.6), o.m.position.y + (o.hy || 0), o.m.position.z), R = Math.max(r, Math.abs(q[0] - p[0]) * 1.35), d = Math.hypot(p[0] - px, p[1] - py); if (d < R && d < bd) { bd = d; b = o; } } return b; },
  down(e) { if (this.over) return; this.ptr = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, used: false }; if (this.ready <= 0 && this.g.tap) this.g.tap(this, e.clientX, e.clientY); },
  moveTo(e) { const p = this.ptr; if (!p || p.id !== e.pointerId) return; this.dx += (e.clientX - p.x) / innerWidth; p.x = e.clientX; p.y = e.clientY; if (this.g.swipe && !p.used) { const x = p.x - p.sx, y = p.y - p.sy; if (Math.abs(x) > 26 && Math.abs(x) > Math.abs(y)) { p.used = true; this.g.swipe(this, Math.sign(x), 0); } else if (y < -26) { p.used = true; this.g.swipe(this, 0, 1); } } },
  up(e) { if (this.ptr && this.ptr.id === e.pointerId) this.ptr = null; },
  key(code, on) { this.keys[code] = on; if (on && this.g.key && this.ready <= 0 && !this.over) this.g.key(this, code); if (!on || !this.g.swipe || this.ready > 0) return; if (['ArrowLeft', 'KeyA'].includes(code)) this.g.swipe(this, -1, 0); if (['ArrowRight', 'KeyD'].includes(code)) this.g.swipe(this, 1, 0); if (['ArrowUp', 'KeyW', 'Space'].includes(code)) this.g.swipe(this, 0, 1); },
  step(dt) {
    this.t += dt; if (this.ready > 0) { this.ready -= dt; if (this.ready <= 0) { this.msg(''); Snd.play('level'); } }
    else if (!this.over) { if (!this.story) this.time -= dt; this.g.step(this, dt); if (!this.story && this.time <= 0) { this.over = 1.7; this.msg(this.o.boss ? 'STAGE CLEAR' : this.lives <= 0 ? 'Game over' : "Time's up!"); Snd.play(this.lives <= 0 && !this.o.boss ? 'dead' : 'gold'); } }
    else { this.over -= dt; if (this.over <= 0) return this.finish(); }
    if (this.g.anim) this.g.anim(this, dt); this.dx = 0; if (this.story) Tell.update(dt);
    for (const b of this.bits) { b.t += dt; b.vy -= 9 * dt; b.m.position.x += b.vx * dt; b.m.position.y += b.vy * dt; b.m.position.z += b.vz * dt; b.m.rotation.x += dt * 7; b.m.scale.multiplyScalar(1 - dt * 2.2); } this.bits = this.bits.filter(b => { if (b.t < 0.7) return true; b.m.removeFromParent(); return false; });
    this.shake = Math.max(0, (this.shake || 0) - dt * 1.6); const c = this.cam, a = innerWidth / innerHeight; if (Math.abs(c.aspect - a) > 0.01) { c.aspect = a; c.updateProjectionMatrix(); } this.g.cam(this, c, dt); if (this.shake) { c.position.x += rnd(-1, 1) * this.shake * 0.25; c.position.y += rnd(-1, 1) * this.shake * 0.25; } c.updateMatrixWorld(); this.hud(); this.draw(dt);
  },
  draw(dt) {
    const c = UI.over.getContext('2d'); c.setTransform(UI.d, 0, 0, UI.d, 0, 0); c.clearRect(0, 0, innerWidth, innerHeight); c.lineJoin = 'round'; if (this.g.bars) this.g.bars(this, c); c.textAlign = 'center';
    for (const p of this.pops) { p.a += dt; const q = this.spot(p.x, p.y + p.a * 1.6, p.z); c.globalAlpha = clamp(2 - p.a * 2.4, 0, 1); c.font = '900 24px Overlock'; c.lineWidth = 5; c.strokeStyle = 'rgba(12,14,38,.85)'; c.strokeText(p.t, q[0], q[1]); c.fillStyle = p.c; c.fillText(p.t, q[0], q[1]); } c.globalAlpha = 1; this.pops = this.pops.filter(p => p.a < 0.85);
  },
  close() { this.on = false; this.story = false; if (this.g.end) this.g.end(this); Tell.clear(); document.body.classList.remove('pad', 'moth', 'tanks', 'villain', 'roll', 'party'); this.scene = null; this.items = []; this.bits = []; document.body.classList.remove('mini'); $('mini').hidden = true; const c = UI.over.getContext('2d'); c.clearRect(0, 0, 1e4, 1e4); Input.reset(); G.mode = 'play'; },
  finish() {
    if (this.story) { const hits = this.id === 'flip' ? 5 - this.lives : this.hits; this.over = 9; G.fade('', () => { this.close(); this.o.done(hits); }); return; }
    if (this.o.boss) { const hits = 3 - this.lives; G.fade('', () => { this.close(); this.o.done(hits); }); return; }
    const id = this.id, score = this.score, before = S.mini[id] || 0, coins = this.pays(id, score), was = medalOf(id, before), now = medalOf(id, score), bonus = now > was ? Math.round(this.gold() * 0.7 * (now - was)) : 0; S.coins += coins + bonus; if (score > before) S.mini[id] = score; saveNow();
    G.fade('', () => { this.close(); Snd.music(G.townSong()); Snd.play(bonus ? 'gold' : 'buy'); this.booth(id, { score, coins, bonus, medal: now, isBest: score > before && before > 0 }); if (!('medal' in S.own) && Object.keys(GAMES).every(k => medalOf(k, S.mini[k] || 0) === 3)) { S.own.medal = 0; UI.toast("Gold in all four games! You won the <b>Champion's Medal</b>. It's with your charms."); saveNow(); } });
  },
  // The sun in the corner. It takes two taps, because it is easy to hit by accident.
  askQuit() { if (this.o.boss) { UI.toast('You can\'t go back in the middle of this.'); return; } if (this.sure > performance.now()) { this.quit(); return; } this.sure = performance.now() + 2600; UI.toast('Tap the sun again to stop.'); },
  quit() { if (!this.on || this.o.boss || G.mode !== 'mini') return; Snd.play('ui'); G.fade('', () => { this.close(); Snd.music(G.townSong()); }); },
};

// ---- The four stages ----
const MINI_KEYS = new Set(Object.keys(Mini));

const starField = () => { const R = seeded(7), p = []; for (let i = 0; i < 90; i++) p.push(['box', [0.16, 0.16, 0.16], [(R() - 0.5) * 90, -4 - R() * 10, 8 - R() * 90], ['#ffffff', '#6fe8ff', '#ff9ad0', '#ffe9a8'][i % 4], { glow: true }]); return mk(p); };
const COLS = [['#2ee6d6', '#ffffff'], ['#d050ff', '#ffffff'], ['#ffe14a', '#ff3b3b']];
const STAGES = {
  // Nebula Swarm itself, played on its side in 3D.
  cabinet: {
    lives: true,
    init(M) { M.scene.background = new THREE.Color('#080720'); M.stars = [M.add(starField()), M.add(starField(), 0, 0, -90)]; const s = shipModel(0.13); M.ship = M.add(s, 0, 0, 0); M.x = M.tx = 0; M.gun = 0; M.wave = 0; M.en = []; M.sh = []; M.dive = 2; M.fire = 1; M.inv = 0; this.fill(M); },
    fill(M) {
      M.wave++; M.sway = 0; const rows = M.o.boss ? [['guardian', 2, 5], ['commander', 1, 4], ['lancer', 1, 7], ['striker', 1, 7]] : [['commander', 1, 4], ['striker', 1, 6], [M.wave > 1 ? 'weaver' : 'drone', 1, 7], ['drone', 1, 7]];
      rows.forEach(([k, hp, n], j) => { for (let i = 0; i < n; i++) { const g = new THREE.Group(), f = SPRITES[k].map(a => mk(voxels(a, 0.14))); g.add(...f); f[1].visible = false; M.add(g); const c = k === 'commander' || k === 'guardian' ? 2 : k === 'striker' || k === 'lancer' ? 1 : 0; M.en.push({ m: g, f, k, hp, c, hx: (i - (n - 1) / 2) * 2.15, hz: -17.5 + j * 2.3, y: 0, dive: 0, in: -j * 0.25 - i * 0.05, pts: [10, 20, 40][c] }); } });
    },
    step(M, dt) {
      const K = M.keys, kx = (K.ArrowRight || K.KeyD ? 1 : 0) - (K.ArrowLeft || K.KeyA ? 1 : 0) + (Input.px || 0); M.tx = clamp(M.tx + M.dx * 27 + kx * 15 * dt, -8.6, 8.6); M.x = damp(M.x, M.tx, 20, dt); M.inv -= dt; M.sway += dt; const lvl = 1 + (M.wave - 1) * 0.25;
      M.gun -= dt; if (M.gun <= 0) { M.gun = 0.2; Snd.play('laser'); for (const o of [-0.32, 0.32]) M.sh.push({ m: M.add(SHOT_MESH.laser('#6fe8ff'), M.x + o, 0, -1), vx: 0, vz: -34 }); }
      const hit = () => { if (M.inv > 0) return; M.inv = 1.6; M.hurt(); M.burst(M.x, 0, 0, ['#ff8a3c', '#ffe14a', '#ffffff'], 22, 8, 0.3); };
      M.dive -= dt; if (M.dive <= 0) { M.dive = rnd(0.7, 1.5) / lvl; const l = M.en.filter(e => !e.dive && e.in >= 1); if (l.length) { const e = pick(l); e.dive = 0.001; e.sx = e.m.position.x; e.sz = e.m.position.z; e.ph = rnd(TAU); e.aim = M.x; Snd.play('warn'); } }
      M.fire -= dt; if (M.fire <= 0) { M.fire = rnd(0.5, 1.1) / lvl; const l = M.en.filter(e => e.in >= 1 && e.m.position.z < -5); if (l.length) { const e = pick(l), p = e.m.position, d = Math.max(4, -p.z), v = 11 + M.wave; M.sh.push({ foe: 1, m: M.add(SHOT_MESH.orb('#ff7ad9'), p.x, 0, p.z), vx: clamp((M.x - p.x) / d * v, -5, 5), vz: v }); } }
      for (const e of M.en) {
        e.in += dt * 1.2; const p = e.m.position, home = [e.hx + Math.sin(M.sway * 0.9) * 1.7, e.hz + Math.sin(M.sway * 2 + e.hx) * 0.15]; const k = ease(clamp(e.in, 0, 1));
        if (e.dive) { e.dive += dt * 0.42 * Math.min(1.6, lvl); const q = e.dive; if (q < 1) { p.z = lerp(e.sz, 5, q ** 1.4); p.x = lerp(e.sx, e.aim, ease(q)) + Math.sin(q * 9 + e.ph) * 2.2 * (1 - q); e.m.rotation.z = Math.sin(q * 9) * 0.5; } else { e.dive = 0; e.in = 0; e.m.rotation.z = 0; } if (Math.abs(p.x - M.x) < 0.95 && Math.abs(p.z) < 0.7) { hit(); e.hp = 0; } }
        else p.set(lerp(e.hx * 2.6, home[0], k), 0, lerp(-46, home[1], k));
        const f = Math.floor(M.t * 3) % 2; e.f[0].visible = !f; e.f[1].visible = !!f;
      }
      for (const s of M.sh) { const p = s.m.position; p.x += s.vx * dt; p.z += s.vz * dt; if (p.z < -30 || p.z > 6) s.gone = 1; if (s.foe) { if (Math.abs(p.x - M.x) < 0.6 && Math.abs(p.z) < 0.6) { s.gone = 1; hit(); } } else for (const e of M.en) if (e.hp > 0 && Math.abs(e.m.position.x - p.x) < 0.9 && Math.abs(e.m.position.z - p.z) < 0.75) { s.gone = 1; if (--e.hp <= 0) { const n = e.pts * (e.dive ? 2 : 1); M.gain(n, e.m.position.x, 0.6, e.m.position.z); Snd.play('kill'); } else Snd.play('hit'); break; } }
      M.en = M.en.filter(e => { if (e.hp > 0) return true; M.burst(e.m.position.x, 0, e.m.position.z, COLS[e.c], 9, 6, 0.24); e.m.removeFromParent(); return false; }); M.sh = M.sh.filter(s => { if (!s.gone) return true; s.m.removeFromParent(); return false; });
      if (!M.en.length) { if (M.o.boss) { M.time = 0; return; } M.gain(100, 0, 1, -10); Snd.play('level'); this.fill(M); }
    },
    anim(M, dt) { for (const s of M.stars) { s.position.z += dt * 14; if (s.position.z > 60) s.position.z -= 180; } M.ship.position.x = M.x; M.ship.rotation.y = Math.PI; M.ship.rotation.z = clamp((M.tx - M.x) * 0.5, -0.6, 0.6); M.ship.visible = !(M.inv > 0 && Math.floor(M.t * 14) % 2); },
    cam(M, c) { c.position.set(M.x * 0.25, 9.6, 6.8); c.lookAt(M.x * 0.15, 0, -7.6); },
  },
  range: {
    init(M) { M.scene.background = new THREE.Color('#86c9e8'); M.scene.fog = new THREE.Fog('#cfe9ee', 26, 80); this.set(M); M.next = 0; M.tar = []; M.arrows = []; },
    set(M) { const p = [['box', [80, 0.4, 60], [0, -0.2, -24], '#7db45a'], ['box', [22, 1, 1], [0, 0.1, 1.6], '#8a5f3c'], ['box', [22.4, 0.14, 1.3], [0, 0.64, 1.6], '#a87850']]; [[-7, '#a87850'], [-12, '#96683f'], [-17, '#845a36']].forEach(([z, c], i) => { p.push(['box', [30, 1.2 + i * 1.6, 0.5], [0, (1.2 + i * 1.6) / 2, z + 0.4], c]); p.push(['box', [30, 0.14, 0.6], [0, 1.2 + i * 1.6, z + 0.4], '#f2e6cc']); }); M.add(mk(p)); for (let i = 0; i < 9; i++) M.add(mk(PROPS.oak), -20 + i * 5 + (i % 2) * 1.5, 0, -24 - i % 3 * 3).scale.setScalar(1.7); const b = []; for (let i = 0; i < 16; i++) b.push(['box', [1.5, 0.5, 0.1], [-11.25 + i * 1.5, 7.9, 0], i % 2 ? '#c4483c' : '#f2e6cc']); M.add(mk(b), 0, 0, -3); },
    make(M) {
      const rail = Math.floor(rnd(3)), dir = Math.random() < 0.5 ? 1 : -1, r = Math.random(), hard = 1 + M.t / 60, kind = r < 0.14 ? 'gold' : r < 0.32 ? 'farmer' : 'ring', size = kind === 'gold' ? 0.5 : 0.8; let m;
      if (kind === 'farmer') { m = new THREE.Group(); const f = folk(Math.floor(rnd(50)), { head: [['cyl', [0.36, 0.36, 0.05, 9], [0, 0.4, 0], '#e2bd5a'], ['cone', [0.2, 0.2, 8], [0, 0.5, 0], '#e2bd5a']] }); poseHuman(f, { t: 0, cast: 0.5 }); f.root.position.y = -0.85; m.add(f.root); }
      else m = mk(kind === 'gold' ? [['oct', [0.6], [0, 0, 0], '#ffcf4a', { s: [1, 1, 0.4], glow: true }], ['oct', [0.34], [0, 0, 0.12], '#fff6cf', { s: [1, 1, 0.5], glow: true }]] : [['cyl', [0.8, 0.8, 0.14, 18], [0, 0, 0], '#f2e6cc', { r: [Math.PI / 2, 0, 0] }], ['cyl', [0.56, 0.56, 0.16, 16], [0, 0, 0.01], '#c4483c', { r: [Math.PI / 2, 0, 0] }], ['cyl', [0.32, 0.32, 0.18, 14], [0, 0, 0.02], '#f2e6cc', { r: [Math.PI / 2, 0, 0] }], ['cyl', [0.14, 0.14, 0.2, 10], [0, 0, 0.03], '#c4483c', { r: [Math.PI / 2, 0, 0] }], ['box', [0.12, 1.2, 0.08], [0, -1.1, 0], '#8a5f3c']]);
      const w = 8 + rail * 3; M.add(m, -dir * w, 2.05 + rail * 1.6, -7 - rail * 5); M.tar.push({ m, kind, dir, w, hr: size, v: (2.6 + rail * 0.5) * hard * (kind === 'gold' ? 1.5 : 1), up: 0 });
    },
    tap(M, x, y) {
      const o = M.pickAt(x, y, M.tar.filter(t => !t.hit), 30); Snd.play('bow'); const to = o ? o.m.position.clone() : null;
      if (!o) { M.streak = 0; return; } const a = M.add(SHOT_MESH.arrow('#ffe9a0'), 0, 1.4, 2); a.lookAt(to); M.arrows.push({ m: a, to, t: 0 }); o.hit = 0.001;
      if (o.kind === 'farmer') { M.streak = 0; M.gain(-40, to.x, to.y + 0.8, to.z); Snd.play('no'); } else { M.streak++; M.gain((o.kind === 'gold' ? 40 : 10) + Math.min(10, M.streak - 1), to.x, to.y + 0.8, to.z); Snd.play(o.kind === 'gold' ? 'gold' : 'bonk'); M.burst(to.x, to.y, to.z, o.kind === 'gold' ? ['#ffcf4a', '#fff6cf'] : ['#c4483c', '#f2e6cc'], 9, 5, 0.18); }
    },
    step(M, dt) { M.next -= dt; if (M.next <= 0) { M.next = Math.max(0.42, 0.85 - M.t * 0.011); this.make(M); } },
    anim(M, dt) {
      for (const t of M.tar) { const p = t.m.position; p.x += t.dir * t.v * dt; if (t.hit) { t.hit += dt * 3; t.m.rotation.x = -Math.min(1.5, t.hit * 1.6); p.y -= dt * 4; } else t.m.rotation.z = Math.sin(M.t * 3 + p.z) * 0.08; if (p.x * t.dir > t.w || t.hit > 1.2) { t.gone = 1; } } M.tar = M.tar.filter(t => { if (!t.gone) return true; t.m.removeFromParent(); return false; });
      for (const a of M.arrows) { a.t += dt * 7; const k = Math.min(1, a.t); a.m.position.set(lerp(0, a.to.x, k), lerp(1.4, a.to.y, k), lerp(2, a.to.z, k)); if (a.t >= 1) { a.gone = 1; a.m.removeFromParent(); } } M.arrows = M.arrows.filter(a => !a.gone);
    },
    cam(M, c) { c.position.set(0, 3.1, 5.6); c.lookAt(0, 3.3, -10); },
  },
  whack: {
    init(M) {
      M.scene.background = new THREE.Color('#3b3266'); const p = [['box', [11.4, 1.2, 8.4], [0, -0.62, 0], '#8a5f3c'], ['box', [11.8, 0.3, 8.8], [0, -1.3, 0], '#6b4a2f'], ['box', [60, 0.4, 60], [0, -3.4, 0], '#4a5f4a'], ['box', [11.4, 4, 0.4], [0, 1.2, -4.6], '#7a5a94']]; M.holes = [];
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const x = (i - 1) * 3.5, z = (j - 1) * 2.6; p.push(['tor', [1.05, 0.14, 18], [x, 0.02, z], '#ffe9a8', { r: [Math.PI / 2, 0, 0] }], ['cyl', [1.02, 1.02, 0.06, 18], [x, 0.0, z], '#1d1636']); M.holes.push({ x, z, o: null }); }
      for (let i = 0; i < 13; i++) p.push(['ball', [0.16, 1], [-5.4 + i * 0.9, 3.3, -4.5], ['#ffcf4a', '#ff7d5a', '#8fe39a'][i % 3], { glow: true }]); M.add(mk(p)); M.next = 0; M.ham = M.add(new THREE.Group()); const h = mk([['cyl', [0.09, 0.09, 1.9, 7], [0, 0.95, 0], '#6b4a2f'], ['cyl', [0.44, 0.44, 1.1, 12], [0, 1.9, 0], '#e2bd5a', { r: [Math.PI / 2, 0, 0] }], ['cyl', [0.46, 0.46, 0.12, 12], [0, 1.9, 0.4], '#c4483c', { r: [Math.PI / 2, 0, 0] }], ['cyl', [0.46, 0.46, 0.12, 12], [0, 1.9, -0.4], '#c4483c', { r: [Math.PI / 2, 0, 0] }]]); M.ham.add(h); M.ham.visible = false; M.hamT = 0;
    },
    step(M, dt) {
      M.next -= dt; const sp = 1 + M.t / 32; if (M.next <= 0) { M.next = rnd(0.34, 0.6) / sp * 1.15; const free = M.holes.filter(h => !h.o); if (free.length > 3) {
        const h = pick(free), r = Math.random(), kind = r < 0.12 ? 'gold' : r < 0.32 ? 'folk' : 'gloom'; let rig; if (kind === 'folk') { rig = folk(Math.floor(rnd(60)), { head: [['cyl', [0.38, 0.38, 0.06, 9], [0, 0.4, 0], '#e2bd5a'], ['cone', [0.2, 0.24, 8], [0, 0.52, 0], '#c4483c']] }); rig.root.scale.setScalar(1.35); } else rig = foeModel(kind === 'gold' ? { ...FOES.gloomling, size: 1.3, col: ['#d99a1f', '#ffcf4a', '#7a231c'] } : { ...FOES.gloomling, size: 1.35 });
        const m = new THREE.Group(); m.add(rig.root); M.add(m, h.x, -2, h.z); h.o = { m, rig, kind, h, t: 0, life: (kind === 'gold' ? 0.8 : 1.25) / Math.sqrt(sp), hy: 0.7, hr: 0.9, low: kind === 'folk' ? 1.35 : 0.1 }; } }
    },
    tap(M, x, y) {
      const l = M.holes.map(h => h.o).filter(o => o && !o.hit && o.t > 0.05), o = M.pickAt(x, y, l, 46); M.hamT = 0.24; M.ham.visible = true; if (!o) { let b = M.holes[0], d = 1e9; for (const h of M.holes) { const p = M.spot(h.x, 0, h.z), q = Math.hypot(p[0] - x, p[1] - y); if (q < d) { d = q; b = h; } } M.ham.position.set(b.x + 1.2, 0.4, b.z + 0.4); M.streak = 0; Snd.play('swing'); return; }
      o.hit = 0.001; const p = o.h; M.ham.position.set(p.x + 1.2, 0.8, p.z + 0.4); M.shake = 0.12; if (o.kind === 'folk') { M.streak = 0; M.gain(-40, p.x, 1.8, p.z); Snd.play('no'); } else { M.streak++; M.gain((o.kind === 'gold' ? 40 : 10) + Math.min(10, M.streak - 1), p.x, 1.8, p.z); Snd.play('bonk'); if (o.kind === 'gold') Snd.play('gold'); M.burst(p.x, 1, p.z, o.kind === 'gold' ? ['#ffcf4a', '#fff6cf'] : ['#5a4a94', '#ffcf4a'], 10, 5, 0.2); }
    },
    anim(M, dt) {
      if (M.hamT > 0) { M.hamT -= dt; const k = 1 - Math.max(0, M.hamT) / 0.24; M.ham.rotation.z = lerp(-0.3, 1.25, Math.min(1, k * 2.4)); if (M.hamT <= 0) M.ham.visible = false; }
      for (const h of M.holes) { const o = h.o; if (!o) continue; o.t += dt; if (o.hit) o.hit += dt; const up = o.hit ? 1 - step01(0.05, 0.2, o.hit) : step01(0, 0.13, o.t) * (1 - step01(o.life, o.life + 0.15, o.t)); o.m.position.y = lerp(-2.3, 0.05 - o.low * 0.62, up); o.m.scale.set(1, o.hit ? Math.max(0.3, 1 - o.hit * 6) : 1, 1); if (o.rig.type === 'human') poseHuman(o.rig, { t: o.t, cast: 0.8 }); else poseFoe(o.rig, { t: M.t }); o.m.visible = up > 0.02 || o.t < 0.1; if (o.t > o.life + 0.2 || o.hit > 0.25) { freeRig(o.rig); o.m.removeFromParent(); h.o = null; } }
    },
    cam(M, c) { c.position.set(0, 9.2, 8.6); c.lookAt(0, 0.1, -0.1); },
  },
  race: {
    lives: true,
    init(M) {
      M.scene.background = new THREE.Color('#8fd0ee'); M.scene.fog = new THREE.Fog('#d8eef0', 40, 110); M.lane = 0; M.x = 0; M.y = 0; M.vy = 0; M.v = 13; M.dist = 0; M.gap = 14; M.th = []; M.inv = 0; M.far = 0;
      M.road = []; for (let i = 0; i < 4; i++) { const p = [['box', [70, 0.4, 40], [0, -0.22, 0], i % 2 ? '#7db45a' : '#74aa53'], ['box', [8.6, 0.42, 40], [0, -0.2, 0], '#c8a878']]; for (let k = 0; k < 8; k++) for (const s of [-1.35, 1.35]) p.push(['box', [0.12, 0.02, 2.2], [s, 0.02, -17.5 + k * 5], '#e6cfa0']); for (const s of [-4.7, 4.7]) { p.push(['box', [0.14, 0.14, 40], [s, 0.8, 0], '#f2e6cc']); for (let k = 0; k < 10; k++) p.push(['box', [0.2, 1.1, 0.2], [s, 0.5, -18 + k * 4], '#f2e6cc']); } const g = mk(p); for (let k = 0; k < 6; k++) { const t = mk(PROPS[k % 3 ? 'oak' : 'house']); t.position.set((k % 2 ? 1 : -1) * (9 + (k * 5) % 8), 0, -17 + k * 6.5); t.scale.setScalar(1.3); t.rotation.y = k; g.add(t); } M.road.push(M.add(g, 0, 0, -i * 40)); }
      const r = M.rig = foeModel({ ...FOES.tusker, size: 1.25, col: ['#8a5f3c', '#6b4a2f', '#fff6cf'] }); M.beast = M.add(new THREE.Group()); M.beast.add(r.root); r.root.rotation.y = Math.PI; const h = M.rider = heroModel(S.eq); h.root.scale.setScalar(0.95); h.weapon.visible = false; if (h.weapon2) h.weapon2.visible = false; h.root.rotation.y = Math.PI; h.root.position.set(0, 0.62, 0.1); M.beast.add(h.root); M.ph = 0;
    },
    swipe(M, x, y) { if (M.over) return; if (x) { const o = M.lane; M.lane = clamp(M.lane + x, -1, 1); if (M.lane !== o) Snd.play('roll'); } else if (y && M.y < 0.05) { M.vy = 10.5; Snd.play('jump'); } },
    put(M) { // one row of things: always leaves a way through
      const z = -95, r = Math.random(), add = (kind, lane, zz = z, yy = 0) => { const P = { coin: [['cyl', [0.42, 0.42, 0.12, 12], [0, 0, 0], '#ffcf4a', { r: [Math.PI / 2, 0, 0], glow: true }], ['cyl', [0.24, 0.24, 0.16, 10], [0, 0, 0], '#fff0b0', { r: [Math.PI / 2, 0, 0], glow: true }]], hay: [['cyl', [0.62, 0.62, 1.9, 12], [0, 0.6, 0], '#e2bd5a', { r: [0, 0, Math.PI / 2] }], ['cyl', [0.3, 0.3, 1.94, 10], [0, 0.6, 0], '#b98f3c', { r: [0, 0, Math.PI / 2] }]], cart: [['box', [2, 1.6, 1.7], [0, 1.3, 0], '#8a4a2a'], ['box', [2.1, 0.2, 1.8], [0, 2.15, 0], '#a87850'], ['ball', [0.4, 1], [-0.4, 2.5, 0], '#c4483c'], ['ball', [0.4, 1], [0.4, 2.5, 0.2], '#8fbf4a'], ['cyl', [0.5, 0.5, 0.16, 10], [1.05, 0.5, 0], '#4a3524', { r: [0, 0, Math.PI / 2] }], ['cyl', [0.5, 0.5, 0.16, 10], [-1.05, 0.5, 0], '#4a3524', { r: [0, 0, Math.PI / 2] }]] }[kind]; M.th.push({ kind, lane, y: yy, m: M.add(mk(P), lane * 2.7, kind === 'coin' ? 0.9 + yy : 0, zz) }); };
      const L = [-1, 0, 1], a = pick(L), rest = L.filter(l => l !== a), b = pick(rest); if (r < 0.25) { add('cart', a); add('hay', b); } else if (r < 0.45) { add('cart', a); add('cart', b); } else if (r < 0.6) L.forEach(l => add('hay', l)); else if (r < 0.8) add('cart', a); else add('hay', a);
      const free = r < 0.45 ? rest.find(l => l !== b) : r < 0.6 ? pick(L) : pick(rest), over = r >= 0.45 && r < 0.6; for (let i = 0; i < 5; i++) add('coin', free, z + (i - 2) * 1.8, over ? 1.7 - Math.abs(i - 2) * 0.55 : 0);
    },
    step(M, dt) {
      M.v = Math.min(31, M.v + dt * 0.36); const d = M.v * dt; M.dist += d; M.far += d; if (M.far > 10) { M.far -= 10; M.score += 5; } M.gap -= d; if (M.gap <= 0) { M.gap = 15 + M.v * 0.45; this.put(M); } M.inv -= dt;
      for (const o of M.th) { const p = o.m.position; p.z += d; if (o.kind === 'coin') o.m.rotation.y += dt * 4; if (p.z > 9) o.gone = 1; if (Math.abs(p.z - 0.2) < (o.kind === 'cart' ? 1.5 : 1.1) && Math.abs(p.x - M.x) < (o.kind === 'coin' ? 1.2 : 1.35)) { if (o.kind === 'coin') { if (Math.abs(M.y + 0.9 - p.y) < 1.4) { o.gone = 1; M.score += 5; Snd.play('coin'); } } else if (M.inv <= 0 && (o.kind === 'cart' || M.y < 0.85)) { M.inv = 1.5; M.v = Math.max(11, M.v * 0.6); o.gone = 1; M.hurt(); M.burst(p.x, 1, p.z, o.kind === 'hay' ? ['#e2bd5a', '#fff0b0'] : ['#8a4a2a', '#c4483c', '#8fbf4a'], 22, 8, 0.34); Snd.play('boom'); } } }
      M.th = M.th.filter(o => { if (!o.gone) return true; o.m.removeFromParent(); return false; }); for (const g of M.road) { g.position.z += d; if (g.position.z > 40) g.position.z -= 160; } M.run = 1;
    },
    anim(M, dt) {
      M.x = damp(M.x, M.lane * 2.7, 13, dt); M.vy -= 30 * dt; M.y = Math.max(0, M.y + M.vy * dt); if (!M.y) M.vy = Math.max(0, M.vy); const go = M.ready > 0 ? 0 : M.over ? 0.3 : 1; M.ph += dt * (8 + M.v * 0.35) * go; M.beast.position.set(M.x, M.y, 0); M.beast.rotation.z = (M.x - M.lane * 2.7) * 0.12; M.beast.rotation.x = clamp(M.vy * 0.03, -0.3, 0.3); M.beast.visible = !(M.inv > 0 && Math.floor(M.t * 14) % 2);
      poseFoe(M.rig, { t: M.t, speed: go, phase: M.ph }); const h = M.rider; poseHuman(h, { t: M.t, speed: 0 }); h.lL.up.rotation.set(-1.1, 0, 0.75); h.lR.up.rotation.set(-1.1, 0, -0.75); h.lL.lo.rotation.x = h.lR.lo.rotation.x = 1.2; h.aL.up.rotation.x = h.aR.up.rotation.x = -0.9; h.chest.rotation.x = 0.25; h.hips.position.y = 0.95 + Math.abs(Math.sin(M.ph)) * 0.09 * go;
    },
    cam(M, c) { c.position.set(M.x * 0.5, 4.6 + M.y * 0.2, 8.4); c.lookAt(M.x * 0.45, 1.3, -7); },
  },
};
