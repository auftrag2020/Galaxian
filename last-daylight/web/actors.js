'use strict';
// The hero, the creatures, their shots, and every spark that flies when they meet.

// ---- Effects ----
const addMat = (o = {}) => new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false, ...o });
let glowTex = null;
function glowSprite(color, size, op = 1) {
  if (!glowTex) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); glowTex = new THREE.CanvasTexture(c); }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.scale.setScalar(size); return s;
}
const Fx = {
  MAX: 380, bits: [], live: [], im: null,
  attach(scene) {
    if (!this.im) { this.im = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.5), new THREE.MeshBasicMaterial(), this.MAX); this.im.setColorAt(0, _c.set('#fff')); this.im.frustumCulled = false; this.im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); }
    this.bits = []; this.live = []; scene.add(this.im);
  },
  burst(x, y, z, color, n = 8, sp = 4, size = 0.16, life = 0.6, grav = 9) {
    if (!Opt.high) n = Math.ceil(n * 0.6);
    for (let i = 0; i < n && this.bits.length < this.MAX; i++) { const a = rnd(TAU), u = rnd(-0.3, 1), s = sp * rnd(0.4, 1); this.bits.push({ x, y, z, vx: Math.cos(a) * s, vy: u * s + 1, vz: Math.sin(a) * s, c: Array.isArray(color) ? pick(color) : color, s: size * rnd(0.6, 1.3), t: 0, life: life * rnd(0.6, 1.2), g: grav }); }
  },
  bit(x, y, z, vx, vy, vz, c, s, life, g = 0) { if (this.bits.length < this.MAX) this.bits.push({ x, y, z, vx, vy, vz, c, s, t: 0, life, g }); },
  add(mesh, life, fn) { G.world.scene.add(mesh); this.live.push({ mesh, life, t: 0, fn }); return mesh; },
  arcGeo: {},
  slash(x, y, z, yaw, range, arc, color, tilt = 0, flip = 1) {
    const key = arc.toFixed(1); let g = this.arcGeo[key];
    if (!g) { g = new THREE.RingGeometry(0.5, 1, 22, 1, Math.PI / 2 - arc, arc * 2); const n = g.attributes.position.count, col = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const k = (i % 23) / 22, o = i >= 23 ? 1 : 0.05; col.fill(o * Math.sin(k * Math.PI) ** 0.7 * (0.35 + 0.65 * k), i * 3, i * 3 + 3); } g.setAttribute('color', new THREE.BufferAttribute(col, 3)); this.arcGeo[key] = g; }
    const h = new THREE.Group(), m = new THREE.Mesh(g, addMat({ color, vertexColors: true })); m.rotation.x = Math.PI / 2; m.scale.set(range * flip, range, 1); h.add(m); h.position.set(x, y, z); h.rotation.set(0, yaw, tilt, 'YXZ');
    this.add(h, 0.2, k => { m.material.opacity = 1 - k; m.rotation.z = (k - 0.5) * 0.7 * -flip; });
  },
  ringGeo: null,
  ring(x, y, z, color, r1, life = 0.45, r0 = 0.3) {
    this.ringGeo = this.ringGeo || new THREE.RingGeometry(0.82, 1, 36); const m = new THREE.Mesh(this.ringGeo, addMat({ color })); m.rotation.x = -Math.PI / 2; m.position.set(x, y + 0.15, z);
    this.add(m, life, k => { m.scale.setScalar(lerp(r0, r1, 1 - (1 - k) ** 2)); m.material.opacity = 1 - k; });
  },
  pillar(x, y, z, color, r = 1, h = 14, life = 1.2) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 16, 1, true), addMat({ color })); m.position.set(x, y + h / 2, z);
    this.add(m, life, k => { m.scale.set(r * (1 - k * 0.6), h, r * (1 - k * 0.6)); m.material.opacity = (1 - k) * 0.7; });
  },
  bolt(a, b, color = '#d8c4ff') { // a jagged streak of lightning
    const g = new THREE.Group(), mat = addMat({ color }); let p = [a.x, a.y, a.z];
    for (let i = 1; i <= 5; i++) { const k = i / 5, q = [lerp(a.x, b.x, k) + (i < 5 ? rnd(-0.4, 0.4) : 0), lerp(a.y, b.y, k) + (i < 5 ? rnd(-0.4, 0.4) : 0), lerp(a.z, b.z, k) + (i < 5 ? rnd(-0.4, 0.4) : 0)]; const m = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 1), mat), l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); m.position.set((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2); m.scale.z = l; m.lookAt(q[0], q[1], q[2]); g.add(m); p = q; }
    this.add(g, 0.18, k => { mat.opacity = 1 - k; });
  },
  update(dt) {
    let n = 0; const M = _m.elements;
    this.bits = this.bits.filter(b => (b.t += dt) < b.life);
    for (const b of this.bits) {
      b.vy -= b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const gy = b.g > 0 ? G.world.height(b.x, b.z) + 0.05 : -1e9; if (b.y < gy) { b.y = gy; b.vy *= -0.35; b.vx *= 0.7; b.vz *= 0.7; }
      const s = b.s * (1 - (b.t / b.life) ** 2), c = Math.cos(b.t * 7 + n), q = Math.sin(b.t * 7 + n); _m.set(c * s, 0, q * s, b.x, 0, s, 0, b.y, -q * s, 0, c * s, b.z, 0, 0, 0, 1); this.im.setMatrixAt(n, _m); this.im.setColorAt(n, _c.set(b.c)); n++;
    }
    this.im.count = n; this.im.instanceMatrix.needsUpdate = true; if (this.im.instanceColor) this.im.instanceColor.needsUpdate = true;
    for (const l of this.live) { l.t += dt; l.fn(Math.min(1, l.t / l.life)); }
    this.live = this.live.filter(l => { if (l.t < l.life) return true; l.mesh.removeFromParent(); l.mesh.traverse(o => { if (o.material) o.material.dispose(); }); return false; });
  },
};

// ---- Warnings on the ground: red shapes that show where a hit is about to land ----
const Tele = {
  list: [],
  // With the brightness setting turned up (k above 1), the danger zones would get pale on the bright ground. This makes them darker and
  // stronger for one picture, and returns the function that undoes it.
  keepRed(k) {
    const was = this.list.map(t => { const m = t.m.material, o = m.opacity, c = m.color.clone(); m.color.multiplyScalar(1 / k); m.opacity = Math.min(0.92, o * (1 + (k - 1) * 0.45)); return [m, c, o]; });
    return () => { for (const [m, c, o] of was) { m.color.copy(c); m.opacity = o; } };
  },
  make(verts, idx, cols, color) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(verts), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(cols), 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, fog: false })); m.renderOrder = 3; G.world.scene.add(m); return m;
  },
  fan(x, z, yaw, half, r, color) { // a circle when half is PI
    const S = half > 3 ? 32 : 16, K = [0, 0.35, 0.7, 0.93, 1], v = [], c = [], id = [];
    K.forEach((k, i) => { for (let s = 0; s <= S; s++) { const a = yaw - half + half * 2 * s / S, px = x + Math.sin(a) * r * k, pz = z + Math.cos(a) * r * k; v.push(px, G.world.height(px, pz) + 0.13, pz); const b = i >= 3 || (half < 3 && (s === 0 || s === S)) ? 1.3 : 0.55; c.push(b, b, b); } });
    for (let i = 0; i < 4; i++) for (let s = 0; s < S; s++) { const a = i * (S + 1) + s; id.push(a, a + 1, a + S + 1, a + 1, a + S + 2, a + S + 1); }
    return this.make(v, id, c, color);
  },
  strip(x, z, yaw, w, len, color) {
    const v = [], c = [], id = [], N = 12, X = [-1, -0.86, 0.86, 1]; const sx = Math.sin(yaw), cz = Math.cos(yaw);
    for (let i = 0; i <= N; i++) for (const q of X) { const l = len * i / N, px = x + sx * l + cz * q * w, pz = z + cz * l - sx * q * w; v.push(px, G.world.height(px, pz) + 0.13, pz); const b = Math.abs(q) === 1 || i === N ? 1.3 : 0.55; c.push(b, b, b); }
    for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) { const a = i * 4 + j; id.push(a, a + 1, a + 4, a + 1, a + 5, a + 4); }
    return this.make(v, id, c, color);
  },
  // kind: {circle:[x,z,r]} | {cone:[x,z,yaw,half,r]} | {line:[x,z,yaw,w,len]}. `owner` dying cancels it.
  add(kind, time, dmg, owner, done, color = '#ff4632') {
    const m = kind.circle ? this.fan(kind.circle[0], kind.circle[1], 0, Math.PI, kind.circle[2], color) : kind.cone ? this.fan(...kind.cone, color) : this.strip(...kind.line, color);
    const t = { kind, time, t: 0, dmg, owner, done, m }; this.list.push(t); return t;
  },
  inside(k, x, z, pad = 0.3) {
    if (k.circle) return dist2(x, z, k.circle[0], k.circle[1]) < k.circle[2] + pad;
    if (k.cone) { const [cx, cz, yaw, half, r] = k.cone, d = dist2(x, z, cx, cz); return d < r + pad && (d < 1 || Math.abs(angDiff(yaw, Math.atan2(x - cx, z - cz))) < half + 0.1); }
    const [lx, lz, yaw, w, len] = k.line, dx = x - lx, dz = z - lz, f = dx * Math.sin(yaw) + dz * Math.cos(yaw), s = Math.abs(dx * Math.cos(yaw) - dz * Math.sin(yaw)); return f > -pad && f < len + pad && s < w + pad;
  },
  update(dt) {
    const h = G.hero;
    for (const t of this.list) {
      if (t.owner && t.owner.dead) { t.gone = true; continue; }
      t.t += dt * (t.owner ? Diff().espd : 1); const k = clamp(t.t / t.time, 0, 1); t.m.material.opacity = 0.18 + k * 0.5 + (k > 0.75 ? Math.sin(t.t * 40) * 0.12 : 0);
      if (k >= 1) { t.gone = true; if (t.dmg > 0 && this.inside(t.kind, h.x, h.z) && h.air < 1) h.hurt(t.dmg, t.owner); if (t.done) t.done(); }
    }
    this.list = this.list.filter(t => { if (!t.gone) return true; t.m.removeFromParent(); t.m.geometry.dispose(); t.m.material.dispose(); return false; });
  },
  clear() { for (const t of this.list) t.gone = true; this.list = this.list.filter(t => { t.m.removeFromParent(); return false; }); },
};
// Shockwaves run outward along the ground. Jump over them or roll through them.
const Waves = {
  list: [],
  add(x, z, dmg, owner, speed = 11, max = 24, color = '#ff7a3c') { const g = new THREE.Group(), y = G.world.height(x, z); [[0.9, 1, 1], [0.7, 0.9, 0.35]].forEach(([a, b, o]) => { const m = new THREE.Mesh(new THREE.RingGeometry(a, b, 48), addMat({ color, opacity: o, fog: false })); m.rotation.x = -Math.PI / 2; g.add(m); }); g.position.set(x, y + 0.3, z); G.world.scene.add(g); this.list.push({ g, x, z, r: 1, dmg, owner, speed, max }); },
  update(dt) {
    const h = G.hero; for (const w of this.list) { w.r += w.speed * dt * Diff().espd; w.g.scale.set(w.r, 1, w.r); w.g.children[0].material.opacity = 1 - (w.r / w.max) ** 3; const d = dist2(h.x, h.z, w.x, w.z); if (!w.hit && Math.abs(d - w.r) < 0.7 && h.air < 0.55) { w.hit = true; h.hurt(w.dmg, w.owner); } }
    this.list = this.list.filter(w => { if (w.r < w.max && !(w.owner && w.owner.dead)) return true; w.g.removeFromParent(); w.g.children.forEach(m => { m.geometry.dispose(); m.material.dispose(); }); return false; });
  },
  clear() { for (const w of this.list) w.g.removeFromParent(); this.list = []; },
};

