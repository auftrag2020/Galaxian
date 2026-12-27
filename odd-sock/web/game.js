'use strict';
const $ = q => document.querySelector(q), cv = $('#c'), ctx = cv.getContext('2d');
const VH = 13, { DT, PW, PH } = Sim;
const DIFF = {
  easy: { name: 'Easy', hp: 3, vspd: .8, checks: true, text: 'You can take two hits before you unravel, and the vacuum is slower.' },
  normal: { name: 'Normal', hp: 1, vspd: 1, checks: true, text: 'One hit and you go back to the last flag.' },
  hard: { name: 'Extra Hard', hp: 1, vspd: 1.06, checks: false, text: 'No flags. Every level in one go, with a faster vacuum.' },
};

// ---- Save
const KEY = 'odd-sock-1';
const save = Object.assign({ open: 0, spools: {}, best: {}, buttons: 0, skins: ['tube'], skin: 'tube', diff: 'normal', music: true, sfx: true, seen: {}, falls: 0, won: false }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })());
function saveNow() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* private mode: play on without saving */ } }
window.saveNow = saveNow;
Object.assign(Sound.opt, { music: save.music, sfx: save.sfx });
const skin = () => SKINS.find(s => s.id === save.skin) || SKINS[0];
const allSpools = () => Object.values(save.spools).reduce((n, b) => n + Sim.bits(b), 0);
const worldOf = i => LEVELS[i].w, fmt = t => Math.floor(t / 60) + ':' + (t % 60).toFixed(1).padStart(4, '0');

// ---- Screen
let W = 0, H = 0, S = 1, VW = 24, dpr = 1, drops = {};
function resize() {
  dpr = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; S = cv.height / VH; VW = cv.width / S; Art.setScale(Math.round(S)); drops = {};
  if (G.L) G.strip = Art.strips(G.L, LOOK[G.world]);
}
const backdrop = i => drops[i] || (drops = { [i]: Art.backdrop(i, VW, VH) })[i];

// ---- Input: keyboard, controller and touch all end up in the same few switches
const keys = {}, touch = { on: false, stick: null, held: {} };
const KEYS = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', Space: 'jump', KeyZ: 'jump', KeyX: 'dash', ShiftLeft: 'dash', KeyC: 'swap', KeyE: 'swap' };
addEventListener('keydown', e => {
  if (e.repeat) { if (KEYS[e.code]) e.preventDefault(); return; }
  Sound.init(); touch.on = false;
  if (G.mode === 'scene' && ['Space', 'Enter', 'KeyZ'].includes(e.code)) { e.preventDefault(); nextPanel(); return; }
  if (e.code === 'Escape' || e.code === 'KeyP') { mobileBack(); return; }
  if (e.code === 'KeyR' && G.mode === 'play' && !G.menu) { fall(true); return; }
  if (KEYS[e.code] && !G.menu) { keys[e.code] = KEYS[e.code]; e.preventDefault(); }
});
addEventListener('keyup', e => { delete keys[e.code]; });
addEventListener('blur', () => { for (const k in keys) delete keys[k]; touch.held = {}; touch.stick = null; });
function pads() { // on-screen buttons, in CSS pixels
  const u = Math.min(H / 100, W * .0056), m = Math.max(16, u * 5), r = u * 11.5, ab = G.L ? G.L.ab : {}, x = W - m - r, y = H - m - r, out = [{ k: 'jump', x, y, r }];
  if (ab.dash) out.push({ k: 'dash', x: x - r * 2.15, y: y + r * .12, r: r * .86 });
  if (ab.swap) out.push({ k: 'swap', x: x - r * .55, y: y - r * 2.05, r: r * .86 });
  return out;
}
function touchAt(t) {
  let b = null, bd = 1e9; for (const p of pads()) { const d = Math.hypot(t.clientX - p.x, t.clientY - p.y) / p.r; if (d < bd) { bd = d; b = p; } }
  return bd < 2.2 ? b.k : null;
}
cv.addEventListener('touchstart', e => {
  e.preventDefault(); Sound.init(); touch.on = true;
  if (G.mode === 'scene') { nextPanel(); return; }
  for (const t of e.changedTouches) { if (t.clientX < W * .45) { if (!touch.stick) touch.stick = { id: t.identifier, x: t.clientX, y: t.clientY, dx: 0, dy: 0 }; } else touch.held[t.identifier] = touchAt(t); }
}, { passive: false });
cv.addEventListener('touchmove', e => {
  e.preventDefault(); const R = Math.min(56, H * .13);
  for (const t of e.changedTouches) {
    const s = touch.stick; if (s && s.id === t.identifier) { s.dx = t.clientX - s.x; s.dy = t.clientY - s.y; const d = Math.hypot(s.dx, s.dy); if (d > R) { s.x += s.dx * (1 - R / d); s.y += s.dy * (1 - R / d); s.dx *= R / d; s.dy *= R / d; } }
    else if (t.identifier in touch.held) touch.held[t.identifier] = touchAt(t) || touch.held[t.identifier];
  }
}, { passive: false });
const lift = e => { for (const t of e.changedTouches) { if (touch.stick && touch.stick.id === t.identifier) touch.stick = null; delete touch.held[t.identifier]; } };
cv.addEventListener('touchend', lift); cv.addEventListener('touchcancel', lift);
cv.addEventListener('mousedown', () => { Sound.init(); if (G.mode === 'scene') nextPanel(); });
let padPause = false;
function input() {
  if (G.replay) return G.replay.next();
  const i = { l: 0, r: 0, u: 0, d: 0, jump: 0, dash: 0, swap: 0 }; for (const k in keys) i[keys[k]] = 1;
  const s = touch.stick; if (s) { const R = Math.min(56, H * .13); if (s.dx > R * .24) i.r = 1; if (s.dx < -R * .24) i.l = 1; if (s.dy < -R * .55) i.u = 1; if (s.dy > R * .7) i.d = 1; if (i.u && Math.abs(s.dx) < R * .36) i.l = i.r = 0; }
  for (const id in touch.held) if (touch.held[id]) i[touch.held[id]] = 1;
  for (const g of navigator.getGamepads ? navigator.getGamepads() : []) if (g) {
    const b = n => g.buttons[n] && g.buttons[n].pressed, x = g.axes[0] || 0, y = g.axes[1] || 0;
    if (x > .35 || b(15)) i.r = 1; if (x < -.35 || b(14)) i.l = 1; if (y < -.5 || b(12)) i.u = 1; if (y > .5 || b(13)) i.d = 1; if (b(0)) i.jump = 1; if (b(2) || b(5) || b(7)) i.dash = 1; if (b(3) || b(1)) i.swap = 1;
    if (b(9) && !padPause) mobileBack(); padPause = b(9);
  }
  return i;
}

