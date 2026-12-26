'use strict';
// Chapter 4, "The Long Day": the sun has stopped setting. This is the chapter with the bad ending.
// It holds the burning land (Heat), the lullaby, the fight in which you are the last boss, and the scenes.

// ---- Heat: in the Long Noon the open sun hurts, and shade is the only safe place ----
const Heat = {
  list: [], v: 0, tick: 0,
  add(x, z, r, o = {}) { // a patch of shade, lying on the ground. Clouds move theirs, so its shape is updated in place
    const m = Tele.fan(x, z, 0, Math.PI, r, o.dusk ? '#2a2468' : '#26305e'); m.material.opacity = o.dusk ? 0.62 : 0.5; m.renderOrder = 2; G.world.own.push(m.geometry, m.material); const q = { x, z, r, m, on: true, ...o }; this.list.push(q); return q;
  },
  shape(q) { const p = q.m.geometry.attributes.position, S1 = 33, K = [0, 0.35, 0.7, 0.93, 1], W = G.world; for (let i = 0; i < 5; i++) for (let s = 0; s < S1; s++) { const a = -Math.PI + TAU * s / 32, x = q.x + Math.sin(a) * q.r * K[i], z = q.z + Math.cos(a) * q.r * K[i]; p.setXYZ(i * S1 + s, x, W.height(x, z) + 0.13, z); } p.needsUpdate = true; q.m.geometry.computeBoundingSphere(); },
  parasol(W, x, z, i) { const c = ['#c4483c', '#3f6fa0', '#5f8a4f', '#d9843c'][i % 4]; W.place([['cyl', [0.12, 0.14, 5, 6], [0, 2.4, 0], '#6b4a35'], ['cone', [4.2, 1.5, 8], [0, 5.3, 0], c], ['cone', [2.9, 1.06, 8], [0, 5.6, 0], '#fff0d0'], ['cone', [1.6, 0.62, 8], [0, 5.9, 0], c], ['ball', [0.2, 0], [0, 6.2, 0], '#ffcf4a']], x, z); W.addSolid(x, z, 0.3); this.add(x, z, 5.2); },
  cloud(W, x, z, r, o) { const m = mk([['ball', [3, 1], [0, 0, 0], '#ffffff', { s: [1.5, 0.55, 1.1] }], ['ball', [2.2, 1], [3, 0.3, 0.6], '#f4ecff', { s: [1.2, 0.6, 1] }], ['ball', [2.3, 1], [-2.8, 0.2, -0.4], '#fff6e8', { s: [1.2, 0.6, 1] }]]); m.castShadow = false; m.scale.setScalar(r / 6.5); W.scene.add(m); const q = this.add(x, z, r, { cloud: m, ...o }); return q; },
  dusk(x, z) { this.add(x, z, 17, { dusk: true }); Fx.ring(x, G.world.height(x, z), z, '#7f9cff', 18, 1.4); },
  build(W) {
    this.list = []; this.v = 0; this.on = W.id === 'noon' && !regSave('noon').boss; $('glare').style.opacity = 0; if (!this.on) return; let n = 0; const put = (x, z) => this.parasol(W, x, z, n++);
    put(3, 73); for (const [a, b] of W.paths) if (b[1] !== -46) put(lerp(a[0], b[0], 0.5) + 3, lerp(a[1], b[1], 0.5)); else put(lerp(a[0], b[0], 0.55) + 3, lerp(a[1], b[1], 0.55)); for (const [x, z] of [...W.chestAt, ...W.cageAt]) put(x + 3.6, z + 2.6); const r = regSave('noon'); W.riftAt.forEach(([x, z], i) => { if (r.rifts[i]) this.add(x, z, 17, { dusk: true }); else { put(x + 6.6, z + 3); put(x - 6, z - 4.6); } });
    for (let i = 0; i < 6; i++) this.cloud(W, -80 + i * 31, 52 - i * 19, 8.5, { vx: 2.3 + (i % 3) * 0.7, h: 19 }); for (let i = 0; i < 3; i++) this.cloud(W, 0, 0, 5.6, { orbit: i * TAU / 3, h: 15 }); this.update(0.001);
  },
  shade(x, z) { return this.list.some(q => q.on && dist2(x, z, q.x, q.z) < q.r); },
  half: () => (setOf() === 'dusk' ? 0.5 : 1) * (S.eq.weapon === 'parasol' ? 0.5 : 1),
  update(dt) {
    if (!this.on) return; const h = G.hero, W = G.world, A = W.arena; if (G.bossGone) { this.on = false; this.v = 0; $('glare').style.opacity = 0; for (const q of this.list) { q.m.visible = !!q.dusk; q.on = false; } return; }
    this.ft = (this.ft || 0) + 1; for (const q of this.list) if (q.cloud) { if (q.orbit !== undefined) { q.orbit += dt * 0.19; const R = 10.5 + Math.sin(q.orbit * 2) * 2.4; q.x = A.x + Math.sin(q.orbit) * R; q.z = A.z + Math.cos(q.orbit) * R; } else { q.x += q.vx * dt; if (q.x > W.R + 8) q.x = -W.R - 8; } q.cloud.position.set(q.x, W.height(q.x, q.z) + q.h, q.z); if (dist2(q.x, q.z, h.x, h.z) < 60) this.shape(q); }
    if (h.dead) { this.v = 0; return; } this.in = this.shade(h.x, h.z); this.v = clamp(this.v + (this.in ? -dt * 0.5 : dt / 13 * this.half() * (0.6 + Diff().hurt * 0.4)), 0, 1);
    if (this.v >= 1) { this.tick -= dt; if (this.tick <= 0) { this.tick = 0.6; const st = h.stats(); if (!this.told) { this.told = true; UI.toast('You are burning! Get into the shade.'); } S.hp -= st.hp * 0.05 * Diff().hurt; Snd.play('hurt'); UI.flash(); Fx.burst(h.x, h.y + 1, h.z, ['#ffcf4a', '#ff8a3c'], 8, 4, 0.16, 0.5, -3); if (S.hp <= 0) { h.inv = 0; h.roll = 0; h.guardT = 9; h.hurt(1e9, null); } } } else this.tick = 0;
  },
  hud() { const e = $('heat'), on = this.on && !G.bossGone; if (e.hidden === !!on) e.hidden = !on; if (!on) return; e.querySelector('i').style.transform = `scaleX(${this.v})`; const c = this.in ? 'cool' : ''; if (e.className !== c) { e.className = c; e.firstElementChild.textContent = this.in ? 'Shade' : 'Heat'; } $('glare').style.opacity = (step01(0.35, 1, this.v) * 0.75).toFixed(2); },
};

// ---- Mossback again, after nine days without sleep ----
Object.assign(Boss.prototype, {
  *noonflash() { // the sun comes closer: everybody who is not standing in the shade gets burnt
    yield this.still(0.3); this.cast = 1; UI.cardFor('Get into the shade!', '', 2400); Snd.play('warn'); G.shake = 0.3; let t = 2.9 / Diff().espd, n = 0; yield dt => { t -= dt / Diff().espd; n += dt; if (n > 0.45) { n = 0; Snd.play('warn'); } this.move = 0; $('glare').style.opacity = 0.6; Fx.bit(this.x + rnd(-14, 14), this.y + rnd(3, 12), this.z + rnd(-14, 14), 0, -9, 0, '#fff3c4', 0.3, 0.7); return t <= 0; };
    Snd.play('beam'); Snd.play('boom'); G.shake = 0.8; Fx.ring(this.x, this.y + 0.3, this.z, '#fff6cf', 26, 0.7); for (let i = 0; i < 14; i++) { const a = rnd(TAU), d = Math.sqrt(Math.random()) * 21, x = this.A.x + Math.sin(a) * d, z = this.A.z + Math.cos(a) * d; if (!Heat.shade(x, z)) Fx.pillar(x, this.y, z, '#fff3c4', 1.2, 26, 0.6); } if (!Heat.shade(G.hero.x, G.hero.z)) { G.hero.hurt(this.dmg * 1.5, this); Heat.v = Math.min(1, Heat.v + 0.4); } this.cast = 0; yield this.face(1.3);
  },
  *sunrays() { yield this.approach(9, 1.2); this.cast = 1; const n = 5 + this.phaseNo; let a = this.yawTo; for (let k = 0; k < 2 + this.phaseNo; k++) { for (let i = 0; i < n; i++) { const y = a + i * TAU / n; Tele.add({ line: [this.x, this.z, y, 0.95, 21] }, 0.95, i ? this.dmg * 0.9 : this.dmg * 0.9, this, () => { for (let q = 2; q < 20; q += 3) Fx.pillar(this.x + Math.sin(y) * q, this.y, this.z + Math.cos(y) * q, '#ffcf6a', 0.6, 5, 0.3); if (!i) Snd.play('beam'); }); } a += TAU / n / 2; yield this.still(1.15); } this.cast = 0; yield this.face(1.2); },
});

