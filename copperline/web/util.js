'use strict';
// ---- Small helpers, saved options and the geometry builder ----
const TAU = Math.PI * 2, $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k;
const damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const dampAng = (a, b, k, dt) => a + angDiff(a, b) * (1 - Math.exp(-k * dt));
const turnTo = (a, b, max) => a + clamp(angDiff(a, b), -max, max);
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const dist2 = (x, z, a, b) => Math.hypot(x - a, z - b);
const seeded = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], chance = p => Math.random() < p;
const money = n => '$' + Math.round(n).toLocaleString('en-US');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const TOUCH = matchMedia('(pointer: coarse)').matches || /[?&]touch/.test(location.search);

const store = {
  get(k, d) { try { const v = localStorage.getItem('copperline.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('copperline.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem('copperline.' + k); } catch (e) { /* nothing to remove */ } },
};
const Opt = Object.assign({ gfx: TOUCH ? 1 : 2, music: 0.7, fx: 0.9, voice: 1, look: 1, invert: false, steer: 'stick', auto: true }, store.get('options', {}));
const saveOpt = () => store.set('options', Opt);

const _colors = {};
function rgb(c) { // any CSS colour as linear numbers
  if (Array.isArray(c)) return c;
  if (!_colors[c]) { const q = new THREE.Color(c); _colors[c] = [q.r, q.g, q.b]; }
  return _colors[c];
}
const shade = (c, k) => rgb(c).map(v => v * k);

// Collects many simple shapes into one mesh. Every vertex carries a colour, uv in metres, and four numbers:
// style (how the city shader draws it), seed, paint (1 takes the colour of the car or person) and glow.
class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.a = []; this.i = []; this.ox = this.oy = this.oz = 0; this.rot = 0; }
  at(x, y, z, rot = 0) { this.ox = x; this.oy = y; this.oz = z; this.rot = rot; this.cs = Math.cos(rot); this.sn = Math.sin(rot); return this; }
  vert(x, y, z, nx, ny, nz, u, v, c, o) {
    if (this.rot) { const a = this.cs, b = this.sn; [x, z] = [x * a + z * b, z * a - x * b]; [nx, nz] = [nx * a + nz * b, nz * a - nx * b]; }
    this.p.push(x + this.ox, y + this.oy, z + this.oz); this.n.push(nx, ny, nz); this.c.push(c[0], c[1], c[2]); this.u.push(u, v);
    this.a.push(o.s || 0, o.seed || 0, o.paint || 0, o.glow || 0);
    return this.p.length / 3 - 1;
  }
  // Four corners, anticlockwise seen from the front.
  quad(a, b, c, d, col, o = {}) {
    col = rgb(col); const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz);
    if (l < 1e-9) { const wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2]; nx = uy * wz - uz * wy; ny = uz * wx - ux * wz; nz = ux * wy - uy * wx; l = Math.hypot(nx, ny, nz) || 1; }
    nx /= l; ny /= l; nz /= l; const w = Math.hypot(ux, uy, uz), h = Math.hypot(vx, vy, vz), t = o.uv || [0, 0, w, h];
    const i = this.vert(...a, nx, ny, nz, t[0], t[1], col, o); this.vert(...b, nx, ny, nz, t[2], t[1], col, o); this.vert(...c, nx, ny, nz, t[2], t[3], col, o); this.vert(...d, nx, ny, nz, t[0], t[3], col, o);
    this.i.push(i, i + 1, i + 2, i, i + 2, i + 3); return this;
  }
  // A box standing on y. o.top is the look of the roof, o.no lists sides to leave out (n s e w t b).
  box(x, y, z, w, h, d, col, o = {}) {
    const a = x - w / 2, b = x + w / 2, e = z - d / 2, f = z + d / 2, t = y + h, no = o.no || 'b', top = o.top || o;
    if (!no.includes('s')) this.quad([a, y, f], [b, y, f], [b, t, f], [a, t, f], col, o);
    if (!no.includes('n')) this.quad([b, y, e], [a, y, e], [a, t, e], [b, t, e], col, o);
    if (!no.includes('e')) this.quad([b, y, f], [b, y, e], [b, t, e], [b, t, f], col, o);
    if (!no.includes('w')) this.quad([a, y, e], [a, y, f], [a, t, f], [a, t, e], col, o);
    if (!no.includes('t')) this.quad([a, t, f], [b, t, f], [b, t, e], [a, t, e], o.topc || col, top);
    if (!no.includes('b')) this.quad([a, y, e], [b, y, e], [b, y, f], [a, y, f], col, o);
    return this;
  }
  flat(x0, z0, x1, z1, y, col, o = {}) { return this.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], col, o); }
  // A round tower: radius r0 at the bottom, r1 at the top.
  cyl(x, y, z, r0, r1, h, n, col, o = {}) {
    const cc = rgb(col), sl = (r0 - r1) / Math.max(h, 0.001), l = Math.hypot(1, sl), b = this.p.length / 3;
    for (let k = 0; k <= n; k++) { const t = k / n * TAU, c = Math.cos(t), s = Math.sin(t), u = t * Math.max(r0, r1); this.vert(x + s * r0, y, z + c * r0, s / l, sl / l, c / l, u, 0, cc, o); this.vert(x + s * r1, y + h, z + c * r1, s / l, sl / l, c / l, u, h, cc, o); }
    for (let k = 0; k < n; k++) { const q = b + k * 2; this.i.push(q, q + 2, q + 3, q, q + 3, q + 1); }
    if (o.cap !== false && r1 > 0.01) this.disc(x, y + h, z, r1, n, o.topc || col, o.top || o, 1); if (o.base) this.disc(x, y, z, r0, n, col, o, -1); return this;
  }
  disc(x, y, z, r, n, col, o, up) {
    const cc = rgb(col), b = this.vert(x, y, z, 0, up, 0, 0, 0, cc, o);
    for (let k = 0; k <= n; k++) { const t = k / n * TAU; this.vert(x + Math.sin(t) * r, y, z + Math.cos(t) * r, 0, up, 0, Math.sin(t) * r, Math.cos(t) * r, cc, o); }
    for (let k = 0; k < n; k++) up > 0 ? this.i.push(b, b + 1 + k, b + 2 + k) : this.i.push(b, b + 2 + k, b + 1 + k); return this;
  }
  // A cylinder lying along x, for wheels.
  wheel(x, y, z, r, w, n, col, o = {}) {
    const cc = rgb(col), b = this.p.length / 3;
    for (let k = 0; k <= n; k++) { const t = k / n * TAU, c = Math.cos(t), s = Math.sin(t); this.vert(x - w / 2, y + c * r, z + s * r, 0, c, s, 0, 0, cc, o); this.vert(x + w / 2, y + c * r, z + s * r, 0, c, s, 0, 0, cc, o); }
    for (let k = 0; k < n; k++) { const q = b + k * 2; this.i.push(q, q + 3, q + 1, q, q + 2, q + 3); }
    for (const e of [-1, 1]) { const m = this.vert(x + e * w / 2, y, z, e, 0, 0, 0, 0, cc, o); for (let k = 0; k <= n; k++) { const t = k / n * TAU; this.vert(x + e * w / 2, y + Math.cos(t) * r, z + Math.sin(t) * r, e, 0, 0, 0, 0, cc, o); } for (let k = 0; k < n; k++) e > 0 ? this.i.push(m, m + 1 + k, m + 2 + k) : this.i.push(m, m + 2 + k, m + 1 + k); }
    return this;
  }
  ball(x, y, z, rx, ry, rz, n, col, o = {}) {
    const cc = rgb(col), b = this.p.length / 3, m = Math.max(3, n * 0.6 | 0), y0 = o.from || 0, y1 = o.to || 1;
    for (let j = 0; j <= m; j++) { const v = lerp(y0, y1, j / m) * Math.PI, sv = Math.sin(v), cv = -Math.cos(v); for (let k = 0; k <= n; k++) { const t = k / n * TAU, sx = Math.sin(t) * sv, sz = Math.cos(t) * sv; let nx = sx / rx, ny = cv / ry, nz = sz / rz; const l = Math.hypot(nx, ny, nz) || 1; this.vert(x + sx * rx, y + cv * ry, z + sz * rz, nx / l, ny / l, nz / l, k, j, cc, o); } }
    for (let j = 0; j < m; j++) for (let k = 0; k < n; k++) { const q = b + j * (n + 1) + k, w = q + n + 1; this.i.push(q, q + 1, w + 1, q, w + 1, w); } return this;
  }
  // Joins rings of points into a skin. Every ring has the same number of points, seen from the front (+z) anticlockwise.
  loft(rings, col, o = {}, colOf) {
    const n = rings[0].length;
    for (let j = 0; j < rings.length - 1; j++) for (let k = 0; k < n; k++) { const m = (k + 1) % n, A = rings[j], B = rings[j + 1], s = colOf ? colOf(j, k) : null; if (s === false) continue; this.quad(A[k], A[m], B[m], B[k], s ? s[0] : col, s ? s[1] : o); }
    if (o.ends !== false) for (const e of [0, 1]) { const R = e ? rings[rings.length - 1] : rings[0]; for (let k = 1; k < n - 1; k += 2) { const a = R[0], b = R[k], c = R[k + 1], d = R[Math.min(k + 2, n - 1)]; if (e) this.quad(a, b, c, d, col, o); else this.quad(a, d, c, b, col, o); } }
    return this;
  }
  build() {
    const g = new THREE.BufferGeometry(), N = this.p.length / 3;
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.n), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.c), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.u), 2));
    g.setAttribute('aMx', new THREE.BufferAttribute(new Float32Array(this.a), 4));
    g.setIndex(new THREE.BufferAttribute(N > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1));
    g.computeBoundingSphere(); return g;
  }
}