// ---- The level being played
var G = window.game = { mode: 'title', menu: null, L: null, s: null, world: 0, cam: { x: 0, y: 0 }, bits: [], pops: {}, wipe: 0, time: 0, falls: 0 };
function start(i, replay) {
  const d = LEVELS[i]; G.i = i; G.world = d.w; G.L = Sim.parse(d); G.strip = Art.strips(G.L, LOOK[d.w]); G.diff = DIFF[save.diff]; G.replay = replay || null;
  G.taken = new Set(); G.time = 0; G.falls = 0; G.check = -1; G.keys = 0; G.bits = []; G.pops = {}; G.fresh = 0; G.hurry = false; G.mode = 'play'; closeMenu(); document.body.className = 'play';
  spawn(); G.cam.x = camGoal().x; G.cam.y = camGoal().y; G.wipe = -.45; Sound.music(d.w, d.vac ? 1.22 : 1); hud();
}
function spawn() { G.s = Sim.spawn(G.L, { check: G.diff.checks ? G.check : -1, keys: G.keys, hp: G.diff.hp, vspd: G.diff.vspd }); G.p = { x: G.s.x, y: G.s.y, t: 0 }; G.sq = 0; G.out = 0; G.puffv = 0; G.lead = 1; }
function fall(quick) { if (G.out) return; G.out = quick ? .3 : .0001; }
function camGoal() {
  const L = G.L, s = G.s, lead = L.vac ? 2.6 : G.lead * 1.6;
  let y = G.cam.y; const py = s.y + PH / 2; if (py < y + 4.6) y = py - 4.6; if (py > y + 8.6) y = py - 8.6;
  return { x: Math.max(-4, Math.min(L.w + 4 - VW, s.x + PW / 2 - VW * .46 + lead)), y: Math.max(-1.5, Math.min(L.h + 1.6 - VH, y)) };
}
function dust(x, y, n, col, v = 3, size = .1) { for (let i = 0; i < n; i++) { const a = Math.random() * 7, q = v * (.4 + Math.random()); G.bits.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 1, t: 0, life: .35 + Math.random() * .4, col, r: size * (.6 + Math.random()) }); } }

function tick() {
  const L = G.L, s = G.s;
  G.p = { x: s.x, y: s.y, t: s.t };
  if (G.out) {
    G.out += DT; if (G.out > .42) { G.falls++; save.falls++; spawn(); const c = camGoal(); if (Math.abs(c.x - G.cam.x) > 9) { G.cam.x = c.x; G.cam.y = c.y; } G.wipe = -.3; } return;
  }
  if (s.won) return;
  Sim.step(L, s, input()); if (s.moved) G.time += DT;
  for (const e of s.ev || []) {
    const cx = s.x + PW / 2, fy = s.y + PH;
    Sound.play({ win: 'win', dash: 'dash' }[e.k] || e.k);
    if (e.k === 'jump') { G.sq = -.24; dust(cx, fy, 4, 'rgba(255,255,255,.8)', 1.6); }
    else if (e.k === 'land') { G.sq = .24; dust(cx, fy, 5, 'rgba(255,255,255,.8)', 1.8); }
    else if (e.k === 'wall') { G.sq = -.2; dust(cx - s.face * .35, fy - .3, 5, 'rgba(255,255,255,.8)', 2); }
    else if (e.k === 'dash') dust(cx, fy - .5, 8, '#ffe13a', 3);
    else if (e.k === 'swap') { G.flash = .18; dust(cx, fy - .5, 8, s.inv ? '#3b7bff' : '#ef4a3c', 3); }
    else if (e.k === 'noswap') G.flash = -.18;
    else if (e.k === 'spring') { G.pops[e.y * L.w + e.x] = s.t; G.sq = -.34; }
    else if (e.k === 'stomp' || e.k === 'zap') dust(e.x + .5, e.y + .5, 12, e.k === 'zap' ? '#ffe13a' : '#d9c3a0', 4);
    else if (e.k === 'key') { G.keys = s.keys; dust(e.x + .5, e.y + .5, 10, '#ffc52e', 3); }
    else if (e.k === 'check') { if (G.diff.checks) { G.check = s.check; dust(e.x + .5, e.y - .5, 14, '#4fc37a', 4); } }
    else if (e.k === 'die') { dust(cx, Math.min(fy - .5, L.h + 1), 22, skin().base, 6, .13); dust(cx, Math.min(fy - .5, L.h + 1), 10, skin().tip, 5, .13); G.out = .0001; }
    else if (e.k === 'win') { dust(e.x + .5, e.y, 26, '#ffc52e', 6, .13); setTimeout(finish, 650); }
  }
  const near = (p, r) => Math.abs(p.x + .5 - s.x - PW / 2) < r && Math.abs(p.y + .5 - s.y - PH / 2) < r + .2;
  L.buttons.forEach((b, i) => { if (!G.taken.has(i) && near(b, .75)) { G.taken.add(i); save.buttons++; Sound.play('button'); dust(b.x + .5, b.y + .5, 6, '#fff', 2.4); hud(); } });
  L.spools.forEach((b, i) => { const bit = 1 << i; if (!(G.fresh & bit) && near(b, .8)) { G.fresh |= bit; const isNew = !((save.spools[G.i] || 0) & bit); if (isNew) { save.spools[G.i] = (save.spools[G.i] || 0) | bit; save.buttons += 10; saveNow(); } Sound.play('spool'); dust(b.x + .5, b.y + .5, 18, '#ffc52e', 5); hud(); } });
  if (s.t % .05 < DT && (s.dt > 0 || s.float)) G.bits.push({ x: s.x + PW / 2, y: s.y + PH * .6, vx: 0, vy: s.float ? 1 : 0, t: 0, life: .3, col: s.float ? '#fff' : '#ffe13a', r: .15 });
  if (s.ground || Math.abs(s.vx) > 4) G.lead += ((s.vx > 1 ? 1 : s.vx < -1 ? -1 : G.lead) - G.lead) * .05;
  G.sq += (0 - G.sq) * .16; G.puffv += ((s.float ? 1 : 0) - G.puffv) * .2;
  if (L.vac) Sound.vac(Math.max(0, .5 - (s.x - s.vac) * .035));
}

