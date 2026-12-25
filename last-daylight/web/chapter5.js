'use strict';
// Chapter 5, "Everybody": what was left in the lamp. This is the chapter with the good ending.
// Three more kinds of game (creeping up on yourself, rolling up every light in town, and a last fight in which
// everybody takes a turn), one more land, and evenings.

PAGES.hunt = { name: 'Little Pip and the Monster', song: 'hunt', quiet: true };
PAGES.roll = { name: 'A Very Small Light', song: 'roll', quiet: true };
PAGES.party = { name: 'The Gap', song: 'party', quiet: true };

// ======== You are Little Pip. Creep up on the monster, and stand still when it looks ========
STAGES.hunt = {
  lives: true, marks: [30, 21, 12, 0],
  init(M) {
    M.scene.background = new THREE.Color('#17143a'); M.scene.fog = new THREE.Fog('#17143a', 16, 62); M.sun.color.set('#8a9aff'); M.sun.intensity = 1.1; M.hemi.intensity = 0.95; M.z = 30; M.v = 0; M.ph = 0; M.step_ = 0; M.st = 'away'; M.wait = 2.6; M.look = 0; M.end = 0; M.scared = 0;
    const roof = ['#7a3a3a', '#2f4a74', '#5a4474', '#3f6a44'], p = [['box', [90, 0.4, 120], [0, -0.2, 0], '#2c4038'], ['box', [6, 0.42, 120], [0, -0.19, 0], '#5a4c58'], ['cyl', [2.6, 3, 0.5, 10], [0, 0.2, -2.4], '#6a6474'], ['cyl', [0.3, 0.45, 3.4, 8], [0, 2, -2.4], '#2c2840'], ['cyl', [0.72, 0.72, 1.7, 6], [0, 4.6, -2.4], '#221e34'], ['cone', [1.45, 1.2, 6], [0, 6, -2.4], '#7a3a3a']];
    for (let i = 0; i < 10; i++) { const x = (i % 2 ? 1 : -1) * (8 + (i * 7) % 3), z = 34 - i * 5.4; p.push(['box', [4.4, 3, 4], [x, 1.5, z], '#8a7a78'], ['cone', [3.7, 2, 4], [x, 4, z], roof[i % 4], { r: [0, Math.PI / 4, 0] }], ['box', [0.1, 0.7, 0.7], [x - Math.sign(x) * 2.2, 1.7, z + 0.8], i % 3 ? '#2a2348' : '#ffd98a', i % 3 ? {} : { glow: true }]); }
    for (const [x, z] of [[2.7, 29], [-2.8, 24], [2.9, 18], [-2.7, 13], [2.6, 8]]) p.push(['cyl', [0.4, 0.4, 0.9, 9], [x, 0.45, z], '#6b4a35'], ['cyl', [0.42, 0.42, 0.08, 9], [x, 0.6, z], '#3a3448']); M.add(mk(p));
    this.marks.slice(1, 3).forEach(z => M.add(mk([['cyl', [0.06, 0.06, 1.1, 6], [1.7, 0.55, z], '#6b4a35'], ['ball', [0.13, 1], [1.7, 1.2, z], '#ffb43c', { glow: true }]])));
    M.pip = folk(35, { size: 0.68, cloth: '#c4483c' }); M.add(M.pip.root, 0, 0, M.z); M.pip.root.rotation.y = Math.PI; M.light = M.add(new THREE.PointLight('#ffb46a', 16, 12, 1.4), 0, 1.4, M.z); M.flame = M.add(glowSprite('#ffb43c', 1.1, 0.9), 0.3, 1.1, M.z);
    M.mon = heroModel(S.eq); M.mon.root.scale.setScalar(1.7); M.add(M.mon.root, 0, 0, 0); M.mon.root.rotation.y = Math.PI; M.spark = M.add(glowSprite('#ff9a4a', 1, 0.8), 0, 1.7, -1); M.eyes = M.add(mk([['ball', [0.07, 0], [-0.14, 0, 0], '#ff5a3c', { glow: true }], ['ball', [0.07, 0], [0.14, 0, 0], '#ff5a3c', { glow: true }]]), 0, 2.6, 0.4); M.eyes.visible = false;
    Tell.say('At the other end of the street, somebody very small had found the monster.'); Tell.say('Hold to creep. Let go when it looks.', 'Little Pip');
  },
  hold: M => !!M.ptr || M.keys.Space || M.keys.KeyW || M.keys.ArrowUp || stickY() < -0.4,
  retry(M) { Tell.now(pick(['I was not scared. I was practising.', 'Again. Quieter. Like a cat. A cat with a poker.']), 'Little Pip'); },
  caught(M) { M.st = 'saw'; M.wait = 1.1; M.back = this.marks.find(z => z >= M.z && z < 99 && this.marks.filter(q => q >= M.z && q < z).length === 0); M.scared = 1; Snd.play('roar'); Snd.play('warn'); M.pops.push({ x: 0, y: 3.4, z: 0, t: 'It saw me!', c: '#ff7d6b', a: -0.5 }); M.hurt(); },
  step(M, dt) {
    if (M.end) { M.end += dt; if (M.end > 2.6) M.win(); return; } const sp = Math.sqrt(Diff().espd), near = 1 - M.z / 30;
    if (M.st === 'saw') { M.z = Math.min(M.back, M.z + dt * 9); M.ph += dt * 16; M.v = 3; M.wait -= dt; if (M.wait <= 0 && M.z >= M.back) { M.st = 'away'; M.wait = 1.6; M.v = 0; M.scared = 0; } return; }
    const go = this.hold(M); M.v = go ? Math.min(2.5, M.v + dt * 9) : Math.max(0, M.v - dt * 16); M.z -= M.v * dt; M.ph += dt * 4.4 * M.v; M.step_ += dt * M.v; if (M.step_ > 0.8) { M.step_ = 0; Snd.play('roll'); }
    const k = this.marks.filter(z => M.z <= z).length; if (k !== M.k) { M.k = k; if (k === 2) Tell.say('One more lamp. I can hear it breathing.', 'Little Pip'); if (k === 3) Tell.say('It is HUMMING. Why is it humming?', 'Little Pip'); }
    M.wait -= dt * sp; if (M.st === 'look' && M.v > 0.45 && M.seen <= 0) return this.caught(M); M.seen -= dt;
    if (M.wait <= 0) { if (M.st === 'away') { M.st = 'warn'; M.wait = lerp(0.75, 0.5, near); M.fake = M.z < 22 && Math.random() < 0.28; Snd.play('text'); M.pops.push({ x: 0, y: 3.4, z: 0, t: '?', c: '#ffe27a', a: 0 }); } else if (M.st === 'warn' && !M.fake) { M.st = 'look'; M.wait = rnd(0.9, 1.7); M.seen = 0.12; Snd.play('warn'); } else { M.st = 'away'; M.wait = rnd(1.5, 3) * lerp(1, 0.8, near); } }
    if (M.z <= 2.1) { M.end = 0.01; M.v = 0; M.st = 'away'; Snd.music(null); Tell.now('...It is crying.', 'Little Pip'); }
  },
  anim(M, dt) {
    const y = { away: Math.PI, warn: M.fake ? 2.5 : 2.1, look: 0, saw: 0 }[M.st]; M.my = damp(M.my === undefined ? Math.PI : M.my, y, M.st === 'look' ? 16 : 7, dt); M.mon.root.rotation.y = M.my; M.eyes.visible = M.my < 0.6; poseHuman(M.mon, { t: M.t, sit: M.end ? Math.min(0.9, M.end) : 0.25, speed: 0 }); M.spark.material.opacity = 0.6 + Math.sin(M.t * 5) * 0.2;
    M.pip.root.position.z = M.z; M.pip.root.rotation.y = M.st === 'saw' ? 0 : Math.PI; poseHuman(M.pip, { t: M.t, speed: clamp(M.v / 2.5, 0, 1) * (M.st === 'saw' ? 1 : 0.55), phase: M.ph, cast: M.st === 'saw' ? 0 : 0.35 }); M.light.position.z = M.z - 0.4; M.flame.position.set(0.3, 1.15 + Math.sin(M.t * 9) * 0.02, M.z - 0.35); M.status = M.end || M.ready > 0 ? '' : M.st === 'look' ? 'Do not move!' : '';
  },
  cam(M, c, dt) { M.cz = damp(M.cz === undefined ? M.z : M.cz, M.z, 5, dt); c.position.set(1.9, 2.5, M.cz + 4.6); c.lookAt(-0.1, 1.5, M.cz - 6); },
};