// ---- Shots ----
const SHOT_MESH = {
  arrow: c => mk([['cyl', [0.025, 0.025, 0.9, 5], [0, 0, 0], '#8a6a48', { r: [Math.PI / 2, 0, 0] }], ['cone', [0.07, 0.24, 4], [0, 0, 0.5], c, { r: [Math.PI / 2, 0, 0], glow: true }], ['box', [0.16, 0.02, 0.18], [0, 0, -0.42], '#f2e6cc'], ['box', [0.02, 0.16, 0.18], [0, 0, -0.42], '#f2e6cc']]),
  orb: c => { const g = mk([['ball', [0.2, 1], [0, 0, 0], c, { glow: true }]]); g.add(glowSprite(c, 1.5, 0.8)); return g; },
  ice: c => { const g = mk([['oct', [0.24], [0, 0, 0], c, { s: [0.7, 0.7, 2.4], glow: true }]]); g.add(glowSprite(c, 1.3, 0.6)); return g; },
  laser: c => mk([['box', [0.09, 0.09, 0.85], [0, 0, 0], c, { glow: true }], ['box', [0.045, 0.045, 1], [0, 0, 0.05], '#ffffff', { glow: true }]]),
  disc: c => { const g = new THREE.Group(), d = mk([['tor', [0.42, 0.06, 16], [0, 0, 0], c, { r: [Math.PI / 2, 0, 0], glow: true }], ['tor', [0.24, 0.03, 12], [0, 0, 0], '#ffffff', { r: [Math.PI / 2, 0, 0], glow: true }], ...[0, 1, 2, 3, 4].map(i => ['cone', [0.09, 0.26, 4], [Math.sin(i * TAU / 5) * 0.52, 0, Math.cos(i * TAU / 5) * 0.52], '#e8e4f4', { r: [Math.PI / 2, 0, -i * TAU / 5], s: [1, 1, 0.4] }])]); g.add(d, glowSprite(c, 1.6, 0.4)); g.turn = d; return g; },
  rock: () => mk([['ball', [0.6, 0], [0, 0, 0], '#8a8578']]),
  wave: c => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.5, 16, 1, Math.PI * 0.12, Math.PI * 0.76), addMat({ color: c })); m.rotation.x = -Math.PI / 2; m.rotation.z = Math.PI; m.position.z = -0.8; m.scale.y = -1; g.add(m); return g; },
};
const Shots = {
  list: [],
  add(o) { const m = SHOT_MESH[o.kind](o.color || '#fff'); m.position.set(o.x, o.y, o.z); m.rotation.y = Math.atan2(o.vx, o.vz); G.world.scene.add(m); this.list.push({ r: 0.35, life: 2.2, t: 0, hits: new Set(), ...o, m }); },
  update(dt) {
    const h = G.hero, W = G.world;
    for (const s of this.list) {
      const k = s.foe ? Diff().espd : 1; s.t += dt;
      if (s.home && !s.home.dead && !s.foe) { const sp = Math.hypot(s.vx, s.vz), a = turn(Math.atan2(s.vx, s.vz), Math.atan2(s.home.x - s.x, s.home.z - s.z), dt * 7); s.vx = Math.sin(a) * sp; s.vz = Math.cos(a) * sp; s.y = damp(s.y, s.home.y + s.home.aimY(), 6, dt); }
      if (s.back && s.t > s.back) { // a disc on its way home
        if (!s.homing) { s.homing = true; s.hits.clear(); } const d = dist2(s.x, s.z, h.x, h.z), sp = 25; if (d < 0.9) { this.drop(s); continue; } s.vx = (h.x - s.x) / d * sp; s.vz = (h.z - s.z) / d * sp; s.y = damp(s.y, h.y + 1.1, 6, dt);
      }
      s.x += s.vx * dt * k; s.z += s.vz * dt * k; s.y += (s.vy || 0) * dt * k; s.m.position.set(s.x, s.y, s.z); s.m.rotation.y = Math.atan2(s.vx, s.vz); if (s.m.turn) s.m.turn.rotation.y += dt * 24;
      if (s.trail && Math.random() < 0.6) Fx.bit(s.x, s.y, s.z, rnd(-0.4, 0.4), rnd(-0.2, 0.6), rnd(-0.4, 0.4), s.color, 0.12, 0.35);
      const ground = W.height(s.x, s.z); if (!s.flat && s.y < ground - 0.1) s.gone = true; if (s.flat) s.y = ground + 0.7;
      if (s.t > s.life) s.gone = true;
      if (s.foe) { if (dist2(s.x, s.z, h.x, h.z) < s.r + 0.45 && Math.abs(s.y - h.y - 1) < 1.3 && !h.safe()) { s.gone = true; if (h.hurt(s.dmg, s.owner, true) === 'reflect') { s.gone = false; s.foe = false; s.vx *= -1.4; s.vz *= -1.4; s.t = 0; s.dmg = h.stats().dmg * 2; s.y += 0.2; } } }
      else for (const f of G.foes) { if (f.dead || f.hidden || s.hits.has(f) || dist2(s.x, s.z, f.x, f.z) > s.r + f.r || s.y > f.y + f.height + 0.6 || s.y < f.y - 0.8) continue; s.hits.add(f); f.damage(s.dmg, { el: s.el, stag: s.stag || 0.6, yaw: Math.atan2(s.vx, s.vz) }); if (s.blast) blast(s.x, s.z, s.blast, s.dmg * 0.5, s.color, f); if (!s.pierce) { s.gone = true; break; } }
      if (s.gone) Fx.burst(s.x, s.y, s.z, s.color || '#ccc', 5, 2.5, 0.12, 0.3);
    }
    this.list = this.list.filter(s => { if (!s.gone) return true; s.m.removeFromParent(); return false; });
  },
  drop(s) { s.m.removeFromParent(); s.gone = true; },
  clear() { for (const s of this.list) s.m.removeFromParent(); this.list = []; },
};
function blast(x, z, r, dmg, color, skip, stag = 1, el) {
  const y = G.world.height(x, z); Fx.ring(x, y, z, color, r); Fx.burst(x, y + 0.5, z, color, 16, 7, 0.2, 0.6);
  for (const f of G.foes) if (!f.dead && !f.hidden && f !== skip && dist2(x, z, f.x, f.z) < r + f.r) f.damage(dmg, { stag, el, yaw: Math.atan2(f.x - x, f.z - z) });
}

