'use strict';
// Every picture in the game is drawn by code: areas, terrain, characters and creatures.
const REG = {
  wick:    { name: 'Wickhaven',        sky: ['#1d1430', '#51304a', '#c4703f'], far: '#3b2440', mid: '#2a1932', near: '#1b1024', rock: '#1a1020', deep: '#0c0712', rim: '#8a5a58', top: '#d89a5a', glow: '#ffb45a', air: 'mote', style: 'round' },
  grove:   { name: 'Ashfall Grove',    sky: ['#17121f', '#3d2b3c', '#86524a'], far: '#4a3444', mid: '#2f2233', near: '#1d1524', rock: '#17111d', deep: '#0a070e', rim: '#6d5266', top: '#a88a86', glow: '#ff8a4a', air: 'ash', style: 'round' },
  gardens: { name: 'Gloamwater Gardens', sky: ['#031619', '#08373d', '#1f8070'], far: '#0f4a4c', mid: '#0a3338', near: '#062126', rock: '#071c21', deep: '#030c0f', rim: '#2f8a78', top: '#5fd6a0', glow: '#6fffd0', air: 'spore', style: 'round' },
  brass:   { name: 'The Brasshive',    sky: ['#180d08', '#48270f', '#b0672a'], far: '#5e3616', mid: '#3d220f', near: '#25140a', rock: '#2a180d', deep: '#120a05', rim: '#b07a35', top: '#e0a850', glow: '#ffc04a', air: 'spark', style: 'panel' },
  frost:   { name: 'Palewind Reach',   sky: ['#0d1838', '#33578c', '#b4d8ec'], far: '#7ba4c8', mid: '#4a719c', near: '#294a72', rock: '#1d3556', deep: '#0e1c33', rim: '#a8d4ee', top: '#f0faff', glow: '#cfefff', air: 'snow', style: 'ice' },
  lamp:    { name: 'The Great Lamp',   sky: ['#120d0a', '#5a4420', '#f0d48a'], far: '#a08040', mid: '#5e4822', near: '#2e2210', rock: '#231a10', deep: '#0f0a06', rim: '#d8b868', top: '#fff0b8', glow: '#fff0b0', air: 'mote', style: 'panel' },
};

function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
const glowCache = {};
function glow(g, x, y, r, col, a = 1) {
  let c = glowCache[col];
  if (!c) {
    c = glowCache[col] = mkCanvas(128, 128);
    const k = c.getContext('2d'), gr = k.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, col); gr.addColorStop(0.35, col + '66'); gr.addColorStop(1, col + '00');
    k.fillStyle = gr; k.fillRect(0, 0, 128, 128);
  }
  const op = g.globalCompositeOperation, al = g.globalAlpha;
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * clamp(a, 0, 1);
  g.drawImage(c, x - r, y - r, r * 2, r * 2);
  g.globalCompositeOperation = op; g.globalAlpha = al;
}
const circ = (g, x, y, r) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.fill(); };
const oval = (g, x, y, rx, ry, a = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), a, 0, TAU); g.fill(); };
const poly = (g, ...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
const line = (g, w, ...p) => { g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); g.fill(); };
const curve = (g, w, x0, y0, cx, cy, x1, y1) => { g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke(); };
function flame(g, x, y, s, t, c1 = '#ff8a2a', c2 = '#ffe08a') {
  const w = Math.sin(t * 11) * s * 0.12, h = s * (1 + Math.sin(t * 17) * 0.08);
  for (const [k, c] of [[1, c1], [0.55, c2]]) {
    g.fillStyle = c; g.beginPath(); g.moveTo(x + w * k, y - h * 1.35 * k);
    g.quadraticCurveTo(x + s * 0.62 * k, y - h * 0.45 * k, x + s * 0.42 * k, y); g.quadraticCurveTo(x, y + s * 0.34 * k, x - s * 0.42 * k, y);
    g.quadraticCurveTo(x - s * 0.62 * k, y - h * 0.45 * k, x + w * k, y - h * 1.35 * k); g.fill();
  }
}
function gear(g, x, y, r, a, col, hole) {
  const n = Math.max(7, Math.round(r / 5)); g.fillStyle = col; g.beginPath();
  for (let i = 0; i < n * 4; i++) { const q = a + i / (n * 4) * TAU, rr = i % 4 < 2 ? r : r * 0.82; g.lineTo(x + Math.cos(q) * rr, y + Math.sin(q) * rr); }
  g.closePath(); g.fill();
  if (hole) { g.fillStyle = hole; circ(g, x, y, r * 0.3); for (let i = 0; i < 4; i++) circ(g, x + Math.cos(a + i * TAU / 4) * r * 0.55, y + Math.sin(a + i * TAU / 4) * r * 0.55, r * 0.12); }
}

