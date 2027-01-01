'use strict';
// The rules of the game with no drawing in them, so tools/play.js can run whole games in Node.
if (typeof require !== 'undefined' && typeof TOWERS === 'undefined') Object.assign(globalThis, require('./data.js'));

const ROAD = 0.58, BODY = 0.5, STEP = 1 / 60;
const rngFrom = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// Turns a map's points into even steps along a smooth road, and scatters its trees.
const Lay = (() => {
  const GAP = 0.1, seen = {};
  function road(pts) {
    const P = [pts[0], ...pts, pts[pts.length - 1]], raw = [];
    for (let i = 1; i < P.length - 2; i++) for (let s = 0; s < 40; s++) { const t = s / 40, [a, b, c, d] = [P[i - 1], P[i], P[i + 1], P[i + 2]], f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); raw.push([f(0), f(1)]); }
    raw.push(pts[pts.length - 1]);
    const out = [raw[0]]; let need = GAP;
    for (let i = 1; i < raw.length; i++) { let [x, z] = raw[i - 1]; const [X, Z] = raw[i]; let l = Math.hypot(X - x, Z - z); while (l >= need) { x += (X - x) / l * need; z += (Z - z) / l * need; out.push([x, z]); l = Math.hypot(X - x, Z - z); need = GAP; } need -= l; }
    return { p: out, len: (out.length - 1) * GAP };
  }
  function at(r, d, o) { const i = Math.max(0, Math.min(r.p.length - 2, Math.floor(d / GAP))), t = Math.max(0, Math.min(1, d / GAP - i)), a = r.p[i], b = r.p[i + 1]; o.x = a[0] + (b[0] - a[0]) * t; o.z = a[1] + (b[1] - a[1]) * t; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; o.dx = (b[0] - a[0]) / l; o.dz = (b[1] - a[1]) / l; return o; }
  function near(L, x, z) { let best = { q: 1e9 }; L.roads.forEach((r, k) => r.p.forEach((p, i) => { const q = Math.hypot(p[0] - x, p[1] - z); if (q < best.q) best = { q, road: k, d: i * GAP, x: p[0], z: p[1] }; })); return best; }
  function get(id) {
    if (seen[id]) return seen[id]; const m = MAPS.find(q => q.id === id), L = { map: m, roads: m.paths.map(road), trees: [] }; L.kiln = L.roads[0].p[L.roads[0].p.length - 1]; L.len = Math.min(...L.roads.map(r => r.len));
    const R = rngFrom(m.id.charCodeAt(0) * 977 + m.id.length * 31);
    for (let i = 0; i < 400 && L.trees.length < 15; i++) { const x = -12.6 + R() * 25.2, z = -6.1 + R() * 12.2, edge = Math.min(13 - Math.abs(x), 6.5 - Math.abs(z)); if (edge > 1.5 && R() > 0.06) continue; if (near(L, x, z).q < 1.35 || Math.hypot(x - L.kiln[0], z - L.kiln[1]) < 2.4) continue; if ([...m.ponds, ...m.houses.map(h => [h[0], h[1], 1]), ...m.hearths.map(h => [h[0], h[1], 1.4])].some(p => Math.hypot(p[0] - x, p[1] - z) < p[2] + 0.6)) continue; if (L.trees.some(t => Math.hypot(t.x - x, t.z - z) < 0.9)) continue; L.trees.push({ x, z, s: 0.8 + R() * 0.5, k: R() }); }
    return seen[id] = L;
  }
  return { get, at, near, GAP };
})();

class Game {
  constructor(o) {
    this.o = o; this.L = Lay.get(o.map); this.diff = DIFFS.find(d => d.id === o.diff); this.perk = o.perks || {}; this.rnd = rngFrom(o.seed || 1);
    const p = k => this.perk[k] || 0; this.maxHeat = this.diff.heat + (this.diff.id === 'deep' ? 0 : 10 * p('walls')); this.heat = this.maxHeat; this.coins = this.diff.coins + 60 * p('purse'); this.wave = 0; this.live = false; this.over = false; this.won = false; this.endless = false; this.time = 0; this.ev = []; this.uid = 1; this.stats = { cracked: 0, earned: 0 };
    this.en = []; this.shots = []; this.patches = []; this.birds = []; this.towers = []; this.queue = []; this.hero = null; this.stoke = 0; this.flare = 0; this.fear = 0; this.tickA = 0;
    const h = HEROES[o.hero]; if (h) { const k = this.L.kiln, s = this.freeSpot(k[0] - 2, k[1]); this.hero = { hero: true, id: o.hero, def: h, x: s[0], z: s[1], tx: s[0], tz: s[1], lv: 1 + p('master'), xp: 0, cool: 0, aim: 0, cd: [0, 0], dealt: 0, mode: 'first', frozen: 0, hold: [] }; this.hero.xp = this.hero.lv > 1 ? heroNeed(this.hero.lv - 1) : 0; this.statsFor(this.hero); }
    if (o.saved) this.load(o.saved); this.buffs();
  }
  emit(k, d) { if (this.ev.length < 400) this.ev.push(Object.assign({ k }, d)); }
  price(c) { return Math.round(c * this.diff.cost / 5) * 5; }

