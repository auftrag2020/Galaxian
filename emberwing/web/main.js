'use strict';
// The game loop, rooms, boss fights and everything that ties the parts together.
const ctx = cv.getContext('2d', { alpha: false });
let SC = 2, strips = [], frontLayer = null, vignette = null, lastT = 0, acc = 0;
G.busy = () => Talk.on || Cine.on || Menu.on || G.trans || G.lock > 0;
G.lock = 0; G.trans = null; G.near = null; G.warp = 0;

function resize() {
  const w = innerWidth, h = innerHeight; VW = clamp(VH * w / h, 520, 1000); W2T = VW / w;
  SC = Math.min(h * (devicePixelRatio || 1) / VH, 2.25); cv.width = Math.round(VW * SC); cv.height = Math.round(VH * SC); SC = cv.height / VH;
  document.documentElement.style.setProperty('--u', h / VH + 'px');
  vignette = mkCanvas(VW / 4, VH / 4); const g = vignette.getContext('2d'), f = g.createRadialGradient(VW / 8, VH / 8, VH / 9, VW / 8, VH / 8, VW / 7); f.addColorStop(0, '#0a060e00'); f.addColorStop(1, '#0a060eb0'); g.fillStyle = f; g.fillRect(0, 0, VW, VH);
  if (World.room) strips = paintTerrain(World.room, Math.min(SC, 2));
}
addEventListener('resize', resize);

// ---- Rooms ------------------------------------------------------------
function frontArt(reg) { // soft, out-of-focus shapes between the player and the screen
  const c = mkCanvas(LW / 5, VH / 5), g = c.getContext('2d'), r = seeded(hash(reg) + 5); g.scale(0.2, 0.2); g.fillStyle = g.strokeStyle = REG[reg].deep; g.lineCap = 'round';
  for (let i = 0; i < 7; i++) { const x = (i + r()) * LW / 7; if (reg === 'brass' || reg === 'lamp') { if (i % 2) gear(g, x, VH + 34, 62 + r() * 24, r(), REG[reg].deep); } else if (reg === 'frost') poly(g, x - 46, VH + 4, x + r() * 30, VH - 44 - r() * 40, x + 56, VH + 4); else if (reg === 'gardens') { oval(g, x, VH + 8, 70, 30 + r() * 20); curve(g, 9, x, VH, x + 12, VH - 40, x - 18, VH - 70 - r() * 30); } else { for (let j = 0; j < 4; j++) curve(g, 8, x + j * 12, VH + 6, x + j * 14, VH - 30, x + (j - 1.5) * 34, VH - 36 - r() * 44); } }
  return c;
}
const frontCache = {};
function loadRoom(id, from, at) {
  const old = World.room, r = World.load(id); G.foes = []; G.shots = []; G.zones = []; G.drops = []; G.parts = []; G.rings = []; G.boss = null; G.fight = false; G.bossBar = undefined; G.near = null; G.warp = 0; G.dim = 0; G.dimTo = 0;
  background(r.reg); frontLayer = frontCache[r.reg] || (frontCache[r.reg] = frontArt(r.reg)); strips = paintTerrain(r, Math.min(SC, 2)); S.seen[id] = 1;
  let x, y; if (from) { const e = r.exits.find(q => q.to === from); x = e.side < 0 ? 26 : World.pw - 26; y = e.y * T; } else { x = at.x; y = at.y; }
  const h = G.hero || (G.hero = new Hero(x, y)); h.x = x - 9; h.y = y - 30; h.ride = null; h.atkT = 0; h.dash = 0; h.safe = { x: h.x + (from ? (x < 100 ? 40 : -40) : 0), y: h.y }; h.safeT = 0; h.ground = true;
  if (from) { h.auto = 0.26; h.autoDir = x < 100 ? 1 : -1; h.face = h.autoDir; }
  for (const f of r.foes) G.foes.push(new Foe(f.type, f.x, f.y));
  for (const t of r.things) { t.t = (t.ph || 0); if (t.k === 'ray' || t.k === 'icicle') { let ty = Math.floor(t.y / T) - (t.k === 'ray' ? 1 : 0); if (t.k === 'ray') { while (ty > 0 && World.at(Math.floor(t.x / T), ty) !== 1) ty--; t.top = (ty + 1) * T; } } if (t.k === 'icicle') t.st = 0; }
  if (r.boss) {
    if (!flag('beat.' + r.boss.type)) { const d = BOSSES[r.boss.type]; G.boss = new Foe(r.boss.type, r.boss.x * T, d.fly ? 200 : r.fy * T, d); G.boss.brain = (function* () { while (true) yield; })(); G.boss.face = -1; }
    else if (r.boss.gift && !S.ab[r.boss.gift]) r.things.push({ k: 'gift', x: World.pw / 2, y: r.fy * T, ab: r.boss.gift, t: 0 });
  }
  camSnap(); if (!old || old.reg !== r.reg) { G.notes = []; const n = { text: REG[r.reg].name, big: true, t: -0.5, life: 3.2 }; G.notes.push(n); }
  G.trial = r.trial ? newTrial(r) : null; Snd.music(r.boss && G.boss ? null : r.reg); G.hintI = 0; for (const q of r.hints) q.done = flag('hint.' + id + q.x);
}
function go(id, from) { if (G.trans) return; G.trans = { t: 0, f: () => { loadRoom(id, from); saveGame(); } }; }
function lampSpot(id) { const r = ROOMS[id](); return r.lampAt ? { x: r.lampAt.x - 26, y: r.lampAt.y } : { x: 6 * T, y: r.fy * T }; }
function respawn() { G.trans = { t: 0, f: () => { G.hero = null; const l = S.lamp.room; loadRoom(l, null, lampSpot(l)); G.hero.hp = maxHearts(); saveGame(); } }; }
function travel(id) { G.trans = { t: 0, f: () => { S.lamp = { room: id }; loadRoom(id, null, lampSpot(id)); saveGame(); Snd.play('lamp'); } }; }
function startGame(isNew) {
  Menu.closeAll(); Snd.kick(); G.hero = null; G.notes = []; World.room = null; const l = S.lamp.room;
  const begin = () => { G.mode = 'play'; G.trans = { t: 0.3, f: null }; loadRoom(l, null, isNew ? { x: 6 * T, y: 13 * T } : lampSpot(l)); saveGame(); };
  if (isNew) { G.mode = 'cine'; Snd.music('title'); Cine.play('intro', begin); } else begin();
  if (!isNew && S.done && !flag('two')) setTimeout(() => note('Something stirs in the old well in Wickhaven. Part II is open.'), 900);
}
function toTitle() { Menu.closeAll(); Talk.on = false; $('talk').className = ''; G.trans = null; G.mode = 'title'; G.hero = null; G.fight = false; G.trial = null; G.boss = null; G.notes = []; World.room = null; Snd.music('title'); Menu.open(M.title()); }
function camTarget() { const h = G.hero, b = G.fight || (Talk.on && G.boss) ? G.boss : null; let x = h.cx + h.face * 34, y = h.cy - 26; if (b) { x = lerp(h.cx, b.cx, 0.35); } if (In.down && h.ground && !h.run) y += 60; if (In.up && h.ground && !h.run) y -= 50; return [World.pw <= VW ? (World.pw - VW) / 2 : clamp(x - VW / 2, 0, World.pw - VW), clamp(y - VH / 2, 0, World.ph - VH + under())]; }
const under = () => In.touch ? 46 : 0; // lifts the ground above the touch buttons
function camSnap() { const [x, y] = camTarget(); G.cam.x = x; G.cam.y = y; }

