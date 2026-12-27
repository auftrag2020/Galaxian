'use strict';
// All drawing. Everything is made of cloth: flat felt shapes, hems and running stitches. One unit is one tile.
const INK = '#2a2233';
const LOOK = [
  { sky: '#17455c', far: '#205a73', mid: '#2c7189', near: '#123749', a: '#8fd0e6', b: '#5fb0cf', hem: '#f3f7f2', st: '#3f8fae', plank: '#e8b23f', cloth: 'gingham' },
  { sky: '#a9ddd3', far: '#94cfc4', mid: '#7dbfb4', near: '#5da79d', a: '#e5698a', b: '#d4527a', hem: '#ffe3ea', st: '#d4527a', plank: '#ffcf3f', cloth: 'waffle' },
  { sky: '#f4bf45', far: '#eab033', mid: '#dd9d25', near: '#b87a18', a: '#fbf4e4', b: '#d8412f', hem: '#d8412f', st: '#fbf4e4', plank: '#4b7f9c', cloth: 'towel' },
  { sky: '#8fcdf0', far: '#b6dff2', mid: '#8cc58a', near: '#5e9e63', a: '#4a8f52', b: '#3f8149', hem: '#cfe88a', st: '#3f8149', plank: '#f08a4b', cloth: 'cord' },
  { sky: '#3d2f52', far: '#4b3b63', mid: '#5c4a76', near: '#2b2040', a: '#a88a6a', b: '#8f7254', hem: '#ecd9b4', st: '#8f7254', plank: '#c9a24a', cloth: 'tweed' },
  { sky: '#1c2747', far: '#26345c', mid: '#324373', near: '#131b34', a: '#2f7d6b', b: '#f0e6cf', hem: '#f0e6cf', st: '#2f7d6b', plank: '#e0664f', cloth: 'fair' },
];
const SKINS = [
  { id: 'tube', name: 'Gym Class', cost: 0, base: '#fbf8f0', tip: '#e0452f', kind: 'bands', c: '#e0452f' },
  { id: 'bee', name: 'Bumble', cost: 40, base: '#ffc928', tip: '#2f2a35', kind: 'stripes', c: '#2f2a35' },
  { id: 'dots', name: 'Polka', cost: 60, base: '#3f8fd0', tip: '#f7f2e6', kind: 'dots', c: '#f7f2e6' },
  { id: 'argyle', name: 'Golf Uncle', cost: 90, base: '#3a7a55', tip: '#f2c14e', kind: 'argyle', c: '#f2c14e' },
  { id: 'melon', name: 'Watermelon', cost: 120, base: '#ef5a6f', tip: '#3f9a52', kind: 'seeds', c: '#2f2a35' },
  { id: 'night', name: 'Stargazer', cost: 160, base: '#33336b', tip: '#8f7fe0', kind: 'stars', c: '#ffe27a' },
  { id: 'rainbow', name: 'Rainbow', cost: 220, base: '#fbf8f0', tip: '#7a4fc0', kind: 'rainbow', c: '#e0452f' },
  { id: 'gold', name: 'Golden Thread', spools: 60, base: '#f3c53a', tip: '#b97d10', kind: 'zig', c: '#fff3b8' },
];