  // ---- placing and upgrading
  freeSpot(x, z) { for (let r = 0; r < 9; r += 0.3) for (let a = 0; a < 12; a++) { const X = x + Math.cos(a * 0.524) * r, Z = z + Math.sin(a * 0.524) * r; if (!this.blocked(X, Z)) return [X, Z]; } return [x, z]; }
  blocked(x, z, pad = BODY) {
    if (Math.abs(x) > 12.5 || Math.abs(z) > 6) return true; const m = this.L.map, hit = (X, Z, r) => Math.hypot(X - x, Z - z) < r + pad;
    if (m.ponds.some(p => hit(p[0], p[1], p[2])) || m.houses.some(h => hit(h[0], h[1], 0.72)) || m.hearths.some(h => hit(h[0], h[1], 0.4)) || this.L.trees.some(t => hit(t.x, t.z, 0.25)) || hit(this.L.kiln[0], this.L.kiln[1], 1.25)) return true;
    return Lay.near(this.L, x, z).q < ROAD + pad;
  }
  // Where a guardian would stand if dropped here, and whether it may.
  spot(id, x, z) {
    if (TOWERS[id].road) { const n = Lay.near(this.L, x, z), r = this.L.roads[n.road], clash = this.towers.some(t => t.def.road && Math.hypot(t.x - n.x, t.z - n.z) < 1.6); return { x: n.x, z: n.z, road: n.road, d: n.d, ok: n.q < 1.3 && n.d > 2.5 && n.d < r.len - 2.2 && !clash }; }
    return { x, z, ok: !this.blocked(x, z) && !this.towers.some(t => !t.def.road && Math.hypot(t.x - x, t.z - z) < BODY * 2) };
  }
  full(id) { const m = TOWERS[id].max; return !!m && this.towers.filter(t => t.id === id).length >= m; }
  place(id, x, z, free) {
    const def = TOWERS[id], c = this.price(def.cost), s = this.spot(id, x, z); if (!s.ok || this.full(id) || (!free && this.coins < c)) return null; if (!free) this.coins -= c;
    const t = { uid: this.uid++, id, def, x: s.x, z: s.z, lv: 0, br: -1, k: 0, mode: 'first', spent: free ? 0 : c, cool: 0, aim: 0, dealt: 0, beats: 0, frozen: 0, hold: [], ramp: 0 };
    if (def.road) { t.d = s.d; t.road = s.road; t.down = 0; t.on = this.L.roads.map(r => { let b = [1e9, 0]; r.p.forEach((p, i) => { const q = Math.hypot(p[0] - t.x, p[1] - t.z); if (q < b[0]) b = [q, i * Lay.GAP]; }); return b[0] < 0.35 ? b[1] : -1; }); }
    this.towers.push(t); this.statsFor(t); if (def.road) t.hp = t.st.hp; this.buffs(); this.emit('place', { t }); return t;
  }
  // What can be bought next: one shared lesson, or a choice of two crafts, or the next step of a craft.
  options(t) { const D = t.def, mk = (u, br) => ({ name: u[0], cost: this.price(u[1]), note: u[2], br }); if (t.lv < 2) return [mk(D.base[t.lv], -1)]; if (t.br < 0) return D.crafts.map((c, i) => mk(c.up[0], i)); return t.k < 3 ? [mk(D.crafts[t.br].up[t.k], t.br)] : []; }
  upgrade(t, i = 0) { const o = this.options(t)[i]; if (!o || this.coins < o.cost) return false; this.coins -= o.cost; t.spent += o.cost; if (t.lv < 2) t.lv++; else { t.br = o.br; t.k++; } const old = t.st.hp; this.statsFor(t); if (t.def.road && !t.down) t.hp += t.st.hp - old; this.buffs(); this.emit('up', { t }); return true; }
  worth(t) { return Math.floor(t.spent * (0.7 + 0.07 * (this.perk.trade || 0))); }
  sell(t) { const i = this.towers.indexOf(t); if (i < 0) return; this.coins += this.worth(t); this.towers.splice(i, 1); this.birds = this.birds.filter(b => b.t !== t); for (const e of this.en) if (e.held === t) e.held = null; this.buffs(); this.emit('sell', { t }); }
  statsFor(t) {
    const s = t.st = Object.assign({}, t.def.st);
    if (t.hero) { const n = t.lv - 1; if (s.dmg) s.dmg *= 1 + 0.3 * n + 0.03 * n * n; if (s.dps) s.dps *= 1 + 0.3 * n + 0.03 * n * n; if (s.rate) s.rate *= 1 + 0.05 * n; s.range += 0.07 * n; if (s.steal) s.steal = 1 + Math.floor(n / 4); if (n >= 5) { if (s.pierce) s.pierce = 3; if (s.beams) s.beams = 2; if (s.splash) s.splash += 0.3; s.crack = true; } return; }
    for (let i = 0; i < t.lv; i++) t.def.base[i][3](s); for (let i = 0; i < t.k; i++) t.def.crafts[t.br].up[i][3](s);
    if (t.def.kind === 'rook') { let have = this.birds.filter(b => b.t === t).length; for (; have < s.birds; have++) this.birds.push({ t, x: t.x, y: 1, z: t.z, a: have * 2.4, goal: null, state: 'home', wait: have * 0.2 }); }
  }
  buffs() {
    const wr = 1 + 0.12 * (this.perk.warm || 0), fires = this.L.map.hearths.map(h => ({ x: h[0], z: h[1], r: 2.4 * wr, v: 0.2 })); for (const t of this.towers) if (t.st.warm) fires.push({ x: t.x, z: t.z, r: t.st.range * wr, v: t.st.warm });
    this.fires = fires; for (const t of [...this.towers, ...(this.hero ? [this.hero] : [])]) { let w = 0, s = 0, d = 0; for (const f of fires) if (Math.hypot(f.x - t.x, f.z - t.z) < f.r) w = Math.max(w, f.v); for (const c of this.towers) if (c !== t && c.st.sing && Math.hypot(c.x - t.x, c.z - t.z) < c.st.range) { s = Math.max(s, c.st.sing); d = Math.max(d, c.st.singDmg || 0); } t.warm = w; t.fast = (1 + w) * (1 + s) * (1 + 0.03 * (this.perk.hands || 0)); t.hard = 1 + d; }
  }