// ---- Parallax backgrounds --------------------------------------------
const LW = 1000; // width of one repeating background strip
const bgCache = {}, LAYER = {}, DECOR = {}; // later areas add their own painters here
function tree(g, r, x, base, h, w) {
  const top = base - h; g.beginPath(); g.moveTo(x - w, base); g.quadraticCurveTo(x - w * 0.3, base - h * 0.3, x - w * 0.25 + r() * 10, top); g.lineTo(x + w * 0.2, top); g.quadraticCurveTo(x + w * 0.4, base - h * 0.3, x + w, base); g.fill();
  for (let i = 0; i < 5; i++) { const y = base - h * (0.45 + i * 0.11), d = i % 2 ? 1 : -1, l = h * (0.34 - i * 0.03); curve(g, w * (0.4 - i * 0.05), x, y, x + d * l * 0.5, y - 4, x + d * l, y - l * (0.4 + r() * 0.5)); curve(g, w * 0.14, x + d * l * 0.6, y - l * 0.2, x + d * l * 0.8, y - l * 0.2, x + d * l * 1.1, y - l * 0.1); }
}
function mushroom(g, x, base, h, w, cap, stem) {
  g.fillStyle = stem; g.beginPath(); g.moveTo(x - w * 0.13, base); g.quadraticCurveTo(x - w * 0.02, base - h * 0.5, x - w * 0.09, base - h); g.lineTo(x + w * 0.09, base - h); g.quadraticCurveTo(x + w * 0.1, base - h * 0.5, x + w * 0.16, base); g.fill();
  g.fillStyle = cap; g.beginPath(); g.moveTo(x - w * 0.5, base - h); g.bezierCurveTo(x - w * 0.45, base - h - w * 0.55, x + w * 0.45, base - h - w * 0.55, x + w * 0.5, base - h); g.quadraticCurveTo(x, base - h + w * 0.12, x - w * 0.5, base - h); g.fill();
}
function arch(g, x, base, w, h, col, hole) {
  g.fillStyle = col; g.fillRect(x, base - h, w, h); g.beginPath(); g.moveTo(x - w * 0.08, base - h + 2); g.quadraticCurveTo(x + w * 0.1, base - h - w * 0.34, x + w * 0.5, base - h - w * 0.62); g.quadraticCurveTo(x + w * 0.9, base - h - w * 0.34, x + w * 1.08, base - h + 2); g.fill();
  g.fillStyle = hole; g.beginPath(); g.moveTo(x + w * 0.2, base); g.lineTo(x + w * 0.2, base - h * 0.55); g.quadraticCurveTo(x + w * 0.5, base - h * 0.95, x + w * 0.8, base - h * 0.55); g.lineTo(x + w * 0.8, base); g.fill();
}
function paintLayer(reg, k) {
  const R = REG[reg], c = mkCanvas(LW, VH), g = c.getContext('2d'), r = seeded(hash(reg) + k * 97), col = [R.far, R.mid, R.near][k];
  const base = VH + 10; g.lineCap = 'round';
  const put = (x, w, f) => { for (const o of [-LW, 0, LW]) if (x + o + w > 0 && x + o - w < LW) { g.save(); g.translate(o, 0); f(); g.restore(); } };
  g.fillStyle = g.strokeStyle = col;
  const ground = (hh, amp) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, base); for (let x = 0; x <= LW; x += 20) g.lineTo(x, VH - hh - Math.sin(x / LW * TAU * 2 + k) * amp - Math.sin(x / LW * TAU * 5 + k * 3) * amp * 0.4); g.lineTo(LW, base); g.fill(); };
  const n = [9, 6, 4][k];
  for (let i = 0; i < n; i++) {
    const x = (i + 0.2 + r() * 0.6) * LW / n, s = r();
    if (LAYER[reg]) put(x, 260, () => LAYER[reg](g, x, base, s, k, i, col, R));
    else if (reg === 'grove') put(x, 260, () => { g.fillStyle = g.strokeStyle = col; tree(g, seeded(i * 31 + k), x, base, 210 + s * 110 + k * 45, 13 + k * 11 + s * 6); });
    else if (reg === 'wick') put(x, 200, () => {
      g.fillStyle = g.strokeStyle = col; const h = 150 + s * 90 + k * 20, w = 34 + k * 14;
      g.beginPath(); g.moveTo(x - w, base); g.quadraticCurveTo(x - w * 0.7, base - h * 0.6, x - w * 0.9, base - h); g.lineTo(x + w * 0.9, base - h); g.quadraticCurveTo(x + w * 0.7, base - h * 0.6, x + w, base); g.fill();
      g.beginPath(); g.moveTo(x - w * 1.5, base - h + 6); g.quadraticCurveTo(x - w * 0.2, base - h - 20, x + 8, base - h - w * 1.7); g.quadraticCurveTo(x + w * 0.3, base - h - 20, x + w * 1.5, base - h + 6); g.fill();
      g.fillStyle = k === 2 ? '#ffb45a' : '#e08a4a'; for (let j = 0; j < 3; j++) { rrect(g, x - w * 0.45 + (j % 2) * w * 0.55, base - h + 18 + j * 34, 9 + k * 3, 14 + k * 4, 6); }
    });
    else if (reg === 'gardens') put(x, 220, () => { mushroom(g, x, base, 120 + s * 150 + k * 20, 90 + s * 60 + k * 45, col, col); g.fillStyle = R.glow + '55'; for (let j = 0; j < 5; j++) circ(g, x - 30 + j * 15, base - (120 + s * 150 + k * 20) - 8 - (j % 2) * 8, 2 + k); });
    else if (reg === 'brass') put(x, 240, () => { if (i % 2) gear(g, x, 90 + s * 230, 55 + s * 50 + k * 12, s * 3, col, R.sky[1]); else { g.fillStyle = col; const w = 20 + k * 12; g.fillRect(x - w, 40 + s * 100, w * 2, VH); g.fillRect(x - w - 7, 60 + s * 100, w * 2 + 14, 13); g.fillRect(x - w - 7, 210 + s * 60, w * 2 + 14, 13); g.fillRect(x, 240 + s * 40, 190, 13 + k * 5); } });
    else if (reg === 'frost') put(x, 260, () => { g.fillStyle = col; const h = 170 + s * 140 - k * 25, w = 95 + s * 60; poly(g, x - w, base, x - w * 0.3, base - h * 0.62, x, base - h, x + w * 0.22, base - h * 0.7, x + w, base); g.fillStyle = '#ffffff' + ['55', '33', '1c'][k]; poly(g, x, base - h, x + w * 0.22, base - h * 0.7, x + w * 0.05, base - h * 0.6, x - w * 0.02, base - h * 0.76, x - w * 0.14, base - h * 0.72); });
    else put(x, 200, () => { arch(g, x - 55 - k * 14, base, 110 + k * 28, 235 + s * 70 - k * 30, col, k === 0 ? R.sky[2] : R.sky[1]); if (k < 2) { g.fillStyle = '#fff0b0'; oval(g, x, base - 92, 4 + k * 2, 7 + k * 3); g.strokeStyle = col; line(g, 2, x, base - 190, x, base - 96); } });
  }
  if (reg === 'gardens' || reg === 'grove' || reg === 'wick') { // hanging vines, branches or lantern strings
    g.strokeStyle = g.fillStyle = col;
    for (let i = 0; i < 14; i++) { const x = r() * LW, l = 30 + r() * 100 + k * 14; if (reg === 'wick') { if (i % 3 === 0 && k) { curve(g, 1.5, x, 0, x + 70, l * 1.3, x + 140, 0); g.fillStyle = '#ffb45a'; for (let j = 1; j < 5; j++) { const q = j / 5; circ(g, x + 140 * q, 2 * q * (1 - q) * l * 1.3 + 4, 3 + k); } } } else { curve(g, 2 + k, x, 0, x + 12, l * 0.6, x - 6, l); if (reg === 'gardens') { g.fillStyle = R.glow + '66'; circ(g, x - 6, l, 3 + k); } } }
  }
  if (reg === 'frost') for (let i = 0; i < 18; i++) { const x = r() * LW, l = 20 + r() * 70; g.fillStyle = col; poly(g, x - 8, 0, x + 8, 0, x, l); }
  ground([34, 28, 20][k], 14);
  if (k < 2) { const f = g.createLinearGradient(0, VH * 0.35, 0, VH); f.addColorStop(0, R.sky[1] + '00'); f.addColorStop(1, R.sky[k ? 1 : 2] + (k ? '88' : '99')); g.globalCompositeOperation = 'source-atop'; g.fillStyle = f; g.fillRect(0, 0, LW, VH); }
  return c;
}
function background(reg) {
  if (bgCache[reg]) return bgCache[reg];
  const R = REG[reg], sky = mkCanvas(4, VH), g = sky.getContext('2d'), f = g.createLinearGradient(0, 0, 0, VH);
  R.sky.forEach((c, i) => f.addColorStop(i * 0.45 + (i === 2 ? 0.1 : 0), c)); g.fillStyle = f; g.fillRect(0, 0, 4, VH);
  return (bgCache[reg] = { sky, l: [0, 1, 2].map(k => paintLayer(reg, k)) });
}
function drawBackground(g, reg, cx, cy, t, h) {
  const B = background(reg), R = REG[reg];
  g.drawImage(B.sky, 0, 0, VW, VH);
  if (reg === 'frost') { // aurora
    for (let i = 0; i < 3; i++) { g.fillStyle = ['#8affd4', '#8ad0ff', '#c8a0ff'][i]; g.globalAlpha = 0.09; g.beginPath(); g.moveTo(0, 60 + i * 26); for (let x = 0; x <= VW; x += 40) g.lineTo(x, 60 + i * 26 + Math.sin(x * 0.008 + t * 0.3 + i) * 26); for (let x = VW; x >= 0; x -= 40) g.lineTo(x, 5 + i * 18 + Math.sin(x * 0.01 + t * 0.2 + i * 2) * 18); g.fill(); }
    g.globalAlpha = 1;
  } else glow(g, VW * 0.62 - cx * 0.03, VH * 0.5, 260, R.sky[2], 0.55);
  if (reg === 'lamp') { g.save(); g.globalAlpha = 0.1; g.fillStyle = '#fff4c8'; for (let i = 0; i < 4; i++) { const x = ((i * 290 - cx * 0.1 + t * 6) % (VW + 300) + VW + 300) % (VW + 300) - 150; poly(g, x, 0, x + 60, 0, x - 60, VH, x - 190, VH); } g.restore(); }
  for (let k = 0; k < 3; k++) {
    const p = [0.12, 0.27, 0.48][k], x0 = -((cx * p) % LW + LW) % LW, y = -(cy - (h - VH)) * p * 0.25;
    for (let x = x0; x < VW; x += LW) g.drawImage(B.l[k], x, y - 6, LW, VH + 16);
    if (y > 0) { /* tall rooms: the layer rises, so fill the gap above with nothing (sky shows) */ }
  }
}

