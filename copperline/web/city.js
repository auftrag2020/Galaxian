'use strict';
// ---- The city: streets, buildings, hills and what you can bump into ----
const G0 = -420, PITCH = 84, LINES = 11, LAND = 436, SEA = -3, RIV = [98, 154];
const lineAt = i => G0 + i * PITCH;
const hasRoad = (i, j, horiz) => !horiz || i !== 6 || BRIDGES.includes(j); // from crossing (i,j) towards +x or +z
const TRACKS = [
  [[-168, -420, 0], [-168, -470, 2], [-110, -525, 9], [-25, -555, 16], [18, -615, 22], [-40, -668, 28], [-110, -645, 33], [-180, -615, 38], [-255, -645, 43], [-265, -712, 48], [-205, -752, 52], [-150, -712, 56]],
  [[252, -420, 0], [252, -475, 4], [228, -532, 9], [172, -572, 14], [96, -592, 18], [18, -615, 22]],
];
const HF = { x0: -480, z0: -930, c: 6, nx: 160, nz: 84 }; // the hills, as a grid of heights

const City = {
  cells: new Map(), boxes: [], rounds: [], ramps: [], places: [], spots: [], chunks: [], props: {}, nodes: [], glowAt: [],

  // ---- what is solid ----
  key: (a, b) => a * 1000 + b,
  put(o, x0, z0, x1, z1) { for (let a = Math.floor(x0 / 12); a <= Math.floor(x1 / 12); a++) for (let b = Math.floor(z0 / 12); b <= Math.floor(z1 / 12); b++) { const k = this.key(a, b); let c = this.cells.get(k); if (!c) this.cells.set(k, c = []); c.push(o); } },
  solid(x, z, w, d, y0, y1, o) { const b = { x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0, y1, ...o }; this.boxes.push(b); this.put(b, b.x0, b.z0, b.x1, b.z1); return b; },
  round(x, z, r, y1, o) { const b = { x, z, r, y0: -20, y1, ...o }; this.put(b, x - r, z - r, x + r, z + r); return b; },
  near(x, z) { return this.cells.get(this.key(Math.floor(x / 12), Math.floor(z / 12))) || []; },

  hill(x, z) { const g = this.hf, u = clamp((x - HF.x0) / HF.c, 0, HF.nx - 0.001), v = clamp((z - HF.z0) / HF.c, 0, HF.nz - 0.001), i = u | 0, j = v | 0, a = u - i, b = v - j, w = HF.nx + 1, k = j * w + i; return a + b < 1 ? g[k] + a * (g[k + 1] - g[k]) + b * (g[k + w] - g[k]) : g[k + w + 1] + (1 - a) * (g[k + w] - g[k + w + 1]) + (1 - b) * (g[k + 1] - g[k + w + 1]); },
  // Height of the land itself.
  land(x, z) {
    if (z < -LAND) return this.hill(x, z);
    const ax = Math.abs(x);
    if (z > LAND) { if (x > RIV[0] && x < RIV[1]) return -7; return Math.max(-9, 0.15 - (z - LAND) * 0.075 - Math.max(0, ax - LAND) * 0.6); }
    if (ax > LAND) return -9;
    const gx = ((x - G0) % PITCH + PITCH) % PITCH, gz = ((z - G0) % PITCH + PITCH) % PITCH, rx = Math.min(gx, PITCH - gx), rz = Math.min(gz, PITCH - gz);
    if (x > RIV[0] && x < RIV[1]) return rz < 8 && BRIDGES.includes(Math.round((z - G0) / PITCH)) ? 0 : -7;
    if (rx < 8) return 0; return rz < 8 && !(x > 84 && x < 168 && !BRIDGES.includes(Math.round((z - G0) / PITCH))) ? 0 : 0.15;
  },
  // The highest thing you could stand on at height y.
  floor(x, z, y = 1) {
    let h = this.land(x, z);
    for (const b of this.near(x, z)) if (b.r === undefined && b.y1 > h && b.y1 <= y + 0.75 && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) h = b.y1;
    for (const r of this.ramps) { const dx = x - r.x, dz = z - r.z; if (dx * dx + dz * dz > 120) continue; const s = Math.sin(r.rot), c = Math.cos(r.rot), f = dx * s + dz * c, q = dx * c - dz * s; if (Math.abs(q) < r.w / 2 && f > -r.l / 2 && f < r.l / 2) { const t = (f / r.l + 0.5) * r.h + r.y; if (t <= y + 1.2 && t > h) h = t; } }
    return h;
  },
  // Pushes a circle out of walls. Returns the push, or null.
  push(p, r, y, h, step = 0.6) {
    let hit = null;
    for (let pass = 0; pass < 2; pass++) for (let a = Math.floor((p.x - r) / 12); a <= Math.floor((p.x + r) / 12); a++) for (let b = Math.floor((p.z - r) / 12); b <= Math.floor((p.z + r) / 12); b++) {
      const c = this.cells.get(this.key(a, b)); if (!c) continue;
      for (const o of c) {
        if (o.off || o.y0 > y + h || o.y1 < y + step) continue; let nx, nz, d;
        if (o.r !== undefined) { nx = p.x - o.x; nz = p.z - o.z; const l = Math.hypot(nx, nz) || 0.01; d = r + o.r - l; if (d <= 0) continue; nx /= l; nz /= l; }
        else { const cx = clamp(p.x, o.x0, o.x1), cz = clamp(p.z, o.z0, o.z1); nx = p.x - cx; nz = p.z - cz; let l = Math.hypot(nx, nz); if (l > r) continue;
          if (l < 1e-4) { const e = [p.x - o.x0, o.x1 - p.x, p.z - o.z0, o.z1 - p.z], m = Math.min(...e), k = e.indexOf(m); nx = k === 0 ? -1 : k === 1 ? 1 : 0; nz = k === 2 ? -1 : k === 3 ? 1 : 0; d = m + r; } else { nx /= l; nz /= l; d = r - l; } }
        if (o.prop) { hit = hit || { nx: 0, nz: 0, d: 0 }; hit.prop = o; continue; }
        p.x += nx * d; p.z += nz * d; hit = { nx, nz, d, o, prop: hit && hit.prop };
      }
    }
    return hit;
  },
  // How far a straight line gets before it meets a wall or the ground.
  ray(x, y, z, dx, dy, dz, max) {
    let best = max; const seen = new Set(), n = Math.ceil(max / 6);
    for (let i = 0; i <= n; i++) {
      const t = i * 6; if (t > best + 6) break; const px = x + dx * t, pz = z + dz * t;
      for (let a = Math.floor((px - 3.5) / 12); a <= Math.floor((px + 3.5) / 12); a++) for (let b = Math.floor((pz - 3.5) / 12); b <= Math.floor((pz + 3.5) / 12); b++) {
        const k = this.key(a, b); if (seen.has(k)) continue; seen.add(k); const c = this.cells.get(k); if (!c) continue;
        for (const o of c) { if (o.off || o.prop) continue; const X0 = o.r === undefined ? o.x0 : o.x - o.r, X1 = o.r === undefined ? o.x1 : o.x + o.r, Z0 = o.r === undefined ? o.z0 : o.z - o.r, Z1 = o.r === undefined ? o.z1 : o.z + o.r;
          let t0 = 0, t1 = best; const f = (p, d, lo, hi) => { if (Math.abs(d) < 1e-6) { if (p < lo || p > hi) t1 = -1; return; } let q = (lo - p) / d, w = (hi - p) / d; if (q > w) [q, w] = [w, q]; if (q > t0) t0 = q; if (w < t1) t1 = w; };
          f(x, dx, X0, X1); if (t1 < t0) continue; f(z, dz, Z0, Z1); if (t1 < t0) continue; f(y, dy, o.y0, o.y1); if (t1 >= t0 && t0 < best) best = t0; }
      }
      if (this.land(px, pz) > y + dy * t && t > 0 && t < best) { let lo = Math.max(0, t - 6), hi = t; for (let q = 0; q < 5; q++) { const m = (lo + hi) / 2; if (this.land(x + dx * m, z + dz * m) > y + dy * m) hi = m; else lo = m; } if (hi < best) best = hi; }
    }
    return best;
  },
  clear(ax, ay, az, bx, by, bz) { const dx = bx - ax, dy = by - ay, dz = bz - az, l = Math.hypot(dx, dy, dz); return l < 0.5 || this.ray(ax, ay, az, dx / l, dy / l, dz / l, l) >= l - 0.4; },

  district(x, z) { if (z < -LAND) return 'Lookout Hills'; if (z > LAND) return z > 480 ? 'Marl Bay' : 'The Strand'; if (Math.abs(x) > LAND) return x > 0 && x < 540 ? 'The Docks' : 'Marl Bay'; return DISTRICTS[CITYMAP[clamp(Math.floor((z - G0) / PITCH), 0, 9)][clamp(Math.floor((x - G0) / PITCH), 0, 9)]]; },

  // ---- roads as a graph, for traffic, police and the route on the map ----
  graph() {
    const N = this.nodes; for (let j = 0; j < LINES; j++) for (let i = 0; i < LINES; i++) N.push({ id: N.length, x: lineAt(i), z: lineAt(j), i, j, to: [] });
    const join = (a, b) => { a.to.push(b); b.to.push(a); };
    for (let j = 0; j < LINES; j++) for (let i = 0; i < LINES; i++) { const n = N[j * LINES + i]; if (i < 10 && hasRoad(i, j, true)) join(n, N[j * LINES + i + 1]); if (j < 10) join(n, N[(j + 1) * LINES + i]); }
    const made = {}; for (const t of TRACKS) { let last = null; for (const [x, z] of t) { const k = x + ',' + z; let n = N.find(q => q.x === x && q.z === z) || made[k]; if (!n) { n = made[k] = { id: N.length, x, z, to: [], hill: true }; N.push(n); } if (last) join(last, n); last = n; } }
  },
  node(i, j) { return this.nodes[j * LINES + i]; },
  nearNode(x, z, street) { let b = null, d = 1e9; for (const n of this.nodes) { if (street && n.hill) continue; const q = dist2(x, z, n.x, n.z); if (q < d) { d = q; b = n; } } return b; },
  // Shortest way along the roads. Returns crossings.
  route(ax, az, bx, bz) {
    const s = this.nearNode(ax, az), e = this.nearNode(bx, bz), g = new Map([[s, 0]]), from = new Map(), open = [s], done = new Set();
    while (open.length) { let k = 0, bf = 1e9; for (let i = 0; i < open.length; i++) { const f = g.get(open[i]) + dist2(open[i].x, open[i].z, e.x, e.z); if (f < bf) { bf = f; k = i; } } const n = open.splice(k, 1)[0]; if (n === e) break; done.add(n);
      for (const m of n.to) { if (done.has(m)) continue; const c = g.get(n) + dist2(n.x, n.z, m.x, m.z); if (g.has(m) && g.get(m) <= c) continue; if (!g.has(m)) open.push(m); g.set(m, c); from.set(m, n); } }
    const out = [e]; let n = e; while (from.has(n)) { n = from.get(n); out.unshift(n); }
    const on = (a, b, x, z) => { const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz), t = ((x - a.x) * dx + (z - a.z) * dz) / (l * l); return t > 0 && t < 1 && Math.abs((x - a.x) * dz - (z - a.z) * dx) / l < 14; };
    if (out.length > 1 && on(out[0], out[1], ax, az)) out.shift(); if (out.length > 1 && on(out[out.length - 2], out[out.length - 1], bx, bz)) out.pop(); return out;
  },
  // Is the light green for someone driving along x (or along z)?
  light(n, alongX, t) { const c = (t + (n.i * 5 + n.j * 7) % 24) % 24; const s = alongX ? c : (c + 12) % 24; return s < 9.5 ? 2 : s < 11.5 ? 1 : 0; },

  // ---- building it ----
  geo(x, z) { const a = Math.floor((x - G0) / PITCH), b = Math.floor((z - G0) / PITCH), k = a + ',' + b; return this.work[k] || (this.work[k] = new Geo()); },
  prop(type, x, z, rot = 0, y, s = 1, tint) { const P = this.props[type]; const o = { x, z, y: y === undefined ? Math.max(0, this.land(x, z)) : y, rot, s, tint: tint || [1, 1, 1], fall: 0, fr: 0 }; P.list.push(o); if (P.r) { const c = this.round(x, z, P.r * s, o.y + P.h, P.breaks ? { prop: o } : {}); o.col = c; c.type = type; } return o; },

  build() {
    const R = this.R = seeded(2026); this.work = {}; this.hills(); this.graph(); this.makeProps(); this.signs();
    for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) this.block(i, j, CITYMAP[j][i], R);
    this.roads(R); this.edges(R); this.hillMesh(R);
    for (const k in this.work) { const w = this.work[k]; if (!w.p.length) continue; const m = new THREE.Mesh(w.build(), Gfx.mat); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; Gfx.scene.add(m); this.chunks.push(m); } this.work = null;
    this.instances();
  },
  signs() {
    const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle';
    SIGNS.forEach((t, i) => { const X = (i % 2) * 512, Y = (i >> 1) * 64; x.fillStyle = SIGNCOL[i]; x.fillRect(X, Y, 512, 64); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 3; x.strokeRect(X + 6, Y + 6, 500, 52); x.fillStyle = '#fff6e2'; let s = 42; do { x.font = `800 ${s}px "Barlow Condensed", "Arial Narrow", sans-serif`; s -= 2; } while (x.measureText(t).width > 470); x.fillText(t, X + 256, Y + 35); });
    const t = new THREE.CanvasTexture(c); t.generateMipmaps = true; t.anisotropy = 4; U.uSigns.value = t;
  },
  // A sign facing side n, s, e or w. x, z is the middle of its front.
  sign(g, name, x, y, z, w, h, side) {
    const i = Math.max(0, SIGNS.findIndex(t => t === name || t.startsWith(name + '  |'))), u = (i % 2) * 0.5, v = 1 - ((i >> 1) + 1) / 16, o = { s: S.SIGN, uv: [u + 0.004, v + 0.004, u + 0.496, v + 0.0585] }, k = w / 2;
    if (side === 's') g.quad([x - k, y, z], [x + k, y, z], [x + k, y + h, z], [x - k, y + h, z], '#fff', o); else if (side === 'n') g.quad([x + k, y, z], [x - k, y, z], [x - k, y + h, z], [x + k, y + h, z], '#fff', o);
    else if (side === 'e') g.quad([x, y, z + k], [x, y, z - k], [x, y + h, z - k], [x, y + h, z + k], '#fff', o); else g.quad([x, y, z - k], [x, y, z + k], [x, y + h, z + k], [x, y + h, z - k], '#fff', o);
  },

  roads(R) {
    const asph = '#5b5d61', o = { s: S.ROAD };
    for (let j = 0; j < LINES; j++) for (let i = 0; i < LINES; i++) {
      const x = lineAt(i), z = lineAt(j), g = this.geo(Math.min(x + 1, 419), Math.min(z + 1, 419)); g.flat(x - 8, z - 8, x + 8, z + 8, 0, asph, { s: S.CROSS });
      if (j < 10) { const a = z + 8, b = z + 76; g.quad([x - 8, 0, b], [x + 8, 0, b], [x + 8, 0, a], [x - 8, 0, a], asph, { ...o, uv: [8, 68, -8, 0] }); }
      if (i < 10 && hasRoad(i, j, true)) { const a = x + 8, b = x + 76; g.quad([a, 0, z - 8], [a, 0, z + 8], [b, 0, z + 8], [b, 0, z - 8], asph, { ...o, uv: [-8, 0, 8, 68] }); }
      for (const v of [0, 1]) { // lamps, parked cars, signals
        if (v ? j === 10 : i === 10 || !hasRoad(i, j, true)) continue; const bridge = !v && i === 6;
        for (let k = 0; k < 3; k++) for (const sd of [-1, 1]) { const t = 14 + 28 * k; if (v) this.prop('lamp', x + sd * 9, z + t, sd > 0 ? -Math.PI / 2 : Math.PI / 2, 0.15); else if (!bridge || k !== 1) this.prop('lamp', x + t, z + sd * 9, sd > 0 ? Math.PI : 0, 0.15); }
        if (!bridge) for (const sd of [-1, 1]) for (let q = 0; q < 6; q++) if (R() < 0.42) { const t = 16 + q * 9.5; this.spots.push(v ? { x: x + sd * 6.6, z: z + t, rot: sd > 0 ? Math.PI : 0, curb: 1 } : { x: x + t, z: z + sd * 6.6, rot: sd > 0 ? Math.PI / 2 : -Math.PI / 2, curb: 1 }); }
      }
      if (i > 0 && j > 0 && i < 10 && j < 10) for (const [a, b, r] of [[1, 1, Math.PI], [-1, 1, Math.PI / 2], [-1, -1, 0], [1, -1, -Math.PI / 2]]) this.prop('signal', x + a * 8.8, z + b * 8.8, r, 0.15);
    }
    for (const j of BRIDGES) { // bridges over the river
      const z = lineAt(j), g = this.geo(126, Math.min(z + 1, 419)); for (const s of [-1, 1]) { g.box(126, -1.1, z + s * 8.25, 60, 2.1, 0.5, '#8f8a80', { no: '' }); this.solid(126, z + s * 8.25, 60, 0.5, -1.1, 1); for (let k = 0; k < 5; k++) { const x = 100 + k * 13; g.box(x, 1, z + s * 8.25, 0.9, 0.7, 0.9, '#b8653a'); } const A = []; for (let k = 0; k <= 10; k++) A.push([98 + k * 5.6, 1 + Math.sin(k / 10 * Math.PI) * 9]); for (let k = 0; k < 10; k++) { const [x0, y0] = A[k], [x1, y1] = A[k + 1], q = z + s * 8.25; for (const f of [-0.3, 0.3]) f > 0 ? g.quad([x0, y0, q + f], [x1, y1, q + f], [x1, y1 + 0.8, q + f], [x0, y0 + 0.8, q + f], '#b8653a') : g.quad([x1, y1, q + f], [x0, y0, q + f], [x0, y0 + 0.8, q + f], [x1, y1 + 0.8, q + f], '#b8653a'); g.quad([x0, y0 + 0.8, q + 0.3], [x1, y1 + 0.8, q + 0.3], [x1, y1 + 0.8, q - 0.3], [x0, y0 + 0.8, q - 0.3], '#c97a4a'); if (k) g.box(x0, 0.9, q, 0.18, y0 - 0.8, 0.18, '#a85a34'); } }
      g.quad([98, -1.1, z - 8], [154, -1.1, z - 8], [154, -1.1, z + 8], [98, -1.1, z + 8], '#6a665e'); for (const x of [112, 140]) { g.box(x, -8, z, 3, 7, 14, '#7d776c'); this.solid(x, z, 3, 14, -8, -1); }
    }
  },
  edges(R) { // the rim of the city, the beach, the docks and the sea wall
    const pave = '#a39c90', P = { s: S.PAVE };
    for (let k = 0; k < 10; k++) {
      const a = lineAt(k), b = a + PITCH; let g = this.geo(-419, a + 1); g.flat(-LAND, a - (k ? 0 : 16), -428, b + (k === 9 ? 16 : 0), 0.15, pave, P); g.quad([-LAND, -7, a - 16], [-LAND, -7, b + 16], [-LAND, 0.15, b + 16], [-LAND, 0.15, a - 16], '#857c6e', { s: S.WOOD });
      g.box(-LAND + 0.2, 0.15, a + 42, 0.3, 0.95, 84, '#8f8576'); this.solid(-LAND + 0.2, a + 42, 0.3, 84, 0, 1.1);
      g = this.geo(419, a + 1); g.flat(428, a - (k ? 0 : 16), LAND, b + (k === 9 ? 16 : 0), 0.15, pave, P); g.quad([LAND, -7, b + 16], [LAND, -7, a - 16], [LAND, 0.15, a - 16], [LAND, 0.15, b + 16], '#857c6e', { s: S.WOOD });
      const river = k === 6; g = this.geo(a + 1, 419); if (river) { g.flat(a, 428, 98, LAND, 0.15, pave, P); g.flat(154, 428, b, LAND, 0.15, pave, P); } else g.flat(a, 428, b, LAND, 0.15, pave, P);
      g = this.geo(a + 1, -419); if (river) { g.flat(a, -LAND, 98, -428, 0.15, pave, P); g.flat(154, -LAND, b, -428, 0.15, pave, P); } else g.flat(a, -LAND, b, -428, 0.15, '#6f8a4a', { s: S.GRASS });
      if (river) { for (const j of [0, 10]) { const z = lineAt(j); g.box(126, -1, z + (j ? 8.2 : -8.2), 0, 0, 0, pave); } }
      // beach
      g = this.geo(a + 1, 441); const x0 = k === 7 ? 154 : a - (k ? 0 : 12), x1 = k === 5 ? 98 : b + (k === 9 ? 12 : 0); const strips = river ? [[84, 98], [154, 168]] : [[x0 === 154 ? 168 : x0, x1 === 98 ? 84 : x1]];
      for (const [p, q] of strips) for (const [u, v] of [[LAND, 456], [456, 476], [476, 520]]) g.quad([p, 0.15 - (v - LAND) * 0.075, v], [q, 0.15 - (v - LAND) * 0.075, v], [q, 0.15 - (u - LAND) * 0.075, u], [p, 0.15 - (u - LAND) * 0.075, u], '#dcc692', { s: S.SAND });
      if (!river) for (let q = 0; q < 7; q++) { const x = a + 6 + R() * 72, z = 442 + R() * 22; this.prop('brolly', x, z, R() * 6, this.land(x, z), 1, rgb(pick0(R, ['#d8482a', '#2a86a8', '#e0b02e', '#e8e2d2', '#3f8f60']))); }
      if (!river) for (let q = 0; q < 4; q++) this.prop('palm', a + 14 + q * 20, 433, R() * 6, 0.15, 0.85 + R() * 0.35);
    }
    for (const x of RIV) for (let j = 0; j < 10; j++) { const a = lineAt(j) - (j ? 0 : 16), b = lineAt(j + 1) + (j === 9 ? 16 : 0), g = this.geo(x, lineAt(j) + 1), e = x === 98; if (e) g.quad([x, -8, b], [x, -8, a], [x, 0.15, a], [x, 0.15, b], '#8a8070', { s: S.WOOD }); else g.quad([x, -8, a], [x, -8, b], [x, 0.15, b], [x, 0.15, a], '#8a8070', { s: S.WOOD }); for (let q = 0; q < 6; q++) g.box(x + (e ? -0.4 : 0.4), 0.15, a + 7 + q * 14, 0.35, 0.8, 0.35, '#4a4640'); }
    // the pier, with a wheel at the end
    let g = this.geo(-125, 470); g.box(-126, -0.35, 490, 16, 0.5, 110, '#8f7452', { topc: '#a98a60', top: { s: S.WOOD } }); this.solid(-126, 490, 16, 110, -0.35, 0.15); for (let q = 0; q < 8; q++) for (const s of [-1, 1]) { g.cyl(-126 + s * 7, -9, 446 + q * 13, 0.35, 0.35, 8.7, 6, '#5a4630'); g.box(-126 + s * 7.8, 0.15, 446 + q * 13, 0.15, 1, 0.15, '#e8e2d2'); } for (const s of [-1, 1]) g.box(-126 + s * 7.8, 1.05, 490, 0.12, 0.12, 108, '#e8e2d2');
    g.box(-126, 0.15, 536, 13, 4, 8, '#2a86a8', { s: S.SHOP, topc: '#e8e2d2' }); this.solid(-126, 536, 13, 8, 0, 4.2); this.sign(g, 'ARCADE', -126, 4.2, 532, 9, 1.4, 'n'); this.wheelAt = [-126, 20, 552];
    g.box(-126, -0.35, 552, 26, 0.5, 20, '#8f7452', { topc: '#a98a60', top: { s: S.WOOD } }); this.solid(-126, 552, 26, 20, -0.35, 0.15); for (const s of [-1, 1]) for (const d of [-1, 1]) g.quad([-126 + d * 9, 0, 552 + s * 2.2], [-126 + d * 9 - 0.8, 0, 552 + s * 2.2], [-126 - 0.4, 20, 552 + s * 2.2], [-126 + 0.4, 20, 552 + s * 2.2], '#e8e2d2').quad([-126 + d * 9 - 0.8, 0, 552 + s * 2.2], [-126 + d * 9, 0, 552 + s * 2.2], [-126 + 0.4, 20, 552 + s * 2.2], [-126 - 0.4, 20, 552 + s * 2.2], '#e8e2d2');
    // docks: long quays, cranes and a freighter
    for (const z of [-210, 0, 210]) { g = this.geo(440, z); g.box(486, -6, z, 100, 6.15, 34, '#8b8478', { top: { s: S.PAVE }, topc: '#8f887b' }); this.solid(486, z, 100, 34, -6, 0.15); this.crane(g, 470, z); for (let q = 0; q < 5; q++) { const x = 500 + (q % 3) * 14, s = q > 2 ? 1 : -1; this.crates(g, x, z + s * 11, R, 1 + (R() * 3 | 0)); } }
    this.ship(this.geo(500, 105), 494, 105, R); this.boatSpots = [[446, -120, Math.PI / 2], [126, 200, 0], [-112, 500, 0], [446, 300, Math.PI / 2], [126, -330, 0]];
    // hills: a mast on the summit, a cabin, a viewpoint
    g = this.geo(-150, -712); const y = this.land(-150, -712); g.box(-150, y - 1, -735, 7, 4.2, 5, '#a8a294', { s: S.METAL }); this.solid(-150, -735, 7, 5, y - 1, y + 3.2); for (let k = 0; k < 12; k++) { const w = 3.4 - k * 0.24; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) g.box(-150 + a * w / 2, y - 1 + k * 4, -722 + b * w / 2, 0.22, 4.1, 0.22, k % 2 ? '#e6e0d6' : '#c43a2a'); g.box(-150, y + 3 + k * 4, -722, w, 0.15, w, '#b8b2a6'); } this.solid(-150, -722, 3.4, 3.4, y - 1, y + 46); this.glowAt.push([-150, y + 48, -722, '#ff2a1a', 0.7]); this.mast = { x: -150, z: -712, y };
  },
  crane(g, x, z) { const c = '#c4602c'; for (const a of [-6, 6]) for (const b of [-9, 9]) { g.box(x + a, 0.15, z + b, 1.1, 24, 1.1, c); this.solid(x + a, z + b, 1.1, 1.1, 0, 24); } for (const b of [-9, 9]) g.box(x, 14, z + b, 12, 1, 0.8, c); g.box(x, 24, z, 14, 1.5, 20, c); g.box(x + 16, 26, z, 62, 1.6, 2, '#d8793e'); g.box(x - 2, 27.6, z, 5, 4, 4, '#e8e2d2', { s: S.FLATS }); for (const k of [30, 44]) g.box(x + k, 18, z, 0.12, 8, 0.12, '#2a2a2a'); this.glowAt.push([x + 47, 28.4, z, '#ff2a1a', 0.5]); },
  crates(g, x, z, R, n, turn) { for (let k = 0; k < n; k++) { const c = pick0(R, ['#b04a2a', '#2f6b8a', '#3f7a55', '#c49a2e', '#8a8f94', '#7a3b4a']), w = turn ? 2.5 : 12, d = turn ? 12 : 2.5; g.box(x, 0.15 + k * 2.65, z, w, 2.6, d, c, { s: S.METAL, seed: 0.9, topc: c }); } this.solid(x, z, turn ? 2.5 : 12, turn ? 12 : 2.5, 0, 0.15 + n * 2.65); },
  ship(g, x, z, R) { const ring = (Z, w, y0, y1) => [[x - w, y1, Z], [x - w * 0.82, y0, Z], [x + w * 0.82, y0, Z], [x + w, y1, Z]], A = [ring(z - 62, 7, -4, 5), ring(z - 50, 10, -6, 4), ring(z + 34, 10, -6, 4), ring(z + 52, 6, -5, 6), ring(z + 64, 0.6, -2, 8)]; g.loft(A, '#8a2f24', {}, (j, k) => k === 3 ? ['#6f6a60', { s: S.WOOD }] : k === 1 ? ['#3a1a16', {}] : null);
    this.solid(x, z - 8, 20, 108, -6, 4.2); g.box(x, 4, z - 48, 16, 12, 14, '#e8e2d2', { s: S.FLATS }); this.solid(x, z - 48, 16, 14, 4, 16); g.box(x, 16, z - 47, 19, 3, 8, '#e8e2d2', { s: S.SHOP }); g.cyl(x, 16, z - 53, 1.8, 1.6, 7, 10, '#c4602c'); for (let i = 0; i < 4; i++) for (const s of [-5, 0, 5]) { const n = 1 + (R() * 3 | 0), Z = z - 30 + i * 15; for (let k = 0; k < n; k++) g.box(x + s, 4 + k * 2.65, Z, 2.5, 2.6, 12, pick0(R, ['#b04a2a', '#2f6b8a', '#3f7a55', '#c49a2e', '#8a8f94']), { s: S.METAL, seed: 0.9 }); this.solid(x + s, Z, 2.5, 12, 4, 4 + n * 2.65); }
    g.box(x - 36, -6, z - 24, 44, 6.15, 9, '#8b8478', { top: { s: S.PAVE }, topc: '#8f887b' }); this.solid(x - 36, z - 24, 44, 9, -6, 0.15); g.quad([x - 26, 0.17, z - 21], [x - 9.8, 4.25, z - 21], [x - 9.8, 4.25, z - 27], [x - 26, 0.17, z - 27], '#a9774a', { s: S.WOOD }); g.quad([x - 26, 0.1, z - 27], [x - 9.8, 4.1, z - 27], [x - 9.8, 4.1, z - 21], [x - 26, 0.1, z - 21], '#5a4630'); this.ramps.push({ x: x - 17.9, z: z - 24, rot: Math.PI / 2, w: 6, l: 16.4, h: 4.1, y: 0.15, still: true }); this.shipAt = { x, z, y: 4.2 }; },

  hills() {
    const w = HF.nx + 1, h = HF.nz + 1, H = this.hf = new Float32Array(w * h), P = this.pathMap = new Float32Array(w * h), hh = (a, b) => { const q = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return q - Math.floor(q); }, ns = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return lerp(lerp(hh(i, j), hh(i + 1, j), u), lerp(hh(i, j + 1), hh(i + 1, j + 1), u), v); };
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = HF.x0 + i * HF.c, z = HF.z0 + j * HF.c, b = (cx, cz, r, k) => k * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (r * r)); let y = b(-170, -700, 130, 52) + b(40, -640, 100, 24) + b(260, -640, 110, 34) + b(-330, -560, 90, 20);
      y += (ns(x * 0.02, z * 0.02) - 0.35) * 16 + (ns(x * 0.06, z * 0.06) - 0.5) * 5; y = lerp(0.15, Math.max(y, 0.6), smooth(-440, -500, z)); const edge = Math.min(smooth(462, 400, Math.abs(x)), smooth(-900, -830, z)); y = lerp(-8, y, z > -446 ? smooth(470, 440, Math.abs(x)) : edge); const riv = smooth(34, 24, Math.abs(x - 126)) * smooth(-530, -500, z); y = lerp(y, -7, riv);
      let bd = 1e9, by = 0; for (const t of TRACKS) for (let k = 0; k < t.length - 1; k++) { const [ax, az, ay] = t[k], [cx, cz, cy] = t[k + 1], dx = cx - ax, dz = cz - az, q = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1), d = Math.hypot(x - ax - dx * q, z - az - dz * q); if (d < bd) { bd = d; by = lerp(ay, cy, q); } }
      const top = dist2(x, z, -150, -716); if (top < 40) { y = lerp(56, y, smooth(20, 40, top)); } if (z < -438) y = lerp(by + 0.1, y, smooth(8, 26, bd)); H[j * w + i] = y; P[j * w + i] = Math.max(smooth(8, 4, bd), smooth(17, 13, top));
    }
  },
  hillMesh(R) {
    const w = HF.nx + 1, H = this.hf, g0 = rgb('#7d9150'), g1 = rgb('#a39a5a'), dirt = rgb('#a5845a'), sand = rgb('#cdb98a');
    for (let bz = 0; bz < 3; bz++) for (let bx = 0; bx < 4; bx++) {
      const g = new Geo(), i0 = bx * 40, j0 = bz * 28; for (let j = j0; j <= j0 + 28; j++) for (let i = i0; i <= i0 + 40; i++) { const k = j * w + i, x = HF.x0 + i * HF.c, z = HF.z0 + j * HF.c, y = H[k], L = H[Math.max(k - 1, 0)], Q = H[Math.min(k + 1, H.length - 1)], T = H[Math.max(k - w, 0)], B = H[Math.min(k + w, H.length - 1)], nx = L - Q, nz = T - B, l = Math.hypot(nx, 12, nz), p = this.pathMap[k], m = 0.5 + 0.5 * Math.sin(x * 0.013 + z * 0.021), low = smooth(1.5, -1, y); g.vert(x, y, Math.min(z, -LAND + 0), nx / l, 12 / l, nz / l, x, z, [0, 1, 2].map(q => lerp(lerp(lerp(g0[q], g1[q], m), sand[q], low), dirt[q], p)), { s: S.DIRT }); }
      for (let j = 0; j < 28; j++) for (let i = 0; i < 40; i++) { if (HF.z0 + (j0 + j) * HF.c >= -LAND) continue; const a = j * 41 + i, b = a + 41; g.i.push(a, b, a + 1, a + 1, b, b + 1); }
      const m = new THREE.Mesh(g.build(), Gfx.mat); m.receiveShadow = true; m.castShadow = true; m.matrixAutoUpdate = false; Gfx.scene.add(m); this.chunks.push(m);
    }
    for (let k = 0; k < 520; k++) { const x = -420 + R() * 840, z = -450 - R() * 400, y = this.land(x, z); if (y < 1) continue; let bd = dist2(x, z, -150, -716) - 12; for (const t of TRACKS) for (let q = 0; q < t.length - 1; q++) { const [ax, az] = t[q], [cx, cz] = t[q + 1], dx = cx - ax, dz = cz - az, s = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1); bd = Math.min(bd, Math.hypot(x - ax - dx * s, z - az - dz * s)); } if (bd < 9) continue; this.prop(R() < 0.72 ? 'pine' : 'tree', x, z, R() * 6, y - 0.2, 0.8 + R() * 0.7); }
    this.ramps.push({ x: -60, z: -540, rot: Math.atan2(85, -30), w: 6, l: 9, h: 2.6, y: 12.5 });
  },
};
const pick0 = (R, a) => a[R() * a.length | 0];
