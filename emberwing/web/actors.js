'use strict';
// Cinder, creatures, bosses, shots and effects.
const G = { mode: 'title', hero: null, foes: [], shots: [], zones: [], drops: [], parts: [], rings: [], boss: null, shake: 0, stop: 0, slow: 0, cam: { x: 0, y: 0 }, t: 0, notes: [], fight: false };
const shake = n => { if (Opt.shake) G.shake = Math.max(G.shake, n); };
function part(x, y, o) { if (G.parts.length < 340) G.parts.push(Object.assign({ x, y, vx: 0, vy: 0, g: 0, r: 2.5, life: 0.5, t: 0, c: '#ffb45a', drag: 0 }, o)); }
function burst(x, y, n, c, sp = 160, o = {}) { for (let i = 0; i < n; i++) { const a = rnd(TAU), v = rnd(sp * 0.3, sp); part(x, y, Object.assign({ vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: Array.isArray(c) ? pick(c) : c, life: rnd(0.25, 0.6), r: rnd(1.4, 3.6), drag: 2.5 }, o)); } }
const ring = (x, y, r, c, life = 0.35) => G.rings.push({ x, y, r, c, t: 0, life });
const dmgOf = () => [10, 15, 20, 26, 34][S.nail];
const maxHearts = () => S.hearts + D().hearts;
const sparkCost = () => has('ember') ? 15 : 25;
const has = id => S.eq.includes(id);

