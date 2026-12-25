'use strict';
// Builds every character, weapon and piece of armour out of simple shapes, and moves their joints.

// ---- Weapons: grip at the origin, blade along +y ----
function weaponParts(it) {
  const [a, b, c] = it.col, cls = it.cls, g = it.el ? { glow: true } : {};
  if (it.id === 'pixelsword') { const u = 0.11, p = [['box', [u, u * 3, u], [0, 0, 0], b], ['box', [u * 5, u, u], [0, 0.22, 0], c], ['box', [u, u, u * 1.2], [0, 0.22, 0], '#ffffff', { glow: true }]]; for (let i = 0; i < 11; i++) p.push(['box', [i > 9 ? u : u * 2, u, u * 0.7], [i > 9 ? u / 2 : 0, 0.33 + i * u, 0], i % 4 === 1 ? c : a, i % 4 === 1 ? { glow: true } : {}]); return p; }
  if (it.id === 'match') return [['cyl', [0.05, 0.05, 2.4, 6], [0, 0.35, 0], b], ['ball', [0.13, 1], [0, 1.6, 0], c, { s: [1, 1.4, 1] }], ['cone', [0.17, 0.55, 6], [0, 1.92, 0], a, g], ['cone', [0.09, 0.3, 5], [0, 1.84, 0.08], '#fff0b0', g]];
  if (it.id === 'pencil') return [['cyl', [0.09, 0.09, 1.35, 6], [0, 0.62, 0], a], ['cyl', [0.095, 0.095, 0.12, 6], [0, -0.1, 0], '#c8d0e0'], ['cyl', [0.09, 0.09, 0.14, 6], [0, -0.22, 0], b], ['cone', [0.09, 0.3, 6], [0, 1.44, 0], '#f0d8b0'], ['cone', [0.04, 0.14, 6], [0, 1.54, 0], c], ['box', [0.03, 0.05, 0.05], [0.08, 0.3, 0], '#a8801c'], ['box', [0.03, 0.05, 0.05], [-0.08, 0.42, 0], '#a8801c'], ['box', [0.4, 0.06, 0.1], [0, 0.08, 0], '#ffcf4a', g]];
  if (it.id === 'lastword') { const p = [['cyl', [0.045, 0.05, 1.3, 6], [0, 0.35, 0], b]]; for (const q of wordParts('END', 0.062, a, 5, { glow: true })) p.push([q[0], q[1], [q[2][0], q[2][1] + 1.12, q[2][2]], q[3], q[4]]); p.push(['box', [1.12, 0.05, 0.36], [0, 0.93, 0], c], ['box', [1.12, 0.05, 0.36], [0, 1.31, 0], c]); return p; }
  if (it.id === 'inkbrush') return [['cyl', [0.045, 0.055, 1.6, 6], [0, 0.35, 0], b], ['cyl', [0.09, 0.06, 0.16, 7], [0, 1.2, 0], '#ffcf4a'], ['ball', [0.13, 1], [0, 1.38, 0], a, { s: [1, 1.5, 1] }], ['cone', [0.09, 0.3, 6], [0, 1.6, 0], c, g]];
  if (it.id === 'parasol') return [['cyl', [0.03, 0.03, 2.1, 6], [0, 0.4, 0], b], ['cone', [0.5, 0.34, 8], [0, 1.4, 0], a], ['cone', [0.34, 0.24, 8], [0, 1.5, 0], c], ['cone', [0.04, 0.24, 5], [0, 1.7, 0], '#ffcf4a'], ['tor', [0.07, 0.02, 8, 4], [0.07, -0.66, 0], b]];
  if (it.id === 'sunbreaker') return [['cyl', [0.04, 0.05, 0.4, 6], [0, -0.04, 0], b], ['box', [0.6, 0.09, 0.12], [0, 0.18, 0], '#ffcf4a'], ['cone', [0.08, 0.3, 4], [0.32, 0.26, 0], c, { r: [0, 0, -0.9] }], ['cone', [0.08, 0.3, 4], [-0.32, 0.26, 0], c, { r: [0, 0, 0.9] }], ['box', [0.26, 1.5, 0.05], [0, 0.98, 0], b], ['box', [0.09, 1.4, 0.07], [0, 0.94, 0], a, g], ['cone', [0.19, 0.34, 4], [0, 1.88, 0], b, { r: [0, Math.PI / 4, 0], s: [1, 1, 0.25] }], ['oct', [0.12], [0, 0.18, 0.05], '#fff6cf', { glow: true }]];
  if (it.id === 'ultraswing') return [['cyl', [0.045, 0.055, 0.5, 6], [0, -0.08, 0], b], ['oct', [0.12], [0, -0.38, 0], c, g], ['box', [0.72, 0.1, 0.14], [0, 0.2, 0], c, g], ['cone', [0.09, 0.4, 4], [0.42, 0.34, 0], a, { r: [0, 0, -0.5], glow: true }], ['cone', [0.09, 0.4, 4], [-0.42, 0.34, 0], a, { r: [0, 0, 0.5], glow: true }], ['box', [0.34, 1.7, 0.06], [0, 1.1, 0], a, g], ['box', [0.13, 1.7, 0.09], [0, 1.1, 0], '#ffffff', g], ['cone', [0.24, 0.5, 4], [0, 2.2, 0], a, { r: [0, Math.PI / 4, 0], s: [1, 1, 0.25], glow: true }], ...[0, 1, 2].map(i => ['tor', [0.27, 0.025, 14], [0, 0.65 + i * 0.5, 0], c, { r: [Math.PI / 2, 0, 0], glow: true }])];
  if (it.id === 'duck') return [['cyl', [0.045, 0.05, 1.2, 6], [0, 0.35, 0], '#8a5f3c'], ['ball', [0.36, 1], [0, 1.15, 0], a, { s: [0.85, 0.75, 1.2] }], ['cone', [0.16, 0.34, 5], [0, 1.3, -0.42], a, { r: [-0.9, 0, 0] }], ['ball', [0.25, 1], [0, 1.52, 0.26], a], ['box', [0.2, 0.07, 0.2], [0, 1.47, 0.52], c], ['ball', [0.045, 1], [0.12, 1.6, 0.46], '#1a1420'], ['ball', [0.045, 1], [-0.12, 1.6, 0.46], '#1a1420'], ['ball', [0.16, 0], [0.3, 1.18, -0.05], b, { s: [0.5, 0.8, 1.3] }], ['ball', [0.16, 0], [-0.3, 1.18, -0.05], b, { s: [0.5, 0.8, 1.3] }]];
  if (it.id === 'goodrake') return [['cyl', [0.04, 0.045, 1.7, 6], [0, 0.35, 0], b], ['box', [0.95, 0.1, 0.1], [0, 1.22, 0], a], ...[-0.42, -0.21, 0, 0.21, 0.42].map(x => ['cone', [0.05, 0.4, 4], [x, 1.2, 0.2], c, { r: [1.57, 0, 0], glow: true }]), ['cyl', [0.07, 0.07, 0.16, 6], [0, 1.1, 0], c, { glow: true }]];
  if (cls === 'sword') {
    const w = it.dmg > 60 ? 0.2 : it.dmg > 30 ? 0.16 : 0.13, l = it.dmg > 60 ? 1.35 : 1.12;
    const p = [['cyl', [0.035, 0.04, 0.26, 6], [0, 0, 0], b], ['ball', [0.06, 0], [0, -0.16, 0], c],
      ['box', [0.38, 0.07, 0.09], [0, 0.15, 0], c], ['box', [w, l, 0.035], [0, 0.18 + l / 2, 0], a], ['cone', [w * 0.71, 0.22, 4], [0, 0.29 + l, 0], a, { r: [0, Math.PI / 4, 0], s: [1, 1, 0.25] }],
      ['box', [w * 0.28, l * 0.86, 0.05], [0, 0.18 + l * 0.45, 0], it.el ? c : '#8d97a3', g]];
    if (it.id === 'daybreaker') p.push(['tor', [0.17, 0.03, 10], [0, 0.17, 0], '#ffd75e', { glow: true }], ['oct', [0.09], [0, 0.17, 0], '#fff6cf', { glow: true }],
      ['cone', [0.06, 0.24, 4], [0.27, 0.22, 0], c, { r: [0, 0, -0.7] }], ['cone', [0.06, 0.24, 4], [-0.27, 0.22, 0], c, { r: [0, 0, 0.7] }]);
    if (it.id === 'frostbrand') p.push(['oct', [0.1], [0.13, 0.55, 0], a, { s: [1, 1.6, 0.5], glow: true }], ['oct', [0.09], [-0.13, 0.85, 0], a, { s: [1, 1.6, 0.5], glow: true }]);
    return p;
  }
  if (cls === 'blaster') { const big = it.dmg > 120 ? 1.3 : 1; return [['box', [0.13 * big, 0.5, 0.17 * big], [0, 0.22, -0.05], a], ['cyl', [0.045 * big, 0.055 * big, 0.36, 7], [0, 0.6, -0.07], b], ['cyl', [0.075 * big, 0.075 * big, 0.07, 8], [0, 0.78, -0.07], c, { glow: true }], ['box', [0.08, 0.13, 0.26], [0, 0, 0.1], b, { r: [0.25, 0, 0] }], ['box', [0.14 * big, 0.26, 0.05], [0, 0.26, -0.07], c, { glow: true }], ['box', [0.05, 0.2, 0.07], [0, 0.18, -0.17], b], ...(big > 1 ? [['cyl', [0.03, 0.04, 0.4, 6], [0.1, 0.52, -0.05], a], ['cyl', [0.03, 0.04, 0.4, 6], [-0.1, 0.52, -0.05], a]] : [])]; }
  if (cls === 'disc') return [['tor', [0.34, 0.055, 18], [0, 0.4, 0], a], ['tor', [0.25, 0.03, 16], [0, 0.4, 0], c, { glow: true }], ['ball', [0.09, 1], [0, 0.4, 0], c, { glow: true }], ...[0, 1, 2, 3, 4].map(i => ['cone', [0.07, 0.24, 4], [Math.sin(i * TAU / 5) * 0.44, 0.4 + Math.cos(i * TAU / 5) * 0.44, 0], a, { r: [0, 0, -i * TAU / 5], s: [1, 1, 0.35] }]), ['box', [0.44, 0.06, 0.05], [0, 0.4, 0], b], ['cyl', [0.03, 0.03, 0.16, 5], [0, 0.02, 0], b]];
  if (cls === 'hammer') return [['cyl', [0.045, 0.05, 1.35, 6], [0, 0.4, 0], b], ['box', [0.62, 0.38, 0.38], [0, 1.1, 0], a], ['box', [0.1, 0.42, 0.42], [0.2, 1.1, 0], c, g], ['box', [0.1, 0.42, 0.42], [-0.2, 1.1, 0], c, g], ['cone', [0.1, 0.22, 4], [0, 1.4, 0], c]];
  if (cls === 'dagger') return [['cyl', [0.03, 0.035, 0.2, 6], [0, 0, 0], b], ['box', [0.2, 0.05, 0.07], [0, 0.11, 0], c], ['box', [0.1, 0.46, 0.03], [0, 0.35, 0], a, g], ['cone', [0.07, 0.2, 4], [0.0, 0.67, 0], a, { s: [1, 1, 0.3], ...g }]];
  if (cls === 'spear') return [['cyl', [0.032, 0.036, 2.3, 6], [0, 0.35, 0], b], ['cone', [0.12, 0.5, 4], [0, 1.72, 0], a, { s: [1, 1, 0.35], ...g }], ['box', [0.34, 0.06, 0.07], [0, 1.42, 0], c], ['cone', [0.05, 0.2, 4], [0.17, 1.5, 0], c], ['cone', [0.05, 0.2, 4], [-0.17, 1.5, 0], c], ['oct', [0.07], [0, 1.4, 0], c, g]];
  if (cls === 'bow') return [['tor', [0.62, 0.035, 14, Math.PI], [0, 0, -0.1], a, { r: [0, Math.PI / 2, Math.PI / 2], s: [1, 0.62, 1] }], ['cyl', [0.045, 0.045, 0.24, 6], [0, 0, 0.28], b], ['box', [0.012, 1.24, 0.012], [0, 0, -0.1], c, { glow: true }], ['oct', [0.07], [0, 0.6, -0.07], c, g], ['oct', [0.07], [0, -0.6, -0.07], c, g]];
  return [['cyl', [0.035, 0.05, 1.7, 6], [0, 0.35, 0], b], ['tor', [0.17, 0.035, 10, 4.6], [0, 1.34, 0], a, { r: [0, 0, -0.75] }], ['ball', [0.11, 1], [0, 1.36, 0], c, { glow: true }]];
}
const shieldParts = it => {
  const [a, b] = it.col;
  if (it.id === 'buckler') return [['cyl', [0.34, 0.34, 0.07, 10], [0, 0, 0], a, { r: [Math.PI / 2, 0, 0] }], ['tor', [0.33, 0.04, 10], [0, 0, 0.02], b], ['ball', [0.1, 1], [0, 0, 0.05], b]];
  if (it.id === 'dustbin') return [['cyl', [0.46, 0.46, 0.06, 14], [0, 0, 0], a, { r: [Math.PI / 2, 0, 0] }], ['tor', [0.45, 0.04, 14], [0, 0, 0.02], b], ['tor', [0.27, 0.025, 14], [0, 0, 0.04], b], ['box', [0.26, 0.06, 0.08], [0, 0, 0.09], b]];
  if (it.id === 'forcefield') return [['cyl', [0.12, 0.16, 0.1, 8], [0, 0, 0], a, { r: [Math.PI / 2, 0, 0] }], ['tor', [0.46, 0.03, 6], [0, 0, 0.06], b, { glow: true }], ['tor', [0.3, 0.018, 6], [0, 0, 0.08], b, { glow: true }], ...[0, 1, 2, 3, 4, 5].map(i => ['box', [0.03, 0.34, 0.02], [Math.sin(i * TAU / 6) * 0.27, Math.cos(i * TAU / 6) * 0.27, 0.05], a, { r: [0, 0, -i * TAU / 6] }]), ['ball', [0.09, 1], [0, 0, 0.08], '#ffffff', { glow: true }]];
  const rim = it.reflect ? { glow: true } : {};
  const p = [['box', [0.56, 0.5, 0.08], [0, 0.12, 0], a], ['cone', [0.4, 0.5, 4], [0, -0.38, 0], a, { r: [Math.PI, Math.PI / 4, 0], s: [1, 1, 0.14] }], ['box', [0.08, 0.72, 0.1], [0, 0, 0.02], b, rim], ['box', [0.5, 0.08, 0.1], [0, 0.12, 0.02], b, rim]];
  if (it.id === 'aegis') p.push(['ball', [0.13, 1], [0, 0.12, 0.08], '#fff6cf', { glow: true }]);
  return p;
};