// ---- Drawing
function drawGame(al) {
  const L = G.L, s = G.s, look = LOOK[G.world], c = ctx, t = G.p.t + (s.t - G.p.t) * al, x = G.p.x + (s.x - G.p.x) * al, y = G.p.y + (s.y - G.p.y) * al;
  let ox = Math.round(G.cam.x * S) / S, oy = Math.round(G.cam.y * S) / S;
  if (L.vac && s.moved && !s.won) { const n = Math.max(0, 1 - (s.x - s.vac) / 9) * .09; ox += Math.sin(t * 61) * n; oy += Math.cos(t * 53) * n; }
  c.setTransform(S, 0, 0, S, 0, 0); Art.drawBackdrop(c, backdrop(G.world), look, ox, VW, VH);
  c.setTransform(S, 0, 0, S, -ox * S, -oy * S);
  const x0 = Math.floor(ox) - 1, x1 = Math.ceil(ox + VW) + 1, seen = (q, m = 2) => q > x0 - m && q < x1 + m;
  for (const p of L.plats) if (seen(p.x, 30)) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = .07; c.setLineDash([.25, .2]); c.beginPath(); c.moveTo(p.x + 1.5, p.y + .23); c.lineTo(p.x + 1.5 + p.dx, p.y + .23 + p.dy); c.stroke(); c.setLineDash([]); for (const q of [0, 1]) Art.button(c, p.x + 1.5 + p.dx * q, p.y + .23 + p.dy * q, .2, '#fbf8f0'); }
  for (let j = 0; j < L.h; j++) for (let i = Math.max(0, x0); i < Math.min(L.w, x1); i++) if (L.g[j][i] === '|') Art.air(c, i, j, t, G.world !== 4);
  const ST = Art.STRIP; for (let n = Math.floor(ox / ST); n * ST < ox + VW; n++) c.drawImage(G.strip(n), n * ST, 0, ST, L.h + 3);
  L.signs.forEach(q => seen(q.x) && Art.tag(c, q.x, q.y, Math.abs(q.x - s.x) < 3));
  L.checks.forEach((q, i) => seen(q.x) && G.diff.checks && Art.flag(c, q.x, q.y, i <= s.check, t));
  Art.basket(c, L.exit.x, L.exit.y, t);
  for (let j = 0; j < L.h; j++) for (let i = Math.max(0, x0); i < Math.min(L.w, x1); i++) {
    const q = L.g[j][i], id = j * L.w + i; if (q === '.' || q === '#') continue;
    if (q === 's') { const a = s.t - (G.pops[id] ?? -9); Art.spring(c, i, j, a >= 0 && a < .4 ? Math.sin(a / .4 * Math.PI) : 0); }
    else if (q === 'f') { const a = s.crumb[id] === undefined ? 99 : s.t - s.crumb[id]; Art.foam(c, i, j, a < Sim.FOAMT ? 1 - a * .5 : a < Sim.FOAMBACK ? 0 : Math.min(1, (a - Sim.FOAMBACK) * 5), t); }
    else if (q === 'r' || q === 'b') Art.phase(c, i, j, q === 'r', (q === 'b') === s.inv, t);
    else if (q === 'h' || q === 'H') Art.hobTile(c, i, j, Sim.hob(q, s.t), t);
    else if (q === '(' || q === ')') Art.belt(c, i, j, q === ')' ? 1 : -1, t);
    else if (q === 'z') Art.ball(c, i, j, s.balls[id] === undefined || s.t - s.balls[id] > Sim.BALLBACK, t);
    else if (q === 'D' && Sim.solid(L, s, i, j)) Art.zip(c, i, j);
  }
  for (const p of L.plats) if (seen(p.x, 30)) { const a = Sim.platAt(p, t); Art.platform(c, a.x, a.y, p, look, G.world, t); }
  L.buttons.forEach((b, i) => { if (!G.taken.has(i) && seen(b.x)) Art.button(c, b.x + .5, b.y + .5 + Math.sin(t * 3 + b.x) * .06, .27, ['#fbf8f0', '#ff8fa8', '#7fd6ff', '#a8e07a'][(b.x + b.y) % 4], Math.cos(t * 2.4 + b.x * .4)); });
  L.spools.forEach((b, i) => { if (!(G.fresh >> i & 1) && seen(b.x)) { const got = (save.spools[G.i] || 0) >> i & 1; if (!got) { c.fillStyle = 'rgba(255,240,170,.35)'; Art.circ(c, b.x + .5, b.y + .5, .78 + Math.sin(t * 4) * .06); c.fill(); } Art.spool(c, b.x + .5, b.y + .5 + Math.sin(t * 2.6) * .1, 1, got); } });
  L.keys.forEach((k, i) => { if (!(s.keys >> i & 1)) Art.key(c, k.x, k.y, t); });
  L.foes.forEach((f, i) => { if (s.gone[i]) return; const a = Sim.foeAt(f, t); if (seen(a.x)) f.k === 'peg' ? Art.peg(c, a.x, a.y, a.d, t) : Art.moth(c, a.x, a.y, t); });
  for (const a of L.arms) if (seen(a.x, 4)) Art.shears(c, a, Sim.armAt(a, t));
  const e = Sim.echoAt(s); if (e) Art.sock(c, e.x + PW / 2, e.y + PH, { lint: true, face: e.x < s.x ? 1 : -1, t });
  if (!s.dead) hero(c, x + PW / 2, y + PH, t);
  for (const b of G.bits) { c.globalAlpha = 1 - b.t / b.life; c.fillStyle = b.col; Art.circ(c, b.x, b.y, b.r); c.fill(); } c.globalAlpha = 1;
  if (L.vac) { const v = s.vac; if (v > ox - 3) Art.vacuum(c, v, VH + 3, t, oy - 1.5); else if (s.moved) { c.globalAlpha = .5; c.fillStyle = '#c62f3b'; c.fillRect(ox, oy, .16, VH); c.globalAlpha = 1; } }
  c.setTransform(S, 0, 0, S, 0, 0);
  if (G.flash) { c.fillStyle = G.flash > 0 ? (s.inv ? 'rgba(59,123,255,.22)' : 'rgba(239,74,60,.22)') : 'rgba(0,0,0,.25)'; c.fillRect(0, 0, VW, VH); }
  const w = G.out ? Math.max(0, (G.out - .2) / .22) : G.wipe < 0 ? -G.wipe / .3 : 0; if (w > 0) { const px = x + PW / 2 - ox, py = Math.min(VH, y + PH / 2 - oy); c.beginPath(); c.rect(0, 0, VW, VH); c.arc(px, py, Math.max(0, 1 - w) * VW, 0, 7, true); c.fillStyle = INK; c.fill('evenodd'); }
}
function hero(c, x, y, t) {
  const s = G.s, run = s.ground && Math.abs(s.vx) > 1, k = t * 13; let sx = 1 + G.sq, sy = 1 - G.sq, rot = 0, up = 0;
  if (run) { up = Math.abs(Math.sin(k)) * .16; rot = s.face * .1 + Math.sin(k * 2) * .07; } else if (s.ground) { const b = Math.sin(t * 3) * .02; sx += b; sy -= b; }
  if (!s.ground && s.dt <= 0 && !s.float) { rot = Math.max(-.3, Math.min(.3, s.vx * .022)); const v = Math.max(-.12, Math.min(.12, -s.vy * .008)); sx -= Math.abs(v); sy += Math.abs(v); }
  if (s.dt > 0) { rot = Math.atan2(s.ddy, Math.abs(s.ddx) || .001) * s.face * (s.ddx ? .6 : 0) + s.face * .5; sx = 1.2; sy = .85; for (let i = 1; i < 4; i++) { c.globalAlpha = .28 - i * .07; Art.sock(c, x - s.ddx * i * .55, y - s.ddy * i * .55, { face: s.face, rot, skin: skin(), inv: s.inv }); } c.globalAlpha = 1; }
  const sliding = s.wall && !s.ground && s.vy > 0; if (sliding) rot = s.wall * -.08;
  if (s.hurt > 0 && Math.floor(t * 16) % 2) c.globalAlpha = .35;
  if (s.won) { const q = Math.min(1, (performance.now() - (G.wonAt || (G.wonAt = performance.now()))) / 400); x += (G.L.exit.x + .5 - x) * q; y += (G.L.exit.y + .7 - Math.sin(q * Math.PI) * 1.8 - y) * q; sx = sy = 1 - q * .7; } else G.wonAt = 0;
  Art.sock(c, x, y - up, { face: s.face, sx, sy, rot, puff: G.puffv, inv: s.inv, skin: skin(), blink: t % 3.4 < .12, looky: s.vy > 4 ? 1 : s.vy < -4 ? -1 : 0, flop: Math.max(-2, Math.min(2, -s.vx * .12 + Math.sin(k) * (run ? .5 : 0))), dots: G.L.ab.wall && !s.ground, t });
  if (G.L.ab.dash && s.dash < 1) { /* spent: no sparks */ } else if (G.L.ab.dash && !s.ground) { c.strokeStyle = '#ffe13a'; c.lineWidth = .06; const f = Math.floor(t * 10); for (let i = 0; i < 2; i++) { const a = Art.rand(f + i * 5) * 6.3; c.beginPath(); c.moveTo(x + Math.cos(a) * .55, y - .55 + Math.sin(a) * .7); c.lineTo(x + Math.cos(a + .3) * .72, y - .55 + Math.sin(a + .3) * .86); c.lineTo(x + Math.cos(a) * .88, y - .55 + Math.sin(a) * 1.05); c.stroke(); } }
  if (s.float && !(G.L.g[Math.floor(s.y + .5)] || '')[Math.floor(s.x + .33)]?.includes('|')) { const q = s.puff / Sim.PUFFT; Art.rr(c, x - .5, y - 1.85, 1, .16, .08); c.fillStyle = INK; c.fill(); Art.rr(c, x - .46, y - 1.81, .92 * Math.max(0, q), .08, .04); c.fillStyle = '#fff'; c.fill(); }
  c.globalAlpha = 1;
}
function drawPads() {
  if (!touch.on || G.menu || G.mode !== 'play') return; const c = ctx; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.lineCap = c.lineJoin = 'round';
  const down = Object.values(touch.held), R = Math.min(56, H * .13), s = touch.stick;
  const bx = s ? s.x : Math.max(90, W * .12), by = s ? s.y : H - R - 34; c.globalAlpha = s ? .5 : .28; Art.circ(c, bx, by, R); c.fillStyle = 'rgba(42,34,51,.45)'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.setLineDash([9, 7]); c.stroke(); c.setLineDash([]); c.globalAlpha = s ? .95 : .5; Art.button(c, bx + (s ? s.dx : 0), by + (s ? s.dy : 0), R * .48, '#fbf8f0');
  for (const p of pads()) {
    const on = down.includes(p.k), spent = p.k === 'dash' && G.s.dash < 1; c.globalAlpha = on ? .95 : spent ? .35 : .68; Art.circ(c, p.x, p.y, p.r * (on ? .94 : 1)); c.fillStyle = { jump: '#e0452f', dash: '#ffc52e', swap: G.s.inv ? '#ef4a3c' : '#3b7bff' }[p.k]; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
    c.strokeStyle = p.k === 'dash' ? INK : '#fff'; c.lineWidth = p.r * .15; c.beginPath(); const q = p.r * .36, X = p.x, Y = p.y;
    if (p.k === 'jump') { c.moveTo(X, Y + q); c.lineTo(X, Y - q); c.moveTo(X - q * .8, Y - q * .2); c.lineTo(X, Y - q); c.lineTo(X + q * .8, Y - q * .2); }
    else if (p.k === 'dash') for (const o of [-.65, .25]) { c.moveTo(X + q * o, Y - q * .75); c.lineTo(X + q * (o + .7), Y); c.lineTo(X + q * o, Y + q * .75); }
    else { c.moveTo(X - q, Y - q * .4); c.lineTo(X + q, Y - q * .4); c.lineTo(X + q * .5, Y - q * .9); c.moveTo(X + q, Y + q * .4); c.lineTo(X - q, Y + q * .4); c.lineTo(X - q * .5, Y + q * .9); }
    c.stroke();
  }
  c.globalAlpha = 1;
}