// ---- Hero -------------------------------------------------------------
class Hero {
  constructor(x, y) {
    Object.assign(this, newBody(x, y));
    this.hp = maxHearts(); this.flame = 0; this.inv = 0; this.atkT = 0; this.atkCd = 0; this.atkDir = 'side'; this.alt = false; this.t = 0; this.heal = 0; this.castT = 0;
    this.safe = { x: this.x, y: this.y }; this.dead = 0; this.regen = 0; this.phoenix = true; this.abuf = 0; this.auto = 0;
  }
  get cx() { return this.x + 9; } get cy() { return this.y + 15; } get fy() { return this.y + 30; }
  hurtBox() { return { x: this.x + 3, y: this.y + 4, w: 12, h: 24 }; }
  step(dt, on) {
    this.t += dt; this.inv = Math.max(0, this.inv - dt); this.atkCd -= dt; this.atkT = Math.max(0, this.atkT - dt); this.castT = Math.max(0, this.castT - dt);
    if (this.dead) { this.dead += dt; return; }
    const d = D(), i = { x: 0, down: false, jp: false, jh: false, dp: false, root: false };
    if (on) {
      i.x = In.x; i.down = In.down; i.jp = In.hit('jump'); i.jh = !!In.held.jump; i.dp = In.hit('dash');
      if (In.hit('atk')) this.abuf = 0.14; if (In.held.atk && this.atkCd < -0.12) this.abuf = 0.02;
      if (In.hit('cast') && this.heal <= 0) this.cast();
      if (In.hit('heal') && this.heal <= 0) { if (this.flame >= 45 && this.hp < maxHearts()) { this.heal = 0.55; this.dash = 0; Snd.play('ui'); } else if (this.flame < 45) G.flameWarn = 0.5; }
    } else if (this.auto > 0) { this.auto -= dt; i.x = this.autoDir; }
    if (this.heal > 0) {
      this.heal -= dt * (d === DIFFS.easy || d === DIFFS.highkey ? 1.35 : 1); i.root = true; i.hover = !this.ground; i.x = 0; i.jp = i.dp = false;
      if (Math.random() < 0.4) part(this.cx + rnd(-22, 22), this.fy - rnd(34), { vx: 0, vy: -50, c: '#ffd07a', life: 0.4 });
      if (this.heal <= 0) { this.flame -= 45; this.hp = Math.min(maxHearts(), this.hp + (has('song') ? 3 : 2)); Snd.play('heal'); ring(this.cx, this.cy, 60, '#ffd07a'); burst(this.cx, this.cy, 16, ['#ffd07a', '#fff4d0'], 170); }
    }
    if (d.regen && this.hp < maxHearts()) { this.regen += dt; if (this.regen > d.regen) { this.regen = 0; this.hp++; } }
    this.run = Math.abs(this.vx) > 30 && i.x !== 0 && this.ground;
    const wasDash = this.dash > 0;
    heroPhysics(this, i, dt, S.ab);
    if (this.ev) this.onMove(this.ev);
    if (this.dash > 0) { if (Math.random() < 0.7) part(this.cx - this.face * 10, this.cy + rnd(-10, 10), { vx: -this.face * 60, c: S.ab.blaze ? pick(['#ffe08a', '#ff7a2a', '#ff4a1a']) : '#e8a06a', life: 0.35, r: rnd(2, 4.5) }); if (S.ab.blaze) this.blaze(); }
    if (this.sliding && Math.random() < 0.2) part(this.ws > 0 ? this.x + 18 : this.x, this.y + 8, { vy: 40, c: '#8a7a80', life: 0.3, r: 2 });
    if (this.run && Math.random() < 0.05) part(this.cx, this.fy, { vx: -this.face * 30, vy: -20, c: '#8a7a8088', life: 0.35, r: 3 });
    // Attack
    this.abuf -= dt;
    if (this.abuf > 0 && this.atkCd <= 0 && this.heal <= 0 && this.kb <= 0 && on) {
      this.abuf = 0; this.atkCd = has('quick') ? 0.25 : 0.34; this.atkT = 0.15; this.alt = !this.alt; this.hits = new Set(); this.pogo = false;
      if (this.sliding) this.face = -this.ws;
      this.atkDir = In.up ? 'up' : In.down && !this.ground ? 'down' : 'side'; Snd.play('slash');
    }
    if (this.atkT > 0.03) this.strike();
    // Safe ground, hazards, foes
    if (this.ground && !this.ride && !this.hitX) { const tx = Math.floor(this.cx / T), ty = Math.floor((this.fy + 2) / T); if ([-1, 0, 1].every(k => World.at(tx + k, ty) === 1 && !World.hazard((tx + k) * T, this.y, T - 1, 29))) { this.safeT = (this.safeT || 0) + dt; if (this.safeT > 0.12) this.safe = { x: this.x, y: this.y }; } } else this.safeT = 0;
    if (World.hazard(this.x + 4, this.y + 4, 10, 22) || this.y > World.ph) this.hazard();
    this.flame = Math.min(S.flameMax, this.flame);
  }
  onMove(ev) {
    const f = [this.cx, this.fy];
    if (ev === 'jump') { Snd.play('jump'); burst(f[0], f[1], 4, '#9a8a90', 60); }
    if (ev === 'wall') { Snd.play('jump'); burst(this.cx - this.face * 10, this.cy, 5, '#9a8a90', 70); }
    if (ev === 'wings') { Snd.play('wings'); burst(f[0], f[1], 12, ['#ffb45a', '#ff7a2a', '#ffe08a'], 130, { g: 120 }); this.flapT = 0.35; }
    if (ev === 'dash') { Snd.play('dash'); this.heal = 0; if (S.ab.blaze) { this.inv = Math.max(this.inv, 0.26); this.burned = new Set(); this.blaze(); } }
    if (ev === 'ring') { Snd.play('wings'); this.flapT = 0.35; this.ringed.t = 0; ring(this.ringed.x, this.ringed.y, 60, '#ffe08a'); burst(this.ringed.x, this.ringed.y, 14, ['#ffe08a', '#fff4d0'], 170); }
    if (ev === 'land') { Snd.play('land'); burst(f[0], f[1], 5, '#8a7a80', 60); }
    if (ev === 'bounce') { Snd.play('bounce'); this.bounced.t = 0; burst(f[0], f[1], 10, ['#6fffd0', '#b8ffe8'], 140); }
  }
  slashBox() {
    const R = has('reach') ? 16 : 0;
    if (this.atkDir === 'up') return { x: this.cx - 27, y: this.y - 40 - R, w: 54, h: 50 + R };
    if (this.atkDir === 'down') return { x: this.cx - 24, y: this.y + 18, w: 48, h: 46 + R };
    return { x: this.face > 0 ? this.cx - 4 : this.cx - 54 - R, y: this.y - 7, w: 58 + R, h: 42 };
  }
  strike() {
    const b = this.slashBox(), cx = b.x + b.w / 2, cy = b.y + b.h / 2; let hit = false;
    for (const e of G.foes) {
      if (e.gone || e.ghost || this.hits.has(e) || !overlap(b, e.box())) continue;
      this.hits.add(e); hit = true; const r = e.hurt(dmgOf() * (this.atkDir === 'down' && has('spring') ? 1.5 : 1), this.atkDir === 'side' ? this.face : 0, this.atkDir, this);
      if (r) { this.flame = Math.min(S.flameMax, this.flame + 11 * D().flame * (has('kindler') ? 1.4 : 1)); G.stop = Math.max(G.stop, 0.045); }
    }
    for (const s of G.shots) if (s.hostile && s.soft && overlap(b, { x: s.x - s.r, y: s.y - s.r, w: s.r * 2, h: s.r * 2 })) { s.dead = true; hit = true; burst(s.x, s.y, 6, s.c); Snd.play('clink'); }
    for (const d of World.room.doors) if (!d.open && d.k === 'crack' && !this.hits.has(d) && overlap(b, { x: d.x * T, y: d.y * T, w: d.w * T, h: d.h * T })) { this.hits.add(d); hit = true; d.n = (d.n || 0) + 1; shake(3); Snd.play('hit'); burst(cx, cy, 8, REG[World.room.reg].rim, 120, { g: 500 }); if (d.n >= 3) openDoor(d); }
    if (this.atkDir === 'down' && !this.pogo && (hit || World.hazard(b.x + 14, b.y + 6, b.w - 28, b.h - 12))) { this.pogo = true; this.vy = has('spring') ? -560 : -470; this.cut = false; this.airDash = true; this.air = true; if (!hit) { Snd.play('clink'); burst(cx, cy + 10, 6, '#fff', 120); } }
    else if (hit && this.atkDir === 'side' && !this.pogo) { this.pogo = true; this.vx = -this.face * 110; }
  }
  blaze() { const b = { x: this.x - 4, y: this.y, w: 26, h: 30 }; for (const e of G.foes) if (!e.gone && !e.ghost && this.burned && !this.burned.has(e) && overlap(b, e.box())) { this.burned.add(e); e.hurt(dmgOf() * 0.8, this.face, 'blaze', this); } for (const d of World.room.doors) if (!d.open && d.k === 'veil' && overlap({ x: this.x - 8, y: this.y, w: 34, h: 30 }, { x: d.x * T, y: d.y * T, w: d.w * T, h: d.h * T })) openDoor(d); }
  cast() {
    if (this.flame < sparkCost()) { G.flameWarn = 0.5; return; }
    this.flame -= sparkCost(); this.castT = 0.2; Snd.play('cast'); G.shots.push({ k: 'spark', x: this.cx + this.face * 14, y: this.cy - 2, vx: this.face * 520, vy: 0, r: 9, life: 0.9, dmg: dmgOf() * 2.1, c: '#ffb45a', hit: new Set() });
    if (!this.ground) this.vy = Math.min(this.vy, -40); this.vx = -this.face * 90;
  }
  hurt(n, dir) {
    if (this.inv > 0 || this.dead || G.mode !== 'play' || G.busy()) return false;
    this.hp -= n * D().hurt; this.heal = 0; this.inv = D().inv * (has('thick') ? 1.4 : 1); this.kb = 0.17; this.vx = (dir || -this.face) * 240; this.vy = -230; this.dash = 0; this.regen = 0;
    Snd.play('hurt'); shake(8); G.stop = 0.12; G.red = 1; burst(this.cx, this.cy, 14, ['#ff8a4a', '#fff'], 220);
    if (this.hp <= 0) { if (has('phoenix') && this.phoenix) { this.phoenix = false; this.hp = 2; this.inv = 2.5; ring(this.cx, this.cy, 140, '#ff8a2a', 0.6); burst(this.cx, this.cy, 40, ['#ff8a2a', '#ffe08a'], 330); Snd.play('lamp'); note('Phoenix Ash caught you'); } else this.die(); }
    return true;
  }
  hazard() {
    if (this.dead) return; const d = D();
    if (d.hazard) { this.inv = 0; this.hurt(1, 0); }
    if (!this.dead) { G.warp = 0.32; this.x = this.safe.x; this.y = this.safe.y; this.vx = this.vy = 0; this.kb = 0; this.dash = 0; this.inv = Math.max(this.inv, 1); }
  }
  die() { this.hp = 0; this.dead = 0.001; S.deaths++; Snd.play('dead'); Snd.music(null); shake(12); burst(this.cx, this.cy, 50, ['#ff8a2a', '#ffe08a', '#fff'], 260, { life: 1.1 }); }
  draw(g) {
    if (this.dead) { const k = clamp(1 - this.dead * 1.5, 0, 1); glow(g, this.cx, this.cy, 120 * k, '#ff8a2a', k); return; }
    if (this.inv > 0 && G.mode === 'play' && this.dash <= 0 && Math.sin(G.t * 42) > 0.35) g.globalAlpha = 0.45;
    const dir = this.sliding ? -this.ws : this.face; g.save(); g.translate(this.cx, this.fy + 1); g.scale(dir * 1.16, 1.16);
    this.flapT = Math.max(0, (this.flapT || 0) - 1 / 60);
    const q = this.atkT > 0 ? 1 - this.atkT / 0.15 : 0;
    drawMoth(g, { t: this.t, run: this.run, air: !this.ground, vy: this.vy, flap: this.flapT > 0, dash: this.dash > 0, atk: q, atkDir: this.atkDir, alt: this.alt, heal: this.heal > 0, wall: this.sliding, blade: S.nail });
    if (flag('crown')) drawCrown(g, 3, -47, this.t);
    g.restore(); g.globalAlpha = 1;
    if (this.atkT > 0) drawSlash(g, this.cx, this.cy, this.face, this.atkDir, q, has('reach') ? 1.28 : 1, ['#ff9a3a', '#ffb84a', '#ffd86a', '#fff2b0', '#d8b4ff'][S.nail], this.alt);
  }
}
function drawSlash(g, x, y, face, dir, q, s, c, alt) {
  g.save(); g.translate(x, y); if (dir === 'side') g.scale(face * s, s); else { g.rotate(dir === 'up' ? -Math.PI / 2 : Math.PI / 2); g.scale(s, s * face); }
  g.globalAlpha = clamp((1 - q) * 1.8, 0, 1); const a0 = alt ? 1.15 : -1.15, a1 = lerp(a0, -a0, clamp(q * 2.4, 0, 1)), lo = Math.min(a0, a1), hi = Math.max(a0, a1);
  g.globalCompositeOperation = 'lighter';
  for (const [r, w, col] of [[46, 19, c], [48, 9, '#fff4d8']]) { g.fillStyle = col; g.beginPath(); g.ellipse(4, 0, r, r * 0.62, 0, lo, hi); g.ellipse(4 - w * 0.6, 0, r - w * 0.5, (r - w) * 0.62, 0, hi, lo, true); g.fill(); }
  g.restore();
}
function openDoor(d) {
  d.open = true; if (d.id) setFlag(d.id); World.room.fill(d.x, d.y, d.w, d.h, 0); shake(6); Snd.play('boom');
  for (let i = 0; i < 26; i++) part((d.x + rnd(d.w)) * T, (d.y + rnd(d.h)) * T, { vx: rnd(-120, 120), vy: rnd(-160, 20), g: 500, c: d.k === 'veil' ? pick(['#3a2440', '#ff8a2a', '#ffd07a']) : REG[World.room.reg].rim, r: rnd(2, 6), life: rnd(0.4, 0.9) });
}