// ---- Coins and hearts ----
const Drops = {
  list: [],
  add(x, z, kind, n) { const m = kind === 'coin' ? mk([['cyl', [0.17, 0.17, 0.06, 9], [0, 0, 0], '#ffcf4a', { r: [Math.PI / 2, 0, 0], glow: true }], ['cyl', [0.1, 0.1, 0.08, 7], [0, 0, 0], '#fff0b0', { r: [Math.PI / 2, 0, 0], glow: true }]]) : mk([['oct', [0.2], [0, 0, 0], '#ff6d7a', { glow: true }]]); const a = rnd(TAU); G.world.scene.add(m); this.list.push({ x, z, y: G.world.height(x, z) + 1, vx: Math.cos(a) * rnd(1, 3), vz: Math.sin(a) * rnd(1, 3), vy: 5, m, kind, n, t: 0 }); },
  coins(x, z, total) { total = Math.max(1, Math.round(total)); const k = Math.min(7, Math.ceil(total / 6)); for (let i = 0; i < k; i++) this.add(x, z, 'coin', Math.floor(total / k) + (i < total % k ? 1 : 0)); },
  update(dt) {
    const h = G.hero; for (const d of this.list) {
      d.t += dt; const g = G.world.height(d.x, d.z) + 0.35, q = dist2(d.x, d.z, h.x, h.z);
      if (d.t > 0.5 && q < (wears('magnet') ? 22 : 6.5) && !h.dead) { const s = 13 * dt / Math.max(q, 0.1); d.x += (h.x - d.x) * Math.min(1, s); d.z += (h.z - d.z) * Math.min(1, s); d.y = damp(d.y, h.y + 0.9, 8, dt); if (q < 0.9) { d.gone = true; if (d.kind === 'coin') { S.coins += d.n; Snd.play('coin'); UI.coinPop(d.n); } else { h.heal(h.stats().hp * 0.14); Snd.play('drink'); } } }
      else { d.vy -= 14 * dt; d.y += d.vy * dt; d.x += d.vx * dt; d.z += d.vz * dt; if (d.y < g) { d.y = g; d.vy = Math.abs(d.vy) > 2 ? -d.vy * 0.4 : 0; d.vx *= 0.5; d.vz *= 0.5; } }
      d.m.position.set(d.x, d.y, d.z); d.m.rotation.y += dt * 4;
    }
    this.list = this.list.filter(d => { if (!d.gone) return true; d.m.removeFromParent(); return false; });
  },
  clear() { for (const d of this.list) { if (d.kind === 'coin') S.coins += d.n; d.m.removeFromParent(); } this.list = []; },
};