// ---- Humanoids ----
// style: skin, cloth, trim, metal colours plus `head`, `body` decorators that add parts.
function human(st) {
  const mat = MAT.clone(), M = (p) => mk(p, mat), b = st.bulk || 1, sc = st.size || 1;
  const root = grp(null), hips = grp(root, 0, 0.86, 0), chest = grp(hips, 0, 0.05, 0);
  const { skin, cloth, trim, metal } = st;
  const torso = [['box', [0.42 * b, 0.36, 0.27 * b], [0, 0.4, 0], cloth], ['box', [0.35 * b, 0.24, 0.23 * b], [0, 0.12, 0], cloth], ['box', [0.38 * b, 0.07, 0.26 * b], [0, 0.02, 0], trim], ['cyl', [0.07, 0.08, 0.1, 6], [0, 0.62, 0], skin]];
  chest.add(M(torso.concat(st.torso || [])));
  const head = grp(chest, 0, 0.66, 0);
  head.add(M([['box', [0.29, 0.3, 0.28], [0, 0.17, 0], skin]].concat(st.head || [])));
  const arm = sx => {
    const up = grp(chest, sx * 0.29 * b, 0.52, 0);
    up.add(M([['box', [0.14 * b, 0.32, 0.15 * b], [0, -0.13, 0], st.sleeve || cloth]].concat((st.shoulder || []).map(p => [p[0], p[1], [p[2][0] * sx, p[2][1], p[2][2]], p[3], p[4] && p[4].r ? { ...p[4], r: [p[4].r[0], p[4].r[1], p[4].r[2] * sx] } : p[4]]))));
    const lo = grp(up, 0, -0.3, 0);
    lo.add(M([['box', [0.12 * b, 0.26, 0.13 * b], [0, -0.12, 0], metal || skin], ['box', [0.12 * b, 0.11, 0.13 * b], [0, -0.29, 0.01], st.glove || skin]]));
    const hand = grp(lo, 0, -0.29, 0.02); return { up, lo, hand };
  };
  const leg = sx => {
    const up = grp(hips, sx * 0.115 * b, 0, 0);
    up.add(M([['box', [0.17 * b, 0.42, 0.19 * b], [0, -0.2, 0], st.pants || cloth]]));
    const lo = grp(up, 0, -0.41, 0);
    lo.add(M([['box', [0.15 * b, 0.36, 0.17 * b], [0, -0.17, 0], st.boot || trim], ['box', [0.16 * b, 0.11, 0.29], [0, -0.39, 0.05], st.boot || trim]]));
    return { up, lo };
  };
  const r = { type: 'human', root, hips, chest, head, aL: arm(-1), aR: arm(1), lL: leg(-1), lR: leg(1), mat, sc, height: 1.85 * sc };
  // Note: the character faces +z, so its right hand is on -x.
  [r.aL, r.aR] = [r.aR, r.aL]; [r.lL, r.lR] = [r.lR, r.lL];
  if (st.robe) hips.add(M([['cone', [0.42 * b, 0.95, 8], [0, -0.32, 0], cloth], ['cyl', [0.43 * b, 0.45 * b, 0.07, 8], [0, -0.77, 0], trim]]));
  if (st.cape) {
    r.cape = grp(chest, 0, 0.56, -0.16 * b);
    r.cape.add(M([['box', [0.44 * b, 0.42, 0.03], [0, -0.21, 0], st.cape]]));
    r.cape2 = grp(r.cape, 0, -0.41, 0); r.cape2.add(M([['box', [0.5 * b, 0.42, 0.03], [0, -0.2, 0], st.cape]]));
  }
  if (S.fun.big) r.head.scale.setScalar(1.9); root.scale.setScalar(sc); return r;
}
const EYES = c => [['box', [0.055, 0.055, 0.02], [0.07, 0.17, 0.145], c, { glow: true }], ['box', [0.055, 0.055, 0.02], [-0.07, 0.17, 0.145], c, { glow: true }]];
const FACE = [['box', [0.04, 0.065, 0.02], [0.065, 0.18, 0.143], '#2a2030'], ['box', [0.04, 0.065, 0.02], [-0.065, 0.18, 0.143], '#2a2030']];