// ---- Creatures --------------------------------------------------------
function* wait(e, s) { let t = 0; while (t < s) { t += e.dt; yield; } }
function shot(k, x, y, vx, vy, o) { G.shots.push(Object.assign({ k, x, y, vx, vy, r: 7, life: 5, hostile: true, g: 0, c: '#ffb45a', rot: 0 }, o)); }
function zone(k, x, y, w, h, warn, act, o) { G.zones.push(Object.assign({ k, x, y, w, h, warn, act, t: 0 }, o)); }
const lvl = (e, h) => Math.abs((e.y + e.h) - h.fy) < 60;
const FOES = {
  mite: { w: 28, h: 22, hp: 20, gold: 3, c: '#c88a8a', *ai(e) { e.face = pick([-1, 1]); while (true) { walk(e, 48); yield; } } },
  gnat: { w: 20, h: 18, hp: 11, gold: 3, fly: true, c: '#d8a0a0', *ai(e, h) { while (true) { const dx = h.cx - e.cx, dy = h.cy - 8 - e.cy, m = Math.hypot(dx, dy); if (m < 230) { e.awake = true; } if (e.awake && m < 420) { e.vx = approach(e.vx, dx / m * 118, 210 * e.dt); e.vy = approach(e.vy, dy / m * 105 + Math.sin(e.t * 5) * 26, 260 * e.dt); e.face = sgn(dx); } else { e.vx = approach(e.vx, Math.sin(e.t * 0.8 + e.seed) * 30, 100 * e.dt); e.vy = Math.sin(e.t * 2 + e.seed) * 18; if (e.vx) e.face = sgn(e.vx); } yield; } } },
  hopper: { w: 30, h: 30, hp: 30, gold: 5, c: '#c88a5a', *ai(e, h) { while (true) { e.vx = 0; e.sq = 0; yield* wait(e, rnd(0.7, 1.2)); if (Math.abs(h.cx - e.cx) < 330) { e.face = sgn(h.cx - e.cx); e.sq = 1; yield* wait(e, 0.32); e.sq = -0.4; e.vy = -470; e.ground = false; e.vx = e.face * clamp(Math.abs(h.cx - e.cx) * 1.4, 70, 190); do yield; while (!e.ground); e.sq = 0.7; burst(e.cx, e.y + e.h, 5, '#9a8a90', 80); } } } },
  snapper: { w: 28, h: 46, hp: 30, gold: 6, still: true, c: '#f08ab8', *ai(e, h) { while (true) { e.open = 0; yield* wait(e, 0.5); if (Math.hypot(h.cx - e.cx, h.cy - e.cy) < 300) { e.face = sgn(h.cx - e.cx); for (let t = 0; t < 0.5; t += e.dt) { e.open = t * 2; yield; } Snd.play('shoot'); for (let i = 0; i < 3; i++) { const tx = clamp((h.cx - e.cx) / 0.95 + (i - 1) * 62, -330, 330); shot('spore', e.cx + e.face * 12, e.y + 8, tx, -390, { g: 820, soft: true, c: '#ff9ad8', r: 6 }); } yield* wait(e, 0.25); e.open = 0; yield* wait(e, 1.3); } } } },
  jelly: { w: 26, h: 26, hp: 20, gold: 5, fly: true, c: '#8af0ff', *ai(e, h) { const y = e.y; while (true) { e.vy = Math.cos(e.t * 1.5 + e.seed) * 62; e.vx = approach(e.vx, Math.abs(h.cx - e.cx) < 260 ? sgn(h.cx - e.cx) * 34 : 0, 60 * e.dt); if (Math.abs(e.y - y) > 130) e.y -= (e.y - y) * e.dt; yield; } } },
  mantis: { w: 26, h: 42, hp: 40, gold: 9, c: '#6fffb0', *ai(e, h) { e.face = pick([-1, 1]); while (true) { e.pose = 0; if (Math.abs(h.cx - e.cx) < 165 && lvl(e, h)) { e.vx = 0; e.moving = false; e.face = sgn(h.cx - e.cx); e.pose = 1; yield* wait(e, 0.42); e.pose = -1; e.vx = e.face * 390; e.lunge = true; Snd.play('slash'); yield* wait(e, 0.28); e.lunge = false; e.vx = 0; yield* wait(e, 0.75); } else { e.moving = true; walk(e, 62); yield; } } } },
  drone: { w: 28, h: 28, hp: 28, gold: 8, fly: true, c: '#e0b060', *ai(e, h) { while (true) { for (let t = 0; t < 1.3; t += e.dt) { const near = Math.abs(h.cx - e.cx) < 380; const tx = h.cx - sgn(h.cx - e.cx) * 150, ty = h.cy - 62; e.face = sgn(h.cx - e.cx); e.vx = approach(e.vx, near ? clamp(tx - e.cx, -95, 95) : 0, 220 * e.dt); e.vy = approach(e.vy, near ? clamp(ty - e.cy, -80, 80) + Math.sin(e.t * 4) * 18 : Math.sin(e.t * 3) * 20, 260 * e.dt); yield; } if (Math.hypot(h.cx - e.cx, h.cy - e.cy) < 380) { e.warn = 1; e.vx = e.vy = 0; yield* wait(e, 0.45); e.warn = 0; const a = Math.atan2(h.cy - e.cy, h.cx - e.cx); shot('bolt', e.cx, e.cy, Math.cos(a) * 270, Math.sin(a) * 270, { c: '#ff8a4a', r: 5, soft: true }); Snd.play('shoot'); } } } },
  rivet: { w: 32, h: 28, hp: 35, gold: 8, shield: true, c: '#e0b060', *ai(e, h) { e.face = pick([-1, 1]); while (true) { walk(e, Math.abs(h.cx - e.cx) < 220 && lvl(e, h) && sgn(h.cx - e.cx) === e.face ? 96 : 52); if (Math.abs(h.cx - e.cx) < 240 && sgn(h.cx - e.cx) !== e.face && lvl(e, h)) { e.turnT = (e.turnT || 0) + e.dt; if (e.turnT > 0.9) { e.face *= -1; e.turnT = 0; } } yield; } } },
  bomber: { w: 30, h: 38, hp: 35, gold: 9, still: true, c: '#e0b060', *ai(e, h) { while (true) { e.kick = 0; yield* wait(e, 0.9); if (Math.abs(h.cx - e.cx) < 420) { e.face = sgn(h.cx - e.cx); e.warn = 1; yield* wait(e, 0.4); e.warn = 0; e.kick = 1; Snd.play('shoot'); shot('bomb', e.cx + e.face * 14, e.y - 6, clamp((h.cx - e.cx) / 1.05, -360, 360), -430, { g: 820, r: 9, life: 1.35, boom: 46, bounce: 0.35 }); yield* wait(e, 0.25); } } } },
  wisp: { w: 24, h: 32, hp: 28, gold: 10, fly: true, ghost0: true, c: '#cfefff', *ai(e, h) { while (true) { e.ghost = false; e.vx = 0; e.vy = Math.sin(e.t * 2) * 14; e.fade = 1; yield; if (Math.hypot(h.cx - e.cx, h.cy - e.cy) < 360) { e.face = sgn(h.cx - e.cx); yield* wait(e, 0.6); for (let t = 0; t < 0.3; t += e.dt) { e.fade = 1 - t * 3; yield; } e.ghost = true; const s = pick([-1, 1]); e.x = clamp(h.cx + s * 135, 40, World.pw - 60) - 12; e.y = clamp(h.cy - rnd(0, 40), 40, World.ph) - 16; e.vy = 0; e.face = -s; for (let t = 0; t < 0.42; t += e.dt) { e.fade = t * 2.4; yield; } e.ghost = false; const a = Math.atan2(h.cy - e.cy, h.cx - e.cx); e.vx = Math.cos(a) * 330; e.vy = Math.sin(a) * 330; Snd.play('dash'); for (let t = 0; t < 0.5; t += e.dt) { if (Math.random() < 0.3) part(e.cx, e.cy, { c: '#cfefff', life: 0.4 }); yield; } e.vx = e.vy = 0; yield* wait(e, 0.8); } } } },
  guard: { w: 30, h: 50, hp: 55, gold: 14, heavy: true, c: '#a8d4ee', *ai(e, h) { e.face = pick([-1, 1]); while (true) { e.pose = 0; const d = Math.abs(h.cx - e.cx); if (d < 200 && lvl(e, h)) { e.moving = false; e.vx = 0; e.face = sgn(h.cx - e.cx); e.pose = 1; yield* wait(e, 0.5); e.pose = -1; e.vx = e.face * 300; Snd.play('slash'); zone('jab', 0, 0, 62, 20, 0, 0.22, { on: e, ox: 14, oy: 16 }); yield* wait(e, 0.2); e.vx = 0; yield* wait(e, 0.35); if (Math.random() < 0.45) { e.pose = 1; yield* wait(e, 0.24); e.face = sgn(h.cx - e.cx); e.pose = -1; e.vx = e.face * 330; zone('jab', 0, 0, 62, 20, 0, 0.22, { on: e, ox: 14, oy: 16 }); Snd.play('slash'); yield* wait(e, 0.2); e.vx = 0; } yield* wait(e, 0.65); } else { e.moving = true; walk(e, 50); yield; } } } },
  acolyte: { w: 26, h: 44, hp: 42, gold: 15, fly: true, c: '#fff0b0', *ai(e, h) { const y = e.y; while (true) { e.vx = 0; e.vy = Math.sin(e.t * 2) * 10; yield; if (Math.abs(h.cx - e.cx) < 420 && Math.abs(h.cy - e.cy) < 300) { e.face = sgn(h.cx - e.cx); e.warn = 1; yield* wait(e, 0.5); e.warn = 0; Snd.play('cast'); for (let i = 0; i < 3; i++) { const a = Math.atan2(h.cy - e.cy, h.cx - e.cx) + (i - 1) * 0.5; shot('orb', e.cx, e.cy - 12, Math.cos(a) * 150, Math.sin(a) * 150, { home: 1.5, life: 3.4, soft: true, c: '#fff0b0', r: 7 }); } yield* wait(e, 1.1); for (let t = 0; t < 0.25; t += e.dt) { e.fade = 1 - t * 4; yield; } e.ghost = true; const nx = clamp(h.cx + pick([-1, 1]) * rnd(140, 220), 60, World.pw - 60); if (!World.boxSolid(nx - 13, y, 26, 44)) { e.x = nx - 13; e.y = y; } for (let t = 0; t < 0.25; t += e.dt) { e.fade = t * 4; yield; } e.fade = 1; e.ghost = false; yield* wait(e, 0.4); } } } },
  sentinel: { w: 46, h: 62, hp: 85, gold: 24, heavy: true, c: '#ffe9a0', *ai(e, h) { e.face = -1; while (true) { e.pose = 0; const d = Math.abs(h.cx - e.cx); if (d < 185 && lvl(e, h)) { e.vx = 0; e.face = sgn(h.cx - e.cx); e.pose = 1; Snd.play('warn'); yield* wait(e, 0.62); e.pose = -1; Snd.play('boom'); shake(6); const x = e.cx + e.face * 56, y = e.y + e.h; zone('slam', x - 32, y - 58, 64, 58, 0, 0.14); wave(x, y, 1, 240); wave(x, y, -1, 240); yield* wait(e, 1.15); } else { if (d < 380) e.face = sgn(h.cx - e.cx); walk(e, 44, true); yield; } } } },
};
function wave(x, y, dir, v, o) { shot('wave', x, y - 13, dir * v, 0, Object.assign({ r: 13, life: 1.6, c: '#ffd07a', floor: true }, o)); }
function walk(e, v, noTurn) {
  const ahead = e.face > 0 ? e.x + e.w + 3 : e.x - 3;
  const edge = e.ground && ![1, 2, 6].includes(World.at(Math.floor(ahead / T), Math.floor((e.y + e.h + 4) / T)));
  const spikes = World.hazard(ahead - 1, e.y, 2, e.h - 1);
  if (e.hitX === e.face || edge || spikes) { if (noTurn) { e.vx = 0; return; } e.face *= -1; e.hitX = 0; }
  e.vx = e.face * v;
}
class Foe {
  constructor(type, x, y, def) {
    const d = def || FOES[type]; this.type = type; this.d = d; this.w = d.w; this.h = d.h; this.x = x - d.w / 2; this.y = d.fly ? y - d.h / 2 : y - d.h; this.vx = this.vy = 0; this.face = -1; this.t = rnd(9); this.seed = rnd(9); this.hp = this.max = d.hp; this.flash = 0; this.reg = World.room.reg; this.ground = !d.fly; this.kx = 0; this.dt = 0; this.fade = 1;
  }
  get cx() { return this.x + this.w / 2; } get cy() { return this.y + this.h / 2; }
  box() { return this; }
  step(dt, h) {
    this.flash = Math.max(0, this.flash - dt); this.dt = dt * D().espd; this.t += this.dt;
    if (!this.brain) this.brain = this.d.ai(this, h);
    this.brain.next();
    const fly = this.fly === undefined ? this.d.fly : this.fly;
    if (!fly && !this.d.still) this.vy = Math.min(700, this.vy + 1500 * this.dt);
    this.kx = approach(this.kx, 0, 900 * dt);
    if (this.d.still) this.vx = this.vy = 0;
    if (fly && this.pass) { this.x += this.vx * this.dt; this.y += this.vy * this.dt; } else {
      const vy = this.vy; World.move(this, (this.vx * D().espd + this.kx) * dt, vy * this.dt, {});
      if (this.ground || this.hitY < 0) this.vy = 0; if (this.d.still) this.ground = true;
    }
    if (!fly && !this.d.boss && !this.gone && World.hazard(this.x + 4, this.y + 4, this.w - 8, this.h - 6)) { this.die(); return; }
    if (!this.gone && !this.ghost && !h.dead && overlap(this.box(), h.hurtBox())) h.hurt(1, sgn(h.cx - this.cx));
  }
  hurt(n, dir, how) {
    if (this.d.shield && how === 'side' && dir === -this.face) { Snd.play('clink'); burst(this.cx + this.face * 16, this.cy, 5, '#fff4c0', 150); this.kx = dir * 130; return false; }
    this.hp -= n / D().ehp; this.flash = 0.09; this.awake = true; if (!this.d.heavy && !this.d.still && !this.d.boss) this.kx = dir * 210; if (this.d.fly && !this.d.boss) this.vy += how === 'up' ? -90 : how === 'down' ? 110 : 0;
    burst(this.cx - dir * 6, this.cy, 7, [this.d.c, '#fff4d8'], 200); Snd.play('hit');
    if (this.hp <= 0) this.die();
    return true;
  }
  die() { this.gone = true; Snd.play('kill'); shake(3); burst(this.cx, this.cy, 20, [this.d.c, '#fff', '#3a2430'], 240); ring(this.cx, this.cy, 46, this.d.c); dropGlims(this.cx, this.cy, Math.round(this.d.gold * rnd(0.8, 1.3) * (G.trial ? 0.25 : 1)));
    G.kills = (G.kills || 0) + 1; if (has('reaper') && G.kills % 8 === 0 && !G.hero.dead) { G.hero.hp = Math.min(maxHearts(), G.hero.hp + 1); Snd.play('heal'); }
    if (G.trial && ++G.trial.kills % 10 === 0) dropHeart(this.cx, this.cy); }
  draw(g) { g.save(); g.translate(this.cx, this.y + this.h); g.scale(this.face, 1); if (this.d.k) g.scale(this.d.k, this.d.k); EDRAW[this.d.art || this.type](g, this, this.flash > 0); g.restore(); }
}
function dropGlims(x, y, n) { while (n > 0) { const v = n >= 20 ? 10 : n >= 6 ? 5 : 1; n -= v; G.drops.push({ x, y, w: 8, h: 8, vx: rnd(-120, 120), vy: rnd(-300, -140), v, t: 0 }); } }

