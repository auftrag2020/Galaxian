'use strict';
// Chapter 2, "Player Two": the crack in the sky lets another game in. This file holds the
// attacks on the town, the friends who fight beside you, and all of the chapter's story scenes.

function novaModel() {
  const w = '#eef1f8', r = human({ skin: '#f2c49b', size: 1.02, ...BODIES.pilotsuit, head: [...FACE, ['box', [0.31, 0.12, 0.3], [0, 0.31, 0], '#3b2a20'], ['box', [0.05, 0.2, 0.2], [0.15, 0.2, -0.02], '#3b2a20'], ['box', [0.05, 0.2, 0.2], [-0.15, 0.2, -0.02], '#3b2a20'], ['ball', [0.27, 1], [0, 0.3, -0.08], w, { s: [1, 0.9, 0.9] }], ['box', [0.05, 0.32, 0.22], [0.185, 0.14, -0.06], w], ['box', [0.05, 0.32, 0.22], [-0.185, 0.14, -0.06], w], ['box', [0.06, 0.05, 0.36], [0, 0.55, -0.08], '#ff3b3b']] });
  r.root.traverse(() => {}); equipModel(r, { weapon: 'pulse' }); return r;
}
// For talking rather than fighting: hands empty, arms down.
const calm = r => { r.weapon.visible = false; r.cls = 'fist'; return r; };
const vesperModel = () => { const r = bossModel('king'); r.sc = 1.2; r.root.scale.setScalar(1.2); r.halo.visible = false; return r; };
const nullModel = () => { const r = bossModel('null'); r.sc = 1.15; r.root.scale.setScalar(1.15); r.halo.visible = false; return r; };
const NOVA_SHIP = [27.5, 24];
function shipModel(u = 0.42) { const g = new THREE.Group(), m = mk(voxels(SPRITES.player, u, 2.6)); m.rotation.x = Math.PI / 2; g.add(m); return g; } // nose along +z

// ---- Friends who fight beside you. Nothing can hurt them ----
const Allies = {
  list: [],
  add(kind, x, z) { if (this.list.some(a => a.kind === kind)) return; const rig = kind === 'nova' ? novaModel() : kind === 'null' ? nullModel() : vesperModel(), y = G.world.height(x, z); G.world.scene.add(rig.root); Fx.burst(x, y + 1, z, kind === 'vesper' ? '#ffc24a' : '#6fe8ff', 18, 5, 0.2, 0.7); this.list.push({ kind, rig, x, z, y, yaw: Math.PI, t: 0, phase: 0, move: 0, cd: 1, far: kind === 'nova' ? 13 : 2.4 }); },
  clear() { for (const a of this.list) freeRig(a.rig); this.list = []; },
  update(dt) {
    for (const a of this.list) {
      a.t += dt; a.cd -= dt; let t = null, b = 60; const near = G.world.id === 'far'; if (near && dist2(a.x, a.z, G.hero.x, G.hero.z) > 30) { a.x = G.hero.x + rnd(-3, 3); a.z = G.hero.z + rnd(2, 4); a.atk = null; } for (const f of G.foes) if (!f.dead && !f.hidden && !f.shielded && !(near && dist2(f.x, f.z, G.hero.x, G.hero.z) > 20)) { const d = dist2(f.x, f.z, a.x, a.z) - f.r; if (d < b) { b = d; t = f; } }
      let sp = 0; const go = (x, z) => { a.yaw = turn(a.yaw, Math.atan2(x - a.x, z - a.z), dt * 9); sp = 5.6; a.x += Math.sin(a.yaw) * sp * dt; a.z += Math.cos(a.yaw) * sp * dt; };
      if (t && !a.atk) { if (b > a.far) go(t.x, t.z); else { a.yaw = turn(a.yaw, Math.atan2(t.x - a.x, t.z - a.z), dt * 12); if (a.cd <= 0) { a.atk = { cls: a.rig.cls, n: Math.floor(a.t) % 2, t: 0, dur: a.kind === 'nova' ? 0.3 : 0.55, k: 0, target: t }; a.cd = a.kind === 'nova' ? 0.8 : 1.3; } } }
      else if (!t && dist2(a.x, a.z, G.hero.x, G.hero.z) > 7) go(G.hero.x, G.hero.z);
      if (a.atk) {
        const k = a.atk; k.t += dt; k.k = Math.min(1, k.t / k.dur); const f = k.target;
        if (k.k > 0.42 && !k.done) { k.done = true; if (!f.dead) { const dmg = f.boss ? f.max * 0.0022 : f.isRift ? f.max * 0.01 : TIER[f.tier].hp * (a.kind === 'nova' ? 0.045 : 0.1); if (a.kind === 'nova') { const v = 32, d = Math.max(0.5, dist2(f.x, f.z, a.x, a.z)); Shots.add({ kind: 'laser', x: a.x, y: a.y + 1.3, z: a.z, vx: (f.x - a.x) / d * v, vz: (f.z - a.z) / d * v, vy: (f.y + f.aimY() - a.y - 1.3) / (d / v), dmg: dmg * Diff().ehp, color: '#6fe8ff', life: 0.8, stag: 0.2 }); Snd.play('laser'); } else { Fx.slash(a.x, a.y + 1.2, a.z, a.yaw, 3.4, 1.1, '#ffc24a', 0.2, k.n ? -1 : 1); Snd.play('swing'); f.damage(dmg * Diff().ehp, { stag: 0.8, yaw: a.yaw }); } } }
        if (k.k >= 1) a.atk = null;
      }
      G.world.collide(a, 0.5); a.y = G.world.height(a.x, a.z); a.move = damp(a.move, sp ? 1 : 0, 10, dt); a.phase += dt * 11 * a.move; a.rig.root.position.set(a.x, a.y, a.z); a.rig.root.rotation.y = a.yaw; poseHuman(a.rig, { t: a.t, speed: a.move, phase: a.phase, atk: a.atk });
    }
  },
};