// ======== The spark rolls through town and picks up everything that can shine ========
const LIGHTS = [ // [size, how many, from, to, parts at size 1, name]
  [0.17, 26, 2, 12, [['box', [0.16, 1.5, 0.16], [0, 0, 0], '#e8d0a0'], ['ball', [0.34, 0], [0, 0.9, 0], '#ffb43c', { glow: true }]], 'a match'],
  [0.27, 24, 6, 20, [['cyl', [0.42, 0.46, 1.3, 7], [0, 0, 0], '#fff3dc'], ['cone', [0.24, 0.6, 5], [0, 0.95, 0], '#ffb43c', { glow: true }]], 'a candle'],
  [0.44, 20, 12, 30, [['box', [0.9, 1.1, 0.9], [0, 0, 0], '#ffe27a', { glow: true }], ['cone', [0.85, 0.5, 4], [0, 0.8, 0], '#4a4458', { r: [0, 0.78, 0] }], ['box', [1, 0.2, 1], [0, -0.6, 0], '#4a4458']], 'a lantern'],
  [0.7, 18, 18, 40, [['ball', [0.85, 1], [0, 0, 0], '#e8803a', { s: [1, 0.8, 1] }], ['cone', [0.16, 0.2, 3], [-0.3, 0.12, 0.72], '#ffe27a', { glow: true }], ['cone', [0.16, 0.2, 3], [0.3, 0.12, 0.72], '#ffe27a', { glow: true }], ['box', [0.7, 0.14, 0.2], [0, -0.22, 0.72], '#ffe27a', { glow: true }], ['cyl', [0.08, 0.1, 0.3, 5], [0, 0.78, 0], '#5f8a4f']], 'a pumpkin'],
  [1.15, 15, 24, 52, [['cyl', [0.1, 0.13, 2, 6], [0, 0, 0], '#4a4458'], ['box', [0.5, 0.6, 0.5], [0, 1.1, 0], '#ffe27a', { glow: true }], ['cone', [0.5, 0.36, 4], [0, 1.55, 0], '#4a4458', { r: [0, 0.78, 0] }]], 'a street lamp'],
  [1.8, 13, 32, 60, [['box', [1.9, 0.6, 0.9], [0, -0.5, 0], '#8a5f3c'], ['box', [2.1, 0.14, 1.3], [0, 0.72, 0], '#c4483c'], ['cyl', [0.06, 0.06, 1.3, 5], [-0.9, 0.1, 0.4], '#6b4a35'], ['cyl', [0.06, 0.06, 1.3, 5], [0.9, 0.1, 0.4], '#6b4a35'], ['ball', [0.2, 1], [-0.4, 0, 0], '#ffb43c', { glow: true }], ['ball', [0.2, 1], [0.3, 0, 0], '#ff9ad0', { glow: true }]], 'a market stall'],
  [2.9, 14, 40, 68, [['box', [1.5, 1.1, 1.4], [0, -0.4, 0], '#e2cda4'], ['cone', [1.3, 0.8, 4], [0, 0.55, 0], '#3f6a94', { r: [0, 0.78, 0] }], ['box', [0.3, 0.34, 0.06], [-0.4, -0.3, 0.71], '#ffe27a', { glow: true }], ['box', [0.3, 0.34, 0.06], [0.4, -0.3, 0.71], '#ffe27a', { glow: true }]], 'a whole house'],
  [4.4, 9, 48, 72, [['cyl', [0.5, 0.75, 2, 8], [0, -0.1, 0], '#e2cda4'], ['cone', [0.72, 0.6, 8], [0, 1.15, 0], '#c4483c'], ['box', [0.16, 2.6, 0.06], [0, 0.7, 0.66], '#fff0d0', { r: [0, 0, 0.5] }], ['box', [2.6, 0.16, 0.06], [0, 0.7, 0.66], '#fff0d0', { r: [0, 0, 0.5] }], ['box', [0.24, 0.3, 0.06], [0, -0.2, 0.62], '#ffe27a', { glow: true }]], 'the windmill'],
];
const GIVEN = [['Little Pip', 'Take my match! I have another one. Somewhere.'], ['Tansy', 'You can have the candle. I was only using it to worry.'], ['Osric', 'That is my good lantern! Oh. Oh, all right.'], ['Elder Isolde', 'Take the pumpkins, dear. All of them. They were looking at me.'], ['Cinder', 'Lamps are for sharing. I read it on a wall.'], ['Nova', 'You are picking up FURNITURE now?'], [null, 'Then it picked up a house. The people inside waved.'], ['Vesper', 'Is that... is that the windmill?']];
STAGES.roll = {
  pad: 'roll', goal: 7.2,
  init(M) {
    M.scene.background = new THREE.Color('#2a2a5c'); M.scene.fog = new THREE.Fog('#2a2a5c', 40, 150); M.sun.color.set('#a8b0ff'); M.sun.intensity = 2; M.hemi.intensity = 2; M.r = 0.36; M.x = M.z = 0; M.vx = M.vz = 0; M.end = 0; M.got = 0; M.stuck = []; M.tier = -1; M.bump = 0; M.R = 76;
    const p = [['cyl', [90, 90, 0.4, 40], [0, -0.2, 0], '#34503f'], ['cyl', [13, 13, 0.42, 26], [0, -0.19, 0], '#6a5c68']]; for (let i = 0; i < 4; i++) p.push(['box', [i % 2 ? 160 : 5, 0.41, i % 2 ? 5 : 160], [0, -0.19 + i * 0.002, 0], '#5a4c58']); for (let i = 0; i < 40; i++) { const a = i * TAU / 40, h = 7 + (i * 7) % 9; p.push(['cone', [9, h, 6], [Math.sin(a) * 88, h / 2 - 1, Math.cos(a) * 88], i % 2 ? '#2a3a44' : '#2f3450']); } M.add(mk(p));
    M.ball = M.add(new THREE.Group()); M.core = mk([['ball', [1, 2], [0, 0, 0], '#fff3c4', { glow: true }]]); M.ball.add(M.core); M.glow = M.add(glowSprite('#ffb46a', 5, 0.8)); M.lamp = M.add(new THREE.PointLight('#ffc88a', 20, 14, 1.2));
    M.things = []; LIGHTS.forEach(([s, n, a, b, parts, name], t) => { for (let i = 0; i < n; i++) { let x, z, k = 0; do { const w = rnd(TAU), d = rnd(a, b); x = Math.sin(w) * d; z = Math.cos(w) * d; } while (++k < 14 && M.things.some(o => dist2(o.x, o.z, x, z) < (o.s + s) * 1.25)); const m = mk(parts); m.scale.setScalar(s); m.rotation.y = rnd(TAU); M.add(m, x, s * (t === 1 || t === 4 || t === 7 ? 0.95 : 0.75), z); M.things.push({ m, s, x, z, t, name }); } });
    M.dark = [[0.3, 13], [0.55, 22], [0.9, 30], [1.4, 38], [1.4, 44], [2.2, 50], [3.4, 60], [3.4, 60]].map(([s, d], i) => { const a = i * 2.4, m = mk([['ball', [1, 1], [0, 0, 0], '#0e0b22'], ['ball', [0.16, 0], [-0.35, 0.25, 0.86], '#cfd8ff', { glow: true }], ['ball', [0.16, 0], [0.35, 0.25, 0.86], '#cfd8ff', { glow: true }]]); m.scale.setScalar(s); M.add(m, Math.sin(a) * d, s * 0.9, Math.cos(a) * d); return { m, s, x: Math.sin(a) * d, z: Math.cos(a) * d, dark: true, t: -1, a }; });
    Tell.say('Roll over small lights to pick them up. Then roll over bigger ones.', 'Wren');
  },
  take(M, o) {
    M.r = Math.cbrt(M.r ** 3 + 0.85 * o.s ** 3); M.best = Math.max(M.best || 0, M.r); M.got++; o.gone = true; Snd.note(62 + [0, 2, 4, 7, 9][M.got % 5] + 12 * (Math.floor(M.got / 5) % 2), 0.35, 0.2); if (o.s > 1.6) { Snd.play('land'); M.shake = 0.2; } M.burst(o.x, o.s, o.z, ['#ffe27a', '#ffffff'], 5, 3 + o.s * 3, 0.1 + o.s * 0.14);
    if (o.dark) { o.m.removeFromParent(); M.pops.push({ x: o.x, y: o.s * 2, z: o.z, t: 'Lit!', c: '#cfd8ff', a: 0 }); } else { M.ball.updateMatrixWorld(); M.ball.attach(o.m); o.m.position.setLength(M.r * 0.92); M.stuck.push(o.m); if (M.stuck.length > 42) M.stuck.shift().removeFromParent(); }
    if (o.t > M.tier) { M.tier = o.t; const [w, t] = GIVEN[o.t]; Tell.now(t, w); }
  },
  step(M, dt) {
    if (M.end) { M.end += dt; M.rise = (M.rise || 0) + dt * M.end * 9; if (M.end > 3.6) M.win(); return; }
    const mx = stickX(), my = stickY(), v = 4.2 + M.r * 2.1; M.vx = damp(M.vx, mx * v, 3.2, dt); M.vz = damp(M.vz, my * v, 3.2, dt); M.x += M.vx * dt; M.z += M.vz * dt; const d = dist2(M.x, M.z, 0, 0), m = M.R - M.r * 0.4; if (d > m) { M.x *= m / d; M.z *= m / d; } const sp = Math.hypot(M.vx, M.vz); if (sp > 0.05) { M.ax = M.ax || new THREE.Vector3(); M.ax.set(M.vz / sp, 0, -M.vx / sp); M.ball.rotateOnWorldAxis(M.ax, sp * dt / M.r); } M.bump -= dt;
    for (const o of M.dark) if (!o.gone) { o.a += dt * 0.4; o.calm = (o.calm || 0) - dt; const q = dist2(M.x, M.z, o.x, o.z), chase = !(o.calm > 0) && q < 9 + o.s * 4 && o.s > M.r * 0.8, a = chase ? Math.atan2(M.x - o.x, M.z - o.z) : o.a, s = chase ? 1.5 + o.s : 0.9; o.x += Math.sin(a) * s * dt; o.z += Math.cos(a) * s * dt; const e = dist2(o.x, o.z, 0, 0); if (e > 70) { o.x *= 70 / e; o.z *= 70 / e; } o.m.position.set(o.x, o.s * 0.9 + Math.sin(M.t * 3 + o.a) * 0.1 * o.s, o.z); o.m.rotation.y = a; }
    for (const o of [...M.things, ...M.dark]) { if (o.gone) continue; const q = dist2(M.x, M.z, o.x, o.z); if (q > M.r + o.s * 0.8) continue; if (o.s <= M.r * 0.92) { this.take(M, o); continue; } const a = Math.atan2(M.x - o.x, M.z - o.z), h = M.r + o.s * 0.8; M.x = o.x + Math.sin(a) * h; M.z = o.z + Math.cos(a) * h; const f = Math.max(2, sp * 0.6); M.vx = Math.sin(a) * f; M.vz = Math.cos(a) * f; if (M.bump <= 0) { M.bump = 0.7; Snd.play('hit'); M.shake = 0.25; if (o.dark) { M.r = Math.max(0.36, (M.best || 0) * 0.9, M.r * (1 - 0.05 * Diff().hurt)); /* never far below the best, so nobody gets stuck */ o.calm = 5; M.vx *= 3; M.vz *= 3; M.pops.push({ x: M.x, y: M.r * 2, z: M.z, t: 'Too big!', c: '#ff9a8a', a: 0 }); Snd.play('hurt'); } } }
    M.things = M.things.filter(o => !o.gone); if (M.r >= this.goal || !M.things.length) { M.end = 0.01; Snd.play('level'); Snd.play('light'); Tell.now('I can see the whole world from here!', 'Wren'); }
  },
  anim(M, dt) {
    M.show = damp(M.show || M.r, M.r, 5, dt); M.core.scale.setScalar(M.show * 0.96); const y = M.show + (M.rise || 0); M.ball.position.set(M.x, y, M.z); M.glow.position.copy(M.ball.position); M.glow.scale.setScalar(M.show * 5.4); M.lamp.position.set(M.x, y + M.show * 1.4, M.z + M.show); M.lamp.distance = 8 + M.show * 11; M.lamp.intensity = 14 + M.show * M.show * 26;
    const n = ['a pea', 'an apple', 'a cat', 'a barrel', 'a cow', 'a cart', 'a house', 'a church', 'a small sun'][[0.45, 0.7, 1, 1.6, 2.4, 3.6, 5, 7].filter(s => M.r >= s).length]; M.status = M.ready > 0 ? '' : `As big as ${n}`;
  },
  cam(M, c, dt) { const r = M.show || M.r; M.cr = damp(M.cr || r, r, 2, dt); c.far = 500; c.position.set(M.x, M.cr * 4.4 + 2.6, M.z + M.cr * 6.2 + 4.2); c.lookAt(M.x, M.cr * 0.9 + (M.rise || 0) * 0.96, M.z - M.cr * 1.2); if (M.scene.fog) { M.scene.fog.near = 26 + M.cr * 9; M.scene.fog.far = 80 + M.cr * 26; } },
  bars(M, c) { const W = innerWidth, w = Math.min(320, W * 0.36), x = W / 2 - w / 2, y = innerHeight - 24, k = clamp(Math.log(M.r / 0.36) / Math.log(this.goal / 0.36), 0, 1); c.fillStyle = 'rgba(10,12,34,.75)'; c.fillRect(x, y, w, 10); const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#ff9a4a'); g.addColorStop(1, '#fff3c4'); c.fillStyle = g; c.fillRect(x + 1, y + 1, (w - 2) * k, 8); },
};

// ======== The last fight. Nobody can do it alone, so everybody takes a turn ========
const TURNS = [
  { id: 'pip', name: 'Little Pip', hp: 90, cd: 0.42, spd: 7, how: 'Throw matches at it!', say: ['Little Pip', 'I found the REAL monster! Everybody, this one!'], moves: ['rain'], make: () => folk(35, { size: 0.68, cloth: '#c4483c' }) },
  { id: 'nova', name: 'Nova', hp: 100, cd: 0.15, spd: 6.2, how: 'Hold to fire!', say: ['Nova', 'Good arm, kid. Now cover your ears.'], moves: ['rain', 'beams'], make: () => novaModel() },
  { id: 'cinder', name: 'Cinder', hp: 100, cd: 0.62, spd: 7.4, how: 'Every hit is a dash!', say: ['Cinder', 'I was afraid of the dark once. It was bigger than this.'], moves: ['wave', 'rain'], make: () => { const r = mothModel(); r.root.scale.setScalar(1.35); return r; } },
  { id: 'null', name: 'Null', hp: 105, cd: 0.34, spd: 6, how: '↻ jumps right through it!', say: ['Null', 'I was a gap too. Somebody gave me a name. Do you want one?'], moves: ['beams', 'wave'], make: () => nullModel() },
  { id: 'king', name: 'Vesper', hp: 120, cd: 0.95, spd: 5.4, how: 'Slow, but it feels every one.', say: ['Vesper', 'I made you. The day I broke the sun, I made you. So come here.'], moves: ['claw', 'wave', 'rain'], make: () => vesperModel() },
  { id: 'hero', name: 'The Lamplighter', hp: 130, cd: 0.34, spd: 6.6, how: 'Finish it!', say: ['Wren', 'Your turn, lamplighter!'], moves: ['claw', 'beams', 'wave', 'rain'], make: () => heroModel(S.eq) },
];
STAGES.party = {
  pad: 'party', lives: true, cool: M => M.p ? { roll: M.p.rollCd / 0.75, attack: M.p.T.cd > 0.6 ? M.p.cd / M.p.T.cd : 0 } : {},
  init(M) {
    M.scene.background = new THREE.Color('#0b0922'); M.scene.fog = new THREE.Fog('#0b0922', 40, 120); M.sun.color.set('#c8c0ff'); M.sun.intensity = 2.3; M.hemi.intensity = 1.7; M.R = 14; M.tele = []; M.fx = []; M.shots = []; M.waves = []; M.ease = 1; M.turn_ = -1; M.phase = 'gap'; M.wait = 0.5; M.hp = M.max = 1; M.atkCd = 2; M.show = 1;
    const p = [['cyl', [15.6, 13, 2.4, 28], [0, -1.32, 0], '#3f3c58'], ['cyl', [14.8, 14.8, 0.26, 28], [0, -0.13, 0], '#6c6880'], ['cyl', [8, 8, 0.28, 28], [0, -0.125, 0], '#827c94'], ['cyl', [2.4, 2.4, 0.3, 20], [0, -0.12, 0], '#c8a86a']]; for (let i = 0; i < 46; i++) { const a = i * 2.4, d = 24 + (i * 17) % 60; p.push(['oct', [0.2 + (i % 4) * 0.14], [Math.sin(a) * d, -16 + (i * 11) % 44, Math.cos(a) * d - 10], i % 3 ? '#cfd8ff' : '#ffe27a', { glow: true }]); } M.add(mk(p));
    M.gap = M.add(new THREE.Group(), 0, 3.2, -5); const mat = new THREE.MeshBasicMaterial({ color: '#030208', fog: false }); M.hole = new THREE.Mesh(new THREE.SphereGeometry(2.7, 28, 18), mat); M.gap.add(glowSprite('#7a6aff', 13, 0.55), M.hole); M.halo = mk([['tor', [3.1, 0.09, 40], [0, 0, 0], '#cfd8ff', { glow: true }], ['tor', [3.5, 0.04, 40], [0, 0, 0], '#8a7aff', { glow: true }]]); M.gap.add(M.halo); M.inner = glowSprite('#ffe27a', 0.1, 1); M.inner.renderOrder = 5; M.inner.material.depthTest = false; M.gap.add(M.inner); M.gx = 0; M.gz = -5;
    M.all = TURNS.map((T, i) => { const rig = T.make(), a = Math.PI + (i - 2.5) * 0.36; if (rig.halo) rig.halo.visible = false; rig.root.scale.multiplyScalar(1.3); M.add(rig.root); return { T, rig, x: -Math.sin(a) * 12.6, z: -Math.cos(a) * 12.6, hx: -Math.sin(a) * 12.6, hz: -Math.cos(a) * 12.6, yaw: Math.PI, ph: rnd(9), move: 0, t: rnd(9), atk: null }; }); M.p = null; Tell.say('It had eaten the middle of the sun, and it was still hungry.');
  },
  next(M) {
    M.turn_++; if (M.p) { M.p.atk = null; M.p.roll = 0; } if (M.turn_ >= TURNS.length) return this.open(M); const T = TURNS[M.turn_], p = M.p = M.all[M.turn_]; p.inv = 1.6; p.roll = 0; p.rollCd = 0; p.cd = 0; M.hp = M.max = T.hp * (0.55 + 0.45 * Diff().ehp) * M.ease; M.phase = 'fight'; M.atkCd = 2.2; M.msg(T.name); M.msgT = 1.5; Tell.q = []; Tell.now(T.say[1], T.say[0]); Snd.play('level'); M.burst(p.x, 1, p.z, ['#ffe27a', '#ffffff'], 16, 6, 0.2);
  },
  open(M) { M.phase = 'open'; M.p = M.all[5]; M.hp = M.max = 1; M.calm = 0; for (const t of M.tele) t.g.removeFromParent(); M.tele = []; this.sweep(M); Snd.music('blank'); Tell.q = []; Tell.say('It did not fall down. It had never been standing up. It was only a hole.'); Tell.say('It is not a monster. It is just the place where somebody is missing.', 'Wren'); Tell.say('One of us never fitted. But maybe all of us do. Walk in!', 'Wren'); },
  sweep(M) { for (const s of M.shots) s.m.removeFromParent(); M.shots = []; for (const w of M.waves) w.m.removeFromParent(); M.waves = []; if (M.charge) M.charge.m.removeFromParent(); M.charge = null; M.alarm = 0; },
  // Seconds until the ring reaches the player, whether it is still charging or already on its way. The roll symbol lights up for the last DODGE seconds, and a roll in that time always works.
  DODGE: 0.5,
  eta(M, w) { const d = dist2(M.p.x, M.p.z, w ? w.x : M.gx, w ? w.z : M.gz); return w ? (d - w.r - 0.5) / w.v : M.charge.t + Math.max(0, d - 1.5) / M.charge.v; },
  threat(M) { const w = M.waves.find(q => q.on && this.eta(M, q) > -0.1); return M.charge && !M.charge.ok ? this.eta(M) : w ? this.eta(M, w) : 9; },
  dodge(M) { if (this.threat(M) > this.DODGE) return; if (M.charge && !M.charge.ok) M.charge.ok = true; else M.waves.forEach(w => { w.on = false; }); M.pops.push({ x: M.p.x, y: 3.4, z: M.p.z, t: 'Dodged!', c: '#8fe39a', a: 0 }); },
  retry(M) { M.ease = Math.max(0.5, M.ease - 0.12); for (const t of M.tele) t.g.removeFromParent(); M.tele = []; this.sweep(M); M.hp = M.max = Math.max(1, M.max * 0.88); M.p.inv = 2.5; M.atkCd = 2.5; Tell.now(pick(['Get up! We have you!', 'Everybody breathe. Again!', 'It is all right. There are six of us.']), 'Wren'); },
  ouch(M) { const p = M.p; if (M.phase !== 'fight' || p.inv > 0 || p.roll) return; p.inv = 1.3; M.hurt(); M.burst(p.x, 1.2, p.z, ['#ff7d6b'], 10, 5, 0.18); },
  hit(M, n) { if (M.phase !== 'fight') return; M.hp -= n; M.flash = 0.1; Snd.play('hit'); M.pops.push({ x: M.gx + rnd(-1.4, 1.4), y: rnd(3, 5), z: M.gz + 2, t: String(Math.round(n * 97)), c: '#ffffff', a: 0 }); M.burst(M.gx + rnd(-1, 1), 3, M.gz + 2.4, ['#cfd8ff', '#ffe27a'], 5, 6, 0.18); if (M.hp <= 0) { M.hp = 0; M.phase = 'gap'; M.wait = 1.5; Snd.play('boom'); M.shake = 0.7; for (const t of M.tele) t.g.removeFromParent(); M.tele = []; this.sweep(M); M.inside = M.turn_ + 1; } },
  attack(M, p) { // one button, six different ways to use it
    const T = p.T, dx = M.gx - p.x, dz = M.gz - p.z, d = Math.hypot(dx, dz), a = Math.atan2(dx, dz); p.yaw = a; p.cd = T.cd; const close = d < 5.8, swing = (dur, cls = 'sword') => { p.n = (p.n || 0) + 1; p.atk = { cls, n: p.n % 2, t: 0, dur, k: 0 }; };
    if (T.id === 'pip' || T.id === 'nova') { const v = T.id === 'nova' ? 26 : 13, pip = T.id === 'pip'; swing(pip ? 0.3 : 0.2, pip ? 'sword' : p.rig.cls || 'sword'); M.shots.push({ m: M.add(mk([['ball', [pip ? 0.16 : 0.2, 0], [0, 0, 0], pip ? '#ffb43c' : '#6fe8ff', { glow: true }]]), p.x, 1.2, p.z), vx: Math.sin(a) * v, vz: Math.cos(a) * v, vy: pip ? 4.4 : 2 * v / Math.max(4, d), g: pip ? 7 : 0, t: 0, n: pip ? 4.2 : 1.7 }); Snd.play(pip ? 'swing' : 'laser'); return; }
    if (T.id === 'cinder') { p.dash = 0.24; p.da = a; p.inv = Math.max(p.inv, 0.3); swing(0.35); Snd.play('roll'); if (d < 9.5) this.hit(M, 6); return; }
    swing(T.id === 'king' ? 0.7 : 0.32); Snd.play(T.id === 'king' ? 'heavy' : 'swing'); if (close) this.hit(M, T.id === 'king' ? 13 : T.id === 'null' ? 4.4 : 5.2); else if (d < 9) { p.dash = 0.14; p.da = a; }
  },
  foe(M) { // what the Gap does back
    const p = M.p, sp = Diff().espd, T = p.T, mv = pick(T.moves), k = M.turn_, mark = (q, t, o = {}) => STAGES.villain.mark(M, q, t / sp, { bad: true, ...o }); M.atkCd = lerp(2.5, 1.9, k / 5) / sp; M.alarm = 1 / sp; Snd.play('warn');
    if (mv === 'rain') { for (let i = 0; i < 4 + k; i++) { const near = i < 2, a = rnd(TAU), d = near ? rnd(1.5) * i : Math.sqrt(Math.random()) * 12; mark({ circle: [near ? p.x + Math.sin(a) * d : Math.sin(a) * d, near ? p.z + Math.cos(a) * d : Math.cos(a) * d, 2.3] }, 1.05 + i * 0.13); } }
    if (mv === 'beams') { const n = 5 + (k > 3 ? 2 : 0), a = Math.atan2(p.x - M.gx, p.z - M.gz); for (let i = 0; i < n; i++) mark({ line: [M.gx, M.gz, a + i * TAU / n, 0.95, 24] }, 1.05); if (k > 1) M.later = { t: 0.8 / sp, fn: () => { for (let i = 0; i < n; i++) mark({ line: [M.gx, M.gz, a + (i + 0.5) * TAU / n, 0.95, 24] }, 0.95); } }; }
    if (mv === 'claw') { const a = Math.atan2(p.x - M.gx, p.z - M.gz); mark({ cone: [M.gx, M.gz, a, 0.95, 11] }, 0.95); }
    if (mv === 'wave') { const m = new THREE.Mesh(new THREE.RingGeometry(0.88, 1, 48), addMat({ color: '#ff3a14' })), t = 1.15 / sp; m.rotation.x = -Math.PI / 2; M.add(m, M.gx, 0.14, M.gz); M.charge = { m, t, dur: t, v: 8.5 * sp }; M.alarm = t; M.atkCd += t; } // first a red ring closes in on the Gap, and when it gets there, the real one comes out
  },
  step(M, dt) {
    if (M.msgT > 0) { M.msgT -= dt; if (M.msgT <= 0) M.msg(''); } M.flash = Math.max(0, (M.flash || 0) - dt); if (M.later) { M.later.t -= dt; if (M.later.t <= 0) { const f = M.later.fn; M.later = null; if (M.phase === 'fight') f(); } }
    if (M.phase === 'gap') { M.wait -= dt; if (M.wait <= 0) this.next(M); } if (M.phase === 'in') { M.wait -= dt; if (M.wait <= 0) M.win(); return this.others(M, dt); }
    const p = M.p; if (p && M.phase !== 'in') {
      const mx = stickX(), my = stickY(), m = Math.min(1, Math.hypot(mx, my)); p.inv = Math.max(0, (p.inv || 0) - dt); p.rollCd -= dt; p.cd -= dt; if (p.dash > 0) { p.dash -= dt; if (dist2(p.x, p.z, M.gx, M.gz) > 3.6) { p.x += Math.sin(p.da) * 17 * dt; p.z += Math.cos(p.da) * 17 * dt; } }
      if (p.roll) { p.roll += dt / 0.42; p.x += Math.sin(p.ra) * 14 * dt; p.z += Math.cos(p.ra) * 14 * dt; if (p.roll >= 1) p.roll = 0; }
      else { if (m > 0.1) { p.x += mx * p.T.spd * dt; p.z += my * p.T.spd * dt; if (!p.atk) p.yaw = turn(p.yaw, Math.atan2(mx, my), dt * 12); } p.move = damp(p.move, m, 10, dt); p.ph += dt * 11 * p.move;
        if (Input.hit('roll') && p.rollCd <= 0) { p.rollCd = 0.75; Snd.play('roll'); this.dodge(M); if (p.T.id === 'null') { M.burst(p.x, 1.2, p.z, ['#5cf2e0', '#ff7ad9'], 12, 5, 0.2); const a = Math.atan2(M.gx - p.x, M.gz - p.z); p.x = M.gx + Math.sin(a) * 4.6; p.z = M.gz + Math.cos(a) * 4.6; p.yaw = a + Math.PI; p.inv = Math.max(p.inv, 0.45); Snd.play('glitch'); } else { p.ra = m > 0.1 ? Math.atan2(mx, my) : p.yaw; p.yaw = p.ra; p.roll = 0.001; p.atk = null; } }
        else if (Input.held('attack') && p.cd <= 0) { if (M.phase === 'fight') this.attack(M, p); else if (M.phase === 'open') { p.cd = 0.6; M.pops.push({ x: M.gx, y: 5, z: M.gz, t: 'Nothing', c: '#a8a0d8', a: 0 }); } } }
      if (M.phase !== 'open') { const q = dist2(p.x, p.z, M.gx, M.gz); if (q < 3) { p.x = M.gx + (p.x - M.gx) / (q || 1) * 3; p.z = M.gz + (p.z - M.gz) / (q || 1) * 3; } } const d = dist2(p.x, p.z, 0, 0); if (d > M.R - 0.6) { p.x *= (M.R - 0.6) / d; p.z *= (M.R - 0.6) / d; }
      if (M.phase === 'open') { M.calm += dt; if (dist2(p.x, p.z, M.gx, M.gz) < 2.2) { M.phase = 'in'; M.wait = 5.4; M.inT = 0; p.gone = true; Snd.play('light'); Tell.q = []; Tell.now('Is there room?', 'Little Pip'); Tell.say('There is exactly enough.', 'Wren'); } }
    }
    if (M.phase === 'fight') { M.atkCd -= dt; if (M.atkCd <= 0) this.foe(M); }
    const want = M.phase === 'open' ? [0, -4] : [Math.sin(M.t * 0.5) * 4.4, -4.6 + Math.sin(M.t * 0.83) * 2]; M.gx = damp(M.gx, want[0], 1.4, dt); M.gz = damp(M.gz, want[1], 1.4, dt);
    for (const s of M.shots) { s.t += dt; s.vy -= s.g * dt; s.m.position.x += s.vx * dt; s.m.position.z += s.vz * dt; s.m.position.y += s.vy * dt; if (dist2(s.m.position.x, s.m.position.z, M.gx, M.gz) < 2.7) { s.t = 9; this.hit(M, s.n); } if (s.t > 2) s.m.removeFromParent(); } M.shots = M.shots.filter(s => s.t <= 2);
    for (const t of M.tele) { t.t += dt; const k = t.t / t.time; t.m.material.opacity = 0.16 + k * 0.4; if (k >= 1) { t.g.removeFromParent(); const q = t.k; if (q.circle) { M.burst(q.circle[0], 0.4, q.circle[1], ['#5a4ab8', '#0e0b22'], 5, 6, 0.24); STAGES.villain.boom(M, q.circle[0], q.circle[1], q.circle[2], '#8a7aff'); } Snd.play('heavy'); if (p && Tele.inside(q, p.x, p.z, 0.35)) this.ouch(M); } } M.tele = M.tele.filter(t => t.t < t.time);
    if (M.alarm > 0) M.alarm -= dt; const q = M.charge; if (q) { q.t -= dt; q.m.position.set(M.gx, 0.14, M.gz); q.m.scale.setScalar(1.6 + 5.4 * Math.max(0, q.t / q.dur)); if (q.t <= 0) { q.m.removeFromParent(); M.charge = null; const m = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 48), addMat({ color: '#b98aff' })); m.rotation.x = -Math.PI / 2; M.add(m, M.gx, 0.12, M.gz); M.waves.push({ m, r: 1, x: M.gx, z: M.gz, v: q.v, on: !q.ok }); Snd.play('heavy'); } }
    const now = M.phase === 'fight' && this.threat(M) < this.DODGE; if (now && !M.now) Snd.play('light'); M.now = now;
    for (const w of M.waves) { w.r += w.v * dt; w.m.scale.setScalar(w.r); if (p && w.on && Math.abs(dist2(p.x, p.z, w.x, w.z) - w.r) < 0.5) { w.on = false; this.ouch(M); } if (w.r > 24) w.m.removeFromParent(); } M.waves = M.waves.filter(w => w.r <= 24); this.others(M, dt);
  },
  others(M, dt) { // the ones who are not fighting stand at the edge, and at the end they all come along
    M.all.forEach((h, i) => { h.t += dt; if (h.atk) { h.atk.t += dt; h.atk.k = Math.min(1, h.atk.t / h.atk.dur); if (h.atk.k >= 1) h.atk = null; } if (h === M.p && M.phase !== 'in') return; const go = M.phase === 'in', late = go && M.inT < i * 0.45, x = go ? M.gx : h.hx, z = go ? M.gz : h.hz, d = dist2(h.x, h.z, x, z); if (h.gone || late) { h.move = 0; return; } if (d > 0.4) { h.yaw = turn(h.yaw, Math.atan2(x - h.x, z - h.z), dt * 10); const v = (go ? 7 : 5.5) * dt; h.x += Math.sin(h.yaw) * v; h.z += Math.cos(h.yaw) * v; h.move = damp(h.move, 1, 9, dt); h.ph += dt * 11; } else { h.move = damp(h.move, 0, 9, dt); h.yaw = turn(h.yaw, Math.atan2(M.gx - h.x, M.gz - h.z), dt * 6); } if (go && d < 2.2) { h.gone = true; Snd.note([69, 73, 76, 78, 81, 85][i], 1.6, 0.3); Snd.play('light'); M.burst(M.gx, 3, M.gz + 1, ['#ffe27a', '#ffffff'], 14, 7, 0.24); } }); if (M.phase === 'in') M.inT += dt;
  },
  anim(M, dt) {
    M.show = damp(M.show, M.hp / M.max, 7, dt); const inn = M.all.filter(h => h.gone).length, k = M.phase === 'open' ? 0.75 : 1; M.gap.position.set(M.gx, (M.phase === 'open' || M.phase === 'in' ? 2.4 : 3.2) + Math.sin(M.t * 1.3) * 0.25, M.gz); M.gap.scale.setScalar(damp(M.gap.scale.x, k + (M.flash > 0 ? 0.05 : 0), 9, dt)); M.halo.rotation.set(Math.sin(M.t * 0.7) * 0.5, M.t * 0.5, 0); const s = M.phase === 'in' ? inn * 2.6 + M.inT * 1.2 : (M.inside || 0) * 0.55; M.inner.scale.setScalar(damp(M.inner.scale.x, s + 0.01, 3, dt)); if (M.phase === 'in') M.scene.background.lerp(_c.set('#ffd9a0'), dt * 0.5);
    for (const h of M.all) { h.rig.root.visible = !h.gone && !(h === M.p && h.inv > 0 && h.inv < 1.25 && M.phase === 'fight' && Math.floor(M.t * 14) % 2); h.rig.root.position.set(h.x, 0, h.z); h.rig.root.rotation.y = h.yaw; if (h.rig.type === 'moth') poseMoth(h.rig, { t: h.t, phase: h.ph, speed: h.move, air: !!h.roll || h.dash > 0, atk: h.atk ? h.atk.k : 0 }); else poseHuman(h.rig, { t: h.t, speed: h.move, phase: h.ph, atk: h.atk, roll: h.roll || 0 }); }
    for (const f of M.fx) { f.t += dt * 2.2; f.m.scale.setScalar(1 + (f.r - 1) * ease(f.t)); f.m.material.opacity = 1 - f.t; if (f.t >= 1) f.m.removeFromParent(); } M.fx = M.fx.filter(f => f.t < 1); M.status = M.phase === 'open' ? 'Walk in' : M.phase === 'fight' && M.p.inv > 0 && M.atkCd > 0.6 && M.hp === M.max ? M.p.T.how : '';
  },
  cam(M, c, dt) { const p = M.p || { x: 0, z: 6 }; M.cx = damp(M.cx || 0, p.x * 0.65, 4, dt); M.cz = damp(M.cz === undefined ? 4 : M.cz, p.z * 0.62, 4, dt); c.position.set(M.cx, 9.6, M.cz + 13); c.lookAt(M.cx * 0.9, 1.2, M.cz - 1.6); },
  // A warning triangle next to the Gap before every attack, and a roll symbol over the player when a ring is coming: grey for "wait", bright for "now".
  signs(M, c) {
    c.save(); c.lineJoin = 'round'; c.textAlign = 'center';
    if (M.alarm > 0) { const q = M.spot(M.gx, 3.2, M.gz), x = q[0] + Math.abs(M.spot(M.gx + 3, 3.2, M.gz)[0] - q[0]) + 20, y = Math.max(108, q[1]), s = 23 + Math.sin(M.t * 22) * 2; c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s * 1.1, y + s * 0.8); c.lineTo(x - s * 1.1, y + s * 0.8); c.closePath(); c.lineWidth = 9; c.strokeStyle = '#2b0f14'; c.stroke(); c.fillStyle = M.charge ? '#ff5a3c' : '#ffcf4a'; c.fill(); c.fillStyle = '#2b0f14'; c.font = '900 27px Overlock'; c.fillText('!', x, y + 13); }
    if (this.threat(M) < 2) { const [x, y] = M.spot(M.p.x, 4, M.p.z), on = M.now, s = on ? 25 + Math.sin(M.t * 26) * 3 : 18; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fillStyle = on ? '#ffcf4a' : 'rgba(29, 35, 71, .85)'; c.fill(); c.lineWidth = 3; c.strokeStyle = on ? '#fff' : 'rgba(255, 255, 255, .45)'; c.stroke(); c.beginPath(); c.arc(x, y, s * 0.46, -2.2, 2.6); c.lineWidth = s * 0.17; c.strokeStyle = on ? '#2b1a05' : '#b9bfe6'; c.stroke(); const ax = x + Math.cos(-2.2) * s * 0.46, ay = y + Math.sin(-2.2) * s * 0.46; c.beginPath(); c.moveTo(ax - s * 0.26, ay - s * 0.16); c.lineTo(ax + s * 0.2, ay - s * 0.2); c.lineTo(ax - s * 0.04, ay + s * 0.27); c.fillStyle = c.strokeStyle; c.fill(); if (on) { c.font = '900 20px Overlock'; c.lineWidth = 4; c.strokeStyle = 'rgba(12,14,38,.85)'; c.strokeText('Roll!', x, y - s - 7); c.fillStyle = '#ffe27a'; c.fillText('Roll!', x, y - s - 7); } }
    c.restore();
  },
  bars(M, c) {
    if (M.phase === 'fight') this.signs(M, c);
    if (M.phase !== 'fight' && M.phase !== 'gap') return; const W = innerWidth, w = Math.min(420, W * 0.44), x = W / 2 - w / 2, y = innerHeight - 26, n = TURNS.length, g = 4, q = (w - g * (n - 1)) / n; c.textAlign = 'center'; c.font = '400 21px Germania'; c.lineWidth = 4; c.strokeStyle = 'rgba(12,14,38,.85)'; const t = M.p && M.phase === 'fight' ? `The Gap, and ${M.p.T.name}` : 'The Gap'; c.strokeText(t, W / 2, y - 7); c.fillStyle = '#fff'; c.fillText(t, W / 2, y - 7);
    for (let i = 0; i < n; i++) { const k = i < M.turn_ ? 0 : i === M.turn_ ? clamp(M.show, 0, 1) : 1; c.fillStyle = 'rgba(10,12,34,.85)'; c.fillRect(x + i * (q + g), y, q, 11); c.fillStyle = '#a890ff'; c.fillRect(x + i * (q + g) + 1, y + 1, (q - 2) * k, 9); }
  },
};