// ---- Bosses -----------------------------------------------------------
const arena = () => ({ l: T * 1.6, r: World.pw - T * 1.6, f: World.room.fy * T });
const half = e => e.hp < e.max * 0.5;
const BOSSES = {
  bramble: { name: 'Bramblejaw', sub: 'Glutton of the Hollow Stump', w: 84, h: 66, hp: 380, gold: 90, c: '#c89a7a', heavy: true, boss: true, *ai(e, h) {
    const A = arena(); let last = '';
    while (true) {
      e.rage = half(e); e.moving = false; e.vx = 0; e.face = sgn(h.cx - e.cx); yield* wait(e, e.rage ? 0.45 : 0.8);
      const m = !e.called && e.rage ? 'call' : pick(['charge', 'leap', 'charge', 'thorns'].filter(q => q !== last)); last = m; e.face = sgn(h.cx - e.cx);
      if (m === 'call') { e.called = true; Snd.play('roar'); shake(10); yield* wait(e, 0.9); for (const x of [A.l + 60, A.r - 60]) { const f = new Foe('mite', x, A.f - 200); f.ground = false; G.foes.push(f); } }
      if (m === 'charge') { e.sq = 1; Snd.play('roar'); yield* wait(e, 0.62); e.sq = 0; e.moving = true; e.hitX = 0; while (!e.hitX) { e.vx = approach(e.vx, e.face * (e.rage ? 470 : 390), 1500 * e.dt); if (Math.random() < 0.3) part(e.cx - e.face * 40, e.y + e.h, { vx: -e.face * 60, vy: -60, c: '#8a7a80', r: 4 }); yield; } e.vx = 0; e.moving = false; Snd.play('boom'); shake(12); e.stun = true; for (let i = 0; i < (e.rage ? 5 : 3); i++) shot('thorn', rnd(A.l + 40, A.r - 40), 40 - i * 46, 0, 60, { g: 500, c: '#c89a7a', r: 8, soft: true }); yield* wait(e, e.rage ? 0.85 : 1.25); e.stun = false; }
      if (m === 'leap') { for (let n = e.rage ? 2 : 1; n > 0; n--) { e.face = sgn(h.cx - e.cx); e.sq = 1.2; yield* wait(e, 0.42); e.sq = -0.6; e.vy = -720; e.ground = false; e.vx = clamp((h.cx - e.cx) / 0.96, -430, 430); do yield; while (!e.ground); e.vx = 0; e.sq = 1; Snd.play('boom'); shake(12); wave(e.cx + 40, A.f, 1, 300); wave(e.cx - 40, A.f, -1, 300); yield* wait(e, 0.4); e.sq = 0; } }
      if (m === 'thorns') { e.sq = 1; yield* wait(e, 0.5); e.sq = -0.5; Snd.play('shoot'); for (let i = 0; i < (e.rage ? 7 : 5); i++) shot('thorn', e.cx, e.y, (i - (e.rage ? 3 : 2)) * 95 + rnd(-20, 20), -520, { g: 900, c: '#c89a7a', r: 8, soft: true }); yield* wait(e, 0.35); e.sq = 0; }
    } } },
  venna: { name: 'Venna', sub: 'Dancer of the Drowned Stage', w: 32, h: 70, hp: 340, gold: 130, c: '#f08ab8', heavy: true, boss: true, *ai(e, h) {
    const A = arena(); let last = ''; const vanish = function* (x, y) { for (let t = 0; t < 0.2; t += e.dt) { e.fade = 1 - t * 5; yield; } burst(e.cx, e.cy, 12, ['#f08ab8', '#ffd0e4'], 160); e.ghost = true; e.x = x - 16; e.y = y; for (let t = 0; t < 0.2; t += e.dt) { e.fade = t * 5; yield; } e.fade = 1; e.ghost = false; };
    while (true) {
      e.rage = half(e); e.pose = 0; e.fly = false; e.pass = false; e.vx = 0; e.face = sgn(h.cx - e.cx); yield* wait(e, e.rage ? 0.35 : 0.62);
      const m = pick(['dash', 'dive', 'petals', 'flurry'].filter(q => q !== last)); last = m; const gy = A.f - 70;
      if (m === 'dash') for (let n = e.rage ? 3 : 1; n > 0; n--) { const s = h.cx > World.pw / 2 ? -1 : 1; yield* vanish(s < 0 ? A.l + 24 : A.r - 24, gy); e.face = -s; if (s < 0) e.face = 1; else e.face = -1; e.pose = 1; zone('line', 0, A.f - 38, World.pw, 7, 0.42, 0); Snd.play('warn'); yield* wait(e, 0.42); e.pose = -1; Snd.play('slash'); e.hitX = 0; while (!e.hitX && (e.face > 0 ? e.cx < A.r - 20 : e.cx > A.l + 20)) { e.vx = e.face * 860; part(e.cx, e.cy + rnd(-20, 20), { c: '#f08ab8', life: 0.4 }); yield; } e.vx = 0; yield* wait(e, n > 1 ? 0.18 : 0.55); }
      if (m === 'dive') for (let n = e.rage ? 3 : 2; n > 0; n--) { yield* vanish(clamp(h.cx + pick([-150, 150]), A.l + 30, A.r - 30), 128); e.fly = true; e.vy = 0; e.face = sgn(h.cx - e.cx); e.pose = 1; yield* wait(e, 0.34); const a = Math.atan2(A.f - 40 - e.cy, h.cx - e.cx); e.pose = -1; Snd.play('slash'); while (e.y < gy - 6) { e.vx = Math.cos(a) * 640; e.vy = Math.sin(a) * 640; part(e.cx, e.cy, { c: '#f08ab8', life: 0.4 }); yield; if (e.hitY > 0) break; } e.vx = e.vy = 0; e.fly = false; shake(5); if (e.rage) { wave(e.cx, A.f, 1, 260, { c: '#f08ab8' }); wave(e.cx, A.f, -1, 260, { c: '#f08ab8' }); } yield* wait(e, 0.34); }
      if (m === 'petals') { yield* vanish(World.pw / 2, 132); e.fly = true; e.vy = 0; for (let n = 0; n < (e.rage ? 4 : 3); n++) { e.pose = 1; yield* wait(e, 0.38); e.pose = -1; Snd.play('shoot'); const b = Math.atan2(h.cy - e.cy, h.cx - e.cx); for (let i = -2; i < 3; i++) shot('petal', e.cx, e.cy, Math.cos(b + i * 0.32) * 235, Math.sin(b + i * 0.32) * 235, { c: '#ff9ad8', soft: true, r: 7 }); yield* wait(e, 0.24); } e.fly = false; yield* wait(e, 0.7); }
      if (m === 'flurry') { for (let n = 0; n < 3; n++) { e.face = sgn(h.cx - e.cx); e.pose = 1; yield* wait(e, n ? 0.22 : 0.4); e.pose = -1; e.vx = e.face * 420; Snd.play('slash'); zone('jab', 0, 0, 60, 40, 0, 0.14, { on: e, ox: 14, oy: 8 }); yield* wait(e, 0.17); e.vx = 0; } yield* wait(e, 0.7); }
    } } },
  foreman: { name: 'The Foreman', sub: 'He Keeps the Count', w: 88, h: 118, hp: 680, gold: 180, c: '#e0b060', heavy: true, boss: true, *ai(e, h) {
    const A = arena(); let last = '';
    while (true) {
      e.rage = half(e); e.pose = 0; for (let t = 0; t < (e.rage ? 0.5 : 0.85); t += e.dt) { e.face = sgn(h.cx - e.cx); e.moving = Math.abs(h.cx - e.cx) > 110; e.vx = e.moving ? e.face * 72 : 0; yield; } e.vx = 0; e.moving = false;
      const far = Math.abs(h.cx - e.cx) > 230, m = pick((far ? ['gears', 'steam', 'stomp', 'gears'] : ['hammer', 'hammer', 'steam', 'stomp']).filter(q => q !== last || q === 'hammer')); last = m; e.face = sgn(h.cx - e.cx);
      if (m === 'hammer') { for (let n = e.rage ? 2 : 1; n > 0; n--) { e.face = sgn(h.cx - e.cx); e.pose = 1; Snd.play('warn'); yield* wait(e, n === 1 && e.rage ? 0.42 : 0.66); e.pose = -1; Snd.play('boom'); shake(12); const x = e.cx + e.face * 88; zone('slam', x - 40, A.f - 72, 80, 72, 0, 0.16); wave(x, A.f, 1, 330); wave(x, A.f, -1, 330); yield* wait(e, 0.5); } yield* wait(e, 0.5); }
      if (m === 'gears') { for (let n = 0; n < (e.rage ? 4 : 3); n++) { e.pose = 1; yield* wait(e, 0.34); e.pose = 0; Snd.play('shoot'); shot('gear', e.cx + e.face * 50, e.y + 20, e.face * (190 + n * 46), -250 + n * 40, { g: 900, r: 15, c: '#e0b060', bounce: 0.62, life: 3.4, floorBounce: true }); yield* wait(e, 0.2); } yield* wait(e, 0.5); }
      if (m === 'steam') { e.stun = true; Snd.play('door'); yield* wait(e, 0.2); const n = 7, off = pick([0, 1]); for (let r = 0; r < (e.rage ? 3 : 2); r++) { for (let i = 0; i < n; i++) if ((i + r + off) % 2) zone('steam', A.l + (i + 0.5) * (A.r - A.l) / n - 26, 40, 52, A.f - 40, 0.75, 0.5); yield* wait(e, 1.05); } e.stun = false; yield* wait(e, 0.3); }
      if (m === 'stomp') { e.vy = -640; e.ground = false; e.vx = clamp((h.cx - e.cx) / 0.85, -340, 340); Snd.play('jump'); do yield; while (!e.ground); e.vx = 0; Snd.play('boom'); shake(16); wave(e.cx + 40, A.f, 1, 280); wave(e.cx - 40, A.f, -1, 280); if (e.rage) for (let i = 0; i < 4; i++) shot('bolt2', rnd(A.l + 30, A.r - 30), 40 - i * 40, 0, 40, { g: 520, r: 8, c: '#e0b060', soft: true }); yield* wait(e, 0.7); }
    } } },
  flint: { name: 'Flint, the Snuffed', sub: 'Who Went Ahead', w: 24, h: 40, hp: 540, gold: 0, c: '#8ad0ff', heavy: true, boss: true, *ai(e, h) {
    const A = arena(); let last = '', healed = 0;
    while (true) {
      e.rage = half(e); e.pose = 0; e.dashing = false; e.atkDir = 'side'; e.face = sgn(h.cx - e.cx);
      for (let t = 0; t < (e.rage ? 0.25 : 0.5); t += e.dt) { const d = h.cx - e.cx; e.face = sgn(d); e.moving = Math.abs(d) > 90; e.vx = e.moving ? e.face * 175 : 0; yield; } e.moving = false; e.vx = 0;
      let ops = ['dash', 'combo', 'sparks', 'pogo'].filter(q => q !== last); if (e.rage && healed < 2 && Math.abs(h.cx - e.cx) > 130 && e.hp < e.max * 0.4) ops = ['heal']; const m = pick(ops); last = m;
      if (m === 'dash') for (let n = e.rage ? 3 : 2; n > 0; n--) { e.face = sgn(h.cx - e.cx); e.pose = 1; part(e.cx, e.y, { c: '#fff', r: 5, life: 0.3 }); yield* wait(e, 0.3); e.dashing = true; e.pose = -1; e.vx = e.face * 640; Snd.play('dash'); zone('jab', 0, 0, 46, 30, 0, 0.26, { on: e, ox: 8, oy: 4 }); for (let t = 0; t < 0.28; t += e.dt) { part(e.cx, e.cy + rnd(-10, 10), { c: '#8ad0ff', life: 0.35 }); yield; } e.vx = 0; e.dashing = false; yield* wait(e, 0.14); }
      if (m === 'combo') { for (let n = 0; n < 3; n++) { e.face = sgn(h.cx - e.cx); e.pose = 1; yield* wait(e, n ? 0.16 : 0.32); e.pose = -1; e.vx = e.face * 300; Snd.play('slash'); zone('jab', 0, 0, 58, 40, 0, 0.12, { on: e, ox: 6, oy: 0, arc: '#8ad0ff' }); yield* wait(e, 0.14); e.vx = 0; } yield* wait(e, 0.35); }
      if (m === 'sparks') { e.vy = -560; e.ground = false; e.vx = -e.face * 150; yield* wait(e, 0.3); e.fly = true; e.vx = e.vy = 0; for (let n = 0; n < (e.rage ? 3 : 2); n++) { e.pose = 1; yield* wait(e, 0.2); e.pose = -1; Snd.play('cast'); const a = Math.atan2(h.cy - e.cy, h.cx - e.cx); for (const o of [-0.24, 0, 0.24]) shot('cold', e.cx, e.cy, Math.cos(a + o) * 330, Math.sin(a + o) * 330, { c: '#8ad0ff', r: 8, soft: true }); yield* wait(e, 0.14); } e.fly = false; do yield; while (!e.ground); yield* wait(e, 0.2); }
      if (m === 'pogo') for (let n = e.rage ? 3 : 2; n > 0; n--) { e.vy = -640; e.ground = false; e.vx = clamp((h.cx - e.cx) / 0.5, -430, 430); yield* wait(e, 0.42); e.vx = 0; e.atkDir = 'down'; e.pose = -1; e.fly = true; e.vy = 0; yield* wait(e, 0.13); e.fly = false; e.vy = 760; do { e.vy = 760; yield; } while (!e.ground); shake(5); Snd.play('hit'); wave(e.cx, A.f, 1, 250, { c: '#8ad0ff', life: 0.5 }); wave(e.cx, A.f, -1, 250, { c: '#8ad0ff', life: 0.5 }); e.pose = 0; yield* wait(e, 0.24); }
      if (m === 'heal') { healed++; e.healing = true; e.hitHeal = false; for (let t = 0; t < 1.3 && !e.hitHeal; t += e.dt) { part(e.cx + rnd(-24, 24), e.y + rnd(40), { vy: -50, c: '#8ad0ff', life: 0.4 }); yield; } e.healing = false; if (!e.hitHeal) { e.hp = Math.min(e.max, e.hp + e.max * 0.1); Snd.play('heal'); ring(e.cx, e.cy, 60, '#8ad0ff'); } else yield* wait(e, 0.8); }
    } } },
  light: { name: 'The Hungering Light', sub: 'What Burned in the Lamp', w: 92, h: 92, art: 'light', eye: true, hp: 860, gold: 0, c: '#fff0b0', heavy: true, boss: true, fly: true, *ai(e, h) {
    const A = arena(); let last = ''; e.pass = true; const go = function* (x, y, sp) { while (Math.hypot(x - e.cx, y - e.cy) > 12) { const a = Math.atan2(y - e.cy, x - e.cx), v = Math.min(sp, Math.hypot(x - e.cx, y - e.cy) * 5 + 30); e.vx = Math.cos(a) * v; e.vy = Math.sin(a) * v; yield; } e.vx = e.vy = 0; };
    while (true) {
      const was = e.rage || 0; e.rage = e.hp < e.max * 0.33 ? 2 : e.hp < e.max * 0.67 ? 1 : 0; const R = e.rage;
      if (R > was) { yield* go(World.pw / 2, 200, 300); e.shut = true; Snd.play('roar'); shake(16); G.flash = 0.7; ring(e.cx, e.cy, 320, '#fff0b0', 0.8); G.shots.length = 0; if (R === 2) { note('Every wing it ever burned beats at once.'); } yield* wait(e, 1.2); e.shut = false; for (let i = 0; i < 2; i++) dropHeart(World.pw / 2 + (i ? 60 : -60), 60); }
      yield* go(clamp(h.cx + rnd(-130, 130), A.l + 90, A.r - 90), rnd(178, 218), 190 + R * 50); yield* wait(e, 0.35 - R * 0.08);
      const m = pick(['rays', 'ring', 'drop', 'orbs', 'sweep'].filter(q => q !== last && (R || q !== 'sweep'))); last = m;
      if (m === 'rays') for (let n = 0; n < 2 + R; n++) { const tx = h.cx; Snd.play('warn'); for (let i = -1 - (R > 1); i <= 1 + (R > 1); i++) zone('light', tx + i * 118 - 17, 0, 34, A.f, 0.66 - R * 0.06, 0.34); yield* wait(e, 0.86 - R * 0.1); }
      if (m === 'ring') for (let n = 0; n < 2 + (R > 0); n++) { const k = 12 + R * 2, o = rnd(TAU); Snd.play('cast'); for (let i = 0; i < k; i++) shot('orb', e.cx, e.cy, Math.cos(o + i * TAU / k) * 165, Math.sin(o + i * TAU / k) * 165, { c: '#ffe08a', r: 7, life: 4, soft: true }); yield* wait(e, 0.62); }
      if (m === 'drop') for (let n = R ? 2 : 1; n > 0; n--) { yield* go(h.cx, 160, 620); e.shut = true; yield* wait(e, 0.38); Snd.play('dash'); while (e.y + e.h < A.f) { e.vy = 860; yield; } e.vy = 0; e.shut = false; Snd.play('boom'); shake(14); wave(e.cx + 30, A.f, 1, 310); wave(e.cx - 30, A.f, -1, 310); yield* wait(e, n > 1 ? 0.4 : 1.15); }
      if (m === 'orbs') { for (let i = 0; i < 4 + R; i++) { const a = -Math.PI / 2 + (i - 2) * 0.6; Snd.play('shoot'); shot('orb', e.cx + Math.cos(a) * 50, e.cy + Math.sin(a) * 50, Math.cos(a) * 130, Math.sin(a) * 130, { home: 2.1, life: 4, c: '#fff0b0', r: 8, soft: true }); yield* wait(e, 0.2); } yield* wait(e, 0.9); }
      if (m === 'sweep') { yield* go(World.pw / 2, 172, 420); const d = pick([-1, 1]); Snd.play('warn'); const z = { k: 'beam', warn: 0.8, act: 1.9 - R * 0.2, t: 0, on: e, a0: Math.PI / 2 + d * 1.25, a1: Math.PI / 2 - d * 1.25, len: 760, wd: 13, x: 0, y: 0, w: 0, h: 0 }; G.zones.push(z); yield* wait(e, 0.8); Snd.play('beam'); yield* wait(e, z.act + 0.35); }
    } } },
};
function dropHeart(x, y) { G.drops.push({ x, y, w: 14, h: 14, vx: 0, vy: 0, heart: true, t: 0 }); }