// ---- Story scenes
const pair = (c, x, y, z, t, o = {}) => { c.save(); c.translate(x, y); c.scale(z, z); Art.sock(c, -.5, 0, { skin: skin(), t, lookx: 1, blink: t % 3 < .12, rot: Math.sin(t * 2) * .05, ...o.a }); Art.sock(c, .55, 0, { skin: skin(), face: -1, t, lookx: 1, blink: (t + 1.2) % 3.6 < .12, rot: -Math.sin(t * 2) * .05, ...o.b }); c.restore(); };
const floor = (c, i, y) => { c.fillStyle = LOOK[i].a; c.fillRect(0, y, VW, VH); c.fillStyle = LOOK[i].hem; c.fillRect(0, y, VW, .4); c.fillStyle = LOOK[i].st; for (let x = .1; x < VW; x += .6) c.fillRect(x, y + .17, .34, .07); };
const back = (c, i, x = 0) => Art.drawBackdrop(c, backdrop(i), LOOK[i], x, VW, VH);
const big = (c, x, y, z, o) => { c.save(); c.translate(x, y); c.scale(z, z); Art.sock(c, 0, 0, Object.assign({ skin: skin() }, o)); c.restore(); };
const FL = 7.5;
const INTRO = [
  { say: 'Every sock is half of something.', draw: (c, t) => { back(c, 5); floor(c, 5, FL); pair(c, VW / 2, FL, 3.6, t); } },
  { say: 'Then came wash day. Round and round, and one of you slipped down behind the machine.', draw: (c, t) => { back(c, 0); floor(c, 0, FL); const q = Math.min(1, t / 1.7); big(c, VW * .5 + Math.sin(q * 5) * 2.4, -1 + q * q * (FL + 1), 2.6, { rot: (1 - q) * 9, t, looky: 1, sx: q === 1 ? 1 + .3 * Math.exp(-(t - 1.7) * 7) : 1, sy: q === 1 ? 1 - .3 * Math.exp(-(t - 1.7) * 7) : 1 }); } },
  { say: 'Your pair was folded alone and put away, in the big drawer at the top of the house.', draw: (c, t) => { back(c, 5); floor(c, 5, FL); big(c, VW * .5, FL, 3.4, { t, looky: 1, face: -1, blink: t % 2.6 < .5, sy: .94 + Math.sin(t * 1.5) * .015 }); } },
  { say: 'So get up. Go home.', draw: (c, t) => { back(c, 0, t * 9); floor(c, 0, FL); const k = t * 12; big(c, VW * .5, FL - Math.abs(Math.sin(k)) * .5, 3.2, { t, rot: .1 + Math.sin(k * 2) * .06, flop: Math.sin(k) }); } },
];
const gainScene = w => { const g = WORLDS[w].gain, keysText = { wall: 'Push into a wall, then jump.', dash: touch.on ? 'Dash with the yellow button. Aim with the stick.' : 'Dash with X or Shift. Aim with the arrows.', puff: 'Hold jump while you fall.', swap: touch.on ? 'Turn with the blue button.' : 'Turn with C or E.' }; return [{ head: g.name, say: g.text, key: keysText[g.ab], draw: (c, t) => {
  back(c, w, t); floor(c, w, FL); const x = VW / 2, q = t % 2;
  if (g.ab === 'wall') { c.fillStyle = LOOK[w].a; c.fillRect(x + 1.3, 0, 40, FL + .1); c.fillStyle = LOOK[w].hem; c.fillRect(x + 1.3, 0, .35, FL); const a = q < 1.2 ? 2.8 + q * 2.6 : 5.9 - Math.sin((q - 1.2) / .8 * Math.PI / 2) * 3.1, b = q < 1.2 ? 0 : -Math.sin((q - 1.2) / .8 * Math.PI) * 3.4; big(c, x + .35 + b, a + 1, 2.6, { t, dots: true, face: q < 1.2 ? 1 : b < -2 ? 1 : -1, rot: b * .06 }); }
  else if (g.ab === 'dash') { const a = q < .7 ? 0 : q < .95 ? (q - .7) * 4 : 1; for (let i = 3; i >= 0; i--) { c.globalAlpha = i ? .22 : 1; if (!i || (a > 0 && a < 1)) big(c, x - 5 + a * 10 - i * 1.3, FL - 1.2, 2.7, { t, rot: a > 0 && a < 1 ? .5 : 0 }); } c.globalAlpha = 1; c.save(); c.translate(x - 5 + a * 10, FL - 2.8); c.scale(3, 3); if (a < 1) { c.strokeStyle = '#ffe13a'; c.lineWidth = .07; for (let i = 0; i < 5; i++) { const n = Art.rand(Math.floor(t * 12) + i) * 6.3; c.beginPath(); c.moveTo(Math.cos(n) * .7, Math.sin(n) * .7); c.lineTo(Math.cos(n + .2) * .88, Math.sin(n + .2) * .88); c.lineTo(Math.cos(n) * 1.1, Math.sin(n) * 1.1); c.stroke(); } } c.restore(); }
  else if (g.ab === 'puff') big(c, x + Math.sin(t * 1.3) * 3, 5.6 + Math.sin(t * 2.1) * .7, 3, { t, puff: 1, rot: Math.cos(t * 1.3) * .15 });
  else { const inv = q > 1; big(c, x, FL, 3.4, { t, inv, sx: Math.max(.08, Math.abs(Math.cos(Math.min(1, (q % 1) / .3) * Math.PI))) }); for (const [o, r] of [[-5.5, true], [4, false]]) { c.save(); c.translate(x + o, 5); c.scale(1.6, 1.6); Art.phase(c, 0, 0, r, r !== inv, t); c.restore(); } }
} }]; };
const ENDING = [
  { say: 'The vacuum coughed, choked on its own cord, and went quiet.', draw: (c, t) => { back(c, 5); floor(c, 5, FL); c.save(); c.translate(VW * .36, FL + .1); c.rotate(-.12 * Math.min(1, t)); c.translate(0, -7.6); Art.vacuum(c, 0, 7.6, 0, 0); c.restore(); big(c, VW * .68, FL, 2.8, { face: -1, t }); } },
  { say: 'And there, between two jumpers, was the other half.', draw: (c, t) => { back(c, 5); floor(c, 5, FL); const q = Math.min(1, t / 2.4), e = 1 - (1 - q) * (1 - q), hop = q < 1 ? Math.abs(Math.sin(t * 9)) * .4 : 0; big(c, VW / 2 - 1.6 - (1 - e) * 8, FL - hop, 3.4, { t, rot: q < 1 ? .1 : 0 }); big(c, VW / 2 + 1.9, FL - (q === 1 ? Math.abs(Math.sin(t * 7)) * .35 : 0), 3.4, { t, face: -1, looky: -.4 }); } },
  { say: 'You had been squashed, scorched, blown about and turned inside out. Your pair said you looked exactly the same.', draw: (c, t) => { back(c, 5); floor(c, 5, FL); c.save(); c.translate(VW / 2, FL); c.scale(3.6, 3.6); Art.sock(c, -.33, 0, { skin: skin(), t, rot: .14, blink: true }); Art.sock(c, .38, 0, { skin: skin(), t, face: -1, rot: -.14, blink: true }); c.restore(); for (let i = 0; i < 7; i++) { const q = (t * .35 + i / 7) % 1; c.globalAlpha = 1 - q; Art.button(c, VW / 2 + Math.sin(i * 2.4 + t) * (2 + q * 4), FL - 3 - q * 5, .32, ['#ffc52e', '#ff8fa8', '#7fd6ff'][i % 3]); } c.globalAlpha = 1; } },
  { head: 'The End', get say() { return `You are a pair again. It took ${save.falls} ${save.falls === 1 ? 'fall' : 'falls'} and ${allSpools()} of 90 golden spools.`; }, draw: (c, t) => { back(c, 3, t); floor(c, 3, FL); pair(c, VW / 2, FL - Math.abs(Math.sin(t * 5)) * .5, 3.4, t); } },
];
function scene(panels, then) { closeMenu(); G.mode = 'scene'; G.panels = panels; G.pi = -1; G.then = then; document.body.className = 'scene'; nextPanel(true); }
function nextPanel(first) {
  if (!first) { if (G.pt < .35) return; Sound.play('tap'); }
  G.pi++; G.pt = 0; const p = G.panels[G.pi]; if (!p) { const f = G.then; G.then = null; if (f) f(); return; }
  $('#capHead').textContent = p.head || ''; $('#capText').textContent = p.say; $('#capKey').textContent = p.key || (touch.on ? 'Tap to go on' : 'Press Space to go on'); if (p.head) Sound.play('gain');
}