PAGES.lullaby = { name: "Wren's lullaby", song: null, quiet: true };
PAGES.villain = { name: 'The Eclipse Citadel', song: 'villain', quiet: true };

// ======== The lullaby: play the notes when they reach the lamps, and the houses fall asleep ========
const LULLABY = [ // verses of [note, beats]; three beats to a bar
  [[69, 1], [73, 1], [76, 1], [74, 2], [71, 1], [69, 1], [71, 1], [73, 1], [71, 3], [66, 1], [69, 1], [73, 1], [71, 2], [69, 1], [67, 1], [66, 1], [64, 1], [66, 3]],
  [[69, 1], [73, 0.5], [74, 0.5], [76, 1], [78, 2], [76, 1], [74, 1], [73, 1], [71, 1], [73, 3], [66, 1], [69, 0.5], [71, 0.5], [73, 1], [74, 2], [71, 1], [69, 1], [66, 1], [64, 1], [62, 3]],
  [[74, 1.5], [73, 0.5], [71, 1], [73, 2], [69, 1], [71, 1.5], [69, 0.5], [67, 1], [69, 3], [66, 1], [67, 1], [69, 1], [71, 1], [73, 1], [74, 1], [76, 2], [73, 1], [71, 3]],
  [[69, 1], [73, 1], [76, 1], [74, 2], [71, 1], [69, 1], [71, 1], [73, 1], [71, 3], [66, 1], [69, 1], [73, 1], [71, 2], [69, 1], [67, 1], [66, 1], [64, 1], [62, 3]],
];
const LANE_COL = ['#ff9a6a', '#ffcf4a', '#8fe39a', '#8fc4ff'], LANE_X = [-6.3, -2.1, 2.1, 6.3], LINE_Y = 1.9, FALL = 2.1;
STAGES.lullaby = {
  lives: true,
  init(M) {
    M.scene.background = new THREE.Color('#ffe2a0'); M.sun.intensity = 3; M.notes = []; M.verse = -1; M.beat = 0; M.miss = 0; M.wait = 1.2; M.end = 0; M.zz = [];
    M.disc = M.add(mk(flat([['ball', [5, 2], [0, 0, 0], '#fffbe8', { s: [1, 1, 0.1] }]])), 0, 7.6, -16); M.disc.add(glowSprite('#ffcf6a', 30, 0.9)); M.add(mk([['box', [80, 0.5, 30], [0, -4.9, -4], '#b8a05c'], ['box', [80, 0.1, 5], [0, -4.62, 3], '#c8a878']]));
    M.houses = LANE_X.map((x, i) => { const roof = ['#b8553f', '#3f6a94', '#7a5a94', '#5f8a4f'][i], g = M.add(new THREE.Group(), x, -4.6, 0); g.add(mk([['box', [3, 3, 2.6], [0, 1.5, 0], '#e2cda4'], ['box', [3.1, 0.2, 2.7], [0, 0.1, 0], '#8d8778'], ['cone', [2.75, 1.7, 4], [0, 3.8, 0], roof, { r: [0, Math.PI / 4, 0] }], ['box', [0.7, 1.4, 0.1], [0, 0.75, 1.32], '#6b4a35']])); const open = mk([['box', [0.7, 0.7, 0.1], [-0.95, 1.8, 1.32], '#fff3c4', { glow: true }], ['box', [0.7, 0.7, 0.1], [0.95, 1.8, 1.32], '#fff3c4', { glow: true }]]), shut = mk([['box', [0.76, 0.76, 0.14], [-0.95, 1.8, 1.32], '#2a2350'], ['box', [0.76, 0.76, 0.14], [0.95, 1.8, 1.32], '#2a2350']]); shut.visible = false; g.add(open, shut); return { g, open, shut, x }; });
    M.rings = LANE_X.map((x, i) => { const g = M.add(mk([['tor', [0.78, 0.09, 22], [0, 0, 0], LANE_COL[i], { glow: true }], ['tor', [0.62, 0.03, 22], [0, 0, 0], '#7a5a3c']]), x, LINE_Y, 1); g.pop = 0; return g; }); M.wr = M.add(new THREE.Group(), 0, 5, 1); M.wr.add(mk([['ball', [0.17, 1], [0, 0, 0], '#fff6cf', { glow: true }]]), glowSprite('#ff9a4a', 2.4, 0.9));
    Tell.say('Tap a ring when a note reaches it.', 'Wren'); Tell.say('My mother sang this one. I only know most of it.', 'Wren');
  },
  verseStart(M, k) { M.verse = k; M.beat = 0; const spb = M.spb = (k === 3 ? 0.82 : 0.64) / Math.min(1, 0.4 + Diff().espd * 0.6); let t = FALL + 0.3; LULLABY[k].forEach(([n, d], i, all) => { const lane = n <= 66 ? 0 : n <= 69 ? 1 : n <= 73 ? 2 : 3, m = M.add(mk([['ball', [0.42, 1], [0, 0, 0], LANE_COL[lane], { glow: true }], ['ball', [0.24, 1], [-0.1, 0.1, 0.24], '#ffffff', { glow: true }]]), LANE_X[lane], 14, 1); M.notes.push({ n, lane, t, d: d * spb, m, last: k === 3 && i === all.length - 1 }); t += d * spb; }); M.vt = 0; M.bar = 0; M.vend = t + 0.5; },
  win_: () => 0.26 / Math.min(1, Diff().espd),
  hit(M, lane) { M.rings[lane].pop = 1; let b = null, bd = this.win_(); for (const q of M.notes) if (q.lane === lane && !q.last) { const d = Math.abs(q.t - M.vt); if (d < bd) { bd = d; b = q; } } if (!b) return; Snd.note(b.n, Math.max(0.7, b.d * 1.3), 0.3); M.notes.splice(M.notes.indexOf(b), 1); b.m.removeFromParent(); M.burst(LANE_X[lane], LINE_Y, 1.2, [LANE_COL[lane], '#ffffff'], 8, 4, 0.16); M.good = (M.good || 0) + 1; },
  tap(M, x) { let b = 0, bd = 1e9; LANE_X.forEach((lx, i) => { const d = Math.abs(M.spot(lx, LINE_Y, 1)[0] - x); if (d < bd) { bd = d; b = i; } }); this.hit(M, b); },
  key(M, code) { const i = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, KeyA: 0, KeyS: 1, KeyD: 2, KeyF: 3, ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3 }[code]; if (i !== undefined) this.hit(M, i); },
  retry(M) { for (const q of M.notes) q.m.removeFromParent(); M.notes = []; M.miss = 0; M.wait = 2.4; M.verse--; Tell.now('It is all right. They like it when you start again.', 'Wren'); },
  asleep(M, i) { const h = M.houses[i]; if (!h) return; h.open.visible = false; h.shut.visible = true; h.zz = true; Snd.play('page'); },
  step(M, dt) {
    if (M.end) { M.end += dt; if (M.end > 4.4) M.win(); return; }
    if (M.wait > 0) { M.wait -= dt; if (M.wait <= 0) { const k = M.verse + 1; this.verseStart(M, k); if (k) Tell.now(['', 'Somebody is snoring! Keep going!', 'That is three. Um. Slower now. I am a bit tired.', 'I am still here. Just quieter.'][k], 'Wren'); } return; }
    M.vt += dt; if (M.vt >= FALL + 0.3 + M.bar * 3 * M.spb && M.bar < 8) { const r = [50, 55, 57, 52, 54, 55, 57, 50][M.bar]; Snd.note(r, 2, 0.13); Snd.note(r + 7, 1.8, 0.07); M.bar++; }
    for (const q of [...M.notes]) { const k = q.t - M.vt; if (q.last && k < 0.5) { q.m.position.y = LINE_Y + 0.5 / FALL * 9; q.m.scale.setScalar(Math.max(0.01, q.m.scale.x - dt * 0.35)); if (q.m.scale.x < 0.05) { q.m.removeFromParent(); M.notes = []; this.asleep(M, 3); M.end = 0.01; Tell.now('...'); return; } continue; } q.m.position.y = LINE_Y + k / FALL * 9; if (k < -this.win_()) { q.m.removeFromParent(); M.notes.splice(M.notes.indexOf(q), 1); M.miss++; Snd.play('land'); if (M.miss % 3 === 0) { M.hurt(); if (M.wait > 0) return; } } }
    if (!M.notes.length && M.vt > M.vend) { this.asleep(M, M.verse); M.wait = 1.6; }
  },
  anim(M, dt) {
    M.rings.forEach(r => { r.pop = Math.max(0, r.pop - dt * 5); r.scale.setScalar(1 + r.pop * 0.3); }); M.disc.scale.setScalar(1 + M.t * 0.004 + Math.sin(M.t * 1.4) * 0.02); const s = Math.max(0.35, 1 - Math.max(0, M.verse) * 0.17 - (M.end ? 0.15 : 0)); M.wr.scale.setScalar(damp(M.wr.scale.x, s, 1.5, dt)); M.wr.position.set(Math.sin(M.t * 0.7) * 4, 6 + Math.sin(M.t * 1.6) * 0.5, 1);
    for (const h of M.houses) if (h.zz && Math.random() < dt * 0.9) { const z = M.add(wordMesh('Z', 0.09, '#5a4aa8', 1), h.x + 0.6, -0.4, 1.2); M.zz.push({ z, t: 0 }); } for (const o of M.zz) { o.t += dt; o.z.position.y += dt * 0.8; o.z.position.x += Math.sin(o.t * 3) * dt * 0.4; if (o.t > 2.2) o.z.removeFromParent(); } M.zz = M.zz.filter(o => o.t <= 2.2); M.status = '';
  },
  cam(M, c) { c.position.set(0, 2.6, 15); c.lookAt(0, 2.2, 0); },
};