// ---- Boss fights ------------------------------------------------------
function doors(shut) { const r = World.room; for (const e of r.exits) r.fill(e.side < 0 ? 0 : r.w - 1, e.y - 4, 1, 4, shut ? 6 : 0); r.shut = shut; r.shutT = 0; Snd.play('door'); shake(5); }
function bossIntro() {
  const b = G.boss, id = b.type; G.intro = true; doors(true); G.hero.vx = 0; G.hero.face = 1; Snd.music(null);
  const go = () => { G.lock = 1.3; Snd.play('roar'); shake(10); if (!['light', 'flint', 'quiet'].includes(id)) b.sq = -0.4; const n = { text: b.d.name, sub: b.d.sub, big: true, t: 0, life: 2.6 }; G.notes = [n]; Snd.music(id === 'light' || id === 'quiet' ? 'final' : 'boss'); G.fight = true; b.brain = b.d.ai(b, G.hero); G.intro = false; };
  if (flag('talk.' + id)) go(); else Talk.start(BOSS_TALK[id], () => { setFlag('talk.' + id); go(); });
}
function bossDown() {
  const b = G.boss, id = b.type, r = World.room; setFlag('beat.' + id); G.fight = false; G.shots = []; G.zones = []; G.slow = 1.6; G.flash = 0.8; Snd.play('boom'); Snd.music(null); shake(18); G.hero.inv = 4;
  for (const f of G.foes) if (f !== b && !f.gone) f.die(); for (let i = 0; i < 4; i++) ring(b.cx, b.cy, 90 + i * 70, b.d.c, 0.5 + i * 0.22); burst(b.cx, b.cy, 90, [b.d.c, '#fff', '#ffb45a'], 420, { life: 1.4 }); G.lock = 2.4; saveGame();
  G.after = { t: 2.3, f: () => {
    const next = () => { doors(false); if (r.boss.gift) r.things.push({ k: 'gift', x: World.pw / 2, y: r.fy * T, ab: r.boss.gift, t: 0 }); Snd.music(r.reg); saveGame(); };
    if (id === 'light') { Menu.open(M.ending()); return; } if (id === 'quiet') { finish('endQuiet'); return; } G.mode = 'cine'; Snd.music('title'); Cine.play(id, () => { G.mode = 'play'; next(); });
  } };
}
function finish(id) {
  const two = id === 'endQuiet', room = two ? 'q1' : 'l3'; G.mode = 'cine'; S.done = true; if (two) S.done2 = true; delete S.flags[two ? 'beat.quiet' : 'beat.light']; S.lamp = { room }; if (!S.lamps.includes(room)) S.lamps.push(room); saveGame(); Snd.music(id === 'endOld' ? 'lamp' : 'wick'); Cine.play(id, toTitle); }