// ---- The hero, dressed in whatever is equipped ----
const HAIR = '#7a3b26', SKIN = '#e0a478';
const HELMS = {
  santahat: [['tor', [0.2, 0.07, 12], [0, 0.31, 0], '#ffffff', { r: [Math.PI / 2, 0, 0] }], ['cone', [0.22, 0.4, 8], [0, 0.5, -0.02], '#d8323a', { r: [-0.12, 0, 0] }], ['cone', [0.12, 0.3, 7], [0.08, 0.7, -0.08], '#d8323a', { r: [-0.4, 0, -0.9] }], ['ball', [0.085, 1], [0.24, 0.72, -0.12], '#ffffff']],
  travelhood: [['cone', [0.29, 0.34, 6], [0, 0.45, -0.03], '#4a7a68', { r: [-0.18, 0, 0] }], ['box', [0.36, 0.36, 0.14], [0, 0.17, -0.12], '#4a7a68'], ['box', [0.05, 0.3, 0.24], [0.165, 0.17, -0.02], '#4a7a68'], ['box', [0.05, 0.3, 0.24], [-0.165, 0.17, -0.02], '#4a7a68'], ['box', [0.27, 0.07, 0.04], [0, 0.3, 0.135], HAIR]],
  scouthood: [['box', [0.32, 0.12, 0.31], [0, 0.32, -0.01], '#6b4a34'], ['box', [0.31, 0.13, 0.3], [0, 0.07, 0.01], '#4f9a5a'], ['cone', [0.05, 0.3, 4], [0.17, 0.42, -0.06], '#8fe39a', { r: [-0.5, 0, -0.3] }]],
  ironhelm: [['ball', [0.24, 1], [0, 0.33, -0.01], '#aab4c0', { s: [1, 0.72, 1] }], ['box', [0.06, 0.2, 0.05], [0, 0.15, 0.2], '#7d8794'], ['box', [0.36, 0.05, 0.36], [0, 0.27, 0], '#7d8794'], ['box', [0.05, 0.3, 0.26], [0.16, 0.12, -0.02], '#aab4c0'], ['box', [0.05, 0.3, 0.26], [-0.16, 0.12, -0.02], '#aab4c0'], ['box', [0.05, 0.16, 0.34], [0, 0.5, -0.03], '#c4483c']],
  sunhelm: [['ball', [0.23, 1], [0, 0.3, -0.01], '#f0dca8', { s: [1, 0.75, 1] }], ['tor', [0.18, 0.065, 9], [0, 0.26, 0], '#d9843c', { r: [Math.PI / 2, 0, 0] }], ['oct', [0.06], [0, 0.31, 0.21], '#ffd75e', { glow: true }], ['box', [0.28, 0.3, 0.05], [0, 0.05, -0.16], '#f0dca8']],
  frosthelm: [['ball', [0.24, 1], [0, 0.34, -0.01], '#7fa8cc', { s: [1, 0.74, 1] }], ['box', [0.36, 0.08, 0.36], [0, 0.27, -0.01], '#eef6fc'], ['box', [0.35, 0.26, 0.14], [0, 0.12, -0.12], '#7fa8cc'], ['cone', [0.06, 0.36, 5], [0.24, 0.42, 0], '#a8ecff', { r: [0, 0, -0.55], glow: true }], ['cone', [0.06, 0.36, 5], [-0.24, 0.42, 0], '#a8ecff', { r: [0, 0, 0.55], glow: true }]],
  forgehelm: [['box', [0.34, 0.36, 0.34], [0, 0.2, 0], '#3a3036'], ['box', [0.24, 0.045, 0.03], [0, 0.2, 0.18], '#ff8a3c', { glow: true }], ['cone', [0.07, 0.32, 4], [0.15, 0.46, 0], '#5a4a4e', { r: [0.2, 0, -0.3] }], ['cone', [0.07, 0.32, 4], [-0.15, 0.46, 0], '#5a4a4e', { r: [0.2, 0, 0.3] }], ['box', [0.12, 0.1, 0.05], [0, 0.06, 0.18], '#5a4a4e']],
  dawnhelm: [['ball', [0.24, 1], [0, 0.34, -0.01], '#fff0cf', { s: [1, 0.72, 1] }], ['box', [0.35, 0.28, 0.14], [0, 0.13, -0.12], '#fff0cf'], ['tor', [0.21, 0.035, 12], [0, 0.29, 0], '#ffcf4a', { r: [Math.PI / 2, 0, 0] }], ['tor', [0.33, 0.022, 16], [0, 0.34, -0.17], '#ffe27a', { glow: true }], ...[-0.9, -0.45, 0, 0.45, 0.9].map(a => ['cone', [0.04, 0.2, 4], [Math.sin(a) * 0.4, 0.34 + Math.cos(a) * 0.4, -0.17], '#ffe27a', { r: [0, 0, -a], glow: true }])],
  pilothelm: [['ball', [0.25, 1], [0, 0.3, -0.03], '#eef1f8', { s: [1, 0.86, 1] }], ['box', [0.06, 0.3, 0.27], [0.165, 0.14, -0.02], '#eef1f8'], ['box', [0.06, 0.3, 0.27], [-0.165, 0.14, -0.02], '#eef1f8'], ['box', [0.34, 0.32, 0.09], [0, 0.14, -0.15], '#eef1f8'], ['box', [0.31, 0.09, 0.05], [0, 0.31, 0.16], '#6fe8ff', { glow: true }], ['box', [0.07, 0.05, 0.4], [0, 0.51, -0.03], '#ff3b3b'], ['cyl', [0.015, 0.015, 0.22, 4], [0.2, 0.36, -0.06], '#8a94b0'], ['ball', [0.035, 0], [0.2, 0.49, -0.06], '#ff3b3b', { glow: true }]],
  hivehelm: [['ball', [0.25, 0], [0, 0.32, -0.02], '#7a2fa0', { s: [1, 0.8, 1] }], ['box', [0.35, 0.28, 0.13], [0, 0.13, -0.13], '#54306e'], ['cone', [0.06, 0.42, 5], [0.17, 0.52, 0], '#d050ff', { r: [0.2, 0, -0.45] }], ['cone', [0.06, 0.42, 5], [-0.17, 0.52, 0], '#d050ff', { r: [0.2, 0, 0.45] }], ['oct', [0.07], [0.09, 0.33, 0.19], '#ff7ad9', { glow: true }], ['oct', [0.07], [-0.09, 0.33, 0.19], '#ff7ad9', { glow: true }], ['cone', [0.04, 0.14, 4], [0.1, -0.01, 0.16], '#ffe14a', { r: [Math.PI, 0, 0.3] }], ['cone', [0.04, 0.14, 4], [-0.1, -0.01, 0.16], '#ffe14a', { r: [Math.PI, 0, -0.3] }]],
  homehelm: [['cyl', [0.34, 0.36, 0.05, 9], [0, 0.34, 0], '#c4683c'], ['cyl', [0.2, 0.24, 0.24, 9], [0, 0.46, 0], '#d8844a'], ['cyl', [0.25, 0.25, 0.05, 9], [0, 0.39, 0], '#fff0d0'], ['cyl', [0.05, 0.05, 0.18, 6], [0, 0.66, 0], '#fff6e0'], ['cone', [0.05, 0.14, 5], [0, 0.81, 0], '#ffb43c', { glow: true }]],
  pothelm: [['cyl', [0.29, 0.21, 0.32, 9], [0, 0.42, 0], '#c4683c'], ['cyl', [0.32, 0.32, 0.09, 9], [0, 0.56, 0], '#d8804a'], ['cyl', [0.27, 0.27, 0.03, 9], [0, 0.61, 0], '#4a3024'], ['cyl', [0.025, 0.03, 0.4, 5], [0, 0.8, 0], '#5fae54'], ['ball', [0.09, 1], [0, 1.02, 0.02], '#ffe27a', { glow: true }], ...[0, 1, 2, 3, 4, 5].map(i => ['ball', [0.085, 0], [Math.sin(i * 1.047) * 0.14, 1.02 + Math.cos(i * 1.047) * 0.14, 0], '#ff9ad0'])],
  duskhelm: [['cone', [0.29, 0.42, 7], [0, 0.48, -0.05], '#4a3a94', { r: [-0.25, 0, 0] }], ['box', [0.36, 0.36, 0.14], [0, 0.17, -0.12], '#4a3a94'], ['box', [0.05, 0.3, 0.24], [0.165, 0.17, -0.02], '#5a4aa8'], ['box', [0.05, 0.3, 0.24], [-0.165, 0.17, -0.02], '#5a4aa8'], ['box', [0.3, 0.05, 0.05], [0, 0.31, 0.14], '#ffb08a', { glow: true }], ['tor', [0.1, 0.03, 9, 4], [0, 0.5, 0.17], '#fff0d8', { r: [0, 0, 0.9], glow: true }]],
  tankhelm: [['cyl', [0.2, 0.27, 0.22, 9], [0, 0.36, -0.01], '#4f9a5a'], ['box', [0.36, 0.3, 0.14], [0, 0.15, -0.12], '#3a7244'], ['cyl', [0.045, 0.05, 0.42, 7], [0, 0.38, 0.33], '#3a7244', { r: [Math.PI / 2, 0, 0] }], ['cyl', [0.065, 0.065, 0.08, 7], [0, 0.38, 0.54], '#2b2b33', { r: [Math.PI / 2, 0, 0] }], ['cyl', [0.09, 0.09, 0.05, 8], [0, 0.49, -0.04], '#ffe27a']],
  starhelm: [['ball', [0.25, 1], [0, 0.33, -0.01], '#2b2f6a', { s: [1, 0.76, 1] }], ['box', [0.35, 0.28, 0.14], [0, 0.13, -0.12], '#2b2f6a'], ['tor', [0.22, 0.03, 12], [0, 0.29, 0], '#c6a5ff', { r: [Math.PI / 2, 0, 0], glow: true }], ['oct', [0.1], [0, 0.42, 0.18], '#ffffff', { s: [0.6, 1.6, 0.4], glow: true }], ...[0, 1, 2, 3, 4].map(i => ['oct', [0.05], [Math.sin(i * 1.26 + 0.6) * 0.36, 0.42 + (i % 2) * 0.09, Math.cos(i * 1.26 + 0.6) * 0.36], i % 2 ? '#6fe8ff' : '#ffe27a', { glow: true }])],
};
const BODIES = {
  pilotsuit: { cloth: '#2b4fa8', trim: '#eef1f8', sleeve: '#2b4fa8', pants: '#24428c', metal: '#eef1f8', glove: '#ff3b3b', boot: '#eef1f8', cape: null, bulk: 1.05, torso: [['box', [0.12, 0.12, 0.03], [0.1, 0.46, 0.15], '#ffe14a', { glow: true }], ['box', [0.36, 0.44, 0.17], [0, 0.34, -0.21], '#8a94b0'], ['cyl', [0.07, 0.09, 0.2, 7], [0.1, 0.08, -0.22], '#4a5570'], ['cyl', [0.07, 0.09, 0.2, 7], [-0.1, 0.08, -0.22], '#4a5570'], ['cyl', [0.05, 0.05, 0.03, 7], [0.1, -0.03, -0.22], '#6fe8ff', { glow: true }], ['cyl', [0.05, 0.05, 0.03, 7], [-0.1, -0.03, -0.22], '#6fe8ff', { glow: true }]], shoulder: [['box', [0.2, 0.08, 0.22], [0.02, 0.05, 0], '#eef1f8']] },
  hiveplate: { cloth: '#54306e', trim: '#ff7ad9', sleeve: '#7a2fa0', pants: '#3a1f5c', metal: '#7a2fa0', glove: '#3a1f5c', boot: '#54306e', cape: '#8a3a7a', bulk: 1.17, torso: [['ball', [0.24, 0], [0, 0.4, 0.06], '#7a2fa0', { s: [1, 0.9, 0.8] }], ['oct', [0.09], [0, 0.42, 0.25], '#ff7ad9', { glow: true }], ['box', [0.3, 0.04, 0.05], [0, 0.22, 0.16], '#d050ff'], ['box', [0.26, 0.04, 0.05], [0, 0.14, 0.16], '#d050ff']], shoulder: [['ball', [0.2, 0], [0.04, 0.05, 0], '#7a2fa0'], ['cone', [0.07, 0.36, 4], [0.1, 0.24, 0], '#d050ff', { r: [0, 0, -0.5] }], ['oct', [0.05], [0.06, 0.08, 0.19], '#ff7ad9', { glow: true }]] },
  homeplate: { cloth: '#c4683c', trim: '#fff0d0', sleeve: '#5f8a9a', pants: '#5a4a68', metal: '#ffcf4a', glove: '#8a5f3c', boot: '#6b4a35', cape: '#ffcf6a', bulk: 1.14, torso: [['box', [0.16, 0.16, 0.03], [0.12, 0.42, 0.17], '#7fb060'], ['box', [0.14, 0.14, 0.03], [-0.12, 0.3, 0.17], '#5a7ad8'], ['box', [0.13, 0.13, 0.03], [0.08, 0.16, 0.17], '#ff9ad0'], ['box', [0.46, 0.09, 0.34], [0, 0.56, 0], '#fff0d0']], shoulder: [['ball', [0.16, 1], [0.04, 0.05, 0], '#5f8a9a'], ['box', [0.12, 0.12, 0.12], [0.08, 0.1, 0.06], '#ffcf4a']] },
  potplate: { cloth: '#5f8a4f', trim: '#8a5f3c', sleeve: '#e8dcc0', pants: '#5a6a9a', metal: '#c4683c', glove: '#e8c878', boot: '#3f7a5a', cape: null, bulk: 1.12, torso: [['box', [0.38, 0.52, 0.05], [0, 0.2, 0.16], '#f4e8d0'], ['box', [0.24, 0.14, 0.04], [0, 0.12, 0.2], '#e0c898'], ['cone', [0.03, 0.18, 4], [0.07, 0.24, 0.2], '#5fae54'], ['cone', [0.03, 0.2, 4], [-0.05, 0.25, 0.2], '#5fae54'], ['box', [0.46, 0.08, 0.32], [0, 0.56, 0], '#e8c878']], shoulder: [['ball', [0.16, 1], [0.04, 0.05, 0], '#7fb060'], ['ball', [0.07, 0], [0.07, 0.19, 0.04], '#ff9ad0']] },
  duskplate: { cloth: '#4a3a94', trim: '#ffb08a', sleeve: '#5a4aa8', pants: '#2a2350', metal: '#7a6ac8', glove: '#ffb08a', boot: '#2a2350', cape: '#e0705a', bulk: 1.1, torso: [['box', [0.44, 0.08, 0.32], [0, 0.55, 0], '#ffb08a'], ['tor', [0.1, 0.03, 10, 4], [0, 0.38, 0.16], '#fff0d8', { r: [0, 0, 0.9], glow: true }]], shoulder: [['ball', [0.17, 1], [0.04, 0.05, 0], '#5a4aa8'], ['box', [0.2, 0.04, 0.2], [0.04, 0.15, 0], '#ffb08a']] },
  tankplate: { cloth: '#4f9a5a', trim: '#ffe27a', sleeve: '#3a7244', pants: '#2b2b33', metal: '#3a7244', glove: '#2b2b33', boot: '#2b2b33', bulk: 1.3, torso: [['box', [0.5, 0.16, 0.36], [0, 0.16, 0], '#2b2b33'], ['box', [0.4, 0.2, 0.08], [0, 0.4, 0.17], '#4f9a5a'], ['ball', [0.05, 1], [0.13, 0.42, 0.22], '#fff0b0', { glow: true }], ['ball', [0.05, 1], [-0.13, 0.42, 0.22], '#fff0b0', { glow: true }]], shoulder: [['cyl', [0.17, 0.17, 0.22, 9], [0.05, 0.04, 0], '#2b2b33', { r: [0, 0, Math.PI / 2] }], ['cyl', [0.09, 0.09, 0.24, 7], [0.05, 0.04, 0], '#5d5d68', { r: [0, 0, Math.PI / 2] }]] },
  starplate: { cloth: '#2b2f6a', trim: '#c6a5ff', sleeve: '#3a4a9a', pants: '#20244f', metal: '#4a5ab8', glove: '#c6a5ff', boot: '#3a4a9a', cape: '#1a1d47', bulk: 1.15, torso: [['box', [0.46, 0.07, 0.34], [0, 0.55, 0], '#c6a5ff'], ['oct', [0.13], [0, 0.4, 0.17], '#ffffff', { s: [0.7, 1.5, 0.4], glow: true }], ['oct', [0.13], [0, 0.4, 0.17], '#6fe8ff', { s: [1.5, 0.7, 0.4], glow: true }], ['oct', [0.035], [0.15, 0.3, 0.16], '#ffe27a', { glow: true }], ['oct', [0.035], [-0.14, 0.24, 0.16], '#ffe27a', { glow: true }]], shoulder: [['ball', [0.18, 1], [0.04, 0.05, 0], '#3a4a9a'], ['tor', [0.19, 0.025, 10], [0.04, 0.05, 0], '#6fe8ff', { r: [Math.PI / 2, 0.3, 0], glow: true }]] },
  travelcoat: { cloth: '#4a7a68', trim: '#6b4a34', sleeve: '#d8c8a4', pants: '#5c5568', cape: '#c4483c' },
  scoutvest: { cloth: '#7a5438', trim: '#4a3524', sleeve: '#4f9a5a', pants: '#4a5a48', boot: '#5a3f2c', cape: '#4f9a5a', torso: [['box', [0.08, 0.5, 0.3], [0.08, 0.3, 0], '#4a3524', { r: [0, 0, 0.5] }]] },
  ironplate: { cloth: '#aab4c0', trim: '#5d4630', sleeve: '#5a6474', pants: '#5a6474', metal: '#aab4c0', glove: '#7d8794', boot: '#8d97a3', cape: '#2f4a78', bulk: 1.1, torso: [['box', [0.38, 0.28, 0.08], [0, 0.4, 0.14], '#c4ccd6']], shoulder: [['ball', [0.15, 1], [0.03, 0.03, 0], '#c4ccd6']] },
  sunmail: { cloth: '#d9843c', trim: '#f0dca8', sleeve: '#f0dca8', pants: '#f0dca8', metal: '#c07a3a', boot: '#8a4b2a', cape: '#2f8a8a', bulk: 1.06, torso: [['box', [0.4, 0.09, 0.32], [0, 0.5, 0], '#ffcf6a'], ['box', [0.4, 0.06, 0.3], [0, 0.35, 0], '#b8652c'], ['oct', [0.07], [0, 0.42, 0.17], '#5fe0d0', { glow: true }]], shoulder: [['box', [0.22, 0.08, 0.24], [0.03, 0.05, 0], '#ffcf6a', { r: [0, 0, -0.3] }]] },
  frostplate: { cloth: '#5f86b0', trim: '#eef6fc', sleeve: '#4a6a94', pants: '#3f5878', metal: '#9cc4e4', glove: '#dcecf8', boot: '#7fa8cc', cape: '#dcecf8', bulk: 1.14, torso: [['box', [0.52, 0.12, 0.36], [0, 0.55, 0], '#f7fbff'], ['oct', [0.1], [0, 0.36, 0.17], '#a8ecff', { glow: true }]], shoulder: [['ball', [0.17, 1], [0.03, 0.04, 0], '#f7fbff'], ['cone', [0.06, 0.26, 5], [0.08, 0.2, 0], '#a8ecff', { r: [0, 0, -0.5], glow: true }]] },
  forgeplate: { cloth: '#3a3036', trim: '#ff7a35', sleeve: '#4a3f44', pants: '#2f282e', metal: '#4a3f44', glove: '#2f282e', boot: '#3a3036', cape: '#7a231c', bulk: 1.2, torso: [['box', [0.44, 0.32, 0.08], [0, 0.4, 0.15], '#4f444a'], ['box', [0.04, 0.3, 0.04], [0, 0.4, 0.2], '#ff8a3c', { glow: true }], ['box', [0.3, 0.035, 0.04], [0, 0.34, 0.2], '#ff8a3c', { glow: true }]], shoulder: [['box', [0.26, 0.2, 0.3], [0.05, 0.04, 0], '#4f444a'], ['cone', [0.07, 0.26, 4], [0.1, 0.24, 0], '#5a4a4e', { r: [0, 0, -0.4] }], ['box', [0.27, 0.03, 0.31], [0.05, -0.03, 0], '#ff8a3c', { glow: true }]] },
  dawnplate: { cloth: '#fff0cf', trim: '#ffcf4a', sleeve: '#c4483c', pants: '#8a3a2a', metal: '#fff0cf', glove: '#ffcf4a', boot: '#ffcf4a', cape: '#e0573a', bulk: 1.14, torso: [['box', [0.46, 0.07, 0.34], [0, 0.55, 0], '#ffcf4a'], ['cyl', [0.12, 0.12, 0.05, 12], [0, 0.4, 0.16], '#fff6cf', { r: [Math.PI / 2, 0, 0], glow: true }], ['tor', [0.15, 0.025, 12], [0, 0.4, 0.17], '#ffcf4a']], shoulder: [['ball', [0.17, 1], [0.04, 0.05, 0], '#ffcf4a'], ['cone', [0.07, 0.3, 4], [0.14, 0.2, 0], '#ffe27a', { r: [0, 0, -0.8], glow: true }]] },
};
function heroModel(eq) {
  const st = { skin: SKIN, boot: '#5a3f2c', size: 1.05, ...BODIES[eq.body], head: [...FACE, ...(HELMS[eq.helm] || [])] };
  const r = human(st);
  // A small lit lantern on the belt: the hero is a lamplighter.
  r.hips.add(mk([['box', [0.1, 0.14, 0.1], [0.25, -0.1, 0.05], '#ffd75e', { glow: true }], ['box', [0.13, 0.03, 0.13], [0.25, -0.02, 0.05], '#5d4630'], ['box', [0.13, 0.03, 0.13], [0.25, -0.18, 0.05], '#5d4630']], r.mat));
  if (S.fun.tiny) r.root.scale.multiplyScalar(0.5); equipModel(r, eq); return r;
}
const TWO_HAND = { hammer: 1, bow: 1, spear: 1, staff: 1, dagger: 1 };
function equipModel(r, eq) {
  const it = ITEMS[eq.weapon]; r.cls = it.cls;
  r.weapon = grp(it.cls === 'bow' ? r.aL.hand : r.aR.hand); r.weapon.add(mk(weaponParts(it), r.mat));
  r.weapon.rotation.x = Math.PI / 2;
  if (it.cls === 'dagger') { r.weapon2 = grp(r.aL.hand); r.weapon2.add(mk(weaponParts(it), r.mat)); r.weapon2.rotation.x = Math.PI / 2; }
  if (eq.shield) {
    const s = mk(shieldParts(ITEMS[eq.shield]), r.mat);
    if (TWO_HAND[it.cls]) { r.chest.add(s); s.position.set(0, 0.28, -0.24); s.rotation.y = Math.PI; }
    else { r.aL.lo.add(s); s.position.set(0.1, -0.2, 0.06); s.rotation.y = Math.PI / 2; }
  }
}