// ---- Terrain ----------------------------------------------------------
// The room is painted once into strips when it loads.
function paintTerrain(room, scale) {
  const { w, h, grid } = room, R = REG[room.reg], CW = 16, out = [], r = seeded(hash(room.id));
  const sol = (x, y) => { x = clamp(x, 0, w - 1); y = clamp(y, 0, h - 1); return grid[y * w + x] === 1; };
  const wob = []; for (let i = 0; i < 997; i++) wob.push(r());
  const W = (x, y, k) => wob[((x * 73 + y * 149 + k * 31) % 997 + 997) % 997];
  for (let cx = 0; cx < w; cx += CW) {
    const c = mkCanvas((CW * T + 2) * scale, h * T * scale), g = c.getContext('2d');
    g.scale(scale, scale); g.translate(-cx * T, 0); g.lineCap = 'round'; g.lineJoin = 'round';
    const x0 = cx - 2, x1 = Math.min(w, cx + CW) + 2;
    const each = f => { for (let y = -1; y <= h; y++) for (let x = x0; x < x1; x++) f(x, y); };
    each((x, y) => { if (sol(x, y) && !sol(x, y - 1) && y > 0 && y < h) decor(g, room, R, x * T, y * T, k => W(x, y, k)); });
    each((x, y) => { if (sol(x, y) && !sol(x, y + 1) && y >= 0 && y < h - 1) ceilingDecor(g, room, R, x * T, y * T + T, k => W(x, y, k + 9)); });
    g.fillStyle = R.rock;
    each((x, y) => {
      if (!sol(x, y)) return;
      const X = x * T, Y = y * T; g.fillRect(X - 0.5, Y - 0.5, T + 1, T + 1);
      if (R.style === 'round') {
        if (!sol(x, y - 1)) for (let i = 0; i < 4; i++) oval(g, X + 4 + i * 8, Y + 2, 7, 3 + W(x, y, i) * 3);
        if (!sol(x, y + 1)) for (let i = 0; i < 4; i++) oval(g, X + 4 + i * 8, Y + T, 6, 3 + W(x, y, i + 4) * 7);
        if (!sol(x - 1, y)) for (let i = 0; i < 4; i++) oval(g, X, Y + 4 + i * 8, 2 + W(x, y, i + 8) * 4, 7);
        if (!sol(x + 1, y)) for (let i = 0; i < 4; i++) oval(g, X + T, Y + 4 + i * 8, 2 + W(x, y, i + 12) * 4, 7);
      } else if (R.style === 'ice') {
        if (!sol(x, y + 1)) for (let i = 0; i < 3; i++) poly(g, X + i * 11, Y + T, X + i * 11 + 11, Y + T, X + i * 11 + 5, Y + T + 5 + W(x, y, i) * 17);
        if (!sol(x - 1, y)) poly(g, X, Y, X - 4 * W(x, y, 5), Y + 16, X, Y + T);
        if (!sol(x + 1, y)) poly(g, X + T, Y, X + T + 4 * W(x, y, 6), Y + 16, X + T, Y + T);
      }
    });
    // Darken with depth so the ground reads as solid mass.
    const depth = (x, y) => { for (let d = 1; d < 4; d++) for (let a = -d; a <= d; a++) if (!sol(x + a, y - d) || !sol(x + a, y + d) || !sol(x - d, y + a) || !sol(x + d, y + a)) return d; return 4; };
    g.fillStyle = R.deep;
    each((x, y) => { if (!sol(x, y)) return; const d = depth(x, y); if (d < 2) return; g.globalAlpha = [0, 0, 0.45, 0.75, 1][d]; g.fillRect(x * T - 0.5, y * T - 0.5, T + 1, T + 1); });
    g.globalAlpha = 1;
    if (R.style === 'panel') each((x, y) => {
      if (!sol(x, y)) return; const X = x * T, Y = y * T, d = depth(x, y); if (d > 2) return;
      g.strokeStyle = R.deep; g.globalAlpha = 0.8; g.lineWidth = 1.5; if ((x + y * 2) % 3 === 0) line(g, 1.5, X, Y, X, Y + T); if (y % 2 === 0) line(g, 1.5, X, Y, X + T, Y);
      g.fillStyle = R.rim; g.globalAlpha = 0.4; if ((x + y * 2) % 3 === 0) { circ(g, X + 5, Y + 6, 1.6); circ(g, X + 5, Y + T - 6, 1.6); } g.globalAlpha = 1;
    });
    else each((x, y) => { // faint texture strokes
      if (!sol(x, y) || depth(x, y) > 2 || W(x, y, 20) < 0.55) return; g.strokeStyle = R.rim; g.globalAlpha = 0.16;
      const X = x * T + W(x, y, 21) * 20, Y = y * T + 9 + W(x, y, 22) * 14; R.style === 'ice' ? line(g, 1.5, X, Y, X + 8, Y - 9, X + 13, Y - 4) : curve(g, 1.5, X, Y, X + 6, Y - 5, X + 13, Y); g.globalAlpha = 1;
    });
    // Lit edges.
    g.strokeStyle = R.rim;
    each((x, y) => {
      if (!sol(x, y)) return; const X = x * T, Y = y * T; g.globalAlpha = 0.5;
      if (!sol(x - 1, y)) line(g, 1.5, X + 1, Y, X + 1 + W(x, y, 2), Y + 16, X + 1, Y + T);
      if (!sol(x + 1, y)) line(g, 1.5, X + T - 1, Y, X + T - 1 - W(x, y, 3), Y + 16, X + T - 1, Y + T);
      if (!sol(x, y + 1)) { g.globalAlpha = 0.25; line(g, 1.5, X, Y + T - 1, X + T, Y + T - 1); }
      if (!sol(x, y - 1)) {
        g.globalAlpha = 1; g.strokeStyle = R.top;
        if (R.style === 'ice') { g.fillStyle = R.top; g.beginPath(); g.moveTo(X - 1, Y + 5); g.lineTo(X - 1, Y - 2); g.quadraticCurveTo(X + 8, Y - 4 - W(x, y, 4) * 3, X + 16, Y - 2); g.quadraticCurveTo(X + 24, Y - 4 - W(x, y, 7) * 3, X + T + 1, Y - 2); g.lineTo(X + T + 1, Y + 5); g.quadraticCurveTo(X + 22, Y + 5 + W(x, y, 8) * 9, X + 16, Y + 4); g.quadraticCurveTo(X + 8, Y + 5 + W(x, y, 9) * 8, X - 1, Y + 5); g.fill(); }
        else if (R.style === 'panel') { g.fillStyle = R.top; g.fillRect(X - 0.5, Y - 1, T + 1, 3.5); g.fillStyle = R.rim; g.fillRect(X - 0.5, Y + 2.5, T + 1, 4); g.fillStyle = R.deep; g.globalAlpha = 0.5; circ(g, X + 16, Y + 4.5, 1.3); }
        else { g.lineWidth = 3; curve(g, 3, X, Y - 1 - W(x, y, 4) * 2, X + 16, Y - 3 - W(x, y, 5) * 2, X + T, Y - 1 - W(x + 1, y, 4) * 2); }
        g.strokeStyle = R.rim;
      }
      g.globalAlpha = 1;
    });
    // One-way platforms and hazards.
    for (let y = 0; y < h; y++) for (let x = Math.max(0, x0); x < Math.min(w, x1); x++) {
      const v = grid[y * w + x], X = x * T, Y = y * T; if (v < 2) continue;
      const L = x === 0 || grid[y * w + x - 1] !== v, Q = x === w - 1 || grid[y * w + x + 1] !== v;
      if (v === 2) drawPlat(g, room.reg, X, Y, T, L, Q, k => W(x, y, k));
      if (v === 3) drawSpikes(g, room.reg, X, Y, false, k => W(x, y, k));
      if (v === 4) drawSpikes(g, room.reg, X, Y, true, k => W(x, y, k));
    }
    out.push({ x: cx * T, c, w: c.width / scale, h: h * T });
  }
  return out;
}
function drawPlat(g, reg, X, Y, w, L, Q, W) {
  const R = REG[reg];
  if (reg === 'brass' || reg === 'lamp') { g.fillStyle = R.rock; g.fillRect(X, Y, w, 11); g.fillStyle = R.top; g.fillRect(X, Y, w, 3); g.fillStyle = R.rim; g.fillRect(X, Y + 9, w, 2); g.strokeStyle = R.rim; line(g, 2, X, Y + 10, X + w / 2, Y + 3, X + w, Y + 10); return; }
  if (reg === 'frost') { g.fillStyle = '#7fb4dc'; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + w, Y); g.lineTo(X + w - (Q ? 9 : 0), Y + 11); g.lineTo(X + w / 2, Y + 13 + W(1) * 6); g.lineTo(X + (L ? 9 : 0), Y + 11); g.fill(); g.fillStyle = '#f0faff'; g.fillRect(X, Y - 2, w, 5); return; }
  if (reg === 'gardens') { g.fillStyle = '#0c3a3c'; g.beginPath(); g.moveTo(X, Y + 2); g.lineTo(X + w, Y + 2); g.quadraticCurveTo(X + w - (Q ? 6 : 0), Y + 13, X + w / 2, Y + 13); g.quadraticCurveTo(X + (L ? 6 : 0), Y + 13, X, Y + 2); g.fill(); g.fillRect(X + (L ? 5 : 0), Y + 2, w - (L ? 5 : 0) - (Q ? 5 : 0), 9); g.fillStyle = '#4fc79a'; oval(g, X + w / 2, Y + 2, w / 2 + 2, 4); g.fillStyle = '#6fffd0'; circ(g, X + 6 + W(2) * 18, Y + 12, 2); return; }
  g.fillStyle = reg === 'wick' ? '#5a3428' : '#3a2a36'; g.fillRect(X, Y, w, 9); g.fillStyle = R.top; g.fillRect(X, Y - 1, w, 3); g.strokeStyle = R.deep; line(g, 1.2, X + 4 + W(1) * 10, Y + 5, X + 18 + W(2) * 10, Y + 5); if (L) { g.fillStyle = R.rim; g.fillRect(X, Y - 2, 4, 13); } if (Q) { g.fillStyle = R.rim; g.fillRect(X + w - 4, Y - 2, 4, 13); }
}
function drawSpikes(g, reg, X, Y, down, W) {
  const c = { grove: ['#3a2431', '#b8848a'], wick: ['#3a2431', '#b8848a'], gardens: ['#0f4a48', '#8affda'], brass: ['#6a4a2c', '#ffd890'], frost: ['#8ec4e8', '#ffffff'], lamp: ['#8a6a30', '#fff4c0'], choir: ['#4a3a7a', '#e0d0ff'], root: ['#4a1428', '#ff7a8a'] }[reg];
  for (let i = 0; i < 3; i++) {
    const x = X + 5 + i * 11, h = 17 + W(i) * 12, lean = (W(i + 3) - 0.5) * 6, b = down ? Y : Y + T, s = down ? 1 : -1;
    g.fillStyle = c[0]; poly(g, x - 6, b, x + 6, b, x + lean, b + s * h); g.fillStyle = c[1]; poly(g, x - 1, b + s * h * 0.35, x + 2.5, b + s * h * 0.3, x + lean, b + s * h);
  }
}
function decor(g, room, R, X, Y, W) {
  const reg = room.reg, k = W(0);
  if (DECOR[reg]) { DECOR[reg](g, X, Y, W, k, R); return; }
  g.strokeStyle = R.rim; g.fillStyle = R.rim;
  if (reg === 'grove') {
    if (k < 0.7) for (let i = 0; i < 4; i++) { g.strokeStyle = i % 2 ? '#574050' : '#3d2c3b'; const x = X + W(i + 1) * T, h = 6 + W(i + 5) * 13; curve(g, 1.6, x, Y, x + 1, Y - h * 0.6, x + (W(i + 2) - 0.5) * 12, Y - h); }
    if (k > 0.93) { g.fillStyle = '#2a1d2b'; g.strokeStyle = '#2a1d2b'; tree(g, seeded(X | 0), X + 16, Y + 3, 90 + W(3) * 60, 9); }
    else if (k > 0.86) { g.fillStyle = '#3a2a38'; oval(g, X + 16, Y, 13, 9); g.fillStyle = '#55404e'; oval(g, X + 13, Y - 3, 8, 4); }
  } else if (reg === 'wick') {
    if (k < 0.4) for (let i = 0; i < 4; i++) { g.strokeStyle = '#7a5a4a'; const x = X + W(i + 1) * T; curve(g, 1.6, x, Y, x, Y - 5, x + (W(i + 2) - 0.5) * 9, Y - 5 - W(i + 5) * 8); }
    if (k > 0.85) { g.fillStyle = '#e8d8c0'; const h = 8 + W(3) * 12; rrect(g, X + 10, Y - h, 7, h + 2, 2); rrect(g, X + 19, Y - h * 0.6, 6, h * 0.6 + 2, 2); flame(g, X + 13.5, Y - h - 2, 5, W(1)); flame(g, X + 22, Y - h * 0.6 - 2, 4, W(2)); }
  } else if (reg === 'gardens') {
    if (k < 0.75) for (let i = 0; i < 5; i++) { g.strokeStyle = i % 2 ? '#2f9a7a' : '#176050'; const x = X + W(i + 1) * T, h = 7 + W(i + 5) * 16; curve(g, 2, x, Y, x + 2, Y - h * 0.6, x + (W(i + 2) - 0.5) * 16, Y - h); }
    if (k > 0.8) { mushroom(g, X + 14, Y + 2, 16 + W(2) * 26, 18 + W(3) * 18, '#2fb8a0', '#1a6a64'); g.fillStyle = '#b8ffe8'; circ(g, X + 11, Y - 22 - W(2) * 26, 1.6); }
    else if (k > 0.7) { g.strokeStyle = '#1f7a60'; curve(g, 2, X + 16, Y, X + 18, Y - 16, X + 12, Y - 30); g.fillStyle = '#ff9ad8'; for (let i = 0; i < 5; i++) oval(g, X + 12 + Math.cos(i * 1.26) * 5, Y - 31 + Math.sin(i * 1.26) * 5, 4, 3, i * 1.26); g.fillStyle = '#ffe9a0'; circ(g, X + 12, Y - 31, 2.6); }
  } else if (reg === 'brass') {
    if (k > 0.88) gear(g, X + 16, Y, 20 + W(2) * 16, W(3) * 3, '#5e3a18', '#2a180d');
    else if (k > 0.78) { g.fillStyle = '#6a4420'; g.fillRect(X + 8, Y - 34, 14, 36); g.fillStyle = '#a87434'; g.fillRect(X + 5, Y - 38, 20, 6); g.fillRect(X + 10, Y - 32, 3, 32); }
    else if (k < 0.12) { g.fillStyle = '#7a5226'; rrect(g, X + 6, Y - 16, 20, 17, 3); g.fillStyle = '#c08a40'; g.fillRect(X + 6, Y - 11, 20, 2); }
  } else if (reg === 'frost') {
    if (k > 0.82) { const h = 18 + W(2) * 34; g.fillStyle = '#7fb8e0'; poly(g, X + 8, Y + 2, X + 4, Y - h * 0.6, X + 12, Y - h, X + 20, Y - h * 0.5, X + 22, Y + 2); g.fillStyle = '#dff4ff'; poly(g, X + 12, Y - h, X + 20, Y - h * 0.5, X + 14, Y); }
    else if (k < 0.2) { g.fillStyle = '#e8f6ff'; oval(g, X + 16, Y + 1, 15, 7); }
  } else if (reg === 'lamp') {
    if (k > 0.86) { g.fillStyle = '#8a6a30'; g.fillRect(X + 14, Y - 40, 4, 42); g.fillStyle = '#d8b868'; g.fillRect(X + 8, Y - 42, 16, 4); g.fillStyle = '#fff4d0'; rrect(g, X + 11, Y - 54, 10, 12, 2); flame(g, X + 16, Y - 56, 6, W(1), '#ffc85a', '#fff8d8'); }
    else if (k < 0.16) { g.fillStyle = '#c8b088'; for (let i = 0; i < 3; i++) oval(g, X + 6 + i * 9, Y - 1, 8, 5, W(i) * 2); } // drifts of old moth wings
  }
}
function ceilingDecor(g, room, R, X, Y, W) {
  const k = W(0), reg = room.reg;
  if (reg === 'gardens' && k > 0.45) for (let i = 0; i < 2; i++) { g.strokeStyle = '#1a6a58'; const x = X + W(i + 1) * T, l = 16 + W(i + 3) * 50; curve(g, 2, x, Y - 2, x + 5, Y + l * 0.5, x - 3, Y + l); g.fillStyle = '#6fffd0'; circ(g, x - 3, Y + l, 2.4); }
  else if (reg === 'grove' && k > 0.6) { g.strokeStyle = '#2c1f2b'; const l = 14 + W(2) * 40; curve(g, 3, X + 16, Y - 2, X + 22, Y + l * 0.6, X + 12, Y + l); curve(g, 1.6, X + 18, Y + l * 0.4, X + 26, Y + l * 0.6, X + 27, Y + l * 0.8); }
  else if (reg === 'brass' && k > 0.72) { g.strokeStyle = '#7a5226'; const l = 20 + W(2) * 46; for (let y = 0; y < l; y += 7) { g.lineWidth = 2; g.beginPath(); g.ellipse(X + 16, Y + y, 2.4, 4, 0, 0, TAU); g.stroke(); } }
  else if (reg === 'lamp' && k > 0.72) { const l = 24 + W(2) * 40; g.strokeStyle = '#8a6a30'; line(g, 1.6, X + 16, Y - 2, X + 16, Y + l); g.fillStyle = '#ffe9a0'; poly(g, X + 16, Y + l, X + 21, Y + l + 8, X + 16, Y + l + 18, X + 11, Y + l + 8); }
}