// ---- The Gap, while it still has legs ----
Object.assign(Boss.prototype, {
  *emptiness() { // pulls everybody towards it, then closes its mouth
    yield this.still(0.3); this.cast = 1; UI.cardFor('Run!', '', 1500); Snd.play('roar'); const t0 = 1.9 / Diff().espd; let t = t0; Tele.add({ circle: [this.x, this.z, 7.5] }, t0, this.dmg * 1.35, this, () => { Snd.play('boom'); G.shake = 0.7; Fx.ring(this.x, this.y + 0.3, this.z, '#8fa8ff', 8, 0.5); Fx.burst(this.x, this.y + 1.5, this.z, ['#8fa8ff', '#1a1640'], 40, 12, 0.3, 0.8); });
    yield dt => { t -= dt; this.move = 0; const h = G.hero, d = dist2(h.x, h.z, this.x, this.z); if (d > 1.5 && d < 17 && !h.roll) { const v = 3.1 * dt; h.x += (this.x - h.x) / d * v; h.z += (this.z - h.z) / d * v; } for (let i = 0; i < 2; i++) { const a = rnd(TAU), r = rnd(6, 13); Fx.bit(this.x + Math.sin(a) * r, this.y + rnd(0.5, 2.5), this.z + Math.cos(a) * r, -Math.sin(a) * r * 1.5, 0, -Math.cos(a) * r * 1.5, '#8fa8ff', 0.22, 0.6); } return t <= 0; }; this.cast = 0; yield this.face(1.3);
  },
});