// ---- Enemies ----
// Two drawings that swap places, the way the old arcade machines did it.
function voxelRig(r, frames, u, M) {
  const h = frames[0].length * u; r.base = h / 2 + 0.75; r.body = grp(r.root, 0, r.base, 0); r.frames = frames.map((a, i) => { const m = M(voxels(a, u)); m.visible = !i; r.body.add(m); return m; }); r.fly = true; r.aim = r.base * r.sc; r.height = (r.base + h / 2) * r.sc;
}
function foeModel(f) {
  const [a, b, c] = f.col, mat = MAT.clone(), M = p => mk(p, mat), sz = f.size;
  if (f.rig === 'human') {
    const st = { skin: a, cloth: b, trim: a, metal: f.armour ? b : null, glove: a, boot: a, pants: a, bulk: f.bulk, size: sz, robe: f.robe, head: EYES(c), torso: [], cape: f.armour ? a : null };
    if (f.bulk >= 1.5) { st.head.push(['cone', [0.07, 0.3, 5], [0.17, 0.33, 0], b, { r: [0, 0, -0.6] }], ['cone', [0.07, 0.3, 5], [-0.17, 0.33, 0], b, { r: [0, 0, 0.6] }]); st.shoulder = [['ball', [0.24, 0], [0.02, 0.03, 0], b], ['cone', [0.08, 0.3, 4], [0.06, 0.24, 0], c, { r: [0, 0, -0.3], glow: true }]]; }
    else if (f.armour) { st.head.push(['box', [0.34, 0.16, 0.33], [0, 0.31, 0], b], ['box', [0.33, 0.12, 0.31], [0, 0.04, 0.01], b], ['cone', [0.06, 0.3, 4], [0, 0.52, -0.02], c, { glow: true }]); st.shoulder = [['box', [0.24, 0.16, 0.26], [0.03, 0.05, 0], a]]; st.torso.push(['box', [0.05, 0.3, 0.06], [0, 0.4, 0.17], c, { glow: true }]); }
    else if (f.robe) st.head.push(['cone', [0.3, 0.55, 6], [0, 0.45, -0.04], b, { r: [-0.15, 0, 0] }], ['cyl', [0.36, 0.36, 0.04, 8], [0, 0.29, 0], a]);
    else st.head.push(['cone', [0.27, 0.42, 5], [0, 0.32, -0.05], b, { r: [-0.25, 0, 0] }], ['box', [0.31, 0.1, 0.3], [0, 0.05, 0.01], b]);
    const r = human(st); r.hold = f.hold;
    if (f.hold) {
      const w = { sword: ['sword', 12], bow: ['bow', 10], staff: ['staff', 10] }[f.hold];
      r.cls = w[0]; r.weapon = grp(f.hold === 'bow' ? r.aL.hand : r.aR.hand); r.weapon.rotation.x = Math.PI / 2;
      r.weapon.add(mk(weaponParts({ cls: w[0], dmg: w[1], col: [f.armour ? c : '#8a8494', a, c] }), r.mat));
    } else r.cls = 'fist';
    return r;
  }
  const root = grp(null), r = { type: f.rig, root, mat, sc: sz };
  if (f.rig === 'voxel') { voxelRig(r, SPRITES[f.art], 0.15, M); root.scale.setScalar(sz); return r; }
  if (f.rig === 'blob') {
    r.body = grp(root); r.height = 1.1 * sz;
    r.body.add(M([['ball', [0.62, 1], [0, 0.52, 0], a, { s: [1, 0.86, 1] }], ['cone', [0.16, 0.4, 5], [0.24, 1.02, -0.05], b, { r: [0, 0, -0.35] }], ['cone', [0.16, 0.4, 5], [-0.24, 1.02, -0.05], b, { r: [0, 0, 0.35] }], ['ball', [0.42, 1], [0, 0.4, 0.22], b],
      ['ball', [0.1, 0], [0.19, 0.66, 0.5], c, { glow: true }], ['ball', [0.1, 0], [-0.19, 0.66, 0.5], c, { glow: true }], ['ball', [0.17, 0], [0.28, 0.08, 0.12], a], ['ball', [0.17, 0], [-0.28, 0.08, 0.12], a]]));
  } else if (f.rig === 'beast') {
    r.body = grp(root, 0, 0.72, 0); r.height = 1.35 * sz;
    r.body.add(M([['box', [0.55, 0.52, 0.72], [0, 0.06, 0.22], a], ['box', [0.44, 0.42, 0.68], [0, 0.02, -0.38], a], ['box', [0.36, 0.2, 0.9], [0, 0.32, 0.05], b], ['cone', [0.12, 0.3, 4], [0, 0.44, 0.35], b], ['cone', [0.12, 0.26, 4], [0, 0.42, 0.05], b]]));
    r.head = grp(r.body, 0, 0.16, 0.58);
    const h = [['box', [0.38, 0.36, 0.36], [0, 0.04, 0.12], a], ['box', [0.24, 0.2, 0.3], [0, -0.05, 0.4], b], ['cone', [0.08, 0.24, 4], [0.14, 0.3, 0.02], b], ['cone', [0.08, 0.24, 4], [-0.14, 0.3, 0.02], b], ['box', [0.07, 0.06, 0.03], [0.11, 0.1, 0.31], c, { glow: true }], ['box', [0.07, 0.06, 0.03], [-0.11, 0.1, 0.31], c, { glow: true }]];
    if (f.tusk) h.push(['cone', [0.05, 0.3, 5], [0.15, 0.02, 0.52], '#f2e8d0', { r: [0.5, 0, -0.3] }], ['cone', [0.05, 0.3, 5], [-0.15, 0.02, 0.52], '#f2e8d0', { r: [0.5, 0, 0.3] }]);
    r.head.add(M(h));
    r.legs = [[0.2, 0.38], [-0.2, 0.38], [0.18, -0.55], [-0.18, -0.55]].map(([x, z]) => { const l = grp(r.body, x, -0.12, z); l.add(M([['box', [0.15, 0.6, 0.17], [0, -0.28, 0], b]])); return l; });
    r.tail = grp(r.body, 0, 0.12, -0.7); r.tail.add(M([['cone', [0.12, 0.6, 5], [0, 0, -0.26], b, { r: [-1.9, 0, 0] }]]));
  } else if (f.rig === 'spider') {
    r.body = grp(root, 0, 0.5, 0); r.height = 1 * sz;
    r.body.add(M([['ball', [0.36, 1], [0, 0, 0.1], a, { s: [1.1, 0.7, 1] }], ['ball', [0.42, 1], [0, 0.08, -0.5], b, { s: [1, 0.75, 1.1] }], ['ball', [0.07, 0], [0.13, 0.08, 0.44], c, { glow: true }], ['ball', [0.07, 0], [-0.13, 0.08, 0.44], c, { glow: true }], ['cone', [0.08, 0.36, 4], [0.24, -0.02, 0.58], b, { r: [1.5, 0, 0.3] }], ['cone', [0.08, 0.36, 4], [-0.24, -0.02, 0.58], b, { r: [1.5, 0, -0.3] }]]));
    r.legs = []; for (let i = 0; i < 6; i++) { const s = i % 2 ? -1 : 1, l = grp(r.body, s * 0.28, 0, 0.28 - Math.floor(i / 2) * 0.28); l.rotation.y = (1 - Math.floor(i / 2)) * -0.5 * s; l.add(M([['box', [0.5, 0.08, 0.08], [s * 0.22, 0.12, 0], a, { r: [0, 0, s * 0.5] }], ['box', [0.08, 0.72, 0.07], [s * 0.47, -0.12, 0], b, { r: [0, 0, s * 0.25] }]])); r.legs.push(l); }
    r.tail = grp(r.body, 0, 0.2, -0.8); r.tail.add(M([['ball', [0.17, 0], [0, 0.12, -0.05], a], ['ball', [0.14, 0], [0, 0.36, 0], a], ['cone', [0.09, 0.34, 4], [0, 0.55, 0.16], c, { r: [1.3, 0, 0], glow: true }]]));
  } else { // flyer
    r.body = grp(root, 0, 1.9, 0); r.height = 2.5 * sz; r.fly = true;
    r.body.add(M([['ball', [0.38, 1], [0, 0, 0], a], ['ball', [0.24, 1], [0, 0.05, 0.28], b], ['cone', [0.1, 0.34, 4], [0.18, 0.4, 0], a, { r: [0, 0, -0.3] }], ['cone', [0.1, 0.34, 4], [-0.18, 0.4, 0], a, { r: [0, 0, 0.3] }], ['ball', [0.07, 0], [0.12, 0.12, 0.47], c, { glow: true }], ['ball', [0.07, 0], [-0.12, 0.12, 0.47], c, { glow: true }], ['cone', [0.1, 0.4, 4], [0, -0.36, -0.1], b, { r: [Math.PI, 0, 0] }]]));
    r.wings = [1, -1].map(s => { const w = grp(r.body, s * 0.28, 0.1, 0); w.add(M([['box', [0.75, 0.05, 0.12], [s * 0.38, 0.02, 0.12], b], ['cone', [0.4, 0.8, 3], [s * 0.42, 0, -0.12], a, { r: [Math.PI / 2, 0, s * 0.3], s: [1, 1, 0.12] }]])); return w; });
  }
  root.scale.setScalar(sz); return r;
}

