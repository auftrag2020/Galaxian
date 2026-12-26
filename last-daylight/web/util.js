'use strict';
// Shared helpers: maths, noise, difficulty, save data and the low-poly mesh builder.
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const step01 = (a, b, v) => ease((v - a) / (b - a));
const dist2 = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const turn = (a, b, max) => a + clamp(angDiff(a, b), -max, max);
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
function seeded(s) {
  return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function hash2(x, z, s) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(s | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function noise2(x, z, s) {
  const xi = Math.floor(x), zi = Math.floor(z), u = ease(x - xi), v = ease(z - zi);
  return lerp(lerp(hash2(xi, zi, s), hash2(xi + 1, zi, s), u), lerp(hash2(xi, zi + 1, s), hash2(xi + 1, zi + 1, s), u), v);
}
const fbm = (x, z, s) => noise2(x, z, s) * 0.57 + noise2(x * 2.1, z * 2.1, s + 7) * 0.29 + noise2(x * 4.3, z * 4.3, s + 13) * 0.14;

// ---- Difficulty: read live everywhere, so changing it mid-fight works at once ----
const DIFFS = {
  xhard:   { name: 'Extra Hard',   color: '#ff5d4d', hurt: 1.7,  ehp: 1.35, espd: 1.15, lose: 0.2,  regen: 0, text: 'Hits hurt 70% more. Enemies are tougher and faster.' },
  normal:  { name: 'Normal',       color: '#ffb43c', hurt: 1,    ehp: 1,    espd: 1,    lose: 0.1,  regen: 0, text: 'The way the story was meant to be fought.' },
  lowkey:  { name: 'Lowkey Easy',  color: '#ffe27a', hurt: 0.75, ehp: 0.85, espd: 0.93, lose: 0.05, regen: 0, text: 'Enemies are a little weaker and slower.' },
  easy:    { name: 'Easy',         color: '#8fe39a', hurt: 0.5,  ehp: 0.65, espd: 0.85, lose: 0,    regen: 1, text: 'Half damage. You keep your coins when you fall.' },
  highkey: { name: 'Highkey Easy', color: '#7fd8ff', hurt: 0.25, ehp: 0.42, espd: 0.72, lose: 0,    regen: 3, text: 'You are very hard to beat and heal all the time.' },
};
const Diff = () => DIFFS[S.diff] || DIFFS.normal;

// ---- Save data ----
const SAVE_KEY = 'last-daylight-1', FILES = 5; // five save files. The first one keeps the key from before there were several
const newSave = () => ({
  started: false, lvl: 1, xp: 0, coins: 150, potions: 3, hp: 0,
  own: { farmblade: 0, travelhood: 0, travelcoat: 0 },
  eq: { weapon: 'farmblade', helm: 'travelhood', body: 'travelcoat', shield: '' }, charms: [], belt: 0, // belt: level of the Charm Belt, one more charm for each
  reg: {}, diff: 'normal', best: 0, ended: false, seen: {}, c2: 0, def: 1, mini: {}, c3: 0, heard3: false, ended3: false, night: 1, last: '', c4: 0, heard4: false, ended4: false, out: [], lampOut: false, codes: [], fun: {}, packs: 0, c5: 0, ended5: false, gar: 0, garBest: 0, fair: true, refund: 0, at: 0, hard: false, // fair: upgrades were paid at the prices of version 2.0
 
});
let S = newSave();
let Opt = { sound: true, music: true, high: true, sens: 1, invert: false, file: 0, ach: {} };
try { const o = JSON.parse(localStorage.getItem(SAVE_KEY + '-opt')); if (o) Object.assign(Opt, o); } catch (e) { /* first run */ }
const fileKey = i => i ? `${SAVE_KEY}-file${i + 1}` : SAVE_KEY;
// Fixes up older saves too: one charm became a belt, and a finished hunt from the old bounty board (gone since 3.2) is paid out.
function readFile(i) { try { const o = JSON.parse(localStorage.getItem(fileKey(i))); if (!o || !o.started) return null; if (!o.charms) o.charms = o.eq.charm ? [o.eq.charm] : []; delete o.eq.charm; if (o.bounty && o.bounty.have >= o.bounty.n) o.coins += o.bounty.coins; delete o.bounty; delete o.offer; return Object.assign(newSave(), o, { fair: !!o.fair }, o.hard ? { diff: 'xhard' } : {}); } catch (e) { return null; } }
const allFiles = () => Array.from({ length: FILES }, (_, i) => readFile(i));
// Loads the save file that is in use. If it is empty, the one played last is used instead.
function loadSave() {
  if (!readFile(Opt.file)) { const L = allFiles(); Opt.file = Math.max(0, L.reduce((b, o, i) => o && (b < 0 || o.at > L[b].at) ? i : b, -1)); }
  const o = readFile(Opt.file); if (!o) { S = Object.assign(newSave(), { diff: S.hard ? 'normal' : S.diff }); return false; }
  S = o; if (!S.fair) { S.refund = upRefund(); S.fair = true; } return true;
}
function deleteFile(i) { try { localStorage.removeItem(fileKey(i)); } catch (e) { /* storage blocked */ } if (i === Opt.file) loadSave(); saveNow(); }
function saveNow() {
  if (S.started) Achieve.check(S);
  try { if (S.started) { if ($('title').hidden) S.at = Date.now(); localStorage.setItem(fileKey(Opt.file), JSON.stringify(S)); } localStorage.setItem(SAVE_KEY + '-opt', JSON.stringify(Opt)); } catch (e) { /* storage full or blocked */ }
}
const regSave = id => S.reg[id] || (S.reg[id] = { rifts: [0, 0, 0], chests: [], saved: [], boss: false });
// How far the shops have opened: 0 to 4 sun pieces, then 5 to 7 during chapter 2, 8 in chapter 3, 9 in chapter 4 and 10 in chapter 5.
const progress = () => S.c5 > 1 ? 10 : S.c4 > 0 ? 9 : S.c2 >= 1 ? 4 + Math.min(3, S.c2) + (S.c3 > 0 ? 1 : 0) : shardCount();
const storyAt = o => o.ended5 ? 'Story finished' : o.ended4 ? 'Chapter 5' : o.ended3 ? 'Chapter 4' : o.ended2 ? 'Chapter 3' : o.ended ? 'Chapter 2' : `Chapter 1, ${['meadow', 'desert', 'frost', 'forge'].filter(k => o.reg[k] && o.reg[k].boss).length} of 4 sun pieces`;
const isDark = () => S.ended4 && !S.ended5; // after the bad ending, until the good one
const shardCount = () => ['meadow', 'desert', 'frost', 'forge'].filter(r => S.reg[r] && S.reg[r].boss).length;

// ---- Low-poly mesh builder ----
// A part is [shape, dims, [x,y,z], colour, {r:[rx,ry,rz], s:[sx,sy,sz], glow:true}].
// All parts of a limb are merged into one flat-shaded, vertex-coloured geometry so a character stays cheap to draw.
const _c = new THREE.Color(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
const SHAPES = {
  box: d => new THREE.BoxGeometry(d[0], d[1], d[2]),
  cyl: d => new THREE.CylinderGeometry(d[0], d[1], d[2], d[3] || 7),
  cone: d => new THREE.ConeGeometry(d[0], d[1], d[2] || 6),
  ball: d => new THREE.IcosahedronGeometry(d[0], d[1] === undefined ? 1 : d[1]),
  oct: d => new THREE.OctahedronGeometry(d[0]),
  tor: d => new THREE.TorusGeometry(d[0], d[1], 5, d[2] || 12, d[3] || TAU),
};
function mergeParts(parts) {
  const geos = []; let n = 0;
  for (const p of parts) {
    let g = SHAPES[p[0]](p[1]); if (g.index) g = g.toNonIndexed();
    const o = p[4] || {}, r = o.r || [0, 0, 0], s = o.s || [1, 1, 1];
    _m.compose(new THREE.Vector3(...p[2]), _q.setFromEuler(_e.set(r[0], r[1], r[2])), new THREE.Vector3(...s));
    g.applyMatrix4(_m); geos.push([g, _c.set(p[3]).toArray()]); n += g.attributes.position.count;
  }
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3); let k = 0;
  for (const [g, c] of geos) {
    pos.set(g.attributes.position.array, k);
    for (let i = 0; i < g.attributes.position.count * 3; i += 3) { col[k + i] = c[0]; col[k + i + 1] = c[1]; col[k + i + 2] = c[2]; }
    k += g.attributes.position.count * 3; g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  out.computeVertexNormals(); return out;
}
const MAT = new THREE.MeshLambertMaterial({ vertexColors: true });
const GLOW = new THREE.MeshBasicMaterial({ vertexColors: true });
const geoCache = new Map();
// Returns a mesh of the parts; glowing parts become an unlit child mesh. Geometry is cached by its description.
function mk(parts, mat = MAT) {
  const key = JSON.stringify(parts); let c = geoCache.get(key);
  if (!c) {
    const lit = parts.filter(p => !(p[4] && p[4].glow)), glow = parts.filter(p => p[4] && p[4].glow);
    c = { lit: lit.length ? mergeParts(lit) : null, glow: glow.length ? mergeParts(glow) : null }; geoCache.set(key, c);
  }
  const o = c.lit ? new THREE.Mesh(c.lit, mat) : new THREE.Group();
  if (c.lit) { o.castShadow = true; o.receiveShadow = true; }
  if (c.glow) o.add(new THREE.Mesh(c.glow, GLOW));
  return o;
}
function grp(parent, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); if (parent) parent.add(g); return g; }