// ---- The attacks on Lanternhold: keep the great lamp burning ----
const LAMPS = [[-7, 15], [7, 15], [-6, -16], [6, -16], [-19, -1], [19, -1]];
const lampCost = () => 700 * S.def;
const SIEGES = {
  1: { tier: 6, waves: [{ drone: 7 }, { drone: 5, weaver: 3 }, { striker: 5, warden: 3 }, { commander: 1, warden: 3, drone: 5 }] },
  2: { tier: 7, waves: [{ striker: 6, bomber: 2 }, { lancer: 5, guardian: 2 }, { copyknight: 4, weaver: 4 }, { commander: 2, warden: 4, bomber: 2 }, { commander: 2, copyknight: 3, guardian: 2 }] },
};
const Siege = {
  start(n) {
    G.siege = { n, wave: 0, wait: 2.6, lamp: 100, cd: LAMPS.map((_, i) => 1 + i * 0.2) }; for (const p of G.folk) p.rig.root.visible = false; Snd.music('siege'); Allies.add('vesper', 5, 7); if (n === 2 || S.c2 > 0) Allies.add('nova', -5, 7);
    G.world.lightTo = 0.42; UI.toast('Keep the great lamp burning! The street lamps will help you.');
  },
  tick(dt) {
    const q = G.siege, def = SIEGES[q.n]; if (!q || q.done) return; const alive = G.foes.filter(f => !f.dead);
    if (q.wait > 0) { q.wait -= dt; if (q.wait <= 0) this.wave(q, def); return; }
    LAMPS.forEach(([x, z], i) => { q.cd[i] -= dt; if (q.cd[i] > 0) return; let t = null, b = 15; for (const f of alive) { const d = dist2(f.x, f.z, x, z); if (d < b) { b = d; t = f; } } if (!t) return; q.cd[i] = 1.5; const y = G.world.height(x, z) + 2.9, v = 24; Shots.add({ kind: 'orb', x, y, z, vx: (t.x - x) / b * v, vz: (t.z - z) / b * v, vy: (t.y + t.aimY() - y) / (b / v), home: t, dmg: TIER[def.tier].hp * (0.02 + 0.025 * S.def) * Diff().ehp, color: '#ffc46a', life: 1.2, stag: 0.3 }); });
    if (alive.length) return;
    if (q.wave < def.waves.length) { q.lamp = Math.min(100, q.lamp + 15); q.wait = 4; S.coins += 40 * def.tier; Drops.add(2, 4, 'heart', 1); Snd.play('level'); UI.toast(`Wave ${q.wave} of ${def.waves.length} beaten. The lamp burns a little brighter.`); if (q.n === 1 && q.wave === 2 && !q.crashed) { q.crashed = true; Story2.crash(() => { Allies.add('nova', NOVA_SHIP[0] - 3, NOVA_SHIP[1] - 3); }); } return; }
    q.done = true; Snd.play('light'); Fx.pillar(0, 2, 0, '#ffe27a', 3, 40, 2.4); G.gainXp(400 * q.n); S.coins += 900 * q.n; UI.cardFor('Lanternhold stands', 'The lamp is still burning', 2400); setTimeout(() => { if (G.siege !== q) return; G.siege = null; Allies.clear(); S.hp = G.hero.stats().hp; (q.n === 1 ? Story2.after1 : Story2.after2).call(Story2); }, 2600);
  },
  wave(q, def) {
    const list = []; for (const k in def.waves[q.wave]) for (let i = 0; i < def.waves[q.wave][k]; i++) list.push(k); q.wave++; Snd.play('glitch'); Snd.play('roar'); UI.cardFor(`Wave ${q.wave}`, q.wave === def.waves.length ? 'The last one' : '', 1500);
    const side = rnd(TAU); list.forEach((k, i) => { const a = side + (i % 2 ? 1.9 : 0) + rnd(-0.6, 0.6), d = rnd(25, 30), f = new Foe(k, Math.sin(a) * d, Math.cos(a) * d, def.tier, { pop: true, group: 'siege' }); f.group_rift = true; f.cd += i * 0.2; G.foes.push(f); Fx.pillar(f.x, f.y, f.z, i % 2 ? '#5cf2e0' : '#ff7ad9', 0.8, 24, 0.7); });
  },
  // Attackers go for the lamp unless you are close to them or have just hit them. True means this took care of the creature's turn.
  guide(f, dt, far) {
    const q = G.siege; if (!q || q.done || f.dash || f.state !== 'chase') return false; if (!G.hero.dead && (far < 6 || (f.seen > 0 && far < 15))) return false;
    const d = Math.hypot(f.x, f.z), ranged = ['shoot', 'mage', 'fan', 'bombs', 'beam'].includes(f.f.atk), want = (ranged ? 10 : 4) + f.r; if (d > want) { f.walk(0, 0, f.f.spd, dt); return true; }
    f.move = damp(f.move, 0, 8, dt); f.yaw = turn(f.yaw, Math.atan2(-f.x, -f.z), dt * 8); if (f.cd > 0) return true;
    f.cd = 2.2; f.atk = { cls: f.rig.cls || 'fist', n: 0, t: 0, dur: 0.9, k: 0 }; if (ranged) Fx.bolt({ x: f.x, y: f.y + f.aimY(), z: f.z }, { x: 0, y: 5.2, z: 0 }, f.f.col[1]); this.hit(3.4 * f.f.dmg * Diff().hurt * (1 - S.def * 0.06)); return true;
  },
  hit(n) { const q = G.siege; q.lamp -= n; Snd.play('bonk'); Fx.burst(0, 5.2, 0, ['#ffe27a', '#ff8a4a'], 6, 5, 0.18, 0.5); if (q.lamp < 35 && !q.warned) { q.warned = true; UI.say('Wren', "The lamp's nearly out! Get them away from it!"); } if (q.lamp <= 0) this.fail(q); },
  fail(q) { q.done = true; Snd.play('dead'); setTimeout(() => { if (G.siege !== q) return; G.fade('One spark is left', () => { this.wipe(); G.siege = { ...q, done: false, wave: q.wave - 1, wait: 3, lamp: 100, warned: false }; const h = G.hero; h.dead = 0; h.x = 0; h.z = 6; S.hp = h.stats().hp; h.inv = 2; G.mode = 'play'; UI.say('Wren', 'I caught the last spark! It is burning again. Here they come, one more time!'); if (S.def < 5 && !S.hard) UI.toast('Too hard? You can lower the difficulty at the top right.'); }); }, 1200); },
  wipe() { for (const f of G.foes) if (f.rig && !f.gone) freeRig(f.rig); G.foes = []; Shots.clear(); Tele.clear(); Waves.clear(); },
  down() { const q = G.siege, h = G.hero; setTimeout(() => { if (G.siege !== q || q.done) return; q.lamp = Math.max(4, q.lamp - 15); h.dead = 0; h.x = 0; h.z = 5; h.y = G.world.height(0, 5); S.hp = h.stats().hp; h.inv = 3; h.kx = h.kz = 0; Snd.play('light'); Fx.pillar(h.x, h.y, h.z, '#ffe27a', 1.6, 16, 1.2); UI.toast('The lamp gave you some of its light. Get back in there!'); }, 1900); },
};