// ---- The hero ----
const setOf = () => { const a = ITEMS[S.eq.helm], b = ITEMS[S.eq.body]; return a && b && a.set === b.set ? a.set : ''; };
function calcStats(eq = S.eq) {
  const w = ITEMS[eq.weapon], C = CLASSES[w.cls], set = ITEMS[eq.helm].set === ITEMS[eq.body].set ? ITEMS[eq.helm].set : '';
  let dmg = itemDmg(w) * C.mult * (1 + (S.lvl - 1) * 0.045); if (wears('powerring')) dmg *= 1.15; if (wears('medal')) dmg *= 1.1; if (wears('tinysun')) dmg *= 1.1; if (set === 'forge') dmg *= 1.12; if (set === 'star') dmg *= 1.15; if (set === 'garden') dmg *= 1.1;
  const def = ['helm', 'body', 'shield'].reduce((a, s) => a + (eq[s] ? itemDef(ITEMS[eq[s]]) : 0), 0);
  return { dmg, def, cut: 100 / (100 + def * 1.05) * (set === 'tank' ? 0.8 : 1), hp: 100 + (S.lvl - 1) * 11 + S.charms.reduce((a, c) => a + ({ locket: 40, roomkey: 40, medal: 30, musicbox: 60, tinysun: 80 }[c] || 0), 0) + (set === 'home' ? 100 : 0), speed: 6.6 * (set === 'scout' ? 1.08 : 1) * (wears('feather') ? 1.12 : 1), rollCd: 0.75 * (wears('feather') ? 0.6 : 1) * (set === 'dune' ? 0.6 : 1), skillCd: C.cd * (wears('hourglass') ? 0.65 : 1) * (set === 'pilot' || set === 'dusk' || set === 'home' ? 0.75 : 1), guard: eq.shield ? ITEMS[eq.shield].guard : 0, set, w, C };
}
class Hero {
  constructor(x, z, yaw = Math.PI) {
    this.wings = {}; this.x = x; this.z = z; this.y = G.world.height(x, z); this.vy = 0; this.yaw = yaw; this.phase = 0; this.t = 0; this.move = 0; this.combo = 0; this.comboT = 0; this.rollCd = 0; this.skillCd = 0; this.skillMax = 1; this.inv = 1; this.guardT = 0; this.hurtT = 0; this.air = 0; this.kx = this.kz = 0; this.potCd = 0; this.burn = 0; this.sinceHit = 9;
    this.dress(); if (!(S.hp > 0)) S.hp = this.stats().hp; S.hp = Math.min(S.hp, this.stats().hp);
  }
  stats() { return calcStats(); }
  dress() { if (this.rig) freeRig(this.rig); this.rig = heroModel(S.eq); G.world.scene.add(this.rig.root); this.atk = null; this.skillCd = 0; this.sync(); }
  safe() { return this.inv > 0 || this.dead || !!this.roll || G.mode !== 'play'; }
  heal(n) { if (this.dead) return; S.hp = Math.min(this.stats().hp, S.hp + n); if (n > 3) UI.num(this.x, this.y + 2, this.z, '+' + Math.round(n), '#8fe39a'); }
  hurt(dmg, by, shot) {
    if (this.safe()) return;
    const st = this.stats(), it = S.eq.shield && ITEMS[S.eq.shield];
    if (it && this.guardT <= 0) { this.guardT = it.guard; this.inv = 0.5; Snd.play('block'); Fx.burst(this.x, this.y + 1.1, this.z, '#fff6cf', 12, 5, 0.12, 0.35); UI.num(this.x, this.y + 2.1, this.z, 'Blocked', '#fff6cf'); return shot && it.reflect ? 'reflect' : 'block'; }
    const n = Math.max(1, Math.round(dmg * st.cut * Diff().hurt * rnd(0.92, 1.08))); S.hp -= n; this.inv = 0.7; this.hurtT = 0.25; this.sinceHit = 0; G.shake = Math.max(G.shake, 0.35); Snd.play('hurt'); UI.flash(); UI.num(this.x, this.y + 2.1, this.z, '-' + n, '#ff6d5a');
    Fx.burst(this.x, this.y + 1.1, this.z, '#ff6d5a', 8, 4, 0.13, 0.4);
    if (by && st.set !== 'iron') { const a = Math.atan2(this.x - by.x, this.z - by.z); this.kx = Math.sin(a) * 7; this.kz = Math.cos(a) * 7; }
    if (by && st.set === 'frost' && !by.boss) by.slow = 3; if (by && st.set === 'hive' && by.damage) by.damage(st.dmg * 1.3, { stag: 1 });
    if (S.hp <= 0 && wears('phoenix') && !this.risen) { this.risen = true; S.hp = Math.round(st.hp * 0.5); this.inv = 2; Snd.play('light'); Fx.pillar(this.x, this.y, this.z, '#ff8a3c', 2.4, 22, 1.4); Fx.burst(this.x, this.y + 1, this.z, ['#ff8a3c', '#ffe27a'], 40, 9, 0.26, 1); UI.toast('The Phoenix Core brings you back!'); return; }
    if (S.hp <= 0) { S.hp = 0; this.dead = 0.001; this.atk = null; this.roll = 0; Snd.play('dead'); G.onDeath(); }
  }
  // The enemy the next blow should go for: close, and roughly where you are pushing the stick.
  target(range) {
    const mv = Input.move(), dir = mv.m > 0.3 ? mv.a : this.yaw; let best = null, bs = 1e9;
    for (const f of G.foes) { if (f.dead || f.hidden || (f.shielded && f.isRift)) continue; const d = dist2(this.x, this.z, f.x, f.z) - f.r; if (d > range) continue; const s = d + Math.abs(angDiff(dir, Math.atan2(f.x - this.x, f.z - this.z))) * (mv.m > 0.3 ? 2.6 : 1.3) + (f.isRift ? 2 : 0); if (s < bs) { bs = s; best = f; } }
    return best;
  }
  startAttack() {
    const { C, w } = this.stats(), rng = RANGED[w.cls]; const t = this.target(rng ? C.range : C.range + 2.6);
    if (t) this.yaw = Math.atan2(t.x - this.x, t.z - this.z); else { const mv = Input.move(); if (mv.m > 0.3) this.yaw = mv.a; }
    const n = this.comboT > 0 ? this.combo % C.hits : 0; this.atk = { cls: w.cls, n, t: 0, dur: C.time, target: t, k: 0 }; this.combo = n + 1; this.comboT = C.time + 0.5; if (w.cls !== 'blaster') Snd.play(w.id === 'duck' ? 'quack' : w.cls === 'hammer' ? 'heavy' : rng && w.cls !== 'disc' ? 'jump' : 'swing');
  }
  strike() {
    const st = this.stats(), { C, w } = st, a = this.atk, el = w.el && ELEMENTS[w.el].color, last = a.n === C.hits - 1 && C.hits > 1, cls = w.cls;
    if (cls === 'bow') { this.shoot(this.yaw, st.dmg, w); return; }
    if (cls === 'blaster') { this.gun = -(this.gun || 1); const y = this.yaw + rnd(-0.03, 0.03), v = 38, t = a.target; Shots.add({ kind: 'laser', x: this.x + Math.sin(y) * 0.9, y: this.y + 1.35, z: this.z + Math.cos(y) * 0.9, vx: Math.sin(y) * v, vz: Math.cos(y) * v, vy: t ? (t.y + t.aimY() - this.y - 1.35) / Math.max(0.08, dist2(this.x, this.z, t.x, t.z) / v) : 0, dmg: st.dmg, el: w.el, color: w.col[2], life: 0.55, stag: 0.25 }); Snd.play('laser'); return; }
    if (cls === 'disc') { const v = 27; Shots.add({ kind: 'disc', x: this.x + Math.sin(this.yaw) * 0.8, y: this.y + 1.1, z: this.z + Math.cos(this.yaw) * 0.8, vx: Math.sin(this.yaw) * v, vz: Math.cos(this.yaw) * v, dmg: st.dmg, el: w.el, color: w.col[2], r: 0.75, pierce: 1, back: 0.42, life: 2.4, stag: C.stag, flat: 1 }); return; }
    if (cls === 'staff') { const col = w.col[2]; Shots.add({ kind: 'orb', x: this.x + Math.sin(this.yaw) * 0.8, y: this.y + 1.7, z: this.z + Math.cos(this.yaw) * 0.8, vx: Math.sin(this.yaw) * 17, vz: Math.cos(this.yaw) * 17, home: a.target, dmg: st.dmg, el: w.el, color: col, blast: 2.2, trail: 1, life: 1.4 }); Snd.play('bolt'); return; }
    const col = el || (cls === 'spear' ? '#ffe9c0' : '#dfeaff'), hy = this.y + 1.1;
    if (cls === 'hammer') { const fx = this.x + Math.sin(this.yaw) * 2, fz = this.z + Math.cos(this.yaw) * 2; Fx.ring(fx, this.y, fz, col, 2.6, 0.3); Fx.burst(fx, this.y + 0.3, fz, ['#b9a68c', col], 10, 5, 0.18, 0.5); G.shake = Math.max(G.shake, 0.2); Snd.play('boom'); }
    else Fx.slash(this.x, hy, this.z, this.yaw, C.range * 1.12, C.arc, col, cls === 'spear' ? 0 : a.n === 2 ? 1.2 : a.n % 2 ? -0.25 : 0.25, a.n % 2 ? -1 : 1);
    let any = false; for (const f of G.foes) { if (f.dead || f.hidden) continue; const d = dist2(this.x, this.z, f.x, f.z) - f.r; if (d > C.range || (d > 0.4 && Math.abs(angDiff(this.yaw, Math.atan2(f.x - this.x, f.z - this.z))) > C.arc)) continue; f.damage(st.dmg * (last ? 1.4 : 1), { el: w.el, stag: C.stag * (last ? 1.6 : 1), yaw: this.yaw }); any = true; }
    if (any) G.hitStop = cls === 'hammer' ? 0.07 : last ? 0.05 : 0.025;
    if (last && w.el === 'sun') Shots.add({ kind: 'wave', x: this.x, y: this.y + 0.8, z: this.z, vx: Math.sin(this.yaw) * 19, vz: Math.cos(this.yaw) * 19, r: 1.4, dmg: st.dmg * 0.8, color: '#ffd75e', pierce: 1, life: 0.8, flat: 1 });
  }
  shoot(yaw, dmg, w) { const c = w.el ? ELEMENTS[w.el].color : '#ffe9a0'; Shots.add({ kind: 'arrow', x: this.x + Math.sin(yaw) * 0.7, y: this.y + 1.35, z: this.z + Math.cos(yaw) * 0.7, vx: Math.sin(yaw) * 34, vz: Math.cos(yaw) * 34, dmg, el: w.el, color: c, life: 0.85, trail: w.el, vy: this.atk && this.atk.target ? (this.atk.target.y + this.atk.target.aimY() - this.y - 1.35) / Math.max(0.1, dist2(this.x, this.z, this.atk.target.x, this.atk.target.z) / 34) : 0 }); Snd.play('bow'); }
  useSkill() {
    if (this.skillCd > 0 || this.roll || this.dead) return; const st = this.stats(), { w, C } = st, cls = w.cls, rng = RANGED[cls], t = this.target(rng ? C.range : 9);
    if (t) this.yaw = Math.atan2(t.x - this.x, t.z - this.z); this.skillCd = this.skillMax = st.skillCd; Snd.play('skill');
    this.atk = { cls, n: 0, t: 0, k: 0, target: t, skill: cls, dur: { sword: 0.75, hammer: 0.85, dagger: 0.3, spear: 0.42, bow: 0.5, staff: 0.6, blaster: 0.7, disc: 0.45 }[cls], spin: cls === 'sword' ? 2 : 0, ticks: 0, hit: new Set() };
    if (cls === 'dagger' || cls === 'spear') this.inv = Math.max(this.inv, this.atk.dur + 0.1); if (cls === 'sword') this.inv = Math.max(this.inv, 0.25);
  }
  runSkill(a, dt) {
    const st = this.stats(), w = st.w, col = w.el ? ELEMENTS[w.el].color : '#ffe9c0';
    if (a.skill === 'sword') { if (a.k > a.ticks / 4 && a.ticks < 4) { a.ticks++; Fx.slash(this.x, this.y + 1, this.z, this.yaw + a.k * 9, 4, 2.9, col, 0.1); Snd.play('swing'); for (const f of G.foes) if (!f.dead && !f.hidden && dist2(this.x, this.z, f.x, f.z) < 4 + f.r) f.damage(st.dmg * 0.85, { el: w.el, stag: 1.5, yaw: Math.atan2(f.x - this.x, f.z - this.z) }); if (a.ticks === 4 && w.el === 'sun') { for (let i = 0; i < 8; i++) Shots.add({ kind: 'wave', x: this.x, y: this.y + 0.8, z: this.z, vx: Math.sin(i * TAU / 8) * 16, vz: Math.cos(i * TAU / 8) * 16, r: 1.3, dmg: st.dmg * 0.6, color: '#ffd75e', pierce: 1, life: 0.7, flat: 1 }); Fx.pillar(this.x, this.y, this.z, '#ffe27a', 2, 16, 0.7); } } }
    else if (a.skill === 'blaster') {
      if (a.k < 0.45) Fx.bit(this.x + Math.sin(this.yaw) * 1.1 + rnd(-0.5, 0.5), this.y + 1.35 + rnd(-0.5, 0.5), this.z + Math.cos(this.yaw) * 1.1 + rnd(-0.5, 0.5), 0, 0, 0, w.col[2], 0.16, 0.2);
      if (a.k > 0.45 && !a.ticks) {
        a.ticks = 1; const L = 24, s = Math.sin(this.yaw), c = Math.cos(this.yaw), g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, L), addMat({ color: w.col[2] })), n = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, L), addMat({ color: '#ffffff' })); g.add(m, n); g.position.set(this.x + s * (L / 2 + 0.9), this.y + 1.35, this.z + c * (L / 2 + 0.9)); g.rotation.y = this.yaw;
        Fx.add(g, 0.4, k => { m.material.opacity = 0.75 * (1 - k); n.material.opacity = 1 - k; g.scale.set(1 - k * 0.8, 1 - k * 0.8, 1); }); Snd.play('beam'); G.shake = 0.5; this.kx = -s * 6; this.kz = -c * 6;
        for (const f of G.foes) if (!f.dead && !f.hidden && Tele.inside({ line: [this.x, this.z, this.yaw, 1.3, L] }, f.x, f.z, f.r)) f.damage(st.dmg * 9, { el: w.el, stag: 4, yaw: this.yaw });
      }
    }
    else if (a.skill === 'disc') { if (a.k > 0.4 && !a.ticks) { a.ticks = 1; this.startHalo(w); } }
    else if (a.skill === 'hammer') { if (a.k > 0.5 && !a.ticks) { a.ticks = 1; Snd.play('boom'); G.shake = 0.6; Fx.ring(this.x, this.y, this.z, '#fff', 4, 0.3); blast(this.x + Math.sin(this.yaw) * 1.5, this.z + Math.cos(this.yaw) * 1.5, 6.5, st.dmg * 1.5, col, null, 9, w.el); } }
    else if (a.skill === 'dagger' || a.skill === 'spear') { const sp = a.skill === 'dagger' ? 32 : 20; this.x += Math.sin(this.yaw) * sp * dt; this.z += Math.cos(this.yaw) * sp * dt; Fx.bit(this.x + rnd(-0.4, 0.4), this.y + rnd(0.4, 1.6), this.z + rnd(-0.4, 0.4), 0, 0, 0, col, 0.28, 0.35); const reach = a.skill === 'spear' ? 2.6 : 1.7; for (const f of G.foes) if (!f.dead && !f.hidden && !a.hit.has(f) && dist2(this.x + Math.sin(this.yaw) * reach * 0.5, this.z + Math.cos(this.yaw) * reach * 0.5, f.x, f.z) < reach + f.r) { a.hit.add(f); f.damage(st.dmg * (a.skill === 'spear' ? 2.3 : 2.9), { el: w.el, stag: 3, yaw: this.yaw }); Fx.slash(f.x, f.y + 1, f.z, this.yaw + 1, 2, 1.2, col, 0.8); } }
    else if (a.skill === 'bow') { if (a.k > 0.45 && !a.ticks) { a.ticks = 1; for (let i = -3; i <= 3; i++) this.shoot(this.yaw + i * 0.13, st.dmg * 0.75, w); } }
    else if (a.k > 0.45 && !a.ticks) { a.ticks = 1; const tx = a.target ? a.target.x : this.x + Math.sin(this.yaw) * 7, tz = a.target ? a.target.z : this.z + Math.cos(this.yaw) * 7; dropRock(tx, tz, 4.6, 0.55, w.col[2], () => { Snd.play('boom'); G.shake = 0.5; blast(tx, tz, 4.6, st.dmg * 2.7, w.col[2], null, 4, w.el); }); }
  }
  startHalo(w) { this.endHalo(); const g = new THREE.Group(); for (let i = 0; i < 5; i++) { const d = SHOT_MESH.disc(w.col[2]); d.position.set(Math.sin(i * TAU / 5) * 2.5, 1, Math.cos(i * TAU / 5) * 2.5); g.add(d); } G.world.scene.add(g); this.halo = { g, t: 5, hit: 0, w }; }
  endHalo() { if (this.halo) { this.halo.g.removeFromParent(); this.halo = null; } }
  // The things that fly along with you: the disc special and the wingman charm.
  helpers(dt, st) {
    const o = this.halo; if (o) { o.t -= dt; o.hit -= dt; o.g.position.set(this.x, this.y, this.z); o.g.rotation.y += dt * 5; if (o.hit <= 0) { o.hit = 0.32; for (const f of G.foes) if (!f.dead && !f.hidden && dist2(f.x, f.z, this.x, this.z) < 3.4 + f.r) f.damage(st.dmg * 0.5, { el: o.w.el, stag: 0.5, yaw: Math.atan2(f.x - this.x, f.z - this.z) }); } if (o.t <= 0) this.endHalo(); }
    for (const id of ['wingman', 'seedbag']) { // one on each side
      const pod = id === 'seedbag'; let w = this.wings[id]; if (!wears(id)) { if (w) { w.m.removeFromParent(); delete this.wings[id]; } continue; }
      if (!w) { const m = pod ? new THREE.Group() : mk(voxels(SPRITES.player, 0.06, 2)); if (pod) { const q = mk(PLANTS.pod.parts); q.scale.setScalar(0.42); q.rotation.set(0, -Math.PI / 2, 0); m.add(q); } G.world.scene.add(m); w = this.wings[id] = { m, t: pod ? 1.25 : 1, p: { x: this.x, y: this.y + 3, z: this.z } }; } const p = w.p, a = this.yaw + (pod ? 2.1 : -2.1); p.x = damp(p.x, this.x + Math.sin(a) * 1.5, 5, dt); p.y = damp(p.y, this.y + 2.3 + Math.sin(this.t * 3) * 0.12, 5, dt); p.z = damp(p.z, this.z + Math.cos(a) * 1.5, 5, dt); w.t -= dt;
      let t = null, b = 15; for (const f of G.foes) if (!f.dead && !f.hidden && !f.shielded && (f.alert || f.boss || f.isRift)) { const d = dist2(f.x, f.z, p.x, p.z); if (d < b) { b = d; t = f; } } const yaw = t ? Math.atan2(t.x - p.x, t.z - p.z) : this.yaw; w.m.position.set(p.x, p.y, p.z); w.m.rotation.set(pod ? 0 : Math.PI / 2, yaw, 0, 'YXZ');
      if (t && w.t <= 0) { w.t = 0.55; const v = 30; Shots.add({ kind: 'laser', x: p.x, y: p.y, z: p.z, vx: Math.sin(yaw) * v, vz: Math.cos(yaw) * v, vy: (t.y + t.aimY() - p.y) / Math.max(0.08, b / v), dmg: st.dmg / st.C.mult * (pod ? 0.36 : 0.28), color: pod ? '#d890f0' : '#6fe8ff', life: 0.7, stag: 0.1 }); Snd.play('laser'); }
    }
  }
  update(dt) {
    const st = this.stats(), inp = Input, W = G.world; this.t += dt; const mv = inp.move(); this.sinceHit += dt;
    for (const k of ['inv', 'rollCd', 'skillCd', 'comboT', 'guardT', 'hurtT', 'potCd']) if (this[k] > 0) this[k] -= dt;
    if (this.dead) { this.dead = Math.min(1, this.dead + dt * 1.4); this.sync(); return; }
    const reg = Diff().regen + (st.set === 'dawn' || st.set === 'garden' ? 2 : 0) + [0, 2, 3][wears('musicbox') + wears('tinysun')]; if (reg && S.hp < st.hp) S.hp = Math.min(st.hp, S.hp + reg * st.hp * 0.012 * dt);
    if (inp.hit('roll') && !this.roll && this.rollCd <= 0 && this.air < 0.3 && !(this.atk && this.atk.skill)) { this.roll = 0.001; this.atk = null; if (mv.m > 0.2) this.yaw = mv.a; this.rollCd = this.rollMax = st.rollCd + 0.42; Snd.play('roll'); Fx.burst(this.x, this.y + 0.2, this.z, '#cbbfa8', 6, 2.5, 0.16, 0.4); }
    if (inp.hit('jump') && this.air < 0.12 && !this.roll && this.vy <= 0) { this.vy = S.fun.moon ? 14 : 8.6; this.jumped = true; Snd.play('jump'); }
    this.helpers(dt, st); if (inp.hit('potion')) this.drink(); if (inp.hit('skill')) this.useSkill();
    let sp = 0;
    if (this.roll) { this.roll += dt / 0.42; const v = 12.5 * (1 - this.roll * 0.35); this.x += Math.sin(this.yaw) * v * dt; this.z += Math.cos(this.yaw) * v * dt; if (this.roll >= 1) { this.roll = 0; if (st.set === 'star') blast(this.x, this.z, 3.4, st.dmg * 0.8, '#c6a5ff'); } this.move = 0.6; }
    else {
      const a = this.atk; if (!a && inp.held('attack')) this.startAttack();
      if (a) {
        a.t += dt; a.k = Math.min(1, a.t / a.dur);
        if (a.skill) this.runSkill(a, dt); else { if (a.k > 0.42 && !a.done) { a.done = true; this.strike(); } if (a.target && !a.target.dead && !RANGED[a.cls]) { const d = dist2(this.x, this.z, a.target.x, a.target.z) - a.target.r - 0.4; if (d > 1.3 && a.k < 0.5) { this.x += Math.sin(this.yaw) * dt * 9; this.z += Math.cos(this.yaw) * dt * 9; } } }
        if (a.k >= 1 || (!a.skill && a.k > 0.78 && inp.held('attack'))) { this.atk = null; if (inp.held('attack') && !a.skill) this.startAttack(); }
      }
      if (mv.m > 0.08) { const slow = this.atk ? (RANGED[this.atk.cls] ? this.atk.cls === 'blaster' ? 0.7 : 0.5 : 0.3) : 1; sp = st.speed * Math.min(1, mv.m * 1.15) * slow; if (!this.atk) this.yaw = turn(this.yaw, mv.a, dt * 14); this.x += Math.sin(mv.a) * sp * dt; this.z += Math.cos(mv.a) * sp * dt; }
      this.move = damp(this.move, this.atk ? sp / st.speed * 0.7 : sp / st.speed, 12, dt);
    }
    this.x += this.kx * dt; this.z += this.kz * dt; this.kx = damp(this.kx, 0, 9, dt); this.kz = damp(this.kz, 0, 9, dt);
    W.collide(this, 0.42); G.bounds(this);
    for (const f of G.foes) if (!f.dead && !f.hidden && f.solid && !this.roll && !(this.atk && this.atk.skill)) { const d = dist2(this.x, this.z, f.x, f.z), m = f.r * 0.85 + 0.35; if (d < m && d > 0.01) { this.x = f.x + (this.x - f.x) * m / d; this.z = f.z + (this.z - f.z) * m / d; } }
    const gy = W.height(this.x, this.z); this.vy -= (S.fun.moon ? 13 : 24) * dt; this.y += this.vy * dt;
    if (this.y <= gy || (this.vy <= 0 && this.y - gy < 0.35 && !this.jumped)) { if (this.jumped && this.vy < -4) { Snd.play('land'); Fx.burst(this.x, gy + 0.1, this.z, '#cbbfa8', 5, 2, 0.13, 0.3); } this.y = gy; this.vy = 0; this.jumped = false; } this.air = this.y - gy;
    const op = this.phase; this.phase += dt * (3 + this.move * 8.5) * (this.move > 0.05 ? 1 : 0); if (this.move > 0.6 && !this.air && Math.floor(op / Math.PI) !== Math.floor(this.phase / Math.PI)) Fx.bit(this.x, this.y + 0.1, this.z, rnd(-0.5, 0.5), rnd(0.4, 1), rnd(-0.5, 0.5), '#cbbfa8', 0.17, 0.4);
    if (W.g.edge === 'lava' && gy < W.level && !this.air && st.set !== 'forge') { this.burn += dt; if (this.burn > 0.5) { this.burn = 0; this.inv = 0; this.hurt(st.hp * 0.09 / st.cut, null); this.inv = 0; Fx.burst(this.x, this.y + 0.3, this.z, '#ff8a3c', 10, 4); } }
    this.sync();
  }
  drink() { const m = this.stats().hp; if (this.potCd > 0) return; if (S.potions <= 0) { this.potCd = 0.5; UI.toast('No potions left. Pim sells them in Lanternhold.'); Snd.play('no'); return; } if (S.hp >= m) { this.potCd = 0.5; UI.toast('You are already at full health.'); return; } S.potions--; this.potCd = 1; this.heal(wears('roomkey') ? m : m * 0.5); Snd.play('drink'); Fx.burst(this.x, this.y + 0.8, this.z, '#8fe39a', 14, 3, 0.14, 0.8, -2); }
  sync() {
    const r = this.rig; r.root.position.set(this.x, this.y, this.z); r.root.rotation.y = this.yaw; const e = this.hurtT > 0 ? 0.7 : 0; r.mat.emissive.setRGB(e, e * 0.2, e * 0.15); r.root.visible = !(this.inv > 0 && this.sinceHit < 0.8 && !this.dead && Math.floor(this.t * 16) % 2);
    poseHuman(r, { t: this.t, speed: this.move, phase: this.phase, atk: this.atk, air: this.air > 0.35, roll: this.roll, hurt: Math.max(0, this.hurtT) * 3, dead: this.dead, cast: this.castUp, show: !!UI.preview });
  }
}
function dropRock(x, z, r, time, color, done) { // something falling from the sky, with its landing spot marked
  const y = G.world.height(x, z), m = SHOT_MESH.orb(color); m.scale.setScalar(Math.max(1.5, r * 0.7)); Fx.add(m, time, k => { m.position.set(x + (1 - k) * 5, y + (1 - k) * 22, z - (1 - k) * 4); Fx.bit(m.position.x, m.position.y, m.position.z, 0, 0, 0, color, 0.35, 0.3); if (k >= 1 && !m.done) { m.done = 1; done(); } });
}

