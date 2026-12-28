'use strict';
// How the other fighters decide what to do. Better rivals react sooner, aim closer and dodge more.
function flow(m, gx, gz) {
  const p = m.shut(gx, gz) ? m.free(gx, gz) : [gx, gz], g = Math.round(p[1]) * m.W + Math.round(p[0]); let d = m.flows.get(g); if (d) return d; if (m.flows.size > 60) m.flows.clear();
  d = new Int16Array(m.W * m.H).fill(-1); const q = [g]; d[g] = 0; for (let h = 0; h < q.length; h++) { const c = q[h], x = c % m.W, z = (c - x) / m.W; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = x + a, j = z + b, n = j * m.W + i; if (i >= 0 && j >= 0 && i < m.W && j < m.H && d[n] < 0 && !m.shut(i, j)) { d[n] = d[c] + 1; q.push(n); } } } m.flows.set(g, d); return d;
}
function wayTo(m, f, gx, gz) {
  const dist = hyp(gx - f.x, gz - f.z); if (dist < 0.15) return [0, 0]; if (dist < 9 && m.sight(f.x, f.z, gx, gz, true)) return [(gx - f.x) / dist, (gz - f.z) / dist];
  const d = flow(m, gx, gz), x = Math.round(f.x), z = Math.round(f.z); let best = d[z * m.W + x], bx = x, bz = z; if (best < 0) best = 1e4;
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const i = x + a, j = z + b; if ((!a && !b) || i < 0 || j < 0 || i >= m.W || j >= m.H || m.shut(i, j) || (a && b && (m.shut(i, z) || m.shut(x, j)))) continue; const v = d[j * m.W + i]; if (v >= 0 && v < best) { best = v; bx = i; bz = j; } }
  const dx = bx - f.x, dz = bz - f.z, n = hyp(dx, dz) || 1; return [dx / n, dz / n];
}
function botThink(m, f, dt) {
  const b = f.bot || (f.bot = { t: m.rnd() * 0.3, side: m.rnd() < 0.5 ? 1 : -1, fire: 0.5, off: m.rnd() * 6.28, lane: (f.i % 3) - 1, scared: false }), c = f.ctl, s = m.skillOf ? m.skillOf(f) : m.skill; b.t -= dt; b.fire -= dt;
  if (b.t <= 0) { b.t = 0.28 - s * 0.16; b.goal = decide(m, f, b, s); if (m.rnd() < 0.14) b.side *= -1; }
  let mx = 0, mz = 0; const e = b.foe && m.live(b.foe) && !m.hidden(b.foe, f.team) ? b.foe : null, a = f.def.atk, carry = m.lamp && m.lamp.by === f;
  if (b.goal) { const g = b.goal; if (hyp(g.x - f.x, g.z - f.z) > (g.r || 0.3)) [mx, mz] = wayTo(m, f, g.x, g.z); else if (g.r) { mx = Math.cos(b.off + m.time * 0.9) * 0.5; mz = Math.sin(b.off + m.time * 0.9) * 0.5; } }
  if (e) {
    const dx = e.x - f.x, dz = e.z - f.z, d = hyp(dx, dz) || 1, reach = a.kind === 'dash' ? a.range + 1.2 : a.range, see = a.kind === 'pot' || m.sight(f.x, f.z, e.x, e.z);
    if (b.mode === 'fight' && !carry) { const want = reach * (a.range < 4 ? 0.45 : 0.74), k = clamp((d - want) / 1.2, -1, 1); if (see && d < reach + 0.5) { mx = dx / d * k - dz / d * b.side * 0.75; mz = dz / d * k + dx / d * b.side * 0.75; if (m.shut(f.x + mx * 0.9, f.z + mz * 0.9)) b.side *= -1; } else [mx, mz] = wayTo(m, f, e.x, e.z); }
    if (!carry && b.fire <= 0 && see && d < reach + 0.2 && f.ammo >= (b.mode === 'fight' && e.hp < e.maxHp * 0.5 ? 1 : 1.3 - s * 0.3)) {
      const v = a.speed > 2 ? d / a.speed : a.speed || 0.12, lead = v * (0.25 + 0.7 * s) , er = (1 - s) * 0.32 + 0.03, an = Math.atan2(dz + (e.vz || 0) * lead, dx + (e.vx || 0) * lead) + (m.rnd() - 0.5) * 2 * er; c.fire = { x: Math.cos(an), z: Math.sin(an), d: d + (m.rnd() - 0.5) * er * 4 }; b.fire = 0.42 + (1 - s) * 0.75 + m.rnd() * 0.4;
    }
    if (f.sup >= 1 && m.rnd() < dt * (1 + s * 4)) useSuper(m, f, b, e, dx, dz, d, s);
  } else if (f.sup >= 1 && f.def.sup.kind === 'boil' && f.hp < f.maxHp * 0.45) c.sup = { x: 1, z: 0 };
  if (!carry && s > 0.25) for (const q of m.shots) if (q.team !== f.team && !q.home) { const rx = f.x - q.x, rz = f.z - q.z, al = rx * q.dx + rz * q.dz, si = rx * q.dz - rz * q.dx; if (al > 0 && al < 4.5 && Math.abs(si) < 0.7) { if (b.seen !== q) { b.seen = q; b.dodge = m.rnd() < s * 0.75; } if (b.dodge) { const g = Math.sign(si) || 1; mx = q.dz * g; mz = -q.dx * g; } break; } }
  for (const z of m.zones) if (z.team !== f.team) { const d = hyp(f.x - z.x, f.z - z.z); if (d < z.r + 0.3 && !carry) { mx += (f.x - z.x) / (d || 1) * 1.4; mz += (f.z - z.z) / (d || 1) * 1.4; } }
  const k = Math.min(1, dt * 14); c.mx += (mx - c.mx) * k; c.mz += (mz - c.mz) * k;
}
function useSuper(m, f, b, e, dx, dz, d, s) {
  const u = f.def.sup, c = f.ctl, go = q => { c.sup = { x: dx, z: dz, d: q ?? d }; }; if (e.kind === 'b') return; if (m.lamp && m.lamp.by === f && u.kind !== 'boil' && u.kind !== 'toll' && u.kind !== 'cart') return;
  switch (u.kind) {
    case 'leap': if (d < u.range && (e.hp < e.maxHp * 0.6 || f.hp < f.maxHp * 0.35)) { if (f.hp < f.maxHp * 0.35) c.sup = { x: -dx, z: -dz, d: u.range }; else go(); } break;
    case 'swap': if (d < u.range && f.hp > f.maxHp * 0.4) go(); break; case 'toll': if (d < u.r - 0.4) go(); break; case 'boil': if (d < u.r || f.hp < f.maxHp * 0.5) go(); break;
    case 'finale': if (d < 9.5) go(); break; case 'rain': if (d < u.range) go(); break; case 'roll': if (d < 6) go(); break; case 'cart': if (d < 6) go(2); break;
  }
}
function decide(m, f, b, s) {
  let foe = null, bd = 1e9; const mid = { x: (m.W - 1) / 2, z: (m.H - 1) / 2 }, view = Math.max(8, f.def.atk.range + 1.5);
  m.foes(f.team, e => { if (m.hidden(e, f.team)) return; let d = hyp(e.x - f.x, e.z - f.z); if (d > view) return; d += e.kind === 'b' ? 4 : 0; d -= (1 - e.hp / e.maxHp) * 2.5; if (m.lamp && m.lamp.by === e) d -= 5; if (e === b.foe) d -= 0.8; if (d < bd) { bd = d; foe = e; } }); b.foe = foe;
  const low = f.hp / f.maxHp; b.scared = b.scared ? low < 0.7 : low < 0.2 + 0.14 * s; b.mode = foe && foe.kind !== 'b' ? 'fight' : 'go';
  const flee = () => { b.mode = 'go'; const dx = f.x - foe.x, dz = f.z - foe.z, n = hyp(dx, dz) || 1; let best = null, bs = -1e9; for (let i = 0; i < 8; i++) { const a = Math.atan2(dz, dx) + (i - 3.5) * 0.45, x = f.x + Math.cos(a) * 4, z = f.z + Math.sin(a) * 4; if (m.shut(x, z)) continue; let v = hyp(x - foe.x, z - foe.z) + (m.sight(x, z, foe.x, foe.z) ? 0 : 2); if (m.mode === 'last' && hyp(x - mid.x, z - mid.z) > m.light - 1.5) v -= 8; if (v > bs) { bs = v; best = { x, z }; } } return best || { x: f.start[0], z: f.start[1] }; };
  if (m.mode === 'last') {
    const out = hyp(f.x - mid.x, f.z - mid.z); if (out > m.light - 2.5) { if (!foe || out > m.light - 0.8) b.mode = 'go'; return mid; } if (b.scared && foe && foe.kind !== 'b') return flee();
    let j = null, jd = 7; for (const q of m.jars) { const d = hyp(q.x - f.x, q.z - f.z); if (d < jd && hyp(q.x - mid.x, q.z - mid.z) < m.light) { jd = d; j = q; } } if (j && (!foe || foe.kind === 'b' || jd < 3)) { b.mode = 'go'; return j; }
    if (b.mode === 'fight' && m.time < 50 && bd > f.def.atk.range + 1 && m.alive > 4) b.mode = 'go'; if (b.mode === 'fight') return foe;
    let x = null, xd = 1e9; for (const q of m.boxes) if (!q.dead && hyp(q.x - mid.x, q.z - mid.z) < m.light) { const d = hyp(q.x - f.x, q.z - f.z); if (d < xd) { xd = d; x = q; } } if (x && xd < 13) return { x: x.x, z: x.z, r: Math.min(f.def.atk.range * 0.7, 3) }; return { x: mid.x + Math.cos(b.off) * m.light * 0.4, z: mid.z + Math.sin(b.off) * m.light * 0.4, r: 1.2 };
  }
  if (m.mode === 'run') {
    const l = m.lamp, home = m.shrines[f.team]; if (l.by === f) { b.mode = 'go'; return { x: home[0], z: home[1] }; } if (b.scared && foe && !(l.by && l.by.team !== f.team && l.by === foe)) return flee();
    if (l.by && l.by.team === f.team) { if (foe && bd < 6) return foe; const k = l.by; return { x: k.x + (m.W / 2 - k.x) * 0.18, z: k.z + b.lane * 1.6, r: 1 }; }
    if (l.by) { const h = m.shrines[l.by.team]; if (foe !== l.by && (!foe || bd > 3.5)) { b.mode = 'go'; return { x: l.by.x + (h[0] - l.by.x) * 0.3, z: l.by.z + (h[1] - l.by.z) * 0.3 }; } return foe; }
    const d = hyp(l.x - f.x, l.z - f.z), first = !m.fighters.some(q => q !== f && q.team === f.team && m.live(q) && hyp(q.x - l.x, q.z - l.z) < d); if (first && (!foe || d < 3.5 || bd > 4)) { b.mode = 'go'; return l; } return foe || { x: l.x - (f.team ? -1.6 : 1.6), z: clamp(l.z + b.lane * 3, 0, m.H - 1), r: 1 };
  }
  if (b.scared && foe) return flee(); const c = m.cart, cd = hyp(c.x - f.x, c.z - f.z); if (cd > 2.7 && (!foe || cd > 5 || bd > f.def.atk.range)) { b.mode = 'go'; return { x: c.x, z: c.z, r: 2 }; } if (b.mode === 'fight' && cd > 2.4 && c.owner !== f.team) b.mode = 'go'; return b.mode === 'fight' ? foe : { x: c.x, z: c.z, r: 1.9 };
}
if (typeof module !== 'undefined') module.exports = { botThink };