// ---- Things in town that belong to this chapter ----
const Chapter2 = {
  town(W) {
    if (!S.ended) return;
    if (!S.ended2 && S.c2 > 0) W.tear = 0.55;
    const v = { rig: vesperModel(), x: -6.5, z: -4.5, y: W.height(-6.5, -4.5), yaw: 0.8, home: 0.8, t: 0, pose: {}, twin: true }; v.rig.weapon.visible = false; W.scene.add(v.rig.root); G.folk.push(v); W.addSolid(v.x, v.z, 0.5); G.spots.push({ x: v.x, z: v.z, r: 2.6, label: 'Talk to Vesper', fn: () => { if (S.c5 === 3 && isDark()) Story5.again(); else if (S.c4 === 2) Story4.lullaby(); else UI.talk(Story2.vesper()); }, dot: '#ffc24a', name: 'Vesper' });
    if (S.c2 > 0) this.workshop(W);
    if (S.c2 > 0 && !S.ended2) { const n = { rig: calm(novaModel()), x: 21.5, z: 21, y: W.height(21.5, 21), yaw: -2.3, home: -2.3, t: 0, pose: {}, twin: true }; W.scene.add(n.rig.root); G.folk.push(n); W.addSolid(n.x, n.z, 0.5); G.spots.push({ x: n.x, z: n.z, r: 2.5, label: 'Talk to Nova', fn: () => { if (S.c2 === 3) UI.talk(Story2.nova(), () => Story2.siege2()); else UI.talk(Story2.nova()); }, dot: '#6fe8ff', name: 'Nova' }); }
  },
  wreck(W) { if (this.ship && this.ship.parent === W.scene) return; const s = this.ship = shipModel(), [x, z] = NOVA_SHIP; s.position.set(x, W.height(x, z) + 1.1, z); s.rotation.set(0.32, -2.2, 0.22, 'YXZ'); W.scene.add(s); W.place([['ball', [2.6, 0], [0, -1.6, 0], '#6b5540', { s: [1.5, 0.8, 1.3] }], ['ball', [0.6, 0], [2.6, 0.1, 1], '#7d6a50'], ['ball', [0.5, 0], [-2.4, 0.1, 1.4], '#7d6a50']], x, z); W.addSolid(x, z, 3); },
  workshop(W) {
    if (!S.ended2) this.wreck(W); const x = 19.5, z = 28.5, y = Math.atan2(-x, 8 - z); W.place(stall('#2b4fa8', '#eef1f8', [['box', [0.5, 0.3, 0.3], [-1.3, 1.3, 0], '#8a94b0'], ['cyl', [0.12, 0.12, 0.4, 8], [-0.4, 1.3, 0], '#6fe8ff', { r: [0, 0, 1.57], glow: true }], ['tor', [0.24, 0.05, 12], [0.6, 1.4, 0], '#ffe27a', { glow: true }], ['oct', [0.2], [1.4, 1.35, 0], '#ff7ad9', { glow: true }]]), x, z, y); for (const k of [-1.6, 0, 1.6]) W.addSolid(x + Math.cos(y) * k, z - Math.sin(y) * k, 0.95);
    G.person(71, x - Math.sin(y) * 1.1, z - Math.cos(y) * 1.1, y, '#8a94b0', { size: 0.92, head: [['box', [0.33, 0.07, 0.32], [0, 0.29, 0], '#ff8a1e']] }); G.spots.push({ x: x + Math.sin(y) * 1.6, z: z + Math.cos(y) * 1.6, r: 3.1, label: "Nova's Workshop", fn: () => UI.shop('nova'), dot: '#6fe8ff', name: "Nova's Workshop" });
  },
  goal() { // what the town should ask for next; null when there is nothing from this chapter to do
    if (!S.ended || S.ended2) return null;
    if (S.c2 === 0) { if (!S.heard) { G.goal = { x: 4.6, z: -5.4 }; return 'Something is wrong. Talk to Elder Isolde'; } G.goal = Mini.at.cabinet; return 'Look at the humming cabinet at the fair'; }
    if (S.c2 === 3) { G.goal = { x: 21.5, z: 21 }; return 'Get ready, then talk to Nova by the ship'; }
    G.goal = { x: 0, z: -30 }; return `Take the north gate to ${REGIONS[{ 1: 'glitch', 2: 'hive', 4: 'mother' }[S.c2]].name}`;
  },
  won(id) { // after a boss of this chapter; returns the story to play
    S.c2 = Math.max(S.c2, { glitch: 2, hive: 3, mother: 4 }[id]);
  },
};

