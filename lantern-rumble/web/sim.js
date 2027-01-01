'use strict';
// The rules of a match. Nothing here draws or makes sound: it only pushes events, so tools/play.js can run it alone.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./data.js'));
const R = 0.38, clamp = (v, a, b) => v < a ? a : v > b ? b : v, hyp = Math.hypot;
class Match {
  constructor(o) {
    this.mode = o.mode; this.rule = MODES[o.mode]; this.def = MBY[o.map]; Object.assign(this, readMap(this.def)); this.seed = o.seed || 1; this.skill = o.skill ?? 0.5; this.dmgScale = o.dmgScale || 1;
    this.time = 0; this.left = this.rule.time; this.score = [0, 0]; this.over = false; this.overtime = false; this.result = null; this.ev = []; this.shots = []; this.zones = []; this.later = []; this.jars = []; this.ents = []; this.boxes = []; this.version = 0; this.flows = new Map(); this.wait = 3;
    this.fighters = o.roster.map((r, i) => {
      const d = FBY[r.f], k = 1 + 0.06 * ((r.level || 1) - 1), team = r.team, list = this.mode === 'last' ? this.solo : this.starts[team], n = this.mode === 'last' ? i : o.roster.slice(0, i).filter(q => q.team === team).length, s = list[n % list.length];
      return { kind: 'f', i, def: d, team, name: r.name, level: r.level || 1, player: !!r.player, outfit: r.outfit || 0, start: s, x: s[0], z: s[1], px: s[0], pz: s[1], r: R, dir: Math.atan2(this.H / 2 - s[1], this.W / 2 - s[0]) * (this.mode === 'last' ? 1 : 0) + (this.mode !== 'last' && team ? Math.PI : 0), mult: k, base: d.hp * k, maxHp: d.hp * k, hp: d.hp * k, ammo: 3, sup: 0, cool: 0, stun: 0, slow: 0, fast: 0, shown: 0, safe: 0, quiet: 9, healT: 0, kx: 0, kz: 0, dead: 0, out: false, jars: 0, moving: 0, ctl: { mx: 0, mz: 0, fire: null, sup: null }, st: { dmg: 0, ko: 0, down: 0, heal: 0, score: 0, sup: 0, box: 0 }, bot: null };
    });
    this.ents.push(...this.fighters);
    if (this.mode === 'last') { for (const [x, z] of this.boxes_()) { const b = { kind: 'b', x, z, px: x, pz: z, r: 0.55, team: -1, hp: 3600, maxHp: 3600, dead: 0 }; this.boxes.push(b); this.ents.push(b); } this.light = 24; this.alive = this.fighters.length; }
    if (this.mode === 'run') this.lamp = { x: (this.W - 1) / 2, z: (this.H - 1) / 2, by: null, idle: 0, lock: 6, home: true };
    if (this.mode === 'feast') this.cart = { x: this.path[0][0], z: this.path[0][1], leg: 0, back: this.rnd() < 0.5, near: [0, 0], owner: -1 };
  }
  boxes_() { return readMap(this.def).boxes; }
  rnd() { this.seed = (this.seed + 0x6D2B79F5) | 0; let t = Math.imul(this.seed ^ this.seed >>> 15, 1 | this.seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  at(x, z) { const i = Math.round(x), j = Math.round(z); return i < 0 || j < 0 || i >= this.W || j >= this.H ? '#' : this.t[j * this.W + i]; }
  solid(x, z) { const c = this.at(x, z); return c === '#' || c === 'x' || c === 'b'; }
  shut(x, z) { const c = this.at(x, z); return c === '#' || c === 'x' || c === 'b' || c === 'w'; }
  set(x, z, c) { this.t[z * this.W + x] = c; this.version++; this.flows.clear(); }
  smash(x, z, r) { for (let j = Math.round(z - r); j <= Math.round(z + r); j++) for (let i = Math.round(x - r); i <= Math.round(x + r); i++) if (i >= 0 && j >= 0 && i < this.W && j < this.H && hyp(i - x, j - z) <= r + 0.35 && this.at(i, j) === 'x') { this.set(i, j, '.'); this.ev.push({ e: 'smash', x: i, z: j }); } }
  sight(ax, az, bx, bz, walk) { const d = hyp(bx - ax, bz - az), n = Math.ceil(d / 0.25), nx = d ? -(bz - az) / d * 0.3 : 0, nz = d ? (bx - ax) / d * 0.3 : 0; for (let i = 1; i < n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n; if (walk ? this.shut(x, z) || this.shut(x + nx, z + nz) || this.shut(x - nx, z - nz) : this.solid(x, z)) return false; } return true; }
  free(x, z) { x = clamp(x, 0, this.W - 1); z = clamp(z, 0, this.H - 1); if (!this.shut(x, z)) return [x, z]; let best = null, bd = 1e9; for (let j = 0; j < this.H; j++) for (let i = 0; i < this.W; i++) if (!this.shut(i, j)) { const d = hyp(i - x, j - z); if (d < bd) { bd = d; best = [i, j]; } } return best; }
  // Pushes a circle out of anything it can't stand in.
  push(e, r, wet) {
    e.x = clamp(e.x, -0.5 + r, this.W - 0.5 - r); e.z = clamp(e.z, -0.5 + r, this.H - 0.5 - r); let hit = null;
    for (let n = 0; n < 2; n++) for (let j = Math.round(e.z) - 1; j <= Math.round(e.z) + 1; j++) for (let i = Math.round(e.x) - 1; i <= Math.round(e.x) + 1; i++) {
      if (i < 0 || j < 0 || i >= this.W || j >= this.H || !(wet ? this.solid(i, j) : this.shut(i, j))) continue;
      const cx = clamp(e.x, i - 0.5, i + 0.5), cz = clamp(e.z, j - 0.5, j + 0.5), dx = e.x - cx, dz = e.z - cz, d = hyp(dx, dz);
      if (d >= r) continue; if (d > 1e-6) { e.x = cx + dx / d * r; e.z = cz + dz / d * r; hit = [dx / d, dz / d]; continue; }
      const sides = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => !(wet ? this.solid(i + a, j + b) : this.shut(i + a, j + b))).map(([a, b]) => ({ a, b, d: (a ? 0.5 - a * (e.x - i) : 0.5 - b * (e.z - j)) })).sort((p, q) => p.d - q.d)[0];
      if (sides) { if (sides.a) e.x = i + sides.a * (0.5 + r); else e.z = j + sides.b * (0.5 + r); hit = [sides.a, sides.b]; }
    }
    return hit;
  }
  live(e) { return !e.dead && !e.out && e.hp > 0; }
  foes(team, fn) { for (const e of this.ents) if (e.team !== team && this.live(e) && !e.air) fn(e); }
  hidden(f, team) { // can this crew see that fighter?
    if (f.kind !== 'f' || f.team === team || f.shown > 0 || this.at(f.x, f.z) !== 'g' || (this.lamp && this.lamp.by === f)) return false;
    for (const a of this.ents) if (a.team === team && a.kind === 'f' && this.live(a) && hyp(a.x - f.x, a.z - f.z) < 2.1) return false; return true;
  }
  hurt(e, amt, src, o = {}) {
    if (!this.live(e) || e.air || this.over) return; if (e.safe > 0) { this.ev.push({ e: 'block', x: e.x, z: e.z }); return; }
    if (src) amt *= src.mult * (src.jars ? 1 + 0.09 * src.jars : 1); amt = Math.round(amt * this.dmgScale); if (e.roll) amt = Math.round(amt * 0.5);
    const real = Math.min(amt, e.hp); e.hp -= amt; e.quiet = 0; if (e.kind === 'f') e.shown = Math.max(e.shown, 0.7);
    if (src && src.kind === 'f') { if (e.kind !== 'b') src.st.dmg += real; if (!o.noCharge) src.sup = Math.min(1, src.sup + real / src.mult / src.def.need * (e.kind === 'b' ? 0.5 : 1)); }
    this.ev.push({ e: 'hurt', t: e, amt, src, soft: o.soft }); if (e.hp <= 0) this.fall(e, src);
  }
  heal(e, amt, src) { if (!this.live(e) || e.kind === 'b') return; const real = Math.min(Math.round(amt), e.maxHp - e.hp); if (real < 1) return; e.hp += real; if (src && src !== e) { src.st.heal += real; src.sup = Math.min(1, src.sup + real / src.def.need * 0.7); } this.ev.push({ e: 'heal', t: e, amt: real, src }); }
  fall(e, src) {
    e.hp = 0; this.ev.push({ e: 'fall', t: e, src });
    if (e.kind === 'b') { e.dead = 1e9; this.set(Math.round(e.x), Math.round(e.z), '.'); this.jars.push({ x: e.x, z: e.z, t: 0 }); if (src) src.st.box++; return; }
    if (e.kind === 't') { e.dead = 1e9; return; }
    e.st.down++; if (src && src.kind === 'f' && src !== e) src.st.ko++; e.roll = e.dash = null; e.ctl.fire = e.ctl.sup = null;
    if (this.lamp && this.lamp.by === e) this.drop();
    if (this.mode === 'last') { e.out = true; e.place = this.alive--; const n = Math.min(5, 1 + Math.floor(e.jars / 2)); for (let i = 0; i < n; i++) { const a = i / n * 6.28, p = this.free(e.x + Math.cos(a) * 0.7 * (n > 1), e.z + Math.sin(a) * 0.7 * (n > 1)); this.jars.push({ x: p[0], z: p[1], t: 0 }); } }
    else e.dead = 4;
  }
  drop() { const l = this.lamp, p = this.free(l.by.x, l.by.z); l.x = p[0]; l.z = p[1]; l.by = null; l.idle = 0; l.lock = 0.5; this.ev.push({ e: 'drop', x: l.x, z: l.z }); }
  shoot(o) { const s = { r: 0.24, hit: new Set(), t: 0, px: o.x, pz: o.z, ...o }; this.shots.push(s); this.ev.push({ e: 'shot', s }); return s; }
  after(t, fn) { this.later.push({ t, fn }); }
  // Auto aim. Picks a rival this move can really reach, and aims at where they will be when it lands.
  // hint is a direction to lean towards, cone (if given) is how far from it a rival may be.
  lock(f, sup, hint, cone) {
    const q = sup ? f.def.sup : f.def.atk, over = ['pot', 'rain', 'leap', 'swap', 'finale', 'toll', 'boil', 'cart'].includes(q.kind), ha = hint ? Math.atan2(hint.z, hint.x) : 0, reach = { wave: q.range + 0.3, dash: q.range + 1.4, whip: q.range + 0.2, pot: q.range + 1, rain: q.range + 1.5, leap: q.range + 1, swap: q.range + 1, toll: q.r, boil: q.r, cart: 6 }[q.kind] || q.range - 0.2; let b = null, bs = 1e9;
    this.foes(f.team, e => {
      const dx = e.x - f.x, dz = e.z - f.z, d = hyp(dx, dz); if (d > reach || this.hidden(e, f.team) || e.safe > 0.4) return; if (!over && e.kind !== 'b' && !this.sight(f.x, f.z, e.x, e.z)) return;
      const off = hint ? Math.abs(Math.atan2(Math.sin(Math.atan2(dz, dx) - ha), Math.cos(Math.atan2(dz, dx) - ha))) : 0; if (cone && off > cone) return;
      const v = d + off * (cone ? 6 : 1.2) + (e.kind === 'b' ? 4 : 0) - (1 - e.hp / e.maxHp) * 0.8 - (this.lamp && this.lamp.by === e ? 2.5 : 0); if (v < bs) { bs = v; b = e; }
    });
    if (!b) return null; const fixed = { pot: q.speed, rain: 0.55, swap: 0.32, wave: 0.1, whip: 0.08, dash: 0.15, finale: 0.4, cart: 0, toll: 0, boil: 0 }[q.kind], sp = q.kind === 'roll' ? 13 : q.speed, vx = b.vx || 0, vz = b.vz || 0; let t = fixed ?? 0, x = b.x, z = b.z;
    for (let i = 0; i < 3; i++) { if (fixed === undefined) { const d = hyp(x - f.x, z - f.z); t = q.kind === 'leap' ? 0.35 + d * 0.05 : Math.max(0, d - 0.45) / sp; } x = b.x + vx * t * 0.6; z = b.z + vz * t * 0.6; }
    if (this.shut(x, z) || (!over && !this.sight(f.x, f.z, x, z))) { x = b.x; z = b.z; } return { x: x - f.x, z: z - f.z, d: hyp(x - f.x, z - f.z), e: b };
  }
  // Turns an auto attack into a direction, at the moment it is made.
  resolve(f, sup, s) {
    const q = sup ? f.def.sup : f.def.atk, ahead = s.x === undefined ? { x: Math.cos(f.dir), z: Math.sin(f.dir), d: (q.range || 4) * 0.75 } : { x: s.x, z: s.z, d: s.d };
    if (!sup && this.lamp && this.lamp.by === f) { // pass to a friend who is closer to home, or else throw it that way
      const h = this.shrines[f.team], mine = hyp(h[0] - f.x, h[1] - f.z); let to = null, td = mine - 0.5; for (const e of this.fighters) if (e !== f && e.team === f.team && this.live(e) && !e.air) { const d = hyp(e.x - f.x, e.z - f.z), k = hyp(h[0] - e.x, h[1] - e.z); if (d > 1.5 && d < 5.5 && k < td) { td = k; to = e; } }
      const x = (to ? to.x : h[0]) - f.x, z = (to ? to.z : h[1]) - f.z; return { x, z, d: hyp(x, z) };
    }
    const t = this.lock(f, sup, s.x === undefined ? null : s); if (t) return q.kind === 'cart' ? { ...t, d: Math.min(t.d, 2) } : t; if (s.x !== undefined) return ahead;
    let b = null, bd = 13; this.foes(f.team, e => { const d = hyp(e.x - f.x, e.z - f.z); if (e.kind !== 'b' && d < bd && !this.hidden(e, f.team)) { bd = d; b = e; } }); return b ? { x: b.x - f.x, z: b.z - f.z, d: bd } : ahead;
  }
  attack(f, x, z, d) {
    if (f.cool > 0 || (f.ammo < 1 && !(this.lamp && this.lamp.by === f)) || f.stun > 0 || f.air || f.roll || f.dash) return false; const n = hyp(x, z) || 1, dx = x / n, dz = z / n, a = f.def.atk; f.dir = Math.atan2(dz, dx); f.shown = 1.1; f.safe = 0; f.cool = 0.34; f.quiet = Math.min(f.quiet, 1.5);
    if (this.lamp && this.lamp.by === f) { const l = this.lamp, k = clamp(d || 4, 1.5, 5); f.cool = 0.6; l.by = null; l.fly = { x0: f.x, z0: f.z, t: 0, T: 0.25 + k * 0.07 }; const p = this.free(f.x + dx * k, f.z + dz * k); l.fly.x1 = p[0]; l.fly.z1 = p[1]; l.lock = 0.15; l.from = f; this.ev.push({ e: 'toss', x: f.x, z: f.z }); return true; }
    f.ammo -= 1; this.ev.push({ e: 'attack', f, kind: a.kind }); const x0 = f.x + dx * 0.45, z0 = f.z + dz * 0.45, own = f, team = f.team;
    switch (a.kind) {
      case 'kite': this.shoot({ kind: 'kite', x: x0, z: z0, dx, dz, sp: a.speed, left: a.range, dmg: a.dmg, own, team, pierce: true, r: 0.36 }); break;
      case 'rocket': this.shoot({ kind: 'rocket', x: x0, z: z0, dx, dz, sp: a.speed, left: a.range, dmg: a.dmg, own, team }); break;
      case 'drum': this.shoot({ kind: 'drum', x: x0, z: z0, dx, dz, sp: a.speed, left: a.range, dmg: a.dmg, own, team, r: 0.34, bounce: 0 }); break;
      case 'steam': f.jet = { n: 6, t: 0, dx, dz }; break;
      case 'pot': this.lob(f, 'pot', dx, dz, clamp(d || a.range, 1, a.range), a.speed, (px, pz) => { this.blast(px, pz, a.r, a.dmg, f); this.zones.push({ kind: 'ink', x: px, z: pz, r: a.r, t: 2.4, dps: a.dps, tick: 0.3, own, team }); }); break;
      case 'wave': this.after(0.1, () => { if (!this.live(f)) return; this.ev.push({ e: 'wave', f, dir: Math.atan2(dz, dx) }); this.foes(team, e => { const ex = e.x - f.x, ez = e.z - f.z, ed = hyp(ex, ez); if (ed > a.range + e.r) return; const an = Math.abs(Math.atan2(ex * dz - ez * dx, ex * dx + ez * dz)); if ((an < a.angle || ed < 0.8) && this.sight(f.x, f.z, e.x, e.z) | (e.kind === 'b')) this.hurt(e, a.dmg, f); }); }); break;
      case 'dash': f.dash = { dx, dz, t: 0.15, sp: a.range / 0.15 }; break;
      case 'whip': this.after(0.08, () => { if (!this.live(f)) return; let L = a.range; for (let q = 0.4; q < a.range; q += 0.2) if (this.solid(f.x + dx * q, f.z + dz * q)) { L = q; break; } this.ev.push({ e: 'whip', f, dx, dz, L }); this.foes(team, e => { const ex = e.x - f.x, ez = e.z - f.z, al = ex * dx + ez * dz, si = Math.abs(ex * dz - ez * dx); if (al > -0.2 && al < L + e.r && si < 0.32 + e.r) { this.hurt(e, a.dmg, f); if (e.kind === 'f' && al > 1.6) this.knock(e, -dx, -dz, a.pull); } }); }); break;
    }
    return true;
  }
  lob(f, kind, dx, dz, d, T, land) { const x1 = clamp(f.x + dx * d, -0.4, this.W - 0.6), z1 = clamp(f.z + dz * d, -0.4, this.H - 0.6); this.ev.push({ e: 'lob', kind, x0: f.x, z0: f.z, x1, z1, T, team: f.team, own: f }); this.after(T, () => land(x1, z1)); }
  knock(e, dx, dz, d) { if (e.kind !== 'f' || e.safe > 0 || e.roll) return; e.kx = dx * d * 7; e.kz = dz * d * 7; }
  blast(x, z, r, dmg, src, o = {}) { this.foes(src.team, e => { const d = hyp(e.x - x, e.z - z); if (d < r + e.r) { this.hurt(e, dmg, src, o); if (o.push && this.live(e)) this.knock(e, (e.x - x) / (d || 1), (e.z - z) / (d || 1), o.push); if (o.stun && e.kind === 'f' && this.live(e) && !(e.safe > 0)) { e.stun = o.stun; e.dash = e.jet = null; } } }); this.ev.push({ e: 'blast', x, z, r, kind: o.kind || 'pot', team: src.team }); }
  leap(f, x, z, T, kind, land) { if (this.lamp && this.lamp.by === f) this.drop(); const p = this.free(x, z); f.air = { x0: f.x, z0: f.z, x1: p[0], z1: p[1], t: 0, T, kind, land }; f.jet = f.dash = null; }
  special(f, x, z, d) {
    if (f.sup < 1 || f.stun > 0 || f.air || f.roll || f.dash) return false; const n = hyp(x, z) || 1, dx = x / n, dz = z / n, s = f.def.sup; f.sup = 0; f.st.sup++; f.dir = Math.atan2(dz, dx); f.shown = 1.2; f.safe = 0; f.cool = 0.4; d = clamp(d ?? s.range, 0.5, s.range || 1);
    this.ev.push({ e: 'super', f, kind: s.kind }); const nc = { noCharge: true };
    switch (s.kind) {
      case 'leap': this.leap(f, f.x + dx * d, f.z + dz * d, 0.35 + d * 0.05, 'leap', () => this.blast(f.x, f.z, s.r, s.dmg, f, { ...nc, push: 2.6, kind: 'gust' })); break;
      case 'swap': this.leap(f, f.x + dx * d, f.z + dz * d, 0.32, 'swap', () => { f.ammo = 3; this.blast(f.x, f.z, s.r, s.dmg, f, { ...nc, kind: 'slash' }); }); break;
      case 'toll': this.blast(f.x, f.z, s.r, s.dmg, f, { ...nc, stun: s.stun, kind: 'toll' }); break;
      case 'boil': this.blast(f.x, f.z, s.r, s.dmg, f, { ...nc, kind: 'boil' }); for (const e of this.ents) if (e.kind === 'f' && e.team === f.team && this.live(e) && hyp(e.x - f.x, e.z - f.z) < s.r + 0.4) { this.heal(e, s.heal * f.mult); e.fast = 3; } break;
      case 'finale': { const x0 = f.x, z0 = f.z, got = new Map(); for (let i = 0; i < 8; i++) this.after(0.16 + i * 0.11, () => { const q = 1.7 + i * 1.25, bx = x0 + dx * q, bz = z0 + dz * q; this.smash(bx, bz, 1); this.foes(f.team, e => { if (hyp(e.x - bx, e.z - bz) < s.r + e.r && (got.get(e) || 0) < 2) { got.set(e, (got.get(e) || 0) + 1); this.hurt(e, s.dmg, f, nc); } }); this.ev.push({ e: 'blast', x: bx, z: bz, r: s.r, kind: 'finale', team: f.team, n: i }); }); break; }
      case 'rain': this.lob(f, 'cloud', dx, dz, d, 0.55, (px, pz) => this.zones.push({ kind: 'rain', x: px, z: pz, r: s.r, t: 5, dps: s.dps, tick: 0.2, own: f, team: f.team, nc: true })); break;
      case 'roll': if (this.lamp && this.lamp.by === f) this.drop(); f.roll = { dx, dz, left: s.range, hit: new Set() }; break;
      case 'cart': { const p = this.free(f.x + dx * d, f.z + dz * d); for (const e of this.ents) if (e.kind === 't' && e.own === f && this.live(e)) this.fall(e, null); const t = { kind: 't', x: p[0], z: p[1], px: p[0], pz: p[1], r: 0.5, own: f, team: f.team, hp: s.hp * f.mult, maxHp: s.hp * f.mult, cool: 0.7, dead: 0, dir: f.dir }; this.ents.push(t); this.ev.push({ e: 'cart', t }); break; }
    }
    return true;
  }
  step(dt) {
    if (this.over) return; if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) this.ev.push({ e: 'go' }); return; }
    this.time += dt; this.left -= dt;
    for (const l of this.later) l.t -= dt; const due = this.later.filter(l => l.t <= 0); if (due.length) { this.later = this.later.filter(l => l.t > 0); for (const l of due) l.fn(); }
    const fs = this.fighters, odd = (this.beat = (this.beat || 0) + 1) & 1; for (let i = 0; i < fs.length; i++) this.fighter(fs[odd ? i : fs.length - 1 - i], dt); // nobody always goes first
    for (const e of this.ents) if (e.kind === 't' && this.live(e)) { e.cool -= dt; this.hurtOver(e, dt); if (e.cool <= 0) { let b = null, bd = 6.2; this.foes(e.team, q => { const d = hyp(q.x - e.x, q.z - e.z); if (q.kind !== 'b' && d < bd && !this.hidden(q, e.team) && this.sight(e.x, e.z, q.x, q.z)) { bd = d; b = q; } }); if (b) { e.cool = 0.95; const dx = (b.x - e.x) / bd, dz = (b.z - e.z) / bd; e.dir = Math.atan2(dz, dx); this.shoot({ kind: 'bun', x: e.x + dx * 0.5, z: e.z + dz * 0.5, dx, dz, sp: 11, left: 6.4, dmg: e.own.def.sup.dmg, own: e.own, team: e.team, nc: true }); } else e.cool = 0.15; } }
    if (this.ents.some(e => e.kind === 't' && e.dead)) this.ents = this.ents.filter(e => e.kind !== 't' || !e.dead);
    this.spread(); this.moveShots(dt); this.tickZones(dt); this['mode_' + this.mode](dt);
  }
  hurtOver(e, dt) { e.hp -= e.maxHp * 0.03 * dt; if (e.hp <= 0) this.fall(e, null); }
  spread() { const a = this.fighters; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) { const p = a[i], q = a[j]; if (!this.live(p) || !this.live(q) || p.air || q.air || p.roll || q.roll) continue; const dx = q.x - p.x, dz = q.z - p.z, d = hyp(dx, dz); if (d < 0.7 && d > 1e-4) { const k = (0.7 - d) / 2 / d; p.x -= dx * k; p.z -= dz * k; q.x += dx * k; q.z += dz * k; this.push(p, R); this.push(q, R); } } }
  fighter(f, dt) {
    f.px = f.x; f.pz = f.z; if (f.out) return;
    if (f.dead > 0) { f.dead -= dt; if (f.dead <= 0) { f.dead = 0; Object.assign(f, { x: f.start[0], z: f.start[1], px: f.start[0], pz: f.start[1], hp: f.maxHp, ammo: 3, stun: 0, slow: 0, fast: 0, kx: 0, kz: 0, safe: 2.5, air: null, roll: null, dash: null, jet: null, quiet: 9 }); f.dir = f.team ? Math.PI : 0; this.ev.push({ e: 'back', f }); } return; }
    for (const k of ['cool', 'stun', 'slow', 'fast', 'shown', 'safe']) if (f[k] > 0) f[k] = Math.max(0, f[k] - dt);
    if (f.ammo < 3) f.ammo = Math.min(3, f.ammo + dt / f.def.reload); f.sup = Math.min(1, f.sup + dt * 0.008); f.quiet += dt;
    if (f.quiet > 3 && f.hp < f.maxHp) { f.healT += dt; if (f.healT >= 1) { f.healT = 0; this.heal(f, f.maxHp * 0.14, f); } } else f.healT = 0.6;
    if (!f.player || f.auto) botThink(this, f, dt); const c = f.ctl;
    if (f.air) { const a = f.air; a.t += dt; const k = Math.min(1, a.t / a.T); f.x = a.x0 + (a.x1 - a.x0) * k; f.z = a.z0 + (a.z1 - a.z0) * k; if (k >= 1) { f.air = null; const p = this.free(f.x, f.z); f.x = p[0]; f.z = p[1]; a.land(); } c.fire = c.sup = null; return; }
    if (f.stun > 0) { c.fire = c.sup = null; }
    if (c.sup) { const s = c.sup, q = s.auto ? this.resolve(f, true, s) : s; c.sup = null; this.special(f, q.x, q.z, q.d); } if (c.fire) { const s = c.fire, q = s.auto && f.cool <= 0 ? this.resolve(f, false, s) : s; c.fire = null; if (!this.attack(f, q.x, q.z, q.d) && f.cool > 0 && f.cool < (f.player ? 0.36 : 0.2) && f.ammo >= 1) c.fire = s; }
    if (f.air) return;
    if (f.roll) { const o = f.roll, sp = 13 * dt; f.x += o.dx * sp; f.z += o.dz * sp; o.left -= sp; f.dir = Math.atan2(o.dz, o.dx); this.smash(f.x + o.dx * 0.6, f.z + o.dz * 0.6, 0.7); const h = this.push(f, 0.45, true); if (h && o.dx * h[0] + o.dz * h[1] < -0.3) { const k = 2 * (o.dx * h[0] + o.dz * h[1]); o.dx -= k * h[0]; o.dz -= k * h[1]; this.ev.push({ e: 'bounce', x: f.x, z: f.z }); } else { const bx = f.x <= -0.04 || f.x >= this.W - 0.96, bz = f.z <= -0.04 || f.z >= this.H - 0.96; if (bx && (f.x < 1 ? o.dx < 0 : o.dx > 0)) o.dx *= -1; if (bz && (f.z < 1 ? o.dz < 0 : o.dz > 0)) o.dz *= -1; }
      this.foes(f.team, e => { if (!o.hit.has(e) && hyp(e.x - f.x, e.z - f.z) < 0.85 + e.r) { o.hit.add(e); this.hurt(e, f.def.sup.dmg, f, { noCharge: true }); const s = Math.sign((e.x - f.x) * -o.dz + (e.z - f.z) * o.dx) || 1; this.knock(e, -o.dz * s, o.dx * s, 2); } }); if (o.left <= 0) { f.roll = null; const p = this.free(f.x, f.z); f.x = p[0]; f.z = p[1]; } return; }
    if (f.dash) { const o = f.dash, n = 3; for (let i = 0; i < n; i++) { f.x += o.dx * o.sp * dt / n; f.z += o.dz * o.sp * dt / n; this.push(f, R); } o.t -= dt; if (o.t <= 0) { f.dash = null; this.blast(f.x, f.z, f.def.atk.r, f.def.atk.dmg, f, { kind: 'fan' }); } return; }
    if (f.jet) { const j = f.jet; j.t -= dt; if (j.t <= 0) { j.t = 0.085; const a = Math.atan2(j.dz, j.dx) + (this.rnd() - 0.5) * 0.22; const at = f.def.atk; this.shoot({ kind: 'steam', x: f.x + j.dx * 0.5, z: f.z + j.dz * 0.5, dx: Math.cos(a), dz: Math.sin(a), sp: at.speed, left: at.range, dmg: at.dmg, heal: at.heal, own: f, team: f.team, pierce: true, r: 0.32 }); if (--j.n <= 0) f.jet = null; } }
    let mx = c.mx, mz = c.mz; const m = hyp(mx, mz); if (m > 1) { mx /= m; mz /= m; } let sp = f.def.speed * (f.fast > 0 ? 1.3 : 1) * (f.slow > 0 ? 0.6 : 1) * (this.lamp && this.lamp.by === f ? 0.68 : 1); if (f.stun > 0) sp = 0;
    f.x += (mx * sp + f.kx) * dt; f.z += (mz * sp + f.kz) * dt; const k = Math.exp(-7 * dt); f.kx *= k; f.kz *= k; this.push(f, R); f.moving = sp ? Math.min(1, m) : 0;
    if (m > 0.1 && f.cool <= 0 && !f.jet && f.stun <= 0) f.dir = Math.atan2(mz, mx); f.vx = (f.x - f.px) / dt; f.vz = (f.z - f.pz) / dt;
  }
  moveShots(dt) {
    for (const s of this.shots) {
      s.px = s.x; s.pz = s.z; s.t += dt; let go = s.sp * dt; const n = Math.ceil(go / 0.2); go /= n;
      for (let i = 0; i < n && !s.gone; i++) {
        if (s.home) { const f = s.own; if (!this.live(f)) { s.gone = true; break; } const d = hyp(f.x - s.x, f.z - s.z); if (d < 0.5) { s.gone = true; break; } s.dx = (f.x - s.x) / d; s.dz = (f.z - s.z) / d; }
        s.x += s.dx * go; s.z += s.dz * go; s.left -= go;
        this.foes(s.team, e => { if (s.gone || s.hit.has(e) || hyp(e.x - s.x, e.z - s.z) > s.r + e.r) return; s.hit.add(e); this.hurt(e, s.dmg, s.own, { soft: s.kind === 'steam', noCharge: s.nc }); if (!s.pierce || e.kind === 'b') { if (s.kind === 'kite') this.turn(s); else this.end(s); } });
        if (s.gone) break;
        if (s.heal) for (const e of this.fighters) if (e.team === s.team && e !== s.own && this.live(e) && !s.hit.has(e) && hyp(e.x - s.x, e.z - s.z) < s.r + e.r) { s.hit.add(e); this.heal(e, s.heal * s.own.mult, s.own); }
        if (s.home) continue;
        if (this.solid(s.x, s.z)) {
          if (s.kind === 'kite') { s.x -= s.dx * go; s.z -= s.dz * go; this.turn(s); }
          else if (s.kind === 'drum' && s.bounce < 3) { const ox = s.x - s.dx * go, oz = s.z - s.dz * go, bx = this.solid(s.x, oz), bz = this.solid(ox, s.z); s.x = ox; s.z = oz; if (bx || !bz) s.dx *= -1; if (bz || !bx) s.dz *= -1; s.bounce++; s.dmg *= 1.25; s.hit.clear(); this.ev.push({ e: 'bounce', x: s.x, z: s.z }); }
          else { s.x -= s.dx * go; s.z -= s.dz * go; this.end(s); }
        }
        if (!s.gone && s.left <= 0) { if (s.kind === 'kite') this.turn(s); else this.end(s); }
      }
    }
    if (this.shots.some(s => s.gone)) this.shots = this.shots.filter(s => !s.gone);
  }
  turn(s) { if (!s.home) { s.home = true; s.hit.clear(); this.ev.push({ e: 'turn', x: s.x, z: s.z }); } }
  end(s) { s.gone = true; this.ev.push({ e: 'end', s }); if (s.kind === 'rocket') for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + Math.atan2(s.dz, s.dx) + 0.52; const q = this.shoot({ kind: 'spark', x: s.x, z: s.z, dx: Math.cos(a), dz: Math.sin(a), sp: 9, left: 1.7, dmg: s.own.def.atk.spark, own: s.own, team: s.team, r: 0.16 }); for (const h of s.hit) q.hit.add(h); } }
  tickZones(dt) {
    for (const z of this.zones) { z.t -= dt; z.tick -= dt; const hit = z.tick <= 0; if (hit) z.tick += 0.5; this.foes(z.team, e => { if (hyp(e.x - z.x, e.z - z.z) < z.r + e.r * 0.5) { if (e.kind === 'f') e.slow = Math.max(e.slow, 0.15); if (hit) this.hurt(e, z.dps * 0.5, z.own, { soft: true, noCharge: z.nc }); } }); }
    if (this.zones.some(z => z.t <= 0)) this.zones = this.zones.filter(z => z.t > 0);
  }
  finish(winner) { if (this.over) return; this.over = true; this.result = winner; this.ev.push({ e: 'over', winner }); }
  clock() { if (this.left > 0 || this.overtime) { if (this.overtime && this.left <= 0) { this.finish(this.score[0] === this.score[1] ? -1 : this.score[0] > this.score[1] ? 0 : 1); } return; } if (Math.floor(this.score[0]) !== Math.floor(this.score[1])) return this.finish(this.score[0] > this.score[1] ? 0 : 1); this.overtime = true; this.left = 45; this.ev.push({ e: 'overtime' }); }
  mode_run(dt) {
    const l = this.lamp; if (l.lock > 0 && (l.lock -= dt) <= 0 && l.home) this.ev.push({ e: 'lit', x: l.x, z: l.z });
    if (l.by) { const f = l.by; l.x = f.x; l.z = f.z; const s = this.shrines[f.team]; if (hyp(f.x - s[0], f.z - s[1]) < 1.45) { this.score[f.team]++; f.st.score++; l.by = null; this.ev.push({ e: 'score', team: f.team, f, x: s[0], z: s[1] }); Object.assign(l, { x: (this.W - 1) / 2, z: (this.H - 1) / 2, home: true, lock: 6, idle: 0 }); if (this.score[f.team] >= this.rule.goal || this.overtime) return this.finish(f.team); } }
    else if (l.fly) { const y = l.fly; y.t += dt; const k = Math.min(1, y.t / y.T); l.x = y.x0 + (y.x1 - y.x0) * k; l.z = y.z0 + (y.z1 - y.z0) * k; if (k >= 1) l.fly = null; }
    else { if (!l.home) { l.idle += dt; if (l.idle > 10) { Object.assign(l, { x: (this.W - 1) / 2, z: (this.H - 1) / 2, home: true, idle: 0 }); this.ev.push({ e: 'reset', x: l.x, z: l.z }); } } }
    if (!l.by && l.lock <= 0) for (const f of this.fighters) if (this.live(f) && !f.air && !f.roll && f.stun <= 0 && !(l.fly && l.from === f) && !(l.from === f && f.cool > 0) && hyp(f.x - l.x, f.z - l.z) < 0.85) { l.by = f; l.fly = null; l.home = false; l.idle = 0; f.shown = 1; this.ev.push({ e: 'grab', f }); break; }
    this.clock();
  }
  mode_feast(dt) {
    const c = this.cart, P = this.path, n = P.length, to = P[(c.leg + (c.back ? n - 1 : 1)) % n], dx = to[0] - c.x, dz = to[1] - c.z, d = hyp(dx, dz), sp = 0.85 * dt; c.px = c.x; c.pz = c.z; if (d <= sp) { c.x = to[0]; c.z = to[1]; c.leg = (c.leg + (c.back ? n - 1 : 1)) % n; } else { c.x += dx / d * sp; c.z += dz / d * sp; c.dir = Math.atan2(dz, dx); }
    c.near = [0, 0]; for (const f of this.fighters) if (this.live(f) && !f.air) { const q = hyp(f.x - c.x, f.z - c.z); if (q < 3) c.near[f.team]++; if (q < 0.95 && q > 1e-3) { f.x = c.x + (f.x - c.x) / q * 0.95; f.z = c.z + (f.z - c.z) / q * 0.95; this.push(f, R); } }
    const o = c.near[0] === c.near[1] ? -1 : c.near[0] > c.near[1] ? 0 : 1; if (o !== c.owner) { c.owner = o; this.ev.push({ e: 'owner', team: o }); }
    if (o >= 0) { this.score[o] = Math.min(100, this.score[o] + dt * (1.5 + 0.5 * Math.abs(c.near[0] - c.near[1]))); if (this.score[o] >= 100 || (this.overtime && Math.floor(this.score[0]) !== Math.floor(this.score[1]))) return this.finish(o); } this.clock();
  }
  mode_last(dt) {
    const t = this.time; this.light = t < 18 ? 24 : t < 95 ? 21 - (t - 18) / 77 * 17.5 : Math.max(0, 3.5 - (t - 95) / 25 * 3.5); this.darkT = (this.darkT || 0) + dt;
    if (this.darkT > 0.5) { this.darkT = 0; for (const f of this.fighters) if (this.live(f) && !f.air && hyp(f.x - (this.W - 1) / 2, f.z - (this.H - 1) / 2) > this.light) this.hurt(f, 170 + t * 3, null, { soft: true }); }
    for (const j of this.jars) { j.t += dt; if (j.t > 0.35) for (const f of this.fighters) if (!j.gone && this.live(f) && !f.air && hyp(f.x - j.x, f.z - j.z) < 0.8) { j.gone = true; f.jars++; const add = f.base * 0.1; f.maxHp += add; f.hp += add; this.ev.push({ e: 'jar', f, x: j.x, z: j.z }); } } this.jars = this.jars.filter(j => !j.gone);
    const a = this.fighters.filter(f => !f.out); if (a.length <= 1) { if (a[0]) a[0].place = 1; this.finish(a[0] ? a[0].team : -1); }
  }
}
if (typeof module !== 'undefined') { globalThis.clamp = clamp; globalThis.hyp = hyp; globalThis.botThink = require('./bots.js').botThink; module.exports = { Match }; }