// ======== The last fight of the chapter, from the other side: you are the boss ========
const RAID = [
  { who: ['nova'], say: [['Nova', 'Put it down. There has to be another way. Give me three days!'], [null, 'There were no three days. The lamplighter had counted.']] },
  { who: ['cinder', 'null'], say: [['Cinder', 'You taught me to light things again. I will not let you do this.'], ['Null', "I don't want to play this one."]] },
  { who: ['copy', 'copy', 'copy', 'copy'], say: [[null, 'Then four lamplighters came through the door. They had bought their swords that morning.'], [null, 'They did not know you. They only saw a boss.']] },
  { who: ['king'], say: [['Vesper', 'I gave you that sword because I trusted you. Then I saw what is holding the sun together.'], ['Vesper', 'She is IN there. And you knew.']] },
];
const RAIDER = {
  nova: { name: 'Nova', hp: 150, gun: 1, far: 9, dmg: 2.2, spd: 5.4, pots: 1, make: () => novaModel(), out: 'I only wanted... three days.' }, cinder: { name: 'Cinder', hp: 95, far: 2.6, dmg: 2.6, spd: 7.2, pots: 0, make: () => { const r = mothModel(); r.root.scale.setScalar(1.35); return r; }, out: 'It went out again.' },
  null: { name: 'Null', hp: 140, far: 2.8, dmg: 3, spd: 5.2, pots: 1, blink: 1, make: () => nullModel(), out: 'Game over. Is that right? Is that what I say?' }, copy: { name: 'Player', hp: 62, far: 2.5, dmg: 1.9, spd: 5.6, pots: 1, make: i => heroModel({ weapon: ['farmblade', 'stonemaul', 'steelsword', 'twinfangs'][i % 4], helm: ['travelhood', 'ironhelm', 'scouthood', 'travelhood'][i % 4], body: ['travelcoat', 'ironplate', 'scoutvest', 'travelcoat'][i % 4], shield: i % 2 ? 'buckler' : '' }), out: '' },
  king: { name: 'Vesper', hp: 330, far: 3.4, dmg: 6.5, spd: 5, pots: 0, king: 1, make: () => vesperModel(), out: '' },
};
const CHATTER = ['Dodge the red bits!', 'He is almost at half health!', 'Who has potions left?', 'Wait for the big swing, THEN hit!', 'This boss is so unfair.', 'I nearly had it last time.', 'What did it even do?', 'It has a lantern on its belt. Why does it have a lantern?'];
STAGES.villain = {
  pad: 'villain',
  init(M) {
    M.scene.background = new THREE.Color('#ffd58a'); M.scene.fog = new THREE.Fog('#ffd58a', 45, 130); M.sun.color.set('#ffdca0'); M.sun.position.set(-3, 12, -8); M.sun.intensity = 3; M.R = 14.5; M.tele = []; M.bolts = []; M.team = []; M.fx = []; M.round = -1; M.phase = 'gap'; M.wait = 0.6; M.hp = 100; M.show = 100; M.combo = 0; M.ease = 1; M.chat = 6;
    const p = [['cyl', [16.5, 15, 3, 28], [0, -1.6, 0], '#54497e'], ['cyl', [15.6, 15.6, 0.3, 28], [0, -0.14, 0], '#8a7aa8'], ['cyl', [9, 9, 0.32, 28], [0, -0.13, 0], '#9d8fbc'], ['cyl', [3.4, 3.4, 0.34, 20], [0, -0.12, 0], '#c8a86a']]; for (let i = 0; i < 16; i++) { const a = i * TAU / 16; p.push(['box', [1.6, 1.1, 0.8], [Math.sin(a) * 15.9, 0.5, Math.cos(a) * 15.9], '#6a5f8e', { r: [0, a, 0] }]); } for (let i = 0; i < 26; i++) { const a = i * 2.4, d = 30 + (i * 13) % 34; p.push(['cone', [2 + i % 4, 14 + (i * 7) % 16, 5], [Math.sin(a) * d, -20, Math.cos(a) * d], '#b08a78']); } M.add(mk(p)); const g = glowSprite('#fff3c4', 70, 0.8); M.add(g, 0, 12, -46);
    M.rig = heroModel({ ...S.eq, weapon: 'sunbreaker' }); M.sc = 2.15; M.rig.root.scale.setScalar(M.sc); M.add(M.rig.root); M.p = { x: 0, z: 0, yaw: 0, move: 0, ph: 0, act: null, cdC: 0, cdS: 0, y: 0, hurt: 0 }; Tell.say('This time, the lamplighter was the thing at the end of the level.');
  },
  mark(M, k, time, o) { const m = k.line ? new THREE.Mesh(new THREE.PlaneGeometry(k.line[3] * 2, k.line[4]), null) : new THREE.Mesh(new THREE.RingGeometry(0.01, k.cone ? k.cone[4] : k.circle[2], 36, 1, k.cone ? k.cone[2] - Math.PI / 2 - k.cone[3] : 0, k.cone ? k.cone[3] * 2 : TAU), null), g = new THREE.Group(); m.material = new THREE.MeshBasicMaterial({ color: o.mine ? '#8a3af0' : '#ff4632', transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide, fog: false }); m.rotation.x = -Math.PI / 2; if (k.line) m.position.z = k.line[4] / 2; g.add(m); const at = k.circle || k.cone || k.line; if (k.line) g.rotation.y = k.line[2]; M.add(g, at[0], 0.07, at[1]); const t = { k, time, t: 0, m, g, seen: new Map(), ...o }; M.tele.push(t); return t; },
  boom(M, x, z, r, col) { const m = M.add(new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 36), addMat({ color: col })), x, 0.15, z); m.rotation.x = -Math.PI / 2; M.fx.push({ m, t: 0, r }); },
  spawn(M, k) { const list = RAID[k].who; list.forEach((id, i) => { const D = RAIDER[id], a = (i - (list.length - 1) / 2) * 0.55, rig = D.make(i); if (rig.halo) rig.halo.visible = false; M.add(rig.root); const max = D.hp * 1.6 * Diff().ehp * (0.75 + 0.25 / Diff().hurt) * M.ease; M.team.push({ id, D, rig, name: D.name + (id === 'copy' ? ' ' + (i + 1) : ''), x: Math.sin(a) * 12.5, z: Math.cos(a) * 12.5, y: 0, yaw: Math.PI + a, hp: max, max, pots: D.pots, cd: rnd(0.6, 1.6) + i * 0.3, rollCd: 0, roll: 0, ph: 0, t: rnd(5), move: 0, side: i % 2 ? 1 : -1, kx: 0, kz: 0, flash: 0 }); M.burst(Math.sin(a) * 12.5, 1, Math.cos(a) * 12.5, ['#ffe27a', '#ffffff'], 12, 5, 0.2); }); },
  start(M) { M.hp = Math.min(100, M.hp + 45); M.phase = 'talk'; M.wait = RAID[M.round].say.reduce((a, l) => a + l[1].length / 38 + 1.1, 0.3); Tell.q = []; RAID[M.round].say.forEach(([w, t]) => Tell.say(t, w)); this.spawn(M, M.round); },
  live: M => M.team.filter(h => !h.down),
  hitHero(M, h, n, x, z) { // one of the heroes gets hit by you
    if (h.down || h.inv > 0) return false; h.hp -= n; h.flash = 0.15; h.drink = 0; h.atk = null; h.stun = 0.35; const d = Math.max(0.1, dist2(h.x, h.z, x, z)); h.kx = (h.x - x) / d * 13; h.kz = (h.z - z) / d * 13; Snd.play('hit'); M.pops.push({ x: h.x, y: 2.6, z: h.z, t: String(Math.round(n)), c: '#ffffff', a: 0 }); M.burst(h.x, 1.2, h.z, ['#ffffff', '#ff8a6a'], 9, 6, 0.18);
    if (h.id === 'king') { const q = h.hp / h.max; if (q < 0.62 && !h.s1) { h.s1 = 1; Tell.now('I did this once. I know exactly what you are telling yourself!', 'Vesper'); } else if (q < 0.3 && !h.s2) { h.s2 = 1; Tell.now('Please. She is my daughter.', 'Vesper'); } }
    if (h.hp <= 0) { h.hp = 0; h.down = 0.001; Snd.play('kill'); if (h.D.out) Tell.now(h.D.out, h.name); else if (h.id === 'copy' && !this.live(M).length) Tell.now('They will be back. They always come back. You always did.'); } return true;
  },
  hurtMe(M, n, x, z) { if (M.phase !== 'fight' && M.phase !== 'talk') return; M.hp -= n * 1.7 * Diff().hurt * M.ease; M.p.hurt = 0.18; M.shake = Math.max(M.shake || 0, n > 4 ? 0.35 : 0.1); Snd.play(n > 4 ? 'hurt' : 'hit'); M.burst(x === undefined ? M.p.x : x, 2, z === undefined ? M.p.z : z, ['#ff6d5a'], 4, 4, 0.14); if (M.hp <= 0 && !M.fall) { M.hp = 0; M.fall = 0.01; Snd.play('dead'); if (!M.o.dream && Hard.over('on top of the tower')) return; Tell.now(pick(['The heroes won. The sun stayed up. A week later there were no heroes. So: again.', 'No. If it ends here, it ends for everybody. Get up.'])); } },
  reset(M) { M.fall = 0; M.ease = Math.max(0.5, M.ease - 0.08); /* every fall makes the heroes a little weaker, so nobody gets stuck */ M.hp = 100; for (const h of M.team) h.rig.root.removeFromParent(); M.team = []; for (const t of M.tele) t.g.removeFromParent(); M.tele = []; for (const b of M.bolts) b.m.removeFromParent(); M.bolts = []; M.p.x = M.p.z = 0; M.p.act = null; this.spawn(M, M.round); M.phase = 'fight'; },
  near(M) { let b = null, bd = 1e9; for (const h of this.live(M)) { const d = dist2(h.x, h.z, M.p.x, M.p.z); if (d < bd) { bd = d; b = h; } } return b; },
  act(M, dt) { // your three attacks. Each one is drawn on the floor first, because that is how bosses do it
    const p = M.p, A = p.act, tgt = this.near(M), face = () => { if (tgt) p.yaw = Math.atan2(tgt.x - p.x, tgt.z - p.z); }; p.cdC -= dt; p.cdS -= dt;
    if (!A) {
      const go = (kind, k, time, o) => { p.act = { kind, t: 0, time, ...o }; this.mark(M, k, time, { mine: true, ...o }); };
      if (Input.hit('roll') && p.cdC <= 0) { face(); p.cdC = 4; go('charge', { line: [p.x, p.z, p.yaw, 1.7, 13] }, 0.5, { dmg: 30, yaw: p.yaw }); Snd.play('warn'); }
      else if (Input.hit('jump') && p.cdS <= 0) { p.cdS = 5.5; let x = tgt ? tgt.x : p.x, z = tgt ? tgt.z : p.z; const d = dist2(x, z, 0, 0), m = M.R - 1; if (d > m) { x *= m / d; z *= m / d; } face(); go('slam', { circle: [x, z, 5] }, 0.72, { dmg: 36, x, z, ox: p.x, oz: p.z }); Snd.play('jump'); }
      else if (Input.held('attack')) { if (tgt && dist2(tgt.x, tgt.z, p.x, p.z) < 11) face(); M.combo++; go('cleave', { cone: [p.x, p.z, p.yaw, 1.15, 6.6] }, 0.42, { dmg: 21, n: M.combo % 2 }); Snd.play('swing'); } return;
    }
    A.t += dt; if (A.kind === 'slam' && A.t < A.time) { const k = A.t / A.time; p.x = lerp(A.ox, A.x, k); p.z = lerp(A.oz, A.z, k); p.y = Math.sin(k * Math.PI) * 5; }
    if (A.t >= A.time && !A.hit) { A.hit = true; p.y = 0; if (A.kind === 'cleave') { Snd.play('heavy'); const y = p.yaw; for (let i = -4; i <= 4; i++) M.burst(p.x + Math.sin(y + i * 0.26) * 5, 1, p.z + Math.cos(y + i * 0.26) * 5, ['#ffb43c', '#b98aff'], 2, 4, 0.2); } else if (A.kind === 'slam') { Snd.play('boom'); M.shake = 0.6; this.boom(M, p.x, p.z, 6.5, '#ffb43c'); M.burst(p.x, 0.4, p.z, ['#ffb43c', '#8a7aa8'], 22, 9, 0.3); } else { Snd.play('roar'); M.shake = 0.4; } }
    if (A.kind === 'charge' && A.hit) { const q = Math.min(1, (A.t - A.time) / 0.3), o = (A.last || 0); p.x += Math.sin(A.yaw) * (q - o) * 12; p.z += Math.cos(A.yaw) * (q - o) * 12; A.last = q; } if (A.t > A.time + { cleave: 0.3, slam: 0.4, charge: 0.55 }[A.kind]) p.act = null;
  },
  hero(M, h, dt) {
    const p = M.p, D = h.D, sp = Diff().espd; h.t += dt; h.flash = Math.max(0, h.flash - dt); h.inv = Math.max(0, (h.inv || 0) - dt); h.x += h.kx * dt; h.z += h.kz * dt; h.kx = damp(h.kx, 0, 7, dt); h.kz = damp(h.kz, 0, 7, dt); h.rollCd -= dt; h.cd -= dt * sp; h.move = damp(h.move, 0, 9, dt);
    const clampIn = () => { const d = dist2(h.x, h.z, 0, 0); if (d > M.R) { h.x *= M.R / d; h.z *= M.R / d; } }, walk = (a, v) => { h.x += Math.sin(a) * v * dt; h.z += Math.cos(a) * v * dt; h.move = 1; h.ph += dt * 11; };
    if (h.down) { h.down = Math.min(1, h.down + dt * 1.6); const d = dist2(h.x, h.z, 0, 0) || 1; if (d < M.R - 1) { h.x += h.x / d * dt * 5; h.z += h.z / d * dt * 5; } clampIn(); return; } if (h.stun > 0) { h.stun -= dt; clampIn(); return; }
    if (h.roll) { h.roll += dt / 0.42; h.x += Math.sin(h.ra) * 14 * dt; h.z += Math.cos(h.ra) * 14 * dt; h.inv = 0.05; if (h.roll >= 1) h.roll = 0; clampIn(); return; }
    // They watch the floor for your attacks, like you always did.
    for (const t of M.tele) if (t.mine) { if (!t.seen.has(h)) t.seen.set(h, { go: Math.random() < { xhard: 0.72, normal: 0.6, lowkey: 0.52, easy: 0.42, highkey: 0.25 }[S.diff], at: rnd(0.16, 0.34) }); const s = t.seen.get(h); if (s.go && t.t > s.at && h.rollCd <= 0 && Tele.inside(t.k, h.x, h.z, 0.7)) { const k = t.k; let a = Math.atan2(h.x - (k.circle ? k.circle[0] : p.x), h.z - (k.circle ? k.circle[1] : p.z)); if (k.line) a = k.line[2] + (((h.x - k.line[0]) * Math.cos(k.line[2]) - (h.z - k.line[1]) * Math.sin(k.line[2])) > 0 ? 1.57 : -1.57); h.ra = h.yaw = a; h.roll = 0.001; h.rollCd = 2.3; h.atk = null; h.drink = 0; Snd.play('roll'); return; } }
    const d = dist2(h.x, h.z, p.x, p.z), face = Math.atan2(p.x - h.x, p.z - h.z);
    if (h.drink > 0) { h.drink -= dt; if (h.drink <= 0) { h.pots--; h.hp = Math.min(h.max, h.hp + h.max * 0.35); Snd.play('drink'); M.burst(h.x, 1.4, h.z, ['#8fe39a'], 12, 4, 0.16); M.pops.push({ x: h.x, y: 2.8, z: h.z, t: 'Potion', c: '#8fe39a', a: 0 }); } return; } if (h.hp < h.max * 0.35 && h.pots > 0 && d > 5) { h.drink = 1.1; h.yaw = face; return; }
    if (h.atk) { h.atk.t += dt * sp; h.atk.k = Math.min(1, h.atk.t / h.atk.dur); h.yaw = turn(h.yaw, face, dt * 3); if (h.atk.k > 0.42 && !h.atk.done) { h.atk.done = true; if (D.gun) { const v = 12.5, a = face; M.bolts.push({ m: M.add(mk([['ball', [0.26, 0], [0, 0, 0], '#6fe8ff', { glow: true }]]), h.x, 1.5, h.z), vx: Math.sin(a) * v, vz: Math.cos(a) * v, t: 0, dmg: D.dmg }); Snd.play('laser'); } else if (!h.atk.big && d < D.far + 2) { this.hurtMe(M, D.dmg, h.x * 0.4 + p.x * 0.6, h.z * 0.4 + p.z * 0.6); Snd.play('swing'); } } if (h.atk.k >= 1) h.atk = null; return; }
    if (M.fall) return; if (h.cd <= 0 && d < D.far + (D.gun ? 4 : 1.3)) {
      h.yaw = face; if (D.king && Math.random() < 0.62) { const line = Math.random() < 0.4; h.cd = 1.5; h.atk = { cls: 'sword', n: M.combo++ % 3, t: 0, dur: 1.9, k: 0, big: 1 }; this.mark(M, line ? { line: [h.x, h.z, face, 1.3, 11] } : { cone: [h.x, h.z, face, 1, 6] }, 0.8 / sp, { by: h, dmg: D.dmg * 1.7 }); Snd.play('warn'); return; }
      h.atk = { cls: h.rig.cls || 'sword', n: Math.floor(rnd(2)), t: 0, dur: D.gun ? 0.4 : 0.65, k: 0 }; h.cd = (D.gun ? 0.75 : 1.5) * rnd(0.8, 1.3); return;
    }
    if (D.blink && d > 7 && h.rollCd <= 0) { h.rollCd = 3; M.burst(h.x, 1.4, h.z, ['#5cf2e0', '#ff7ad9'], 12, 5, 0.2); const a = p.yaw + Math.PI + rnd(-0.6, 0.6); h.x = p.x + Math.sin(a) * 3.4; h.z = p.z + Math.cos(a) * 3.4; Snd.play('glitch'); clampIn(); return; }
    if (d > D.far + 1) walk(face, D.spd * sp); else if (d < D.far - 1.2) walk(face + Math.PI, D.spd * 0.8 * sp); else walk(face + h.side * 1.45, D.spd * 0.5 * sp); if (Math.random() < dt * 0.3) h.side = -h.side; for (const o of M.team) if (o !== h && !o.down) { const q = dist2(o.x, o.z, h.x, h.z); if (q < 1.6 && q > 0.01) { h.x += (h.x - o.x) / q * dt * 4; h.z += (h.z - o.z) / q * dt * 4; } } h.yaw = turn(h.yaw, face, dt * 9); clampIn();
  },
  step(M, dt) {
    const p = M.p; if (M.fall) { M.fall += dt; if (M.fall > 3.4) this.reset(M); }
    else { const mx = stickX(), my = stickY(), m = Math.min(1, Math.hypot(mx, my)); if (m > 0.1 && (!p.act || (p.act.kind === 'cleave' && p.act.hit))) { p.yaw = turn(p.yaw, Math.atan2(mx, my), dt * 9); p.x += mx * 6.4 * dt; p.z += my * 6.4 * dt; } p.move = damp(p.move, p.act ? 0 : m, 9, dt); p.ph += dt * 6.5 * p.move; this.act(M, dt); const d = dist2(p.x, p.z, 0, 0); if (d > M.R - 0.8) { p.x *= (M.R - 0.8) / d; p.z *= (M.R - 0.8) / d; } }
    for (const h of M.team) this.hero(M, h, dt);
    for (const t of M.tele) { t.t += dt; const k = t.t / t.time; t.m.material.opacity = 0.16 + k * 0.38; if (t.by && (t.by.down || t.by.stun > 0)) t.t = 99; else if (k >= 1 && !t.done) { t.done = true; if (t.mine) for (const h of M.team) if (Tele.inside(t.k, h.x, h.z, 0.4)) this.hitHero(M, h, t.dmg, p.x, p.z); if (!t.mine) { Snd.play('heavy'); if (Tele.inside(t.k, p.x, p.z, 0.5)) this.hurtMe(M, t.dmg); if (t.k.line) { t.by.x += Math.sin(t.k.line[2]) * 9; t.by.z += Math.cos(t.k.line[2]) * 9; } } } if (t.t > t.time) t.g.removeFromParent(); } M.tele = M.tele.filter(t => t.t <= t.time);
    for (const b of M.bolts) { b.t += dt; b.m.position.x += b.vx * dt; b.m.position.z += b.vz * dt; if (dist2(b.m.position.x, b.m.position.z, p.x, p.z) < 1.25 && p.y < 2) { b.t = 9; this.hurtMe(M, b.dmg, b.m.position.x, b.m.position.z); } if (b.t > 2.4) b.m.removeFromParent(); } M.bolts = M.bolts.filter(b => b.t <= 2.4);
    if (M.phase === 'talk') { M.wait -= dt; if (M.wait <= 0) M.phase = 'fight'; } if ((M.phase === 'fight' || M.phase === 'talk') && !M.fall && !this.live(M).length) { M.phase = 'gap'; M.wait = M.round === RAID.length - 1 ? 3.4 : 2.8; if (M.round === RAID.length - 1) { Tell.now('Then you are me now. I am so sorry.', 'Vesper'); Snd.music(null); } }
    else if (M.phase === 'gap') { M.wait -= dt; if (M.wait <= 0) { M.round++; if (M.round >= RAID.length) { M.win(); return; } this.start(M); } }
    if (M.phase === 'fight' && M.round === 2 && !M.fall) { M.chat -= dt; if (M.chat <= 0 && !Tell.cur) { M.chat = rnd(3.2, 5); const h = pick(this.live(M)); if (h) Tell.say(pick(CHATTER), h.name); } }
  },
  anim(M, dt) {
    const p = M.p, A = p.act; p.hurt = Math.max(0, p.hurt - dt); M.show = damp(M.show, M.hp, 6, dt); const e = p.hurt > 0 ? 0.5 : 0; M.rig.mat.emissive.setRGB(e, e * 0.2, e * 0.2); M.rig.root.position.set(p.x, p.y, p.z); M.rig.root.rotation.y = p.yaw; const k = A ? A.t < A.time ? A.t / A.time * 0.3 : 0.3 + Math.min(1, (A.t - A.time) / 0.3) * 0.5 : 0; poseHuman(M.rig, { t: M.t, speed: p.move, phase: p.ph, air: p.y > 0.4, atk: A ? { cls: 'sword', n: A.kind === 'slam' ? 2 : A.n || 0, k, thrust: A.kind === 'charge' } : null, sit: M.fall ? Math.min(1, M.fall * 2) : 0 });
    for (const h of M.team) { const f = h.flash > 0 ? 0.8 : 0; h.rig.mat.emissive.setRGB(f, f, f); h.rig.root.position.set(h.x, 0, h.z); h.rig.root.rotation.y = h.yaw; if (h.rig.type === 'moth') { poseMoth(h.rig, { t: h.t, phase: h.ph, speed: h.move, air: !!h.roll, atk: h.atk ? h.atk.k : 0 }); if (h.down) h.rig.body.position.y = 0.36; } else poseHuman(h.rig, { t: h.t, speed: h.move, phase: h.ph, atk: h.atk, roll: h.roll, sit: h.down ? h.down : 0, cast: h.drink > 0 ? 0.4 : 0 }); }
    for (const f of M.fx) { f.t += dt * 2.2; f.m.scale.setScalar(1 + (f.r - 1) * ease(f.t)); f.m.material.opacity = 1 - f.t; if (f.t >= 1) f.m.removeFromParent(); } M.fx = M.fx.filter(f => f.t < 1);
  },
  cam(M, c, dt) { M.cx = damp(M.cx || 0, M.p.x * 0.6, 4, dt); M.cz = damp(M.cz || 0, M.p.z * 0.85, 4, dt); c.position.set(M.cx, 15, M.cz + 16.5); c.lookAt(M.cx, 0.6, M.cz + 0.9); },
  cool: M => ({ roll: M.p.cdC / 4, jump: M.p.cdS / 5.5 }),
  // Your health goes where a boss's health goes, and theirs goes where yours always was.
  bars(M, c) {
    const W = innerWidth, w = Math.min(400, W * 0.42), x = W / 2 - w / 2, H = innerHeight, y = H - 34; c.textAlign = 'center'; c.font = '400 22px Germania'; c.lineWidth = 4; c.strokeStyle = 'rgba(12,14,38,.85)'; c.strokeText('The Lamplighter', W / 2, y - 7); c.fillStyle = '#fff'; c.fillText('The Lamplighter', W / 2, y - 7); c.fillStyle = 'rgba(10,12,34,.8)'; c.fillRect(x, y, w, 12); const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#b98aff'); g.addColorStop(1, '#ff8a4a'); c.fillStyle = g; c.fillRect(x + 1, y + 1, (w - 2) * clamp(M.show / 100, 0, 1), 10);
    c.textAlign = 'left'; M.team.filter(h => RAID[clamp(M.round, 0, RAID.length - 1)].who.includes(h.id)).forEach((h, i) => { const q = 14 + i * 33, lx = 76; c.font = '900 15px Overlock'; c.strokeText(h.name, lx, q + 11); c.fillStyle = h.down ? '#b9a8a8' : '#fff'; c.fillText(h.name, lx, q + 11); for (let k = 0; k < h.pots; k++) { c.fillStyle = '#ff6d7a'; c.beginPath(); c.arc(lx + 104 + k * 13, q + 6, 5, 0, TAU); c.fill(); } c.fillStyle = 'rgba(10,12,34,.8)'; c.fillRect(lx, q + 15, 112, 9); c.fillStyle = '#ee6a5a'; c.fillRect(lx + 1, q + 16, 110 * clamp(h.hp / h.max, 0, 1), 7); });
  },
};

