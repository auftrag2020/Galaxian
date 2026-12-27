'use strict';
// ---- The police: five stars, patrol cars, officers on foot, road blocks, helicopters, and the army at six ----
const Police = {
  heat: 0, stars: 0, seen: 0, hide: 0, last: { x: 0, z: 0 }, grab: 0, off: false, tick: 0, block: 0, STEP: [1, 3, 6.5, 11, 17, 26], helis: [], airT: 0, tankT: 0, HELIS: [0, 0, 0, 0, 1, 2, 3], TANKS: 2,
  crime(a, kind) {
    if (this.off || Game.mode !== 'play') return; const T = U.uT.value; if (kind === 'prop' || kind === 'crash' || kind === 'gun') { if (!this.stars) { const near = Cars.list.some(c => c.cop && c.driver && dist2(c.x, c.z, Hero.x, Hero.z) < 45) || People.list.some(p => p.side === 'cop' && !p.out && dist2(p.x, p.z, Hero.x, Hero.z) < 45); const seen = kind === 'gun' && People.list.some(p => p.side === 'civ' && !p.out && dist2(p.x, p.z, Hero.x, Hero.z) < 32); if (!near && !seen) return; if (kind !== 'gun') a *= 0.5; } }
    if (this.lastT && T - this.lastT < 0.25 && kind === this.lastK) a *= 0.3; this.lastT = T; this.lastK = kind; const cap = kind === 'gun' || kind === 'prop' || kind === 'crash' || kind === 'hurt' ? 8 : 99; if (this.heat < cap) this.heat = Math.max(this.heat, Math.min(kind === 'ram' ? 25.9 : 30, this.heat + a)); /* bumping police cars alone never brings the army */ this.level(); if (this.stars) { this.hide = 0; this.last = { x: Hero.x, z: Hero.z }; }
  },
  level() { let s = 0; for (const k of this.STEP) if (this.heat >= k) s++; if (s > this.stars) { if (!this.stars) Snd.fx('radio'); this.stars = s; Hud.starBump(); Tips.once('wanted'); if (s === 6) { Hud.big('SIX STARS', '#ff6a4a', 2.6, 'The army is after you'); Tips.once('army'); this.tankT = 2; } } else this.stars = Math.max(this.stars, s); },
  set(n) { this.heat = Math.max(this.heat, n ? this.STEP[n - 1] + 0.01 : 0); this.level(); this.hide = 0; this.last = { x: Hero.x, z: Hero.z }; },
  clear() { this.heat = this.stars = this.hide = this.grab = 0; for (const c of Cars.list) if (c.type === 'tank' && c.driver !== Hero) { c.th = c.st = 0; c.hb = true; } else if (c.cop && !c.patrol && c.driver && c.driver !== Hero && !c.keep) { c.sirenOn = false; c.patrol = true; c.traffic = true; c.lost = 1; c.path = null; } for (const p of People.list) if (p.side === 'cop' && !p.car) p.bored = true; for (const H of this.helis) H.leave = true; U.uSpot.value.w = 0; },
  // Takes the helicopters, tanks and bombs away at once.
  ground() { for (const H of this.helis) { H.keep = false; Cars.drop(H); } this.helis = []; for (const c of Cars.list.slice()) if (c.type === 'tank' && c.driver !== Hero) Cars.drop(c); Bombs.list = []; },
  tanks: () => Cars.list.filter(c => c.type === 'tank' && c.driver && c.driver !== Hero && !c.dead),
  crew: () => Cars.list.filter(c => c.cop && c.type !== 'tank' && !c.patrol && c.driver && c.driver !== Hero && !c.dead),
  wake(c) { c.patrol = false; c.traffic = false; if (c.rails) Traffic.unrail(c); c.sirenOn = true; c.brakes = false; c.crew = 2; },
  spawn(type) {
    const h = Hero.car || Hero, vx = Hero.car ? h.vx : 0, vz = Hero.car ? h.vz : 0, L = City.nodes.filter(n => !n.hill).filter(n => { const d = dist2(n.x, n.z, h.x + vx * 3, h.z + vz * 3); return d > 75 && d < 190 && dist2(n.x, n.z, h.x, h.z) > 70 && !(Traffic.inView(n.x, n.z) && dist2(n.x, n.z, h.x, h.z) < 150); }); const n = L.length ? pick(L) : City.nearNode(h.x, h.z, true); if (!n || dist2(n.x, n.z, h.x, h.z) < 60 || Cars.list.some(c => dist2(c.x, c.z, n.x, n.z) < 9)) return;
    const v = Cars.make(type || (this.stars >= 4 && chance(0.4) ? 'riot' : 'cruiser'), n.x, n.z, Math.atan2(h.x - n.x, h.z - n.z)); v.cop = true; Traffic.seat(v, 'cop'); if (type) { v.patrol = false; v.turret = v.rot; v.cd = 3; v.crew = 2; return v; } this.wake(v); if (v.type === 'riot') v.crew = 3; return v;
  },
  roadblock() { const h = Hero.car; if (!h || Cars.speed(h) < 14) return; const px = h.x + h.vx * 5.5, pz = h.z + h.vz * 5.5, n = City.nearNode(px, pz, true); if (dist2(n.x, n.z, h.x, h.z) < 70 || dist2(n.x, n.z, px, pz) > 45 || Cars.list.some(c => dist2(c.x, c.z, n.x, n.z) < 10 && c.driver === Hero)) return; const along = Math.abs(h.vx) > Math.abs(h.vz); for (const e of [-1, 1]) { const x = n.x + (along ? 0 : e * 3.6), z = n.z + (along ? e * 3.6 : 0), v = Cars.make(this.stars > 3 && e > 0 ? 'riot' : 'cruiser', x, z, along ? 0 : Math.PI / 2); v.cop = true; v.sirenOn = true; v.block = true; for (let k = 0; k < 1; k++) this.officer(v.x + (along ? Math.sign(h.vx) * 3 : e), v.z + (along ? e : Math.sign(h.vz) * 3), this.stars); } this.block = 26; },
  officer(x, z, s) { const swat = s >= 4, p = People.make(x, z, { hp: swat ? 95 : 60, look: { top: swat ? '#20262c' : '#24406e', leg: '#1c2433', shoe: '#14110f', hat: swat ? 'helm' : 'cop', hatc: '#1c3158' } }); if (swat) p.look.hatc = p.look.top; p.side = 'cop'; p.gun = s < 2 ? 'fist' : swat ? pick(['rifle', 'smg', 'shotgun']) : s > 2 ? pick(['pistol', 'shotgun']) : 'pistol'; p.miss = 0.075 - s * 0.006; p.power = 0.3; p.run = 5.7; return p; },
  update(dt) {
    const h = Hero.car || Hero, S = this.stars; this.tick -= dt; if (S) for (const c of Cars.list) if (c.cop && c.patrol && c.driver && c.driver !== Hero && !c.keep && dist2(c.x, c.z, h.x, h.z) < 130) this.wake(c);
    const crew = this.crew(), foot = People.list.filter(p => p.side === 'cop' && !p.car && !p.out && !p.gone && !p.script);
    if (S) {
      this.eye = (this.eye || 0) - dt; if (this.eye <= 0) { this.eye = 0.3; const y = (Hero.car ? h.ry : h.y) + 1.2, see = o => { const d = dist2(o.x, o.z, h.x, h.z); return d < 16 || d < (U.uNight.value > 0.6 ? 58 : 78) && City.clear(o.x, (o.ry === undefined ? o.y : o.ry) + 1.7, o.z, h.x, y, h.z); }; this.sees = [...crew, ...foot, ...(S > 5 ? this.tanks() : [])].some(see) || this.helis.some(H => !H.dead && dist2(H.x, H.z, h.x, h.z) < 70 && City.clear(H.x, H.y, H.z, h.x, y + 0.5, h.z)); }
      if (this.sees) { this.hide = 0; this.last = { x: h.x, z: h.z }; } else this.hide += dt; if (this.hide > this.calm()) { this.clear(); Hud.toast('You lost them'); Snd.fx('clear'); return; }
      if (this.tick <= 0) { this.tick = 1.4; if (crew.length < [0, 2, 3, 4, 5, 6, 6][S] && foot.length + crew.length * 2 < [0, 4, 6, 8, 11, 14, 14][S]) this.spawn(); this.block -= 1.4; if (S >= 3 && this.block <= 0 && this.sees && chance(0.5)) this.roadblock(); if (this.sees && this.airT <= 0 && this.helis.filter(H => !H.leave).length < this.HELIS[S]) this.scramble(h); if (S > 5 && this.tankT <= 0 && this.tanks().length < this.TANKS && this.spawn('tank')) this.tankT = 9; }
    }
    for (const c of Cars.list.filter(c => c.cop && c.driver !== Hero)) { const d = dist2(c.x, c.z, h.x, h.z); if (d > 260 || c.type === 'tank' && !S && c.driver && (d > 90 || !Traffic.inView(c.x, c.z)) || c.block && d > 170 || c.dead && d > 100) { if (!c.keep) Cars.drop(c); } if (!S && c.block && !c.patrol) c.sirenOn = false; }
    for (const c of crew) {
      if (c.keep || c.fire) { if (c.fire) for (let k = 0; k < 1; k++) this.exit(c); continue; } const T = this.sees ? { x: h.x + (h.vx || 0) * 0.55, z: h.z + (h.vz || 0) * 0.55 } : c.look && dist2(c.x, c.z, c.look.x, c.look.z) > 18 ? c.look : c.look = { x: this.last.x + rnd(-90, 90), z: this.last.z + rnd(-90, 90) }; const d = dist2(c.x, c.z, h.x, h.z), hs = Hero.car ? Cars.speed(h) : 0, stop = !Hero.car || hs < 3; if (this.sees && stop && d < (S > 1 ? 24 : 13)) { c.th = Cars.fwd(c) > 1 ? -1 : 0; c.st = 0; c.hb = true; if (Cars.speed(c) < 2.5) { c.idle = (c.idle || 0) + dt; if (c.idle > 0.5) this.exit(c); } continue; } c.idle = 0; c.hb = false; const fast = c.s.max * (S < 3 ? 0.84 : 0.97); driveTo(c, T.x, T.z, stop && d < 45 ? 13 : fast, dt, this.sees ? 42 : 12);
    }
    let close = false; for (const p of foot) {
      if (p.bored || !S) { p.aim = 0; const d = dist2(p.x, p.z, h.x, h.z); if (d > 60) p.gone = true; Combat.walkTo(p, p.x + (p.x - h.x), p.z + (p.z - h.z), 1.5, dt); if (S) p.bored = false; continue; } if (p.gun === 'fist' && S > 1) { p.gun = S > 3 ? 'smg' : 'pistol'; } const d = dist2(p.x, p.z, h.x, h.z); if (d > 120) { p.gone = true; continue; } if (d > 34 && Hero.car) { const c = Cars.list.find(c => c.cop && !c.driver && !c.dead && !c.block && dist2(c.x, c.z, p.x, p.z) < 22); if (c) { if (dist2(c.x, c.z, p.x, p.z) < 3) { p.gone = true; Traffic.seat(c, 'cop'); this.wake(c); c.crew = 1; } else Combat.walkTo(p, c.x, c.z, 6, dt); continue; } }
      const calm = S < 3 && !Hero.aim && (Hero.car ? Cars.speed(h) < 1.5 : Player.v0 < 1.2 && !(Hero.punch > 0)); if (d < (Hero.car ? 3.4 : 2) && Math.abs(p.y - (Hero.car ? h.ry : h.y)) < 2) close = close || calm || (S === 1 && !Hero.car); if (S < 2 || calm && d < 26) { p.aim = d < 16 && S > 1 ? 1 : 0; const f = Math.atan2(h.x - p.x, h.z - p.z); if (d > (Hero.car ? 2.8 : 1.3)) Combat.walkTo(p, h.x, h.z, 6, dt); else { p.v = 0; p.rot = turnTo(p.rot, f, 8 * dt); People.step(p, 0, 0, dt); } } else { p.target = Hero; Combat.think(p, dt); }
    }
    this.grab = clamp(this.grab + (close && !Roles.safe() ? dt : -dt * 1.5), 0, 9); if (this.grab > (Hero.car ? 2.4 : S > 1 ? 1.9 : 1.6) && !Player.lost) Player.booked();
    this.fly(h, S, dt); this.roll(h, S, dt); Bombs.update(dt);
  },
  // ---- helicopters: they follow you with a light, shoot at five stars and drop bombs at six ----
  scramble(h) {
    const a = rnd(0, TAU), v = Cars.make('heli', h.x + Math.sin(a) * 160, h.z + Math.cos(a) * 160, 0, { color: this.stars > 5 ? '#4d5a3c' : '#24406e' }); this.helis.push(v); this.airT = 3;
    v.slot = [0, 1, 2].find(k => !this.helis.some(H => H.slot === k)) || 0; v.y = 60; v.rev = 1; v.keep = true; v.driver = { side: 'cop', gone: false }; v.hp = v.max = 230; v.cd = 2 + v.slot; v.bomb = 3 + v.slot * 1.3; v.ondead = () => { this.airT = 14; v.keep = false; Police.crime(2, 'cop'); };
  },
  fly(h, S, dt) {
    this.airT -= dt; this.helis = this.helis.filter(H => !H.gone && !H.dead); const spot = U.uSpot.value; let near = null, nd = 1e9;
    for (const H of this.helis.slice()) {
      const d = dist2(H.x, H.z, h.x, h.z); if (H.leave) { H.th = 0.5; H.fw = 1; if (d > 220) { H.keep = false; Cars.drop(H); } continue; } if (d < nd) { nd = d; near = H; }
      // Each one keeps its own side and height, so they do not fly into each other.
      const T0 = this.sees ? h : this.last, t = H.slot * 2.1 + U.uT.value * 0.12, r = this.helis.length > 1 ? 15 : 0, T = { x: T0.x + Math.sin(t) * r, z: T0.z + Math.cos(t) * r }, a = angDiff(H.rot, Math.atan2(T.x - H.x, T.z - H.z)), q = dist2(H.x, H.z, T.x, T.z); H.st = clamp(a * 1.5, -1, 1); H.fw = q > 26 ? clamp((q - 20) / 40, 0, 1) * (Math.abs(a) < 1 ? 1 : 0.1) : -0.3;
      const g = Math.max(City.floor(H.x + H.vx * 1.6, H.z + H.vz * 1.6, 300), h.y || 0) + 30 + H.slot * 6; H.th = clamp((g - H.y) * 0.12, -1, 1); if (!this.sees || Player.lost) continue;
      H.cd -= dt; if (S >= 5 && d < 60 && H.cd < 0) { H.cd = H.cb > 0 ? 0.12 : S > 5 ? 3.4 : 2.4; H.cb = H.cb > 0 ? H.cb - 1 : 7; const by = { x: H.x, y: H.y - 1.4, z: H.z, gun: 'rifle', side: 'cop', power: 0.3, car: H }, l = Math.hypot(h.x - H.x, h.y + 1 - H.y, h.z - H.z), m = 0.05; Combat.fire(by, [(h.x - H.x) / l + rnd(-m, m), (h.y + 1 - H.y) / l, (h.z - H.z) / l + rnd(-m, m)]); }
      H.bomb -= dt; if (S > 5 && d < 48 && H.bomb < 0 && !Hero.fall) { H.bomb = rnd(5, 7); Bombs.drop(H, h); }
    }
    if (near) { const T = this.sees ? h : this.last; spot.x = damp(spot.x, T.x, 3, dt); spot.y = damp(spot.y, T.z, 3, dt); spot.w = nd < 110 ? 7 : 0; } else spot.w = 0;
  },
  // ---- tanks: slow and strong. They stop to aim, then fire a shell you can dodge ----
  roll(h, S, dt) {
    this.tankT -= dt; if (S < 6) return; for (const c of this.tanks()) {
      if (c.fire) { this.exit(c); continue; } const T = this.sees ? h : this.last, d = dist2(c.x, c.z, h.x, h.z), y = (Hero.car ? h.ry : h.y) + 0.8, clear = this.sees && d < 85 && City.clear(c.x, c.ry + 2.1, c.z, h.x, y, h.z);
      c.hb = false; if (clear && d < 32) { c.th = Cars.fwd(c) > 1 ? -1 : 0; c.st = 0; c.hb = true; } else driveTo(c, T.x, T.z, c.s.max, dt, clear ? 60 : 12); const a = Math.atan2(h.x - c.x, h.z - c.z); if (this.sees) c.turret = turnTo(c.turret, a, 1.5 * dt); c.cd -= dt;
      if (clear && d > 6 && c.cd < 0 && !Player.lost && Math.abs(angDiff(c.turret, a)) < 0.06) { c.cd = rnd(4.2, 5.6); const t = d / 46, x = h.x + (h.vx || 0) * t * 0.7 + rnd(-1.5, 1.5), z = h.z + (h.vz || 0) * t * 0.7 + rnd(-1.5, 1.5); Combat.shell(c, x, y, z, { side: 'cop', car: c, x: c.x, z: c.z }); }
    }
  },
  calm() { return 9 + this.stars * 5; },
  exit(c) { const n = c.crew || 1; const d = Traffic.eject(c); if (d) { d.gone = true; for (let k = 0; k < n; k++) { const s = k % 2 ? -1 : 1; this.officer(c.x + Math.cos(c.rot) * s * 1.9 + (k > 1 ? 1 : 0), c.z - Math.sin(c.rot) * s * 1.9, this.stars); } } c.th = 0; c.driver = null; c.crew = 0; },
};