const Art = (() => {
  const TAU = Math.PI * 2;
  let S = 60; // pixels per tile
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  function felt(c, col, stitch, w = .045) { c.fillStyle = col; c.fill(); if (stitch) { c.save(); c.clip(); c.setLineDash([.2, .15]); c.lineWidth = w * 2 + .2; c.strokeStyle = 'rgba(0,0,0,0)'; c.restore(); c.save(); c.setLineDash([.2, .15]); c.lineWidth = w; c.strokeStyle = stitch; c.stroke(); c.restore(); } }
  const circ = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
  const rand = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };

  // ---- Cloth patterns
  function cloth(L) {
    const k = canvas(S * 2, S * 2), c = k.getContext('2d'), z = k.width / 2; c.scale(z, z);
    const px = 2 / k.width; c.fillStyle = L.a; c.fillRect(0, 0, 2, 2);
    if (L.cloth === 'gingham') { c.fillStyle = L.b; c.globalAlpha = .55; for (let i = 0; i < 4; i += 2) { c.fillRect(i / 2, 0, .5, 2); c.fillRect(0, i / 2, 2, .5); } }
    else if (L.cloth === 'waffle') { c.fillStyle = L.b; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { rr(c, i / 2 + .08, j / 2 + .08, .34, .34, .08); c.fill(); } }
    else if (L.cloth === 'towel') { c.strokeStyle = L.b; c.lineWidth = .09; for (const q of [.3, .5]) { c.beginPath(); c.moveTo(q, 0); c.lineTo(q, 2); c.moveTo(0, q); c.lineTo(2, q); c.stroke(); } c.lineWidth = .03; c.beginPath(); c.moveTo(1.4, 0); c.lineTo(1.4, 2); c.moveTo(0, 1.4); c.lineTo(2, 1.4); c.stroke(); }
    else if (L.cloth === 'cord') { c.fillStyle = L.b; for (let i = 0; i < 8; i++) c.fillRect(i / 4, 0, .1, 2); }
    else if (L.cloth === 'tweed') { c.lineWidth = .07; c.strokeStyle = L.b; for (let i = 0; i < 4; i++) for (let j = -1; j < 9; j++) { c.beginPath(); c.moveTo(i / 2, j / 4); c.lineTo(i / 2 + .25, j / 4 + .25); c.lineTo(i / 2 + .5, j / 4); c.stroke(); } }
    else { // fair isle knit
      c.fillStyle = L.b; const rows = ['1000100010001000', '0101010101010101', '0010001000100010', '0000000000000000', '0000000000000000', '1111111111111111', '0000000000000000', '0001000000010000', '0011100000111000', '0111110001111100', '0011100000111000', '0001000000010000', '0000000000000000', '1111111111111111', '0000000000000000', '0000000000000000'];
      rows.forEach((r, j) => { for (let i = 0; i < 16; i++) if (r[i] === '1') c.fillRect(i / 8 + .012, j / 8 + .012, .1, .1); });
      c.fillStyle = 'rgba(0,0,0,.1)'; for (let i = 0; i < 16; i++) c.fillRect(i / 8, 0, px * 1.5, 2);
    }
    return k;
  }

  // ---- The parts of a level that never change, drawn once in strips
  const STRIP = 10;
  function strips(L, look) {
    const pat = cloth(look), cache = [];
    const at = (x, y) => x < 0 || x >= L.w ? '#' : L.g[Math.min(y, L.h - 1)][x] || '.', S1 = (x, y) => y >= 0 && at(x, y) === '#';
    return n => {
      if (cache[n]) return cache[n];
      const H = L.h + 3, k = canvas(STRIP * S, H * S), c = k.getContext('2d'), X0 = n * STRIP;
      c.scale(S, S); c.translate(-X0, 0);
      const p = c.createPattern(pat, 'repeat'); p.setTransform(new DOMMatrix().scale(1 / S)); const R = .22;
      for (let y = 0; y < H; y++) for (let x = X0 - 1; x <= X0 + STRIP; x++) if (S1(x, y)) {
        const u = S1(x, y - 1), d = S1(x, y + 1), l = S1(x - 1, y), r = S1(x + 1, y);
        c.fillStyle = p; c.beginPath(); c.roundRect(x, y, 1.01, 1.01, [!u && !l ? R : 0, !u && !r ? R : 0, !d && !r ? R : 0, !d && !l ? R : 0]); c.fill();
      }
      c.globalCompositeOperation = 'source-atop';
      for (let y = 0; y < H; y++) for (let x = X0 - 1; x <= X0 + STRIP; x++) if (S1(x, y)) {
        const u = S1(x, y - 1), d = S1(x, y + 1), l = S1(x - 1, y), r = S1(x + 1, y);
        if (!l) { c.fillStyle = 'rgba(30,15,40,.16)'; c.fillRect(x, y, .12, 1.01); }
        if (!r) { c.fillStyle = 'rgba(30,15,40,.24)'; c.fillRect(x + .84, y, .17, 1.01); }
        if (!d) { c.fillStyle = 'rgba(30,15,40,.28)'; c.fillRect(x, y + .78, 1.01, .24); }
        if (!u) {
          c.fillStyle = look.hem; c.fillRect(x, y, 1.01, .34); c.fillStyle = 'rgba(30,15,40,.18)'; c.fillRect(x, y + .34, 1.01, .07);
          c.fillStyle = look.st; for (const q of [.12, .62]) { rr(c, x + q, y + .15, .27, .06, .03); c.fill(); }
        }
      }
      c.globalCompositeOperation = 'source-over';
      for (let y = 0; y < L.h; y++) for (let x = X0 - 1; x <= X0 + STRIP; x++) {
        const q = at(x, y);
        if ('^v<>'.includes(q)) pins(c, x, y, q);
        else if (q === '=') { // a measuring tape
          c.fillStyle = 'rgba(30,15,40,.25)'; c.fillRect(x, y + .3, 1.01, .08); c.fillStyle = '#ffd94a'; c.fillRect(x, y, 1.01, .32); c.fillStyle = INK; for (let i = 0; i < 5; i++) c.fillRect(x + .08 + i * .2, y, .035, i % 5 ? .12 : .2);
          for (const [e, w] of [[x, at(x - 1, y)], [x + .88, at(x + 1, y)]]) if (w !== '=') { c.fillStyle = '#b9bec8'; c.fillRect(e, y - .02, .13, .36); }
        }
      }
      return cache[n] = k;
    };
  }
  function pins(c, x, y, q) {
    c.save(); c.translate(x + .5, y + .5); c.rotate({ '^': 0, v: Math.PI, '<': -Math.PI / 2, '>': Math.PI / 2 }[q]);
    for (let i = 0; i < 3; i++) {
      const a = -.33 + i * .33, h = i === 1 ? .98 : .8;
      c.beginPath(); c.moveTo(a - .075, .5); c.lineTo(a, .5 - h); c.lineTo(a + .075, .5); c.closePath(); c.fillStyle = '#eef1f6'; c.fill(); c.lineWidth = .035; c.strokeStyle = INK; c.stroke();
    }
    rr(c, -.5, .3, 1, .22, .1); c.fillStyle = '#c93756'; c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 4; i++) c.fillRect(-.42 + i * .25, .38, .1, .04);
    c.restore();
  }

  // ---- Backgrounds: two repeating strips of felt per world
  function backdrop(i, vw, vh) {
    const k = LOOK[i], out = [];
    const layer = (w, f, par) => { const m = canvas(w * S * .75, vh * S * .75), c = m.getContext('2d'); c.scale(S * .75, S * .75); for (const o of [0, -w, w]) { c.save(); c.translate(o, 0); f(c); c.restore(); } out.push({ m, w, par }); };
    const box = (c, x, y, w, h, r, col, st) => { rr(c, x, y, w, h, r); c.fillStyle = col; c.fill(); if (st) { rr(c, x + .16, y + .16, w - .32, h - .32, Math.max(.02, r - .12)); c.setLineDash([.24, .18]); c.lineWidth = .05; c.strokeStyle = st; c.stroke(); c.setLineDash([]); } };
    const disc = (c, x, y, r, col, st) => { circ(c, x, y, r); c.fillStyle = col; c.fill(); if (st) { circ(c, x, y, r - .16); c.setLineDash([.24, .18]); c.lineWidth = .05; c.strokeStyle = st; c.stroke(); c.setLineDash([]); } };
    const G = vh;
    if (i === 0) {
      layer(18, c => { for (const [x, h] of [[1, 9.5], [10, 8.4]]) { box(c, x, G - h, 7.4, h + 1, .5, k.far, k.mid); box(c, x + .5, G - h + .5, 6.4, 1.1, .2, k.sky); disc(c, x + 5.9, G - h + 1.05, .34, k.mid); disc(c, x + 5, G - h + 1.05, .24, k.mid); disc(c, x + 3.7, G - h + 4.7, 2.5, k.mid, k.sky); disc(c, x + 3.7, G - h + 4.7, 1.8, k.sky); c.beginPath(); c.arc(x + 3.7, G - h + 4.7, 1.8, .25, Math.PI - .25); c.fillStyle = k.far; c.fill(); } }, .22);
      layer(22, c => { box(c, 0, 1.3, 22, .5, 0, k.near); box(c, 8, 1.3, .5, G, 0, k.near); box(c, 7.75, 4, 1, .7, .15, k.near); for (const [x, h, w] of [[13, 4.4, 2.2], [15.8, 3.2, 1.8]]) { box(c, x, G - h, w, h + 1, .5, k.near, k.far); box(c, x + w * .25, G - h - .8, w * .5, 1, .15, k.near); } }, .45);
    } else if (i === 1) {
      layer(12, c => { c.strokeStyle = k.far; c.lineWidth = .1; for (let x = 0; x <= 12; x += 2) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, G); c.stroke(); } for (let y = 0; y < G; y += 2) { c.beginPath(); c.moveTo(0, y); c.lineTo(12, y); c.stroke(); } for (const [x, y] of [[4, 2], [8, 6], [0, 8]]) { c.fillStyle = k.far; c.fillRect(x, y, 2, 2); } }, .15);
      layer(26, c => { box(c, 1, G - 5, 11, 6, 2, k.mid, k.sky); box(c, .5, G - 5.4, 12, .8, .4, k.mid); box(c, 10.2, G - 8, .6, 3, .3, k.near); box(c, 8.8, G - 8, 2, .6, .3, k.near); box(c, 15, 2, 9, .3, .15, k.near); box(c, 16, 2.1, 3, 6, .2, k.mid, k.sky); box(c, 20, 2.1, 3, 4.6, .2, k.near, k.sky); for (const [x, y, r] of [[3, 4.5, .8], [5, 3, .5], [6.4, 5.2, .6], [2, 2, .4]]) { circ(c, x, y, r); c.lineWidth = .1; c.strokeStyle = '#e6fbf6'; c.stroke(); } }, .38);
    } else if (i === 2) {
      layer(20, c => { box(c, 2, 2, 6.5, 5.6, .3, k.far, k.mid); box(c, 2.5, 2.5, 2.6, 4.6, .1, '#ffe39a'); box(c, 5.4, 2.5, 2.6, 4.6, .1, '#ffe39a'); box(c, 11, 4.6, 8, .4, .1, k.mid); for (const [x, w, h] of [[11.5, 1.8, 1.9], [13.8, 1.2, 1.4], [15.5, 2.6, 1.6]]) box(c, x, 4.6 - h, w, h, .3, k.mid, k.far); }, .2);
      layer(24, c => { box(c, 0, .8, 24, .28, .1, k.near); for (const [x, r, l] of [[3, 1.4, 1.6], [7, 1, 1.2], [10.4, 1.2, 2]]) { box(c, x - .12, 1, .24, l + .4, .1, k.near); disc(c, x, 1.2 + l + r, r, k.near, k.mid); } box(c, 14, G - 4.2, 5, 5, .5, k.near, k.mid); box(c, 13.7, G - 4.6, 5.6, .6, .3, k.near); c.beginPath(); c.arc(19.2, G - 2.4, 1, -1.4, 1.4); c.lineWidth = .4; c.strokeStyle = k.near; c.stroke(); disc(c, 16.5, G - 4.9, .35, k.near); }, .42);
    } else if (i === 3) {
      layer(24, c => { disc(c, 18, 3, 1.5, '#ffe27a', '#f5b93d'); for (const [x, y, s] of [[3, 2.4, 1], [10, 4, .7]]) { c.fillStyle = '#f4fbff'; for (const [a, b, r] of [[0, 0, .9], [1.1, -.3, 1.1], [2.3, 0, .8]]) { circ(c, x + a * s, y + b * s, r * s); c.fill(); } rr(c, x - .9 * s, y, 4 * s, .85 * s, .4 * s); c.fill(); } c.fillStyle = '#a9d7a2'; c.beginPath(); c.moveTo(0, G); c.bezierCurveTo(0, G - 5, 8, G - 7, 12, G - 4); c.bezierCurveTo(16, G - 1.5, 24, G - 6, 24, G); c.fill(); }, .14);
      layer(28, c => { c.fillStyle = k.mid; c.beginPath(); c.moveTo(0, G); c.lineTo(0, G - 2); c.bezierCurveTo(7, G - 4.4, 12, G - 2.6, 14, G - 2); c.bezierCurveTo(20, G - .6, 23, G - 1.4, 28, G - 2); c.lineTo(28, G); c.fill(); box(c, 1, 2.6, .4, G, .1, '#a8764a'); box(c, .2, 2.8, 2, .3, .1, '#a8764a'); c.strokeStyle = '#f7f2e6'; c.lineWidth = .06; const Y = x => 3 + Math.sin((x - 1) / 28 * Math.PI) * 1.3; c.beginPath(); for (let x = 0; x <= 28; x += .5) c.lineTo(x, x < 1 ? 3 + (1 - x) * .1 : Y(x)); c.stroke();
        const shirt = (x, col) => { const y = Y(x); c.beginPath(); c.moveTo(x - 1, y); c.lineTo(x + 1, y); c.lineTo(x + 1.9, y + 1); c.lineTo(x + 1.3, y + 1.5); c.lineTo(x + 1, y + 1.2); c.lineTo(x + 1, y + 3); c.lineTo(x - 1, y + 3); c.lineTo(x - 1, y + 1.2); c.lineTo(x - 1.3, y + 1.5); c.lineTo(x - 1.9, y + 1); c.closePath(); c.fillStyle = col; c.fill(); }; const trousers = (x, col) => { const y = Y(x); c.beginPath(); c.moveTo(x - .9, y); c.lineTo(x + .9, y); c.lineTo(x + 1.1, y + 3.6); c.lineTo(x + .2, y + 3.6); c.lineTo(x, y + 1.3); c.lineTo(x - .2, y + 3.6); c.lineTo(x - 1.1, y + 3.6); c.closePath(); c.fillStyle = col; c.fill(); };
        shirt(5, '#f6a26b'); trousers(9.6, '#5f86b8'); box(c, 13, Y(14.5), 3.6, 2.9, .1, '#fbf0dc', '#e39aa8'); shirt(20, '#e9809a'); trousers(24.4, '#8a78b8'); }, .34);
    } else if (i === 4) {
      layer(22, c => { disc(c, 6, 4.6, 2.3, k.mid); disc(c, 6, 4.6, 1.9, '#f3e3ae'); c.fillStyle = k.mid; c.fillRect(5.88, 2.6, .24, 4); c.fillRect(4, 4.48, 4, .24); c.strokeStyle = k.far; c.lineWidth = .8; for (const x of [0, 11, 22]) { c.beginPath(); c.moveTo(x, G); c.lineTo(x, 0); c.stroke(); } c.beginPath(); c.moveTo(11, 4); c.lineTo(15, 0); c.moveTo(11, 4); c.lineTo(8.4, 0); c.stroke(); }, .16);
      layer(26, c => { for (const [x, w, h] of [[1, 4, 3.2], [2, 2.6, 5.4], [5.6, 3, 2.4], [15, 4.4, 3.8], [16, 2.8, 6]]) { box(c, x, G - h, w, h + (h > 5 ? -3 : 1), .1, k.mid, k.far); c.fillStyle = k.far; c.fillRect(x + w / 2 - .2, G - h, .4, .9); } box(c, 22, G - 5, .3, 6, .1, k.near); c.beginPath(); c.moveTo(20.8, G - 4.6); c.lineTo(23.5, G - 4.6); c.lineTo(22.9, G - 6.8); c.lineTo(21.4, G - 6.8); c.closePath(); c.fillStyle = '#d9a54a'; c.fill(); }, .4);
    } else {
      layer(20, c => { for (let y = 0; y < G; y += 3) { c.fillStyle = y % 2 ? k.far : '#22305a'; c.fillRect(0, y, 20, 2.85); } disc(c, 10, 4.4, .9, k.mid, k.sky); }, .1);
      layer(26, c => { const pile = (x, w, cols) => cols.forEach((q, j) => box(c, x + rand(x + j) * .5, G - 1.5 - j * 1.45, w, 1.35, .6, mix(q, k.sky, .66), 'rgba(255,255,255,.1)')); pile(1, 5.4, ['#7a4a6b', '#3f6c8c', '#8c5d43', '#4c7a5c']); pile(8.6, 4.4, ['#3d5a94', '#a65a52', '#6a5a9a']); pile(16, 6, ['#4c7a5c', '#8a4f66', '#c08d44', '#3f6c8c', '#6a5a9a']); }, .36);
    }
    return out;
  }
  function drawBackdrop(c, bd, look, camx, vw, vh) {
    c.fillStyle = look.sky; c.fillRect(0, 0, vw, vh);
    for (const l of bd) { let x = -((camx * l.par) % l.w); while (x < vw) { c.drawImage(l.m, x, 0, l.w, vh); x += l.w; } }
  }

  // ---- The hero. o: face, sx/sy squash, rot, inv, puff, blink, skin, look (eye offset), lint
  function sockPath(c) {
    c.beginPath(); c.moveTo(-.29, -1.12); c.bezierCurveTo(-.31, -.8, -.36, -.62, -.37, -.36); c.bezierCurveTo(-.39, -.08, -.24, 0, -.05, 0); c.lineTo(.36, 0); c.bezierCurveTo(.62, 0, .64, -.4, .4, -.43); c.bezierCurveTo(.3, -.45, .27, -.5, .27, -.62); c.lineTo(.29, -1.12); c.closePath();
  }
  function sock(c, x, y, o) {
    const k = o.skin || SKINS[0], t = o.t || 0;
    c.save(); c.translate(x, y); if (o.rot) { c.translate(0, -.55); c.rotate(o.rot); c.translate(0, .55); } c.scale((o.face || 1) * (o.sx || 1), o.sy || 1);
    if (o.puff) { c.translate(0, -.55); c.scale(1 + o.puff * .3, 1 + o.puff * .12); c.translate(0, .55); }
    c.lineJoin = 'round'; sockPath(c); c.lineWidth = .15; c.strokeStyle = o.lint ? '#5d5866' : INK; c.stroke();
    const inside = o.inv && !o.lint, base = o.lint ? '#8b8594' : inside ? mix(k.tip, '#dfe6f5', .72) : k.base; c.fillStyle = base; c.fill();
    c.save(); sockPath(c); c.clip();
    if (o.lint) { c.strokeStyle = '#aaa4b3'; c.lineWidth = .035; for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(rand(i) * .9 - .4, -rand(i + 40) * 1.1, .13, i, i + 3.6); c.stroke(); } }
    else if (inside) { c.strokeStyle = k.tip; c.lineWidth = .03; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-.5, -.95 + i * .17); c.lineTo(.7, -.98 + i * .17); c.stroke(); } c.setLineDash([.09, .07]); c.lineWidth = .05; c.beginPath(); c.moveTo(-.2, -1.1); c.lineTo(-.22, -.3); c.stroke(); c.setLineDash([]); }
    else pattern(c, k);
    c.fillStyle = o.lint ? '#777180' : inside ? mix(k.tip, '#dfe6f5', .45) : k.tip; circ(c, .58, -.16, .3); c.fill(); circ(c, -.4, -.08, .25); c.fill();
    c.fillStyle = 'rgba(30,15,40,.13)'; c.fillRect(-.5, -.1, 1.3, .12); c.restore();
    // Cuff
    const fl = o.flop || 0; c.save(); c.translate(0, -1.1); c.rotate(fl * .12); rr(c, -.35, -.17, .7, .24, .08); c.lineWidth = .13; c.strokeStyle = o.lint ? '#5d5866' : INK; c.stroke(); c.fillStyle = o.lint ? '#9a94a3' : inside ? mix(k.base, '#ffffff', .3) : mix(k.base, k.tip, .12); c.fill(); c.fillStyle = 'rgba(30,15,40,.2)'; for (let i = 0; i < 5; i++) c.fillRect(-.27 + i * .125, -.13, .03, .16); c.restore();
    if (inside) { c.strokeStyle = k.tip; c.lineWidth = .04; for (const [a, b, e] of [[.3, -.7, 1], [-.36, -.5, -1], [.26, -.95, 1]]) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(a + e * .16, b + .04, a + e * .15, b + .17 + Math.sin(t * 7 + b * 9) * .03); c.stroke(); } }
    // Face
    const lx = o.lookx || 0, ly = o.looky || 0, shut = o.blink;
    for (const ex of [-.05, .17]) {
      if (shut) { c.strokeStyle = INK; c.lineWidth = .05; c.beginPath(); c.moveTo(ex - .07, -.76); c.lineTo(ex + .07, -.76); c.stroke(); continue; }
      c.beginPath(); c.ellipse(ex, -.77, .095, .13, 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.lineWidth = .035; c.strokeStyle = INK; c.stroke();
      c.beginPath(); c.ellipse(ex + .025 + lx * .03, -.76 + ly * .05, .05, .075, 0, 0, TAU); c.fillStyle = o.lint ? '#c0304a' : INK; c.fill();
    }
    if (o.dots) { c.fillStyle = '#4fd0c0'; for (let i = 0; i < 4; i++) { circ(c, -.15 + i * .18, .01, .045); c.fill(); } }
    c.restore();
  }
  function pattern(c, k) {
    c.fillStyle = k.c;
    if (k.kind === 'bands') { c.fillRect(-.6, -1, 1.2, .1); c.fillRect(-.6, -.58, 1.2, .07); c.fillRect(-.6, -.46, 1.2, .07); }
    else if (k.kind === 'stripes') for (let i = 0; i < 4; i++) c.fillRect(-.6, -.55 + i * .2 - (i ? 0 : .02), 1.4, .1);
    else if (k.kind === 'dots') for (const [x, y] of [[-.25, -.5], [.05, -.42], [-.1, -.25], [.2, -.2], [-.22, -1], [.15, -1.02], [-.24, -.75]]) { circ(c, x, y, .06); c.fill(); }
    else if (k.kind === 'argyle') { for (const [x, y] of [[-.15, -.42], [.12, -.42], [0, -.2], [.28, -.2], [-.27, -.2]]) { c.beginPath(); c.moveTo(x, y - .15); c.lineTo(x + .1, y); c.lineTo(x, y + .15); c.lineTo(x - .1, y); c.fill(); } c.fillRect(-.6, -1.02, 1.2, .06); }
    else if (k.kind === 'seeds') for (const [x, y] of [[-.2, -.5], [.08, -.48], [-.05, -.3], [.2, -.24], [-.22, -.96], [.1, -1]]) { c.beginPath(); c.ellipse(x, y, .03, .055, .3, 0, TAU); c.fill(); }
    else if (k.kind === 'stars') for (const [x, y, r] of [[-.2, -.48, .07], [.1, -.38, .05], [-.02, -.2, .06], [.25, -.2, .05], [-.2, -1, .05], [.17, -1, .06]]) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - 1.57, q = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); }
    else if (k.kind === 'rainbow') ['#e0452f', '#f28c2e', '#f6cf3f', '#4fae5a', '#3f8fd0'].forEach((q, i) => { c.fillStyle = q; c.fillRect(-.6, -.6 + i * .12, 1.4, .121); });
    else if (k.kind === 'zig') { c.strokeStyle = k.c; c.lineWidth = .05; for (const y of [-.5, -.3, -.98]) { c.beginPath(); for (let i = 0; i < 12; i++) c.lineTo(-.45 + i * .1, y + (i % 2) * .09); c.stroke(); } }
  }
  function mix(a, b, q) { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * q).toString(16).padStart(2, '0')).join(''); }

  // ---- Things in a level
  function button(c, x, y, r, col, sq = 1) { c.save(); c.translate(x, y); c.scale(sq, 1); circ(c, 0, 0, r); c.fillStyle = col; c.fill(); c.lineWidth = r * .22; c.strokeStyle = INK; c.stroke(); circ(c, 0, 0, r * .66); c.lineWidth = r * .1; c.strokeStyle = 'rgba(255,255,255,.55)'; c.stroke(); c.fillStyle = INK; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { circ(c, a * r * .23, b * r * .23, r * .12); c.fill(); } c.restore(); }
  function spool(c, x, y, s, got) {
    c.save(); c.translate(x, y); c.scale(s, s); if (got) c.globalAlpha *= .4;
    rr(c, -.3, -.34, .6, .68, .1); c.fillStyle = got ? '#c9c5d0' : '#ffc52e'; c.fill(); c.lineWidth = .08; c.strokeStyle = INK; c.stroke();
    c.strokeStyle = got ? '#a7a2b0' : '#d8930f'; c.lineWidth = .045; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-.26, -.17 + i * .12); c.lineTo(.26, -.21 + i * .12); c.stroke(); }
    for (const q of [-.42, .26]) { rr(c, -.4, q, .8, .17, .07); c.fillStyle = got ? '#dedbe3' : '#f6e3bd'; c.fill(); c.lineWidth = .07; c.strokeStyle = INK; c.stroke(); }
    c.restore();
  }
  function basket(c, x, y, t) {
    c.save(); c.translate(x + .5, y + 1); const w = Math.sin(t * 3) * .02; c.scale(1 + w, 1 - w);
    c.fillStyle = '#7fc4e8'; circ(c, -.35, -1, .3); c.fill(); c.fillStyle = '#f3a0b4'; circ(c, .2, -1.05, .34); c.fill(); c.fillStyle = '#fbf8f0'; circ(c, .5, -.95, .22); c.fill();
    c.beginPath(); c.moveTo(-.85, -.95); c.lineTo(.85, -.95); c.lineTo(.66, 0); c.lineTo(-.66, 0); c.closePath(); c.fillStyle = '#e9c27a'; c.fill(); c.lineWidth = .1; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke();
    c.strokeStyle = '#b8863c'; c.lineWidth = .05; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-.74 + i * .04, -.7 + i * .22); c.lineTo(.74 - i * .04, -.7 + i * .22); c.stroke(); } for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * .28, -.9); c.lineTo(i * .24, -.06); c.stroke(); }
    rr(c, -.95, -1.08, 1.9, .24, .1); c.fillStyle = '#f6d99a'; c.fill(); c.lineWidth = .08; c.strokeStyle = INK; c.stroke(); c.restore();
  }
  function peg(c, x, y, d, t) {
    c.save(); c.translate(x + .5, y + 1); c.scale(d, 1); const a = Math.sin(t * 9) * .1, j = Math.max(0, Math.sin(t * 9)) * .08; c.lineWidth = .07; c.strokeStyle = INK; c.lineJoin = 'round';
    for (const e of [-1, 1]) { c.save(); c.translate(0, -.45); c.rotate(e * (.1 + a * .6)); rr(c, e < 0 ? -.3 : .02, -.42, .28, .87, .08); c.fillStyle = e < 0 ? '#c98f4c' : '#e2ab66'; c.fill(); c.stroke(); c.restore(); }
    rr(c, -.36, -.5, .72, .13, .05); c.fillStyle = '#b9bec8'; c.fill(); c.stroke();
    for (const ex of [-.02, .22]) { circ(c, ex, -.66 - j, .1); c.fillStyle = '#fff'; c.fill(); c.lineWidth = .04; c.stroke(); circ(c, ex + .04, -.65 - j, .045); c.fillStyle = INK; c.fill(); } c.lineWidth = .06; c.beginPath(); c.moveTo(-.12, -.84 - j); c.lineTo(.06, -.77 - j); c.moveTo(.34, -.84 - j); c.lineTo(.17, -.77 - j); c.stroke(); c.restore();
  }
  function moth(c, x, y, t) {
    c.save(); c.translate(x + .5, y + .58); const f = Math.sin(t * 22); c.lineWidth = .06; c.strokeStyle = INK; c.lineJoin = 'round';
    for (const e of [-1, 1]) { c.save(); c.scale(e, 1); c.rotate(-f * .5); c.beginPath(); c.moveTo(.05, 0); c.bezierCurveTo(.25, -.55, .72, -.5, .66, -.12); c.bezierCurveTo(.62, .1, .3, .2, .05, .08); c.closePath(); c.fillStyle = '#d9c3a0'; c.fill(); c.stroke(); circ(c, .42, -.18, .1); c.fillStyle = '#8c5f7a'; c.fill(); c.restore(); }
    c.beginPath(); c.ellipse(0, .06, .17, .3, 0, 0, TAU); c.fillStyle = '#9c7f63'; c.fill(); c.stroke(); for (const e of [-1, 1]) { c.lineWidth = .04; c.beginPath(); c.moveTo(e * .05, -.2); c.quadraticCurveTo(e * .1, -.42, e * .24, -.42); c.stroke(); circ(c, e * .08, -.06, .075); c.fillStyle = '#fff'; c.fill(); circ(c, e * .08, -.05, .035); c.fillStyle = INK; c.fill(); } c.restore();
  }
  function shears(c, a, q) {
    c.save(); c.translate(a.x, a.y); circ(c, 0, 0, a.r); c.setLineDash([.18, .3]); c.lineWidth = .04; c.strokeStyle = 'rgba(255,255,255,.35)'; c.stroke(); c.setLineDash([]); c.rotate(q); c.lineJoin = 'round'; c.strokeStyle = INK;
    c.beginPath(); c.arc(-.5, 0, .26, 0, TAU); c.lineWidth = .28; c.stroke(); c.lineWidth = .15; c.strokeStyle = '#e0452f'; c.stroke(); c.strokeStyle = INK;
    c.beginPath(); c.moveTo(-.2, -.12); c.lineTo(a.r - .6, -.22); c.lineTo(a.r, .06); c.lineTo(-.2, .14); c.closePath(); c.fillStyle = '#dfe5ee'; c.fill(); c.lineWidth = .08; c.stroke(); c.beginPath(); c.moveTo(.1, .05); c.lineTo(a.r - .3, .03); c.lineWidth = .05; c.strokeStyle = '#9aa5b5'; c.stroke(); circ(c, 0, 0, .15); c.fillStyle = '#f2c14e'; c.fill(); c.lineWidth = .06; c.strokeStyle = INK; c.stroke(); c.restore();
  }
  function platform(c, x, y, p, look, w, t) {
    c.save(); c.translate(x, y); c.lineWidth = .08; c.strokeStyle = INK; c.lineJoin = 'round';
    if (w === 1) { const b = Math.sin(t * 4) * .03; c.translate(0, b * 0); c.beginPath(); c.moveTo(.05, 0); c.lineTo(2.95, 0); c.bezierCurveTo(3.1, .75, 2.4, .95, 1.5, .95); c.bezierCurveTo(.6, .95, -.1, .75, .05, 0); c.fillStyle = '#ffd23f'; c.fill(); c.stroke(); circ(c, 2.95, -.32, .42); c.fill(); c.stroke(); c.beginPath(); c.moveTo(3.3, -.38); c.lineTo(3.72, -.25); c.lineTo(3.3, -.1); c.closePath(); c.fillStyle = '#f2762e'; c.fill(); c.stroke(); circ(c, 3.05, -.42, .07); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(1.4, .4, .35, .1, 2.6); c.lineWidth = .06; c.stroke(); }
    else { rr(c, 0, 0, p.w, .46, .2); c.fillStyle = look.plank; c.fill(); c.stroke(); c.setLineDash([.18, .14]); c.lineWidth = .05; c.strokeStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.moveTo(.2, .23); c.lineTo(p.w - .2, .23); c.stroke(); c.setLineDash([]); }
    c.restore();
  }
  function spring(c, x, y, pop) {
    c.save(); c.translate(x + .5, y + 1); const h = .42 + pop * .75; c.strokeStyle = INK; c.lineWidth = .16; const coil = () => { c.beginPath(); c.moveTo(-.28, 0); for (let i = 1; i <= 5; i++) c.lineTo(i % 2 ? .28 : -.28, -h * i / 5); c.stroke(); }; coil(); c.strokeStyle = '#cfd6e2'; c.lineWidth = .08; coil(); rr(c, -.46, -h - .16, .92, .22, .1); c.fillStyle = '#e0452f'; c.fill(); c.lineWidth = .07; c.strokeStyle = INK; c.stroke(); c.restore();
  }
  function foam(c, x, y, q, t) { // q: 1 whole, 0 gone
    if (q <= 0) return; c.save(); c.translate(x + .5, y + .5); c.scale(q, q); const s = i => Math.sin(t * 3 + i + x) * .02;
    const B = [[-.27, -.22, .27], [.05, -.26, .25], [.3, -.2, .24], [-.3, .16, .24], [0, .18, .28], [.29, .18, .24]]; for (const [a, b, r] of B) { circ(c, a, b, r + .055); c.fillStyle = 'rgba(42,34,51,.55)'; c.fill(); } B.forEach(([a, b, r], i) => { circ(c, a, b, r + s(i)); c.fillStyle = i % 2 ? '#fff' : '#e3f5ff'; c.fill(); circ(c, a - r * .3, b - r * .3, r * .25); c.fillStyle = '#bfe6fb'; c.fill(); }); c.restore();
  }
  function phase(c, x, y, red, on, t) {
    const col = red ? '#ef4a3c' : '#3b7bff'; c.save(); c.translate(x, y);
    if (on) { rr(c, .02, .02, .96, .96, .14); c.fillStyle = col; c.fill(); c.lineWidth = .08; c.strokeStyle = INK; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = .06; for (let j = 0; j < 3; j++) { c.beginPath(); for (let i = 0; i <= 4; i++) c.lineTo(.16 + i * .17, .24 + j * .24 + (i % 2) * .11); c.stroke(); } }
    else { rr(c, .1, .1, .8, .8, .12); c.fillStyle = col; c.globalAlpha = .14; c.fill(); c.globalAlpha = .9; c.setLineDash([.16, .13]); c.lineWidth = .06; c.strokeStyle = col; c.stroke(); } c.restore();
  }
  function hobTile(c, x, y, st, t) {
    c.fillStyle = '#37323f'; c.fillRect(x, y, 1.01, 1.01); c.fillStyle = '#55505f'; c.fillRect(x, y, 1.01, .2); const col = st === 2 ? '#ff5a1f' : st === 1 ? '#ffb03a' : '#7c7688'; rr(c, x + .1, y - .06, .8, .2, .08); c.fillStyle = col; c.fill(); c.lineWidth = .05; c.strokeStyle = INK; c.stroke();
    circ(c, x + .5, y + .62, .2); c.lineWidth = .07; c.strokeStyle = st ? col : '#5f596b'; c.stroke();
    if (st === 2) for (let i = 0; i < 3; i++) { const h = .42 + .16 * Math.sin(t * 17 + i * 2 + x), q = x + .2 + i * .3; for (const [w, m, k] of [[.15, 1, '#ff7a1f'], [.08, .6, '#ffe27a']]) { c.beginPath(); c.moveTo(q - w, y - .04); c.quadraticCurveTo(q - w, y - h * m * .6, q, y - h * m); c.quadraticCurveTo(q + w, y - h * m * .6, q + w, y - .04); c.fillStyle = k; c.fill(); } }
    if (st === 1) { c.globalAlpha = .5; c.strokeStyle = '#fff'; c.lineWidth = .05; for (const q of [.3, .7]) { c.beginPath(); for (let i = 0; i < 5; i++) c.lineTo(x + q + Math.sin(i * 1.6 + t * 9) * .06, y - .15 - i * .1); c.stroke(); } c.globalAlpha = 1; }
  }
  function belt(c, x, y, d, t) { c.fillStyle = '#3a3646'; c.fillRect(x, y, 1.01, 1.01); c.save(); c.beginPath(); c.rect(x, y, 1.01, .42); c.clip(); c.fillStyle = '#6a6478'; c.fillRect(x, y, 1.01, .42); c.strokeStyle = '#ffd94a'; c.lineWidth = .1; const o = (((t * 4 * d) % 1) + 1) % 1; for (let i = -1; i < 2; i++) { const q = x + i + o; c.beginPath(); c.moveTo(q + .5 - d * .14, y + .06); c.lineTo(q + .5 + d * .14, y + .21); c.lineTo(q + .5 - d * .14, y + .36); c.stroke(); } c.restore(); circ(c, x + .5, y + .7, .17); c.fillStyle = '#8d879c'; c.fill(); c.strokeStyle = INK; c.lineWidth = .05; c.beginPath(); const a = t * 9 * d; c.moveTo(x + .5 - Math.cos(a) * .14, y + .7 - Math.sin(a) * .14); c.lineTo(x + .5 + Math.cos(a) * .14, y + .7 + Math.sin(a) * .14); c.stroke(); }
  function air(c, x, y, t, light) { c.fillStyle = light ? 'rgba(255,255,255,.16)' : 'rgba(255,214,150,.13)'; c.fillRect(x, y, 1.01, 1.01); c.strokeStyle = light ? 'rgba(255,255,255,.8)' : 'rgba(255,226,180,.65)'; c.lineWidth = .06; for (let i = 0; i < 2; i++) { const q = ((rand(x * 3 + i * 7 + y) + t * 1.4) % 1), px = x + .28 + i * .44; c.globalAlpha = Math.sin(q * Math.PI); c.beginPath(); for (let k = 0; k < 4; k++) c.lineTo(px + Math.sin(k * 1.4 + t * 5) * .06, y + 1 - q - k * .13); c.stroke(); } c.globalAlpha = 1; }
  function ball(c, x, y, on, t) { c.save(); c.translate(x + .5, y + .5); if (!on) { circ(c, 0, 0, .28); c.setLineDash([.12, .12]); c.lineWidth = .05; c.strokeStyle = 'rgba(255,255,255,.6)'; c.stroke(); c.restore(); return; } c.rotate(t * 1.5); c.beginPath(); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, r = i % 2 ? .3 : .46; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = '#ffe13a'; c.fill(); c.lineWidth = .07; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); circ(c, 0, 0, .17); c.fillStyle = '#fff'; c.fill(); c.rotate(-t * 3); c.strokeStyle = '#7ad7ff'; c.lineWidth = .06; const f = Math.floor(t * 12); for (let i = 0; i < 2; i++) { const a = rand(f + i * 9) * TAU; c.beginPath(); c.moveTo(Math.cos(a) * .42, Math.sin(a) * .42); c.lineTo(Math.cos(a + .25) * .58, Math.sin(a + .25) * .58); c.lineTo(Math.cos(a) * .74, Math.sin(a) * .74); c.stroke(); } c.restore(); }
  function key(c, x, y, t) { c.save(); c.translate(x + .5, y + .5 + Math.sin(t * 3) * .08); c.lineWidth = .08; c.strokeStyle = INK; c.lineJoin = 'round'; rr(c, -.17, -.42, .34, .34, .08); c.fillStyle = '#cfd6e2'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(-.14, -.14); c.lineTo(.14, -.14); c.lineTo(.24, .4); c.quadraticCurveTo(0, .56, -.24, .4); c.closePath(); c.fillStyle = '#ffc52e'; c.fill(); c.stroke(); circ(c, 0, .26, .08); c.fillStyle = INK; c.fill(); c.restore(); }
  function zip(c, x, y) { c.fillStyle = '#7a3550'; c.fillRect(x + .1, y, .8, 1.01); c.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 3; i++) { c.fillRect(x + .18, y + .08 + i * .34, .04, .18); c.fillRect(x + .78, y + .08 + i * .34, .04, .18); } c.fillStyle = '#f2d27a'; for (let i = 0; i < 6; i++) c.fillRect(x + (i % 2 ? .46 : .32), y + i / 6 + .02, .24, .11); }
  function flag(c, x, y, on, t) { c.save(); c.translate(x + .5, y + 1); c.lineWidth = .13; c.strokeStyle = INK; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -1.9); c.stroke(); c.lineWidth = .06; c.strokeStyle = '#cfd6e2'; c.stroke(); circ(c, 0, -1.95, .13); c.fillStyle = on ? '#ffc52e' : '#b9b4c2'; c.fill(); c.lineWidth = .06; c.strokeStyle = INK; c.stroke(); const w = Math.sin(t * 5) * .08; c.beginPath(); c.moveTo(.04, -1.8); c.quadraticCurveTo(.5, -1.95 + w, .95, -1.75 - w); c.lineTo(.92, -1.1 - w); c.quadraticCurveTo(.5, -1.3 + w, .04, -1.12); c.closePath(); c.fillStyle = on ? '#4fc37a' : '#d9d5de'; c.fill(); c.lineJoin = 'round'; c.stroke(); if (on) { c.lineWidth = .1; c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(.32, -1.48); c.lineTo(.46, -1.34); c.lineTo(.7, -1.62); c.stroke(); } c.restore(); }
  function tag(c, x, y, near) { c.save(); c.translate(x + .5, y + 1); c.rotate(-.06); c.lineWidth = .07; c.strokeStyle = INK; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -.5); c.stroke(); rr(c, -.42, -1.25, .84, .8, .08); c.fillStyle = near ? '#fff6cf' : '#fbf8f0'; c.fill(); c.stroke(); c.fillStyle = INK; c.font = '.62px "Bagel Fat One"'; c.textAlign = 'center'; c.fillText('?', 0, -.63); c.restore(); }
  function vacuum(c, x, vh, t, y0) { // x is the front edge of the mouth
    c.save(); c.translate(x, y0); const sh = Math.sin(t * 40) * .03; c.translate(sh, 0); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = .14;
    c.fillStyle = '#35303f'; c.fillRect(-14, 0, 12, vh);
    c.beginPath(); c.moveTo(-5, 0); c.lineTo(-1.1, .1); c.lineTo(-.2, .8); c.lineTo(-.2, vh - .8); c.lineTo(-1.1, vh - .1); c.lineTo(-5, vh); c.closePath(); c.fillStyle = '#c62f3b'; c.fill(); c.stroke();
    rr(c, -4.6, vh * .5 - 3.4, 2.6, 6.8, .6); c.fillStyle = '#8f1d2b'; c.fill(); c.stroke();
    for (const e of [-1, 1]) { circ(c, -3.3, vh * .5 + e * 1.55, 1.02); c.fillStyle = '#fff6cf'; c.fill(); c.stroke(); circ(c, -2.95, vh * .5 + e * 1.45, .42); c.fillStyle = INK; c.fill(); } c.lineWidth = .3; c.beginPath(); c.moveTo(-4.5, vh * .5 - 3); c.lineTo(-2.2, vh * .5 - 2.2); c.stroke();
    rr(c, -1.1, .7, 1, vh - 1.4, .3); c.fillStyle = '#1b1722'; c.fill(); c.lineWidth = .12; c.stroke(); c.strokeStyle = '#6f6880'; c.lineWidth = .09; for (let i = 0; i < vh * 2.4; i++) { const y = .9 + i / 2.4 * 1; if (y > vh - .9) break; c.beginPath(); c.moveTo(-.25, y); c.lineTo(.12 + Math.sin(i + t * 30) * .06, y + .05); c.stroke(); }
    c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = .06; for (let i = 0; i < 12; i++) { const q = 1 - ((rand(i) + t * 1.7) % 1), y = rand(i + 5) * vh, yy = vh / 2 + (y - vh / 2) * (.75 + q * .4); c.globalAlpha = 1 - q; c.beginPath(); c.moveTo(q * 5 + .2, yy); c.lineTo(q * 5 + 1.1, yy + (yy - vh / 2) * .05); c.stroke(); } c.restore();
  }

  return { setScale(v) { S = v; }, get S() { return S; }, STRIP, strips, backdrop, drawBackdrop, sock, button, spool, basket, peg, moth, shears, platform, spring, foam, phase, hobTile, belt, air, ball, key, zip, flag, tag, vacuum, circ, rr, rand, mix };
})();