// ---- The chapter in town ----
const Chapter4 = {
  hot: () => S.heard4 && !S.ended4, big: { x: 0, z: 4.6 },
  dark(l, quiet) { l.o.children.forEach(q => { q.visible = false; }); l.s.op = 0; l.s.material.opacity = 0; if (l.pl) l.pl.intensity = 0; if (l.pl) { const m = mk([['cyl', [0.7, 0.7, 1.7, 6], [0, 5.2, 0], '#221e34']]); m.position.y = G.world.height(0, 0); G.world.scene.add(m); } if (!quiet) { Snd.play('page'); Snd.play('dead'); Fx.burst(l.x, G.world.height(l.x, l.z) + (l.pl ? 5 : 2.9), l.z, ['#8a7a94', '#5a5468'], 18, 2, 0.3, 1.6, -1.5); } },
  town(W) {
    { const x = 14, z = -17, y = Math.atan2(-x, 4 - z); W.place(stall('#ffcf4a', '#5a4aa8', [[-1.3, 5], [-0.4, 8], [0.6, 3], [1.4, 6]].flatMap(([q, n]) => [...Array(n).keys()].map(i => ['cyl', [0.24, 0.24, 0.09, 10], [q + (i % 2) * 0.03, 1.12 + i * 0.1, 0], i % 2 ? '#ffcf4a' : '#e8a42c']))), x, z, y); const s = wordMesh('ADS', 0.13, '#ffe27a', 1.6, { glow: true }); s.position.set(x + Math.sin(y) * 0.9, W.height(x, z) + 3.6, z + Math.cos(y) * 0.9); s.rotation.y = y; W.scene.add(s); for (const k of [-1.6, 0, 1.6]) W.addSolid(x + Math.cos(y) * k, z - Math.sin(y) * k, 0.95); G.person(66, x - Math.sin(y) * 1.1, z - Math.cos(y) * 1.1, y, '#5a4aa8', { head: [['cyl', [0.2, 0.2, 0.3, 9], [0, 0.5, 0], '#2a2350'], ['cyl', [0.33, 0.33, 0.05, 10], [0, 0.36, 0], '#2a2350'], ['cyl', [0.21, 0.21, 0.06, 9], [0, 0.42, 0], '#ffcf4a']] }); G.spots.push({ x: x + Math.sin(y) * 1.6, z: z + Math.cos(y) * 1.6, r: 3.1, label: 'The Coin Shop', fn: () => UI.bank(), dot: '#ffcf4a', name: 'The Coin Shop' }); }
    if (isDark()) { const b = G.bigLamp; this.dark(b, true); const e = this.ember = glowSprite('#ff9a4a', 1.1, 0.8); e.position.set(0.15, W.height(0, 0) + 4.62, 0.95); W.scene.add(e); G.spots.push({ ...this.big, r: 3.2, label: S.c5 ? 'Follow the small light' : 'Look into the lamp', gone: () => S.c5 > 1, fn: () => Story5.lamp(), dot: '#ff9a4a', name: 'The great lamp' }); return; }
    if (S.c4 === 3 && !S.ended4) { G.lamps.forEach((l, i) => { if (S.out.includes(i)) { this.dark(l, true); return; } G.spots.push({ x: l.x, z: l.z, r: 2.6, label: 'Put out the lamp', gone: () => S.out.includes(i), fn: () => this.snuff(l, i), dot: '#ffb43c', name: 'A lamp' }); }); if (S.lampOut) this.dark(G.bigLamp, true); G.spots.push({ ...this.big, r: 3.4, label: S.lampOut ? 'Climb the tower' : 'Put out the great lamp', gone: () => S.out.length < 6, fn: () => S.lampOut ? this.ready() : this.last(), dot: '#ff5a3c', name: S.lampOut ? 'The tower' : 'The great lamp' }); }
  },
  snuff(l, i) { S.out.push(i); saveNow(); this.dark(l); UI.talk(Story4.lamps[S.out.length - 1]); },
  goal() {
    if (!S.ended3 || S.ended5) return null; if (S.ended4) return 'It is dark again. To be continued'; if (!S.heard4) { G.goal = { x: 4.6, z: -5.4 }; return 'Talk to Elder Isolde'; }
    if (S.c4 === 1) { G.goal = { x: 0, z: -30 }; return 'Take the north gate to The Long Noon'; } if (S.c4 === 2) { G.goal = { x: -6.5, z: -4.5 }; return 'Talk to Vesper'; }
    if (S.out.length < 6) { const h = G.hero; let b = null, bd = 1e9; G.lamps.forEach((l, i) => { const d = dist2(l.x, l.z, h.x, h.z); if (!S.out.includes(i) && d < bd) { bd = d; b = l; } }); G.goal = b; return `Put out the lamps: ${S.out.length} of 6`; } G.goal = this.big; return S.lampOut ? 'Climb the tower' : 'Put out the great lamp';
  },
  last() { UI.talk([['Wren', 'This one has been burning for a thousand years. You used to sleep next to it, so that it would never go out.'], ['Wren', 'It is all right. I asked you to.']], () => this.ready()); },
  // The great lamp is only put out once. Whoever leaves the last fight finds it dark, and goes straight up the tower.
  ready() { const lit = !S.lampOut, p = UI.open('fair'); UI.head(p, lit ? 'The great lamp' : 'The tower'); const b = el('div', 'scroll booth'); b.append(el('p', '', lit ? 'The last lamp fills the sword. Then you climb the tower, and your friends will be waiting there.' : 'The great lamp is dark and the sword is full. Your friends are still waiting at the top.'), el('p', '', 'Attack swings the sword, ↻ charges and ↑ jumps on somebody. Your attacks are drawn on the floor in purple. They can see them too.')); p.append(b); const a = el('div', 'acts2'); a.append(btn(lit ? 'Put it out' : 'Climb up', () => { UI.close(); if (lit) { S.lampOut = true; saveNow(); this.dark(G.bigLamp); } this.climb(); }, 'main'), btn('Not yet', () => UI.close())); p.append(a); },
  climb() { UI.card(null); Mini.start('villain', { page: true, done: () => Story4.top() }); },
};