// ---- Bosses ----
function bossModel(id) {
  if (id === 'narrator') return bookModel(1);
  if (id === 'gold' || id === 'hivequeen') { const mat = MAT.clone(), r = { type: 'voxel', root: grp(null), mat, sc: id === 'gold' ? 3 : 2.9 }; voxelRig(r, SPRITES[id === 'gold' ? 'commander' : 'boss'], 0.17, p => mk(p, mat)); r.root.scale.setScalar(r.sc); return r; }
  if (id === 'null') { // the shape of whoever is looking at it, in the wrong colours
    const a = '#0d0b1e', b = '#231d48', c = '#5cf2e0', p = '#ff7ad9';
    const r = human({ skin: a, cloth: b, trim: c, sleeve: a, pants: a, boot: b, glove: a, metal: b, bulk: 1.05, size: 2, cape: '#1a1440',
      head: [...EYES(c), ['box', [0.33, 0.1, 0.32], [0, 0.31, 0], b], ['box', [0.12, 0.12, 0.12], [0.16, 0.42, 0], p, { glow: true }], ['box', [0.08, 0.08, 0.08], [-0.2, 0.52, -0.05], c, { glow: true }], ['box', [0.06, 0.3, 0.24], [0.17, 0.15, -0.02], b]],
      torso: [['box', [0.09, 0.26, 0.04], [-0.08, 0.38, 0.15], c, { glow: true }], ['box', [0.09, 0.09, 0.04], [0.06, 0.47, 0.15], p, { glow: true }], ['box', [0.09, 0.09, 0.04], [0.06, 0.3, 0.15], p, { glow: true }]], shoulder: [['box', [0.24, 0.2, 0.28], [0.03, 0.05, 0], b], ['box', [0.1, 0.1, 0.1], [0.14, 0.24, 0], c, { glow: true }]] });
    r.cls = 'sword'; r.weapon = grp(r.aR.hand); r.weapon.rotation.x = Math.PI / 2; const w = [['box', [0.09, 0.34, 0.09], [0, 0, 0], a], ['box', [0.5, 0.1, 0.1], [0, 0.22, 0], c]]; for (let i = 0; i < 12; i++) w.push(['box', [i > 10 ? 0.12 : 0.24, 0.13, 0.08], [i % 5 === 3 ? 0.05 : 0, 0.34 + i * 0.13, 0], i % 3 === 1 ? p : i % 3 ? b : c, i % 3 === 2 ? {} : { glow: true }]); r.weapon.add(mk(w, r.mat));
    r.halo = grp(r.chest, 0, 0.6, -0.4); r.halo.add(mk([...Array(14).keys()].map(i => ['box', [0.1, 0.1, 0.1], [Math.sin(i * TAU / 14) * (0.7 + i % 3 * 0.1), Math.cos(i * TAU / 14) * (0.7 + i % 3 * 0.1), 0], i % 2 ? c : p, { glow: true }]))); r.halo.visible = false; return r;
  }
  if (id === 'mossback') {
    const s = '#7d8078', d = '#5c6058', g = '#6f9a3c', l = '#8fbf4a';
    const r = human({ skin: s, cloth: s, trim: d, sleeve: d, pants: d, boot: s, glove: s, metal: s, bulk: 2.1, size: 2.9,
      head: [...EYES('#ffc24a'), ['ball', [0.24, 0], [0, 0.3, -0.04], g], ['box', [0.34, 0.08, 0.06], [0, 0.26, 0.15], d], ['box', [0.24, 0.1, 0.05], [0, 0.03, 0.15], d]],
      torso: [['ball', [0.5, 0], [0, 0.42, -0.24], d], ['ball', [0.4, 0], [0.18, 0.62, -0.3], g], ['ball', [0.34, 0], [-0.24, 0.6, -0.26], l], ['cyl', [0.05, 0.07, 0.5, 5], [-0.1, 0.98, -0.34], '#6b4a2f'], ['ball', [0.28, 0], [-0.1, 1.32, -0.34], l], ['ball', [0.2, 0], [0.08, 1.16, -0.3], g], ['box', [0.2, 0.2, 0.06], [0, 0.4, 0.3], '#ffc24a', { glow: true, r: [0, 0, 0.78] }]],
      shoulder: [['ball', [0.32, 0], [0.03, 0.04, 0], s], ['ball', [0.22, 0], [0.03, 0.2, -0.04], g]] });
    r.cls = 'fist'; return r;
  }
  if (id === 'queen') {
    const r = human({ skin: '#dcebf8', cloth: '#5f86c4', trim: '#eef8ff', sleeve: '#8fb4e0', metal: '#eef8ff', bulk: 0.95, size: 2.1, robe: true, cape: '#dcecf8',
      head: [...EYES('#7fe0ff'), ['box', [0.34, 0.5, 0.12], [0, 0.04, -0.14], '#f7fbff'], ['box', [0.33, 0.1, 0.31], [0, 0.32, 0], '#f7fbff'], ...[-0.8, -0.4, 0, 0.4, 0.8].map(a => ['cone', [0.045, 0.34 - Math.abs(a) * 0.12, 4], [Math.sin(a) * 0.2, 0.47, Math.cos(a) * 0.1], '#a8ecff', { r: [0, 0, -a * 0.4], glow: true }])],
      shoulder: [['cone', [0.09, 0.42, 4], [0.1, 0.16, -0.02], '#a8ecff', { r: [0, 0, -0.7], glow: true }]], torso: [['oct', [0.09], [0, 0.4, 0.15], '#a8ecff', { glow: true }]] });
    r.cls = 'staff'; r.weapon = grp(r.aR.hand); r.weapon.rotation.x = Math.PI / 2;
    r.weapon.add(mk([['cyl', [0.03, 0.04, 1.7, 6], [0, 0.35, 0], '#eef8ff'], ['oct', [0.2], [0, 1.4, 0], '#a8ecff', { s: [0.8, 1.7, 0.8], glow: true }], ['oct', [0.1], [0.2, 1.2, 0], '#7fe0ff', { s: [0.7, 1.6, 0.7], glow: true }], ['oct', [0.1], [-0.2, 1.2, 0], '#7fe0ff', { s: [0.7, 1.6, 0.7], glow: true }]], r.mat));
    return r;
  }
  if (id === 'titan') {
    const s = '#3a3036', m = '#5c4c50', o = '#ff7a35';
    const r = human({ skin: s, cloth: s, trim: m, sleeve: m, pants: s, boot: m, glove: s, metal: m, bulk: 1.85, size: 3.1,
      head: [['box', [0.36, 0.32, 0.34], [0, 0.17, 0], m], ['box', [0.26, 0.06, 0.03], [0, 0.2, 0.18], '#ffcf4a', { glow: true }], ['cone', [0.09, 0.42, 5], [0.24, 0.36, 0], '#d8c8a8', { r: [0, 0, -0.8] }], ['cone', [0.09, 0.42, 5], [-0.24, 0.36, 0], '#d8c8a8', { r: [0, 0, 0.8] }], ['box', [0.2, 0.26, 0.08], [0, -0.03, 0.17], o, { glow: true }]],
      torso: [['cyl', [0.22, 0.22, 0.1, 8], [0, 0.36, 0.22], '#ffcf4a', { r: [Math.PI / 2, 0, 0], glow: true }], ['tor', [0.25, 0.06, 8], [0, 0.36, 0.25], m], ['box', [0.05, 0.4, 0.05], [0.3, 0.4, 0.25], o, { glow: true }], ['box', [0.05, 0.4, 0.05], [-0.3, 0.4, 0.25], o, { glow: true }], ['cyl', [0.09, 0.12, 0.6, 6], [0.24, 0.8, -0.24], m], ['cyl', [0.09, 0.12, 0.6, 6], [-0.24, 0.8, -0.24], m], ['cyl', [0.07, 0.07, 0.04, 6], [0.24, 1.1, -0.24], o, { glow: true }], ['cyl', [0.07, 0.07, 0.04, 6], [-0.24, 1.1, -0.24], o, { glow: true }]],
      shoulder: [['box', [0.42, 0.28, 0.42], [0.05, 0.06, 0], m], ['box', [0.43, 0.04, 0.43], [0.05, 0, 0], o, { glow: true }]] });
    r.cls = 'hammer'; r.weapon = grp(r.aR.hand); r.weapon.rotation.x = Math.PI / 2;
    r.weapon.add(mk([['cyl', [0.05, 0.06, 1.3, 6], [0, 0.35, 0], '#6b5a50'], ['box', [0.72, 0.44, 0.44], [0, 1.05, 0], s], ['box', [0.74, 0.08, 0.46], [0, 1.05, 0], o, { glow: true }]], r.mat));
    return r;
  }
  if (id === 'king') {
    const a = '#1f1a38', b = '#43386f', y = '#ffc24a';
    const r = human({ skin: '#b8a8c8', cloth: b, trim: y, sleeve: a, pants: a, boot: b, glove: a, metal: b, bulk: 1.25, size: 2.2, cape: '#5c2347',
      head: [...EYES('#ffe27a'), ['box', [0.31, 0.2, 0.1], [0, -0.02, 0.12], '#d8d0e0'], ['box', [0.33, 0.36, 0.1], [0, 0.12, -0.14], '#d8d0e0'], ['tor', [0.18, 0.04, 8], [0, 0.35, 0], y, { r: [Math.PI / 2, 0, 0] }], ...[0, 1, 2, 3, 4, 5].map(i => ['cone', [0.045, i % 3 === 0 ? 0.3 : 0.2, 4], [Math.sin(i * TAU / 6) * 0.18, 0.47, Math.cos(i * TAU / 6) * 0.18], y])],
      torso: [['box', [0.5, 0.34, 0.08], [0, 0.4, 0.15], a], ['cyl', [0.11, 0.11, 0.05, 10], [0, 0.42, 0.2], '#120d24', { r: [Math.PI / 2, 0, 0] }], ['tor', [0.13, 0.025, 12], [0, 0.42, 0.21], y, { glow: true }]],
      shoulder: [['box', [0.3, 0.16, 0.34], [0.05, 0.07, 0], a], ['cone', [0.08, 0.4, 4], [0.14, 0.24, 0], y, { r: [0, 0, -0.6] }]] });
    r.cls = 'sword'; r.weapon = grp(r.aR.hand); r.weapon.rotation.x = Math.PI / 2;
    r.weapon.add(mk([['cyl', [0.04, 0.045, 0.4, 6], [0, 0, 0], a], ['box', [0.5, 0.09, 0.12], [0, 0.22, 0], y], ['box', [0.2, 1.5, 0.05], [0, 1, 0], '#2a2350'], ['box', [0.07, 1.4, 0.07], [0, 0.96, 0], '#ffc24a', { glow: true }], ['cone', [0.142, 0.3, 4], [0, 1.9, 0], '#2a2350', { r: [0, Math.PI / 4, 0], s: [1, 1, 0.25] }]], r.mat));
    r.halo = grp(r.chest, 0, 0.75, -0.45); r.halo.add(mk([['tor', [0.62, 0.035, 24], [0, 0, 0], y, { glow: true }], ...[...Array(10).keys()].map(i => ['cone', [0.05, 0.28, 4], [Math.sin(i * TAU / 10) * 0.82, Math.cos(i * TAU / 10) * 0.82, 0], y, { r: [0, 0, -i * TAU / 10], glow: true }])])); r.halo.visible = false;
    return r;
  }
  // Sahrak the worm: a head and a chain of rings.
  const mat = MAT.clone(), root = grp(null), M = p => mk(p, mat), a = '#b8653a', b = '#7a3a2c', c = '#f0dca8';
  const r = { type: 'worm', root, mat, sc: 1, height: 5.2, segs: [] };
  r.head = grp(root); const teeth = []; for (let i = 0; i < 8; i++) teeth.push(['cone', [0.2, 0.7, 4], [Math.sin(i * TAU / 8) * 0.8, Math.cos(i * TAU / 8) * 0.8, 1.05], c, { r: [1.75, 0, 0] }]);
  r.head.add(M([['cyl', [1.0, 1.25, 1.5, 9], [0, 0, 0.1], a, { r: [Math.PI / 2, 0, 0] }], ['tor', [1.02, 0.24, 10], [0, 0, 0.8], b], ['cyl', [0.8, 0.8, 0.1, 9], [0, 0, 0.82], '#ff5a3c', { r: [Math.PI / 2, 0, 0], glow: true }], ...teeth, ['ball', [0.2, 0], [0.75, 0.75, 0.35], '#ffe27a', { glow: true }], ['ball', [0.2, 0], [-0.75, 0.75, 0.35], '#ffe27a', { glow: true }], ['cone', [0.24, 0.9, 4], [0, 1.4, -0.2], c, { r: [-0.6, 0, 0] }]]));
  for (let i = 0; i < 8; i++) { const s = grp(root), k = 1.24 - i * 0.03; s.add(M([['ball', [k, 1], [0, 0, 0], i % 2 ? a : b], ['cone', [0.2, 0.7, 4], [0, k, 0], c]])); r.segs.push(s); }
  return r;
}