// ---- Enemies ----
let foeId = 0;
class Foe {
  constructor(kind, x, z, tier, o = {}) {
    const f = FOES[kind], T = TIER[tier]; this.kind = kind; this.f = f; this.id = foeId++; this.x = this.hx = x; this.z = this.hz = z; this.y = G.world.height(x, z); this.yaw = rnd(TAU); this.max = this.hp = f ? T.hp * f.hp * (o.hpx || 1) : 1; this.dmg = f ? T.dmg * f.dmg : 0; this.tier = tier; this.r = f ? 0.55 * f.size * (f.bulk || 1) : 1; this.t = rnd(9); this.phase = 0; this.state = 'idle'; this.st = rnd(2); this.cd = rnd(0.6, 1.6); this.move = 0; this.flash = 0; this.slow = 0; this.burn = 0; this.stag = 0; this.kx = this.kz = 0; this.group = o.group; this.solid = true; this.seen = 0; this.born = o.pop ? 0 : 1;
    if (f) { this.rig = foeModel(f); this.height = this.rig.height; G.world.scene.add(this.rig.root); if (o.pop) { Fx.burst(x, this.y + 0.6, z, ['#7a5fc4', '#b98aff', '#2a1f4c'], 14, 4, 0.22, 0.6); this.state = 'chase'; this.alert = true; } this.sync(); }
  }
  aimY() { return this.rig && this.rig.fly ? this.rig.aim || 1.9 : this.height * 0.5; }
  damage(n, o = {}) {
    if (this.dead || this.hidden) return; if (this.shielded) { Snd.play('block'); UI.num(this.x, this.y + this.height + 0.4, this.z, 'Shielded', '#c6a5ff'); return; }
    const crit = !o.dot && Math.random() < 0.08; n = Math.max(1, Math.round(n * rnd(0.9, 1.1) * (crit ? 1.8 : 1) / Diff().ehp)); this.hp -= n; this.seen = 4;
    UI.num(this.x + rnd(-0.4, 0.4), this.y + this.height + 0.3, this.z, n, crit ? '#ffd75e' : o.dot ? '#ff9a4a' : '#ffffff', crit);
    if (!o.dot) {
      this.flash = 0.12; Snd.play(crit ? 'crit' : 'hit'); const c = this.f ? this.f.col[1] : '#ffe9c0'; Fx.burst(this.x, this.y + this.aimY(), this.z, [c, '#ffffff'], 7, 5, 0.14, 0.4); this.wake();
      if (o.el === 'fire') this.burn = 3; if (o.el === 'frost') this.slow = 2.5;
      if (o.el === 'glitch' && !o.chain && Math.random() < 0.25) { Fx.burst(this.x, this.y + this.aimY(), this.z, ['#5cf2e0', '#ff7ad9'], 12, 6, 0.24, 0.5, 0); Snd.play('glitch'); if (!this.boss && !this.isRift) { this.interrupt(); this.state = 'stun'; this.st = 0.9; } this.damage(n * Diff().ehp, { chain: 1 }); if (this.dead) return; }
      if (o.el === 'storm' && !o.chain) { let c = 0; for (const f of G.foes) if (f !== this && !f.dead && !f.hidden && c < 2 && dist2(f.x, f.z, this.x, this.z) < 7) { c++; Fx.bolt({ x: this.x, y: this.y + this.aimY(), z: this.z }, { x: f.x, y: f.y + f.aimY(), z: f.z }); f.damage(n * 0.4 * Diff().ehp, { chain: 1, el: 'storm' }); } }
      if (!this.boss && !this.isRift) { const m = (o.stag || 0) / (this.f.size * (this.f.bulk || 1)); this.stag += m; if (o.yaw !== undefined) { this.kx += Math.sin(o.yaw) * m * 4.5; this.kz += Math.cos(o.yaw) * m * 4.5; } if (this.stag > 1.4 && this.state !== 'stun') { this.stag = 0; this.interrupt(); this.state = 'stun'; this.st = o.stag > 5 ? 1.6 : 0.45; } }
    }
    if (this.hp <= 0) this.die();
  }
  interrupt() { if (this.tele) { this.tele.gone = true; this.tele = null; } this.atk = null; this.dash = null; }
  wake() { if (this.state === 'idle') { this.state = 'chase'; this.alert = true; } for (const f of G.foes) if (f.group !== undefined && f.group === this.group && f.state === 'idle') { f.state = 'chase'; f.alert = true; } }
  die() {
    this.dead = 0.001; this.interrupt(); Snd.play('kill'); const f = this.f, T = TIER[this.tier]; Fx.burst(this.x, this.y + this.aimY(), this.z, ['#ffe27a', f.col[1], '#fff6cf'], 20, 6, 0.2, 0.8);
    Drops.coins(this.x, this.z, (this.purse || T.coin * f.hp) * rnd(0.8, 1.25) * (1 + wears('luckycoin') * 0.5 + wears('magnet') * 0.4 + wears('medal') * 0.25) * (this.group === 'siege' ? 0.6 : 1)); if (Math.random() < (S.hp < G.hero.stats().hp * 0.4 ? 0.3 : 0.1)) Drops.add(this.x, this.z, 'heart', 1);
    if (wears('wolffang')) G.hero.heal(G.hero.stats().hp * 0.04); G.gainXp(f.xp * [0.8, 1, 2, 3.6, 5.6, 8, 11, 14.5, 18.5, 24, 31][this.tier]); G.onKill(this);
  }
  // Where the creature wants to go, with a little push away from its friends.
  walk(tx, tz, sp, dt) { const a = Math.atan2(tx - this.x, tz - this.z); this.yaw = turn(this.yaw, a, dt * 8); let vx = Math.sin(this.yaw) * sp, vz = Math.cos(this.yaw) * sp; for (const f of G.foes) if (f !== this && !f.dead && f.solid) { const d = dist2(f.x, f.z, this.x, this.z), m = f.r + this.r + 0.5; if (d < m && d > 0.01) { vx += (this.x - f.x) / d * 3; vz += (this.z - f.z) / d * 3; } } this.x += vx * dt; this.z += vz * dt; this.move = damp(this.move, sp > 0.2 ? Math.min(1, sp / this.f.spd) : 0, 10, dt); }
  update(dt) {
    const h = G.hero, far = dist2(this.x, this.z, h.x, h.z);
    if (this.dead) { this.dead = Math.min(1, this.dead + dt * 2.2); this.rig.root.scale.setScalar(this.rig.sc * (1 - step01(0.5, 1, this.dead))); this.sync(); if (this.dead >= 1) { this.gone = true; freeRig(this.rig); } return; }
    if (this.rig) this.rig.root.visible = far < 95; if (far > 70 && !this.alert) return;
    const f = this.f, sl = this.slow > 0 ? 0.55 : 1, q = dt * Diff().espd * sl; this.t += dt; if (this.born < 1) this.born = Math.min(1, this.born + dt * 2.5); if (this.seen > 0) this.seen -= dt; if (this.slow > 0) { this.slow -= dt; if (Math.random() < dt * 8) Fx.bit(this.x + rnd(-0.5, 0.5), this.y + rnd(0.2, 1.5), this.z + rnd(-0.5, 0.5), 0, -0.6, 0, '#a8ecff', 0.12, 0.6); }
    if (this.burn > 0) { const o = Math.ceil(this.burn * 2); this.burn -= dt; Fx.bit(this.x + rnd(-0.4, 0.4), this.y + rnd(0.3, 1.4), this.z + rnd(-0.4, 0.4), 0, 2, 0, '#ff8a3c', 0.18, 0.4); if (Math.ceil(this.burn * 2) !== o) { this.damage(h.stats().dmg * 0.12, { dot: 1 }); if (this.dead) return; } }
    this.flash = Math.max(0, this.flash - dt); this.stag = Math.max(0, this.stag - dt * 0.8); this.cd -= q; this.st -= q; this.x += this.kx * dt; this.z += this.kz * dt; this.kx = damp(this.kx, 0, 8, dt); this.kz = damp(this.kz, 0, 8, dt);
    if (this.boss) this.think(q, dt); else if (this.group === 'siege' && Siege.guide(this, q, far)) { /* busy with the great lamp */ } else this.ai(q, dt, far, f, h);
    if (!this.ghost) G.world.collide(this, this.r); G.boundsFoe(this); this.y = G.world.height(this.x, this.z); this.phase += dt * (3 + f.spd * 1.4) * (this.move > 0.05 ? sl : 0); if (this.atk) { this.atk.t += q; this.atk.k = Math.min(1, this.atk.t / this.atk.dur); if (this.atk.k >= 1) this.atk = null; } this.sync();
  }
  ai(dt, rdt, far, f, h) {
    if (this.state === 'stun') { this.move = 0; if (this.st <= 0) this.state = 'chase'; return; }
    if (this.dash) { const d = this.dash; d.t -= dt; this.x += Math.sin(this.yaw) * d.sp * dt; this.z += Math.cos(this.yaw) * d.sp * dt; this.move = 1; if (!d.hit && dist2(this.x, this.z, h.x, h.z) < this.r + 0.8 && h.air < 1.2) { d.hit = true; h.hurt(this.dmg, this); } if (d.t <= 0) { this.dash = null; this.state = 'rest'; this.st = 0.7; } return; }
    if (this.state === 'idle') { if (far < 15 && !h.dead && G.mode === 'play') { this.wake(); this.cd = rnd(0.4, 1.2); return; } if (this.st <= 0) { this.st = rnd(2, 5); this.wx = this.hx + rnd(-4, 4); this.wz = this.hz + rnd(-4, 4); } if (this.wx !== undefined && dist2(this.x, this.z, this.wx, this.wz) > 0.6) this.walk(this.wx, this.wz, f.spd * 0.3, dt); else this.move = damp(this.move, 0, 8, dt); return; }
    if (h.dead || (far > 34 && !this.group_rift)) { this.state = 'idle'; this.alert = false; this.st = 0; return; }
    if (this.state === 'wind') { this.move = damp(this.move, 0, 10, dt); return; }
    if (this.state === 'rest') { this.move = damp(this.move, 0, 10, dt); if (this.st <= 0) this.state = 'chase'; return; }
    const ranged = ['shoot', 'mage', 'fan', 'bombs', 'beam'].includes(f.atk), want = ranged ? f.range * 0.62 : f.range * 0.75, face = Math.atan2(h.x - this.x, h.z - this.z);
    const busy = G.foes.filter(o => o !== this && !o.dead && o.state === 'wind').length;
    if (this.cd <= 0 && far < f.range + this.r && busy < 3 && Math.abs(angDiff(this.yaw, face)) < 0.6) { this.attack(far, h); return; }
    if (far > want) this.walk(h.x, h.z, f.spd, dt); else if (ranged && far < want * 0.55) { this.walk(this.x * 2 - h.x, this.z * 2 - h.z, f.spd * 0.8, dt); } else { const a = face + (this.id % 2 ? 1 : -1) * 1.4; this.walk(this.x + Math.sin(a) * 3, this.z + Math.cos(a) * 3, f.spd * 0.35, dt); this.yaw = turn(this.yaw, face, dt * 14); }
  }
  attack(far, h) {
    const f = this.f; this.yaw = Math.atan2(h.x - this.x, h.z - this.z); this.state = 'wind'; const end = (cd = 1.6) => { this.tele = null; this.state = 'rest'; this.st = 0.45; this.cd = cd * rnd(0.8, 1.4); }, y = this.yaw, sz = f.size, go = (kind, time, dmg, done) => { this.atk = { cls: this.rig.cls || 'fist', n: Math.floor(rnd(2)), t: 0, dur: time / 0.42, k: 0 }; this.tele = Tele.add(kind, time, dmg, this, done); };
    if (f.atk === 'claw') go({ cone: [this.x, this.z, y, 0.85, f.range + 0.9] }, 0.6, this.dmg, () => { Snd.play('swing'); Fx.slash(this.x, this.y + 1, this.z, y, f.range + 1, 0.9, f.col[2], 0.2); end(); });
    else if (f.atk === 'slam') go({ circle: [this.x + Math.sin(y) * 1.6, this.z + Math.cos(y) * 1.6, 3.6] }, 0.95, this.dmg, () => { Snd.play('boom'); G.shake = Math.max(G.shake, 0.3); Fx.ring(this.x + Math.sin(y) * 1.6, this.y, this.z + Math.cos(y) * 1.6, f.col[2], 4); end(2); });
    else if (f.atk === 'mage') go({ circle: [h.x, h.z, 2.5] }, 1.05, this.dmg, () => { Snd.play('boom'); const k = this.tele.kind.circle; Fx.pillar(k[0], G.world.height(k[0], k[1]), k[1], f.col[2], 2.2, 9, 0.4); end(2.2); });
    else if (f.atk === 'burst') { go({ circle: [this.x, this.z, 3.2] }, 0.8, this.dmg, () => { Snd.play('boom'); Fx.ring(this.x, this.y, this.z, '#ff8a3c', 3.6); Fx.burst(this.x, this.y + 0.5, this.z, ['#ff8a3c', '#ffe27a'], 24, 8, 0.24, 0.7); this.die(); }); }
    else if (f.atk === 'shoot') { this.atk = { cls: this.rig.cls || 'fist', n: 0, t: 0, dur: 1.4, k: 0 }; this.tele = Tele.add({ line: [this.x, this.z, y, 0.16, 11] }, 0.75, 0, this, () => { const a = Math.atan2(h.x - this.x, h.z - this.z), aim = turn(y, a, 0.25), sy = this.y + (this.rig.fly ? 1.7 : 1.3), v = 15; Shots.add({ kind: this.rig.fly ? 'orb' : 'arrow', foe: true, owner: this, x: this.x + Math.sin(aim), y: sy, z: this.z + Math.cos(aim), vx: Math.sin(aim) * v, vz: Math.cos(aim) * v, vy: (h.y + 1 - sy) / Math.max(0.2, dist2(h.x, h.z, this.x, this.z) / v), dmg: this.dmg, color: f.col[2], trail: 1 }); Snd.play('shoot'); end(1.8); }); }
    else if (f.atk === 'beam') go({ line: [this.x, this.z, y, 0.55, 20] }, 1.05, this.dmg, () => { Snd.play('beam'); for (let q = 1; q < 20; q += 1.5) Fx.pillar(this.x + Math.sin(y) * q, this.y, this.z + Math.cos(y) * q, f.col[1], 0.45, 3, 0.3); end(2.4); });
    else if (f.atk === 'bombs') { this.atk = { cls: 'fist', n: 0, t: 0, dur: 1.4, k: 0 }; for (let i = 0; i < 3; i++) { const a = rnd(TAU), d = i ? rnd(2.4, 4.5) : 0, x = h.x + Math.sin(a) * d, z = h.z + Math.cos(a) * d, tm = 1 + i * 0.22, t = Tele.add({ circle: [x, z, 2.2] }, tm, this.dmg * 0.85, this, () => { Snd.play('boom'); Fx.ring(x, G.world.height(x, z), z, '#ffa030', 2.8); Fx.burst(x, G.world.height(x, z) + 0.4, z, ['#ffa030', '#ffe14a'], 12, 6, 0.2, 0.5); if (i === 2) end(2.4); }, '#ff8a2e'); if (i === 2) this.tele = t; dropRock(x, z, 1.4, tm / Diff().espd, '#ffa030', () => {}); } }
    else if (f.atk === 'fan') { this.atk = { cls: 'fist', n: 0, t: 0, dur: 1.4, k: 0 }; this.tele = Tele.add({ cone: [this.x, this.z, y, 0.42, 8] }, 0.75, 0, this, () => { const n = f.size > 1.5 ? 5 : 3, b = turn(y, Math.atan2(h.x - this.x, h.z - this.z), 0.25); for (let i = 0; i < n; i++) { const a = b + (i / (n - 1) - 0.5) * 0.75; Shots.add({ kind: 'orb', foe: true, owner: this, x: this.x + Math.sin(a), y: this.y + 1.1, z: this.z + Math.cos(a), vx: Math.sin(a) * 12.5, vz: Math.cos(a) * 12.5, dmg: this.dmg * 0.85, color: f.col[1], flat: 1, life: 2 }); } Snd.play('shoot'); end(2); }); }
    else { const len = f.atk === 'charge' ? 11 : 6.5, tm = f.atk === 'charge' ? 0.85 : 0.6; go({ line: [this.x, this.z, y, 0.7 * sz, len] }, tm, 0, () => { this.tele = null; this.dash = { t: len / (f.atk === 'charge' ? 16 : 14), sp: f.atk === 'charge' ? 16 : 14 }; this.cd = rnd(1.4, 2.4); Snd.play('roll'); }); }
  }
  sync() { const r = this.rig; if (!r) return; r.root.position.set(this.x, this.y, this.z); r.root.rotation.y = this.yaw; if (!this.dead) r.root.scale.setScalar(r.sc * ease(this.born)); const e = this.flash > 0 ? (this.boss ? 0.22 : 0.85) : 0; if (e) r.mat.emissive.setRGB(e, e, e); else if (this.slow > 0) r.mat.emissive.setRGB(0.05, 0.25, 0.4); else if (this.state === 'wind') r.mat.emissive.setRGB(0.3, 0.04, 0.02); else r.mat.emissive.setRGB(0, 0, 0); this.pose(); }
  pose() { poseFoe(this.rig, { t: this.t, speed: this.move, phase: this.phase, atk: this.atk, dead: this.dead, hurt: this.state === 'stun' ? 0.8 : 0 }); }
}