// ---- Things in rooms --------------------------------------------------
function useThing(t) {
  if (t.k === 'lamp') {
    const h = G.hero; S.lamp = { room: World.room.id }; if (!S.lamps.includes(World.room.id)) { S.lamps.push(World.room.id); burst(t.x + 18, t.y - 54, 30, ['#ffb45a', '#fff0b0'], 200); } h.hp = maxHearts(); h.phoenix = true; Snd.play('lamp'); ring(t.x + 18, t.y - 54, 120, '#ffb45a', 0.7);
    G.foes = World.room.foes.map(f => new Foe(f.type, f.x, f.y)); saveGame(); Menu.open(M.lamp());
  } else if (t.k === 'npc') { if (t.who === 'sconce') Talk.start(sconceTalk()); else if (t.who === 'flint') Talk.start(flintTalk(), saveGame); else { const l = tallowTalk(); if (l) Talk.start(l, () => { saveGame(); Menu.open(M.shop()); }); else Menu.open(M.shop()); } }
  else if (t.k === 'sign') Talk.start([['', t.text]]);
  else if (t.k === 'echo') echoScene();
  else if (t.k === 'well') useWell();
  else if (t.k === 'trials') Menu.open(M.trials());
}
function echoScene() { setFlag('echo'); G.mode = 'cine'; Snd.music('title'); Cine.play('queen', () => { G.mode = 'play'; Snd.music('lamp'); saveGame(); }); }
const canUse = t => t.k === 'lamp' || t.k === 'npc' || t.k === 'sign' || t.k === 'echo' || t.k === 'trials' || (t.k === 'well' && (S.done || World.room.id !== 'wick'));
function stepThings(dt) {
  const r = World.room, h = G.hero, q = dt * D().espd; G.near = null;
  for (const t of r.things) {
    t.t = (t.t || 0) + (['jet', 'saw', 'press', 'ray', 'icicle'].includes(t.k) ? q : dt); const dx = Math.abs(h.cx - t.x), dy = Math.abs(h.fy - t.y), near = dx < 26 && dy < 40;
    if (canUse(t)) { if (dx < 44 && dy < 34 && h.ground && !G.fight) G.near = t; if (t.k === 'echo' && !flag('echo') && dx < 60 && !G.busy() && h.ground) echoScene(); continue; }
    if (['sigil', 'heart', 'vessel', 'glowling', 'gems'].includes(t.k)) {
      if (t.got || flag(t.id)) continue; const b = { x: t.x - 16, y: t.y - 38, w: 32, h: 40 };
      if (overlap(b, h) || (h.atkT > 0.03 && overlap(b, h.slashBox()))) {
        t.got = true; setFlag(t.id); if (t.k === 'gems') { dropGlims(t.x, t.y - 16, 16); burst(t.x, t.y - 14, 14, ['#ffd86a', '#fff6cc'], 170); Snd.play('clink'); saveGame(); continue; }
        Snd.play('get'); ring(t.x, t.y - 20, 80, '#ffe08a', 0.6); burst(t.x, t.y - 20, 26, ['#ffe08a', '#fff'], 200);
        if (t.k === 'sigil') { S.sig.push(t.id); const w = S.eq.length < S.slots; if (w) S.eq.push(t.id); note(`Sigil found: ${SIGILS[t.id].name}. ${SIGILS[t.id].text}`); }
        if (t.k === 'heart') { S.hearts++; h.hp = maxHearts(); note('Heart of wax: one more heart'); } if (t.k === 'vessel') { S.flameMax += 45; note('Bigger lantern: you can hold more flame'); }
        if (t.k === 'glowling') { const n = glowCount(); note(n === 5 ? 'All 5 glowlings found! Tell Grandmother Sconce' : `Glowling found: ${n} of 5. It flies home to Wickhaven`); } saveGame();
      }
    } else if (t.k === 'gift') { if (near && t.t > 0.6 && !t.got) { t.got = true; S.ab[t.ab] = true; saveGame(); Snd.play('get'); G.flash = 0.6; ring(h.cx, h.cy, 200, '#ffb45a', 0.9); burst(h.cx, h.cy, 60, ['#ff8a2a', '#ffe08a', '#fff'], 320); const A = GIFTS[t.ab]; Menu.open({ title: A.name, sub: In.touch ? A.touch : A.keys, items: () => [{ p: A.then }, { t: 'Continue', f: () => Menu.back() }] }); } }
    else if (t.k === 'jet') { const c = t.t % 2.6; t.on = c > 1.5; t.warn = c > 0.95 && !t.on; if (t.on && overlap({ x: t.x - 13, y: t.y - 224, w: 26, h: 224 }, h.hurtBox())) h.hurt(1, sgn(h.cx - t.x)); }
    else if (t.k === 'saw') { const p = (1 - Math.cos(t.t / t.per * TAU)) / 2; t.sx = lerp(t.x, t.bx * T, p); if (Math.hypot(h.cx - t.sx, h.cy - (t.y - 6)) < 33) h.hurt(1, sgn(h.cx - t.sx)); }
    else if (t.k === 'press') { const c = t.t % 2.8, up = t.y - t.drop * T; t.by = c < 1.6 ? up + (c > 1.2 ? Math.sin(c * 70) * 1.5 : 0) : c < 1.75 ? lerp(up, t.y, ((c - 1.6) / 0.15) ** 2) : c < 2.1 ? t.y : lerp(t.y, up, (c - 2.1) / 0.7); if (c >= 1.75 && !t.hit) { t.hit = true; if (dx < 420) { Snd.play('boom'); shake(4); } burst(t.x, t.y, 8, '#e0b060', 140); } if (c < 1.6) t.hit = false; if (c > 1.6 && c < 1.85 && overlap({ x: t.x - 24, y: t.by - 60, w: 48, h: 60 }, h.hurtBox())) h.hurt(1, sgn(h.cx - t.x)); }
    else if (t.k === 'ray') { const c = t.t % 2.8; t.on = c > 1.9; t.warn = c > 1.1 && !t.on; if (t.on && overlap({ x: t.x - 11, y: t.top, w: 22, h: t.y - t.top }, h.hurtBox())) h.hurt(1, sgn(h.cx - t.x)); }
    else if (t.k === 'icicle') { if (t.st === 0 && dx < 46 && h.y > t.y) { t.st = 1; t.t = 0; } if (t.st === 1 && t.t > 0.45) { t.st = 2; t.t = 0; shot('icicle', t.x, t.y + 22, 0, 60, { g: 1100, r: 9, c: '#cfefff', soft: true }); Snd.play('clink'); } if (t.st === 2 && t.t > 4) { t.st = 0; } }
  }
  r.things = r.things.filter(t => t.k !== 'gift' || !t.got);
  for (const b of r.bouncers) b.t += dt; for (const q of r.rings) q.t += dt; if (r.shut !== undefined) r.shutT += dt;
  const a = S.ash; if (a && a.room === r.id && !h.dead && Math.hypot(h.cx - a.x, h.cy - a.y) < 34) { S.glims += a.n; S.ash = null; h.flame = Math.min(S.flameMax, h.flame + 45); Snd.play('get'); ring(a.x, a.y, 80, '#7fdcff', 0.6); note(`You got your ${a.n} glims back`); saveGame(); }
  for (const q of r.hints) if (!q.done && h.cx > q.x) { q.done = true; setFlag('hint.' + r.id + q.x); G.notes = G.notes.filter(n => n.big); G.notes.push({ text: In.touch ? q.touch : q.keys, t: -0.2, life: 6 }); }
}