const Story2 = {
  alone() { for (const p of G.folk) if (p.twin) p.rig.root.visible = false; }, // so nobody is standing in two places during a scene
  // Tear the sky open over the town, with a few of the swarm coming through.
  open() {
    this.alone();
    const W = G.world, c = Mini.at.cabinet, h = G.hero; h.x = c.x + 0.6; h.z = c.z - 2.6; h.yaw = 0; h.y = gy(h.x, h.z); const rip = [-60, 62, -90];
    Scene.play([
      { d: 5, cam: [at(c.x - 2.6, 1.9, c.z - 4.6), at(c.x - 1.4, 1.8, c.z - 3.6)], look: [at(c.x, 1.7, c.z), at(c.x, 1.7, c.z)], text: 'Nobody remembers who brought the old cabinet to the fair. It was simply there, the morning after the sun broke.' },
      { d: 5, cam: [at(c.x + 0.9, 1.9, c.z - 2.6), at(c.x + 0.5, 1.9, c.z - 2)], look: [at(c.x, 1.8, c.z), at(c.x, 1.8, c.z)], text: 'PLAYER ONE: READY.   PLAYER TWO: WAITING.   PLAYER TWO: WAITING.   PLAYER TWO: HERE I COME.', on: () => { Snd.play('glitch'); }, tick: () => { if (Math.random() < 0.08) { Snd.play('glitch'); Fx.burst(c.x, 2.2, c.z - 0.6, ['#5cf2e0', '#ff7ad9'], 5, 3, 0.15, 0.4, 0); } } },
      { d: 4.5, cam: [at(4, 2.2, 16), at(3, 2, 15)], look: [rip, [rip[0], rip[1] + 6, rip[2]]], text: 'And the sky came apart in little squares.', on: () => { W.tear = 1; W.lightTo = 0.42; Snd.music('siege'); Snd.play('shatter'); Snd.play('boom'); G.shake = 1; }, must: () => { W.tear = 1; W.lightTo = 0.42; } },
      { d: 3.6, cam: [at(9, 3, 12), at(8, 2.6, 13)], look: [[-14, 15, -26], [-6, 5, -8]], on: () => { ['drone', 'striker', 'drone', 'weaver', 'drone'].forEach((k, i) => { const a = Scene.actor('s' + i, foeModel(FOES[k]), -20 - i * 3, -34, 0.6); a.y = 24; }); Snd.play('roar'); }, tick: k => { for (let i = 0; i < 5; i++) { const a = Scene.actors['s' + i]; if (!a) continue; const q = ease(clamp(k * 1.5 - i * 0.12, 0, 1)); a.x = lerp(-20 - i * 3, -9 + i * 3.4, q); a.z = lerp(-34, -8 + (i % 2) * 3, q); a.y = lerp(26, gy(a.x, a.z), q) + Math.sin(k * 9 + i) * 0.3; } } },
      { d: 4, who: 'Vesper', text: 'That is the crack I made when I broke the sun. It never closed. Something has found it.', cam: [at(3, 2, 10.6), at(2.5, 1.9, 10.2)], look: [at(5, 1.6, 7), at(5, 1.6, 7)], on: () => { for (let i = 0; i < 5; i++) Scene.drop('s' + i); Scene.actor('v', vesperModel(), 5, 7, -0.6); } },
      { d: 4, who: 'Wren', text: "They're going for the lamp. Not again. Not OUR lamp!", cam: [at(9, 5, 14), at(6, 4, 16)], look: [[0, 4, 0], [0, 5, 0]], on: () => { h.x = 0; h.z = 6; h.y = gy(0, 6); }, must: () => { h.x = 0; h.z = 6; h.y = gy(0, 6); } },
      { d: 2.8, cam: [at(6, 4, 16), at(5, 6, 20)], look: [[0, 6, 0], [0, 14, -10]], on: () => UI.card('Chapter 2', 'Player Two') },
    ], () => { G.yaw = Math.PI; Siege.start(1); });
  },
  crash(done) {
    const W = G.world, [x, z] = NOVA_SHIP, s = shipModel(); s.visible = false; W.scene.add(s); const h = G.hero;
    Scene.play([
      { d: 2.8, cam: [at(4, 2, 12), at(5, 2, 13)], look: [[-30, 46, -40], [16, 16, 10]], on: () => { s.visible = true; Snd.play('beam'); }, tick: k => { s.position.set(lerp(-60, x, k), lerp(70, 6, k), lerp(-70, z, k)); s.rotation.set(0.5, Math.atan2(x + 60, z + 70), k * 12, 'YXZ'); for (let i = 0; i < 3; i++) Fx.bit(s.position.x + rnd(-1, 1), s.position.y + rnd(-1, 1), s.position.z + rnd(-1, 1), 0, 1, 0, pick(['#ff8a3c', '#ffe14a', '#5a5468']), 0.7, 0.9); } },
      { d: 2.4, cam: [at(16, 3, 14), at(17, 3, 15)], look: [at(x, 1.4, z), at(x, 1.4, z)], on: () => { W.scene.remove(s); Chapter2.wreck(W); Snd.play('boom'); Snd.play('shatter'); G.shake = 1.1; Fx.burst(x, 2, z, ['#ff8a3c', '#ffe14a', '#8a7a68'], 70, 13, 0.5, 1.4); }, must: () => { W.scene.remove(s); Chapter2.wreck(W); } },
      { d: 4, who: 'A pilot', text: 'Ow. Fine. If you can walk away from it, it counts as a landing.', cam: [at(20.5, 1.8, 17.5), at(21, 1.7, 17.9)], look: [at(23.4, 1.5, 20.6), at(23.4, 1.5, 20.6)], on: () => { Scene.actor('n', calm(novaModel()), 23.4, 20.6, -2.4); } },
      { d: 4, who: 'Nova', text: "Name's Nova! We can do the hellos later. You take the left ones!", cam: [at(21, 1.7, 17.9), at(21.4, 1.7, 18.2)], look: [at(23.4, 1.5, 20.6), at(23.4, 1.5, 20.6)] },
    ], () => { h.inv = 1.5; Snd.music('siege'); done(); });
  },
  after1() {
    const h = G.hero; h.x = 1.6; h.z = 7; h.yaw = -1.9; h.y = gy(h.x, h.z); G.world.lightTo = 1; G.world.tear = 0.55; Snd.music('town'); const set = () => { Scene.actor('n', calm(novaModel()), -1.6, 6.4, 1.6); Scene.actor('v', calm(vesperModel()), -0.4, 9.2, 2.6); };
    const a = (who, text, i, x) => ({ d: 4, who, text, ...x, cam: [at([-4.6, 4.6, 3][i], 2, [10.2, 10.4, 3.4][i]), at([-4.2, 4.2, 2.6][i], 1.9, [9.8, 10, 3.7][i])], look: [at([1, -1.6, -0.4][i], 1.4, [7, 6.6, 9][i]), at([1, -1.6, -0.4][i], 1.5, [7, 6.6, 9][i])] });
    Scene.play([
      a('Nova', "Right. Hellos. I'm Nova, I fly a fighter, and I'm from up there. A very different up there.", 1, { on: set }),
      a('Nova', "Those things look like the Swarm. But I made peace with the Swarm. Their mother took them home, and I watched them go.", 1),
      a('Vesper', 'Then what came to our town?', 2),
      a('Nova', "Copies. Something is copying my world and pasting it on top of yours. It's not very good at it. That one had two left sides.", 1),
      a('Wren', "The woods past the gate have gone all square! That must be where it's getting in.", 0),
      a('Nova', "Then that's where we start. My ship's not going anywhere, so I'll set up a workshop. I've got blasters. Do you people like blasters?", 1),
    ], () => { S.c2 = 1; saveNow(); G.load('town'); UI.toast("Nova's Workshop is open, by the crashed ship. New weapons and armour!"); });
  },
  siege2() {
    this.alone();
    const W = G.world; Scene.play([
      { d: 4, who: 'Nova', text: "Here it comes. Everything that thing has left, all at once.", cam: [at(6, 2, 15), at(5, 1.9, 14.4)], look: [at(1, 1.6, 9), at(1, 1.6, 9)], on: () => { G.hero.x = 0; G.hero.z = 7; G.hero.y = gy(0, 7); G.hero.yaw = Math.PI; Scene.actor('n', novaModel(), 1.8, 9, 2.8); Scene.actor('v', vesperModel(), -2, 9, 3.4); W.lightTo = 0.42; W.tear = 1; Snd.music('siege'); Snd.play('roar'); }, must: () => { G.hero.x = 0; G.hero.z = 7; W.lightTo = 0.42; W.tear = 1; } },
      { d: 4, who: 'Vesper', text: 'A year ago I would have put that lamp out myself. Now I will stand in front of it.', cam: [at(-5, 2, 14), at(-4.4, 1.9, 13.6)], look: [at(-2, 1.8, 9), at(-2, 1.8, 9)] },
    ], () => { G.yaw = Math.PI; Siege.start(2); });
  },
  after2() {
    const c = Mini.at.cabinet, h = G.hero; h.x = c.x + 1.8; h.z = c.z - 3; h.yaw = -0.5; h.y = gy(h.x, h.z); G.world.lightTo = 1; Snd.music('null');
    const near = (a, b) => ({ cam: [at(c.x + a, 1.9, c.z - 5), at(c.x + b, 1.9, c.z - 4.4)], look: [at(c.x, 1.7, c.z), at(c.x, 1.7, c.z)] });
    Scene.play([
      { d: 5, text: 'After the fight, the cabinet at the fair switched itself on.', ...near(-3, -2.4), on: () => { Scene.actor('n', calm(novaModel()), c.x - 1.6, c.z - 2.8, 0.5); Snd.play('glitch'); } },
      { d: 5, who: 'The cabinet', text: 'You lose, and you get to try again. You lose, and you get to try again. I never even got a first try.', ...near(1.6, 1) },
      { d: 5, who: 'Nova', text: 'Who are you?', ...near(-2.4, -2) },
      { d: 5, who: 'The cabinet', text: 'PLAYER TWO. Come and find me. Please.', ...near(0.6, 0.2), on: () => Snd.play('glitch') },
      { d: 5, who: 'Nova', text: "It said please. That's worse. OK, the ship can manage one short hop. Meet me at the north gate.", ...near(-3, -2.6) },
    ], () => { S.c2 = 4; saveNow(); G.load('town'); UI.toast('A new place is on the map: The Dead Channel.'); });
  },
  arrive: {
    glitch: ['Nova', "It's put my sky on your trees. That's not even the right way up. Watch the square ones, they jump!"],
    hive: ['Nova', "That's a hive ship. A copy of one, lying on its side. Whatever's inside thinks that it's real."],
    mother: ['Wren', "There's a bit of everywhere in here. Look, a house. And a cactus. It's been collecting."],
  },
  boss: {
    gold: ['The Gold Commander', 'HALT. STATE YOUR HIGH SCORE.'],
    hivequeen: ['The Hive Queen', 'Hush, my children are asleep. I do have children. I am almost sure I have children.'],
    null: ['Null', "That cabinet has two start buttons. All those years, and nobody ever pressed the second one."],
  },
  bossMore: [['Null', "So I'll be Player Two. And Player One. I'll be the king, and the queen, and you. Then I'll never have to wait for anybody."], ['Nova', "It's not a monster. It's a kid who never got a turn. A very big one, with a sword. Careful!"]],
  won(id, done) {
    const A = G.world.arena, h = G.hero, W = G.world; h.x = A.x; h.z = A.z + 3; h.yaw = 0; h.y = gy(h.x, h.z); h.atk = null; h.roll = 0; h.move = 0; const lines = {
      glitch: [['The Gold Commander', 'GAME... OVER?'], ['Nova', "The real Commander tells jokes at the worst moments. That one was just a costume with nobody in it."], ['Wren', 'Look, the trees are going round again!'], ['Nova', "Signal's stronger over that ridge. Something big came down there. Get some rest first."]],
      hive: [['The Hive Queen', 'I remember a lullaby. I do not remember who I sang it to.'], ['Nova', 'The real queen is home with her family. Somebody copied you from her.'], ['The Hive Queen', 'Then who am I?'], ['Wren', "Somebody who wanted to know. I think that counts as a person."], ['A voice from the sky', 'PLAYER TWO HAS ENTERED THE GAME.'], ['Nova', "That came from the direction of your town. Back to the lamp. Now!"]],
    }[id];
    Snd.music('dawn'); const who = id === 'glitch' ? 'gold' : 'hivequeen', fallen = () => { const r = bossModel(who); r.sc = 1.5; r.root.scale.setScalar(1.5); const a = Scene.actor('b', r, A.x + 2.4, A.z - 3, 0.2, {}); a.pose = { cast: 0 }; }; let gone = false;
    Scene.play([{ d: 2.6, cam: [at(A.x + 7, 2, A.z + 9), at(A.x + 5, 3, A.z + 11)], look: [[A.x, 5, A.z], [A.x - 40, 40, A.z - 60]], on: () => { W.lightTo = 1; W.tear = 0; Snd.play('light'); fallen(); Fx.pillar(A.x, h.y, A.z, '#5cf2e0', 1.6, 50, 2); }, must: () => { W.lightTo = 1; W.tear = 0; } },
      ...lines.map(([w, text], i) => ({ d: 4, who: w, text, on: () => { if (w === 'Nova' && !Scene.actors.n) Scene.actor('n', calm(novaModel()), A.x - 2.2, A.z + 2.4, 0.6); if (i === lines.length - 2 && !gone) { gone = true; Snd.play('glitch'); Fx.burst(A.x + 2.4, h.y + 1.5, A.z - 3, ['#5cf2e0', '#ff7ad9', '#ffe14a'], 40, 6, 0.3, 1.4, -2); Scene.drop('b'); } if (w === 'A voice from the sky') { Snd.play('glitch'); Snd.play('roar'); G.shake = 0.8; } }, cam: [at(A.x + (i % 2 ? -4 : 4), 2.1, A.z + 7), at(A.x + (i % 2 ? -3.5 : 3.5), 2, A.z + 6.6)], look: [at(A.x + (i % 2 ? 0.4 : -0.6), 1.7, A.z + 0.6), at(A.x + (i % 2 ? 0.4 : -0.6), 1.7, A.z + 0.6)] }))], done);
  },
  ending(done) {
    const A = G.world.arena, W = G.world, h = G.hero, y = gy(A.x, A.z), s = W.sunDir; h.x = A.x + 3.2; h.z = A.z + 2.6; h.yaw = -2.3; h.y = gy(h.x, h.z); h.atk = null; h.roll = 0; h.move = 0; W.lightTo = 0.4; W.tear = 0.4; Snd.music('null'); let ship = null;
    const close = (a, b) => ({ cam: [at(A.x + a, 1.9, A.z + 5.6), at(A.x + b, 1.8, A.z + 5.2)], look: [[A.x, y + 1.5, A.z], [A.x, y + 1.5, A.z]] }), mend = () => { W.lightTo = 1; W.tear = 0; };
    Scene.play([
      { d: 5, who: 'Null', text: 'Is this the part where it says GAME OVER?', ...close(-2.6, -2.2), on: () => { const r = bossModel('null'); r.sc = 1.05; r.root.scale.setScalar(1.05); r.weapon.visible = false; Scene.actor('z', r, A.x, A.z, 0.3, { sit: 1 }); Scene.actor('n', calm(novaModel()), A.x - 2.8, A.z + 1.8, 1.9); Scene.actor('v', calm(vesperModel()), A.x + 2.3, A.z - 1.6, -0.6); } },
      { d: 5, who: 'Vesper', text: 'I broke a whole sky because I was afraid of being alone. People forgave me. It takes a while to get used to it.', ...close(2.8, 2.2) },
      { d: 5, who: 'Null', text: "I don't know how to play with somebody. I only know how to copy.", ...close(-2, -1.6) },
      { d: 5, who: 'Wren', text: "That's how everybody starts, silly.", ...close(2, 1.6) },
      { d: 5, who: 'Nova', text: "My ship has two seats. I've never had anyone to put in the other one. You'd have to be nice about the radio.", ...close(-3.2, -2.6) },
      { d: 5, who: 'Null', text: '...Press start?', ...close(1, 0.7) },
      { d: 5, who: 'Nova', text: 'Press start.', ...close(-2.6, -2.2), on: () => { Scene.actors.z && (Scene.actors.z.pose = {}); } },
      { d: 5, cam: [at(A.x + 5, 2, A.z + 12), at(A.x + 6, 2.4, A.z + 13)], look: [[A.x, y + 3, A.z], [A.x - 40, y + 44, A.z - 70]], on: () => { Snd.music('dawn'); Snd.play('light'); Scene.drop('z'); Scene.drop('n'); ship = shipModel(0.3); W.scene.add(ship); Scene.ship = ship; }, tick: k => { if (!ship) return; const q = k * k; ship.position.set(lerp(A.x - 1, A.x - 60, q), lerp(y + 1.5, y + 66, q), lerp(A.z, A.z - 105, q)); ship.rotation.set(-0.5 * Math.min(1, k * 3), Math.atan2(-60, -105), Math.sin(k * 9) * 0.3, 'YXZ'); for (let i = 0; i < 2; i++) Fx.bit(ship.position.x, ship.position.y, ship.position.z, rnd(-1, 1), -1, rnd(-1, 1), pick(['#6fe8ff', '#ff7ad9']), 0.4, 0.8); if (k > 0.8 && !W.mended) { W.mended = true; mend(); ship.visible = false; Snd.play('level'); } }, must: mend },
      { d: 7, cam: [at(A.x - 9, 5, A.z + 16), at(A.x - 14, 10, A.z + 26)], look: [[A.x, y + 3, A.z], [A.x - 10, y + 16, A.z - 30]], text: 'The crack in the sky closed behind them, one little square at a time.', on: () => { mend(); if (ship) ship.visible = false; } },
      { d: 7, cam: [at(A.x + 14, 12, A.z + 30), at(A.x + 8, 10, A.z + 34)], look: [[A.x + s.x * 80, y + s.y * 80, A.z + s.z * 80], [A.x + s.x * 80, y + s.y * 80, A.z + s.z * 80]], text: 'The old cabinet still stands at the fair in Lanternhold. If you walk past it at night, you can see that both start buttons are lit.' },
      { d: 6, cam: [at(A.x + 8, 10, A.z + 34), at(A.x + 6, 10, A.z + 36)], look: [[A.x + s.x * 80, y + s.y * 80, A.z + s.z * 80], [A.x + s.x * 80, y + s.y * 80, A.z + s.z * 80]], on: () => UI.card('Player Two', 'You saved two worlds. Thank you for playing.') },
    ], () => { if (ship) W.scene.remove(ship); done(); });
  },
  // ---- talk in town ----
  elder() {
    if (S.ended3) return Story4.elder(); if (S.ended2) return Story3.elder();
    return [
      [['Elder Isolde', 'Good morning, lamplighter. It is a good one, too. That is why I do not like this noise.'], ['Elder Isolde', 'The old cabinet at the fair has been humming since midnight. It is asking for a second player. Nobody has touched it.'], ['Elder Isolde', 'Go and look, would you? But visit the shops first. I have a feeling in my knees.']],
      [['Elder Isolde', 'A person fell out of the sky and asked me where the toilets were. I like Nova already.'], ['Elder Isolde', 'Go to the Glitchwood. Take one of those blasters.']],
      [['Elder Isolde', 'The woods are round again. Mostly. There is one square owl.'], ['Elder Isolde', 'Whatever fell in Starfall Hollow is singing at night. It is a sad song.']],
      [['Elder Isolde', 'The children are in the cellars, and the lamp is full of oil.'], ['Elder Isolde', 'Buy what you need. When you are ready, tell Nova. We hold the lamp together.']],
      [['Elder Isolde', 'It only wanted somebody to play with? Oh, that poor thing.'], ['Elder Isolde', 'Go and find it. Be firm, and then be kind. In that order.']],
    ][S.c2];
  },
  nova() {
    return { 1: [['Nova', 'The Glitchwood is through the north gate. It has my Swarm in it, only wrong.'], ['Nova', 'Tip: when a Lancer lights up a line on the ground, do not stand on the line. I learned that one the hard way.']], 2: [['Nova', 'Starfall Hollow next. Bombers and Guardians. Hit the slow ones when they miss.'], ['Nova', "I put new things in the workshop. The sword's all corners. The kid at the stall loves it."]], 3: [['Nova', "I've wired your street lamps up to my spare laser. You can upgrade them at the workshop."], ['Nova', 'Ready? Then let it come.']], 4: [['Nova', 'The Dead Channel. No maps, no signal and no toilets. Take potions.'], ['Nova', "When we get there, let me talk to it. After you've knocked the sword out of its hand."]] }[S.c2];
  },
  vesper() {
    const v = S.ended3 && Story4.vesper() || S.ended2 && Story3.vesper(); if (v) return v; if (S.ended2) return [['Vesper', 'Wren visits every morning, on her way up. She says that I burn the porridge. She is right.'], ['Vesper', 'I used to count the days I had left with her. Now I just have days.']];
    return [[['Vesper', 'They gave me a bed here. After everything. I have been fixing their roofs. I am not good at it.'], ['Vesper', 'Wren still comes down when the sun is low. The sun does not need her every minute, she says.']], [['Vesper', 'I broke that sky, so I will stand under it with you until it is mended.']], [['Vesper', 'A copy of a queen, looking for children she never had. I know something about that.']], [['Vesper', 'Say the word to the pilot, and I will be at the lamp. With my sword the right way round, this time.']], [['Vesper', 'If it is lonely, tell it something from me. Tell it that the door is not locked.']]][S.c2];
  },
};