// ---- The scenes ----
const Story4 = {
  arrive: { far: ['Nova', "This is where the pieces landed. It's so dark here that even the dark looks nervous. Stay close, everybody."], noon: ['Wren', 'This is Goldmeadow. It was green last week. Stay in the shade, lamplighter. I know how that sounds, coming from me.'] },
  boss: { gap: ['Vesper', 'It is the hole in the middle of the sun. It got up and followed us home.'], sleepless: ['Wren', 'It is Mossback. He has been awake for nine days. Oh, his poor eyes.'] },
  elder() {
    if (S.c5 > 0) return Story5.elder(); if (S.ended4) return pick([[['Elder Isolde', 'People ask me who broke the sun. I tell them that I am old, and that I forget.'], ['Elder Isolde', 'You did what I would have done. I am glad that I will never have to say that out loud again.']], [['Elder Isolde', 'The fields are cooling down. Things will grow again, if we find some light for them.'], ['Elder Isolde', 'You used to know how to do that.']]]);
    if (!S.heard4) return [['Elder Isolde', 'Lamplighter. What time do you think it is?'], ['Elder Isolde', 'It is four in the morning.'], ['Elder Isolde', 'Look up.']];
    return { 1: [['Elder Isolde', 'Goldmeadow is burning. There are stones of pure noon out there, holding the day in place. Break them, and you will get a little evening back.'], ['Elder Isolde', "Take my parasol. Well. Buy it. Nova's Workshop is selling it for me."]], 2: [['Elder Isolde', 'Nobody has slept. The children have stopped crying, and that is worse.'], ['Elder Isolde', 'Vesper is asking for you.']], 3: [['Elder Isolde', 'You are putting the lamps out.'], ['Elder Isolde', '...'], ['Elder Isolde', 'I will not ask. Do the one by my door last, please.']] }[S.c4] || [['Elder Isolde', 'Go to Goldmeadow. Hurry.']];
  },
  vesper() {
    if (S.c5 > 0) return Story5.vesper(); if (S.ended4) return pick([[['Vesper', 'I am not angry. I know that face. I wore it for a year.']], [['Vesper', 'They will need somebody to hate for a while. I can show you how to stand still for it.']], [['Vesper', 'I still make the porridge every morning. Well. Every time I wake up. I make two bowls.']]]); if (!S.heard4) return null;
    return S.c4 === 3 ? [['Vesper', "Vulkar's sword drinks light. That is how it could break a sun. Fill it with the town's lamps, all of them, and it will do it one more time."], ['Vesper', 'You and I will find the pieces again afterwards. We have done it before. And Wren will help us.'], ['Wren', '...']] : [['Vesper', 'When I broke it, it was too dark. Now it is too bright. I am starting to think that it is a very difficult thing, a sun.']];
  },
  narrator() { if (S.c5 > 0) return Story5.narrator(); return S.ended4 ? [['The Narrator', pick(['I wrote it down exactly as it happened. It is the worst thing that I have ever written.', 'You want me to change it. I tried. The ink will not go anywhere else.', 'I have left the next page blank. I did not write The End on it. Look. I did not.'])]] : [['The Narrator', pick(['This is not me. I want to be very clear that this is not me.', 'I skipped ahead. I should not have skipped ahead. Please do not ask me what I read.'])]]; },
  lamps: [
    [[null, 'The lamp by the west road went out.'], ['Tansy', 'Good. It was too bright anyway. Everything is too bright.']], [[null, 'The second lamp went out.'], ['Little Pip', 'You are the LAMPLIGHTER. You are doing it wrong.']], [[null, 'The third lamp went out. The sword was getting warm.'], ['Wren', 'Remember when we only had these? I could count all the light in the world.']],
    [[null, 'The fourth lamp went out.'], ['Osric', 'I am not looking. If anybody asks me, I was not looking.']], [[null, 'The fifth lamp went out.'], ['Wren', 'You have not told Papa yet. About me.'], ['Wren', 'Good. Do not. He would stop you, and he would be right, and then everybody would burn.']], [[null, 'The sixth lamp went out. Now there was only one.']],
  ],
  begin() {
    const W = G.world, h = G.hero; UI.toastClear(); Tell.clear(); Story2.alone(); h.x = 2.4; h.z = 7; h.yaw = 2.8; h.y = gy(h.x, h.z); drawSun(5); const s = W.sunDir, sky = [s.x * 100, s.y * 100, s.z * 100], set = () => { S.heard4 = true; S.c4 = 1; drawSun(6); G.r.toneMappingExposure = 1.22; }; Snd.music('dawn');
    Scene.play([
      { d: 6, cam: [at(-9, 1.6, 24), at(-6, 2.2, 20)], look: [[0, 14, -20], [0, 17, -24]], text: 'For a few weeks, the sun came up over Lanternhold every single morning.' },
      { d: 5, cam: [at(4, 1.8, 13), at(3, 1.8, 14)], look: [sky, sky], text: 'Then, one Tuesday, it did not go down.', on: () => { Snd.music('noon'); }, tick: k => { if (k > 0.4 && !W.sw) { W.sw = true; drawSun(6); Snd.play('light'); G.shake = 0.4; } }, must: set },
      { d: 5, cam: [at(16, 7, 20), at(11, 6, 21)], look: [[0, 2, 0], [0, 2, -4]], text: 'Nobody minded at first. The children stayed up late. There was a party. On the third day, people started closing their shutters. On the sixth, the wells ran dry.', on: set },
      { d: 4, who: 'Nova', text: "I flew up to take a look. It's getting bigger. It's going to keep getting bigger.", cam: [at(3.4, 1.8, 11.4), at(3, 1.8, 11)], look: [at(5, 1.5, 7.4), at(5, 1.5, 7.4)], on: () => { Scene.actor('n', calm(novaModel()), 5, 7.4, -0.6); } },
      { d: 4, who: 'Vesper', text: 'It was broken in four and pushed back together by hand. None of us is a maker of suns. Something in it does not fit.', cam: [at(-0.6, 1.8, 11.8), at(-0.4, 1.8, 11.4)], look: [at(-1.4, 1.8, 7.6), at(-1.4, 1.8, 7.6)], on: () => { Scene.actor('v', calm(vesperModel()), -1.4, 7.6, 0.5); } },
      { d: 4, who: 'Wren', text: 'Maybe it is only tired. Maybe it just needs somebody to show it how evening works. Come on. We always fix it!', cam: [at(4.2, 1.9, 10.6), at(3.9, 1.9, 10.2)], look: [at(2.4, 1.9, 7), at(2.4, 1.9, 7)] },
      { d: 3, cam: [at(4, 1.8, 13), at(4, 2.4, 16)], look: [sky, sky], on: () => UI.card('Chapter 4', 'The Long Day') },
    ], () => { set(); saveNow(); this.back('Take the north gate. A new land is open.'); });
  },
  back(toast) { G.load('town'); if (toast) setTimeout(() => UI.toast(toast), 900); },
  won(done) {
    const A = G.world.arena, W = G.world, h = G.hero; h.x = A.x + 3; h.z = A.z + 5; h.yaw = -2.6; h.y = gy(h.x, h.z); h.atk = null; h.roll = 0; h.move = 0; const y = gy(A.x, A.z); G.r.toneMappingExposure = 1.05; W.lightTo = 0; Snd.music('blank'); const near = (a, b) => ({ d: 5, cam: [at(A.x + a, 2.2, A.z + 10), at(A.x + b, 2.1, A.z + 9.4)], look: [[A.x, y + 1.6, A.z], [A.x, y + 1.6, A.z]] }); let m;
    Scene.play([
      { ...near(-4, -3.4), text: 'The last noon stone went dark, and for the first time in nine days there was an evening. It was only as big as a field.', on: () => { m = Scene.actor('m', bossModel('mossback'), A.x, A.z, 0.2, { sit: 0.4 }); }, must: () => { W.lightTo = 0; } },
      { ...near(3.6, 3), who: 'Wren', text: 'Shh. Look. He is lying down.', tick: k => { if (m) m.pose.sit = 0.4 + k * 0.6; } },
      { ...near(-3, -2.4), text: 'Old Mossback closed his eyes. He was asleep before the grass had finished moving.' },
      { ...near(2.8, 2.2), who: 'Wren', text: 'We did it! That is how you do it! We just have to do that for the whole... for the whole sky.' },
      { ...near(-2, -1.6), who: 'Wren', text: 'Lamplighter? I feel a bit funny.' },
    ], done);
  },
  lullaby() {
    UI.talk([['Vesper', 'You got an evening back. One field of it.'], ['Vesper', 'It will not be enough. But listen. Nobody in this town has slept for nine days. They cannot think. They can hardly stand.'], ['Vesper', 'When Wren was small and it was light outside, her mother used to sing. I cannot sing it. I have tried. My voice stops.'], ['Wren', 'I can! I remember it! You play, lamplighter, and I will sing.']], () => { Story4.sing(); });
  },
  sing() { UI.card(null); Mini.start('lullaby', { page: true, done: () => { S.c4 = 3; S.out = []; S.lampOut = false; S.own.musicbox = S.own.musicbox || 0; saveNow(); this.truth(); } }); },
  truth() {
    UI.toastClear(); G.build('town'); G.mode = 'play'; Story2.alone(); const h = G.hero; h.x = 2.2; h.z = 6.4; h.yaw = 0.5; h.y = gy(h.x, h.z); G.wrenAt = [3.7, h.y + 1.85, 8]; G.wren.scale.setScalar(1.6); for (const p of G.folk) p.rig.root.visible = false; Snd.music('blank'); const near = (a, b) => ({ d: 5, who: 'Wren', cam: [at(4.6 + a, 1.9, 11.6), at(4.4 + a, 1.9, 11 - b)], look: [at(3.1, 1.65, 7), at(3.2, 1.7, 7)] });
    Scene.play([
      { d: 5, cam: [at(16, 8, 20), at(10, 6, 21)], look: [[0, 2, 0], [0, 2, -4]], text: 'All over Lanternhold, people slept. Nobody in the street was awake, except for two.' },
      { ...near(0, 0), text: 'I left out the last note. Did you notice?' }, { ...near(-0.8, 0.2), text: 'I could not reach it. I am very tired, and I know why now.' },
      { ...near(0.4, 0.3), text: 'There was a hole in the middle, when we put the sun back. The pieces never fitted. So I went and sat in the hole. I have been holding it together.' },
      { ...near(-0.4, 0.5), text: 'If I let go, it falls apart. But while I hold on, it cannot set. It just gets hotter. I tried so hard to be a sun. I think I am only a lamp.' },
      { ...near(0.2, 0.7), text: 'Papa has the sword. It will work if you fill it with light. But you can never tell him where I am.' },
      { d: 5, who: 'Wren', cam: [at(1.2, 1.9, 4.2), at(1, 1.9, 3.8)], look: [at(3, 1.7, 8), at(3, 1.7, 8)], text: 'You put lamps out sometimes, don\'t you? When it is time?' },
    ], () => { G.wrenAt = null; G.wren.scale.setScalar(1); saveNow(); this.back('New with your charms: <b>Wren\'s Music Box</b>'); });
  },
  // ---- the top of the tower. The shots are the same as in the very first scene of the game ----
  top() {
    G.build('town'); G.mode = 'play'; UI.toastClear(); Tell.clear(); Story2.alone(); G.lamps.forEach(l => Chapter4.dark(l, true)); Chapter4.dark(G.bigLamp, true); for (const p of G.folk) p.rig.root.visible = false; const W = G.world, h = G.hero, st = this.st = mk([['cyl', [2.2, 2.8, 3.6, 8], [0, 1.6, 0], '#54497e']]); st.position.set(0, gy(0, -24), -24); W.scene.add(st); this.stand(); Snd.music('blank'); const X = 0.9, Y = gy(0, -24) + 5.4; G.wrenAt = [X, Y, -22.8]; const near = (a, b) => ({ d: 5, cam: [at(a, 3.4, -18), at(b, 3.4, -18.6)], look: [[0.3, gy(0, -24) + 5.6, -24], [0.3, gy(0, -24) + 5.7, -24]] });
    Scene.play([
      { d: 5, ...near(-2.4, -1.8), who: 'Wren', text: 'You came all the way up here with me. You always do.' }, { ...near(2.2, 1.7), who: 'Wren', text: 'Do not be sad. I had a whole extra story. I got to be a moth!' },
      { ...near(-1.4, -1), who: 'Wren', text: 'It will not hurt. It is only evening.' },
    ], () => this.choose(false));
  },
  stand() { const h = G.hero; h.x = 0; h.z = -24; h.y = gy(0, -24) + 3.4; h.yaw = 0.15; h.atk = null; h.roll = 0; h.move = 0; const it = S.eq.weapon; S.eq.weapon = 'sunbreaker'; freeRig(h.rig); h.rig = heroModel(S.eq); G.world.scene.add(h.rig.root); S.eq.weapon = it; h.sync(); },
  choose(waited) {
    const p = UI.open('fair'); UI.head(p, 'The sword is full.'); p.querySelector('.x').remove(); G.still = true; G.camPos.set(...at(1.4, 3.6, -17.6)); G.camLook.set(2.1, gy(0, -24) + 5.4, -24); const m = p.querySelector('.more'); if (m) m.remove(); const b = el('div', 'scroll last'); p.append(b); const go = fn => () => { $('panel').hidden = true; document.body.classList.remove('menu'); G.still = false; fn(); }; b.append(btn('Break the sun', go(() => this.ending()), 'main')); const w = btn(waited ? 'Wait (you know how this ends)' : 'Wait', go(() => this.wait())); w.disabled = waited; b.append(w);
  },
  wait() {
    const g = $('glare'), W = G.world; g.style.transition = 'opacity .4s'; const s = W.sunDir, near = { cam: [at(2, 3.4, -18), at(1.6, 3.4, -18.4)], look: [[0, gy(0, -24) + 5.6, -24], [0, gy(0, -24) + 5.6, -24]] };
    Scene.play([{ d: 6, ...near, text: 'The lamplighter waited. The day got brighter, and then brighter, until nobody could see anything at all.', tick: k => { G.r.toneMappingExposure = 1.22 + k * k * 9; g.style.opacity = k; } }, { d: 4, ...near, text: '...', tick: () => { G.r.toneMappingExposure = 12; } }, { d: 5, ...near, who: 'The Narrator', text: 'No. I read that one. There was nobody left in it to talk to. Go back.', on: () => { G.r.toneMappingExposure = 1.22; g.style.opacity = 0; Snd.play('page'); } }], () => { G.r.toneMappingExposure = 1.22; g.style.opacity = 0; g.style.transition = ''; this.choose(true); });
  },
  ending() {
    const L = G.lamps[0], pip = (a, b, d) => at(L.x + a, d, L.z + b), W = G.world, h = G.hero, s = W.sunDir, sky = [s.x * 100, s.y * 100, s.z * 100]; this.stand(); W.broke = false;
    const night = () => { drawSun(0); W.applyLight(0); W.lightTo = 0; G.wren.visible = false; G.r.toneMappingExposure = 0.78; h.castUp = 0; }, down = () => { this.st.visible = false; h.x = 0; h.z = 40; h.y = gy(0, 40); };
    Scene.play([
      { d: 6, cam: [at(3, 1.4, -14), at(2.2, 1, -16)], look: [at(0, 6.4, -24), at(0, 7.4, -24)], text: 'Then the lamplighter raised a sword to the sky.', on: () => { G.wrenAt = [s.x * 30, 40, s.z * 30 - 24]; Snd.music(null); }, tick: k => { h.castUp = Math.max(0.001, ease(k * 2)); } },
      { d: 4.6, who: 'Wren', text: 'Goodnight, lamplighter.', cam: [at(0, 2, 10), at(0, 2, 10)], look: [sky, sky], on: () => { G.wren.visible = false; } },
      { d: 3.4, cam: [at(0, 2, 10), at(0, 2, 10)], look: [sky, sky], on: () => { Snd.play('skill'); }, tick: k => { if (k > 0.3 && !W.broke) { W.broke = true; drawSun(0); G.r.toneMappingExposure = 0.78; W.lightTo = 0; Snd.play('shatter'); Snd.play('boom'); G.shake = 1.2; Fx.burst(s.x * 60, s.y * 60, s.z * 60, ['#ffe27a', '#fff6cf', '#ff8a4a'], 90, 34, 1.6, 2.4, 4); for (let i = 0; i < 4; i++) dropRock(-60 + i * 40, -60, 5, 2.2, '#ffd75e', () => {}); } }, must: night },
      { d: 7, cam: [at(18, 9, 20), at(12, 7, 22)], look: [[0, 2, 0], [0, 2, -4]], text: 'The sun broke into four pieces, and they fell to the far ends of the world. The fields stopped burning. Everybody lived.', on: () => { night(); down(); Snd.music('dusk'); } },
      { d: 6, cam: [at(18, 9, 20), at(14, 8, 24)], look: [[0, 2, 0], [0, 2, -4]], text: 'Nobody could see who had done it. It was much too dark.' },
      { d: 5, who: 'Vesper', text: 'Wren?', cam: [at(3.4, 1.8, 12), at(3, 1.8, 11.6)], look: [at(1.4, 1.7, 7.6), at(1.4, 1.7, 7.6)], on: () => { const v = Scene.actor('v', calm(vesperModel()), 1.4, 7.6, 0.5); v.pose.sit = 0.8; } },
      { d: 5, cam: [at(3, 1.8, 11.6), at(4, 2.4, 14)], look: [at(1.4, 1.7, 7.6), at(1.4, 2.2, 7.6)], text: 'There was no answer. There had always been an answer.' },
      { d: 6, cam: [pip(4, 5, 1.8), pip(3.4, 4.2, 1.6)], look: [pip(0.5, 0, 1.7), pip(0.5, 0, 1.6)], text: 'Then somebody very small carried a match to the lamp by the west road, and lit it.', on: () => { Scene.drop('v'); const c = folk(35, { size: 0.68, cloth: '#c4483c' }); Scene.actor('p', c, L.x + 1, L.z + 0.7, 0.6, { cast: 0.5 }); const l = L; l.o.children.forEach(q => { q.visible = true; }); l.s.op = 0.6; l.s.material.opacity = 0.9; Snd.play('light'); } },
      { d: 5, who: 'Little Pip', text: 'I am the lamplighter now. I am going to find the monster who broke the sun.', cam: [pip(3.4, 4.2, 1.6), pip(2.8, 3.4, 1.4)], look: [pip(0.7, 0.2, 1.3), pip(0.8, 0.4, 1.1)] },
      { d: 5, cam: [at(-1, 1.7, 45), at(-0.6, 1.7, 44)], look: [at(0, 1.6, 40), at(0, 1.6, 40)], text: '"Good," said the monster. "Buy something with an edge first."', on: () => { h.yaw = Math.PI; h.castUp = 0; Scene.drop('p'); }, must: () => { down(); h.castUp = 0; } },
      { d: 6, cam: [at(0, 3, 46), at(0, 9, 54)], look: [at(0, 1.6, 36), at(0, 4, 10)], on: () => UI.card('Last Daylight', 'This was the bad ending.') },
      { d: 6, who: 'The Narrator', cam: [at(0, 9, 54), at(0, 10, 56)], look: [at(0, 4, 10), at(0, 5, 0)], text: 'I am not going to write The End under that. I refuse.', on: () => UI.card(null) },
    ], () => { night(); G.wrenAt = null; S.ended4 = true; S.last = 'The sun is broken. This time, it was you.'; S.own.sunbreaker = S.own.sunbreaker || 0; saveNow(); G.load('town'); setTimeout(() => UI.toast('New in your gear: <b>The Sunbreaker</b>'), 1400); });
  },
};