// ---- Townsfolk ----
function folk(seed, o = {}) {
  const R = seeded(seed * 77 + 3), p = a => a[Math.floor(R() * a.length)];
  const skin = p(['#e0a478', '#8a5a3c', '#f0c8a0', '#b87a50', '#6a4530']), hair = p(['#3a2a28', '#8a4a2a', '#d8b05a', '#c8c4c8', '#5a2f24']);
  const cloth = o.cloth || p(['#b8553f', '#3f6fa0', '#d9a441', '#5f8a4f', '#7a5a94', '#2f8a8a']);
  const r = human({ skin, cloth, trim: o.trim || '#5d4630', sleeve: o.sleeve || p(['#e8dcc0', cloth]), pants: p(['#4a4458', '#5d4a3a']), boot: '#4a3524', size: o.size || 0.95 + R() * 0.12, robe: o.robe, bulk: o.bulk,
    head: [...FACE, ['box', [0.32, 0.12, 0.31], [0, 0.32, -0.02], hair], ['box', [0.32, R() < 0.5 ? 0.32 : 0.16, 0.09], [0, 0.18, -0.14], hair], ...(o.head || [])], torso: o.torso });
  r.cls = 'fist'; return r;
}

// ---- Animation ----
// p: { t, speed 0..1, atk: {cls, k 0..1, n} or null, roll 0..1, air, hurt, dead 0..1, cast, sit }
const _set = (o, x, y, z) => { o.rotation.x = x; o.rotation.y = y || 0; o.rotation.z = z || 0; };
function poseHuman(r, p) {
  const t = p.t, w = p.speed || 0, c = Math.sin(p.phase || 0), s = Math.cos(p.phase || 0), br = Math.sin(t * 2.2) * 0.02;
  r.hips.position.y = 0.86 + Math.abs(c) * 0.06 * w - (1 - w) * 0.01 + br * 0.4; _set(r.hips, 0); r.hips.position.z = 0;
  _set(r.chest, 0.05 + w * 0.2 + br, c * 0.16 * w, 0); _set(r.head, -w * 0.15 - br, -c * 0.1 * w, 0);
  _set(r.lL.up, c * 0.85 * w, 0, 0.03); _set(r.lR.up, -c * 0.85 * w, 0, -0.03);
  _set(r.lL.lo, w * (0.55 + s * 0.55) + 0.02); _set(r.lR.lo, w * (0.55 - s * 0.55) + 0.02);
  _set(r.aL.up, -c * 0.7 * w + 0.05, 0, 0.12); _set(r.aR.up, c * 0.7 * w - 0.15, 0, -0.12);
  _set(r.aL.lo, -0.35 - w * 0.6); _set(r.aR.lo, -0.45 - w * 0.5);
  if (r.weapon) r.weapon.rotation.set(2.35 - w * 0.25, 0, 0); if (r.weapon2) r.weapon2.rotation.set(2.35 - w * 0.25, 0, 0);
  if (r.cls === 'spear' || r.cls === 'staff' || r.cls === 'hammer') { _set(r.aR.up, -0.35 + c * 0.25 * w, 0, -0.18); _set(r.aR.lo, -0.95); if (r.weapon) r.weapon.rotation.set(1.3 - (r.cls === 'hammer' ? 0.5 : 0), 0, 0); }
  if (r.cls === 'blaster') { _set(r.aR.up, -0.55 + c * 0.2 * w, 0, -0.05); _set(r.aR.lo, -0.9); if (r.weapon) r.weapon.rotation.set(Math.PI - 0.1, 0, 0); }
  if (r.cls === 'bow') { _set(r.aL.up, -0.5 - c * 0.3 * w, 0, 0.2); _set(r.aL.lo, -0.6); r.weapon.rotation.set(1.1, 0, 0); }
  if (r.cape) { r.cape.rotation.x = 0.12 + w * 0.75 + Math.sin(t * 5) * 0.05 * (0.4 + w); r.cape2.rotation.x = w * 0.2 + Math.sin(t * 5 - 1) * 0.1 * (0.4 + w); }
  if (p.air) { _set(r.lL.up, -0.7); _set(r.lL.lo, 1.1); _set(r.lR.up, 0.25); _set(r.lR.lo, 0.6); _set(r.aL.up, -0.3, 0, 0.9); }
  const a = p.atk;
  if (a) {
    // k: wind up until 0.3, strike until 0.6, recover after that.
    const wind = step01(0, 0.3, a.k), hit = step01(0.28, 0.55, a.k), out = step01(0.65, 1, a.k), on = 1 - out;
    const L = (o, x, y, z) => { o.rotation.x = lerp(o.rotation.x, x, on); o.rotation.y = lerp(o.rotation.y, y || 0, on); o.rotation.z = lerp(o.rotation.z, z || 0, on); };
    const cls = a.cls;
    if (a.spin) { L(r.chest, 0.25, 0, 0); L(r.aR.up, -1.5, 0, -1.2); L(r.aR.lo, 0); L(r.aL.up, -1.2, 0, 1.2); r.weapon && r.weapon.rotation.set(Math.PI, 0, 0); r.hips.rotation.y = a.k * TAU * a.spin; }
    else if (cls === 'blaster') { L(r.chest, 0, -0.25); L(r.aR.up, -1.5 - hit * 0.12 * (a.skill ? 3 : 1), 0.2, 0); L(r.aR.lo, -0.05 - hit * 0.12); r.weapon.rotation.set(Math.PI, 0, 0); L(r.aL.up, -1.1, -0.4, 0); L(r.aL.lo, -0.6); }
    else if (cls === 'bow') { L(r.chest, 0, -0.5 * wind); L(r.aL.up, -1.5, 0.5, 0); L(r.aL.lo, 0); L(r.aR.up, -1.45, lerp(0.2, -0.5, wind), -0.2); L(r.aR.lo, lerp(-1.2, -2.0, wind) + hit * 1.2); r.weapon.rotation.set(Math.PI / 2, 0, 0); }
    else if (cls === 'staff') { L(r.aR.up, lerp(-0.4, -2.7, wind) + hit * 1.3, 0, -0.1); L(r.aR.lo, -0.3); L(r.chest, -0.15 * wind + hit * 0.4, 0.3 * wind - hit * 0.5); if (r.weapon) r.weapon.rotation.x = 1.6; L(r.aL.up, -0.9 * wind, 0, 0.5); }
    else if (cls === 'hammer' || (cls === 'fist' && a.n % 2 === 1) || a.over) { const arm = lerp(-0.4, -3.0, wind) + hit * 2.35; L(r.aR.up, arm, 0, 0.12); L(r.aL.up, arm, 0, -0.12); L(r.aR.lo, -0.25 * (1 - hit)); L(r.aL.lo, -0.35 * (1 - hit)); L(r.chest, -0.3 * wind + hit * 0.95); if (r.weapon) r.weapon.rotation.x = lerp(1.5, 2.3, hit); L(r.lR.up, -0.5 * hit); }
    else if (cls === 'spear' || a.thrust) { L(r.chest, 0.15 + hit * 0.25, -0.7 * wind + hit * 1.25); L(r.aR.up, lerp(-0.6, -0.7, wind) - hit * 0.85, 0, -0.1); L(r.aR.lo, lerp(-0.9, -1.7, wind) + hit * 1.7); if (r.weapon) r.weapon.rotation.x = lerp(lerp(2.2, 3.4, wind), Math.PI - 0.05, hit); L(r.aL.up, -0.8, 0, 0.3); L(r.lL.up, -0.7 * hit); L(r.lR.up, 0.6 * hit); }
    else {
      const d = a.n % 2 ? -1 : 1; // sweeps left, then right; the third blow comes from above
      if (a.n % 3 === 2 && cls === 'sword') { const arm = lerp(-0.4, -2.9, wind) + hit * 2.2; L(r.aR.up, arm, 0, 0.1); L(r.aR.lo, -0.2); L(r.chest, -0.2 * wind + hit * 0.6, 0.2); if (r.weapon) r.weapon.rotation.x = lerp(1.4, 2.6, hit); L(r.aL.up, 0.4, 0, 0.5); }
      else { L(r.chest, 0.16, d * (-0.95 * wind + hit * 2.0)); L(r.aR.up, -1.35, d * (-0.5 * wind + hit * 0.9), -0.15); L(r.aR.lo, -0.15); if (r.weapon) r.weapon.rotation.set(lerp(2.3, 3.0, hit), 0, 0); L(r.aL.up, 0.2 - (r.weapon2 ? 1.4 * hit : 0), 0, 0.6); if (r.weapon2) r.weapon2.rotation.x = lerp(1.5, 2.9, hit); }
      L(r.lL.up, -0.35 * d * hit); L(r.lR.up, 0.35 * d * hit);
    }
  }
  if (p.cast) { const k = p.cast; r.aL.up.rotation.set(lerp(r.aL.up.rotation.x, -2.6, k), 0, 0.35); r.aR.up.rotation.set(lerp(r.aR.up.rotation.x, -2.6, k), 0, -0.35); r.aL.lo.rotation.x = lerp(r.aL.lo.rotation.x, -0.2, k); r.aR.lo.rotation.x = lerp(r.aR.lo.rotation.x, -0.2, k); r.chest.rotation.x -= 0.15 * k; r.head.rotation.x -= 0.25 * k; }
  if (p.show && r.weapon && r.cls !== 'bow' && r.cls !== 'blaster') { r.weapon.rotation.x = 1.15 + (r.cls === 'sword' || r.cls === 'dagger' ? 0 : 0.15); if (r.weapon2) r.weapon2.rotation.x = 1.15; }
  if (p.raise) { r.aR.up.rotation.set(lerp(r.aR.up.rotation.x, -3, p.raise), 0, -0.15); r.aR.lo.rotation.x = 0; r.weapon.rotation.x = Math.PI; r.chest.rotation.x -= 0.12 * p.raise; r.head.rotation.x -= 0.3 * p.raise; }
  if (p.sit) { r.hips.position.y -= 0.34 * p.sit; _set(r.lL.up, -1.5 * p.sit); _set(r.lR.up, 0.2 * p.sit); _set(r.lL.lo, 1.5 * p.sit); _set(r.lR.lo, 1.5 * p.sit); r.chest.rotation.x += 0.35 * p.sit; r.head.rotation.x += 0.3 * p.sit; }
  if (p.hurt) { r.chest.rotation.x -= p.hurt * 0.4; r.head.rotation.x -= p.hurt * 0.3; }
  if (p.roll) { r.hips.rotation.x = p.roll * TAU; r.hips.position.y = 0.55; _set(r.chest, 0.9); _set(r.head, 0.5); _set(r.lL.up, -1.9); _set(r.lR.up, -1.9); _set(r.lL.lo, 1.9); _set(r.lR.lo, 1.9); _set(r.aL.up, -1); _set(r.aR.up, -1); }
  if (p.dead) { r.hips.rotation.x = -p.dead * 1.5; r.hips.position.y = lerp(0.86, 0.2, p.dead); }
}
function poseFoe(r, p) {
  if (r.type === 'human') return poseHuman(r, p); if (r.type === 'book') return poseBook(r, p); if (r.type === 'moth') return poseMoth(r, p);
  const t = p.t, w = p.speed || 0, a = p.atk ? p.atk.k : 0, ph = p.phase || 0, wind = step01(0, 0.35, a) * (1 - step01(0.4, 0.6, a));
  if (r.type === 'voxel') {
    const f = Math.floor(t * 2.6) % 2; r.frames[0].visible = !f; r.frames[1].visible = !!f; const out = a > 0.4 && a < 0.7 ? 1 : 0; r.body.position.y = r.base + Math.round(Math.sin(t * 2.4) * 3) * 0.05; r.body.rotation.x = w * 0.22 - wind * 0.45 + out * 0.5; r.body.rotation.z = Math.round(Math.sin(t * 1.7) * 2) * 0.04; r.body.position.z = out * 0.3 - wind * 0.25; r.body.scale.setScalar(1 + wind * 0.1);
    if (p.cast) r.body.position.y += p.cast * 0.3; if (p.dead) { r.body.rotation.z = p.dead * 2.4; r.body.position.y = lerp(r.base, 0.4, p.dead); } return;
  }
  if (r.type === 'blob') {
    const h = Math.abs(Math.sin(ph * 0.5)) * w, sq = 1 + Math.sin(t * 4) * 0.04 - wind * 0.35 + h * 0.18;
    r.body.position.y = h * 0.45; r.body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
  } else if (r.type === 'beast') {
    const c = Math.sin(ph); r.body.position.y = 0.72 + Math.abs(c) * 0.08 * w - wind * 0.18; r.body.rotation.x = c * 0.06 * w - wind * 0.15;
    r.legs.forEach((l, i) => { l.rotation.x = Math.sin(ph + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.8 * w; });
    r.head.rotation.x = Math.sin(t * 1.7) * 0.06 + wind * 0.5 - (a > 0.45 && a < 0.8 ? 0.4 : 0); r.tail.rotation.y = Math.sin(t * 6) * 0.35;
  } else if (r.type === 'spider') {
    r.body.position.y = 0.5 + Math.sin(ph * 2) * 0.03 * w; r.body.rotation.x = -wind * 0.35;
    r.legs.forEach((l, i) => { l.rotation.z = Math.max(0, Math.sin(ph * 1.6 + (i % 4 < 2 ? 0 : Math.PI))) * 0.45 * w * (i % 2 ? -1 : 1); });
    r.tail.rotation.x = Math.sin(t * 2) * 0.1 + (a > 0.35 && a < 0.7 ? 0.9 : -wind * 0.4);
  } else if (r.type === 'flyer') {
    r.body.position.y = 1.9 + Math.sin(t * 2.6) * 0.18; const f = Math.sin(t * 15) * 0.7; r.wings[0].rotation.z = f; r.wings[1].rotation.z = -f; r.body.rotation.x = wind * -0.4 + w * 0.2;
  }
  if (p.dead && r.body) { r.body.rotation.z = p.dead * 1.5; if (r.fly) r.body.position.y = lerp(1.9, 0.3, p.dead); }
}
function freeRig(r) { if (r.root.parent) r.root.parent.remove(r.root); r.mat.dispose(); }