// ---- Menus
function menu(name, html, wire) { G.menu = name; const m = $('#menu'); m.innerHTML = html; document.body.classList.add('open'); $('#hint').className = ''; for (const k in keys) delete keys[k]; touch.held = {}; touch.stick = null; m.querySelectorAll('[data-do]').forEach(b => { b.onclick = () => { Sound.init(); Sound.play('tap'); wire[b.dataset.do](b); }; }); Sound.vac(0); }
function closeMenu() { G.menu = null; document.body.classList.remove('open'); $('#menu').innerHTML = ''; }
function icon(el, f, n = 96) { const k = document.createElement('canvas'); k.width = k.height = n; const c = k.getContext('2d'); c.scale(n, n); f(c); el.prepend(k); return k; }
const spoolIcon = (el, got) => icon(el, c => Art.spool(c, .5, .52, .92, got)), btnIcon = el => icon(el, c => Art.button(c, .5, .5, .38, '#ff8fa8'));
function hud() { const g = $('#got'); g.innerHTML = ''; for (let i = 2; i >= 0; i--) spoolIcon(g, !(((save.spools[G.i] || 0) | G.fresh) >> i & 1)); const n = document.createElement('span'); n.textContent = save.buttons; g.append(n); const h = document.createElement('span'); btnIcon(h); h.style.display = 'flex'; g.insertBefore(h, n); }