// ---- Night rifts: the three dark crystals in each land ----
class Rift extends Foe {
  constructor(i, x, z, tier, closed) {
    super(null, x, z, tier); this.isRift = true; this.i = i; this.r = 1.3; this.height = 3.4; this.yaw = 0; this.max = this.hp = TIER[tier].hp * 5; this.shielded = true; this.wave = 0; this.rig = null; this.obj = grp(G.world.scene, x, this.y, z); G.world.addSolid(x, z, 1.1); this.closed = closed; this.solid = false; if (closed) { this.dead = 1; this.lamp(); } else this.crystal();
  }
  crystal() {
    const hot = G.world.id === 'noon', [a, b, c, d] = hot ? ['#ffb43c', '#d8742c', '#fff3c4', '#ff9a3c'] : ['#4b3a8c', '#2c2058', '#b98aff', '#7a55d8']; this.hot = hot; this.mat = MAT.clone(); this.obj.add(this.cr = mk([['oct', [0.95], [0, 1.9, 0], a, { s: [0.75, 2, 0.75] }], ['oct', [0.6], [0.85, 1, 0.2], b, { s: [0.7, 1.8, 0.7], r: [0, 0, -0.4] }], ['oct', [0.6], [-0.8, 0.9, 0.3], a, { s: [0.7, 1.7, 0.7], r: [0, 0, 0.45] }], ['oct', [0.5], [0.1, 0.7, -0.8], b, { s: [0.7, 1.7, 0.7], r: [-0.45, 0, 0] }], ['oct', [0.36], [0, 2, 0.45], c, { s: [0.5, 2.6, 0.5], glow: true }], ['oct', [0.2], [0.95, 1.2, 0.5], c, { s: [0.5, 2, 0.5], glow: true }]], this.mat));
    this.shield = new THREE.Mesh(new THREE.IcosahedronGeometry(2.7, 1), addMat({ color: d, opacity: 0.25, blending: THREE.NormalBlending })); this.shield.position.y = 1.7; this.obj.add(this.shield); const g = glowSprite(hot ? '#ffcf6a' : '#8a5fe0', 8, 0.35); g.position.y = 2; this.obj.add(g); this.glow = g;
  }
  lamp() { this.obj.clear(); this.obj.add(mk(PROPS.lamp)); this.obj.scale.setScalar(1.35); const g = glowSprite('#ffc46a', 5, 0.8); g.position.y = 2.85; this.obj.add(g); }
  update(dt) {
    if (this.closed) return; const h = G.hero, d = dist2(this.x, this.z, h.x, h.z); this.t += dt; this.flash = Math.max(0, this.flash - dt); const e = this.flash > 0 ? 0.8 : 0; this.mat.emissive.setRGB(e, e, e); if (this.seen > 0) this.seen -= dt;
    this.cr.position.y = Math.sin(this.t * 1.5) * 0.12; this.cr.rotation.y = this.shielded ? this.t * 0.25 : Math.sin(this.t * 22) * 0.03; this.shield.visible = this.shielded; this.shield.rotation.y = this.t * 0.5; this.shield.material.opacity = 0.3 + Math.sin(this.t * 3) * 0.07;
    if (Math.random() < dt * 14) Fx.bit(this.x + rnd(-2, 2), this.y + rnd(0, 1), this.z + rnd(-2, 2), 0, rnd(1, 2.5), 0, pick(this.hot ? ['#fff3c4', '#ff9a3c'] : ['#b98aff', '#5a3f94']), 0.16, 1.2);
    if (!this.on && d < 15 && !h.dead && G.mode === 'play') { this.on = true; this.next(); UI.toast(`A ${G.world.id === 'far' ? 'piece of the sun' : this.hot ? 'noon stone' : 'night rift'}! Beat its guards to break the shield.`); Snd.play('roar'); }
    if (this.on && h.dead) { this.on = false; this.wave = 0; for (const f of G.foes) if (f.group === 'rift' + this.i && !f.dead) { f.gone = true; freeRig(f.rig); } }
    if (this.on && this.shielded && !G.foes.some(f => f.group === 'rift' + this.i && !f.dead)) { this.gap = (this.gap || 0) + dt; if (this.gap > 0.8) { this.gap = 0; if (this.wave < this.waves()) this.next(); else { this.shielded = false; UI.toast('The shield is down. Smash the crystal!'); Snd.play('shatter'); Fx.burst(this.x, this.y + 2, this.z, '#b98aff', 30, 9, 0.22, 0.8); } } }
  }
  waves() { return this.tier === 1 ? 2 : 3; }
  next() { const foes = G.world.g.foes, n = Math.min(5, 2 + this.wave + (this.i > 0 ? 1 : 0)); this.wave++; for (let k = 0; k < n; k++) { const a = k * TAU / n + rnd(0.5), f = new Foe(this.wave === 1 && k < 2 ? foes[0] : pick(foes), this.x + Math.sin(a) * 6, this.z + Math.cos(a) * 6, this.tier, { group: 'rift' + this.i, pop: true }); f.group_rift = true; f.cd = 0.8 + k * 0.5; G.foes.push(f); } }
  die() { this.dead = 1; this.closed = true; this.lamp(); Snd.play('shatter'); Snd.play('light'); G.shake = 0.6; Fx.burst(this.x, this.y + 2, this.z, ['#b98aff', '#ffe27a', '#fff6cf'], 60, 12, 0.3, 1.4); Fx.pillar(this.x, this.y, this.z, '#ffe27a', 3, 40, 2.4); Fx.ring(this.x, this.y, this.z, '#ffe27a', 22, 1.2); Drops.coins(this.x, this.z, TIER[this.tier].coin * 9); G.hero.heal(G.hero.stats().hp * 0.4); G.gainXp(30 * [1, 1, 2, 3.6, 5.6, 8, 11, 14.5, 18.5, 24, 31][this.tier]); G.onRift(this); }
  sync() { /* the rift moves itself */ }
}