// ---- One fixed step ---------------------------------------------------
function step(dt) {
  const h = G.hero, r = World.room; if (!h || !r) return;
  G.lock = Math.max(0, G.lock - dt); World.t += dt; World.moveMovers();
  const on = !Talk.on && !G.trans && G.lock <= 0;
  if (on && G.near && (In.hit('use') || (!In.touch && !G.upWas && In.up && h.ground))) { G.upWas = true; useThing(G.near); return; } G.upWas = In.up; if (!G.near) In.edge.use = false;
  h.step(dt, on);
  for (const e of G.foes) if (e !== G.boss && !e.gone && Math.abs(e.cx - h.cx) < VW * 0.9 + 100) e.step(dt, h);
  const b = G.boss; if (b) { if (!b.gone) { if (b.d.eye) { b.lookX = h.cx - b.cx; b.lookY = h.cy - b.cy; } if (G.lock <= 0 || !G.fight) b.step(dt, h); else b.t += dt; } if (!G.fight && !G.intro && !b.gone && h.ground && (b.d.fly ? h.cx > T * 6 : h.cx > T * 7) && !G.trans) bossIntro(); if (b.gone && G.fight) bossDown(); }
  G.foes = G.foes.filter(e => !e.gone); if (b && G.fight && !G.foes.includes(b)) G.foes.push(b);
  stepShots(dt, h); stepZones(dt, h); stepDrops(dt, h); stepParts(dt); stepThings(dt); if (G.trial) stepTrial(dt, h);
  if (G.after) { G.after.t -= dt; if (G.after.t <= 0) { const f = G.after.f; G.after = null; f(); return; } }
  if (h.dead > 1.7 && G.trial) { failTrial(); return; }
  if (h.dead > 1.7 && !G.trans) {
    const lose = Math.floor(S.glims * D().lose); if (lose > 0) { S.ash = { room: r.id, x: clamp(h.safe.x + 9, 50, World.pw - 50), y: h.safe.y + 10, n: lose }; S.glims -= lose; } G.fight = false; respawn();
  }
  if (!G.trans && !h.dead) { if (h.cx < 0) { const e = r.exits.find(q => q.side < 0 && Math.abs(q.y * T - h.fy) < 150); if (e) go(e.to, r.id); } else if (h.cx > World.pw) { const e = r.exits.find(q => q.side > 0 && Math.abs(q.y * T - h.fy) < 150); if (e) go(e.to, r.id); } }
  G.dim = approach(G.dim || 0, G.fight ? G.dimTo || 0 : 0, dt * 1.6); S.time += dt;
}