  // ---- waves
  ready() { return !this.over && (!this.live || (!this.queue.length && !this.endWait())); }
  endWait() { return this.wave >= this.diff.waves && !this.endless; }
  start() {
    if (!this.ready()) return false; if (this.live) { const b = 10 + this.wave; this.coins += b; this.emit('early', { n: b }); }
    this.live = true; this.wave++; this.waveT = 0; this.clock = 0; const many = this.L.roads.length; let c = 0;
    for (const g of waveFor(this.wave)) for (let i = 0; i < g.n; i++) this.queue.push({ k: g.k, t: this.time + g.at + i * g.gap, road: c++ % many }); this.queue.sort((a, b) => a.t - b.t); this.emit('wave', { n: this.wave }); return true;
  }
  spawn(k, road, d = 0, from) {
    const def = RIME[k], late = this.wave > 40 ? Math.pow(1.055, this.wave - 40) : 1, e = { uid: this.uid++, k, def, road, d, off: def.boss ? 0 : (this.rnd() - 0.5) * 0.55, hp: def.hp * this.diff.hp * late, sp: def.sp * this.diff.sp * (0.96 + this.rnd() * 0.08), slow: 1, slowT: 0, stun: 0, burn: 0, burnT: 0, brit: 0, britT: 0, veilT: 0, lit: false, haste: 1, pushed: 0, flash: 0, held: null, age: this.rnd() * 6, x: 0, z: 0, dx: 1, dz: 0, act: 5, step: 0.8 };
    e.max = e.hp; if (from && from.src) e.skip = from.src; Lay.at(this.L.roads[road], d, e); e.x -= e.dz * e.off; e.z += e.dx * e.off; this.en.push(e); if (def.boss) this.emit('boss', { e }); return e;
  }
  hidden(e) { return (e.def.veiled || e.veilT > 0) && !e.lit; }
  hurt(e, n, type, s, src) {
    if (e.dead || this.hidden(e)) return; const D = e.def; if (D.shell && type === 'sharp' && !s.crack) n *= 0.2; if (D.wet) { if (type === 'heat' && !s.dry) n *= 0.35; else if (type === 'arc') n *= 1.6; } if (e.britT > 0) n *= 1 + e.brit; if (src && src.hard) n *= src.hard;
    const real = Math.min(n, e.hp); e.hp -= n; e.flash = 1; if (src) src.dealt += real; if (e.hp <= 0) this.crack(e, s, src);
  }
  crack(e, s, src) {
    e.dead = true; this.stats.cracked++; let pay = e.def.pay * (this.wave > 40 ? 0.5 : 1); if (s && s.steal) pay += s.steal; this.coins += pay; this.stats.earned += pay; if (this.hero) this.grow(e.def.hp * 0.22 + 2); this.emit('crack', { x: e.x, z: e.z, e });
    const kids = e.def.inside || []; kids.forEach((k, i) => this.spawn(k, e.road, Math.max(0, e.d - i * 0.28))); if (e.def.boss) this.emit('bossdown', { e });
  }
  stun(e, t) { if (e.def.boss) t *= 0.25; if (e.stun < t && !(e.calm > 0)) { e.stun = t; e.calm = t + 1.1; } }
  grow(x) { const h = this.hero; h.xp += x; while (h.lv < HERO_MAX && h.xp >= heroNeed(h.lv)) { h.lv++; this.statsFor(h); this.emit('level', { h }); } }