// ---- The chapter in town, and evenings ----
const Chapter5 = {
  t: 0, wasDay: true, big: { x: 0, z: 4.6 },
  found() { const r = S.reg.far; return S.c5 < 2 || !r ? 0 : r.rifts.filter(Boolean).length + (r.boss ? 1 : 0); },
  // After the good ending there are real days: about two minutes of light, and one of evening.
  reset() { this.t = 0; this.wasDay = true; }, day() { return clamp(0.66 + Math.cos(this.t * TAU / 180) * 0.62, 0.1, 1); },
  build(W) { G.wren.scale.setScalar(isDark() && S.c5 === 1 ? 0.55 : 1); if (W.id === 'far') { const h = G.hero; Allies.add('nova', h.x - 3, h.z + 2); Allies.add('vesper', h.x + 3, h.z + 2); Allies.add('null', h.x, h.z + 4); } if (W.id === 'town' && S.ended5) { this.sun0 = W.sunDir.clone(); G.wren.visible = false; } },
  update(dt) {
    if (G.world.id !== 'town' || !S.ended5 || G.siege) return; this.t += dt; const W = G.world, k = this.day(), up = k > 0.34; W.lightTo = k; G.r.toneMappingExposure = lerp(0.8, 1.05, clamp(k * 1.6, 0, 1)); const y = lerp(-0.12, 0.5, clamp((k - 0.1) / 0.6, 0, 1)); W.sunDir.set(this.sun0.x, 0, this.sun0.z).normalize().multiplyScalar(Math.sqrt(1 - y * y)); W.sunDir.y = y;
    if (up !== this.wasDay) { this.wasDay = up; G.wren.visible = !up; if (!up) { Snd.play('light'); Tell.say(pick(["I'm home!", 'That was a good one. Did you see the pink bit?', 'Is there porridge?']), 'Wren'); } else Tell.say('Back in a bit!', 'Wren'); }
  },
  town(W) {
    if (S.c5 > 0) { G.person(35, -4.6, 9.4, 0.7, '#c4483c', { size: 0.68 }); G.spots.push({ x: -4.6, z: 9.4, r: 2.4, label: 'Talk to Little Pip', fn: () => UI.talk(Story5.pip()), dot: '#ff9a8a', name: 'Little Pip' }); }
    if (S.ended5) { W.place([['cyl', [0.9, 0.9, 0.1, 10], [0, 0.8, 0], '#8a5f3c'], ['cyl', [0.12, 0.16, 0.8, 6], [0, 0.4, 0], '#6b4a35'], ['cyl', [0.24, 0.16, 0.16, 9], [-0.4, 0.93, 0.1], '#fff0d0'], ['cyl', [0.24, 0.16, 0.16, 9], [0.4, 0.93, 0.1], '#fff0d0'], ['cyl', [0.05, 0.05, 0.24, 6], [0, 0.97, -0.35], '#fff6e0'], ['cone', [0.05, 0.13, 5], [0, 1.15, -0.35], '#ffb43c', { glow: true }]], -8.6, -3.4); W.addSolid(-8.6, -3.4, 0.9); }
  },
  goal() {
    if (!S.ended4 || S.ended5) return null; if (S.c5 < 2) { G.goal = this.big; return S.c5 ? 'Follow the small light in the great lamp' : 'Look into the great lamp'; } if (S.c5 === 2) { G.goal = { x: 0, z: -30 }; return 'Take the north gate to The Far End of Night'; } G.goal = { x: -6.5, z: -4.5 }; return 'Talk to Vesper';
  },
};