// ---- Characters -------------------------------------------------------
// All character painters draw with the feet at 0,0 and facing right.
const tint = (f, c) => f ? '#fff4e0' : c;
// p: {t, run, air, vy, dash, atk(0-1), atkDir, heal, wall, flash, cold, blade}
function drawMoth(g, p) {
  const t = p.t || 0, cold = p.cold, F = p.flash;
  const w1 = tint(F, cold ? '#5d7ea8' : '#f07a2c'), w2 = tint(F, cold ? '#38537c' : '#b8421e'), body = tint(F, cold ? '#1c2740' : '#2b1a2c'), fluff = tint(F, cold ? '#d6e6f6' : '#ffe6c0'), eye = F ? '#fff' : cold ? '#a8e4ff' : '#ffc24a';
  const run = p.run ? Math.sin(t * 17) : 0, bob = p.run ? Math.abs(Math.sin(t * 17)) * 1.6 : Math.sin(t * 2.6) * 0.7;
  const lean = p.dash ? 0.5 : p.run ? 0.16 : 0;
  const spread = p.air ? clamp(0.55 + (p.vy < 0 ? 0.55 : 0.15) + Math.sin(t * 26) * (p.flap ? 0.5 : 0.08), 0, 1.4) : p.dash ? 0.1 : 0.34 + Math.sin(t * 2.6) * 0.05;
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  g.rotate(lean); g.translate(0, -bob);
  // Legs
  g.strokeStyle = body; const lg = p.air ? 3 : run * 6;
  line(g, 3, -2, -9, -2 + lg, p.air ? -2 : bob); line(g, 3, 2, -9, 2 - lg, p.air ? -4 : bob);
  // Wings worn like a cape
  for (const [k, c, off] of [[1, w2, 0], [0.86, w1, 1]]) {
    const s = spread, L = 27 * k;
    g.fillStyle = c; g.beginPath(); g.moveTo(-1, -23);
    g.bezierCurveTo(-8 - s * 16, -28 - s * 10, -13 - s * 19, -14 - s * 9, -9 - s * 17 - (p.dash ? 15 : 0) - (p.run ? 7 : 0), -2 - s * 9 + off);
    g.quadraticCurveTo(-7 - s * 5, -L * 0.24, -2, -4); g.quadraticCurveTo(3, -12, 2, -22); g.fill();
  }
  g.fillStyle = tint(F, cold ? '#a8c8e8' : '#ffd27a'); oval(g, -8 - spread * 11 - (p.run ? 3 : 0), -12 - spread * 6, 2.6, 3.2); g.fillStyle = body; circ(g, -8 - spread * 11 - (p.run ? 3 : 0), -12 - spread * 6, 1.3);
  // Body
  g.fillStyle = body; g.beginPath(); g.moveTo(-5, -22); g.quadraticCurveTo(-8, -10, -4, -6); g.quadraticCurveTo(0, -3, 5, -6); g.quadraticCurveTo(7, -12, 5, -22); g.fill();
  g.fillStyle = fluff; for (let i = 0; i < 5; i++) circ(g, -7 + i * 3.6, -21 + (i % 2) * 1.6, 3.6);
  // Head and antennae
  g.fillStyle = body; oval(g, 1, -30, 8.6, 8);
  g.strokeStyle = fluff; const sw = Math.sin(t * 3) * 1.5 - (p.run || p.dash ? 6 : 0) - (p.air ? clamp(p.vy * 0.012, -5, 5) : 0);
  for (const s of [0, 1]) {
    const bx = s ? 4 : -2, tx = (s ? 13 : -8) + sw, ty = -47 + s; curve(g, 1.5, bx, -36, bx + (s ? 1 : -2), -44, tx, ty);
    for (let i = 1; i < 5; i++) { const q = i / 5, x = lerp(bx, tx, q * q * 0.6 + q * 0.4), y = lerp(-36, ty, q); line(g, 1, x, y, x - 3 + s * 1.4, y - 2.6); line(g, 1, x, y, x + 2.4, y - 1); }
    g.fillStyle = eye; circ(g, tx, ty, 1.8);
  }
  g.fillStyle = eye; const blink = Math.sin(t * 0.9) > 0.994 ? 0.15 : 1; oval(g, 5.2, -30, 2.2, 3.4 * blink); oval(g, -0.6, -30, 1.9, 3.2 * blink);
  g.fillStyle = '#fff8e0'; if (blink === 1) { circ(g, 5.8, -31.3, 0.9); circ(g, -0.1, -31.3, 0.8); }
  // The match-staff
  if (p.heal) { flame(g, 9, -17, 8 + Math.sin(t * 20) * 1.5, t, cold ? '#6ab8ff' : '#ff8a2a', cold ? '#e8f8ff' : '#ffe08a'); }
  g.restore();
  g.save();
  let a = p.dash ? -0.35 : p.run ? -0.95 : p.air ? -1.05 : -1.3, hx = 8.5, hy = -13 - bob;
  if (p.atk > 0) { const q = p.atk; if (p.atkDir === 'up') a = lerp(0.9, -1.9, q) - 0.9; else if (p.atkDir === 'down') a = lerp(-0.6, 2.4, q); else a = p.alt ? lerp(1.5, -1.1, q) : lerp(-2.2, 0.9, q); hx = 6; }
  g.translate(hx, hy); g.rotate(a);
  g.strokeStyle = tint(F, cold ? '#8aa0c0' : '#c99a62'); line(g, 2.4, -13, 0, 19, 0);
  g.fillStyle = cold ? '#dff4ff' : ['#ff9a3a', '#ffb84a', '#ffd86a', '#fff2b0', '#d8b4ff'][p.blade || 0]; oval(g, 21, 0, 5.4, 3.4); g.fillStyle = tint(F, cold ? '#4a78b0' : '#8e2f22'); oval(g, 17.5, 0, 2.2, 3.2);
  g.restore();
  if (!(p.atk > 0)) flame(g, hx + Math.cos(a) * 21, hy + Math.sin(a) * 21, 5.4, t, cold ? '#6ab8ff' : '#ff8a2a', cold ? '#e8f8ff' : '#ffe08a');
}
function drawSconce(g, t) { // Grandmother Sconce, an old candle-beetle
  const b = Math.sin(t * 1.6) * 0.8; g.lineCap = 'round';
  g.fillStyle = '#3d2430'; g.beginPath(); g.moveTo(-22, 0); g.bezierCurveTo(-27, -38, -9, -50 + b, 2, -45 + b); g.bezierCurveTo(19, -42, 21, -14, 19, 0); g.fill();
  g.fillStyle = '#6a3c40'; g.beginPath(); g.moveTo(-22, 0); g.bezierCurveTo(-27, -34, -13, -48 + b, -3, -46 + b); g.quadraticCurveTo(-9, -20, -3, 0); g.fill();
  g.strokeStyle = '#a86a50'; curve(g, 1.4, -17, -7, -15, -28, -6, -40 + b);
  g.fillStyle = '#e8d4b8'; oval(g, 9, -34 + b, 10, 9); g.fillStyle = '#2b1a24'; line2(g, 5, -35 + b); line2(g, 12, -35 + b);
  g.strokeStyle = '#2b1a24'; curve(g, 1.2, 7, -29 + b, 9.5, -27 + b, 12, -29 + b);
  g.fillStyle = '#f4ead8'; rrect(g, -8, -62 + b, 10, 17, 3); rrect(g, 3, -56 + b, 7, 13, 3); oval(g, -6, -46 + b, 7, 3); flame(g, -3, -64 + b, 7, t); flame(g, 6.5, -58 + b, 5, t + 1); glow(g, -1, -66 + b, 34, '#ffb45a', 0.6);
  g.strokeStyle = '#8a5a3a'; line(g, 2.6, 22, 0, 22, -32, 18, -37);
}
const line2 = (g, x, y) => { g.strokeStyle = '#2b1a24'; curve(g, 1.4, x - 2.5, y, x, y + 2.4, x + 2.5, y); };
function drawTallow(g, t) { // the shopkeeper, a caterpillar with too much luggage
  const b = Math.sin(t * 2.2); g.lineCap = 'round';
  g.fillStyle = '#7a4a2a'; rrect(g, -34, -52, 30, 34, 6); g.fillStyle = '#a86a38'; rrect(g, -36, -56, 34, 8, 3); g.fillStyle = '#e0c070'; g.fillRect(-22, -48, 5, 7); g.fillStyle = '#4a6a8a'; rrect(g, -31, -70, 24, 14, 5); g.fillStyle = '#c84a4a'; rrect(g, -25, -80, 14, 11, 4);
  for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#8ab86a' : '#a4cc7c'; circ(g, -22 + i * 10, -12 - (i === 3 ? 8 : 0) + Math.sin(t * 2.2 + i) * 0.8, 12); g.fillStyle = '#4a6a3a'; oval(g, -22 + i * 10, -1, 4, 2.4); }
  g.fillStyle = '#b4d88c'; circ(g, 14, -33 + b * 0.6, 13); g.fillStyle = '#22301c'; oval(g, 12, -35 + b * 0.6, 2, 2.8); oval(g, 20, -35 + b * 0.6, 2, 2.8); g.fillStyle = '#ff9a8a'; g.globalAlpha *= 0.6; oval(g, 9, -30 + b * 0.6, 2.6, 1.6); oval(g, 23, -30 + b * 0.6, 2.4, 1.6); g.globalAlpha /= 0.6; g.strokeStyle = '#22301c'; curve(g, 1.4, 13, -29 + b * 0.6, 16.5, -26 + b * 0.6, 20, -29 + b * 0.6);
  g.fillStyle = '#6a3a5a'; g.beginPath(); g.moveTo(1, -41 + b * 0.6); g.quadraticCurveTo(14, -48 + b * 0.6, 28, -41 + b * 0.6); g.lineTo(22, -45 + b * 0.6); g.quadraticCurveTo(20, -59 + b * 0.6, 7, -45 + b * 0.6); g.fill();
}
function drawGlowling(g, t, s = 1) {
  g.save(); g.translate(0, Math.sin(t * 3) * 3); g.scale(s, s); glow(g, 0, 0, 26, '#ffe27a', 0.7);
  g.fillStyle = '#ffffff88'; oval(g, -5, -6 + Math.sin(t * 40), 6, 3, 0.6); oval(g, 5, -6 - Math.sin(t * 40), 6, 3, -0.6);
  g.fillStyle = '#ffd75a'; oval(g, 0, 3, 5, 6); g.fillStyle = '#3a2418'; circ(g, 0, -3, 5); g.fillStyle = '#fff4c0'; circ(g, -1.8, -3, 1.4); circ(g, 1.8, -3, 1.4); g.restore();
}
function drawQueen(g, t, a = 1) { // Queen Nocturne, the moon moth
  g.save(); g.globalAlpha *= a; const f = Math.sin(t * 1.4) * 0.08; g.lineCap = 'round';
  for (const s of [-1, 1]) {
    g.save(); g.scale(s, 1); g.rotate(f);
    g.fillStyle = '#9fd8c8'; g.beginPath(); g.moveTo(3, -58); g.bezierCurveTo(34, -112, 74, -96, 62, -62); g.bezierCurveTo(52, -42, 24, -40, 4, -42); g.fill();
    g.fillStyle = '#7fc0b8'; g.beginPath(); g.moveTo(4, -46); g.bezierCurveTo(34, -44, 44, -28, 32, -14); g.bezierCurveTo(30, 4, 40, 14, 33, 30); g.bezierCurveTo(22, 14, 16, -10, 4, -30); g.fill();
    g.fillStyle = '#f0e8c0'; circ(g, 44, -74, 6); g.fillStyle = '#4a5a8a'; circ(g, 44, -74, 3); g.fillStyle = '#d8f4e8'; circ(g, 25, -26, 3.4); g.restore();
  }
  g.fillStyle = '#e8f0ea'; g.beginPath(); g.moveTo(-8, -52); g.quadraticCurveTo(-13, -14, -16, 0); g.lineTo(16, 0); g.quadraticCurveTo(13, -14, 8, -52); g.fill();
  g.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) circ(g, -10 + i * 4, -52 + (i % 2) * 2, 5); g.fillStyle = '#33405f'; oval(g, 0, -64, 9, 9.5); g.fillStyle = '#d8fff0'; oval(g, -3.4, -64, 1.8, 3.4); oval(g, 3.8, -64, 1.8, 3.4);
  g.strokeStyle = '#e8f0ea'; for (const s of [-1, 1]) { curve(g, 1.8, s * 4, -72, s * 6, -86, s * 18, -90); for (let i = 0; i < 4; i++) line(g, 1.1, s * (6 + i * 3), -80 - i * 2.6, s * (5 + i * 3), -87 - i * 2.4); }
  g.fillStyle = '#ffe9a8'; poly(g, -7, -73, -4, -80, 0, -75, 4, -80, 7, -73); g.restore();
}
function drawLampPost(g, t, lit, reg) {
  const c = reg === 'brass' ? '#a87434' : reg === 'frost' ? '#6a94bc' : reg === 'gardens' ? '#2a7a6a' : '#7a5a52';
  g.lineCap = 'round'; g.strokeStyle = c; line(g, 5, 0, 0, 0, -52); curve(g, 4, 0, -50, 0, -74, 18, -72); line(g, 1.6, 18, -72, 18, -64); g.fillStyle = c; oval(g, 0, 0, 14, 4);
  g.fillStyle = '#20141c'; rrect(g, 9, -64, 18, 22, 4); g.fillStyle = lit ? '#ffcf7a' : '#4a3a42'; rrect(g, 11.5, -61, 13, 16, 3); if (lit) { flame(g, 18, -48, 7, t); glow(g, 18, -52, 90 + Math.sin(t * 5) * 4, '#ffb45a', 0.75); }
  g.fillStyle = c; poly(g, 7, -63, 29, -63, 18, -71); g.fillStyle = '#5a3a38'; rrect(g, -30, -13, 24, 4, 2); g.fillRect(-28, -10, 3, 10); g.fillRect(-11, -10, 3, 10);
}