function title() {
  G.mode = 'title'; document.body.className = 'title-on'; Sound.music(3); const has = save.open > 0 || save.seen.intro, all = save.open >= LEVELS.length;
  menu('title', `<div class="title"><h1><span>Odd</span><span>Sock</span></h1><div class="row"><button class="b go" data-do="play">${has && !all ? 'Continue' : 'Play'}</button><button class="b" data-do="map">Levels</button><button class="b" data-do="skins">Socks</button><button class="b" data-do="set">Settings</button></div></div>`,
    { play: () => all ? map() : begin(save.open), map, skins: () => skins(title), set: () => settings(title) });
}
function begin(i) {
  const w = worldOf(i), g = WORLDS[w].gain, go = () => start(i); const gain = () => { if (g && !save.seen['w' + w]) { save.seen['w' + w] = 1; saveNow(); scene(gainScene(w), go); } else go(); };
  if (!save.seen.intro) { save.seen.intro = 1; saveNow(); Sound.music(4); scene(INTRO, gain); } else gain();
}
const cloths = {};
function map() {
  G.mode = 'title'; document.body.className = 'title-on'; Sound.music(3); Sound.vac(0);
  menu('map', `<div class="map"><div class="top"><button class="b" data-do="back">Back</button><h2 class="big" style="font-size:2.1em;color:var(--label);-webkit-text-stroke:.14em var(--ink);paint-order:stroke fill">Climb the house</h2><div class="row"><span class="tally sp">${allSpools()} / 90</span><span class="tally bt">${save.buttons}</span></div></div><div class="worlds">${WORLDS.map((w, i) => `<section class="world" data-w="${i}"><h3>${w.name}</h3>${[0, 1, 2, 3, 4].map(j => { const n = i * 5 + j, got = save.spools[n] || 0; return `<button class="lv${n === save.open ? ' next' : ''}" data-do="go" data-n="${n}" aria-label="Level ${i + 1}-${j + 1}, ${LEVELS[n].name}" ${n > save.open ? 'disabled' : ''}>${j + 1}<s>${[0, 1, 2].map(q => `<i class="${got >> q & 1 ? 'y' : ''}"></i>`).join('')}</s></button>`; }).join('')}</section>`).join('')}</div></div>`,
    { back: title, go: b => begin(+b.dataset.n) });
  spoolIcon($('.tally.sp')); btnIcon($('.tally.bt'));
  document.querySelectorAll('.world').forEach((e, i) => { cloths[i] = cloths[i] || (() => { const L = Sim.parse({ map: 'S.E\n###' }), k = document.createElement('canvas'), keep = Art.S; k.width = k.height = 128; Art.setScale(64); const c = k.getContext('2d'), src = Art.strips(Object.assign(L, { w: 10, h: 10, g: Array(10).fill('##########') }), LOOK[i])(0); c.drawImage(src, 192, 192, 128, 128, 0, 0, 128, 128); Art.setScale(keep); return k.toDataURL(); })(); e.style.backgroundImage = `url(${cloths[i]})`; });
}
function skins(back) {
  const n = allSpools();
  menu('skins', `<div class="label"><div class="row" style="justify-content:space-between"><h2>Socks</h2><div class="row"><span class="tally">${save.buttons}</span><button class="b" data-do="back">Back</button></div></div><div class="skins">${SKINS.map(s => { const own = save.skins.includes(s.id) || (s.spools && n >= s.spools); return `<button class="skin${save.skin === s.id ? ' on' : ''}" data-do="pick" data-id="${s.id}"><b>${s.name}</b><small>${save.skin === s.id ? 'Wearing' : own ? 'Wear' : s.spools ? `${n} of ${s.spools} spools` : s.cost + ' buttons'}</small></button>`; }).join('')}</div></div>`, {
    back, pick: b => { const s = SKINS.find(q => q.id === b.dataset.id); if (!save.skins.includes(s.id)) { if (s.spools ? n < s.spools : save.buttons < s.cost) { b.querySelector('small').textContent = s.spools ? 'Find more spools' : `${s.cost - save.buttons} more buttons`; Sound.play('noswap'); return; } if (!s.spools) save.buttons -= s.cost; save.skins.push(s.id); Sound.play('gain'); } save.skin = s.id; saveNow(); skins(back); },
  });
  btnIcon($('.label .tally')); document.querySelectorAll('.skin').forEach((e, i) => icon(e, c => { c.translate(.44, .92); c.scale(.62, .62); Art.sock(c, 0, 0, { skin: SKINS[i] }); }, 200));
}
function settings(back) {
  menu('set', `<div class="label"><div class="row" style="justify-content:space-between"><h2>Settings</h2><button class="b" data-do="back">Back</button></div><div class="set"><span>Difficulty</span><div class="row">${Object.entries(DIFF).map(([k, d]) => `<button class="b${save.diff === k ? ' on' : ''}" data-do="diff" data-k="${k}">${d.name}</button>`).join('')}</div><p>${DIFF[save.diff].text}</p><span>Sound</span><div class="row"><button class="b${save.music ? ' on' : ''}" data-do="tog" data-k="music">Music ${save.music ? 'on' : 'off'}</button><button class="b${save.sfx ? ' on' : ''}" data-do="tog" data-k="sfx">Effects ${save.sfx ? 'on' : 'off'}</button></div><span>Keyboard</span><p style="grid-column:2">Arrows or WASD to move, Space to jump, X to dash, C to turn inside out, R to go back to the flag.</p></div></div>`, {
    back, diff: b => { save.diff = b.dataset.k; saveNow(); if (G.mode === 'play') { G.diff = DIFF[save.diff]; G.s.hp = G.diff.hp; G.s.vspd = G.diff.vspd; } settings(back); }, tog: b => { const k = b.dataset.k; save[k] = !save[k]; Sound.opt[k] = save[k]; Sound.volumes(); saveNow(); settings(back); },
  });
}
function pause() {
  const d = LEVELS[G.i];
  menu('pause', `<div class="label done"><h2>${G.world + 1}-${G.i % 5 + 1} ${d.name}</h2><p style="margin:.6em 0 1em">${G.falls} ${G.falls === 1 ? 'fall' : 'falls'} so far</p><div class="row"><button class="b go" data-do="on">Resume</button><button class="b" data-do="again">Start over</button><button class="b" data-do="set">Settings</button><button class="b" data-do="map">Levels</button></div>${G.falls >= 12 && G.i >= save.open ? '<div class="row" style="margin-top:.9em"><button class="b" data-do="skip">Stuck? Skip this level</button></div>' : ''}</div>`,
    { on: closeMenu, again: () => start(G.i), set: () => settings(pause), map, skip: () => { save.open = Math.max(save.open, G.i + 1); saveNow(); onward(); } });
}
function finish() {
  if (G.mode !== 'play' || !G.s.won) return; Sound.vac(0);
  const old = save.best[G.i], best = !old || G.time < old; if (best) save.best[G.i] = +G.time.toFixed(2); save.open = Math.max(save.open, G.i + 1); saveNow();
  const all = G.taken.size === G.L.buttons.length, last = G.i === LEVELS.length - 1;
  menu('done', `<div class="label done"><h2>${G.falls ? 'Clean laundry!' : 'Not a stitch out of place!'}</h2><div class="sp"></div><p>${fmt(G.time)}${best && old ? ', your best time' : old && !best ? ` (best ${fmt(old)})` : ''}<br>${G.taken.size} of ${G.L.buttons.length} buttons${all ? ', all of them' : ''}</p><div class="row" style="margin-top:1em"><button class="b go" data-do="next">${last ? 'Open the drawer' : 'Next level'}</button><button class="b" data-do="again">Again</button><button class="b" data-do="map">Levels</button></div></div>`,
    { next: onward, again: () => start(G.i), map });
  for (let i = 2; i >= 0; i--) spoolIcon($('.done .sp'), !((save.spools[G.i] || 0) >> i & 1));
}
function onward() { if (G.i + 1 < LEVELS.length) begin(G.i + 1); else { save.won = true; saveNow(); Sound.music(3); scene(ENDING, map); } }
window.mobileBack = () => {
  if (G.mode === 'scene') { G.pi = G.panels.length; nextPanel(true); return true; }
  if (G.menu === 'title') return false;
  if (G.menu === 'pause') closeMenu(); else if (G.menu === 'done' || G.menu === 'map') G.menu === 'map' ? title() : map(); else if (G.menu) $('#menu [data-do=back]').click(); else if (G.mode === 'play' && !G.s.won) pause();
  return true;
};
$('#pause').onclick = () => { Sound.play('tap'); if (!G.menu && !G.s.won) pause(); };
document.addEventListener('visibilitychange', () => { Sound.sleep(document.hidden); if (document.hidden) { saveNow(); if (G.mode === 'play' && !G.menu && !G.s.won) pause(); } });