// ---- The scenes ----
const Story5 = {
  elder: () => S.ended5 ? pick([[['Elder Isolde', 'Good evening! Do you know how long it has been since I could say that and be right?']], [['Elder Isolde', 'I told everybody who broke the sun. And then I told them who mended it. It took all night, there were so many names.']]]) : S.c5 < 2 ? [['Elder Isolde', 'Is that... is it humming?'], ['Elder Isolde', 'Then what are you talking to me for? Go!']] : [['Elder Isolde', 'The pieces fell beyond the north gate, further than any map. Take your friends.'], ['Elder Isolde', 'Nobody put them in order last time. That was the trouble. Everybody was too busy being brave alone.']],
  vesper: () => S.ended5 ? pick([[['Vesper', 'Wren leaves in the morning and comes home in the evening. That is all I ever wanted, you know. The evenings.']], [['Vesper', 'I still burn the porridge. We have agreed that it is a recipe.']]]) : S.c5 < 2 ? [['Vesper', 'Pip says that you caught something in the lamp.'], ['Vesper', 'Do not tell me what it is. If you are wrong, I could not stand it.']] : [['Vesper', 'I broke the sun so that I could keep one light for myself. You broke it so that everybody else could live. And it was the same crack.'], ['Vesper', 'This time I am coming with you.']],
  narrator: () => S.ended5 ? [['The Narrator', pick(['The End. I wrote it, and then I put the pen down, and nothing bad happened at all.', 'I left a little room at the bottom of the page. You know. In case.'])]] : [['The Narrator', pick(['Do not talk to me. I am writing. It is going somewhere!', 'The next page is not blank any more. I did not do that. You did.'])]],
  pip: () => S.ended5 ? pick([[['Little Pip', 'I caught the monster who broke the sun. It was nice. We are friends now.']], [['Little Pip', 'I get to light the lamps on Tuesdays!']]]) : [['Little Pip', 'You are still the monster. But you are OUR monster.'], ['Little Pip', 'I have a poker. I am ready.']],
  lamp() { if (S.c5 === 0) this.begin(); else this.roll(); },
  back(t) { G.load('town'); if (t) setTimeout(() => UI.toast(t), 900); },
  begin() {
    UI.card(null);    const W = G.world, h = G.hero; UI.toastClear(); Tell.clear(); Story2.alone(); h.x = 0.4; h.z = 4.2; h.yaw = Math.PI; h.y = gy(h.x, h.z); h.atk = null; h.move = 0; Snd.music('blank'); const Y = gy(0, 0) + 4.7, e = Chapter4.ember;
    Scene.play([
      { d: 5, cam: [at(3, 2.4, 9), at(2.4, 2.6, 8)], look: [[0, Y - 1.2, 0], [0, Y - 0.6, 0]], text: 'The great lamp was dark and cold. The lamplighter looked into it anyway. It was a habit.' },
      { d: 5, cam: [at(2, 4.4, 4.6), at(1.4, 4.6, 3.8)], look: [[0, Y, 0], [0, Y, 0]], text: 'At the very bottom, under the ash, something was humming.', tick: k => { if (e) e.scale.setScalar(1.1 + k * 0.8); } },
      { d: 5, who: 'Wren', cam: [at(1.4, 4.6, 3.8), at(1.2, 4.7, 3.4)], look: [[0, Y, 0], [0, Y, 0]], text: 'Hello? Is somebody there? It is very dark in here. I think I am quite small.' },
      { d: 5, who: 'Wren', cam: [at(1.2, 4.7, 3.4), at(1, 4.7, 3.1)], look: [[0, Y, 0], [0, Y, 0]], text: 'I fell in lots of bits. One bit fell in here. You always leave a place for a light, you know. You always do.' },
      { d: 5, cam: [at(-3, 2, 10), at(-3, 1.8, 12)], look: [at(0.4, 1.5, 4), at(0.4, 1.4, 4)], text: 'The lamplighter sat down in the road, and held on to it, and made a noise. It was not a very brave noise.' },
    ], () => Mini.start('hunt', { page: true, done: () => this.caught() }));
  },
  dusk() { G.build('town'); G.mode = 'play'; UI.toastClear(); Tell.clear(); Story2.alone(); },
  caught() {
    this.dusk(); const h = G.hero; h.x = 0; h.z = 6.4; h.yaw = 1.1; h.y = gy(h.x, h.z); Snd.music('blank'); if (Chapter4.ember) Chapter4.ember.visible = false; G.wren.visible = true; G.wren.scale.setScalar(0.8); G.wrenAt = [1.05, h.y + 1.35, 7.1]; G.wrenP = { x: 1.05, y: h.y + 1.35, z: 7.1 }; let p; const c = (a, b, y = 1.5) => ({ d: 5, cam: [at(a, y, 11.6), at(b, y, 11.2)], look: [at(1.1, 1.25, 6.8), at(1.1, 1.25, 6.8)] });
    Scene.play([
      { ...c(3.6, 3.2), who: 'Little Pip', text: 'Stop, monster! I have a poker! I have a... why are you crying?', on: () => { p = Scene.actor('p', folk(35, { size: 0.68, cloth: '#c4483c' }), 2.5, 7.1, -1.9, {}); } },
      { ...c(-2.6, -2.2), who: 'Wren', text: 'Hello, Pip.' }, { ...c(2.6, 2.4), who: 'Little Pip', text: 'WREN! You are tiny! Are you the... is it... lamplighter, are YOU the monster?' }, { ...c(-2, -1.7), text: 'The lamplighter nodded.' },
      { ...c(2.4, 2.1), who: 'Little Pip', text: 'Oh.' }, { ...c(2.1, 1.9), who: 'Little Pip', text: 'You can have my match, if you want. I was saving it for the monster anyway.' },
      { ...c(-1.8, -1.5), text: 'It was only one match. But the light in the lamplighter\'s hands got a little bigger.', tick: k => G.wren.scale.setScalar(0.8 + k * 0.6), on: () => { Snd.play('light'); if (p) p.pose = { cast: 0.5 }; } },
      { ...c(1.8, 1.5), who: 'Wren', text: 'That tickles! Has anybody got another one?' },
    ], () => { S.c5 = 1; saveNow(); G.wrenAt = null; this.roll(); });
  },
  roll() { UI.card(null); Mini.start('roll', { page: true, done: () => this.rolled() }); },
  rolled() {
    this.dusk(); const h = G.hero; h.x = 2.2; h.z = 6; h.yaw = 0.3; h.y = gy(h.x, h.z); G.wren.visible = true; G.wren.scale.setScalar(2.6); G.wrenAt = [0, h.y + 3, 7.4]; Snd.music('dawn'); G.world.lightTo = 0.3; const c = (a, b) => ({ d: 5, cam: [at(a, 2, 14), at(b, 2, 13.2)], look: [at(0, 2, 7), at(0, 2.1, 7)] });
    Scene.play([
      { ...c(-3.6, -3), who: 'Wren', text: 'Papa!', on: () => { Scene.actor('v', calm(vesperModel()), -2.4, 6.4, 0.6); Scene.actor('n', calm(novaModel()), 4.4, 7.4, -0.7); Scene.actor('p', folk(35, { size: 0.68, cloth: '#c4483c' }), -4, 8, 0.8); } },
      { ...c(-2, -1.6), who: 'Vesper', text: '...You are glowing. Have you eaten?' }, { ...c(2.4, 2), text: '(Everything was put back afterwards, even the windmill. I checked.)', who: 'The Narrator' },
      { ...c(1.8, 1.4), who: 'Wren', text: 'I still cannot be the sun, though. I would have to hold it all together again, and never let go, and never come home.' },
      { ...c(2.8, 2.4), who: 'Nova', text: "Who said you'd do it on your own? Where I come from, nobody flies alone. Where did the pieces land?" },
      { ...c(-2.6, -2.2), who: 'Vesper', text: 'At the far end of the night. I was too ashamed to go and look, the first time. I am going now.' },
      { d: 4, cam: [at(0, 3, 17), at(0, 6, 22)], look: [at(0, 2.4, 7), at(0, 3, 6)], on: () => UI.card('Chapter 5', 'Everybody') },
    ], () => { S.c5 = 2; G.wrenAt = null; saveNow(); this.back("New things are in Nova's Workshop, and a new land is open."); });
  },
  won() {
    const A = G.world.arena, h = G.hero; h.x = A.x - 4.6; h.z = A.z + 4; h.yaw = 2.2; h.y = gy(h.x, h.z); h.atk = null; h.roll = 0; h.move = 0; Snd.music('blank'); drawSun(4); const n = (a, b) => ({ d: 5, cam: [at(A.x + a, 2.2, A.z + 11), at(A.x + b, 2.4, A.z + 10.4)], look: [at(A.x, 2.4, A.z), at(A.x, 2.8, A.z)] }); let hole;
    Scene.play([
      { ...n(-3, -2.4), text: 'The last piece of the sun rolled free. That should have been the end of it.' },
      { ...n(3, 2.6), text: 'But the shape that had been wearing Vesper\'s armour did not fall over. It took the armour off.', on: () => { hole = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: '#030208', fog: false })); hole.position.set(A.x, gy(A.x, A.z) + 3, A.z); const g = glowSprite('#7a6aff', 5, 0.7); hole.add(g); G.world.scene.add(hole); Snd.play('roar'); }, tick: k => { if (hole) hole.scale.setScalar(0.3 + k * 2.4); } },
      { ...n(-2, -1.6), who: 'Nova', text: "That's a lot bigger than it was a second ago." }, { ...n(1.8, 1.4), who: 'Wren', text: 'Then we take turns! Pip, you are first!' }, { ...n(2.4, 2), who: 'Little Pip', text: 'WHAT?' },
    ], () => this.fight());
  },
  again() { UI.talk([['Vesper', 'It is still out there, and it is still hungry. Are you ready? All of us together, this time.']], () => this.fight()); },
  fight() { UI.card(null); Mini.start('party', { page: true, done: () => this.ending() }); },
  ending() {
    this.dusk(); const W = G.world, h = G.hero, s = W.sunDir, s0 = s.clone(), sky = [s.x * 100, s.y * 100, s.z * 100]; for (const p of G.folk) p.rig.root.visible = false; h.x = 1.6; h.z = 7; h.yaw = 0.3; h.y = gy(h.x, h.z); h.rig.root.visible = true; G.wren.visible = false; Snd.music(null); let v;
    const morning = () => { drawSun(5); W.lightTo = 1; G.r.toneMappingExposure = 1.05; }, set = y => { W.sunDir.set(s0.x, 0, s0.z).normalize().multiplyScalar(Math.sqrt(1 - y * y)); W.sunDir.y = y; }, eve = () => { morning(); W.lightTo = 0.24; set(-0.16); G.r.toneMappingExposure = 1.0; }, grp6 = () => { Scene.actor('v', calm(vesperModel()), -1.2, 7.2, 0.3); Scene.actor('n', calm(novaModel()), 3.4, 7.6, 0); Scene.actor('0', calm(nullModel()), 4.8, 6.6, -0.2); Scene.actor('c', mothModel(), -2.9, 8, 0.4); Scene.actor('p', folk(35, { size: 0.68, cloth: '#c4483c' }), 0.2, 8.4, 0.1); };
    Scene.play([
      { d: 6, cam: [at(0, 2, 11), at(0, 2, 11)], look: [sky, sky], text: 'It was not such a big hole, once you were inside. There was room for six people and one small light. There was exactly enough room.', on: () => { drawSun(4); } },
      { d: 5, who: 'Wren', text: 'It fits. It FITS! I do not even have to hold on!', cam: [at(0, 2, 11), at(0, 2, 11)], look: [sky, sky], on: () => { Snd.music('dawn'); }, tick: k => { if (k > 0.25 && !W.up5) { W.up5 = true; morning(); Snd.play('light'); Snd.play('level'); G.shake = 0.4; Fx.burst(s.x * 60, s.y * 60, s.z * 60, ['#ffe27a', '#fff6cf', '#ff9ad0'], 80, 30, 1.4, 2.2, 3); } }, must: morning },
      { d: 6, cam: [at(2.4, 1.9, 15), at(1.6, 1.9, 13.6)], look: [at(1, 1.4, 7), at(1, 1.5, 7)], text: 'So morning came to Lanternhold, and everybody who had brought it came home for breakfast.', on: grp6 },
      { d: 5, who: 'Little Pip', text: 'So who broke the sun, in the end?', cam: [at(3, 1.6, 12.4), at(2.6, 1.6, 12)], look: [at(0.9, 1.2, 7.6), at(0.9, 1.2, 7.6)] },
      { d: 5, text: '"I did," said the lamplighter.', cam: [at(3.4, 1.9, 11), at(3, 1.9, 10.6)], look: [at(1.6, 1.6, 7), at(1.6, 1.6, 7)] }, { d: 5, who: 'Little Pip', text: 'Oh. And who fixed it?', cam: [at(2.6, 1.6, 12), at(2.4, 1.6, 11.8)], look: [at(0.9, 1.2, 7.6), at(0.9, 1.2, 7.6)] },
      { d: 6, text: 'The lamplighter looked around at all of them, and started counting, and had to start again.', cam: [at(1, 2, 14), at(1, 2.6, 16)], look: [at(1, 1.4, 7), at(1, 1.5, 7)] },
      { d: 8, cam: [at(0, 2.2, 16), at(0, 2.6, 17)], look: [[s0.x * 100, 26, s0.z * 100], [s0.x * 100, 18, s0.z * 100]], text: 'And that evening, at about seven o\'clock, the sun did something that it had not done for a very long time. It went down.', on: () => { for (const n of ['n', '0', 'c', 'p', 'v']) Scene.drop(n); W.lightTo = 0.3; }, tick: k => { set(lerp(s0.y, -0.16, k)); }, must: eve },
      { d: 5, text: 'Nobody screamed. Somebody lit the lamps.', cam: [at(-10, 2.6, 22), at(-6, 3, 21)], look: [at(0, 2, 6), at(0, 2.4, 4)], on: () => { eve(); G.lamps.forEach(l => { l.o.children.forEach(q => { q.visible = true; }); l.s.op = 0.7; }); Scene.actor('p', folk(35, { size: 0.68, cloth: '#c4483c' }), -5.6, 14.6, -1, { cast: 0.5 }); } },
      { d: 5, cam: [at(-4, 1.8, 0.8), at(-4.4, 1.7, 0.2)], look: [at(-7.6, 1.2, -4), at(-7.6, 1.2, -4)], text: 'Vesper had made two bowls of porridge.', on: () => { Scene.drop('p'); v = Scene.actor('v', calm(vesperModel()), -7, -4.6, 0.7); const t = mk([['cyl', [0.9, 0.9, 0.1, 10], [0, 0.8, 0], '#8a5f3c'], ['cyl', [0.12, 0.16, 0.8, 6], [0, 0.4, 0], '#6b4a35'], ['cyl', [0.24, 0.16, 0.16, 9], [-0.4, 0.93, 0.1], '#fff0d0'], ['cyl', [0.24, 0.16, 0.16, 9], [0.4, 0.93, 0.1], '#fff0d0']]); t.position.set(-8.4, gy(-8.4, -3.2), -3.2); W.scene.add(t); } },
      { d: 5, who: 'Wren', text: "I'm home! Is it burnt?", cam: [at(-4.4, 1.7, 0.2), at(-4.6, 1.7, 0)], look: [at(-7.4, 1.4, -4), at(-7.4, 1.4, -4)], on: () => { G.wren.visible = true; G.wren.scale.setScalar(1.3); const y = gy(-7.6, -3) + 1.9; G.wrenP = { x: -4, y: y + 6, z: -9 }; G.wrenAt = [-7.7, y, -2.7]; Snd.play('light'); } },
      { d: 5, who: 'Vesper', text: 'Yes.', cam: [at(-4.6, 1.7, 0), at(-4.7, 1.7, -0.1)], look: [at(-7.4, 1.4, -4), at(-7.4, 1.4, -4)] }, { d: 5, who: 'Wren', text: 'Good.', cam: [at(-4.7, 1.7, -0.1), at(-4.8, 1.7, -0.2)], look: [at(-7.4, 1.4, -4), at(-7.4, 1.4, -4)] },
      { d: 7, cam: [at(0, 3, 24), at(0, 10, 36)], look: [at(0, 2, 6), at(0, 5, 0)], on: () => UI.card('Last Daylight', 'This was the good ending.') },
      { d: 6, who: 'The Narrator', text: 'The End. There. I wrote it, and I meant it. I did leave a little room underneath.', cam: [at(0, 10, 36), at(0, 11, 38)], look: [at(0, 5, 0), at(0, 6, 0)], on: () => UI.card(null) },
    ], () => { eve(); G.wrenAt = null; G.wren.scale.setScalar(1); S.ended5 = true; S.c5 = 4; S.last = 'The sun went down, and it came back up.'; S.own.daybringer = S.own.daybringer || 0; S.own.tinysun = S.own.tinysun || 0; saveNow(); this.back('New in your gear: <b>Daybringer</b> and <b>A Very Small Sun</b>'); });
  },
};