// ---- Drawing ----------------------------------------------------------
function drawThing(g, t) {
  const R = REG[World.room.reg], T0 = G.t; g.save(); g.translate(t.x, t.y);
  if (t.k === 'lamp') drawLampPost(g, T0, S.lamps.includes(World.room.id), World.room.reg);
  else if (t.k === 'deadlamp') drawLampPost(g, T0, false, 'grove');
  else if (t.k === 'npc') { g.save(); g.scale(G.hero.cx > t.x ? 1 : t.who === 'tallow' ? 1 : -1, 1); t.who === 'sconce' ? drawSconce(g, T0) : t.who === 'flint' ? (g.scale(1.2, 1.2), drawMoth(g, { t: T0 })) : drawTallow(g, T0); g.restore(); }
  else if (t.k === 'well') drawWell(g, T0, S.done);
  else if (t.k === 'trials') drawTrialArch(g, T0);
  else if (t.k === 'torch') drawTorch(g, t, T0);
  else if (t.k === 'sign') { g.fillStyle = '#5a3a34'; g.fillRect(-3, -24, 6, 24); rrect(g, -22, -42, 44, 22, 3); g.strokeStyle = '#d8b08a'; line(g, 2, -13, -35, 13, -35); line(g, 2, -13, -28, 6, -28); }
  else if (t.k === 'echo') { if (!flag('echo')) drawQueen(g, T0, 0.75 + Math.sin(T0 * 2) * 0.15); else { g.fillStyle = '#c8b088'; for (let i = 0; i < 7; i++) oval(g, -30 + i * 10, -3 - i % 2 * 3, 10, 5, i); } }
  else if (t.k === 'house') { const w = 62, h = 96; g.fillStyle = '#3a2434'; g.beginPath(); g.moveTo(-w, 2); g.quadraticCurveTo(-w * 0.8, -h * 0.6, -w * 0.9, -h); g.lineTo(w * 0.9, -h); g.quadraticCurveTo(w * 0.8, -h * 0.6, w, 2); g.fill(); g.fillStyle = ['#7a3a34', '#5a3a5a', '#6a4a2c'][t.v]; g.beginPath(); g.moveTo(-w * 1.25, -h + 10); g.quadraticCurveTo(-10, -h - 20, 14, -h - 74); g.quadraticCurveTo(26, -h - 20, w * 1.25, -h + 10); g.fill(); g.fillStyle = '#ffc870'; rrect(g, -38, -76, 22, 28, 10); rrect(g, 20, -72, 17, 22, 8); g.fillStyle = '#1a1020'; rrect(g, -13, -50, 27, 52, 13); g.strokeStyle = '#3a2434'; line(g, 2, -27, -76, -27, -48); line(g, 2, -38, -62, -16, -62); glow(g, -27, -62, 50, '#ffb45a', 0.4); glow(g, 28, -61, 40, '#ffb45a', 0.4); }
  else if (['sigil', 'heart', 'vessel'].includes(t.k)) { if (!t.got && !flag(t.id)) { g.fillStyle = R.rim; g.fillRect(-13, -8, 26, 8); g.fillRect(-9, -12, 18, 5); g.translate(0, -30 + Math.sin(T0 * 2.4) * 3); glow(g, 0, 0, 38, '#ffe08a', 0.7); if (t.k === 'heart') { g.fillStyle = '#ff6a4a'; heart(g, 0, 0, 11); g.fillStyle = '#ffc8a8'; circ(g, -4, -4, 2.4); } else if (t.k === 'vessel') { g.fillStyle = '#c08a40'; g.fillRect(-9, -13, 18, 4); g.fillRect(-9, 9, 18, 4); flame(g, 0, 7, 11, T0); } else { g.fillStyle = '#ffe9a0'; poly(g, 0, -13, 11, 0, 0, 13, -11, 0); g.fillStyle = '#7a3a24'; poly(g, 0, -7, 6, 0, 0, 7, -6, 0); } } }
  else if (t.k === 'glowling') { if (!t.got && !flag(t.id)) { g.translate(0, -18); g.strokeStyle = '#c8a878'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 17, 0, TAU); g.stroke(); g.fillStyle = '#ffffff18'; circ(g, 0, 0, 17); drawGlowling(g, T0, 0.9); } }
  else if (t.k === 'gems') { if (!t.got && !flag(t.id)) { glow(g, 0, -12, 30, '#ffd86a', 0.4); for (const [x, h, w] of [[-9, 17, 6], [0, 27, 8], [9, 14, 6]]) { g.fillStyle = '#d8a040'; poly(g, x - w * 0.7, 2, x - w, -h * 0.6, x, -h, x + w, -h * 0.6, x + w * 0.7, 2); g.fillStyle = '#fff0b0'; poly(g, x, -h, x + w, -h * 0.6, x + w * 0.2, 0); } } }
  else if (t.k === 'gift') { const y = -34 + Math.sin(T0 * 2) * 4; glow(g, 0, y, 80, '#ff9a3a', 0.9); flame(g, 0, y + 12, 21, T0); for (let i = 0; i < 6; i++) { g.fillStyle = '#ffe08a'; circ(g, Math.cos(T0 * 2 + i) * 30, y + Math.sin(T0 * 2 + i) * 12, 2); } }
  else if (t.k === 'jet') { g.fillStyle = '#7a5226'; g.fillRect(-16, -7, 32, 9); g.fillStyle = '#e0b060'; g.fillRect(-16, -8, 32, 3); if (t.warn && Math.random() < 0.5) part(t.x + rnd(-9, 9), t.y - 8, { vy: -90, c: '#ffe8c8', life: 0.35 }); if (t.on) { g.globalCompositeOperation = 'lighter'; for (const [w, a, c] of [[15, 0.3, '#ff9a4a'], [10, 0.4, '#ffd8a8'], [5, 0.7, '#fff4e0']]) { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.moveTo(-w * 0.6, -6); for (let y = 0; y <= 220; y += 20) g.lineTo(-w * (0.6 + y / 300) + Math.sin(T0 * 24 - y * 0.07) * 3, -6 - y); for (let y = 220; y >= 0; y -= 20) g.lineTo(w * (0.6 + y / 300) + Math.sin(T0 * 21 - y * 0.06 + 2) * 3, -6 - y); g.fill(); } if (Math.random() < 0.6) part(t.x + rnd(-10, 10), t.y - rnd(200), { vy: -200, c: '#ffe8c8', life: 0.4, r: 3 }); } }
  else if (t.k === 'saw') { g.translate((t.sx || t.x) - t.x, -6); gear(g, 0, 0, 30, T0 * 7, '#d8b070', '#5e3a18'); }
  else if (t.k === 'press') { const y = (t.by || t.y) - t.y; g.fillStyle = '#5e3a18'; g.fillRect(-7, y - 60 - 100, 14, 104); g.fillStyle = '#a87434'; g.fillRect(-24, y - 60, 48, 52); g.fillStyle = '#e0b060'; g.fillRect(-27, y - 10, 54, 10); g.fillStyle = '#5e3a18'; for (let i = 0; i < 4; i++) poly(g, -20 + i * 12, y - 50, -12 + i * 12, y - 50, -20 + i * 12, y - 20); g.fillStyle = '#7a5226'; g.fillRect(-30, -t.drop * T - 74, 60, 9); }
  else if (t.k === 'ray') { const H = t.y - t.top; g.fillStyle = '#d8b868'; g.fillRect(-15, -H, 30, 7); g.fillRect(-15, -5, 30, 6); if (t.warn || t.on) { g.globalCompositeOperation = 'lighter'; g.fillStyle = '#ffe9a0'; if (t.on) { g.globalAlpha = 0.4; g.fillRect(-15, -H, 30, H); g.globalAlpha = 0.95; g.fillStyle = '#fffaf0'; g.fillRect(-9, -H, 18, H); } else { g.globalAlpha = 0.4 + 0.3 * Math.sin(T0 * 40); g.fillRect(-1.5, -H, 3, H); } } }
  else if (t.k === 'icicle') { if (t.st < 2 || t.t > 3) { const s = t.st === 2 ? (t.t - 3) : 1; if (t.st === 1) g.translate(Math.sin(T0 * 70) * 2, 0); g.scale(s, s); g.fillStyle = '#8ec4e8'; poly(g, -11, 0, 11, 0, 0, 40); g.fillStyle = '#f0faff'; poly(g, -6, 0, 1, 0, 0, 30); } }
  g.restore();
}
function drawWorld(g, dt) {
  const r = World.room, h = G.hero, R = REG[r.reg], [tx, ty] = camTarget(), k = 1 - Math.pow(0.0025, dt); G.cam.x = lerp(G.cam.x, tx, k); G.cam.y = lerp(G.cam.y, ty, k);
  G.shake = Math.max(0, G.shake - dt * 28); const cx = G.cam.x + (G.shake ? rnd(-1, 1) * G.shake * 0.5 : 0), cy = clamp(G.cam.y + (G.shake ? rnd(-1, 1) * G.shake * 0.5 : 0), 0, World.ph - VH + under());
  drawBackground(g, r.reg, cx, cy, G.t, World.ph);
  g.save(); g.translate(-cx, -cy);
  for (const w of r.winds) { g.strokeStyle = '#ffffff'; const gu = w.gust ? World.gust() : 1; for (let i = 0; i < 26 && gu > 0; i++) { g.globalAlpha = 0.22 * gu; const s = seeded(i), a = s(), b = s(), sp = 0.5 + s(); if (w.fx) { const x = w.x + ((a - G.t * sp * 0.55) % 1 + 1) % 1 * w.w, y = w.y + b * w.h; line(g, 1.5, x, y, x + 60, y - 3); } else { const x = w.x + a * w.w, y = w.y + ((b - G.t * sp * 0.6) % 1 + 1) % 1 * w.h; line(g, 1.5, x, y, x, y + 46); } } g.globalAlpha = 1; }
  for (const t of r.things) if (['house', 'lamp', 'deadlamp', 'echo', 'sign', 'well', 'trials'].includes(t.k) && Math.abs(t.x - cx - VW / 2) < VW) drawThing(g, t);
  for (const s of strips) if (s.x < cx + VW && s.x + s.w > cx) g.drawImage(s.c, s.x, 0, s.w, s.h);
  if (under()) { g.fillStyle = R.deep; g.fillRect(cx - 9, World.ph - 0.5, VW + 18, 60); }
  for (const t of r.things) if (t.k === 'water') { g.fillStyle = r.reg === 'gardens' ? '#1fb0a0' : R.glow; g.globalAlpha = 0.55; g.beginPath(); g.moveTo(t.x, t.y + t.h); for (let x = 0; x <= t.w; x += 16) g.lineTo(t.x + x, t.y + 9 + Math.sin(x * 0.05 + G.t * 2.4) * 3); g.lineTo(t.x + t.w, t.y + t.h); g.fill(); g.strokeStyle = '#d8fff0'; g.globalAlpha = 0.9; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= t.w; x += 16) g.lineTo(t.x + x, t.y + 9 + Math.sin(x * 0.05 + G.t * 2.4) * 3); g.stroke(); g.globalAlpha = 1; if (Math.random() < 0.25) part(t.x + rnd(t.w), t.y + 8, { vy: -30, c: '#8affda', life: 0.8, r: 2 }); }
  for (const m of r.movers) { g.save(); g.translate(m.x, m.y); if (m.beat) g.globalAlpha = m.off ? 0.16 : m.q > 0.44 ? 0.55 + 0.4 * Math.sin(G.t * 34) : 1; for (let i = 0; i < m.w / T; i++) drawPlat(g, r.reg, i * T, 0, T, i === 0, i === m.w / T - 1, q => (q * 0.37) % 1); if (r.reg === 'brass' || r.reg === 'lamp') gear(g, m.w / 2, 12, 11, G.t * 3, R.rim, R.deep); g.restore(); }
  for (const q of r.rings) drawRing(g, q, ringNear(h) && r.rings[ringNear(h) - 1] === q && S.ab.step);
  for (const b of r.bouncers) { const q = b.t < 0.5 ? Math.sin(b.t * 30) * Math.exp(-b.t * 7) : 0; g.save(); g.translate(b.x, b.y); g.scale(1 + q * 0.3, 1 - q * 0.45); mushroom(g, 0, 2, 13, 56, '#e0589a', '#8a3a6a'); g.fillStyle = '#ffd0e8'; for (let i = 0; i < 4; i++) oval(g, -16 + i * 11, -23 - (i % 3 ? 5 : 0), 3.4, 2.4); g.restore(); glow(g, b.x, b.y - 20, 44, '#ff8ac0', 0.35); }
  for (const d of r.doors) if (!d.open) { const X = d.x * T, Y = d.y * T, W = d.w * T, H = d.h * T; if (d.k === 'crack') { g.fillStyle = R.rock; g.fillRect(X, Y, W, H); g.strokeStyle = R.top; g.globalAlpha = 0.75; line(g, 2, X + 8, Y, X + W * 0.6, Y + H * 0.3, X + W * 0.3, Y + H * 0.55, X + W * 0.7, Y + H); line(g, 1.5, X + W * 0.6, Y + H * 0.3, X + W, Y + H * 0.4); line(g, 1.5, X + W * 0.3, Y + H * 0.55, X, Y + H * 0.7); g.globalAlpha = 1; } else { g.fillStyle = '#0a0610'; g.fillRect(X + 3, Y, W - 6, H); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#2a1838' : '#120a1a'; oval(g, X + W / 2 + Math.sin(G.t * 1.5 + i * 2) * W * 0.4, Y + (i + 0.5) * H / 9, W * 0.45, H / 11); } g.strokeStyle = '#ff8a2a'; g.globalAlpha = 0.5 + 0.3 * Math.sin(G.t * 3); g.strokeRect(X + 3, Y, W - 6, H); g.globalAlpha = 1; } }
  if (r.shut !== undefined) for (const e of r.exits) { const X = e.side < 0 ? 0 : World.pw - T, H = 4 * T * (r.shut ? ease(r.shutT * 5) : 1 - ease(r.shutT * 3)); if (H > 1) { g.fillStyle = R.deep; g.fillRect(X, (e.y - 4) * T, T, H); g.fillStyle = R.rim; for (let i = 0; i < 3; i++) g.fillRect(X + 4 + i * 9, (e.y - 4) * T, 4, H); } }
  for (const t of r.things) if (!['house', 'lamp', 'deadlamp', 'echo', 'sign', 'well', 'trials', 'water'].includes(t.k)) drawThing(g, t);
  if (S.ash && S.ash.room === r.id) { const a = S.ash; glow(g, a.x, a.y, 50, '#7fdcff', 0.7); flame(g, a.x, a.y + 10 + Math.sin(G.t * 2) * 3, 15, G.t, '#4a9aff', '#e8f8ff'); }
  for (const e of G.foes) if (Math.abs(e.cx - cx - VW / 2) < VW) e.draw(g); if (G.boss && !G.boss.gone && !G.foes.includes(G.boss)) G.boss.draw(g);
  if (G.trial) drawGates(g); drawZones(g); drawDrops(g); glow(g, h.cx, h.cy, 105, '#ffb45a', h.dead ? 0 : 0.3); if (!(G.warp > 0.2)) h.draw(g); drawShots(g); drawParts(g);
  if (G.near && !Talk.on && !Menu.on) { const t = G.near, y = t.y - (t.k === 'lamp' ? 88 : t.who ? 92 : t.k === 'trials' ? 112 : 60) + Math.sin(G.t * 3) * 2; txt(g, { lamp: 'Rest', npc: t.who === 'tallow' ? 'Shop' : 'Talk', sign: 'Read', trials: 'Trials', echo: 'Listen', well: World.room.id === 'wick' ? 'Climb down' : 'Climb up' }[t.k] + (In.touch ? '' : ' (E)'), t.x, y, 15, '#ffe0b0', 'center'); }
  g.restore();
  // Air, foreground shapes and mood
  const air = R.air, n = 34; for (let i = 0; i < n; i++) { const s = 1 + (i % 5) * 0.35, sp = air === 'snow' ? 46 : air === 'ash' ? 22 : -14, x = (((i * 173 + Math.sin(G.t * 0.7 + i) * 26 - cx * 0.6 * s - (air === 'snow' ? G.t * 40 : 0)) % (VW + 40)) + VW + 40) % (VW + 40) - 20, y = (((i * 97 + G.t * sp * s - cy * 0.6 * s) % (VH + 20)) + VH + 20) % (VH + 20) - 10; g.globalAlpha = air === 'snow' ? 0.8 : 0.3 + 0.35 * Math.sin(G.t * 2 + i); if (g.globalAlpha < 0) g.globalAlpha = 0; g.fillStyle = air === 'ash' ? '#c8b0a8' : air === 'snow' ? '#ffffff' : R.glow; circ(g, x, y, s * 1.1); } g.globalAlpha = 1;
  const fx = -((cx * 1.35) % LW + LW) % LW, fyy = (World.ph - VH - cy) * 1.3; if (fyy < VH && fyy > -VH) { g.globalAlpha = 0.85; for (let x = fx; x < VW; x += LW) g.drawImage(frontLayer, x, fyy + 8, LW, VH); g.globalAlpha = 1; }
  if (r.dark || G.dim > 0) drawDark(g, cx, cy, r.dark ? 0.93 : G.dim);
  g.drawImage(vignette, 0, 0, VW, VH);
  G.red = Math.max(0, (G.red || 0) - dt * 2.4); if (G.red > 0) { g.globalAlpha = G.red * 0.28; g.fillStyle = '#ff3a1a'; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; }
  G.flash = Math.max(0, (G.flash || 0) - dt * 1.4); if (G.flash > 0) { g.globalAlpha = Math.min(1, G.flash); g.fillStyle = '#fff4d8'; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; }
}
function render(dt) {
  const g = ctx; g.setTransform(SC, 0, 0, SC, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  if (G.mode === 'title') { P.title(g, G.t, VW); const f = g.createLinearGradient(0, 0, VW * 0.6, 0); f.addColorStop(0, '#0c0712f2'); f.addColorStop(1, '#0c071200'); g.fillStyle = f; g.fillRect(0, 0, VW, VH); return; }
  if (Cine.on) { Cine.draw(g); return; } if (!World.room || !G.hero) { g.fillStyle = '#0c0712'; g.fillRect(0, 0, VW, VH); return; }
  drawWorld(g, dt);
  const bars = (Talk.on && G.boss) || G.intro || (G.lock > 0 && G.fight) ? 1 : 0; G.bars = approach(G.bars || 0, bars, dt * 3); if (G.bars > 0) { g.fillStyle = '#0c0712'; const q = 30 * ease(G.bars); g.fillRect(0, 0, VW, q); g.fillRect(0, VH - q, VW, q); }
  if (!Talk.on && G.bars < 0.5) drawHud(g, dt); drawNotes(g, dt);
  G.warp = Math.max(0, G.warp - dt); const tr = G.trans ? clamp(G.trans.t < 0.22 ? G.trans.t / 0.22 : 1 - (G.trans.t - 0.3) / 0.28, 0, 1) : 0, a = Math.max(tr, G.warp > 0 ? Math.sin(G.warp / 0.32 * Math.PI) * 0.9 : 0); if (a > 0) { g.globalAlpha = a; g.fillStyle = '#0c0712'; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; }
}
function advance(dt) { // one frame of game time
  G.t += dt; In.poll();
  if (Menu.on) { Menu.keys(); return; }
  if (Cine.on) { Cine.step(dt); return; } if (G.mode !== 'play') return;
  if (Talk.on) Talk.step(dt); else if (In.hit('pause')) { Menu.open(M.pause()); return; } else if (In.hit('map')) { Menu.open(M.map()); return; }
  if (G.trans) { const t = G.trans; t.t += dt; if (t.t > 0.24 && t.f) { const f = t.f; t.f = null; f(); t.t = 0.3; } if (t.t > 0.58) G.trans = null; if (t.f) return; }
  if (G.stop > 0) { G.stop -= dt; return; } let k = dt; if (G.slow > 0) { G.slow -= dt; k *= 0.3; }
  acc += k; while (acc >= 1 / 120) { acc -= 1 / 120; step(1 / 120); if (G.mode !== 'play' || Menu.on || !World.room) { acc = 0; break; } }
}
function frame(now) { const dt = Math.min(0.05, (now - lastT) / 1000 || 0); lastT = now; if (!window.__manual) { advance(dt); render(dt); } requestAnimationFrame(frame); }

// The Android app calls these.
window.mobileBack = () => { if (Cine.on) { Cine.end(); return true; } if (Talk.on) { Talk.next(); return true; } if (Menu.on) { if (G.mode === 'title' && Menu.stack.length === 1) return false; return Menu.back(); } if (G.mode === 'play') { Menu.open(M.pause()); return true; } return false; };
window.saveNow = () => { if (G.mode === 'play' && G.hero) saveGame(); };
document.addEventListener('visibilitychange', () => { Snd.sleep(document.hidden); if (document.hidden) { window.saveNow(); if (G.mode === 'play' && !Menu.on && !Cine.on && !Talk.on && !G.trans) Menu.open(M.pause()); } });

if (matchMedia('(pointer: coarse)').matches) In.touch = true;
resize(); Snd.music('title'); Menu.open(M.title());
document.fonts && document.fonts.load('20px Title'); document.fonts && document.fonts.load('700 20px Text');
requestAnimationFrame(frame);