// ---- Creatures --------------------------------------------------------
const EDRAW = {
  mite(g, e, F) { const s = Math.sin(e.t * 14) * 2; g.strokeStyle = tint(F, '#241724'); for (let i = -1; i < 2; i++) line(g, 2.4, i * 7, -5, i * 7 + s * (i % 2 ? 1 : -1), 0); g.fillStyle = tint(F, '#6a4654'); g.beginPath(); g.moveTo(-15, -4); g.bezierCurveTo(-14, -24, 10, -26, 14, -6); g.closePath(); g.fill(); g.fillStyle = tint(F, '#4a2f40'); poly(g, -8, -15, -5, -26, -1, -18); poly(g, 1, -18, 5, -26, 7, -15); g.fillStyle = tint(F, '#2a1a28'); oval(g, 13, -7, 6, 6); g.fillStyle = '#ff8a5a'; circ(g, 15, -8, 1.9); },
  gnat(g, e, F) { const f = Math.sin(e.t * 50) * 5; g.fillStyle = tint(F, e.reg === 'frost' ? '#e4f4ffaa' : '#c8a8b8aa'); oval(g, -5, -20 - f * 0.4, 11, 4, 0.6); oval(g, 3, -21 + f * 0.4, 10, 4, -0.5); g.fillStyle = tint(F, e.reg === 'frost' ? '#5a80a8' : '#4a3040'); oval(g, -2, -11, 9, 7, 0.3); g.strokeStyle = g.fillStyle; line(g, 2, 7, -9, 14, -4); g.fillStyle = e.reg === 'frost' ? '#cff' : '#ff9a5a'; circ(g, 5, -13, 2.6); },
  hopper(g, e, F) { const q = e.sq || 0; g.save(); g.scale(1 + q * 0.25, 1 - q * 0.3); g.strokeStyle = tint(F, '#2e1c2a'); line(g, 4, -8, -8, -17, -19, -13, 0); line(g, 4, 6, -8, 13, -17, 11, 0); g.fillStyle = tint(F, '#7a4a3e'); g.beginPath(); g.moveTo(-17, -10); g.bezierCurveTo(-16, -34, 15, -36, 17, -12); g.quadraticCurveTo(0, -2, -17, -10); g.fill(); g.fillStyle = tint(F, '#c88a5a'); for (let i = 0; i < 4; i++) poly(g, -11 + i * 6, -25 - (i % 3 ? 3 : 0), -8 + i * 6, -39, -5 + i * 6, -25 - (i % 3 ? 3 : 0)); g.fillStyle = '#ffd06a'; oval(g, 9, -17, 3, 3.6); g.fillStyle = '#2a1020'; oval(g, 10, -17, 1.2, 2.6); g.restore(); },
  snapper(g, e, F) { const o = e.open || 0; g.strokeStyle = tint(F, '#1f7a5a'); curve(g, 5, 0, 0, -9 + Math.sin(e.t * 2) * 3, -18, 0, -32); g.fillStyle = tint(F, '#1f8a64'); oval(g, -13, -3, 12, 5, -0.3); oval(g, 13, -3, 12, 5, 0.3); g.save(); g.translate(0, -36); g.rotate(-0.15); g.fillStyle = tint(F, '#d8508a'); g.save(); g.rotate(-o * 0.6); g.beginPath(); g.moveTo(-14, 3); g.quadraticCurveTo(-4, -22, 21, -2); g.lineTo(-10, 4); g.fill(); g.fillStyle = '#fff0d8'; for (let i = 0; i < 4; i++) poly(g, -2 + i * 5, 1, 2 + i * 5, 0, i * 5, 6); g.restore(); g.save(); g.rotate(o * 0.5); g.fillStyle = tint(F, '#a83a72'); g.beginPath(); g.moveTo(-14, 3); g.quadraticCurveTo(0, 18, 20, 2); g.closePath(); g.fill(); g.restore(); g.fillStyle = '#ffe98a'; circ(g, -1, -9, 2.4); g.restore(); },
  jelly(g, e, F) { glow(g, 0, -16, 38, '#6fe0ff', 0.45 + Math.sin(e.t * 4) * 0.15); g.strokeStyle = tint(F, '#8af0ff'); for (let i = -2; i < 3; i++) curve(g, 1.8, i * 5, -13, i * 5 + Math.sin(e.t * 4 + i) * 6, -2, i * 5 + Math.sin(e.t * 4 + i + 1) * 5, 11); g.fillStyle = tint(F, '#3aa8c8'); g.beginPath(); g.moveTo(-15, -12); g.bezierCurveTo(-16, -37, 16, -37, 15, -12); g.quadraticCurveTo(0, -6, -15, -12); g.fill(); g.fillStyle = '#d8fbff'; circ(g, -5, -19, 2.4); circ(g, 5, -19, 2.4); },
  mantis(g, e, F) { const r = e.pose || 0; g.strokeStyle = tint(F, '#0f4a3e'); const s = Math.sin(e.t * 9) * (e.moving ? 5 : 0); line(g, 3, -5, -20, -10 + s, 0); line(g, 3, 2, -20, 6 - s, 0); g.fillStyle = tint(F, '#2a9a74'); g.beginPath(); g.moveTo(-15, -8); g.quadraticCurveTo(-9, -32, 5, -40); g.quadraticCurveTo(10, -26, 2, -14); g.fill(); g.fillStyle = tint(F, '#3cc08c'); poly(g, -1, -44, 17, -47, 7, -36); g.fillStyle = '#ffe07a'; oval(g, 8, -44, 2.4, 1.8); g.strokeStyle = tint(F, '#b8ffd8'); if (r > 0) { line(g, 3.4, 5, -31, -4, -46 - r * 5, -21, -50); } else if (r < 0) { line(g, 3.4, 5, -30, 21, -28, 39, -18); } else line(g, 3.4, 5, -31, 16, -26, 11, -40); },
  drone(g, e, F) { const f = Math.sin(e.t * 60); g.fillStyle = tint(F, '#ffe9b888'); oval(g, -10, -30, 13, 3 + f, 0.2); oval(g, 10, -30, 13, 3 - f, -0.2); g.fillStyle = tint(F, '#a87434'); circ(g, 0, -15, 13); g.fillStyle = tint(F, '#5e3a18'); g.fillRect(-13, -17, 26, 4); g.fillStyle = tint(F, '#d8a04a'); poly(g, 11, -18, 23, -13, 11, -9); g.fillStyle = e.warn ? '#ff5a3a' : '#ffe07a'; circ(g, 5, -17, e.warn ? 5 : 3.6); if (e.warn) glow(g, 5, -17, 26, '#ff5a3a', 0.8); },
  rivet(g, e, F) { const s = Math.sin(e.t * 12) * 2; g.fillStyle = tint(F, '#4a2e16'); for (let i = -1; i < 2; i++) circ(g, i * 9 + s * 0.3, -4, 5); g.fillStyle = tint(F, '#8a5a28'); g.beginPath(); g.moveTo(-17, -6); g.bezierCurveTo(-18, -30, 8, -31, 11, -6); g.fill(); g.fillStyle = tint(F, '#e0b060'); g.beginPath(); g.moveTo(9, 0); g.quadraticCurveTo(25, -15, 9, -34); g.lineTo(5, -30); g.lineTo(5, -2); g.fill(); g.fillStyle = tint(F, '#8a5a28'); circ(g, 12, -25, 1.8); circ(g, 13, -9, 1.8); g.fillStyle = '#ff9a4a'; circ(g, -9, -17, 2.4); },
  bomber(g, e, F) { g.fillStyle = tint(F, '#5e3a18'); rrect(g, -13, -8, 26, 8, 3); g.fillStyle = tint(F, '#a87434'); g.beginPath(); g.moveTo(-14, -8); g.bezierCurveTo(-19, -38, 19, -38, 14, -8); g.fill(); g.save(); g.translate(0, -28); g.rotate(-0.7 + (e.kick || 0) * 0.4); g.fillStyle = tint(F, '#3a220f'); g.fillRect(-7, -22, 14, 24); g.fillStyle = tint(F, '#e0b060'); g.fillRect(-9, -24, 18, 5); g.restore(); g.fillStyle = e.warn ? '#ff5a3a' : '#ffe07a'; g.fillRect(2, -20, 9, 4); },
  wisp(g, e, F) { g.globalAlpha *= e.fade === undefined ? 1 : e.fade; glow(g, 0, -17, 44, '#a8e4ff', 0.6); g.fillStyle = tint(F, '#e4f6ff'); g.beginPath(); g.moveTo(-11, -20); g.bezierCurveTo(-11, -39, 13, -39, 12, -20); g.quadraticCurveTo(11, -8, 1 - 9, 4 + Math.sin(e.t * 7) * 3); g.quadraticCurveTo(-2, -8, -11, -20); g.fill(); g.fillStyle = '#28507c'; oval(g, 1, -23, 2.4, 4.4, 0.2); oval(g, 8, -23, 2.2, 4.2, -0.2); },
  guard(g, e, F) { const s = e.moving ? Math.sin(e.t * 7) * 5 : 0; g.fillStyle = tint(F, '#3a5a82'); g.fillRect(-9 + s, -14, 7, 14); g.fillRect(3 - s, -14, 7, 14); g.fillStyle = tint(F, '#6a94c0'); g.beginPath(); g.moveTo(-15, -12); g.quadraticCurveTo(-17, -42, 0, -46); g.quadraticCurveTo(17, -42, 14, -12); g.fill(); g.fillStyle = tint(F, '#dff2ff'); for (let i = 0; i < 5; i++) circ(g, -11 + i * 5.4, -38, 4.6); g.fillStyle = tint(F, '#24405f'); oval(g, 3, -47, 9, 9); g.fillStyle = tint(F, '#cfe9ff'); poly(g, -7, -52, 0, -67, 5, -55); poly(g, 5, -55, 12, -66, 12, -50); g.fillStyle = '#9feaff'; g.fillRect(3, -49, 8, 3); const p = e.pose || 0; g.strokeStyle = tint(F, '#8aa8c8'); g.save(); g.translate(p > 0 ? -12 : p < 0 ? 24 : 2, -25); line(g, 3, -22, 3, 30, 0); g.fillStyle = tint(F, '#f0fbff'); poly(g, 28, -6, 48, 0, 28, 6); g.restore(); },
  acolyte(g, e, F) { g.globalAlpha *= e.fade === undefined ? 1 : e.fade; const b = Math.sin(e.t * 3) * 3; g.translate(0, b - 4); glow(g, 0, -34, 40, '#fff0b0', 0.5); g.fillStyle = tint(F, '#8a6a38'); g.beginPath(); g.moveTo(-14, 2); g.quadraticCurveTo(-13, -34, 0, -42); g.quadraticCurveTo(13, -34, 14, 2); g.quadraticCurveTo(7, -5, 0, 2); g.quadraticCurveTo(-7, -5, -14, 2); g.fill(); g.fillStyle = tint(F, '#f4e4b8'); g.fillRect(-3, -32, 6, 32); g.fillStyle = tint(F, '#1a120a'); oval(g, 2, -40, 9, 10); g.strokeStyle = '#ffe9a0'; g.lineWidth = 2; g.beginPath(); g.arc(0, -48, 14, 0, TAU); g.stroke(); g.fillStyle = '#fff4c8'; circ(g, 4, -41, e.warn ? 5 : 3.4); },
  sentinel(g, e, F) { const p = e.pose || 0; g.fillStyle = tint(F, '#6a5026'); g.fillRect(-15, -18, 12, 18); g.fillRect(5, -18, 12, 18); g.fillStyle = tint(F, '#b08c48'); g.beginPath(); g.moveTo(-24, -16); g.lineTo(-28, -52); g.quadraticCurveTo(0, -74, 28, -52); g.lineTo(22, -16); g.fill(); g.fillStyle = tint(F, '#fff0b8'); poly(g, 0, -57, 11, -40, 0, -23, -11, -40); g.fillStyle = tint(F, '#2a1e10'); poly(g, 0, -51, 6, -40, 0, -29, -6, -40); g.fillStyle = '#ffd86a'; circ(g, 0, -40, 3); g.fillStyle = tint(F, '#d8b868'); poly(g, -11, -62, -8, -80, 0, -71, 8, -80, 11, -62); g.save(); g.translate(20, -44); g.rotate(p > 0 ? -1.9 : p < 0 ? 0.9 : -0.3); g.strokeStyle = tint(F, '#8a6a30'); line(g, 5, 0, 0, 42, 0); g.fillStyle = tint(F, '#fff0b8'); rrect(g, 34, -15, 22, 30, 4); g.fillStyle = tint(F, '#b08c48'); g.fillRect(40, -15, 4, 30); g.restore(); },
  // ---- Bosses
  bramble(g, e, F) {
    const s = e.moving ? Math.sin(e.t * 16) * 6 : 0, q = e.sq || 0; g.scale(1 + q * 0.12, 1 - q * 0.16);
    g.strokeStyle = tint(F, '#1d1119'); for (let i = 0; i < 4; i++) { const x = -36 + i * 20; line(g, 7, x, -20, x - 8 + (i % 2 ? s : -s), -8, x - 4 + (i % 2 ? s : -s), 0); }
    g.fillStyle = tint(F, '#5a3344'); g.beginPath(); g.moveTo(-56, -12); g.bezierCurveTo(-62, -78, 10, -98, 34, -48); g.quadraticCurveTo(40, -20, 26, -10); g.closePath(); g.fill();
    g.fillStyle = tint(F, '#7a4a52'); g.beginPath(); g.moveTo(-50, -30); g.bezierCurveTo(-46, -76, 2, -86, 20, -58); g.quadraticCurveTo(-20, -64, -50, -30); g.fill(); g.strokeStyle = tint(F, '#2e1a26'); curve(g, 3, -8, -82, -16, -46, -10, -12);
    g.fillStyle = tint(F, '#c89a7a'); for (let i = 0; i < 6; i++) { const a = -2.9 + i * 0.4, x = -14 + Math.cos(a) * 44, y = -34 + Math.sin(a) * 42; poly(g, x - 5, y + 4, x + 6, y + 3, x + Math.cos(a) * 18, y + Math.sin(a) * 18); }
    g.fillStyle = tint(F, '#2e1a26'); oval(g, 40, -32, 21, 20); g.fillStyle = tint(F, '#d8b08a'); g.beginPath(); g.moveTo(48, -20); g.quadraticCurveTo(82, -14, 76, -52); g.quadraticCurveTo(66, -30, 46, -34); g.fill(); g.beginPath(); g.moveTo(42, -14); g.quadraticCurveTo(66, 0, 74, -18); g.quadraticCurveTo(58, -14, 48, -22); g.fill();
    g.fillStyle = e.stun ? '#8a8a8a' : e.rage ? '#ff4a2a' : '#ffa04a'; oval(g, 44, -40, 4.6, 3.4, 0.4); oval(g, 33, -42, 3.6, 2.8, 0.4); if (e.rage) glow(g, 42, -40, 34, '#ff4a2a', 0.7);
    if (e.stun) for (let i = 0; i < 3; i++) { g.fillStyle = '#ffe9a0'; circ(g, 38 + Math.cos(e.t * 5 + i * 2.1) * 22, -64 + Math.sin(e.t * 5 + i * 2.1) * 6, 3); }
  },
  venna(g, e, F) {
    g.globalAlpha *= e.fade === undefined ? 1 : e.fade; const p = e.pose || 0, b = Math.sin(e.t * 3) * 1.5; g.lineCap = 'round';
    g.strokeStyle = tint(F, '#0d3a38'); line(g, 4, -4, -34, -15 + (p < 0 ? -12 : 0), -16, -11 + (p < 0 ? -18 : 0), 0); line(g, 4, 4, -34, 14, -18, 10 + (p < 0 ? 10 : 0), 0);
    g.fillStyle = tint(F, '#c04a86'); for (let i = 0; i < 6; i++) { g.save(); g.translate(0, -36 + b); g.rotate(-0.95 + i * 0.38 + Math.sin(e.t * 2.4 + i) * 0.06); g.beginPath(); g.moveTo(-5, 0); g.quadraticCurveTo(-10, 19, 0, 31); g.quadraticCurveTo(10, 19, 5, 0); g.fill(); g.restore(); g.fillStyle = tint(F, i % 2 ? '#c04a86' : '#f08ab8'); }
    g.fillStyle = tint(F, '#2a8a78'); g.beginPath(); g.moveTo(-7, -34 + b); g.quadraticCurveTo(-10, -56 + b, 0, -68 + b); g.quadraticCurveTo(11, -56 + b, 7, -34 + b); g.fill();
    g.fillStyle = tint(F, '#4ad0a4'); poly(g, -10, -82 + b, 15, -80 + b, 5, -64 + b); g.fillStyle = tint(F, '#f08ab8'); for (let i = 0; i < 4; i++) oval(g, -9 + i * 5, -85 + b - (i % 2) * 3, 4.4, 7, -0.6 + i * 0.35); g.fillStyle = e.rage ? '#ff5a8a' : '#fff0a0'; oval(g, 3, -77 + b, 2.2, 3.4, 0.4); oval(g, 9.5, -77 + b, 2, 3.2, 0.4);
    g.strokeStyle = tint(F, '#d8fff0'); g.fillStyle = tint(F, '#d8fff0'); const arm = (sx, a) => { g.save(); g.translate(sx, -58 + b); g.rotate(a); line(g, 4, 0, 0, 18, 0); g.beginPath(); g.moveTo(16, -4); g.quadraticCurveTo(40, -14, 56, 7); g.quadraticCurveTo(36, 1, 16, 5); g.fill(); g.restore(); };
    if (p > 0) { arm(-4, -2.4); arm(6, -2.0); } else if (p < 0) { arm(-3, 0.25); arm(7, -0.1); } else { arm(-5, 2.1 + Math.sin(e.t * 2) * 0.1); arm(6, -0.95); }
  },
  foreman(g, e, F) {
    const p = e.pose || 0, s = e.moving ? Math.sin(e.t * 9) * 5 : 0, sh = e.stun ? Math.sin(e.t * 60) * 1.5 : 0; g.translate(sh, 0);
    g.fillStyle = tint(F, '#4a2e16'); g.fillRect(-36, -24 - Math.max(0, s), 24, 24); g.fillRect(12, -24 - Math.max(0, -s), 24, 24); g.fillStyle = tint(F, '#7a5226'); g.fillRect(-41, -9 - Math.max(0, s), 32, 9); g.fillRect(9, -9 - Math.max(0, -s), 32, 9);
    g.fillStyle = tint(F, '#96642c'); rrect(g, -48, -106, 96, 86, 17); g.fillStyle = tint(F, '#c48c40'); rrect(g, -48, -106, 96, 13, 6); g.fillStyle = tint(F, '#5e3a18'); circ(g, 4, -62, 27); g.fillStyle = e.rage ? '#ff5a2a' : '#ffb04a'; circ(g, 4, -62, 20); g.fillStyle = '#ffe9a0'; circ(g, 4, -62, 10 + Math.sin(e.t * 8) * 2); glow(g, 4, -62, 60, e.rage ? '#ff5a2a' : '#ffb04a', 0.7); g.strokeStyle = tint(F, '#5e3a18'); for (let i = 0; i < 3; i++) line(g, 4, -13 + i * 17, -83, -13 + i * 17, -41);
    gear(g, -36, -84, 17, e.t * 2, tint(F, '#d8a04a'), '#5e3a18'); g.fillStyle = tint(F, '#5e3a18'); g.fillRect(-32, -136, 11, 32); g.fillRect(-16, -126, 9, 22);
    g.fillStyle = tint(F, '#c48c40'); rrect(g, 0, -130, 40, 28, 7); g.fillStyle = '#2a1206'; g.fillRect(12, -123, 27, 9); g.fillStyle = e.rage ? '#ff4a2a' : '#ffe07a'; circ(g, 21, -118.5, 3.6); circ(g, 32, -118.5, 3.6); g.fillStyle = tint(F, '#e8c070'); for (let i = 0; i < 4; i++) g.fillRect(12 + i * 7, -111, 5, 6);
    g.save(); g.translate(28, -84); g.rotate(p > 0 ? -1.9 : p < 0 ? 0.95 : 0.35 + Math.sin(e.t * 2) * 0.05); g.fillStyle = tint(F, '#7a5226'); g.fillRect(0, -8, 62, 15); g.fillStyle = tint(F, '#e0b060'); rrect(g, 52, -27, 38, 54, 6); g.fillStyle = tint(F, '#7a5226'); g.fillRect(60, -27, 6, 54); g.fillRect(76, -27, 6, 54); g.restore();
  },
  flint(g, e, F) { g.globalAlpha *= e.fade === undefined ? 1 : e.fade; g.scale(1.25, 1.25); glow(g, 0, -20, 46, '#7ab8ff', 0.4); drawMoth(g, { t: e.t, run: e.moving, air: !e.ground, vy: e.vy, dash: e.dashing, atk: e.pose < 0 ? 0.8 : e.pose > 0 ? 0.05 : 0, atkDir: e.atkDir, heal: e.healing, flash: F, cold: true }); },
  light(g, e, F) { // The Hungering Light
    const t = e.t, r = e.rage || 0, core = r > 1 ? '#ff7a4a' : r ? '#ffc85a' : '#fff0b0';
    glow(g, 0, -60, 190 + Math.sin(t * 3) * 10, core, 0.75);
    for (const s of [-1, 1]) { g.save(); g.translate(0, -60); g.scale(s, 1); g.rotate(Math.sin(t * 2) * 0.08); g.fillStyle = tint(F, r > 1 ? '#8a2e1e' : '#a8843c'); for (let i = 0; i < 5; i++) { g.save(); g.rotate(-0.95 + i * 0.42 + Math.sin(t * 2 + i) * 0.05); g.beginPath(); g.moveTo(24, -8); g.quadraticCurveTo(80, -26, 122 - i * 9, 0); g.quadraticCurveTo(76, 13, 24, 9); g.fill(); g.fillStyle = tint(F, i % 2 ? '#a8843c' : '#e8cc80'); g.restore(); } g.restore(); }
    g.strokeStyle = tint(F, '#fff4c8'); g.lineWidth = 3; g.beginPath(); g.arc(0, -60, 54, 0, TAU); g.stroke(); for (let i = 0; i < 12; i++) { const a = t * 0.5 + i * TAU / 12, l = i % 2 ? 72 : 63; g.fillStyle = tint(F, '#ffe9a0'); poly(g, Math.cos(a - 0.08) * 52, -60 + Math.sin(a - 0.08) * 52, Math.cos(a) * l, -60 + Math.sin(a) * l, Math.cos(a + 0.08) * 52, -60 + Math.sin(a + 0.08) * 52); }
    g.fillStyle = tint(F, core); circ(g, 0, -60, 44); g.fillStyle = '#ffffff'; circ(g, 0, -60, 36); const ex = clamp((e.lookX || 0) * 0.05, -11, 11), ey = clamp((e.lookY || 0) * 0.05, -8, 8), o = e.shut ? 0.12 : 1; g.fillStyle = '#1a0c06'; oval(g, ex, -60 + ey, 17, 24 * o); g.fillStyle = core; oval(g, ex, -60 + ey, 6, 17 * o);
    if (r > 1) { g.strokeStyle = '#7a1e0e'; line(g, 2.4, -34, -82, -19, -72, -24, -56, -12, -49); line(g, 2.4, 33, -76, 20, -66, 27, -48); }
  },
};