// ---- Shots, danger zones, pickups and particles -----------------------
function stepShots(dt, h) {
  const sp = D().espd;
  for (const s of G.shots) {
    const q = s.hostile ? dt * sp : dt; s.life -= q; s.rot += q * 7;
    if (s.home) { const a = Math.atan2(h.cy - s.y, h.cx - s.x), v = Math.hypot(s.vx, s.vy); s.vx += Math.cos(a) * v * s.home * q; s.vy += Math.sin(a) * v * s.home * q; const n = Math.hypot(s.vx, s.vy); if (n > 185) { s.vx *= 185 / n; s.vy *= 185 / n; } }
    s.vy += s.g * q; s.x += s.vx * q; s.y += s.vy * q; const tx = Math.floor(s.x / T), ty = Math.floor(s.y / T);
    if (!s.hostile) {
      if (Math.random() < 0.6) part(s.x, s.y, { vy: rnd(-30, 30), c: pick(['#ff8a2a', '#ffe08a']), life: 0.3 });
      for (const e of G.foes) if (!e.gone && !e.ghost && !s.hit.has(e) && overlap({ x: s.x - 12, y: s.y - 12, w: 24, h: 24 }, e.box())) { s.hit.add(e); e.hurt(s.dmg, sgn(s.vx), 'spark'); G.stop = 0.04; }
      for (const d of World.room.doors) if (!d.open && d.k === 'crack' && overlap({ x: s.x - 8, y: s.y - 8, w: 16, h: 16 }, { x: d.x * T, y: d.y * T, w: d.w * T, h: d.h * T })) openDoor(d);
    }
    if (s.floor) { const ahead = World.at(tx, Math.floor((s.y + s.r + 4) / T)); if (![1, 2, 6].includes(ahead) || World.solid(tx, ty)) s.life = 0; if (Math.random() < 0.3) part(s.x, s.y + 8, { vy: -90, c: s.c, life: 0.3 }); }
    else if (s.y > 0 && World.solid(tx, ty)) {
      if (s.bounce && (s.floorBounce || s.life > 0.05)) { s.y -= s.vy * q; if (World.solid(Math.floor(s.x / T), Math.floor(s.y / T))) { s.x -= s.vx * q * 2; s.vx *= -0.8; } else { s.vy *= -s.bounce; if (!s.floorBounce) s.vx *= 0.6; } }
      else s.life = 0;
    }
    if (s.hostile && !s.dead && !h.dead) { const b = h.hurtBox(), nx = clamp(s.x, b.x, b.x + b.w), ny = clamp(s.y, b.y, b.y + b.h); if (Math.hypot(nx - s.x, ny - s.y) < s.r * 0.85 && h.hurt(1, sgn(h.cx - s.x)) && !s.floor) s.life = 0; }
    if (s.life <= 0 || s.dead) { s.dead = true; if (s.boom) { Snd.play('boom'); shake(5); ring(s.x, s.y, s.boom, '#ffb45a'); burst(s.x, s.y, 18, ['#ff8a2a', '#ffe08a', '#5a4a40'], 240); if (Math.hypot(h.cx - s.x, h.cy - s.y) < s.boom) h.hurt(1, sgn(h.cx - s.x)); } else burst(s.x, s.y, 5, s.c, 100); }
  }
  G.shots = G.shots.filter(s => !s.dead);
}
function stepZones(dt, h) {
  const q = dt * D().espd;
  for (const z of G.zones) {
    z.t += q; if (z.on) { if (z.on.gone) { z.t = 99; continue; } if (z.k === 'jab') { z.x = z.on.face > 0 ? z.on.cx + z.ox : z.on.cx - z.ox - z.w; z.y = z.on.y + z.oy; } }
    if (z.t < z.warn || z.t > z.warn + z.act) continue;
    if (z.k === 'beam') { const k = (z.t - z.warn) / z.act, a = z.a = lerp(z.a0, z.a1, k), dx = h.cx - z.on.cx, dy = h.cy - z.on.cy, al = dx * Math.cos(a) + dy * Math.sin(a), ac = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)); if (al > 0 && ac < z.wd + 5) h.hurt(1, sgn(h.cx - z.on.cx)); }
    else if (overlap(z, h.hurtBox())) h.hurt(1, z.on ? z.on.face : 0);
  }
  G.zones = G.zones.filter(z => z.t < z.warn + z.act + 0.12);
}
function stepDrops(dt, h) {
  for (const d of G.drops) {
    d.t += dt; const dx = h.cx - d.x, dy = h.cy - d.y, m = Math.hypot(dx, dy), mag = d.heart ? 40 : has('magpie') ? 400 : 90;
    if (d.t > 0.45 && m < mag) { d.vx = approach(d.vx, dx / m * 430, 2600 * dt); d.vy = approach(d.vy, dy / m * 430, 2600 * dt); d.x += d.vx * dt; d.y += d.vy * dt; }
    else { d.vy = Math.min(500, d.vy + 1000 * dt); const vy = d.vy; World.move(d, d.vx * dt, d.vy * dt, {}); if (d.hitX) d.vx *= -0.5; if (d.ground) { d.vy = vy > 90 ? -vy * 0.4 : 0; d.vx *= 1 - 5 * dt; } }
    if (d.t > 0.3 && m < 24) { d.dead = true; if (d.heart) { h.hp = Math.min(maxHearts(), h.hp + 1); Snd.play('heal'); } else { S.glims += d.v * (has('magpie') ? 1.5 : 1) | 0 || 1; Snd.play('glim'); G.glimT = 1; } }
  }
  G.drops = G.drops.filter(d => !d.dead);
}
function stepParts(dt) {
  for (const p of G.parts) { p.t += dt; p.vy += p.g * dt; if (p.drag) { p.vx *= 1 - p.drag * dt; p.vy *= 1 - p.drag * dt; } p.x += p.vx * dt; p.y += p.vy * dt; }
  G.parts = G.parts.filter(p => p.t < p.life); for (const r of G.rings) r.t += dt; G.rings = G.rings.filter(r => r.t < r.life);
}
function drawShots(g) {
  for (const s of G.shots) {
    glow(g, s.x, s.y, s.r * 3.4, s.c, 0.7); g.save(); g.translate(s.x, s.y);
    if (s.k === 'spark') { g.scale(sgn(s.vx), 1); g.rotate(Math.PI / 2); flame(g, 0, 4, 15, G.t); }
    else if (s.k === 'cold') { g.rotate(Math.atan2(s.vy, s.vx) + Math.PI / 2); flame(g, 0, 4, 12, G.t, '#4a9aff', '#e8f8ff'); }
    else if (s.k === 'wave') { g.scale(sgn(s.vx), 1); g.fillStyle = s.c; g.beginPath(); g.moveTo(-16, 13); g.quadraticCurveTo(-4, 4, 4, -17); g.quadraticCurveTo(16, -2, 10, 13); g.fill(); g.fillStyle = '#fff8e0'; g.beginPath(); g.moveTo(-4, 13); g.quadraticCurveTo(3, 6, 5, -8); g.quadraticCurveTo(11, 3, 7, 13); g.fill(); }
    else if (s.k === 'thorn' || s.k === 'bolt2') { g.rotate(Math.atan2(s.vy, s.vx)); g.fillStyle = s.k === 'thorn' ? '#5a3344' : '#7a5226'; poly(g, -11, -6, 14, 0, -11, 6); g.fillStyle = s.c; poly(g, -7, -2, 14, 0, -7, 3); }
    else if (s.k === 'gear') gear(g, 0, 0, 16, s.rot * sgn(s.vx), '#e0b060', '#5e3a18');
    else if (s.k === 'bomb') { g.fillStyle = '#2a1a10'; circ(g, 0, 0, 9); g.fillStyle = '#c08a40'; g.fillRect(-9, -2, 18, 4); g.fillStyle = Math.sin(s.life * 30) > 0 ? '#ff5a2a' : '#ffe08a'; circ(g, 0, -10, 3.4); }
    else if (s.k === 'petal') { g.rotate(s.rot); g.fillStyle = '#ff9ad8'; oval(g, 0, 0, 10, 4.6); g.fillStyle = '#ffe0f0'; oval(g, 0, 0, 6, 2); }
    else if (s.k === 'icicle') { g.fillStyle = '#8ec4e8'; poly(g, -8, -18, 8, -18, 0, 18); g.fillStyle = '#f0faff'; poly(g, -4, -18, 1, -18, 0, 12); }
    else { g.fillStyle = s.c; circ(g, 0, 0, s.r); g.fillStyle = '#fffaf0'; circ(g, 0, 0, s.r * 0.5); }
    g.restore();
  }
}
function drawZones(g) {
  for (const z of G.zones) {
    const on = z.t >= z.warn, k = on ? clamp(1 - (z.t - z.warn - z.act) / 0.12, 0, 1) : clamp(z.t / z.warn, 0, 1);
    if (z.k === 'jab') { if (z.arc) drawSlash(g, z.on.cx, z.on.cy, z.on.face, 'side', clamp(z.t / 0.24, 0, 1), 1.25, z.arc, false); continue; }
    if (z.k === 'slam') continue;
    if (z.k === 'line') { g.globalAlpha = 0.25 + 0.5 * k; g.fillStyle = '#ffd0e4'; g.fillRect(0, z.y + 3 - 1.5 * k, z.w, 3 * k); g.globalAlpha = 1; continue; }
    if (z.k === 'beam') {
      const a = on ? z.a || z.a0 : z.a0, x = z.on.cx, y = z.on.cy; g.save(); g.translate(x, y); g.rotate(a); g.globalCompositeOperation = 'lighter';
      if (!on) { g.globalAlpha = 0.3 + 0.4 * k; g.fillStyle = '#ffb45a'; g.fillRect(30, -1.5, z.len, 3); } else { g.globalAlpha = k * 0.5; g.fillStyle = '#ffb45a'; g.fillRect(30, -z.wd * 1.7, z.len, z.wd * 3.4); g.globalAlpha = k; g.fillStyle = '#fff4d0'; g.fillRect(30, -z.wd, z.len, z.wd * 2); }
      g.restore(); continue;
    }
    const steam = z.k === 'steam', c = z.c || (steam ? '#ffd8a8' : '#ffe9a0'); g.save(); g.globalCompositeOperation = 'lighter';
    if (!on) { g.globalAlpha = 0.1 + 0.2 * k; g.fillStyle = c; g.fillRect(z.x, z.y, z.w, z.h); g.globalAlpha = 0.7; g.fillRect(z.x + z.w / 2 - z.w / 2 * k, z.y + z.h - 4, z.w * k, 4); if (steam && Math.random() < 0.4) part(z.x + rnd(z.w), z.y + z.h, { vy: -120, c: '#ffe8c8', life: 0.4 }); }
    else { g.globalAlpha = k * 0.45; g.fillStyle = c; g.fillRect(z.x - 6, z.y, z.w + 12, z.h); g.globalAlpha = k * 0.85; g.fillStyle = '#fffaf0'; g.fillRect(z.x + 5, z.y, z.w - 10, z.h); if (Math.random() < 0.5) part(z.x + rnd(z.w), z.y + z.h - rnd(60), { vy: -260, c: '#fff4d8', life: 0.35, r: 4 }); }
    g.restore();
  }
}
function drawDrops(g) {
  for (const d of G.drops) {
    const x = d.x + d.w / 2, y = d.y + d.h / 2;
    if (d.heart) { flame(g, x, y + 5, 11, G.t, '#ff6a4a', '#ffe0a0'); glow(g, x, y, 30, '#ff8a4a', 0.6); continue; }
    const r = d.v > 5 ? 7 : d.v > 1 ? 5.5 : 4; glow(g, x, y, r * 2.8, '#ffd86a', 0.45); g.fillStyle = '#ffd86a'; const w = r * Math.abs(Math.cos(d.t * 4)) * 0.6 + r * 0.4; poly(g, x, y - r, x + w, y, x, y + r, x - w, y); g.fillStyle = '#fff6cc'; poly(g, x, y - r, x + w * 0.4, y, x, y + r * 0.4, x - w * 0.4, y);
  }
}
function drawParts(g) { for (const p of G.parts) { const k = 1 - p.t / p.life; g.globalAlpha = k; g.fillStyle = p.c; circ(g, p.x, p.y, p.r * (0.4 + k * 0.6)); } g.globalAlpha = 1; for (const r of G.rings) { const k = r.t / r.life; g.globalAlpha = 1 - k; g.strokeStyle = r.c; g.lineWidth = 5 * (1 - k) + 0.5; g.beginPath(); g.arc(r.x, r.y, r.r * ease(k), 0, TAU); g.stroke(); } g.globalAlpha = 1; }