// ---- Main loop
let last = 0, acc = 0, clock = '';
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1000 || 0); last = now; draw(dt, now / 1000);
}
function draw(dt, t) {
  if (W !== innerWidth || H !== innerHeight) resize();
  if (G.mode === 'play') {
    if (!G.menu) { acc += dt; while (acc >= DT) { acc -= DT; tick(); } if (G.wipe < 0) G.wipe = Math.min(0, G.wipe + dt); if (G.flash) G.flash = Math.abs(G.flash) < dt ? 0 : G.flash - Math.sign(G.flash) * dt;
      for (const b of G.bits) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 7 * dt; b.vx *= .97; } G.bits = G.bits.filter(b => b.t < b.life);
      const g = camGoal(), k = 1 - Math.exp(-dt * 9); G.cam.x += (g.x - G.cam.x) * k; G.cam.y += (g.y - G.cam.y) * k;
      const sign = G.L.signs.find(q => Math.abs(q.x + .5 - G.s.x) < 3 && Math.abs(q.y - G.s.y) < 4), h = $('#hint'); if (sign && h.textContent !== sign.text) h.textContent = sign.text; h.className = sign ? 'on' : '';
      const ct = fmt(G.time); if (ct !== clock) $('#clock').textContent = clock = ct; }
    drawGame(Math.min(1, acc / DT)); drawPads();
  } else {
    const c = ctx; c.setTransform(S, 0, 0, S, 0, 0);
    if (G.mode === 'scene') { G.pt += dt; const p = G.panels[G.pi]; if (p) p.draw(c, G.pt); }
    else { const w = Math.min(5, worldOf(Math.min(save.open, LEVELS.length - 1))); back(c, w, t * .8); if (G.menu !== 'map') { floor(c, w, 10.6); const k = t * 3; big(c, VW * .76, 10.6 - Math.max(0, Math.sin(k)) * 1.2, 6, { t, rot: Math.sin(k * .5) * .05, blink: t % 3.7 < .13, flop: Math.cos(k), sx: 1 - Math.cos(k) * .03, sy: 1 + Math.cos(k) * .03 }); } }
  }
}
resize(); addEventListener('resize', resize); if ('ontouchstart' in window) touch.on = true; title();
if (document.fonts) document.fonts.load('20px "Bagel Fat One"');
requestAnimationFrame(frame);