// ---- bombs from the helicopters. A red circle shows where each one will land ----
const Bombs = {
  list: [], init() { const g = new Geo(); g.ball(0, 0, 0, 0.26, 0.55, 0.26, 10, '#3a4034'); for (const a of [0, 1]) { g.at(0, 0, 0, a * Math.PI / 2); g.box(0, 0.4, 0, 0.6, 0.35, 0.05, '#c8452e', { no: '' }); } this.mesh = Cars.inst(g, 12); },
  drop(H, h) {
    if (this.list.length >= 12) return; const y = H.y - 1, fall = Math.sqrt(2 * Math.max(6, y - (h.y || 0)) / 20), lead = fall * 0.5; let dx = h.x + (Hero.car ? h.vx : Math.sin(Hero.rot) * Player.v0) * lead + rnd(-3.5, 3.5) - H.x, dz = h.z + (Hero.car ? h.vz : Math.cos(Hero.rot) * Player.v0) * lead + rnd(-3.5, 3.5) - H.z;
    const k = Math.min(1, 34 * fall / (Math.hypot(dx, dz) || 1)), vx = dx * k / fall, vz = dz * k / fall; this.list.push({ x: H.x, y, z: H.z, vx, vz, vy: 0, by: { side: 'cop', x: H.x, z: H.z }, gx: H.x + vx * fall, gz: H.z + vz * fall }); Snd.fx('launch', H.x, H.z, 0.7);
  },
  update(dt) {
    for (const b of this.list) { b.vy -= 20 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const g = Math.max(City.floor(b.x, b.z, b.y - b.vy * dt), SEA); if (b.y <= g + 0.3) { b.done = true; if (g <= SEA) Fx.splash(b.x, b.z, 16); Combat.blast(b.x, g + 0.3, b.z, 7, 80, b.by); } }
    this.list = this.list.filter(b => !b.done);
  },
  render() { const m = this.mesh; m.count = 0; for (const b of this.list) { m.setMatrixAt(m.count++, _m1.makeTranslation(b.x, b.y, b.z)); if (!Game.cut) Game.ring(b.gx, b.gz, 7, '#ff2a1a', undefined, 1.2); } m.instanceMatrix.needsUpdate = true; },
};