  // ---- one tick
  step(dt = STEP) {
    if (this.over) return; this.time += dt; while (this.queue.length && this.queue[0].t <= this.time) { const q = this.queue.shift(); this.spawn(q.k, q.road); }
    this.stoke -= dt; this.flare -= dt; this.fear -= dt; this.tickA -= dt; if (this.tickA <= 0) { this.tickA = 0.25; this.auras(); }
    this.walk(dt); for (const t of this.towers) this.act(t, dt); if (this.hero) this.heroStep(dt); this.fly(dt); this.burnRoad(dt); this.flock(dt);
    for (let i = this.en.length - 1; i >= 0; i--) if (this.en[i].dead) this.en.splice(i, 1);
    if (this.live && !this.queue.length && !this.en.length && !this.over) this.endWave();
  }
  endWave() {
    this.live = false; const tip = 1 + 0.12 * (this.perk.tips || 0); let n = Math.round((90 + 7 * Math.min(this.wave, 40)) * tip); for (const t of this.towers) { if (t.st.income) { n += t.st.income; this.emit('coins', { x: t.x, z: t.z, n: t.st.income }); } if (t.st.heal) this.heat = Math.min(this.maxHeat, this.heat + t.st.heal); if (t.def.road) { t.hp = t.st.hp; t.down = 0; } }
    this.coins += n; this.stats.earned += n; if (this.hero) this.grow(40 + this.wave * 14); this.patches.length = 0; this.emit('waveend', { n, w: this.wave }); if (this.endWait()) { this.over = true; this.won = true; this.emit('won', {}); }
  }
  keepGoing() { this.over = false; this.won = false; this.endless = true; }
  auras() {
    const lamps = [...this.towers, ...(this.hero ? [this.hero] : [])].filter(t => t.st.light && !(t.frozen > 0)); const hasters = [], menders = [];
    for (const e of this.en) { e.lit = this.flare > 0 || lamps.some(t => Math.hypot(t.x - e.x, t.z - e.z) < t.st.range + 0.3); e.haste = 1; if (e.def.haste) hasters.push(e); if (e.def.mend) menders.push(e); }
    for (const h of hasters) for (const e of this.en) if (e !== h && !e.def.boss && Math.abs(e.x - h.x) + Math.abs(e.z - h.z) < 2.6) e.haste = h.def.haste;
    for (const h of menders) for (const e of this.en) if (e !== h && !e.def.boss && e.hp < e.max && Math.hypot(e.x - h.x, e.z - h.z) < 2) e.hp = Math.min(e.max, e.hp + e.max * h.def.mend * 0.25);
  }
  walk(dt) {
    const doors = this.towers.filter(t => t.def.road && !t.down && !(t.frozen > 0)); for (const t of doors) t.hold.length = 0;
    for (const e of this.en) {
      if (e.dead) continue; e.age += dt; e.flash = Math.max(0, e.flash - dt * 7); if (e.calm > 0) e.calm -= dt; if (e.britT > 0) e.britT -= dt; if (e.veilT > 0) e.veilT -= dt; if (e.slowT > 0) { e.slowT -= dt; if (e.slowT <= 0) e.slow = 1; } e.pushed = Math.max(0, e.pushed - dt * 0.12);
      if (e.burnT > 0) { e.burnT -= dt; this.hurt(e, e.burn * dt, 'heat', e.burnS, e.burnBy); if (e.dead) continue; }
      if (e.def.boss) { this.bossAct(e, dt); if (e.dead) continue; } if (e.stun > 0) { e.stun -= dt; continue; }
      let v = e.sp * e.haste * (e.def.boss ? 1 - (1 - e.slow) * 0.4 : e.slow); e.held = null;
      if (this.fear > 0) v *= e.def.boss ? -0.2 : -0.8;
      else if (!e.def.fly) for (const t of doors) { const q = t.on[e.road]; if (q < 0 || e.d < q - 0.75 || e.d > q - 0.3) continue; if (e.def.boss) { if (t.st.boss) { v *= t.st.boss; t.hp -= 60 * dt; } else this.breakDoor(t); break; } if (t.hold.length < t.st.hold) { t.hold.push(e); e.held = t; v = 0; t.hp -= (0.6 + e.def.bite * 0.8) * dt * this.diff.hp; } if (t.hp <= 0) this.breakDoor(t); break; }
      e.d = Math.max(0, e.d + v * dt); const r = this.L.roads[e.road]; Lay.at(r, e.d, e); e.x -= e.dz * e.off; e.z += e.dx * e.off;
      if (e.d >= r.len - 0.9) { e.dead = true; this.heat -= e.def.bite; this.emit('leak', { e }); if (this.heat <= 0) { this.heat = 0; this.over = true; this.emit('lost', {}); return; } }
    }
  }
  breakDoor(t) { if (t.down) return; t.down = t.st.rebuild; t.hp = 0; for (const e of t.hold) e.held = null; t.hold.length = 0; this.emit('doorbreak', { t }); }
  bossAct(e, dt) {
    if (e.k === 'moraine') { if (e.hp / e.max < e.step) { e.step -= 0.2; for (let i = 0; i < 2; i++) this.spawn('drift', e.road, Math.max(0, e.d - 0.6 - i * 0.7)); this.emit('shed', { e }); } return; }
    e.act -= dt; if (e.act > 0) return;
    if (e.k === 'whiteout') { e.act = 7; for (const o of this.en) if (o !== e && Math.hypot(o.x - e.x, o.z - e.z) < 4.5) { o.veilT = 5; o.lit = false; } this.emit('veil', { e }); }
    else { e.act = 8; const cold = this.towers.filter(t => Math.hypot(t.x - e.x, t.z - e.z) < 4 && !t.warm); for (const t of cold) t.frozen = 3.2; this.emit('freeze', { e, n: cold.length }); }
  }
  // Picks targets for a guardian in the order its owner asked for.
  seek(t, n, range = t.st.range) {
    const c = []; for (const e of this.en) if (!e.dead && e.d > 0.6 && !this.hidden(e)) { const q = Math.hypot(e.x - t.x, e.z - t.z); if (q < range + e.def.size * 0.5) { e.q = q; c.push(e); } } if (!c.length) return c;
    const left = e => this.L.roads[e.road].len - e.d, by = { first: (a, b) => left(a) - left(b), last: (a, b) => left(b) - left(a), strong: (a, b) => b.hp - a.hp || left(a) - left(b), close: (a, b) => a.q - b.q }[t.mode]; if (n === 1) { let b = c[0]; for (const e of c) if (by(e, b) < 0) b = e; return [b]; } return c.sort(by).slice(0, n);
  }
  act(t, dt) {
    if (t.frozen > 0) { t.frozen -= dt; return; } const s = t.st, kind = t.def.kind; if (kind === 'stall') return; if (t.def.road && t.down > 0) { t.down -= dt; if (t.down <= 0) { t.down = 0; t.hp = s.hp; this.emit('rebuilt', { t }); } return; }
    const sp = (t.fast || 1) * (this.stoke > 0 ? 1.6 : 1); if (kind === 'beam') return this.beam(t, dt, sp); if (kind === 'rook') return; t.cool -= dt * sp; if (t.cool > 0) return;
    const far = kind === 'ring' || kind === 'wheel' || kind === 'block' ? 999 : 1, hits = this.seek(t, far); if (!hits.length) { t.cool = 0; t.busy = false; return; } t.busy = true; t.cool += 1 / s.rate; if (t.cool < 0) t.cool = 0; const e = hits[0]; t.aim = Math.atan2(e.x - t.x, e.z - t.z); this.fire(t, e, hits);
  }
  fire(t, e, hits) {
    const s = t.st, kind = t.def.kind;
    if (kind === 'shot') { const lead = e.q / s.speed * e.sp * e.slow * (e.stun > 0 || e.held ? 0 : 1), a = Math.atan2(e.x + e.dx * lead - t.x, e.z + e.dz * lead - t.z); t.aim = a; for (let i = 0; i < s.shots; i++) { const b = a + (i - (s.shots - 1) / 2) * 0.14; this.shots.push({ kind: 'shot', x: t.x + Math.sin(b) * 0.4, y: 0.8, z: t.z + Math.cos(b) * 0.4, vx: Math.sin(b) * s.speed, vz: Math.cos(b) * s.speed, life: (s.range + 0.8) / s.speed, left: s.pierce, hit: [], s, t, big: s.dmg > 40 }); } this.emit('shot', { t }); }
    else if (kind === 'lob') { for (let i = 0; i < s.shots; i++) { const o = i && hits[0], T = 0.55 + e.q * 0.05 + i * 0.07, lead = e.held || e.stun > 0 ? 0 : e.sp * e.slow * T, p = Lay.at(this.L.roads[e.road], Math.max(0, e.d + lead + (o ? (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 0.8 : 0)), {}); this.shots.push({ kind: 'lob', x: t.x, z: t.z, y: 1, x0: t.x, z0: t.z, x1: p.x, z1: p.z, t0: 0, T, s, t }); } this.emit('lob', { t }); }
    else if (kind === 'cone') { let n = 0; for (const o of this.en) { if (n >= s.cap || o.dead || this.hidden(o)) continue; const q = Math.hypot(o.x - t.x, o.z - t.z); if (q > s.range + 0.2) continue; let da = Math.abs(Math.atan2(o.x - t.x, o.z - t.z) - t.aim); if (da > Math.PI) da = 2 * Math.PI - da; if (da > s.arc) continue; n++; if (!o.held) { o.d = Math.max(0, o.d - s.push / o.def.mass / (1 + o.pushed * 1.6)); o.pushed += s.push; } if (s.slow) this.chill(o, s.slow, 1); if (s.burn) { o.burn = Math.max(o.burnT > 0 ? o.burn : 0, s.burn); o.burnT = 3; o.burnS = s; o.burnBy = t; } this.hurt(o, s.dmg, 'heat', s, t); } this.emit('puff', { t }); }
    else if (kind === 'ring') { t.beats = (t.beats || 0) + 1; const big = s.every && t.beats % s.every === 0; for (const o of hits) { if (big) this.stun(o, s.stun); this.hurt(o, s.dmg, s.type, s, t); } this.emit('ring', { t, big }); }
    else if (kind === 'wheel') { for (const o of hits) { if (s.brittle) { o.brit = s.brittle; o.britT = 2; } this.hurt(o, s.dmg, 'sharp', s, t); } this.emit('wheel', { t }); }
    else if (kind === 'block') { for (const o of hits) { if (s.stun) this.stun(o, s.stun); this.hurt(o, s.dmg, 'blast', s, t); } this.emit('punch', { t }); }
    else if (kind === 'arc') { const line = [[t.x, t.z]], done = []; let c = e; for (let i = 0; i <= s.chain && c; i++) { done.push(c); line.push([c.x, c.z]); if (s.stun) this.stun(c, s.stun); this.hurt(c, s.dmg * Math.pow(0.93, i), 'arc', s, t); if (s.splash && !i) this.blast(c.x, c.z, s.splash, s.dmg * 0.5, 'blast', s, t); let b = null, bq = 2.1; for (const o of this.en) if (!o.dead && !done.includes(o) && !this.hidden(o)) { const q = Math.hypot(o.x - c.x, o.z - c.z); if (q < bq) { bq = q; b = o; } } c = b; } this.emit('arc', { t, line, big: s.dmg > 60 }); }
  }
  chill(e, v, t) { if (e.slowT <= 0 || v <= e.slow) { e.slow = v; e.slowT = t; } }
  blast(x, z, r, n, type, s, t) { for (const o of [...this.en]) if (!o.dead && Math.hypot(o.x - x, o.z - z) < r + o.def.size * 0.4) this.hurt(o, n, type, s, t); }
  beam(t, dt, sp) {
    const s = t.st; t.look = (t.look || 0) - dt; t.on2 = (t.on2 || []).filter(e => !e.dead && !this.hidden(e) && Math.hypot(e.x - t.x, e.z - t.z) < s.range + 0.5);
    if (t.look <= 0) { t.look = 0.2; if (t.on2.length < s.beams || s.beams > 1) { const want = this.seek(t, s.beams); if (s.beams > 1) t.on2 = want; else if (!t.on2.length) { t.on2 = want; t.ramp = 0; } } }
    if (!t.on2.length) { t.ramp = Math.max(0, t.ramp - dt * 2); return; } t.ramp = Math.min(1, t.ramp + dt / 3); const k = 1 + (s.ramp - 1) * t.ramp, e = t.on2[0]; t.aim = Math.atan2(e.x - t.x, e.z - t.z); for (const o of t.on2) this.hurt(o, s.dps * k * sp * dt, 'light', s, t);
  }
  fly(dt) {
    for (let i = this.shots.length - 1; i >= 0; i--) { const p = this.shots[i]; let gone = false;
      if (p.kind === 'shot') { p.x += p.vx * dt; p.z += p.vz * dt; p.life -= dt; for (const e of this.en) { if (e.dead || p.hit.includes(e.uid) || this.hidden(e) || Math.hypot(e.x - p.x, e.z - p.z) > e.def.size + 0.16) continue; p.hit.push(e.uid); if (p.s.stun) this.stun(e, p.s.stun); this.hurt(e, p.s.dmg, p.s.type, p.s, p.t); this.emit('hit', { x: p.x, z: p.z, big: p.big }); if (--p.left <= 0) { gone = true; break; } } if (p.life <= 0) gone = true; }
      else { p.t0 += dt; const k = Math.min(1, p.t0 / p.T); p.x = p.x0 + (p.x1 - p.x0) * k; p.z = p.z0 + (p.z1 - p.z0) * k; p.y = 1 + Math.sin(k * Math.PI) * 2.2 - k * 0.9; if (k >= 1) { gone = true; this.blast(p.x1, p.z1, p.s.splash, p.s.dmg, p.s.type, p.s, p.t); if (p.s.patch) this.patches.push({ x: p.x1, z: p.z1, r: p.s.splash, t: p.s.patch, s: p.s, by: p.t, n: 0 }); this.emit('burst', { x: p.x1, z: p.z1, r: p.s.splash }); } }
      if (gone) this.shots.splice(i, 1); }
  }
  // Tar pools do not add up: each creature burns in the hottest pool it stands in.
  burnRoad(dt) {
    for (let i = this.patches.length - 1; i >= 0; i--) { this.patches[i].t -= dt; if (this.patches[i].t <= 0) this.patches.splice(i, 1); } if (!this.patches.length) return;
    for (const e of [...this.en]) { if (e.dead || e.def.fly) continue; let b = null, n = 0; for (const p of this.patches) if (Math.hypot(p.x - e.x, p.z - e.z) < p.r) { n++; if (!b || p.s.patchDps > b.s.patchDps) b = p; } if (b) { this.chill(e, b.s.patchSlow, 0.3); this.hurt(e, b.s.patchDps * (1 + 0.25 * Math.min(3, n - 1)) * dt, 'heat', b.s, b.by); } }
  }
  flock(dt) {
    for (const b of this.birds) { const t = b.t; if (t.frozen > 0) continue; const sp = (t.fast || 1) * (this.stoke > 0 ? 1.6 : 1); b.a += dt * 1.9; let gx, gy, gz;
      if (b.state === 'home') { gx = t.x + Math.sin(b.a) * 1.1; gz = t.z + Math.cos(b.a) * 1.1; gy = 2.3 + Math.sin(b.a * 2.3) * 0.2; b.wait -= dt * sp; if (b.wait <= 0) { b.wait = 0.15; const c = this.seek(t, t.st.birds); if (c.length) { const taken = new Map(); for (const o of this.birds) if (o.goal && o.goal !== b.goal) taken.set(o.goal, (taken.get(o.goal) || 0) + o.t.st.dmg); b.goal = c.find(e => (taken.get(e) || 0) < e.hp) || c[0]; b.state = 'dive'; } } }
      else if (b.state === 'dive') { const e = b.goal; if (!e || e.dead || this.hidden(e)) { b.state = 'home'; b.goal = null; b.wait = 0.05; continue; } gx = e.x; gz = e.z; gy = 0.5; if (Math.hypot(gx - b.x, gz - b.z) < 0.4) { this.hurt(e, t.st.dmg, 'sharp', t.st, t); this.emit('peck', { x: e.x, z: e.z }); b.state = 'rise'; b.goal = null; b.up = 0.45; continue; } }
      else { gx = b.x + Math.sin(b.h || 0) * 2; gz = b.z + Math.cos(b.h || 0) * 2; gy = 2.4; b.up -= dt * sp; if (b.up <= 0) { b.state = 'home'; b.wait = 0.1; } }
      const dx = gx - b.x, dy = gy - b.y, dz = gz - b.z, l = Math.hypot(dx, dy, dz) || 1, v = Math.min(l, (b.state === 'dive' ? 9 : 5) * sp * dt); b.x += dx / l * v; b.y += dy / l * v; b.z += dz / l * v; if (Math.hypot(dx, dz) > 0.05) b.h = Math.atan2(dx, dz); }
  }

  // ---- the hero
  sendHero(x, z) { const h = this.hero; if (!h || this.blocked(x, z, 0.3)) return false; h.tx = x; h.tz = z; return true; }
  heroStep(dt) { const h = this.hero; for (const i of [0, 1]) h.cd[i] = Math.max(0, h.cd[i] - dt); const dx = h.tx - h.x, dz = h.tz - h.z, l = Math.hypot(dx, dz); h.moving = l > 0.05; if (h.moving) { const v = Math.min(l, (h.id === 'pim' ? 4.4 : 2.8) * dt); h.x += dx / l * v; h.z += dz / l * v; h.aim = Math.atan2(dx, dz); if (l - v < 0.05) this.buffs(); return; } this.act(h, dt); }
  skillReady(i) { const h = this.hero; return !!h && !this.over && h.lv >= (i ? 7 : 3) && h.cd[i] <= 0; }
  skill(i) {
    if (!this.skillReady(i)) return false; const h = this.hero, pow = 1 + 0.35 * (h.lv - 1), s = { crack: true, dry: true }; h.cd[i] = h.def.skills[i].cd; const all = f => { for (const e of [...this.en]) if (!e.dead) f(e); };
    if (h.id === 'odla') { if (!i) this.stoke = 8; else all(e => { this.hurt(e, 110 * pow, 'heat', s, h); if (!e.dead) { e.burn = 25 * pow; e.burnT = 5; e.burnS = s; e.burnBy = h; } }); }
    if (h.id === 'bram') { if (!i) all(e => { e.calm = 0; this.stun(e, 3); }); else this.blast(h.x, h.z, 3.4, 420 * pow, 'blast', s, h); }
    if (h.id === 'ysol') { if (!i) { this.flare = 10; this.auras(); all(e => this.hurt(e, 30 * pow, 'light', s, h)); } else { const c = this.en.filter(e => !e.dead && !this.hidden(e)).sort((a, b) => b.hp - a.hp).slice(0, 8); for (let k = 0; k < 8 && c.length; k++) { const e = c[k % c.length]; this.emit('glass', { x: e.x, z: e.z }); this.hurt(e, 190 * pow, 'light', s, h); } } }
    if (h.id === 'pim') { if (!i) { const n = 90 + 45 * h.lv; this.coins += n; this.emit('coins', { x: h.x, z: h.z, n }); } else this.fear = 4; }
    this.emit('skill', { h, i }); return true;
  }

  // ---- keeping a run between sittings (only ever between waves)
  save() { const h = this.hero; return { map: this.o.map, diff: this.o.diff, hero: this.o.hero, coins: this.coins, heat: this.heat, wave: this.live ? this.wave - 1 : this.wave, endless: this.endless, stats: this.stats, h: h && { x: h.tx, z: h.tz, lv: h.lv, xp: h.xp, mode: h.mode, dealt: h.dealt }, towers: this.towers.map(t => ({ id: t.id, x: t.x, z: t.z, lv: t.lv, br: t.br, k: t.k, mode: t.mode, spent: t.spent, dealt: t.dealt })) }; }
  load(d) { this.towers = []; this.birds = []; for (const q of d.towers) { const t = this.place(q.id, q.x, q.z, true); if (!t) { this.coins += q.spent; continue; } Object.assign(t, { lv: q.lv, br: q.br, k: q.k, mode: q.mode, spent: q.spent, dealt: q.dealt }); this.statsFor(t); if (t.def.road) t.hp = t.st.hp; } Object.assign(this, { coins: d.coins, heat: d.heat, wave: d.wave, endless: d.endless, stats: d.stats }); if (d.h && this.hero) { Object.assign(this.hero, d.h, { tx: d.h.x, tz: d.h.z }); this.statsFor(this.hero); } this.ev.length = 0; }
}
if (typeof module !== 'undefined') module.exports = { Game, Lay, rngFrom };
